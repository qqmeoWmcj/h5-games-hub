import * as THREE from 'three';
import type { PlatformBox } from '../types';

export interface PlatformBodyState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  radius: number;
  height: number;
  grounded: boolean;
  coyoteTimer: number;
  airJumpsLeft: number;
  inWater: boolean;
  waterY: number;
  standingOnId: string | null;
  groundShadowY: number;
}

/**
 * Nintendo 3D platformer capsule-vs-AABB physics:
 * - 110ms Coyote Time, variable jump cut on release, 1 air double-jump
 * - Moving platform carry delta inheritance
 * - Real-time downward drop-shadow raycast height
 */
export class PlatformerPhysics {
  public readonly gravity = -34.0;
  public readonly jumpSpeed = 13.8;
  public readonly doubleJumpSpeed = 12.2;
  public readonly coyoteDuration = 0.12;

  public stepBody(
    body: PlatformBodyState,
    platforms: PlatformBox[],
    dt: number,
    waterLevel: number,
    waterBounds?: { minX: number; maxX: number; minZ: number; maxZ: number },
  ): { landedSpeedY: number; enteredWater: boolean } {
    let landedSpeedY = 0;
    const wasInWater = body.inWater;

    // 1. Inherit moving platform delta if standing on one
    if (body.grounded && body.standingOnId) {
      const plat = platforms.find((p) => p.id === body.standingOnId && p.active);
      if (plat?.deltaMove) {
        body.pos.x += plat.deltaMove.x;
        body.pos.y += plat.deltaMove.y;
        body.pos.z += plat.deltaMove.z;
      }
    }

    // 2. Gravity
    body.vel.y += this.gravity * dt;
    if (body.vel.y < -28) body.vel.y = -28;

    // 3. Horizontal X then Z with wall slide
    body.pos.x += body.vel.x * dt;
    this.resolveHorizontal(body, platforms, 'x');
    body.pos.z += body.vel.z * dt;
    this.resolveHorizontal(body, platforms, 'z');

    // 4. Vertical Y
    const prevY = body.pos.y;
    const wasGrounded = body.grounded;
    body.pos.y += body.vel.y * dt;
    body.grounded = false;
    body.standingOnId = null;

    let highestShadowY = -10;
    for (const p of platforms) {
      if (!p.active) continue;
      const inXZ =
        body.pos.x + body.radius * 0.82 > p.minX &&
        body.pos.x - body.radius * 0.82 < p.maxX &&
        body.pos.z + body.radius * 0.82 > p.minZ &&
        body.pos.z - body.radius * 0.82 < p.maxZ;
      if (!inXZ) continue;

      if (p.maxY <= body.pos.y + 0.35 && p.maxY > highestShadowY) {
        highestShadowY = p.maxY;
      }

      // Landing on top surface
      if (body.vel.y <= 0 && prevY >= p.maxY - 0.30 && body.pos.y <= p.maxY + 0.04) {
        if (!wasGrounded && body.vel.y < -3.5) {
          landedSpeedY = Math.abs(body.vel.y);
        }
        body.pos.y = p.maxY;
        body.vel.y = 0;
        body.grounded = true;
        body.standingOnId = p.id;
        body.coyoteTimer = this.coyoteDuration;
        body.airJumpsLeft = 1;
        highestShadowY = p.maxY;
      } else if (body.vel.y > 0 && prevY + body.height <= p.minY + 0.25 && body.pos.y + body.height > p.minY) {
        // Head bonk
        body.pos.y = p.minY - body.height;
        body.vel.y = -1.2;
      }
    }

    if (!body.grounded) {
      body.coyoteTimer = Math.max(0, body.coyoteTimer - dt);
    }

    // 5. Water check
    body.inWater = Boolean(
      waterBounds &&
        body.pos.x >= waterBounds.minX &&
        body.pos.x <= waterBounds.maxX &&
        body.pos.z >= waterBounds.minZ &&
        body.pos.z <= waterBounds.maxZ &&
        body.pos.y <= waterLevel + 0.08,
    );
    body.waterY = waterLevel;
    body.groundShadowY = Math.max(-2, highestShadowY);

    return { landedSpeedY, enteredWater: !wasInWater && body.inWater };
  }

  private resolveHorizontal(body: PlatformBodyState, platforms: PlatformBox[], axis: 'x' | 'z'): void {
    const r = body.radius;
    for (const p of platforms) {
      if (!p.active) continue;
      // Ignore floor under feet
      if (body.pos.y >= p.maxY - 0.14 || body.pos.y + body.height <= p.minY + 0.08) continue;

      if (
        body.pos.x + r > p.minX &&
        body.pos.x - r < p.maxX &&
        body.pos.z + r > p.minZ &&
        body.pos.z - r < p.maxZ
      ) {
        if (axis === 'x') {
          const pushL = p.minX - (body.pos.x + r);
          const pushR = p.maxX - (body.pos.x - r);
          body.pos.x += Math.abs(pushL) < Math.abs(pushR) ? pushL : pushR;
          body.vel.x = 0;
        } else {
          const pushB = p.minZ - (body.pos.z + r);
          const pushF = p.maxZ - (body.pos.z - r);
          body.pos.z += Math.abs(pushB) < Math.abs(pushF) ? pushB : pushF;
          body.vel.z = 0;
        }
      }
    }
  }
}
