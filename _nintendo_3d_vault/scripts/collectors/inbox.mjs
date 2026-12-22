/**
 * 渠道 4：本地收件箱半自动解析（inbox_links.txt + inbox_images/）
 * 严格遵守零外部依赖与 Twitter/X 零登录墙反爬准则
 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyDimension,
  escapeMdCell,
  evaluateAesthetic,
  inferReuseAdvice,
  inferVisualHighlights,
  sanitizeSlug
} from '../lib/filter.mjs';
import { createHttpClient } from '../lib/http.mjs';
import { isDone, loadState, markDone, markFailed, saveState } from '../lib/state.mjs';

const GITHUB_RESERVED_OWNERS = new Set([
  'about',
  'account',
  'apps',
  'collections',
  'contact',
  'customer-stories',
  'enterprise',
  'events',
  'explore',
  'features',
  'issues',
  'login',
  'logout',
  'marketplace',
  'new',
  'notifications',
  'orgs',
  'pricing',
  'pulls',
  'search',
  'security',
  'settings',
  'signup',
  'site',
  'sponsors',
  'team',
  'topics',
  'trending'
]);

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function getDefaultVaultRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
}

function readJsonSafe(filePath, fallback = null) {
  if (!existsSync(filePath)) return fallback;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeTextAtomic(filePath, content) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  writeFileSync(tmpPath, content, 'utf8');
  renameSync(tmpPath, filePath);
}

function writeJsonAtomic(filePath, data) {
  writeTextAtomic(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function createBudgetGuard(budget, fallbackMax) {
  let localRemaining = Number.isFinite(budget) ? budget : fallbackMax;
  return {
    hasRemaining() {
      if (!budget || typeof budget === 'number') return localRemaining > 0;
      if (typeof budget.hasRemaining === 'function') return Boolean(budget.hasRemaining());
      if (typeof budget.canSpend === 'function') return Boolean(budget.canSpend(1));
      if (typeof budget.remaining === 'number') return budget.remaining > 0;
      if (typeof budget.limit === 'number' && typeof budget.used === 'number') {
        return budget.used < budget.limit;
      }
      return localRemaining > 0;
    },
    consume(n = 1) {
      if (!budget || typeof budget === 'number') {
        if (localRemaining < n) return false;
        localRemaining -= n;
        return true;
      }
      if (typeof budget.consume === 'function') {
        return budget.consume(n) !== false;
      }
      if (typeof budget.take === 'function') {
        return budget.take(n) !== false;
      }
      if (typeof budget.remaining === 'number') {
        if (budget.remaining < n) return false;
        budget.remaining -= n;
        if (typeof budget.used === 'number') budget.used += n;
        return true;
      }
      if (typeof budget.limit === 'number' && typeof budget.used === 'number') {
        if (budget.used + n > budget.limit) return false;
        budget.used += n;
        return true;
      }
      if (localRemaining < n) return false;
      localRemaining -= n;
      return true;
    }
  };
}

function shortSha256(input, len = 10) {
  return createHash('sha256').update(input).digest('hex').slice(0, len);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '未知';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  const namedMap = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
    '&apos;': "'",
    '&nbsp;': ' '
  };
  return String(str)
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39|#x27);/gi, (m) => namedMap[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    });
}

function cleanInlineText(str) {
  return decodeHtmlEntities(String(str || ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isTwitterOrXHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  return (
    host === 'x.com' ||
    host === 'twitter.com' ||
    host.endsWith('.x.com') ||
    host.endsWith('.twitter.com')
  );
}

/**
 * 解析 inbox_links.txt：忽略空行与 # 注释，提取首个 URL 与可选 [...] 备注
 */
function parseInboxLinksFile(filePath) {
  if (!existsSync(filePath)) return [];
  const raw = readFileSync(filePath, 'utf8');
  const entries = [];
  const seen = new Map();

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const urlMatch = line.match(/https?:\/\/\S+/);
    if (!urlMatch) continue;

    let url = urlMatch[0].replace(/["'<>.,;]+$/, '');
    // 若 URL 紧挨着中文/英文方括号备注如 https://example.com[备注]
    const inlineBracketIdx = url.indexOf('[');
    if (inlineBracketIdx > 0 && url.includes(']', inlineBracketIdx)) {
      url = url.slice(0, inlineBracketIdx);
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(url);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') continue;
    } catch {
      continue;
    }

    const normalizedUrl = parsedUrl.href;
    const afterUrl = line.slice(line.indexOf(url) + url.length).trim();

    const bracketNotes = [];
    for (const m of afterUrl.matchAll(/\[([^\]]+)\]/g)) {
      const val = m[1].trim();
      if (val) bracketNotes.push(val);
    }

    const plainRemainder = afterUrl.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (plainRemainder) bracketNotes.push(plainRemainder);

    const note = bracketNotes.join(' / ');
    const tags = bracketNotes
      .flatMap((seg) => seg.split(/[/,，|]+/))
      .map((t) => t.trim())
      .filter(Boolean);

    if (seen.has(normalizedUrl)) {
      const existing = seen.get(normalizedUrl);
      if (note && !existing.note.includes(note)) {
        existing.note = existing.note ? `${existing.note} / ${note}` : note;
      }
      for (const tag of tags) {
        if (!existing.tags.includes(tag)) existing.tags.push(tag);
      }
      continue;
    }

    const item = { url: normalizedUrl, parsedUrl, note, tags };
    seen.set(normalizedUrl, item);
    entries.push(item);
  }

  return entries;
}

