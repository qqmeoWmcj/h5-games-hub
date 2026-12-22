/**
 * 全局总表生成器：汇总 4 个渠道全部本地索引 JSON，归一化去重并生成 metadata.json 与 CATALOG.md
 * 零第三方依赖（仅使用 Node.js 22 内置模块与 ../lib/*.mjs）
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyDimension,
  escapeMdCell,
  inferReuseAdvice,
  inferVisualHighlights
} from '../lib/filter.mjs';

const INDEX_SOURCES = [
  {
    relPath: '01_seed_and_shaders/index.json',
    defaultDimension: '光影/着色器',
    defaultCategory: 'shaders',
    defaultSource: 'github',
    sourceType: 'github'
  },
  {
    relPath: '02_3d_models_cc0/characters.json',
    defaultDimension: '模型',
    defaultCategory: 'characters',
    defaultSource: 'cc0-3d',
    sourceType: 'cc0-3d'
  },
  {
    relPath: '02_3d_models_cc0/nature_foliage.json',
    defaultDimension: '模型',
    defaultCategory: 'nature_foliage',
    defaultSource: 'cc0-3d',
    sourceType: 'cc0-3d'
  },
  {
    relPath: '02_3d_models_cc0/buildings_props.json',
    defaultDimension: '模型',
    defaultCategory: 'buildings_props',
    defaultSource: 'cc0-3d',
    sourceType: 'cc0-3d'
  },
  {
    relPath: '02_3d_models_cc0/terrain_blocks.json',
    defaultDimension: '模型',
    defaultCategory: 'terrain_blocks',
    defaultSource: 'cc0-3d',
    sourceType: 'cc0-3d'
  },
  {
    relPath: '03_nintendo_ui_refs/ui_packs_cc0.json',
    defaultDimension: 'UI',
    defaultCategory: 'ui_pack',
    defaultSource: 'cc0-ui',
    sourceType: 'cc0-ui'
  },
  {
    relPath: '03_nintendo_ui_refs/hud_snippets/index.json',
    defaultDimension: 'UI',
    defaultCategory: 'hud_snippet',
    defaultSource: 'github',
    sourceType: 'cc0-ui'
  },
  {
    relPath: '04_inbox_processed/links_archive.json',
    defaultDimension: '收件箱灵感',
    defaultCategory: 'inbox_link',
    defaultSource: 'inbox:link',
    sourceType: 'inbox'
  },
  {
    relPath: '04_inbox_processed/images_index.json',
    defaultDimension: '收件箱灵感',
    defaultCategory: 'inbox_image',
    defaultSource: 'inbox:image',
    sourceType: 'inbox'
  }
];

function getDefaultVaultRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
}

function readJsonSafe(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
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

function extractItemsFromJson(data) {
  if (!data) return { items: [], fileUpdatedAt: null };
  if (Array.isArray(data)) return { items: data, fileUpdatedAt: null };
  if (typeof data !== 'object') return { items: [], fileUpdatedAt: null };

  const fileUpdatedAt = data.updatedAt || data.generatedAt || null;
  for (const key of ['items', 'records', 'entries', 'assets', 'repos', 'packs', 'snippets', 'data']) {
    if (Array.isArray(data[key])) {
      return { items: data[key], fileUpdatedAt };
    }
  }
  return { items: [], fileUpdatedAt };
}

function normalizeLocalPath(rawPath, vaultRoot) {
  if (!rawPath) return '';
  let p = String(rawPath).trim();
  if (!p) return '';
  if (path.isAbsolute(p)) {
    const rel = path.relative(vaultRoot, p);
    if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
      p = rel;
    }
  }
  return p.replace(/\\/g, '/').replace(/^\.\//, '');
}

function normalizeUrlKey(url) {
  return String(url || '').trim().replace(/\/+$/, '').toLowerCase();
}

function makeDeterministicId(title, sourceUrl, localPath) {
  const seed = `${sourceUrl || ''}|${localPath || ''}|${title || ''}`;
  const hash = createHash('sha256').update(seed).digest('hex').slice(0, 12);
  return `asset-${hash}`;
}

function normalizeDimension(rawDim, fallbackDim, combinedText, sourceType) {
  if (sourceType === 'inbox') {
    return '收件箱灵感';
  }
  const candidate = String(rawDim || '').trim();
  if (candidate) {
    if (candidate === '光影' || candidate === '着色器' || candidate === '光影/着色器' || candidate === '模型' || candidate === 'UI' || candidate === '收件箱灵感') {
      return candidate;
    }
    if (/ui|hud/i.test(candidate)) return 'UI';
    if (/model|3d|模型/i.test(candidate)) return '模型';
    if (/inbox|收件箱/i.test(candidate)) return '收件箱灵感';
    if (/light|shadow|光影/i.test(candidate) && /shader|toon|着色/i.test(candidate)) return '光影/着色器';
    if (/light|shadow|光影/i.test(candidate)) return '光影';
    if (/shader|着色/i.test(candidate)) return '着色器';
  }
  if (sourceType === 'cc0-3d') return '模型';
  if (sourceType === 'cc0-ui') return 'UI';
  return classifyDimension(combinedText, fallbackDim);
}

function normalizeItem(raw, meta, vaultRoot, fallbackNow) {
  if (!raw || typeof raw !== 'object') return null;

  const title = String(
    raw.title || raw.name || raw.fullName || raw.repo || raw.fileName || raw.id || '未命名资产'
  ).trim();
  const sourceUrl = String(
    raw.sourceUrl || raw.pageUrl || raw.url || raw.htmlUrl || raw.html_url || raw.homepage || ''
  ).trim();
  const localPath = normalizeLocalPath(
    raw.localPath ||
      raw.path ||
      raw.filePath ||
      raw.reviewPath ||
      raw.dirPath ||
      raw.imagePath ||
      raw.localPreview ||
      meta.relPath ||
      '',
    vaultRoot
  );

  const combinedText = [
    title,
    raw.description,
    raw.summary,
    raw.note,
    Array.isArray(raw.tags) ? raw.tags.join(' ') : ''
  ]
    .filter(Boolean)
    .join(' ');

  const dimension = normalizeDimension(
    raw.dimension,
    meta.defaultDimension,
    combinedText,
    meta.sourceType
  );
  const category = String(raw.category || meta.defaultCategory).trim();
  const source = String(raw.source || raw.provider || meta.defaultSource).trim();
  const license = String(raw.license || raw.spdxId || '未知 / 参考原站声明').trim();

  let stars = null;
  if (typeof raw.stars === 'number' && Number.isFinite(raw.stars)) {
    stars = raw.stars;
  } else if (typeof raw.stargazers_count === 'number' && Number.isFinite(raw.stargazers_count)) {
    stars = raw.stargazers_count;
  }

  const visualHighlights = String(
    raw.visualHighlights ||
      raw.highlights ||
      inferVisualHighlights(combinedText, Array.isArray(raw.matchedPositive) ? raw.matchedPositive : [])
  ).trim();

  const reuseAdvice = String(
    raw.reuseAdvice ||
      raw.advice ||
      inferReuseAdvice(dimension, meta.sourceType, combinedText)
  ).trim();

  const updatedAt = String(
    raw.updatedAt || raw.doneAt || raw.pushedAt || meta.fileUpdatedAt || fallbackNow
  ).trim();

  const rawId = raw.id ? String(raw.id).trim() : '';
  const id = rawId || makeDeterministicId(title, sourceUrl, localPath);

  return {
    id,
    title,
    sourceUrl,
    localPath,
    dimension,
    category,
    source,
    license,
    stars,
    visualHighlights,
    reuseAdvice,
    updatedAt
  };
}

function mergeItem(existing, incoming) {
  return {
    id: existing.id || incoming.id,
    title: incoming.title && incoming.title !== '未命名资产' ? incoming.title : existing.title,
    sourceUrl: incoming.sourceUrl || existing.sourceUrl,
    localPath: incoming.localPath || existing.localPath,
    dimension: incoming.dimension || existing.dimension,
    category: incoming.category || existing.category,
    source: incoming.source || existing.source,
    license:
      incoming.license && incoming.license !== '未知 / 参考原站声明'
        ? incoming.license
        : existing.license,
    stars:
      incoming.stars !== null && existing.stars !== null
        ? Math.max(incoming.stars, existing.stars)
        : (incoming.stars ?? existing.stars),
    visualHighlights:
      (incoming.visualHighlights || '').length >= (existing.visualHighlights || '').length
        ? incoming.visualHighlights
        : existing.visualHighlights,
    reuseAdvice:
      (incoming.reuseAdvice || '').length >= (existing.reuseAdvice || '').length
        ? incoming.reuseAdvice
        : existing.reuseAdvice,
    updatedAt:
      incoming.updatedAt >= existing.updatedAt ? incoming.updatedAt : existing.updatedAt
  };
}

function deduplicateItems(rawItems) {
  const deduped = [];
  const idToIndex = new Map();
  const compositeToIndex = new Map();

  for (const item of rawItems) {
    if (!item) continue;
    const urlKey = normalizeUrlKey(item.sourceUrl);
    const localKey = String(item.localPath || '').trim().toLowerCase();
    const compositeKey = urlKey || localKey ? `${urlKey}::${localKey}` : '';

    let hitIdx = idToIndex.has(item.id) ? idToIndex.get(item.id) : -1;
    if (hitIdx === -1 && compositeKey && compositeToIndex.has(compositeKey)) {
      hitIdx = compositeToIndex.get(compositeKey);
    }

    if (hitIdx !== -1) {
      deduped[hitIdx] = mergeItem(deduped[hitIdx], item);
      const merged = deduped[hitIdx];
      idToIndex.set(merged.id, hitIdx);
      const mergedComposite = `${normalizeUrlKey(merged.sourceUrl)}::${String(merged.localPath || '').trim().toLowerCase()}`;
      if (mergedComposite !== '::') compositeToIndex.set(mergedComposite, hitIdx);
    } else {
      const idx = deduped.length;
      deduped.push(item);
      idToIndex.set(item.id, idx);
      if (compositeKey) compositeToIndex.set(compositeKey, idx);
    }
  }

  return deduped;
}

function buildSummary(items) {
  const byDimension = {
    光影: 0,
    着色器: 0,
    '光影/着色器': 0,
    模型: 0,
    UI: 0,
    收件箱灵感: 0
  };
  const bySource = {};
  const byCategory = {};

  for (const item of items) {
    byDimension[item.dimension] = (byDimension[item.dimension] || 0) + 1;
    bySource[item.source] = (bySource[item.source] || 0) + 1;
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  return { byDimension, bySource, byCategory };
}

function encodeMdPath(p) {
  return String(p || '')
    .replace(/ /g, '%20')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29');
}

function formatSourceLinkCell(item) {
  if (!item.sourceUrl) {
    return escapeMdCell(item.source === 'inbox:image' ? '本地收件箱参考图' : item.source || '本地资产');
  }
  if (/^https?:\/\//i.test(item.sourceUrl)) {
    let label = item.sourceUrl;
    try {
      const u = new URL(item.sourceUrl);
      const host = u.hostname.replace(/^www\./, '');
      const cleanPath = u.pathname === '/' ? '' : u.pathname.replace(/\/+$/, '');
      label = cleanPath.length > 36 ? `${host}${cleanPath.slice(0, 33)}...` : `${host}${cleanPath}`;
    } catch {
      label = item.sourceUrl;
    }
    const starsSuffix = typeof item.stars === 'number' ? ` (★${item.stars})` : '';
    return `[${escapeMdCell(label)}](${item.sourceUrl})${starsSuffix}`;
  }
  return escapeMdCell(item.sourceUrl);
}

function formatTitleLocalCell(item) {
  const safeTitle = escapeMdCell(item.title);
  if (item.localPath) {
    return `[${safeTitle}](./${encodeMdPath(item.localPath)})`;
  }
  return safeTitle;
}

function sortItemsForTable(items) {
  return [...items].sort((a, b) => {
    const sa = typeof a.stars === 'number' ? a.stars : -1;
    const sb = typeof b.stars === 'number' ? b.stars : -1;
    if (sa !== sb) return sb - sa;
    return String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hans-CN');
  });
}

function renderSectionTable(items) {
  if (items.length === 0) {
    return '_暂无该维度记录，运行对应采集器后会自动汇入本表。_\n';
  }
  const lines = [
    '| 标题（本地资产） | 来源链接 | 所属维度 | 核心视觉亮点 | 推荐复用方式 |',
    '| --- | --- | --- | --- | --- |'
  ];
  for (const item of sortItemsForTable(items)) {
    const col1 = formatTitleLocalCell(item);
    const col2 = formatSourceLinkCell(item);
    const col3 = escapeMdCell(item.dimension);
    const col4 = escapeMdCell(item.visualHighlights || '-');
    const col5 = escapeMdCell(item.reuseAdvice || '-');
    lines.push(`| ${col1} | ${col2} | ${col3} | ${col4} | ${col5} |`);
  }
  return `${lines.join('\n')}\n`;
}

function renderCatalogMarkdown({ generatedAt, totalItems, summary, items }) {
  const dimCounts = summary.byDimension || {};
  const sourceEntries = Object.entries(summary.bySource || {}).sort((a, b) => b[1] - a[1]);

  const shaderLightItems = items.filter((i) =>
    i.dimension === '光影' || i.dimension === '着色器' || i.dimension === '光影/着色器'
  );
  const modelItems = items.filter((i) => i.dimension === '模型');
  const uiItems = items.filter((i) => i.dimension === 'UI');
  const inboxItems = items.filter((i) => i.dimension === '收件箱灵感');
  const otherItems = items.filter(
    (i) =>
      i.dimension !== '光影' &&
      i.dimension !== '着色器' &&
      i.dimension !== '光影/着色器' &&
      i.dimension !== '模型' &&
      i.dimension !== 'UI' &&
      i.dimension !== '收件箱灵感'
  );

  const dimDisplayRows = [
    ['光影', dimCounts['光影'] || 0],
    ['着色器', dimCounts['着色器'] || 0],
    ['光影/着色器（复合参考）', dimCounts['光影/着色器'] || 0],
    ['模型', dimCounts['模型'] || 0],
    ['UI', dimCounts['UI'] || 0],
    ['收件箱灵感', dimCounts['收件箱灵感'] || 0]
  ];
  for (const [dimName, count] of Object.entries(dimCounts)) {
    if (!['光影', '着色器', '光影/着色器', '模型', 'UI', '收件箱灵感'].includes(dimName)) {
      dimDisplayRows.push([dimName, count]);
    }
  }

  const lines = [
    '# Nintendo 3D 风格化资产总目录（CATALOG）',
    '',
    `> 生成时间：${generatedAt} | 收录资产总计：**${totalItems}** 条 | 结构化元数据：[\`metadata.json\`](./metadata.json)`,
    '',
    '## 总览与各维度统计',
    '',
    '### 按核心维度统计（光影 / 着色器 / 模型 / UI / 收件箱灵感）',
    '',
    '| 维度 | 数量 | 占比 |',
    '| --- | ---: | ---: |'
  ];

  for (const [label, count] of dimDisplayRows) {
    const pct = totalItems > 0 ? `${((count / totalItems) * 100).toFixed(1)}%` : '0.0%';
    lines.push(`| ${escapeMdCell(label)} | ${count} | ${pct} |`);
  }
  lines.push(`| **合计** | **${totalItems}** | **100.0%** |`);

  if (sourceEntries.length > 0) {
    lines.push(
      '',
      '### 按采集来源统计',
      '',
      '| 来源渠道 | 数量 |',
      '| --- | ---: |'
    );
    for (const [src, count] of sourceEntries) {
      lines.push(`| ${escapeMdCell(src)} | ${count} |`);
    }
  }

  lines.push(
    '',
    '---',
    '',
    '## 一、光影与着色器（Seed & Shaders）',
    '',
    renderSectionTable(shaderLightItems),
    '## 二、CC0 3D 模型资产（Characters / Nature / Props / Terrain）',
    '',
    renderSectionTable(modelItems),
    '## 三、任天堂风 UI 与 HUD 代码片段（UI Packs & HUD Snippets）',
    '',
    renderSectionTable(uiItems),
    '## 四、本地收件箱灵感与视觉拆解（Inbox Links & Image Reviews）',
    '',
    renderSectionTable(inboxItems)
  );

  if (otherItems.length > 0) {
    lines.push(
      '## 五、其他风格化参考',
      '',
      renderSectionTable(otherItems)
    );
  }

  lines.push(
    '---',
    '',
    '## 如何将本素材库直接喂给 AI 开发任天堂风格 3D 小游戏',
    '',
    '1. **先读索引再按需取码（省 Token 且精准）**：不要一次性让 AI 读取整个目录；先让 AI 阅读本 `CATALOG.md` 或 `metadata.json` 按 `dimension` / `category` 筛选 2~4 个目标条目，再根据表格中的本地路径定点读取代码或模型目录。',
    '2. **复用光影与着色器底座**：从 `01_seed_and_shaders/` 提取暖调 `HemisphereLight`、`PCFSoftShadowMap`、圆形接触阴影、Toon 色阶渐变、岸边白沫水面、风吹草叶 `InstancedMesh` 与 `BokehPass` 移轴景深参数，直接固化为游戏的 `SceneLighting` 与 `PostProcessing` 模块。',
    '3. **拼装 CC0 3D 模型与粘土材质**：直接加载 `02_3d_models_cc0/` 下的 `.glb` 模型，统一改写材质为低金属度高质感粘土风（`roughness: 0.55~0.75, metalness: 0.02~0.08`）或 `MeshToonMaterial`，并在角色/道具脚底挂载圆形接触阴影贴片。',
    '4. **套用圆润 UI 与视觉拆解参数**：结合 `03_nintendo_ui_refs/` 的圆角 HUD 样式与弹跳缓动（`0.92 -> 1.06 -> 1.0`），并参考 `04_inbox_processed/image_reviews/` 内填写的配色 Hex 与焦距参数草稿完成最终美术统一。',
    '',
    '### 推荐给 AI Coding Agent 的启动提示词示例',
    '',
    '```text',
    '请先读取 _nintendo_3d_vault/CATALOG.md 与 _nintendo_3d_vault/metadata.json，',
    '从中挑选最匹配「箱庭微缩 + 暖调半球光 + 卡通水面/草地 + 圆润弹跳 UI」的本地参考文件，',
    '再按文件路径精准读取对应 Shader 代码片段、CC0 模型与配色参数草稿，用于搭建我的 Three.js 小游戏场景。',
    '```',
    ''
  );

  return lines.join('\n');
}

/**
 * 构建全局总表 metadata.json 与 CATALOG.md
 * @param {object} ctx
 */
