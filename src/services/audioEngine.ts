export type AmbientSoundId =
  | 'campfire'
  | 'rain'
  | 'thunder_rain'
  | 'brown_noise'
  | 'pink_noise'
  | 'forest_night'
  | 'library'
  | 'astral'
  | 'off';

export type BgmTrackId = 'sanctum' | 'tavern_hearth' | 'starlight_study' | 'off';

interface ChordStep {
  pad: number[];
  arp: number[];
  bass: number;
}

const BGM_PROGRESSIONS: Record<Exclude<BgmTrackId, 'off'>, { tempoMs: number; steps: ChordStep[] }> = {
  // D Dorian warm fantasy harp & velvet pad (Dm9 -> Cmaj7 -> Bbmaj7 -> A7sus4)
  sanctum: {
    tempoMs: 560,
    steps: [
      { bass: 146.83, pad: [293.66, 349.23, 440.0, 523.25], arp: [293.66, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 349.23] },
      { bass: 130.81, pad: [261.63, 329.63, 392.0, 493.88], arp: [261.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 329.63] },
      { bass: 116.54, pad: [233.08, 293.66, 349.23, 440.0], arp: [233.08, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 293.66] },
      { bass: 110.0, pad: [220.0, 293.66, 329.63, 392.0], arp: [220.0, 329.63, 392.0, 587.33, 523.25, 440.0, 392.0, 329.63] },
    ],
  },
  // Cozy RPG Evening Tavern lute (Gm -> F -> Eb -> Dsus4)
  tavern_hearth: {
    tempoMs: 500,
    steps: [
      { bass: 98.0, pad: [196.0, 233.08, 293.66, 349.23], arp: [392.0, 466.16, 587.33, 523.25, 466.16, 392.0, 349.23, 293.66] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 349.23], arp: [349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23, 261.63] },
      { bass: 77.78, pad: [155.56, 196.0, 233.08, 293.66], arp: [311.13, 392.0, 466.16, 587.33, 466.16, 392.0, 311.13, 233.08] },
      { bass: 73.42, pad: [146.83, 220.0, 293.66, 329.63], arp: [293.66, 392.0, 440.0, 587.33, 523.25, 440.0, 349.23, 293.66] },
    ],
  },
  // Ultra-calm Starlight Library celesta & soft Rhodes chords (Am9 -> Fmaj9 -> Cmaj9 -> G6)
  starlight_study: {
    tempoMs: 720,
    steps: [
      { bass: 110.0, pad: [220.0, 261.63, 329.63, 493.88], arp: [440.0, 523.25, 659.25, 493.88, 659.25, 783.99, 659.25, 523.25] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 392.0], arp: [349.23, 440.0, 523.25, 659.25, 523.25, 659.25, 523.25, 440.0] },
      { bass: 130.81, pad: [261.63, 329.63, 392.0, 587.33], arp: [523.25, 659.25, 783.99, 587.33, 659.25, 523.25, 392.0, 329.63] },
      { bass: 98.0, pad: [196.0, 246.94, 329.63, 392.0], arp: [392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 329.63, 293.66] },
    ],
  },
};

class AudioEngineService {
  private ctx: AudioContext | null = null;

  // Ambient soundscape state
  private ambientNodes: AudioNode[] = [];
  private ambientTimers: number[] = [];
  private ambientMasterGain: GainNode | null = null;
  private currentAmbient: AmbientSoundId = 'off';
  private ambientVolume = 0.55;

  // RPG BGM state
  private bgmMasterGain: GainNode | null = null;
  private bgmDelayNode: DelayNode | null = null;
  private bgmFeedbackGain: GainNode | null = null;
  private bgmPadNodes: AudioNode[] = [];
  private bgmTimerId: number | null = null;
  private currentBgm: BgmTrackId = 'off';
  private bgmVolume = 0.35;
  private bgmChordIdx = 0;
  private bgmNoteIdx = 0;
  private bgmRunning = false;

  // SFX state
  private sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlockAudio(): void {
    this.ensureContext();
  }

