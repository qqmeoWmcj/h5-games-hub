# educlopez/diorama

- **来源类型**: 种子仓库 (Seed)
- **仓库 URL**: https://github.com/educlopez/diorama
- **在线 Demo**: https://dioramas.dev
- **Stars**: 65
- **最近更新**: 2026-12-03T21:10:45Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 风格化水面/岸边白沫；箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 9 (美学评分 9 (>=2))
- **仓库描述**: Agent skills that build animated isometric illustrations for the web, each one self-contained HTML. diorama: SVG figures in six themes. diorama-worlds: Three.js miniature worlds, four finishes. diorama-pixel: dithered pixel-art miniatures, no three.js. npx skills add educlopez/diorama
- **Topics**: 3d, agent-skills, animation, claude-code, claude-code-skill, diorama, empty-state, illustration, isometric, landing-page, low-poly, svg
- **技术特征标签**: `foam/water/wave`
- **提取色值常量**: `#A89058` `#D7E6EC` `#1E3A5C` `#1A1C22` `#16304C` `#2A241C` `#1A140F`

## 自动技术要点摘要

- 着色器与材质：foam/water/wave
- 色板常量示例：#A89058, #D7E6EC, #1E3A5C, #1A1C22, #16304C, #2A241C

## README 摘要

Diorama Four agent skills. Small worlds, made to move. Diorama SVG builds lightweight interactive illustrations. Diorama Worlds builds detailed miniature stories with articulated people and four live finishes. Diorama Pixel builds dithered pixel-art miniatures with no dependen...

## 核心源码片段（共提取 6 个文件）

### 1. `skills/diorama-dither/examples/lighthouse.js`

