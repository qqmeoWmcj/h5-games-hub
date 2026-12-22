// Entities: Player, Obstacles, Energy Gems
// Features state machine, squash & stretch, coyote time, and collision hitboxes

class Player {
  constructor(groundY) {
    this.groundY = groundY;
    this.width = 36;
    this.height = 54;
    this.x = 120;
    this.y = this.groundY - this.height;
    this.vy = 0;
    this.gravity = 1400; // Pixels / s^2
    this.jumpForce = -520;
    
    // Jump & Coyote time parameters (Platformer skill)
    this.isGrounded = true;
    this.jumpsLeft = 2;
    this.coyoteTime = 0.12; // Seconds
    this.coyoteTimer = 0;
    this.jumpBuffer = 0.1;
    this.jumpBufferTimer = 0;

    // State machine
    this.state = 'RUN'; // RUN, JUMP, SLIDE, DASH, HURT
    this.slideTimer = 0;
    this.dashTimer = 0;
    this.dashDuration = 0.28;
    this.invulnerableTimer = 0;

    // Squash & Stretch for Juice (Game-feel skill)
    this.scaleX = 1.0;
    this.scaleY = 1.0;
    this.animTimer = 0;
  }

  reset() {
    this.y = this.groundY - this.height;
    this.vy = 0;
    this.state = 'RUN';
    this.isGrounded = true;
    this.jumpsLeft = 2;
    this.slideTimer = 0;
    this.dashTimer = 0;
    this.invulnerableTimer = 0;
    this.scaleX = 1.0;
    this.scaleY = 1.0;
  }

  jump() {
    if (this.state === 'DASH') return;
    if (this.isGrounded || this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpsLeft = 1;
      this.state = 'JUMP';
      // Stretch on jump (Anticipation / Energy)
      this.scaleX = 0.75;
      this.scaleY = 1.35;
      window.AudioManager.playJump();
      window.ParticleSystem.spawn(this.x + this.width / 2, this.groundY, 8, '#00f0ff', 2, 3);
    } else if (this.jumpsLeft > 0) {
      // Double jump
      this.vy = this.jumpForce * 0.9;
      this.jumpsLeft = 0;
      this.state = 'JUMP';
      this.scaleX = 0.8;
      this.scaleY = 1.25;
      window.AudioManager.playDoubleJump();
      window.ParticleSystem.spawn(this.x + this.width / 2, this.y + this.height, 12, '#f43f5e', 3, 3);
    }
  }

  slide() {
    if (!this.isGrounded || this.state === 'DASH') return;
    this.state = 'SLIDE';
    this.slideTimer = 0.45; // 450ms slide
    this.scaleX = 1.4;
    this.scaleY = 0.55; // Squash down for low clearance
    window.ParticleSystem.spawn(this.x, this.groundY, 6, '#facc15', 3, 2);
  }

  dash() {
    if (this.dashTimer > 0) return false;
    this.state = 'DASH';
    this.dashTimer = this.dashDuration;
    this.invulnerableTimer = this.dashDuration + 0.15;
    this.scaleX = 1.5;
    this.scaleY = 0.8;
    this.vy = 0; // Hold altitude in mid-air dash
    window.AudioManager.playDash();
    window.CameraShake.addTrauma(0.35); // Medium feedback
    window.ParticleSystem.spawn(this.x, this.y + this.height / 2, 18, '#00f0ff', 5, 4);
    return true;
  }

  update(dt) {
    this.animTimer += dt * 10;

    // Settle squash & stretch back to 1.0 (Eased restoration)
    this.scaleX += (1.0 - this.scaleX) * 12 * dt;
    this.scaleY += (1.0 - this.scaleY) * 12 * dt;

    // Timers
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    // Dash update
    if (this.state === 'DASH') {
      this.dashTimer -= dt;
      window.ParticleSystem.spawn(this.x, this.y + this.height / 2 + (Math.random() * 20 - 10), 2, '#00f0ff', 2, 2);
      if (this.dashTimer <= 0) {
        this.state = this.isGrounded ? 'RUN' : 'JUMP';
      }
      return; // Gravity suspended during dash
    }

    // Slide update
    if (this.state === 'SLIDE') {
      this.slideTimer -= dt;
      window.ParticleSystem.spawn(this.x - 10, this.groundY, 1, '#facc15', 2, 2);
      if (this.slideTimer <= 0) {
        this.state = 'RUN';
        this.scaleX = 1.0;
        this.scaleY = 1.0;
      }
    }

    // Physics
    this.vy += this.gravity * dt;
    this.y += this.vy * dt;

    // Ground check
    if (this.y >= this.groundY - this.height) {
      if (!this.isGrounded) {
        // Landing impact (Squash)
        this.scaleX = 1.35;
        this.scaleY = 0.7;
        window.ParticleSystem.spawn(this.x + this.width / 2, this.groundY, 6, '#64748b', 2, 2);
      }
      this.y = this.groundY - this.height;
      this.vy = 0;
      this.isGrounded = true;
      this.jumpsLeft = 2;
      if (this.state === 'JUMP') {
        this.state = 'RUN';
      }
    } else {
      this.isGrounded = false;
    }
  }

