#!/usr/bin/env node
/**
 * X 书签外链正文与 GitHub README 增量抓取器（零依赖 Node 22 ESM）
 * - 读取 05_x_bookmarks_study/raw_bookmarks.json 或 import_bookmarks.json
 * - 绝不硬爬 X/Twitter 登录墙；仅抓取书签中附带的 GitHub 仓库、教程博客与文档正文
 * - 缓存结果到 05_x_bookmarks_study/sources/ 并输出 sources_index.json 供精读子代理团深度阅读
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveRuntimeEnv } from './lib/env.mjs';
import { createHttpClient } from './lib/http.mjs';
import { createLogger } from './lib/logger.mjs';
import { isDone, loadState, markDone, markFailed, saveState } from './lib/state.mjs';
import { sanitizeSlug } from './lib/filter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const vaultRoot = path.resolve(__dirname, '..');
const studyDir = path.join(vaultRoot, '05_x_bookmarks_study');
const sourcesDir = path.join(studyDir, 'sources');
const sourcesIndexPath = path.join(studyDir, 'sources_index.json');

function readJsonSafe(p) {
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function writeAtomic(filePath, content) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  writeFileSync(tmp, content, 'utf8');
  renameSync(tmp, filePath);
}

function isTwitterHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'x.com' || h.endsWith('.x.com') || h === 'twitter.com' || h.endsWith('.twitter.com');
}

function extractUrlsFromBookmark(bm) {
  const urls = new Set();
  if (Array.isArray(bm.externalUrls)) {
    for (const u of bm.externalUrls) {
      const raw = typeof u === 'string' ? u : (u?.href || u?.url || '');
      if (typeof raw === 'string' && /^https?:\/\//i.test(raw.trim())) {
        urls.add(raw.trim());
      }
    }
  }
  const combined = `${bm.text || ''}\n${bm.fullText || ''}\n${bm.quotedText || ''}\n${bm.articleText || ''}`;
  const textMatches = combined.match(/https?:\/\/[^\s"'<>)\]]+/g) || [];
  for (const m of textMatches) {
    urls.add(m.replace(/[.,;:!?]+$/, ''));
  }
  return [...urls];
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function htmlToReadableText(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = decodeEntities(titleMatch?.[1] || '').replace(/\s+/g, ' ').trim();
  const descMatch =
    html.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["'](?:description|og:description)["']/i);
  const description = decodeEntities(descMatch?.[1] || '').replace(/\s+/g, ' ').trim();

  const bodyOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<(?:nav|header|footer|aside)\b[\s\S]*?<\/(?:nav|header|footer|aside)>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|pre|code|blockquote|section|article)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const lines = [];
  for (const rawLine of decodeEntities(bodyOnly).split(/\r?\n/)) {
    const clean = rawLine.replace(/\s+/g, ' ').trim();
    if (clean.length >= 3) lines.push(clean);
  }
  const text = lines.join('\n').slice(0, 12000);
  return { title, description, text };
}

function parseGithubRepoUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.hostname.toLowerCase() !== 'github.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!owner || !repo || ['topics', 'explore', 'search', 'orgs', 'settings', 'marketplace', 'sponsors'].includes(owner.toLowerCase())) {
      return null;
    }
    let mode = 'root';
    let branch = '';
    let subPath = '';
    if (parts.length >= 5 && (parts[2] === 'tree' || parts[2] === 'blob')) {
      mode = parts[2];
      branch = parts[3];
      subPath = parts.slice(4).join('/');
    }
    return { owner, repo, mode, branch, subPath };
  } catch {
    return null;
  }
}

async function resolveShortUrlIfNeeded(urlStr, logger) {
  try {
    const u = new URL(urlStr);
    if (u.hostname.toLowerCase() !== 't.co') return urlStr;
    const res = await fetch(urlStr, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(8000)
    });
    const loc = res.headers.get('location');
    if (loc && /^https?:\/\//i.test(loc)) {
      const target = new URL(loc);
      if (isTwitterHost(target.hostname)) return null;
      return target.toString();
    }
    return null;
  } catch (err) {
    logger?.debug?.(`短链解析跳过 (${urlStr}): ${err.message}`);
    return null;
  }
}

async function main() {
  if (!process.execArgv.includes('--use-env-proxy') && process.env.STUDY_FETCH_BOOTSTRAPPED !== '1') {
    const cfg = readJsonSafe(path.join(vaultRoot, 'config.json')) || {};
    const { env } = resolveRuntimeEnv(vaultRoot, cfg);
    env.STUDY_FETCH_BOOTSTRAPPED = '1';
    const r = spawnSync(
      process.execPath,
      ['--no-warnings', '--use-env-proxy', __filename, ...process.argv.slice(2)],
      { cwd: vaultRoot, env, stdio: 'inherit' }
    );
    process.exit(r.status ?? 0);
  }

  const config = readJsonSafe(path.join(vaultRoot, 'config.json')) || {};
  const logger = createLogger(path.join(vaultRoot, 'run_log.txt'));
  const statePath = path.join(vaultRoot, 'state.json');
  const state = loadState(statePath);
  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const http = createHttpClient({ config, logger, githubToken, testMode: true });

  const rawFiles = [
    path.join(studyDir, 'raw_bookmarks.json'),
    path.join(studyDir, 'expanded_tweets.json'),
    path.join(studyDir, 'expanded_batch1.json'),
    path.join(studyDir, 'expanded_batch2.json'),
    path.join(studyDir, 'import_bookmarks.json')
  ];
  const allBookmarks = [];
  for (const rf of rawFiles) {
    const data = readJsonSafe(rf);
    if (!data) continue;
    const arr = Array.isArray(data) ? data : (Array.isArray(data.bookmarks) ? data.bookmarks : []);
    allBookmarks.push(...arr);
  }

  if (allBookmarks.length === 0) {
    logger.info('[study_fetch] 尚未发现书签原始文件，跳过外链抓取。');
    return;
  }

  mkdirSync(sourcesDir, { recursive: true });
  const existingIdx = readJsonSafe(sourcesIndexPath);
  const byUrl = new Map();
  for (const item of existingIdx?.items || []) {
    if (item?.url) byUrl.set(item.url, item);
  }

  const candidateUrls = new Map();
  for (const bm of allBookmarks) {
    const urls = extractUrlsFromBookmark(bm);
    for (const rawUrl of urls) {
      if (!candidateUrls.has(rawUrl)) {
        candidateUrls.set(rawUrl, {
          tweetUrl: bm.tweetUrl || '',
          author: bm.authorHandle || bm.authorName || '',
          excerpt: String(bm.text || '').slice(0, 140)
        });
      }
    }
  }

  let fetched = 0;
  let skipped = 0;
  let failed = 0;

  for (const [origUrl, ref] of candidateUrls.entries()) {
    const resolved = await resolveShortUrlIfNeeded(origUrl, logger);
    if (!resolved) continue;

    let parsedUrl;
    try {
      parsedUrl = new URL(resolved);
    } catch {
      continue;
    }
    if (isTwitterHost(parsedUrl.hostname)) continue;
    if (['play.googleapis.com', 'daily-cloudcode-pa.googleapis.com'].includes(parsedUrl.hostname.toLowerCase())) continue;

    const stateKey = `study:url:${resolved}`;
    if (isDone(state, stateKey) && byUrl.has(resolved)) {
      skipped++;
      continue;
    }

    const hash = createHash('sha256').update(resolved).digest('hex').slice(0, 10);
    const gh = parseGithubRepoUrl(resolved);

    try {
      let title = parsedUrl.hostname;
      let summary = '';
      let content = '';
      let sourceKind = 'webpage';

      if (gh) {
        sourceKind = 'github';
        let branch = gh.branch || 'main';
        const repoRes = await http.fetchJson(`https://api.github.com/repos/${gh.owner}/${gh.repo}`);
        if (repoRes.ok && repoRes.data) {
          title = `${repoRes.data.full_name} (★${repoRes.data.stargazers_count ?? 0})`;
          summary = repoRes.data.description || '';
          branch = gh.branch || repoRes.data.default_branch || 'main';
        } else {
          title = `${gh.owner}/${gh.repo}`;
        }

        const candidateRawPaths = [];
        if (gh.mode === 'blob' && gh.subPath) {
          candidateRawPaths.push(gh.subPath);
        } else if (gh.mode === 'tree' && gh.subPath) {
          candidateRawPaths.push(`${gh.subPath}/SKILL.md`, `${gh.subPath}/README.md`, `${gh.subPath}/readme.md`);
        }
        candidateRawPaths.push('SKILL.md', 'README.md', 'readme.md', 'Readme.md');

        const parts = [];
        for (const rel of candidateRawPaths) {
          const encodedRel = rel.split('/').map(encodeURIComponent).join('/');
          const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/${encodeURIComponent(branch)}/${encodedRel}`;
          const rm = await http.fetchText(rawUrl);
          if (rm.ok && rm.text) {
            parts.push(`### 文件: \`${rel}\`\n\n${rm.text.split(/\r?\n/).slice(0, 260).join('\n')}`);
            if (parts.length >= 2 || gh.mode === 'root') break;
          }
        }
        content = parts.join('\n\n---\n\n');
      }

      if (!content) {
        const pageRes = await http.fetchText(resolved);
        if (!pageRes.ok || !pageRes.text) {
          markFailed(state, stateKey, pageRes.error || pageRes.reason || `HTTP ${pageRes.status}`);
          failed++;
          continue;
        }
        const parsed = htmlToReadableText(pageRes.text);
        title = parsed.title || title;
        summary = summary || parsed.description;
        content = parsed.text;
      }

      const fileName = `${hash}_${sanitizeSlug(title || parsedUrl.hostname)}.md`;
      const relPath = `05_x_bookmarks_study/sources/${fileName}`;
      const absPath = path.join(vaultRoot, relPath);

      const md = [
        `# ${title}`,
        '',
        `- **原外链**: ${resolved}`,
        `- **来源类型**: ${sourceKind}`,
        `- **关联书签作者**: ${ref.author || '未知'}`,
        `- **关联推文**: ${ref.tweetUrl || '无'}`,
        `- **推文摘录**: ${ref.excerpt.replace(/\r?\n+/g, ' ')}`,
        `- **页面简介**: ${summary || '无'}`,
        `- **抓取时间**: ${new Date().toISOString()}`,
        '',
        '## 提取正文 / README 节选',
        '',
        content || '_正文为空或需浏览器 JS 渲染_'
      ].join('\n');

      writeAtomic(absPath, `${md}\n`);
      byUrl.set(resolved, {
        url: resolved,
        title,
        sourceKind,
        localPath: relPath,
        tweetUrl: ref.tweetUrl,
        author: ref.author,
        fetchedAt: new Date().toISOString()
      });
      markDone(state, stateKey, { localPath: relPath, title });
      fetched++;
    } catch (err) {
      markFailed(state, stateKey, err);
      failed++;
    }
  }

  writeAtomic(
    sourcesIndexPath,
    `${JSON.stringify({ updatedAt: new Date().toISOString(), items: [...byUrl.values()] }, null, 2)}\n`
  );
  saveState(statePath, state);
  logger.info(`[study_fetch] 完成: 新抓=${fetched}, 跳过=${skipped}, 失败待续=${failed}, 总缓存=${byUrl.size}`);
}

main().catch((err) => {
  console.error(`[study_fetch] 异常: ${err.message}`);
  process.exit(1);
});
