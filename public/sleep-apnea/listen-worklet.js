/* Runs beside the page while it listens. Input 0 is the room, input 1 the same sound between 80 and 300 Hz. Ten times a second
   it hands over the level of input 1 and the room's sound at 8000 samples a second, which record.js keeps for two minutes. */
registerProcessor('listen', class extends AudioWorkletProcessor {
  constructor() { super(); this.sum = 0; this.n = 0; this.step = 0; this.pcm = []; }
  process([room, low]) {
    const a = room[0], b = low[0]; if (!a || !b) return true;
    for (let i = 0; i < a.length; i++) {
      this.sum += b[i] * b[i]; this.n++; this.step += 8000;
      if (this.step >= sampleRate) { this.step -= sampleRate; this.pcm.push(Math.max(-1, Math.min(1, a[i])) * 32767); }
    }
    if (this.n >= sampleRate / 10) {
      const pcm = Int16Array.from(this.pcm);
      this.port.postMessage({ secs: this.n / sampleRate, db: 10 * Math.log10(this.sum / this.n + 1e-12), pcm }, [pcm.buffer]);
      this.sum = this.n = 0; this.pcm = [];
    }
    return true;
  }
});
