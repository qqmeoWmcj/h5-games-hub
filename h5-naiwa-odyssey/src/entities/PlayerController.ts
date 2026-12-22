import * as THREE from 'three';
import type { CopyAbility, GameEvents, HeroId, InputState, MemeHat, PlatformBox } from '../types';
import { PlatformerPhysics, type PlatformBodyState } from '../physics/PlatformerPhysics';
import { AssetLoader, type LoadedHeroRig } from './AssetLoader';
import type { PixelVFXSystem } from '../vfx/PixelVFXSystem';
import type { NintendoAudio } from '../audio/NintendoAudio';

export interface Projectile {
  mesh: THREE.Object3D;
  vel: THREE.Vector3;
  age: number;
  life: number;
  kind: 'star_spit' | 'fire_ball' | 'bubble_shot' | 'soda_can';
  active: boolean;
}

export class PlayerController {
  public readonly root = new THREE.Group();
  public readonly body: PlatformBodyState;
  private rig: LoadedHeroRig;
  private dropShadow: THREE.Mesh;
  private vendingShell: THREE.Group;

  public heroId: HeroId = 'naiwa';
  public ability: CopyAbility = 'none';
  public memeHat: MemeHat = 'none';
  public hasFrogMilk = false;
  public hasMouthStar = false;
  public hp = 5;
  public maxHp = 5;
  public yaw = 0;

  private hatNodes: Record<'fire' | 'bubble' | 'star' | 'lychee' | 'gentleman', THREE.Group>;
  private physics = new PlatformerPhysics();
  public projectiles: Projectile[] = [];

  private squashScale = new THREE.Vector3(1, 1, 1);
  private invulnTimer = 0;
  private hitFlashTimer = 0;
  private dashTimer = 0;
  private diveActive = false;
  private diveSpinAngle = 0;
  private rollSpeedBoost = 0;
  private actionCooldown = 0;
  private poundState: 'none' | 'windup' | 'diving' | 'recover' = 'none';
  private poundWindup = 0;
  private stepDustTimer = 0;
  private parryFlashTimer = 0;
  private laughTimer = 0;
  private animLimbPhase = 0;
  private poseLeanX = 0;
  public isInhaling = false;
  public invincibilityCheat = false;

  private readonly tmpDir = new THREE.Vector3();

  constructor(
    private assets: AssetLoader,
    private sceneRoot: THREE.Group,
    private vfx: PixelVFXSystem,
    private audio: NintendoAudio,
    private events: GameEvents,
  ) {
    this.body = {
      pos: new THREE.Vector3(0, 0.2, 6),
      vel: new THREE.Vector3(),
      radius: 0.44,
      height: 1.0,
      grounded: false,
      coyoteTimer: 0,
      airJumpsLeft: 1,
      inWater: false,
      waterY: -0.45,
      standingOnId: null,
      groundShadowY: 0,
    };

    this.rig = this.assets.instantiateHero('hero_naiwa.glb');
    this.root.add(this.rig.root);
    this.sceneRoot.add(this.root);

    const shGeo = new THREE.CircleGeometry(0.48, 24);
    shGeo.rotateX(-Math.PI / 2);
    this.dropShadow = new THREE.Mesh(
      shGeo,
      new THREE.MeshBasicMaterial({ color: '#1A2639', transparent: true, opacity: 0.46, depthWrite: false }),
    );
    this.dropShadow.renderOrder = 2;
    this.sceneRoot.add(this.dropShadow);

    this.vendingShell = this.assets.instantiateSimple('prop_vending_machine.glb', true);
    this.vendingShell.scale.setScalar(0.86);
    this.vendingShell.visible = false;
    this.root.add(this.vendingShell);

    this.hatNodes = {
      fire: this.assets.instantiateSimple('hat_firecracker.glb'),
      bubble: this.assets.instantiateSimple('hat_bubble_goggles.glb'),
      star: this.assets.instantiateSimple('hat_star_band.glb'),
      lychee: this.assets.instantiateSimple('prop_lychee_hood.glb'),
      gentleman: this.assets.instantiateSimple('prop_gentleman_hat.glb'),
    };
    this.attachHatsToHead();
    this.syncHatVisibility();
  }

