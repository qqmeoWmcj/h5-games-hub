import * as THREE from 'three';
import type { HeroId, MemeHat, PlatformBox } from '../types';
import type { AssetLoader } from '../entities/AssetLoader';
import type { PixelVFXSystem } from '../vfx/PixelVFXSystem';
import type { NintendoAudio } from '../audio/NintendoAudio';

export interface GrassPatch {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  bend: number;
  rustledCooldown: number;
}

export interface CrateProp {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  alive: boolean;
  boxId: string;
}

export interface SpringProp {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  power: number;
  bounceAnim: number;
}

export interface CoinProp {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  collected: boolean;
}

export interface StarProp {
  id: number;
  mesh: THREE.Group;
  pos: THREE.Vector3;
  collected: boolean;
}

export interface CageProp {
  heroId: HeroId;
  name: string;
  mesh: THREE.Group;
  npcMesh: THREE.Group;
  pos: THREE.Vector3;
  freed: boolean;
}

export interface SwitchProp {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  pressed: boolean;
  targetBridgeId: string;
}

export interface VendingProp {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  available: boolean;
}

export interface MemePickupProp {
  kind: 'wild_frogmilk' | 'lychee_hood' | 'gentleman_hat';
  mesh: THREE.Group;
  pos: THREE.Vector3;
  collected: boolean;
}

export interface BreakableWall {
  mesh: THREE.Mesh;
  boxId: string;
  pos: THREE.Vector3;
  hp: number;
  broken: boolean;
}

export interface CampNpc {
  heroId: HeroId;
  name: string;
  rigRoot: THREE.Group;
  spinner1KB: THREE.Object3D | null;
  pos: THREE.Vector3;
  bubbleSprite: THREE.Sprite | null;
  cheerTimer: number;
}

export interface BeachBallState {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  goalPos: THREE.Vector3;
  goalCooldown: number;
  scoredOnce: boolean;
}

interface DebrisPiece {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  floorY: number;
  life: number;
  maxLife: number;
  active: boolean;
}

const CAMP_LINES: Record<string, string> = {
  naitun: '1KB加载中…去海边踢奶酪球！',
  naigou: '汪! 按Z狂笑大家会一起跳~',
  naiji: '咯! 区3能用塞满嘴吞贩卖机!',
};

function makeBubbleTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 104;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Cream speech pill with cocoa border + tail
  ctx.fillStyle = '#FFFAF0';
  ctx.strokeStyle = '#4A2B16';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 10, 400, 68, 28);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(192, 76);
  ctx.lineTo(210, 96);
  ctx.lineTo(228, 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(194, 72, 32, 8);

  ctx.font = '800 26px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  ctx.fillStyle = '#4A2B16';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 210, 44);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class InteractivePropsManager {
  public grassPatches: GrassPatch[] = [];
  public crates: CrateProp[] = [];
  public springs: SpringProp[] = [];
  public coins: CoinProp[] = [];
  public stars: StarProp[] = [];
  public cages: CageProp[] = [];
  public switches: SwitchProp[] = [];
  public vendings: VendingProp[] = [];
  public memePickups: MemePickupProp[] = [];
  public breakWalls: BreakableWall[] = [];
  public campNpcs: CampNpc[] = [];
  public beachBall: BeachBallState | null = null;
  public bossPortalPos = new THREE.Vector3(0, 6.2, -52);
  public bossPortalMesh: THREE.Group | null = null;

  private debrisPool: DebrisPiece[] = [];
  private readonly tmpVec = new THREE.Vector3();

  constructor(
    private worldGroup: THREE.Group,
    _assets: AssetLoader,
    private vfx: PixelVFXSystem,
    private audio: NintendoAudio,
  ) {
    // Fixed-pool 48 physical break debris chunks (zero runtime GC allocation)
    const debGeo = new THREE.BoxGeometry(0.28, 0.16, 0.24);
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: '#C68247', roughness: 0.78 });
      const mesh = new THREE.Mesh(debGeo, mat);
      mesh.visible = false;
      mesh.castShadow = true;
      this.worldGroup.add(mesh);
      this.debrisPool.push({
        mesh,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        floorY: 0,
        life: 0,
        maxLife: 1.1,
        active: false,
      });
    }
  }

  public cheerCamp(): void {
    for (const npc of this.campNpcs) {
      npc.cheerTimer = 0.95;
    }
  }

  public kickBallFromProjectile(projPos: THREE.Vector3, projVel: THREE.Vector3): boolean {
    const b = this.beachBall;
    if (!b) return false;
    const dist = Math.hypot(projPos.x - b.pos.x, projPos.z - b.pos.z);
    if (dist < 1.35 && Math.abs(projPos.y - (b.pos.y + 0.85)) < 1.25) {
      const len = Math.max(0.1, Math.hypot(projVel.x, projVel.z));
      b.vel.x += (projVel.x / len) * 11.5;
      b.vel.z += (projVel.z / len) * 11.5;
      b.vel.y = Math.max(b.vel.y, 6.2);
      this.audio.playSfx('land', 1.25, 0.75);
      this.vfx.spawnBurst('star', b.pos.x, b.pos.y + 0.9, b.pos.z, 6, 3.2, 0.65);
      return true;
    }
    return false;
  }

  private spawnDebris(x: number, y: number, z: number, count: number, colorHex: string, floorY: number): void {
    let spawned = 0;
    for (const d of this.debrisPool) {
      if (d.active) continue;
      d.active = true;
      d.life = 0;
      d.maxLife = 0.85 + Math.random() * 0.45;
      d.floorY = floorY;
      (d.mesh.material as THREE.MeshStandardMaterial).color.set(colorHex);
      d.mesh.position.set(
        x + (Math.random() - 0.5) * 0.6,
        y + 0.35 + Math.random() * 0.55,
        z + (Math.random() - 0.5) * 0.6,
      );
      d.vel.set((Math.random() - 0.5) * 8.5, 4.2 + Math.random() * 5.2, (Math.random() - 0.5) * 8.5);
      d.rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
      d.mesh.scale.setScalar(0.85 + Math.random() * 0.45);
      d.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  public updateAndInteract(
    playerPos: THREE.Vector3,
    playerVel: THREE.Vector3,
    isPoundingImpact: boolean,
    isDashing: boolean,
    isInhaling: boolean,
    playerYaw: number,
    platforms: PlatformBox[],
    dt: number,
    elapsed: number,
    callbacks: {
      onCoin: () => void;
      onStar: (id: number) => void;
      onRescue: (heroId: HeroId, name: string) => void;
      onSwallowVending: () => void;
      onPickupFrogMilk: () => void;
      onPickupMemeHat: (hat: MemeHat) => void;
      onSwitchBridge: (bridgeId: string) => void;
      onEnterBossPortal: () => void;
      onSpringBounce: (power: number) => void;
      onSwitchHeroPreview: (heroId: HeroId) => void;
      onGoalScored?: (firstTime: boolean) => void;
    },
  ): void {
    // 0. Pooled physical debris chunks
    for (const d of this.debrisPool) {
      if (!d.active) continue;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        d.mesh.visible = false;
        continue;
      }
      d.vel.y -= 26 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      if (d.mesh.position.y < d.floorY + 0.08) {
        d.mesh.position.y = d.floorY + 0.08;
        d.vel.y = Math.abs(d.vel.y) * 0.45;
        d.vel.x *= 0.72;
        d.vel.z *= 0.72;
      }
      const shrink = 1 - Math.max(0, (d.life - d.maxLife * 0.55) / (d.maxLife * 0.45));
      d.mesh.scale.setScalar(Math.max(0.01, shrink));
    }

    // 1. Legacy Grass Patches (if any)
    for (const g of this.grassPatches) {
      g.rustledCooldown = Math.max(0, g.rustledCooldown - dt);
      const d = Math.hypot(playerPos.x - g.pos.x, playerPos.z - g.pos.z);
      if (d < 1.15 && Math.abs(playerPos.y - g.pos.y) < 1.2) {
        g.bend = THREE.MathUtils.lerp(g.bend, 0.52, 0.35);
        if (g.rustledCooldown <= 0 && Math.hypot(playerVel.x, playerVel.z) > 1.5) {
          g.rustledCooldown = 0.45;
          this.audio.playSfx('grass_rustle', 1.0, 0.42);
        }
      } else {
        g.bend = THREE.MathUtils.lerp(g.bend, Math.sin(elapsed * 2.2 + g.pos.x) * 0.08, 0.1);
      }
      g.mesh.rotation.z = g.bend;
    }

    // 2. Interactive Beach Ball Soccer Minigame!
    if (this.beachBall) {
      const b = this.beachBall;
      b.goalCooldown = Math.max(0, b.goalCooldown - dt);
      const dxB = b.pos.x - playerPos.x;
      const dzB = b.pos.z - playerPos.z;
      const distB = Math.hypot(dxB, dzB);
      if (distB < 1.32 && Math.abs(playerPos.y - b.pos.y) < 1.6) {
        const nx = dxB / Math.max(0.05, distB);
        const nz = dzB / Math.max(0.05, distB);
        const pSpd = Math.hypot(playerVel.x, playerVel.z);
        const kick = Math.max(7.2, pSpd * 1.45) * (isDashing ? 1.45 : 1.0);
        b.vel.x = nx * kick;
        b.vel.z = nz * kick;
        b.vel.y = Math.max(b.vel.y, isPoundingImpact ? 10.5 : isDashing ? 7.0 : 4.2);
        this.audio.playSfx('land', 1.28, 0.72);
        this.vfx.spawnBurst('smoke', b.pos.x, b.pos.y + 0.3, b.pos.z, 4, 2.2, 0.45);
      }

      b.vel.y -= 24 * dt;
      b.pos.addScaledVector(b.vel, dt);
      if (b.pos.y < 0) {
        b.pos.y = 0;
        if (b.vel.y < -1.8) b.vel.y = Math.abs(b.vel.y) * 0.68;
        else b.vel.y = 0;
        b.vel.x *= Math.exp(-1.55 * dt);
        b.vel.z *= Math.exp(-1.55 * dt);
      } else {
        b.vel.x *= Math.exp(-0.35 * dt);
        b.vel.z *= Math.exp(-0.35 * dt);
      }

      // Check Rainbow Goal BEFORE clamping walls
      const dGoal = Math.hypot(b.pos.x - b.goalPos.x, b.pos.z - b.goalPos.z);
      if (dGoal < 1.95 && b.pos.y < 2.2 && b.goalCooldown <= 0) {
        b.goalCooldown = 3.2;
        const first = !b.scoredOnce;
        b.scoredOnce = true;
        this.cheerCamp();
        this.audio.playSfx('victory_fanfare', 1.0, 0.9, true);
        this.vfx.spawnBurst('star', b.goalPos.x, 1.5, b.goalPos.z, 24, 7.5, 0.95, 1.6);
        this.vfx.spawnBurst('fire', b.goalPos.x, 1.3, b.goalPos.z, 12, 5.5, 0.85, 1.5);
        this.vfx.spawnWord('DUANG!', b.goalPos.x, 2.2, b.goalPos.z, 3.0);
        callbacks.onGoalScored?.(first);
        // Reset ball gently back toward center beach bounce
        b.pos.set(-1.2, 2.8, 11.8);
        b.vel.set(-1.5, 4.5, 0);
      } else {
        // Keep inside Zone 1 beach arena boundaries
        if (b.pos.x < -9.4) { b.pos.x = -9.4; b.vel.x = Math.abs(b.vel.x) * 0.72; }
        if (b.pos.x > 9.4) { b.pos.x = 9.4; b.vel.x = -Math.abs(b.vel.x) * 0.72; }
        if (b.pos.z < -4.2) { b.pos.z = -4.2; b.vel.z = Math.abs(b.vel.z) * 0.72; }
        if (b.pos.z > 14.6) { b.pos.z = 14.6; b.vel.z = -Math.abs(b.vel.z) * 0.72; }
      }

      b.mesh.position.copy(b.pos);
      const rollSpdXZ = Math.hypot(b.vel.x, b.vel.z);
      if (rollSpdXZ > 0.05) {
        this.tmpVec.set(b.vel.z, 0, -b.vel.x).normalize();
        b.mesh.rotateOnWorldAxis(this.tmpVec, (rollSpdXZ * dt) / 0.82);
      }
    }

    // 3. Breakable Crates
    for (const c of this.crates) {
      if (!c.alive) continue;
      const distXZ = Math.hypot(playerPos.x - c.pos.x, playerPos.z - c.pos.z);
      const hitByPound = isPoundingImpact && distXZ < 2.2 && Math.abs(playerPos.y - c.pos.y) < 1.8;
      const hitByDash = isDashing && distXZ < 1.25 && Math.abs(playerPos.y - c.pos.y) < 1.2;
      if (hitByPound || hitByDash) {
        this.breakCrate(c, platforms);
        callbacks.onCoin();
      }
    }

    // 4. Spring Mushrooms
    for (const sp of this.springs) {
      sp.bounceAnim = Math.max(0, sp.bounceAnim - dt * 4);
      const sScale = 1 + Math.sin(sp.bounceAnim * Math.PI) * 0.25;
      sp.mesh.scale.set(1 / Math.sqrt(sScale), sScale, 1 / Math.sqrt(sScale));
      if (
        Math.hypot(playerPos.x - sp.pos.x, playerPos.z - sp.pos.z) < 1.15 &&
        Math.abs(playerPos.y - (sp.pos.y + 0.6)) < 0.7 &&
        playerVel.y <= 1.0
      ) {
        sp.bounceAnim = 1.0;
        callbacks.onSpringBounce(sp.power);
        this.vfx.spawnRing(sp.pos.x, sp.pos.y + 0.55, sp.pos.z, 2.8, '#FF5C7C');
        this.audio.playSfx('spring', 1.0, 0.9);
      }
    }

    // 5. Coins
    for (const coin of this.coins) {
      if (coin.collected) continue;
      coin.mesh.rotation.y += dt * 3.0;
      coin.mesh.position.y = coin.pos.y + Math.sin(elapsed * 3.2 + coin.pos.x) * 0.1;
      if (playerPos.distanceTo(coin.pos) < 1.2) {
        coin.collected = true;
        coin.mesh.visible = false;
        this.audio.playCoin();
        this.vfx.spawnBurst('spark', coin.pos.x, coin.pos.y + 0.3, coin.pos.z, 6, 3.2, 0.55, 1.4);
        callbacks.onCoin();
      }
    }

    // 6. Golden Energy Stars
    for (const st of this.stars) {
      if (st.collected) continue;
      st.mesh.rotation.y += dt * 1.8;
      st.mesh.position.y = st.pos.y + Math.sin(elapsed * 2.5 + st.id) * 0.16;
      if (playerPos.distanceTo(st.pos) < 1.45) {
        st.collected = true;
        st.mesh.visible = false;
        this.audio.playSfx('star', 1.0, 1.0, true);
        this.vfx.spawnBurst('star', st.pos.x, st.pos.y + 0.4, st.pos.z, 18, 6.0, 0.95, 1.6);
        this.vfx.spawnRing(st.pos.x, st.pos.y, st.pos.z, 4.8, '#FFD638');
        callbacks.onStar(st.id);
      }
    }

    // 7. Star Cages (Rescuing Naishu / Naidan / Naikang!)
    for (const cg of this.cages) {
      cg.npcMesh.position.y = cg.pos.y + 0.08 + (cg.freed ? Math.abs(Math.sin(elapsed * 6.0)) * 0.35 : 0);
      cg.npcMesh.rotation.y += dt * (cg.freed ? 2.6 : 0.6);
      if (!cg.freed && playerPos.distanceTo(cg.pos) < 2.2 && (isPoundingImpact || isDashing || playerPos.distanceTo(cg.pos) < 1.35)) {
        cg.freed = true;
        cg.mesh.visible = false;
        this.audio.playSfx('star', 1.1, 0.95, true);
        this.vfx.spawnBurst('star', cg.pos.x, cg.pos.y + 0.9, cg.pos.z, 16, 5.5, 0.9, 1.5);
        this.vfx.spawnWord('DUANG!', cg.pos.x, cg.pos.y + 1.0, cg.pos.z);
        callbacks.onRescue(cg.heroId, cg.name);
      }
    }

    // 8. Ground-Pound Star Switches
    for (const sw of this.switches) {
      if (!sw.pressed && isPoundingImpact && Math.hypot(playerPos.x - sw.pos.x, playerPos.z - sw.pos.z) < 1.85 && Math.abs(playerPos.y - sw.pos.y) < 1.45) {
        sw.pressed = true;
        sw.mesh.position.y -= 0.16;
        (sw.mesh.material as THREE.MeshStandardMaterial).color.set('#3CF58A');
        this.audio.playSfx('transform', 1.1, 0.95, true);
        this.vfx.spawnRing(sw.pos.x, sw.pos.y + 0.1, sw.pos.z, 5.2, '#4AFFA0');
        callbacks.onSwitchBridge(sw.targetBridgeId);
      }
    }

    // 9. Mouthful Vending Machine Swallow
    for (const vm of this.vendings) {
      if (!vm.available) continue;
      if (isInhaling) {
        const dx = vm.pos.x - playerPos.x;
        const dz = vm.pos.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        const dot = (dx / Math.max(0.01, dist)) * Math.sin(playerYaw) + (dz / Math.max(0.01, dist)) * Math.cos(playerYaw);
        if (dist < 4.5 && dot > 0.38) {
          vm.mesh.position.lerp(playerPos, 0.16);
          if (dist < 1.45) {
            vm.available = false;
            vm.mesh.visible = false;
            callbacks.onSwallowVending();
          }
        }
      }
    }

    // 10. Meme Pickups
    for (const mp of this.memePickups) {
      if (mp.collected) continue;
      mp.mesh.rotation.y += dt * 1.9;
      mp.mesh.position.y = mp.pos.y + Math.sin(elapsed * 2.8) * 0.12;
      if (playerPos.distanceTo(mp.pos) < 1.3) {
        mp.collected = true;
        mp.mesh.visible = false;
        this.vfx.spawnBurst('star', mp.pos.x, mp.pos.y + 0.5, mp.pos.z, 12, 4.2, 0.75, 1.4);
        if (mp.kind === 'wild_frogmilk') callbacks.onPickupFrogMilk();
        else if (mp.kind === 'lychee_hood') callbacks.onPickupMemeHat('lychee');
        else callbacks.onPickupMemeHat('gentleman');
      }
    }

    // 11. Camp Nai-Family Mascots + Diegetic World Speech Bubbles
    for (const npc of this.campNpcs) {
      if (!npc.bubbleSprite) {
        const line = CAMP_LINES[npc.heroId] || '欢迎来到阳光奶酪湾!';
        const sprMat = new THREE.SpriteMaterial({
          map: makeBubbleTexture(line),
          transparent: true,
          depthTest: false,
          opacity: 0,
        });
        const spr = new THREE.Sprite(sprMat);
        spr.position.set(0, 1.55, 0);
        spr.scale.set(2.4, 0.6, 1);
        spr.renderOrder = 22;
        npc.rigRoot.add(spr);
        npc.bubbleSprite = spr;
      }

      if (npc.spinner1KB) npc.spinner1KB.rotation.z += dt * 4.2;
      npc.cheerTimer = Math.max(0, npc.cheerTimer - dt);
      const hop = npc.cheerTimer > 0
        ? Math.abs(Math.sin(elapsed * 12 + npc.pos.x)) * 0.42
        : Math.abs(Math.sin(elapsed * 3.5 + npc.pos.x)) * 0.11;
      npc.rigRoot.position.y = npc.pos.y + hop;
      npc.rigRoot.lookAt(playerPos.x, npc.rigRoot.position.y, playerPos.z);

      const dNpc = playerPos.distanceTo(npc.pos);
      const wantShow = dNpc < 4.8 || npc.cheerTimer > 0;
      const mat = npc.bubbleSprite.material as THREE.SpriteMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, wantShow ? 1 : 0, 1 - Math.exp(-10 * dt));
      const popSc = wantShow ? 1.0 : 0.72;
      npc.bubbleSprite.scale.lerp(new THREE.Vector3(2.4 * popSc, 0.6 * popSc, 1), 0.18);
    }

    // 12. Boss Arena Portal
    if (this.bossPortalMesh) {
      this.bossPortalMesh.rotation.y += dt * 1.4;
      if (playerPos.distanceTo(this.bossPortalPos) < 1.85) {
        callbacks.onEnterBossPortal();
      }
    }
  }

  public breakCrate(c: CrateProp, platforms: PlatformBox[]): void {
    if (!c.alive) return;
    c.alive = false;
    c.mesh.visible = false;
    const p = platforms.find((it) => it.id === c.boxId);
    if (p) p.active = false;
    this.audio.playSfx('crate_break', 1.0, 0.9);
    this.vfx.spawnBurst('smoke', c.pos.x, c.pos.y + 0.45, c.pos.z, 8, 4.5, 0.75);
    this.vfx.spawnBurst('spark', c.pos.x, c.pos.y + 0.5, c.pos.z, 6, 3.8, 0.6);
    this.spawnDebris(c.pos.x, c.pos.y, c.pos.z, 10, '#C8844A', c.pos.y);
  }

  public damageBreakWall(wall: BreakableWall, platforms: PlatformBox[], dmg: number): boolean {
    if (wall.broken) return false;
    wall.hp -= dmg;
    this.vfx.spawnBurst('smoke', wall.pos.x, wall.pos.y + 1.0, wall.pos.z, 10, 5.2, 0.95);
    this.spawnDebris(wall.pos.x, wall.pos.y, wall.pos.z, 5, '#A96D45', 1.5);
    if (wall.hp <= 0) {
      wall.broken = true;
      wall.mesh.visible = false;
      const p = platforms.find((it) => it.id === wall.boxId);
      if (p) p.active = false;
      this.audio.playSfx('boss_slam', 1.15, 0.9, true);
      this.vfx.spawnBurst('star', wall.pos.x, wall.pos.y + 1.2, wall.pos.z, 16, 6.2, 1.0, 1.5);
      this.vfx.spawnWord('KO!', wall.pos.x, wall.pos.y + 1.2, wall.pos.z);
      this.spawnDebris(wall.pos.x, wall.pos.y, wall.pos.z, 14, '#8F5B39', 1.5);
      return true;
    }
    return false;
  }

  public clearAllMeshes(): void {
    this.grassPatches.length = 0;
    this.crates.length = 0;
    this.springs.length = 0;
    this.coins.length = 0;
    this.stars.length = 0;
    this.cages.length = 0;
    this.switches.length = 0;
    this.vendings.length = 0;
    this.memePickups.length = 0;
    this.breakWalls.length = 0;
    this.campNpcs.length = 0;
  }
}
