import * as THREE from 'three';
import type { AssetLoader } from '../entities/AssetLoader';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCrossTuftGeometry(): THREE.BufferGeometry {
  // 3 intersecting curved grass blades merged manually into one crisp low-poly tuft (pivot at y=0)
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let b = 0; b < 3; b++) {
    const ang = (b * Math.PI * 2) / 3 + 0.25;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const nx = -sa;
    const nz = ca;
    const baseIdx = positions.length / 3;

    const w0 = 0.085;
    const w1 = 0.055;
    const h1 = 0.22;
    const h2 = 0.46;
    const lean = 0.14;

    const pts: Array<[number, number, number, number, number]> = [
      [-ca * w0, 0.0, -sa * w0, 0, 0],
      [ca * w0, 0.0, sa * w0, 1, 0],
      [-ca * w1 + ca * lean * 0.35, h1, -sa * w1 + sa * lean * 0.35, 0, 0.5],
      [ca * w1 + ca * lean * 0.35, h1, sa * w1 + sa * lean * 0.35, 1, 0.5],
      [ca * lean, h2, sa * lean, 0.5, 1],
    ];
    for (const [px, py, pz, u, v] of pts) {
      positions.push(px, py, pz);
      normals.push(nx, 0.45, nz);
      uvs.push(u, v);
    }
    indices.push(
      baseIdx + 0, baseIdx + 1, baseIdx + 3,
      baseIdx + 0, baseIdx + 3, baseIdx + 2,
      baseIdx + 2, baseIdx + 3, baseIdx + 4,
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 2.0 任天堂海湾箱庭场景套件（Near / Mid / Far / Motion 4 层构图）
 * - 三层立体海岛悬檐与入海斜切悬崖基座
 * - 320+ GPU 风吹多瓣弯叶草丛 + 64 朵彩花（仅 2 次 Draw Call）
 * - 迎宾奶酪拱门、棕榈树、遮阳伞与躺椅、彩虹沙滩球门、条纹遮阳篷、风车塔、剧场彩旗悬链、远景灯塔群岛、云团热气球海鸥
 */
export class WorldPropKit {
  public readonly goalPos = new THREE.Vector3(7.4, 0.0, 9.2);
  private grassUniforms = { uTime: { value: 0 } };
  private clouds: Array<{ grp: THREE.Group; baseX: number; baseY: number; baseZ: number; speed: number; phase: number }> = [];
  private balloons: Array<{ grp: THREE.Group; baseY: number; phase: number }> = [];
  private gulls: Array<{ grp: THREE.Group; lw: THREE.Mesh; rw: THREE.Mesh; cx: number; cz: number; cy: number; rad: number; speed: number; phase: number }> = [];
  private windmillBlades: THREE.Group | null = null;
  private lighthouseBeam: THREE.Mesh | null = null;

  constructor(private worldGroup: THREE.Group, private assets: AssetLoader) {}

  public addIslandDress(
    cx: number, cy: number, cz: number,
    w: number, h: number, d: number,
    texType: 'grass' | 'sand' | 'stone' | 'rainbow',
    kind: string,
  ): void {
    if (kind === 'water_bed' || kind === 'bridge') return;

    const topY = cy + h * 0.5;
    const botY = cy - h * 0.5;

    if (kind === 'moving') {
      // Moving platforms are wrapped later or stay compact; add subtle buoy trim via parent attachment
      return;
    }

    // 1) Tactile overhang rim trim around top edge
    const trimCol =
      texType === 'grass' ? '#4AC646' :
      texType === 'sand' ? '#F0C876' :
      texType === 'rainbow' ? '#FFE14F' : '#CBD6E4';
    const trimMat = new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.72, metalness: 0.03 });
    const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.24, d + 0.34), trimMat);
    trimMesh.position.set(cx, topY - 0.13, cz);
    trimMesh.receiveShadow = true;
    trimMesh.castShadow = true;
    this.worldGroup.add(trimMesh);

    // 2) Tapered rocky cliff pedestal plunging deep beneath sea level (-4.2) so zero blocks float in void
    const seaBottom = -4.2;
    if (botY > seaBottom + 0.2) {
      const cliffH = topY - 0.1 - seaBottom;
      const cliffGeo = new THREE.CylinderGeometry(0.707, 0.54, cliffH, 4, 1);
      cliffGeo.rotateY(Math.PI / 4);
      const cliffCol = texType === 'stone' ? '#6D7E94' : '#A9774A';
      const cliffMat = new THREE.MeshStandardMaterial({ color: cliffCol, roughness: 0.88, metalness: 0.02 });
      const cliffMesh = new THREE.Mesh(cliffGeo, cliffMat);
      cliffMesh.scale.set(w * 0.96, 1, d * 0.96);
      cliffMesh.position.set(cx, seaBottom + cliffH * 0.5, cz);
      cliffMesh.receiveShadow = true;
      this.worldGroup.add(cliffMesh);
    }
  }

  public addMovingFloatTrim(parentMesh: THREE.Mesh, w: number, h: number, d: number): void {
    const rimMat = new THREE.MeshStandardMaterial({ color: '#9D6438', roughness: 0.72 });
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h * 0.38, d + 0.22), rimMat);
    rim.position.y = h * 0.22;
    parentMesh.add(rim);

    const buoyMat = new THREE.MeshStandardMaterial({ color: '#FF5E3A', roughness: 0.45 });
    const buoyGeo = new THREE.SphereGeometry(0.22, 10, 8);
    for (const sx of [-w * 0.46, w * 0.46]) {
      for (const sz of [-d * 0.46, d * 0.46]) {
        const b = new THREE.Mesh(buoyGeo, buoyMat);
        b.position.set(sx, h * 0.15, sz);
        parentMesh.add(b);
      }
    }
  }

  public buildFullBayDiorama(): void {
    this.placeBayLandmarks();
    this.buildRainbowGoal();
    this.buildArenaBuntingAndShops();
    this.buildWindmillTower();
    this.buildDistantIslands();
    this.buildInstancedFlora();
    this.buildMotionAtmosphere();
  }

  private placeBayLandmarks(): void {
    // 1. Grand Cheese Welcome Arch framing Zone 1 -> Zone 2 sightline on open beach sand
    const arch = this.assets.instantiateSimple('prop_cheese_arch.glb', true);
    arch.position.set(0, 0, -2.8);
    arch.scale.setScalar(1.06);
    this.worldGroup.add(arch);

    // 2. Curved Tropical Palm Trees around islands
    const palms: Array<[number, number, number, number, number]> = [
      [-9.4, 0, 8.2, 1.05, 0.4],
      [-9.2, 0, -3.6, 0.95, 1.8],
      [9.4, 0, -3.4, 1.08, 3.6],
      [9.5, 0, 6.2, 0.96, 5.1],
      [-7.4, 1.0, 5.4, 0.88, 2.5],
      [26.8, 1.5, -10.5, 1.05, 1.2],
      [27.2, 1.5, -23.0, 1.1, 4.1],
      [10.0, 6.0, -35.2, 0.95, 2.2],
    ];
    for (const [x, y, z, s, ry] of palms) {
      const p = this.assets.instantiateSimple('prop_palm_tree.glb', true);
      p.position.set(x, y, z);
      p.scale.setScalar(s);
      p.rotation.y = ry;
      this.worldGroup.add(p);
    }

    // 3. Striped Beach Umbrellas + Lounge Chairs (tucked near edges, keeping play path wide open)
    const loungeSets: Array<{ ux: number; uz: number; cx: number; cz: number; cry: number }> = [
      { ux: -8.6, uz: 12.2, cx: -6.8, cz: 12.5, cry: 0.45 },
      { ux: 8.8, uz: 4.8, cx: 7.4, cz: 5.5, cry: -0.65 },
      { ux: 15.2, uz: 1.5 - 0, cx: 16.5, cz: -12.0, cry: 0.3 }, // only Zone 3 corner below
    ];
    for (let i = 0; i < 2; i++) {
      const ls = loungeSets[i];
      const umb = this.assets.instantiateSimple('prop_beach_umbrella.glb', true);
      umb.position.set(ls.ux, 0, ls.uz);
      umb.scale.setScalar(1.05);
      this.worldGroup.add(umb);

      const ch = this.assets.instantiateSimple('prop_lounge_chair.glb', true);
      ch.position.set(ls.cx, 0, ls.cz);
      ch.rotation.y = ls.cry;
      this.worldGroup.add(ch);
    }
    const z3Umb = this.assets.instantiateSimple('prop_beach_umbrella.glb', true);
    z3Umb.position.set(14.6, 1.5, -11.4);
    z3Umb.rotation.y = 0.8;
    this.worldGroup.add(z3Umb);

    // 4. White Timber Coastal Railings along Zone 1 side beaches
    const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.92, 8);
    const railGeo = new THREE.BoxGeometry(0.10, 0.10, 3.6);
    const woodMat = new THREE.MeshStandardMaterial({ color: '#F3DFC1', roughness: 0.72 });
    for (const sideX of [-10.5, 10.5]) {
      for (const z0 of [2, 6, 10, 14]) {
        const post = new THREE.Mesh(postGeo, woodMat);
        post.position.set(sideX, 0.45, z0);
        post.castShadow = true;
        this.worldGroup.add(post);
      }
      for (const zMid of [4, 8, 12]) {
        const rail = new THREE.Mesh(railGeo, woodMat);
        rail.position.set(sideX, 0.70, zMid);
        this.worldGroup.add(rail);
      }
    }
  }

  private buildRainbowGoal(): void {
    // Zone 1 Beach Soccer Goal facing -X toward beach center
    const grp = new THREE.Group();
    grp.position.copy(this.goalPos);

    const postMat = new THREE.MeshStandardMaterial({ color: '#FFFDF5', roughness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#FF385C', roughness: 0.38 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#FFE24A', roughness: 0.3 });
    const netMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      wireframe: true,
    });

    const postGeo = new THREE.CylinderGeometry(0.15, 0.16, 2.35, 12);
    for (const sz of [-1.5, 1.5]) {
      const p = new THREE.Mesh(postGeo, postMat);
      p.position.set(0, 1.18, sz);
      p.castShadow = true;
      grp.add(p);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.48, 8), goldMat);
      cap.position.set(0, 2.52, sz);
      grp.add(cap);

      const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.85, 8), stripeMat);
      bp.position.set(1.15, 0.92, sz);
      grp.add(bp);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.25, 12), stripeMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, 2.32, 0);
    bar.castShadow = true;
    grp.add(bar);

    const netBack = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0, 12, 8), netMat);
    netBack.rotation.y = Math.PI / 2;
    netBack.position.set(1.15, 1.1, 0);
    grp.add(netBack);

    const netRoof = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.0, 5, 12), netMat);
    netRoof.rotation.x = Math.PI / 2;
    netRoof.position.set(0.57, 2.15, 0);
    grp.add(netRoof);

    // High-contrast golden goal line pad
    const lineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 3.2),
      new THREE.MeshBasicMaterial({ color: '#FFE454', transparent: true, opacity: 0.48, depthWrite: false }),
    );
    lineMesh.rotation.x = -Math.PI / 2;
    lineMesh.position.set(0.55, 0.03, 0);
    grp.add(lineMesh);

    this.worldGroup.add(grp);
  }

  private buildArenaBuntingAndShops(): void {
    // Retro Striped Awning Canopy at Zone 3 Plaza North Stage
    const canopyGrp = new THREE.Group();
    canopyGrp.position.set(21, 3.5, -26.8);
    const redMat = new THREE.MeshStandardMaterial({ color: '#FF4C68', roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFDF5', roughness: 0.5 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#455A78', roughness: 0.5, metalness: 0.3 });

    for (const sx of [-3.4, 3.4]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.4, 8), postMat);
      p.position.set(sx, 1.2, 0);
      canopyGrp.add(p);
    }
    for (let i = 0; i < 8; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 1.8), i % 2 === 0 ? redMat : whiteMat);
      slat.position.set(-3.22 + i * 0.92, 2.35, 0.45);
      slat.rotation.x = 0.28;
      slat.castShadow = true;
      canopyGrp.add(slat);
    }
    this.worldGroup.add(canopyGrp);

    // Zone 5 Festival Bunting Garland Lines between pillars & back rail
    const flagColors = ['#FF4D6D', '#FFE24A', '#2CD888', '#35C6FF', '#A77BFF'];
    const flagMats = flagColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, side: THREE.DoubleSide }));
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#F7E7C8', roughness: 0.7 });
    const flagGeo = new THREE.ConeGeometry(0.32, 0.62, 3);
    flagGeo.rotateX(Math.PI);

    const spans: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(-7.5, 9.3, -60), new THREE.Vector3(7.5, 9.3, -60)],
      [new THREE.Vector3(-7.5, 9.3, -60), new THREE.Vector3(-7.5, 9.3, -72)],
      [new THREE.Vector3(7.5, 9.3, -60), new THREE.Vector3(7.5, 9.3, -72)],
      [new THREE.Vector3(-7.5, 9.3, -72), new THREE.Vector3(7.5, 9.3, -72)],
    ];
    spans.forEach(([a, b], sIdx) => {
      const mid = a.clone().lerp(b, 0.5);
      mid.y -= 1.05;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.045, 5, false), ropeMat);
      this.worldGroup.add(rope);

      const count = 9;
      for (let i = 1; i < count; i++) {
        const pt = curve.getPoint(i / count);
        const flag = new THREE.Mesh(flagGeo, flagMats[(i + sIdx) % flagMats.length]);
        flag.position.set(pt.x, pt.y - 0.28, pt.z);
        this.worldGroup.add(flag);
      }
    });
  }

  private buildWindmillTower(): void {
    // Cheerful Zone 4 Edge Windmill Landmark at (10.5, 6.0, -40.5)
    const grp = new THREE.Group();
    grp.position.set(10.0, 6.0, -40.8);

    const bodyMat = new THREE.MeshStandardMaterial({ color: '#FFF4DC', roughness: 0.72 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#FF5468', roughness: 0.52 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#9E5E30', roughness: 0.75 });
    const sailMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.45 });

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 3.6, 12), bodyMat);
    tower.position.y = 1.8;
    tower.castShadow = true;
    grp.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.3, 12), roofMat);
    roof.position.y = 4.25;
    grp.add(roof);

    const blades = new THREE.Group();
    blades.position.set(0, 3.25, 1.08);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.35, 10), woodMat);
    hub.rotation.x = Math.PI / 2;
    blades.add(hub);

    for (let i = 0; i < 4; i++) {
      const armGrp = new THREE.Group();
      armGrp.rotation.z = i * (Math.PI / 2);
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.1), woodMat);
      spar.position.y = 1.15;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.65, 0.05), sailMat);
      sail.position.set(0.26, 1.32, 0.04);
      armGrp.add(spar, sail);
      blades.add(armGrp);
    }
    grp.add(blades);
    this.windmillBlades = blades;
    this.worldGroup.add(grp);
  }

  private buildDistantIslands(): void {
    const sandMat = new THREE.MeshStandardMaterial({ color: '#E8C57B', roughness: 0.85 });
    const grassMat = new THREE.MeshStandardMaterial({ color: '#64BD64', roughness: 0.82 });
    const rockMat = new THREE.MeshStandardMaterial({ color: '#7D92A8', roughness: 0.88 });

    const makeIsland = (x: number, z: number, r: number, h: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, -0.4, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 1.18, h + 3.2, 14), rockMat);
      base.position.y = -0.8;
      const sand = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.98, 0.9, 14), sandMat);
      sand.position.y = h * 0.45;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.78, 14, 10), grassMat);
      cap.scale.set(1, 0.36, 1);
      cap.position.y = h * 0.55;
      grp.add(base, sand, cap);
      this.worldGroup.add(grp);
      return grp;
    };

    // 1. NW Lighthouse Reef Island (-36, -36)
    makeIsland(-36, -36, 8.2, 2.2);
    const lh = this.assets.instantiateSimple('prop_lighthouse.glb', false);
    lh.position.set(-36, 2.2, -36);
    lh.scale.setScalar(2.15);
    this.worldGroup.add(lh);

    // Rotating Soft Golden Lighthouse Cone
    const beamGeo = new THREE.ConeGeometry(4.6, 24, 16, 1, true);
    beamGeo.translate(0, -12, 0);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#FFF088',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(-36, 16.5, -36);
    this.worldGroup.add(beam);
    this.lighthouseBeam = beam;

    // 2. East Palm Island (46, -28)
    makeIsland(46, -28, 9.0, 2.4);
    for (const [ox, oz, s] of [[-2, 1, 1.6], [2.4, -1.8, 1.4], [0, 2.6, 1.3]]) {
      const p = this.assets.instantiateSimple('prop_palm_tree.glb', false);
      p.position.set(46 + ox, 2.4, -28 + oz);
      p.scale.setScalar(s);
      p.rotation.y = ox * 1.4;
      this.worldGroup.add(p);
    }

    // 3. Far North Cheese Peak Island (16, -104)
    makeIsland(16, -104, 12.5, 4.0);
    const archFar = this.assets.instantiateSimple('prop_palm_tree.glb', false);
    archFar.position.set(16, 4.2, -104);
    archFar.scale.setScalar(2.1);
    this.worldGroup.add(archFar);
  }

  private buildInstancedFlora(): void {
    const rng = mulberry32(20261203);
    const grassGeo = createCrossTuftGeometry();
    const grassMat = new THREE.MeshStandardMaterial({
      color: '#5CE052',
      roughness: 0.68,
      side: THREE.DoubleSide,
    });
    grassMat.customProgramCacheKey = () => 'instanced-wind-grass-v1';
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.grassUniforms.uTime;
      shader.vertexShader =
        'uniform float uTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             float wPhase = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.7;
           #else
             float wPhase = 0.0;
           #endif
           float hWeight = max(position.y, 0.0);
           transformed.x += sin(uTime * 2.1 + wPhase) * 0.24 * hWeight;
           transformed.z += cos(uTime * 1.6 + wPhase * 1.3) * 0.16 * hWeight;`,
        );
    };

    const grassPatches: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; y: number; count: number }> = [
      { minX: -8.2, maxX: -1.8, minZ: -0.2, maxZ: 6.2, y: 1.0, count: 68 },  // z1_grass_ridge
      { minX: 4.3, maxX: 8.7, minZ: -1.2, maxZ: 3.2, y: 1.7, count: 38 },    // z1_step_ledge
      { minX: -9.5, maxX: 9.5, minZ: -4.5, maxZ: 14.5, y: 0.0, count: 66 },  // z1_sand border tufts
      { minX: -9.4, maxX: -3.6, minZ: -18.0, maxZ: -12.0, y: 1.2, count: 52 }, // z2_island_mid
      { minX: 16.4, maxX: 25.6, minZ: -26.8, maxZ: -22.2, y: 3.5, count: 54 }, // z3_stage_n
      { minX: 17.6, maxX: 24.4, minZ: -35.4, maxZ: -28.6, y: 4.0, count: 56 }, // z4_tower1
    ];

    const transforms: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const dummy = new THREE.Object3D();

    for (const patch of grassPatches) {
      for (let i = 0; i < patch.count; i++) {
        const x = patch.minX + rng() * (patch.maxX - patch.minX);
        const z = patch.minZ + rng() * (patch.maxZ - patch.minZ);
        // Keep Zone 1 center player spawn & soccer pitch crisp & clean
        if (patch.y === 0 && Math.abs(x) < 5.2 && z > 2.5 && z < 13.0) continue;

        dummy.position.set(x, patch.y, z);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        const sc = 0.8 + rng() * 0.65;
        dummy.scale.set(sc, sc * (0.85 + rng() * 0.45), sc);
        dummy.updateMatrix();
        transforms.push(dummy.matrix.clone());

        const c = new THREE.Color().setHSL(0.28 + rng() * 0.06, 0.72, 0.48 + rng() * 0.14);
        colors.push(c);
      }
    }

    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, transforms.length);
    grassInst.castShadow = false;
    grassInst.receiveShadow = true;
    for (let i = 0; i < transforms.length; i++) {
      grassInst.setMatrixAt(i, transforms[i]);
      grassInst.setColorAt(i, colors[i]);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    this.worldGroup.add(grassInst);

    // Tiny Colorful Daisies atop grass patches (single InstancedMesh draw call)
    const flowerGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const flowerMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 });
    flowerMat.customProgramCacheKey = () => 'instanced-wind-grass-v1';
    flowerMat.onBeforeCompile = grassMat.onBeforeCompile;

    const flowerCount = 68;
    const flowerInst = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const flowerPalette = ['#FFF7F0', '#FFE44A', '#FF7BA3', '#8AEFFF'];
    for (let i = 0; i < flowerCount; i++) {
      const m = transforms[Math.floor((i * transforms.length) / flowerCount)].clone();
      const pos = new THREE.Vector3().setFromMatrixPosition(m);
      pos.y += 0.24;
      dummy.position.copy(pos);
      dummy.rotation.set(0, rng() * Math.PI, 0);
      dummy.scale.set(1.2, 0.6, 1.2);
      dummy.updateMatrix();
      flowerInst.setMatrixAt(i, dummy.matrix);
      flowerInst.setColorAt(i, new THREE.Color(flowerPalette[i % flowerPalette.length]));
    }
    flowerInst.instanceMatrix.needsUpdate = true;
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    this.worldGroup.add(flowerInst);
  }

  private buildMotionAtmosphere(): void {
    // 1. 14 Fluffy Multi-Sphere Sky Clouds drifting softly across sky
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.92, metalness: 0 });
    const puffGeo = new THREE.SphereGeometry(1, 12, 10);
    const rng = mulberry32(9901);

    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(puffGeo, cloudMat);
        const rx = (p - (puffs - 1) * 0.5) * 1.45;
        const ry = p === 1 ? 0.55 : 0.05;
        const rad = p === 1 ? 1.5 : 1.05;
        m.position.set(rx, ry, (rng() - 0.5) * 0.7);
        m.scale.set(rad * 1.2, rad * 0.78, rad);
        grp.add(m);
      }
      const bx = -72 + i * 12.5 + (rng() - 0.5) * 6;
      const by = 14.5 + rng() * 9.5;
      const bz = -95 + rng() * 105;
      grp.position.set(bx, by, bz);
      grp.scale.setScalar(1.0 + rng() * 0.85);
      this.worldGroup.add(grp);
      this.clouds.push({ grp, baseX: bx, baseY: by, baseZ: bz, speed: 0.38 + rng() * 0.35, phase: rng() * 10 });
    }

    // 2. 2 Distant Rainbow Hot-Air Balloons bobbing in skyline
    const balloonData: Array<[number, number, number, string, string]> = [
      [-28, 15.5, -18, '#FF5C7C', '#FFE24A'],
      [34, 17.5, -52, '#35C6FF', '#2CD888'],
    ];
    for (let i = 0; i < balloonData.length; i++) {
      const [bx, by, bz, c1, c2] = balloonData[i];
      const grp = new THREE.Group();
      const env1 = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 12), new THREE.MeshStandardMaterial({ color: c1, roughness: 0.48 }));
      env1.scale.set(1, 1.24, 1);
      const band = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.25, 8, 16), new THREE.MeshStandardMaterial({ color: c2, roughness: 0.45 }));
      band.rotation.x = Math.PI / 2;
      const basket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), new THREE.MeshStandardMaterial({ color: '#A56A36', roughness: 0.8 }));
      basket.position.y = -3.1;
      grp.add(env1, band, basket);
      grp.position.set(bx, by, bz);
      this.worldGroup.add(grp);
      this.balloons.push({ grp, baseY: by, phase: i * 2.1 });
    }

    // 3. 4 Animated Flapping Seagulls circling Sunny Bay
    const gullMat = new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.5 });
    const wingGeo = new THREE.BoxGeometry(0.65, 0.05, 0.22);
    const bodyGeo = new THREE.SphereGeometry(0.14, 8, 6);
    for (let i = 0; i < 4; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, gullMat);
      body.scale.set(0.8, 0.7, 1.8);
      const lw = new THREE.Mesh(wingGeo, gullMat);
      lw.position.x = -0.34;
      const rw = new THREE.Mesh(wingGeo, gullMat);
      rw.position.x = 0.34;
      grp.add(body, lw, rw);
      this.worldGroup.add(grp);
      this.gulls.push({
        grp, lw, rw,
        cx: 4, cz: -18,
        cy: 11.5 + i * 1.4,
        rad: 16 + i * 4.5,
        speed: 0.28 + i * 0.04,
        phase: i * 1.57,
      });
    }
  }

  public update(dt: number, elapsed: number): void {
    this.grassUniforms.uTime.value = elapsed;

    for (const cl of this.clouds) {
      let x = cl.baseX + ((elapsed * cl.speed + cl.phase * 7) % 160) - 80;
      if (x > 85) x -= 160;
      cl.grp.position.set(x, cl.baseY + Math.sin(elapsed * 0.55 + cl.phase) * 0.35, cl.baseZ);
    }

    for (const bl of this.balloons) {
      bl.grp.position.y = bl.baseY + Math.sin(elapsed * 0.8 + bl.phase) * 1.1;
      bl.grp.rotation.y += dt * 0.22;
    }

    for (const g of this.gulls) {
      const ang = elapsed * g.speed + g.phase;
      const nx = g.cx + Math.cos(ang) * g.rad;
      const nz = g.cz + Math.sin(ang) * g.rad;
      g.grp.position.set(nx, g.cy + Math.sin(elapsed * 2.0 + g.phase) * 0.45, nz);
      g.grp.rotation.y = -ang;
      const flap = Math.sin(elapsed * 8.5 + g.phase) * 0.42;
      g.lw.rotation.z = flap;
      g.rw.rotation.z = -flap;
    }

    if (this.windmillBlades) {
      this.windmillBlades.rotation.z += dt * 1.15;
    }
    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation.y += dt * 0.65;
    }
  }
}
