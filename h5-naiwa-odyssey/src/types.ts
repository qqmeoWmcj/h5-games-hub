import type * as THREE from 'three';

export type CopyAbility = 'none' | 'fire' | 'bubble' | 'star' | 'vending';
export type MemeHat = 'none' | 'lychee' | 'gentleman';
export type HeroId = 'naiwa' | 'naishu' | 'naidan' | 'naikang' | 'naitun' | 'naigou' | 'naiji';
export type GamePhase = 'title' | 'playing' | 'paused' | 'boss_intro' | 'victory' | 'defeat';

export interface PlatformBox {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  kind: 'solid' | 'moving' | 'bridge' | 'wall_breakable' | 'pillar' | 'water_bed';
  active: boolean;
  deltaMove?: { x: number; y: number; z: number };
  mesh?: THREE.Object3D;
}

export interface ZoneDef {
  id: string;
  name: string;
  spawn: [number, number, number];
  center: [number, number, number];
  camYawOffset: number;
  camPitch: number;
  camDist: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  hp: number;
  maxHp: number;
  coins: number;
  stars: number;
  maxStars: number;
  rescued: number;
  maxRescued: number;
  ability: CopyAbility;
  memeHat: MemeHat;
  hasFrogMilk: boolean;
  heroId: HeroId;
  zoneName: string;
  pixelFilter: boolean;
  muted: boolean;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: 1 | 2 | 3;
  bossName: string;
  bossTitle: string;
  elapsedSec: number;
  hintText: string;
  isTouch: boolean;
}

export interface InputState {
  moveX: number;
  moveZ: number;
  jumpPressed: boolean;
  jumpHeld: boolean;
  inhaleHeld: boolean;
  actionPressed: boolean;
  spitOrDropPressed: boolean;
  dashPressed: boolean;
  poundPressed: boolean;
  laughPressed: boolean;
  camOrbitDelta: number;
}

export interface GameEvents {
  onJump: (x: number, y: number, z: number, isDouble: boolean) => void;
  onLand: (x: number, y: number, z: number, speedY: number) => void;
  onPoundImpact: (x: number, y: number, z: number) => void;
  onSplash: (x: number, y: number, z: number) => void;
  onStepDust: (x: number, y: number, z: number) => void;
}
