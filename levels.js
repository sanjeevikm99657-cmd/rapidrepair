/**
 * Four-level progression for G0596: Rapid Repair.
 * Level 1: Single-screen training without time pressure.
 * Level 2: Moving blockers and tighter timing.
 * Level 3: Crossfire Matrix with rotating hazards & EMP pulses.
 * Level 4: Reactor Surge finale with multi-vector volleys & fast sweepers.
 */
window.GAME_LEVELS = [
  {
    id: 1,
    name: "Training Core",
    shortName: "Training",
    kicker: "LEVEL 1 — TRAINING LAYOUT",
    description:
      "Learn Rapid Repair with zero time pressure. Stand inside the green Repair Ring and hold SPACE (or Click) to repair the central machine to 100% while dodging incoming plasma bolts.",
    tip: "TIP: Hold SPACE or Mouse inside the green ring to repair. Use SHIFT to Dash & deflect nearby bolts!",
    timeLimit: null, // No time pressure in Level 1
    startIntegrity: 35,
    repairRate: 14, // % per second base
    passiveDecay: 0.4, // gentle core drain
    playerHP: 4,
    repairRadius: 118,
    attackInterval: 1.55,
    projectileSpeed: 175,
    coreDamage: 5.5,
    aimedChance: 0.35,
    burstCount: 1,
    turretCount: 4,
    blockers: [],
    empInterval: null,
    pickupInterval: 10,
    themeColor: "#38bdf8"
  },
  {
    id: 2,
    name: "Moving Blockers",
    shortName: "Blockers",
    kicker: "LEVEL 2 — ESCALATION",
    description:
      "Moving barrier blockers now patrol around the central machine and timing is tight! Navigate around blockers, keep your repair streak alive, and reach 100% before time runs out.",
    tip: "TIP: Moving blockers push you out of the Repair Ring—weave between them or Dash past!",
    timeLimit: 75,
    startIntegrity: 30,
    repairRate: 14.5,
    passiveDecay: 1.1,
    playerHP: 3,
    repairRadius: 112,
    attackInterval: 1.15,
    projectileSpeed: 215,
    coreDamage: 6.5,
    aimedChance: 0.42,
    burstCount: 1,
    turretCount: 4,
    blockers: [
      { kind: "orbit", radius: 118, angle: 0, speed: 1.15, size: 22 },
      { kind: "orbit", radius: 118, angle: Math.PI, speed: 1.15, size: 22 }
    ],
    empInterval: null,
    pickupInterval: 9,
    themeColor: "#fbbf24"
  },
  {
    id: 3,
    name: "Crossfire Matrix",
    shortName: "Crossfire",
    kicker: "LEVEL 3 — HIGH PRESSURE",
    description:
      "Six perimeter emitters fire synchronized crossfire while orbital and sweeping blockers guard the core. Watch for periodic Core Shockwaves that telegraph before pulsing outward!",
    tip: "TIP: When the core flashes orange for a Shockwave, step outside or Dash through it!",
    timeLimit: 80,
    startIntegrity: 25,
    repairRate: 15,
    passiveDecay: 1.5,
    playerHP: 3,
    repairRadius: 110,
    attackInterval: 0.92,
    projectileSpeed: 245,
    coreDamage: 7,
    aimedChance: 0.48,
    burstCount: 2,
    turretCount: 6,
    blockers: [
      { kind: "orbit", radius: 108, angle: 0.5, speed: -1.35, size: 20 },
      { kind: "orbit", radius: 108, angle: 0.5 + Math.PI, speed: -1.35, size: 20 },
      { kind: "patrol", x1: 230, y1: 150, x2: 730, y2: 150, speed: 190, size: 22, phase: 0 }
    ],
    empInterval: 9.5,
    pickupInterval: 8.5,
    themeColor: "#f97316"
  },
  {
    id: 4,
    name: "Reactor Surge",
    shortName: "Reactor Surge",
    kicker: "LEVEL 4 — FINAL SURGE",
    description:
      "Maximum alert! Dual counter-rotating blockers, sweeping lane barriers, multi-bolt volleys, and frequent shockwaves threaten total meltdown. Complete the Rapid Repair to save the facility!",
    tip: "TIP: Collect green Repair Cells & build your Repair Combo up to x3.0 to outpace the final surge!",
    timeLimit: 90,
    startIntegrity: 20,
    repairRate: 15.5,
    passiveDecay: 1.9,
    playerHP: 3,
    repairRadius: 108,
    attackInterval: 0.78,
    projectileSpeed: 270,
    coreDamage: 7.5,
    aimedChance: 0.52,
    burstCount: 2,
    turretCount: 8,
    blockers: [
      { kind: "orbit", radius: 102, angle: 0, speed: 1.55, size: 19 },
      { kind: "orbit", radius: 102, angle: Math.PI, speed: 1.55, size: 19 },
      { kind: "orbit", radius: 185, angle: Math.PI / 2, speed: -0.95, size: 22 },
      { kind: "patrol", x1: 220, y1: 135, x2: 740, y2: 135, speed: 220, size: 20, phase: 0 },
      { kind: "patrol", x1: 220, y1: 445, x2: 740, y2: 445, speed: 220, size: 20, phase: Math.PI }
    ],
    empInterval: 7.8,
    pickupInterval: 7.5,
    themeColor: "#ef4444"
  }
];
