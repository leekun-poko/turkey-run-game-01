// Tiny synthesized sound kit: every effect is an oscillator shape made on
// the spot, so the game needs no audio files and stays fully offline.
export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  pickup() { this.tone(880, 0.09, 'square', 0.08); setTimeout(() => this.tone(1320, 0.12, 'square', 0.08), 55); }
  gobble() { this.tone(300, 0.16, 'sawtooth', 0.07, 620); setTimeout(() => this.tone(340, 0.12, 'sawtooth', 0.06, 540), 90); }
  alarm() { this.tone(660, 0.1, 'square', 0.09); setTimeout(() => this.tone(660, 0.1, 'square', 0.09), 130); }
  hurt() { this.tone(220, 0.22, 'sawtooth', 0.11, 90); }
  throwKnife() { this.tone(1400, 0.14, 'triangle', 0.05, 300); }
  dash() { this.tone(500, 0.1, 'triangle', 0.05, 900); }
  gateOpen() { this.tone(523, 0.12, 'square', 0.08); setTimeout(() => this.tone(784, 0.16, 'square', 0.08), 90); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'square', 0.09), i * 110)); }
  caught() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.1), i * 130)); }
}
