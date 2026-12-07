/**
 * DOM / HUD controller and keyboard/mouse bindings for G0596: Rapid Repair.
 */
(function () {
  const canvas = document.getElementById("game-canvas");
  const overlay = document.getElementById("overlay");
  const overlayKicker = document.getElementById("overlay-kicker");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayDesc = document.getElementById("overlay-desc");
  const overlayStats = document.getElementById("overlay-stats");
  const levelSelect = document.getElementById("level-select");
  const btnPrimary = document.getElementById("btn-primary");
  const btnSecondary = document.getElementById("btn-secondary");

  const hudLevel = document.getElementById("hud-level");
  const hudLevelName = document.getElementById("hud-level-name");
  const hudIntegrityPct = document.getElementById("hud-integrity-pct");
  const hudIntegrityBar = document.getElementById("hud-integrity-bar");
  const hudHearts = document.getElementById("hud-hearts");
  const hudTimer = document.getElementById("hud-timer");
  const hudScore = document.getElementById("hud-score");
  const hudCombo = document.getElementById("hud-combo");
  const bottomTip = document.getElementById("bottom-tip");

  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");
  const btnRestart = document.getElementById("btn-restart");

  const sfx = new window.SoundFX();

  const ui = {
    syncLevelSelect(activeNum) {
      const pills = levelSelect.querySelectorAll(".lvl-pill");
      pills.forEach((pill) => {
        pill.classList.toggle("active", Number(pill.dataset.level) === activeNum);
      });
    },

    setBottomTip(text) {
      bottomTip.textContent = text;
    },

    syncHUD(game) {
      const cfg = game.level;
      const pct = Math.round(game.core.integrity);

      hudLevel.textContent = `${cfg.id} / ${window.GAME_LEVELS.length}`;
      hudLevelName.textContent = cfg.name;
      hudIntegrityPct.textContent = `${pct}%`;
      hudIntegrityBar.style.width = `${pct}%`;

      hudIntegrityBar.classList.remove("warning", "critical");
      if (pct < 30) hudIntegrityBar.classList.add("critical");
      else if (pct < 60) hudIntegrityBar.classList.add("warning");

      const fullHearts = "♥".repeat(Math.max(0, game.player.hp));
      const emptyHearts = "♡".repeat(Math.max(0, game.player.maxHp - game.player.hp));
      hudHearts.textContent = fullHearts + emptyHearts;

      if (game.timeLeft === null) {
        hudTimer.textContent = "∞";
      } else {
        const secs = Math.ceil(game.timeLeft);
        const m = Math.floor(secs / 60);
        const s = String(secs % 60).padStart(2, "0");
        hudTimer.textContent = `${m}:${s}`;
      }

      hudScore.textContent = String(game.score);
      hudCombo.textContent = `x${game.combo.toFixed(2).replace(/\.00$/, ".0")}`;
    },

    renderOverlay(game) {
      const cfg = game.level;

      if (game.state === "PLAYING") {
        overlay.classList.remove("visible");
        btnPause.textContent = "PAUSE";
        return;
      }

      overlay.classList.add("visible");
      overlayStats.classList.add("hidden");
      btnSecondary.classList.add("hidden");
      levelSelect.classList.remove("hidden");

      if (game.state === "MENU") {
        overlayKicker.textContent = cfg.kicker;
        overlayTitle.textContent = `LEVEL ${cfg.id}: ${cfg.name.toUpperCase()}`;
        overlayDesc.textContent = cfg.description;
        btnPrimary.textContent = `START LEVEL ${cfg.id}`;
      } else if (game.state === "PAUSED") {
        overlayKicker.textContent = "SYSTEM PAUSED";
        overlayTitle.textContent = "MISSION PAUSED";
        overlayDesc.textContent = `Level ${cfg.id} (${cfg.name}) is paused. Resume when ready.`;
        btnPrimary.textContent = "RESUME";
        btnSecondary.textContent = "RESTART LEVEL";
        btnSecondary.classList.remove("hidden");
        btnPause.textContent = "RESUME";
      } else if (game.state === "LEVEL_WIN") {
        overlayKicker.textContent = "MACHINE REPAIRED — 100%";
        overlayTitle.textContent = `LEVEL ${cfg.id} COMPLETE!`;
        overlayDesc.textContent = `Great work! Advance to Level ${cfg.id + 1}: ${
          window.GAME_LEVELS[cfg.id].name
        }.`;
        this._showStats(game);
        btnPrimary.textContent = `NEXT: LEVEL ${cfg.id + 1}`;
        btnSecondary.textContent = "REPLAY LEVEL";
        btnSecondary.classList.remove("hidden");
      } else if (game.state === "GAME_WIN") {
        overlayKicker.textContent = "ALL 4 LEVELS CLEARED";
        overlayTitle.textContent = "FACILITY SAVED!";
        overlayDesc.textContent =
          "You mastered Rapid Repair across every level and stabilized the Reactor Surge!";
        this._showStats(game);
        btnPrimary.textContent = "PLAY AGAIN (LEVEL 1)";
      } else if (game.state === "LOSE") {
        overlayKicker.textContent = "MISSION FAILED";
        overlayTitle.textContent = game._loseTitle || "CORE LOST";
        overlayDesc.textContent =
          game._loseReason || "The central machine could not be stabilized in time.";
        this._showStats(game);
        btnPrimary.textContent = "RETRY LEVEL";
      }
    },

    _showStats(game) {
      overlayStats.classList.remove("hidden");
      const timeUsed = `${game.elapsedLevelTime.toFixed(1)}s`;
      overlayStats.innerHTML = `
        <div class="stat-item"><span>SCORE</span><strong>${game.score}</strong></div>
        <div class="stat-item"><span>INTEGRITY</span><strong>${Math.round(game.core.integrity)}%</strong></div>
        <div class="stat-item"><span>TIME</span><strong>${timeUsed}</strong></div>
      `;
    }
  };

  const game = new window.RapidRepairGame(canvas, ui, sfx);
  window.__rapidRepairGame = game;
  game.startLoop();

  // Button listeners
  btnPrimary.addEventListener("click", () => game.startCurrentLevel());
  btnSecondary.addEventListener("click", () => game.restartLevel());
  btnRestart.addEventListener("click", () => game.restartLevel());
  btnPause.addEventListener("click", () => game.togglePause());

  btnMute.addEventListener("click", () => {
    const nextMuted = !sfx.muted;
    sfx.setMuted(nextMuted);
    btnMute.textContent = nextMuted ? "SFX: OFF" : "SFX: ON";
  });

  levelSelect.querySelectorAll(".lvl-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      game.selectLevel(Number(pill.dataset.level));
    });
  });

  // Keyboard controls
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    game.keys.add(e.code);

    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      game.triggerDash();
    } else if (e.code === "KeyR") {
      game.restartLevel();
    } else if (e.code === "KeyP" || e.code === "Escape") {
      game.togglePause();
    } else if (e.code === "KeyM") {
      btnMute.click();
    } else if (e.code === "Enter" && game.state !== "PLAYING") {
      game.startCurrentLevel();
    }
  });

  window.addEventListener("keyup", (e) => {
    game.keys.delete(e.code);
  });

  // Mouse support on canvas (left hold = repair, right click = dash)
  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0) game.mouseRepairDown = true;
    if (e.button === 2) game.triggerDash();
  });
  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) game.mouseRepairDown = false;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
})();
