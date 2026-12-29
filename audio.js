/* Acoustic Guitar Web Audio Synthesizer (Karplus-Strong + Body Resonance) */
class AcousticAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.muted = false;
    this.stringBuffers = new Map();
    // Standard guitar tuning: E2, A2, D3, G3, B3, E4
    this.frequencies = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;

      // Analyser for real-time brass astrolabe soundbars
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      // Subtle warm compression to prevent clipping on rich strums
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      // Acoustic wooden workshop reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(1.45, 2.8);

      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.22;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.88;

      this.bodyFilter = this.ctx.createBiquadFilter();
      this.bodyFilter.type = "peaking";
      this.bodyFilter.frequency.value = 195;
      this.bodyFilter.Q.value = 1.4;
      this.bodyFilter.gain.value = 4.5;

      this.warmthFilter = this.ctx.createBiquadFilter();
      this.warmthFilter.type = "lowpass";
      this.warmthFilter.frequency.value = 3800;

      this.bodyFilter.connect(this.warmthFilter);
      this.warmthFilter.connect(dryGain);
      this.warmthFilter.connect(this.reverbNode);
      this.reverbNode.connect(reverbGain);
      dryGain.connect(comp);
      reverbGain.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  createRoomImpulse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.6;
      }
    }
    return impulse;
  }

  // Generate a cached Karplus-Strong plucked acoustic string buffer
  getPluckBuffer(freq, duration = 2.6, brightness = 0.52) {
    const key = `${freq.toFixed(2)}_${brightness.toFixed(2)}`;
    if (this.stringBuffers.has(key)) {
      return this.stringBuffers.get(key);
    }

    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const period = Math.max(2, Math.round(sampleRate / freq));
    const ring = new Float32Array(period);

    // Warm shaped noise excitation
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prev = prev * 0.35 + white * 0.65;
      ring[i] = prev;
    }

    let idx = 0;
    const damp = freq < 160 ? 0.9968 : freq < 260 ? 0.9958 : 0.9942;

    for (let i = 0; i < length; i++) {
      const curr = ring[idx];
      const next = ring[(idx + 1) % period];
      // Weighted averaging filter
      const avg = (curr * (1 - brightness) + next * brightness) * damp;
      data[i] = curr;
      ring[idx] = avg;
      idx = (idx + 1) % period;
    }

    // Soft attack envelope
    const attackSamples = Math.floor(sampleRate * 0.0025);
    for (let i = 0; i < attackSamples && i < length; i++) {
      data[i] *= i / attackSamples;
    }

    this.stringBuffers.set(key, buffer);
    return buffer;
  }

  pluck(stringIndex, velocity = 0.9, semitoneOffset = 0) {
    if (this.muted || !this.ensureContext()) return;
    const baseFreq = this.frequencies[stringIndex] || 196;
    const freq = baseFreq * Math.pow(2, semitoneOffset / 12);
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.getPluckBuffer(freq, 2.5, 0.52);

    const gain = this.ctx.createGain();
    const vol = Math.min(1, Math.max(0.15, velocity)) * 0.9;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.45);

    // Subtle stereo spread matching string positions
    const pan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = (stringIndex / 5 - 0.5) * 0.45;
      src.connect(gain);
      gain.connect(pan);
      pan.connect(this.bodyFilter);
    } else {
      src.connect(gain);
      gain.connect(this.bodyFilter);
    }

    src.start(now);
    src.stop(now + 2.5);
  }

  playMissThud() {
    if (this.muted || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  getSpectrumLevels(barCount = 24) {
    const out = new Float32Array(barCount);
    if (!this.analyser || !this.freqData || this.muted) return out;
    this.analyser.getByteFrequencyData(this.freqData);
    const usable = Math.min(this.freqData.length, 48);
    for (let i = 0; i < barCount; i++) {
      const idx = Math.floor((i / barCount) * usable);
      out[i] = this.freqData[idx] / 255;
    }
    return out;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }
}

window.AcousticAudio = AcousticAudio;
