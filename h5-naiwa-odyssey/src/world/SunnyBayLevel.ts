import * as THREE from 'three';
import type { PlatformBox, ZoneDef } from '../types';
import type { AssetLoader } from '../entities/AssetLoader';
import type { PixelAtlasBundle } from '../vfx/PixelAtlasGen';
import type { InteractivePropsManager } from './InteractiveProps';
import { WorldPropKit } from './WorldPropKit';

export const ZONES: ZoneDef[] = [
  { id: 'beach', name: '区1 · 青草沙滩营地', spawn: [0, 0.2, 8], center: [0, 0, 5], camYawOffset: 0, camPitch: 0.44, camDist: 11.4 },
  { id: 'lagoon', name: '区2 · 碧海浮台水池', spawn: [0, 0.5, -4.5], center: [0, 0, -14], camYawOffset: 0, camPitch: 0.48, camDist: 12.6 },
  { id: 'plaza', name: '区3 · 复古贩卖机广场', spawn: [18, 1.6, -15], center: [22, 1.5, -18], camYawOffset: 0, camPitch: 0.46, camDist: 12.2 },
  { id: 'rooftop', name: '区4 · 空中弹簧高台', spawn: [19, 4.0, -34], center: [16, 4.5, -39], camYawOffset: 0, camPitch: 0.45, camDist: 13.0 },
  { id: 'arena', name: '区5 · 星芒露天剧场', spawn: [0, 6.2, -52], center: [0, 6.0, -64], camYawOffset: 0, camPitch: 0.50, camDist: 14.5 },
];

export interface MovingPlatformTrack {
  box: PlatformBox;
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  axis: 'x' | 'y' | 'z';
  amp: number;
  speed: number;
  phase: number;
}

/**
 * 2.0 连续 5 区卡比阳光海岸箱庭关卡：
 * - 立体海岛悬檐与入海悬崖基座、WorldPropKit 4 层布景、300+ GPU 风吹草花
 * - 营地可踢沙滩奶酪球 + 彩虹球门互动
 * - 区 5 遗迹神庙柱（替代素面圆柱）
 */
export class SunnyBayLevel {
  public readonly platforms: PlatformBox[] = [];
  public readonly movingTracks: MovingPlatformTrack[] = [];
  public readonly waterBounds = { minX: -12, maxX: 12, minZ: -25, maxZ: -6 };
  public readonly waterLevel = -0.35;
  public readonly arenaCenter = new THREE.Vector3(0, 6.0, -66);
  public readonly arenaPillars: Array<{ pos: THREE.Vector3; intact: boolean; mesh: THREE.Object3D }> = [];
  public readonly worldKit: WorldPropKit;
  private bridgeMesh: THREE.Mesh | null = null;
  private bridgeBox: PlatformBox | null = null;
  private bridgeRising = false;

  constructor(
    private worldGroup: THREE.Group,
    private assets: AssetLoader,
    private atlas: PixelAtlasBundle,
    private props: InteractivePropsManager,
  ) {
    this.worldKit = new WorldPropKit(worldGroup, assets);
    this.buildAllZones();
    this.worldKit.buildFullBayDiorama();
  }

  private addBlock(
    id: string,
    cx: number, cy: number, cz: number,
    w: number, h: number, d: number,
    texType: 'grass' | 'sand' | 'stone' | 'rainbow',
    kind: PlatformBox['kind'] = 'solid',
    active = true,
  ): { box: PlatformBox; mesh: THREE.Mesh } {
    const tex = this.atlas.groundTextures[texType].clone();
    tex.repeat.set(Math.max(1, w / 4), Math.max(1, d / 4));
    tex.needsUpdate = true;

    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: texType === 'stone' ? 0.72 : 0.84,
      metalness: 0.02,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, cy, cz);
    mesh.receiveShadow = true;
    mesh.castShadow = h > 1.2;
    mesh.visible = active;
    this.worldGroup.add(mesh);

