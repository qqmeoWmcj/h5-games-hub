/**
 * 统一 HTTP 客户端：随机延迟限速、15MB 流式熔断、GitHub RateLimit 退避与重试
 */
import { createWriteStream, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';

const DEFAULT_BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const DEFAULT_API_UA = 'Nintendo3DVaultCollector/1.0 (+local-research)';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomInt(min, max) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

/**
 * @param {{ config: object, logger: object, githubToken?: string, testMode?: boolean }} opts
 */
export function createHttpClient({ config, logger, githubToken = '', testMode = false }) {
  const limits = config?.limits || {};
  const delayRange = testMode
    ? (config?.testMode?.requestDelayMs || [600, 1200])
    : (limits.requestDelayMs || [2000, 5000]);
  const defaultTimeoutMs = limits.requestTimeoutMs || 25000;
  const defaultMaxBytes = limits.maxFileSizeBytes || 15728640;
  const maxRetries = limits.maxRetries ?? 2;

  const stats = {
    requests: 0,
    retries: 0,
    skippedTooLarge: 0,
    rateLimited: 0,
    errors: 0
  };

  let lastRequestAt = 0;
  let queue = Promise.resolve();

  function scheduleTurn(skipDelay = false) {
    const task = queue.then(async () => {
      if (!skipDelay && lastRequestAt > 0) {
        const targetGap = randomInt(delayRange[0], delayRange[1]);
        const elapsed = Date.now() - lastRequestAt;
        if (elapsed < targetGap) {
          await sleep(targetGap - elapsed);
        }
      }
      lastRequestAt = Date.now();
    });
    queue = task.catch(() => {});
    return task;
  }

  function buildHeaders(urlStr, extraHeaders = {}) {
    const urlObj = new URL(urlStr);
    const isGitHubApi = urlObj.hostname === 'api.github.com';
    const headers = {
      'User-Agent': isGitHubApi ? DEFAULT_API_UA : DEFAULT_BROWSER_UA,
      Accept: isGitHubApi
        ? 'application/vnd.github+json'
        : 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      ...extraHeaders
    };
    if (isGitHubApi) {
      headers['X-GitHub-Api-Version'] = '2022-11-28';
      if (githubToken) {
        headers.Authorization = `Bearer ${githubToken}`;
      }
    }
    return { headers, isGitHubApi };
  }

  async function readBodyLimited(res, controller, maxBytes, destPath = null) {
    const clHeader = res.headers.get('content-length');
    if (clHeader) {
      const contentLen = Number(clHeader);
      if (Number.isFinite(contentLen) && contentLen > maxBytes) {
        controller.abort();
        return { tooLarge: true, bytesRead: contentLen };
      }
    }

    if (!res.body) {
      return { tooLarge: false, bytesRead: 0, buffer: Buffer.alloc(0) };
    }

    const reader = res.body.getReader();
    let bytesRead = 0;
    const chunks = destPath ? null : [];
    let writeStream = null;

    if (destPath) {
      mkdirSync(path.dirname(destPath), { recursive: true });
      writeStream = createWriteStream(destPath);
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytesRead += value.byteLength;
        if (bytesRead > maxBytes) {
          controller.abort();
          if (writeStream) {
            writeStream.destroy();
            try { unlinkSync(destPath); } catch {}
          }
          return { tooLarge: true, bytesRead };
        }
        if (writeStream) {
          if (!writeStream.write(value)) {
            await new Promise((resolve) => writeStream.once('drain', resolve));
          }
        } else {
          chunks.push(Buffer.from(value));
        }
      }

      if (writeStream) {
        await new Promise((resolve, reject) => {
          writeStream.end((err) => (err ? reject(err) : resolve()));
        });
        return { tooLarge: false, bytesRead };
      }

      return { tooLarge: false, bytesRead, buffer: Buffer.concat(chunks) };
    } catch (err) {
      if (writeStream) {
        writeStream.destroy();
        try { unlinkSync(destPath); } catch {}
      }
      throw err;
    }
  }

  async function requestWithGuard(urlStr, opts = {}) {
    const maxBytes = opts.maxBytes ?? defaultMaxBytes;
    const timeoutMs = opts.timeoutMs ?? defaultTimeoutMs;
    const destPath = opts.destPath || null;
    const retries = opts.retries ?? maxRetries;
    let rateLimitRetried = false;

    for (let attempt = 0; attempt <= retries; attempt++) {
      await scheduleTurn(Boolean(opts.skipDelay));
      stats.requests++;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const { headers, isGitHubApi } = buildHeaders(urlStr, opts.headers);

      try {
        const res = await fetch(urlStr, {
          method: opts.method || 'GET',
          headers,
          redirect: 'follow',
          signal: controller.signal
        });

        const remaining = res.headers.get('x-ratelimit-remaining');
        const resetHeader = res.headers.get('x-ratelimit-reset');
        const isRateLimit =
          res.status === 429 ||
          (res.status === 403 && isGitHubApi && remaining === '0');

        if (isRateLimit) {
          stats.rateLimited++;
          const resetMs = resetHeader ? Number(resetHeader) * 1000 : Date.now() + 60_000;
          const waitSec = Math.min(900, Math.max(5, Math.ceil((resetMs - Date.now()) / 1000) + 2));
          logger?.warn(`触发限流 (${res.status}) -> ${urlStr}，remaining=${remaining ?? 'N/A'}`);

          if (!testMode && !rateLimitRetried) {
            rateLimitRetried = true;
            logger?.info(`全量模式限流退避休眠 ${waitSec}s 后重试...`);
            clearTimeout(timer);
            await sleep(waitSec * 1000);
            attempt--;
            continue;
          }

          clearTimeout(timer);
          return {
            ok: false,
            status: res.status,
            headers: res.headers,
            url: res.url || urlStr,
            rateLimited: true,
            error: `Rate limited (${res.status})`
          };
        }

        if (res.status >= 500 && attempt < retries) {
          stats.retries++;
          const backoff = 1500 * Math.pow(2, attempt);
          logger?.warn(`服务端错误 ${res.status} (${urlStr})，${backoff}ms 后重试 (${attempt + 1}/${retries})`);
          clearTimeout(timer);
          await sleep(backoff);
          continue;
        }

        if (!res.ok) {
          clearTimeout(timer);
          return {
            ok: false,
            status: res.status,
            headers: res.headers,
            url: res.url || urlStr,
            error: `HTTP ${res.status}`
          };
        }

        const bodyRes = await readBodyLimited(res, controller, maxBytes, destPath);
        clearTimeout(timer);

        if (bodyRes.tooLarge) {
          stats.skippedTooLarge++;
          logger?.warn(`文件体积超过上限 (${bodyRes.bytesRead} > ${maxBytes} bytes)，已熔断跳过: ${urlStr}`);
          return {
            ok: false,
            skipped: true,
            reason: 'FILE_TOO_LARGE',
            status: res.status,
            bytesRead: bodyRes.bytesRead,
            url: res.url || urlStr
          };
        }

        return {
          ok: true,
          status: res.status,
          headers: res.headers,
          url: res.url || urlStr,
          bytes: bodyRes.bytesRead,
          buffer: bodyRes.buffer
        };
      } catch (err) {
        clearTimeout(timer);
        if (attempt < retries) {
          stats.retries++;
          const backoff = 1500 * Math.pow(2, attempt);
          logger?.warn(`请求异常 (${err.message}) -> ${urlStr}，${backoff}ms 后重试 (${attempt + 1}/${retries})`);
          await sleep(backoff);
          continue;
        }
        stats.errors++;
        return {
          ok: false,
          status: 0,
          url: urlStr,
          error: err.message
        };
      }
    }

    return { ok: false, status: 0, url: urlStr, error: 'Exhausted retries' };
  }

  return {
    async fetchText(urlStr, opts = {}) {
      const res = await requestWithGuard(urlStr, opts);
      if (!res.ok) return res;
      return {
        ...res,
        text: res.buffer ? res.buffer.toString('utf8') : ''
      };
    },

    async fetchJson(urlStr, opts = {}) {
      const res = await requestWithGuard(urlStr, opts);
      if (!res.ok) return res;
      const text = res.buffer ? res.buffer.toString('utf8') : '';
      try {
        return {
          ...res,
          text,
          data: JSON.parse(text)
        };
      } catch (err) {
        stats.errors++;
        return {
          ok: false,
          status: res.status,
          url: res.url,
          text,
          error: `JSON 解析失败: ${err.message}`
        };
      }
    },

    async downloadFile(urlStr, destPath, opts = {}) {
      const res = await requestWithGuard(urlStr, { ...opts, destPath });
      if (!res.ok) return res;
      return {
        ok: true,
        status: res.status,
        bytes: res.bytes,
        path: destPath,
        url: res.url
      };
    },

    getStats() {
      return { ...stats };
    }
  };
}
