import * as THREE from 'three';
import { buildPixelAtlas, type PixelAtlasBundle, type PixelSpriteKind } from './PixelAtlasGen';

interface PixelParticle {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  vel: THREE.Vector3;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
  gravity: number;
  row: number;
  active: boolean;
}

interface ShockRing {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  age: number;
  life: number;
  maxScale: number;
  active: boolean;
}

interface WordPopup {
  sprite: THREE.Sprite;
  velY: number;
  age: number;
  life: number;
  active: boolean;
}

const ROW_MAP: Record<PixelSpriteKind, number> = {
  smoke: 0,
  star: 1,
  fire: 2,
  bubble: 3,
  spark: 4,
  ring: 5,
  slash: 6,
};

/**
 * AAA 5-Beat Pixel VFX System (Zero-alloc pooled particles + NaN-safe custom GLSL shaders):
 * - Crisp NearestFilter animated pixel sprites
 * - Custom GLSL Kirby funnel inhale vortex
 * - Custom GLSL 3D Pixel Galaxy Orb + Fault-line ground shockwaves + Comic word popups
 */
export class PixelVFXSystem {
  public readonly atlas: PixelAtlasBundle;
  private particles: PixelParticle[] = [];
  private rings: ShockRing[] = [];
  private popups: WordPopup[] = [];
  private sharedQuad = new THREE.PlaneGeometry(1, 1);
  private sharedRingGeo = new THREE.RingGeometry(0.65, 1.0, 24);

  // Reusable GLSL Inhale Funnel attached externally by caller
  public readonly inhaleFunnel: THREE.Mesh;
  private inhaleUniforms = { uTime: { value: 0 }, uStrength: { value: 0 } };

  // Reusable 3D Pixel Galaxy Orb for Boss Phase 3
  public readonly galaxyOrb: THREE.Group;
  private galaxyOrbMat: THREE.ShaderMaterial;

