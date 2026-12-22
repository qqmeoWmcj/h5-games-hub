# blendi-remade/dioramas

- **来源类型**: 扩展检索 (diorama_miniature)
- **仓库 URL**: https://github.com/blendi-remade/dioramas
- **在线 Demo**: 无
- **Stars**: 987
- **最近更新**: 2026-09-30T00:10:22Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 风格化水面/岸边白沫；箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 3 (美学评分 3 (>=2))
- **仓库描述**: A free, open-source framework for cinematic, interactive 3D websites with AI-generated assets (Nano Banana 2 + Meshy 7.1 on fal). 20 example sites.
- **Topics**: 3d, creative-coding, fal, generative-ai, landing-page, meshy, threejs, webgl
- **本地预览图**: `../previews/blendi-remade__dioramas.jpg`
- **技术特征标签**: `ShaderMaterial` `onBeforeCompile` `foam/water/wave` `toneMapping`
- **提取色值常量**: `#3F8FE0` `#7CC4FF` `#FFE4CC` `#F3E4DC` `#FFD2A4` `#FFD28A` `#FFD89A`

## 预览图

![blendi-remade/dioramas preview](../previews/blendi-remade__dioramas.jpg)

## 自动技术要点摘要

- 着色器与材质：ShaderMaterial, onBeforeCompile, foam/water/wave
- 阴影与色调映射：toneMapping
- 色板常量示例：#3F8FE0, #7CC4FF, #FFE4CC, #F3E4DC, #FFD2A4, #FFD28A

## README 摘要

**A free, open-source framework for cinematic, interactive 3D websites — with AI-generated hero assets.** Dioramas is a way of building landing pages where the 3D scene *is* the page: a hyper-detailed object, real lighting, a choreographed camera, and one interaction you can t...

## 核心源码片段（共提取 6 个文件）

### 1. `src/core/ui.css`

