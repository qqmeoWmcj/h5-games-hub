import * as THREE from 'three';
import type { CopyAbility } from '../types';
import { applyToonRimAndFlash, type AssetLoader } from './AssetLoader';
import type { PixelVFXSystem } from '../vfx/PixelVFXSystem';
import type { NintendoAudio } from '../audio/NintendoAudio';

export interface EnemyUnit {
  id: string;
  ability: Exclude<CopyAbility, 'none' | 'vending'>;
  mesh: THREE.Group;
  home: THREE.Vector3;
  pos: THREE.Vector3;
  hp: number;
  alive: boolean;
  beingInhaled: boolean;
  flashTimer: number;
  patrolRadius: number;
  setHitFlash: (v: number) => void;
}

export class EnemyManager {
  public enemies: EnemyUnit[] = [];

  constructor(
    private worldGroup: THREE.Group,
    private assets: AssetLoader,
    private vfx: PixelVFXSystem,
    private audio: NintendoAudio,
  ) {
    this.spawnInitial();
  }

  public spawnInitial(): void {
    this.clear();
    const defs: Array<{ id: string; ability: 'fire' | 'bubble' | 'star'; pos: [number, number, number]; radius: number }> = [
      { id: 'e_bubble_1', ability: 'bubble', pos: [-6.5, 1.2, -13.0], radius: 2.0 },
      { id: 'e_bubble_2', ability: 'bubble', pos: [8.0, 2.0, -16.5], radius: 1.8 },
      { id: 'e_fire_1', ability: 'fire', pos: [19.5, 1.5, -18.5], radius: 2.6 },
      { id: 'e_fire_2', ability: 'fire', pos: [21.0, 3.5, -24.0], radius: 2.2 },
      { id: 'e_star_1', ability: 'star', pos: [21.0, 4.0, -31.5], radius: 2.0 },
      { id: 'e_star_2', ability: 'star', pos: [13.0, 6.0, -37.5], radius: 2.4 },
    ];
    for (const d of defs) {
      const file =
        d.ability === 'fire' ? 'enemy_fire_slime.glb' : d.ability === 'bubble' ? 'enemy_bubble_blob.glb' : 'enemy_star_knight.glb';
      const mesh = this.assets.instantiateSimple(file, true);
      const setHitFlash = applyToonRimAndFlash(mesh, '#FFD2A6', 0.35);
      mesh.position.set(...d.pos);
      this.worldGroup.add(mesh);
      this.enemies.push({
        id: d.id,
        ability: d.ability,
        mesh,
        home: new THREE.Vector3(...d.pos),
        pos: new THREE.Vector3(...d.pos),
        hp: d.ability === 'star' ? 3 : 2,
        alive: true,
        beingInhaled: false,
        flashTimer: 0,
        patrolRadius: d.radius,
        setHitFlash,
      });
    }
  }

  public clear(): void {
    for (const e of this.enemies) this.worldGroup.remove(e.mesh);
    this.enemies.length = 0;
  }

