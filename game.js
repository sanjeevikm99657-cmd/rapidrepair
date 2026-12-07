/**
 * Core 2D Arcade Game Engine for G0596: Rapid Repair.
 */
class RapidRepairGame {
  constructor(canvas, ui, sfx) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;
    this.sfx = sfx;

    this.width = canvas.width;
    this.height = canvas.height;
    this.bounds = { left: 26, top: 26, right: this.width - 26, bottom: this.height - 26 };
    this.centerX = this.width / 2;
    this.centerY = this.height / 2;

    this.state = "MENU"; // MENU | PLAYING | PAUSED | LEVEL_WIN | GAME_WIN | LOSE
    this.levelIndex = 0; // 0..3
    this.score = 0;
    this.scoreAtLevelStart = 0;
    this.combo = 1.0;
    this.repairStreak = 0;
    this.elapsedLevelTime = 0;
    this.timeLeft = null;

    this.keys = new Set();
    this.mouseRepairDown = false;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this.player = null;
    this.core = null;
    this.blockers = [];
    this.turrets = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pickups = [];

    this.attackTimer = 0;
    this.pickupTimer = 0;
    this.empState = { active: false, timer: 0, telegraph: 0, waveRadius: 0, hitPlayer: false };
    this.nextTurretIdx = 0;

    this._lastTime = performance.now();
    this._rafId = null;