- **原文件链接**: [src/core/ui.css](https://github.com/blendi-remade/dioramas/blob/main/src/core/ui.css) | **筛选评分**: 18 | **显示行数**: 30/30

```css
.tw-has-cursor, .tw-has-cursor * { cursor: none !important; }
.tw-cursor { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }
.tw-cursor-dot, .tw-cursor-ring { position: absolute; left: 0; top: 0; will-change: transform; }
.tw-cursor-dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: var(--c); transition: opacity .3s; }
.tw-cursor-ring { width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); }
.tw-cursor-ring::before { content: ''; position: absolute; inset: 0; border: 1px solid var(--c); border-radius: 50%; opacity: .55;
  transition: transform .45s cubic-bezier(.2,.8,.2,1), opacity .3s, background .3s; }
.tw-cursor-label { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font: 600 10px/1 ui-sans-serif, system-ui, sans-serif;
  letter-spacing: .14em; text-transform: uppercase; white-space: nowrap; color: var(--c); opacity: 0; transition: opacity .3s; }
.tw-cursor[data-state="link"] .tw-cursor-ring::before { transform: scale(1.7); opacity: .9; }
.tw-cursor[data-state="link"] .tw-cursor-dot { opacity: 0; }
.tw-cursor[data-state="drag"] .tw-cursor-ring::before, .tw-cursor[data-state="label"] .tw-cursor-ring::before { transform: scale(2.6); opacity: 1; }
.tw-cursor[data-state="drag"] .tw-cursor-label, .tw-cursor[data-state="label"] .tw-cursor-label { opacity: 1; }
.tw-cursor[data-state="hidden"] { opacity: 0; }

.tw-nav { position: fixed; z-index: 9000; display: flex; align-items: center; gap: 2px; padding: 5px; border-radius: 999px;
  font: 500 11px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: .04em;
  backdrop-filter: blur(14px) saturate(1.4); -webkit-backdrop-filter: blur(14px) saturate(1.4); transition: opacity .4s; }
.tw-nav-bl { left: 16px; bottom: 16px; } .tw-nav-br { right: 16px; bottom: 16px; }
.tw-nav-tl { left: 16px; top: 16px; } .tw-nav-tr { right: 16px; top: 16px; }
.tw-nav-dark { background: rgba(12,12,14,.55); color: rgba(255,255,255,.86); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); }
.tw-nav-light { background: rgba(255,255,255,.6); color: rgba(10,10,12,.86); box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
.tw-nav a { color: inherit; text-decoration: none; display: grid; place-items: center; height: 28px; min-width: 28px; border-radius: 999px; transition: background .25s; }
.tw-nav a:hover { background: color-mix(in srgb, currentColor 14%, transparent); }
.tw-nav-home svg { width: 16px; height: 16px; }
.tw-nav-step { font-size: 16px; line-height: 1; padding-bottom: 2px; }
.tw-nav-count { padding: 0 6px; font-variant-numeric: tabular-nums; }
.tw-nav-count em { font-style: normal; opacity: .45; }
@media (max-width: 640px) { .tw-nav { transform: scale(.92); transform-origin: left bottom; } }
```

### 2. `src/core/ui.js`

- **原文件链接**: [src/core/ui.js](https://github.com/blendi-remade/dioramas/blob/main/src/core/ui.js) | **筛选评分**: 18 | **显示行数**: 104/104

```js
// Page chrome shared by every world: preloader, cursor, magnetic buttons, collection navigator.
import { gsap } from 'gsap';
import { WORLDS } from './worlds.js';
import './ui.css';

/**
 * Preloader bound to an Assets instance. Returns a promise that resolves after the exit animation.
 * `el` is the page's own loader element (each world styles its own); `onValue(v)` updates it.
 */
export function preloader({ assets, el, onValue, minTime = 900, exit = null }) {
  const t0 = performance.now();
  let shown = 0;
  const state = { v: 0 };
  const tick = () => {
    shown += (assets.progress - shown) * 0.12;
    onValue?.(shown);
    if (!state.done) requestAnimationFrame(tick);
  };
  tick();
  return {
    async finish() {
      const wait = Math.max(0, minTime - (performance.now() - t0));
      await new Promise(r => setTimeout(r, wait));
      state.done = true;
      onValue?.(1);
      if (exit) await exit();
      else if (el) await gsap.to(el, { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' });
      el?.remove?.();
    },
  };
}

/** Custom cursor: a dot plus a lagging ring that swells over interactive elements. */
export function cursor({ color = '#fff', blend = 'difference', size = 34, label = true } = {}) {
  if (matchMedia('(pointer: coarse)').matches) return null;
  const root = document.createElement('div');
  root.className = 'tw-cursor';
  root.style.setProperty('--c', color);
  root.style.setProperty('--s', size + 'px');
  root.style.mixBlendMode = blend;
  root.innerHTML = '<div class="tw-cursor-ring"><span class="tw-cursor-label"></span></div><div class="tw-cursor-dot"></div>';
  document.body.appendChild(root);
  document.documentElement.classList.add('tw-has-cursor');
  const ring = root.firstElementChild, dot = root.lastElementChild, lab = ring.firstElementChild;
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
  const loop = () => {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(loop);
  };
  loop();
  const api = {
    root,
    set(state, text = '') { root.dataset.state = state || ''; lab.textContent = label ? text : ''; },
  };
  document.addEventListener('pointerover', e => {
    const t = e.target.closest?.('a,button,[data-cursor]');
    if (t) api.set(t.dataset.cursor ?? 'link', t.dataset.cursorLabel ?? '');
  });
  document.addEventListener('pointerout', e => {
    const t = e.target.closest?.('a,button,[data-cursor]');
    if (t && !t.contains(e.relatedTarget)) api.set('');
  });
  return api;
}

/** Buttons that lean toward the pointer. */
export function magnetic(selector = '[data-magnetic]', strength = 0.35) {
  document.querySelectorAll(selector).forEach(el => {
    const inner = el.querySelector('[data-magnetic-inner]') ?? el;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.5, ease: 'power3.out' });
      if (inner !== el) gsap.to(inner, { x: dx * strength * 0.4, y: dy * strength * 0.4, duration: 0.5, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => {
      gsap.to([el, inner], { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/** Small collection navigator pinned to a corner of every world. */
export function worldNav(slug, { theme = 'dark', corner = 'bl' } = {}) {
  const i = WORLDS.findIndex(w => w.slug === slug);
  const prev = WORLDS[(i - 1 + WORLDS.length) % WORLDS.length];
  const next = WORLDS[(i + 1) % WORLDS.length];
  const base = import.meta.env.BASE_URL;
  const nav = document.createElement('nav');
  nav.className = `tw-nav tw-nav-${theme} tw-nav-${corner}`;
  nav.setAttribute('aria-label', 'Twenty Worlds');
  nav.innerHTML = `
    <a class="tw-nav-home" href="${base}" title="All twenty worlds">
      <svg viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${1 + c * 3.8}" y="${2 + r * 4.4}" width="2.2" height="2.2" rx=".6" opacity="${(r * 5 + c) === i ? 1 : 0.38}"/>`).join('')).join('')}</g></svg>
    </a>
    <a href="${base}examples/${prev.slug}/" class="tw-nav-step" title="${prev.name}" aria-label="Previous world: ${prev.name}">‹</a>
    <span class="tw-nav-count">${String(i + 1).padStart(2, '0')}<em>/20</em></span>
    <a href="${base}examples/${next.slug}/" class="tw-nav-step" title="${next.name}" aria-label="Next world: ${next.name}">›</a>`;
  document.body.appendChild(nav);
  return nav;
}
```

### 3. `examples/abyssal/hud.js`

- **原文件链接**: [examples/abyssal/hud.js](https://github.com/blendi-remade/dioramas/blob/main/examples/abyssal/hud.js) | **筛选评分**: 9 | **显示行数**: 87/87

```js
// The instrument panel: an odometer-style depth readout that rolls like a mechanical counter,
// environmental readouts, the rail marker and the dive log.
const PLACES = 5; // 10,935 needs five digits

export function odometer(el) {
  el.innerHTML = '';
  const cols = [];
  for (let k = PLACES - 1; k >= 0; k--) {
    const c = document.createElement('span');
    c.className = 'col';
    const strip = document.createElement('span');
    strip.innerHTML = '01234567890'.split('').map(d => `<i>${d}</i>`).join('');
    c.appendChild(strip);
    el.appendChild(c);
    cols.push({ el: c, strip, k, last: -1, lead: null });
    if (k === 3) { const s = document.createElement('span'); s.className = 'sep'; s.textContent = ','; el.appendChild(s); cols.sep = s; }
  }
  const unit = document.createElement('span');
  unit.className = 'unit'; unit.textContent = 'm';
  el.appendChild(unit);
  return {
    set(v) {
      v = Math.max(0, v);
      for (const c of cols) {
        const p = 10 ** c.k;
        let pos;
        // Detent: each wheel rests on its digit and snaps over in the last third of a count, like a mechanical counter.
        const snap = f => { const x = Math.min(1, Math.max(0, (f - 0.66) / 0.34)); return x * x * (3 - 2 * x); };
        if (c.k === 0) pos = Math.floor(v) % 10 + snap(v % 1);
        else {
          const digit = Math.floor(v / p) % 10;
          const lower = v % p;
          // Carry: the digit rolls only while the digits below it pass from 9 to 0.
          pos = digit + snap(Math.max(0, lower - (p - 1)));
        }
        const q = Math.round(pos * 1000) / 1000;
        if (q !== c.last) { c.strip.style.transform = `translateY(${(-q).toFixed(3)}em)`; c.last = q; }
        const lead = v < p && c.k > 0;
        if (lead !== c.lead) { c.el.classList.toggle('lead', lead); c.lead = lead; }
      }
      cols.sep.classList.toggle('lead', v < 1000);
    },
  };
}

// Depth profile of the Mariana Trench water column (approximate, for the readouts).
const TEMP = [[0, 27.2], [60, 26.4], [120, 23.5], [200, 19], [350, 11], [600, 6.5], [1000, 4.1], [2000, 2.2], [4000, 1.5], [6000, 1.55], [8000, 1.9], [10935, 2.4]];
export function tempAt(d) {
  for (let i = 1; i < TEMP.length; i++) {
    if (d <= TEMP[i][0]) { const [a, ta] = TEMP[i - 1], [b, tb] = TEMP[i]; return ta + (tb - ta) * (d - a) / (b - a); }
  }
  return 2.4;
}
export const pressureAt = d => 1 + d / 10.08;
export const lightAt = d => 100 * Math.exp(-0.023 * d);
export function fmtLight(l) {
  if (l >= 10) return l.toFixed(0);
  if (l >= 0.1) return l.toFixed(1);
  if (l < 1e-12) return '0.0';
  const e = Math.floor(Math.log10(l));
  return `${(l / 10 ** e).toFixed(1)}e${e}`;
}
export function fmtTime(s) {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = Math.floor(s) % 60;
  return `T+ ${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export function zoneAt(d) {
  if (d < 200) return 'Epipelagic';
  if (d < 1000) return 'Mesopelagic';
  if (d < 4000) return 'Bathypelagic';
  if (d < 6000) return 'Abyssopelagic';
  if (d < 10900) return 'Hadopelagic';
  return 'Challenger Deep';
}

export const LOG = [
  [0, '06:40', 'Released from the A-frame. Vents open.'],
  [45, '06:41', 'Support ship’s hull out of sight'],
  [200, '06:43', 'Red wavelengths gone. Hull reads grey.'],
  [750, '06:52', 'Floodlights on'],
  [1000, '06:57', 'Sunlight: none detected'],
  [2300, '07:18', 'Sonar contact, bearing 040'],
  [4900, '08:02', 'Plume detected. Vent fluid 380 °C'],
  [6000, '08:20', 'Entering the trench'],
  [10900, '09:42', 'Touchdown. Challenger Deep.'],
];
```

### 4. `examples/artemis/sky.js`

- **原文件链接**: [examples/artemis/sky.js](https://github.com/blendi-remade/dioramas/blob/main/examples/artemis/sky.js) | **筛选评分**: 9 | **显示行数**: 82/82

```js
// Earth over the horizon (NB2 Blue-Marble plate on a sphere, lit by our own sun so its phase is honest),
// a thin atmosphere shell, a sun disc for the rare reverse angle, and a star field that only appears
// when the "camera" opens up its exposure near the end of the page.
import { THREE } from '../../src/core/engine.js';
import { mulberry32 } from './noise.js';

export function makeEarth(map, { dist = 11500, ang = 5.2 } = {}) {
  const R = dist * Math.tan((ang * Math.PI) / 360);
  const group = new THREE.Group();
  const uniforms = { uMap: { value: map }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1.25 } };
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vP; varying vec2 vUv;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform vec3 uSun; uniform float uGain;
      varying vec3 vN; varying vec3 vP; varying vec2 vUv;
      void main(){
        vec3 n = normalize(vN), V = normalize(cameraPosition - vP);
        vec3 day = texture2D(uMap, vUv).rgb;
        float ndl = dot(n, uSun);
        float lit = smoothstep(-0.08, 0.22, ndl) * (0.35 + 0.65 * clamp(ndl, 0., 1.));
        float ocean = smoothstep(0.02, 0.12, day.b - max(day.r, day.g) * 0.9) * (1. - smoothstep(0.55, 0.8, dot(day, vec3(.33))));
        float spec = pow(max(dot(reflect(-uSun, n), V), 0.), 36.) * ocean * 1.6 * step(0., ndl);
        float fres = pow(1. - max(dot(n, V), 0.), 2.4);
        vec3 atm = vec3(0.32, 0.56, 1.0) * fres * smoothstep(-0.25, 0.5, ndl) * 1.4;
        vec3 col = day * lit * uGain + atm + vec3(0.9, 0.95, 1.) * spec;
        col = mix(col, col * vec3(0.8, 0.9, 1.15), fres * 0.6);
        gl_FragColor = vec4(col * 2.2, 1.);
      }`,
  }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 64, 48), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vP;
      void main(){ vec3 n = normalize(vN), V = normalize(cameraPosition - vP);
        float rim = pow(clamp(1. - abs(dot(n, V)) , 0., 1.), 5.0);
        float day = smoothstep(-0.35, 0.6, dot(n, uSun));
        gl_FragColor = vec4(vec3(0.3, 0.55, 1.0) * rim * day * 2.2, 1.); }`,
  }));
  group.add(earth, halo);
  earth.rotation.set(0.35, -2.1, 0.18);
  group.userData = { earth, halo, uniforms, R, dist };
  return group;
}