- **原文件链接**: [skills/diorama-dither/examples/lighthouse.js](https://github.com/educlopez/diorama/blob/main/skills/diorama-dither/examples/lighthouse.js) | **筛选评分**: 5 | **显示行数**: 126/126

```js
/* A rocky islet. The ray thins toward the tip. Tap the keeper and it goes out. */
Pixel.scene({
  name: 'lighthouse',
  title: 'The lighthouse',
  means: 'A plaster tower on a rocky islet. A hard ray crosses the water, and a small boat rocks beside the rocks.',
  hint: 'Hover the keeper or the boat; tap the keeper to toggle the beam.',
  width: 360, height: 280, duration: 8, still: 2, fps: 12,
  bayer: 4, shadow: 'hard', rim: true, wind: 8, contact: .36,
  camera: { az: 45, el: 30, height: 1.22, scale: 60 },
  sun: Dither.sun(45, 42, 16),
  ground: {
    rx: 4.15, rz: 3.15, wobble: .42, fade: .34,
    zone: function (x, z) {
      var dx = (x + .3) / 1.15, dz = (z - .05) / .9, d = dx * dx + dz * dz;
      if (d < .85) return 'rock';
      if (d < 1.25) return 'sand';
      return 'water';
    }
  },
  materials: {
    water: Dither.mat('water'), sand: Dither.mat('sand'), rock: Dither.mat('rock'),
    plaster: Dither.mat('plaster'), tile: Dither.mat('tile'), beam: Dither.mat('beam'),
    iron: Dither.mat('iron'), ray: Dither.mat('ray'), timber: Dither.mat('timber'),
    lantern: Dither.mat('lantern'),
    rayd: Dither.mat('#a89058', { tex: 'plain', rough: .2, dither: .7 }),
    foam: Dither.mat('#d7e6ec', { tex: 'plain', rough: .15, dither: .35 })
  },
  build: function (P) {
    var parts = { plants: [] }, tower = P.group(-.15, 0, -.1);
    tower.rotation.y = .4;
    Dither.seat(tower, 'station');
    var islet = P.cyl(.72, .86, .34, 'rock', 0, .17, 0, tower, 8);
    Dither.seat(islet, 'islet');
    var shaft = P.cyl(.4, .48, 1.85, 'plaster', 0, 1.22, 0, tower, 8);
    Dither.seat(shaft, 'shaft', islet);
    P.cyl(.5, .5, .1, 'tile', 0, 1.55, 0, tower, 8);
    P.box(.28, .42, .08, 'beam', .44, .46, .06, tower);
    P.box(.12, .18, .06, 'iron', .48, .44, .1, tower);
    P.box(.12, .14, .06, 'iron', .22, 1.15, .32, tower);
    P.cyl(.58, .58, .08, 'rock', 0, 2.18, 0, tower, 8);
    P.box(1.15, .06, .06, 'iron', 0, 2.2, .28, tower);
    P.box(.06, .06, .55, 'iron', .28, 2.2, 0, tower);
    P.cyl(.26, .3, .42, 'plaster', 0, 2.42, 0, tower, 8);
    P.box(.2, .22, .2, 'lantern', 0, 2.4, 0, tower);
    P.cone(.36, .32, 'tile', 0, 2.78, 0, tower, 8);
    P.cyl(.035, .04, .18, 'iron', 0, 3.02, 0, tower, 5);
    parts.beam = P.group(0, 2.42, .3, tower);
    Dither.afloat(parts.beam, 'beam', 'ray');
    parts.rays = [];
    var reach = .12, i, w0 = .078;
    for (i = 0; i < 6; i++) {
      var w = w0 * (1 - i / 6.6), d = .58 - i * .06, z = reach + d / 2;
      var b = P.box(w, w * .72, d, i % 2 ? 'rayd' : 'ray', 0, 0, z, parts.beam);
      b.inner = reach;
      b.depth = d;
      parts.rays.push(b);
      reach += d;
    }

    [[.55, .7, .42, .22], [-.95, .15, .5, .28], [-.75, -.7, .36, .16], [.35, -.65, .4, .2], [-.2, .85, .3, .14]].forEach(function (r) {
      Dither.seat(P.box(r[2], r[3], r[2] * .8, 'rock', r[0], r[3] / 2, r[1]), 'rock');
    });
    Dither.wall(P, .15, .95, 1.15, .3, { h: .22, stone: 'rock', cap: 'rock' });
    Dither.wall(P, -.85, -.35, .9, 1.2, { h: .2, stone: 'rock', cap: 'rock' });

    var pier = P.group(.7, 0, .72);
    pier.rotation.y = .5;
    var deck = P.box(1.25, .16, .46, 'rock', 0, .08, 0, pier);
    Dither.seat(deck, 'pier');
    var keeper = Dither.folk(P, 0, 0, {
      h: .4, yaw: -2.2, name: 'keeper',
      shirt: '#1e3a5c', pants: '#1a1c22', sleeve: '#16304c', hat: '#2a241c', hair: '#1a140f'
    });
    pier.add(keeper.root);
    keeper.root.position.set(.12, .16, 0);
    Dither.seat(keeper.root, 'keeper', deck);
    keeper.root.figure = true;
    parts.keeper = keeper;

    var boat = P.group(1.55, 0, 1.02);
    boat.name = 'boat';
    boat.rotation.y = -.55;
    parts.boat = boat;
    var hull = P.box(1.05, .2, .42, 'timber', 0, .01, 0, boat);
    Dither.seat(hull, 'boat', 'water');
    var bowA = P.box(.3, .18, .3, 'timber', .5, .01, 0, boat);
    bowA.rotation.y = Math.PI / 4;
    Dither.seat(bowA, 'bow', hull);
    var bowB = P.box(.3, .18, .3, 'timber', -.5, .01, 0, boat);
    bowB.rotation.y = Math.PI / 4;
    Dither.seat(bowB, 'bow', hull);
    Dither.seat(P.box(.66, .04, .26, 'beam', 0, .13, 0, boat), 'thwart', hull);
    parts.waves = [[-1.6, 1.4], [1.2, -1.35], [2.3, -.2], [-2.2, -.9]].map(function (w, i) {
      var g = P.group(w[0], .018, w[1]);
      P.box(.5, .035, .08, 'foam', 0, 0, 0, g);
      P.box(.26, .03, .06, 'foam', .18, .01, .1, g);
      g.base = [w[0], .018, w[1]];
      g.phase = i * .23;
      Dither.seat(g, 'crest', 'surface');
      return g;
    });
    parts.hot = [keeper.root, boat];
    return parts;
  },
  tick: function (c) {
    var q = c.q, p = c.parts, P = c.P, on = c.active !== p.keeper.root;
    p.beam.visible = on;
    p.beam.rotation.y = .05 + q * P.TAU;
    var pulse = Math.sin(q * P.TAU);
    p.rays.forEach(function (b, i) {
      var s = 1 + pulse * (0.04 + i * 0.02);
      b.scale.z = s;
      b.position.z = b.inner + b.depth * s / 2;
    });
    var bob = Math.sin(q * P.TAU);
    p.boat.position.y = bob * .025;
    p.boat.rotation.z = bob * .05;
    p.waves.forEach(function (g) {
      var w = Math.sin((q + g.phase) * P.TAU);
      g.position.x = g.base[0] + w * .12;
      g.position.z = g.base[2] + Math.cos((q + g.phase) * P.TAU) * .05;
    });
    c.read = on ? 'keeper · beam lit' : 'keeper · beam out';
  }
});
```

### 2. `apps/site/components/card.tsx`

- **原文件链接**: [apps/site/components/card.tsx](https://github.com/educlopez/diorama/blob/main/apps/site/components/card.tsx) | **筛选评分**: 4 | **显示行数**: 26/26

```tsx
import { Frame } from "@/components/frame";
import type { Figure } from "@/lib/figures";
import { REPO } from "@/lib/site";

/** A figure card: the live stage with its chrome, then the meta row (tile icon, name, one line, tags). */
export function FigureCard({ fig, index, chips = true, wide = false, full = false, lazy = false }: { fig: Figure; index?: number; chips?: boolean; wide?: boolean; full?: boolean; lazy?: boolean }) {
  const name = fig.title ?? fig.name;
  return (
    <article id={fig.name} className={`card fig-card${full ? " fig-card--full" : wide ? " fig-card--wide" : ""}`} data-fig={fig.name}>
      <Frame fig={fig} index={index} chips={chips} lazy={lazy} />
      <div className="fig-meta">
        <span className="fig-ico"><img src={`/tiles/${fig.name}.png`} alt="" width={46} height={46} loading="lazy" decoding="async" /></span>
        <span className="fig-meta-text">
          <span className="fig-name">{name}</span>
          <span className="fig-desc">{fig.means}</span>
        </span>
        <span className="fig-tags">
          <span className="tag">{fig.size}</span>
          <span className="tag">{fig.theme.base}</span>
          <a className="tag" href={`${REPO}/blob/main/skills/diorama/examples/${fig.name}.js`} title="Source on GitHub">{fig.lines} lines ↗</a>
        </span>
      </div>
    </article>
  );
}
```

### 3. `apps/site/components/chrome.tsx`

- **原文件链接**: [apps/site/components/chrome.tsx](https://github.com/educlopez/diorama/blob/main/apps/site/components/chrome.tsx) | **筛选评分**: 4 | **显示行数**: 93/93

```tsx
import { AUTHOR, REPO } from "@/lib/site";

export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={(size * 38) / 48} height={size} viewBox="0 0 38 48" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="m19.742 4.07554c-.4897-.10072-.9948-.10072-1.4845 0-.5661.11643-1.072.39982-1.4743.62512l-.1096.06125-13.633 7.57389c-.03769.0209-.07653.0423-.11632.0642-.42581.2346-.96121.5295-1.37237.9756-.35547.3858-.624481.843-.789044 1.341-.19034.5761-.188113 1.1873-.186342 1.6735.000166.0454.000327.0897.000327.1329v14.954c0 .0432-.000161.0875-.000327.1329-.001771.4862-.003998 1.0974.186343 1.6735.164563.4981.433573.9552.789043 1.341.41116.4461.94656.741 1.37237.9756.03979.0219.07863.0433.11632.0642l13.633 7.5739.1096.0612c.4023.2254.9082.5087 1.4743.6252.4897.1007.9948.1007 1.4845 0 .5661-.1165 1.0721-.3999 1.4743-.6252l.1097-.0612 13.6329-7.5739c.0167-.0092.0336-.0186.0507-.028.0216-.0119.0435-.024.0657-.0362.4258-.2346.9612-.5295 1.3723-.9756.3555-.3858.6245-.8429.7891-1.341.1903-.5761.1881-1.1873.1863-1.6735-.0001-.0454-.0003-.0897-.0003-.1329v-14.954c0-.0432.0002-.0875.0003-.1329.0018-.4862.004-1.0974-.1863-1.6735-.1646-.498-.4336-.9552-.7891-1.341-.4111-.4461-.9465-.741-1.3723-.9756l-.0015-.0008c-.0393-.0216-.0776-.0427-.1149-.0634l-13.6329-7.57389-.1097-.06125c-.4022-.2253-.9082-.5087-1.4743-.62512zm-1.279 3.90728c.2791-.1551.4217-.23347.528-.28475l.0088-.00422.0088.00422c.1063.05128.2488.12964.528.28475l12.2502 6.80568-12.7871 7.1039-12.78702-7.1039zm-14.20156 9.93668 12.89596 7.1645.0001 14.2079-12.32751-6.8486c-.29468-.1637-.44513-.2482-.55068-.3154l-.00892-.0057-.00066-.0106c-.00753-.1249-.00829-.2975-.00829-.6346z" />
    </svg>
  );
}

export function GitHub() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5" /></svg>
);

/** The bar on every page: the brand (strong "3D", dim "World"), the pills, GitHub. */
export function Topbar({ active }: { active?: "svg" | "how" | "docs" | "worlds" | "pixel" | "dither" }) {
  return (
    <header className="nav">
      <div className="nav-inner">
        <div className="nav-left">
          <a className="brand" href="/" aria-label="Diorama home">
            <span className="brand-mark"><Mark /></span>
            <span className="brand-word"><span>Diorama</span></span>
          </a>
          <nav className="nav-menu" aria-label="Primary">
            <a className={`pill${active === "svg" ? " pill--active" : ""}`} href="/svg">SVG</a>
            <a className={`pill${active === "worlds" ? " pill--active" : ""}`} href="/worlds">Worlds</a>
            <a className={`pill${active === "pixel" ? " pill--active" : ""}`} href="/pixel">Pixel</a>
            <a className={`pill${active === "dither" ? " pill--active" : ""}`} href="/dither">Dither</a>
            <a className={`pill pill--how${active === "how" ? " pill--active" : ""}`} href="/#how-to-use">How to use</a>
            <a className={`pill${active === "docs" ? " pill--active" : ""}`} href="/docs">Guides</a>
          </nav>
        </div>
        <div className="nav-right">
          <a className="ghost-pill" href={REPO} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository"><GitHub /><span className="ghost-pill-label">GitHub</span></a>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <a className="footer-brand-logo" href="/"><Mark size={18} /><span className="brand-word"><span>Diorama</span></span></a>
          <p className="footer-tagline">Four skills for small animated worlds: SVG figures, detailed 3D scenes, pixel-art miniatures and dithered yards on the pixel kernel. One offline HTML file. MIT.</p>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <p className="footer-col-title">Site</p>
            <a href="/svg">SVG</a>
            <a href="/worlds">Worlds</a>
            <a href="/pixel">Pixel</a>
            <a href="/dither">Dither</a>
            <a href="/#how-to-use">How to use</a>
            <a href="/docs">Guides</a>
            <a href="/llms.txt">llms.txt</a>
          </div>
          <div className="footer-col">
            <p className="footer-col-title">Code</p>
            <a href={REPO}>GitHub</a>
            <a href={`${REPO}/blob/main/skills/diorama/SKILL.md`}>SVG skill</a>
            <a href={`${REPO}/blob/main/skills/diorama-worlds/SKILL.md`}>Worlds skill</a>
            <a href={`${REPO}/blob/main/skills/diorama-pixel/SKILL.md`}>Pixel skill</a>
            <a href={`${REPO}/blob/main/skills/diorama-dither/SKILL.md`}>Dither skill</a>
            <a href={`${REPO}/tree/main/skills/diorama/examples`}>Examples</a>
            <a href={`${REPO}/blob/main/LICENSE`}>License</a>
          </div>
          <div className="footer-col">
            <p className="footer-col-title">Built on</p>
            <a href="https://nextjs.org">Next.js</a>
            <a href="https://vercel.com">Vercel</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>Built by <a href={AUTHOR.url} className="underline underline-offset-2">{AUTHOR.name}</a>.</span>
        <span>MIT licensed.</span>
      </div>
    </footer>
  );
}
```

### 4. `apps/site/components/frame.tsx`

- **原文件链接**: [apps/site/components/frame.tsx](https://github.com/educlopez/diorama/blob/main/apps/site/components/frame.tsx) | **筛选评分**: 4 | **显示行数**: 75/75

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ASPECT, pageOf, type Figure } from "@/lib/figures";
import { THEMES } from "@/lib/site";

const Play = () => <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M5 3.5v9l7-4.5z" /></svg>;
const Pause = () => <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" /></svg>;
const Open = () => <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V10M9 2h5v5M14 2 7 9" /></svg>;

/**
 * A figure's page in a frame, as a figure in a paper: a number and a name at
 * the top, the size and theme beside them, the hint at the bottom left and a
 * live read-out at the bottom right that names what the pointer is on. The
 * page is the skill's own build; the frame talks to it with postMessage: the
 * page reports what is under the pointer, the chips change the theme and the
 * play button toggles the still frame, without reloading.
 */
export function Frame({ fig, index, chips = true, chrome = true, lazy = false }: { fig: Figure; index?: number; chips?: boolean; chrome?: boolean; lazy?: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [theme, setTheme] = useState<string>(fig.theme.base);
  const [still, setStill] = useState(false);
  const [hover, setHover] = useState("");
  const [hot, setHot] = useState<string[]>([]);
  const isMini = fig.size === "mini";

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.type !== "diorama" || d.name !== fig.name || e.source !== ref.current?.contentWindow) return;
      if (typeof d.hover === "string") setHover(d.hover);
      if (Array.isArray(d.hot)) setHot(d.hot.filter((n: string, i: number, a: string[]) => a.indexOf(n) === i));
    };
    window.addEventListener("message", onMessage);
    ref.current?.contentWindow?.postMessage({ type: "diorama", hello: true }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, [fig.name]);

  const send = (msg: Record<string, unknown>) => ref.current?.contentWindow?.postMessage({ type: "diorama", ...msg }, "*");
  const pickTheme = (t: string) => { setTheme(t); send({ theme: t === fig.theme.base ? null : t }); };
  const toggleStill = () => { const s = !still; setStill(s); send({ still: s }); };

  const frame = (
    <iframe ref={ref} className={`frame${isMini ? " frame-mini" : ""}`} style={{ aspectRatio: ASPECT[fig.size] }} src={pageOf(fig.name)} title={`${fig.name} diorama`} loading={lazy ? "lazy" : "eager"} onLoad={() => send({ hello: true })} />
  );
  const label = fig.title ?? fig.name;
  return (
    <>
      <div className="stage">
        {isMini ? <div className="mini-stage">{frame}</div> : frame}
        {chrome && (
          <>
            <span className="fig-tag fig-tag--tl">{index != null ? `Fig ${index} · ` : ""}{label}</span>
            <span className="fig-tag fig-tag--tr">{fig.size} · {theme}</span>
            {!isMini && <span className="fig-tag fig-tag--bl" title={fig.hint ?? undefined}>{fig.hint ?? "Move the pointer to tilt the camera."}</span>}
            <span className="fig-tag fig-tag--br fig-read" aria-live="polite">{still ? "still" : hover || "rest"}</span>
          </>
        )}
      </div>
      {chips && (
        <div className="chips" style={{ paddingTop: 14 }}>
          <span role="group" aria-label={`Theme for ${fig.name}`} className="chips" style={{ padding: 0 }}>
            {THEMES.map((t) => <button key={t} type="button" className="chip" aria-pressed={t === theme} onClick={() => pickTheme(t)}>{t}</button>)}
          </span>
          <span className="chips" style={{ padding: 0, marginLeft: "auto" }}>
            <button type="button" className="chip chip--icon" onClick={toggleStill} aria-pressed={still} aria-label={still ? "Play" : "Show the still frame"} title={still ? "Play" : "Still frame"}>{still ? <Play /> : <Pause />}</button>
            <a className="chip chip--icon" href={`/examples/${fig.name}.html`} target="_blank" rel="noreferrer" aria-label="Open the page" title="Open the page"><Open /></a>
          </span>
          {hot.length > 0 && <span className="hot-list">answers: {hot.join(", ")}</span>}
        </div>
      )}
    </>
  );
}
```

### 5. `apps/site/components/install.tsx`

- **原文件链接**: [apps/site/components/install.tsx](https://github.com/educlopez/diorama/blob/main/apps/site/components/install.tsx) | **筛选评分**: 4 | **显示行数**: 41/41

```tsx
"use client";

import { useState } from "react";

const Copy = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 5.5v-1a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1" /></svg>
);
const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
);

