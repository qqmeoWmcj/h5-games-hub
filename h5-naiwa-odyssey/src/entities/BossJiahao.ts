import * as THREE from 'three';
import type { AssetLoader, LoadedBossRig } from './AssetLoader';
import type { PixelVFXSystem } from '../vfx/PixelVFXSystem';
import type { NintendoAudio } from '../audio/NintendoAudio';
import type { CameraDirector } from '../core/CameraDirector';
import type { Engine } from '../core/Engine';

export interface PokerProjectile {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  isGoldCard: boolean;
  reflected: boolean;
  age: number;
  active: boolean;
}

export interface ShockWaveHazard {
  pos: THREE.Vector3;
  radius: number;
  maxRadius: number;
  speed: number;
  mesh: THREE.Mesh;
  hitPlayer: boolean;
  active: boolean;
}

export type BossState = 'dormant' | 'intro' | 'p1_cards' | 'p2_milk_dash' | 'p3_galaxy' | 'stunned' | 'defeat_anim' | 'defeated';

/**
 * Zone 5 Arena Boss: 「雷霆嘉豪王」 (Thunder Jiahao King)
 * 2.0 升级：独立披风与四肢关节摆动 + 受击高频视觉抖动 & 纯白闪光 + 光学冲击波 + 眩晕头顶旋转 3 金星
 */
export class BossJiahao {
  private rig: LoadedBossRig;
  private milkBottle: THREE.Group;
  private telegraphRing: THREE.Mesh;
  private stunStarsGroup: THREE.Group;
  private bossShadow: THREE.Mesh;
  public readonly pos = new THREE.Vector3(0, 6.0, -70);
  public readonly maxHp = 18;
  public hp = 18;
  public phase: 1 | 2 | 3 = 1;
  public state: BossState = 'dormant';
  public active = false;

  public cards: PokerProjectile[] = [];
  public waves: ShockWaveHazard[] = [];

  private stateTimer = 0;
  private dashVel = new THREE.Vector3();
  private flyGlassesVel = new THREE.Vector3(2.5, 9.5, 4.5);
  private sunglassesDetached = false;
  private hitFlash = 0;

  constructor(
    private worldGroup: THREE.Group,
    private assets: AssetLoader,
    private vfx: PixelVFXSystem,
    private audio: NintendoAudio,
    private camera: CameraDirector,
    private engine: Engine,
    private arenaCenter: THREE.Vector3,
    private pillars: Array<{ pos: THREE.Vector3; intact: boolean; mesh: THREE.Object3D }>,
  ) {
    this.rig = this.assets.instantiateBossJiahao();
    this.rig.root.position.copy(this.pos);
    this.rig.root.visible = false;
    this.worldGroup.add(this.rig.root);

    this.milkBottle = this.assets.instantiateSimple('prop_dogmilk.glb', false);
    this.milkBottle.position.set(1.1, 1.35, 0.3);
    this.milkBottle.scale.setScalar(1.1);
    this.milkBottle.visible = false;
    this.rig.root.add(this.milkBottle);

    this.telegraphRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.65, 32),
      new THREE.MeshBasicMaterial({ color: '#FF3864', side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
    );
    this.telegraphRing.rotation.x = -Math.PI / 2;
    this.telegraphRing.visible = false;
    this.worldGroup.add(this.telegraphRing);

    // Pre-allocated 3 orbiting dizzy stars when stunned
    this.stunStarsGroup = new THREE.Group();
    this.stunStarsGroup.position.set(0, 2.55, 0);
    this.stunStarsGroup.visible = false;
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const st = this.assets.instantiateSimple('prop_golden_star.glb', false);
      st.scale.setScalar(0.45);
      st.position.set(Math.cos(ang) * 0.72, 0, Math.sin(ang) * 0.72);
      this.stunStarsGroup.add(st);
    }
    this.rig.root.add(this.stunStarsGroup);