export function makeSun() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, '#fff'); grd.addColorStop(0.12, '#fff'); grd.addColorStop(0.16, 'rgba(255,250,240,.35)');
  grd.addColorStop(0.4, 'rgba(255,245,230,.06)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(40, 39, 37), depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.setScalar(900);
  return s;
}

export function makeStars(n = 5000, r = 14000) {
  const rnd = mulberry32(8);
  const pos = new Float32Array(n * 3), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * r, Math.abs(u) * r * (u > -0.2 ? 1 : 0.2), Math.sin(a) * s * r], i * 3);
    mag[i] = Math.pow(rnd(), 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('mag', new THREE.BufferAttribute(mag, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uAmount: { value: 0 }, uDpr: { value: 1 } },
    vertexShader: `attribute float mag; uniform float uDpr; varying float vM; void main(){ vM = mag; vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv; gl_PointSize = (1. + mag * 2.4) * uDpr; }`,
    fragmentShader: `uniform float uAmount; varying float vM; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); gl_FragColor = vec4(vec3(0.85, 0.9, 1.) * a * (0.25 + vM * 3.) * uAmount, 1.); }`,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}
```

### 5. `examples/atlas/sky.js`

- **原文件链接**: [examples/atlas/sky.js](https://github.com/blendi-remade/dioramas/blob/main/examples/atlas/sky.js) | **筛选评分**: 9 | **显示行数**: 117/117

```js
// Sky dome, the shared sky-colour function and the aerial-perspective patch used by every material in the world,
// so islands, clouds and birds all melt into exactly the colour of the sky behind them.
import { THREE } from '../../src/core/engine.js';

export const sky = {
  uZenith: { value: new THREE.Color('#3f8fe0') },
  uMid: { value: new THREE.Color('#7cc4ff') },
  uHorizon: { value: new THREE.Color('#ffe4cc') },
  uBelow: { value: new THREE.Color('#f3e4dc') },
  uSunCol: { value: new THREE.Color('#ffd2a4') },
  uSunDir: { value: new THREE.Vector3(-0.337, 0.174, -0.925).normalize() },
  uFogDensity: { value: 0.0032 },
  uFogLow: { value: new THREE.Vector3(-2, -13, 0.8) }, // start y, full y, max amount
  uTime: { value: 0 },
};

export const SKY_GLSL = /* glsl */`
  uniform vec3 uZenith, uMid, uHorizon, uBelow, uSunCol, uSunDir;
  uniform float uFogDensity; uniform vec3 uFogLow; uniform float uTime;
  vec3 skyColor(vec3 d){
    float y = d.y;
    vec3 c = mix(uMid, uZenith, smoothstep(0.08, 0.75, y));
    c = mix(c, uHorizon, pow(1.0 - clamp(y + 0.02, 0.0, 1.0), 7.0));
    c = mix(c, uBelow, smoothstep(-0.01, -0.22, y));
    float s = max(dot(d, uSunDir), 0.0);
    c += uSunCol * (pow(s, 5.0) * 0.22 + pow(s, 40.0) * 0.5);
    return c;
  }
  vec3 atmosphere(vec3 col, vec3 worldPos){
    vec3 dv = worldPos - cameraPosition; float dist = length(dv); vec3 dir = dv / max(dist, 1e-4);
    float f = 1.0 - exp(-uFogDensity * dist);
    f = max(f, smoothstep(uFogLow.x, uFogLow.y, worldPos.y) * uFogLow.z);
    return mix(col, skyColor(dir), clamp(f, 0.0, 1.0));
  }
`;

export function skyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { ...sky },
    vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position,1.)).xyz, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`${SKY_GLSL}
      varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        vec3 c = skyColor(d);
        float s = max(dot(d, uSunDir), 0.0);
        vec3 warm = mix(uSunCol, vec3(1.0, 0.97, 0.9), 0.7);
        c += warm * smoothstep(0.99972, 0.99988, s) * 8.0;   // the disc (HDR, catches the bloom)
        c += warm * (pow(s, 260.0) * 0.8 + pow(s, 28.0) * 0.22);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  return dome;
}

/**
 * Patch a standard material with sky-matched aerial perspective (distance + low mist),
 * an optional hover rim, and a waterfall flow overlay inside an island-space box.
 */
export function patchAtmosphere(mat, extra = {}) {
  const u = {
    uHover: extra.hover ?? { value: 0 },
    uRimCol: { value: new THREE.Color('#ffd28a') },
    uRel: extra.rel ?? { value: new THREE.Matrix4() },
    uFallA: { value: extra.fallA ?? new THREE.Vector3(9, 9, 9) },
    uFallB: { value: extra.fallB ?? new THREE.Vector3(9, 9, 9) },
    uLit: extra.lit ?? { value: 0 },
  };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, sky, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAtmoW; varying vec3 vIsl; uniform mat4 uRel;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
      vec4 aw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        aw = instanceMatrix * aw;
      #endif
      vAtmoW = (modelMatrix * aw).xyz; vIsl = (uRel * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAtmoW; varying vec3 vIsl; uniform float uHover, uLit; uniform vec3 uRimCol, uFallA, uFallB;\n${SKY_GLSL}
        float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // waterfall flow: bright streaks sliding down inside the sheet
          vec3 q = vIsl;
          float inFall = step(uFallA.x, q.x) * step(q.x, uFallB.x) * step(uFallA.y, q.y) * step(q.y, uFallB.y) * step(uFallA.z, q.z) * step(q.z, uFallB.z);
          if (inFall > 0.5) {
            // dissolve the sculpted sheet where it ends; the particle stream takes over from here
            float cut = smoothstep(uFallA.y + 1.3, uFallA.y + 0.15, q.y);
            if (h21(gl_FragCoord.xy + fract(uTime) * 17.0) < cut) discard;
            float s1 = vn(vec2(q.x * 26.0, q.y * 1.6 + uTime * 2.6));
            float s2 = vn(vec2(q.x * 61.0 + 3.0, q.y * 3.1 + uTime * 4.1));
            float streak = smoothstep(0.55, 0.95, s1 * 0.6 + s2 * 0.5);
            totalEmissiveRadiance += vec3(0.55, 0.68, 0.78) * streak * 0.6;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.9, 1.0), 0.25);
          }
        }`)
      .replace('#include <fog_fragment>', `
        {
          float ndv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          float fr = pow(1.0 - ndv, 2.6), frT = pow(1.0 - ndv, 5.0);
          gl_FragColor.rgb += uRimCol * (fr * 0.07 + frT * uHover * 2.2);
          gl_FragColor.rgb *= 1.0 + uHover * 0.1;
          gl_FragColor.rgb = atmosphere(gl_FragColor.rgb, vAtmoW);
        }`);
  };
  mat.customProgramCacheKey = () => 'atlas-atmo';
  mat.userData.atmo = u;
  return u;
}
```

### 6. `examples/atlas/water.js`

- **原文件链接**: [examples/atlas/water.js](https://github.com/blendi-remade/dioramas/blob/main/examples/atlas/water.js) | **筛选评分**: 9 | **显示行数**: 184/184

```js
// Particle life on the islands: waterfall streams that keep falling where the sculpted sheet ends,
// drifting blossom from Hanakumo, and the lighthouse lamp.
import { THREE } from '../../src/core/engine.js';
import { sky, SKY_GLSL } from './sky.js';

