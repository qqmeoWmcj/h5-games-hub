// Particle & Visual Feedback Engine
// Follows 'game-feel' skill: Object pooling, decaying trauma shake, easing & popups

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.maxParticles = 300;
  }

  reset() {
    this.particles = [];
    this.popups = [];
  }

  // Spawn particle batch (e.g. sparks, dust, gem burst)
  spawn(x, y, count, color, speed = 3, size = 3, life = 0.5) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift(); // Drop oldest to avoid GC pressure
      }
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.5 + Math.random() * 0.8) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: (0.6 + Math.random() * 0.8) * size,
        color,
        life: 1.0,
        decay: 1.0 / (life * (0.8 + Math.random() * 0.4)),
      });
    }
  }

  // Floating score numbers (e.g. +100, COMBO x2)
  addPopup(x, y, text, color = '#00f0ff') {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      decay: 1.4,
      scale: 1.4, // Anticipation pop
    });
  }

  update(dt) {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94; // Air resistance
      p.vy += 4 * dt; // Slight gravity
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 25 * dt; // Float up
      pop.life -= pop.decay * dt;
      pop.scale = Math.max(1.0, pop.scale - 2.0 * dt);
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    // Render particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    // Render floating popups
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    for (const pop of this.popups) {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.fillStyle = pop.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = pop.color;
      ctx.save();
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale, pop.scale);
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}

// Trauma-based Camera Shake Engine (From game-feel skill: shake = trauma^2)
class CameraShake {
  constructor() {
    this.trauma = 0.0;
    this.decay = 1.6; // Trauma lost per second
    this.maxOffset = { x: 14, y: 10 };
    this.maxRoll = 0.03; // Radians
    this.enabled = true;
    this.offsetX = 0;
    this.offsetY = 0;
    this.rotation = 0;
    this._time = 0;
  }

  addTrauma(amount) {
    if (!this.enabled) return;
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  update(dt) {
    if (this.trauma <= 0) {
      this.offsetX = 0;
      this.offsetY = 0;
      this.rotation = 0;
      return;
    }
    this.trauma = Math.max(0, this.trauma - this.decay * dt);
    const shake = this.trauma * this.trauma;
    this._time += dt * 35.0;

    // Harmonic sum of sines for smooth camera rumble without per-frame buzz
    this.offsetX = this.maxOffset.x * shake * Math.sin(this._time * 1.7);
    this.offsetY = this.maxOffset.y * shake * Math.sin(this._time * 2.3);
    this.rotation = this.maxRoll * shake * Math.sin(this._time * 1.1);
  }

  apply(ctx) {
    if (this.trauma > 0) {
      ctx.translate(this.offsetX, this.offsetY);
      ctx.rotate(this.rotation);
    }
  }
}

window.ParticleSystem = new ParticleSystem();
window.CameraShake = new CameraShake();
