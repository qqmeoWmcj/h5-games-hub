# AirsupHQ/factory-skill

- **来源类型**: 扩展检索 (miniature_threejs)
- **仓库 URL**: https://github.com/AirsupHQ/factory-skill
- **在线 Demo**: https://www.airsup.ai/lab/factory-skill
- **Stars**: 126
- **最近更新**: 2026-10-12T23:12:47Z
- **License**: Other
- **所属维度**: 光影
- **核心视觉亮点**: 移轴景深微缩感；箱庭微缩景观构图；暖调半球光/柔和或接触阴影
- **推荐复用方式**: 抽取 EffectComposer / BokehPass 移轴参数与窄 FOV 相机配置营造微缩玩具景深
- **美学过滤评分**: 6 (美学评分 6 (>=2))
- **仓库描述**: Describe a factory in one line. Claude builds it as a live 3D simulation you can run. Open source agent skill: real discrete event simulation, tilt-shift miniature.
- **Topics**: agent-skills, claude, claude-code, claude-skills, digital-twin, discrete-event-simulation, factory, manufacturing, simulation, threejs
- **本地预览图**: `../previews/AirsupHQ__factory-skill.jpg`
- **技术特征标签**: `HemisphereLight` `DirectionalLight` `EffectComposer` `OrbitControls` `PerspectiveCamera` `shadowMap` `toneMapping`
- **提取色值常量**: `#ECE6DA` `#24262A` `#77736A` `#3F9A6A` `#D2493A` `#E2A23A` `#CFC8BA` `#FF4A2A` `#C96A3A` `#C23A22`

## 预览图

![AirsupHQ/factory-skill preview](../previews/AirsupHQ__factory-skill.jpg)

## 自动技术要点摘要

- 光源配置：检测到 HemisphereLight + DirectionalLight
- 相机与后处理：EffectComposer, OrbitControls, PerspectiveCamera
- 阴影与色调映射：shadowMap, toneMapping
- 色板常量示例：#ECE6DA, #24262A, #77736A, #3F9A6A, #D2493A, #E2A23A

## README 摘要

Factory Describe a factory in one line. Claude builds it as a live 3D simulation you can run. An open source agent skill: a tilt-shift miniature of your factory, driven by a real discrete event simulation. Then, in Claude Code: No API keys and nothing to `npm install`: the scr...

## 核心源码片段（共提取 6 个文件）

### 1. `runtime/hud.css`