  public step(
    playerPos: THREE.Vector3,
    playerYaw: number,
    isInhaling: boolean,
    isDashing: boolean,
    isPounding: boolean,
    playerVy: number,
    dt: number,
    elapsed: number,
    callbacks: {
      onSwallowEnemy: (ability: Exclude<CopyAbility, 'none' | 'vending'>) => void;
      onStompEnemy: () => void;
      onPlayerHit: (kx: number, kz: number) => void;
      onEnemyHit?: (pos: THREE.Vector3, killed: boolean) => void;
    },
  ): void {
    const fx = Math.sin(playerYaw);
    const fz = Math.cos(playerYaw);

    for (let idx = 0; idx < this.enemies.length; idx++) {
      const e = this.enemies[idx];
      if (!e.alive) continue;
      e.flashTimer = Math.max(0, e.flashTimer - dt);
      e.setHitFlash(e.flashTimer > 0 ? Math.min(1, e.flashTimer * 4.2) : 0);

      const dx = e.pos.x - playerPos.x;
      const dz = e.pos.z - playerPos.z;
      const distXZ = Math.hypot(dx, dz);
      const distY = playerPos.y - e.pos.y;

      // 1. Kirby Inhale Pull
      e.beingInhaled = false;
      if (isInhaling && distXZ < 5.0 && Math.abs(distY) < 1.8) {
        const dot = (dx / Math.max(0.01, distXZ)) * fx + (dz / Math.max(0.01, distXZ)) * fz;
        if (dot > 0.34) {
          e.beingInhaled = true;
          e.pos.lerp(playerPos, 1 - Math.exp(-9.5 * dt));
          e.mesh.scale.set(0.75, 1.25, 0.75);
          if (distXZ < 1.05) {
            this.killEnemy(e, true);
            callbacks.onSwallowEnemy(e.ability);
            continue;
          }
        }
      }

      if (!e.beingInhaled) {
        e.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.2);
        const px = e.home.x + Math.sin(elapsed * 1.4 + idx * 1.7) * e.patrolRadius;
        const pz = e.home.z + Math.cos(elapsed * 1.1 + idx * 1.3) * e.patrolRadius;
        e.pos.x = THREE.MathUtils.lerp(e.pos.x, px, dt * 2.2);
        e.pos.z = THREE.MathUtils.lerp(e.pos.z, pz, dt * 2.2);
        e.mesh.rotation.y = Math.atan2(px - e.pos.x, pz - e.pos.z);
      }

      // Sakurai visual-only hit tremble (collider pos untouched!)
      const jitX = e.flashTimer > 0 ? Math.sin(elapsed * 75) * 0.14 : 0;
      e.mesh.position.set(e.pos.x + jitX, e.pos.y + Math.abs(Math.sin(elapsed * 4.5 + idx)) * 0.08, e.pos.z);

      // 2. Player Stomp / Ground Pound / Dash vs Touch Damage (friendly Hurtbox)
      if (distXZ < 1.12 && Math.abs(distY) < 1.2) {
        if (isPounding) {
          this.killEnemy(e, false);
          callbacks.onEnemyHit?.(e.pos, true);
          continue;
        }
        if (distY > 0.28 && playerVy < -0.5) {
          const killed = this.damageEnemy(e, 2, dx, dz);
          callbacks.onStompEnemy();
          callbacks.onEnemyHit?.(e.pos, killed);
          continue;
        }
        if (isDashing) {
          const killed = this.damageEnemy(e, 1, dx, dz);
          callbacks.onEnemyHit?.(e.pos, killed);
          continue;
        }
        if (!e.beingInhaled && e.flashTimer <= 0) {
          callbacks.onPlayerHit(-dx / Math.max(0.1, distXZ), -dz / Math.max(0.1, distXZ));
        }
      }
    }
  }

  public damageEnemy(e: EnemyUnit, dmg: number, kx: number, kz: number): boolean {
    if (!e.alive) return false;
    e.hp -= dmg;
    e.flashTimer = 0.26;
    const len = Math.max(0.1, Math.hypot(kx, kz));
    e.pos.x += (kx / len) * 1.1;
    e.pos.z += (kz / len) * 1.1;
    this.vfx.spawnBurst('star', e.pos.x, e.pos.y + 0.5, e.pos.z, 7, 4.0, 0.65, 1.35);
    this.audio.playSfx('slap_hit', 1.0, 0.85);
    if (e.hp <= 0) {
      this.killEnemy(e, false);
      return true;
    }
    return false;
  }

  private killEnemy(e: EnemyUnit, swallowed: boolean): void {
    e.alive = false;
    e.mesh.visible = false;
    if (!swallowed) {
      this.vfx.spawnBurst('smoke', e.pos.x, e.pos.y + 0.45, e.pos.z, 10, 4.8, 0.8);
      this.vfx.spawnWord('啪!', e.pos.x, e.pos.y + 0.5, e.pos.z, 2.2);
    }
  }
}
