// Gobble Dash — tiny WebAudio synth. No audio files, no network: every
// sound is generated. AudioContext is only created after a user gesture.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch { /* sound is optional */ }
  }

  // A gobble: three fast descending clucks.
  gobble() {
    this.tone(520, 0.09, 'square', 0.07, 260);
    this.tone(560, 0.09, 'square', 0.07, 240, 0.09);
    this.tone(600, 0.14, 'square', 0.08, 200, 0.18);
  }

  jump() { this.tone(280, 0.16, 'sine', 0.1, 620); }
  slide() { this.tone(400, 0.12, 'triangle', 0.07, 180); }
  pickup() { this.tone(880, 0.08, 'sine', 0.09); this.tone(1320, 0.12, 'sine', 0.08, null, 0.07); }
  feather() { [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.1, 'sine', 0.08, null, i * 0.06)); }
  crash() { this.tone(140, 0.25, 'sawtooth', 0.14, 60); this.tone(90, 0.3, 'square', 0.1, 45, 0.02); }
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.1, null, i * 0.13)); }
  click() { this.tone(700, 0.05, 'sine', 0.06); }
}
