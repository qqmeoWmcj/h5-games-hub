/**
 * CC0 风格化 3D 资产与 UI 套件采集器
 * 数据源：Kenney.nl (3D + UI)、Quaternius、Poly Pizza、KayKit (itch.io 免费包)
 * 约束：零第三方依赖（Node.js 22 原生 ESM），单源异常独立 try/catch 降级记 warn
 */
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classify3dCategory,
  evaluateAesthetic,
  inferReuseAdvice,
  inferVisualHighlights,
  sanitizeSlug
} from '../lib/filter.mjs';
import { createHttpClient } from '../lib/http.mjs';
import { isDone, loadState, markDone, markFailed, saveState } from '../lib/state.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_VAULT_ROOT = path.resolve(MODULE_DIR, '../..');

const CATEGORY_TARGETS = {
  characters: '02_3d_models_cc0/characters.json',
  nature_foliage: '02_3d_models_cc0/nature_foliage.json',
  buildings_props: '02_3d_models_cc0/buildings_props.json',
  terrain_blocks: '02_3d_models_cc0/terrain_blocks.json',
  ui_packs_cc0: '03_nintendo_ui_refs/ui_packs_cc0.json'
};

const VALID_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

/**
 * 解码常见 HTML 实体与数字字符引用
 * @param {string} str
 */
function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    });
}

/**
 * 清理 HTML 标签并折叠空白
 * @param {string} html
 */
