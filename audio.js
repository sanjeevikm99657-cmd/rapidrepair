/**
 * Procedural Web Audio synthesizer for arcade SFX (no external audio files needed).
 */
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._lastRepairTick = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  _tone({ freq = 440, endFreq = null, type = "square", duration = 0.1, gain = 0.08, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playRepairTick(combo = 1) {
    const now = performance.now();
    if (now - this._lastRepairTick < 95) return;
    this._lastRepairTick = now;

    const base = 360 + Math.min(combo, 3) * 110;
    this._tone({ freq: base, endFreq: base * 1.25, type: "triangle", duration: 0.06, gain: 0.05 });
  }

  playCoreHit() {
    this._tone({ freq: 170, endFreq: 55, type: "sawtooth", duration: 0.16, gain: 0.09 });
  }

  playPlayerHit() {
    this._tone({ freq: 240, endFreq: 70, type: "square", duration: 0.22, gain: 0.11 });
  }

  playDash() {
    this._tone({ freq: 520, endFreq: 210, type: "sine", duration: 0.12, gain: 0.07 });
  }

  playDeflect() {
    this._tone({ freq: 680, endFreq: 1020, type: "triangle", duration: 0.09, gain: 0.07 });
  }

  playPickup() {
    this._tone({ freq: 540, endFreq: 880, type: "sine", duration: 0.12, gain: 0.08 });
    this._tone({ freq: 880, endFreq: 1240, type: "sine", duration: 0.12, gain: 0.06, delay: 0.06 });
  }

  playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, type: "triangle", duration: 0.18, gain: 0.09, delay: idx * 0.08 });
    });
  }

  playGameOver() {
    const notes = [330, 261.63, 196, 130.81];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, type: "sawtooth", duration: 0.22, gain: 0.08, delay: idx * 0.1 });
    });
  }
}

window.SoundFX = SoundFX;