- **原文件链接**: [runtime/hud.css](https://github.com/AirsupHQ/factory-skill/blob/main/runtime/hud.css) | **筛选评分**: 9 | **显示行数**: 111/111

```css
:root {
  --fs-paper: #ece6da;
  --fs-ink: #24262a;
  --fs-mute: #77736a;
  --fs-line: rgba(36, 38, 42, 0.16);
  --fs-glass: rgba(250, 247, 240, 0.82);
  --fs-busy: #3f9a6a;
  --fs-down: #d2493a;
  --fs-block: #e2a23a;
  --fs-starve: #cfc8ba;
  --fs-hot: #ff4a2a;
  --fs-mono: ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace;
  --fs-sans: ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
}
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--fs-paper); color: var(--fs-ink); font-family: var(--fs-sans); overflow: hidden; }
#fs-canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; }

/* the card frame, Fig style */
.fs-frame { position: fixed; inset: 14px; border: 1px solid rgba(36, 38, 42, 0.28); pointer-events: none; z-index: 2; }
.fs-corner { position: absolute; font: 500 11px/1 var(--fs-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--fs-ink); padding: 14px 16px; white-space: nowrap; }
.fs-corner.tl { top: 0; left: 0; }
.fs-corner.tr { top: 0; right: 0; text-align: right; }
.fs-corner.bl { bottom: 0; left: 0; color: var(--fs-mute); }
.fs-corner.br { bottom: 0; right: 0; text-align: right; }
.fs-corner b { font-weight: 600; }
.fs-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--fs-hot); margin-right: 8px; vertical-align: 1px; box-shadow: 0 0 0 3px rgba(255, 74, 42, 0.18); }

/* the one line prompt */
.fs-prompt { position: fixed; top: 34px; left: 50%; transform: translateX(-50%); z-index: 3; max-width: min(720px, calc(100vw - 420px)); display: flex; align-items: center; gap: 12px; padding: 12px 18px 12px 16px; border-radius: 14px; background: var(--fs-glass); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); box-shadow: 0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 10px 30px rgba(60, 45, 20, 0.12); border: 1px solid rgba(36, 38, 42, 0.1); font: 500 16px/1.3 var(--fs-sans); }
.fs-prompt .q { color: var(--fs-ink); }
.fs-prompt .chev { font: 600 14px var(--fs-mono); color: #c96a3a; }
.fs-prompt .caret { display: inline-block; width: 2px; height: 1.1em; background: var(--fs-ink); margin-left: 2px; vertical-align: -3px; animation: fs-blink 1s steps(1) infinite; }
.fs-prompt .send { margin-left: 6px; width: 26px; height: 26px; border-radius: 8px; background: var(--fs-ink); color: #fff; display: grid; place-items: center; font: 600 13px var(--fs-mono); flex: none; transition: transform 0.2s, background 0.2s; }
.fs-prompt .send.hit { transform: scale(0.86); background: #c96a3a; }
@keyframes fs-blink { 50% { opacity: 0; } }

/* side panel */
.fs-panel { position: fixed; top: 30px; right: 30px; bottom: 54px; width: 330px; z-index: 3; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
.fs-card { pointer-events: auto; background: var(--fs-glass); backdrop-filter: blur(16px) saturate(1.25); -webkit-backdrop-filter: blur(16px) saturate(1.25); border: 1px solid rgba(36, 38, 42, 0.1); border-radius: 14px; box-shadow: 0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 12px 34px rgba(60, 45, 20, 0.12); padding: 14px 16px; }
.fs-lab { font: 500 10px/1 var(--fs-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--fs-mute); }
.fs-big { font: 600 34px/1 var(--fs-sans); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fs-big small { font: 500 13px var(--fs-sans); color: var(--fs-mute); letter-spacing: 0; margin-left: 4px; }
.fs-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.fs-target { margin-top: 10px; height: 6px; border-radius: 3px; background: rgba(36, 38, 42, 0.08); position: relative; overflow: visible; }
.fs-target i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 3px; background: var(--fs-busy); transition: width 0.4s, background 0.4s; }
.fs-target u { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--fs-ink); text-decoration: none; }
.fs-spark { width: 100%; height: 34px; margin-top: 10px; display: block; }
.fs-kpis { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin-top: 12px; }
.fs-kpi b { display: block; font: 600 17px/1.15 var(--fs-sans); font-variant-numeric: tabular-nums; margin-top: 5px; }
.fs-kpi b small { font-weight: 500; font-size: 11px; color: var(--fs-mute); margin-left: 2px; }
.fs-bn { display: flex; align-items: center; gap: 10px; }
.fs-bn .name { font: 600 15px/1.2 var(--fs-sans); }
.fs-bn .sub { font: 500 11px/1.3 var(--fs-mono); color: var(--fs-mute); margin-top: 3px; }
.fs-pulse { width: 12px; height: 12px; border-radius: 50%; background: var(--fs-hot); flex: none; animation: fs-pulse 1.4s ease-in-out infinite; }
@keyframes fs-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(255, 74, 42, 0.45); } 50% { box-shadow: 0 0 0 7px rgba(255, 74, 42, 0); } }
.fs-list { overflow: auto; min-height: 0; flex: 1 1 auto; padding: 10px 8px 10px 10px; }
.fs-st { display: grid; grid-template-columns: 1fr 34px 40px; grid-template-rows: auto 7px; column-gap: 8px; row-gap: 5px; align-items: center; padding: 7px 8px; border-radius: 9px; cursor: pointer; transition: background 0.15s; }
.fs-st:hover { background: rgba(36, 38, 42, 0.05); }
.fs-st.sel { background: rgba(36, 38, 42, 0.08); }
.fs-st .n { font: 500 12.5px/1.2 var(--fs-sans); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fs-st .x { font: 500 11px var(--fs-mono); color: var(--fs-mute); text-align: right; }
.fs-st .u { font: 600 11px var(--fs-mono); text-align: right; font-variant-numeric: tabular-nums; }
.fs-st .bar { grid-column: 1 / 4; display: flex; height: 7px; border-radius: 4px; overflow: hidden; background: rgba(36, 38, 42, 0.06); }
.fs-st .bar i { display: block; height: 100%; transition: width 0.5s; }
.fs-st.hot .n { color: #c23a22; font-weight: 600; }
.fs-st.hot .n::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--fs-hot); margin-right: 6px; vertical-align: 1px; }
.fs-legend { display: flex; gap: 12px; padding: 4px 8px 2px; font: 500 10px var(--fs-mono); color: var(--fs-mute); letter-spacing: 0.06em; text-transform: uppercase; }
.fs-legend span::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; background: var(--c); }

/* inspector */
.fs-insp { display: none; }
.fs-insp.on { display: block; }
.fs-insp h3 { margin: 6px 0 2px; font: 600 18px/1.2 var(--fs-sans); }
.fs-insp .note { font: 400 12px/1.4 var(--fs-sans); color: var(--fs-mute); margin: 2px 0 10px; }
.fs-ctl { display: grid; grid-template-columns: 92px 1fr 64px; align-items: center; gap: 8px; margin: 9px 0; }
.fs-ctl label { font: 500 10px var(--fs-mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--fs-mute); }
.fs-ctl output { font: 600 13px var(--fs-mono); text-align: right; font-variant-numeric: tabular-nums; }
.fs-step { display: flex; align-items: center; gap: 6px; }
.fs-step button, .fs-btn { pointer-events: auto; cursor: pointer; border: 1px solid rgba(36, 38, 42, 0.18); background: rgba(255, 255, 255, 0.7); color: var(--fs-ink); border-radius: 8px; font: 600 14px/1 var(--fs-mono); height: 28px; min-width: 30px; padding: 0 8px; }
.fs-step button:hover, .fs-btn:hover { background: #fff; }
.fs-step b { font: 600 18px var(--fs-sans); min-width: 26px; text-align: center; font-variant-numeric: tabular-nums; }
input[type='range'].fs-range { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 2px; background: rgba(36, 38, 42, 0.15); outline: none; }
input[type='range'].fs-range::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--fs-ink); border: 3px solid #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25); cursor: pointer; }
input[type='range'].fs-range::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: var(--fs-ink); border: 3px solid #fff; cursor: pointer; }
.fs-formula { font: 500 10.5px/1.45 var(--fs-mono); color: var(--fs-mute); background: rgba(36, 38, 42, 0.05); border-radius: 8px; padding: 8px 9px; margin-top: 8px; word-break: break-word; }
.fs-fc { margin-top: 10px; font: 500 12px/1.4 var(--fs-sans); }
.fs-fc b { font-variant-numeric: tabular-nums; }
.fs-close { float: right; cursor: pointer; font: 500 10px var(--fs-mono); letter-spacing: 0.12em; color: var(--fs-mute); text-transform: uppercase; border: 0; background: none; padding: 4px; }

/* bottom bar: speed */
.fs-speed { position: fixed; left: 30px; bottom: 44px; z-index: 3; display: flex; gap: 6px; align-items: center; }
.fs-speed .fs-btn { width: 54px; font-size: 11px; height: 26px; }
.fs-speed .fs-btn.on { background: var(--fs-ink); color: #fff; border-color: var(--fs-ink); }
.fs-clock { font: 500 11px var(--fs-mono); letter-spacing: 0.08em; color: var(--fs-ink); margin-left: 8px; background: var(--fs-glass); padding: 6px 9px; border-radius: 8px; border: 1px solid rgba(36, 38, 42, 0.1); }

.fs-hidden { opacity: 0; transform: translateY(8px); }
.fs-fade { transition: opacity 0.6s ease, transform 0.6s ease; }
.fs-tip { position: fixed; z-index: 4; pointer-events: none; font: 600 11px var(--fs-mono); letter-spacing: 0.1em; text-transform: uppercase; background: var(--fs-ink); color: #fff; padding: 6px 9px; border-radius: 7px; transform: translate(-50%, -140%); white-space: nowrap; opacity: 0; transition: opacity 0.15s; }

@media (max-width: 860px) {
  .fs-prompt { max-width: calc(100vw - 60px); top: 30px; font-size: 13px; padding: 9px 12px; }
  .fs-panel { top: auto; left: 22px; right: 22px; bottom: 76px; width: auto; max-height: 44vh; }
  .fs-list { display: none; }
  .fs-corner.bl { display: none; }
  .fs-speed { left: 24px; bottom: 34px; }
  .fs-corner.tr { max-width: 50vw; overflow: hidden; text-overflow: ellipsis; }
}
body.fs-film .fs-speed, body.fs-film .fs-corner.bl { display: none; }
body.fs-film .fs-fade, body.fs-film .fs-target i, body.fs-film .fs-st .bar i { transition: none !important; }
```

### 2. `runtime/app.js`

- **原文件链接**: [runtime/app.js](https://github.com/AirsupHQ/factory-skill/blob/main/runtime/app.js) | **筛选评分**: 1 | **显示行数**: 220/353（已截断）

```js
/*
 * Factory Skill: the page. FactorySkill.define(spec) boots everything:
 * plan (sizing) -> Sim (DES) -> Look (renderer) -> World (3D) -> HUD.
 *
 * URL options: ?intro=1 types the prompt and assembles the factory,
 * ?speed=60, ?seed=3, ?release=takt, ?select=<station>, ?film=1 (no clock:
 * window.__film.step(dt) drives every frame), ?ui=0 hides the HUD.
 */
;(function (root) {
  'use strict'
  const FS = (root.FactorySkill = root.FactorySkill || {})
  const T = root.THREE
  const Q = new URLSearchParams(root.location ? root.location.search : '')
  const fmt = (v) => FS.fmt(v)
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild }
  const COL = { busy: 'var(--fs-busy)', down: 'var(--fs-down)', blocked: 'var(--fs-block)', starved: 'var(--fs-starve)' }

  FS.define = function define(spec) {
    FS.spec = spec
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(spec))
    else boot(spec)
  }

  function niceSpeed(v) {
    const S = [1, 2, 5, 10, 20, 30, 60, 120, 300, 600, 1200, 3600]
    return S.reduce((a, b) => (Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a))
  }

  function boot(spec) {
    if (Q.get('seed')) spec.seed = Number(Q.get('seed'))
    if (Q.get('release')) spec.release = Q.get('release')
    const plan = FS.plan(spec)
    const sim = new FS.Sim(plan)
    const film = Q.get('film') === '1'
    if (film) document.body.classList.add('fs-film')
    const canvas = document.createElement('canvas')
    canvas.id = 'fs-canvas'
    document.body.appendChild(canvas)
    const clean = Q.get('clean') === '1'
    const look = new FS.Look(canvas, {
      background: clean ? '#f6f5f2' : undefined, preserve: film || Q.get('preserve') === '1', pixelRatio: Number(Q.get('pr')) || undefined, maxPixelRatio: film ? 1 : 2, ao: Q.get('ao') !== '0', bloom: Q.get('bloom') !== '0', tilt: Q.get('tilt') !== '0', grade: Q.get('grade') !== '0' })
    look.setTilt(Object.assign({ focusY: 0.46, band: 0.075, amount: 20, tilt: -0.04 }, spec.look && spec.look.tilt || {}))
    if (clean) { look.tableColor = '#eeebe5'; look.scene.fog.near = 400; look.grade.uniforms.vig.value = 0.1; look.grade.uniforms.grain.value = 0.008 }
    const world = new FS.World(look, plan, sim)

    // warm the line up so it opens running: 3 production hours
    const warm = Q.get('warm') != null ? Number(Q.get('warm')) : Math.max(3, (plan.pathCT * 2.5) / 3600)
    sim.runUntil(Math.min(2, warm * 0.6) * 3600)
    sim.resetWindow()
    sim.runUntil(warm * 3600)

    const base = niceSpeed(plan.taktToken * 1.6)
    const app = {
      plan, sim, look, world, spec, film,
      speed: Number(Q.get('speed')) || base, speeds: [1, base, niceSpeed(base * 5), niceSpeed(base * 25)].filter((v, i, a) => a.indexOf(v) === i),
      paused: false, sel: Q.get('select') || null, t: 0, assembleT: 0, assembleLen: Q.get('build') ? Number(Q.get('build')) : Q.get('assemble') === '0' ? 0.001 : Q.get('intro') === '1' ? 5.5 : 2.6, introLen: Q.get('intro') === '1' ? 3.4 : 0,
      bn: null, bnStable: null, forecastRes: null, lastChangeT: -1e9,
    }
    root.factory = app

    /* ---- camera */
    const cam = look.camera
    const b = world.base
    const lb = world.lineBounds
    const ctr = new T.Vector3((lb.x0 + lb.x1) / 2, 0, (lb.z0 + lb.z1) / 2 + 1.5)
    const span = Math.max(lb.x1 - lb.x0, (lb.z1 - lb.z0) * 1.75) * 0.66
    const view = Object.assign({ az: 0.68, el: 0.72, dist: span / (2 * Math.tan((cam.fov * Math.PI) / 360)) * 0.98 + 6 }, spec.look && spec.look.camera || {})
    const controls = new T.OrbitControls(cam, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.maxPolarAngle = 1.2
    controls.minPolarAngle = 0.25
    controls.minDistance = 12
    controls.maxDistance = span * 5
    controls.target.copy(ctr)
    const setView = (v, target = ctr) => {
      cam.position.set(target.x + Math.sin(v.az) * Math.cos(v.el) * v.dist, target.y + Math.sin(v.el) * v.dist, target.z + Math.cos(v.az) * Math.cos(v.el) * v.dist)
      controls.target.copy(target)
      cam.lookAt(target)
    }
    setView(view)
    app.home = { ...view, target: ctr.clone() }
    app.view = setView
    let camAnim = null
    /** glide the camera to {az, el, dist, target} over dur seconds */
    app.camTo = (v, dur = 2) => {
      const from = { pos: cam.position.clone(), tgt: controls.target.clone() }
      const tgt = v.target ? new T.Vector3().copy(v.target) : controls.target.clone()
      const to = new T.Vector3(tgt.x + Math.sin(v.az) * Math.cos(v.el) * v.dist, tgt.y + Math.sin(v.el) * v.dist, tgt.z + Math.cos(v.az) * Math.cos(v.el) * v.dist)
      camAnim = { from, to, tgt, t: 0, dur }
    }
    app.stationCenter = (id) => { const S = world.st[id]; return new T.Vector3(S.g.position.x, 0.8, S.g.position.z) }

    /* ---- HUD */
    const ui = Q.get('ui') !== '0' && !clean
    const uiMin = Q.get('ui') === 'min'
    const unit = spec.product.unit || 'units'
    const frame = $(`<div class="fs-frame"><div class="fs-corner tl"><b>${spec.fig || 'Factory skill'}</b> &nbsp;·&nbsp; ${esc(spec.kicker || 'live discrete event simulation')}</div><div class="fs-corner tr">${esc(spec.title)}</div><div class="fs-corner bl">click a station to change it &nbsp;·&nbsp; drag to orbit</div><div class="fs-corner br" id="fs-readout"></div></div>`)
    const prompt = $(`<div class="fs-prompt"><span class="chev">&gt;</span><span class="q"></span><span class="caret"></span><span class="send">&#8593;</span></div>`)
    const panel = $(`<div class="fs-panel">
      <div class="fs-card fs-fade" id="fs-kpi">
        <div class="fs-row"><span class="fs-lab">Throughput</span><span class="fs-lab" id="fs-pct"></span></div>
        <div class="fs-row" style="margin-top:8px"><span class="fs-big" id="fs-tp">0<small>${esc(unit)} / day</small></span></div>
        <div class="fs-target"><i id="fs-tbar"></i><u id="fs-ttick"></u></div>
        <div class="fs-row" style="margin-top:7px"><span class="fs-lab">target ${fmt(plan.perDay)} / day</span><span class="fs-lab" id="fs-win"></span></div>
        <canvas class="fs-spark" id="fs-spark" width="600" height="68"></canvas>
        <div class="fs-kpis">
          <div class="fs-kpi"><span class="fs-lab">Takt</span><b>${fmt(plan.takt)}<small>s</small></b></div>
          <div class="fs-kpi"><span class="fs-lab">WIP</span><b id="fs-wip">0</b></div>
          <div class="fs-kpi"><span class="fs-lab">Lead time</span><b id="fs-lead">0</b></div>
        </div>
      </div>
      <div class="fs-card fs-fade" id="fs-bncard"><div class="fs-lab" style="margin-bottom:9px">Bottleneck</div><div class="fs-bn"><div class="fs-pulse"></div><div><div class="name" id="fs-bn">measuring</div><div class="sub" id="fs-bnsub"></div></div></div></div>
      <div class="fs-card fs-insp fs-fade" id="fs-insp"></div>
      <div class="fs-card fs-list fs-fade" id="fs-list"></div>
    </div>`)
    const speedBar = $(`<div class="fs-speed">${app.speeds.map((s) => `<button class="fs-btn" data-s="${s}">${s}x</button>`).join('')}<button class="fs-btn" data-s="0">||</button><span class="fs-clock" id="fs-clock"></span></div>`)
    if (ui) { if (uiMin) document.body.append(frame, prompt); else document.body.append(frame, prompt, panel, speedBar) }
    const el = (id) => document.getElementById(id)
    prompt.querySelector('.q').textContent = app.introLen ? '' : spec.prompt
    speedBar.addEventListener('click', (e) => {
      const s = e.target.dataset && e.target.dataset.s
      if (s == null) return
      if (s === '0') app.paused = !app.paused
      else { app.speed = Number(s); app.paused = false }
      paintSpeed()
    })
    const paintSpeed = () => speedBar.querySelectorAll('.fs-btn').forEach((b) => b.classList.toggle('on', b.dataset.s === '0' ? app.paused : !app.paused && Number(b.dataset.s) === app.speed))
    paintSpeed()

    // station rows
    const list = el('fs-list')
    if (list) {
      list.innerHTML = `<div class="fs-legend"><span style="--c:var(--fs-busy)">busy</span><span style="--c:var(--fs-block)">blocked</span><span style="--c:var(--fs-starve)">starved</span><span style="--c:var(--fs-down)">down</span></div>` +
        plan.stations.map((s) => `<div class="fs-st" data-id="${s.id}"><span class="n">${esc(s.name)}</span><span class="x" data-x></span><span class="u" data-u></span><div class="bar"><i data-k="busy" style="background:${COL.busy}"></i><i data-k="blocked" style="background:${COL.blocked}"></i><i data-k="starved" style="background:${COL.starved}"></i><i data-k="down" style="background:${COL.down}"></i></div></div>`).join('')
      list.addEventListener('click', (e) => { const r = e.target.closest('.fs-st'); if (r) select(r.dataset.id) })
    }

    function select(id) {
      app.sel = id && app.sel === id ? null : id
      paintInspector()
      if (list) list.querySelectorAll('.fs-st').forEach((r) => r.classList.toggle('sel', r.dataset.id === app.sel))
    }
    app.select = (id) => { app.sel = null; select(id) }

    function paintInspector() {
      const box = el('fs-insp')
      if (!box) return
      if (!app.sel) { box.classList.remove('on'); return }
      const d = plan.byId[app.sel], s = sim.st[app.sel], S = world.st[app.sel]
      const live = s.servers.filter((x) => !x.retire).length
      const maxM = S.I.Pmax
      const nPhys = Math.ceil(live / S.I.pm)
      const capDay = (nPhys * S.I.pm * d.batch * d.A * plan.daySec / s.ct) * plan.perToken
      box.classList.add('on')
      box.innerHTML = `<button class="fs-close" data-a="close">close</button><div class="fs-lab">${esc(d.machine)}${d.batch > 1 ? ` · batch ${d.batch}` : ''}${S.I.pm > 1 ? ` · ${S.I.pm} units inside each` : ''}</div>
        <h3>${esc(d.name)}</h3><div class="note">${esc(d.note || '')}</div>
        <div class="fs-ctl"><label>Machines</label><div class="fs-step"><button data-a="m-">&minus;</button><b>${nPhys}</b><button data-a="m+" ${nPhys >= maxM ? 'disabled title="no more floor space"' : ''}>+</button></div><output>${fmt(capDay)}/d</output></div>
        <div class="fs-ctl"><label>Cycle time</label><input class="fs-range" type="range" data-a="ct" min="${(d.ct * 0.4).toFixed(2)}" max="${(d.ct * 1.6).toFixed(2)}" step="${(d.ct / 100).toFixed(3)}" value="${s.ct}"><output data-o="ct">${fmt(s.ct)} s</output></div>
        <div class="fs-ctl"><label>Buffer</label><input class="fs-range" type="range" data-a="buf" min="1" max="${Math.max(20, d.buffer * 3)}" step="1" value="${s.cap}"><output data-o="buf">${s.cap}</output></div>
        <div class="fs-formula">${esc(d.sizing)}${d.mtbf ? `<br>MTBF ${fmt(d.mtbf / 3600)} h · MTTR ${fmt(d.mttr / 60)} min · failures so far ${s.failures}` : ''}${d.yield < 1 ? `<br>yield ${(d.yield * 100).toFixed(1)} % · scrapped ${s.scrap}` : ''}</div>
        <div class="fs-fc" id="fs-fc"></div>`
      paintForecast()
    }
    panel.addEventListener('click', (e) => {
      const a = e.target.dataset && e.target.dataset.a
      if (!a || !app.sel) return
      const id = app.sel, s = sim.st[id], S = world.st[id]
      if (a === 'close') return select(null)
      const live = s.servers.filter((x) => !x.retire).length
      if (a === 'm+') app.setMachines(id, Math.ceil(live / S.I.pm) + 1)
      if (a === 'm-') app.setMachines(id, Math.ceil(live / S.I.pm) - 1)
    })
    panel.addEventListener('input', (e) => {
      const a = e.target.dataset && e.target.dataset.a
      if (!a || !app.sel) return
      const v = Number(e.target.value)
      if (a === 'ct') { app.setCT(app.sel, v); e.target.parentNode.querySelector('[data-o="ct"]').textContent = fmt(v) + ' s' }
      if (a === 'buf') { app.setBuffer(app.sel, v); e.target.parentNode.querySelector('[data-o="buf"]').textContent = v }
    })

    /* ---- what-if API (also used by the film) */
    app.setMachines = (id, n) => {
      const S = world.st[id]
      n = Math.max(1, Math.min(S.I.Pmax, n))
      sim.setServers(id, n * S.I.pm)
      world.syncMachines(id)
      changed()
      paintInspector()
    }
    app.setCT = (id, ct) => { sim.setCT(id, ct); changed(true) }
    app.setBuffer = (id, v) => { sim.setBuffer(id, v); changed(true) }
    let fcTimer = null
    function changed(quiet) {
      app.lastChangeT = sim.t
      sim.resetWindow()
      app.forecastRes = null
      clearTimeout(fcTimer)
      fcTimer = setTimeout(runForecast, quiet ? 250 : 30)
      paintForecast()
    }
    function runForecast() {
      app.forecastRes = FS.forecast(plan, sim.overrides(), { days: 3, warm: 0.4, release: sim.release })
      paintForecast()
    }
    app.forecast = () => { runForecast(); return app.forecastRes }
    function paintForecast() {
      const f = el('fs-fc')
      if (!f) return
      const r = app.forecastRes
      f.innerHTML = r ? `Forecast, 3 production days, same engine: <b>${fmt(r.perDay)}</b> ${esc(unit)}/day, bottleneck <b>${esc(plan.byId[r.bottleneck].name)}</b>` : app.lastChangeT > -1e8 ? 'Forecasting…' : ''
    }

    /* ---- picking stations in 3D */
    const ray = new T.Raycaster(), ptr = new T.Vector2()
    let down = null
    canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] })
    canvas.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
      const r = canvas.getBoundingClientRect()