function stripHtml(html) {
  if (!html) return '';
  return decodeHtmlEntities(String(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 去除 script/style/svg 标签后的可读纯文本
 * @param {string} html
 */
function extractVisibleText(html) {
  if (!html) return '';
  const cleaned = String(html)
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');
  return stripHtml(cleaned);
}

/**
 * 将相对链接转换为绝对 URL
 * @param {string} rawUrl
 * @param {string} baseUrl
 */
function toAbsoluteUrl(rawUrl, baseUrl) {
  if (!rawUrl) return '';
  const cleaned = decodeHtmlEntities(String(rawUrl)).trim();
  if (!cleaned || cleaned.startsWith('data:')) return '';
  try {
    return new URL(cleaned, baseUrl).toString();
  } catch {
    return '';
  }
}

/**
 * 从 HTML 属性字符串提取指定属性值（兼容单引号、双引号及不同顺序）
 * @param {string} attrStr
 * @param {string} attrName
 */
function extractAttr(attrStr, attrName) {
  if (!attrStr) return '';
  const regex = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`]+))', 'i');
  const m = attrStr.match(regex);
  if (!m) return '';
  return decodeHtmlEntities(m[1] ?? m[2] ?? m[3] ?? '').trim();
}

/**
 * 从 URL 提取安全图片扩展名
 * @param {string} urlStr
 * @param {string} fallback
 */
function inferImageExt(urlStr, fallback = '.jpg') {
  try {
    const u = new URL(urlStr);
    const ext = path.extname(u.pathname).toLowerCase();
    if (VALID_IMAGE_EXTS.has(ext)) return ext;
  } catch {
    // 忽略 URL 解析错误并走兜底扩展名
  }
  return fallback;
}

/**
 * 规范化标签数组
 * @param {string[]} rawTags
 */
function normalizeTags(rawTags) {
  const seen = new Set();
  const result = [];
  for (const raw of rawTags) {
    const cleaned = String(raw || '')
      .toLowerCase()
      .replace(/[^a-z0-9._\-\s:/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || cleaned.length < 2 || cleaned.length > 32) continue;
    if (seen.has(cleaned)) continue;
    seen.add(cleaned);
    result.push(cleaned);
    if (result.length >= 10) break;
  }
  return result;
}

/**
 * 将 slug 转为人类可读标题
 * @param {string} slug
 */
function slugToTitle(slug) {
  return String(slug || 'Asset Pack')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

/**
 * 创建统一日志适配（兼容 console 与 lib/logger.mjs）
 * @param {object} rawLogger
 */
function normalizeLogger(rawLogger) {
  const base = rawLogger || console;
  return {
    info: (msg) => (typeof base.info === 'function' ? base.info(msg) : console.log(msg)),
    warn: (msg) => (typeof base.warn === 'function' ? base.warn(msg) : console.warn(msg)),
    error: (msg) => (typeof base.error === 'function' ? base.error(msg) : console.error(msg)),
    debug: (msg) => (typeof base.debug === 'function' ? base.debug(msg) : undefined),
    section: (title) => {
      if (typeof base.section === 'function') base.section(title);
      else console.log(`========== ${title} ==========`);
    }
  };
}

/**
 * 全局预算适配器：兼容数字、remaining/used 对象或 consume 方法对象
 * @param {number|object|undefined} ctxBudget
 * @param {number} fallbackMax
 */
function createBudgetGuard(ctxBudget, fallbackMax = 120) {
  if (typeof ctxBudget === 'number' && Number.isFinite(ctxBudget)) {
    let left = Math.max(0, ctxBudget);
    return {
      hasRemaining: () => left > 0,
      remaining: () => left,
      consume: (n = 1) => {
        if (left < n) return false;
        left -= n;
        return true;
      }
    };
  }

  if (ctxBudget && typeof ctxBudget === 'object') {
    const getRemaining = () => {
      if (typeof ctxBudget.remaining === 'function') return Number(ctxBudget.remaining()) || 0;
      if (typeof ctxBudget.remaining === 'number') return ctxBudget.remaining;
      if (typeof ctxBudget.left === 'number') return ctxBudget.left;
      if (typeof ctxBudget.max === 'number') return ctxBudget.max - (ctxBudget.used || 0);
      if (typeof ctxBudget.maxTotal === 'number') return ctxBudget.maxTotal - (ctxBudget.used || 0);
      return fallbackMax;
    };

    return {
      hasRemaining: () => {
        if (typeof ctxBudget.canConsume === 'function') return Boolean(ctxBudget.canConsume(1));
        return getRemaining() > 0;
      },
      remaining: getRemaining,
      consume: (n = 1) => {
        if (typeof ctxBudget.tryConsume === 'function') {
          return Boolean(ctxBudget.tryConsume(n));
        }
        if (typeof ctxBudget.consume === 'function') {
          if (getRemaining() < n) return false;
          const res = ctxBudget.consume(n);
          return res === undefined ? true : Boolean(res);
        }
        if (typeof ctxBudget.remaining === 'number') {
          if (ctxBudget.remaining < n) return false;
          ctxBudget.remaining -= n;
          return true;
        }
        if (typeof ctxBudget.left === 'number') {
          if (ctxBudget.left < n) return false;
          ctxBudget.left -= n;
          return true;
        }
        if (typeof ctxBudget.used === 'number') {
          if (getRemaining() < n) return false;
          ctxBudget.used += n;
          return true;
        }
        return true;
      }
    };
  }

  let left = Math.max(0, fallbackMax);
  return {
    hasRemaining: () => left > 0,
    remaining: () => left,
    consume: (n = 1) => {
      if (left < n) return false;
      left -= n;
      return true;
    }
  };
}

/**
 * 读取现有 JSON 分类文件，返回 items 数组
 * @param {string} filePath
 * @param {object} log
 */
function readExistingCategoryItems(filePath, log) {
  if (!existsSync(filePath)) return [];
  try {
    const raw = readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.items)) return parsed.items;
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch (err) {
    log.warn(`读取既有分类文件失败，将从空列表增量重建 (${path.basename(filePath)}): ${err.message}`);
    return [];
  }
}

/**
 * 原子写入分类 JSON 文件（按 id 增量合并，保留历史断点成果）
 * @param {string} filePath
 * @param {string} category
 * @param {object[]} newItems
 * @param {object} log
 */
function mergeAndSaveCategoryFile(filePath, category, newItems, log) {
  const existing = readExistingCategoryItems(filePath, log);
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

  const payload = {
    updatedAt: new Date().toISOString(),
    category,
    items: Array.from(byId.values())
  };

  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  renameSync(tmpPath, filePath);
  return payload.items.length;
}

/**
 * 限流下载预览图（失败或超限仅记 warn 并返回 null）
 */
async function ensureLocalPreview({
  previewUrl,
  source,
  slug,
  isUi,
  vaultRoot,
  config,
  http,
  log,
  force,
  dryRun
}) {
  if (!previewUrl || dryRun || config?.limits?.downloadPreviewImages === false) {
    return null;
  }

  const maxPreviewBytes = config?.limits?.maxPreviewImageBytes ?? 3145728;
  const subDir = isUi ? '03_nintendo_ui_refs/previews' : '02_3d_models_cc0/previews';
  const safeSource = sanitizeSlug(source);
  const safeSlug = sanitizeSlug(slug);
  const ext = inferImageExt(previewUrl, isUi ? '.png' : '.jpg');
  const relPath = `${subDir}/${safeSource}__${safeSlug}${ext}`;
  const absPath = path.join(vaultRoot, ...relPath.split('/'));

  if (!force && existsSync(absPath)) {
    try {
      const st = statSync(absPath);
      if (st.size > 0 && st.size <= maxPreviewBytes) {
        return relPath;
      }
    } catch {
      // 忽略 stat 异常并重新下载
    }
  }

  try {
    const res = await http.downloadFile(previewUrl, absPath, {
      maxBytes: maxPreviewBytes,
      retries: 0,
      timeoutMs: 10000
    });
    if (res?.ok) {
      return relPath;
    }
    log.warn(`预览图下载跳过/失败 (${source}:${slug}): ${res?.error || res?.reason || 'unknown'}`);
    return null;
  } catch (err) {
    log.warn(`预览图下载异常 (${source}:${slug}): ${err.message}`);
    return null;
  }
}

/**
 * 构造统一落盘条目
 */
function buildItemRecord({
  id,
  title,
  source,
  category,
  tags,
  format,
  license,
  pageUrl,
  previewUrl,
  localPreview,
  aestheticScore,
  evalText,
  matchedPositive,
  isUi,
  extraAdvice = ''
}) {
  const visualHighlights = inferVisualHighlights(evalText, matchedPositive);
  const baseAdvice = inferReuseAdvice(isUi ? 'UI' : '模型', isUi ? 'cc0-ui' : 'cc0-3d', evalText);
  return {
    id,
    title,
    source,
    category,
    tags: normalizeTags(tags),
    format,
    license,
    pageUrl,
    previewUrl: previewUrl || '',
    localPreview: localPreview || null,
    aestheticScore,
    visualHighlights,
    reuseAdvice: extraAdvice ? `${baseAdvice}${extraAdvice}` : baseAdvice,
    collectedAt: new Date().toISOString()
  };
}

/**
 * 源专属美学评估包装：先严格用原始文本检查负向黑名单，再对明确匹配风格化低模/UI词的标准包做合理放行
 */
function evaluateCc0Aesthetic(sourceKind, rawText, config) {
  const normalizedRaw = String(rawText || '').replace(/\blowpoly\b/gi, 'low poly lowpoly');
  const rawEval = evaluateAesthetic(normalizedRaw, config);
  if (rawEval.matchedNegative.length > 0) {
    return rawEval;
  }

  const minScore = config?.aestheticFilter?.minScore ?? 2;

  if (sourceKind === 'kenney-3d') {
    if (rawEval.passed) return rawEval;
    if (
      /\b(kit|mini|platformer|nature|city|town|village|island|coaster|furniture|food|car|castle|pirate|holiday|fantasy|character|block|hexagon|modular|retro|medieval|park|space|3d)\b/i.test(
        normalizedRaw
      )
    ) {
      const boosted = evaluateAesthetic(`${normalizedRaw} stylized low-poly`, config);
      return {
        ...boosted,
        passed: boosted.score >= minScore,
        score: Math.max(rawEval.score, boosted.score)
      };
    }
    return rawEval;
  }

  if (sourceKind === 'kenney-ui') {
    if (rawEval.passed) return rawEval;
    if (/\b(ui|interface|icon|icons|prompt|prompts|hud|button|cursor|input|boardgame|rpg|kenney|pack)\b/i.test(normalizedRaw)) {
      const boosted = evaluateAesthetic(`${normalizedRaw} game ui hud`, config);
      return {
        ...boosted,
        passed: boosted.score >= minScore,
        score: Math.max(rawEval.score, boosted.score)
      };
    }
    return rawEval;
  }

  if (sourceKind === 'quaternius') {
    if (/\b(gun|guns|rifle|pistol|shotgun|sniper|firearm|swat|tank|military)\b/i.test(normalizedRaw)) {
      return {
        passed: false,
        score: -99,
        matchedPositive: [],
        matchedNegative: ['weapon/military'],
        reason: '命中写实枪械/军武排除规则'
      };
    }
    if (rawEval.passed) return rawEval;
    if (
      /\b(cute|nature|forest|tree|island|village|town|farm|animal|animals|monster|monsters|character|adventurer|platformer|medieval|rpg|food|plant|ocean|beach|park|cozy|toon|stylized|low[- ]?poly|modular|voxel)\b/i.test(
        normalizedRaw
      )
    ) {
      const boosted = evaluateAesthetic(`${normalizedRaw} stylized low-poly`, config);
      return {
        ...boosted,
        passed: boosted.score >= minScore,
        score: Math.max(rawEval.score, boosted.score)
      };
    }
    return rawEval;
  }

  if (sourceKind === 'kaykit') {
    if (/\bhalloween\b/i.test(normalizedRaw)) {
      return {
        passed: false,
        score: -99,
        matchedPositive: [],
        matchedNegative: ['halloween'],
        reason: '命中万圣节暗黑主题排除规则'
      };
    }
    if (rawEval.passed) return rawEval;
    if (
      /\b(kaykit|stylized|low[- ]?poly|cartoon|cute|platformer|forest|nature|city|medieval|restaurant|adventurer|character|mini|dungeon|prototype|resource|bits|mystery|space)\b/i.test(
        normalizedRaw
      )
    ) {
      const boosted = evaluateAesthetic(`${normalizedRaw} stylized low-poly`, config);
      return {
        ...boosted,
        passed: boosted.score >= minScore,
        score: Math.max(rawEval.score, boosted.score)
      };
    }
    return rawEval;
  }

  return rawEval;
}

// ============================================================================
// 1. Kenney.nl 解析器（3D 列表页 + UI 列表页）
// ============================================================================

function buildKenneyPageUrl(baseUrl, page) {
  if (page <= 1) return baseUrl;
  return `${String(baseUrl).replace(/\/+$/, '')}/page:${page}`;
}

function parseKenneyCards(html, pageUrl) {
  if (!html) return [];
  let blocks = html.split(/<div\b[^>]*class\s*=\s*['"][^'"]*\basset\b[^'"]*['"][^>]*>/i);
  if (blocks.length <= 1) {
    // 降级：如模板变更，按 <h2><a href='.../assets/...'> 切块
    blocks = html.split(/<div\b[^>]*class\s*=\s*['"][^'"]*\bcard\b[^'"]*['"][^>]*>/i);
  }

  const cards = [];
  const seenSlugs = new Set();

  for (let i = 1; i < blocks.length; i++) {
    let block = blocks[i];
    const stopIdx = block.search(/<footer\b|<(?:div|ul|nav)\b[^>]*class\s*=\s*['"][^'"]*\bpagination\b/i);
    if (stopIdx > 0) block = block.slice(0, stopIdx);
    block = block.slice(0, 4500);

    let rawHref = '';
    let title = '';

    const h2Match = block.match(/<h2\b[^>]*>\s*<a\b([^>]*)>([\s\S]*?)<\/a>\s*<\/h2>/i);
    if (h2Match) {
      rawHref = extractAttr(h2Match[1], 'href');
      title = stripHtml(h2Match[2]);
    }

    if (!rawHref) {
      const linkMatch = block.match(
        /<a\b([^>]*href\s*=\s*['"](?:https?:\/\/kenney\.nl)?\/assets\/(?!category:|tag:|series:|page:)[^'"]+['"][^>]*)>([\s\S]*?)<\/a>/i
      );
      if (linkMatch) {
        rawHref = extractAttr(linkMatch[1], 'href');
        if (!title) title = stripHtml(linkMatch[2]);
      }
    }

    if (!rawHref) continue;
    const absUrl = toAbsoluteUrl(rawHref, pageUrl);
    if (!absUrl) continue;

    let slug = '';
    try {
      const u = new URL(absUrl);
      const segments = u.pathname.split('/').filter(Boolean);
      const lastSeg = segments[segments.length - 1] || '';
      if (!lastSeg || /^(category|tag|series|page):/i.test(lastSeg)) continue;
      slug = sanitizeSlug(lastSeg);
    } catch {
      continue;
    }

    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    if (!title) title = slugToTitle(slug);

    // 预览图支持 background-image:url("...") 与 <img src="...">
    let previewUrl = '';
    const bgMatch = block.match(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (bgMatch) {
      previewUrl = toAbsoluteUrl(bgMatch[1], pageUrl);
    }
    if (!previewUrl) {
      const imgMatch = block.match(/<img\b([^>]*)>/i);
      if (imgMatch) {
        const src = extractAttr(imgMatch[1], 'data-src') || extractAttr(imgMatch[1], 'src');
        previewUrl = toAbsoluteUrl(src, pageUrl);
      }
    }

    // 提取 series 与 tag 标签
    const tags = ['kenney', 'cc0'];
    const seriesMatches = block.matchAll(/\bseries\s*:\s*([a-z0-9_-]+)/gi);
    for (const sm of seriesMatches) {
      tags.push(sm[1]);
    }
    const taxMatches = block.matchAll(/\/assets\/(?:tag|series|category):([a-z0-9_-]+)/gi);
    for (const tm of taxMatches) {
      tags.push(tm[1]);
    }

    const cardText = stripHtml(block);
    cards.push({
      slug,
      title,
      pageUrl: absUrl,
      previewUrl,
      tags,
      cardText
    });
  }

  return cards;
}

async function collectKenney({ config, http, state, log, budget, existingById, testMode, force, dryRun, vaultRoot }) {
  const cfg = config?.cc0Sources?.kenney || {};
  if (cfg.enabled === false) {
    log.info('[Kenney] 配置已禁用，跳过');
    return [];
  }

  const maxCc0PerSource = config?.testMode?.maxCc0PerSource ?? 3;
  const totalLimit = testMode ? maxCc0PerSource : (cfg.maxItems ?? 30);
  const maxPages = testMode ? 1 : (cfg.maxPages ?? 3);

  const uiTargetQuota = testMode
    ? (totalLimit >= 2 ? 1 : 0)
    : Math.min(10, Math.max(3, Math.floor(totalLimit * 0.25)));
  const threeDTargetQuota = Math.max(0, totalLimit - uiTargetQuota);

  const collected = [];
  const base3dUrl = cfg.urls?.['3d'] || 'https://kenney.nl/assets/category:3D';
  const baseUiUrl = cfg.urls?.ui || 'https://kenney.nl/assets/tag:interface';

  async function processSubFeed(feedUrl, isUi, feedLimit) {
    if (feedLimit <= 0) return [];
    const results = [];
    const visitedSlugs = new Set();

    for (let page = 1; page <= maxPages; page++) {
      if (results.length >= feedLimit) break;
      if (!budget.hasRemaining()) break;

      const targetUrl = buildKenneyPageUrl(feedUrl, page);
      log.info(`[Kenney:${isUi ? 'UI' : '3D'}] 抓取第 ${page} 页: ${targetUrl}`);
      const res = await http.fetchText(targetUrl);
      if (!res?.ok || !res.text) {
        log.warn(`[Kenney:${isUi ? 'UI' : '3D'}] 页面请求失败 (${targetUrl}): ${res?.error || `HTTP ${res?.status}`}`);
        break;
      }

      const cards = parseKenneyCards(res.text, targetUrl);
      if (cards.length === 0) {
        log.debug(`[Kenney:${isUi ? 'UI' : '3D'}] 第 ${page} 页未解析出卡片，停止翻页`);
        break;
      }

      let newFoundOnPage = 0;
      for (const card of cards) {
        if (results.length >= feedLimit) break;
        if (visitedSlugs.has(card.slug)) continue;
        visitedSlugs.add(card.slug);
        newFoundOnPage++;

        const itemId = `kenney:${card.slug}`;
        const doneKey = `cc0:kenney:${card.slug}`;

        if (isDone(state, doneKey) && !force && existingById.has(itemId)) {
          const prev = existingById.get(itemId);
          results.push(prev);
          log.debug(`[Kenney] 命中断点跳过下载并保留既有记录: ${itemId}`);
          continue;
        }

        const evalText = `${card.title} ${card.slug} ${card.tags.join(' ')} ${card.cardText}`;
        const evalRes = evaluateCc0Aesthetic(isUi ? 'kenney-ui' : 'kenney-3d', evalText, config);
        if (!evalRes.passed) {
          log.debug(`[Kenney] 过滤 ${card.title}: ${evalRes.reason}`);
          continue;
        }

        if (!budget.consume(1)) {
          log.warn('[Kenney] 达到全局预算上限，停止采集新条目');
          break;
        }

        const category = isUi ? 'ui_packs_cc0' : classify3dCategory(card.title, `${card.tags.join(' ')} ${card.cardText}`);
        const localPreview = await ensureLocalPreview({
          previewUrl: card.previewUrl,
          source: 'kenney',
          slug: card.slug,
          isUi,
          vaultRoot,
          config,
          http,
          log,
          force,
          dryRun
        });

        const record = buildItemRecord({
          id: itemId,
          title: card.title,
          source: 'kenney',
          category,
          tags: [...card.tags, ...evalRes.matchedPositive, isUi ? 'ui' : '3d'],
          format: isUi ? 'PNG / SVG / Vector' : 'GLB / FBX / OBJ',
          license: 'CC0 1.0',
          pageUrl: card.pageUrl,
          previewUrl: card.previewUrl,
          localPreview,
          aestheticScore: evalRes.score,
          evalText,
          matchedPositive: evalRes.matchedPositive,
          isUi
        });

        if (!dryRun) {
          markDone(state, doneKey, { id: itemId, source: 'kenney', category, title: card.title });
        }
        results.push(record);
      }

      if (newFoundOnPage === 0) break;
    }

    return results;
  }

  const threeDItems = await processSubFeed(base3dUrl, false, threeDTargetQuota);
  collected.push(...threeDItems);

  const remainingForUi = Math.max(uiTargetQuota, totalLimit - collected.length);
  const uiItems = await processSubFeed(baseUiUrl, true, remainingForUi);
  collected.push(...uiItems);

  log.info(`[Kenney] 采集完成：3D=${threeDItems.length} 条，UI=${uiItems.length} 条`);
  return collected;
}

// ============================================================================
// 2. Quaternius 解析器
// ============================================================================

function parseQuaterniusCards(html, baseUrl) {
  if (!html) return [];
  const bySlug = new Map();
  const anchorRegex = /<a\b([^>]*href\s*=\s*['"]([^'"]*\/packs\/([a-z0-9_-]+)\.html)['"][^>]*)>/gi;

  for (const m of html.matchAll(anchorRegex)) {
    const rawHref = extractAttr(m[1], 'href') || m[2];
    const rawSlug = m[3];
    const slug = sanitizeSlug(rawSlug);
    if (!slug) continue;

    const absUrl = toAbsoluteUrl(rawHref, baseUrl);
    if (!absUrl) continue;

    const tagStart = m.index;
    const tagEnd = tagStart + m[0].length;
    const closeAnchorOffset = html.slice(tagEnd, tagEnd + 3200).search(/<\/a>/i);
    const anchorInner = closeAnchorOffset >= 0 ? html.slice(tagEnd, tagEnd + closeAnchorOffset) : '';

    let scopeHtml = anchorInner;
    if (!/PackText|<img\b/i.test(scopeHtml)) {
      let nextCard = html.slice(tagEnd, tagEnd + 2200).search(/href\s*=\s*['"][^'"]*\/packs\/[a-z0-9_-]+\.html['"]/i);
      const sliceLen = nextCard > 0 ? nextCard : 1800;
      scopeHtml = html.slice(tagStart, tagEnd + sliceLen);
    }

    let previewUrl = '';
    const imgMatch = scopeHtml.match(/<img\b([^>]*)>/i);
    if (imgMatch) {
      const src = extractAttr(imgMatch[1], 'data-src') || extractAttr(imgMatch[1], 'src');
      previewUrl = toAbsoluteUrl(src, baseUrl);
    }

    let title = '';
    const tags = ['quaternius', 'cc0', 'low-poly'];

    const viewTagMatch = scopeHtml.match(/<div\b[^>]*class\s*=\s*['"][^'"]*\bviewtag\b[^'"]*['"][^>]*>([\s\S]*?)<\/div>/i);
    if (viewTagMatch) {
      const rawTagText = stripHtml(viewTagMatch[1]);
      const parts = rawTagText.includes(',')
        ? rawTagText.split(/[,/|·]+/)
        : rawTagText.split(/\s+/);
      for (const p of parts) {
        if (p.trim()) tags.push(p.trim());
      }
      if (rawTagText) tags.push(rawTagText);
    }

    const packTitleMatch = scopeHtml.match(
      /<div\b[^>]*class\s*=\s*['"][^'"]*\bPackText\b[^'"]*['"][^>]*>([\s\S]*?)(?=<div\b[^>]*class\s*=\s*['"][^'"]*\bviewtag\b|<\/div>)/i
    );
    if (packTitleMatch) {
      title = stripHtml(packTitleMatch[1]);
    }
    if (!title && anchorInner) {
      const cleanedInner = stripHtml(anchorInner.replace(/<div\b[^>]*class\s*=\s*['"][^'"]*\bviewtag\b[^'"]*['"][^>]*>[\s\S]*?<\/div>/gi, ''));
      if (cleanedInner && cleanedInner.length <= 100) title = cleanedInner;
    }
    if (!title && imgMatch) {
      title = extractAttr(imgMatch[1], 'alt');
    }

    const existing = bySlug.get(slug);
    if (!existing) {
      bySlug.set(slug, {
        slug,
        title: title || slugToTitle(slug),
        pageUrl: absUrl,
        previewUrl: previewUrl || toAbsoluteUrl(`/assets/images/thumbnails/${rawSlug}.jpg`, baseUrl),
        tags
      });
    } else {
      if (title && existing.title === slugToTitle(slug)) existing.title = title;
      if (previewUrl && existing.previewUrl.includes(`/thumbnails/${rawSlug}.jpg`)) existing.previewUrl = previewUrl;
      existing.tags.push(...tags);
    }
  }

  return Array.from(bySlug.values());
}

async function collectQuaternius({ config, http, state, log, budget, existingById, testMode, force, dryRun, vaultRoot }) {
  const cfg = config?.cc0Sources?.quaternius || {};
  if (cfg.enabled === false) {
    log.info('[Quaternius] 配置已禁用，跳过');
    return [];
  }

  const baseUrl = cfg.baseUrl || 'https://quaternius.com/';
  const limit = testMode ? (config?.testMode?.maxCc0PerSource ?? 3) : (cfg.maxItems ?? 25);

  log.info(`[Quaternius] 抓取主页列表: ${baseUrl}`);
  const res = await http.fetchText(baseUrl);
  if (!res?.ok || !res.text) {
    throw new Error(`主页请求失败: ${res?.error || `HTTP ${res?.status}`}`);
  }

  const cards = parseQuaterniusCards(res.text, baseUrl);
  log.info(`[Quaternius] 解析到 ${cards.length} 个模型包候选`);

  const collected = [];
  for (const card of cards) {
    if (collected.length >= limit) break;

    const itemId = `quaternius:${card.slug}`;
    const doneKey = `cc0:quaternius:${card.slug}`;

    if (isDone(state, doneKey) && !force && existingById.has(itemId)) {
      collected.push(existingById.get(itemId));
      log.debug(`[Quaternius] 命中断点跳过下载并保留既有记录: ${itemId}`);
      continue;
    }

    const evalText = `${card.title} ${card.slug} ${card.tags.join(' ')}`;
    const evalRes = evaluateCc0Aesthetic('quaternius', evalText, config);
    if (!evalRes.passed) {
      log.debug(`[Quaternius] 过滤 ${card.title}: ${evalRes.reason}`);
      continue;
    }

    if (!budget.consume(1)) {
      log.warn('[Quaternius] 达到全局预算上限，停止采集新条目');
      break;
    }

    const category = classify3dCategory(card.title, card.tags.join(' '));
    const localPreview = await ensureLocalPreview({
      previewUrl: card.previewUrl,
      source: 'quaternius',
      slug: card.slug,
      isUi: false,
      vaultRoot,
      config,
      http,
      log,
      force,
      dryRun
    });

    const record = buildItemRecord({
      id: itemId,
      title: card.title,
      source: 'quaternius',
      category,
      tags: [...card.tags, ...evalRes.matchedPositive],
      format: 'FBX / OBJ / glTF',
      license: 'CC0 1.0',
      pageUrl: card.pageUrl,
      previewUrl: card.previewUrl,
      localPreview,
      aestheticScore: evalRes.score,
      evalText,
      matchedPositive: evalRes.matchedPositive,
      isUi: false
    });

    if (!dryRun) {
      markDone(state, doneKey, { id: itemId, source: 'quaternius', category, title: card.title });
    }
    collected.push(record);
  }

  log.info(`[Quaternius] 采集完成：${collected.length} 条`);
  return collected;
}

// ============================================================================
// 3. Poly Pizza 解析器（搜索 + 降级 explore + 详情页 CC0/CC-BY 核验）
// ============================================================================

function parsePolyPizzaCards(html, baseUrl, keyword = '') {
  if (!html) return [];
  const bySlug = new Map();
  const hrefRegex = /href\s*=\s*['"](\/m\/([A-Za-z0-9_-]+))['"]/gi;

  for (const m of html.matchAll(hrefRegex)) {
    const mPath = m[1];
    const slug = m[2];
    if (!slug) continue;

    const anchorOpenStart = html.lastIndexOf('<a', m.index);
    const windowStart = anchorOpenStart >= 0 && m.index - anchorOpenStart < 300
      ? anchorOpenStart
      : Math.max(0, m.index - 200);
    const closeIdx = html.indexOf('</a>', m.index);
    const nextHrefIdx = html.slice(m.index + m[0].length, m.index + 1600).search(/href\s*=\s*['"]\/m\//i);
    let windowEnd = closeIdx > m.index && closeIdx - m.index < 1400 ? closeIdx + 4 : m.index + 1000;
    if (nextHrefIdx > 0) {
      windowEnd = Math.min(windowEnd, m.index + m[0].length + nextHrefIdx);
    }

    const snippet = html.slice(windowStart, windowEnd);
    let previewUrl = '';
    let title = '';

    // 遍历窗口内 <img>，不依赖 src 与 alt 的出现顺序
    for (const imgM of snippet.matchAll(/<img\b([^>]*)>/gi)) {
      const src = extractAttr(imgM[1], 'src') || extractAttr(imgM[1], 'data-src');
      const alt = extractAttr(imgM[1], 'alt');
      if (src && (/static\.poly\.pizza/i.test(src) || !previewUrl)) {
        previewUrl = toAbsoluteUrl(src, baseUrl);
      }
      if (alt && !title) {
        title = alt;
      }
    }

    if (!title) {
      const anchorInner = closeIdx > m.index ? stripHtml(html.slice(m.index + m[0].length, closeIdx)) : '';
      if (anchorInner && anchorInner.length <= 80) {
        title = anchorInner;
      }
    }

    const existing = bySlug.get(slug);
    if (!existing) {
      bySlug.set(slug, {
        slug,
        mPath,
        pageUrl: `${baseUrl}${mPath}`,
        title: title || slug,
        previewUrl,
        matchedKeywords: keyword ? [keyword] : []
      });
    } else {
      if (title && existing.title === existing.slug) existing.title = title;
      if (previewUrl && !existing.previewUrl) existing.previewUrl = previewUrl;
      if (keyword && !existing.matchedKeywords.includes(keyword)) {
        existing.matchedKeywords.push(keyword);
      }
    }
  }

  return Array.from(bySlug.values());
}

function parsePolyPizzaDetail(html, fallbackTitle = '') {
  const visible = extractVisibleText(html);

  let title = fallbackTitle;
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match) {
    const h1Text = stripHtml(h1Match[1]);
    if (h1Text && h1Text.length <= 100) title = h1Text;
  }

  const metaDescMatch = html.match(/<meta\b[^>]*name\s*=\s*['"]description['"][^>]*>/i);
  const metaDesc = metaDescMatch ? extractAttr(metaDescMatch[0], 'content') : '';

  // 优先检查页面内嵌 JSON 协议字段或局部声明，避免被页脚通用文案误导
  let license = null;
  let isCc0 = false;
  let isCcBy = false;

  const jsonLicenseMatch = html.match(/"licen[cs]e"\s*:\s*"([^"]{2,40})"/i);
  if (jsonLicenseMatch) {
    const val = jsonLicenseMatch[1];
    if (/cc0|public\s*domain/i.test(val)) {
      isCc0 = true;
      license = 'CC0 1.0';
    } else if (/cc[\s-]?by/i.test(val)) {
      isCcBy = true;
      license = 'CC-BY 3.0 (Verify attribution)';
    }
  }

  if (!license) {
    const licenseContextMatches = visible.matchAll(/(?:license|licensed\s+under|creative\s+commons|public\s+domain|cc0|cc[\s-]?by)[^.]{0,120}/gi);
    for (const lm of licenseContextMatches) {
      const ctxText = lm[0];
      if (/\bCC0\b|Public\s+Domain/i.test(ctxText)) {
        isCc0 = true;
        license = 'CC0 1.0';
        break;
      }
      if (/\bCC[\s-]?BY\b/i.test(ctxText)) {
        isCcBy = true;
        license = 'CC-BY 3.0 (Verify attribution)';
      }
    }
  }

  if (!license) {
    if (/\bCC0\b|Public\s+Domain/i.test(visible)) {
      isCc0 = true;
      license = 'CC0 1.0';
    } else if (/\bCC[\s-]?BY\b/i.test(visible)) {
      isCcBy = true;
      license = 'CC-BY 3.0 (Verify attribution)';
    }
  }

  const detailTags = [];
  for (const tm of html.matchAll(/href\s*=\s*['"]\/search\/([^'"?#]+)['"][^>]*>([\s\S]*?)<\/a>/gi)) {
    const t = stripHtml(tm[2]);
    if (t && t.length <= 28) detailTags.push(t);
  }

  return {
    title,
    metaDesc,
    detailTags,
    visibleSnippet: visible.slice(0, 600),
    license: license || 'Verify License on Poly Pizza',
    isCc0,
    isCcBy
  };
}

async function collectPolyPizza({ config, http, state, log, budget, existingById, testMode, force, dryRun, vaultRoot }) {
  const cfg = config?.cc0Sources?.polyPizza || {};
  if (cfg.enabled === false) {
    log.info('[Poly Pizza] 配置已禁用，跳过');
    return [];
  }

  const baseUrl = String(cfg.baseUrl || 'https://poly.pizza').replace(/\/+$/, '');
  const allKeywords = Array.isArray(cfg.keywords) && cfg.keywords.length > 0
    ? cfg.keywords
    : ['cute tree', 'stylized house', 'low poly island', 'cartoon character', 'toy prop'];
  const activeKeywords = testMode ? allKeywords.slice(0, 2) : allKeywords;
  const maxCc0PerSource = config?.testMode?.maxCc0PerSource ?? 3;
  const targetLimit = testMode ? maxCc0PerSource : (cfg.maxItems ?? 20);
  const maxDetailVerify = testMode ? maxCc0PerSource : (cfg.maxItems ?? 20);

  const candidateMap = new Map();

  for (const kw of activeKeywords) {
    const searchUrl = `${baseUrl}/search/${encodeURIComponent(kw)}`;
    log.info(`[Poly Pizza] 搜索关键词 "${kw}": ${searchUrl}`);
    const res = await http.fetchText(searchUrl);
    if (!res?.ok || !res.text) {
      log.warn(`[Poly Pizza] 搜索页请求失败 (${kw}): ${res?.error || `HTTP ${res?.status}`}`);
      continue;
    }

    const found = parsePolyPizzaCards(res.text, baseUrl, kw);
    for (const item of found) {
      if (!candidateMap.has(item.slug)) {
        candidateMap.set(item.slug, item);
      } else {
        const prev = candidateMap.get(item.slug);
        if (item.title && prev.title === prev.slug) prev.title = item.title;
        if (item.previewUrl && !prev.previewUrl) prev.previewUrl = item.previewUrl;
        if (!prev.matchedKeywords.includes(kw)) prev.matchedKeywords.push(kw);
      }
    }
  }

  if (candidateMap.size === 0) {
    const exploreUrl = `${baseUrl}/explore`;
    log.warn(`[Poly Pizza] 关键词搜索结果为空，降级抓取探索页: ${exploreUrl}`);
    const expRes = await http.fetchText(exploreUrl);
    if (expRes?.ok && expRes.text) {
      for (const item of parsePolyPizzaCards(expRes.text, baseUrl, '')) {
        if (!candidateMap.has(item.slug)) candidateMap.set(item.slug, item);
      }
    }
  }

  const candidates = Array.from(candidateMap.values());
  log.info(`[Poly Pizza] 聚合到 ${candidates.length} 个候选条目，开始核验详情与协议`);

  const verifiedItems = [];
  let detailFetchCount = 0;

  for (const cand of candidates) {
    if (verifiedItems.length >= targetLimit) break;

    const itemId = `poly-pizza:${cand.slug}`;
    const doneKey = `cc0:poly-pizza:${cand.slug}`;

    if (isDone(state, doneKey) && !force && existingById.has(itemId)) {
      verifiedItems.push(existingById.get(itemId));
      log.debug(`[Poly Pizza] 命中断点跳过详情与下载，保留既有记录: ${itemId}`);
      continue;
    }

    // 预筛：若仅从搜索标题就明显命中暗黑/写实黑名单，跳过不浪费详情页请求配额
    const preText = `${cand.title} ${cand.matchedKeywords.join(' ')}`;
    const preEval = evaluateAesthetic(preText, config);
    if (preEval.matchedNegative.length > 0) {
      log.debug(`[Poly Pizza] 预筛过滤 ${cand.title}: ${preEval.reason}`);
      continue;
    }

    if (detailFetchCount >= maxDetailVerify) break;
    if (!budget.hasRemaining()) {
      log.warn('[Poly Pizza] 达到全局预算上限，停止核验新条目');
      break;
    }

    detailFetchCount++;
    const detailRes = await http.fetchText(cand.pageUrl);
    if (!detailRes?.ok || !detailRes.text) {
      log.warn(`[Poly Pizza] 详情页请求失败 (${cand.pageUrl}): ${detailRes?.error || `HTTP ${detailRes?.status}`}`);
      if (!dryRun) markFailed(state, doneKey, detailRes?.error || `HTTP ${detailRes?.status}`);
      continue;
    }

    const detail = parsePolyPizzaDetail(detailRes.text, cand.title);
    const evalText = `${detail.title} ${cand.matchedKeywords.join(' ')} ${detail.detailTags.join(' ')} ${detail.metaDesc}`;
    const evalRes = evaluateAesthetic(evalText, config);
    if (!evalRes.passed) {
      log.debug(`[Poly Pizza] 美学过滤淘汰 ${detail.title}: ${evalRes.reason}`);
      continue;
    }

    if (!detail.isCc0 && !detail.isCcBy) {
      log.debug(`[Poly Pizza] 未检测到 CC0 / CC-BY 声明，谨慎跳过: ${detail.title}`);
      continue;
    }

    if (!budget.consume(1)) {
      log.warn('[Poly Pizza] 达到全局预算上限，停止收录新条目');
      break;
    }

    const category = classify3dCategory(detail.title, `${cand.matchedKeywords.join(' ')} ${detail.detailTags.join(' ')} ${detail.metaDesc}`);
    const localPreview = await ensureLocalPreview({
      previewUrl: cand.previewUrl,
      source: 'poly-pizza',
      slug: cand.slug,
      isUi: false,
      vaultRoot,
      config,
      http,
      log,
      force,
      dryRun
    });

    const extraAdvice = detail.isCcBy ? '（注意：该条目为 CC-BY 协议，复用前请核实并保留作者署名）' : '';
    const record = buildItemRecord({
      id: itemId,
      title: detail.title,
      source: 'poly-pizza',
      category,
      tags: ['poly pizza', detail.isCc0 ? 'cc0' : 'cc-by', ...cand.matchedKeywords, ...detail.detailTags, ...evalRes.matchedPositive],
      format: 'GLB / glTF',
      license: detail.license,
      pageUrl: cand.pageUrl,
      previewUrl: cand.previewUrl,
      localPreview,
      aestheticScore: evalRes.score,
      evalText,
      matchedPositive: evalRes.matchedPositive,
      isUi: false,
      extraAdvice
    });

    if (!dryRun) {
      markDone(state, doneKey, { id: itemId, source: 'poly-pizza', category, title: detail.title, license: detail.license });
    }
    verifiedItems.push(record);
  }

  // 优先收录 CC0 条目，其次 CC-BY，再按美学评分降序并截断到限额
  verifiedItems.sort((a, b) => {
    const aCc0 = String(a.license || '').startsWith('CC0') ? 1 : 0;
    const bCc0 = String(b.license || '').startsWith('CC0') ? 1 : 0;
    if (aCc0 !== bCc0) return bCc0 - aCc0;
    return (b.aestheticScore || 0) - (a.aestheticScore || 0);
  });

  const finalItems = verifiedItems.slice(0, targetLimit);
  log.info(`[Poly Pizza] 采集完成：${finalItems.length} 条（核验详情页 ${detailFetchCount} 次）`);
  return finalItems;
}

// ============================================================================
// 4. KayKit (itch.io) 解析器
// ============================================================================

function parseKayKitCards(html, baseUrl) {
  if (!html) return [];
  let chunks = html.split(/data-game_id\s*=\s*['"]/i);
  if (chunks.length <= 1) {
    chunks = html.split(/<div\b[^>]*class\s*=\s*['"][^'"]*\bgame_cell\b[^'"]*['"][^>]*>/i);
  }

  const cards = [];
  const seenSlugs = new Set();

  for (let i = 1; i < chunks.length; i++) {
    let chunk = chunks[i];
    const footerIdx = chunk.search(/<div\b[^>]*class\s*=\s*['"][^'"]*\bfooter\b|<footer\b/i);
    if (footerIdx > 0) chunk = chunk.slice(0, footerIdx);
    chunk = chunk.slice(0, 5000);

    // 严格跳过付费包（如 $150 等）
    if (/class\s*=\s*['"][^'"]*\bprice_value\b[^'"]*['"]/i.test(chunk)) {
      continue;
    }

    let rawHref = '';
    let title = '';

    for (const aM of chunk.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = aM[1];
      const cls = extractAttr(attrs, 'class');
      const href = extractAttr(attrs, 'href');
      if (!href) continue;

      if (/\btitle\b/i.test(cls)) {
        rawHref = href;
        title = stripHtml(aM[2]);
        break;
      }
      if (!rawHref && /\bthumb_link\b/i.test(cls)) {
        rawHref = href;
      }
    }

    if (!rawHref) {
      const fallbackLink = chunk.match(/<a\b([^>]*href\s*=\s*['"]https?:\/\/[^'"]*itch\.io\/[^'"]+['"][^>]*)>([\s\S]*?)<\/a>/i);
      if (fallbackLink) {
        rawHref = extractAttr(fallbackLink[1], 'href');
        if (!title) title = stripHtml(fallbackLink[2]);
      }
    }

    if (!rawHref) continue;
    const absUrl = toAbsoluteUrl(rawHref, baseUrl);
    if (!absUrl) continue;

    let slug = '';
    try {
      const u = new URL(absUrl);
      const segments = u.pathname.split('/').filter(Boolean);
      slug = sanitizeSlug(segments[segments.length - 1] || '');
    } catch {
      continue;
    }
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    if (!title) title = slugToTitle(slug);

    let previewUrl = '';
    for (const imgM of chunk.matchAll(/<img\b([^>]*)>/gi)) {
      const lazySrc = extractAttr(imgM[1], 'data-lazy_src');
      const src = extractAttr(imgM[1], 'src');
      const chosen = lazySrc || (src && !src.startsWith('data:') ? src : '');
      if (chosen) {
        previewUrl = toAbsoluteUrl(chosen, baseUrl);
        break;
      }
    }

    let gameText = '';
    const textMatch = chunk.match(/<div\b[^>]*class\s*=\s*['"][^'"]*\bgame_text\b[^'"]*['"][^>]*>([\s\S]*?)<\/div>/i);
    if (textMatch) gameText = stripHtml(textMatch[1]);

    let genre = '';
    const genreMatch = chunk.match(/<div\b[^>]*class\s*=\s*['"][^'"]*\bgame_genre\b[^'"]*['"][^>]*>([\s\S]*?)<\/div>/i);
    if (genreMatch) genre = stripHtml(genreMatch[1]);

    cards.push({
      slug,
      title,
      pageUrl: absUrl,
      previewUrl,
      gameText,
      genre
    });
  }

  return cards;
}

async function collectKayKit({ config, http, state, log, budget, existingById, testMode, force, dryRun, vaultRoot }) {
  const cfg = config?.cc0Sources?.kaykit || {};
  if (cfg.enabled === false) {
    log.info('[KayKit] 配置已禁用，跳过');
    return [];
  }

  const baseUrl = cfg.baseUrl || 'https://kaylousberg.itch.io/';
  const limit = testMode ? (config?.testMode?.maxCc0PerSource ?? 3) : (cfg.maxItems ?? 15);

  log.info(`[KayKit] 抓取 itch.io 主页: ${baseUrl}`);
  const res = await http.fetchText(baseUrl);
  if (!res?.ok || !res.text) {
    throw new Error(`主页请求失败: ${res?.error || `HTTP ${res?.status}`}`);
  }

  const cards = parseKayKitCards(res.text, baseUrl);
  log.info(`[KayKit] 解析到 ${cards.length} 个免费资产包候选（已跳过付费包）`);

  const collected = [];
  for (const card of cards) {
    if (collected.length >= limit) break;

    const itemId = `kaykit:${card.slug}`;
    const doneKey = `cc0:kaykit:${card.slug}`;

    if (isDone(state, doneKey) && !force && existingById.has(itemId)) {
      collected.push(existingById.get(itemId));
      log.debug(`[KayKit] 命中断点跳过下载并保留既有记录: ${itemId}`);
      continue;
    }

    const evalText = `${card.title} ${card.slug} ${card.gameText} ${card.genre}`;
    const evalRes = evaluateCc0Aesthetic('kaykit', evalText, config);
    if (!evalRes.passed) {
      log.debug(`[KayKit] 过滤 ${card.title}: ${evalRes.reason}`);
      continue;
    }

    if (!budget.consume(1)) {
      log.warn('[KayKit] 达到全局预算上限，停止采集新条目');
      break;
    }

    const category = classify3dCategory(card.title, `${card.gameText} ${card.genre}`);
    const localPreview = await ensureLocalPreview({
      previewUrl: card.previewUrl,
      source: 'kaykit',
      slug: card.slug,
      isUi: false,
      vaultRoot,
      config,
      http,
      log,
      force,
      dryRun
    });

    const record = buildItemRecord({
      id: itemId,
      title: card.title,
      source: 'kaykit',
      category,
      tags: ['kaykit', 'cc0', 'itch.io', card.genre, ...evalRes.matchedPositive],
      format: 'GLTF / FBX / OBJ',
      license: 'CC0 1.0 (Free Pack on itch.io)',
      pageUrl: card.pageUrl,
      previewUrl: card.previewUrl,
      localPreview,
      aestheticScore: evalRes.score,
      evalText,
      matchedPositive: evalRes.matchedPositive,
      isUi: false
    });

    if (!dryRun) {
      markDone(state, doneKey, { id: itemId, source: 'kaykit', category, title: card.title });
    }
    collected.push(record);
  }

  log.info(`[KayKit] 采集完成：${collected.length} 条`);
  return collected;
}

// ============================================================================
// 主入口：runCc0Collector(ctx)
// ============================================================================

/**
 * 运行四大 CC0 源采集并增量落盘到 02_3d_models_cc0/ 与 03_nintendo_ui_refs/
 * @param {object} ctx
 */
export async function runCc0Collector(ctx = {}) {
  const vaultRoot = ctx.vaultRoot || ctx.rootDir || DEFAULT_VAULT_ROOT;
  const config = ctx.config || JSON.parse(readFileSync(path.join(vaultRoot, 'config.json'), 'utf8'));
  const log = normalizeLogger(ctx.logger);
  const testMode = Boolean(ctx.testMode ?? ctx.options?.testMode);
  const force = Boolean(ctx.force ?? ctx.options?.force);
  const dryRun = Boolean(ctx.dryRun ?? ctx.options?.dryRun);

  const ownStatePath = !ctx.state ? path.join(vaultRoot, 'state.json') : null;
  const statePath = ctx.statePath || ownStatePath;
  const state = ctx.state || loadState(statePath);

  const http = ctx.http || createHttpClient({ config, logger: log, testMode });
  const budget = createBudgetGuard(ctx.budget, config?.limits?.maxTotalTargetsPerRun ?? 120);

  log.section(`CC0 风格化资产采集 (${testMode ? 'TEST 模式' : '全量模式'})`);

  // 读取既有落盘文件建立按 id 索引，用于断点命中时复用记录
  const existingById = new Map();
  for (const relFile of Object.values(CATEGORY_TARGETS)) {
    const absFile = path.join(vaultRoot, ...relFile.split('/'));
    for (const item of readExistingCategoryItems(absFile, log)) {
      if (item && item.id) existingById.set(item.id, item);
    }
  }

  const allItems = [];
  const bySource = {};
  const errors = [];

  const tasks = [
    { name: 'kenney', runner: collectKenney },
    { name: 'quaternius', runner: collectQuaternius },
    { name: 'polyPizza', runner: collectPolyPizza },
    { name: 'kaykit', runner: collectKayKit }
  ];

  for (const { name, runner } of tasks) {
    try {
      const items = await runner({
        config,
        http,
        state,
        log,
        budget,
        existingById,
        testMode,
        force,
        dryRun,
        vaultRoot
      });
      bySource[name] = items.length;
      allItems.push(...items);

      if (!dryRun && statePath) {
        saveState(statePath, state);
      }
    } catch (err) {
      const msg = err?.message || String(err);
      log.warn(`[${name}] 采集异常已降级跳过，继续其他源: ${msg}`);
      bySource[name] = 0;
      errors.push({ source: name, error: msg });
    }
  }

  // 按目标分类聚合本轮成果并增量合并写盘
  const buckets = {
    characters: [],
    nature_foliage: [],
    buildings_props: [],
    terrain_blocks: [],
    ui_packs_cc0: []
  };

  for (const item of allItems) {
    if (buckets[item.category]) {
      buckets[item.category].push(item);
    } else {
      buckets.buildings_props.push(item);
    }
  }

  const outputFiles = {};
  const byCategory = {};

  for (const [category, relFile] of Object.entries(CATEGORY_TARGETS)) {
    const absFile = path.join(vaultRoot, ...relFile.split('/'));
    const batchItems = buckets[category];
    byCategory[category] = batchItems.length;

    if (!dryRun) {
      const mergedTotal = mergeAndSaveCategoryFile(absFile, category, batchItems, log);
      outputFiles[category] = {
        path: relFile,
        batchCount: batchItems.length,
        totalStored: mergedTotal
      };
    } else {
      outputFiles[category] = {
        path: relFile,
        batchCount: batchItems.length,
        totalStored: batchItems.length
      };
    }
  }

  if (!dryRun && statePath) {
    saveState(statePath, state);
  }

  log.info(
    `CC0 采集汇总: 共处理 ${allItems.length} 条 (` +
      `kenney=${bySource.kenney ?? 0}, quaternius=${bySource.quaternius ?? 0}, ` +
      `polyPizza=${bySource.polyPizza ?? 0}, kaykit=${bySource.kaykit ?? 0})`
  );

  return {
    collector: 'cc0',
    totalCount: allItems.length,
    bySource,
    byCategory,
    outputFiles,
    items: allItems,
    errors
  };
}
