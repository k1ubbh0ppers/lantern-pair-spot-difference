// Synthesized sound: no audio files, just oscillators shaped into chimes,
// thuds and a soft pentatonic ambience that follows the combo.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  tone(freq, { type = 'sine', dur = 0.25, vol = 0.3, delay = 0, slide = 0 } = {}) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  find(combo) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
    const base = scale[Math.min(combo - 1, scale.length - 1)];
    this.tone(base, { type: 'triangle', dur: 0.35, vol: 0.34 });
    this.tone(base * 1.5, { type: 'sine', dur: 0.42, vol: 0.22, delay: 0.06 });
    this.tone(base * 2, { type: 'sine', dur: 0.5, vol: 0.14, delay: 0.12 });
  }

  wrong() {
    this.tone(196, { type: 'square', dur: 0.22, vol: 0.12, slide: -70 });
    this.tone(147, { type: 'triangle', dur: 0.3, vol: 0.18, delay: 0.05, slide: -40 });
  }

  hint() {
    this.tone(1318.5, { type: 'sine', dur: 0.5, vol: 0.2 });
    this.tone(1760, { type: 'sine', dur: 0.65, vol: 0.14, delay: 0.1 });
  }

  click() { this.tone(740, { type: 'triangle', dur: 0.09, vol: 0.12 }); }

  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.55, vol: 0.26, delay: i * 0.11 }));
    this.tone(1568, { type: 'sine', dur: 0.9, vol: 0.16, delay: 0.6 });
  }

  lose() {
    [392, 329.63, 261.63].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.5, vol: 0.2, delay: i * 0.17 }));
  }

  startAmbient() {
    this.stopAmbient();
    const notes = [261.63, 293.66, 329.63, 392, 440, 392, 329.63, 293.66];
    this.ambientTimer = setInterval(() => {
      if (this.muted || document.hidden) return;
      const f = notes[this.step++ % notes.length];
      this.tone(f, { type: 'sine', dur: 1.6, vol: 0.045 });
      this.tone(f * 2, { type: 'sine', dur: 1.1, vol: 0.018, delay: 0.05 });
    }, 1500);
  }

  stopAmbient() {
    if (this.ambientTimer) clearInterval(this.ambientTimer);
    this.ambientTimer = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