  private attachHatsToHead(): void {
    for (const [k, grp] of Object.entries(this.hatNodes)) {
      grp.scale.setScalar(k === 'lychee' ? 1.02 : 0.92);
      if (k === 'lychee') grp.position.y = -0.14;
      this.rig.headMount.add(grp);
    }
  }

  public switchHero(hero: HeroId): void {
    this.heroId = hero;
    this.root.remove(this.rig.root);
    this.rig = this.assets.instantiateHero(`hero_${hero}.glb`);
    this.root.add(this.rig.root);
    this.attachHatsToHead();
    this.syncHatVisibility();
    this.squashScale.set(1.25, 0.78, 1.25);
    this.vfx.spawnBurst('star', this.body.pos.x, this.body.pos.y + 0.6, this.body.pos.z, 10, 4.2);
    this.audio.playSfx('transform', 1.05, 0.9);
  }

  public setAbility(ab: CopyAbility, announce = true): void {
    this.ability = ab;
    this.hasMouthStar = false;
    this.vendingShell.visible = ab === 'vending';
    this.rig.root.visible = ab !== 'vending';
    this.syncHatVisibility();
    if (announce && ab !== 'none') {
      this.squashScale.set(1.32, 0.72, 1.32);
      this.audio.playSfx('transform', 1.0, 0.95);
      this.vfx.spawnBurst('star', this.body.pos.x, this.body.pos.y + 0.7, this.body.pos.z, 14, 5.2, 0.85, 1.45);
      this.vfx.spawnRing(this.body.pos.x, this.body.pos.y + 0.1, this.body.pos.z, 3.4, '#FFD638');
      if (ab === 'vending') this.vfx.spawnWord('塞满嘴!', this.body.pos.x, this.body.pos.y + 0.8, this.body.pos.z);
    }
  }

  public setMemeHat(hat: MemeHat): void {
    this.memeHat = hat;
    this.syncHatVisibility();
    if (hat === 'lychee') {
      this.vfx.spawnWord('失去荔枝!', this.body.pos.x, this.body.pos.y + 0.7, this.body.pos.z);
      this.audio.playVoice('kachousen', 0.9);
    } else if (hat === 'gentleman') {
      this.vfx.spawnWord('不烧心!', this.body.pos.x, this.body.pos.y + 0.7, this.body.pos.z);
      this.audio.playSfx('transform', 1.15, 0.8);
    }
  }

  private syncHatVisibility(): void {
    this.hatNodes.fire.visible = this.ability === 'fire';
    this.hatNodes.bubble.visible = this.ability === 'bubble';
    this.hatNodes.star.visible = this.ability === 'star';
    const showMeme = this.ability === 'none';
    this.hatNodes.lychee.visible = showMeme && this.memeHat === 'lychee';
    this.hatNodes.gentleman.visible = showMeme && this.memeHat === 'gentleman';
  }

  public resetAt(x: number, y: number, z: number): void {
    this.body.pos.set(x, y, z);
    this.body.vel.set(0, 0, 0);
    this.poundState = 'none';
    this.diveActive = false;
    this.diveSpinAngle = 0;
    this.rollSpeedBoost = 0;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;
    this.rig.setHitFlash(0);
  }

  public fullReset(x: number, y: number, z: number): void {
    this.hp = this.maxHp;
    this.hasFrogMilk = false;
    this.setMemeHat('none');
    this.setAbility('none', false);
    this.resetAt(x, y, z);
  }

  public isParryActive(): boolean {
    return this.parryFlashTimer > 0 || (this.ability === 'star' && this.actionCooldown > 0.15);
  }

  public isPoundingImpactFrame(): boolean {
    return this.poundState === 'recover';
  }

  public isDashingOrDiving(): boolean {
    return this.dashTimer > 0 || this.diveActive || this.rollSpeedBoost > 0.05;
  }

