import './ui/style.css';
import * as THREE from 'three';
import { Engine } from './core/Engine';
import { CameraDirector } from './core/CameraDirector';
import { InputManager } from './core/InputManager';
import { DevConsole } from './core/DevConsole';
import { NintendoAudio } from './audio/NintendoAudio';
import { PixelVFXSystem } from './vfx/PixelVFXSystem';
import { buildEnvironmentShaders } from './vfx/EnvironmentShaders';
import { AssetLoader } from './entities/AssetLoader';
import { PlayerController } from './entities/PlayerController';
import { EnemyManager } from './entities/EnemyManager';
import { BossJiahao } from './entities/BossJiahao';
import { InteractivePropsManager } from './world/InteractiveProps';
import { SunnyBayLevel, ZONES } from './world/SunnyBayLevel';
import { MinimalHud } from './ui/MinimalHud';
import type { GamePhase, HeroId, HudSnapshot } from './types';

declare global {
  interface Window {
    render_game_to_text?: () => string;
  }
}

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const hudRoot = document.getElementById('hud-root') as HTMLElement;

  const engine = new Engine(canvas);
  const cameraDir = new CameraDirector();
  const input = new InputManager(canvas);
  const audio = new NintendoAudio();
  const vfx = new PixelVFXSystem(engine.vfxGroup);
  const assets = new AssetLoader();

  await assets.preloadAll();

  const props = new InteractivePropsManager(engine.worldGroup, assets, vfx, audio);
  const level = new SunnyBayLevel(engine.worldGroup, assets, vfx.atlas, props);
  const envShaders = buildEnvironmentShaders(engine.worldGroup, {
    ...level.waterBounds,
    y: level.waterLevel,
  });

  const enemies = new EnemyManager(engine.worldGroup, assets, vfx, audio);
  const boss = new BossJiahao(
    engine.worldGroup,
    assets,
    vfx,
    audio,
    cameraDir,
    engine,
    level.arenaCenter,
    level.arenaPillars,
  );

  let phase: GamePhase = 'title';
  let coins = 0;
  let stars = 0;
  let rescued = 0;
  let elapsedRun = 0;
  let hintText = '';
  let hintTimer = 0;
  let waterSplashAmp = 0;
  const waterSplashPos = new THREE.Vector3();

  const showHint = (msg: string, sec = 2.6) => {
    hintText = msg;
    hintTimer = sec;
  };

  const player = new PlayerController(assets, engine.worldGroup, vfx, audio, {
    onJump: (x, y, z, isDouble) => {
      audio.playSfx(isDouble ? 'double_jump' : 'jump', 1.0, 0.85);
      if (isDouble) {
        vfx.spawnBurst('star', x, y + 0.1, z, 7, 3.6, 0.65, 1.35);
        vfx.spawnRing(x, y + 0.08, z, 2.2, '#7CEEFF', 0.32);
      } else {
        vfx.spawnBurst('smoke', x, y + 0.1, z, 5, 2.4, 0.55);
      }
    },
    onLand: (x, y, z, speedY) => {
      if (speedY > 6) {
        audio.playSfx('land', 1.0, 0.72);
        vfx.spawnBurst('smoke', x, y + 0.08, z, 4, 2.0, 0.5);
      }
    },
    onPoundImpact: (x, y, z) => {
      audio.playSfx('pound_impact', 1.0, 1.0, true);
      engine.triggerHitStop(0.085);
      engine.triggerImpactOptical(player.body.pos, 0.72, 0.006, 0.10);
      cameraDir.addTrauma(0.42);
      vfx.spawnRing(x, y + 0.06, z, 4.8, '#FFE24A', 0.44);
      vfx.spawnBurst('star', x, y + 0.25, z, 12, 5.4, 0.85, 1.45);
    },
    onSplash: (x, y, z) => {
      waterSplashAmp = 1.0;
      waterSplashPos.set(x, y, z);
      vfx.spawnBurst('bubble', x, y + 0.2, z, 8, 3.8, 0.7);
      audio.playSfx('bubble_pop', 0.9, 0.75);
    },
    onStepDust: (x, y, z) => {
      vfx.spawnSprite('smoke', x, y + 0.08, z, (Math.random() - 0.5) * 0.8, 0.8, (Math.random() - 0.5) * 0.8, 0.42, 0.1, 0.32);
    },
  });
  player.resetAt(...ZONES[0].spawn);

  // Pre-compile all shaders during title load to prevent first-cast stutter
  engine.warmupShaders();

  const startGame = () => {
    audio.unlock();
    audio.playBgm('sunny_bay');
    audio.playSfx('transform', 1.15, 0.85);
    phase = 'playing';
    showHint('前往阳光奶酪湾探索，长按 J 吸入小怪或贩卖机，Shift 可空中前扑！', 3.6);
  };

  const resetFullRun = () => {
    coins = 0;
    stars = 0;
    rescued = 0;
    elapsedRun = 0;
    player.fullReset(...ZONES[0].spawn);
    boss.reset();
    enemies.spawnInitial();
    for (const st of props.stars) { st.collected = false; st.mesh.visible = true; }
    for (const c of props.coins) { c.collected = false; c.mesh.visible = true; }
    for (const cg of props.cages) { cg.freed = false; cg.mesh.visible = true; }
    for (const vm of props.vendings) { vm.available = true; vm.mesh.visible = true; vm.mesh.position.copy(vm.pos); }
    for (const cr of props.crates) { cr.alive = true; cr.mesh.visible = true; }
    for (const mp of props.memePickups) { mp.collected = false; mp.mesh.visible = true; }
    if (props.beachBall) {
      props.beachBall.pos.set(-1.6, 0.0, 12.2);
      props.beachBall.vel.set(0, 0, 0);
      props.beachBall.scoredOnce = false;
    }
    phase = 'playing';
    audio.playBgm('sunny_bay');
  };

  const hud = new MinimalHud(hudRoot, input, {
    onStartGame: startGame,
    onRestart: resetFullRun,
    onContinueExplore: () => { phase = 'playing'; audio.playBgm('sunny_bay'); },
    onToggleMute: () => { audio.unlock(); audio.setMuted(!audio.muted); },
    onTogglePixel: () => { engine.setPixelFilter(!engine.pixelFilterEnabled); },
  });

  let slowMoOn = false;
  const devConsole = new DevConsole({
    teleportZone: (idx) => {
      audio.unlock();
      if (phase === 'title') phase = 'playing';
      const z = ZONES[idx] || ZONES[0];
      player.resetAt(...z.spawn);
      cameraDir.setZoneFraming(z.camDist, z.camPitch);
      if (idx === 4 && !boss.active) {
        boss.startFight(player.hasFrogMilk);
      }
    },
    setAbility: (ab) => player.setAbility(ab, true),
    setMemeHat: (hat) => player.setMemeHat(hat),
    switchHero: (h: HeroId) => player.switchHero(h),
    toggleInvincible: () => {
      player.invincibilityCheat = !player.invincibilityCheat;
      return player.invincibilityCheat;
    },
    toggleSlowMo: () => {
      slowMoOn = !slowMoOn;
      engine.setSlowMotion(slowMoOn ? 0.25 : 1.0, slowMoOn ? 999 : 0.01);
      return slowMoOn;
    },
    togglePixelPass: () => {
      engine.setPixelFilter(!engine.pixelFilterEnabled);
      return engine.pixelFilterEnabled;
    },
    startBossPhase: (p) => {
      audio.unlock();
      if (phase === 'title') phase = 'playing';
      player.resetAt(0, 6.2, -58);
      boss.forcePhase(p);
    },
    triggerBossDefeat: () => {
      if (!boss.active) {
        player.resetAt(0, 6.2, -58);
        boss.forcePhase(3);
      }
      boss.triggerDefeat();
    },
  });

  let currentZoneName = ZONES[0].name;

  const updateZoneFraming = () => {
    let best = ZONES[0];
    let bestD = Infinity;
    for (const z of ZONES) {
      const d = Math.hypot(player.body.pos.x - z.center[0], player.body.pos.z - z.center[2]);
      if (d < bestD) {
        bestD = d;
        best = z;
      }
    }
    currentZoneName = best.name;
    cameraDir.setZoneFraming(best.camDist, best.camPitch);
  };

  window.render_game_to_text = () =>
    JSON.stringify({
      phase,
      zone: currentZoneName,
      player: {
        heroId: player.heroId,
        ability: player.ability,
        hp: player.hp,
        maxHp: player.maxHp,
        grounded: player.body.grounded,
        pos: [
          Number(player.body.pos.x.toFixed(2)),
          Number(player.body.pos.y.toFixed(2)),
          Number(player.body.pos.z.toFixed(2)),
        ],
        vel: [
          Number(player.body.vel.x.toFixed(2)),
          Number(player.body.vel.y.toFixed(2)),
          Number(player.body.vel.z.toFixed(2)),
        ],
      },
      collectibles: {
        coins,
        stars,
        rescued,
        goalScored: Boolean(props.beachBall?.scoredOnce),
      },
      boss: {
        active: boss.active,
        phase: boss.phase,
        hp: boss.hp,
        state: boss.state,
      },
      diagnostics: engine.getDiagnostics(),
    });

  engine.startLoop(
    (dt, elapsed) => {
      audio.step(dt);
      level.step(dt, elapsed);
      waterSplashAmp = Math.max(0, waterSplashAmp - dt * 1.8);
      envShaders.update(elapsed, waterSplashPos, waterSplashAmp);

      if (hintTimer > 0) {
        hintTimer -= dt;
        if (hintTimer <= 0) hintText = '';
      }

      const inp = input.sample(dt);
      if (phase === 'title') {
        for (const npc of props.campNpcs) {
          if (npc.spinner1KB) npc.spinner1KB.rotation.z += dt * 4.2;
          npc.rigRoot.position.y = npc.pos.y + Math.abs(Math.sin(elapsed * 3.0 + npc.pos.x)) * 0.1;
        }
        if (inp.jumpPressed || inp.actionPressed) startGame();
        return;
      }

      if (phase === 'victory' || phase === 'defeat') return;

      elapsedRun += dt;
      if (Math.abs(inp.camOrbitDelta) > 0.0001) {
        cameraDir.addYaw(inp.camOrbitDelta);
      }

      player.step(inp, level.platforms, dt, elapsed, level.waterLevel, level.waterBounds);
      if (inp.jumpPressed) input.consumeJump();
      if (inp.actionPressed) input.consumeAction();
      if (inp.dashPressed) input.consumeDash();
      if (inp.poundPressed) input.consumePound();
      if (inp.spitOrDropPressed) input.consumeSpit();
      if (inp.laughPressed) {
        input.consumeLaugh();
        props.cheerCamp();
      }

      // Safety respawn if fallen off island
      if (player.body.pos.y < -8) {
        player.resetAt(...ZONES[0].spawn);
        showHint('掉进大海啦！已回到沙滩营地~', 2.0);
      }

      updateZoneFraming();

      // Projectiles hitting crates, breakable walls, beach ball, enemies, boss
      for (const proj of player.projectiles) {
        if (!proj.active) continue;
        if (props.kickBallFromProjectile(proj.mesh.position, proj.vel)) {
          proj.active = false;
          continue;
        }
        for (const wall of props.breakWalls) {
          if (!wall.broken && proj.mesh.position.distanceTo(wall.pos) < 2.2) {
            proj.active = false;
            const dmg = proj.kind === 'soda_can' || proj.kind === 'star_spit' ? 1 : 0.6;
            props.damageBreakWall(wall, level.platforms, dmg);
            cameraDir.addTrauma(0.3);
          }
        }
        for (const cr of props.crates) {
          if (cr.alive && proj.mesh.position.distanceTo(cr.pos) < 1.2) {
            proj.active = false;
            props.breakCrate(cr, level.platforms);
            coins += 3;
          }
        }
        for (const e of enemies.enemies) {
          if (e.alive && proj.mesh.position.distanceTo(e.pos) < 1.3) {
            proj.active = false;
            const killed = enemies.damageEnemy(e, proj.kind === 'star_spit' ? 3 : 2, proj.vel.x, proj.vel.z);
            engine.triggerHitStop(killed ? 0.045 : 0.030);
          }
        }
        if (boss.active && proj.mesh.position.distanceTo(new THREE.Vector3(boss.pos.x, boss.pos.y + 1.2, boss.pos.z)) < 2.0) {
          proj.active = false;
          boss.takeDamage(proj.kind === 'star_spit' ? 2 : 1, false);
        }
      }

      // Melee Star-Slap hitting enemies / boss
      if (player.ability === 'star' && player.isParryActive()) {
        for (const e of enemies.enemies) {
          if (e.alive && e.pos.distanceTo(player.body.pos) < 2.5) {
            const killed = enemies.damageEnemy(e, 2, e.pos.x - player.body.pos.x, e.pos.z - player.body.pos.z);
            engine.triggerHitStop(killed ? 0.045 : 0.030);
          }
        }
        if (boss.active && boss.pos.distanceTo(player.body.pos) < 3.0) {
          boss.takeDamage(1, false);
        }
      }

      // Enemies
      enemies.step(
        player.body.pos,
        player.yaw,
        player.isInhaling,
        player.isParryActive() || player.isDashingOrDiving(),
        player.isPoundingImpactFrame(),
        player.body.vel.y,
        dt,
        elapsed,
        {
          onSwallowEnemy: (ab) => {
            player.setAbility(ab, true);
            const names = { fire: '爆竹火蛙', bubble: '啵啵水泡蛙', star: '星光巨掌蛙' };
            showHint(`复制成功：${names[ab]}！`, 2.4);
          },
          onStompEnemy: () => {
            player.body.vel.y = 11.2;
            cameraDir.addTrauma(0.18);
          },
          onEnemyHit: (_pos, killed) => {
            engine.triggerHitStop(killed ? 0.048 : 0.032);
          },
          onPlayerHit: (kx, kz) => {
            if (player.damage(1, kx, kz) && player.hp <= 0) phase = 'defeat';
          },
        },
      );

      // Interactive Diorama Props
      props.updateAndInteract(
        player.body.pos,
        player.body.vel,
        player.isPoundingImpactFrame(),
        player.isParryActive() || player.isDashingOrDiving(),
        player.isInhaling,
        player.yaw,
        level.platforms,
        dt,
        elapsed,
        {
          onCoin: () => { coins += 1; },
          onStar: () => {
            stars += 1;
            showHint(`获得大金能量星 (${stars} / 5)！`, 2.4);
          },
          onRescue: (_heroId, name) => {
            rescued += 1;
            showHint(`成功救出奶家人：${name}！`, 2.8);
          },
          onSwallowVending: () => {
            player.setAbility('vending', true);
            showHint('塞满嘴贩卖机！按 J 连续发射汽水罐轰开石墙！', 3.4);
          },
          onPickupFrogMilk: () => {
            player.hasFrogMilk = true;
            player.heal(2);
            audio.playSfx('transform', 1.2, 0.9);
            showHint('拾取《野生蛙奶》！回满活力，进 Boss 战触发彩蛋！', 3.0);
          },
          onPickupMemeHat: (hat) => {
            player.setMemeHat(hat);
            showHint(hat === 'lychee' ? '戴上「失去荔枝」红刺头套！' : '戴上「绅士高礼帽」移动加速！', 2.8);
          },
          onSwitchBridge: () => {
            level.activateBridge();
            cameraDir.addTrauma(0.32);
            cameraDir.playCinematic(
              new THREE.Vector3(6.5, 4.8, -7.2),
              new THREE.Vector3(11.5, 0.85, -15.0),
              1.35,
            );
            showHint('彩虹桥升起！通往复古贩卖机广场！', 3.0);
          },
          onGoalScored: (firstTime) => {
            coins += firstTime ? 10 : 3;
            cameraDir.addTrauma(0.35);
            engine.triggerImpactOptical(level.worldKit.goalPos, 0.72, 0.006, 0.12);
            showHint(firstTime ? '奶酪球射门得分！奖励 10 金币与全营地欢呼！' : '漂亮射门！奖励 3 枚金币！', 2.8);
          },
          onEnterBossPortal: () => {
            if (!boss.active && boss.state !== 'defeated') {
              player.resetAt(0, 6.2, -57);
              boss.startFight(player.hasFrogMilk);
              showHint('「雷霆嘉豪王」降临！吸入闪光金扑克牌反击破防！', 3.6);
            }
          },
          onSpringBounce: (power) => {
            player.body.vel.y = power;
            player.body.grounded = false;
            player.body.airJumpsLeft = 1;
          },
          onSwitchHeroPreview: (hid) => player.switchHero(hid),
        },
      );

      // Boss Jiahao
      boss.step(player.body.pos, player.isInhaling, player.isParryActive(), player.yaw, dt, elapsed, {
        onPlayerDamaged: (kx, kz) => {
          if (player.damage(1, kx, kz) && player.hp <= 0) phase = 'defeat';
        },
        onDefeatFinished: (starPos) => {
          level.spawnGoldenStar(5, starPos.x, starPos.y, starPos.z);
          stars = Math.min(5, stars + 1);
          phase = 'victory';
          audio.playSfx('victory_fanfare', 1.0, 1.0);
          player.triggerBellyLaugh(true);
          try {
            const raw = localStorage.getItem('naiwa_odyssey_best_v2');
            const prev = raw ? (JSON.parse(raw) as { bestStars?: number; bestSec?: number }) : {};
            const bestStars = Math.max(stars, prev.bestStars || 0);
            const bestSec = prev.bestSec ? Math.min(Math.floor(elapsedRun), prev.bestSec) : Math.floor(elapsedRun);
            localStorage.setItem('naiwa_odyssey_best_v2', JSON.stringify({ bestStars, bestSec }));
          } catch {
            // ignore storage errors
          }
        },
      });
    },
    (dt, elapsed) => {
      // Keeps VFX particles & visual tremble running smoothly even during Sakurai Hitstop frames!
      vfx.update(dt, elapsed, player.isInhaling, player.body.pos, player.yaw);
      if (engine.isInHitStop) {
        player.updateHitStopVisual(dt, elapsed);
        boss.updateHitStopVisual(dt, elapsed);
      }

      if (phase === 'title') {
        cameraDir.updateTitleOrbit(engine.camera, new THREE.Vector3(0, 0.6, 7.2), elapsed);
      } else {
        cameraDir.updateFollow(
          engine.camera,
          player.body.pos,
          player.body.vel,
          dt,
          elapsed,
          boss.active && boss.state !== 'defeated' ? boss.pos : null,
        );
      }

      const snap: HudSnapshot = {
        phase,
        hp: player.hp,
        maxHp: player.maxHp,
        coins,
        stars,
        maxStars: 5,
        rescued,
        maxRescued: 3,
        ability: player.ability,
        memeHat: player.memeHat,
        hasFrogMilk: player.hasFrogMilk,
        heroId: player.heroId,
        zoneName: currentZoneName,
        pixelFilter: engine.pixelFilterEnabled,
        muted: audio.muted,
        bossActive: boss.active && boss.state !== 'defeated',
        bossHp: boss.hp,
        bossMaxHp: boss.maxHp,
        bossPhase: boss.phase,
        bossName: '雷霆嘉豪王',
        bossTitle: 'B站抽象三梗合体王',
        elapsedSec: elapsedRun,
        hintText,
        isTouch: input.isTouchDevice,
      };
      hud.sync(snap);

      if (Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) {
        const d = engine.getDiagnostics();
        devConsole.updateDiag(`DC:${d.drawCalls} | Tri:${d.triangles} | Tex:${d.textures} | Geo:${d.geometries}`);
      }
    },
  );
}

void bootstrap();