  constructor(private parent: THREE.Group) {
    this.atlas = buildPixelAtlas();

    // 1. Pre-allocate 140 pixel sprite particles
    for (let i = 0; i < 140; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTex: { value: this.atlas.sheetTex },
          uFrame: { value: 0 },
          uRow: { value: 0 },
          uAlpha: { value: 1 },
          uBoost: { value: 1.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            // Billboard camera-facing quad around instance center
            vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float sx = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
            float sy = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
            mv.xy += position.xy * vec2(sx, sy);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uTex;
          uniform float uFrame;
          uniform float uRow;
          uniform float uAlpha;
          uniform float uBoost;
          varying vec2 vUv;
          void main() {
            float cols = 8.0;
            float rows = 7.0;
            // UV (0,0) bottom-left; row 0 is top of canvas
            vec2 uv = vec2((uFrame + vUv.x) / cols, (rows - 1.0 - uRow + vUv.y) / rows);
            vec4 c = texture2D(uTex, uv);
            if (c.a < 0.08) discard;
            gl_FragColor = vec4(c.rgb * uBoost, c.a * uAlpha);
          }
        `,
      });
      const mesh = new THREE.Mesh(this.sharedQuad, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.parent.add(mesh);
      this.particles.push({
        mesh, mat, vel: new THREE.Vector3(), age: 0, life: 0.4,
        startScale: 0.5, endScale: 0.2, gravity: 0, row: 0, active: false,
      });
    }

    // 2. Pre-allocate 18 pixel ground shockwave rings
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color('#FFE24A') },
          uAlpha: { value: 1 },
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uAlpha;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float a = atan(p.y, p.x);
            float seg = step(0.15, fract((a / 6.28318 + uTime * 0.5) * 16.0));
            gl_FragColor = vec4(uColor * 1.45, uAlpha * (0.45 + 0.55 * seg));
          }
        `,
      });
      const mesh = new THREE.Mesh(this.sharedRingGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.parent.add(mesh);
      this.rings.push({ mesh, mat, age: 0, life: 0.45, maxScale: 4, active: false });
    }

    // 3. Pre-allocate 10 comic word popups
    const fallbackTex = this.atlas.wordTextures.values().next().value!;
    for (let i = 0; i < 10; i++) {
      const smat = new THREE.SpriteMaterial({ map: fallbackTex, transparent: true, depthTest: false });
      const sprite = new THREE.Sprite(smat);
      sprite.visible = false;
      sprite.renderOrder = 30;
      this.parent.add(sprite);
      this.popups.push({ sprite, velY: 2.2, age: 0, life: 0.85, active: false });
    }

    // 4. Kirby GLSL Spiral Inhale Funnel
    const funnelGeo = new THREE.ConeGeometry(1.5, 4.2, 24, 1, true);
    funnelGeo.translate(0, -2.1, 0);
    funnelGeo.rotateX(Math.PI / 2); // Tip at origin, flares forward +Z
    const funnelMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: this.inhaleUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          float qU = floor(vUv.x * 24.0) / 24.0;
          float qV = floor(vUv.y * 18.0) / 18.0;
          float spiral = sin(qU * 25.1327 + qV * 12.0 + uTime * 18.0);
          float streak = smoothstep(0.1, 0.7, spiral);
          float fade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
          vec3 col = mix(vec3(0.45, 0.90, 1.0), vec3(1.0, 0.98, 0.72), streak);
          gl_FragColor = vec4(col * 1.25, streak * fade * 0.72 * uStrength);
        }
      `,
    });
    this.inhaleFunnel = new THREE.Mesh(funnelGeo, funnelMat);
    this.inhaleFunnel.visible = false;
    this.parent.add(this.inhaleFunnel);

    // 5. Boss Phase 3 Pixel Galaxy Orb
    this.galaxyOrb = new THREE.Group();
    this.galaxyOrbMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal + vec3(1e-5));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vec2 q = floor(vUv * 24.0) / 24.0;
          float swirl = sin((q.x * 8.0 + uTime * 2.5) + cos(q.y * 8.0 - uTime * 2.0));
          float stars = step(0.86, fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453));
          vec3 base = mix(vec3(0.18, 0.08, 0.45), vec3(0.62, 0.25, 0.95), swirl * 0.5 + 0.5);
          vec3 col = mix(base, vec3(1.0, 0.92, 0.45) * 1.8, stars);
          float rim = pow(max(0.0001, 1.0 - abs(vNormal.z)), 2.0);
          col += vec3(0.4, 0.85, 1.0) * rim * 1.4;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const orbCore = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 16), this.galaxyOrbMat);
    const orbRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.10, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#FF9CF9' }),
    );
    orbRing.rotation.x = Math.PI * 0.36;
    this.galaxyOrb.add(orbCore, orbRing);
    this.galaxyOrb.visible = false;
    this.parent.add(this.galaxyOrb);
  }

  public spawnSprite(
    kind: PixelSpriteKind,
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    startScale: number, endScale: number,
    life = 0.45, gravity = 0, boost = 1.15,
  ): void {
    const p = this.particles.find((it) => !it.active);
    if (!p) return;
    p.active = true;
    p.age = 0;
    p.life = life;
    p.startScale = startScale;
    p.endScale = endScale;
    p.gravity = gravity;
    p.row = ROW_MAP[kind];
    p.vel.set(vx, vy, vz);
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(startScale);
    p.mat.uniforms.uRow.value = p.row;
    p.mat.uniforms.uFrame.value = 0;
    p.mat.uniforms.uAlpha.value = 1;
    p.mat.uniforms.uBoost.value = boost;
    p.mesh.visible = true;
  }

  public spawnBurst(kind: PixelSpriteKind, x: number, y: number, z: number, count: number, speed = 5.0, scale = 0.72, boost = 1.35): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (i % 2) * 0.25;
      const spd = speed * (0.65 + (i % 3) * 0.22);
      this.spawnSprite(
        kind, x, y, z,
        Math.cos(ang) * spd, 2.2 + (i % 4) * 1.1, Math.sin(ang) * spd,
        scale, scale * 0.35, 0.42 + (i % 3) * 0.08, -12, boost,
      );
    }
  }

  public spawnRing(x: number, y: number, z: number, maxScale = 4.2, color = '#FFE24A', life = 0.42): void {
    const r = this.rings.find((it) => !it.active);
    if (!r) return;
    r.active = true;
    r.age = 0;
    r.life = life;
    r.maxScale = maxScale;
    r.mesh.position.set(x, y + 0.05, z);
    r.mesh.scale.setScalar(0.35);
    r.mat.uniforms.uColor.value.set(color);
    r.mat.uniforms.uAlpha.value = 1;
    r.mesh.visible = true;
  }

  public spawnWord(text: string, x: number, y: number, z: number, scale = 2.6): void {
    const tex = this.atlas.wordTextures.get(text);
    const pop = this.popups.find((it) => !it.active);
    if (!tex || !pop) return;
    pop.active = true;
    pop.age = 0;
    pop.life = 0.95;
    pop.velY = 2.3;
    pop.sprite.material.map = tex;
    pop.sprite.material.opacity = 1;
    pop.sprite.position.set(x, y + 1.4, z);
    pop.sprite.scale.set(scale, scale * 0.38, 1);
    pop.sprite.visible = true;
  }

  public update(dt: number, elapsed: number, inhaleActive: boolean, playerPos: THREE.Vector3, playerYaw: number): void {
    this.inhaleUniforms.uTime.value = elapsed;
    this.inhaleUniforms.uStrength.value = THREE.MathUtils.lerp(
      this.inhaleUniforms.uStrength.value,
      inhaleActive ? 1.0 : 0.0,
      0.24,
    );
    this.inhaleFunnel.visible = this.inhaleUniforms.uStrength.value > 0.04;
    if (this.inhaleFunnel.visible) {
      this.inhaleFunnel.position.set(
        playerPos.x + Math.sin(playerYaw) * 0.52,
        playerPos.y + 0.62,
        playerPos.z + Math.cos(playerYaw) * 0.52,
      );
      this.inhaleFunnel.rotation.y = playerYaw;
    }

    if (this.galaxyOrb.visible) {
      this.galaxyOrbMat.uniforms.uTime.value = elapsed;
      this.galaxyOrb.rotation.y += dt * 1.4;
    }

    for (const p of this.particles) {
      if (!p.active) continue;
      p.age += dt;
      const t = Math.min(1, p.age / p.life);
      if (t >= 1) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, t);
      p.mesh.scale.setScalar(sc);
      p.mat.uniforms.uFrame.value = Math.min(7, Math.floor(t * 8));
      p.mat.uniforms.uAlpha.value = 1 - t * t;
    }

    for (const r of this.rings) {
      if (!r.active) continue;
      r.age += dt;
      const t = Math.min(1, r.age / r.life);
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const easeOut = 1 - (1 - t) * (1 - t);
      r.mesh.scale.setScalar(THREE.MathUtils.lerp(0.4, r.maxScale, easeOut));
      r.mat.uniforms.uAlpha.value = 1 - t;
      r.mat.uniforms.uTime.value = elapsed;
    }

    for (const pop of this.popups) {
      if (!pop.active) continue;
      pop.age += dt;
      const t = Math.min(1, pop.age / pop.life);
      if (t >= 1) {
        pop.active = false;
        pop.sprite.visible = false;
        continue;
      }
      pop.sprite.position.y += pop.velY * (1 - t) * dt;
      // Snappy back-out pop scale
      const popScale = t < 0.16 ? THREE.MathUtils.lerp(0.4, 1.15, t / 0.16) : 1.0;
      const base = 2.6 * popScale;
      pop.sprite.scale.set(base, base * 0.38, 1);
      pop.sprite.material.opacity = t > 0.65 ? (1 - t) / 0.35 : 1;
    }
  }
}