  public setVolume(vol: number) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientMasterGain && this.ctx) {
      this.ambientMasterGain.gain.setTargetAtTime(this.ambientVolume * 0.22, this.ctx.currentTime, 0.08);
    }
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.bgmMasterGain && this.ctx) {
      this.bgmMasterGain.gain.setTargetAtTime(this.bgmVolume * 0.2, this.ctx.currentTime, 0.12);
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public isAmbientPlaying(): boolean {
    return this.currentAmbient !== 'off' && this.ambientNodes.length > 0;
  }

  public isBgmPlaying(): boolean {
    return this.bgmRunning && this.currentBgm !== 'off';
  }

  public getCurrentAmbient(): AmbientSoundId {
    return this.currentAmbient;
  }

  public getCurrentBgm(): BgmTrackId {
    return this.currentBgm;
  }

  // =========================================================================
  // GENTLE RPG BACKGROUND MUSIC ENGINE
  // =========================================================================
  public stopBgm() {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
    this.bgmRunning = false;
    this.currentBgm = 'off';

    for (const n of this.bgmPadNodes) {
      try {
        if ('stop' in n && typeof (n as AudioScheduledSourceNode).stop === 'function') {
          (n as AudioScheduledSourceNode).stop();
        }
      } catch {
        // ignore
      }
      try {
        n.disconnect();
      } catch {
        // ignore
      }
    }
    this.bgmPadNodes = [];

    [this.bgmFeedbackGain, this.bgmDelayNode, this.bgmMasterGain].forEach((n) => {
      try {
        n?.disconnect();
      } catch {
        // ignore
      }
    });
    this.bgmFeedbackGain = null;
    this.bgmDelayNode = null;
    this.bgmMasterGain = null;
  }

  public startBgm(track: BgmTrackId) {
    if (track === 'off') {
      this.stopBgm();
      return;
    }
    if (this.bgmRunning && this.currentBgm === track) {
      this.ensureContext();
      return;
    }

    this.stopBgm();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const prog = BGM_PROGRESSIONS[track];
    if (!prog) return;

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, this.bgmVolume * 0.2), ctx.currentTime + 0.9);
      master.connect(ctx.destination);

      // Gentle warm echo/reverb network for lush RPG atmosphere
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = track === 'starlight_study' ? 0.36 : 0.28;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1800;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;

      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);
      delayFilter.connect(master);

      this.bgmMasterGain = master;
      this.bgmDelayNode = delay;
      this.bgmFeedbackGain = feedback;
      this.bgmPadNodes.push(delayFilter);
      this.currentBgm = track;
      this.bgmRunning = true;
      this.bgmChordIdx = 0;
      this.bgmNoteIdx = 0;

      const triggerPadChord = (chord: ChordStep, durationSec: number) => {
        if (!this.ctx || !this.bgmMasterGain) return;
        const now = this.ctx.currentTime;

        // Warm bass drone note
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        const bassFilter = this.ctx.createBiquadFilter();
        bassOsc.type = 'triangle';
        bassOsc.frequency.value = chord.bass;
        bassFilter.type = 'lowpass';
        bassFilter.frequency.value = 340;

        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.linearRampToValueAtTime(0.18, now + 0.8);
        bassGain.gain.setValueAtTime(0.15, now + Math.max(1.0, durationSec - 0.9));
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.4);

        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(this.bgmMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + durationSec + 0.45);

        // Soft velvet pad notes
        chord.pad.forEach((freq) => {
          if (!this.ctx || !this.bgmMasterGain) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;

          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.06, now + 1.1);
          g.gain.setValueAtTime(0.05, now + Math.max(1.2, durationSec - 0.8));
          g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.5);

          osc.connect(g);
          g.connect(this.bgmMasterGain);
          osc.start(now);
          osc.stop(now + durationSec + 0.55);
        });
      };

      const triggerPluckNote = (freq: number) => {
        if (!this.ctx || !this.bgmMasterGain) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        if (track === 'sanctum') {
          osc.type = 'triangle';
          overtone.type = 'sine';
          overtone.frequency.value = freq * 2;
          filter.frequency.value = 2100;
        } else if (track === 'tavern_hearth') {
          osc.type = 'triangle';
          overtone.type = 'triangle';
          overtone.frequency.value = freq * 2;
          filter.frequency.value = 1550;
        } else {
          osc.type = 'sine';
          overtone.type = 'sine';
          overtone.frequency.value = freq * 3;
          filter.frequency.value = 2600;
        }
        osc.frequency.value = freq;
        filter.type = 'lowpass';

        const overGain = this.ctx.createGain();
        overGain.gain.value = track === 'starlight_study' ? 0.12 : 0.18;

        const decay = track === 'starlight_study' ? 2.2 : 1.55;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(filter);
        overtone.connect(overGain);
        overGain.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmMasterGain);
        if (this.bgmDelayNode) {
          gain.connect(this.bgmDelayNode);
        }

        osc.start(now);
        overtone.start(now);
        osc.stop(now + decay + 0.05);
        overtone.stop(now + decay + 0.05);
      };

      const stepTick = () => {
        if (!this.bgmRunning || !this.ctx || this.ctx.state !== 'running') return;
        const chord = prog.steps[this.bgmChordIdx];
        const chordDurationSec = (chord.arp.length * prog.tempoMs) / 1000;

        if (this.bgmNoteIdx === 0) {
          triggerPadChord(chord, chordDurationSec);
        }

        // Occasional gentle rest on the 6th/7th note for organic breathing feel
        const skipBreath = this.bgmNoteIdx === 6 && Math.random() < 0.35;
        if (!skipBreath) {
          const noteFreq = chord.arp[this.bgmNoteIdx % chord.arp.length];
          triggerPluckNote(noteFreq);
        }

        this.bgmNoteIdx += 1;
        if (this.bgmNoteIdx >= chord.arp.length) {
          this.bgmNoteIdx = 0;
          this.bgmChordIdx = (this.bgmChordIdx + 1) % prog.steps.length;
        }
      };

      stepTick();
      this.bgmTimerId = window.setInterval(stepTick, prog.tempoMs);
    } catch {
      // Audio blocked until user gesture
    }
  }

  // =========================================================================
  // POMODORO FOCUS SOUNDSCAPE ENGINE (8 RICH PROCEDURAL AMBIENTS)
  // =========================================================================
  public stopAmbient() {
    for (const tid of this.ambientTimers) {
      window.clearInterval(tid);
      window.clearTimeout(tid);
    }
    this.ambientTimers = [];

    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
      } catch {
        // ignore
      }
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    }
    this.ambientNodes = [];
    this.ambientMasterGain = null;
    this.currentAmbient = 'off';
  }

  private createNoiseBuffer(ctx: AudioContext, kind: 'brown' | 'pink' | 'white', seconds = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (kind === 'white') {
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      } else if (kind === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = Math.max(-1, Math.min(1, lastOut * 3.4));
        }
      } else {
        // Paul Kellet refined pink noise (-3dB/octave)
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
      }
    }
    return buffer;
  }

  public startAmbient(type: AmbientSoundId) {
    this.stopAmbient();
    this.currentAmbient = type;
    if (type === 'off') return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, this.ambientVolume * 0.22), ctx.currentTime + 0.55);
      master.connect(ctx.destination);
      this.ambientMasterGain = master;
      this.ambientNodes.push(master);

      if (type === 'brown_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 280;
        src.connect(lp);
        lp.connect(master);
        src.start();
        this.ambientNodes.push(src, lp);
      } else if (type === 'pink_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1400;
        const g = ctx.createGain();
        g.gain.value = 0.72;
        src.connect(lp);
        lp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, lp, g);
      } else if (type === 'campfire') {
        // Layer 1: Warm deep fire rumble
        const rumble = ctx.createBufferSource();
        rumble.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
        rumble.loop = true;
        const rumbleLp = ctx.createBiquadFilter();
        rumbleLp.type = 'lowpass';
        rumbleLp.frequency.value = 180;
        const rumbleGain = ctx.createGain();
        rumbleGain.gain.value = 0.95;

        // Subtle flame flicker LFO
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.65;
        lfoGain.gain.value = 0.16;
        lfo.connect(lfoGain);
        lfoGain.connect(rumbleGain.gain);
        lfo.start();

        rumble.connect(rumbleLp);
        rumbleLp.connect(rumbleGain);
        rumbleGain.connect(master);
        rumble.start();
        this.ambientNodes.push(rumble, rumbleLp, rumbleGain, lfo, lfoGain);

        // Layer 2: Soft hiss of burning logs
        const hiss = ctx.createBufferSource();
        hiss.buffer = this.createNoiseBuffer(ctx, 'pink', 3);
        hiss.loop = true;
        const hissBp = ctx.createBiquadFilter();
        hissBp.type = 'bandpass';
        hissBp.frequency.value = 820;
        hissBp.Q.value = 0.8;
        const hissGain = ctx.createGain();
        hissGain.gain.value = 0.24;
        hiss.connect(hissBp);
        hissBp.connect(hissGain);
        hissGain.connect(master);
        hiss.start();
        this.ambientNodes.push(hiss, hissBp, hissGain);

        // Layer 3: Organic random wood crackles & ember pops
        const crackleBuf = this.createNoiseBuffer(ctx, 'white', 0.2);
        const crackleInterval = window.setInterval(() => {
          if (!this.ctx || !this.ambientMasterGain || this.currentAmbient !== 'campfire') return;
          if (Math.random() > 0.62) return;
          const now = this.ctx.currentTime;
          const pop = this.ctx.createBufferSource();
          pop.buffer = crackleBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1400 + Math.random() * 2800;
          bp.Q.value = 2.2;
          const env = this.ctx.createGain();
          const peak = 0.18 + Math.random() * 0.38;
          const dur = 0.014 + Math.random() * 0.032;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(peak, now + 0.003);
          env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          pop.connect(bp);
          bp.connect(env);
          env.connect(this.ambientMasterGain);
          pop.start(now, Math.random() * 0.12, dur + 0.01);
        }, 160);
        this.ambientTimers.push(crackleInterval);
      } else if (type === 'rain' || type === 'thunder_rain') {
        // Layer 1: Steady rain body
        const rainBody = ctx.createBufferSource();
        rainBody.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        rainBody.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'thunder_rain' ? 1250 : 1050;
        const bodyGain = ctx.createGain();
        bodyGain.gain.value = 0.72;
        rainBody.connect(lp);
        lp.connect(bodyGain);
        bodyGain.connect(master);
        rainBody.start();

        // Layer 2: Soft high raindrop pattering
        const drops = ctx.createBufferSource();
        drops.buffer = this.createNoiseBuffer(ctx, 'white', 4);
        drops.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 3100;
        bp.Q.value = 1.1;
        const dropGain = ctx.createGain();
        dropGain.gain.value = 0.075;
        drops.connect(bp);
        bp.connect(dropGain);
        dropGain.connect(master);
        drops.start();

        this.ambientNodes.push(rainBody, lp, bodyGain, drops, bp, dropGain);

        if (type === 'thunder_rain') {
          const thunderBuf = this.createNoiseBuffer(ctx, 'brown', 4);
          const triggerThunder = () => {
            if (!this.ctx || !this.ambientMasterGain || this.currentAmbient !== 'thunder_rain') return;
            const now = this.ctx.currentTime;
            const th = this.ctx.createBufferSource();
            th.buffer = thunderBuf;
            const thLp = this.ctx.createBiquadFilter();
            thLp.type = 'lowpass';
            thLp.frequency.setValueAtTime(115, now);
            thLp.frequency.exponentialRampToValueAtTime(48, now + 3.4);
            const thGain = this.ctx.createGain();
            thGain.gain.setValueAtTime(0.0001, now);
            thGain.gain.linearRampToValueAtTime(0.85, now + 0.45);
            thGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

            th.connect(thLp);
            thLp.connect(thGain);
            thGain.connect(this.ambientMasterGain);
            th.start(now);
            th.stop(now + 3.8);
          };

          const firstTimeout = window.setTimeout(triggerThunder, 3500);
          const thunderLoop = window.setInterval(() => {
            if (Math.random() < 0.7) triggerThunder();
          }, 14000);
          this.ambientTimers.push(firstTimeout, thunderLoop);
        }
      } else if (type === 'forest_night') {
        // Gentle sweeping night breeze
        const wind = ctx.createBufferSource();
        wind.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        wind.loop = true;
        const windBp = ctx.createBiquadFilter();
        windBp.type = 'bandpass';
        windBp.frequency.value = 440;
        windBp.Q.value = 1.6;
        const windGain = ctx.createGain();
        windGain.gain.value = 0.48;

        const windLfo = ctx.createOscillator();
        const windLfoGain = ctx.createGain();
        windLfo.frequency.value = 0.11;
        windLfoGain.gain.value = 190;
        windLfo.connect(windLfoGain);
        windLfoGain.connect(windBp.frequency);
        windLfo.start();

        wind.connect(windBp);
        windBp.connect(windGain);
        windGain.connect(master);
        wind.start();
        this.ambientNodes.push(wind, windBp, windGain, windLfo, windLfoGain);

        // Soft distant night chimes / crickets shimmer
        const nightLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientMasterGain || this.currentAmbient !== 'forest_night') return;
          if (Math.random() > 0.55) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 3600 + Math.random() * 500;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.015, now + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
          osc.connect(g);
          g.connect(this.ambientMasterGain);
          osc.start(now);
          osc.stop(now + 0.26);
        }, 950);
        this.ambientTimers.push(nightLoop);
      } else if (type === 'library') {
        const air = ctx.createBufferSource();
        air.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
        air.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 0.6;
        const g = ctx.createGain();
        g.gain.value = 0.45;
        air.connect(bp);
        bp.connect(g);
        g.connect(master);
        air.start();
        this.ambientNodes.push(air, bp, g);
      } else if (type === 'astral') {
        const freqs = [110, 164.81, 220, 329.63];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;

          const g = ctx.createGain();
          g.gain.value = idx === 0 ? 0.3 : idx === 1 ? 0.14 : 0.07;

          osc.connect(g);
          g.connect(master);
          osc.start();
          this.ambientNodes.push(osc, g);
        });

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.13;
        lfoGain.gain.value = 0.03;
        lfo.connect(lfoGain);
        lfoGain.connect(master.gain);
        lfo.start();
        this.ambientNodes.push(lfo, lfoGain);
      }
    } catch {
      // Audio playback blocked before interaction
    }
  }

  // =========================================================================
  // RPG SOUND EFFECTS (SFX)
  // =========================================================================
  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.08
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  public playChime() {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      this.playTone(freq, i * 0.11, 0.85, 'sine', 0.085);
    });
  }

  public playBreakChime() {
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      this.playTone(freq, i * 0.14, 1.0, 'sine', 0.065);
    });
  }

  public playSpellCast() {
    [392, 523.25, 659.25, 987.77].forEach((freq, i) => {
      this.playTone(freq, i * 0.055, 0.45, 'triangle', 0.075);
    });
  }

  public playHit(isCrit: boolean) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isCrit ? 210 : 150, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    if (isCrit) {
      this.playTone(880, 0.04, 0.35, 'triangle', 0.08);
      this.playTone(1318.5, 0.09, 0.4, 'sine', 0.07);
    }
  }

  public playBossDefeat() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, i * 0.12, 0.9, 'triangle', 0.09);
    });
  }

  public playLevelUp() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
      this.playTone(freq, i * 0.09, 0.7, 'sine', 0.08);
    });
  }

  public playPotion() {
    [349.23, 440, 587.33].forEach((freq, i) => {
      this.playTone(freq, i * 0.07, 0.35, 'sine', 0.07);
    });
  }
}

export const audioEngine = new AudioEngineService();