    if (kind === 'moving') {
      this.worldKit.addMovingFloatTrim(mesh, w, h, d);
    } else {
      this.worldKit.addIslandDress(cx, cy, cz, w, h, d, texType, kind);
    }

    const box: PlatformBox = {
      id,
      minX: cx - w * 0.5,
      maxX: cx + w * 0.5,
      minY: cy - h * 0.5,
      maxY: cy + h * 0.5,
      minZ: cz - d * 0.5,
      maxZ: cz + d * 0.5,
      kind,
      active,
      deltaMove: { x: 0, y: 0, z: 0 },
      mesh,
    };
    this.platforms.push(box);
    return { box, mesh };
  }

  private buildAllZones(): void {
    // === ZONE 1: Sunny Grass & Beach Camp ===
    this.addBlock('z1_sand', 0, -0.5, 5, 22, 1.0, 22, 'sand');
    this.addBlock('z1_grass_ridge', -5, 0.25, 3, 7, 1.5, 7, 'grass');
    this.addBlock('z1_step_ledge', 6.5, 0.6, 1, 5, 2.2, 5, 'grass');

    // Camp Nai-Family Mascots: Naitun (1KB ring!), Naigou, Naiji
    const campConfigs: Array<{ id: 'naitun' | 'naigou' | 'naiji'; name: string; pos: [number, number, number] }> = [
      { id: 'naitun', name: '奶豚', pos: [-2.8, 0.0, 9.2] },
      { id: 'naigou', name: '奶狗', pos: [2.8, 0.0, 9.2] },
      { id: 'naiji', name: '奶鸡', pos: [4.5, 0.0, 7.6] },
    ];
    for (const c of campConfigs) {
      const rig = this.assets.instantiateHero(`hero_${c.id}.glb`);
      rig.root.position.set(...c.pos);
      this.worldGroup.add(rig.root);
      this.props.campNpcs.push({
        heroId: c.id,
        name: c.name,
        rigRoot: rig.root,
        spinner1KB: rig.spinner1KB,
        pos: new THREE.Vector3(...c.pos),
        bubbleSprite: null,
        cheerTimer: 0,
      });
    }

    // Playable Striped Cheese Beach Ball + Goal coordinate sync
    const ballMesh = this.assets.instantiateSimple('prop_beach_ball.glb', true);
    ballMesh.position.set(-1.6, 0.0, 12.2);
    this.worldGroup.add(ballMesh);
    this.props.beachBall = {
      mesh: ballMesh,
      pos: new THREE.Vector3(-1.6, 0.0, 12.2),
      vel: new THREE.Vector3(0, 0, 0),
      goalPos: this.worldKit.goalPos.clone(),
      goalCooldown: 0,
      scoredOnce: false,
    };

    // Crates & Coins & Spring in Zone 1
    this.spawnCrate('c1_1', 6.5, 1.7, 1.0);
    this.spawnCrate('c1_2', -5.0, 1.0, 3.0);
    this.spawnCoinArc(0, 0.6, 2.0, 0, 0.6, -5.0, 5);
    this.spawnSpring(6.5, 1.7, -2.0, 17.5);

    // Naiwa.meme Wild Frog Milk Easter Egg on elevated ridge
    this.spawnMemePickup('wild_frogmilk', -5.2, 1.15, 2.8);

    // === ZONE 2: Lagoon Water & Moving Float Platforms ===
    this.addBlock('z2_seabed', 0, -1.5, -15.5, 24, 1.0, 20, 'sand', 'water_bed');
    this.addBlock('z2_island_mid', -6.5, 0.1, -15, 6.5, 2.2, 6.5, 'grass');
    this.addBlock('z2_island_exit', 8.0, 0.5, -15, 6.5, 3.0, 7.5, 'stone');

    const mv1 = this.addBlock('z2_float1', 0.5, 0.35, -13, 3.6, 0.7, 3.6, 'stone', 'moving');
    this.movingTracks.push({ box: mv1.box, mesh: mv1.mesh, origin: new THREE.Vector3(0.5, 0.35, -13), axis: 'x', amp: 3.2, speed: 1.25, phase: 0 });

    const mv2 = this.addBlock('z2_float2', 0.5, 0.85, -19.5, 3.6, 0.7, 3.6, 'stone', 'moving');
    this.movingTracks.push({ box: mv2.box, mesh: mv2.mesh, origin: new THREE.Vector3(0.5, 0.85, -19.5), axis: 'z', amp: 2.5, speed: 1.1, phase: 1.4 });

    // Ground-Pound Star Switch -> raises Rainbow Bridge to Zone 3!
    this.spawnSwitch(-6.5, 1.25, -15, 'z2_rainbow_bridge');
    const br = this.addBlock('z2_rainbow_bridge', 11.5, -2.5, -15, 6.8, 0.6, 3.4, 'rainbow', 'bridge', true);
    this.bridgeMesh = br.mesh;
    this.bridgeBox = br.box;
    this.bridgeBox.active = false;
    this.bridgeMesh.visible = false;

    // Rescuable Naishu + Star #1 + Losing Lychee Hood
    this.spawnCage('naishu', '奶鼠', -6.5, 1.2, -17.0);
    this.spawnGoldenStar(1, 0.5, 2.1, -19.5);
    this.spawnMemePickup('lychee_hood', 8.0, 2.15, -12.5);

    // === ZONE 3: Retro Vending Plaza (Mouthful Mode Highlight!) ===
    this.addBlock('z3_plaza', 21, 0.75, -17, 16, 1.5, 16, 'stone');
    this.addBlock('z3_stage_n', 21, 1.75, -24.5, 10, 3.5, 5, 'grass');
    this.spawnVending(16.5, 1.5, -15.5);

    // Breakable Stone Wall blocking Naidan Cage & Star #3
    this.spawnBreakWall('z3_wall', 24.5, 2.75, -19.0, 2.2, 2.5, 5.2);
    this.spawnCage('naidan', '奶蛋', 26.8, 1.5, -16.5);
    this.spawnGoldenStar(2, 21, 3.9, -24.5);
    this.spawnGoldenStar(3, 27.2, 2.0, -21.0);
    this.spawnCoinArc(16, 2.1, -13, 25, 2.1, -13, 5);

    // === ZONE 4: Sky Spring Towers & Rooftop Secrets ===
    this.addBlock('z4_tower1', 21, 2.0, -32, 7.5, 4.0, 7.5, 'grass');
    this.addBlock('z4_tower2', 13, 3.0, -38, 8.5, 6.0, 8.5, 'stone');
    this.addBlock('z4_bridge_to_boss', 6, 4.6, -45, 7.5, 2.8, 9.0, 'rainbow');

    this.spawnSpring(21, 3.5, -24.5, 19.2);
    this.spawnSpring(21, 4.0, -34.5, 20.0);
    this.spawnMemePickup('gentleman_hat', 21, 4.35, -31.5);
    this.spawnCage('naikang', '奶康', 13, 6.0, -36.5);
    this.spawnGoldenStar(4, 13, 6.5, -40.5);

    // === ZONE 5: Starlight Open-Air Arena (Boss Thunder Jiahao King!) ===
    this.addBlock('z5_portal_pad', 0, 5.2, -51, 9, 1.6, 8, 'stone');
    this.addBlock('z5_arena_floor', 0, 5.2, -66, 26, 1.6, 24, 'stone');
    this.addBlock('z5_rail_l', -12.6, 6.4, -66, 0.8, 1.2, 24, 'rainbow');
    this.addBlock('z5_rail_r', 12.6, 6.4, -66, 0.8, 1.2, 24, 'rainbow');
    this.addBlock('z5_rail_b', 0, 6.4, -77.6, 26, 1.2, 0.8, 'rainbow');

    // 4 Authored Sunny Temple Ruins Pillars for Boss Phase 2 stun slam!
    for (const [px, pz] of [[-7.5, -60], [7.5, -60], [-7.5, -72], [7.5, -72]]) {
      const pm = this.assets.instantiateSimple('prop_temple_pillar.glb', true);
      pm.position.set(px, 6.0, pz);
      this.worldGroup.add(pm);
      this.arenaPillars.push({ pos: new THREE.Vector3(px, 6.0, pz), intact: true, mesh: pm });
    }

    // Glowing Star Portal Pad to enter Boss Arena
    const portalGrp = new THREE.Group();
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.65, 0.25, 24),
      new THREE.MeshBasicMaterial({ color: '#FFE24A' }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.1, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#5AE8FF' }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    portalGrp.add(pad, ring);
    portalGrp.position.copy(this.props.bossPortalPos);
    this.worldGroup.add(portalGrp);
    this.props.bossPortalMesh = portalGrp;
  }

  private spawnCrate(id: string, x: number, y: number, z: number): void {
    const m = this.assets.instantiateSimple('prop_crate.glb', true);
    m.position.set(x, y, z);
    this.worldGroup.add(m);
    const boxId = `crate_${id}`;
    this.platforms.push({
      id: boxId, minX: x - 0.48, maxX: x + 0.48, minY: y, maxY: y + 0.92, minZ: z - 0.48, maxZ: z + 0.48,
      kind: 'solid', active: true,
    });
    this.props.crates.push({ mesh: m, pos: new THREE.Vector3(x, y, z), alive: true, boxId });
  }

  private spawnSpring(x: number, y: number, z: number, power: number): void {
    const m = this.assets.instantiateSimple('prop_spring_shroom.glb', true);
    m.position.set(x, y, z);
    this.worldGroup.add(m);
    this.props.springs.push({ mesh: m, pos: new THREE.Vector3(x, y, z), power, bounceAnim: 0 });
  }

  private spawnCoinArc(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = THREE.MathUtils.lerp(x1, x2, t);
      const y = THREE.MathUtils.lerp(y1, y2, t) + Math.sin(t * Math.PI) * 0.7;
      const z = THREE.MathUtils.lerp(z1, z2, t);
      const m = this.assets.instantiateSimple('prop_coin.glb', false);
      m.position.set(x, y, z);
      this.worldGroup.add(m);
      this.props.coins.push({ mesh: m, pos: new THREE.Vector3(x, y, z), collected: false });
    }
  }

  public spawnGoldenStar(id: number, x: number, y: number, z: number): void {
    const m = this.assets.instantiateSimple('prop_golden_star.glb', true);
    m.position.set(x, y, z);
    m.scale.setScalar(1.25);
    this.worldGroup.add(m);
    this.props.stars.push({ id, mesh: m, pos: new THREE.Vector3(x, y, z), collected: false });
  }

  private spawnCage(heroId: 'naishu' | 'naidan' | 'naikang', name: string, x: number, y: number, z: number): void {
    const cageMesh = this.assets.instantiateSimple('prop_star_cage.glb', true);
    cageMesh.position.set(x, y, z);
    this.worldGroup.add(cageMesh);

    const npcRig = this.assets.instantiateHero(`hero_${heroId}.glb`);
    npcRig.root.position.set(x, y + 0.08, z);
    npcRig.root.scale.setScalar(0.88);
    this.worldGroup.add(npcRig.root);
    this.props.cages.push({ heroId, name, mesh: cageMesh, npcMesh: npcRig.root, pos: new THREE.Vector3(x, y, z), freed: false });
  }

  private spawnSwitch(x: number, y: number, z: number, targetBridgeId: string): void {
    const mat = new THREE.MeshStandardMaterial({ color: '#FFB800', roughness: 0.35 });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.25, 16), mat);
    mesh.position.set(x, y, z);
    this.worldGroup.add(mesh);
    this.props.switches.push({ mesh, pos: new THREE.Vector3(x, y, z), pressed: false, targetBridgeId });
  }

  private spawnVending(x: number, y: number, z: number): void {
    const m = this.assets.instantiateSimple('prop_vending_machine.glb', true);
    m.position.set(x, y, z);
    this.worldGroup.add(m);
    this.props.vendings.push({ mesh: m, pos: new THREE.Vector3(x, y, z), available: true });
  }

  private spawnMemePickup(kind: 'wild_frogmilk' | 'lychee_hood' | 'gentleman_hat', x: number, y: number, z: number): void {
    const file = kind === 'wild_frogmilk' ? 'prop_wild_frogmilk.glb' : kind === 'lychee_hood' ? 'prop_lychee_hood.glb' : 'prop_gentleman_hat.glb';
    const m = this.assets.instantiateSimple(file, true);
    m.position.set(x, y, z);
    m.scale.setScalar(1.35);
    this.worldGroup.add(m);
    this.props.memePickups.push({ kind, mesh: m, pos: new THREE.Vector3(x, y, z), collected: false });
  }

  private spawnBreakWall(id: string, cx: number, cy: number, cz: number, w: number, h: number, d: number): void {
    const tex = this.atlas.groundTextures.stone.clone();
    tex.repeat.set(1.5, 1.5);
    tex.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ map: tex, color: '#D4905E', roughness: 0.78 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Cross warning timber planks showing this cracked wall is blastable!
    const plankMat = new THREE.MeshStandardMaterial({ color: '#6E3F22', roughness: 0.72 });
    const plankGeo = new THREE.BoxGeometry(0.18, 0.24, Math.hypot(h, d) * 0.78);
    for (const ang of [0.58, -0.58]) {
      const pL = new THREE.Mesh(plankGeo, plankMat);
      pL.position.set(-w * 0.5 - 0.05, 0, 0);
      pL.rotation.x = ang;
      const pR = new THREE.Mesh(plankGeo, plankMat);
      pR.position.set(w * 0.5 + 0.05, 0, 0);
      pR.rotation.x = ang;
      mesh.add(pL, pR);
    }

    this.worldGroup.add(mesh);
    const box: PlatformBox = {
      id, minX: cx - w * 0.5, maxX: cx + w * 0.5, minY: cy - h * 0.5, maxY: cy + h * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5,
      kind: 'wall_breakable', active: true,
    };
    this.platforms.push(box);
    this.props.breakWalls.push({ mesh, boxId: id, pos: new THREE.Vector3(cx, cy, cz), hp: 2, broken: false });
  }

  public activateBridge(): void {
    if (!this.bridgeMesh || !this.bridgeBox) return;
    this.bridgeMesh.visible = true;
    this.bridgeBox.active = true;
    this.bridgeRising = true;
  }

  public step(dt: number, elapsed: number): void {
    this.worldKit.update(dt, elapsed);

    for (const tr of this.movingTracks) {
      const prevX = tr.mesh.position.x;
      const prevY = tr.mesh.position.y;
      const prevZ = tr.mesh.position.z;
      const off = Math.sin(elapsed * tr.speed + tr.phase) * tr.amp;
      tr.mesh.position.set(
        tr.origin.x + (tr.axis === 'x' ? off : 0),
        tr.origin.y + (tr.axis === 'y' ? off : 0),
        tr.origin.z + (tr.axis === 'z' ? off : 0),
      );
      const dx = tr.mesh.position.x - prevX;
      const dy = tr.mesh.position.y - prevY;
      const dz = tr.mesh.position.z - prevZ;
      tr.box.minX += dx; tr.box.maxX += dx;
      tr.box.minY += dy; tr.box.maxY += dy;
      tr.box.minZ += dz; tr.box.maxZ += dz;
      tr.box.deltaMove = { x: dx, y: dy, z: dz };
    }

    if (this.bridgeRising && this.bridgeMesh && this.bridgeBox) {
      const targetY = 0.85;
      const prevY = this.bridgeMesh.position.y;
      const nextY = THREE.MathUtils.lerp(prevY, targetY, 1 - Math.exp(-5.0 * dt));
      const dy = nextY - prevY;
      this.bridgeMesh.position.y = nextY;
      this.bridgeBox.minY += dy;
      this.bridgeBox.maxY += dy;
      if (Math.abs(targetY - nextY) < 0.02) this.bridgeRising = false;
    }
  }
}