export async function buildCatalog(ctx = {}) {
  const vaultRoot = ctx.vaultRoot || ctx.rootDir || ctx.baseDir || getDefaultVaultRoot();
  const logger = ctx.logger || console;
  const nowIso = new Date().toISOString();

  logger?.section?.('全局总表构建 (Catalog Builder)');

  const collectedRaw = [];
  const loadedSources = [];

  for (const srcMeta of INDEX_SOURCES) {
    const absPath = path.join(vaultRoot, srcMeta.relPath);
    const parsed = readJsonSafe(absPath);
    if (!parsed) continue;

    const { items, fileUpdatedAt } = extractItemsFromJson(parsed);
    if (items.length === 0) continue;

    loadedSources.push({ path: srcMeta.relPath, count: items.length });
    const metaWithTime = { ...srcMeta, fileUpdatedAt };

    for (const raw of items) {
      const normalized = normalizeItem(raw, metaWithTime, vaultRoot, nowIso);
      if (normalized) collectedRaw.push(normalized);
    }
  }

  const items = deduplicateItems(collectedRaw);
  const summary = buildSummary(items);
  const totalItems = items.length;

  const metadataDoc = {
    generatedAt: nowIso,
    totalItems,
    summary,
    items
  };

  const metadataPath = path.join(vaultRoot, 'metadata.json');
  const catalogMdPath = path.join(vaultRoot, 'CATALOG.md');

  writeJsonAtomic(metadataPath, metadataDoc);
  writeTextAtomic(
    catalogMdPath,
    renderCatalogMarkdown({ generatedAt: nowIso, totalItems, summary, items })
  );

  logger?.info?.(
    `总表生成完成：共汇入 ${totalItems} 条去重资产（读取索引文件 ${loadedSources.length} 个），已输出 metadata.json 与 CATALOG.md`
  );

  return {
    generatedAt: nowIso,
    totalItems,
    summary,
    loadedSources,
    metadataPath,
    catalogMdPath
  };
}
