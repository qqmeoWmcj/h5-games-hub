import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPixelatedPass } from 'three/examples/jsm/postprocessing/RenderPixelatedPass.js';
import type { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createImpactPostPass,
  resetImpactPostUniforms,
  setImpactTargetWorldPos,
} from '../vfx/ImpactPostPass';

export interface RendererDiagnostics {
  drawCalls: number;
  triangles: number;
  textures: number;
  geometries: number;
  lowPerf: boolean;
}

export class Engine {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly worldGroup = new THREE.Group();
  public readonly vfxGroup = new THREE.Group();

  private composer: EffectComposer;
  private renderPass: RenderPass;
  private pixelPass: RenderPixelatedPass;
  private bloomPass: UnrealBloomPass;
  private outputPass: OutputPass;
  private impactPass: ShaderPass;
  private pmremEnv: THREE.Texture;

  public lowPerf = false;
  public pixelFilterEnabled = false;
  public isInHitStop = false;

  private hitStopTimer = 0;
  private timeScale = 1.0;
  private timeScaleTimer = 0;
  private accum = 0;
  private readonly fixedDt = 1 / 60;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;

  // Optical shockwave state (runs on real rawDt even during Hitstop!)
  private shockActive = false;
  private shockProgress = 0;
  private shockStrength = 0;
  private chromaVal = 0;
  private flashVal = 0;
  private opticalAnchor = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement) {
    const params = new URLSearchParams(window.location.search);
    this.lowPerf = params.get('lowperf') === '1' || Boolean(navigator.webdriver);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.lowPerf,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.lowPerf ? 1.25 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#8CE0FF');
    this.scene.fog = new THREE.Fog('#A8E4FF', 50, 205);
    this.scene.add(this.worldGroup);
    this.scene.add(this.vfxGroup);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.pmremEnv;
    this.scene.environmentIntensity = 0.50;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(39, window.innerWidth / window.innerHeight, 0.25, 320);
    this.camera.position.set(0, 8, 13);

    this.setupLights();

    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType,
      samples: this.lowPerf ? 0 : 2,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.pixelPass = new RenderPixelatedPass(3, this.scene, this.camera, {
      normalEdgeStrength: 0.28,
      depthEdgeStrength: 0.36,
    });
    this.pixelPass.enabled = false;

    // Selective HDR Bloom: high threshold >= 1.38 keeps ground & toys crisp while stars/galaxies shine
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.26, 0.22, 1.38);
    this.bloomPass.enabled = !this.lowPerf;
    this.outputPass = new OutputPass();
    this.impactPass = createImpactPostPass(window.innerWidth / Math.max(1, window.innerHeight));

    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.pixelPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);
    this.composer.addPass(this.impactPass);

    window.addEventListener('resize', this.onResize);
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight('#8CD6FF', '#7AC765', 0.90);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF8E7', 1.30);
    sun.position.set(22, 42, 26);
    sun.castShadow = true;
    sun.shadow.mapSize.set(this.lowPerf ? 1024 : 2048, this.lowPerf ? 1024 : 2048);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 145;
    const d = 48;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0006;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight('#8CD8FF', 0.42);
    rim.position.set(-20, 14, -24);
    this.scene.add(rim);
  }

  public warmupShaders(): void {
    this.renderer.compile(this.scene, this.camera);
  }

  public getDiagnostics(): RendererDiagnostics {
    return {
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      textures: this.renderer.info.memory.textures,
      geometries: this.renderer.info.memory.geometries,
      lowPerf: this.lowPerf,
    };
  }

  public setPixelFilter(enabled: boolean): void {
    this.pixelFilterEnabled = enabled;
    this.renderPass.enabled = !enabled;
    this.pixelPass.enabled = enabled;
  }

  public triggerHitStop(sec: number): void {
    this.hitStopTimer = Math.max(this.hitStopTimer, sec);
  }

  public triggerImpactOptical(
    worldPos: THREE.Vector3,
    strength = 0.85,
    chroma = 0.008,
    flash = 0.14,
  ): void {
    this.opticalAnchor.copy(worldPos);
    this.shockActive = true;
    this.shockProgress = 0.02;
    this.shockStrength = Math.max(this.shockStrength, strength);
    this.chromaVal = Math.max(this.chromaVal, chroma);
    this.flashVal = Math.max(this.flashVal, flash);
  }

  private stepOptical(rawDt: number): void {
    const u = this.impactPass.uniforms;
    u.uTime.value = this.elapsed;

    if (this.shockActive) {
      this.shockProgress += rawDt * 2.7;
      setImpactTargetWorldPos(this.impactPass, this.opticalAnchor, this.camera);
      if (this.shockProgress >= 1.0) {
        this.shockActive = false;
        this.shockProgress = 0;
        this.shockStrength = 0;
      }
    }

    this.chromaVal = Math.max(0, this.chromaVal - rawDt * 0.06);
    this.flashVal = Math.max(0, this.flashVal - rawDt * 1.1);

    u.uShockwaveProgress.value = this.shockProgress;
    u.uShockwaveStrength.value = this.shockStrength;
    u.uChroma.value = this.chromaVal;
    u.uFlash.value = this.flashVal;
  }

  public setSlowMotion(scale: number, durationSec: number): void {
    this.timeScale = Math.max(0.08, Math.min(2.0, scale));
    this.timeScaleTimer = durationSec;
  }

  public startLoop(onFixedUpdate: (dt: number, elapsed: number) => void, onRender: (dt: number, elapsed: number) => void): void {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.stepOptical(rawDt);

      if (this.hitStopTimer > 0) {
        this.isInHitStop = true;
        this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
        // Sakurai Hitstop law: simulation pauses while camera shake, particles & optical waves keep advancing!
        onRender(rawDt, this.elapsed);
        this.composer.render();
        return;
      }
      this.isInHitStop = false;

      if (this.timeScaleTimer > 0) {
        this.timeScaleTimer -= rawDt;
        if (this.timeScaleTimer <= 0) this.timeScale = 1.0;
      }

      const simDt = rawDt * this.timeScale;
      this.accum += simDt;
      while (this.accum >= this.fixedDt) {
        this.elapsed += this.fixedDt;
        onFixedUpdate(this.fixedDt, this.elapsed);
        this.accum -= this.fixedDt;
      }

      onRender(simDt, this.elapsed);
      this.composer.render();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private onResize = (): void => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.impactPass.uniforms.uAspect.value = w / h;
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    resetImpactPostUniforms(this.impactPass);
    this.pmremEnv.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