    this.loadLevel(0, "MENU");
  }

  get level() {
    return window.GAME_LEVELS[this.levelIndex];
  }

  startLoop() {
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this._lastTime) / 1000);
      this._lastTime = now;
      this.update(dt);
      this.render();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  loadLevel(index, targetState = "PLAYING", preserveScore = false) {
    const nextIndex = Math.max(0, Math.min(window.GAME_LEVELS.length - 1, index));
    if (targetState === "MENU") {
      this.score = 0;
      this.scoreAtLevelStart = 0;
    } else if (preserveScore) {
      this.scoreAtLevelStart = this.score;
    } else {
      this.score = this.scoreAtLevelStart;
    }
    this.levelIndex = nextIndex;

    const cfg = this.level;
    const { Player, MachineCore, MovingBlocker } = window.GameEntities;

    this.player = new Player(this.centerX, this.centerY + 135, cfg.playerHP);
    this.core = new MachineCore(this.centerX, this.centerY, cfg.repairRadius, cfg.startIntegrity);
    this.blockers = cfg.blockers.map((b) => new MovingBlocker(b, this.centerX, this.centerY));
    this.turrets = this._buildTurrets(cfg.turretCount);

    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pickups = [];

    this.combo = 1.0;
    this.repairStreak = 0;
    this.elapsedLevelTime = 0;
    this.timeLeft = cfg.timeLimit;
    this.attackTimer = 1.1;
    this.pickupTimer = cfg.pickupInterval * 0.6;
    this.empState = {
      active: false,
      timer: cfg.empInterval || 0,
      telegraph: 0,
      waveRadius: 0,
      hitPlayer: false
    };
    this.nextTurretIdx = 0;
    this.shakeTimer = 0;
    this.state = targetState;

    this.ui.syncLevelSelect(this.levelIndex + 1);
    this.ui.setBottomTip(cfg.tip);
    this.ui.syncHUD(this);
    this._syncOverlay();
  }

  selectLevel(levelNumber) {
    this.score = 0;
    this.scoreAtLevelStart = 0;
    this.loadLevel(levelNumber - 1, "MENU");
  }

  startCurrentLevel() {
    this.sfx.ensureContext();
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    if (this.state === "MENU") {
      this.loadLevel(this.levelIndex, "PLAYING", true);
    } else if (this.state === "PAUSED") {
      this.state = "PLAYING";
      this._syncOverlay();
    } else if (this.state === "LEVEL_WIN") {
      const next = this.levelIndex + 1;
      if (next < window.GAME_LEVELS.length) {
        this.loadLevel(next, "PLAYING", true);
      }
    } else if (this.state === "GAME_WIN") {
      this.score = 0;
      this.scoreAtLevelStart = 0;
      this.loadLevel(0, "PLAYING", false);
    } else if (this.state === "LOSE") {
      this.loadLevel(this.levelIndex, "PLAYING", false);
    }
  }

  restartLevel() {
    this.sfx.ensureContext();
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    this.loadLevel(this.levelIndex, "PLAYING", false);
  }

  togglePause() {
    if (this.state === "PLAYING") {
      this.state = "PAUSED";
      this._syncOverlay();
    } else if (this.state === "PAUSED") {
      this.state = "PLAYING";
      this._syncOverlay();
    }
  }

  _buildTurrets(count) {
    const turrets = [];
    const margin = 44;
    const w = this.width - margin * 2;
    const h = this.height - margin * 2;
    // Distribute around arena perimeter
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI / 4;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const sx = (w / 2) / Math.max(0.001, Math.abs(cos));
      const sy = (h / 2) / Math.max(0.001, Math.abs(sin));
      const t = Math.min(sx, sy);
      turrets.push({
        x: this.centerX + cos * t,
        y: this.centerY + sin * t,
        charge: 0,
        targetType: "core",
        aimAngle: Math.atan2(this.centerY - (this.centerY + sin * t), this.centerX - (this.centerX + cos * t))
      });
    }
    return turrets;
  }

  _getInputVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    return { x, y };
  }

  triggerDash() {
    if (this.state !== "PLAYING") return;
    const input = this._getInputVector();
    if (this.player.triggerDash(input.x, input.y)) {
      this.sfx.playDash();
      this._spawnParticles(this.player.x, this.player.y, "#38bdf8", 10, 140);
    }
  }

  update(dt) {
    if (this.state !== "PLAYING") return;

    const cfg = this.level;
    const { dist, FloatingText } = window.GameEntities;

    this.elapsedLevelTime += dt;
    if (this.timeLeft !== null) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this._triggerLose("TIME EXPIRED", "The countdown hit zero before the machine reached 100% integrity.");
        return;
      }
    }

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // 1. Update player input & position
    const input = this._getInputVector();
    const wantsRepair =
      this.keys.has("Space") || this.keys.has("KeyE") || this.mouseRepairDown;

    const dToCore = dist(this.player.x, this.player.y, this.core.x, this.core.y);
    this.player.inRepairZone = dToCore <= this.core.repairRadius;
    this.player.isRepairing = wantsRepair && this.player.inRepairZone && this.player.dashTimer <= 0;

    this.player.update(dt, input, this.bounds);

    // 2. Resolve player vs core body collision (keep outside core shell)
    this._resolveCirclePush(this.player, this.core.x, this.core.y, this.core.radius);

    // 3. Update moving blockers & resolve collision with player
    for (const blocker of this.blockers) {
      blocker.update(dt);
      const pushed = this._resolveCirclePush(this.player, blocker.x, blocker.y, blocker.radius);
      if (pushed) {
        this._resolveCirclePush(this.player, this.core.x, this.core.y, this.core.radius);
      }
    }
    const { clamp } = window.GameEntities;
    this.player.x = clamp(this.player.x, this.bounds.left + this.player.radius, this.bounds.right - this.player.radius);
    this.player.y = clamp(this.player.y, this.bounds.top + this.player.radius, this.bounds.bottom - this.player.radius);

    // Re-check repair zone after collision push
    this.player.inRepairZone =
      dist(this.player.x, this.player.y, this.core.x, this.core.y) <= this.core.repairRadius;
    this.player.isRepairing =
      wantsRepair && this.player.inRepairZone && this.player.dashTimer <= 0;

    // 4. Rapid Repair mechanic & passive decay
    if (this.player.isRepairing) {
      this.repairStreak += dt;
      this.combo = Math.min(3.0, 1.0 + Math.floor(this.repairStreak / 1.5) * 0.25);
      const comboBoost = 1 + (this.combo - 1) * 0.22;
      const gain = cfg.repairRate * comboBoost * dt;
      this.core.integrity = Math.min(100, this.core.integrity + gain);
      this.score += Math.round(45 * this.combo * dt);
      this.sfx.playRepairTick(this.combo);

      if (Math.random() < 0.45) {
        const mx = (this.player.x + this.core.x) * 0.5 + (Math.random() - 0.5) * 16;
        const my = (this.player.y + this.core.y) * 0.5 + (Math.random() - 0.5) * 16;
        this._spawnParticles(mx, my, "#4ade80", 1, 90);
      }
    } else {
      this.repairStreak = Math.max(0, this.repairStreak - dt * 1.6);
      if (this.repairStreak <= 0.1) this.combo = 1.0;
      this.core.integrity = Math.max(0, this.core.integrity - cfg.passiveDecay * dt);
    }

    this.core.update(dt, this.player.isRepairing);

    // Check core win / meltdown
    if (this.core.integrity >= 100) {
      this._triggerWin();
      return;
    }
    if (this.core.integrity <= 0) {
      this._triggerLose("CORE MELTDOWN", "Hostile attacks reduced the central machine integrity to 0%.");
      return;
    }

    // 5. Turret attack telegraph & spawning
    this._updateTurrets(dt, cfg);

    // 6. EMP Shockwave hazard (Levels 3 & 4)
    if (cfg.empInterval) {
      this._updateEMP(dt, cfg);
    }

    // 7. Pickups (Repair Cells / Med Cells)
    this._updatePickups(dt, cfg);

    // 8. Projectiles & Dash Deflection
    this._updateProjectiles(dt);

    // 9. Particles & floating text
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].update(dt);
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Check player HP loss
    if (this.player.hp <= 0) {
      this._triggerLose("TECHNICIAN DOWN", "You ran out of HP while defending the central machine.");
      return;
    }

    this.ui.syncHUD(this);
  }

  _resolveCirclePush(entity, ox, oy, oRadius) {
    const dx = entity.x - ox;
    const dy = entity.y - oy;
    const minDist = entity.radius + oRadius;
    const d = Math.hypot(dx, dy);
    if (d < minDist) {
      const nx = d > 0.001 ? dx / d : 0;
      const ny = d > 0.001 ? dy / d : 1;
      entity.x = ox + nx * minDist;
      entity.y = oy + ny * minDist;
      return true;
    }
    return false;
  }

  _updateTurrets(dt, cfg) {
    const { Projectile } = window.GameEntities;
    this.attackTimer -= dt;

    if (this.attackTimer <= 0) {
      this.attackTimer = cfg.attackInterval;
      for (let b = 0; b < cfg.burstCount; b++) {
        const turret = this.turrets[this.nextTurretIdx % this.turrets.length];
        this.nextTurretIdx++;
        turret.charge = 0.42;
        turret.targetType = Math.random() < cfg.aimedChance ? "player" : "core";
        const tx = turret.targetType === "player" ? this.player.x : this.core.x;
        const ty = turret.targetType === "player" ? this.player.y : this.core.y;
        turret.aimAngle = Math.atan2(ty - turret.y, tx - turret.x);
      }
    }

    for (const turret of this.turrets) {
      if (turret.charge > 0) {
        turret.charge -= dt;
        if (turret.charge <= 0) {
          turret.charge = 0;
          const speed = cfg.projectileSpeed;
          const vx = Math.cos(turret.aimAngle) * speed;
          const vy = Math.sin(turret.aimAngle) * speed;
          this.projectiles.push(
            new Projectile(turret.x, turret.y, vx, vy, turret.targetType, cfg.coreDamage)
          );
        }
      }
    }
  }

  _updateEMP(dt, cfg) {
    const { dist, FloatingText } = window.GameEntities;
    const emp = this.empState;

    if (!emp.active && emp.telegraph <= 0) {
      emp.timer -= dt;
      if (emp.timer <= 0) {
        emp.telegraph = 1.35;
        this.floatingTexts.push(new FloatingText(this.centerX, this.centerY - 56, "SHOCKWAVE!", "#fb923c", 1.1));
      }
    } else if (emp.telegraph > 0) {
      emp.telegraph -= dt;
      if (emp.telegraph <= 0) {
        emp.active = true;
        emp.waveRadius = this.core.radius;
        emp.hitPlayer = false;
        this._shake(0.18, 5);
      }
    } else if (emp.active) {
      emp.waveRadius += 290 * dt;
      const d = dist(this.player.x, this.player.y, this.core.x, this.core.y);
      if (!emp.hitPlayer && Math.abs(d - emp.waveRadius) < 18 && this.player.invulnTimer <= 0) {
        emp.hitPlayer = true;
        this._damagePlayer(1);
      }
      if (emp.waveRadius > 360) {
        emp.active = false;
        emp.timer = cfg.empInterval;
      }
    }
  }

  _updatePickups(dt, cfg) {
    const { dist, RepairCell, FloatingText } = window.GameEntities;
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0 && this.pickups.length < 2) {
      this.pickupTimer = cfg.pickupInterval;
      // Pick a point outside the core & inside arena bounds
      const angle = Math.random() * Math.PI * 2;
      const r = 155 + Math.random() * 95;
      const px = Math.max(70, Math.min(this.width - 70, this.centerX + Math.cos(angle) * r));
      const py = Math.max(70, Math.min(this.height - 70, this.centerY + Math.sin(angle) * r));
      const kind = this.player.hp < this.player.maxHp && Math.random() < 0.45 ? "heal" : "repair";
      this.pickups.push(new RepairCell(px, py, kind));
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.update(dt);
      if (dist(this.player.x, this.player.y, p.x, p.y) <= this.player.radius + p.radius) {
        this.sfx.playPickup();
        if (p.kind === "heal") {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 1);
          this.score += 120;
          this.floatingTexts.push(new FloatingText(p.x, p.y, "+1 HP", "#fb7185"));
        } else {
          this.core.integrity = Math.min(100, this.core.integrity + 11);
          this.score += 140;
          this.floatingTexts.push(new FloatingText(p.x, p.y, "+11% CORE", "#4ade80"));
        }
        this._spawnParticles(p.x, p.y, p.kind === "heal" ? "#fb7185" : "#4ade80", 12, 130);
        this.pickups.splice(i, 1);
      } else if (p.life <= 0) {
        this.pickups.splice(i, 1);
      }
    }
  }

  _updateProjectiles(dt) {
    const { dist, FloatingText } = window.GameEntities;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.update(dt);

      // Out of bounds
      if (proj.x < -20 || proj.x > this.width + 20 || proj.y < -20 || proj.y > this.height + 20) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Dash deflection
      if (!proj.deflected && this.player.dashTimer > 0) {
        if (dist(proj.x, proj.y, this.player.x, this.player.y) <= 44) {
          proj.deflected = true;
          proj.vx = -proj.vx * 1.45;
          proj.vy = -proj.vy * 1.45;
          this.score += 50;
          this.sfx.playDeflect();
          this.floatingTexts.push(new FloatingText(proj.x, proj.y - 8, "DEFLECT +50", "#38bdf8"));
          this._spawnParticles(proj.x, proj.y, "#38bdf8", 8, 120);
          continue;
        }
      }

      if (proj.deflected) continue;

      // Hit Player
      if (
        this.player.invulnTimer <= 0 &&
        dist(proj.x, proj.y, this.player.x, this.player.y) <= this.player.radius + proj.radius
      ) {
        this._damagePlayer(1);
        this.projectiles.splice(i, 1);
        continue;
      }

      // Hit Central Machine Core
      if (dist(proj.x, proj.y, this.core.x, this.core.y) <= this.core.radius + proj.radius) {
        this.core.integrity = Math.max(0, this.core.integrity - proj.damage);
        this.core.hitFlash = 1;
        this.sfx.playCoreHit();
        this._shake(0.14, 4);
        this._spawnParticles(proj.x, proj.y, "#f97316", 12, 160);
        this.floatingTexts.push(
          new FloatingText(this.core.x, this.core.y - 45, `-${proj.damage.toFixed(0)}%`, "#f87171")
        );
        this.projectiles.splice(i, 1);
      }
    }
  }

  _damagePlayer(amount) {
    const { FloatingText } = window.GameEntities;
    this.player.hp = Math.max(0, this.player.hp - amount);
    this.player.invulnTimer = 1.1;
    this.repairStreak = 0;
    this.combo = 1.0;
    this.sfx.playPlayerHit();
    this._shake(0.22, 7);
    this._spawnParticles(this.player.x, this.player.y, "#fb7185", 16, 170);
    this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 18, "HIT!", "#fb7185"));
  }

  _spawnParticles(x, y, color, count, speed) {
    const { Particle } = window.GameEntities;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      this.particles.push(new Particle(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 2.8, 0.42));
    }
  }

  _shake(duration, intensity) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  _triggerWin() {
    this.sfx.playLevelWin();
    const timeBonus = this.timeLeft !== null ? Math.round(this.timeLeft * 15) : 250;
    const hpBonus = this.player.hp * 150;
    this.score += timeBonus + hpBonus;
    this.ui.syncHUD(this);

    if (this.levelIndex >= window.GAME_LEVELS.length - 1) {
      this.state = "GAME_WIN";
    } else {
      this.state = "LEVEL_WIN";
    }
    this._syncOverlay();
  }

  _triggerLose(title, reason) {
    this.sfx.playGameOver();
    this.state = "LOSE";
    this._loseTitle = title;
    this._loseReason = reason;
    this.ui.syncHUD(this);
    this._syncOverlay();
  }

  _syncOverlay() {
    this.ui.renderOverlay(this);
  }

  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // Arena background
    ctx.fillStyle = "#070c16";
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle tech grid
    ctx.strokeStyle = "rgba(30, 58, 108, 0.26)";
    ctx.lineWidth = 1;
    for (let x = 40; x < this.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 40; y < this.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Arena boundary frame
    ctx.strokeStyle = this.level.themeColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.strokeRect(
      this.bounds.left,
      this.bounds.top,
      this.bounds.right - this.bounds.left,
      this.bounds.bottom - this.bounds.top
    );
    ctx.globalAlpha = 1;

    // EMP Telegraph & Wave
    if (this.empState.telegraph > 0) {
      const progress = 1 - this.empState.telegraph / 1.35;
      ctx.save();
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.35 + progress * 0.5})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, this.core.radius + progress * 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (this.empState.active) {
      ctx.save();
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 6;
      ctx.globalAlpha = Math.max(0, 1 - this.empState.waveRadius / 360);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, this.empState.waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Central Machine & Repair Ring
    this.core.draw(ctx, this.player.inRepairZone);

    // Pickups
    for (const p of this.pickups) p.draw(ctx);

    // Moving Blockers
    for (const b of this.blockers) b.draw(ctx);

    // Perimeter Turrets + Aim telegraph line
    for (const t of this.turrets) {
      if (t.charge > 0) {
        ctx.save();
        ctx.strokeStyle =
          t.targetType === "core" ? "rgba(249, 115, 22, 0.35)" : "rgba(232, 121, 249, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + Math.cos(t.aimAngle) * 260, t.y + Math.sin(t.aimAngle) * 260);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.aimAngle);
      ctx.fillStyle = t.charge > 0 ? "#f97316" : "#334155";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(4, -4, 12, 8);
      ctx.restore();
    }

    // Projectiles
    for (const proj of this.projectiles) proj.draw(ctx);

    // Player
    this.player.draw(ctx, this.core);

    // Particles & Floating Texts
    for (const pt of this.particles) pt.draw(ctx);
    for (const ft of this.floatingTexts) ft.draw(ctx);

    // In-canvas repair prompt when player is near center and not pressing repair
    if (this.state === "PLAYING" && this.player.inRepairZone && !this.player.isRepairing) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(this.player.x - 54, this.player.y - 38, 108, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#86efac";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("HOLD SPACE/CLICK", this.player.x, this.player.y - 24);
      ctx.restore();
    }

    ctx.restore();
  }
}

window.RapidRepairGame = RapidRepairGame;