  getHitbox() {
    if (this.state === 'SLIDE') {
      // Half-height hitbox during slide
      return {
        x: this.x,
        y: this.groundY - this.height * 0.45,
        width: this.width * 1.2,
        height: this.height * 0.45,
      };
    }
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height - 8,
    };
  }

  render(ctx) {
    ctx.save();
    const isFlashing = this.invulnerableTimer > 0 && Math.floor(this.animTimer * 4) % 2 === 0;
    if (isFlashing) ctx.globalAlpha = 0.5;

    // Anchor pivot at bottom-center for correct squash/stretch
    const pivotX = this.x + this.width / 2;
    const pivotY = this.y + this.height;
    ctx.translate(pivotX, pivotY);
    ctx.scale(this.scaleX, this.scaleY);

    // Neon Cyber Body
    const color = this.state === 'DASH' ? '#f43f5e' : (this.state === 'SLIDE' ? '#facc15' : '#00f0ff');
    ctx.shadowBlur = 12;
    ctx.shadowColor = color;

    if (this.state === 'SLIDE') {
      // Sliding posture (Horizontal neon capsule)
      ctx.fillStyle = color;
      ctx.fillRect(-this.width * 0.7, -this.height * 0.45, this.width * 1.4, this.height * 0.4);
      // Visor
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.width * 0.2, -this.height * 0.4, 12, 6);
    } else {
      // Runner posture
      ctx.fillStyle = color;
      ctx.fillRect(-this.width / 2, -this.height, this.width, this.height);
      // Cybernetic Core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -this.height + 14, 8, 8);
      // Glowing Visor
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(2, -this.height + 8, 14, 6);

      // Running legs animation
      if (this.isGrounded) {
        const legOffset = Math.sin(this.animTimer) * 6;
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-this.width / 2 + 2, -10 + legOffset, 8, 10);
        ctx.fillRect(this.width / 2 - 10, -10 - legOffset, 8, 10);
      }
    }

    ctx.restore();
  }
}

// Obstacles: Barricade (Jump over), Laser (Slide under), Drone (Jump or Dash through)
class Obstacle {
  constructor(type, x, groundY) {
    this.type = type; // 'BARRICADE', 'LASER', 'DRONE'
    this.x = x;
    this.groundY = groundY;
    this.markedForDeletion = false;

    if (type === 'BARRICADE') {
      this.width = 30;
      this.height = 48;
      this.y = groundY - this.height;
      this.color = '#f43f5e';
    } else if (type === 'LASER') {
      // High laser requiring slide
      this.width = 46;
      this.height = 24;
      this.y = groundY - 76;
      this.color = '#ec4899';
    } else if (type === 'DRONE') {
      this.width = 32;
      this.height = 32;
      this.y = groundY - 60;
      this.color = '#a855f7';
      this.bobOffset = Math.random() * Math.PI * 2;
    }
  }

  update(speed, dt) {
    this.x -= speed * dt;
    if (this.type === 'DRONE') {
      this.bobOffset += dt * 4;
      this.y = this.groundY - 60 + Math.sin(this.bobOffset) * 12;
    }
    if (this.x + this.width < -50) {
      this.markedForDeletion = true;
    }
  }

  getHitbox() {
    return {
      x: this.x + 2,
      y: this.y + 2,
      width: this.width - 4,
      height: this.height - 4,
    };
  }

  render(ctx) {
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;

    if (this.type === 'BARRICADE') {
      ctx.fillRect(this.x, this.y, this.width, this.height);
      // Warning stripes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.x + 4, this.y + 10, this.width - 8, 6);
      ctx.fillRect(this.x + 4, this.y + 28, this.width - 8, 6);
    } else if (this.type === 'LASER') {
      // Laser beam with emitter posts
      ctx.fillStyle = '#64748b';
      ctx.fillRect(this.x, this.y - 10, 6, 44);
      ctx.fillRect(this.x + this.width - 6, this.y - 10, 6, 44);
      // Glowing beam
      ctx.fillStyle = '#ff007f';
      ctx.shadowColor = '#ff007f';
      ctx.fillRect(this.x + 4, this.y, this.width - 8, 10);
    } else if (this.type === 'DRONE') {
      ctx.fillRect(this.x, this.y, this.width, this.height);
      // Eye sensor
      ctx.fillStyle = '#facc15';
      ctx.fillRect(this.x + 8, this.y + 10, 16, 6);
    }
    ctx.restore();
  }
}

// Collectible Energy Gems
class EnergyGem {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 18;
    this.markedForDeletion = false;
    this.angle = 0;
  }

  update(speed, dt) {
    this.x -= speed * dt;
    this.angle += dt * 5;
    if (this.x < -40) {
      this.markedForDeletion = true;
    }
  }

  getHitbox() {
    return {
      x: this.x - this.size / 2,
      y: this.y - this.size / 2,
      width: this.size,
      height: this.size,
    };
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00f0ff';
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-this.size / 4, -this.size / 4, this.size / 2, this.size / 2);
    ctx.restore();
  }
}

window.Player = Player;
window.Obstacle = Obstacle;
window.EnergyGem = EnergyGem;
