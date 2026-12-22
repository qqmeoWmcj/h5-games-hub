/**
 * GitHub 渠道采集器：
 * 1. 渠道 1：种子仓库（seedRepos）深度提取（每仓库最多 2 次 api.github.com 调用 + raw 拉取）
 * 2. 渠道 2：关键词扩展检索（searchQueries + 美学过滤 + 增量断点续传）
 * 3. 同步增量合并写入 01_seed_and_shaders/index.json 与 03_nintendo_ui_refs/hud_snippets/index.json
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyDimension,
  inferReuseAdvice,
  inferVisualHighlights,
  evaluateAesthetic
} from '../lib/filter.mjs';
import { isDone, markDone, markFailed, saveState as saveStateFile } from '../lib/state.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_VAULT_ROOT = path.resolve(__dirname, '../..');

const SHADER_EXTENSIONS = new Set(['.glsl', '.vert', '.frag', '.wgsl']);
const PREVIEW_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const FEATURE_RULES = [
  { label: 'HemisphereLight', pattern: /\b(HemisphereLight|hemisphereLight)\b/ },
  { label: 'DirectionalLight', pattern: /\b(DirectionalLight|directionalLight)\b/ },
  { label: 'AmbientLight', pattern: /\b(AmbientLight|ambientLight)\b/ },
  { label: 'BokehPass', pattern: /\bBokehPass\b/ },
  { label: 'EffectComposer', pattern: /\bEffectComposer\b/ },
  { label: 'ShaderMaterial', pattern: /\b(ShaderMaterial|RawShaderMaterial)\b/ },
  { label: 'MeshToonMaterial', pattern: /\b(MeshToonMaterial|meshToonMaterial)\b/ },
  { label: 'onBeforeCompile', pattern: /\bonBeforeCompile\b/ },
  { label: 'ContactShadows', pattern: /\bContactShadows\b/ },
  { label: 'OrbitControls', pattern: /\bOrbitControls\b/ },
  { label: 'PerspectiveCamera', pattern: /\b(PerspectiveCamera|perspectiveCamera)\b/ },
  { label: 'OrthographicCamera', pattern: /\b(OrthographicCamera|orthographicCamera)\b/ },
  { label: 'foam/water/wave', pattern: /\b(foam|water|wave|shoreline|ripple)\b/i },
  { label: 'shadowMap', pattern: /\b(shadowMap|castShadow|receiveShadow|PCFSoftShadowMap)\b/ },
  { label: 'toneMapping', pattern: /\b(toneMapping|ACESFilmicToneMapping|SRGBColorSpace|NoToneMapping)\b/ }
];

function toPosix(p) {
  return String(p || '').split(path.sep).join('/');
}

function encodeRepoPath(repoPath) {
  return String(repoPath || '')
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function safeRepoSlug(owner, repo) {
  return `${owner}__${repo}`.replace(/[^a-zA-Z0-9._-]+/g, '_');
}

function atomicWriteText(filePath, content) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  writeFileSync(tmpPath, content, 'utf8');
  renameSync(tmpPath, filePath);
}

function atomicWriteJson(filePath, data) {
  atomicWriteText(filePath, JSON.stringify(data, null, 2));
}

function canConsumeBudget(budget) {
  if (!budget) return true;
  if (typeof budget.canConsume === 'function') return budget.canConsume();
  if (typeof budget.remaining === 'number') return budget.remaining > 0;
  return true;
}

function consumeBudget(budget) {
  if (!budget) return true;
  if (typeof budget.consume === 'function') return budget.consume();
  if (typeof budget.use === 'function') return budget.use();
  return true;
}

function persistState(ctx, state) {
  if (typeof ctx?.saveState === 'function') {
    ctx.saveState();
    return;
  }
  if (ctx?.statePath) {
    saveStateFile(ctx.statePath, state);
  }
}

function tokenizePath(filePath) {
  return String(filePath || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function isIgnoredPath(itemPath, ignorePathSegments = []) {
  const lowerPath = String(itemPath || '').toLowerCase();
  const segments = lowerPath.split('/').filter(Boolean);

  for (const rawSeg of ignorePathSegments) {
    const seg = String(rawSeg || '').toLowerCase().trim();
    if (!seg) continue;

    if (seg.includes('.') || seg.includes('/')) {
      if (lowerPath.includes(seg)) return true;
    } else if (segments.includes(seg)) {
      return true;
    }
  }
  return false;
}

function scoreTreeFile(itemPath, size, targetPatterns, isUiDimension) {
  const lowerPath = itemPath.toLowerCase();
  const ext = path.posix.extname(lowerPath);
  const basename = path.posix.basename(lowerPath);
  const dirPart = path.posix.dirname(lowerPath);
  const stem = basename.slice(0, ext ? -ext.length : undefined);

  const stemTokens = tokenizePath(stem);
  const dirTokens = dirPart === '.' ? [] : tokenizePath(dirPart);

  let score = 0;

  if (SHADER_EXTENSIONS.has(ext)) {
    score += 12;
  }
  if (isUiDimension && ext === '.css') {
    score += 5;
  }

  for (const rawPat of targetPatterns) {
    const pat = String(rawPat || '').toLowerCase().trim();
    if (!pat) continue;

    if (stemTokens.includes(pat)) {
      score += 8;
    } else if (pat.length >= 4 && stem.includes(pat)) {
      score += 4;
    }

    if (dirTokens.includes(pat)) {
      score += 4;
    } else if (pat.length >= 5 && dirPart.includes(pat)) {
      score += 2;
    }
  }

  if (lowerPath.startsWith('src/') || lowerPath.includes('/src/')) {
    score += 4;
  }

  if (
    /(^|\/)(shaders?|lighting|materials?|postprocess(?:ing)?|camera|water|grass|foliage|world|scene|components|ui|hud|core)(\/|$)/i.test(
      dirPart
    )
  ) {
    score += 3;
  }

  if (
    /^(main|index|app|scene|world|experience|game|canvas|hud|ui)$/i.test(stem) &&
    (lowerPath.startsWith('src/') || dirPart === '.')
  ) {
    score += 2;
  }

  if (
    /(^|\/)(__tests__|tests?|spec|mocks?|fixtures?|e2e|cypress|playwright)(\/|$)|\.(test|spec)\./i.test(
      lowerPath
    )
  ) {
    score -= 20;
  }

  if (
    /(vite|webpack|rollup|babel|eslint|prettier|tailwind|postcss|tsconfig|jest|vitest)\.config\.|\.d\.ts$/i.test(
      basename
    )
  ) {
    score -= 15;
  }

  if (size > 250_000) {
    score -= 6;
  } else if (size > 0 && size < 40_000) {
    score += 1;
  }

  return score;
}

function selectRepoFiles(tree, config, { maxFiles, isUiDimension }) {
  const githubCfg = config?.github || {};
  const allowedExts = new Set(
    (githubCfg.allowedCodeExtensions || []).map((ext) => String(ext).toLowerCase())
  );
  const ignoreSegments = githubCfg.ignorePathSegments || [];
  const targetPatterns = githubCfg.targetFilePatterns || [];
  const maxFileBytes = config?.limits?.maxFileSizeBytes ?? 15728640;

  const candidates = [];
  for (const item of tree || []) {
    if (!item || item.type !== 'blob' || !item.path) continue;
    const fileSize = Number(item.size || 0);
    if (fileSize > maxFileBytes) continue;
    if (isIgnoredPath(item.path, ignoreSegments)) continue;

    const ext = path.posix.extname(item.path.toLowerCase());
    if (!allowedExts.has(ext)) continue;

    const score = scoreTreeFile(item.path, fileSize, targetPatterns, isUiDimension);
    const depth = item.path.split('/').length;
    candidates.push({
      path: item.path,
      size: fileSize,
      ext,
      score,
      depth
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.path.localeCompare(b.path);
  });

  return candidates.slice(0, maxFiles);
}

function findReadmeItem(tree) {
  const readmeCandidates = [];
  for (const item of tree || []) {
    if (!item || item.type !== 'blob' || !item.path) continue;
    const base = path.posix.basename(item.path);
    if (/^readme(\.(md|mdx|markdown|txt))?$/i.test(base)) {
      const depth = item.path.split('/').length;
      const isExactMd = base === 'README.md' ? 0 : base.toLowerCase() === 'readme.md' ? 1 : 2;
      readmeCandidates.push({ item, depth, isExactMd });
    }
  }

  if (readmeCandidates.length === 0) return null;
  readmeCandidates.sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    if (a.isExactMd !== b.isExactMd) return a.isExactMd - b.isExactMd;
    return a.item.path.localeCompare(b.item.path);
  });
  return readmeCandidates[0].item;
}

function isBadgeOrInvalidImage(urlStr, altText = '') {
  const lowerUrl = String(urlStr || '').toLowerCase();
  const lowerAlt = String(altText || '').toLowerCase();

  if (!lowerUrl || lowerUrl.startsWith('data:') || lowerUrl.startsWith('#')) return true;

  if (
    /\b(badge|shield|license|build|status|coverage|ci|workflow|sponsor|donate|ko-fi|patreon|discord|stars?|forks?|version|npm|downloads?)\b/i.test(
      lowerAlt
    )
  ) {
    return true;
  }

  if (
    /shields\.io|badgen\.net|travis-ci|circleci|codecov\.io|coveralls\.io|david-dm|github-actions|\/actions\/workflows\/|sonarcloud|codacy|deepsource|star-history|hits\.seeyoufarm|visitor-badge|buymeacoffee|ko-fi|patreon|opencollective|badge|img\.icons8|netlify\.com\/api|vercel\.com\/button/i.test(
      lowerUrl
    )
  ) {
    return true;
  }

  return false;
}

function normalizeGithubAssetUrl(rawUrl, owner, repo, branch, readmePath) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return null;

  if (cleanUrl.startsWith('//')) {
    cleanUrl = `https:${cleanUrl}`;
  } else if (!/^https?:\/\//i.test(cleanUrl)) {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleanUrl)) return null;
    const readmeDir = path.posix.dirname(readmePath || 'README.md');
    const stripped = cleanUrl.replace(/^\.\//, '');
    const resolved = cleanUrl.startsWith('/')
      ? stripped.replace(/^\/+/, '')
      : path.posix.normalize(readmeDir === '.' ? stripped : path.posix.join(readmeDir, stripped));
    if (resolved.startsWith('..')) return null;
    const [pathOnly] = resolved.split(/[?#]/);
    cleanUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/${encodeRepoPath(branch)}/${encodeRepoPath(pathOnly)}`;
  }

  try {
    const parsed = new URL(cleanUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;

    if (parsed.hostname === 'github.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 5 && (parts[2] === 'blob' || parts[2] === 'raw')) {
        const ghOwner = parts[0];
        const ghRepo = parts[1];
        const rest = parts.slice(3).join('/');
        return `https://raw.githubusercontent.com/${ghOwner}/${ghRepo}/${rest}`;
      }
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function inferImageExtension(urlStr) {
  try {
    const pathname = new URL(urlStr).pathname.toLowerCase();
    const ext = path.posix.extname(pathname);
    if (PREVIEW_IMAGE_EXTENSIONS.has(ext)) {
      return ext === '.jpeg' ? '.jpg' : ext;
    }
    if (!ext) {
      const host = new URL(urlStr).hostname.toLowerCase();
      if (
        host === 'user-images.githubusercontent.com' ||
        host === 'camo.githubusercontent.com' ||
        (host === 'github.com' && pathname.includes('/user-attachments/assets/')) ||
        host === 'i.imgur.com'
      ) {
        return '.png';
      }
    }
    return null;
  } catch {
    return null;
  }
}

function extractPreviewImageCandidate(readmeText, owner, repo, branch, readmePath) {
  if (!readmeText) return null;
  const rawMatches = [];

  const mdImgRegex = /!\[([^\]]*)\]\(\s*<?([^)\s>"]+)>?(?:\s+["'][^"']*["'])?\s*\)/g;
  let m;
  while ((m = mdImgRegex.exec(readmeText)) !== null) {
    rawMatches.push({ alt: m[1] || '', url: m[2] || '' });
  }

  const htmlImgRegex = /<img\b[^>]*>/gi;
  while ((m = htmlImgRegex.exec(readmeText)) !== null) {
    const tag = m[0];
    const srcMatch = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch) continue;
    const altMatch = tag.match(/\balt\s*=\s*["']([^"']*)["']/i);
    rawMatches.push({ alt: altMatch?.[1] || '', url: srcMatch[1] || '' });
  }

  const candidates = [];
  for (const item of rawMatches) {
    if (isBadgeOrInvalidImage(item.url, item.alt)) continue;
    const resolvedUrl = normalizeGithubAssetUrl(item.url, owner, repo, branch, readmePath);
    if (!resolvedUrl || isBadgeOrInvalidImage(resolvedUrl, item.alt)) continue;

    const ext = inferImageExtension(resolvedUrl);
    if (!ext) continue;
    candidates.push({ url: resolvedUrl, ext });
  }

  if (candidates.length === 0) return null;
  const staticImg = candidates.find((c) => c.ext !== '.gif');
  return staticImg || candidates[0];
}

function extractReadmeSummary(readmeText) {
  if (!readmeText) return '';
  const cleaned = String(readmeText)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  const paragraphs = [];
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('>') || /^[-*_]{3,}$/.test(line)) continue;
    if (/^\|.*\|$/.test(line)) continue;
    paragraphs.push(line);
    if (paragraphs.join(' ').length >= 260) break;
  }

  const joined = paragraphs.join(' ').replace(/\s+/g, ' ').trim();
  return joined.length > 280 ? `${joined.slice(0, 277)}...` : joined;
}

function analyzeSourceFeatures(filesWithFullText) {
  const combined = filesWithFullText.map((f) => f.fullText || '').join('\n');
  const featureTags = [];

  for (const rule of FEATURE_RULES) {
    if (rule.pattern.test(combined)) {
      featureTags.push(rule.label);
    }
  }

  const hexMatches = combined.match(/(?:0x|#)[0-9a-fA-F]{6}\b/g) || [];
  const hexSet = new Set();
  for (const rawHex of hexMatches) {
    const normalized = rawHex.startsWith('0x')
      ? `0x${rawHex.slice(2).toUpperCase()}`
      : `#${rawHex.slice(1).toUpperCase()}`;
    hexSet.add(normalized);
    if (hexSet.size >= 10) break;
  }
  const hexColors = [...hexSet];

  const techHighlights = [];
  const hasLight = featureTags.some((t) =>
    ['HemisphereLight', 'DirectionalLight', 'AmbientLight'].includes(t)
  );
  if (hasLight) {
    const lights = featureTags.filter((t) =>
      ['HemisphereLight', 'DirectionalLight', 'AmbientLight'].includes(t)
    );
    techHighlights.push(`光源配置：检测到 ${lights.join(' + ')}`);
  }

  const postAndCam = featureTags.filter((t) =>
    ['EffectComposer', 'BokehPass', 'PerspectiveCamera', 'OrthographicCamera', 'OrbitControls'].includes(t)
  );
  if (postAndCam.length > 0) {
    techHighlights.push(`相机与后处理：${postAndCam.join(', ')}`);
  }

  const shaders = featureTags.filter((t) =>
    ['ShaderMaterial', 'MeshToonMaterial', 'onBeforeCompile', 'foam/water/wave'].includes(t)
  );
  if (shaders.length > 0) {
    techHighlights.push(`着色器与材质：${shaders.join(', ')}`);
  }

  const rendering = featureTags.filter((t) =>
    ['shadowMap', 'ContactShadows', 'toneMapping'].includes(t)
  );
  if (rendering.length > 0) {
    techHighlights.push(`阴影与色调映射：${rendering.join(', ')}`);
  }

  if (hexColors.length > 0) {
    techHighlights.push(`色板常量示例：${hexColors.slice(0, 6).join(', ')}`);
  }

  if (techHighlights.length === 0) {
    techHighlights.push('常规 Three.js / 前端模块化结构，建议结合下方源码片段参考调用方式');
  }

  return { featureTags, hexColors, techHighlights };
}

function getCodeFenceLang(filePath) {
  const ext = path.posix.extname(String(filePath || '').toLowerCase());
  switch (ext) {
    case '.js':
    case '.mjs':
      return 'js';
    case '.ts':
      return 'ts';
    case '.jsx':
      return 'jsx';
    case '.tsx':
      return 'tsx';
    case '.glsl':
    case '.vert':
    case '.frag':
      return 'glsl';
    case '.wgsl':
      return 'wgsl';
    case '.css':
      return 'css';
    default:
      return '';
  }
}

function trimSnippetLines(content, maxLines = 220) {
  const normalized = String(content || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const totalLines = lines.length;
  if (totalLines <= maxLines) {
    return {
      snippet: normalized.trimEnd(),
      totalLines,
      shownLines: totalLines,
      truncated: false
    };
  }
  return {
    snippet: lines.slice(0, maxLines).join('\n').trimEnd(),
    totalLines,
    shownLines: maxLines,
    truncated: true
  };
}

function pickFenceDelimiter(text) {
  return String(text || '').includes('```') ? '````' : '```';
}

function buildRepoMarkdown({
  owner,
  repo,
  repoMeta,
  branch,
  isSeed,
  dimension,
  category,
  visualHighlights,
  reuseAdvice,
  aesthetic,
  previewRelPath,
  readmeSummary,
  analysis,
  files
}) {
  const fullName = `${owner}/${repo}`;
  const repoUrl = repoMeta.html_url || `https://github.com/${fullName}`;
  const homepage = repoMeta.homepage ? String(repoMeta.homepage).trim() : '';
  const stars = Number(repoMeta.stargazers_count || 0);
  const pushedAt = repoMeta.pushed_at || '未知';
  const licenseName =
    repoMeta.license?.spdx_id && repoMeta.license.spdx_id !== 'NOASSERTION'
      ? repoMeta.license.spdx_id
      : repoMeta.license?.name || 'Unspecified';

  const lines = [
    `# ${fullName}`,
    '',
    `- **来源类型**: ${isSeed ? '种子仓库 (Seed)' : `扩展检索 (${category})`}`,
    `- **仓库 URL**: ${repoUrl}`,
    `- **在线 Demo**: ${homepage || '无'}`,
    `- **Stars**: ${stars}`,
    `- **最近更新**: ${pushedAt}`,
    `- **License**: ${licenseName}`,
    `- **所属维度**: ${dimension}`,
    `- **核心视觉亮点**: ${visualHighlights}`,
    `- **推荐复用方式**: ${reuseAdvice}`,
    `- **美学过滤评分**: ${aesthetic.score} (${aesthetic.reason})`
  ];

  if (repoMeta.description) {
    lines.push(`- **仓库描述**: ${String(repoMeta.description).replace(/\r?\n+/g, ' ').trim()}`);
  }
  if (Array.isArray(repoMeta.topics) && repoMeta.topics.length > 0) {
    lines.push(`- **Topics**: ${repoMeta.topics.join(', ')}`);
  }
  if (previewRelPath) {
    lines.push(`- **本地预览图**: \`${previewRelPath}\``);
  }
  lines.push(
    `- **技术特征标签**: ${
      analysis.featureTags.length > 0 ? analysis.featureTags.map((t) => `\`${t}\``).join(' ') : '无显著特征标签'
    }`
  );

  if (analysis.hexColors.length > 0) {
    lines.push(`- **提取色值常量**: ${analysis.hexColors.map((c) => `\`${c}\``).join(' ')}`);
  }

  lines.push('');

  if (previewRelPath) {
    lines.push('## 预览图', '', `![${fullName} preview](${previewRelPath})`, '');
  }

  lines.push('## 自动技术要点摘要', '');
  for (const point of analysis.techHighlights) {
    lines.push(`- ${point}`);
  }
  lines.push('');

  if (readmeSummary) {
    lines.push('## README 摘要', '', readmeSummary, '');
  }

  lines.push(`## 核心源码片段（共提取 ${files.length} 个文件）`, '');

  if (files.length === 0) {
    lines.push('_未在文件树中筛选到符合白名单扩展名与体积限制的源码文件。_', '');
  } else {
    files.forEach((f, idx) => {
      const blobUrl = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(
        repo
      )}/blob/${encodeRepoPath(branch)}/${encodeRepoPath(f.path)}`;
      const fence = pickFenceDelimiter(f.snippet);
      const lang = getCodeFenceLang(f.path);

      lines.push(`### ${idx + 1}. \`${f.path}\``);
      lines.push('');
      lines.push(
        `- **原文件链接**: [${f.path}](${blobUrl}) | **筛选评分**: ${f.score} | **显示行数**: ${f.shownLines}/${f.totalLines}${
          f.truncated ? '（已截断）' : ''
        }`
      );
      lines.push('');
      lines.push(`${fence}${lang}`);
      lines.push(f.snippet);
      lines.push(fence);
      lines.push('');
    });
  }

  return `${lines.join('\n')}\n`;
}

function loadExistingIndex(indexPath) {
  if (!existsSync(indexPath)) return [];
  try {
    const parsed = JSON.parse(readFileSync(indexPath, 'utf8'));
    return Array.isArray(parsed?.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

function mergeIndexFile(indexPath, newItems, logger) {
  if (newItems.length === 0 && existsSync(indexPath)) return;

  const existing = loadExistingIndex(indexPath);
  const byId = new Map();

  for (const item of existing) {
    if (item && item.id) {
      byId.set(item.id, item);
    }
  }
  for (const item of newItems) {
    if (item && item.id) {
      byId.set(item.id, item);
    }
  }

  const merged = [...byId.values()].sort((a, b) => {
    const aSeed = a.source === 'github-seed' ? 1 : 0;
    const bSeed = b.source === 'github-seed' ? 1 : 0;
    if (bSeed !== aSeed) return bSeed - aSeed;
    return Number(b.stars || 0) - Number(a.stars || 0);
  });

  atomicWriteJson(indexPath, {
    updatedAt: new Date().toISOString(),
    items: merged
  });

  logger?.info?.(`索引已同步合并: ${indexPath} (本次新增/更新 ${newItems.length} 条，总计 ${merged.length} 条)`);
}

async function extractAndPersistRepo({
  owner,
  repo,
  repoMeta,
  isSeed,
  dimensionHint,
  queryId,
  aesthetic,
  vaultRoot,
  config,
  http,
  logger,
  testMode
}) {
  const branch = repoMeta.default_branch || 'main';
  const isUiRepo = !isSeed && dimensionHint === 'UI';
  const maxFiles = testMode
    ? (config?.testMode?.maxFilesPerRepo || 6)
    : (config?.limits?.maxFilesPerRepo || 10);
  const maxSnippetLines = config?.limits?.maxSnippetLinesPerFile || 220;

  const treeUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/git/trees/${encodeRepoPath(branch)}?recursive=1`;

  const treeRes = await http.fetchJson(treeUrl);
  if (treeRes.rateLimited) {
    return { ok: false, rateLimited: true, error: treeRes.error || 'GitHub API rate limited' };
  }
  if (!treeRes.ok || !treeRes.data) {
    return {
      ok: false,
      rateLimited: false,
      error: `获取文件树失败 (${treeRes.status || 0}): ${treeRes.error || 'unknown'}`
    };
  }

  if (treeRes.data.truncated) {
    logger?.warn?.(`仓库文件树被 GitHub 截断 (${owner}/${repo})，将基于返回树筛选`);
  }

  const tree = Array.isArray(treeRes.data.tree) ? treeRes.data.tree : [];
  const selectedTreeFiles = selectRepoFiles(tree, config, { maxFiles, isUiDimension: isUiRepo });

  const makeRawUrl = (filePath) =>
    `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/${encodeRepoPath(branch)}/${encodeRepoPath(filePath)}`;

  // 拉取 README 与预览图
  let readmeText = '';
  let previewVaultRelPath = '';
  const readmeItem = findReadmeItem(tree);
  if (readmeItem) {
    const readmeRes = await http.fetchText(makeRawUrl(readmeItem.path));
    if (readmeRes.ok && readmeRes.text) {
      readmeText = readmeRes.text;

      if (config?.limits?.downloadPreviewImages) {
        const previewCandidate = extractPreviewImageCandidate(
          readmeText,
          owner,
          repo,
          branch,
          readmeItem.path
        );
        if (previewCandidate) {
          const previewFileName = `${safeRepoSlug(owner, repo)}${previewCandidate.ext}`;
          const relPreview = `01_seed_and_shaders/previews/${previewFileName}`;
          const absPreview = path.join(vaultRoot, relPreview);
          const dlRes = await http.downloadFile(previewCandidate.url, absPreview, {
            maxBytes: config?.limits?.maxPreviewImageBytes ?? 3145728,
            retries: 0,
            timeoutMs: 10000
          });
          if (dlRes.ok) {
            previewVaultRelPath = relPreview;
            logger?.debug?.(`已下载预览图: ${relPreview} (${dlRes.bytes} bytes)`);
          } else {
            logger?.debug?.(`预览图跳过或下载失败 (${owner}/${repo}): ${dlRes.error || dlRes.reason}`);
          }
        }
      }
    }
  }

  // 拉取筛选后的核心源码文件
  const extractedFiles = [];
  for (const fileInfo of selectedTreeFiles) {
    const rawRes = await http.fetchText(makeRawUrl(fileInfo.path), {
      maxBytes: config?.limits?.maxFileSizeBytes ?? 15728640
    });
    if (!rawRes.ok) {
      logger?.debug?.(`源码文件拉取跳过 [${owner}/${repo}:${fileInfo.path}]: ${rawRes.error || rawRes.reason}`);
      continue;
    }
    const trimmed = trimSnippetLines(rawRes.text, maxSnippetLines);
    extractedFiles.push({
      ...fileInfo,
      fullText: rawRes.text,
      ...trimmed
    });
  }

  const analysis = analyzeSourceFeatures(extractedFiles);
  const readmeSummary = extractReadmeSummary(readmeText);
  const combinedContextText = [
    `${owner}/${repo}`,
    repoMeta.description || '',
    ...(repoMeta.topics || []),
    analysis.featureTags.join(' '),
    readmeSummary
  ].join(' ');

  const effectiveEval =
    aesthetic || evaluateAesthetic(combinedContextText, config);
  const dimension = isUiRepo
    ? 'UI'
    : classifyDimension(combinedContextText, dimensionHint || '着色器');
  const category = isSeed ? 'seed' : isUiRepo ? 'hud_snippets' : queryId || 'discovered';
  const visualHighlights = inferVisualHighlights(
    combinedContextText,
    effectiveEval.matchedPositive || []
  );
  const reuseAdvice = inferReuseAdvice(
    dimension,
    isUiRepo ? 'cc0-ui' : 'github',
    combinedContextText
  );

  const slug = safeRepoSlug(owner, repo);
  const mdVaultRelPath = isSeed
    ? `01_seed_and_shaders/seeds/${slug}.md`
    : isUiRepo
      ? `03_nintendo_ui_refs/hud_snippets/${slug}.md`
      : `01_seed_and_shaders/discovered/${slug}.md`;

  const previewMdLink = previewVaultRelPath
    ? path.posix.relative(path.posix.dirname(mdVaultRelPath), previewVaultRelPath)
    : '';

  const markdown = buildRepoMarkdown({
    owner,
    repo,
    repoMeta,
    branch,
    isSeed,
    dimension,
    category,
    visualHighlights,
    reuseAdvice,
    aesthetic: effectiveEval,
    previewRelPath: previewMdLink,
    readmeSummary,
    analysis,
    files: extractedFiles
  });

  atomicWriteText(path.join(vaultRoot, mdVaultRelPath), markdown);

  const licenseStr =
    repoMeta.license?.spdx_id && repoMeta.license.spdx_id !== 'NOASSERTION'
      ? repoMeta.license.spdx_id
      : repoMeta.license?.name || 'Unspecified';

  const indexItem = {
    id: `github:${owner}/${repo}`,
    title: `${owner}/${repo}`,
    sourceUrl: repoMeta.html_url || `https://github.com/${owner}/${repo}`,
    homepage: repoMeta.homepage ? String(repoMeta.homepage).trim() : '',
    localPath: toPosix(mdVaultRelPath),
    dimension,
    category,
    source: isSeed ? 'github-seed' : 'github-search',
    license: licenseStr,
    stars: Number(repoMeta.stargazers_count || 0),
    pushedAt: repoMeta.pushed_at || '',
    extractedFilesCount: extractedFiles.length,
    visualHighlights,
    reuseAdvice,
    updatedAt: new Date().toISOString()
  };

  return {
    ok: true,
    isUi: isUiRepo,
    item: indexItem,
    localPath: mdVaultRelPath
  };
}

/**
 * 执行 GitHub 采集器（渠道 1 种子仓库 + 渠道 2 关键词扩展检索）
 * @param {object} ctx
 */