/** A command in a row with a copy button. */
export function CodeRow({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch {}
  };
  const skill = code.indexOf(" --skill ");
  const shown = skill < 0 ? code : <>{code.slice(0, skill)} <span className="code-keep">{code.slice(skill + 1)}</span></>;
  return (
    <div className="code-row" data-install>
      <code>{shown}</code>
      <button type="button" className="copy-btn" onClick={copy} aria-label={label ?? "Copy command"} data-copied={copied}>{copied ? <Check /> : <Copy />}</button>
    </div>
  );
}

/** Several commands as rows, each with its note. */
export function CodeRows({ rows }: { rows: { code: string; note?: string }[] }) {
  return (
    <div className="doc-rows">
      {rows.map((r) => (
        <div key={r.code} className="doc-command">
          <CodeRow code={r.code} />
          {r.note && <p className="note">{r.note}</p>}
        </div>
      ))}
    </div>
  );
}
```

### 6. `apps/site/components/skill-compare.tsx`

- **原文件链接**: [apps/site/components/skill-compare.tsx](https://github.com/educlopez/diorama/blob/main/apps/site/components/skill-compare.tsx) | **筛选评分**: 4 | **显示行数**: 31/31

```tsx
/** The four skills side by side; used under the Worlds, Pixel and Dither pages. */
export function SkillCompare({ id, current }: { id: string; current: "worlds" | "pixel" | "dither" }) {
  return (
    <section className="col worlds-choice" aria-labelledby={id}>
      <h2 id={id}>Four skills. One Diorama.</h2>
      <div className="worlds-comparison">
        <article>
          <h3>Diorama SVG</h3>
          <p>Lightweight SVG illustrations for interfaces, docs and empty states. Six themes, sharp at any size, no WebGL. Roughly 30–35 KB gzip.</p>
          <a href="/svg">Explore SVG figures <span aria-hidden="true">↗</span></a>
        </article>
        <article>
          <h3>Diorama Worlds</h3>
          <p>Textured miniature settings, articulated people and shared action timelines. Three.js and WebGL 2; roughly 0.77 MB per standalone HTML.</p>
          {current === "worlds" ? <p className="worlds-honest">You are here. Pause controls, reduced motion and offscreen sleep are built in.</p> : <a href="/worlds">Explore Worlds <span aria-hidden="true">↗</span></a>}
        </article>
        <article>
          <h3>Diorama Pixel</h3>
          <p>Dithered pixel-art miniatures from a small software renderer on a 2D canvas. No three.js, no WebGL; about 55 KB per standalone HTML.</p>
          {current === "pixel" ? <p className="worlds-honest">You are here. Reduced motion, offscreen sleep and a 24 fps step are built in.</p> : <a href="/pixel">Explore Pixel <span aria-hidden="true">↗</span></a>}
        </article>
        <article>
          <h3>Diorama Dither</h3>
          <p>The Pixel kernel, with this finish: 360 by 280, a 4 by 4 ordered dither, a hard shadow and a yard that fills the frame. At most 70 KB.</p>
          {current === "dither" ? <p className="worlds-honest">You are here. Reduced motion holds the clock. The camera stays fixed.</p> : <a href="/dither">Explore Dither <span aria-hidden="true">↗</span></a>}
        </article>
      </div>
    </section>
  );
}
```

