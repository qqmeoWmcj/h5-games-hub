import * as THREE from 'three';

export type PixelSpriteKind = 'smoke' | 'star' | 'fire' | 'bubble' | 'spark' | 'ring' | 'slash';

export interface PixelAtlasBundle {
  sheetTex: THREE.CanvasTexture;
  wordTextures: Map<string, THREE.CanvasTexture>;
  groundTextures: {
    grass: THREE.CanvasTexture;
    sand: THREE.CanvasTexture;
    stone: THREE.CanvasTexture;
    rainbow: THREE.CanvasTexture;
  };
}

/**
 * Procedural crisp NearestFilter pixel-art spritesheets & surface textures.
 * Zero blurry bilinear edges: every pixel particle, star, flame, bubble & comic shout reads razor sharp!
 */
export function buildPixelAtlas(): PixelAtlasBundle {
  // 8 columns (frames) x 7 rows (effects), each cell 32x32 -> 256x224
  const cell = 32;
  const cols = 8;
  const rows = 7;
  const cvs = document.createElement('canvas');
  cvs.width = cols * cell;
  cvs.height = rows * cell;
  const ctx = cvs.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (gx: number, gy: number, x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(gx * cell + x, gy * cell + y, w, h);
  };

  for (let f = 0; f < cols; f++) {
    const t = f / (cols - 1);
    // Row 0: Jump / Dash Pixel Smoke Puff (white -> warm cream outline)
    const r0 = Math.max(3, Math.round((1 - t * 0.65) * 11));
    drawPixelDisc(ctx, f * cell + 16, 16, r0, '#231E16');
    drawPixelDisc(ctx, f * cell + 16, 16, Math.max(1, r0 - 2), '#FFFDF5');

    // Row 1: 8-point Crisp Pixel Star (golden -> cyan shimmer)
    const sr = Math.round(13 - t * 4);
    const starCol = f % 2 === 0 ? '#FFE24A' : '#FFF7B2';
    drawPixelStar(ctx, f * cell + 16, 1 * cell + 16, sr, '#D97B00', starCol);

    // Row 2: Pixel Fire Burst (yellow core -> orange -> red smoke erode)
    const fr = Math.round(13 * (1 - t * 0.55));
    drawPixelDisc(ctx, f * cell + 16, 2 * cell + 16, fr, '#FF3B1F');
    drawPixelDisc(ctx, f * cell + 16, 2 * cell + 15, Math.max(2, fr - 3), '#FF9B1A');
    drawPixelDisc(ctx, f * cell + 16, 2 * cell + 14, Math.max(1, fr - 6), '#FFF4A8');

    // Row 3: Pixel Bubble (cyan rim + bright highlight square)
    const br = f < 5 ? 11 : 13;
    if (f < 6) {
      drawPixelRing(ctx, f * cell + 16, 3 * cell + 16, br, 2, '#4AE4FF');
      drawPixelRing(ctx, f * cell + 16, 3 * cell + 16, br - 2, 1, '#B8F6FF');
      px(f, 3, 11, 10, 4, 4, '#FFFFFF');
    } else {
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        px(f, 3, Math.round(16 + Math.cos(ang) * (8 + (f - 5) * 3)), Math.round(16 + Math.sin(ang) * (8 + (f - 5) * 3)), 3, 3, '#72EEFF');
      }
    }

    // Row 4: Pixel Spark / Coin Glint
    const sp = Math.max(2, Math.round((1 - t * 0.7) * 12));
    px(f, 4, 16 - sp, 15, sp * 2, 2, '#FFF280');
    px(f, 4, 15, 16 - sp, 2, sp * 2, '#FFF280');
    px(f, 4, 14, 14, 4, 4, '#FFFFFF');

    // Row 5: Pixel Shockwave Ring
    const rr = Math.round(4 + t * 11);
    drawPixelRing(ctx, f * cell + 16, 5 * cell + 16, rr, f < 4 ? 3 : 2, f % 2 === 0 ? '#FFE659' : '#6BEBFF');

    // Row 6: Pixel Crescent Slash
    drawPixelCrescent(ctx, f * cell + 16, 6 * cell + 16, t);
  }

  const sheetTex = new THREE.CanvasTexture(cvs);
  sheetTex.magFilter = THREE.NearestFilter;
  sheetTex.minFilter = THREE.NearestFilter;
  sheetTex.colorSpace = THREE.SRGBColorSpace;

  const words: Array<[string, string, string]> = [
    ['DUANG!', '#FFE63B', '#231E16'],
    ['验牌!', '#FFD22E', '#7A183B'],
    ['验牌成功!', '#5CFF9D', '#1B2D24'],
    ['不烧心!', '#8AEFFF', '#1A3552'],
    ['失去荔枝!', '#FF4D6D', '#2B111A'],
    ['你已急哭!', '#C97BFF', '#1E1233'],
    ['塞满嘴!', '#33D4FF', '#112B45'],
    ['KO!', '#FF4252', '#231E16'],
    ['啪!', '#FFCE38', '#231E16'],
  ];
  const wordTextures = new Map<string, THREE.CanvasTexture>();
  for (const [text, fill, stroke] of words) {
    wordTextures.set(text, makePixelWordTexture(text, fill, stroke));
  }

  return {
    sheetTex,
    wordTextures,
    groundTextures: {
      grass: makePixelSurfaceTexture('#56BC4A', '#409E38', '#71D462', 'grass'),
      sand: makePixelSurfaceTexture('#E8C06E', '#D4A44E', '#F5D68E', 'sand'),
      stone: makePixelSurfaceTexture('#B8C4D4', '#899AB0', '#CED9E6', 'stone'),
      rainbow: makePixelRainbowTexture(),
    },
  };
}

function drawPixelDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
}

function drawPixelRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, thick: number, color: string): void {
  ctx.fillStyle = color;
  const rIn = Math.max(0, r - thick);
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d2 = x * x + y * y;
      if (d2 <= r * r && d2 >= rIn * rIn) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
}

function drawPixelStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rim: string, core: string): void {
  ctx.fillStyle = rim;
  ctx.fillRect(cx - r, cy - 2, r * 2 + 1, 5);
  ctx.fillRect(cx - 2, cy - r, 5, r * 2 + 1);
  const d = Math.max(2, Math.round(r * 0.55));
  ctx.fillRect(cx - d, cy - d, d * 2 + 1, d * 2 + 1);
  ctx.fillStyle = core;
  ctx.fillRect(cx - r + 2, cy - 1, Math.max(1, r * 2 - 3), 3);
  ctx.fillRect(cx - 1, cy - r + 2, 3, Math.max(1, r * 2 - 3));
  ctx.fillRect(cx - 2, cy - 2, 5, 5);
}

function drawPixelCrescent(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number): void {
  const rOuter = 13;
  const offset = 4 + Math.round(t * 4);
  for (let y = -rOuter; y <= rOuter; y++) {
    for (let x = -rOuter; x <= rOuter; x++) {
      const d1 = x * x + y * y;
      const d2 = (x + offset) * (x + offset) + y * y;
      if (d1 <= rOuter * rOuter && d2 > (rOuter - 3) * (rOuter - 3) && x > -2) {
        ctx.fillStyle = d1 > (rOuter - 3) * (rOuter - 3) ? '#FFFFFF' : '#FFD83B';
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
}

function makePixelWordTexture(text: string, fill: string, stroke: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.font = '900 44px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, 128, 48);
  ctx.fillStyle = fill;
  ctx.fillText(text, 128, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePixelSurfaceTexture(base: string, dark: string, light: string, mode: 'grass' | 'sand' | 'stone'): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, s, s);
  const p = 4;
  for (let y = 0; y < s; y += p) {
    for (let x = 0; x < s; x += p) {
      const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      if (mode === 'stone') {
        if (x === 0 || y === 0 || (y === 32 && x % 16 === 0)) {
          ctx.fillStyle = dark;
          ctx.fillRect(x, y, p, p);
        } else if (h % 9 === 0) {
          ctx.fillStyle = light;
          ctx.fillRect(x, y, p, p);
        }
      } else {
        if (h % 7 === 0) {
          ctx.fillStyle = dark;
          ctx.fillRect(x, y, p, p);
        } else if (h % 11 === 0) {
          ctx.fillStyle = light;
          ctx.fillRect(x, y, p, p);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePixelRainbowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const stripes = ['#FF6B8B', '#FFB84D', '#FFE854', '#5EE37D', '#5CC8FF', '#A77BFF'];
  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, Math.floor((i * 64) / stripes.length), 64, 12);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