function parseMetaTags(html) {
  const metaMap = new Map();
  const metaRegex = /<meta\b([^>]+)>/gi;
  for (const match of html.matchAll(metaRegex)) {
    const attrsRaw = match[1];
    const attrs = {};
    const attrRegex = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
    for (const am of attrsRaw.matchAll(attrRegex)) {
      const key = am[1].toLowerCase();
      const val = am[2] ?? am[3] ?? am[4] ?? '';
      attrs[key] = decodeHtmlEntities(val).trim();
    }
    const prop = (attrs.property || attrs.name || '').toLowerCase();
    if (prop && attrs.content && !metaMap.has(prop)) {
      metaMap.set(prop, attrs.content.replace(/\s+/g, ' ').trim());
    }
  }
  return metaMap;
}

function parseHtmlMetadata(html, baseUrl) {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? cleanInlineText(titleMatch[1]) : '';
  const metas = parseMetaTags(html);

  const ogTitle = metas.get('og:title') || metas.get('twitter:title') || '';
  const ogDescription =
    metas.get('og:description') ||
    metas.get('description') ||
    metas.get('twitter:description') ||
    '';

  let ogImage = metas.get('og:image') || metas.get('twitter:image') || '';
  if (ogImage) {
    try {
      ogImage = new URL(ogImage, baseUrl).href;
    } catch {
      ogImage = '';
    }
  }

  return {
    title: ogTitle || rawTitle,
    htmlTitle: rawTitle,
    description: ogDescription,
    ogImage
  };
}

