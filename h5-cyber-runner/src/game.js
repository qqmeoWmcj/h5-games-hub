// Main Game Loop, Scene Manager, Input Handler & Physics Coordinator
// Adhering strictly to 'game-feel', 'game-ui-ux', 'platformer', and 'router' skills

class CyberRunnerGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // Reference Resolution: 960x540 (16:9)
    this.W = 960;
    this.H = 540;
    this.groundY = 460;

    // Gameplay parameters
    this.baseSpeed = 340;
    this.gameSpeed = this.baseSpeed;
    this.maxSpeed = 620;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.coins = 0;
    this.shields = 3;
    this.highScore = parseInt(localStorage.getItem('cyber_runner_highscore') || '0', 10);

    // Dash Energy (0 - 100)
    this.energy = 100;
    this.maxEnergy = 100;

    // Time & Hit-stop state (from game-feel skill)
    this.hitStopTimer = 0;
    this.lastTime = performance.now();
    this.spawnTimer = 0;
    this.gemTimer = 0;

    // Entities
    this.player = new window.Player(this.groundY);
    this.obstacles = [];
    this.gems = [];

    // State: TITLE, PLAYING, GAMEOVER
    this.gameState = 'TITLE';

    // Parallax background layers
    this.bgOffsets = [0, 0, 0];

    // DOM UI bindings
    this.initDOM();
    this.initInputs();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Start Animation Loop
    requestAnimationFrame((t) => this.loop(t));
  }

  initDOM() {
    this.scoreEl = document.getElementById('scoreVal');
    this.comboEl = document.getElementById('comboVal');
    this.highScoreEl = document.getElementById('highScoreVal');
    this.energyFillEl = document.getElementById('energyFill');
    this.shieldHeartsEl = document.getElementById('shieldHearts');
    this.titleScreen = document.getElementById('title-screen');
    this.gameoverScreen = document.getElementById('gameover-screen');
    this.finalScoreEl = document.getElementById('finalScore');
    this.finalHighScoreEl = document.getElementById('finalHighScore');
    this.finalCoinsEl = document.getElementById('finalCoins');
    this.gameoverReasonEl = document.getElementById('gameoverReason');

    this.highScoreEl.innerText = this.highScore;

    document.getElementById('startBtn').addEventListener('click', () => this.startGame());
    document.getElementById('restartBtn').addEventListener('click', () => this.startGame());

    const shakeToggle = document.getElementById('shakeToggle');
    shakeToggle.addEventListener('change', (e) => {
      window.CameraShake.enabled = e.target.checked;
    });

    const soundToggle = document.getElementById('soundToggle');
    soundToggle.addEventListener('change', (e) => {
      window.AudioManager.enabled = e.target.checked;
    });
  }

  resizeCanvas() {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.W * dpr;
    this.canvas.height = this.H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initInputs() {
    const triggerJump = () => {
      window.AudioManager.init();
      if (this.gameState === 'PLAYING') this.player.jump();
    };

    const triggerSlide = () => {
      window.AudioManager.init();
      if (this.gameState === 'PLAYING') this.player.slide();
    };

    const triggerDash = () => {
      window.AudioManager.init();
      if (this.gameState === 'PLAYING' && this.energy >= 35) {
        if (this.player.dash()) {
          this.energy = Math.max(0, this.energy - 35);
          this.updateEnergyBar();
        }
      }
    };

    // Keyboard handlers
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        triggerSlide();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyJ') {
        e.preventDefault();
        triggerDash();
      }
    });

    // Mobile touch handlers
    const bindTouch = (id, fn) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          fn();
        }, { passive: false });
      }
    };

    bindTouch('touchJump', triggerJump);
    bindTouch('touchSlide', triggerSlide);
    bindTouch('touchDash', triggerDash);
  }

  startGame() {
    window.AudioManager.init();
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.coins = 0;
    this.shields = 3;
    this.energy = 100;
    this.gameSpeed = this.baseSpeed;
    this.player.reset();
    this.obstacles = [];
    this.gems = [];
    window.ParticleSystem.reset();

    this.updateHUD();
    this.updateEnergyBar();

    this.titleScreen.classList.remove('active');
    this.gameoverScreen.classList.remove('active');
    this.gameState = 'PLAYING';
  }

  triggerHitStop(duration = 0.05) {
    // Hit-stop halts simulation for dramatic impact (from game-feel skill)
    this.hitStopTimer = duration;
  }

  gameOver(reason) {
    this.gameState = 'GAMEOVER';
    window.AudioManager.playGameOver();
    window.CameraShake.addTrauma(0.8); // Large trauma

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('cyber_runner_highscore', this.highScore.toString());
    }

    this.finalScoreEl.innerText = this.score;
    this.finalHighScoreEl.innerText = this.highScore;
    this.finalCoinsEl.innerText = this.coins;
    this.gameoverReasonEl.innerText = reason;
    this.gameoverScreen.classList.add('active');
  }

  checkCollision(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  update(dt) {
    if (this.gameState !== 'PLAYING') return;

    // Hit-stop countdown (scaled simulation time vs real time)
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      window.CameraShake.update(dt);
      return; // Freeze movement during hit-stop
    }

    // Camera and particles always update with dt
    window.CameraShake.update(dt);
    window.ParticleSystem.update(dt);

    // Increase game speed progressively
    this.gameSpeed = Math.min(this.maxSpeed, this.gameSpeed + 4.5 * dt);
    this.score += Math.floor(this.gameSpeed * dt * 0.1 * this.combo);

    // Passive energy recharge
    this.energy = Math.min(this.maxEnergy, this.energy + 12 * dt);
    this.updateEnergyBar();

    // Combo timer decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboEl.innerText = `x${this.combo.toFixed(1)}`;
      }
    }

    // Parallax background scroll
    this.bgOffsets[0] = (this.bgOffsets[0] + this.gameSpeed * 0.1 * dt) % this.W;
    this.bgOffsets[1] = (this.bgOffsets[1] + this.gameSpeed * 0.3 * dt) % this.W;
    this.bgOffsets[2] = (this.bgOffsets[2] + this.gameSpeed * 0.7 * dt) % this.W;

    // Update Player
    this.player.update(dt);

    // Spawn Obstacles
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const types = ['BARRICADE', 'LASER', 'DRONE'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      this.obstacles.push(new window.Obstacle(chosenType, this.W + 20, this.groundY));
      this.spawnTimer = 1.3 + Math.random() * 1.5 - (this.gameSpeed / this.maxSpeed) * 0.5;
    }

    // Spawn Gems
    this.gemTimer -= dt;
    if (this.gemTimer <= 0) {
      const gemY = this.groundY - (40 + Math.random() * 80);
      this.gems.push(new window.EnergyGem(this.W + 20, gemY));
      this.gemTimer = 0.8 + Math.random() * 1.2;
    }

    // Update & Collide Obstacles
    const playerHitbox = this.player.getHitbox();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.update(this.gameSpeed, dt);

      if (this.checkCollision(playerHitbox, obs.getHitbox())) {
        if (this.player.state === 'DASH') {
          // Dash destroys obstacle with feedback!
          obs.markedForDeletion = true;
          this.score += 250;
          this.triggerHitStop(0.04);
          window.CameraShake.addTrauma(0.4);
          window.AudioManager.playHit();
          window.ParticleSystem.spawn(obs.x + obs.width / 2, obs.y + obs.height / 2, 24, obs.color, 4, 4);
          window.ParticleSystem.addPopup(obs.x, obs.y, '+250 DESTROYED', '#f43f5e');
        } else if (this.player.invulnerableTimer <= 0) {
          // Player hurt
          this.shields--;
          this.updateHUD();
          this.triggerHitStop(0.08); // Longer hit stop on hurt
          window.CameraShake.addTrauma(0.65);
          window.AudioManager.playHit();
          window.ParticleSystem.spawn(this.player.x, this.player.y, 20, '#f43f5e', 4, 3);
          this.player.invulnerableTimer = 1.2; // 1.2s invulnerability

          if (this.shields <= 0) {
            this.gameOver(`被 ${obs.type} 击毁`);
            return;
          }
        }
      }

      if (obs.markedForDeletion) {
        this.obstacles.splice(i, 1);
      }
    }

    // Update & Collect Gems
    for (let i = this.gems.length - 1; i >= 0; i--) {
      const gem = this.gems[i];
      gem.update(this.gameSpeed, dt);

      if (this.checkCollision(playerHitbox, gem.getHitbox())) {
        gem.markedForDeletion = true;
        this.coins++;
        this.combo = Math.min(4.0, this.combo + 0.2);
        this.comboTimer = 2.5; // Reset combo decay
        this.energy = Math.min(this.maxEnergy, this.energy + 8);
        this.score += 100 * this.combo;

        window.AudioManager.playCollect(this.combo);
        window.ParticleSystem.spawn(gem.x, gem.y, 10, '#00f0ff', 3, 2);
        window.ParticleSystem.addPopup(gem.x, gem.y, `+${Math.floor(100 * this.combo)}`, '#00f0ff');
      }

      if (gem.markedForDeletion) {
        this.gems.splice(i, 1);
      }
    }

    this.updateHUD();
  }

  updateHUD() {
    this.scoreEl.innerText = this.score;
    this.comboEl.innerText = `x${this.combo.toFixed(1)}`;
    const hearts = '❤'.repeat(Math.max(0, this.shields));
    this.shieldHeartsEl.innerText = hearts || '💀';
  }

  updateEnergyBar() {
    const pct = Math.max(0, Math.min(100, (this.energy / this.maxEnergy) * 100));
    this.energyFillEl.style.width = `${pct}%`;
  }

  renderBackground() {
    // Cyberpunk Gradient Sky
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.groundY);
    skyGrad.addColorStop(0, '#020617');
    skyGrad.addColorStop(0.7, '#0f172a');
    skyGrad.addColorStop(1, '#1e1b4b');
    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(0, 0, this.W, this.H);

    // Far Skyline (Silhouettes)
    this.ctx.fillStyle = '#0b0f19';
    for (let i = -1; i < 6; i++) {
      const bx = i * 220 - this.bgOffsets[0];
      this.ctx.fillRect(bx, 200, 160, this.groundY - 200);
      this.ctx.fillRect(bx + 40, 140, 80, this.groundY - 140);
    }

    // Mid Buildings with neon windows
    this.ctx.fillStyle = '#111827';
    for (let i = -1; i < 7; i++) {
      const bx = i * 180 - this.bgOffsets[1];
      this.ctx.fillRect(bx, 260, 120, this.groundY - 260);
      // Windows
      this.ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 240, 255, 0.25)' : 'rgba(244, 63, 94, 0.25)';
      this.ctx.fillRect(bx + 15, 290, 8, 8);
      this.ctx.fillRect(bx + 35, 290, 8, 8);
      this.ctx.fillRect(bx + 55, 290, 8, 8);
      this.ctx.fillRect(bx + 15, 320, 8, 8);
      this.ctx.fillRect(bx + 35, 320, 8, 8);
      this.ctx.fillRect(bx + 55, 320, 8, 8);
      this.ctx.fillStyle = '#111827';
    }

    // Grid Highway (Ground)
    const groundGrad = this.ctx.createLinearGradient(0, this.groundY, 0, this.H);
    groundGrad.addColorStop(0, '#090a1a');
    groundGrad.addColorStop(1, '#020308');
    this.ctx.fillStyle = groundGrad;
    this.ctx.fillRect(0, this.groundY, this.W, this.H - this.groundY);

    // Neon Floor Guide Line
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#00f0ff';
    this.ctx.fillStyle = '#00f0ff';
    this.ctx.fillRect(0, this.groundY, this.W, 3);
    this.ctx.shadowBlur = 0;

    // Road Grid Stripes
    this.ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
    for (let i = -1; i < 20; i++) {
      const rx = i * 60 - this.bgOffsets[2];
      this.ctx.fillRect(rx, this.groundY + 3, 2, this.H - this.groundY);
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.W, this.H);

    // Apply Camera Shake offset & rotation
    this.ctx.save();
    window.CameraShake.apply(this.ctx);

    // Render world
    this.renderBackground();

    // Render Obstacles
    for (const obs of this.obstacles) {
      obs.render(this.ctx);
    }

    // Render Gems
    for (const gem of this.gems) {
      gem.render(this.ctx);
    }

    // Render Player
    this.player.render(this.ctx);

    // Render Particle VFX & Popups
    window.ParticleSystem.render(this.ctx);

    this.ctx.restore();
  }

  loop(currentTime) {
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

// Boot game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.GameInstance = new CyberRunnerGame();
});