export const pointU = { uResY: { value: 900 }, uDpr: { value: 1 } };

/** A waterfall continuing from a lip segment (island-local space) down into the cloud sea. */
export function fallStream({ a, b, drop = 16, count = 5000, push = 1 }) {
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...sky, ...pointU, uA: { value: new THREE.Vector3(...a) }, uB: { value: new THREE.Vector3(...b) }, uDrop: { value: drop }, uPush: { value: push } },
    vertexShader: /* glsl */`
      uniform float uTime, uResY, uDpr, uDrop, uPush; uniform vec3 uA, uB;
      attribute vec4 aSeed;
      varying float vA; varying vec3 vW; varying float vLife;
      void main(){
        float life = fract(uTime * (0.1 + aSeed.z * 0.06) + aSeed.y);
        vec3 p = mix(uA, uB, aSeed.x);
        float f = life;
        p.y -= f * f * uDrop * 0.7 + f * uDrop * 0.3;
        p.z += (f * (0.35 + aSeed.w * 0.9) + f * f * 1.5) * uPush;
        p.x += (aSeed.x - 0.5) * f * 1.8 + sin(uTime * 1.3 + aSeed.y * 20.0) * f * 0.35;
        vec4 w = modelMatrix * vec4(p, 1.0);
        vW = w.xyz;
        vec4 mv = viewMatrix * w;
        gl_Position = projectionMatrix * mv;
        float sz = mix(0.16, 2.2, pow(f, 1.5)) * (0.5 + aSeed.w);
        gl_PointSize = sz * projectionMatrix[1][1] * uResY * 0.5 / -mv.z;
        vA = smoothstep(0.0, 0.03, f) * pow(1.0 - f, 1.1) * mix(1.0, 0.35, smoothstep(0.1, 0.6, f));
        vLife = f;
      }`,
    fragmentShader: /* glsl */`
      ${SKY_GLSL}
      varying float vA; varying vec3 vW; varying float vLife;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        // early on each drop is a vertical streak, later a soft ball of spray
        float stretch = mix(3.2, 1.0, smoothstep(0.0, 0.45, vLife));
        float a = smoothstep(0.5, 0.0, length(c * vec2(stretch, 1.0)));
        vec3 col = mix(vec3(0.86, 0.95, 1.05), vec3(1.0, 0.98, 0.96), vLife);
        col = atmosphere(col, vW);
        gl_FragColor = vec4(col, a * vA * 0.7);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 4;
  return pts;
}

/** Blossom that lifts off Hanakumo's cherry trees and drifts away on the wind. */
export function petals({ box, count = 700, wind = [3.2, -0.25, 1.4] }) {
  const seed = new Float32Array(count * 4), base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    base.set([THREE.MathUtils.lerp(box[0][0], box[1][0], Math.random()), THREE.MathUtils.lerp(box[0][1], box[1][1], Math.random()), THREE.MathUtils.lerp(box[0][2], box[1][2], Math.random())], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(base, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...sky, ...pointU, uWind: { value: new THREE.Vector3(...wind) } },
    vertexShader: /* glsl */`
      uniform float uTime, uResY; uniform vec3 uWind;
      attribute vec4 aSeed;
      varying float vA; varying vec3 vW; varying float vRot;
      void main(){
        float life = fract(uTime * (0.045 + aSeed.z * 0.03) + aSeed.y);
        vec3 p = position;
        float T = life * 9.0;
        p += uWind * T;
        p.y -= T * T * 0.05;
        p.x += sin(uTime * 1.7 + aSeed.x * 30.0) * 0.25 * life;
        p.z += cos(uTime * 1.3 + aSeed.w * 30.0) * 0.25 * life;
        vec4 w = modelMatrix * vec4(p, 1.0);
        vW = w.xyz;
        vec4 mv = viewMatrix * w;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.07 + aSeed.w * 0.05) * projectionMatrix[1][1] * uResY * 0.5 / -mv.z;
        vA = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.7, 1.0, life));
        vRot = uTime * (1.5 + aSeed.x * 3.0) + aSeed.z * 6.28;
      }`,
    fragmentShader: /* glsl */`
      ${SKY_GLSL}
      varying float vA; varying vec3 vW; varying float vRot;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float cr = cos(vRot), sr = sin(vRot);
        c = mat2(cr, -sr, sr, cr) * c;
        c.x *= 1.0 + 0.9 * abs(sin(vRot * 0.7));   // tumbling: the ellipse thins as it turns edge-on
        float d = length(c * vec2(1.0, 1.8));
        float a = smoothstep(0.5, 0.36, d);
        vec3 col = mix(vec3(1.0, 0.66, 0.76), vec3(1.0, 0.86, 0.9), c.y + 0.5);
        col = atmosphere(col, vW);
        gl_FragColor = vec4(col, a * vA);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 4;
  return pts;
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.18, 'rgba(255,236,200,.7)'); grd.addColorStop(0.5, 'rgba(255,200,140,.15)'); grd.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** The Lanternholm lamp: a glow and a slow sweeping beam (faint by day, it comes up at golden hour). */
export function lighthouseLamp() {
  const g = new THREE.Group();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color('#ffd89a').multiplyScalar(3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(0.9);
  g.add(glow);
  const beamGeo = new THREE.CylinderGeometry(0.06, 1.5, 16, 24, 1, true);
  beamGeo.translate(0, 8, 0);
  beamGeo.rotateZ(-Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uPower: { value: 0.25 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vX; void main(){ vX = position.x / 16.0; vec4 mv = modelViewMatrix * vec4(position,1.); vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uPower; varying vec3 vN; varying vec3 vV; varying float vX; void main(){ float f = pow(abs(dot(vN, vV)), 1.6); float a = f * (1.0 - smoothstep(0.0, 1.0, vX)) * smoothstep(0.0, 0.04, vX); gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * a * uPower, 1.0); }',
  });
  const beam = new THREE.Group();
  const b1 = new THREE.Mesh(beamGeo, beamMat), b2 = new THREE.Mesh(beamGeo, beamMat);
  b2.rotation.y = Math.PI;
  beam.add(b1, b2);
  g.add(beam);
  g.userData.update = (t, power) => { beam.rotation.y = t * 0.6; beamMat.uniforms.uPower.value = power; glow.material.opacity = 0.6 + power; };
  return g;
}

/** Sunlit pollen and dust drifting around the camera: tiny warm motes that give the air some depth. */
export function motes({ count = 700, box = 34 } = {}) {
  const seed = new Float32Array(count * 4), pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); pos.set([Math.random(), Math.random(), Math.random()], i * 3); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...sky, ...pointU, uBox: { value: box }, uCam: { value: new THREE.Vector3() }, uAmt: { value: 1 } },
    vertexShader: /* glsl */`
      uniform float uTime, uResY, uBox, uAmt; uniform vec3 uCam;
      attribute vec4 aSeed;
      varying float vA;
      void main(){
        // a box of motes that wraps around the camera so it never runs out
        vec3 p = position * uBox + vec3(uTime * 0.35, sin(uTime * 0.2 + aSeed.x * 6.0) * 0.6, uTime * 0.12) + aSeed.xyz * 3.0;
        p = mod(p - uCam + uBox * 0.5, uBox) + uCam - uBox * 0.5;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        gl_PointSize = (0.035 + aSeed.w * 0.05) * projectionMatrix[1][1] * uResY * 0.5 / d;
        float tw = 0.55 + 0.45 * sin(uTime * (1.0 + aSeed.y * 2.0) + aSeed.z * 30.0);
        vA = smoothstep(0.5, 3.0, d) * (1.0 - smoothstep(uBox * 0.3, uBox * 0.5, d)) * tw * uAmt;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunCol;
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(mix(uSunCol, vec3(1.0), 0.5) * a * vA * 0.9, 1.0);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  return pts;
}
```