  public damage(amount = 1, knockX = 0, knockZ = 0): boolean {
    if (this.invulnTimer > 0 || this.invincibilityCheat || this.isParryActive()) return false;
    // Nintendo hidden favoritism: 1HP anti-one-shot mercy shield when hp > 1
    let realDmg = amount;
    if (this.hp > 1 && this.hp - realDmg <= 0) {
      realDmg = this.hp - 1;
    }
    this.hp = Math.max(0, this.hp - realDmg);
    this.invulnTimer = 1.25;
    this.hitFlashTimer = 0.36;
    this.diveActive = false;
    this.body.vel.set(knockX * 7.2, 7.6, knockZ * 7.2);
    this.squashScale.set(1.34, 0.68, 1.34);
    this.poseLeanX = -0.35;
    this.assets.setFaceMode(this.rig, 'Hit');
    this.audio.playSfx('hurt', 1.0, 0.9, true);
    this.vfx.spawnBurst('smoke', this.body.pos.x, this.body.pos.y + 0.5, this.body.pos.z, 8, 4.2);
    return true;
  }

  public heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  public triggerBellyLaugh(playVoice = true): void {
    this.laughTimer = 1.6;
    this.squashScale.set(1.26, 0.78, 1.26);
    this.assets.setFaceMode(this.rig, 'Laugh');
    const laughAct = this.rig.actions.get('BellyLaugh');
    if (laughAct) laughAct.reset().play();
    if (playVoice) {
      this.audio.playVoice(Math.random() < 0.6 ? 'naiwa_belly_laugh' : 'naiwa_laugh_short', 0.95);
    }
  }

  /** Keeps Sakurai visual hit-tremble & hit-flash alive during Hitstop frames! */
  public updateHitStopVisual(dt: number, elapsed: number): void {
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    this.rig.setHitFlash(this.hitFlashTimer > 0 ? (Math.floor(elapsed * 24) % 2 === 0 ? 1.0 : 0.3) : 0);
    const jit = this.hitFlashTimer > 0 ? Math.sin(elapsed * 85) * 0.13 : 0;
    this.rig.root.position.x = jit;
  }

