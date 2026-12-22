import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { GameTuning } from '../config/tuning';

export class LightingPipeline {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly fillLight: THREE.DirectionalLight;
  readonly fog: THREE.FogExp2;

  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private renderTarget: THREE.WebGLRenderTarget;
  private sunOffset = new THREE.Vector3(95, 138, 72);

  constructor(canvas: HTMLCanvasElement, tuning: GameTuning) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#53b8ff');
    // 通透清澈天蓝远景雾（近景保持锐利饱和，远景柔和融海天）
    this.fog = new THREE.FogExp2('#70c6ff', tuning.fogDensity);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      tuning.baseFov,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.3,
      1900,
    );

    // 真实环境反射光（IBL）：精准克制强度，给烤漆清漆高光而不洗白漫反射
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.36;

    // 蓝紫冷调柔和环境补光：暗部清澈带冷蓝紫、彻底杜绝死黑与惨白
    this.hemiLight = new THREE.HemisphereLight('#9cdbff', '#585aa6', 0.64);
    this.scene.add(this.hemiLight);

    // 暖阳主光（动态跟随主角车辆保证阴影时刻锐利干净）
    this.sunLight = new THREE.DirectionalLight('#ffefcc', tuning.sunIntensity);
    this.sunLight.position.copy(this.sunOffset);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.04;
    const sc = this.sunLight.shadow.camera;
    sc.near = 20;
    sc.far = 360;
    sc.left = -78;
    sc.right = 78;
    sc.top = 78;
    sc.bottom = -78;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 轻柔蓝紫背光轮廓补光，突出赛车圆润体积感
    this.fillLight = new THREE.DirectionalLight('#6b9dff', 0.3);
    this.fillLight.position.set(-90, 56, -84);
    this.scene.add(this.fillLight);

    // HalfFloatType HDR 后处理管线 + 严格选择性轻度泛光（threshold=1.32 仅让火花/加速带/灯芯轻泛光，路面和白壳绝不过曝！）
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderTarget = new THREE.WebGLRenderTarget(w * dpr, h * dpr, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    this.composer = new EffectComposer(this.renderer, this.renderTarget);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      tuning.bloomStrength,
      0.24,
      1.32,
    );
    const outputPass = new OutputPass();

    this.composer.addPass(renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(outputPass);
  }

  applyTuning(tuning: GameTuning): void {
    this.bloomPass.strength = tuning.bloomStrength;
    this.fog.density = tuning.fogDensity;
    this.sunLight.intensity = tuning.sunIntensity;
  }

  updateShadowAnchor(focusPos: THREE.Vector3): void {
    // 将阴影相机对齐体素步进网格，避免移动时阴影边缘抖动
    const snap = 1.5;
    const fx = Math.round(focusPos.x / snap) * snap;
    const fy = Math.round(focusPos.y / snap) * snap;
    const fz = Math.round(focusPos.z / snap) * snap;
    this.sunLight.target.position.set(fx, fy, fz);
    this.sunLight.position.set(
      fx + this.sunOffset.x,
      fy + this.sunOffset.y,
      fz + this.sunOffset.z,
    );
    this.sunLight.target.updateMatrixWorld();
  }

  resize(): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  render(): void {
    this.renderer.info.autoReset = false;
    this.renderer.info.reset();
    this.composer.render();
  }

  dispose(): void {
    this.composer.dispose();
    this.renderTarget.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
