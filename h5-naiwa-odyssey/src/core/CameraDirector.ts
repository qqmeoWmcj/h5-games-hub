import * as THREE from 'three';

/**
 * Kirby-style intelligent cinematic follow camera:
 * - Smooth damped offset + forward look-ahead so jumps never miss depth
 * - Automatic zone framing & boss arena zoom-out + manual Q/E gentle yaw tweak
 * - Trauma^2 screen shake & finish punch zoom
 */
export class CameraDirector {
  private currentPos = new THREE.Vector3(0, 7, 13);
  private currentLook = new THREE.Vector3(0, 1.2, 0);
  private trauma = 0;
  private punchZoom = 0;
  private userYaw = 0;
  private targetDist = 11.8;
  private targetPitch = 0.46;
  private cinematicOverride: { pos: THREE.Vector3; look: THREE.Vector3; timer: number } | null = null;
  private readonly tmpTargetPos = new THREE.Vector3();
  private readonly tmpTargetLook = new THREE.Vector3();

  public setZoneFraming(dist: number, pitch: number): void {
    this.targetDist = dist;
    this.targetPitch = pitch;
  }

  public addYaw(delta: number): void {
    this.userYaw = THREE.MathUtils.clamp(this.userYaw + delta, -0.78, 0.78);
  }

  public resetYaw(): void {
    this.userYaw = 0;
  }

  public addTrauma(amount: number): void {
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  public punch(amount: number): void {
    this.punchZoom = Math.min(2.2, this.punchZoom + amount);
  }

  public playCinematic(pos: THREE.Vector3, look: THREE.Vector3, durationSec: number): void {
    this.cinematicOverride = { pos: pos.clone(), look: look.clone(), timer: durationSec };
  }

  public updateTitleOrbit(camera: THREE.PerspectiveCamera, center: THREE.Vector3, elapsed: number): void {
    const ang = Math.sin(elapsed * 0.25) * 0.34;
    const dist = 8.9;
    const tx = center.x + Math.sin(ang) * dist;
    const tz = center.z + Math.cos(ang) * dist;
    const ty = center.y + 2.85 + Math.sin(elapsed * 0.5) * 0.22;
    this.currentPos.lerp(this.tmpTargetPos.set(tx, ty, tz), 0.08);
    this.currentLook.lerp(this.tmpTargetLook.set(center.x, center.y + 1.55, center.z - 6.0), 0.08);
    camera.position.copy(this.currentPos);
    camera.lookAt(this.currentLook);
  }

  public updateFollow(
    camera: THREE.PerspectiveCamera,
    playerPos: THREE.Vector3,
    playerVel: THREE.Vector3,
    dt: number,
    elapsed: number,
    bossPos?: THREE.Vector3 | null,
  ): void {
    const damp = 1 - Math.exp(-8.2 * Math.max(0.001, dt));

    if (this.cinematicOverride) {
      this.cinematicOverride.timer -= dt;
      this.currentPos.lerp(this.cinematicOverride.pos, 1 - Math.exp(-5.0 * dt));
      this.currentLook.lerp(this.cinematicOverride.look, 1 - Math.exp(-6.0 * dt));
      if (this.cinematicOverride.timer <= 0) {
        this.cinematicOverride = null;
      }
    } else if (bossPos) {
      // Frame both Naiwa and Thunder Jiahao King cleanly
      const midX = (playerPos.x + bossPos.x) * 0.5;
      const midZ = (playerPos.z + bossPos.z) * 0.5;
      const sep = playerPos.distanceTo(bossPos);
      const dist = THREE.MathUtils.clamp(11.5 + sep * 0.42 - this.punchZoom, 10.0, 21.0);
      this.tmpTargetLook.set(midX, Math.max(playerPos.y, 0.8) + 1.1, midZ);
      this.tmpTargetPos.set(
        midX + Math.sin(this.userYaw) * dist * 0.65,
        Math.max(playerPos.y, 1.0) + dist * 0.56,
        midZ + Math.cos(this.userYaw) * dist * 0.92,
      );
      this.currentPos.lerp(this.tmpTargetPos, damp);
      this.currentLook.lerp(this.tmpTargetLook, damp * 1.15);
    } else {
      const dist = Math.max(6.5, this.targetDist - this.punchZoom);
      const horiz = Math.cos(this.targetPitch) * dist;
      const vert = Math.sin(this.targetPitch) * dist;
      const aheadX = THREE.MathUtils.clamp(playerVel.x * 0.22, -2.0, 2.0);
      const aheadZ = THREE.MathUtils.clamp(playerVel.z * 0.18, -1.6, 1.6);

      this.tmpTargetLook.set(playerPos.x + aheadX, playerPos.y + 0.85, playerPos.z + aheadZ);
      this.tmpTargetPos.set(
        this.tmpTargetLook.x + Math.sin(this.userYaw) * horiz,
        playerPos.y + 1.0 + vert,
        this.tmpTargetLook.z + Math.cos(this.userYaw) * horiz,
      );
      this.currentPos.lerp(this.tmpTargetPos, damp);
      this.currentLook.lerp(this.tmpTargetLook, damp * 1.15);
    }

    // Trauma decay + non-allocating pseudo-noise offset
    this.trauma = Math.max(0, this.trauma - dt * 1.9);
    this.punchZoom = Math.max(0, this.punchZoom - dt * 4.5);
    const shake = this.trauma * this.trauma;
    const sx = shake * 0.42 * Math.sin(elapsed * 47.3);
    const sy = shake * 0.34 * Math.cos(elapsed * 59.1);

    camera.position.set(this.currentPos.x + sx, this.currentPos.y + sy, this.currentPos.z);
    camera.lookAt(this.currentLook.x + sx * 0.4, this.currentLook.y + sy * 0.4, this.currentLook.z);
  }
}