function cleanMatchedUrl(raw) {
  return decodeHtmlEntities(raw).replace(/[),.;"'<>\\]+$/, '');
}

/**
 * 从 HTML / 文本中抽取高价值外链：
 * github.com/<owner>/<repo>、codepen.io、itch.io、kenney.nl、poly.pizza、quaternius.com
 */
function extractHighValueLinks(rawText, selfUrl = '') {
  if (!rawText) return [];
  const text = decodeHtmlEntities(String(rawText));
  const found = new Set();

  let selfCanonical = '';
  try {
    selfCanonical = new URL(selfUrl).href.replace(/\/+$/, '');
  } catch {
    selfCanonical = '';
  }

  const addIfValid = (candidate) => {
    const cleaned = cleanMatchedUrl(candidate);
    if (!cleaned) return;
    try {
      const u = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
      const norm = u.href.replace(/\/+$/, '');
      if (selfCanonical && norm === selfCanonical) return;
      found.add(u.href);
    } catch {
      // 忽略非法 URL
    }
  };

  // 1. GitHub 仓库链接 (github.com/<owner>/<repo>)
  const ghRegex =
    /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:[/?#][^\s"'<>)]*)?/gi;
  for (const m of text.matchAll(ghRegex)) {
    const owner = m[1];
    const repo = m[2].replace(/\.git$/i, '');
    if (!owner || !repo) continue;
    if (GITHUB_RESERVED_OWNERS.has(owner.toLowerCase())) continue;
    if (repo.includes('.') && /\.(png|jpe?g|gif|svg|css|js|ico|webp)$/i.test(repo)) continue;
    addIfValid(`https://github.com/${owner}/${repo}`);
  }

  // 2. CodePen
  const codepenRegex =
    /(?:https?:\/\/)?(?:www\.)?codepen\.io\/[A-Za-z0-9_.-]+\/(?:pen|full|debug|details)\/[A-Za-z0-9_-]+/gi;
  for (const m of text.matchAll(codepenRegex)) {
    addIfValid(m[0]);
  }

  // 3. itch.io (子域名作品页与主站路径)
  const itchRegex =
    /https?:\/\/(?:[A-Za-z0-9_-]+\.itch\.io(?:\/[A-Za-z0-9_./-]*)?|(?:www\.)?itch\.io\/[A-Za-z0-9_./-]+)/gi;
  for (const m of text.matchAll(itchRegex)) {
    addIfValid(m[0]);
  }

  // 4. kenney.nl
  const kenneyRegex =
    /(?:https?:\/\/)?(?:www\.)?kenney\.nl(?:\/assets(?:\/[A-Za-z0-9_.:/-]*)?)?/gi;
  for (const m of text.matchAll(kenneyRegex)) {
    if (m[0].includes('kenney.nl/assets') || /^https?:\/\//i.test(m[0])) {
      addIfValid(m[0]);
    }
  }

  // 5. poly.pizza
  const polyRegex = /(?:https?:\/\/)?(?:www\.)?poly\.pizza\/[A-Za-z0-9_./-]+/gi;
  for (const m of text.matchAll(polyRegex)) {
    addIfValid(m[0]);
  }

  // 6. quaternius.com
  const quatRegex = /(?:https?:\/\/)?(?:www\.)?quaternius\.com(?:\/[A-Za-z0-9_./-]*)?/gi;
  for (const m of text.matchAll(quatRegex)) {
    addIfValid(m[0]);
  }

  return Array.from(found).slice(0, 30);
}

/**
 * 安全处理 Twitter / X 链接：严禁硬爬登录墙，仅当开启 tryTwitterOembed 时调用免登录公开 oEmbed
 */
async function handleTwitterLink(entry, { config, http, logger }) {
  const { url, note, tags } = entry;
  const nowIso = new Date().toISOString();
  const tryOembed = config?.inbox?.tryTwitterOembed === true;

  const baseRecord = {
    id: `inbox-link-${shortSha256(url)}`,
    title: note ? `X 灵感：${note}` : `X 推文灵感 (${entry.parsedUrl.pathname.slice(0, 40)})`,
    sourceUrl: url,
    finalUrl: url,
    localPath: '04_inbox_processed/links_archive.md',
    dimension: '收件箱灵感',
    category: 'inbox_link',
    source: 'inbox:x',
    license: '参考原推文作者声明（仅作灵感参考）',
    stars: null,
    tags,
    note,
    description: '',
    ogImage: '',
    extractedLinks: [],
    status: 'pending_manual_review',
    manualReviewHint: '',
    updatedAt: nowIso
  };

  if (!tryOembed) {
    const combined = `${note} ${tags.join(' ')} ${url}`;
    const aes = evaluateAesthetic(combined, config);
    return {
      ...baseRecord,
      status: 'pending_manual_review',
      manualReviewHint:
        '配置已关闭 tryTwitterOembed，未向 X/Twitter 发起任何请求。请人工查看原推文并把其中的 GitHub / CodePen / Demo / 素材站外链补录至 inbox_links.txt，或截图放入 inbox_images/。',
      aestheticScore: aes.score,
      aestheticPassed: aes.passed,
      visualHighlights: note || 'X 推文视觉灵感（待人工补录细节）',
      reuseAdvice: '人工补录推文对应 GitHub/Demo 链接或截图至 inbox_images/ 后进一步拆解参数'
    };
  }

  const oembedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}&omit_script=true`;
  logger?.info(`尝试免登录公开 oEmbed 解析 X 链接: ${url}`);

  let res;
  try {
    res = await http.fetchJson(oembedUrl, { timeoutMs: 12000, retries: 1 });
  } catch (err) {
    res = { ok: false, error: err?.message || 'oEmbed 请求异常' };
  }

  if (!res?.ok || !res?.data) {
    logger?.warn(`X oEmbed 无法获取（${res?.error || res?.status || 'unknown'}），已安全降级待人工复核: ${url}`);
    const combined = `${note} ${tags.join(' ')} ${url}`;
    const aes = evaluateAesthetic(combined, config);
    return {
      ...baseRecord,
      status: 'pending_manual_review',
      manualReviewHint:
        `免登录公开 oEmbed 不可用（${res?.error || `HTTP ${res?.status || 0}`}），严禁硬爬登录墙已安全跳过。请打开原推文将附带的 GitHub / CodePen / 素材链接追加至 inbox_links.txt，或截图保存至 inbox_images/。`,
      aestheticScore: aes.score,
      aestheticPassed: aes.passed,
      visualHighlights: note || 'X 推文视觉灵感（oEmbed 受限，待人工补录）',
      reuseAdvice: '将推文内的代码库/Demo 链接补录进 inbox_links.txt，或把截图存入 inbox_images/ 生成视觉分析模板'
    };
  }

  const authorName = cleanInlineText(res.data.author_name || '');
  const htmlBody = String(res.data.html || '');
  const tweetText = cleanInlineText(htmlBody);
  const extractedLinks = extractHighValueLinks(htmlBody, url);

  const combined = [authorName, tweetText, note, tags.join(' '), ...extractedLinks].join(' ');
  const aes = evaluateAesthetic(combined, config);
  const subDim = classifyDimension(combined, '光影/着色器');
  const highlights = note
    ? `${note}；${inferVisualHighlights(combined, aes.matchedPositive)}`
    : inferVisualHighlights(combined, aes.matchedPositive);

  const hasHighValue = extractedLinks.length > 0;
  return {
    ...baseRecord,
    title: authorName
      ? `@${authorName}${note ? ` - ${note}` : ' 推文视觉灵感'}`
      : baseRecord.title,
    description: tweetText.slice(0, 320),
    extractedLinks,
    status: hasHighValue ? 'oembed_resolved' : 'pending_manual_review',
    manualReviewHint: hasHighValue
      ? ''
      : '已通过公开 oEmbed 获取推文正文，但正文未含直达 GitHub/CodePen/素材站外链（可能为短链或纯视频/图片）。建议人工打开原推文补录外链到 inbox_links.txt 或保存截图至 inbox_images/。',
    aestheticScore: aes.score,
    aestheticPassed: aes.passed,
    visualHighlights: highlights,
    reuseAdvice: hasHighValue
      ? `优先抓取已识别外链（${extractedLinks.slice(0, 2).join(', ')}）并结合 ${inferReuseAdvice(subDim, '', combined)}`
      : inferReuseAdvice(subDim, '', combined)
  };
}

/**
 * 处理普通公开网页 URL
 */
async function handlePublicLink(entry, { config, http, logger }) {
  const { url, parsedUrl, note, tags } = entry;
  const nowIso = new Date().toISOString();
  const hostLabel = parsedUrl.hostname.replace(/^www\./, '');

  logger?.info(`解析收件箱公开链接: ${url}`);
  const res = await http.fetchText(url, { maxBytes: 2 * 1024 * 1024 });

  if (!res.ok) {
    return {
      ok: false,
      error: res.error || `HTTP ${res.status}`,
      record: {
        id: `inbox-link-${shortSha256(url)}`,
        title: note || `${hostLabel}${parsedUrl.pathname}`,
        sourceUrl: url,
        finalUrl: res.url || url,
        localPath: '04_inbox_processed/links_archive.md',
        dimension: '收件箱灵感',
        category: 'inbox_link',
        source: `inbox:${hostLabel}`,
        license: '参考原站许可（仅作参考学习）',
        stars: null,
        tags,
        note,
        description: '',
        ogImage: '',
        extractedLinks: [],
        status: 'fetch_failed',
        manualReviewHint: `抓取失败（${res.error || `HTTP ${res.status}`}），可检查网络代理后重跑，或手动补充详情。`,
        aestheticScore: 0,
        aestheticPassed: false,
        visualHighlights: note || '链接暂未抓取成功',
        reuseAdvice: '网络恢复后重跑脚本重新拉取，或直接查看原页面提取关键代码/参数',
        updatedAt: nowIso
      }
    };
  }

  const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();
  const isTextLike =
    !contentType ||
    contentType.includes('text/') ||
    contentType.includes('json') ||
    contentType.includes('xml') ||
    contentType.includes('xhtml') ||
    contentType.includes('javascript');

  if (!isTextLike) {
    const combined = `${note} ${tags.join(' ')} ${url}`;
    const aes = evaluateAesthetic(combined, config);
    return {
      ok: true,
      record: {
        id: `inbox-link-${shortSha256(url)}`,
        title: note || path.basename(parsedUrl.pathname) || hostLabel,
        sourceUrl: url,
        finalUrl: res.url || url,
        localPath: '04_inbox_processed/links_archive.md',
        dimension: '收件箱灵感',
        category: 'inbox_link',
        source: `inbox:${hostLabel}`,
        license: '参考原站许可（仅作参考学习）',
        stars: null,
        tags,
        note,
        description: `直链资源 (${contentType})`,
        ogImage: contentType.startsWith('image/') ? url : '',
        extractedLinks: [],
        status: 'ok',
        manualReviewHint: '',
        aestheticScore: aes.score,
        aestheticPassed: aes.passed,
        visualHighlights: note || `外部媒体/资源直链 (${contentType})`,
        reuseAdvice: '按需下载或参考该资源直链（注意原站版权许可）',
        updatedAt: nowIso
      }
    };
  }

  const html = res.text || '';
  const meta = parseHtmlMetadata(html, res.url || url);
  const extractedLinks = extractHighValueLinks(html, res.url || url);

  const title = meta.title || note || `${hostLabel}${parsedUrl.pathname}`;
  const combined = [title, meta.description, note, tags.join(' '), url].filter(Boolean).join(' ');
  const aes = evaluateAesthetic(combined, config);
  const subDim = classifyDimension(combined, '光影/着色器');
  const highlights = note
    ? `${note}；${inferVisualHighlights(combined, aes.matchedPositive)}`
    : inferVisualHighlights(combined, aes.matchedPositive);

  return {
    ok: true,
    record: {
      id: `inbox-link-${shortSha256(url)}`,
      title,
      sourceUrl: url,
      finalUrl: res.url || url,
      localPath: '04_inbox_processed/links_archive.md',
      dimension: '收件箱灵感',
      category: 'inbox_link',
      source: `inbox:${hostLabel}`,
      license: hostLabel.includes('github.com') ? '参考原仓库 LICENSE' : '参考原站许可（仅作参考学习）',
      stars: null,
      tags,
      note,
      description: meta.description.slice(0, 400),
      ogImage: meta.ogImage,
      extractedLinks,
      status: 'ok',
      manualReviewHint: '',
      aestheticScore: aes.score,
      aestheticPassed: aes.passed,
      visualHighlights: highlights,
      reuseAdvice: inferReuseAdvice(subDim, '', combined),
      updatedAt: nowIso
    }
  };
}

function renderLinksArchiveMarkdown(items, updatedAt) {
  const total = items.length;
  const okCount = items.filter((it) => it.status === 'ok' || it.status === 'oembed_resolved').length;
  const pendingCount = items.filter((it) => it.status === 'pending_manual_review').length;
  const failedCount = items.filter((it) => it.status === 'fetch_failed').length;

  const lines = [
    '# 本地收件箱外链汇总（Inbox Links Archive）',
    '',
    `> 最后更新：${updatedAt} | 总计：${total} | 已解析：${okCount} | 待人工补录：${pendingCount} | 抓取失败：${failedCount}`,
    '',
    '## 一览表',
    '',
    '| 标题 | 原链接 | 状态 | 标签/备注 | 抽取的高价值外链数 | 核心视觉亮点 |',
    '| --- | --- | --- | --- | --- | --- |'
  ];

  for (const item of items) {
    const titleCell = escapeMdCell(item.title);
    const linkCell = `[打开链接](${item.sourceUrl})`;
    const statusCell = escapeMdCell(item.status);
    const noteCell = escapeMdCell(item.note || (item.tags || []).join(', ') || '-');
    const extCount = Array.isArray(item.extractedLinks) ? item.extractedLinks.length : 0;
    const hlCell = escapeMdCell(item.visualHighlights || '-');
    lines.push(`| ${titleCell} | ${linkCell} | ${statusCell} | ${noteCell} | ${extCount} | ${hlCell} |`);
  }

  lines.push('', '## 详细解析记录', '');

  for (const item of items) {
    lines.push(`### ${item.title}`);
    lines.push('');
    lines.push(`- **原链接**：${item.sourceUrl}`);
    if (item.finalUrl && item.finalUrl !== item.sourceUrl) {
      lines.push(`- **跳转后地址**：${item.finalUrl}`);
    }
    lines.push(`- **状态**：\`${item.status}\``);
    if (item.note) lines.push(`- **备注/标签**：${item.note}`);
    if (item.description) lines.push(`- **页面/推文摘要**：${item.description}`);
    if (item.ogImage) lines.push(`- **预览图 (og:image)**：${item.ogImage}`);
    if (item.visualHighlights) lines.push(`- **核心视觉亮点**：${item.visualHighlights}`);
    if (item.reuseAdvice) lines.push(`- **推荐复用方式**：${item.reuseAdvice}`);
    if (item.manualReviewHint) {
      lines.push(`- **人工补录提示**：${item.manualReviewHint}`);
    }
    if (Array.isArray(item.extractedLinks) && item.extractedLinks.length > 0) {
      lines.push('- **提取的高价值外链**：');
      for (const ext of item.extractedLinks) {
        lines.push(`  - ${ext}`);
      }
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

/**
 * 递归收集 inbox_images 下的目标图片文件（跳过 .gitkeep 与隐藏文件）
 */
function scanImageFiles(rootDir, allowedExts, currentDir = rootDir) {
  if (!existsSync(currentDir)) return [];
  const results = [];
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === '.gitkeep') continue;
    const absPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanImageFiles(rootDir, allowedExts, absPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (allowedExts.has(ext)) {
        results.push({
          absPath,
          relFromImagesDir: path.relative(rootDir, absPath)
        });
      }
    }
  }
  return results.sort((a, b) => a.relFromImagesDir.localeCompare(b.relFromImagesDir));
}

/**
 * 解析 PNG IHDR 宽高（仅读取 16..24 字节，非 PNG 返回 null）
 */
function readPngDimensions(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 24) return null;
  if (!buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  if (buffer.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return { width, height };
}

function renderImageReviewTemplate({
  fileName,
  relImgFromReviewMd,
  relImgFromVault,
  hash,
  fileSizeFormatted,
  fileSizeBytes,
  resolutionText,
  createdAt
}) {
  return `# 任天堂 3D 视觉参数拆解模板：${fileName}

> 生成时间：${createdAt} | 指纹：\`${hash}\` | 原图位置：\`${relImgFromVault}\`

## 1. 基础资产信息

- **原图预览与链接**：[查看原图 (${fileName})](${relImgFromReviewMd})
- **文件大小**：${fileSizeFormatted}（${fileSizeBytes} bytes）
- **图像分辨率**：${resolutionText}

![${fileName}](${relImgFromReviewMd})

---

## 2. 任天堂 3D 视觉参数分析清单（待 AI / 人工填写）

### A. 主配色盘与高饱和点缀色
- [ ] **主环境色（地面 / 草坪 / 天空）**：\`#______\`、\`#______\`
- [ ] **中景建筑 / 道具暖灰基底**：\`#______\`、\`#______\`
- [ ] **高饱和点缀色（主角色 / 金币 / 旗帜 / UI 强调）**：\`#______\`、\`#______\`
- [ ] **暗部色调倾向**：是否避免纯黑阴影，改用暖紫 / 钴蓝 / 暖棕暗部？ \`__________________\`

### B. 打光方向与暖调半球光色温
- [ ] **主平行光（DirectionalLight）方位与仰角**：方位角 \`___°\` / 仰角 \`___°\`，光色建议（如 \`#FFF4D6\` 暖阳）\`#______\`，强度 \`___\`
- [ ] **暖调半球光（HemisphereLight）**：天空色 \`#______\`，地面反弹色 \`#______\`，强度 \`___\`
- [ ] **环境光（AmbientLight）兜底比例**：强度 \`___\`（保持通透不过曝）

### C. 柔和 / 圆形接触阴影
- [ ] **主阴影类型**：\`PCFSoftShadowMap\` / 阴影贴图分辨率 \`1024x1024\` 或 \`2048x2048\` / \`shadow.bias = -0.0005\`
- [ ] **阴影边缘柔和度**：\`shadow.radius = ___\` / 相机正交阴影盒尺寸 \`___\`
- [ ] **角色与道具脚底圆形接触阴影（Contact / Blob Shadow）**：半径 \`___\`，透明度 \`___\`，贴地微偏移 \`y = 0.02\`

### D. 材质粗糙度与 Toon / 粘土光泽感
- [ ] **材质路线**：\`MeshStandardMaterial（粘土/玩具感）\` / \`MeshToonMaterial（色阶卡通）\` / \`自定义 onBeforeCompile\`
- [ ] **粗糙度与金属度区间**：\`roughness: 0.__ ~ 0.__\`，\`metalness: 0.0 ~ 0.__\`
- [ ] **Toon 渐变阶梯 / 边缘轮廓光（Rim / Fresnel）**：阶梯数 \`___\` 阶，边缘提亮颜色 \`#______\`

### E. 移轴景深强度（Tilt-Shift / Bokeh）
- [ ] **微缩玩具相机 FOV**：\`__°\`（推荐 \`26° ~ 38°\` 窄视角营造箱庭微缩感）
- [ ] **对焦距离（focus）**：\`___\`
- [ ] **虚化光圈与最大模糊（aperture / maxblur）**：\`aperture: ____\` / \`maxblur: ____\`

### F. UI 圆角与弹跳动效（如截图含 HUD）
- [ ] **控件圆角与描边规范**：圆角 \`___px\` / 白色或深棕描边 \`___px\` / 底部立体投影 \`___px\`
- [ ] **交互弹跳曲线（Juice）**：按下 \`scale(0.92)\` -> 回弹 \`scale(1.06)\` -> 归位 \`scale(1.0)\`（耗时 \`___ms\`）

---

## 3. Three.js 复刻参数草稿（可直接改写后投入场景）

\`\`\`js
// Three.js 任天堂风格化参数草稿（待结合上方清单填入实际观测数值）
export const NINTENDO_STYLE_PRESET = {
  palette: {
    sky: '#8AD4FF',
    groundWarm: '#9BE068',
    accentRed: '#FF4B4B',
    shadowTint: '#5B6496'
  },
  lighting: {
    hemisphere: { skyColor: '#BCE8FF', groundColor: '#FFE5B4', intensity: 0.9 },
    directional: { color: '#FFF4D6', intensity: 1.6, position: [12, 20, 10], shadowRadius: 4 }
  },
  material: {
    mode: 'clay-standard', // 'clay-standard' | 'toon-gradient'
    roughness: 0.65,
    metalness: 0.04
  },
  cameraAndDof: {
    fov: 32,
    tiltShift: { enabled: true, focus: 18.0, aperture: 0.00025, maxblur: 0.012 }
  }
};
\`\`\`
`;
}

/**
 * 渠道 4 入口：运行本地收件箱采集器（链接解析 + 本地图片模板生成）
 * @param {object} ctx
 */
export async function runInboxCollector(ctx = {}) {
  const vaultRoot = ctx.vaultRoot || ctx.rootDir || ctx.baseDir || getDefaultVaultRoot();
  const config =
    ctx.config ||
    readJsonSafe(path.join(vaultRoot, 'config.json'), {}) ||
    {};
  const logger = ctx.logger || console;
  const testMode = Boolean(ctx.testMode);
  const http = ctx.http || createHttpClient({ config, logger, testMode });

  const ownStatePath = path.join(vaultRoot, 'state.json');
  const usingExternalState = Boolean(ctx.state);
  const state = ctx.state || loadState(ownStatePath);

  const persistState = () => {
    if (typeof ctx.saveState === 'function') {
      ctx.saveState();
    } else if (ctx.statePath) {
      saveState(ctx.statePath, state);
    } else if (!usingExternalState) {
      saveState(ownStatePath, state);
    }
  };

  const maxInboxItems = testMode ? (config?.testMode?.maxInboxItems ?? 5) : Infinity;
  const budget = createBudgetGuard(ctx.budget, config?.limits?.maxTotalTargetsPerRun ?? 120);

  const processedDir = path.join(vaultRoot, '04_inbox_processed');
  const linksFile = path.resolve(vaultRoot, config?.inbox?.linksFile || 'inbox_links.txt');
  const linksArchiveJsonPath = path.join(processedDir, 'links_archive.json');
  const linksArchiveMdPath = path.join(processedDir, 'links_archive.md');

  const imagesDir = path.resolve(vaultRoot, config?.inbox?.imagesDir || 'inbox_images');
  const imageReviewsDir = path.join(processedDir, 'image_reviews');
  const imagesIndexJsonPath = path.join(processedDir, 'images_index.json');

  mkdirSync(processedDir, { recursive: true });
  mkdirSync(imageReviewsDir, { recursive: true });

  logger?.section?.('渠道 4：本地收件箱解析 (Inbox Collector)');

  // 1. 解析 inbox_links.txt
  const linkEntries = parseInboxLinksFile(linksFile);
  const existingLinksDoc = readJsonSafe(linksArchiveJsonPath, { updatedAt: null, items: [] });
  const linkMap = new Map();
  for (const item of Array.isArray(existingLinksDoc?.items) ? existingLinksDoc.items : []) {
    if (item?.sourceUrl) linkMap.set(item.sourceUrl, item);
  }

  let linksProcessed = 0;
  let linksSkipped = 0;
  let linksFailed = 0;
  let linksPendingReview = 0;

  for (const entry of linkEntries) {
    const stateKey = `inbox:link:${entry.url}`;

    if (isDone(state, stateKey) && linkMap.has(entry.url)) {
      linksSkipped++;
      continue;
    }
    if (linksProcessed >= maxInboxItems) {
      logger?.info?.(`testMode 已达到 maxInboxItems (${maxInboxItems}) 上限，停止继续解析新链接`);
      break;
    }
    if (!budget.hasRemaining()) {
      logger?.warn?.('全局运行预算耗尽，停止解析剩余收件箱链接');
      break;
    }

    budget.consume(1);
    linksProcessed++;

    if (isTwitterOrXHost(entry.parsedUrl.hostname)) {
      const record = await handleTwitterLink(entry, { config, http, logger });
      linkMap.set(record.sourceUrl, record);
      if (record.status === 'pending_manual_review') linksPendingReview++;
      markDone(state, stateKey, { status: record.status, title: record.title });
      persistState();
    } else {
      const result = await handlePublicLink(entry, { config, http, logger });
      linkMap.set(result.record.sourceUrl, result.record);
      if (result.ok) {
        markDone(state, stateKey, { status: result.record.status, title: result.record.title });
      } else {
        linksFailed++;
        markFailed(state, stateKey, result.error);
      }
      persistState();
    }
  }

  const nowIso = new Date().toISOString();
  const mergedLinks = Array.from(linkMap.values());
  writeJsonAtomic(linksArchiveJsonPath, {
    updatedAt: nowIso,
    items: mergedLinks
  });
  writeTextAtomic(linksArchiveMdPath, renderLinksArchiveMarkdown(mergedLinks, nowIso));

  // 2. 扫描 inbox_images/ 生成视觉分析模板
  const allowedExts = new Set(
    (config?.inbox?.imageExtensions || ['.png', '.jpg', '.jpeg', '.webp']).map((ext) =>
      ext.toLowerCase()
    )
  );
  const imageFiles = scanImageFiles(imagesDir, allowedExts);
  const existingImagesDoc = readJsonSafe(imagesIndexJsonPath, { updatedAt: null, items: [] });
  const imageMap = new Map();
  for (const item of Array.isArray(existingImagesDoc?.items) ? existingImagesDoc.items : []) {
    const key = item?.hash || item?.id;
    if (key) imageMap.set(key, item);
  }

  let imagesProcessed = 0;
  let imagesSkipped = 0;

  for (const img of imageFiles) {
    const fileBuffer = readFileSync(img.absPath);
    const hash = shortSha256(fileBuffer, 10);
    const stateKey = `inbox:img:${hash}`;

    const existingItem = imageMap.get(hash);
    const existingReviewExists =
      existingItem?.localPath && existsSync(path.join(vaultRoot, existingItem.localPath));

    if (isDone(state, stateKey) && existingItem && existingReviewExists) {
      imagesSkipped++;
      continue;
    }
    if (imagesProcessed >= maxInboxItems) {
      logger?.info?.(`testMode 已达到 maxInboxItems (${maxInboxItems}) 上限，停止生成更多图片模板`);
      break;
    }
    if (!budget.hasRemaining()) {
      logger?.warn?.('全局运行预算耗尽，停止生成剩余图片模板');
      break;
    }

    budget.consume(1);
    imagesProcessed++;

    const stats = statSync(img.absPath);
    const fileSizeBytes = stats.size;
    const fileSizeFormatted = formatBytes(fileSizeBytes);

    const ext = path.extname(img.absPath).toLowerCase();
    const pngDims = ext === '.png' ? readPngDimensions(fileBuffer) : null;
    const resolutionText = pngDims
      ? `${pngDims.width} x ${pngDims.height}`
      : '未知（非 PNG 或未读取解码）';

    const fileName = path.basename(img.absPath);
    const baseName = path.basename(img.relFromImagesDir, ext);
    const slug = sanitizeSlug(baseName);
    const reviewFileName = `${hash}_${slug}.md`;
    const reviewAbsPath = path.join(imageReviewsDir, reviewFileName);
    const reviewRelFromVault = path.posix.join('04_inbox_processed', 'image_reviews', reviewFileName);

    const imagesSubDirName = path.posix.normalize(
      (config?.inbox?.imagesDir || 'inbox_images').replace(/\\/g, '/')
    );
    const relImgFromVault = path.posix.join(
      imagesSubDirName,
      img.relFromImagesDir.replace(/\\/g, '/')
    );
    const relImgFromReviewMd = path.posix.relative(
      '04_inbox_processed/image_reviews',
      relImgFromVault
    );

    const templateMd = renderImageReviewTemplate({
      fileName,
      relImgFromReviewMd,
      relImgFromVault,
      hash,
      fileSizeFormatted,
      fileSizeBytes,
      resolutionText,
      createdAt: nowIso
    });
    writeTextAtomic(reviewAbsPath, templateMd);

    const imageRecord = {
      id: `inbox-img-${hash}`,
      title: `参考图：${fileName}`,
      sourceUrl: '',
      localPath: reviewRelFromVault,
      imagePath: relImgFromVault,
      hash,
      fileSizeBytes,
      fileSizeFormatted,
      dimensions: resolutionText,
      dimension: '收件箱灵感',
      category: 'inbox_image',
      source: 'inbox:image',
      license: '本地参考图（仅供内部视觉参数学习）',
      stars: null,
      status: 'template_generated',
      visualHighlights: `待 AI/人工拆解视觉参数（分辨率: ${resolutionText}，体积: ${fileSizeFormatted}）`,
      reuseAdvice: `打开 ${reviewRelFromVault} 完成配色、半球光色温、接触阴影与移轴景深参数分析`,
      updatedAt: nowIso
    };

    imageMap.set(hash, imageRecord);
    markDone(state, stateKey, {
      fileName,
      hash,
      reviewPath: reviewRelFromVault
    });
    persistState();
  }

  const mergedImages = Array.from(imageMap.values());
  writeJsonAtomic(imagesIndexJsonPath, {
    updatedAt: nowIso,
    items: mergedImages
  });

  logger?.info?.(
    `收件箱完成：链接(总=${linkEntries.length}, 新处理=${linksProcessed}, 跳过=${linksSkipped}, 待复核=${linksPendingReview}, 失败=${linksFailed})；图片(总=${imageFiles.length}, 新生成模板=${imagesProcessed}, 跳过=${imagesSkipped})`
  );

  return {
    links: {
      totalInFile: linkEntries.length,
      processed: linksProcessed,
      skipped: linksSkipped,
      pendingManualReview: linksPendingReview,
      failed: linksFailed,
      archiveCount: mergedLinks.length
    },
    images: {
      totalFiles: imageFiles.length,
      processed: imagesProcessed,
      skipped: imagesSkipped,
      indexCount: mergedImages.length
    }
  };
}