```

### 3. `runtime/des.js`

- **原文件链接**: [runtime/des.js](https://github.com/AirsupHQ/factory-skill/blob/main/runtime/des.js) | **筛选评分**: 1 | **显示行数**: 220/533（已截断）

```js
/*
 * Factory Skill: discrete event simulation engine.
 *
 * Pure, deterministic (seeded) and renderer free. It runs in the browser and
 * in Node (scripts/check.mjs). Everything the HUD shows comes from here:
 * throughput, takt, utilization, WIP, lead time and the bottleneck.
 *
 * Model
 *   A factory is a tree of stations that flows into one sink (the last
 *   station). A station has `servers` identical machines that each process
 *   `batch` tokens per cycle. The cycle time is lognormal around `ct` with a
 *   coefficient of variation `cv`. Every edge into a station is a finite FIFO
 *   buffer of `buffer` tokens. A finished machine that cannot hand its output
 *   to a full buffer is BLOCKED (blocking after service). A station with
 *   several predecessors is an assembly join: it needs `batch` tokens from
 *   every input to start.
 *   Breakdowns are operation dependent: each machine fails after an
 *   exponential amount of BUSY time (mean `mtbf`) and is repaired after an
 *   exponential time (mean `mttr`); the interrupted cycle resumes.
 *   Units can be scrapped at a station with probability 1 - `yield`.
 *   The clock is production time: shifts * hoursPerShift per day, mapped back
 *   to a wall clock for display.
 *
 * Release
 *   'capacity': raw material is always there, the line runs as fast as its
 *               constraint allows (find the capacity and the bottleneck).
 *   'takt':     raw material is released at the demand rate.
 *
 * Bottleneck
 *   The station with the highest active fraction (busy + down, per machine)
 *   over a sliding window. In capacity mode that is the constraint; machines
 *   upstream of it block and machines downstream starve.
 */
