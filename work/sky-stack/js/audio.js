// Synthesized Web Audio API arcade sound engine (zero external audio files)
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    // Pentatonic major intervals in semitones for satisfying combo climb
    this.scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.16, type = "sine", volume = 0.18, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlace(level) {
    const base = 220 * Math.pow(2, ((level % 8) * 1.5) / 12);
    this.playTone(base, 0.14, "triangle", 0.18, base * 0.85);
    this.playTone(base * 0.5, 0.12, "sine", 0.14);
  }

  playPerfect(combo) {
    const idx = Math.min(combo - 1, this.scale.length - 1);
    const semitone = this.scale[Math.max(0, idx)];
    const freq = 330 * Math.pow(2, semitone / 12);
    this.playTone(freq, 0.28, "sine", 0.22);
    this.playTone(freq * 1.5, 0.22, "triangle", 0.11);
  }

  playGrow() {
    this.playTone(523.25, 0.18, "sine", 0.18);
    setTimeout(() => this.playTone(659.25, 0.2, "sine", 0.18), 70);
    setTimeout(() => this.playTone(783.99, 0.3, "triangle", 0.2), 140);
  }

  playSlice() {
    this.playTone(420, 0.09, "sawtooth", 0.07, 140);
  }

  playGameOver() {
    this.playTone(260, 0.22, "sawtooth", 0.13, 180);
    setTimeout(() => this.playTone(180, 0.36, "triangle", 0.16, 95), 140);
  }
}
