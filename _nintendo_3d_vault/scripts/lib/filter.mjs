/**
 * 任天堂 3D 目标美学过滤器与维度/分类推断工具
 */

function normalizeText(input) {
  const raw = String(input || '');
  const splitCamel = raw
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_/]+/g, ' ');
  return `${raw} ${splitCamel}`.toLowerCase();
}

function matchKeyword(haystack, kw) {
  const needle = kw.toLowerCase().trim();
  if (!needle) return false;
  if (/^[a-z0-9]+$/.test(needle) && needle.length <= 4) {
    return new RegExp(`\\b${needle}\\b`, 'i').test(haystack);
  }
  return haystack.includes(needle);
}

/**
 * 评估仓库或素材描述是否符合任天堂 3D 美学标准
 * @param {string} text
 * @param {object} config
 */
export function evaluateAesthetic(text, config = {}) {
  const filter = config.aestheticFilter || {};
  const minScore = filter.minScore ?? 2;
  const strong = filter.positiveKeywords?.strong || [];
  const medium = filter.positiveKeywords?.medium || [];
  const negative = filter.negativeKeywords || [];

  const haystack = normalizeText(text);
  const matchedNegative = negative.filter((kw) => matchKeyword(haystack, kw));
  if (matchedNegative.length > 0) {
    return {
      passed: false,
      score: -99,
      matchedPositive: [],
      matchedNegative,
      reason: `命中暗黑/写实/违和黑名单: ${matchedNegative.join(', ')}`
    };
  }

  let score = 0;
  const matchedPositive = [];

  for (const kw of strong) {
    if (matchKeyword(haystack, kw)) {
      score += 3;
      matchedPositive.push(kw);
    }
  }
  for (const kw of medium) {
    if (matchKeyword(haystack, kw)) {
      score += 1;
      matchedPositive.push(kw);
    }
  }

  const passed = score >= minScore;
  return {
    passed,
    score,
    matchedPositive,
    matchedNegative: [],
    reason: passed
      ? `美学评分 ${score} (>=${minScore})`
      : `美学评分 ${score} 低于阈值 ${minScore}`
  };
}

/**
 * 归类 CC0 3D 资产四大分类
 * @param {string} title
 * @param {string} text
 * @returns {'characters' | 'nature_foliage' | 'buildings_props' | 'terrain_blocks'}
 */
export function classify3dCategory(title, text = '') {
  const hay = normalizeText(`${title} ${text}`);

  if (/\b(character|characters|hero|avatar|npc|villager|adventurer|knight|animal|animals|creature|monster|monsters|pet|cat|dog|frog|rabbit|skeleton|goblin|mini-characters)\b/i.test(hay)) {
    return 'characters';
  }
  if (/\b(tree|trees|forest|nature|plant|plants|grass|foliage|flower|flowers|mushroom|bush|pine|rock|rocks|stone|botanical)\b/i.test(hay)) {
    return 'nature_foliage';
  }
  if (/\b(terrain|island|islands|hexagon|hex|tile|tiles|platform|platformer|block|blocks|voxel|ground|cliff|landscape|desert|arctic|water)\b/i.test(hay)) {
    return 'terrain_blocks';
  }
  return 'buildings_props';
}

/**
 * 归类所属维度：光影 / 着色器 / 模型 / UI
 * @param {string} text
 * @param {string} fallback
 */
export function classifyDimension(text, fallback = '着色器') {
  const hay = normalizeText(text);
  const hasUi = /\b(hud|game ui|interface|button|icon|menu|joystick|health bar|badge)\b/i.test(hay);
  const hasModel = /\b(glb|gltf|fbx|cc0|3d pack|kenney|quaternius|kaykit|poly pizza)\b/i.test(hay);
  const hasLight = /\b(lighting|hemisphere|shadow|contact shadow|bokeh|tilt-shift|tilt shift|postprocessing|diorama)\b/i.test(hay);
  const hasShader = /\b(shader|glsl|wgsl|toon|cel|water|grass|foam|outline|onbeforecompile)\b/i.test(hay);

  if (hasUi && !hasShader && !hasLight) return 'UI';
  if (hasModel && !hasShader && !hasLight) return '模型';
  if (hasLight && hasShader) return '光影/着色器';
  if (hasLight) return '光影';
  if (hasShader) return '着色器';
  return fallback;
}

/**
 * 提炼核心视觉亮点描述（中文）
 * @param {string} text
 * @param {string[]} matchedPositive
 */
export function inferVisualHighlights(text = '', matchedPositive = []) {
  const hay = normalizeText(text);
  const tags = [];

  if (/\b(toon|cel|cel-shading)\b/.test(hay)) tags.push('卡通色阶/Toon 着色');
  if (/\b(water|foam|shore|shoreline)\b/.test(hay)) tags.push('风格化水面/岸边白沫');
  if (/\b(grass|foliage)\b/.test(hay)) tags.push('风格化风吹草叶');
  if (/\b(tilt-?shift|bokeh|depth of field)\b/.test(hay)) tags.push('移轴景深微缩感');
  if (/\b(diorama|miniature|isometric)\b/.test(hay)) tags.push('箱庭微缩景观构图');
  if (/\b(hemisphere|shadow|contact)\b/.test(hay)) tags.push('暖调半球光/柔和或接触阴影');
  if (/\boutline\b/.test(hay)) tags.push('轮廓描边表现');
  if (/\b(hud|interface|ui|squash|bounce|juice)\b/.test(hay)) tags.push('圆润游戏 UI / 弹跳反馈');
  if (/\b(toy|clay|pastel|vibrant|cute|mini)\b/.test(hay)) tags.push('高饱和玩具/粘土光滑质感');

  if (tags.length === 0 && matchedPositive.length > 0) {
    tags.push(`美学关键词命中: ${matchedPositive.slice(0, 4).join(', ')}`);
  }
  if (tags.length === 0) {
    tags.push('圆润低多边形风格化资产');
  }
  return tags.slice(0, 3).join('；');
}

/**
 * 生成面向 Three.js H5 小游戏的推荐复用方式（中文）
 * @param {string} dimension
 * @param {string} sourceType
 * @param {string} text
 */
export function inferReuseAdvice(dimension, sourceType = '', text = '') {
  const hay = normalizeText(text);
  if (sourceType === 'cc0-ui' || dimension === 'UI') {
    return '复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD';
  }
  if (sourceType === 'cc0-3d' || dimension === '模型') {
    return '导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡';
  }
  if (/water|foam/.test(hay)) {
    return '提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质';
  }
  if (/tilt.?shift|bokeh/.test(hay)) {
    return '抽取 EffectComposer / BokehPass 移轴参数与窄 FOV 相机配置营造微缩玩具景深';
  }
  if (/toon|cel|outline/.test(hay)) {
    return '参考 MeshToonMaterial 渐变贴图（GradientMap）或自定义 GLSL 光照阶梯与描边 Pass';
  }
  if (/grass|foliage/.test(hay)) {
    return '借鉴 InstancedMesh 与顶点风场着色器实现高帧率 H5 柔风草地';
  }
  return '提取打光色温、阴影软度及核心渲染器参数作为场景模板复用';
}

export function sanitizeSlug(str) {
  return String(str || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';
}

export function escapeMdCell(str) {
  return String(str ?? '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}