    const shGeo = new THREE.CircleGeometry(0.92, 24);
    shGeo.rotateX(-Math.PI / 2);
    this.bossShadow = new THREE.Mesh(
      shGeo,
      new THREE.MeshBasicMaterial({ color: '#181C30', transparent: true, opacity: 0.45, depthWrite: false }),
    );
    this.bossShadow.visible = false;
    this.worldGroup.add(this.bossShadow);
  }

  public startFight(playerHasFrogMilk: boolean): void {
    this.reset();
    this.active = true;
    this.rig.root.visible = true;
    this.state = 'intro';
    this.stateTimer = 1.9;
    this.audio.playBgm('boss_jiahao');
    this.audio.playVoice('jiahao_intro', 1.0);
    this.vfx.spawnWord('验牌!', this.pos.x, this.pos.y + 2.4, this.pos.z, 3.0);
    if (playerHasFrogMilk) {
      setTimeout(() => this.vfx.spawnWord('不烧心!', this.pos.x, this.pos.y + 2.7, this.pos.z, 2.8), 750);
    }
    this.camera.playCinematic(
      new THREE.Vector3(this.pos.x + 2.5, this.pos.y + 3.2, this.pos.z + 6.8),
      new THREE.Vector3(this.pos.x, this.pos.y + 1.4, this.pos.z),
      1.6,
    );
  }

  public forcePhase(targetPhase: 1 | 2 | 3): void {
    if (!this.active) {
      this.active = true;
      this.rig.root.visible = true;
      this.audio.playBgm('boss_jiahao');
    }
    this.phase = targetPhase;
    this.hp = targetPhase === 1 ? 18 : targetPhase === 2 ? 12 : 6;
    this.enterPhaseState(targetPhase);
  }

  public reset(): void {
    this.hp = this.maxHp;
    this.phase = 1;
    this.state = 'dormant';
    this.active = false;
    this.hitFlash = 0;
    this.rig.setHitFlash(0);
    this.pos.set(0, 6.0, -70);
    this.rig.root.position.copy(this.pos);
    this.rig.root.rotation.set(0, 0, 0);
    this.rig.root.scale.setScalar(1);
    this.rig.root.visible = false;
    this.milkBottle.visible = false;
    this.vfx.galaxyOrb.visible = false;
    this.telegraphRing.visible = false;
    this.stunStarsGroup.visible = false;
    this.bossShadow.visible = false;
    if (this.rig.sunglasses) {
      this.rig.sunglasses.visible = true;
      this.rig.sunglasses.position.set(0, 0, 0);
      this.rig.sunglasses.rotation.set(0, 0, 0);
    }
    if (this.rig.pompadour) this.rig.pompadour.visible = true;
    if (this.rig.afro) this.rig.afro.visible = false;
    this.sunglassesDetached = false;
    for (const c of this.cards) this.worldGroup.remove(c.mesh);
    this.cards.length = 0;
    for (const w of this.waves) this.worldGroup.remove(w.mesh);
    this.waves.length = 0;
    for (const p of this.pillars) {
      p.intact = true;
      p.mesh.visible = true;
    }
  }

  private enterPhaseState(p: 1 | 2 | 3): void {
    this.milkBottle.visible = false;
    this.vfx.galaxyOrb.visible = false;
    this.telegraphRing.visible = false;
    this.stunStarsGroup.visible = false;
    if (p === 1) {
      this.state = 'p1_cards';
      this.stateTimer = 1.1;
    } else if (p === 2) {
      this.state = 'p2_milk_dash';
      this.stateTimer = 1.4;
      this.milkBottle.visible = true;
      this.audio.playVoice('jiahao_milk', 1.0);
      this.vfx.spawnWord('不烧心!', this.pos.x, this.pos.y + 2.4, this.pos.z, 3.0);
    } else {
      this.state = 'p3_galaxy';
      this.stateTimer = 1.3;
      this.vfx.galaxyOrb.visible = true;
      this.audio.playVoice('jiahao_galaxy', 1.0);
      this.vfx.spawnWord('你已急哭!', this.pos.x, this.pos.y + 2.5, this.pos.z, 3.2);
    }
  }

  public takeDamage(dmg: number, isCounter = false): boolean {
    if (!this.active || this.state === 'defeat_anim' || this.state === 'defeated') return false;
    const realDmg = isCounter ? Math.max(dmg, 3) : dmg;
    this.hp = Math.max(0, this.hp - realDmg);
    this.hitFlash = 0.28;

    // Sakurai graded Hitstop: 2F (0.033s) light hit vs 6F (0.100s) heavy counter + Optical Shockwave!
    this.engine.triggerHitStop(isCounter ? 0.10 : 0.033);
    if (isCounter) {
      const impactPos = new THREE.Vector3(this.pos.x, this.pos.y + 1.3, this.pos.z);
      this.engine.triggerImpactOptical(impactPos, 0.9, 0.009, 0.14);
    }
    this.camera.addTrauma(isCounter ? 0.65 : 0.28);
    this.camera.punch(isCounter ? 1.5 : 0.55);
    this.audio.playSfx(isCounter ? 'parry_duang' : 'slap_hit', 1.0, 0.95, true);
    this.vfx.spawnBurst('star', this.pos.x, this.pos.y + 1.4, this.pos.z, isCounter ? 18 : 8, 5.5, 0.95, 1.5);
    if (isCounter) this.vfx.spawnWord('验牌成功!', this.pos.x, this.pos.y + 2.3, this.pos.z, 3.0);

    if (this.hp <= 0) {
      this.triggerDefeat();
      return true;
    }

    const nextPhase: 1 | 2 | 3 = this.hp > 12 ? 1 : this.hp > 6 ? 2 : 3;
    if (nextPhase !== this.phase) {
      this.phase = nextPhase;
      this.engine.triggerImpactOptical(new THREE.Vector3(this.pos.x, this.pos.y + 1.4, this.pos.z), 0.75, 0.007, 0.12);
      this.enterPhaseState(nextPhase);
    }
    return false;
  }

  public triggerDefeat(): void {
    this.hp = 0;
    this.state = 'defeat_anim';
    this.stateTimer = 2.4;
    this.milkBottle.visible = false;
    this.vfx.galaxyOrb.visible = false;
    this.telegraphRing.visible = false;
    this.stunStarsGroup.visible = false;
    for (const c of this.cards) this.worldGroup.remove(c.mesh);
    this.cards.length = 0;

    // 0.24x Slow-mo + Optical Blast + Sunglasses fly off + Pompadour -> Afro!
    this.engine.setSlowMotion(0.24, 1.2);
    this.engine.triggerImpactOptical(new THREE.Vector3(this.pos.x, this.pos.y + 1.6, this.pos.z), 1.0, 0.015, 0.22);
    this.camera.playCinematic(
      new THREE.Vector3(this.pos.x, this.pos.y + 2.3, this.pos.z + 5.2),
      new THREE.Vector3(this.pos.x, this.pos.y + 1.6, this.pos.z),
      2.3,
    );
    this.sunglassesDetached = true;
    if (this.rig.pompadour) this.rig.pompadour.visible = false;
    if (this.rig.afro) this.rig.afro.visible = true;
    this.audio.playSfx('boss_slam', 0.9, 1.0, true);
    this.audio.playVoice('jiahao_defeat', 1.0);
    this.vfx.spawnBurst('fire', this.pos.x, this.pos.y + 2.1, this.pos.z, 18, 5.5, 1.0, 1.6);
    this.vfx.spawnBurst('star', this.pos.x, this.pos.y + 1.4, this.pos.z, 22, 7.2, 0.95, 1.5);
    this.vfx.spawnWord('KO!', this.pos.x, this.pos.y + 2.8, this.pos.z, 3.4);
  }

  /** Keeps Boss hit flash & visual tremble alive during Hitstop frames! */
  public updateHitStopVisual(dt: number, elapsed: number): void {
    if (!this.active) return;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.rig.setHitFlash(this.hitFlash > 0 ? Math.min(1, this.hitFlash * 4.2) : 0);
    const jit = this.hitFlash > 0 ? Math.sin(elapsed * 85) * 0.16 : 0;
    this.rig.root.position.x = this.pos.x + jit;
  }

  public step(
    playerPos: THREE.Vector3,
    isInhaling: boolean,
    isParry: boolean,
    playerYaw: number,
    dt: number,
    elapsed: number,
    callbacks: {
      onPlayerDamaged: (kx: number, kz: number) => void;
      onDefeatFinished: (starDropPos: THREE.Vector3) => void;
    },
  ): void {
    if (!this.active || this.state === 'defeated') return;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.rig.setHitFlash(this.hitFlash > 0 ? Math.min(1, this.hitFlash * 4.2) : 0);

    const toPlayer = new THREE.Vector3(playerPos.x - this.pos.x, 0, playerPos.z - this.pos.z);
    const distP = Math.max(0.01, toPlayer.length());

    if (this.state === 'defeat_anim') {
      this.stateTimer -= dt;
      if (this.sunglassesDetached && this.rig.sunglasses) {
        this.rig.sunglasses.position.addScaledVector(this.flyGlassesVel, dt);
        this.flyGlassesVel.y -= 18 * dt;
        this.rig.sunglasses.rotation.z += dt * 12;
        this.rig.sunglasses.rotation.x += dt * 8;
      }
      this.rig.root.rotation.y += dt * 1.8;
      if (this.stateTimer <= 0) {
        this.state = 'defeated';
        this.rig.root.visible = false;
        this.bossShadow.visible = false;
        callbacks.onDefeatFinished(new THREE.Vector3(this.pos.x, 6.4, this.pos.z));
      }
      return;
    }

    this.stateTimer -= dt;
    let isDashingNow = false;
    let isWindupNow = false;

    if (this.state === 'intro') {
      this.rig.root.lookAt(playerPos.x, this.pos.y, playerPos.z);
      if (this.stateTimer <= 0) this.enterPhaseState(1);
    } else if (this.state === 'p1_cards') {
      this.rig.root.lookAt(playerPos.x, this.pos.y, playerPos.z);
      if (this.stateTimer <= 0) {
        this.throwPokerFan(playerPos);
        this.stateTimer = 2.4;
      }
    } else if (this.state === 'p2_milk_dash') {
      if (this.stateTimer > 0.7) {
        isWindupNow = true;
        this.milkBottle.visible = true;
        this.rig.root.lookAt(playerPos.x, this.pos.y, playerPos.z);
        this.telegraphRing.visible = true;
        const pulse = 1.0 + Math.sin(elapsed * 22) * 0.18;
        this.telegraphRing.scale.setScalar(pulse);
        this.telegraphRing.position.set(this.pos.x, 6.08, this.pos.z);
        this.dashVel.copy(toPlayer).normalize().multiplyScalar(17.5);
      } else if (this.stateTimer > -1.0) {
        isDashingNow = true;
        this.milkBottle.visible = false;
        this.telegraphRing.visible = false;
        this.pos.addScaledVector(this.dashVel, dt);
        this.vfx.spawnSprite('fire', this.pos.x, this.pos.y + 0.5, this.pos.z, 0, 1.5, 0, 0.9, 0.2, 0.3, 0, 1.5);

        for (const pil of this.pillars) {
          if (pil.intact && Math.hypot(this.pos.x - pil.pos.x, this.pos.z - pil.pos.z) < 1.85) {
            pil.intact = false;
            pil.mesh.visible = false;
            this.state = 'stunned';
            this.stateTimer = 3.2;
            this.stunStarsGroup.visible = true;
            this.engine.triggerHitStop(0.10);
            this.engine.triggerImpactOptical(new THREE.Vector3(this.pos.x, this.pos.y + 1.4, this.pos.z), 0.95, 0.01, 0.16);
            this.camera.addTrauma(0.58);
            this.audio.playSfx('boss_slam', 1.0, 0.95, true);
            this.vfx.spawnBurst('star', this.pos.x, this.pos.y + 1.8, this.pos.z, 16, 6.0, 0.95, 1.5);
            this.vfx.spawnWord('DUANG!', this.pos.x, this.pos.y + 2.4, this.pos.z, 3.0);
            break;
          }
        }
        if (Math.abs(this.pos.x - this.arenaCenter.x) > 10.5 || Math.abs(this.pos.z - this.arenaCenter.z) > 9.5) {
          this.pos.x = THREE.MathUtils.clamp(this.pos.x, this.arenaCenter.x - 10.2, this.arenaCenter.x + 10.2);
          this.pos.z = THREE.MathUtils.clamp(this.pos.z, this.arenaCenter.z - 9.2, this.arenaCenter.z + 9.2);
          this.stateTimer = 1.3;
        }
      } else {
        this.stateTimer = 1.4;
      }
    } else if (this.state === 'p3_galaxy') {
      this.pos.x = THREE.MathUtils.lerp(this.pos.x, this.arenaCenter.x, dt * 3);
      this.pos.z = THREE.MathUtils.lerp(this.pos.z, this.arenaCenter.z, dt * 3);
      const liftY = 6.0 + Math.abs(Math.sin(elapsed * 2.2)) * 1.4;
      this.pos.y = THREE.MathUtils.lerp(this.pos.y, liftY, dt * 5);
      this.vfx.galaxyOrb.position.set(this.pos.x, this.pos.y + 2.85, this.pos.z);
      this.rig.root.lookAt(playerPos.x, this.pos.y, playerPos.z);
      if (this.stateTimer <= 0) {
        this.spawnGalaxySlam(playerPos);
        this.stateTimer = 3.2;
      }
    } else if (this.state === 'stunned') {
      this.stunStarsGroup.visible = true;
      this.stunStarsGroup.rotation.y += dt * 6.0;
      this.rig.root.rotation.z = Math.sin(elapsed * 18) * 0.14;
      if (this.stateTimer <= 0) {
        this.rig.root.rotation.z = 0;
        this.stunStarsGroup.visible = false;
        this.enterPhaseState(this.phase);
      }
    }

    // Contact hurt player (unless stunned)
    if (this.state !== 'stunned' && distP < 1.55 && Math.abs(playerPos.y - this.pos.y) < 1.8) {
      callbacks.onPlayerDamaged(toPlayer.x / distP, toPlayer.z / distP);
    }

    // Articulated Boss cape + limb animations
    if (this.rig.cape) {
      const capeAmp = isDashingNow ? 0.55 : this.state === 'p3_galaxy' ? 0.42 : 0.16;
      this.rig.cape.rotation.x = this.rig.capeBaseRotX - (isDashingNow ? 0.45 : 0.12) + Math.sin(elapsed * (isDashingNow ? 14 : 6)) * capeAmp;
    }
    for (const lb of this.rig.limbs) {
      const isLeft = lb.name.includes('_L');
      const isArm = lb.name.includes('Arm');
      if (isWindupNow && isArm) {
        lb.node.rotation.x = lb.baseRotX + (isLeft ? -0.4 : -1.35);
      } else if (isDashingNow) {
        lb.node.rotation.x = lb.baseRotX + Math.sin(elapsed * 18) * 0.85 * (isLeft ? 1 : -1) * (isArm ? 1 : -1);
      } else if (this.state === 'p3_galaxy' && isArm) {
        lb.node.rotation.x = lb.baseRotX - 1.2 + Math.sin(elapsed * 5) * 0.18;
      } else {
        lb.node.rotation.x = lb.baseRotX + Math.sin(elapsed * 3.5) * 0.12 * (isLeft ? 1 : -1);
      }
    }

    // Visual hit-tremble & squash
    const jitX = this.hitFlash > 0 ? Math.sin(elapsed * 85) * 0.16 : 0;
    this.rig.root.position.set(this.pos.x + jitX, this.pos.y, this.pos.z);
    const sc = this.hitFlash > 0 ? 1.0 + Math.sin(this.hitFlash * 40) * 0.12 : 1.0;
    this.rig.root.scale.setScalar(sc);

    this.bossShadow.visible = true;
    const bH = Math.max(0, this.pos.y - 6.0);
    this.bossShadow.position.set(this.pos.x, 6.03, this.pos.z);
    this.bossShadow.scale.setScalar(THREE.MathUtils.clamp(1.0 - bH * 0.12, 0.48, 1.0));
    (this.bossShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(0.45 - bH * 0.08, 0.16, 0.45);

    this.stepCards(playerPos, isInhaling, isParry, playerYaw, dt, callbacks.onPlayerDamaged);
    this.stepWaves(playerPos, dt, callbacks.onPlayerDamaged);
  }

  private throwPokerFan(playerPos: THREE.Vector3): void {
    this.audio.playVoice('jiahao_card', 0.95);
    this.vfx.spawnWord('我要验牌!', this.pos.x, this.pos.y + 2.2, this.pos.z, 2.5);
    const baseAng = Math.atan2(playerPos.x - this.pos.x, playerPos.z - this.pos.z);
    for (let i = -1; i <= 1; i++) {
      const ang = baseAng + i * 0.34;
      const isGold = i === 0;
      const mesh = this.assets.instantiateSimple('prop_poker_card.glb', false);
      mesh.position.set(this.pos.x, this.pos.y + 1.1, this.pos.z);
      mesh.scale.setScalar(isGold ? 1.45 : 1.15);
      this.worldGroup.add(mesh);
      this.cards.push({
        mesh,
        pos: mesh.position,
        vel: new THREE.Vector3(Math.sin(ang) * 11.5, 0, Math.cos(ang) * 11.5),
        isGoldCard: isGold,
        reflected: false,
        age: 0,
        active: true,
      });
    }
  }

  private spawnGalaxySlam(playerPos: THREE.Vector3): void {
    this.audio.playSfx('boss_slam', 1.0, 0.95, true);
    this.camera.addTrauma(0.45);
    this.engine.triggerImpactOptical(new THREE.Vector3(this.pos.x, 6.2, this.pos.z), 0.7, 0.006, 0.1);
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.0, 32),
      new THREE.MeshBasicMaterial({ color: '#C86BFF', side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(this.pos.x, 6.08, this.pos.z);
    this.worldGroup.add(ringMesh);
    this.waves.push({
      pos: new THREE.Vector3(this.pos.x, 6.0, this.pos.z),
      radius: 1.0,
      maxRadius: 15.0,
      speed: 7.5,
      mesh: ringMesh,
      hitPlayer: false,
      active: true,
    });

    const ang = Math.atan2(playerPos.x - this.pos.x, playerPos.z - this.pos.z);
    const mesh = this.assets.instantiateSimple('prop_poker_card.glb', false);
    mesh.position.set(this.pos.x, 6.9, this.pos.z);
    mesh.scale.setScalar(1.45);
    this.worldGroup.add(mesh);
    this.cards.push({
      mesh, pos: mesh.position,
      vel: new THREE.Vector3(Math.sin(ang) * 10.5, 0, Math.cos(ang) * 10.5),
      isGoldCard: true, reflected: false, age: 0, active: true,
    });
  }

  private stepCards(
    playerPos: THREE.Vector3,
    isInhaling: boolean,
    isParry: boolean,
    _playerYaw: number,
    dt: number,
    onHurt: (kx: number, kz: number) => void,
  ): void {
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const c = this.cards[i];
      if (!c.active) {
        this.worldGroup.remove(c.mesh);
        this.cards.splice(i, 1);
        continue;
      }
      c.age += dt;
      if (c.age > 4.2) { c.active = false; continue; }
      c.pos.addScaledVector(c.vel, dt);
      c.mesh.rotation.y += dt * 11;

      if (!c.reflected && c.isGoldCard && (isParry || isInhaling)) {
        const d = c.pos.distanceTo(playerPos);
        if (d < (isInhaling ? 4.2 : 2.3)) {
          c.reflected = true;
          const back = new THREE.Vector3(this.pos.x - c.pos.x, 0, this.pos.z - c.pos.z).normalize();
          c.vel.copy(back).multiplyScalar(22);
          this.audio.playSfx('parry_duang', 1.05, 0.95, true);
          this.engine.triggerHitStop(0.055);
          this.engine.triggerImpactOptical(c.pos, 0.65, 0.006, 0.1);
          this.vfx.spawnWord('验牌!', c.pos.x, c.pos.y + 0.8, c.pos.z);
          this.vfx.spawnBurst('star', c.pos.x, c.pos.y, c.pos.z, 10, 4.5, 0.85, 1.5);
          continue;
        }
      }

      if (c.reflected && c.pos.distanceTo(this.pos) < 1.95) {
        c.active = false;
        this.takeDamage(3, true);
      } else if (!c.reflected && c.pos.distanceTo(playerPos) < 1.15) {
        c.active = false;
        const len = Math.max(0.1, Math.hypot(c.vel.x, c.vel.z));
        onHurt(c.vel.x / len, c.vel.z / len);
      }
    }
  }

  private stepWaves(playerPos: THREE.Vector3, dt: number, onHurt: (kx: number, kz: number) => void): void {
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      if (!w.active) {
        this.worldGroup.remove(w.mesh);
        this.waves.splice(i, 1);
        continue;
      }
      w.radius += w.speed * dt;
      w.mesh.scale.setScalar(w.radius);
      (w.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) {
        w.active = false;
        continue;
      }
      if (!w.hitPlayer && playerPos.y < 6.75) {
        const d = Math.hypot(playerPos.x - w.pos.x, playerPos.z - w.pos.z);
        if (Math.abs(d - w.radius) < 0.75) {
          w.hitPlayer = true;
          onHurt((playerPos.x - w.pos.x) / Math.max(0.1, d), (playerPos.z - w.pos.z) / Math.max(0.1, d));
        }
      }
    }
  }
}
