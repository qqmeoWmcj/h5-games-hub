import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SeededRng } from '../core/rng';
import { TrackSpline } from './spline';

export interface AnimatedWorldHandles {
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export interface LoadedPropBank {
  startGate: THREE.Group;
  palmTree: THREE.Group;
  windmill: THREE.Group;
  balloon: THREE.Group;
  lighthouse: THREE.Group;
  turnSign: THREE.Group;
  starPickup: THREE.Group;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

function enableShadows(root: THREE.Object3D, cast = true, receive = true): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
}

/** 生成清爽任天堂石青赛道纹理（柔和微粒感 + 白线边沿 + 中央虚线） */
function createRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 浓郁清爽的阳光海岛石青赛车路面（饱和适中、绝不发白过曝，烘托红白路肩与三档火花！）
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#3a4f6e');
  grad.addColorStop(0.14, '#324562');
  grad.addColorStop(0.5, '#3b5070');
  grad.addColorStop(0.86, '#324562');
  grad.addColorStop(1, '#3a4f6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 细腻砂砾颗粒感，赋予高速飞驰的清晰地面参考纹理
  const rng = new SeededRng(9901);
  for (let i = 0; i < 5200; i++) {
    const x = rng.range(0, 512);
    const y = rng.range(0, 512);
    const light = rng.next() > 0.48;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(18,28,54,0.14)';
    ctx.fillRect(x, y, rng.range(1.6, 3.8), rng.range(3, 9));
  }

  // 两侧明快奶油白跑道边线
  ctx.fillStyle = 'rgba(255, 250, 236, 0.94)';
  ctx.fillRect(18, 0, 15, 512);
  ctx.fillRect(479, 0, 15, 512);

  // 淡淡晴空青内侧装饰细线
  ctx.fillStyle = 'rgba(92, 206, 255, 0.48)';
  ctx.fillRect(40, 0, 6, 512);
  ctx.fillRect(466, 0, 6, 512);

  // 中央暖黄圆角虚线（视野指向性极强）
  ctx.fillStyle = 'rgba(255, 224, 118, 0.85)';
  for (let y = 18; y < 512; y += 128) {
    ctx.beginPath();
    ctx.roundRect(249, y, 14, 68, 7);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** 生成红白赛车路肩纹理（醒目珊瑚红 + 奶油白交替） */
function createCurbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff9ee';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#ff4b66';
  ctx.fillRect(0, 128, 128, 128);
  // 边缘微阴影增添圆角质感
  ctx.fillStyle = 'rgba(38, 49, 88, 0.14)';
  ctx.fillRect(0, 0, 10, 256);
  ctx.fillRect(118, 0, 10, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** 生成跳台木桥条纹纹理 */
function createWoodRampTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e5a45c';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#d89147' : '#eab06a';
    ctx.fillRect(0, y, 256, 28);
    ctx.fillStyle = '#995c28';
    ctx.fillRect(0, y + 28, 256, 4);
  }
  // 两侧明黄警示边线
  ctx.fillStyle = '#ffe052';
  ctx.fillRect(8, 0, 18, 512);
  ctx.fillRect(230, 0, 18, 512);

  // 中央前进亮白箭纹
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  for (let y = 40; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(186, y + 48);
    ctx.lineTo(164, y + 66);
    ctx.lineTo(128, y + 34);
    ctx.lineTo(92, y + 66);
    ctx.lineTo(70, y + 48);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** 生成起跑格纹横带贴图 */
function createStartLineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const cell = 32;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#fffdf8' : '#263459';
      ctx.fillRect(c * cell, r * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export async function loadPropBank(): Promise<LoadedPropBank> {
  const loader = new GLTFLoader();
  const load = async (url: string): Promise<THREE.Group> => {
    const gltf = await loader.loadAsync(url);
    const root = gltf.scene;
    enableShadows(root, true, true);
    return root;
  };
  const [startGate, palmTree, windmill, balloon, lighthouse, turnSign, starPickup] =
    await Promise.all([
      load('./models/prop_start_gate.glb'),
      load('./models/prop_palm_tree.glb'),
      load('./models/prop_windmill.glb'),
      load('./models/prop_balloon.glb'),
      load('./models/prop_lighthouse.glb'),
      load('./models/prop_turn_sign.glb'),
      load('./models/prop_star_pickup.glb'),
    ]);
  return { startGate, palmTree, windmill, balloon, lighthouse, turnSign, starPickup };
}

/**
 * 连续挤出整条闭环样条赛道 + 路肩 + 桥身底托 + 高架墩 + 护栏 + 跳台近道 + 阳光海岛与海面
 */
export function buildRaceWorld(
  scene: THREE.Scene,
  track: TrackSpline,
  props: LoadedPropBank,
): AnimatedWorldHandles {
  const worldGroup = new THREE.Group();
  worldGroup.name = 'RaceWorld';
  scene.add(worldGroup);

  const disposables: { dispose: () => void }[] = [];
  const register = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. 晴空渐变天空穹顶（暖阳高光 + 清澄天蓝 + 地平线奶油光带）
  // =========================================================================
  const skyGeo = register(new THREE.SphereGeometry(1450, 32, 24));
  const skyMat = register(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir + vec3(1e-5));
          float h = clamp(dir.y, -0.15, 1.0);
          vec3 horizon = vec3(0.58, 0.87, 1.0);
          vec3 midSky = vec3(0.18, 0.62, 0.98);
          vec3 zenith = vec3(0.06, 0.34, 0.82);
          vec3 col = mix(horizon, midSky, smoothstep(-0.02, 0.28, h));
          col = mix(col, zenith, smoothstep(0.22, 0.85, h));

          float sunDot = max(dot(dir, uSunDir), 0.0);
          float halo = pow(max(0.0001, sunDot), 12.0) * 0.34;
          float disc = smoothstep(0.996, 0.9988, sunDot) * 1.45;
          col += vec3(1.0, 0.93, 0.72) * (halo + disc);

          // 地平线柔和明亮光带
          float band = exp(-abs(h - 0.015) * 16.0);
          col = mix(col, vec3(0.84, 0.94, 1.0), band * 0.28);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  worldGroup.add(skyMesh);

  // =========================================================================
  // 2. 动态波纹半透明碧蓝海面（浅海翡翠绿 → 远海宝石蓝 + 阳光碎钻闪烁）
  // =========================================================================
  const waterGeo = register(new THREE.PlaneGeometry(2400, 2400, 120, 120));
  waterGeo.rotateX(-Math.PI / 2);
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
    uFogColor: { value: new THREE.Color('#70c6ff') },
    uFogDensity: { value: 0.00072 },
  };
  const waterMat = register(
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWave;
        void main() {
          vec3 pos = position;
          float w1 = sin(pos.x * 0.042 + uTime * 1.35) * cos(pos.z * 0.036 + uTime * 1.1) * 0.36;
          float w2 = sin((pos.x - pos.z) * 0.075 - uTime * 1.8) * 0.16;
          pos.y += w1 + w2;
          vWave = w1 + w2;
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying vec3 vWorldPos;
        varying float vWave;

        float wavePattern(vec2 p, float t) {
          float a = sin(p.x * 0.16 + t * 1.4) * cos(p.y * 0.14 - t * 1.15);
          float b = sin((p.x * 0.27 - p.y * 0.22) + t * 1.9);
          float c = cos((p.x * 0.11 + p.y * 0.31) - t * 0.95);
          return (a + b * 0.65 + c * 0.45) / 2.1;
        }

        void main() {
          vec2 p = vWorldPos.xz;
          float wp1 = wavePattern(p, uTime);
          float wp2 = wavePattern(p * 1.7 + vec2(31.4, -18.2), uTime * 1.25);

          // 靠近赛道中心海域偏清澈浅海翡翠蓝，越远越偏浓郁宝石蓝
          float distFromBay = length(p - vec2(-120.0, 20.0));
          float shallowMask = 1.0 - smoothstep(140.0, 560.0, distFromBay);
          vec3 shallowCol = vec3(0.04, 0.66, 0.84);
          vec3 deepCol = vec3(0.03, 0.34, 0.76);
          vec3 col = mix(deepCol, shallowCol, shallowMask);

          // 明亮卡通波纹焦散高光条纹
          float foamLine = smoothstep(0.52, 0.74, wp1 * 0.65 + wp2 * 0.55);
          col = mix(col, vec3(0.45, 0.92, 1.0), foamLine * 0.46);
          float sparkleMask = smoothstep(0.78, 0.90, wp1 * wp2 + 0.32);

          // 菲涅耳天空反光 + 阳光镜面闪烁（克制不过曝）
          vec3 viewDir = normalize(cameraPosition - vWorldPos + vec3(1e-5));
          vec3 nrm = normalize(vec3(
            cos(p.x * 0.15 + uTime) * 0.08 + (wp1 - wp2) * 0.07,
            1.0,
            sin(p.y * 0.14 - uTime) * 0.08 + (wp2) * 0.07
          ));
          float fresnel = pow(max(0.0001, 1.0 - max(dot(viewDir, nrm), 0.0)), 3.2);
          col = mix(col, vec3(0.48, 0.85, 1.0), fresnel * 0.44);

          vec3 halfV = normalize(uSunDir + viewDir + vec3(1e-5));
          float spec = pow(max(0.0001, dot(nrm, halfV)), 84.0);
          col += vec3(1.0, 0.96, 0.82) * (spec * 1.1 + sparkleMask * 0.18);

          // 柔和距离雾与天空无缝过渡
          float camDist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(camDist * uFogDensity, 2.0));
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          float alpha = mix(0.84, 0.96, clamp(fresnel + fogFactor * 0.5, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    }),
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0;
  worldGroup.add(waterMesh);

  // 浅海底沙床（让半透明碧蓝海面透出梦幻浅绿光感！）
  const seabedGeo = register(new THREE.PlaneGeometry(2400, 2400));
  seabedGeo.rotateX(-Math.PI / 2);
  const seabedMat = register(
    new THREE.MeshLambertMaterial({ color: '#1b89a8' }),
  );
  const seabed = new THREE.Mesh(seabedGeo, seabedMat);
  seabed.position.y = -4.8;
  worldGroup.add(seabed);

  // =========================================================================
  // 3. 闭环样条连续挤出赛道（主路面 + 两侧红白路肩 + 桥身厚边裙 + 护栏）
  // =========================================================================
  const roadTex = register(createRoadTexture());
  const curbTex = register(createCurbTexture());
  const startLineTex = register(createStartLineTexture());

  const { roadMesh, curbMesh, deckMesh, railMesh } = buildExtrudedTrackMeshes(
    track,
    roadTex,
    curbTex,
    register,
  );
  worldGroup.add(roadMesh, curbMesh, deckMesh, railMesh);

  // 起跑线黑白格子地面带（精确贴合样条 t=0 处）
  const startStrip = buildTrackOverlayStrip(track, 0.0, 7.6, 0.96, startLineTex, register);
  worldGroup.add(startStrip);

  // 高架段奶油白圆润石拱桥墩（让空中赛道与跨海路段结构稳如磐石、绝不悬浮纸片！）
  buildBridgePillars(worldGroup, track, register);

  // =========================================================================
  // 4. 7 处流动彩虹加速带（自发光 Shader 驱动，选择性微泛光超醒目）
  // =========================================================================
  const boostMat = register(createBoostPadShaderMaterial());
  for (const pad of track.boostPads) {
    const padMesh = buildBoostPadMesh(track, pad.t, pad.lateralNorm, pad.length, pad.width, boostMat, register);
    worldGroup.add(padMesh);
  }

  // =========================================================================
  // 5. 高风险高收益「海湾跳台近道」木桥 + 发光起跳箭带 + 空中穿越星环
  // =========================================================================
  const woodTex = register(createWoodRampTexture());
  const shortcutRings = buildShortcutStructure(worldGroup, track, woodTex, boostMat, register);

  // =========================================================================
  // 6. 阳光海岛地形 + 海岸动态白沫 + 空中浮岛 + 软绵绵卡比云朵
  // =========================================================================
  const foamRings = buildIslandsAndClouds(worldGroup, track, register);

  // =========================================================================
  // 7. 放置全套 Blender 精雕地标（龙门拱、灯塔、风车、棕榈树、热气球、发光路标）
  // =========================================================================
  const spinningWindmills: THREE.Object3D[] = [];
  const floatingBalloons: { obj: THREE.Object3D; baseY: number; phase: number }[] = [];

  // 7.1 起跑龙门拱（t = 0.0 精确对齐赛道切线和法线）
  {
    const s0 = track.getSampleAt(0.0);
    const gate = props.startGate.clone(true);
    orientToTrackFrame(gate, s0.pos, s0.tangent, s0.up, s0.right);
    gate.position.addScaledVector(s0.up, -0.05);
    worldGroup.add(gate);
  }

  // 7.2 海岸红白大灯塔（位于灯塔大回环弯心海岛上，起跑线一眼就能看见它！）
  {
    const lh = props.lighthouse.clone(true);
    lh.position.set(-108, 2.2, 168);
    lh.scale.setScalar(1.38);
    lh.rotation.y = 0.5;
    worldGroup.add(lh);
  }

  // 7.3 云端浮岛与海岛山丘 4 座转动风车
  const windmillSpots = [
    { pos: new THREE.Vector3(-126, 23.5, -298), scale: 1.45, rotY: 0.45 },
    { pos: new THREE.Vector3(18, 25.5, -312), scale: 1.52, rotY: -0.35 },
    { pos: new THREE.Vector3(162, 17.5, -148), scale: 1.35, rotY: -1.1 },
    { pos: new THREE.Vector3(-254, 4.0, 96), scale: 1.25, rotY: 1.25 },
  ];
  for (const spot of windmillSpots) {
    const wm = props.windmill.clone(true);
    wm.position.copy(spot.pos);
    wm.scale.setScalar(spot.scale);
    wm.rotation.y = spot.rotY;
    wm.traverse((o) => {
      if (o.name.includes('Windmill_Blades')) {
        spinningWindmills.push(o);
      }
    });
    worldGroup.add(wm);
  }

  // 7.4 天空 6 只缓缓起伏飘浮的彩条热气球
  const balloonSpots = [
    new THREE.Vector3(-74, 46, 118),
    new THREE.Vector3(-290, 52, 224),
    new THREE.Vector3(-390, 44, -125),
    new THREE.Vector3(-140, 62, -238),
    new THREE.Vector3(120, 58, -268),
    new THREE.Vector3(82, 42, 46),
  ];
  balloonSpots.forEach((p, i) => {
    const bal = props.balloon.clone(true);
    bal.position.copy(p);
    bal.scale.setScalar(2.05 + (i % 3) * 0.35);
    bal.rotation.y = i * 1.1;
    worldGroup.add(bal);
    floatingBalloons.push({ obj: bal, baseY: p.y, phase: i * 1.35 });
  });

  // 7.5 热带阳光棕榈树群（分布在海滨起跑岛、灯塔岛与海湾半岛，安全避开路面！）
  const rng = new SeededRng(202607);
  const palmClusters: { cx: number; cz: number; baseY: number; count: number; rMin: number; rMax: number }[] = [
    { cx: 18, cz: 35, baseY: 1.8, count: 6, rMin: 6, rMax: 24 },
    { cx: -20, cz: 58, baseY: 1.8, count: 6, rMin: 6, rMax: 22 },
    { cx: -108, cz: 162, baseY: 2.2, count: 9, rMin: 12, rMax: 34 },
    { cx: -252, cz: 102, baseY: 2.0, count: 7, rMin: 10, rMax: 28 },
    { cx: -456, cz: -38, baseY: 1.8, count: 6, rMin: 8, rMax: 24 },
    { cx: -28, cz: -75, baseY: 2.0, count: 5, rMin: 8, rMax: 22 },
  ];
  for (const cl of palmClusters) {
    for (let i = 0; i < cl.count; i++) {
      const a = rng.range(0, Math.PI * 2);
      const r = rng.range(cl.rMin, cl.rMax);
      const px = cl.cx + Math.cos(a) * r;
      const pz = cl.cz + Math.sin(a) * r;
      // 检查是否离赛道太近，保证绝对不穿模插到路上！
      const q = track.querySurface(new THREE.Vector3(px, cl.baseY + 2, pz));
      if (Math.abs(q.lateral) < q.halfWidth + 5.8) continue;

      const palm = props.palmTree.clone(true);
      palm.position.set(px, cl.baseY, pz);
      palm.scale.setScalar(rng.range(1.15, 1.62));
      palm.rotation.y = rng.range(0, Math.PI * 2);
      worldGroup.add(palm);
    }
  }

  // 7.6 急弯外侧高对比发光导流箭牌（稳稳锚定在红白路肩外缘厚底座上，绝不悬空！）
  for (const signDef of track.turnSignTs) {
    const s = track.getSampleAt(signDef.t);
    const sign = props.turnSign.clone(true);
    // 稳稳落在红白路肩台面上（s.halfWidth + 0.62，底座再嵌入 0.12m 严丝合缝）
    const pos = s.pos
      .clone()
      .addScaledVector(s.right, signDef.side * (s.halfWidth + 0.62))
      .addScaledVector(s.up, -0.08);
    // 让牌面正对驶来的车辆（面向 -tangent）
    const faceForward = s.tangent.clone().negate();
    const faceRight = new THREE.Vector3().crossVectors(faceForward, s.up).normalize();
    orientToTrackFrame(sign, pos, faceForward, s.up, faceRight);
    // 根据右弯 / 左弯翻转箭头水平指向
    sign.scale.set(signDef.turnDir === 1 ? -1.12 : 1.12, 1.12, 1.12);
    worldGroup.add(sign);
  }

  return {
    update: (dt: number, elapsed: number) => {
      waterUniforms.uTime.value = elapsed;
      if (scene.fog instanceof THREE.FogExp2) {
        waterUniforms.uFogDensity.value = scene.fog.density;
      }
      boostMat.uniforms.uTime.value = elapsed;

      for (const blades of spinningWindmills) {
        blades.rotation.z += dt * 1.15;
      }
      for (const b of floatingBalloons) {
        b.obj.position.y = b.baseY + Math.sin(elapsed * 0.75 + b.phase) * 2.2;
        b.obj.rotation.y += dt * 0.14;
      }
      for (const ring of shortcutRings) {
        ring.rotation.z += dt * 1.6;
      }
      for (let i = 0; i < foamRings.length; i++) {
        const f = foamRings[i];
        const pulse = 1 + Math.sin(elapsed * 1.8 + i * 0.9) * 0.032;
        f.scale.set(pulse, 1, pulse);
      }
    },
    dispose: () => {
      scene.remove(worldGroup);
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

function orientToTrackFrame(
  obj: THREE.Object3D,
  pos: THREE.Vector3,
  forward: THREE.Vector3,
  up: THREE.Vector3,
  right: THREE.Vector3,
): void {
  // glTF +Z 为前方，+Y 为上方，+X 为左侧（即 -right）
  const left = right.clone().negate();
  const mat = new THREE.Matrix4().makeBasis(left, up, forward);
  obj.position.copy(pos);
  obj.quaternion.setFromRotationMatrix(mat);
}

/** 连续挤出主路面、两侧隆起红白路肩、厚实桥身底托与急弯低矮护栏 */
function buildExtrudedTrackMeshes(
  track: TrackSpline,
  roadTex: THREE.CanvasTexture,
  curbTex: THREE.CanvasTexture,
  register: <T extends { dispose: () => void }>(item: T) => T,
) {
  const N = track.sampleCount;
  const roadPos: number[] = [];
  const roadNrm: number[] = [];
  const roadUv: number[] = [];
  const roadIdx: number[] = [];

  const curbPos: number[] = [];
  const curbNrm: number[] = [];
  const curbUv: number[] = [];
  const curbIdx: number[] = [];

  const deckPos: number[] = [];
  const deckNrm: number[] = [];
  const deckIdx: number[] = [];

  const railPos: number[] = [];
  const railNrm: number[] = [];
  const railIdx: number[] = [];

  const curbW = 1.08;
  const curbLift = 0.06;
  const deckDepth = 1.85;

  // 1. 连续挤出主路面（含闭环首尾无缝连接）
  for (let i = 0; i <= N; i++) {
    const s = track.samples[i % N];
    const vCoord = (i / N) * (track.totalLength / 14);
    const pL = s.pos.clone().addScaledVector(s.right, -s.halfWidth);
    const pR = s.pos.clone().addScaledVector(s.right, s.halfWidth);

    roadPos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    roadNrm.push(s.up.x, s.up.y, s.up.z, s.up.x, s.up.y, s.up.z);
    roadUv.push(0, vCoord, 1, vCoord);

    if (i < N) {
      const base = i * 2;
      // right x tangent = +up，正面朝上绕序为 (pL, pR, pL_next), (pR, pR_next, pL_next)
      roadIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const roadGeo = register(new THREE.BufferGeometry());
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(roadNrm, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2));
  roadGeo.setIndex(roadIdx);
  const roadMat = register(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;

  // 2. 左右两侧连续红白路肩（微隆起倒角条）
  for (const side of [-1, 1] as const) {
    const vertStart = curbPos.length / 3;
    for (let i = 0; i <= N; i++) {
      const s = track.samples[i % N];
      const vCoord = (i / N) * (track.totalLength / 5.5);
      const inner = s.pos
        .clone()
        .addScaledVector(s.right, side * (s.halfWidth - 0.06))
        .addScaledVector(s.up, 0.02);
      const outer = s.pos
        .clone()
        .addScaledVector(s.right, side * (s.halfWidth + curbW))
        .addScaledVector(s.up, curbLift);

      curbPos.push(inner.x, inner.y, inner.z, outer.x, outer.y, outer.z);
      curbNrm.push(s.up.x, s.up.y, s.up.z, s.up.x, s.up.y, s.up.z);
      curbUv.push(0, vCoord, 1, vCoord);

      if (i < N) {
        const b = vertStart + i * 2;
        if (side === 1) {
          curbIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        } else {
          curbIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
      }
    }
  }

  const curbGeo = register(new THREE.BufferGeometry());
  curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbPos, 3));
  curbGeo.setAttribute('normal', new THREE.Float32BufferAttribute(curbNrm, 3));
  curbGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curbUv, 2));
  curbGeo.setIndex(curbIdx);
  const curbMat = register(
    new THREE.MeshStandardMaterial({
      map: curbTex,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );
  const curbMesh = new THREE.Mesh(curbGeo, curbMat);
  curbMesh.castShadow = true;
  curbMesh.receiveShadow = true;

  // 3. 奶油白厚实桥身侧壁与底托（让全赛道具有实体厚重感，绝不是薄纸片！）
  const ringVerts = 4; // 左侧上、左侧下、右侧下、右侧上
  for (let i = 0; i <= N; i++) {
    const s = track.samples[i % N];
    const outerSpan = s.halfWidth + curbW;
    const pLT = s.pos.clone().addScaledVector(s.right, -outerSpan).addScaledVector(s.up, curbLift);
    const pLB = s.pos.clone().addScaledVector(s.right, -(outerSpan - 0.65)).addScaledVector(s.up, -deckDepth);
    const pRB = s.pos.clone().addScaledVector(s.right, outerSpan - 0.65).addScaledVector(s.up, -deckDepth);
    const pRT = s.pos.clone().addScaledVector(s.right, outerSpan).addScaledVector(s.up, curbLift);

    const nL = s.right.clone().negate();
    const nD = s.up.clone().negate();
    const nR = s.right.clone();

    deckPos.push(pLT.x, pLT.y, pLT.z, pLB.x, pLB.y, pLB.z, pRB.x, pRB.y, pRB.z, pRT.x, pRT.y, pRT.z);
    deckNrm.push(nL.x, nL.y, nL.z, nD.x, nD.y, nD.z, nD.x, nD.y, nD.z, nR.x, nR.y, nR.z);

    if (i < N) {
      const b = i * ringVerts;
      const nb = (i + 1) * ringVerts;
      // 左侧裙面（朝外 -right）
      deckIdx.push(b + 0, nb + 0, b + 1, b + 1, nb + 0, nb + 1);
      // 桥底面（朝下 -up）
      deckIdx.push(b + 1, nb + 1, b + 2, b + 2, nb + 1, nb + 2);
      // 右侧裙面（朝外 +right）
      deckIdx.push(b + 2, nb + 2, b + 3, b + 3, nb + 2, nb + 3);
    }
  }

  const deckGeo = register(new THREE.BufferGeometry());
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3));
  deckGeo.setAttribute('normal', new THREE.Float32BufferAttribute(deckNrm, 3));
  deckGeo.setIndex(deckIdx);
  deckGeo.computeVertexNormals();
  const deckMat = register(
    new THREE.MeshStandardMaterial({
      color: '#f9f1e2',
      roughness: 0.48,
      metalness: 0.04,
    }),
  );
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;

  // 4. 高空与急弯处的清亮蓝白低矮安全护栏（跳台入口附近自动留出开口不堵近道！）
  for (const side of [-1, 1] as const) {
    let segOpen = false;
    let prevBase = -1;
    for (let i = 0; i <= N; i++) {
      const s = track.samples[i % N];
      const inShortcutEntrance = side === 1 && s.t > 0.335 && s.t < 0.375;
      const inShortcutExit = side === 1 && s.t > 0.485 && s.t < 0.525;
      const needRail =
        !inShortcutEntrance &&
        !inShortcutExit &&
        (s.pos.y > 7.5 || s.isSharpTurn || Math.abs(s.curvature) > 0.032);

      if (!needRail) {
        segOpen = false;
        prevBase = -1;
        continue;
      }

      const outerSpan = s.halfWidth + curbW + 0.05;
      const bot = s.pos.clone().addScaledVector(s.right, side * outerSpan).addScaledVector(s.up, curbLift);
      const top = bot.clone().addScaledVector(s.up, 0.78);
      const nrm = s.right.clone().multiplyScalar(-side);

      const curBase = railPos.length / 3;
      railPos.push(bot.x, bot.y, bot.z, top.x, top.y, top.z);
      railNrm.push(nrm.x, nrm.y, nrm.z, nrm.x, nrm.y, nrm.z);

      if (segOpen && prevBase >= 0) {
        railIdx.push(prevBase, curBase, prevBase + 1, prevBase + 1, curBase, curBase + 1);
        railIdx.push(prevBase, prevBase + 1, curBase, prevBase + 1, curBase + 1, curBase);
      }
      segOpen = true;
      prevBase = curBase;
    }
  }

  const railGeo = register(new THREE.BufferGeometry());
  railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
  railGeo.setAttribute('normal', new THREE.Float32BufferAttribute(railNrm, 3));
  railGeo.setIndex(railIdx);
  const railMat = register(
    new THREE.MeshStandardMaterial({
      color: '#46c4ff',
      emissive: '#1e8cff',
      emissiveIntensity: 0.28,
      roughness: 0.3,
      metalness: 0.15,
    }),
  );
  const railMesh = new THREE.Mesh(railGeo, railMat);
  railMesh.castShadow = true;

  return { roadMesh, curbMesh, deckMesh, railMesh };
}

/** 贴合样条曲面的赛道贴花条带（用于起跑格纹线） */
function buildTrackOverlayStrip(
  track: TrackSpline,
  centerT: number,
  lengthMeters: number,
  widthRatio: number,
  tex: THREE.CanvasTexture,
  register: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Mesh {
  const segs = 10;
  const dtSpan = lengthMeters / track.totalLength;
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const t = centerT - dtSpan * 0.5 + dtSpan * f;
    const s = track.getSampleAt(t);
    const hw = s.halfWidth * widthRatio;
    const pL = s.pos.clone().addScaledVector(s.right, -hw).addScaledVector(s.up, 0.045);
    const pR = s.pos.clone().addScaledVector(s.right, hw).addScaledVector(s.up, 0.045);
    pos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    nrm.push(s.up.x, s.up.y, s.up.z, s.up.x, s.up.y, s.up.z);
    uv.push(0, f, 1, f);
    if (i < segs) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = register(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = register(
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

/** 高架路段圆润桥墩柱（奶油白 + 珊瑚红环饰） */
function buildBridgePillars(
  parent: THREE.Group,
  track: TrackSpline,
  register: <T extends { dispose: () => void }>(item: T) => T,
): void {
  const matBody = register(new THREE.MeshStandardMaterial({ color: '#f6ede0', roughness: 0.5 }));
  const matRing = register(new THREE.MeshStandardMaterial({ color: '#ff6f7d', roughness: 0.36 }));
  const cylGeo = register(new THREE.CylinderGeometry(1.15, 1.48, 1, 16));
  const ringGeo = register(new THREE.TorusGeometry(1.32, 0.22, 10, 20));
  ringGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < track.sampleCount; i += 14) {
    const s = track.samples[i];
    if (s.pos.y < 5.0) continue;
    const h = s.pos.y + 5.5;
    const pillar = new THREE.Mesh(cylGeo, matBody);
    pillar.scale.set(1, h, 1);
    pillar.position.set(s.pos.x, s.pos.y - 1.75 - h * 0.5, s.pos.z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    parent.add(pillar);

    const ring = new THREE.Mesh(ringGeo, matRing);
    ring.position.set(s.pos.x, s.pos.y - 2.35, s.pos.z);
    parent.add(ring);
  }
}

/** 彩虹流动脉冲加速带 Shader 材质（HDR > 1.08 仅让箭纹轻柔发光） */
function createBoostPadShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        float xDist = abs(uv.x - 0.5) * 2.0;
        // 向前推进的 V 型霓虹彩虹波纹
        float chev = fract((uv.y * 3.4 - uTime * 3.6) - xDist * 0.58);
        float band = smoothstep(0.08, 0.24, chev) * (1.0 - smoothstep(0.46, 0.64, chev));

        float hue = fract(uv.y * 0.85 - uTime * 0.8);
        vec3 c1 = vec3(0.18, 0.92, 1.0);
        vec3 c2 = vec3(1.0, 0.86, 0.22);
        vec3 c3 = vec3(1.0, 0.34, 0.68);
        vec3 rainbow = hue < 0.5 ? mix(c1, c2, hue * 2.0) : mix(c2, c3, (hue - 0.5) * 2.0);

        vec3 baseCol = vec3(0.08, 0.18, 0.42);
        float border = smoothstep(0.84, 0.96, xDist);
        vec3 finalCol = mix(baseCol, rainbow * 1.75, band);
        finalCol = mix(finalCol, vec3(1.38, 1.42, 1.55), border * 0.88);

        float edgeFade = smoothstep(0.0, 0.08, uv.y) * (1.0 - smoothstep(0.92, 1.0, uv.y));
        gl_FragColor = vec4(finalCol, 0.94 * edgeFade);
      }
    `,
  });
}

function buildBoostPadMesh(
  track: TrackSpline,
  centerT: number,
  lateralNorm: number,
  lengthMeters: number,
  widthMeters: number,
  mat: THREE.ShaderMaterial,
  register: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Mesh {
  const segs = 12;
  const dtSpan = lengthMeters / track.totalLength;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const t = centerT - dtSpan * 0.5 + dtSpan * f;
    const s = track.getSampleAt(t);
    const latCenter = lateralNorm * (s.halfWidth - widthMeters * 0.55);
    const hw = widthMeters * 0.5;
    const pL = s.pos.clone().addScaledVector(s.right, latCenter - hw).addScaledVector(s.up, 0.075);
    const pR = s.pos.clone().addScaledVector(s.right, latCenter + hw).addScaledVector(s.up, 0.075);
    pos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    uv.push(0, f, 1, f);
    if (i < segs) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = register(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return new THREE.Mesh(geo, mat);
}

/** 高风险高收益跳台木桥 + 发光起跳加速带 + 海湾空中穿过星环 */
function buildShortcutStructure(
  parent: THREE.Group,
  track: TrackSpline,
  woodTex: THREE.CanvasTexture,
  boostMat: THREE.ShaderMaterial,
  register: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Object3D[] {
  const sc = track.shortcut;
  const segs = 28;
  const hw = sc.width * 0.5;
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = sc.curve.getPointAt(u);
    const t = sc.curve.getTangentAt(u).normalize();
    const r = new THREE.Vector3().crossVectors(t, WORLD_UP).normalize();
    const up = new THREE.Vector3().crossVectors(r, t).normalize();

    const pL = p.clone().addScaledVector(r, -hw);
    const pR = p.clone().addScaledVector(r, hw);
    pos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    nrm.push(up.x, up.y, up.z, up.x, up.y, up.z);
    uv.push(0, u * 4, 1, u * 4);
    if (i < segs) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const rampGeo = register(new THREE.BufferGeometry());
  rampGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rampGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  rampGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  rampGeo.setIndex(idx);
  const rampMat = register(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, side: THREE.DoubleSide }));
  const rampMesh = new THREE.Mesh(rampGeo, rampMat);
  rampMesh.castShadow = true;
  rampMesh.receiveShadow = true;
  parent.add(rampMesh);

  // 跳台下方的木桩支撑架（直插海底，稳重扎实）
  const postGeo = register(new THREE.CylinderGeometry(0.32, 0.42, 1, 12));
  const postMat = register(new THREE.MeshStandardMaterial({ color: '#9c6030', roughness: 0.72 }));
  for (const u of [0.35, 0.65, 0.94]) {
    const p = sc.curve.getPointAt(u);
    const t = sc.curve.getTangentAt(u).normalize();
    const r = new THREE.Vector3().crossVectors(t, WORLD_UP).normalize();
    const h = p.y + 4.5;
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.scale.set(1, h, 1);
      const q = p.clone().addScaledVector(r, side * (hw - 0.35));
      post.position.set(q.x, p.y - h * 0.5, q.z);
      post.castShadow = true;
      parent.add(post);
    }
  }

  // 跳台末段彩虹冲刺起跳带（一眼看清起跳点）
  const lipPos: number[] = [];
  const lipUv: number[] = [];
  const lipIdx: number[] = [];
  for (let i = 0; i <= 6; i++) {
    const u = 0.68 + (i / 6) * 0.31;
    const p = sc.curve.getPointAt(u);
    const t = sc.curve.getTangentAt(u).normalize();
    const r = new THREE.Vector3().crossVectors(t, WORLD_UP).normalize();
    const up = new THREE.Vector3().crossVectors(r, t).normalize();
    const pL = p.clone().addScaledVector(r, -(hw - 0.55)).addScaledVector(up, 0.08);
    const pR = p.clone().addScaledVector(r, hw - 0.55).addScaledVector(up, 0.08);
    lipPos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    lipUv.push(0, i / 6, 1, i / 6);
    if (i < 6) {
      const b = i * 2;
      lipIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const lipGeo = register(new THREE.BufferGeometry());
  lipGeo.setAttribute('position', new THREE.Float32BufferAttribute(lipPos, 3));
  lipGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lipUv, 2));
  lipGeo.setIndex(lipIdx);
  parent.add(new THREE.Mesh(lipGeo, boostMat));

  // 海湾飞跃轨迹上的两道发光星光穿过光环（视觉引导落点 + 超爽穿过感！）
  const ringGeo = register(new THREE.TorusGeometry(4.4, 0.34, 14, 36));
  const ringMat = register(
    new THREE.MeshStandardMaterial({
      color: '#ffe04d',
      emissive: '#ffb822',
      emissiveIntensity: 1.4,
      roughness: 0.22,
      metalness: 0.25,
    }),
  );
  const rings: THREE.Object3D[] = [];
  const flightDir = new THREE.Vector3().subVectors(sc.landingPos, sc.launchPos);
  const flightFlat = new THREE.Vector3(flightDir.x, 0, flightDir.z).normalize();
  for (const frac of [0.32, 0.64]) {
    const rp = new THREE.Vector3().lerpVectors(sc.launchPos, sc.landingPos, frac);
    rp.y += Math.sin(frac * Math.PI) * 9.5 + 3.5;
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(rp);
    ring.lookAt(rp.clone().add(flightFlat));
    parent.add(ring);
    rings.push(ring);
  }
  return rings;
}

/** 阳光圆润海岛群（奶黄沙滩 + 翡翠草丘 + 海岸白沫环）+ 空中浮岛 + 卡比蓬松云海 */
function buildIslandsAndClouds(
  parent: THREE.Group,
  track: TrackSpline,
  register: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Object3D[] {
  const matSand = register(new THREE.MeshStandardMaterial({ color: '#f3cf7c', roughness: 0.88 }));
  const matGrass = register(new THREE.MeshStandardMaterial({ color: '#2eb856', roughness: 0.78 }));
  const matGrassLight = register(new THREE.MeshStandardMaterial({ color: '#47cd59', roughness: 0.74 }));
  const matRock = register(new THREE.MeshStandardMaterial({ color: '#c4ad8d', roughness: 0.82 }));
  const matCloud = register(
    new THREE.MeshStandardMaterial({
      color: '#fbfcff',
      emissive: '#89b8ff',
      emissiveIntensity: 0.08,
      roughness: 0.82,
    }),
  );
  const matFoam = register(
    new THREE.MeshBasicMaterial({
      color: '#e8fbff',
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    }),
  );

  const foamRings: THREE.Object3D[] = [];

  // 1. 阳光海岛基盘（严格压平顶面至 y = 1.98m，永远比最低路面 y = 3.6m 低 1.62m，绝对零草地穿模！）
  const islands = [
    { x: 0, z: 32, r: 58 }, // 起跑海滨主岛
    { x: -108, z: 168, r: 66 }, // 红白灯塔主岛
    { x: -242, z: 102, r: 56 }, // 风车海湾岛
    { x: -468, z: -38, r: 54 }, // 西海湾度假小岛
    { x: -292, z: -206, r: 62 }, // 攀升起坡山岛
    { x: 142, z: 45, r: 52 }, // 远景东海岛
    { x: -120, z: 365, r: 74 }, // 远景南灯塔背景岛
  ];

  const sandCylGeo = register(new THREE.CylinderGeometry(0.95, 1.15, 5.2, 32));
  const grassPlateauGeo = register(new THREE.CylinderGeometry(0.84, 0.90, 0.68, 32));
  const grassDomeGeo = register(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52));
  const foamRingGeo = register(new THREE.RingGeometry(1.03, 1.18, 36));
  foamRingGeo.rotateX(-Math.PI / 2);

  for (const isl of islands) {
    // 暖金沙滩台地（顶面 y = 1.55）
    const sand = new THREE.Mesh(sandCylGeo, matSand);
    sand.scale.set(isl.r, 1, isl.r * 0.92);
    sand.position.set(isl.x, -1.05, isl.z);
    sand.receiveShadow = true;
    parent.add(sand);

    // 翡翠草坪平顶台地（顶面严格 y = 1.98，与路面底托完美承接、绝不向上穿出路面！）
    const grass = new THREE.Mesh(grassPlateauGeo, matGrass);
    grass.scale.set(isl.r * 0.92, 1, isl.r * 0.84);
    grass.position.set(isl.x, 1.64, isl.z);
    grass.receiveShadow = true;
    parent.add(grass);

    // 海岸线呼吸白沫环
    const foam = new THREE.Mesh(foamRingGeo, matFoam);
    foam.scale.set(isl.r, 1, isl.r * 0.92);
    foam.position.set(isl.x, 0.24, isl.z);
    parent.add(foam);
    foamRings.push(foam);
  }

  // 2. 弯心与远景青翠小山丘（严格避开所有赛道至少 3.5m 余量，增加画面纵深与剪影层次）
  const hillSpots = [
    { x: -108, z: 158, rx: 24, ry: 11, rz: 22 }, // 灯塔岛绿山丘
    { x: -232, z: 96, rx: 18, ry: 8.5, rz: 16 },
    { x: -486, z: -26, rx: 24, ry: 13, rz: 22 },
    { x: 152, z: 54, rx: 26, ry: 15, rz: 22 },
    { x: -135, z: 376, rx: 36, ry: 22, rz: 30 },
    { x: 34, z: 42, rx: 14, ry: 6.2, rz: 16 }, // 起跑右侧椰林小丘
    { x: -34, z: 56, rx: 13, ry: 5.8, rz: 15 }, // 起跑左侧小丘
  ];
  for (const h of hillSpots) {
    const q = track.querySurface(new THREE.Vector3(h.x, 4, h.z));
    if (Math.abs(q.lateral) < q.halfWidth + Math.max(h.rx, h.rz) + 3.5) continue;
    const hill = new THREE.Mesh(grassDomeGeo, matGrassLight);
    hill.scale.set(h.rx, h.ry, h.rz);
    hill.position.set(h.x, 1.8, h.z);
    hill.castShadow = true;
    hill.receiveShadow = true;
    parent.add(hill);
  }

  // 3. 空中奇境浮空花岛（围绕云端风车平台与急发夹弯，打造童话空岛奇观！）
  const floatIslands = [
    { x: -126, y: 23.5, z: -298, r: 22 },
    { x: 18, y: 25.5, z: -312, r: 24 },
    { x: 162, y: 17.5, z: -148, r: 19 },
    { x: -45, y: 34.0, z: -206, r: 15 },
    { x: 110, y: 31.0, z: -348, r: 20 },
  ];
  const floatConeGeo = register(new THREE.ConeGeometry(1, 1.35, 18));
  floatConeGeo.rotateX(Math.PI);
  for (const fi of floatIslands) {
    // 倒锥岩石岛底 + 圆润翡翠草盖
    const rock = new THREE.Mesh(floatConeGeo, matRock);
    rock.scale.set(fi.r, fi.r * 0.85, fi.r);
    rock.position.set(fi.x, fi.y - fi.r * 0.56, fi.z);
    rock.castShadow = true;
    parent.add(rock);

    const cap = new THREE.Mesh(grassDomeGeo, matGrassLight);
    cap.scale.set(fi.r * 1.04, 4.2, fi.r * 1.04);
    cap.position.set(fi.x, fi.y - 0.4, fi.z);
    cap.receiveShadow = true;
    parent.add(cap);
  }

  // 4. 卡比风圆滚滚蓬松云朵群（点缀天际线与空中赛道下方，打造天空纵深感）
  const cloudSphereGeo = register(new THREE.SphereGeometry(1, 16, 12));
  const rng = new SeededRng(8842);
  for (let i = 0; i < 34; i++) {
    const cloud = new THREE.Group();
    const puffs = 4 + (i % 3);
    for (let k = 0; k < puffs; k++) {
      const s = rng.range(5.5, 11.5);
      const puff = new THREE.Mesh(cloudSphereGeo, matCloud);
      puff.scale.set(s * 1.25, s * 0.72, s);
      puff.position.set((k - puffs * 0.5) * 6.5, rng.range(-1.4, 2.2), rng.range(-3.2, 3.2));
      cloud.add(puff);
    }
    const ang = (i / 34) * Math.PI * 2;
    const dist = i < 12 ? rng.range(240, 380) : rng.range(430, 680);
    const cy = i < 12 ? rng.range(22, 48) : rng.range(54, 125);
    const cx = -110 + Math.cos(ang) * dist;
    const cz = -20 + Math.sin(ang) * dist;
    // 避开赛道正上方近距离防遮挡视线
    const q = track.querySurface(new THREE.Vector3(cx, cy, cz));
    if (Math.abs(q.lateral) < q.halfWidth + 24 && Math.abs(cy - q.surfaceY) < 22) {
      cloud.position.set(cx, cy + 32, cz);
    } else {
      cloud.position.set(cx, cy, cz);
    }
    parent.add(cloud);
  }

  return foamRings;
}
