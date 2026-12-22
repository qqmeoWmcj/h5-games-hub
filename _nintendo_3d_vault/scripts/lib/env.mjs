/**
 * 环境变量与系统代理探测模块
 * 优先级：显式进程环境变量 > _nintendo_3d_vault/.env > macOS 系统代理自动探测
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * 解析本地 .env 文件，返回键值对象（不直接修改 process.env）
 * @param {string} envPath
 * @returns {Record<string, string>}
 */
export function loadDotEnv(envPath) {
  const parsed = {};
  if (!existsSync(envPath)) return parsed;

  const raw = readFileSync(envPath, 'utf8');
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const normalized = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eqIndex = normalized.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = normalized.slice(0, eqIndex).trim();
    let value = normalized.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      const commentIdx = value.indexOf(' #');
      if (commentIdx !== -1) value = value.slice(0, commentIdx).trim();
    }

    if (key) parsed[key] = value;
  }
  return parsed;
}

/**
 * 在 macOS 上通过 scutil --proxy 探测系统 HTTP/HTTPS 代理
 * @returns {{ httpProxy: string, httpsProxy: string } | null}
 */
export function detectMacOsProxy() {
  if (process.platform !== 'darwin') return null;

  try {
    const output = execFileSync('scutil', ['--proxy'], {
      encoding: 'utf8',
      timeout: 3000
    });

    const getVal = (field) => {
      const match = output.match(new RegExp(`^\\s*${field}\\s*:\\s*(.+)$`, 'm'));
      return match ? match[1].trim() : '';
    };

    let httpProxy = '';
    if (getVal('HTTPEnable') === '1') {
      const host = getVal('HTTPProxy');
      const port = getVal('HTTPPort');
      if (host && port) httpProxy = `http://${host}:${port}`;
    }

    let httpsProxy = '';
    if (getVal('HTTPSEnable') === '1') {
      const host = getVal('HTTPSProxy');
      const port = getVal('HTTPSPort');
      if (host && port) httpsProxy = `http://${host}:${port}`;
    }

    if (!httpProxy && !httpsProxy) return null;
    return {
      httpProxy: httpProxy || httpsProxy,
      httpsProxy: httpsProxy || httpProxy
    };
  } catch {
    return null;
  }
}

/**
 * 解析运行所需的环境变量与代理配置
 * @param {string} vaultRoot
 * @param {object} config
 */
export function resolveRuntimeEnv(vaultRoot, config = {}) {
  const env = { ...process.env };
  const dotEnv = loadDotEnv(path.join(vaultRoot, '.env'));

  for (const [key, val] of Object.entries(dotEnv)) {
    if ((env[key] === undefined || env[key] === '') && val !== '') {
      env[key] = val;
    }
  }

  let proxySource = 'none';
  const existingHttp = env.HTTPS_PROXY || env.https_proxy || env.HTTP_PROXY || env.http_proxy;

  if (existingHttp) {
    proxySource = (process.env.HTTPS_PROXY || process.env.HTTP_PROXY) ? 'process.env' : '.env';
  } else if (
    config?.network?.autoDetectMacOsSystemProxy !== false &&
    env.NO_AUTO_PROXY !== '1'
  ) {
    const detected = detectMacOsProxy();
    if (detected) {
      env.HTTP_PROXY = detected.httpProxy;
      env.HTTPS_PROXY = detected.httpsProxy;
      proxySource = 'macos-scutil';
    }
  }

  const httpProxy = env.HTTP_PROXY || env.http_proxy || '';
  const httpsProxy = env.HTTPS_PROXY || env.https_proxy || httpProxy;
  const hasGithubToken = Boolean(env.GITHUB_TOKEN && env.GITHUB_TOKEN.trim().length > 0);

  return {
    env,
    hasGithubToken,
    proxyInfo: {
      enabled: Boolean(httpProxy || httpsProxy),
      httpProxy,
      httpsProxy,
      source: proxySource
    }
  };
}
