import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface ArticulatedLimb {
  node: THREE.Object3D;
  name: string;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
}

export interface LoadedHeroRig {
  root: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  actions: Map<string, THREE.AnimationAction>;
  faceNodes: THREE.Object3D[];
  spinner1KB: THREE.Object3D | null;
  headMount: THREE.Group;
  limbs: ArticulatedLimb[];
  setHitFlash: (v: number) => void;
}

export interface LoadedBossRig {
  root: THREE.Group;
  sunglasses: THREE.Object3D | null;
  pompadour: THREE.Object3D | null;
  afro: THREE.Object3D | null;
  cape: THREE.Object3D | null;
  capeBaseRotX: number;
  limbs: ArticulatedLimb[];
  setHitFlash: (v: number) => void;
}

const ALL_GLB_FILES = [
  'hero_naiwa.glb',
  'hero_naishu.glb',
  'hero_naidan.glb',
  'hero_naikang.glb',
  'hero_naitun.glb',
  'hero_naigou.glb',
  'hero_naiji.glb',
  'hat_firecracker.glb',
  'hat_bubble_goggles.glb',
  'hat_star_band.glb',
  'prop_wild_frogmilk.glb',
  'prop_lychee_hood.glb',
  'prop_gentleman_hat.glb',
  'prop_vending_machine.glb',
  'prop_spring_shroom.glb',
  'prop_star_cage.glb',
  'prop_golden_star.glb',
  'prop_crate.glb',
  'prop_coin.glb',
  'enemy_fire_slime.glb',
  'enemy_bubble_blob.glb',
  'enemy_star_knight.glb',
  'boss_jiahao.glb',
  'prop_poker_card.glb',
  'prop_dogmilk.glb',
  // 2.0 Tropical Bay World Prop Kit
  'prop_palm_tree.glb',
  'prop_beach_umbrella.glb',
  'prop_lounge_chair.glb',
  'prop_temple_pillar.glb',
  'prop_cheese_arch.glb',
  'prop_lighthouse.glb',
  'prop_beach_ball.glb',
];

/**
 * Clones materials per entity instance and injects NaN-safe sunny Fresnel rim light + uHitFlash.
 */
