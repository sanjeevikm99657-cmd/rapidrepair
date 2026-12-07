/**
 * Canvas 2D entities, sprite rendering, particles, and collision helpers.
 */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

class Particle {
  constructor(x, y, vx, vy, color, size = 3, life = 0.45) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.94;
    this.vy *= 0.94;
    this.life -= dt;
  }

  draw(ctx) {
    const alpha = clamp(this.life / this.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class FloatingText {
  constructor(x, y, text, color = "#4ade80", life = 0.85) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = life;
    this.maxLife = life;
  }

  update(dt) {
    this.y -= 32 * dt;
    this.life -= dt;
  }

  draw(ctx) {
    const alpha = clamp(this.life / this.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "bold 13px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#040812";
    ctx.fillText(this.text, this.x + 1, this.y + 1);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

class Player {
  constructor(x, y, maxHp) {
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.speed = 245;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.hp = maxHp;
    this.maxHp = maxHp;

    this.invulnTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDirX = 0;
    this.dashDirY = -1;
    this.isRepairing = false;
    this.inRepairZone = false;
    this.trail = [];
  }

  triggerDash(inputX, inputY) {
    if (this.dashCooldown > 0 || this.dashTimer > 0) return false;
    let dx = inputX;
    let dy = inputY;
    if (dx === 0 && dy === 0) {
      dx = Math.cos(this.angle);
      dy = Math.sin(this.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    this.dashDirX = dx;
    this.dashDirY = dy;
    this.dashTimer = 0.17;
    this.dashCooldown = 0.85;
    this.invulnTimer = Math.max(this.invulnTimer, 0.22);
    return true;
  }

  update(dt, input, bounds) {
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      const dashSpeed = this.speed * 2.9;
      this.vx = this.dashDirX * dashSpeed;
      this.vy = this.dashDirY * dashSpeed;
      this.trail.push({ x: this.x, y: this.y, life: 0.18 });
    } else {
      let ix = input.x;
      let iy = input.y;
      const len = Math.hypot(ix, iy);
      if (len > 0) {
        ix /= len;
        iy /= len;
        this.angle = Math.atan2(iy, ix);
      }
      const moveFactor = this.isRepairing ? 0.65 : 1.0;
      this.vx = ix * this.speed * moveFactor;
      this.vy = iy * this.speed * moveFactor;
    }

    this.x = clamp(this.x + this.vx * dt, bounds.left + this.radius, bounds.right - this.radius);
    this.y = clamp(this.y + this.vy * dt, bounds.top + this.radius, bounds.bottom - this.radius);

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }
  }

  draw(ctx, core) {
    // Dash afterimages
    for (const t of this.trail) {
      ctx.save();
      ctx.globalAlpha = (t.life / 0.18) * 0.45;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Repair beam to core
    if (this.isRepairing && this.inRepairZone) {
      ctx.save();
      const pulse = 0.6 + 0.4 * Math.sin(performance.now() * 0.025);
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.55 + pulse * 0.35})`;
      ctx.lineWidth = 4 + pulse * 2;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(core.x, core.y);
      ctx.stroke();

      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -(performance.now() * 0.08);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(core.x, core.y);
      ctx.stroke();
      ctx.restore();
    }

    // Blink during invulnerability
    if (this.invulnTimer > 0 && this.dashTimer <= 0 && Math.floor(performance.now() / 60) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Dash shield halo
    if (this.dashTimer > 0) {
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(this.angle);

    // Technician body
    ctx.fillStyle = "#0ea5e9";
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.fillStyle = "#082f49";
    ctx.beginPath();
    ctx.roundRect(2, -7, 10, 14, 4);
    ctx.fill();

    ctx.fillStyle = this.isRepairing ? "#4ade80" : "#bae6fd";
    ctx.beginPath();
    ctx.roundRect(4, -5, 6, 10, 2);
    ctx.fill();

    // Wrench / repair tool prong
    ctx.fillStyle = this.isRepairing ? "#4ade80" : "#cbd5e1";
    ctx.fillRect(this.radius - 2, -3, 7, 6);

    ctx.restore();

    // Dash cooldown arc underneath player
    if (this.dashCooldown > 0) {
      const ratio = 1 - this.dashCooldown / 0.85;
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }
  }
}

class MachineCore {
  constructor(x, y, repairRadius, startIntegrity) {
    this.x = x;
    this.y = y;
    this.radius = 38;
    this.repairRadius = repairRadius;
    this.integrity = startIntegrity;
    this.gearAngle = 0;
    this.hitFlash = 0;
    this.repairGlow = 0;
  }

  update(dt, isBeingRepaired) {
    const spinSpeed = 0.6 + (this.integrity / 100) * 2.2;
    this.gearAngle += spinSpeed * dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 4);
    if (isBeingRepaired) {
      this.repairGlow = Math.min(1, this.repairGlow + dt * 5);
    } else {
      this.repairGlow = Math.max(0, this.repairGlow - dt * 3);
    }
  }

  draw(ctx, playerInZone) {
    ctx.save();

    // Repair Zone Ring
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.repairRadius, 0, Math.PI * 2);
    if (this.repairGlow > 0.1) {
      ctx.fillStyle = `rgba(34, 197, 94, ${0.1 + this.repairGlow * 0.12})`;
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 3;
    } else if (playerInZone) {
      ctx.fillStyle = "rgba(34, 197, 94, 0.09)";
      ctx.strokeStyle = "rgba(74, 222, 128, 0.85)";
      ctx.lineWidth = 2.5;
    } else {
      ctx.fillStyle = "rgba(56, 189, 248, 0.04)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
    }
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer metallic housing
    ctx.translate(this.x, this.y);
    ctx.fillStyle = this.hitFlash > 0 ? "#ef4444" : "#1e293b";
    ctx.strokeStyle = this.hitFlash > 0 ? "#fecaca" : "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating gear teeth
    ctx.save();
    ctx.rotate(this.gearAngle);
    ctx.strokeStyle = this.integrity > 65 ? "#4ade80" : this.integrity > 30 ? "#fbbf24" : "#f87171";
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.restore();

    // Inner energy orb
    const orbColor =
      this.integrity >= 70 ? "#22c55e" : this.integrity >= 35 ? "#f59e0b" : "#ef4444";
    const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, 20);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.4, orbColor);
    grad.addColorStop(1, "rgba(15, 23, 42, 0.9)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();

    // Integrity % readout inside machine
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${Math.round(this.integrity)}%`, 0, 0);

    ctx.restore();
  }
}

class MovingBlocker {
  constructor(cfg, centerX, centerY) {
    this.cfg = cfg;
    this.centerX = centerX;
    this.centerY = centerY;
    this.radius = cfg.size;
    this.angle = cfg.angle || 0;
    this.phase = cfg.phase || 0;
    this.x = centerX;
    this.y = centerY;
    this.update(0);
  }

  update(dt) {
    if (this.cfg.kind === "orbit") {
      this.angle += this.cfg.speed * dt;
      this.x = this.centerX + Math.cos(this.angle) * this.cfg.radius;
      this.y = this.centerY + Math.sin(this.angle) * this.cfg.radius;
    } else if (this.cfg.kind === "patrol") {
      const span = Math.hypot(this.cfg.x2 - this.cfg.x1, this.cfg.y2 - this.cfg.y1);
      const omega = (this.cfg.speed / Math.max(1, span)) * Math.PI;
      this.phase += omega * dt;
      const t = (Math.sin(this.phase) + 1) * 0.5;
      this.x = this.cfg.x1 + (this.cfg.x2 - this.cfg.x1) * t;
      this.y = this.cfg.y1 + (this.cfg.y2 - this.cfg.y1) * t;
    }
  }

  draw(ctx) {
    ctx.save();
    // Patrol track line for clarity
    if (this.cfg.kind === "patrol") {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.18)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(this.cfg.x1, this.cfg.y1);
      ctx.lineTo(this.cfg.x2, this.cfg.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.translate(this.x, this.y);
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hazard stripe X
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    const r = this.radius * 0.48;
    ctx.beginPath();
    ctx.moveTo(-r, -r);
    ctx.lineTo(r, r);
    ctx.moveTo(r, -r);
    ctx.lineTo(-r, r);
    ctx.stroke();
    ctx.restore();
  }
}

class Projectile {
  constructor(x, y, vx, vy, targetType, damage) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.targetType = targetType; // "core" or "player"
    this.damage = damage;
    this.radius = targetType === "core" ? 8 : 7;
    this.deflected = false;
    this.alive = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  draw(ctx) {
    ctx.save();
    const color = this.deflected
      ? "#38bdf8"
      : this.targetType === "core"
      ? "#f97316"
      : "#e879f9";
    const glow = this.deflected
      ? "rgba(56, 189, 248, 0.45)"
      : this.targetType === "core"
      ? "rgba(249, 115, 22, 0.45)"
      : "rgba(232, 121, 249, 0.45)";

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class RepairCell {
  constructor(x, y, kind) {
    this.x = x;
    this.y = y;
    this.kind = kind; // "repair" or "heal"
    this.radius = 13;
    this.life = 11;
    this.bob = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.life -= dt;
    this.bob += dt * 4;
  }

  draw(ctx) {
    const yOff = Math.sin(this.bob) * 3;
    ctx.save();
    ctx.translate(this.x, this.y + yOff);
    const isHeal = this.kind === "heal";
    ctx.fillStyle = isHeal ? "rgba(244, 63, 94, 0.22)" : "rgba(34, 197, 94, 0.22)";
    ctx.strokeStyle = isHeal ? "#fb7185" : "#4ade80";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHeal ? "#fb7185" : "#4ade80";
    ctx.font = "bold 14px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isHeal ? "+" : "⚡", 0, 1);
    ctx.restore();
  }
}

window.GameEntities = {
  clamp,
  dist,
  Particle,
  FloatingText,
  Player,
  MachineCore,
  MovingBlocker,
  Projectile,
  RepairCell
};