  public step(
    inp: InputState,
    platforms: PlatformBox[],
    dt: number,
    elapsed: number,
    waterLevel: number,
    waterBounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  ): void {
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    this.dashTimer = Math.max(0, this.dashTimer - dt);
    this.rollSpeedBoost = Math.max(0, this.rollSpeedBoost - dt);
    this.actionCooldown = Math.max(0, this.actionCooldown - dt);
    this.parryFlashTimer = Math.max(0, this.parryFlashTimer - dt);
    this.laughTimer = Math.max(0, this.laughTimer - dt);

    if (this.invulnTimer <= 0 && this.laughTimer <= 0) {
      this.assets.setFaceMode(this.rig, 'Normal');
    }

    // 1. Ground Pound State Machine (1F pose snap!)
    if (!this.body.grounded && inp.poundPressed && this.poundState === 'none') {
      this.poundState = 'windup';
      this.poundWindup = 0.14;
      this.diveActive = false;
      this.body.vel.set(0, 2.8, 0);
      this.squashScale.set(1.26, 0.74, 1.26);
    }

    if (this.poundState === 'windup') {
      this.poundWindup -= dt;
      this.body.vel.set(0, 0, 0);
      this.diveSpinAngle += dt * 26;
      if (this.poundWindup <= 0) {
        this.poundState = 'diving';
        this.diveSpinAngle = 0;
        this.body.vel.y = -24.5;
      }
    } else if (this.poundState === 'diving') {
      this.body.vel.x *= 0.85;
      this.body.vel.z *= 0.85;
      this.squashScale.set(0.74, 1.34, 0.74);
    }

    // 2. Horizontal Nintendo Acceleration & 2x Opposite-Direction Snappy Braking
    const baseMax = this.ability === 'vending' ? 5.9 : this.memeHat === 'gentleman' ? 8.3 : 7.4;
    const boostMult = this.dashTimer > 0 ? 1.58 : this.rollSpeedBoost > 0 ? 1.36 : 1.0;
    const maxSpeed = baseMax * boostMult;
    const hasMove = Math.hypot(inp.moveX, inp.moveZ) > 0.08;

    if (this.poundState === 'none') {
      if (hasMove && this.dashTimer <= 0 && !this.diveActive) {
        this.tmpDir.set(inp.moveX, 0, inp.moveZ).normalize();
        const dotMove = this.body.vel.x * this.tmpDir.x + this.body.vel.z * this.tmpDir.z;
        const reversing = dotMove < -0.5;
        const accel = (this.body.grounded ? 44 : 24) * (reversing ? 2.0 : 1.0);
        this.body.vel.x = THREE.MathUtils.lerp(this.body.vel.x, this.tmpDir.x * maxSpeed, 1 - Math.exp(-accel * 0.25 * dt));
        this.body.vel.z = THREE.MathUtils.lerp(this.body.vel.z, this.tmpDir.z * maxSpeed, 1 - Math.exp(-accel * 0.25 * dt));
        const targetYaw = Math.atan2(this.tmpDir.x, this.tmpDir.z);
        this.yaw = lerpAngle(this.yaw, targetYaw, 1 - Math.exp(-15 * dt));
      } else if (this.dashTimer <= 0 && !this.diveActive) {
        const friction = this.body.grounded ? 16 : 5;
        this.body.vel.x = THREE.MathUtils.lerp(this.body.vel.x, 0, 1 - Math.exp(-friction * dt));
        this.body.vel.z = THREE.MathUtils.lerp(this.body.vel.z, 0, 1 - Math.exp(-friction * dt));
      }
    }

    // 3. Jump + 120ms Coyote + Double Jump + Variable Jump Cut
    if (inp.jumpPressed && this.poundState === 'none') {
      if (this.body.grounded || this.body.coyoteTimer > 0) {
        this.body.vel.y = this.physics.jumpSpeed;
        this.body.grounded = false;
        this.body.coyoteTimer = 0;
        this.diveActive = false;
        this.squashScale.set(0.78, 1.30, 0.78);
        this.poseLeanX = -0.18;
        this.events.onJump(this.body.pos.x, this.body.pos.y, this.body.pos.z, false);
      } else if (this.body.airJumpsLeft > 0) {
        this.body.airJumpsLeft = 0;
        this.body.vel.y = this.physics.doubleJumpSpeed;
        this.diveActive = false;
        this.squashScale.set(1.24, 0.82, 1.24);
        this.events.onJump(this.body.pos.x, this.body.pos.y, this.body.pos.z, true);
      }
    }
    if (!inp.jumpHeld && this.body.vel.y > 4.2 && this.poundState === 'none' && !this.diveActive) {
      this.body.vel.y *= 0.86;
    }

    // 4. Dash / Mid-Air Dive Roll / Belly Parry (K / Shift / Right Click)
    if (inp.dashPressed && this.dashTimer <= 0 && !this.diveActive && this.poundState === 'none') {
      const wasAir = !this.body.grounded;
      this.dashTimer = wasAir ? 0.30 : 0.22;
      this.parryFlashTimer = 0.24;
      this.diveActive = wasAir;
      this.diveSpinAngle = 0;
      const fx = Math.sin(this.yaw);
      const fz = Math.cos(this.yaw);
      const spdOut = wasAir ? 15.2 : 14.5;
      this.body.vel.x = fx * spdOut;
      this.body.vel.z = fz * spdOut;
      if (wasAir) {
        this.body.vel.y = Math.max(this.body.vel.y, 4.9);
      }
      // 1F instant Sakurai crouch/stretch pose snap
      this.squashScale.set(0.76, 0.80, 1.38);
      this.poseLeanX = 0.34;
      this.vfx.spawnBurst(wasAir ? 'star' : 'smoke', this.body.pos.x, this.body.pos.y + 0.35, this.body.pos.z, 6, 2.6, 0.65);
      this.audio.playSfx('double_jump', 1.2, 0.65);
    }

    if (this.diveActive) {
      this.diveSpinAngle += dt * 16.5;
      if (Math.floor(elapsed * 45) % 2 === 0) {
        this.vfx.spawnSprite('star', this.body.pos.x, this.body.pos.y + 0.4, this.body.pos.z, 0, 0.4, 0, 0.55, 0.08, 0.26);
      }
    }

    // 5. Drop Ability (F / X)
    if (inp.spitOrDropPressed) {
      if (this.hasMouthStar) {
        this.spitMouthStar();
      } else if (this.ability !== 'none') {
        this.setAbility('none', false);
        this.vfx.spawnBurst('star', this.body.pos.x, this.body.pos.y + 0.6, this.body.pos.z, 8, 3.6);
        this.audio.playSfx('bubble_pop', 0.9, 0.7);
      }
    }

    // 6. Laugh Emote (Z / E)
    if (inp.laughPressed) {
      this.triggerBellyLaugh(true);
    }

    // 7. Inhale vs Ability Attacks (J / Left Click)
    const wasInhaling = this.isInhaling;
    this.isInhaling = false;
    if (this.ability === 'none') {
      if (this.hasMouthStar && inp.actionPressed) {
        this.spitMouthStar();
      } else if (!this.hasMouthStar && inp.inhaleHeld && this.poundState === 'none') {
        this.isInhaling = true;
        if (!wasInhaling) {
          this.squashScale.set(1.26, 0.88, 1.26);
          this.poseLeanX = -0.15;
        }
        this.squashScale.lerp(new THREE.Vector3(1.18, 0.94, 1.18), 0.22);
      }
    } else if (inp.actionPressed && this.actionCooldown <= 0) {
      this.performAbilityAttack();
    }
    this.audio.setInhaleLoop(this.isInhaling);

    // 8. Step 3D Physics
    const res = this.physics.stepBody(this.body, platforms, dt, waterLevel, waterBounds);
    if (res.enteredWater) {
      this.events.onSplash(this.body.pos.x, waterLevel, this.body.pos.z);
    }
    if (res.landedSpeedY > 0) {
      if (this.diveActive) {
        this.diveActive = false;
        this.diveSpinAngle = 0;
        this.rollSpeedBoost = 0.28;
        this.squashScale.set(1.30, 0.72, 1.30);
        this.events.onLand(this.body.pos.x, this.body.pos.y, this.body.pos.z, res.landedSpeedY);
      } else if (this.poundState === 'diving') {
        this.poundState = 'recover';
        this.diveSpinAngle = 0;
        this.squashScale.set(1.44, 0.60, 1.44);
        this.events.onPoundImpact(this.body.pos.x, this.body.pos.y, this.body.pos.z);
      } else {
        this.squashScale.set(1.24, 0.76, 1.24);
        this.events.onLand(this.body.pos.x, this.body.pos.y, this.body.pos.z, res.landedSpeedY);
      }
    } else {
      if (this.body.grounded && this.diveActive) {
        this.diveActive = false;
        this.diveSpinAngle = 0;
      }
      if (this.poundState === 'recover') {
        this.poundState = 'none';
      }
    }

    // Running step dust
    const spd = Math.hypot(this.body.vel.x, this.body.vel.z);
    if (this.body.grounded && spd > 2.6) {
      this.stepDustTimer -= dt;
      if (this.stepDustTimer <= 0) {
        this.stepDustTimer = 0.16;
        this.events.onStepDust(this.body.pos.x, this.body.pos.y, this.body.pos.z);
      }
    }

    // 9. Update visual transforms, 1F pose lean, articulated Limb_* swing & shadow
    this.squashScale.lerp(new THREE.Vector3(1, 1, 1), 1 - Math.exp(-15 * dt));
    this.poseLeanX = THREE.MathUtils.lerp(this.poseLeanX, 0, 1 - Math.exp(-12 * dt));
    const fullMouthScale = this.hasMouthStar ? 1.24 : 1.0;

    this.root.position.copy(this.body.pos);
    this.root.rotation.y = this.yaw;
    this.root.scale.set(
      this.squashScale.x * fullMouthScale,
      this.squashScale.y,
      this.squashScale.z * fullMouthScale,
    );

    const hitJitX = this.hitFlashTimer > 0 ? Math.sin(elapsed * 85) * 0.13 : 0;
    this.rig.setHitFlash(this.hitFlashTimer > 0 ? (Math.floor(elapsed * 24) % 2 === 0 ? 1.0 : 0.3) : 0);

    if (this.diveActive || this.poundState === 'windup') {
      this.rig.root.rotation.x = this.diveSpinAngle;
      this.rig.root.rotation.z = 0;
      this.rig.root.position.set(hitJitX, 0.25, 0);
    } else if (this.body.grounded && spd > 0.6) {
      this.animLimbPhase += dt * (8 + spd * 1.4);
      this.rig.root.rotation.x = this.poseLeanX + Math.min(0.16, spd * 0.018);
      this.rig.root.rotation.z = Math.sin(this.animLimbPhase * 0.5) * 0.07;
      this.rig.root.position.set(hitJitX, Math.abs(Math.sin(this.animLimbPhase)) * 0.06, 0);
    } else {
      this.rig.root.rotation.x = this.poseLeanX;
      this.rig.root.rotation.z = THREE.MathUtils.lerp(this.rig.root.rotation.z, 0, 0.25);
      this.rig.root.position.set(hitJitX, THREE.MathUtils.lerp(this.rig.root.position.y, 0, 0.25), 0);
    }

    // Articulated Limb_* animation
    const moveFactor = this.body.grounded ? Math.min(1, spd / 5.5) : 0.35;
    const limbAmp = (spd > 0.5 ? 0.65 * moveFactor : 0.06);
    for (const lb of this.rig.limbs) {
      const isLeft = lb.name.includes('_L') || lb.name.includes('FL') || lb.name.includes('BR');
      const isLegOrFoot = lb.name.includes('Foot') || lb.name.includes('Paw');
      const phase = this.body.grounded && spd > 0.5 ? this.animLimbPhase : elapsed * 3.0;
      const sign = isLeft ? 1 : -1;
      const dirFlip = isLegOrFoot ? -1 : 1;
      lb.node.rotation.x = lb.baseRotX + Math.sin(phase) * limbAmp * sign * dirFlip;
    }

    if (this.rig.spinner1KB) {
      this.rig.spinner1KB.rotation.z += dt * 3.8;
    }
    this.rig.mixer?.update(dt);

    // Invulnerability blink
    this.root.visible = this.invulnTimer <= 0 || Math.floor(elapsed * 20) % 2 === 0;

    // Crisp drop shadow
    const heightAboveShadow = Math.max(0, this.body.pos.y - this.body.groundShadowY);
    const shScale = THREE.MathUtils.clamp(1.0 - heightAboveShadow * 0.09, 0.35, 1.0);
    this.dropShadow.position.set(this.body.pos.x, this.body.groundShadowY + 0.025, this.body.pos.z);
    this.dropShadow.scale.setScalar(shScale * (this.ability === 'vending' ? 1.35 : 1.0));
    (this.dropShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(0.46 - heightAboveShadow * 0.04, 0.14, 0.46);

    this.stepProjectiles(dt, elapsed);
  }

  public spitMouthStar(): void {
    this.hasMouthStar = false;
    this.actionCooldown = 0.24;
    this.squashScale.set(0.82, 1.15, 1.28);
    this.poseLeanX = 0.28;
    const fx = Math.sin(this.yaw);
    const fz = Math.cos(this.yaw);
    this.spawnProjectile('star_spit', this.body.pos.x + fx * 0.7, this.body.pos.y + 0.55, this.body.pos.z + fz * 0.7, fx * 22, 0.6, fz * 22);
    this.vfx.spawnBurst('star', this.body.pos.x + fx * 0.7, this.body.pos.y + 0.55, this.body.pos.z + fz * 0.7, 8, 4.5, 0.75);
    this.audio.playSfx('spit_star', 1.0, 0.95);
  }

  private performAbilityAttack(): void {
    const fx = Math.sin(this.yaw);
    const fz = Math.cos(this.yaw);
    const ox = this.body.pos.x + fx * 0.75;
    const oy = this.body.pos.y + 0.58;
    const oz = this.body.pos.z + fz * 0.75;

    if (this.ability === 'fire') {
      this.actionCooldown = 0.36;
      this.body.vel.x = fx * 14.5;
      this.body.vel.z = fz * 14.5;
      this.dashTimer = 0.25;
      this.squashScale.set(0.76, 0.84, 1.36);
      this.poseLeanX = 0.32;
      this.spawnProjectile('fire_ball', ox, oy, oz, fx * 19, 1.5, fz * 19);
      this.vfx.spawnBurst('fire', ox, oy, oz, 10, 4.8, 0.85, 1.5);
      this.audio.playSfx('fire_burst', 0.95 + Math.random() * 0.12, 0.85);
    } else if (this.ability === 'bubble') {
      this.actionCooldown = 0.22;
      this.squashScale.set(1.22, 0.86, 1.15);
      this.poseLeanX = -0.16;
      this.spawnProjectile('bubble_shot', ox, oy, oz, fx * 20, 0.8, fz * 20);
      this.vfx.spawnBurst('bubble', ox, oy, oz, 5, 2.8, 0.65);
      this.audio.playSfx('bubble_pop', 0.95 + Math.random() * 0.15, 0.85);
    } else if (this.ability === 'star') {
      this.actionCooldown = 0.32;
      this.parryFlashTimer = 0.26;
      this.squashScale.set(1.32, 0.78, 1.32);
      this.poseLeanX = 0.36;
      this.vfx.spawnRing(this.body.pos.x + fx * 1.1, this.body.pos.y + 0.4, this.body.pos.z + fz * 1.1, 3.6, '#FFD438', 0.28);
      this.vfx.spawnBurst('slash', this.body.pos.x + fx * 1.3, this.body.pos.y + 0.6, this.body.pos.z + fz * 1.3, 6, 4.2, 1.05, 1.45);
      this.audio.playSfx('slap_hit', 1.0, 0.9);
    } else if (this.ability === 'vending') {
      this.actionCooldown = 0.26;
      this.squashScale.set(1.24, 0.82, 0.84);
      this.spawnProjectile('soda_can', ox, oy + 0.15, oz, fx * 24, 1.2, fz * 24);
      this.vfx.spawnBurst('spark', ox, oy + 0.15, oz, 6, 4.0, 0.65);
      this.audio.playSfx('vending_shoot', 1.0, 0.9);
    }
  }

  private spawnProjectile(kind: Projectile['kind'], x: number, y: number, z: number, vx: number, vy: number, vz: number): void {
    let mesh: THREE.Object3D;
    if (kind === 'star_spit') {
      mesh = this.assets.instantiateSimple('prop_golden_star.glb', false);
      mesh.scale.setScalar(0.82);
    } else if (kind === 'fire_ball') {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 10),
        new THREE.MeshBasicMaterial({ color: '#FF7E24' }),
      );
    } else if (kind === 'bubble_shot') {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshBasicMaterial({ color: '#58E4FF', transparent: true, opacity: 0.82 }),
      );
    } else {
      const canCols = ['#FF4D6D', '#FFD12B', '#28E07B', '#4DC4FF'];
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.44, 10),
        new THREE.MeshStandardMaterial({ color: canCols[Math.floor(Math.random() * canCols.length)], roughness: 0.25, metalness: 0.3 }),
      );
      mesh.rotation.x = Math.PI / 2;
    }
    mesh.position.set(x, y, z);
    this.sceneRoot.add(mesh);
    this.projectiles.push({ mesh, vel: new THREE.Vector3(vx, vy, vz), age: 0, life: 1.5, kind, active: true });
  }

  private stepProjectiles(dt: number, elapsed: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.active) {
        this.sceneRoot.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        continue;
      }
      if (p.kind === 'fire_ball' || p.kind === 'soda_can') p.vel.y -= 9.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.y += dt * 10;
      if (p.kind === 'star_spit' && Math.floor(elapsed * 40) % 2 === 0) {
        this.vfx.spawnSprite('star', p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, 0, 0.5, 0, 0.55, 0.1, 0.28);
      } else if (p.kind === 'fire_ball') {
        this.vfx.spawnSprite('fire', p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, 0, 1.2, 0, 0.7, 0.15, 0.26, 0, 1.45);
      }
    }
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