export async function runGithubCollector(ctx) {
  const vaultRoot = ctx?.vaultRoot || DEFAULT_VAULT_ROOT;
  const config =
    ctx?.config || JSON.parse(readFileSync(path.join(vaultRoot, 'config.json'), 'utf8'));
  const http = ctx?.http;
  const state = ctx?.state || {};
  const logger = ctx?.logger || console;
  const options = ctx?.options || {};
  const budget = ctx?.budget;

  if (!http) {
    throw new Error('runGithubCollector 需要传入 ctx.http 客户端实例');
  }

  const testMode = Boolean(options.testMode);
  const force = Boolean(options.force);
  const githubCfg = config?.github || {};
  const allSeedRepos = Array.isArray(githubCfg.seedRepos) ? githubCfg.seedRepos : [];
  const seedRepoSet = new Set(allSeedRepos.map((s) => String(s).trim().toLowerCase()));
  const seenInRun = new Set();

  const nonUiItems = [];
  const uiItems = [];

  const summary = {
    seedProcessed: 0,
    seedSkipped: 0,
    seedFailed: 0,
    expandedProcessed: 0,
    expandedSkipped: 0,
    expandedFailed: 0,
    rateLimited: false
  };

  let stopAllGithub = false;

  // ==================== 渠道 1：种子仓库深度提取 ====================
  logger?.section?.('GitHub 渠道 1：种子仓库深度提取');
  const seedTargets = testMode
    ? allSeedRepos.slice(0, config?.testMode?.maxSeedRepos ?? 2)
    : allSeedRepos;

  for (const rawSeed of seedTargets) {
    const cleaned = String(rawSeed || '').trim();
    const parts = cleaned.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      logger?.warn?.(`跳过格式非法的种子仓库配置: ${rawSeed}`);
      continue;
    }

    const [seedOwner, seedRepo] = parts;
    const stateKey = `github:seed:${seedOwner}/${seedRepo}`;
    seenInRun.add(`${seedOwner}/${seedRepo}`.toLowerCase());

    if (isDone(state, stateKey) && !force) {
      summary.seedSkipped++;
      logger?.info?.(`跳过已完成种子仓库: ${seedOwner}/${seedRepo}`);
      continue;
    }

    if (!canConsumeBudget(budget)) {
      logger?.warn?.('全局目标预算已耗尽，停止 GitHub 种子仓库采集');
      stopAllGithub = true;
      break;
    }
    consumeBudget(budget);

    logger?.info?.(`开始提取种子仓库: ${seedOwner}/${seedRepo}`);

    try {
      const repoApiUrl = `https://api.github.com/repos/${encodeURIComponent(
        seedOwner
      )}/${encodeURIComponent(seedRepo)}`;
      const repoRes = await http.fetchJson(repoApiUrl);

      if (repoRes.rateLimited) {
        summary.rateLimited = true;
        summary.seedFailed++;
        markFailed(state, stateKey, repoRes.error || 'Rate limited');
        persistState(ctx, state);
        logger?.warn?.(`种子仓库请求触发限流 (${seedOwner}/${seedRepo})，优雅停止 GitHub 采集`);
        stopAllGithub = true;
        break;
      }

      if (!repoRes.ok || !repoRes.data) {
        throw new Error(`获取仓库元数据失败 (${repoRes.status || 0}): ${repoRes.error || 'unknown'}`);
      }

      const repoMeta = repoRes.data;
      const canonicalFull = repoMeta.full_name || `${seedOwner}/${seedRepo}`;
      const [actualOwner, actualRepo] = canonicalFull.split('/');

      const result = await extractAndPersistRepo({
        owner: actualOwner || seedOwner,
        repo: actualRepo || seedRepo,
        repoMeta,
        isSeed: true,
        dimensionHint: '光影/着色器',
        queryId: 'seed',
        aesthetic: null,
        vaultRoot,
        config,
        http,
        logger,
        testMode
      });

      if (result.rateLimited) {
        summary.rateLimited = true;
        summary.seedFailed++;
        markFailed(state, stateKey, result.error || 'Rate limited');
        persistState(ctx, state);
        logger?.warn?.(`种子仓库树请求触发限流 (${seedOwner}/${seedRepo})，优雅停止 GitHub 采集`);
        stopAllGithub = true;
        break;
      }

      if (!result.ok) {
        throw new Error(result.error || '提取失败');
      }

      nonUiItems.push(result.item);
      summary.seedProcessed++;
      markDone(state, stateKey, {
        title: result.item.title,
        localPath: result.localPath,
        stars: result.item.stars,
        extractedFilesCount: result.item.extractedFilesCount
      });
      persistState(ctx, state);
      logger?.info?.(
        `种子仓库完成: ${result.item.title} -> ${result.localPath} (文件 ${result.item.extractedFilesCount} 个)`
      );
    } catch (err) {
      summary.seedFailed++;
      markFailed(state, stateKey, err);
      persistState(ctx, state);
      logger?.error?.(`种子仓库失败 [${seedOwner}/${seedRepo}]: ${err.message}`);
    }
  }

  // ==================== 渠道 2：GitHub 关键词扩展检索 ====================
  if (options.channel === 'seed') {
    logger?.info?.('当前参数 channel=seed，跳过 GitHub 渠道 2（关键词扩展检索）');
  } else if (stopAllGithub) {
    logger?.warn?.('由于限流或预算耗尽，跳过 GitHub 渠道 2');
  } else {
    logger?.section?.('GitHub 渠道 2：关键词扩展检索');

    const updatedWithinDays = githubCfg.updatedWithinDays ?? 730;
    const sinceDate = new Date(Date.now() - updatedWithinDays * 86400_000)
      .toISOString()
      .slice(0, 10);
    const minStars = githubCfg.minStars ?? 50;
    const perPage = githubCfg.perQueryMaxResults ?? 12;
    const maxExpandedGlobal = config?.testMode?.maxExpandedRepos ?? 3;
    const searchQueries = Array.isArray(githubCfg.searchQueries) ? githubCfg.searchQueries : [];

    for (const sq of searchQueries) {
      if (testMode && summary.expandedProcessed >= maxExpandedGlobal) {
        logger?.info?.(`testMode 已达到扩展收录上限 (${maxExpandedGlobal} 个)，停止后续搜索以节省配额`);
        break;
      }
      if (!canConsumeBudget(budget)) {
        logger?.warn?.('全局目标预算已耗尽，停止 GitHub 扩展检索');
        break;
      }

      const q = `${sq.query} stars:>=${minStars} pushed:>=${sinceDate} archived:false`;
      const searchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(
        q
      )}&sort=stars&order=desc&per_page=${perPage}`;

      logger?.info?.(`执行检索 [${sq.id}] (${sq.dimension}): ${q}`);
      const searchRes = await http.fetchJson(searchUrl);

      if (searchRes.rateLimited || searchRes.status === 403) {
        summary.rateLimited = true;
        logger?.warn?.(`GitHub Search 触发限流 (${sq.id}, status=${searchRes.status})，提前优雅结束渠道 2`);
        break;
      }
      if (!searchRes.ok || !searchRes.data) {
        logger?.warn?.(`检索请求失败 [${sq.id}]: ${searchRes.error || searchRes.status}`);
        continue;
      }

      const repoItems = Array.isArray(searchRes.data.items) ? searchRes.data.items : [];
      let queryAdded = 0;

      for (const repoMeta of repoItems) {
        if (testMode && summary.expandedProcessed >= maxExpandedGlobal) {
          break;
        }
        if (!testMode && sq.maxRepos && queryAdded >= sq.maxRepos) {
          break;
        }

        const fullName = repoMeta?.full_name;
        if (!fullName || !fullName.includes('/')) continue;
        const lowerFull = fullName.toLowerCase();

        if (seedRepoSet.has(lowerFull) || seenInRun.has(lowerFull)) {
          summary.expandedSkipped++;
          continue;
        }

        const seedKey = `github:seed:${fullName}`;
        const repoKey = `github:repo:${fullName}`;
        if ((isDone(state, repoKey) || isDone(state, seedKey)) && !force) {
          summary.expandedSkipped++;
          logger?.debug?.(`跳过已完成扩展仓库: ${fullName}`);
          continue;
        }

        const evalText = `${fullName} ${repoMeta.description || ''} ${(repoMeta.topics || []).join(' ')}`;
        const aesthetic = evaluateAesthetic(evalText, config);
        if (!aesthetic.passed) {
          summary.expandedSkipped++;
          logger?.debug?.(`美学过滤跳过 [${fullName}]: ${aesthetic.reason}`);
          continue;
        }

        if (!canConsumeBudget(budget)) {
          logger?.warn?.('全局目标预算已耗尽，停止 GitHub 扩展检索');
          stopAllGithub = true;
          break;
        }
        consumeBudget(budget);
        seenInRun.add(lowerFull);

        const [owner, repo] = fullName.split('/');
        logger?.info?.(`收录扩展仓库: ${fullName} (★${repoMeta.stargazers_count || 0}, ${aesthetic.reason})`);

        try {
          const result = await extractAndPersistRepo({
            owner,
            repo,
            repoMeta,
            isSeed: false,
            dimensionHint: sq.dimension,
            queryId: sq.id,
            aesthetic,
            vaultRoot,
            config,
            http,
            logger,
            testMode
          });

          if (result.rateLimited) {
            summary.rateLimited = true;
            summary.expandedFailed++;
            markFailed(state, repoKey, result.error || 'Rate limited');
            persistState(ctx, state);
            logger?.warn?.(`扩展仓库提取触发限流 (${fullName})，提前优雅结束渠道 2`);
            stopAllGithub = true;
            break;
          }

          if (!result.ok) {
            throw new Error(result.error || '提取失败');
          }

          if (result.isUi) {
            uiItems.push(result.item);
          } else {
            nonUiItems.push(result.item);
          }

          summary.expandedProcessed++;
          queryAdded++;
          markDone(state, repoKey, {
            title: result.item.title,
            localPath: result.localPath,
            stars: result.item.stars,
            queryId: sq.id,
            extractedFilesCount: result.item.extractedFilesCount
          });
          persistState(ctx, state);
          logger?.info?.(
            `扩展仓库完成: ${result.item.title} -> ${result.localPath} (文件 ${result.item.extractedFilesCount} 个)`
          );
        } catch (err) {
          summary.expandedFailed++;
          markFailed(state, repoKey, err);
          persistState(ctx, state);
          logger?.error?.(`扩展仓库失败 [${fullName}]: ${err.message}`);
        }
      }

      if (stopAllGithub || summary.rateLimited) {
        break;
      }
    }
  }

  // ==================== 索引文件同步增量合并 ====================
  const shaderIndexPath = path.join(vaultRoot, '01_seed_and_shaders/index.json');
  const uiIndexPath = path.join(vaultRoot, '03_nintendo_ui_refs/hud_snippets/index.json');

  mergeIndexFile(shaderIndexPath, nonUiItems, logger);
  mergeIndexFile(uiIndexPath, uiItems, logger);

  logger?.info?.(
    `GitHub 采集器结束: 种子(成功 ${summary.seedProcessed} / 跳过 ${summary.seedSkipped} / 失败 ${summary.seedFailed})，` +
      `扩展(成功 ${summary.expandedProcessed} / 跳过 ${summary.expandedSkipped} / 失败 ${summary.expandedFailed})`
  );

  return {
    ...summary,
    nonUiCount: nonUiItems.length,
    uiCount: uiItems.length
  };
}
