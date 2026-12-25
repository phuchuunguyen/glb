// Web Audio API synthesizer for book flip, clicks, camera shutter, cat footsteps/meow, and ambient sound
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.ambientNode = null;
    this.ambientGain = null;
    this.birdsEnabled = false;
    this._birdTimer = null;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.075);
  }

  playStep(pitchOffset = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290 + pitchOffset, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playTurn() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playPen() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.07);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playMeow() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    // Cute kitten "Meo~w" with soft vocal formant & gentle vibrato
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(580, now);
    osc1.frequency.exponentialRampToValueAtTime(980, now + 0.13);
    osc1.frequency.exponentialRampToValueAtTime(760, now + 0.28);
    osc1.frequency.exponentialRampToValueAtTime(490, now + 0.44);

    osc2.frequency.setValueAtTime(1160, now);
    osc2.frequency.exponentialRampToValueAtTime(1960, now + 0.13);
    osc2.frequency.exponentialRampToValueAtTime(980, now + 0.44);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(1550, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(850, now + 0.44);
    filter.Q.value = 2.6;

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

    osc1.connect(filter);
    osc2.connect(g2).connect(filter);
    filter.connect(gain).connect(ctx.destination);
    osc1.start(now); osc2.start(now);
    osc1.stop(now + 0.48); osc2.stop(now + 0.48);
  }

  playBark() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    // Playful puppy double-bark ("Gâu! Gâu!")
    [0, 0.21].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      const base = idx === 0 ? 520 : 570;
      osc.type = 'sawtooth';
      sub.type = 'triangle';
      osc.frequency.setValueAtTime(base * 0.78, now);
      osc.frequency.exponentialRampToValueAtTime(base, now + 0.025);
      osc.frequency.exponentialRampToValueAtTime(215, now + 0.13);

      sub.frequency.setValueAtTime(base * 0.45, now);
      sub.frequency.exponentialRampToValueAtTime(135, now + 0.13);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(860, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.13);
      filter.Q.value = 2.2;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.34, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.145);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain).connect(ctx.destination);
      osc.start(now); sub.start(now);
      osc.stop(now + 0.155); sub.stop(now + 0.155);
    });
  }

  playBirdChirp() {
    if (!this.sfxEnabled) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const pattern = Math.floor(Math.random() * 4);
    const baseTime = ctx.currentTime;

    const chirpNote = (delay, fStart, fPeak, fEnd, dur, vol = 0.105) => {
      const t0 = baseTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(fPeak, t0 + dur * 0.42);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
      gain.gain.setValueAtTime(0.0005, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.015);
    };

    if (pattern === 0) {
      // Bright morning "chíp-chíp-chíu!"
      chirpNote(0.00, 2900, 4150, 3200, 0.085, 0.105);
      chirpNote(0.11, 3100, 4350, 3400, 0.085, 0.115);
      chirpNote(0.24, 2800, 4600, 3050, 0.145, 0.125);
    } else if (pattern === 1) {
      // Melodic robin warble
      chirpNote(0.00, 2400, 3550, 2850, 0.13, 0.105);
      chirpNote(0.16, 2750, 3950, 2600, 0.15, 0.118);
      chirpNote(0.35, 3100, 4200, 3300, 0.10, 0.095);
    } else if (pattern === 2) {
      // Quick cheerful goldfinch trill
      chirpNote(0.00, 3300, 4400, 3600, 0.065, 0.095);
      chirpNote(0.08, 3500, 4550, 3700, 0.065, 0.105);
      chirpNote(0.16, 3400, 4300, 3100, 0.115, 0.112);
    } else {
      // Lively two-bird call & response duet!
      chirpNote(0.00, 2650, 3850, 3000, 0.10, 0.105);
      chirpNote(0.13, 2950, 4100, 3250, 0.09, 0.110);
      chirpNote(0.34, 3450, 4700, 3650, 0.08, 0.100);
      chirpNote(0.45, 3600, 4850, 3500, 0.11, 0.115);
    }
  }

  setBirdsEnabled(enabled, immediateChirp = false) {
    this.birdsEnabled = !!enabled;
    if (this._birdTimer) {
      clearTimeout(this._birdTimer);
      this._birdTimer = null;
    }
    if (!this.birdsEnabled) return;

    const scheduleNext = () => {
      if (!this.birdsEnabled) return;
      const delayMs = 1400 + Math.random() * 2000;
      this._birdTimer = setTimeout(() => {
        if (!this.birdsEnabled) return;
        this.playBirdChirp();
        scheduleNext();
      }, delayMs);
    };

    if (immediateChirp) {
      try {
        this.ensureCtx();
        setTimeout(() => { if (this.birdsEnabled) this.playBirdChirp(); }, 250);
      } catch (_) {}
    }
    scheduleNext();
  }

  playNote() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const notes = [523.25, 587.33, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    });
  }

  playFlip() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }

  playShutter(success = true) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = success ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(success ? 880 : 210, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(success ? 1320 : 140, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  setAmbient(mode) {
    if (this.ambientNode) {
      try { this.ambientNode.stop(); } catch (_) {}
      this.ambientNode.disconnect();
      this.ambientNode = null;
    }
    if (mode === 'off') return;

    const ctx = this.ensureCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    this.ambientGain = gain;

    if (mode === 'rain') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      src.connect(lp).connect(gain).connect(ctx.destination);
      src.start();
      this.ambientNode = src;
    } else if (mode === 'lofi') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 220;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      osc.connect(lp).connect(gain).connect(ctx.destination);
      osc.start();
      this.ambientNode = osc;
    }
  }

  playRewardFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.085);
      gain.gain.setValueAtTime(0.001, t + i * 0.085);
      gain.gain.linearRampToValueAtTime(0.14, t + i * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.085 + 0.36);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + i * 0.085);
      osc.stop(t + i * 0.085 + 0.38);
    });
  }

  playStarCollect() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    [880, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.06);
      gain.gain.setValueAtTime(0.11, t + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.19);
    });
  }

  playSchoolBell() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    [0, 0.42, 0.84].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, t + offset);
      osc.frequency.exponentialRampToValueAtTime(86, t + offset + 0.28);
      gain.gain.setValueAtTime(0.28, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.35);
    });
  }

  playWindowSash(open = true) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(open ? 240 : 380, t);
    osc.frequency.exponentialRampToValueAtTime(open ? 420 : 190, t + 0.18);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.21);
  }

  setCicadas(active) {
    if (active && this.sfxEnabled) {
      if (this._cicadaNodes) return;
      const ctx = this.ensureCtx();
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 4350;
      lfo.type = 'sine';
      lfo.frequency.value = 14;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain).connect(osc.frequency);
      filter.type = 'bandpass';
      filter.frequency.value = 4500;
      filter.Q.value = 6.5;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.013, ctx.currentTime + 0.8);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      lfo.start();
      this._cicadaNodes = { osc, lfo, gain };
    } else if (this._cicadaNodes) {
      const { osc, lfo, gain } = this._cicadaNodes;
      try {
        const ctx = this.ctx;
        if (ctx) gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
        setTimeout(() => { try { osc.stop(); lfo.stop(); } catch (_) {} }, 250);
      } catch (_) {}
      this._cicadaNodes = null;
    }
  }

  playWindChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const scale = [783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    for (let i = 0; i < 4; i++) {
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.11);
      gain.gain.setValueAtTime(0.001, t + i * 0.11);
      gain.gain.linearRampToValueAtTime(0.075, t + i * 0.11 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.11 + 0.75);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + i * 0.11);
      osc.stop(t + i * 0.11 + 0.78);
    }
  }

  playClockChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    [659.25, 523.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.34);
      gain.gain.setValueAtTime(0.001, t + i * 0.34);
      gain.gain.linearRampToValueAtTime(0.11, t + i * 0.34 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.34 + 0.85);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + i * 0.34);
      osc.stop(t + i * 0.34 + 0.88);
    });
  }

  playNewtonClack() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.028);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.036);
  }

  playSpoonClink() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    [0, 0.19, 0.38].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2650 + idx * 140, t + off);
      gain.gain.setValueAtTime(0.065, t + off);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + off + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + off);
      osc.stop(t + off + 0.16);
    });
  }

  playLampSwitch(isOn = true) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isOn ? 1120 : 760, t);
    osc.frequency.exponentialRampToValueAtTime(isOn ? 620 : 380, t + 0.035);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  playAlarmRing() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    for (let i = 0; i < 8; i++) {
      const off = i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 1760 : 2093, t + off);
      gain.gain.setValueAtTime(0.085, t + off);
      gain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.065);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + off);
      osc.stop(t + off + 0.07);
    }
  }

  playCatMeow() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.12);
    osc.frequency.exponentialRampToValueAtTime(590, t + 0.38);
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 2.2;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.44);
  }

  playDogBark() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    const t = ctx.currentTime;
    [0, 0.21].forEach((off) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, t + off);
      osc.frequency.exponentialRampToValueAtTime(165, t + off + 0.13);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 820;
      gain.gain.setValueAtTime(0.001, t + off);
      gain.gain.linearRampToValueAtTime(0.14, t + off + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.15);
      osc.connect(lp).connect(gain).connect(ctx.destination);
      osc.start(t + off);
      osc.stop(t + off + 0.16);
    });
  }

  isLofiPlaying() {
    return Boolean(this._lofiTimer);
  }

  toggleLofiMusic(forceState) {
    const shouldPlay = typeof forceState === 'boolean' ? forceState : !this._lofiTimer;
    if (!shouldPlay) {
      if (this._lofiTimer) {
        clearInterval(this._lofiTimer);
        this._lofiTimer = null;
      }
      return false;
    }
    if (this._lofiTimer) return true;
    const chords = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 329.63]  // G6
    ];
    let step = 0;
    const playStep = () => {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureCtx();
      const t = ctx.currentTime;
      const chord = chords[step % chords.length];
      step++;
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.055);
        lp.type = 'lowpass';
        lp.frequency.value = 1050;
        gain.gain.setValueAtTime(0.0005, t + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.032, t + i * 0.055 + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + i * 0.055 + 1.85);
        osc.connect(lp).connect(gain).connect(ctx.destination);
        osc.start(t + i * 0.055);
        osc.stop(t + i * 0.055 + 1.9);
      });
    };
    playStep();
    this._lofiTimer = setInterval(playStep, 2000);
    return true;
  }
}

export const sound = new SoundEngine();
if (typeof window !== 'undefined') window.superbookSound = sound;
