(() => {
  "use strict";

  // ============================================================================
  // 1. GLOBAL CONSTANTS & REUSABLE 4-LEVEL ARCHITECTURE CONFIG
  // ============================================================================
  const LOGICAL_WIDTH = 1120;
  const LOGICAL_HEIGHT = 640;
  const ARENA_MARGIN = 40;
  const CENTER_X = LOGICAL_WIDTH / 2;
  const CENTER_Y = LOGICAL_HEIGHT / 2;

  /**
   * Reusable enemy robot class definitions: distinct speeds, attack ranges,
   * firing intervals, health values, and projectile behaviors.
   */
  const ENEMY_ARCHETYPES = {
    orbiter: {
      label: "SCOUT DRONE",
      radius: 14,
      maxHealth: 45,
      moveSpeed: 155,
      attackRange: 260,
      attackInterval: 2.55,
      damage: 4.0,
      projectileType: "bolt",
      projectileSpeed: 285
    },
    patrol: {
      label: "SENTRY BOT",
      radius: 16,
      maxHealth: 70,
      moveSpeed: 130,
      attackRange: 450,
      attackInterval: 3.1,
      damage: 3.2,
      projectileType: "burst",
      projectileSpeed: 245
    },
    interceptor: {
      label: "HUNTER BOT",
      radius: 17,
      maxHealth: 80,
      moveSpeed: 172,
      attackRange: 270,
      attackInterval: 2.25,
      damage: 5.5,
      projectileType: "homing",
      projectileSpeed: 205
    },
    artillery: {
      label: "SIEGE BOT",
      radius: 20,
      maxHealth: 115,
      moveSpeed: 88,
      attackRange: 480,
      attackInterval: 3.85,
      damage: 9.0,
      projectileType: "heavy_orb",
      projectileSpeed: 168
    }
  };

  /**
   * Declarative configuration for all four levels.
   * Aggression, active enemy caps, spawn rates, and enemy mixes scale progressively.
   */
  const LEVEL_CONFIGS = [
    {
      id: 1,
      name: "COOLING CORE · TRAINING",
      sectorCode: "TRN-01",
      machineName: "CRYO-EXCHANGER MK-I",
      isTrainingLevel: true,
      accentColor: "#22d3ee",
      floorTint: "#101824",
      initialMachineHealth: 76,
      machineDecayPerSec: 0,
      minIntegrityFloor: 25,
      allowRepairInterrupt: false,
      repairRatePerSec: 15,
      healthRestorePerRepairSec: 6.0,
      aggression: 0.72,
      maxActiveEnemies: 3,
      spawnInterval: 8.5,
      reinforcementPool: ["orbiter"],
      playerSpawn: { x: 185, y: CENTER_Y },
      obstacles: [],
      enemies: [
        { type: "orbiter", orbitRadius: 225, angle: 0.35, angularSpeed: 0.46, projectileSpeed: 185 },
        { type: "orbiter", orbitRadius: 225, angle: 2.45, angularSpeed: 0.46, projectileSpeed: 185 },
        { type: "orbiter", orbitRadius: 245, angle: 4.55, angularSpeed: -0.42, projectileSpeed: 185 }
      ]
    },
    {
      id: 2,
      name: "TURBINE ARRAY",
      sectorCode: "SEC-02",
      machineName: "ROTOR DRIVE MK-II",
      accentColor: "#f59e0b",
      floorTint: "#141923",
      initialMachineHealth: 70,
      machineDecayPerSec: 0.7,
      repairRatePerSec: 15.5,
      healthRestorePerRepairSec: 5.8,
      repairWindow: { openDuration: 5.5, closedDuration: 2.8 },
      interruptOnLeave: true,
      leaveProgressPenalty: 2.5,
      aggression: 1.26,
      maxActiveEnemies: 6,
      spawnInterval: 4.5,
      reinforcementPool: ["orbiter", "patrol", "artillery", "interceptor"],
      playerSpawn: { x: 165, y: CENTER_Y },
      obstacles: [
        {
          x: 325,
          y: 268,
          w: 42,
          h: 104,
          label: "PISTON-W",
          moveAxis: "y",
          moveRange: 118,
          moveSpeed: 1.75,
          phase: 0
        },
        {
          x: 753,
          y: 268,
          w: 42,
          h: 104,
          label: "PISTON-E",
          moveAxis: "y",
          moveRange: 118,
          moveSpeed: 1.75,
          phase: Math.PI
        },
        {
          x: 500,
          y: 112,
          w: 120,
          h: 34,
          label: "SLIDER-N",
          moveAxis: "x",
          moveRange: 165,
          moveSpeed: 1.6,
          phase: 0
        },
        {
          x: 500,
          y: 494,
          w: 120,
          h: 34,
          label: "SLIDER-S",
          moveAxis: "x",
          moveRange: 165,
          moveSpeed: 1.6,
          phase: Math.PI
        }
      ],
      enemies: [
        { type: "orbiter", orbitRadius: 175, angle: 0.0, angularSpeed: 0.98 },
        { type: "orbiter", orbitRadius: 175, angle: Math.PI, angularSpeed: 0.98 },
        { type: "artillery", orbitRadius: 325, angle: Math.PI * 0.75, angularSpeed: -0.4 },
        { type: "interceptor", orbitRadius: 245, angle: 4.5, angularSpeed: 0.72, aggroRange: 190 },
        { type: "patrol", anchorX: 165, anchorY: 115, patrolW: 790, patrolH: 410, progress: 0.15, speed: 155 },
        { type: "patrol", anchorX: 165, anchorY: 115, patrolW: 790, patrolH: 410, progress: 0.65, speed: 155 }
      ]
    },
    {
      id: 3,
      name: "PLASMA CONDUIT",
      sectorCode: "SEC-03",
      machineName: "ARC INJECTOR MK-III",
      accentColor: "#38bdf8",
      floorTint: "#121726",
      initialMachineHealth: 62,
      machineDecayPerSec: 1.15,
      repairRatePerSec: 13.0,
      healthRestorePerRepairSec: 4.6,
      repairWindow: { openDuration: 4.5, closedDuration: 3.1 },
      interruptOnLeave: true,
      leaveProgressPenalty: 3.5,
      aggression: 1.44,
      maxActiveEnemies: 7,
      spawnInterval: 3.6,
      reinforcementPool: ["interceptor", "orbiter", "artillery", "patrol"],
      playerSpawn: { x: 155, y: CENTER_Y },
      obstacles: [
        {
          x: 285,
          y: 275,
          w: 40,
          h: 90,
          label: "PISTON-W",
          moveAxis: "y",
          moveRange: 135,
          moveSpeed: 2.05,
          phase: 0
        },
        {
          x: 795,
          y: 275,
          w: 40,
          h: 90,
          label: "PISTON-E",
          moveAxis: "y",
          moveRange: 135,
          moveSpeed: 2.05,
          phase: Math.PI
        },
        {
          x: 500,
          y: 96,
          w: 120,
          h: 32,
          label: "SLIDER-N",
          moveAxis: "x",
          moveRange: 195,
          moveSpeed: 1.95,
          phase: 0
        },
        {
          x: 500,
          y: 512,
          w: 120,
          h: 32,
          label: "SLIDER-S",
          moveAxis: "x",
          moveRange: 195,
          moveSpeed: 1.95,
          phase: Math.PI
        },
        {
          x: 130,
          y: 195,
          w: 68,
          h: 34,
          label: "GATE-NW",
          moveAxis: "x",
          moveRange: 50,
          moveSpeed: 2.2,
          phase: 0.6
        },
        {
          x: 922,
          y: 411,
          w: 68,
          h: 34,
          label: "GATE-SE",
          moveAxis: "x",
          moveRange: 50,
          moveSpeed: 2.2,
          phase: Math.PI + 0.6
        }
      ],
      hazards: [
        {
          type: "sweeper",
          x: CENTER_X,
          y: CENTER_Y,
          innerRadius: 76,
          outerRadius: 148,
          angle: 0,
          angularSpeed: 0.62,
          halfThickness: 5,
          damage: 14,
          label: "ROTATING ARC-A"
        },
        {
          type: "sweeper",
          x: CENTER_X,
          y: CENTER_Y,
          innerRadius: 76,
          outerRadius: 148,
          angle: Math.PI,
          angularSpeed: 0.62,
          halfThickness: 5,
          damage: 14,
          label: "ROTATING ARC-B"
        },
        {
          type: "electric_zone",
          x: 398,
          y: 192,
          radius: 42,
          cycleDuration: 5.2,
          chargeDuration: 0.9,
          activeDuration: 2.0,
          phase: 0.0,
          damage: 12
        },
        {
          type: "electric_zone",
          x: 722,
          y: 192,
          radius: 42,
          cycleDuration: 5.2,
          chargeDuration: 0.9,
          activeDuration: 2.0,
          phase: 2.6,
          damage: 12
        },
        {
          type: "electric_zone",
          x: 398,
          y: 448,
          radius: 42,
          cycleDuration: 5.2,
          chargeDuration: 0.9,
          activeDuration: 2.0,
          phase: 2.6,
          damage: 12
        },
        {
          type: "electric_zone",
          x: 722,
          y: 448,
          radius: 42,
          cycleDuration: 5.2,
          chargeDuration: 0.9,
          activeDuration: 2.0,
          phase: 0.0,
          damage: 12
        }
      ],
      enemies: [
        { type: "orbiter", orbitRadius: 168, angle: 0.4, angularSpeed: -1.08 },
        { type: "orbiter", orbitRadius: 168, angle: Math.PI + 0.4, angularSpeed: -1.08 },
        { type: "interceptor", orbitRadius: 248, angle: 1.1, angularSpeed: 0.78, aggroRange: 215 },
        { type: "interceptor", orbitRadius: 248, angle: 4.2, angularSpeed: 0.78, aggroRange: 215 },
        { type: "artillery", orbitRadius: 315, angle: 2.5, angularSpeed: 0.44 },
        { type: "patrol", anchorX: 145, anchorY: 105, patrolW: 830, patrolH: 430, progress: 0.0, speed: 172 },
        { type: "patrol", anchorX: 145, anchorY: 105, patrolW: 830, patrolH: 430, progress: 0.5, speed: 172 }
      ]
    },
    {
      id: 4,
      name: "MAINFRAME REACTOR",
      sectorCode: "SEC-04",
      machineName: "OMEGA CORE MK-IV",
      accentColor: "#fb7185",
      floorTint: "#171422",
      initialMachineHealth: 58,
      machineDecayPerSec: 1.3,
      repairRatePerSec: 13.5,
      healthRestorePerRepairSec: 5.5,
      repairWindow: { openDuration: 3.4, closedDuration: 3.2 },
      interruptOnLeave: true,
      leaveProgressPenalty: 4.0,
      aggression: 1.58,
      maxActiveEnemies: 5,
      spawnInterval: 4.0,
      reinforcementPool: ["interceptor", "orbiter", "artillery", "patrol"],
      playerSpawn: { x: 150, y: CENTER_Y },
      boss: {
        name: "OMEGA OVERLORD MK-X",
        maxHealth: 420,
        orbitRadius: 265,
        angle: 0.25
      },
      obstacles: [
        {
          x: 280,
          y: 275,
          w: 40,
          h: 90,
          label: "PISTON-W",
          moveAxis: "y",
          moveRange: 135,
          moveSpeed: 2.35,
          phase: 0
        },
        {
          x: 800,
          y: 275,
          w: 40,
          h: 90,
          label: "PISTON-E",
          moveAxis: "y",
          moveRange: 135,
          moveSpeed: 2.35,
          phase: Math.PI
        },
        {
          x: 500,
          y: 94,
          w: 120,
          h: 32,
          label: "SLIDER-N",
          moveAxis: "x",
          moveRange: 205,
          moveSpeed: 2.25,
          phase: 0
        },
        {
          x: 500,
          y: 514,
          w: 120,
          h: 32,
          label: "SLIDER-S",
          moveAxis: "x",
          moveRange: 205,
          moveSpeed: 2.25,
          phase: Math.PI
        },
        {
          x: 130,
          y: 175,
          w: 46,
          h: 80,
          label: "SHIELD-W",
          moveAxis: "y",
          moveRange: 60,
          moveSpeed: 2.1,
          phase: 0.5
        },
        {
          x: 944,
          y: 385,
          w: 46,
          h: 80,
          label: "SHIELD-E",
          moveAxis: "y",
          moveRange: 60,
          moveSpeed: 2.1,
          phase: Math.PI + 0.5
        }
      ],
      hazards: [
        {
          type: "sweeper",
          x: CENTER_X,
          y: CENTER_Y,
          innerRadius: 76,
          outerRadius: 148,
          angle: 0,
          angularSpeed: 0.72,
          halfThickness: 5,
          damage: 15
        },
        {
          type: "sweeper",
          x: CENTER_X,
          y: CENTER_Y,
          innerRadius: 76,
          outerRadius: 148,
          angle: (Math.PI * 2) / 3,
          angularSpeed: 0.72,
          halfThickness: 5,
          damage: 15
        },
        {
          type: "sweeper",
          x: CENTER_X,
          y: CENTER_Y,
          innerRadius: 76,
          outerRadius: 148,
          angle: (Math.PI * 4) / 3,
          angularSpeed: 0.72,
          halfThickness: 5,
          damage: 15
        },
        {
          type: "electric_zone",
          x: 395,
          y: 185,
          radius: 44,
          cycleDuration: 4.6,
          chargeDuration: 0.85,
          activeDuration: 2.0,
          phase: 0.0,
          damage: 15
        },
        {
          type: "electric_zone",
          x: 725,
          y: 185,
          radius: 44,
          cycleDuration: 4.6,
          chargeDuration: 0.85,
          activeDuration: 2.0,
          phase: 2.3,
          damage: 15
        },
        {
          type: "electric_zone",
          x: 395,
          y: 455,
          radius: 44,
          cycleDuration: 4.6,
          chargeDuration: 0.85,
          activeDuration: 2.0,
          phase: 2.3,
          damage: 15
        },
        {
          type: "electric_zone",
          x: 725,
          y: 455,
          radius: 44,
          cycleDuration: 4.6,
          chargeDuration: 0.85,
          activeDuration: 2.0,
          phase: 0.0,
          damage: 15
        }
      ],
      enemies: [
        { type: "orbiter", orbitRadius: 162, angle: 0.0, angularSpeed: 1.2 },
        { type: "orbiter", orbitRadius: 162, angle: Math.PI, angularSpeed: 1.2 },
        { type: "interceptor", orbitRadius: 235, angle: 1.1, angularSpeed: -0.82, aggroRange: 235 },
        { type: "artillery", orbitRadius: 318, angle: 3.9, angularSpeed: 0.45 },
        { type: "patrol", anchorX: 135, anchorY: 98, patrolW: 850, patrolH: 444, progress: 0.25, speed: 188 }
      ]
    }
  ];

  // ============================================================================
  // 2. MATH & COLOR UTILITIES
  // ============================================================================
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const lerp = (a, b, t) => a + (b - a) * t;

  function lerpAngle(current, target, t) {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * clamp(t, 0, 1);
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const k = clamp(t, 0, 1);
    const r = Math.round(lerp(a.r, b.r, k));
    const g = Math.round(lerp(a.g, b.g, k));
    const bl = Math.round(lerp(a.b, b.b, k));
    return `rgb(${r}, ${g}, ${bl})`;
  }

  // ============================================================================
  // 3. KEYBOARD & POINTER INPUT MANAGER
  // ============================================================================
  class InputManager {
    constructor(canvas, onActionKey) {
      this.canvas = canvas;
      this.keys = new Set();
      this.onActionKey = onActionKey;
      this.mouseX = CENTER_X;
      this.mouseY = CENTER_Y;
      this.mouseDown = false;
      this.hasPointer = false;

      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.handleBlur = this.handleBlur.bind(this);
      this.handleMouseMove = this.handleMouseMove.bind(this);
      this.handleMouseDown = this.handleMouseDown.bind(this);
      this.handleMouseUp = this.handleMouseUp.bind(this);

      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("blur", this.handleBlur);
      if (this.canvas) {
        this.canvas.addEventListener("mousemove", this.handleMouseMove);
        this.canvas.addEventListener("mousedown", this.handleMouseDown);
      }
      window.addEventListener("mouseup", this.handleMouseUp);
    }

    handleMouseMove(e) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.mouseX = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
        this.mouseY = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
        this.hasPointer = true;
      }
    }

    handleMouseDown(e) {
      if (e.button === 0) {
        this.handleMouseMove(e);
        this.mouseDown = true;
      }
    }

    handleMouseUp(e) {
      if (e.button === 0) {
        this.mouseDown = false;
      }
    }

    handleKeyDown(e) {
      const preventList = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];
      if (preventList.includes(e.code)) {
        e.preventDefault();
      }

      if (!e.repeat && this.onActionKey) {
        this.onActionKey(e.code);
      }

      this.keys.add(e.code);
    }

    handleKeyUp(e) {
      this.keys.delete(e.code);
    }

    handleBlur() {
      this.keys.clear();
      this.mouseDown = false;
    }

    isDown(code) {
      return this.keys.has(code);
    }

    getMovementVector() {
      let dx = 0;
      let dy = 0;
      if (this.isDown("KeyW") || this.isDown("ArrowUp")) dy -= 1;
      if (this.isDown("KeyS") || this.isDown("ArrowDown")) dy += 1;
      if (this.isDown("KeyA") || this.isDown("ArrowLeft")) dx -= 1;
      if (this.isDown("KeyD") || this.isDown("ArrowRight")) dx += 1;

      const len = Math.hypot(dx, dy);
      if (len > 0) {
        dx /= len;
        dy /= len;
      }
      return { x: dx, y: dy };
    }

    isRepairPressed() {
      return this.isDown("Space") || this.isDown("KeyE");
    }

    isDashPressed() {
      return this.isDown("ShiftLeft") || this.isDown("ShiftRight");
    }

    isFirePressed() {
      return this.mouseDown || this.isDown("KeyF");
    }

    destroy() {
      window.removeEventListener("keydown", this.handleKeyDown);
      window.removeEventListener("keyup", this.handleKeyUp);
      window.removeEventListener("blur", this.handleBlur);
      if (this.canvas) {
        this.canvas.removeEventListener("mousemove", this.handleMouseMove);
        this.canvas.removeEventListener("mousedown", this.handleMouseDown);
      }
      window.removeEventListener("mouseup", this.handleMouseUp);
    }
  }

  class SoundEffects {
    constructor() {
      this.context = null;
      this.soundPresets = {
        start: [520, 0.13, "sine"],
        repair: [660, 0.1, "triangle"],
        shot: [310, 0.07, "square"],
        hit: [120, 0.16, "sawtooth"],
        explosion: [78, 0.28, "sawtooth"],
        complete: [880, 0.34, "sine"]
      };
    }

    play(name) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      if (!this.context) this.context = new AudioContext();
      if (this.context.state === "suspended") {
        this.context.resume().catch((error) => {
          console.warn("Rapid Repair audio could not resume.", error);
        });
      }

      const preset = this.soundPresets[name];
      if (!preset) return;
      const [frequency, duration, type] = preset;
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.58, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }
  }

  // ============================================================================
  // 4. PARTICLE SYSTEM (SPARKS, SMOKE, WELDING ARCS, STEAM)
  // ============================================================================
  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    clear() {
      this.particles.length = 0;
    }

    emit(opts) {
      this.particles.push({
        type: opts.type || "dot",
        x: opts.x,
        y: opts.y,
        vx: opts.vx || 0,
        vy: opts.vy || 0,
        size: opts.size || 2.5,
        color: opts.color || "#fbbf24",
        alpha: opts.alpha ?? 1,
        life: opts.life || 0.5,
        maxLife: opts.life || 0.5,
        drag: opts.drag ?? 0.94,
        grow: opts.grow || 0,
        lineWidth: opts.lineWidth || 2.5
      });
    }

    emitShockwave(x, y, color = "#f87171", startRadius = 6, growRate = 110, life = 0.35) {
      this.emit({
        type: "ring",
        x,
        y,
        size: startRadius,
        grow: growRate,
        color,
        alpha: 0.85,
        life,
        drag: 1,
        lineWidth: 2.8
      });
    }

    emitBurst(x, y, count, color, speedMin = 40, speedMax = 140, life = 0.45, size = 2.6) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = lerp(speedMin, speedMax, Math.random());
        this.emit({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: size * (0.7 + Math.random() * 0.6),
          color,
          life: life * (0.7 + Math.random() * 0.5),
          drag: 0.92
        });
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.size = Math.max(0.2, p.size + p.grow * dt);
      }
    }

    render(ctx) {
      ctx.save();
      for (const p of this.particles) {
        const t = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = p.alpha * t;
        if (p.type === "ring") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.lineWidth * t;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // ============================================================================
  // 5. INDUSTRIAL ARENA & BOUNDARY SYSTEM
  // ============================================================================
  class Arena {
    constructor(levelConfig) {
      this.config = levelConfig;
      this.bounds = {
        left: ARENA_MARGIN,
        top: ARENA_MARGIN,
        right: LOGICAL_WIDTH - ARENA_MARGIN,
        bottom: LOGICAL_HEIGHT - ARENA_MARGIN,
        width: LOGICAL_WIDTH - ARENA_MARGIN * 2,
        height: LOGICAL_HEIGHT - ARENA_MARGIN * 2
      };
      this.obstacles = (levelConfig.obstacles || []).map((o) => ({
        ...o,
        baseX: o.x,
        baseY: o.y,
        vx: 0,
        vy: 0,
        isMoving: Boolean(o.moveAxis)
      }));
      this.hazards = (levelConfig.hazards || []).map((h) => ({
        ...h,
        state: "idle",
        chargeRatio: 0,
        sparkTimer: 0
      }));
      this.vents = [
        { x: 145, y: 120, phase: 0.0 },
        { x: LOGICAL_WIDTH - 145, y: 120, phase: 1.7 },
        { x: 145, y: LOGICAL_HEIGHT - 120, phase: 3.1 },
        { x: LOGICAL_WIDTH - 145, y: LOGICAL_HEIGHT - 120, phase: 4.5 }
      ];
      this.steamTimer = 0;
    }

    update(dt, particles, elapsedTime = 0) {
      // Update horizontally and vertically moving mechanical blockers
      for (const box of this.obstacles) {
        if (!box.isMoving) continue;
        const prevX = box.x;
        const prevY = box.y;
        const offset = Math.sin(elapsedTime * (box.moveSpeed || 1.5) + (box.phase || 0)) * (box.moveRange || 100);
        if (box.moveAxis === "x") {
          box.x = box.baseX + offset;
        } else if (box.moveAxis === "y") {
          box.y = box.baseY + offset;
        }
        if (dt > 0) {
          box.vx = (box.x - prevX) / dt;
          box.vy = (box.y - prevY) / dt;
        }
      }

      // Update rotating hazards and timed electrical damage zones
      for (const hz of this.hazards) {
        if (hz.type === "sweeper") {
          hz.angle += (hz.angularSpeed || 0.6) * dt;
          if (Math.random() < 0.35) {
            const tipX = hz.x + Math.cos(hz.angle) * hz.outerRadius;
            const tipY = hz.y + Math.sin(hz.angle) * hz.outerRadius;
            particles.emit({
              x: tipX,
              y: tipY,
              vx: (Math.random() - 0.5) * 35,
              vy: (Math.random() - 0.5) * 35,
              size: 2.0,
              color: "#f43f5e",
              alpha: 0.8,
              life: 0.2
            });
          }
        } else if (hz.type === "electric_zone") {
          const cycle = hz.cycleDuration || 5.0;
          const t = (elapsedTime + (hz.phase || 0)) % cycle;
          const activeDur = hz.activeDuration || 2.0;
          const chargeDur = hz.chargeDuration || 0.9;
          const activeStart = cycle - activeDur;
          const chargeStart = activeStart - chargeDur;

          if (t >= activeStart) {
            hz.state = "active";
            hz.chargeRatio = 1;
            hz.sparkTimer += dt;
            if (hz.sparkTimer >= 0.14) {
              hz.sparkTimer = 0;
              const ang = Math.random() * Math.PI * 2;
              const dist = Math.random() * hz.radius * 0.85;
              particles.emit({
                x: hz.x + Math.cos(ang) * dist,
                y: hz.y + Math.sin(ang) * dist,
                vx: (Math.random() - 0.5) * 40,
                vy: -18 - Math.random() * 25,
                size: 2.2,
                color: Math.random() < 0.5 ? "#38bdf8" : "#a855f7",
                alpha: 0.85,
                life: 0.25
              });
            }
          } else if (t >= chargeStart) {
            hz.state = "charging";
            hz.chargeRatio = clamp((t - chargeStart) / chargeDur, 0, 1);
          } else {
            hz.state = "idle";
            hz.chargeRatio = 0;
          }
        }
      }

      this.steamTimer += dt;
      if (this.steamTimer >= 0.45) {
        this.steamTimer = 0;
        const vent = this.vents[Math.floor(Math.random() * this.vents.length)];
        particles.emit({
          x: vent.x + (Math.random() - 0.5) * 20,
          y: vent.y + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 12,
          vy: -16 - Math.random() * 14,
          size: 4 + Math.random() * 4,
          grow: 6,
          color: "rgba(148, 163, 184, 0.45)",
          alpha: 0.32,
          life: 1.1,
          drag: 0.98
        });
      }
    }

    /**
     * Clamps any circular entity inside the arena boundaries,
     * and resolves collisions against level obstacles and the central machine core.
     */
    resolveEntityCollisions(entity, machine) {
      const r = entity.radius;

      // 1. Arena boundary clamping
      entity.x = clamp(entity.x, this.bounds.left + r, this.bounds.right - r);
      entity.y = clamp(entity.y, this.bounds.top + r, this.bounds.bottom - r);

      // 2. Central machine solid core collision
      if (machine) {
        const dx = entity.x - machine.x;
        const dy = entity.y - machine.y;
        const dist = Math.hypot(dx, dy);
        const minDist = r + machine.solidRadius;
        if (dist < minDist) {
          if (dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            entity.x = machine.x + nx * minDist;
            entity.y = machine.y + ny * minDist;
          } else {
            entity.x = machine.x - minDist;
          }
        }
      }

      // 3. Level obstacle (AABB vs Circle) collisions
      for (const box of this.obstacles) {
        const closestX = clamp(entity.x, box.x, box.x + box.w);
        const closestY = clamp(entity.y, box.y, box.y + box.h);
        const dx = entity.x - closestX;
        const dy = entity.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = r - dist;
            entity.x += (dx / dist) * overlap;
            entity.y += (dy / dist) * overlap;
          } else {
            entity.y = box.y - r;
          }
        }
      }
    }

    renderBackground(ctx, time, machine) {
      // Base industrial deck fill
      ctx.fillStyle = this.config.floorTint || "#0f1621";
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // Subtle vignette across arena floor
      const floorGrad = ctx.createRadialGradient(
        CENTER_X,
        CENTER_Y,
        60,
        CENTER_X,
        CENTER_Y,
        620
      );
      floorGrad.addColorStop(0, "rgba(30, 45, 66, 0.35)");
      floorGrad.addColorStop(1, "rgba(6, 9, 14, 0.72)");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(
        this.bounds.left,
        this.bounds.top,
        this.bounds.width,
        this.bounds.height
      );

      // Deck plating grid (80px modules)
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.bounds.left, this.bounds.top, this.bounds.width, this.bounds.height);
      ctx.clip();

      const tile = 80;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
      ctx.lineWidth = 1;
      for (let x = this.bounds.left; x <= this.bounds.right; x += tile) {
        ctx.beginPath();
        ctx.moveTo(x, this.bounds.top);
        ctx.lineTo(x, this.bounds.bottom);
        ctx.stroke();
      }
      for (let y = this.bounds.top; y <= this.bounds.bottom; y += tile) {
        ctx.beginPath();
        ctx.moveTo(this.bounds.left, y);
        ctx.lineTo(this.bounds.right, y);
        ctx.stroke();
      }

      // Rivet dots at tile intersections
      ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
      for (let x = this.bounds.left + tile; x < this.bounds.right; x += tile) {
        for (let y = this.bounds.top + tile; y < this.bounds.bottom; y += tile) {
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
      }

      // Background floor vents
      for (const vent of this.vents) {
        this.renderFloorVent(ctx, vent.x, vent.y);
      }

      // Power conduits running from corners into the central machine
      this.renderPowerConduits(ctx, time, machine);

      // Recessed guide rails for moving mechanical blockers
      for (const box of this.obstacles) {
        if (!box.isMoving) continue;
        ctx.save();
        ctx.fillStyle = "#080c12";
        ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
        ctx.lineWidth = 1.5;
        if (box.moveAxis === "x") {
          const trackX = box.baseX - box.moveRange + box.w * 0.2;
          const trackW = box.moveRange * 2 + box.w * 0.6;
          const trackY = box.baseY + box.h / 2 - 5;
          ctx.fillRect(trackX, trackY, trackW, 10);
          ctx.strokeRect(trackX, trackY, trackW, 10);
        } else if (box.moveAxis === "y") {
          const trackX = box.baseX + box.w / 2 - 5;
          const trackY = box.baseY - box.moveRange + box.h * 0.2;
          const trackH = box.moveRange * 2 + box.h * 0.6;
          ctx.fillRect(trackX, trackY, 10, trackH);
          ctx.strokeRect(trackX, trackY, 10, trackH);
        }
        ctx.restore();
      }

      // Sector stencil typography on floor
      ctx.fillStyle = "rgba(148, 163, 184, 0.09)";
      ctx.font = "700 22px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${this.config.sectorCode} // ${this.config.name}`, this.bounds.left + 22, this.bounds.top + 36);
      ctx.font = "600 12px Consolas, monospace";
      ctx.fillText("AUTOMATED MAINTENANCE BAY", this.bounds.left + 22, this.bounds.top + 54);

      ctx.restore();
    }

    renderHazards(ctx, time) {
      for (const hz of this.hazards) {
        if (hz.type === "electric_zone") {
          ctx.save();
          ctx.translate(hz.x, hz.y);

          // Floor pad base
          ctx.fillStyle =
            hz.state === "active"
              ? "rgba(56, 189, 248, 0.18)"
              : hz.state === "charging"
                ? "rgba(245, 158, 11, 0.14)"
                : "rgba(15, 23, 42, 0.65)";
          ctx.strokeStyle =
            hz.state === "active"
              ? "#38bdf8"
              : hz.state === "charging"
                ? "#f59e0b"
                : "#334155";
          ctx.lineWidth = hz.state === "active" ? 2.4 : 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, hz.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Inner emitter coils
          ctx.strokeStyle = hz.state === "active" ? "#a855f7" : "#1e293b";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, hz.radius * 0.45, 0, Math.PI * 2);
          ctx.stroke();

          if (hz.state === "charging") {
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, hz.radius * hz.chargeRatio, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#fde68a";
            ctx.font = "700 9px Consolas, monospace";
            ctx.textAlign = "center";
            ctx.fillText("SURGE", 0, 3);
          } else if (hz.state === "active") {
            // Crackling lightning arcs inside active electrical zone
            ctx.strokeStyle = "#67e8f9";
            ctx.lineWidth = 1.8;
            for (let a = 0; a < 3; a++) {
              const ang1 = time * 6 + a * 2.1;
              const ang2 = ang1 + 2.2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ang1) * hz.radius * 0.85, Math.sin(ang1) * hz.radius * 0.85);
              ctx.lineTo((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
              ctx.lineTo(Math.cos(ang2) * hz.radius * 0.85, Math.sin(ang2) * hz.radius * 0.85);
              ctx.stroke();
            }
          }
          ctx.restore();
        } else if (hz.type === "sweeper") {
          const x1 = hz.x + Math.cos(hz.angle) * hz.innerRadius;
          const y1 = hz.y + Math.sin(hz.angle) * hz.innerRadius;
          const x2 = hz.x + Math.cos(hz.angle) * hz.outerRadius;
          const y2 = hz.y + Math.sin(hz.angle) * hz.outerRadius;

          ctx.save();
          // Outer plasma glow
          ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
          ctx.lineWidth = (hz.halfThickness || 5) * 3.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Core beam
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = (hz.halfThickness || 5) * 1.4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.strokeStyle = "#ffe4e6";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Emitter cap & tip
          ctx.fillStyle = "#fb7185";
          ctx.beginPath();
          ctx.arc(x1, y1, 4.5, 0, Math.PI * 2);
          ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    renderFloorVent(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#0a0f17";
      ctx.strokeStyle = "#263446";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-28, -16, 56, 32, 4);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#1c2736";
      ctx.lineWidth = 2;
      for (let sx = -20; sx <= 20; sx += 8) {
        ctx.beginPath();
        ctx.moveTo(sx, -11);
        ctx.lineTo(sx, 11);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderPowerConduits(ctx, time, machine) {
      const corners = [
        { x: this.bounds.left + 24, y: this.bounds.top + 24 },
        { x: this.bounds.right - 24, y: this.bounds.top + 24 },
        { x: this.bounds.left + 24, y: this.bounds.bottom - 24 },
        { x: this.bounds.right - 24, y: this.bounds.bottom - 24 }
      ];

      const healthRatio = machine ? machine.health / 100 : 0.5;
      const isRestored = machine && machine.conditionState === "restored";
      const conduitGlow = isRestored
        ? "#34d399"
        : lerpColor("#ef4444", this.config.accentColor, healthRatio);

      for (let i = 0; i < corners.length; i++) {
        const c = corners[i];
        const midX = lerp(c.x, CENTER_X, 0.45);

        // Dark armored conduit casing
        ctx.strokeStyle = "#182230";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(midX, c.y);
        ctx.lineTo(CENTER_X, CENTER_Y);
        ctx.stroke();

        // Inner energy pulse line
        const pulse = 0.35 + 0.3 * Math.sin(time * 3.5 + i * 1.4);
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = conduitGlow;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([14, 10]);
        ctx.lineDashOffset = -time * 42;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(midX, c.y);
        ctx.lineTo(CENTER_X, CENTER_Y);
        ctx.stroke();
        ctx.restore();
      }
    }

    renderObstaclesAndBoundaries(ctx, time) {
      // Interior level obstacles (static pylons & moving mechanical blockers)
      for (const box of this.obstacles) {
        ctx.save();
        // Shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(box.x + 5, box.y + 7, box.w, box.h);

        // Steel block
        const grad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
        if (box.isMoving) {
          grad.addColorStop(0, "#312e2a");
          grad.addColorStop(1, "#181d26");
        } else {
          grad.addColorStop(0, "#243244");
          grad.addColorStop(1, "#131b26");
        }
        ctx.fillStyle = grad;
        ctx.strokeStyle = box.isMoving ? "#f59e0b" : "#3a4f69";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(box.x, box.y, box.w, box.h, 6);
        ctx.fill();
        ctx.stroke();

        // Caution trim
        ctx.fillStyle = box.isMoving ? "rgba(245, 158, 11, 0.55)" : "rgba(245, 158, 11, 0.28)";
        ctx.fillRect(box.x + 5, box.y + 5, box.w - 10, 5);
        ctx.fillRect(box.x + 5, box.y + box.h - 10, box.w - 10, 5);

        // Motion status LED on moving mechanical blockers
        if (box.isMoving) {
          const blink = 0.5 + 0.5 * Math.sin(time * 8 + (box.phase || 0));
          ctx.fillStyle = `rgba(251, 146, 60, ${blink})`;
          ctx.beginPath();
          ctx.arc(box.x + box.w - 10, box.y + 16, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Label
        ctx.fillStyle = box.isMoving ? "rgba(253, 230, 138, 0.85)" : "rgba(203, 213, 225, 0.5)";
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(box.label || "PYLON", box.x + box.w / 2, box.y + box.h / 2);
        ctx.restore();
      }

      // Outer Arena Perimeter Walls
      ctx.save();
      ctx.fillStyle = "#121a24";
      // Top, Bottom, Left, Right walls
      ctx.fillRect(0, 0, LOGICAL_WIDTH, this.bounds.top);
      ctx.fillRect(0, this.bounds.bottom, LOGICAL_WIDTH, ARENA_MARGIN);
      ctx.fillRect(0, this.bounds.top, this.bounds.left, this.bounds.height);
      ctx.fillRect(this.bounds.right, this.bounds.top, ARENA_MARGIN, this.bounds.height);

      // Hazard stripe border along inner edge
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.strokeRect(
        this.bounds.left - 1.5,
        this.bounds.top - 1.5,
        this.bounds.width + 3,
        this.bounds.height + 3
      );

      // Dashed caution line inset
      ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 12]);
      ctx.strokeRect(
        this.bounds.left + 8,
        this.bounds.top + 8,
        this.bounds.width - 16,
        this.bounds.height - 16
      );
      ctx.setLineDash([]);

      // 4 Corner Anchor Pylons with status LEDs
      const pylons = [
        [this.bounds.left, this.bounds.top],
        [this.bounds.right, this.bounds.top],
        [this.bounds.left, this.bounds.bottom],
        [this.bounds.right, this.bounds.bottom]
      ];
      const ledPulse = 0.55 + 0.45 * Math.sin(time * 4);

      for (const [px, py] of pylons) {
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = this.config.accentColor;
        ctx.globalAlpha = ledPulse;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  }

  // ============================================================================
  // 6. CENTRAL DAMAGED MACHINE (INTEGRITY, REPAIR STATES, INTERRUPTION, DAMAGE)
  // ============================================================================
  class CentralMachine {
    constructor(levelConfig) {
      this.x = CENTER_X;
      this.y = CENTER_Y;
      this.solidRadius = 56;
      this.repairRadius = 128;
      this.name = levelConfig.machineName;
      this.health = levelConfig.initialMachineHealth;
      this.maxHealth = 100;
      this.repairProgress = 0;
      this.decayPerSec = levelConfig.machineDecayPerSec;
      this.minIntegrityFloor = levelConfig.minIntegrityFloor ?? 0;
      this.allowRepairInterrupt = levelConfig.allowRepairInterrupt ?? true;
      this.interruptOnLeave = levelConfig.interruptOnLeave ?? false;
      this.leaveProgressPenalty = levelConfig.leaveProgressPenalty ?? 0;
      this.repairRatePerSec = levelConfig.repairRatePerSec;
      this.healthRestorePerRepairSec = levelConfig.healthRestorePerRepairSec;

      // Timed repair window (opens & closes periodically on levels that configure it)
      this.hasRepairWindow = Boolean(levelConfig.repairWindow);
      this.windowOpenDuration = levelConfig.repairWindow ? levelConfig.repairWindow.openDuration : 0;
      this.windowClosedDuration = levelConfig.repairWindow ? levelConfig.repairWindow.closedDuration : 0;
      this.isRepairWindowOpen = true;
      this.windowTimer = this.hasRepairWindow ? this.windowOpenDuration : 0;

      this.rotorAngle = 0;
      this.sparkTimer = 0;
      this.repairWavePhase = 0;
      this.pulsePhase = 0;
      this.isBeingRepaired = false;
      this.interruptTimer = 0;
      this.interruptReason = "";
      this.damageFlashTimer = 0;
      this.restoredBurstDone = false;
      this.conditionState = "damaged";
    }

    getConditionState() {
      if (this.repairProgress >= 100) return "restored";
      if (this.isBeingRepaired) return "repairing";
      if (this.health < 35) return "critical";
      return "damaged";
    }

    isPlayerInRange(player) {
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      return dist <= this.repairRadius;
    }

    interruptRepair(duration, reason, particles, floatingTexts) {
      if (!this.allowRepairInterrupt) return;
      this.interruptTimer = Math.max(this.interruptTimer, duration);
      this.interruptReason = reason || "REPAIR INTERRUPTED";
      this.isBeingRepaired = false;
      particles.emitBurst(this.x, this.y, 10, "#fb7185", 50, 145, 0.35, 2.5);
      if (floatingTexts) {
        floatingTexts.push({
          x: this.x,
          y: this.y - this.solidRadius - 32,
          text: "REPAIR INTERRUPTED!",
          color: "#fbbf24",
          life: 0.95,
          maxLife: 0.95
        });
      }
    }

    /**
     * Applies enemy attack damage to the central machine using armor mitigation
     * scaling with repair progress. Does not halt repair unless critical/player hit.
     */
    takeDamage(rawDamage, impactAngle, particles, floatingTexts) {
      if (this.repairProgress >= 100 || this.health <= 0) return 0;

      // Stabilizing casing gradually mitigates incoming attack damage up to 25%
      const mitigation = 1 - (this.repairProgress / 100) * 0.25;
      const effectiveDamage = Math.max(1, Number((rawDamage * mitigation).toFixed(1)));

      this.health = clamp(this.health - effectiveDamage, this.minIntegrityFloor, this.maxHealth);
      this.damageFlashTimer = 0.24;

      const hitX = this.x + Math.cos(impactAngle) * (this.solidRadius + 2);
      const hitY = this.y + Math.sin(impactAngle) * (this.solidRadius + 2);
      particles.emitBurst(hitX, hitY, 9, "#f87171", 45, 140, 0.35, 2.4);
      particles.emitBurst(hitX, hitY, 5, "#fbbf24", 35, 95, 0.28, 2.0);

      if (floatingTexts) {
        floatingTexts.push({
          x: hitX,
          y: hitY - 10,
          text: `-${Math.round(effectiveDamage)}`,
          color: "#fb7185",
          life: 0.75,
          maxLife: 0.75
        });
      }

      return effectiveDamage;
    }

    update(dt, player, isRepairKeyDown, particles, floatingTexts) {
      this.pulsePhase += dt * 3.2;
      this.repairWavePhase += dt * 5.0;
      this.interruptTimer = Math.max(0, this.interruptTimer - dt);
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      if (this.interruptTimer <= 0) {
        this.interruptReason = "";
      }

      // Cycle timed repair window when active
      if (this.hasRepairWindow && this.repairProgress < 100 && this.health > 0) {
        this.windowTimer -= dt;
        if (this.windowTimer <= 0) {
          this.isRepairWindowOpen = !this.isRepairWindowOpen;
          this.windowTimer = this.isRepairWindowOpen
            ? this.windowOpenDuration
            : this.windowClosedDuration;
          particles.emitShockwave(
            this.x,
            this.y,
            this.isRepairWindowOpen ? "#22d3ee" : "#f97316",
            this.repairRadius - 12,
            35,
            0.35
          );
          if (floatingTexts) {
            floatingTexts.push({
              x: this.x,
              y: this.y - this.solidRadius - 48,
              text: this.isRepairWindowOpen ? "REPAIR WINDOW OPEN!" : "CORE VENTING — LOCKED",
              color: this.isRepairWindowOpen ? "#22d3ee" : "#fb923c",
              life: 0.9,
              maxLife: 0.9
            });
          }
        }
      }

      const wasRepairing = this.isBeingRepaired;
      const inRange = this.isPlayerInRange(player);

      // Interrupt repair progress if player moves away from the machine mid-repair
      if (
        wasRepairing &&
        !inRange &&
        this.interruptOnLeave &&
        this.repairProgress < 100 &&
        this.health > 0
      ) {
        if (this.leaveProgressPenalty > 0) {
          this.repairProgress = clamp(this.repairProgress - this.leaveProgressPenalty, 0, 100);
        }
        this.interruptRepair(0.7, "LEFT REPAIR ZONE", particles, floatingTexts);
      }

      const canRepair =
        inRange &&
        isRepairKeyDown &&
        this.isRepairWindowOpen &&
        this.interruptTimer <= 0 &&
        this.repairProgress < 100 &&
        this.health > 0;

      this.isBeingRepaired = canRepair;

      if (this.isBeingRepaired) {
        this.repairProgress = clamp(this.repairProgress + this.repairRatePerSec * dt, 0, 100);
        this.health = clamp(this.health + this.healthRestorePerRepairSec * dt, 0, this.maxHealth);

        // Inward cyan energy motes flowing toward core during active repair
        if (Math.random() < 0.45) {
          const ang = Math.random() * Math.PI * 2;
          const spawnR = this.repairRadius * (0.75 + Math.random() * 0.25);
          particles.emit({
            x: this.x + Math.cos(ang) * spawnR,
            y: this.y + Math.sin(ang) * spawnR,
            vx: -Math.cos(ang) * 115,
            vy: -Math.sin(ang) * 115,
            size: 2.3,
            color: "#38bdf8",
            alpha: 0.85,
            life: 0.45,
            drag: 0.99
          });
        }
      } else if (this.repairProgress < 100 && this.decayPerSec > 0) {
        // Unstabilized core slowly loses structural integrity
        this.health = clamp(this.health - this.decayPerSec * dt, this.minIntegrityFloor, this.maxHealth);
      }

      this.conditionState = this.getConditionState();

      // Celebratory restoration burst once 100% is reached
      if (this.conditionState === "restored" && !this.restoredBurstDone) {
        this.restoredBurstDone = true;
        particles.emitBurst(this.x, this.y, 26, "#34d399", 70, 210, 0.75, 3.2);
        particles.emitBurst(this.x, this.y, 18, "#22d3ee", 50, 160, 0.65, 2.6);
      }

      // Turbine rotor speed reflects state (stutters when damaged/critical, smooth when repairing/restored)
      const repairRatio = this.repairProgress / 100;
      const baseSpin =
        this.conditionState === "restored"
          ? 4.2
          : this.conditionState === "repairing"
            ? lerp(1.6, 3.8, repairRatio)
            : lerp(0.45, 2.2, repairRatio);
      const stutter =
        this.conditionState === "critical"
          ? Math.sin(this.pulsePhase * 6.5) * 0.8
          : this.conditionState === "damaged"
            ? Math.sin(this.pulsePhase * 4.2) * 0.35
            : 0;
      this.rotorAngle += (baseSpin + stutter) * dt;

      // State-based sparks & ambient energy effects
      this.sparkTimer += dt;
      let sparkInterval = 0.24;
      if (this.conditionState === "critical") sparkInterval = 0.09;
      else if (this.conditionState === "repairing") sparkInterval = 0.22;
      else if (this.conditionState === "restored") sparkInterval = 0.42;

      if (this.sparkTimer >= sparkInterval) {
        this.sparkTimer = 0;
        const ang = Math.random() * Math.PI * 2;
        const sx = this.x + Math.cos(ang) * (this.solidRadius * 0.74);
        const sy = this.y + Math.sin(ang) * (this.solidRadius * 0.74);

        if (this.conditionState === "restored") {
          particles.emit({
            x: sx,
            y: sy,
            vx: -Math.sin(ang) * 32,
            vy: Math.cos(ang) * 32,
            size: 2.2,
            color: "#34d399",
            alpha: 0.75,
            life: 0.55,
            drag: 0.96
          });
        } else {
          const sparkColor =
            this.conditionState === "critical"
              ? Math.random() < 0.5
                ? "#ef4444"
                : "#fbbf24"
              : "#fbbf24";
          particles.emitBurst(sx, sy, this.conditionState === "critical" ? 4 : 2, sparkColor, 35, 115, 0.35, 2.2);

          if (this.conditionState === "critical" || this.health < 55) {
            particles.emit({
              x: sx,
              y: sy,
              vx: (Math.random() - 0.5) * 20,
              vy: -22 - Math.random() * 20,
              size: this.conditionState === "critical" ? 6.5 : 5,
              grow: 8,
              color: "rgba(100, 116, 139, 0.55)",
              alpha: this.conditionState === "critical" ? 0.55 : 0.38,
              life: 0.9,
              drag: 0.97
            });
          }
        }
      }

      return inRange;
    }

    render(ctx, playerInRange) {
      const repairRatio = this.repairProgress / 100;
      const healthRatio = this.health / 100;
      const state = this.conditionState;

      let coreColor = lerpColor("#f59e0b", "#22d3ee", repairRatio);
      if (state === "critical") coreColor = "#ef4444";
      else if (state === "repairing") coreColor = "#22d3ee";
      else if (state === "restored") coreColor = "#34d399";

      ctx.save();
      ctx.translate(this.x, this.y);

      // 1. Repair Interaction Radius Ring & Timed Window Visual Indicator
      ctx.save();
      const windowLocked = this.hasRepairWindow && !this.isRepairWindowOpen && state !== "restored";
      const ringColor =
        this.interruptTimer > 0
          ? "#ef4444"
          : windowLocked
            ? "#f97316"
            : state === "restored"
              ? "#34d399"
              : playerInRange
                ? "#22d3ee"
                : state === "critical"
                  ? "#f87171"
                  : "#f59e0b";
      const ringAlpha =
        this.interruptTimer > 0
          ? 0.78
          : windowLocked
            ? 0.48 + 0.16 * Math.sin(this.pulsePhase * 2)
            : playerInRange
              ? 0.88
              : 0.36 + 0.14 * Math.sin(this.pulsePhase);

      ctx.strokeStyle = ringColor;
      ctx.globalAlpha = ringAlpha;
      ctx.lineWidth = playerInRange && !windowLocked ? 2.6 : 1.85;
      ctx.setLineDash(state === "restored" ? [] : windowLocked ? [4, 8] : [12, 8]);
      ctx.lineDashOffset = windowLocked ? 0 : -this.pulsePhase * 9;
      ctx.beginPath();
      ctx.arc(0, 0, this.repairRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary progress arc along outer interaction ring showing timed repair window
      if (this.hasRepairWindow && state !== "restored") {
        const totalWindow = this.isRepairWindowOpen ? this.windowOpenDuration : this.windowClosedDuration;
        const windowFrac = totalWindow > 0 ? clamp(this.windowTimer / totalWindow, 0, 1) : 0;
        ctx.setLineDash([]);
        ctx.strokeStyle = this.isRepairWindowOpen ? "#22d3ee" : "#fb923c";
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          this.repairRadius + 6,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * windowFrac
        );
        ctx.stroke();
      }

      if (playerInRange && state !== "restored") {
        ctx.fillStyle =
          this.interruptTimer > 0
            ? "rgba(239, 68, 68, 0.08)"
            : windowLocked
              ? "rgba(249, 115, 22, 0.08)"
              : this.isBeingRepaired
                ? "rgba(34, 211, 238, 0.09)"
                : "rgba(34, 211, 238, 0.05)";
        ctx.beginPath();
        ctx.arc(0, 0, this.repairRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. State-specific Glowing Energy Waves around the core
      if (state === "critical") {
        const alertRadius = this.solidRadius + 16 + ((this.pulsePhase * 12) % 26);
        const alertAlpha = clamp(1 - (alertRadius - this.solidRadius - 16) / 26, 0, 1) * 0.55;
        ctx.strokeStyle = `rgba(239, 68, 68, ${alertAlpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, alertRadius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (state === "repairing") {
        const waveR = this.solidRadius + 34 - ((this.repairWavePhase * 12) % 28);
        ctx.strokeStyle = "rgba(34, 211, 238, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, waveR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (state === "restored") {
        const halo = ctx.createRadialGradient(0, 0, this.solidRadius - 6, 0, 0, this.solidRadius + 34);
        halo.addColorStop(0, "rgba(52, 211, 153, 0.25)");
        halo.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, this.solidRadius + 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Machine Base Shadow & Octagonal Platform
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.arc(4, 7, this.solidRadius + 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = this.damageFlashTimer > 0 ? "#451a22" : "#16202e";
      ctx.strokeStyle =
        this.damageFlashTimer > 0
          ? "#f87171"
          : state === "restored"
            ? "#10b981"
            : state === "critical"
              ? "#dc2626"
              : "#33475e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * (this.solidRadius + 4);
        const py = Math.sin(a) * (this.solidRadius + 4);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4. Outer Cooling Fins (4 cardinal heat-sinks)
      ctx.fillStyle = state === "repairing" ? "#1e3a4c" : "#223044";
      ctx.strokeStyle = state === "restored" ? "#34d399" : state === "repairing" ? "#22d3ee" : "#475569";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.beginPath();
        ctx.roundRect(-14, -this.solidRadius - 2, 28, 16, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 5. Inner Recessed Housing
      ctx.fillStyle = "#0b111a";
      ctx.strokeStyle = "#253548";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.solidRadius - 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6. Rotating Rotor Blades
      ctx.save();
      ctx.rotate(this.rotorAngle);
      ctx.fillStyle = state === "restored" ? "#10b981" : "#2d3f54";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.roundRect(10, -4, this.solidRadius - 26, 8, 2);
        ctx.fill();
      }
      ctx.restore();

      // 7. Central Glowing Energy Core
      const coreRadius = state === "restored" ? 30 : state === "repairing" ? 28 : 25;
      const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, coreRadius);
      coreGlow.addColorStop(0, "#ffffff");
      coreGlow.addColorStop(0.38, coreColor);
      coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // 8. Damage Cracks (glow crimson when critical, fade as repair advances)
      if (repairRatio < 0.98) {
        ctx.save();
        ctx.globalAlpha = 1 - repairRatio;
        ctx.strokeStyle = state === "critical" ? "#ef4444" : "#f97316";
        ctx.lineWidth = state === "critical" ? 2.4 : 2;
        ctx.beginPath();
        ctx.moveTo(-28, -14);
        ctx.lineTo(-14, -4);
        ctx.lineTo(-22, 8);
        ctx.moveTo(16, -24);
        ctx.lineTo(10, -8);
        ctx.lineTo(24, 4);
        ctx.moveTo(-6, 20);
        ctx.lineTo(4, 28);
        ctx.stroke();
        ctx.restore();
      }

      // 9. Diegetic Circular Repair Progress Arc directly around the casing
      ctx.strokeStyle = "rgba(15, 23, 42, 0.88)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, this.solidRadius + 10, 0, Math.PI * 2);
      ctx.stroke();

      if (repairRatio > 0) {
        ctx.strokeStyle = state === "restored" ? "#34d399" : "#22d3ee";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          this.solidRadius + 10,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * repairRatio
        );
        ctx.stroke();
      }

      // 10. On-Canvas Machine Condition Indicator & Dual Progress Bars
      const badgeLabel =
        this.interruptTimer > 0
          ? "INTERRUPTED"
          : state === "restored"
            ? "RESTORED"
            : state === "repairing"
              ? "REPAIRING"
              : state === "critical"
                ? "CRITICAL"
                : "DAMAGED";
      const badgeColor =
        this.interruptTimer > 0 || state === "critical"
          ? "#f87171"
          : state === "restored"
            ? "#34d399"
            : state === "repairing"
              ? "#22d3ee"
              : "#fbbf24";

      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(this.name, 0, -this.solidRadius - 36);

      ctx.fillStyle = badgeColor;
      ctx.font = "700 10px Consolas, monospace";
      ctx.fillText(`[${badgeLabel}]`, 0, -this.solidRadius - 23);

      // Compact diegetic Integrity + Repair bars above machine
      const barW = 92;
      const barX = -barW / 2;
      // Integrity bar
      ctx.fillStyle = "rgba(8, 13, 20, 0.85)";
      ctx.fillRect(barX, -this.solidRadius - 18, barW, 4);
      ctx.fillStyle = healthRatio < 0.35 ? "#ef4444" : healthRatio < 0.7 ? "#f59e0b" : "#10b981";
      ctx.fillRect(barX, -this.solidRadius - 18, barW * healthRatio, 4);
      // Repair bar
      ctx.fillStyle = "rgba(8, 13, 20, 0.85)";
      ctx.fillRect(barX, -this.solidRadius - 12, barW, 4);
      ctx.fillStyle = state === "restored" ? "#34d399" : "#22d3ee";
      ctx.fillRect(barX, -this.solidRadius - 12, barW * repairRatio, 4);

      // Interactive prompt & timed window indicator below machine
      ctx.font = "700 11px Consolas, monospace";
      if (state === "restored") {
        ctx.fillStyle = "#34d399";
        ctx.fillText("CORE RESTORED · 100%", 0, this.solidRadius + 28);
      } else if (this.hasRepairWindow && !this.isRepairWindowOpen) {
        ctx.fillStyle = "#fb923c";
        ctx.fillText(`REPAIR LOCKED · VENTING (${this.windowTimer.toFixed(1)}s)`, 0, this.solidRadius + 28);
      } else if (playerInRange) {
        if (this.interruptTimer > 0) {
          ctx.fillStyle = "#f87171";
          ctx.fillText(`REPAIR INTERRUPTED (${this.interruptTimer.toFixed(1)}s)`, 0, this.solidRadius + 28);
        } else {
          ctx.fillStyle = this.isBeingRepaired ? "#34d399" : "#22d3ee";
          ctx.fillText(
            this.isBeingRepaired ? `REPAIRING... ${Math.round(this.repairProgress)}%` : "HOLD [E] TO REPAIR",
            0,
            this.solidRadius + 28
          );
        }
      } else if (this.hasRepairWindow) {
        ctx.fillStyle = "#22d3ee";
        ctx.fillText(`WINDOW OPEN (${this.windowTimer.toFixed(1)}s) — APPROACH CORE`, 0, this.solidRadius + 28);
      } else if (state === "critical") {
        ctx.fillStyle = "#f87171";
        ctx.fillText("WARNING: CORE CRITICAL", 0, this.solidRadius + 28);
      }

      ctx.restore();
    }
  }

  // ============================================================================
  // 7. SPRITE-BASED COLLISION SYSTEM (OBB / HEXAGON SAT & SURFACE SLIDING)
  // ============================================================================
  const CollisionSystem = {
    getPlayerOBB(player) {
      const cos = Math.cos(player.angle);
      const sin = Math.sin(player.angle);
      const cx = player.x + cos * player.spriteOffsetX;
      const cy = player.y + sin * player.spriteOffsetX;
      const hw = player.spriteHalfW;
      const hh = player.spriteHalfH;

      // Local unit axes (u = forward, v = right)
      const ux = cos;
      const uy = sin;
      const vx = -sin;
      const vy = cos;

      const corners = [
        { x: cx + ux * hw + vx * hh, y: cy + uy * hw + vy * hh },
        { x: cx - ux * hw + vx * hh, y: cy - uy * hw + vy * hh },
        { x: cx - ux * hw - vx * hh, y: cy - uy * hw - vy * hh },
        { x: cx + ux * hw - vx * hh, y: cy + uy * hw - vy * hh }
      ];

      return { cx, cy, hw, hh, ux, uy, vx, vy, corners };
    },

    getObstacleCorners(box) {
      return [
        { x: box.x, y: box.y },
        { x: box.x + box.w, y: box.y },
        { x: box.x + box.w, y: box.y + box.h },
        { x: box.x, y: box.y + box.h }
      ];
    },

    getEnemyHexVertices(enemy) {
      const verts = [];
      for (let i = 0; i < 6; i++) {
        const a = enemy.heading + (i * Math.PI) / 3;
        verts.push({
          x: enemy.x + Math.cos(a) * enemy.radius,
          y: enemy.y + Math.sin(a) * enemy.radius
        });
      }
      return verts;
    },

    projectVerts(verts, ax, ay) {
      let min = verts[0].x * ax + verts[0].y * ay;
      let max = min;
      for (let i = 1; i < verts.length; i++) {
        const p = verts[i].x * ax + verts[i].y * ay;
        if (p < min) min = p;
        if (p > max) max = p;
      }
      return { min, max };
    },

    /**
     * Separating Axis Theorem test returning Minimum Translation Vector
     * pushing polygon A out of polygon B.
     */
    testSAT(vertsA, centerA, vertsB, centerB, axes) {
      let minDepth = Infinity;
      let mtvX = 0;
      let mtvY = 0;

      for (const axis of axes) {
        const len = Math.hypot(axis.x, axis.y);
        if (len < 1e-6) continue;
        const ax = axis.x / len;
        const ay = axis.y / len;

        const projA = this.projectVerts(vertsA, ax, ay);
        const projB = this.projectVerts(vertsB, ax, ay);
        const overlap = Math.min(projA.max, projB.max) - Math.max(projA.min, projB.min);
        if (overlap <= 0) {
          return { collided: false };
        }
        if (overlap < minDepth) {
          minDepth = overlap;
          const dir = (centerA.x - centerB.x) * ax + (centerA.y - centerB.y) * ay;
          mtvX = dir >= 0 ? ax : -ax;
          mtvY = dir >= 0 ? ay : -ay;
        }
      }

      return { collided: true, nx: mtvX, ny: mtvY, depth: minDepth };
    },

    resolvePlayerWalls(player, bounds) {
      const obb = this.getPlayerOBB(player);
      const extX = Math.abs(obb.ux) * obb.hw + Math.abs(obb.vx) * obb.hh;
      const extY = Math.abs(obb.uy) * obb.hw + Math.abs(obb.vy) * obb.hh;

      const minX = bounds.left + extX;
      const maxX = bounds.right - extX;
      const minY = bounds.top + extY;
      const maxY = bounds.bottom - extY;

      let clampedCx = obb.cx;
      let clampedCy = obb.cy;

      if (clampedCx < minX) {
        clampedCx = minX;
        if (player.vx < 0) player.vx = 0;
      } else if (clampedCx > maxX) {
        clampedCx = maxX;
        if (player.vx > 0) player.vx = 0;
      }

      if (clampedCy < minY) {
        clampedCy = minY;
        if (player.vy < 0) player.vy = 0;
      } else if (clampedCy > maxY) {
        clampedCy = maxY;
        if (player.vy > 0) player.vy = 0;
      }

      player.x += clampedCx - obb.cx;
      player.y += clampedCy - obb.cy;
    },

    resolvePlayerObstacles(player, obstacles) {
      for (const box of obstacles) {
        const obb = this.getPlayerOBB(player);
        const boxVerts = this.getObstacleCorners(box);
        const boxCenter = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
        const axes = [
          { x: 1, y: 0 },
          { x: 0, y: 1 },
          { x: obb.ux, y: obb.uy },
          { x: obb.vx, y: obb.vy }
        ];

        const hit = this.testSAT(obb.corners, { x: obb.cx, y: obb.cy }, boxVerts, boxCenter, axes);
        if (hit.collided) {
          player.x += hit.nx * hit.depth;
          player.y += hit.ny * hit.depth;

          // Match moving blocker surface velocity and cancel inward velocity so player slides smoothly
          const boxVx = box.vx || 0;
          const boxVy = box.vy || 0;
          const relVn = (player.vx - boxVx) * hit.nx + (player.vy - boxVy) * hit.ny;
          if (relVn < 0) {
            player.vx -= relVn * hit.nx;
            player.vy -= relVn * hit.ny;
          }
        }
      }
    },

    resolvePlayerMachine(player, machine) {
      if (!machine) return;
      const obb = this.getPlayerOBB(player);
      const dx = machine.x - obb.cx;
      const dy = machine.y - obb.cy;

      // Transform machine center into player's local OBB space
      const localX = dx * obb.ux + dy * obb.uy;
      const localY = dx * obb.vx + dy * obb.vy;

      const closestX = clamp(localX, -obb.hw, obb.hw);
      const closestY = clamp(localY, -obb.hh, obb.hh);

      const diffX = localX - closestX;
      const diffY = localY - closestY;
      const dist = Math.hypot(diffX, diffY);

      if (dist < machine.solidRadius) {
        let localNx = 0;
        let localNy = 0;
        let depth = 0;

        if (dist > 1e-4) {
          // Normal pointing from machine center into player OBB
          localNx = -diffX / dist;
          localNy = -diffY / dist;
          depth = machine.solidRadius - dist;
        } else {
          // Fallback if center inside OBB
          localNx = -1;
          localNy = 0;
          depth = machine.solidRadius;
        }

        const worldNx = localNx * obb.ux + localNy * obb.vx;
        const worldNy = localNx * obb.uy + localNy * obb.vy;

        player.x += worldNx * depth;
        player.y += worldNy * depth;

        const vn = player.vx * worldNx + player.vy * worldNy;
        if (vn < 0) {
          player.vx -= vn * worldNx;
          player.vy -= vn * worldNy;
        }
      }
    },

    checkPlayerEnemy(player, enemy) {
      const obb = this.getPlayerOBB(player);
      const hexVerts = this.getEnemyHexVertices(enemy);
      const axes = [
        { x: obb.ux, y: obb.uy },
        { x: obb.vx, y: obb.vy }
      ];
      // Add the 3 unique edge normals of the enemy's rotated hexagon
      for (let i = 0; i < 3; i++) {
        const a = enemy.heading + (i * Math.PI) / 3 + Math.PI / 6;
        axes.push({ x: Math.cos(a), y: Math.sin(a) });
      }
      return this.testSAT(obb.corners, { x: obb.cx, y: obb.cy }, hexVerts, { x: enemy.x, y: enemy.y }, axes);
    },

    circleIntersectsRect(cx, cy, r, box) {
      const closestX = clamp(cx, box.x, box.x + box.w);
      const closestY = clamp(cy, box.y, box.y + box.h);
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy <= r * r;
    },

    circleIntersectsPlayerOBB(cx, cy, r, player) {
      const obb = this.getPlayerOBB(player);
      const dx = cx - obb.cx;
      const dy = cy - obb.cy;
      const localX = dx * obb.ux + dy * obb.uy;
      const localY = dx * obb.vx + dy * obb.vy;
      const closestX = clamp(localX, -obb.hw, obb.hw);
      const closestY = clamp(localY, -obb.hh, obb.hh);
      const diffX = localX - closestX;
      const diffY = localY - closestY;
      return diffX * diffX + diffY * diffY <= r * r;
    },

    segmentIntersectsRect(x1, y1, x2, y2, box) {
      let t0 = 0;
      let t1 = 1;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const checks = [
        [-dx, x1 - box.x],
        [dx, box.x + box.w - x1],
        [-dy, y1 - box.y],
        [dy, box.y + box.h - y1]
      ];
      for (const [p, q] of checks) {
        if (Math.abs(p) < 1e-6) {
          if (q < 0) return false;
        } else {
          const t = q / p;
          if (p < 0) {
            if (t > t1) return false;
            if (t > t0) t0 = t;
          } else {
            if (t < t0) return false;
            if (t < t1) t1 = t;
          }
        }
      }
      return t0 <= t1;
    },

    hasLineOfSight(x1, y1, x2, y2, obstacles) {
      for (const box of obstacles) {
        if (this.segmentIntersectsRect(x1, y1, x2, y2, box)) {
          return false;
        }
      }
      return true;
    },

    /**
     * Exact rotated-OBB vs hazard collision for rotating plasma sweepers
     * and active electrical damage zones.
     */
    checkPlayerHazard(player, hazard) {
      if (hazard.type === "electric_zone") {
        if (hazard.state !== "active") return { collided: false };
        if (this.circleIntersectsPlayerOBB(hazard.x, hazard.y, hazard.radius, player)) {
          const dx = player.x - hazard.x;
          const dy = player.y - hazard.y;
          const dist = Math.hypot(dx, dy) || 1;
          return { collided: true, nx: dx / dist, ny: dy / dist };
        }
        return { collided: false };
      }

      if (hazard.type === "sweeper") {
        const obb = this.getPlayerOBB(player);
        const x1 = hazard.x + Math.cos(hazard.angle) * hazard.innerRadius;
        const y1 = hazard.y + Math.sin(hazard.angle) * hazard.innerRadius;
        const x2 = hazard.x + Math.cos(hazard.angle) * hazard.outerRadius;
        const y2 = hazard.y + Math.sin(hazard.angle) * hazard.outerRadius;

        // Transform beam endpoints into player's local OBB space
        const dx1 = x1 - obb.cx;
        const dy1 = y1 - obb.cy;
        const lx1 = dx1 * obb.ux + dy1 * obb.uy;
        const ly1 = dx1 * obb.vx + dy1 * obb.vy;

        const dx2 = x2 - obb.cx;
        const dy2 = y2 - obb.cy;
        const lx2 = dx2 * obb.ux + dy2 * obb.uy;
        const ly2 = dx2 * obb.vx + dy2 * obb.vy;

        // Sample closest point along the beam segment against the local OBB box [-hw, hw] x [-hh, hh]
        const segDx = lx2 - lx1;
        const segDy = ly2 - ly1;
        const halfThick = hazard.halfThickness || 5;
        let minDistSq = Infinity;
        let bestLocalNx = 0;
        let bestLocalNy = 0;

        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const px = lx1 + segDx * t;
          const py = ly1 + segDy * t;
          const cx = clamp(px, -obb.hw, obb.hw);
          const cy = clamp(py, -obb.hh, obb.hh);
          const ddx = cx - px;
          const ddy = cy - py;
          const dSq = ddx * ddx + ddy * ddy;
          if (dSq < minDistSq) {
            minDistSq = dSq;
            const d = Math.sqrt(dSq);
            if (d > 1e-4) {
              bestLocalNx = ddx / d;
              bestLocalNy = ddy / d;
            } else {
              // Inside OBB: push perpendicular to beam tangent
              const bLen = Math.hypot(segDx, segDy) || 1;
              bestLocalNx = -segDy / bLen;
              bestLocalNy = segDx / bLen;
            }
          }
        }

        if (minDistSq <= halfThick * halfThick) {
          return {
            collided: true,
            nx: bestLocalNx * obb.ux + bestLocalNy * obb.vx,
            ny: bestLocalNx * obb.uy + bestLocalNy * obb.vy
          };
        }
      }
      return { collided: false };
    }
  };

  // ============================================================================
  // 8. CONTROLLABLE MAINTENANCE PLAYER SPRITE
  // ============================================================================
  class Player {
    constructor(spawn) {
      this.x = spawn.x;
      this.y = spawn.y;
      this.vx = 0;
      this.vy = 0;

      // Sprite-derived bounding dimensions (matches rendered torso/backpack/helmet)
      this.spriteHalfW = 16.5;
      this.spriteHalfH = 14;
      this.spriteOffsetX = 1;
      this.radius = 17;

      // Physics tuning: smooth acceleration, deceleration, friction, and velocity limits
      this.acceleration = 1850;
      this.deceleration = 1550;
      this.friction = 7.5;
      this.maxSpeed = 250;
      this.repairMaxSpeed = 165;
      this.turnRate = 13;

      // Thruster dash
      this.dashSpeed = 540;
      this.dashDuration = 0.16;
      this.dashCooldown = 0.9;
      this.dashTimer = 0;
      this.dashCooldownTimer = 0;
      this.dashDir = { x: 1, y: 0 };

      // Orientation & smooth animation state machine ('idle' | 'walking' | 'repairing')
      this.angle = 0;
      this.animState = "idle";
      this.idlePhase = 0;
      this.walkPhase = 0;
      this.walkBlend = 0;
      this.repairBlend = 0;
      this.isMoving = false;
      this.isRepairing = false;

      // Health & damage feedback
      this.health = 100;
      this.maxHealth = 100;
      this.invulnTimer = 0;
      this.damageFlashTimer = 0;
      this.weldFlicker = 0;
      this.fireCooldown = 0;
    }

    update(dt, input, machine, arena, particles) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
      this.weldFlicker += dt * 34;
      this.idlePhase += dt * 3.0;

      const move = input.getMovementVector();
      const hasInput = move.x !== 0 || move.y !== 0;

      // Trigger thruster dash impulse if moving and off cooldown
      if (input.isDashPressed() && hasInput && this.dashCooldownTimer <= 0 && this.dashTimer <= 0) {
        this.dashTimer = this.dashDuration;
        this.dashCooldownTimer = this.dashCooldown;
        this.dashDir = { x: move.x, y: move.y };
        this.vx = move.x * this.dashSpeed;
        this.vy = move.y * this.dashSpeed;
        particles.emitBurst(this.x, this.y, 8, "#22d3ee", 40, 120, 0.3, 2.5);
      }

      const activeMaxSpeed = machine.isBeingRepaired ? this.repairMaxSpeed : this.maxSpeed;

      if (this.dashTimer > 0) {
        this.dashTimer -= dt;
        this.vx = this.dashDir.x * this.dashSpeed;
        this.vy = this.dashDir.y * this.dashSpeed;
        particles.emit({
          x: this.x - this.dashDir.x * 12,
          y: this.y - this.dashDir.y * 12,
          vx: (Math.random() - 0.5) * 30,
          vy: (Math.random() - 0.5) * 30,
          size: 4,
          color: "#38bdf8",
          alpha: 0.65,
          life: 0.22
        });
      } else {
        if (hasInput) {
          // Smooth acceleration along input vector
          this.vx += move.x * this.acceleration * dt;
          this.vy += move.y * this.acceleration * dt;

          // Extra lateral damping when changing direction for crisp cornering
          const speed = Math.hypot(this.vx, this.vy);
          if (speed > 1) {
            const dot = (this.vx * move.x + this.vy * move.y) / speed;
            if (dot < 0.4) {
              const brake = Math.exp(-this.friction * 0.65 * dt);
              this.vx *= brake;
              this.vy *= brake;
            }
          }
        } else {
          // Smooth friction + deceleration to a clean stop
          const drag = Math.exp(-this.friction * dt);
          this.vx *= drag;
          this.vy *= drag;

          const speed = Math.hypot(this.vx, this.vy);
          if (speed > 0) {
            const decelStep = this.deceleration * 0.35 * dt;
            if (speed <= decelStep || speed < 4) {
              this.vx = 0;
              this.vy = 0;
            } else {
              const scale = (speed - decelStep) / speed;
              this.vx *= scale;
              this.vy *= scale;
            }
          }
        }

        // Velocity limit enforcement
        const currentSpeed = Math.hypot(this.vx, this.vy);
        if (currentSpeed > activeMaxSpeed) {
          const clampScale = activeMaxSpeed / currentSpeed;
          this.vx *= clampScale;
          this.vy *= clampScale;
        }
      }

      // Integrate position
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Smooth sprite rotation (computed before OBB collision so rotated corners stay strictly clamped)
      this.isRepairing = machine.isBeingRepaired;
      const preSpeed = Math.hypot(this.vx, this.vy);
      if (this.isRepairing) {
        const toCore = Math.atan2(machine.y - this.y, machine.x - this.x);
        this.angle = lerpAngle(this.angle, toCore, dt * this.turnRate);

        // Welding spark emission at machine contact surface
        if (Math.random() < 0.78) {
          const hitAng = Math.atan2(this.y - machine.y, this.x - machine.x);
          const hx = machine.x + Math.cos(hitAng) * (machine.solidRadius + 2);
          const hy = machine.y + Math.sin(hitAng) * (machine.solidRadius + 2);
          particles.emit({
            x: hx,
            y: hy,
            vx: Math.cos(hitAng + (Math.random() - 0.5) * 1.4) * (50 + Math.random() * 90),
            vy: Math.sin(hitAng + (Math.random() - 0.5) * 1.4) * (50 + Math.random() * 90),
            size: 2.2,
            color: Math.random() < 0.5 ? "#22d3ee" : "#fde047",
            life: 0.26
          });
        }
      } else if (hasInput) {
        const targetAngle = Math.atan2(move.y, move.x);
        this.angle = lerpAngle(this.angle, targetAngle, dt * this.turnRate);
      } else if (preSpeed > 25) {
        const velAngle = Math.atan2(this.vy, this.vx);
        this.angle = lerpAngle(this.angle, velAngle, dt * (this.turnRate * 0.7));
      }

      // Accurate sprite-based collision resolution (walls, central machine, obstacles)
      CollisionSystem.resolvePlayerMachine(this, machine);
      CollisionSystem.resolvePlayerObstacles(this, arena.obstacles);
      CollisionSystem.resolvePlayerWalls(this, arena.bounds);

      // Update movement speed & animation state transitions
      const postSpeed = Math.hypot(this.vx, this.vy);
      this.isMoving = postSpeed > 12;

      if (this.isRepairing) {
        this.animState = "repairing";
      } else if (this.isMoving) {
        this.animState = "walking";
      } else {
        this.animState = "idle";
      }

      // Smooth blend weights for seamless animation transitions
      const targetWalk = clamp(postSpeed / this.maxSpeed, 0, 1);
      this.walkBlend = lerp(this.walkBlend, targetWalk, clamp(dt * 12, 0, 1));
      this.repairBlend = lerp(this.repairBlend, this.isRepairing ? 1 : 0, clamp(dt * 14, 0, 1));

      if (postSpeed > 4) {
        this.walkPhase += dt * (4 + (postSpeed / this.maxSpeed) * 11);
      }
    }

    takeDamage(amount, nx, ny, particles) {
      if (this.invulnTimer > 0) return false;
      this.health = clamp(this.health - amount, 0, this.maxHealth);
      this.invulnTimer = 0.75;
      this.damageFlashTimer = 0.28;

      // Physics knockback impulse smoothly absorbed by friction
      this.vx = nx * 320;
      this.vy = ny * 320;
      this.dashTimer = 0;

      particles.emitBurst(this.x, this.y, 14, "#f87171", 60, 175, 0.38, 2.8);
      return true;
    }

    render(ctx, machine) {
      // Welding beam rendered beneath helmet/tool highlight
      if (this.repairBlend > 0.15 && this.isRepairing) {
        const tipX = this.x + Math.cos(this.angle) * (22 + 3 * this.repairBlend);
        const tipY = this.y + Math.sin(this.angle) * (22 + 3 * this.repairBlend);
        const hitAng = Math.atan2(this.y - machine.y, this.x - machine.x);
        const targetX = machine.x + Math.cos(hitAng) * (machine.solidRadius + 2);
        const targetY = machine.y + Math.sin(hitAng) * (machine.solidRadius + 2);
        const midX = lerp(tipX, targetX, 0.5) + (Math.random() - 0.5) * 7;
        const midY = lerp(tipY, targetY, 0.5) + (Math.random() - 0.5) * 7;

        ctx.save();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = (4 + Math.sin(this.weldFlicker) * 1.4) * this.repairBlend;
        ctx.globalAlpha = 0.78 * this.repairBlend;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(midX, midY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.95 * this.repairBlend;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(midX, midY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Contact arc flare
        ctx.fillStyle = "#67e8f9";
        ctx.beginPath();
        ctx.arc(targetX, targetY, 4 + Math.sin(this.weldFlicker * 1.5) * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(this.x, this.y);

      // Invulnerability blink feedback
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) {
        ctx.globalAlpha = 0.52;
      }

      // Ground drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(2, 5, 16, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle low-health warning ring around technician
      if (this.health <= 35) {
        const warnPulse = 0.35 + 0.35 * Math.sin(this.idlePhase * 3);
        ctx.strokeStyle = `rgba(239, 68, 68, ${warnPulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Idle breathing & subtle scan rotation when stationary
      const idleFactor = 1 - Math.max(this.walkBlend, this.repairBlend);
      const idleBreath = 1 + Math.sin(this.idlePhase) * 0.025 * idleFactor;
      const idleHeadTilt = Math.sin(this.idlePhase * 0.7) * 0.06 * idleFactor;
      const walkBob = Math.abs(Math.sin(this.walkPhase)) * 0.04 * this.walkBlend;

      ctx.rotate(this.angle + idleHeadTilt);
      ctx.scale(idleBreath + walkBob, idleBreath - walkBob * 0.5);

      // Stride boots animation (smoothly scaled by walkBlend)
      const stride = Math.sin(this.walkPhase) * 6 * this.walkBlend;
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(-5 + stride, -13, 10, 6, 2);
      ctx.roundRect(-5 - stride, 7, 10, 6, 2);
      ctx.fill();

      // Twin-tank repair backpack
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-16, -10, 8, 8, 2);
      ctx.roundRect(-16, 2, 8, 8, 2);
      ctx.fill();
      ctx.stroke();

      // Backpack thruster glow when dashing or accelerating fast
      const speedRatio = clamp(Math.hypot(this.vx, this.vy) / this.maxSpeed, 0, 1);
      if (this.dashTimer > 0 || speedRatio > 0.75) {
        ctx.fillStyle = this.dashTimer > 0 ? "#22d3ee" : "rgba(56, 189, 248, 0.55)";
        const glowR = this.dashTimer > 0 ? 4.2 : 2.2;
        ctx.beginPath();
        ctx.arc(-19, -6, glowR, 0, Math.PI * 2);
        ctx.arc(-19, 6, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Exo-suit torso & amber hazard shoulders (with subtle walking counter-sway)
      const shoulderSway = Math.sin(this.walkPhase) * 1.4 * this.walkBlend;
      ctx.fillStyle = this.damageFlashTimer > 0 ? "#ef4444" : "#d97706";
      ctx.strokeStyle = this.damageFlashTimer > 0 ? "#fecaca" : "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-9, -13 + shoulderSway * 0.4, 18, 26, 7);
      ctx.fill();
      ctx.stroke();

      // Extended repair tool / plasma welder arm (reaches forward & vibrates during repair)
      const toolExtend = this.repairBlend * 4;
      const toolJitter = this.isRepairing ? Math.sin(this.weldFlicker * 1.8) * 0.9 : 0;
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(6 + toolExtend, 5 + toolJitter - shoulderSway * 0.5, 15, 5, 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = this.isRepairing ? "#22d3ee" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(21 + toolExtend, 7.5 + toolJitter - shoulderSway * 0.5, this.isRepairing ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Technician helmet + glowing cyan visor
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(1, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Visor
      ctx.fillStyle = this.damageFlashTimer > 0 ? "#f87171" : "#0891b2";
      ctx.beginPath();
      ctx.arc(4, 0, 6.5, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.fill();

      ctx.fillStyle = this.isRepairing ? "#a5f3fc" : "#67e8f9";
      ctx.beginPath();
      ctx.arc(5.5, -1.5, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // ============================================================================
  // 8B. PROJECTILES (ENEMY BEHAVIORS & PLAYER DEFENSE BOLTS)
  // ============================================================================
  class MachineProjectile {
    constructor(opts) {
      this.x = opts.x;
      this.y = opts.y;
      this.type = opts.type || "bolt";
      this.speed = opts.speed || 250;
      this.damage = opts.damage || 5;
      this.target = opts.target || null;
      this.targetType = opts.targetType || "machine"; // 'machine' | 'player'
      this.angle = opts.angle ?? Math.atan2(opts.targetY - opts.y, opts.targetX - opts.x);
      this.vx = Math.cos(this.angle) * this.speed;
      this.vy = Math.sin(this.angle) * this.speed;
      this.radius = this.type === "heavy_orb" ? 8.5 : this.type === "homing" ? 6 : 4.5;
      this.life = this.type === "homing" ? 3.8 : 3.2;
      this.alive = true;
      this.pulse = 0;
    }

    update(dt, machine, player, arena, particles, floatingTexts, onPlayerHit) {
      if (!this.alive) return;
      this.life -= dt;
      this.pulse += dt * 10;
      if (this.life <= 0) {
        this.alive = false;
        return;
      }

      // Homing projectile steers smoothly toward its target
      if (this.type === "homing" && this.target) {
        const desired = Math.atan2(this.target.y - this.y, this.target.x - this.x);
        this.angle = lerpAngle(this.angle, desired, dt * 2.7);
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Trail particles per projectile behavior
      if (Math.random() < (this.type === "heavy_orb" ? 0.75 : 0.45)) {
        particles.emit({
          x: this.x,
          y: this.y,
          vx: -this.vx * 0.1 + (Math.random() - 0.5) * 20,
          vy: -this.vy * 0.1 + (Math.random() - 0.5) * 20,
          size: this.type === "heavy_orb" ? 3.4 : 2.1,
          color: this.type === "homing" ? "#f43f5e" : this.type === "heavy_orb" ? "#fb923c" : "#fb7185",
          alpha: 0.72,
          life: 0.22
        });
      }

      // Arena wall collision
      if (
        this.x - this.radius < arena.bounds.left ||
        this.x + this.radius > arena.bounds.right ||
        this.y - this.radius < arena.bounds.top ||
        this.y + this.radius > arena.bounds.bottom
      ) {
        particles.emitBurst(this.x, this.y, 4, "#fb7185", 25, 80, 0.22, 2);
        this.alive = false;
        return;
      }

      // Obstacle pylon collision
      for (const box of arena.obstacles) {
        if (CollisionSystem.circleIntersectsRect(this.x, this.y, this.radius, box)) {
          particles.emitBurst(this.x, this.y, 6, "#fbbf24", 35, 110, 0.28, 2.2);
          if (this.type === "heavy_orb") {
            particles.emitShockwave(this.x, this.y, "#fb923c", 6, 95, 0.28);
          }
          this.alive = false;
          return;
        }
      }

      // Player collision (homing hunter bolts or direct intercepts)
      if (player && CollisionSystem.circleIntersectsPlayerOBB(this.x, this.y, this.radius, player)) {
        const playerDmg = this.type === "heavy_orb" ? 16 : this.type === "homing" ? 13 : 9;
        const nx = Math.cos(this.angle);
        const ny = Math.sin(this.angle);
        if (onPlayerHit) {
          onPlayerHit(playerDmg, nx, ny);
        }
        if (this.type === "heavy_orb") {
          particles.emitShockwave(this.x, this.y, "#ef4444", 8, 120, 0.32);
        }
        this.alive = false;
        return;
      }

      // Central Machine collision
      const dist = Math.hypot(this.x - machine.x, this.y - machine.y);
      if (dist <= machine.solidRadius + this.radius) {
        const impactAngle = Math.atan2(this.y - machine.y, this.x - machine.x);
        machine.takeDamage(this.damage, impactAngle, particles, floatingTexts);
        if (this.type === "heavy_orb") {
          particles.emitShockwave(this.x, this.y, "#fb923c", 8, 130, 0.34);
        }
        this.alive = false;
      }
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      if (this.type === "heavy_orb") {
        const r = 8 + Math.sin(this.pulse) * 1.4;
        ctx.fillStyle = "rgba(251, 146, 60, 0.32)";
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.type === "homing") {
        ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Sleek diamond micro-missile
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-4, -5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-4, 5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fecdd3";
        ctx.beginPath();
        ctx.arc(3, 0, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = this.type === "burst" ? "#f59e0b" : "#ef4444";
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fecaca";
        ctx.beginPath();
        ctx.arc(2, 0, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  class PlayerProjectile {
    constructor(x, y, angle) {
      this.x = x;
      this.y = y;
      this.angle = angle;
      const speed = 560;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.radius = 4.5;
      this.damage = 25;
      this.alive = true;
      this.life = 1.6;
    }

    update(dt, arena, enemies, particles, floatingTexts, boss = null) {
      if (!this.alive) return;
      this.life -= dt;
      if (this.life <= 0) {
        this.alive = false;
        return;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (
        this.x < arena.bounds.left ||
        this.x > arena.bounds.right ||
        this.y < arena.bounds.top ||
        this.y > arena.bounds.bottom
      ) {
        particles.emitBurst(this.x, this.y, 4, "#22d3ee", 30, 90, 0.2, 2);
        this.alive = false;
        return;
      }

      for (const box of arena.obstacles) {
        if (CollisionSystem.circleIntersectsRect(this.x, this.y, this.radius, box)) {
          particles.emitBurst(this.x, this.y, 5, "#38bdf8", 35, 100, 0.22, 2);
          this.alive = false;
          return;
        }
      }

      if (boss && boss.lifecycle === "active") {
        const distBoss = Math.hypot(this.x - boss.x, this.y - boss.y);
        if (distBoss <= boss.radius + this.radius) {
          boss.takeDamage(this.damage, particles, floatingTexts);
          this.alive = false;
          return;
        }
      }

      for (const enemy of enemies) {
        if (enemy.lifecycle !== "active") continue;
        const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
        if (dist <= enemy.radius + this.radius) {
          enemy.takeDamage(this.damage, particles, floatingTexts);
          this.alive = false;
          return;
        }
      }
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      ctx.fillStyle = "rgba(34, 211, 238, 0.35)";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ecfeff";
      ctx.beginPath();
      ctx.arc(3, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ============================================================================
  // 9. INTELLIGENT SURROUNDING ENEMY ROBOTS
  // ============================================================================
  class EnemyRobot {
    constructor(spec, levelConfig, index = 0, spawnImmediate = true) {
      this.type = spec.type || "orbiter";
      const archetype = ENEMY_ARCHETYPES[this.type] || ENEMY_ARCHETYPES.orbiter;
      const aggression = levelConfig ? levelConfig.aggression || 1.0 : 1.0;

      this.label = archetype.label;
      this.radius = archetype.radius;
      this.maxHealth = Math.round(archetype.maxHealth * (0.9 + aggression * 0.1));
      this.health = this.maxHealth;

      // Speed, range, firing interval, and projectile behavior scaled by level aggression
      this.moveSpeed = (spec.speed || archetype.moveSpeed) * (0.92 + aggression * 0.08);
      this.attackRange = spec.attackRange || archetype.attackRange;
      this.attackInterval = Math.max(1.15, archetype.attackInterval / aggression);
      this.attackDamage = Number((archetype.damage * (0.9 + aggression * 0.12)).toFixed(1));
      this.projectileType = archetype.projectileType;
      this.projectileSpeed =
        (spec.projectileSpeed || archetype.projectileSpeed) * (0.94 + aggression * 0.08);

      // Orbit / patrol / aggro parameters
      this.orbitRadius = spec.orbitRadius || (this.type === "artillery" ? 310 : 185);
      this.angle = spec.angle ?? Math.random() * Math.PI * 2;
      this.angularSpeed =
        (spec.angularSpeed ?? (this.type === "artillery" ? 0.38 : 0.85)) *
        (0.92 + aggression * 0.08);

      this.anchorX = spec.anchorX || 200;
      this.anchorY = spec.anchorY || 130;
      this.patrolW = spec.patrolW || 720;
      this.patrolH = spec.patrolH || 380;
      this.progress = spec.progress ?? Math.random();
      this.aggroRange = (spec.aggroRange || 195) * (0.95 + aggression * 0.06);

      this.attackTimer = 0.9 + (index % 4) * 0.65;
      this.chargeProgress = 0;

      this.x = spec.spawnX ?? CENTER_X;
      this.y = spec.spawnY ?? CENTER_Y;
      this.heading = 0;
      this.hoverPhase = Math.random() * Math.PI * 2;
      this.isChasing = false;
      this.losBlocked = false;
      this.aggression = aggression;
      this.targetPos = { x: CENTER_X, y: CENTER_Y };

      // Lifecycle: 'spawning' | 'active' | 'dying' | 'dead'
      this.lifecycle = "spawning";
      this.spawnDuration = spawnImmediate ? 0.55 : 0.9;
      this.spawnTimer = this.spawnDuration;
      this.damageFlashTimer = 0;
      this.smokeTimer = 0;
      this.destroyDuration = 0.42;
      this.destroyTimer = 0;

      if (spec.spawnX == null || spec.spawnY == null) {
        this.syncInitialPosition();
      }
    }

    syncInitialPosition() {
      if (this.type === "patrol") {
        const pos = this.samplePatrolRect(this.progress);
        this.x = pos.x;
        this.y = pos.y;
        this.heading = pos.heading;
      } else {
        this.x = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
        this.y = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
        this.heading = Math.atan2(CENTER_Y - this.y, CENTER_X - this.x);
      }
    }

    samplePatrolRect(t) {
      const p = ((t % 1) + 1) % 1;
      const w = this.patrolW;
      const h = this.patrolH;
      const perimeter = 2 * (w + h);
      let d = p * perimeter;

      if (d < w) return { x: this.anchorX + d, y: this.anchorY, heading: 0 };
      d -= w;
      if (d < h) return { x: this.anchorX + w, y: this.anchorY + d, heading: Math.PI / 2 };
      d -= h;
      if (d < w) return { x: this.anchorX + w - d, y: this.anchorY + h, heading: Math.PI };
      d -= w;
      return { x: this.anchorX, y: this.anchorY + h - d, heading: -Math.PI / 2 };
    }

    takeDamage(amount, particles, floatingTexts) {
      if (this.lifecycle !== "active") return;
      this.health = clamp(this.health - amount, 0, this.maxHealth);
      this.damageFlashTimer = 0.16;

      particles.emitBurst(this.x, this.y, 7, "#38bdf8", 45, 145, 0.28, 2.3);
      if (floatingTexts) {
        floatingTexts.push({
          x: this.x,
          y: this.y - this.radius - 10,
          text: `-${amount}`,
          color: "#67e8f9",
          life: 0.55,
          maxLife: 0.55
        });
      }

      if (this.health <= 0) {
        this.lifecycle = "dying";
        this.destroyTimer = this.destroyDuration;
        this.chargeProgress = 0;
        particles.emitShockwave(this.x, this.y, "#f59e0b", 8, 130, 0.36);
        particles.emitBurst(this.x, this.y, 16, "#fb923c", 60, 210, 0.45, 3.0);
        if (floatingTexts) {
          floatingTexts.push({
            x: this.x,
            y: this.y - this.radius - 14,
            text: "UNIT DESTROYED",
            color: "#fbbf24",
            life: 0.8,
            maxLife: 0.8
          });
        }
      }
    }

    update(dt, player, arena, machine, projectiles, particles) {
      this.hoverPhase += dt * 4.5;
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);

      if (this.lifecycle === "spawning") {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.lifecycle = "active";
          particles.emitBurst(this.x, this.y, 6, "#f87171", 30, 90, 0.28, 2);
        }
        return;
      }

      if (this.lifecycle === "dying") {
        this.destroyTimer -= dt;
        this.heading += dt * 16;
        if (Math.random() < 0.6) {
          particles.emitBurst(this.x, this.y, 2, "#fbbf24", 40, 140, 0.25, 2.2);
        }
        if (this.destroyTimer <= 0) {
          this.lifecycle = "dead";
          particles.emitBurst(this.x, this.y, 14, "#ef4444", 70, 220, 0.42, 2.8);
        }
        return;
      }

      if (this.lifecycle !== "active") return;

      // Low-health smoke feedback
      if (this.health < this.maxHealth * 0.45) {
        this.smokeTimer += dt;
        if (this.smokeTimer >= 0.22) {
          this.smokeTimer = 0;
          particles.emit({
            x: this.x + (Math.random() - 0.5) * 10,
            y: this.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 16,
            vy: -18 - Math.random() * 14,
            size: 4.2,
            grow: 6,
            color: "rgba(100, 116, 139, 0.55)",
            alpha: 0.45,
            life: 0.7,
            drag: 0.96
          });
        }
      }

      const prevX = this.x;
      const prevY = this.y;

      // Movement AI by enemy robot archetype
      if (this.type === "patrol") {
        const perimeter = 2 * (this.patrolW + this.patrolH);
        const moveScale = this.chargeProgress > 0.35 ? 0.55 : 1.0;
        this.progress = (this.progress + (this.moveSpeed * moveScale * dt) / perimeter) % 1;
        const pos = this.samplePatrolRect(this.progress);
        this.x = lerp(this.x, pos.x, clamp(dt * 8, 0, 1));
        this.y = lerp(this.y, pos.y, clamp(dt * 8, 0, 1));
        const aimAngle =
          this.chargeProgress > 0.1
            ? Math.atan2(machine.y - this.y, machine.x - this.x)
            : pos.heading;
        this.heading = lerpAngle(this.heading, aimAngle, dt * 10);
      } else if (this.type === "interceptor") {
        const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
        // Hunter bots aggressively pressure the technician when nearby or when repairing
        const effectiveAggro = machine.isBeingRepaired ? this.aggroRange * 1.25 : this.aggroRange;
        this.isChasing = distToPlayer <= effectiveAggro;

        if (this.isChasing) {
          const ang = Math.atan2(player.y - this.y, player.x - this.x);
          // Maintain slight standoff while circling/pressuring
          const desiredDist = 72;
          const speed = distToPlayer > desiredDist ? this.moveSpeed : this.moveSpeed * 0.45;
          this.x += Math.cos(ang) * speed * dt;
          this.y += Math.sin(ang) * speed * dt;
          this.heading = lerpAngle(this.heading, ang, dt * 10);
        } else {
          this.angle += this.angularSpeed * dt;
          const targetX = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
          const targetY = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
          this.x = lerp(this.x, targetX, dt * 3.5);
          this.y = lerp(this.y, targetY, dt * 3.5);
          const aim =
            this.chargeProgress > 0.1
              ? Math.atan2(machine.y - this.y, machine.x - this.x)
              : Math.atan2(this.y - prevY, this.x - prevX);
          this.heading = lerpAngle(this.heading, aim, dt * 9);
        }
        arena.resolveEntityCollisions(this, machine);
      } else if (this.type === "artillery") {
        // Siege bot orbits slowly at outer range, flanking faster if LOS is blocked
        const orbitScale = this.losBlocked ? 1.55 : this.chargeProgress > 0.25 ? 0.25 : 1.0;
        this.angle += this.angularSpeed * orbitScale * dt;
        const targetX = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
        const targetY = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
        this.x = lerp(this.x, targetX, dt * 2.6);
        this.y = lerp(this.y, targetY, dt * 2.6);
        const toMachine = Math.atan2(machine.y - this.y, machine.x - this.x);
        this.heading = lerpAngle(this.heading, toMachine, dt * 8);
        arena.resolveEntityCollisions(this, machine);
      } else {
        // Scout Drone Orbiter (flanks faster around blockers if LOS obstructed)
        const flankBoost = this.losBlocked ? 1.45 : 1.0;
        this.angle += this.angularSpeed * flankBoost * dt;
        const targetX = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
        const targetY = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
        this.x = lerp(this.x, targetX, dt * 5.0);
        this.y = lerp(this.y, targetY, dt * 5.0);
        const tangent = this.angle + (this.angularSpeed >= 0 ? Math.PI / 2 : -Math.PI / 2);
        const aim =
          this.chargeProgress > 0.15
            ? Math.atan2(machine.y - this.y, machine.x - this.x)
            : tangent;
        this.heading = lerpAngle(this.heading, aim, dt * 12);
        arena.resolveEntityCollisions(this, machine);
      }

      // Intelligent Targeting & Continuous Attack Logic (active during player movement & repair)
      if (projectiles && machine && machine.repairProgress < 100 && machine.health > 0) {
        // Interceptor targets player if chasing, otherwise targets central machine
        const target = this.type === "interceptor" && this.isChasing ? player : machine;
        // Advanced predictive lead aiming for hunter bots at higher aggression
        const leadFactor = this.type === "interceptor" && this.isChasing && this.aggression >= 1.3 ? 0.2 : 0;
        const aimX = target.x + (target.vx || 0) * leadFactor;
        const aimY = target.y + (target.vy || 0) * leadFactor;
        this.targetPos = { x: aimX, y: aimY };

        const distToTarget = Math.hypot(aimX - this.x, aimY - this.y);
        const inRange = distToTarget <= this.attackRange;
        const hasLOS = CollisionSystem.hasLineOfSight(
          this.x,
          this.y,
          aimX,
          aimY,
          arena.obstacles
        );
        this.losBlocked = !hasLOS;

        if (inRange && hasLOS) {
          this.attackTimer -= dt;
          this.chargeProgress = this.attackTimer <= 0.55 ? clamp(1 - this.attackTimer / 0.55, 0, 1) : 0;

          if (this.attackTimer <= 0) {
            this.attackTimer = this.attackInterval;
            this.chargeProgress = 0;
            this.fireAt({ x: aimX, y: aimY }, projectiles, particles);
          }
        } else {
          // Hold charge cleanly until back in range & clear line of sight
          this.attackTimer = Math.max(this.attackTimer, 0.35);
          this.chargeProgress = 0;
        }
      } else {
        this.chargeProgress = 0;
        this.losBlocked = false;
      }
    }

    fireAt(target, projectiles, particles) {
      const baseAngle = Math.atan2(target.y - this.y, target.x - this.x);
      const muzzleX = this.x + Math.cos(baseAngle) * (this.radius + 4);
      const muzzleY = this.y + Math.sin(baseAngle) * (this.radius + 4);

      particles.emitBurst(muzzleX, muzzleY, 4, "#f87171", 30, 85, 0.2, 1.8);

      if (this.projectileType === "burst") {
        // Twin angled burst toward central machine
        const spread = 0.11;
        for (const offset of [-spread, spread]) {
          projectiles.push(
            new MachineProjectile({
              x: muzzleX,
              y: muzzleY,
              angle: baseAngle + offset,
              type: "burst",
              speed: this.projectileSpeed,
              damage: this.attackDamage,
              target
            })
          );
        }
      } else {
        projectiles.push(
          new MachineProjectile({
            x: muzzleX,
            y: muzzleY,
            angle: baseAngle,
            type: this.projectileType,
            speed: this.projectileSpeed,
            damage: this.attackDamage,
            target
          })
        );
      }
    }

    render(ctx) {
      if (this.lifecycle === "dead") return;

      const hoverOffset = this.lifecycle === "active" ? Math.sin(this.hoverPhase) * 2.2 : 0;

      // Subtle targeting laser line during final telegraph window
      if (this.lifecycle === "active" && this.chargeProgress > 0.28) {
        ctx.save();
        ctx.strokeStyle = `rgba(248, 113, 113, ${this.chargeProgress * 0.42})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + hoverOffset);
        ctx.lineTo(this.targetPos.x, this.targetPos.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(this.x, this.y + hoverOffset);

      // Spawn-in warp materialization animation
      if (this.lifecycle === "spawning") {
        const progress = 1 - clamp(this.spawnTimer / this.spawnDuration, 0, 1);
        ctx.strokeStyle = "#f87171";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.85 * (1 - progress * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + (1 - progress) * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.scale(0.35 + progress * 0.65, 0.35 + progress * 0.65);
        ctx.globalAlpha = progress;
      }

      // Destruction animation (flickering overload shrink/burst)
      if (this.lifecycle === "dying") {
        const t = clamp(this.destroyTimer / this.destroyDuration, 0, 1);
        ctx.globalAlpha = t;
        const scale = 1 + (1 - t) * 0.45;
        ctx.scale(scale, scale);
      }

      // Ground hover shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, 8 - hoverOffset, this.radius * 0.9, this.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Attack charge telegraph ring
      if (this.lifecycle === "active" && this.chargeProgress > 0.05) {
        ctx.strokeStyle = `rgba(248, 113, 113, ${0.25 + this.chargeProgress * 0.65})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 4 + (1 - this.chargeProgress) * 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Aggro telegraph ring for hunters
      if (this.lifecycle === "active" && this.isChasing) {
        ctx.strokeStyle = "rgba(244, 63, 94, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(this.heading);

      const isFlashing = this.damageFlashTimer > 0 || this.lifecycle === "dying";
      const bodyColor = isFlashing
        ? "#7f1d1d"
        : this.type === "interceptor"
          ? "#3b1d2a"
          : this.type === "artillery"
            ? "#2c221e"
            : this.type === "patrol"
              ? "#1e293b"
              : "#252f42";
      const rimColor = isFlashing
        ? "#fef2f2"
        : this.type === "interceptor"
          ? "#f43f5e"
          : this.type === "artillery"
            ? "#fb923c"
            : this.type === "patrol"
              ? "#f59e0b"
              : "#64748b";

      // Archetype-specific silhouette details
      if (this.type === "artillery") {
        // Heavy siege mortar barrel & quad stabilizers
        ctx.fillStyle = "#475569";
        ctx.fillRect(-10, -this.radius - 2, 20, 5);
        ctx.fillRect(-10, this.radius - 3, 20, 5);
        ctx.fillStyle = "#334155";
        ctx.fillRect(4, -5, this.radius, 10);
      } else if (this.type === "patrol") {
        // Twin sentry barrels
        ctx.fillStyle = "#475569";
        ctx.fillRect(4, -8, this.radius - 2, 3.5);
        ctx.fillRect(4, 4.5, this.radius - 2, 3.5);
      } else {
        // Twin side stabilizer arms
        ctx.fillStyle = "#334155";
        ctx.fillRect(-7, -this.radius - 1, 14, 4);
        ctx.fillRect(-7, this.radius - 3, 14, 4);
      }

      // Hexagonal armored chassis
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = this.type === "artillery" ? 2.4 : 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * this.radius;
        const py = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rear thruster glow
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(-this.radius + 2, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Crimson optical sensor lens
      ctx.fillStyle = this.chargeProgress > 0.2 ? "#fca5a5" : "#ef4444";
      ctx.beginPath();
      ctx.arc(6, 0, (this.type === "artillery" ? 6.2 : 5.0) + this.chargeProgress * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fecaca";
      ctx.beginPath();
      ctx.arc(7.5, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Mini enemy health bar (shown whenever damaged)
      if (this.lifecycle === "active" && this.health < this.maxHealth) {
        const barW = 30;
        const hpRatio = clamp(this.health / this.maxHealth, 0, 1);
        ctx.fillStyle = "rgba(8, 13, 20, 0.85)";
        ctx.fillRect(-barW / 2, -this.radius - 12, barW, 4);
        ctx.fillStyle = hpRatio < 0.35 ? "#ef4444" : "#f59e0b";
        ctx.fillRect(-barW / 2, -this.radius - 12, barW * hpRatio, 4);
      }

      ctx.restore();
    }
  }

  // ============================================================================
  // 9B. FINAL BOSS ROBOT (MULTI-PHASE ATTACKS, WARNINGS, DAMAGE & DESTRUCTION)
  // ============================================================================
  class BossRobot {
    constructor(spec) {
      this.name = spec.name || "OMEGA OVERLORD MK-X";
      this.radius = 32;
      this.maxHealth = spec.maxHealth || 420;
      this.health = this.maxHealth;
      this.orbitRadius = spec.orbitRadius || 265;
      this.angle = spec.angle || 0.25;
      this.angularSpeed = 0.48;

      this.x = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
      this.y = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
      this.heading = Math.atan2(CENTER_Y - this.y, CENTER_X - this.x);

      this.phase = 1; // 1 | 2 | 3
      this.attackCycle = 0;
      this.attackTimer = 2.0;
      this.chargeProgress = 0;
      this.recoilOffset = 0;
      this.shieldRot = 0;
      this.hoverPhase = 0;
      this.damageFlashTimer = 0;
      this.smokeTimer = 0;
      this.warningLabel = "";
      this.targetPos = { x: CENTER_X, y: CENTER_Y };

      this.lifecycle = "spawning"; // 'spawning' | 'active' | 'dying' | 'dead'
      this.spawnTimer = 1.0;
      this.spawnDuration = 1.0;
      this.destroyTimer = 0;
      this.destroyDuration = 0.85;
    }

    getAttackInterval() {
      if (this.phase === 3) return 1.85;
      if (this.phase === 2) return 2.25;
      return 2.65;
    }

    takeDamage(amount, particles, floatingTexts) {
      if (this.lifecycle !== "active") return;
      this.health = clamp(this.health - amount, 0, this.maxHealth);
      this.damageFlashTimer = 0.16;

      particles.emitBurst(this.x, this.y, 9, "#38bdf8", 55, 165, 0.3, 2.5);
      if (floatingTexts) {
        floatingTexts.push({
          x: this.x + (Math.random() - 0.5) * 18,
          y: this.y - this.radius - 12,
          text: `-${amount}`,
          color: "#67e8f9",
          life: 0.55,
          maxLife: 0.55
        });
      }

      // Check phase transitions
      const hpRatio = this.health / this.maxHealth;
      if (this.phase === 1 && hpRatio <= 0.66 && hpRatio > 0) {
        this.phase = 2;
        particles.emitShockwave(this.x, this.y, "#f59e0b", 18, 200, 0.5);
        if (floatingTexts) {
          floatingTexts.push({
            x: this.x,
            y: this.y - this.radius - 26,
            text: "BOSS PHASE 2: OVERDRIVE!",
            color: "#fbbf24",
            life: 1.2,
            maxLife: 1.2
          });
        }
      } else if (this.phase === 2 && hpRatio <= 0.33 && hpRatio > 0) {
        this.phase = 3;
        particles.emitShockwave(this.x, this.y, "#ef4444", 22, 230, 0.55);
        if (floatingTexts) {
          floatingTexts.push({
            x: this.x,
            y: this.y - this.radius - 26,
            text: "BOSS PHASE 3: OMEGA MELTDOWN!",
            color: "#f87171",
            life: 1.3,
            maxLife: 1.3
          });
        }
      }

      if (this.health <= 0) {
        this.lifecycle = "dying";
        this.destroyTimer = this.destroyDuration;
        this.chargeProgress = 0;
        this.warningLabel = "";
        particles.emitShockwave(this.x, this.y, "#fbbf24", 16, 260, 0.6);
        particles.emitBurst(this.x, this.y, 28, "#f87171", 70, 240, 0.65, 3.4);
        if (floatingTexts) {
          floatingTexts.push({
            x: this.x,
            y: this.y - this.radius - 20,
            text: "BOSS OVERLORD DESTROYED!",
            color: "#fbbf24",
            life: 1.35,
            maxLife: 1.35
          });
        }
      }
    }

    update(dt, player, arena, machine, projectiles, particles) {
      this.hoverPhase += dt * 3.8;
      this.shieldRot += dt * (this.phase === 3 ? 3.2 : this.phase === 2 ? 2.1 : 1.2);
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      this.recoilOffset = Math.max(0, this.recoilOffset - dt * 24);

      if (this.lifecycle === "spawning") {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.lifecycle = "active";
          particles.emitShockwave(this.x, this.y, "#f43f5e", 14, 180, 0.45);
        }
        return;
      }

      if (this.lifecycle === "dying") {
        this.destroyTimer -= dt;
        this.heading += dt * 12;
        if (Math.random() < 0.75) {
          particles.emitBurst(
            this.x + (Math.random() - 0.5) * 30,
            this.y + (Math.random() - 0.5) * 30,
            3,
            Math.random() < 0.5 ? "#fbbf24" : "#f43f5e",
            50,
            190,
            0.35,
            2.8
          );
        }
        if (this.destroyTimer <= 0) {
          this.lifecycle = "dead";
          particles.emitShockwave(this.x, this.y, "#f43f5e", 24, 280, 0.6);
          particles.emitBurst(this.x, this.y, 32, "#fb923c", 80, 260, 0.55, 3.4);
        }
        return;
      }

      if (this.lifecycle !== "active") return;

      // Low-health smoke effects
      if (this.health < this.maxHealth * 0.5) {
        this.smokeTimer += dt;
        if (this.smokeTimer >= 0.16) {
          this.smokeTimer = 0;
          particles.emit({
            x: this.x + (Math.random() - 0.5) * 20,
            y: this.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 22,
            vy: -24 - Math.random() * 18,
            size: 6,
            grow: 9,
            color: "rgba(100, 116, 139, 0.6)",
            alpha: 0.5,
            life: 0.85,
            drag: 0.96
          });
        }
      }

      // Orbital movement scaled by phase
      const phaseSpeedMult = this.phase === 3 ? 1.6 : this.phase === 2 ? 1.3 : 1.0;
      const moveDamp = this.chargeProgress > 0.45 ? 0.35 : 1.0;
      this.angle += this.angularSpeed * phaseSpeedMult * moveDamp * dt;

      const targetX = CENTER_X + Math.cos(this.angle) * this.orbitRadius;
      const targetY = CENTER_Y + Math.sin(this.angle) * this.orbitRadius;
      this.x = lerp(this.x, targetX, dt * 4.2);
      this.y = lerp(this.y, targetY, dt * 4.2);
      this.x = clamp(this.x, arena.bounds.left + this.radius + 10, arena.bounds.right - this.radius - 10);
      this.y = clamp(this.y, arena.bounds.top + this.radius + 10, arena.bounds.bottom - this.radius - 10);

      // Determine upcoming attack pattern & target
      const pattern = this.attackCycle % 2;
      const target = pattern === 0 ? machine : player;
      this.targetPos = { x: target.x, y: target.y };
      const aimAngle = Math.atan2(target.y - this.y, target.x - this.x);
      this.heading = lerpAngle(this.heading, aimAngle, dt * 8);

      // Continuous attack cycle during player movement and machine repair
      if (projectiles && machine && machine.repairProgress < 100 && machine.health > 0) {
        this.attackTimer -= dt;
        const chargeWindow = 0.75;
        if (this.attackTimer <= chargeWindow) {
          this.chargeProgress = clamp(1 - this.attackTimer / chargeWindow, 0, 1);
          if (this.phase === 3 && pattern === 1) this.warningLabel = "OMEGA NOVA!";
          else if (this.phase >= 2 && pattern === 1) this.warningLabel = "SEEKER SALVO!";
          else if (pattern === 0) this.warningLabel = "CORE BARRAGE!";
          else this.warningLabel = "VOLLEY LOCK!";
        } else {
          this.chargeProgress = 0;
          this.warningLabel = "";
        }

        if (this.attackTimer <= 0) {
          this.executePhaseAttack(machine, player, projectiles, particles);
          this.attackCycle += 1;
          this.attackTimer = this.getAttackInterval();
          this.chargeProgress = 0;
          this.warningLabel = "";
          this.recoilOffset = 7;
        }
      } else {
        this.chargeProgress = 0;
        this.warningLabel = "";
      }
    }

    executePhaseAttack(machine, player, projectiles, particles) {
      const toMachine = Math.atan2(machine.y - this.y, machine.x - this.x);
      const toPlayer = Math.atan2(player.y - this.y, player.x - this.x);
      const muzzleX = this.x + Math.cos(this.heading) * (this.radius + 8);
      const muzzleY = this.y + Math.sin(this.heading) * (this.radius + 8);
      const pattern = this.attackCycle % 2;

      particles.emitBurst(muzzleX, muzzleY, 10, "#fb7185", 45, 140, 0.25, 2.5);

      if (this.phase === 1) {
        if (pattern === 0) {
          // 3-bolt spread barrage aimed at the central machine
          for (const off of [-0.14, 0, 0.14]) {
            projectiles.push(
              new MachineProjectile({
                x: muzzleX,
                y: muzzleY,
                angle: toMachine + off,
                type: "burst",
                speed: 270,
                damage: 4.5,
                target: machine
              })
            );
          }
        } else {
          // Twin suppressor bolts toward player
          for (const off of [-0.12, 0.12]) {
            projectiles.push(
              new MachineProjectile({
                x: muzzleX,
                y: muzzleY,
                angle: toPlayer + off,
                type: "bolt",
                speed: 280,
                damage: 5,
                target: player
              })
            );
          }
        }
      } else if (this.phase === 2) {
        if (pattern === 0) {
          // 6-way rotating plasma spiral + core bolt
          const base = this.angle * 1.5;
          for (let i = 0; i < 6; i++) {
            projectiles.push(
              new MachineProjectile({
                x: this.x,
                y: this.y,
                angle: base + (i * Math.PI) / 3,
                type: "burst",
                speed: 245,
                damage: 5,
                target: machine
              })
            );
          }
        } else {
          // 2 Homing seeker missiles + direct core shot
          for (const off of [-0.35, 0.35]) {
            projectiles.push(
              new MachineProjectile({
                x: muzzleX,
                y: muzzleY,
                angle: toPlayer + off,
                type: "homing",
                speed: 225,
                damage: 6,
                target: player
              })
            );
          }
          projectiles.push(
            new MachineProjectile({
              x: muzzleX,
              y: muzzleY,
              angle: toMachine,
              type: "bolt",
              speed: 300,
              damage: 6,
              target: machine
            })
          );
        }
      } else {
        // Phase 3: Omega Meltdown
        if (pattern === 0) {
          // Heavy Siege Mortar at central machine flanked by 4 rapid bolts
          projectiles.push(
            new MachineProjectile({
              x: muzzleX,
              y: muzzleY,
              angle: toMachine,
              type: "heavy_orb",
              speed: 210,
              damage: 10,
              target: machine
            })
          );
          for (const off of [-0.22, -0.1, 0.1, 0.22]) {
            projectiles.push(
              new MachineProjectile({
                x: muzzleX,
                y: muzzleY,
                angle: toMachine + off,
                type: "bolt",
                speed: 295,
                damage: 4,
                target: machine
              })
            );
          }
        } else {
          // 8-way Omega Nova burst + 1 homing missile
          const base = this.shieldRot;
          for (let i = 0; i < 8; i++) {
            projectiles.push(
              new MachineProjectile({
                x: this.x,
                y: this.y,
                angle: base + (i * Math.PI) / 4,
                type: "burst",
                speed: 265,
                damage: 5.5,
                target: player
              })
            );
          }
          projectiles.push(
            new MachineProjectile({
              x: muzzleX,
              y: muzzleY,
              angle: toPlayer,
              type: "homing",
              speed: 235,
              damage: 6,
              target: player
            })
          );
        }
      }
    }

    render(ctx) {
      if (this.lifecycle === "dead") return;

      const hover = this.lifecycle === "active" ? Math.sin(this.hoverPhase) * 3 : 0;

      // Targeting laser sightline & warning indicator before attack fires
      if (this.lifecycle === "active" && this.chargeProgress > 0.15) {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.25 + this.chargeProgress * 0.55})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + hover);
        ctx.lineTo(this.targetPos.x, this.targetPos.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(this.x, this.y + hover);

      if (this.lifecycle === "spawning") {
        const p = 1 - clamp(this.spawnTimer / this.spawnDuration, 0, 1);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + (1 - p) * 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.scale(0.4 + p * 0.6, 0.4 + p * 0.6);
        ctx.globalAlpha = p;
      }

      if (this.lifecycle === "dying") {
        const t = clamp(this.destroyTimer / this.destroyDuration, 0, 1);
        ctx.globalAlpha = t;
        ctx.scale(1 + (1 - t) * 0.6, 1 + (1 - t) * 0.6);
      }

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.ellipse(0, 14 - hover, this.radius * 0.95, this.radius * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Phase aura & charge warning halo
      const phaseColor = this.phase === 3 ? "#ef4444" : this.phase === 2 ? "#f97316" : "#f43f5e";
      if (this.lifecycle === "active") {
        ctx.strokeStyle = phaseColor;
        ctx.globalAlpha = this.chargeProgress > 0 ? 0.45 + this.chargeProgress * 0.5 : 0.25;
        ctx.lineWidth = this.chargeProgress > 0 ? 3 : 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 10 + (1 - this.chargeProgress) * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Rotating outer shield fins
      ctx.save();
      ctx.rotate(this.shieldRot);
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = phaseColor;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.roundRect(this.radius + 1, -7, 7, 14, 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Main armored hull (rotates toward target with firing recoil)
      ctx.save();
      ctx.rotate(this.heading);
      ctx.translate(-this.recoilOffset, 0);

      const isFlash = this.damageFlashTimer > 0 || this.lifecycle === "dying";

      // Twin heavy plasma wing cannons
      ctx.fillStyle = isFlash ? "#fca5a5" : "#475569";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(6 - this.chargeProgress * 4, -this.radius - 4, 24, 9, 3);
      ctx.roundRect(6 - this.chargeProgress * 4, this.radius - 5, 24, 9, 3);
      ctx.fill();
      ctx.stroke();

      // Octagonal dreadnought chassis
      ctx.fillStyle = isFlash ? "#7f1d1d" : this.phase === 3 ? "#3f1422" : "#271b2d";
      ctx.strokeStyle = isFlash ? "#ffffff" : phaseColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * this.radius;
        const py = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin rear thrusters
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(-this.radius + 4, -10, 5, 0, Math.PI * 2);
      ctx.arc(-this.radius + 4, 10, 5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing reactor eye
      const eyeGlow = ctx.createRadialGradient(8, 0, 2, 8, 0, 14);
      eyeGlow.addColorStop(0, "#ffffff");
      eyeGlow.addColorStop(0.45, phaseColor);
      eyeGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(8, 0, 14 + this.chargeProgress * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Warning indicator text above boss before major attacks
      if (this.warningLabel) {
        ctx.fillStyle = "#fde047";
        ctx.font = "700 11px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`⚠ ${this.warningLabel}`, 0, -this.radius - 18);
      }

      ctx.restore();
    }
  }

  // ============================================================================
  // 10. MAIN GAME CONTROLLER & RENDER LOOP
  // ============================================================================
  class Game {
    constructor() {
      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas.getContext("2d");

      // HUD DOM references
      this.ui = {
        levelLabel: document.getElementById("levelLabel"),
        machineHealthCard: document.getElementById("machineHealthCard"),
        machineHealthBar: document.getElementById("machineHealthBar"),
        machineHealthText: document.getElementById("machineHealthText"),
        machineStatusBadge: document.getElementById("machineStatusBadge"),
        repairProgressBar: document.getElementById("repairProgressBar"),
        repairProgressText: document.getElementById("repairProgressText"),
        repairStateText: document.getElementById("repairStateText"),
        playerHealthCard: document.getElementById("playerHealthCard"),
        playerHealthBar: document.getElementById("playerHealthBar"),
        playerHealthText: document.getElementById("playerHealthText"),
        objectiveBadge: document.getElementById("objectiveBadge"),
        objectiveList: document.getElementById("objectiveList"),
        levelBtns: Array.from(document.querySelectorAll(".level-btn")),
        menuBtn: document.getElementById("menuBtn"),
        pauseBtn: document.getElementById("pauseBtn"),
        resetBtn: document.getElementById("resetBtn"),
        overlay: document.getElementById("stateOverlay"),
        overlayTag: document.getElementById("overlayTag"),
        overlayTitle: document.getElementById("overlayTitle"),
        overlayMessage: document.getElementById("overlayMessage"),
        overlayDetails: document.getElementById("overlayDetails"),
        overlayPrimaryBtn: document.getElementById("overlayPrimaryBtn"),
        overlaySecondaryBtn: document.getElementById("overlaySecondaryBtn")
      };

      this.particles = new ParticleSystem();
      this.sound = new SoundEffects();
      this.projectiles = [];
      this.playerProjectiles = [];
      this.shieldCells = [];
      this.floatingTexts = [];
      this.boss = null;
      this.cameraShake = 0;
      this.damageVignetteAlpha = 0;
      this.winOverlayTimer = 0;
      this.restorationPulseTimer = 0;
      this.restorationTriggered = false;
      this.levelTime = 0;
      this.playerMovedDistance = 0;
      this.hasEnteredRepairZone = false;
      this.spawnTimer = 0;
      this.spawnIndex = 0;
      this.currentLevelIndex = 0;
      this.maxUnlockedLevel = this.readProgress();
      this.state = "menu";
      this.elapsedTime = 0;
      this.lastFrameTime = performance.now();

      this.input = new InputManager(this.canvas, (code) => this.handleActionKey(code));
      this.bindUIEvents();
      this.loadLevel(0);
      this.showMainMenu();

      requestAnimationFrame((now) => this.loop(now));
    }

    bindUIEvents() {
      this.ui.levelBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.level) - 1;
          if (!Number.isNaN(idx) && idx < this.maxUnlockedLevel) this.loadLevel(idx, true);
        });
      });

      this.ui.menuBtn.addEventListener("click", () => this.showMainMenu());
      this.ui.pauseBtn.addEventListener("click", () => this.togglePause());
      this.ui.resetBtn.addEventListener("click", () =>
        this.loadLevel(this.currentLevelIndex, this.currentLevelIndex === 0)
      );

      this.ui.overlayPrimaryBtn.addEventListener("click", () => {
        if (this.state === "menu") {
          this.loadLevel(0, true);
        } else if (this.state === "select") {
          this.showMainMenu();
        } else if (this.state === "intro") {
          this.dismissIntro();
        } else if (this.state === "paused") {
          this.togglePause();
        } else if (this.state === "won") {
          if (this.currentLevelIndex + 1 < this.maxUnlockedLevel) {
            this.loadLevel(this.currentLevelIndex + 1, true);
          } else {
            this.showLevelSelect();
          }
        } else if (this.state === "lost") {
          this.loadLevel(this.currentLevelIndex, false);
        }
      });

      this.ui.overlaySecondaryBtn.addEventListener("click", () => {
        if (this.state === "menu") {
          this.showLevelSelect();
        } else if (this.state === "select") {
          this.loadLevel(0, true);
        } else if (this.state === "intro" || this.state === "lost") {
          this.showLevelSelect();
        } else {
          this.loadLevel(this.currentLevelIndex, this.state === "won");
        }
      });

      this.ui.overlayDetails.addEventListener("click", (event) => {
        const button = event.target.closest("[data-select-level]");
        if (!button || button.disabled) return;
        const index = Number(button.dataset.selectLevel);
        if (Number.isInteger(index) && index < this.maxUnlockedLevel) {
          this.loadLevel(index, true);
        }
      });
    }

    handleActionKey(code) {
      if (this.state === "menu") {
        if (code === "Enter" || code === "Space") this.loadLevel(0, true);
        return;
      }

      if (this.state === "select") {
        if (code === "Escape") this.showMainMenu();
        return;
      }

      if (this.state === "intro") {
        const startKeys = [
          "Enter",
          "Space",
          "KeyE",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight"
        ];
        if (startKeys.includes(code)) {
          this.dismissIntro();
          return;
        }
      }

      if (code === "KeyP") {
        if (this.state === "playing" || this.state === "paused") {
          this.togglePause();
        }
      } else if (code === "KeyR") {
        this.loadLevel(this.currentLevelIndex, false);
      } else if (/^Digit[1-4]$/.test(code)) {
        const index = Number(code.slice(-1)) - 1;
        if (index < this.maxUnlockedLevel) this.loadLevel(index, true);
      }
    }

    readProgress() {
      try {
        const saved = Number(window.localStorage.getItem("rapidRepairUnlockedLevel"));
        return Number.isInteger(saved) ? clamp(saved, 1, LEVEL_CONFIGS.length) : 1;
      } catch (error) {
        console.warn("Rapid Repair progress could not be loaded.", error);
        return 1;
      }
    }

    saveProgress() {
      try {
        window.localStorage.setItem("rapidRepairUnlockedLevel", String(this.maxUnlockedLevel));
      } catch (error) {
        console.warn("Rapid Repair progress could not be saved.", error);
      }
    }

    syncLevelButtons() {
      this.ui.levelBtns.forEach((btn, index) => {
        const unlocked = index < this.maxUnlockedLevel;
        btn.disabled = !unlocked;
        btn.classList.toggle("active", index === this.currentLevelIndex);
        btn.setAttribute("aria-label", unlocked ? `Select level ${index + 1}` : `Level ${index + 1} locked`);
        btn.title = unlocked
          ? `Level ${index + 1}: ${LEVEL_CONFIGS[index].name}`
          : `Level ${index + 1}: complete the previous level to unlock`;
      });
    }

    showMainMenu() {
      this.state = "menu";
      this.ui.pauseBtn.textContent = "PAUSE";
      this.showOverlay(
        "INDUSTRIAL RESTORATION CAMPAIGN",
        "RAPID REPAIR",
        "Restore four critical machines, survive escalating rogue defenses, and reclaim the reactor.",
        "START CAMPAIGN",
        "LEVEL SELECT",
        `<ul>
          <li><strong>CAMPAIGN:</strong> ${this.maxUnlockedLevel} of ${LEVEL_CONFIGS.length} levels unlocked.</li>
          <li><strong>MISSION:</strong> Repair each machine to 100% while protecting your suit and core.</li>
          <li><strong>CONTROLS:</strong> WASD / Arrows move · E / SPACE repair · Click / F fire · SHIFT dash · P pause.</li>
        </ul>`
      );
    }

    showLevelSelect() {
      this.state = "select";
      const cards = LEVEL_CONFIGS.map((cfg, index) => {
        const unlocked = index < this.maxUnlockedLevel;
        return `<button class="level-select-card" type="button" data-select-level="${index}" ${
          unlocked ? "" : "disabled"
        }>
          <span class="level-select-number">LEVEL 0${cfg.id}</span>
          <strong>${cfg.name}</strong>
          <span class="level-select-status">${unlocked ? "MISSION AVAILABLE" : "LOCKED · CLEAR PREVIOUS LEVEL"}</span>
        </button>`;
      }).join("");
      this.showOverlay(
        "CAMPAIGN PROGRESSION",
        "SELECT A LEVEL",
        "Complete each sector to unlock the next mission.",
        "MAIN MENU",
        "START LEVEL 1",
        `<div class="level-select-list">${cards}</div>`
      );
    }

    dismissIntro() {
      if (this.state !== "intro") return;
      this.state = "playing";
      this.ui.overlay.classList.add("hidden");
      this.ui.pauseBtn.textContent = "PAUSE";
      this.sound.play("start");
    }

    loadLevel(index, showIntro = false) {
      this.currentLevelIndex = clamp(index, 0, LEVEL_CONFIGS.length - 1);
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];

      this.arena = new Arena(cfg);
      this.machine = new CentralMachine(cfg);
      this.player = new Player(cfg.playerSpawn);
      this.enemies = cfg.enemies.map((spec, idx) => new EnemyRobot(spec, cfg, idx, true));
      this.boss = cfg.boss ? new BossRobot(cfg.boss) : null;
      this.particles.clear();
      this.projectiles.length = 0;
      this.playerProjectiles.length = 0;
      this.shieldCells.length = 0;
      this.floatingTexts.length = 0;
      this.cameraShake = 0;
      this.damageVignetteAlpha = 0;
      this.winOverlayTimer = 0;
      this.restorationPulseTimer = 0;
      this.restorationTriggered = false;
      this.levelTime = 0;
      this.playerMovedDistance = 0;
      this.hasEnteredRepairZone = false;
      this.spawnTimer = cfg.spawnInterval || 5.0;
      this.spawnIndex = 0;

      this.ui.pauseBtn.textContent = "PAUSE";
      this.ui.levelLabel.textContent = `LEVEL ${cfg.id} / ${LEVEL_CONFIGS.length} · ${cfg.name}`;

      this.syncLevelButtons();

      this.syncHUD(false);
      this.syncObjectives(false);

      if (showIntro) {
        this.state = "intro";
        if (cfg.isTrainingLevel) {
          this.showOverlay(
            "BEGINNER TRAINING · SECTOR 01",
            "WELCOME TO RAPID REPAIR",
            "Learn how to navigate the arena, dodge incoming enemy bolts, and restore the damaged central core while attacks continue.",
            "BEGIN TRAINING",
            "LEVEL SELECT",
            `<ul>
              <li><strong>MOVE:</strong> Use <strong>WASD</strong> or <strong>Arrow Keys</strong> (<strong>SHIFT</strong> to dash).</li>
              <li><strong>DODGE &amp; DEFEND:</strong> Avoid red enemy projectiles or fire back with <strong>Click / F</strong>.</li>
              <li><strong>REPAIR:</strong> Step into the cyan perimeter ring and hold <strong>E</strong> (or <strong>SPACE</strong>) to reach <strong>100%</strong>.</li>
              <li><strong>TRAINING MODE:</strong> Unlimited repair time — no countdowns or moving blockers.</li>
            </ul>`
          );
        } else {
          const hasMoving = (cfg.obstacles || []).some((o) => o.moveAxis);
          const hasHazards = (cfg.hazards || []).length > 0;
          const bossLine = cfg.boss
            ? `<li><strong>FINAL BOSS:</strong> <strong>${cfg.boss.name}</strong> guards the core with 3 attack phases!</li>`
            : "";
          const hazardLine = hasMoving
            ? `<li><strong>HAZARDS:</strong> Moving mechanical blockers${hasHazards ? ", rotating plasma beams &amp; electrical surge zones" : ""
            }.</li>`
            : "";
          const windowLine = cfg.repairWindow
            ? `<li><strong>TIMING WINDOW:</strong> Repairs cycle OPEN (${cfg.repairWindow.openDuration}s) / LOCKED (${cfg.repairWindow.closedDuration}s) — leaving mid-weld interrupts progress.</li>`
            : "";
          this.showOverlay(
            cfg.boss ? "FINAL SECTOR · BOSS ENCOUNTER" : `SECTOR ${cfg.id} BRIEFING`,
            cfg.name,
            `Restore ${cfg.machineName} to 100% while defending against escalating rogue robot patrols.`,
            "START MISSION",
            "LEVEL SELECT",
            `<ul>
              <li><strong>TARGET:</strong> ${cfg.machineName} (Initial Integrity: ${cfg.initialMachineHealth}%)</li>
              ${bossLine}
              ${hazardLine}
              ${windowLine}
              <li><strong>THREATS:</strong> Up to ${cfg.maxActiveEnemies} active rogue robots with faster attacks.</li>
              <li><strong>CONTROLS:</strong> <strong>WASD</strong> Move · Hold <strong>E</strong> Repair · <strong>Click / F</strong> Blaster.</li>
            </ul>`
          );
        }
      } else {
        this.state = "playing";
        this.ui.overlay.classList.add("hidden");
      }
    }

    togglePause() {
      if (this.state === "playing") {
        this.state = "paused";
        this.ui.pauseBtn.textContent = "RESUME";
        this.ui.overlaySecondaryBtn.onclick = null;
        this.showOverlay(
          "SYSTEM PAUSED",
          "MAINTENANCE ON HOLD",
          "Press P or click Resume to continue core restoration.",
          "RESUME",
          "RESTART LEVEL"
        );
      } else if (this.state === "paused") {
        this.state = "playing";
        this.ui.pauseBtn.textContent = "PAUSE";
        this.ui.overlay.classList.add("hidden");
      }
    }

    showOverlay(tag, title, message, primaryLabel, secondaryLabel, detailsHtml = "") {
      this.ui.overlayTag.textContent = tag;
      this.ui.overlayTitle.textContent = title;
      this.ui.overlayMessage.textContent = message;
      this.ui.overlayPrimaryBtn.textContent = primaryLabel;
      this.ui.overlaySecondaryBtn.textContent = secondaryLabel;
      if (this.ui.overlayDetails) {
        if (detailsHtml) {
          this.ui.overlayDetails.innerHTML = detailsHtml;
          this.ui.overlayDetails.classList.remove("hidden");
        } else {
          this.ui.overlayDetails.innerHTML = "";
          this.ui.overlayDetails.classList.add("hidden");
        }
      }
      this.ui.overlay.classList.remove("hidden");
    }

    update(dt) {
      if (this.state !== "playing") return;

      this.elapsedTime += dt;
      this.levelTime += dt;
      this.arena.update(dt, this.particles, this.elapsedTime);

      const prevPlayerX = this.player.x;
      const prevPlayerY = this.player.y;
      const wasRepairing = this.machine.isBeingRepaired;

      const playerInRange = this.machine.update(
        dt,
        this.player,
        this.input.isRepairPressed(),
        this.particles,
        this.floatingTexts
      );
      if (!wasRepairing && this.machine.isBeingRepaired) this.sound.play("repair");
      if (playerInRange) {
        this.hasEnteredRepairZone = true;
      }

      this.player.update(dt, this.input, this.machine, this.arena, this.particles);
      this.playerMovedDistance += Math.hypot(this.player.x - prevPlayerX, this.player.y - prevPlayerY);

      // Player Plasma Blaster firing (Left Click or F)
      this.player.fireCooldown = Math.max(0, this.player.fireCooldown - dt);
      if (this.input.isFirePressed() && this.player.fireCooldown <= 0) {
        this.player.fireCooldown = 0.25;
        let aimAngle = this.player.angle;
        if (this.input.hasPointer && this.input.mouseDown) {
          aimAngle = Math.atan2(this.input.mouseY - this.player.y, this.input.mouseX - this.player.x);
          this.player.angle = aimAngle;
        } else {
          // Auto-assist toward nearest active enemy (or boss) when firing with F
          let bestDist = Infinity;
          if (this.boss && this.boss.lifecycle === "active") {
            bestDist = Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y);
            aimAngle = Math.atan2(this.boss.y - this.player.y, this.boss.x - this.player.x);
          }
          for (const e of this.enemies) {
            if (e.lifecycle !== "active") continue;
            const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
            if (d < bestDist) {
              bestDist = d;
              aimAngle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
            }
          }
          if (bestDist < Infinity) this.player.angle = aimAngle;
        }
        const muzzleX = this.player.x + Math.cos(aimAngle) * 22;
        const muzzleY = this.player.y + Math.sin(aimAngle) * 22;
        this.playerProjectiles.push(new PlayerProjectile(muzzleX, muzzleY, aimAngle));
        this.particles.emitBurst(muzzleX, muzzleY, 3, "#67e8f9", 30, 80, 0.16, 1.8);
        this.sound.play("shot");
      }

      // Dynamic enemy reinforcement spawning per level
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      const liveEnemies = this.enemies.filter((e) => e.lifecycle !== "dead").length;
      if (this.machine.repairProgress < 100 && liveEnemies < (cfg.maxActiveEnemies || 4)) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = cfg.spawnInterval || 5.0;
          this.spawnReinforcementEnemy(cfg);
        }
      }

      const applyPlayerHit = (dmg, nx, ny) => {
        const scaledDmg = cfg.isTrainingLevel ? Math.max(5, Math.round(dmg * 0.65)) : dmg;
        const didHit = this.player.takeDamage(scaledDmg, nx, ny, this.particles);
        if (didHit) {
          this.sound.play("hit");
          this.cameraShake = 6.5;
          this.damageVignetteAlpha = 0.55;
          this.floatingTexts.push({
            x: this.player.x,
            y: this.player.y - 24,
            text: `-${scaledDmg}`,
            color: "#f87171",
            life: 0.75,
            maxLife: 0.75
          });

          if (wasRepairing) {
            this.machine.interruptRepair(
              1.05,
              "TECH HIT — REPAIR INTERRUPTED",
              this.particles,
              this.floatingTexts
            );
          }
        }
      };

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];
        enemy.update(dt, this.player, this.arena, this.machine, this.projectiles, this.particles);

        if (enemy.lifecycle === "dead") {
          this.sound.play("explosion");
          // Drop a Suit Shield Cell pickup to reward active defense & support health management
          if (this.machine.repairProgress < 100 && Math.random() < 0.72) {
            this.shieldCells.push({
              x: enemy.x,
              y: enemy.y,
              radius: 10,
              amount: 14,
              life: 10.0,
              phase: Math.random() * Math.PI * 2
            });
          }
          this.enemies.splice(i, 1);
          continue;
        }

        if (enemy.lifecycle !== "active") continue;

        // Sprite-based Player vs Enemy Robot collision (OBB vs Hexagon SAT)
        const hit = CollisionSystem.checkPlayerEnemy(this.player, enemy);
        if (hit.collided) {
          this.player.x += hit.nx * hit.depth;
          this.player.y += hit.ny * hit.depth;
          applyPlayerHit(18, hit.nx, hit.ny);

          CollisionSystem.resolvePlayerMachine(this.player, this.machine);
          CollisionSystem.resolvePlayerObstacles(this.player, this.arena.obstacles);
          CollisionSystem.resolvePlayerWalls(this.player, this.arena.bounds);
        }
      }

      // Boss Robot AI, Collision & Defeat Drops
      if (this.boss) {
        this.boss.update(dt, this.player, this.arena, this.machine, this.projectiles, this.particles);

        if (this.boss.lifecycle === "active") {
          const bossHit = CollisionSystem.checkPlayerEnemy(this.player, this.boss);
          if (bossHit.collided) {
            this.player.x += bossHit.nx * bossHit.depth;
            this.player.y += bossHit.ny * bossHit.depth;
            applyPlayerHit(22, bossHit.nx, bossHit.ny);

            CollisionSystem.resolvePlayerMachine(this.player, this.machine);
            CollisionSystem.resolvePlayerObstacles(this.player, this.arena.obstacles);
            CollisionSystem.resolvePlayerWalls(this.player, this.arena.bounds);
          }
        } else if (this.boss.lifecycle === "dead") {
          this.sound.play("explosion");
          // Drop 3 Shield Cells upon destroying the boss
          for (let c = 0; c < 3; c++) {
            const ang = (c * Math.PI * 2) / 3;
            this.shieldCells.push({
              x: this.boss.x + Math.cos(ang) * 26,
              y: this.boss.y + Math.sin(ang) * 26,
              radius: 10,
              amount: 16,
              life: 14.0,
              phase: c
            });
          }
          this.boss = null;
        }
      }

      // Environmental hazard collisions (rotating plasma sweepers & electrical damage zones)
      for (const hz of this.arena.hazards) {
        const hzHit = CollisionSystem.checkPlayerHazard(this.player, hz);
        if (hzHit.collided) {
          applyPlayerHit(hz.damage || 12, hzHit.nx, hzHit.ny);
          CollisionSystem.resolvePlayerMachine(this.player, this.machine);
          CollisionSystem.resolvePlayerObstacles(this.player, this.arena.obstacles);
          CollisionSystem.resolvePlayerWalls(this.player, this.arena.bounds);
        }
      }

      // Shield cell pickups for player health management
      for (let i = this.shieldCells.length - 1; i >= 0; i--) {
        const cell = this.shieldCells[i];
        cell.life -= dt;
        cell.phase += dt * 4.5;
        if (cell.life <= 0) {
          this.shieldCells.splice(i, 1);
          continue;
        }
        if (CollisionSystem.circleIntersectsPlayerOBB(cell.x, cell.y, cell.radius + 4, this.player)) {
          if (this.player.health < this.player.maxHealth) {
            this.player.health = clamp(this.player.health + cell.amount, 0, this.player.maxHealth);
            this.particles.emitBurst(cell.x, cell.y, 10, "#34d399", 40, 120, 0.35, 2.4);
            this.floatingTexts.push({
              x: cell.x,
              y: cell.y - 12,
              text: `+${cell.amount} SHIELD`,
              color: "#34d399",
              life: 0.75,
              maxLife: 0.75
            });
            this.shieldCells.splice(i, 1);
          }
        }
      }

      // Update enemy projectiles (targeting central machine or player)
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const proj = this.projectiles[i];
        proj.update(
          dt,
          this.machine,
          this.player,
          this.arena,
          this.particles,
          this.floatingTexts,
          applyPlayerHit
        );
        if (!proj.alive) {
          this.projectiles.splice(i, 1);
        }
      }

      // Update player blaster bolts
      for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
        const pProj = this.playerProjectiles[i];
        pProj.update(dt, this.arena, this.enemies, this.particles, this.floatingTexts, this.boss);
        if (!pProj.alive) {
          this.playerProjectiles.splice(i, 1);
        }
      }

      this.cameraShake = Math.max(0, this.cameraShake - dt * 28);
      this.damageVignetteAlpha = Math.max(0, this.damageVignetteAlpha - dt * 1.8);
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 28 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      this.particles.update(dt);
      this.syncHUD(playerInRange);
      this.syncObjectives(playerInRange);

      // Machine Restoration Animation & Level / Game Completion Screen at 100%
      if (this.machine.repairProgress >= 100) {
        const isFinalLevel = this.currentLevelIndex === LEVEL_CONFIGS.length - 1;

        if (!this.restorationTriggered) {
          this.restorationTriggered = true;
          this.sound.play("complete");
          this.projectiles.length = 0;
          this.particles.emitShockwave(this.machine.x, this.machine.y, "#34d399", 24, 240, 0.75);
          this.particles.emitShockwave(this.machine.x, this.machine.y, "#22d3ee", 14, 175, 0.65);
          if (isFinalLevel) {
            this.particles.emitShockwave(this.machine.x, this.machine.y, "#fbbf24", 10, 320, 0.95);
            this.cameraShake = 8;
          }
          this.floatingTexts.push({
            x: this.machine.x,
            y: this.machine.y - this.machine.solidRadius - 48,
            text: isFinalLevel ? "OMEGA REACTOR STABILIZED!" : "MACHINE RESTORED · 100%",
            color: "#34d399",
            life: isFinalLevel ? 2.4 : 1.5,
            maxLife: isFinalLevel ? 2.4 : 1.5
          });
          // Power down boss & remaining enemies cleanly as sector stabilizes
          if (this.boss && this.boss.lifecycle === "active") {
            this.boss.takeDamage(9999, this.particles, null);
          }
          for (const enemy of this.enemies) {
            if (enemy.lifecycle === "active") {
              enemy.takeDamage(999, this.particles, null);
            }
          }
        }

        this.winOverlayTimer += dt;
        this.restorationPulseTimer += dt;
        if (this.restorationPulseTimer >= (isFinalLevel ? 0.34 : 0.42)) {
          this.restorationPulseTimer = 0;
          this.particles.emitShockwave(
            this.machine.x,
            this.machine.y,
            isFinalLevel && Math.random() < 0.45 ? "#22d3ee" : "#34d399",
            36,
            isFinalLevel ? 260 : 180,
            0.65
          );
          if (isFinalLevel) {
            // Celebratory energy bursts from the 4 corner anchor pylons
            const corners = [
              [this.arena.bounds.left, this.arena.bounds.top],
              [this.arena.bounds.right, this.arena.bounds.top],
              [this.arena.bounds.left, this.arena.bounds.bottom],
              [this.arena.bounds.right, this.arena.bounds.bottom]
            ];
            for (const [cx, cy] of corners) {
              this.particles.emitBurst(cx, cy, 4, "#34d399", 40, 120, 0.45, 2.4);
            }
          }
        }

        const showcaseDuration = isFinalLevel ? 2.45 : 1.55;
        if (this.winOverlayTimer >= showcaseDuration) {
          this.state = "won";
          this.maxUnlockedLevel = Math.max(
            this.maxUnlockedLevel,
            Math.min(LEVEL_CONFIGS.length, this.currentLevelIndex + 2)
          );
          this.saveProgress();
          this.syncLevelButtons();
          const bossStatus = isFinalLevel
            ? this.boss
              ? "OVERRIDDEN"
              : "DEFEATED"
            : null;
          const statsHtml = `<div class="overlay-stats-grid">
            <div class="stat-box"><span class="stat-label">INTEGRITY</span><span class="stat-val">${Math.round(this.machine.health)}%</span></div>
            <div class="stat-box"><span class="stat-label">SUIT SHIELD</span><span class="stat-val">${Math.round(this.player.health)}%</span></div>
            <div class="stat-box"><span class="stat-label">${
              isFinalLevel ? "BOSS STATUS" : "CLEAR TIME"
            }</span><span class="stat-val">${
            isFinalLevel ? bossStatus : `${this.levelTime.toFixed(1)}s`
          }</span></div>
          </div>`;
          this.showOverlay(
            isFinalLevel
              ? "CAMPAIGN COMPLETE · ALL 4 SECTORS CLEARED"
              : cfg.isTrainingLevel
              ? "TRAINING COMPLETE"
              : "CORE RESTORED",
            isFinalLevel
              ? "MAINFRAME REACTOR RESTORED!"
              : cfg.isTrainingLevel
                ? "TRAINING LEVEL COMPLETE"
                : `LEVEL ${this.currentLevelIndex + 1} COMPLETE`,
            isFinalLevel
              ? `Congratulations! You survived ${
                  cfg.boss ? cfg.boss.name : "the final boss"
                }, restored the Omega Core to 100% in ${this.levelTime.toFixed(1)}s, and saved all four industrial sectors.`
              : cfg.isTrainingLevel
                ? "You mastered arena movement, projectile evasion, and core repair! Ready for Sector 02."
                : `${cfg.machineName} restoration reached 100%. Advance to the next sector.`,
            isFinalLevel ? "LEVEL SELECT" : "NEXT LEVEL",
            "REPLAY LEVEL",
            statsHtml
          );
        }
      } else if (this.machine.health <= 0 || this.player.health <= 0) {
        this.state = "lost";
        this.sound.play("hit");
        const reason =
          this.machine.health <= 0
            ? "The central machine suffered catastrophic core failure."
            : "Technician suit integrity depleted due to rogue robot collisions.";
        this.showOverlay("CRITICAL FAILURE", "REPAIR ABORTED", reason, "RETRY LEVEL", "RESET SECTOR");
      }
    }

    syncObjectives(playerInRange) {
      if (!this.ui.objectiveList || !this.ui.objectiveBadge) return;
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      const rep = Math.round(this.machine.repairProgress);

      if (cfg.isTrainingLevel) {
        this.ui.objectiveBadge.textContent = "UNLIMITED TIME";
        const step1Done = this.playerMovedDistance >= 75;
        const step2Done = this.hasEnteredRepairZone || playerInRange;
        const step3Done = rep >= 100;

        this.ui.objectiveList.innerHTML = [
          {
            done: step1Done,
            text: "Move around arena (WASD / Arrows)"
          },
          {
            done: step2Done,
            text: "Avoid bolts & enter cyan ring"
          },
          {
            done: step3Done,
            text: `Hold E to repair core (${rep}% / 100%)`
          }
        ]
          .map(
            (item) =>
              `<li class="objective-item${item.done ? " done" : ""}"><span class="objective-check">${item.done ? "✓" : "•"
              }</span><span>${item.text}</span></li>`
          )
          .join("");
      } else {
        this.ui.objectiveBadge.textContent = cfg.boss ? "FINAL BOSS" : `SECTOR 0${cfg.id}`;
        const repaired = rep >= 100;
        const windowLine = this.machine.hasRepairWindow
          ? this.machine.isRepairWindowOpen
            ? `Repair window OPEN (${this.machine.windowTimer.toFixed(1)}s)`
            : `Core venting · WAIT (${this.machine.windowTimer.toFixed(1)}s)`
          : "Evade or destroy attacking bots";
        const thirdLine = cfg.boss
          ? this.boss
            ? `Survive ${this.boss.name} (P${this.boss.phase})`
            : "Boss neutralized — finish repair!"
          : "Navigate blockers & stay in ring";
        this.ui.objectiveList.innerHTML = [
          {
            done: repaired,
            text: `Restore ${cfg.machineName} (${rep}%)`
          },
          {
            done: this.machine.hasRepairWindow && this.machine.isRepairWindowOpen,
            text: windowLine
          },
          {
            done: Boolean(cfg.boss && !this.boss),
            text: thirdLine
          }
        ]
          .map(
            (item) =>
              `<li class="objective-item${item.done ? " done" : ""}"><span class="objective-check">${item.done ? "✓" : "•"
              }</span><span>${item.text}</span></li>`
          )
          .join("");
      }
    }

    syncHUD(playerInRange) {
      const hp = Math.round(this.machine.health);
      const rep = Math.round(this.machine.repairProgress);
      const suit = Math.round(this.player.health);
      const machineState = this.machine.conditionState;

      this.ui.machineHealthBar.style.width = `${hp}%`;
      this.ui.machineHealthText.textContent = `${hp} / 100`;

      if (machineState === "restored") {
        this.ui.machineStatusBadge.textContent = "RESTORED";
        this.ui.machineStatusBadge.className = "status-badge status-ok";
        this.ui.machineHealthBar.style.background = "linear-gradient(90deg, #10b981, #34d399)";
      } else if (machineState === "repairing") {
        this.ui.machineStatusBadge.textContent = "REPAIRING";
        this.ui.machineStatusBadge.className = "status-badge status-active";
        this.ui.machineHealthBar.style.background = "linear-gradient(90deg, #06b6d4, #22d3ee)";
      } else if (machineState === "critical") {
        this.ui.machineStatusBadge.textContent = "CRITICAL";
        this.ui.machineStatusBadge.className = "status-badge status-crit";
        this.ui.machineHealthBar.style.background = "linear-gradient(90deg, #dc2626, #f87171)";
      } else {
        this.ui.machineStatusBadge.textContent = "DAMAGED";
        this.ui.machineStatusBadge.className = "status-badge status-warn";
        this.ui.machineHealthBar.style.background = "linear-gradient(90deg, #f59e0b, #fbbf24)";
      }

      if (this.ui.machineHealthCard) {
        this.ui.machineHealthCard.classList.toggle("is-critical", machineState === "critical");
        this.ui.machineHealthCard.classList.toggle("is-repairing", machineState === "repairing");
        this.ui.machineHealthCard.classList.toggle("is-restored", machineState === "restored");
        this.ui.machineHealthCard.classList.toggle("damage-flash", this.machine.damageFlashTimer > 0);
      }

      this.ui.repairProgressBar.style.width = `${rep}%`;
      this.ui.repairProgressText.textContent = `${rep}%`;

      if (rep >= 100) {
        this.ui.repairStateText.textContent = "COMPLETE";
        this.ui.repairStateText.className = "status-badge status-ok";
      } else if (this.machine.interruptTimer > 0) {
        this.ui.repairStateText.textContent = "INTERRUPTED";
        this.ui.repairStateText.className = "status-badge status-crit";
      } else if (this.machine.hasRepairWindow && !this.machine.isRepairWindowOpen) {
        this.ui.repairStateText.textContent = "WINDOW CLOSED";
        this.ui.repairStateText.className = "status-badge status-warn";
      } else if (this.machine.isBeingRepaired) {
        this.ui.repairStateText.textContent = "WELDING";
        this.ui.repairStateText.className = "status-badge status-active";
      } else if (playerInRange) {
        this.ui.repairStateText.textContent = "IN RANGE";
        this.ui.repairStateText.className = "status-badge status-ok";
      } else if (this.machine.hasRepairWindow) {
        this.ui.repairStateText.textContent = "WINDOW OPEN";
        this.ui.repairStateText.className = "status-badge status-active";
      } else {
        this.ui.repairStateText.textContent = "STANDBY";
        this.ui.repairStateText.className = "status-badge status-idle";
      }

      this.ui.playerHealthBar.style.width = `${suit}%`;
      this.ui.playerHealthText.textContent = `${suit}%`;
      if (this.ui.playerHealthCard) {
        this.ui.playerHealthCard.classList.toggle("damage-flash", this.player.damageFlashTimer > 0);
        this.ui.playerHealthCard.classList.toggle("low-health", suit <= 35);
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      const inRange = this.machine.isPlayerInRange(this.player);

      ctx.save();
      if (this.cameraShake > 0.1) {
        const sx = (Math.random() - 0.5) * this.cameraShake * 2;
        const sy = (Math.random() - 0.5) * this.cameraShake * 2;
        ctx.translate(sx, sy);
      }

      // Layer 1: Background deck, vents, conduits
      this.arena.renderBackground(ctx, this.elapsedTime, this.machine);

      // Layer 1B: Environmental floor hazards & rotating sweepers
      this.arena.renderHazards(ctx, this.elapsedTime);

      // Layer 2: Central machine & repair perimeter
      this.machine.render(ctx, inRange);

      // Layer 3: Level obstacles & arena perimeter boundaries
      this.arena.renderObstaclesAndBoundaries(ctx, this.elapsedTime);

      // Layer 3B: Shield cell pickups
      for (const cell of this.shieldCells) {
        ctx.save();
        ctx.translate(cell.x, cell.y + Math.sin(cell.phase) * 2.5);
        ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
        ctx.beginPath();
        ctx.arc(0, 0, cell.radius + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#10b981";
        ctx.strokeStyle = "#a7f3d0";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, cell.radius - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ecfdf5";
        ctx.fillRect(-1.5, -5, 3, 10);
        ctx.fillRect(-5, -1.5, 10, 3);
        ctx.restore();
      }

      // Layer 4: Enemy robots & projectiles
      for (const proj of this.projectiles) {
        proj.render(ctx);
      }
      for (const pProj of this.playerProjectiles) {
        pProj.render(ctx);
      }
      for (const enemy of this.enemies) {
        enemy.render(ctx);
      }
      if (this.boss) {
        this.boss.render(ctx);
      }

      // Layer 5: Maintenance player sprite
      this.player.render(ctx, this.machine);

      // Layer 6: Sparks, welding particles, smoke & floating damage text
      this.particles.render(ctx);

      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
        ctx.font = "700 14px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
      ctx.restore();

      // Layer 7: Screen-edge damage & critical core warning vignette + Boss Health Bar
      const criticalWarnAlpha =
        this.machine.conditionState === "critical" && this.state === "playing"
          ? 0.14 + 0.1 * Math.sin(this.elapsedTime * 6)
          : 0;
      const totalVignette = Math.max(this.damageVignetteAlpha, criticalWarnAlpha);
      if (totalVignette > 0.01) {
        ctx.save();
        const vig = ctx.createRadialGradient(
          CENTER_X,
          CENTER_Y,
          LOGICAL_WIDTH * 0.25,
          CENTER_X,
          CENTER_Y,
          LOGICAL_WIDTH * 0.65
        );
        vig.addColorStop(0, "rgba(239, 68, 68, 0)");
        vig.addColorStop(1, `rgba(239, 68, 68, ${totalVignette})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        ctx.restore();
      }

      // Top-center Boss Health Bar (visible during active boss encounter)
      if (this.boss && this.boss.lifecycle !== "dead") {
        const bw = 380;
        const bh = 12;
        const bx = CENTER_X - bw / 2;
        const by = 52;
        const hpFrac = clamp(this.boss.health / this.boss.maxHealth, 0, 1);

        ctx.save();
        ctx.fillStyle = "rgba(9, 13, 20, 0.88)";
        ctx.strokeStyle = "rgba(244, 63, 94, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx - 10, by - 20, bw + 20, 40, 8);
        ctx.fill();
        ctx.stroke();

        ctx.font = "700 10px Consolas, monospace";
        ctx.fillStyle = "#fda4af";
        ctx.textAlign = "left";
        ctx.fillText(`${this.boss.name} · PHASE ${this.boss.phase}/3`, bx, by - 6);
        ctx.textAlign = "right";
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(`${Math.ceil(this.boss.health)} / ${this.boss.maxHealth}`, bx + bw, by - 6);

        ctx.fillStyle = "#111827";
        ctx.fillRect(bx, by, bw, bh);

        const barGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
        barGrad.addColorStop(0, "#be123c");
        barGrad.addColorStop(1, this.boss.phase === 3 ? "#ef4444" : "#fb7185");
        ctx.fillStyle = barGrad;
        ctx.fillRect(bx, by, bw * hpFrac, bh);

        // Phase threshold markers at 66% and 33%
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fillRect(bx + bw * 0.33, by, 1.5, bh);
        ctx.fillRect(bx + bw * 0.66, by, 1.5, bh);
        ctx.restore();
      }

      // Epic final restoration banner during Level 4 finale animation
      if (
        this.machine.repairProgress >= 100 &&
        this.currentLevelIndex === LEVEL_CONFIGS.length - 1 &&
        this.state === "playing"
      ) {
        ctx.save();
        const pulse = 0.75 + 0.25 * Math.sin(this.elapsedTime * 10);
        ctx.globalAlpha = pulse;
        ctx.font = "800 20px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#34d399";
        ctx.fillText("OMEGA CORE RESTORED // ALL SECTORS SECURED", CENTER_X, 74);
        ctx.restore();
      }
    }

    spawnReinforcementEnemy(cfg) {
      const pool = cfg.reinforcementPool || ["orbiter", "patrol"];
      const type = pool[this.spawnIndex % pool.length];
      this.spawnIndex += 1;

      const pads = [
        { x: this.arena.bounds.left + 70, y: this.arena.bounds.top + 70 },
        { x: this.arena.bounds.right - 70, y: this.arena.bounds.top + 70 },
        { x: this.arena.bounds.left + 70, y: this.arena.bounds.bottom - 70 },
        { x: this.arena.bounds.right - 70, y: this.arena.bounds.bottom - 70 }
      ];

      // Pick spawn pad farthest from player
      let chosen = pads[0];
      let maxDist = -1;
      for (const pad of pads) {
        const d = Math.hypot(pad.x - this.player.x, pad.y - this.player.y);
        if (d > maxDist) {
          maxDist = d;
          chosen = pad;
        }
      }

      const angleFromCore = Math.atan2(chosen.y - CENTER_Y, chosen.x - CENTER_X);
      const spec = {
        type,
        spawnX: chosen.x,
        spawnY: chosen.y,
        angle: angleFromCore,
        orbitRadius: type === "artillery" ? 310 : type === "interceptor" ? 235 : 178,
        angularSpeed: (this.spawnIndex % 2 === 0 ? 1 : -1) * (type === "artillery" ? 0.38 : 0.88),
        anchorX: 155,
        anchorY: 110,
        patrolW: 810,
        patrolH: 420,
        progress: (this.spawnIndex * 0.25) % 1
      };

      this.enemies.push(new EnemyRobot(spec, cfg, this.spawnIndex, false));
    }

    loop(now) {
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;

      this.update(dt);
      this.render();

      requestAnimationFrame((nextNow) => this.loop(nextNow));
    }
  }

  // Bootstrap once DOM is ready
  window.addEventListener("DOMContentLoaded", () => {
    window.rapidRepairGame = new Game();
  });
})();