export function applyToonRimAndFlash(
  root: THREE.Object3D,
  rimHex = '#FFF2C6',
  rimStrength = 0.42,
): (v: number) => void {
  const matCache = new Map<THREE.Material, THREE.Material>();
  const clonedStdMats: THREE.MeshStandardMaterial[] = [];
  const rimCol = new THREE.Color(rimHex);

  root.traverse((n) => {
    const mesh = n as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;

    const processMat = (orig: THREE.Material): THREE.Material => {
      const hit = matCache.get(orig);
      if (hit) return hit;

      const std = orig as THREE.MeshStandardMaterial;
      if (!std.isMeshStandardMaterial) {
        matCache.set(orig, orig);
        return orig;
      }

      const cloned = std.clone();
      const hasColor = Boolean(mesh.geometry?.attributes?.color);
      if (hasColor) cloned.vertexColors = true;
      cloned.userData.rimUniforms = {
        uRimColor: { value: rimCol },
        uRimStrength: { value: rimStrength },
        uHitFlash: { value: 0 },
      };
      cloned.customProgramCacheKey = () => 'toon-rim-flash-v1';
      cloned.onBeforeCompile = (shader) => {
        const ru = cloned.userData.rimUniforms;
        shader.uniforms.uRimColor = ru.uRimColor;
        shader.uniforms.uRimStrength = ru.uRimStrength;
        shader.uniforms.uHitFlash = ru.uHitFlash;
        shader.fragmentShader =
          'uniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform float uHitFlash;\n' +
          shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
             float rimF = pow(max(0.0001, 1.0 - saturate(dot(normalize(vNormal + vec3(1e-5)), normalize(vViewPosition + vec3(1e-5))))), 2.5);
             totalEmissiveRadiance += uRimColor * rimF * uRimStrength;
             totalEmissiveRadiance += vec3(1.85, 1.78, 1.65) * uHitFlash;`,
          );
      };
      cloned.needsUpdate = true;
      matCache.set(orig, cloned);
      clonedStdMats.push(cloned);
      return cloned;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(processMat);
    } else {
      mesh.material = processMat(mesh.material);
    }
  });

  return (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    for (const m of clonedStdMats) {
      if (m.userData.rimUniforms) m.userData.rimUniforms.uHitFlash.value = clamped;
    }
  };
}

/**
 * Loads, caches and normalizes every GLB in public/models/.
 * Critically preserves legacy Face_Normal_* / Skin_* rules & vertexColors on Naiwa/Naishu/Naidan/Naikang.
 */
export class AssetLoader {
  private loader = new GLTFLoader();
  private cache = new Map<string, GLTF>();

  public async preloadAll(): Promise<void> {
    await Promise.all(
      ALL_GLB_FILES.map(async (file) => {
        try {
          const gltf = await this.loader.loadAsync(`./models/${file}`);
          this.cache.set(file, gltf);
        } catch (err) {
          console.warn(`[AssetLoader] failed loading ${file}`, err);
        }
      }),
    );
  }

  public instantiateSimple(file: string, castShadow = true): THREE.Group {
    const gltf = this.cache.get(file);
    const wrap = new THREE.Group();
    if (!gltf) return wrap;
    const cloned = gltf.scene.clone(true);
    cloned.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = castShadow;
        m.receiveShadow = true;
      }
    });
    wrap.add(cloned);
    return wrap;
  }

  public instantiateHero(file: string): LoadedHeroRig {
    const gltf = this.cache.get(file);
    const wrap = new THREE.Group();
    const faceNodes: THREE.Object3D[] = [];
    const limbs: ArticulatedLimb[] = [];
    let spinner1KB: THREE.Object3D | null = null;
    const actions = new Map<string, THREE.AnimationAction>();
    let mixer: THREE.AnimationMixer | null = null;
    let setHitFlash = (_v: number) => {};

    if (gltf) {
      const cloned = cloneSkeleton(gltf.scene);
      cloned.traverse((node) => {
        if (node.name.startsWith('Face_')) {
          faceNodes.push(node);
          node.visible = node.name.startsWith('Face_Normal_');
        } else if (node.name.startsWith('Skin_')) {
          node.visible = false;
        }
        if (node.name.includes('Spinner1KB')) {
          spinner1KB = node;
        }
        if (node.name.startsWith('Limb_')) {
          limbs.push({
            node,
            name: node.name,
            baseRotX: node.rotation.x,
            baseRotY: node.rotation.y,
            baseRotZ: node.rotation.z,
          });
        }
        const mesh = node as THREE.Mesh;
        if (mesh.isMesh && mesh.material) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
        }
      });

      setHitFlash = applyToonRimAndFlash(cloned, '#FFF1BE', 0.36);

      // Normalize bounding height to ~1.0m on floor Y=0
      const box = new THREE.Box3().setFromObject(cloned);
      const size = box.getSize(new THREE.Vector3());
      if (size.y > 0.05 && file.startsWith('hero_nai') && !['hero_naitun.glb', 'hero_naigou.glb', 'hero_naiji.glb'].includes(file)) {
        const s = 1.02 / size.y;
        cloned.scale.multiplyScalar(s);
        box.setFromObject(cloned);
      }
      cloned.position.y -= box.min.y;
      wrap.add(cloned);

      if (gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(cloned);
        for (const clip of gltf.animations) {
          const act = mixer.clipAction(clip);
          act.setLoop(THREE.LoopRepeat, Infinity);
          actions.set(clip.name, act);
        }
        const idle = actions.get('Idle') || actions.values().next().value;
        idle?.play();
      }
    }

    const headMount = new THREE.Group();
    const hBox = new THREE.Box3().setFromObject(wrap);
    headMount.position.set(0, Math.max(0.65, hBox.max.y - 0.06), 0.02);
    wrap.add(headMount);

    return { root: wrap, mixer, actions, faceNodes, spinner1KB, headMount, limbs, setHitFlash };
  }

  public setFaceMode(rig: LoadedHeroRig, mode: 'Normal' | 'Laugh' | 'Hit'): void {
    if (rig.faceNodes.length === 0) return;
    const prefix = `Face_${mode}_`;
    for (const n of rig.faceNodes) {
      n.visible = n.name.startsWith(prefix);
    }
  }

  public instantiateBossJiahao(): LoadedBossRig {
    const gltf = this.cache.get('boss_jiahao.glb');
    const root = new THREE.Group();
    let sunglasses: THREE.Object3D | null = null;
    let pompadour: THREE.Object3D | null = null;
    let afro: THREE.Object3D | null = null;
    let cape: THREE.Object3D | null = null;
    let capeBaseRotX = 0;
    const limbs: ArticulatedLimb[] = [];
    let setHitFlash = (_v: number) => {};

    if (gltf) {
      const cloned = gltf.scene.clone(true);
      cloned.traverse((n) => {
        if (n.name.includes('Sunglasses')) sunglasses = n;
        if (n.name.includes('HairPompadour')) pompadour = n;
        if (n.name.includes('HairAfro')) {
          afro = n;
          n.visible = false;
        }
        if (n.name.includes('Boss_Cape')) {
          cape = n;
          capeBaseRotX = n.rotation.x;
        }
        if (n.name.startsWith('Limb_')) {
          limbs.push({
            node: n,
            name: n.name,
            baseRotX: n.rotation.x,
            baseRotY: n.rotation.y,
            baseRotZ: n.rotation.z,
          });
        }
        const m = n as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = true;
          m.receiveShadow = true;
        }
      });
      setHitFlash = applyToonRimAndFlash(cloned, '#E4A8FF', 0.45);
      root.add(cloned);
    }
    return { root, sunglasses, pompadour, afro, cape, capeBaseRotX, limbs, setHitFlash };
  }
}