;(function (root) {
  'use strict'
  const FS = (root.FactorySkill = root.FactorySkill || {})

  /* ------------------------------------------------------------ random */
  function mulberry32(seed) {
    let a = seed >>> 0
    return function () {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  function normal(r) {
    let u = 0, v = 0
    while (u === 0) u = r()
    while (v === 0) v = r()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  function lognormal(r, mean, cv) {
    if (!(cv > 0)) return mean
    const s2 = Math.log(1 + cv * cv)
    return Math.exp(Math.log(mean) - s2 / 2 + Math.sqrt(s2) * normal(r))
  }
  function expo(r, mean) { return -Math.log(1 - r()) * mean }

  /* -------------------------------------------------------------- heap */
  class Heap {
    constructor() { this.a = [] }
    get size() { return this.a.length }
    peek() { return this.a[0] }
    push(e) {
      const a = this.a
      a.push(e)
      let i = a.length - 1
      while (i > 0) {
        const p = (i - 1) >> 1
        if (less(a[p], a[i])) break
        ;[a[p], a[i]] = [a[i], a[p]]
        i = p
      }
    }
    pop() {
      const a = this.a, top = a[0], last = a.pop()
      if (a.length) {
        a[0] = last
        let i = 0
        for (;;) {
          const l = 2 * i + 1, r = l + 1
          let m = i
          if (l < a.length && less(a[l], a[m])) m = l
          if (r < a.length && less(a[r], a[m])) m = r
          if (m === i) break
          ;[a[m], a[i]] = [a[i], a[m]]
          i = m
        }
      }
      return top
    }
  }
  const less = (x, y) => x.t < y.t || (x.t === y.t && x.seq < y.seq)

  /* -------------------------------------------------------------- plan */
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d)

  /**
   * Normalise a spec and size every station from demand:
   *   machines = CEIL(rate_in * ct / (batch * A * targetUtil))
   * where rate_in is the token rate the station must START (demand divided by
   * the yield of this and every downstream station) and A = MTBF/(MTBF+MTTR).
   */
  FS.plan = function plan(spec) {
    const cal = Object.assign({ shifts: 2, hoursPerShift: 8, startHour: 6 }, spec.calendar || {})
    const daySec = cal.shifts * cal.hoursPerShift * 3600
    const perToken = num(spec.product && spec.product.perToken, 1)
    const d = spec.demand || {}
    const perDay = d.perDay != null ? d.perDay : d.perHour != null ? d.perHour * daySec / 3600 : d.perWeek != null ? d.perWeek / 5 : 1000
    const targetUtil = num(spec.sizing && spec.sizing.targetUtil, 0.85)
    const tokRate = perDay / perToken / daySec // tokens per production second
    const byId = {}
    const stations = spec.stations.map((s, i) => {
      const st = Object.assign({ cv: 0.1, batch: 1, buffer: 6, yield: 1, after: null, servers: 'auto' }, s)
      st.index = i
      // a station that names raw `input` starts a branch; otherwise it follows the previous station
      if (!st.after) st.after = i === 0 || s.input ? [] : [spec.stations[i - 1].id]
      if (!Array.isArray(st.after)) st.after = [st.after]
      st.mtbf = num(st.mtbf, 0)
      st.mttr = num(st.mttr, 0)
      st.A = st.mtbf > 0 && st.mttr > 0 ? st.mtbf / (st.mtbf + st.mttr) : 1
      byId[st.id] = st
      return st
    })
    for (const st of stations) {
      for (const p of st.after) if (!byId[p]) throw new Error(`station ${st.id}: unknown predecessor ${p}`)
      st.succ = null
    }
    for (const st of stations) for (const p of st.after) {
      if (byId[p].succ) throw new Error(`station ${p} feeds two stations; the model is a tree into one sink`)
      byId[p].succ = st.id
    }
    const sinks = stations.filter((s) => !s.succ)
    if (sinks.length !== 1) throw new Error(`need exactly one last station, found ${sinks.map((s) => s.id).join(', ')}`)
    const sink = sinks[0]
    // yield chain: rate a station must start = demand / product of yields from it to the sink
    for (const st of stations) {
      let y = 1, c = st
      while (c) { y *= c.yield; c = c.succ ? byId[c.succ] : null }
      st.rateIn = tokRate / y
      st.need = st.rateIn * st.ct / st.batch / st.A // machines at 100 %
      st.autoServers = Math.max(1, Math.ceil(st.need / targetUtil - 1e-9))
      // a continuous machine (tunnel oven, spiral, formation rack) holds perMachine units: whole machines only
      const pm = Math.max(1, st.perMachine || 1)
      const slotsNeeded = st.autoServers
      if (pm > 1) st.autoServers = Math.ceil(st.autoServers / pm) * pm
      st.servers = st.servers === 'auto' || st.servers == null ? st.autoServers : Math.max(1, Math.round(st.servers))
      st.sizing = `CEIL(${fmt(st.rateIn * daySec * perToken)} ${spec.product && spec.product.unit || 'units'}/day x ${fmt(st.ct)} s / (${fmt(daySec)} s x ${st.batch > 1 ? st.batch + ' per batch x ' : ''}${st.A < 1 ? st.A.toFixed(2) + ' avail x ' : ''}${targetUtil}${perToken > 1 ? ' x ' + perToken + ' per token' : ''})) = ${pm > 1 ? `${slotsNeeded} places = ${st.autoServers / pm} machines of ${pm}` : st.autoServers}`
    }
    // depth from sources, for layout
    const depth = {}
    const dep = (st) => depth[st.id] != null ? depth[st.id] : (depth[st.id] = st.after.length ? 1 + Math.max(...st.after.map((p) => dep(byId[p]))) : 0)
    stations.forEach(dep)
    for (const st of stations) st.depth = depth[st.id]
    // longest raw processing path (seconds): how long an empty line takes to fill
    const path = {}
    const pt = (st) => path[st.id] != null ? path[st.id] : (path[st.id] = st.ct + (st.after.length ? Math.max(...st.after.map((p) => pt(byId[p]))) : 0))
    const pathCT = Math.max(...stations.map(pt))
    return {
      spec, stations, byId, sink: sink.id, pathCT, daySec, perDay, perToken, tokRate, targetUtil, cal,
      taktToken: 1 / tokRate, // production seconds per token
      takt: daySec / perDay, // production seconds per unit
      release: spec.release || 'capacity',
      seed: num(spec.seed, 7),
    }
  }

  function fmt(v) {
    if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString('en-US')
    if (Math.abs(v) >= 100) return String(Math.round(v))
    if (Math.abs(v) >= 10) return v.toFixed(1).replace(/\.0$/, '')
    return v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
  }
  FS.fmt = fmt

  /* --------------------------------------------------------------- sim */
  const STATES = ['busy', 'blocked', 'idle', 'down']

  class Sim {
    constructor(plan, opts = {}) {
      this.plan = plan
      this.r = mulberry32(opts.seed != null ? opts.seed : plan.seed)
      this.t = 0
      this.seq = 0
      this.q = new Heap()
      this.jobSeq = 0
      this.shipped = 0
      this.scrapped = 0
      this.started = 0
      this.release = opts.release || plan.release
      this.windowSec = opts.windowSec || 4 * 3600
      this.snapEvery = opts.snapEvery || 300
      this.snaps = []
      this.leadEw = 0
      this.leadN = 0
      this.pending = new Set()
      this.st = {}
      this.list = plan.stations.map((d) => {
        const s = {
          def: d, id: d.id, ct: d.ct, cv: d.cv, batch: d.batch, cap: d.buffer, yield: d.yield,
          mtbf: d.mtbf, mttr: d.mttr, succ: d.succ, after: d.after.slice(),
          inputs: {}, servers: [], failures: 0, done: 0, scrap: 0,
          acc: { busy: 0, blocked: 0, idle: 0, down: 0 }, // closed totals of removed servers
        }
        if (d.after.length) for (const p of d.after) s.inputs[p] = []
        else s.inputs.$src = []
        this.st[d.id] = s
        for (let i = 0; i < d.servers; i++) this._addServer(s)
        return s
      })
      this.sink = this.st[plan.sink]
      this.sources = this.list.filter((s) => !s.after.length)
      this.releaseInterval = plan.taktToken
      if (this.release === 'takt') for (const s of this.sources) this._at(0, () => this._release(s))
      this._at(0, () => this._snap())
      for (const s of this.list) this._kick(s)
      this._flush()
```

### 4. `runtime/look.js`

- **原文件链接**: [runtime/look.js](https://github.com/AirsupHQ/factory-skill/blob/main/runtime/look.js) | **筛选评分**: 1 | **显示行数**: 181/181

```js
/*
 * Factory Skill: the miniature look.
 *
 * A tilt-shift photograph of a model factory on a table: soft warm sun with
 * soft shadows, a studio environment for reflections, ground truth ambient
 * occlusion, a little bloom on lit parts, a narrow band of focus with the
 * blur growing toward the top and bottom of the frame, then a warm grade with
 * extra saturation, contrast, vignette and fine grain.
 */
;(function (root) {
  'use strict'
  const FS = (root.FactorySkill = root.FactorySkill || {})
  const T = root.THREE

  const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

  // Separable blur whose radius follows the distance from a tilted band of focus.
  // Depth also feeds in, so a tall object in the band stays sharp while the
  // table behind it softens, which is what a tilted lens plane does.
  const TILT = {
    uniforms: {
      tDiffuse: { value: null }, tDepth: { value: null }, dir: { value: new T.Vector2(1, 0) }, res: { value: new T.Vector2(1, 1) },
      focusY: { value: 0.46 }, band: { value: 0.07 }, amount: { value: 20 }, tilt: { value: 0.0 }, power: { value: 1.25 },
    },
    vertexShader: VERT,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 dir, res; uniform float focusY, band, amount, tilt, power;
      varying vec2 vUv;
      float coc(vec2 uv){
        float y = uv.y + (uv.x - 0.5) * tilt;
        float d = abs(y - focusY);
        float k = clamp((d - band) / max(0.05, 0.62 - band), 0.0, 1.0);
        return pow(k, power) * amount;
      }
      void main(){
        float c = coc(vUv);
        if (c < 0.35) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
        vec4 sum = vec4(0.0); float ws = 0.0;
        for (int i = -14; i <= 14; i++) {
          float x = float(i) / 14.0;
          vec2 uv = vUv + dir * x * c / res;
          // gather only from samples at least as blurred, so sharp edges do not bleed outward
          float w = exp(-x * x * 2.2) * clamp(coc(uv) / max(c, 1e-3) * 1.5, 0.15, 1.0);
          sum += texture2D(tDiffuse, uv) * w; ws += w;
        }
        gl_FragColor = sum / ws;
      }`,
  }

  const GRADE = {
    uniforms: {
      tDiffuse: { value: null }, res: { value: new T.Vector2(1, 1) }, time: { value: 0 },
      sat: { value: 1.32 }, contrast: { value: 1.14 }, warm: { value: new T.Vector3(1.02, 1.0, 0.965) },
      lift: { value: 0.0 }, vig: { value: 0.38 }, grain: { value: 0.018 },
    },
    vertexShader: VERT,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 res; uniform float time, sat, contrast, lift, vig, grain; uniform vec3 warm;
      varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        c = c * warm;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, sat);
        c = (c - 0.5) * contrast + 0.5 + lift * (1.0 - c);
        vec2 q = (vUv - 0.5) * vec2(res.x / res.y, 1.0);
        c *= 1.0 - vig * smoothstep(0.35, 1.05, length(q));
        c += (h(vUv * res + fract(time) * 91.7) - 0.5) * grain;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
  }

  FS.Look = class Look {
    constructor(canvas, opts = {}) {
      this.opts = opts
      const r = (this.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve }))
      r.outputColorSpace = T.SRGBColorSpace
      r.toneMapping = T.ACESFilmicToneMapping
      r.toneMappingExposure = opts.exposure || 0.98
      r.shadowMap.enabled = true
      r.shadowMap.type = T.PCFShadowMap
      this.pixelRatio = Math.min(opts.pixelRatio || root.devicePixelRatio || 1, opts.maxPixelRatio || 2)
      r.setPixelRatio(this.pixelRatio)

      const scene = (this.scene = new T.Scene())
      this.bg = new T.Color(opts.background || '#e8e1d4')
      scene.background = this.bg
      scene.fog = new T.Fog(this.bg, 260, 900)

      const pm = new T.PMREMGenerator(r)
      scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture
      scene.environmentIntensity = opts.envIntensity != null ? opts.envIntensity : 0.42

      this.camera = new T.PerspectiveCamera(opts.fov || 22, 1, 1, 2000)

      // light: a warm low-ish sun from the back left, a sky dome, a cool fill from the front right
      const sun = (this.sun = new T.DirectionalLight('#ffeed2', 4.0))
      sun.castShadow = true
      sun.shadow.mapSize.set(4096, 4096)
      sun.shadow.bias = -0.00025
      sun.shadow.normalBias = 0.025
      sun.shadow.radius = 2.2
      scene.add(sun, sun.target)
      this.hemi = new T.HemisphereLight('#dfe9f5', '#a8957a', 0.62)
      scene.add(this.hemi)
      const fill = (this.fill = new T.DirectionalLight('#dbe6ff', 0.45))
      fill.position.set(60, 30, 80)
      scene.add(fill)

      // post: AO, bloom, tone map, tilt shift (two passes), grade
      const size = new T.Vector2(1, 1)
      const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: opts.samples != null ? opts.samples : 4 })
      const comp = (this.composer = new T.EffectComposer(r, rt))
      comp.addPass(new T.RenderPass(scene, this.camera))
      if (opts.ao !== false) {
        const ao = (this.ao = new T.GTAOPass(scene, this.camera, 1, 1))
        ao.updateGtaoMaterial({ radius: 1.1, distanceExponent: 1.6, thickness: 1.2, scale: 1.15, samples: 16, distanceFallOff: 1 })
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 })
        ao.blendIntensity = 1.0
        comp.addPass(ao)
      }
      this.bloom = new T.UnrealBloomPass(size, 0.3, 0.45, 2.6)
      if (opts.bloom !== false) comp.addPass(this.bloom)
      comp.addPass(new T.OutputPass())
      this.tiltH = new T.ShaderPass(TILT)
      this.tiltV = new T.ShaderPass(TILT)
      this.tiltV.uniforms.dir.value.set(0, 1)
      if (opts.tilt !== false) { comp.addPass(this.tiltH); comp.addPass(this.tiltV) }
      this.grade = new T.ShaderPass(GRADE)
      if (opts.grade !== false) comp.addPass(this.grade)
      this.time = 0
    }
    /** focus band in screen space: y of the sharp line (0 bottom, 1 top), half width, blur in px at 1080p */
    setTilt({ focusY, band, amount, tilt } = {}) {
      for (const p of [this.tiltH, this.tiltV]) {
        if (focusY != null) p.uniforms.focusY.value = focusY
        if (band != null) p.uniforms.band.value = band
        if (amount != null) p.uniforms.amount.value = amount
        if (tilt != null) p.uniforms.tilt.value = tilt
      }
      this._amount = amount != null ? amount : this._amount
      this._applyAmount()
    }
    _applyAmount() {
      const h = this.h || 1080
      const a = (this._amount != null ? this._amount : 9) * (h * this.pixelRatio) / 1080
      this.tiltH.uniforms.amount.value = a
      this.tiltV.uniforms.amount.value = a
    }
    /** fit the sun's shadow camera around a box {x0,x1,z0,z1,h} */
    fitSun(b, dir = [-0.55, 1, -0.42]) {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2
      const R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2 + 6
      const d = new T.Vector3(...dir).normalize()
      this.sun.position.set(cx + d.x * R * 2, d.y * R * 2, cz + d.z * R * 2)
      this.sun.target.position.set(cx, 0, cz)
      const c = this.sun.shadow.camera
      c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = R * 5
      c.updateProjectionMatrix()
    }
    setSize(w, h) {
      this.w = w; this.h = h
      this.renderer.setSize(w, h, false)
      this.composer.setPixelRatio(this.pixelRatio)
      this.composer.setSize(w, h)
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      const W = w * this.pixelRatio, H = h * this.pixelRatio
      for (const p of [this.tiltH, this.tiltV]) p.uniforms.res.value.set(W, H)
      this.grade.uniforms.res.value.set(W, H)
      this._applyAmount()
    }
    render(dt) {
      this.time += dt || 0
      this.grade.uniforms.time.value = this.time
      this.composer.render(dt)
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window)
```

### 5. `scripts/build.mjs`

- **原文件链接**: [scripts/build.mjs](https://github.com/AirsupHQ/factory-skill/blob/main/scripts/build.mjs) | **筛选评分**: 1 | **显示行数**: 47/47

```js
#!/usr/bin/env node
// node scripts/build.mjs <spec.js> [out.html]
// Writes ONE self-contained HTML file: three.js, the runtime, the styles and
// the spec are all inlined, so the page opens from disk with no server and no
// network. Default output: <spec dir>/<spec id>.html
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadSpecFile } from './lib.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.join(here, '..')
const [specPath, outArg] = process.argv.slice(2)
if (!specPath) { console.error('usage: node scripts/build.mjs <spec.js> [out.html]'); process.exit(2) }
const specSrc = fs.readFileSync(specPath, 'utf8')
const { spec, plan } = loadSpecFile(path.resolve(specPath)) // validates the spec and sizes the line before writing anything
const out = outArg || path.join(path.dirname(specPath), `${spec.id || 'factory'}.html`)
const read = (p) => fs.readFileSync(path.join(rootDir, p), 'utf8')
const js = (s) => s.replace(/<\/script/gi, '<\\/script')
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const desc = `${spec.prompt}: a live discrete event simulation of ${spec.title}, built with the Factory Skill.`
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="generator" content="Factory Skill (MIT)">
<style>${read('runtime/hud.css')}</style>
</head>
<body>
<script>${js(read('vendor/three.bundle.js'))}</script>
<script>${js(read('runtime/des.js'))}</script>
<script>${js(read('runtime/look.js'))}</script>
<script>${js(read('runtime/kit.js'))}</script>
<script>${js(read('runtime/world.js'))}</script>
<script>${js(read('runtime/app.js'))}</script>
<script>
${js(specSrc)}
</script>
</body>
</html>
`
fs.writeFileSync(out, html)
console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB): ${plan.stations.length} stations, ${plan.stations.reduce((a, s) => a + s.servers, 0)} machines/slots, demand ${Math.round(plan.perDay)} ${spec.product?.unit || 'units'}/day`)
```

### 6. `scripts/capture.mjs`

- **原文件链接**: [scripts/capture.mjs](https://github.com/AirsupHQ/factory-skill/blob/main/scripts/capture.mjs) | **筛选评分**: 1 | **显示行数**: 31/31

```js
#!/usr/bin/env node
// node scripts/capture.mjs <page.html> <out.png> [--size 1600x900] [--wait 9] [--eval "js"] [--query "a=1&b=2"]
// Opens the page in headless Chrome with the GPU on, waits, optionally runs
// some JS, saves a screenshot and prints every console error. Exit 1 on errors.
// Needs Playwright: `npm i -g playwright && npx playwright install chromium`,
// or set PLAYWRIGHT=/path/to/playwright/index.mjs
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const [page, out] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')))
if (!page || !out) { console.error('usage: node scripts/capture.mjs <page.html> <out.png> [--size WxH] [--until app_seconds] [--wait s] [--eval js] [--query q]'); process.exit(2) }
let pw
try { pw = await import(process.env.PLAYWRIGHT || 'playwright') } catch { console.error('Playwright not found: npm i -g playwright, or set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2) }
const [W, H] = opt('--size', '1600x900').split('x').map(Number)
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] })
const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: Number(opt('--dpr', 1)) })
const errors = []
p.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
const url = (page.startsWith('http') ? page : pathToFileURL(path.resolve(page)).href) + (opt('--query') ? '?' + opt('--query') : '')
await p.goto(url, { timeout: 240000, waitUntil: 'commit' })
await p.waitForFunction((n) => window.factory && window.factory.t > n, Number(opt('--until', 2)), { timeout: 240000, polling: 250 })
await p.waitForTimeout(Number(opt('--wait', 1)) * 1000)
if (opt('--eval')) { await p.evaluate(opt('--eval')); await p.waitForTimeout(Number(opt('--after', 3)) * 1000) }
await p.screenshot({ path: out })
await browser.close()
for (const e of errors) console.log(e)
console.log(errors.length ? `${errors.length} error(s)` : 'no console errors', '->', out)
process.exit(errors.length ? 1 : 0)
```

