import { LofiBgmEngine, type BgmTrackId } from './lofiBgmEngine';

export type { BgmTrackId };

export type AmbientSoundId =
  // Color Noises & Brainwaves (8)
  | 'white_noise'
  | 'soft_white_noise'
  | 'brown_noise'
  | 'pink_noise'
  | 'green_noise'
  | 'blue_noise'
  | 'violet_noise'
  | 'binaural_focus'
  // Nature & Weather (7)
  | 'campfire'
  | 'rain'
  | 'heavy_rain'
  | 'thunder_rain'
  | 'ocean_waves'
  | 'mountain_stream'
  | 'forest_night'
  // Cozy Places & Arcane (5)
  | 'library'
  | 'cozy_cafe'
  | 'night_train'
  | 'fan_hum'
  | 'astral'
  | 'off';

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private lofiBgm = new LofiBgmEngine();

  // Ambient soundscape state
  private ambientNodes: AudioNode[] = [];
  private ambientTimers: number[] = [];
  private ambientMasterGain: GainNode | null = null;
  private currentAmbient: AmbientSoundId = 'off';
  private ambientVolume = 0.55;

  // SFX state
  private sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        // 'playback' = larger audio buffer → no underrun crackle/dropouts on Android
        try {
          this.ctx = new AudioCtx({ latencyHint: 'playback' });
        } catch {
          this.ctx = new AudioCtx();
        }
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
    this.lofiBgm.setVolume(vol);
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public isAmbientPlaying(): boolean {
    return this.currentAmbient !== 'off' && this.ambientNodes.length > 0;
  }

  public isBgmPlaying(): boolean {
    return this.lofiBgm.isPlaying();
  }

  public getCurrentAmbient(): AmbientSoundId {
    return this.currentAmbient;
  }

  public getCurrentBgm(): BgmTrackId {
    return this.lofiBgm.getCurrentTrack();
  }

  // =========================================================================
  // SMOOTH CAFE JAZZ / BOSSA NOVA / LO-FI RPG BACKGROUND MUSIC ENGINE
  // =========================================================================
  public stopBgm() {
    this.lofiBgm.stop();
  }

  public startBgm(track: BgmTrackId) {
    if (track === 'off') {
      this.lofiBgm.stop();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.lofiBgm.start(ctx, track);
  }

  // =========================================================================
  // POMODORO FOCUS SOUNDSCAPE & COLOR NOISE ENGINE (20 PROCEDURAL AMBIENTS)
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

  private createNoiseBuffer(
    ctx: AudioContext,
    kind: 'brown' | 'pink' | 'white' | 'blue' | 'violet',
    seconds = 4
  ): AudioBuffer {
    const bufferSize = Math.floor(ctx.sampleRate * seconds);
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
      } else if (kind === 'violet') {
        // +6 dB/octave differentiated noise (smoothed slightly to avoid harsh clipping)
        let prev = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (white - prev) * 0.45;
          prev = white;
        }
      } else if (kind === 'blue') {
        // +3 dB/octave airy crisp noise (half-differentiated white)
        let prev = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (white - 0.55 * prev) * 0.52;
          prev = white;
        }
      } else {
        // Paul Kellet refined pink noise (-3 dB/octave)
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

      if (type === 'white_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'white', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 6200;
        const g = ctx.createGain();
        g.gain.value = 0.34;
        src.connect(lp);
        lp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, lp, g);
      } else if (type === 'soft_white_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'white', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 140;
        const g = ctx.createGain();
        g.gain.value = 0.42;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, hp, lp, g);
      } else if (type === 'brown_noise') {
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
      } else if (type === 'green_noise') {
        // Nature mid-frequency spectrum centered around 500 Hz
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 500;
        bp.Q.value = 0.75;
        const g = ctx.createGain();
        g.gain.value = 0.95;
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, bp, g);
      } else if (type === 'blue_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'blue', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5200;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 600;
        const g = ctx.createGain();
        g.gain.value = 0.28;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, hp, lp, g);
      } else if (type === 'violet_noise') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, 'violet', 5);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 6000;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1200;
        const g = ctx.createGain();
        g.gain.value = 0.24;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(master);
        src.start();
        this.ambientNodes.push(src, hp, lp, g);
      } else if (type === 'binaural_focus') {
        // Stereo 40Hz Gamma / 12Hz Alpha hybrid carrier + subtle pink bed
        const merger = ctx.createChannelMerger(2);
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        oscL.type = 'sine';
        oscR.type = 'sine';
        oscL.frequency.value = 200;
        oscR.frequency.value = 212; // 12 Hz calm Alpha focus beat

        const toneGainL = ctx.createGain();
        const toneGainR = ctx.createGain();
        toneGainL.gain.value = 0.22;
        toneGainR.gain.value = 0.22;

        oscL.connect(toneGainL);
        oscR.connect(toneGainR);
        toneGainL.connect(merger, 0, 0);
        toneGainR.connect(merger, 0, 1);
        merger.connect(master);
        oscL.start();
        oscR.start();

        // Warm low pink cushion underneath so it feels cozy
        const bed = ctx.createBufferSource();
        bed.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        bed.loop = true;
        const bedLp = ctx.createBiquadFilter();
        bedLp.type = 'lowpass';
        bedLp.frequency.value = 520;
        const bedGain = ctx.createGain();
        bedGain.gain.value = 0.28;
        bed.connect(bedLp);
        bedLp.connect(bedGain);
        bedGain.connect(master);
        bed.start();

        this.ambientNodes.push(merger, oscL, oscR, toneGainL, toneGainR, bed, bedLp, bedGain);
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
      } else if (type === 'rain' || type === 'heavy_rain' || type === 'thunder_rain') {
        // Layer 1: Steady rain body
        const rainBody = ctx.createBufferSource();
        rainBody.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        rainBody.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'heavy_rain' ? 1850 : type === 'thunder_rain' ? 1250 : 1050;
        const bodyGain = ctx.createGain();
        bodyGain.gain.value = type === 'heavy_rain' ? 0.92 : 0.72;
        rainBody.connect(lp);
        lp.connect(bodyGain);
        bodyGain.connect(master);
        rainBody.start();

        // Layer 2: Raindrop pattering
        const drops = ctx.createBufferSource();
        drops.buffer = this.createNoiseBuffer(ctx, 'white', 4);
        drops.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = type === 'heavy_rain' ? 3400 : 3100;
        bp.Q.value = 1.0;
        const dropGain = ctx.createGain();
        dropGain.gain.value = type === 'heavy_rain' ? 0.14 : 0.075;
        drops.connect(bp);
        bp.connect(dropGain);
        dropGain.connect(master);
        drops.start();

        this.ambientNodes.push(rainBody, lp, bodyGain, drops, bp, dropGain);

        if (type === 'heavy_rain') {
          // Extra deep rain roof resonance
          const roof = ctx.createBufferSource();
          roof.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
          roof.loop = true;
          const roofLp = ctx.createBiquadFilter();
          roofLp.type = 'lowpass';
          roofLp.frequency.value = 320;
          const roofGain = ctx.createGain();
          roofGain.gain.value = 0.42;
          roof.connect(roofLp);
          roofLp.connect(roofGain);
          roofGain.connect(master);
          roof.start();
          this.ambientNodes.push(roof, roofLp, roofGain);
        }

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
      } else if (type === 'ocean_waves') {
        // Rolling ocean surf with slow rhythmic wave swell LFO
        const surf = ctx.createBufferSource();
        surf.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
        surf.loop = true;
        const surfLp = ctx.createBiquadFilter();
        surfLp.type = 'lowpass';
        surfLp.frequency.value = 620;
        const surfGain = ctx.createGain();
        surfGain.gain.value = 0.55;

        const swellLfo = ctx.createOscillator();
        const swellGain = ctx.createGain();
        const swellFreqGain = ctx.createGain();
        swellLfo.type = 'sine';
        swellLfo.frequency.value = 0.11; // ~9 second ocean wave cycle
        swellGain.gain.value = 0.34;
        swellFreqGain.gain.value = 360;
        swellLfo.connect(swellGain);
        swellGain.connect(surfGain.gain);
        swellLfo.connect(swellFreqGain);
        swellFreqGain.connect(surfLp.frequency);
        swellLfo.start();

        surf.connect(surfLp);
        surfLp.connect(surfGain);
        surfGain.connect(master);
        surf.start();

        // Deep ocean undertow bed
        const deep = ctx.createBufferSource();
        deep.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
        deep.loop = true;
        const deepLp = ctx.createBiquadFilter();
        deepLp.type = 'lowpass';
        deepLp.frequency.value = 190;
        const deepGain = ctx.createGain();
        deepGain.gain.value = 0.45;
        deep.connect(deepLp);
        deepLp.connect(deepGain);
        deepGain.connect(master);
        deep.start();

        this.ambientNodes.push(surf, surfLp, surfGain, swellLfo, swellGain, swellFreqGain, deep, deepLp, deepGain);
      } else if (type === 'mountain_stream') {
        // Babbling brook with two gently modulated bandpass water layers
        const stream1 = ctx.createBufferSource();
        stream1.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        stream1.loop = true;
        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 900;
        bp1.Q.value = 1.2;
        const g1 = ctx.createGain();
        g1.gain.value = 0.55;

        const lfo1 = ctx.createOscillator();
        const lfo1G = ctx.createGain();
        lfo1.frequency.value = 0.38;
        lfo1G.gain.value = 260;
        lfo1.connect(lfo1G);
        lfo1G.connect(bp1.frequency);
        lfo1.start();

        stream1.connect(bp1);
        bp1.connect(g1);
        g1.connect(master);
        stream1.start();

        const sparkle = ctx.createBufferSource();
        sparkle.buffer = this.createNoiseBuffer(ctx, 'white', 4);
        sparkle.loop = true;
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 2600;
        bp2.Q.value = 2.0;
        const g2 = ctx.createGain();
        g2.gain.value = 0.11;
        sparkle.connect(bp2);
        bp2.connect(g2);
        g2.connect(master);
        sparkle.start();

        this.ambientNodes.push(stream1, bp1, g1, lfo1, lfo1G, sparkle, bp2, g2);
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
      } else if (type === 'cozy_cafe') {
        // Warm indoor study café murmur (filtered pink/brown layers + occasional soft cup clink)
        const room = ctx.createBufferSource();
        room.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
        room.loop = true;
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 360;
        const roomGain = ctx.createGain();
        roomGain.gain.value = 0.55;
        room.connect(roomLp);
        roomLp.connect(roomGain);
        roomGain.connect(master);
        room.start();

        const chatter = ctx.createBufferSource();
        chatter.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        chatter.loop = true;
        const chatBp = ctx.createBiquadFilter();
        chatBp.type = 'bandpass';
        chatBp.frequency.value = 720;
        chatBp.Q.value = 1.4;
        const chatGain = ctx.createGain();
        chatGain.gain.value = 0.34;

        const murmurLfo = ctx.createOscillator();
        const murmurLfoG = ctx.createGain();
        murmurLfo.frequency.value = 0.45;
        murmurLfoG.gain.value = 0.08;
        murmurLfo.connect(murmurLfoG);
        murmurLfoG.connect(chatGain.gain);
        murmurLfo.start();

        chatter.connect(chatBp);
        chatBp.connect(chatGain);
        chatGain.connect(master);
        chatter.start();
        this.ambientNodes.push(room, roomLp, roomGain, chatter, chatBp, chatGain, murmurLfo, murmurLfoG);

        // Occasional delicate ceramic cup/spoon clink
        const clinkLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientMasterGain || this.currentAmbient !== 'cozy_cafe') return;
          if (Math.random() > 0.38) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 2100 + Math.random() * 900;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.025, now + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          osc.connect(g);
          g.connect(this.ambientMasterGain);
          osc.start(now);
          osc.stop(now + 0.16);
        }, 3800);
        this.ambientTimers.push(clinkLoop);
      } else if (type === 'night_train') {
        // Continuous smooth cabin rumble + gentle rhythmic "clack-clack" rail pulse
        const cabin = ctx.createBufferSource();
        cabin.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
        cabin.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 230;
        const cabinGain = ctx.createGain();
        cabinGain.gain.value = 0.78;
        cabin.connect(lp);
        lp.connect(cabinGain);
        cabinGain.connect(master);
        cabin.start();
        this.ambientNodes.push(cabin, lp, cabinGain);

        const railBuf = this.createNoiseBuffer(ctx, 'brown', 0.25);
        const railTick = window.setInterval(() => {
          if (!this.ctx || !this.ambientMasterGain || this.currentAmbient !== 'night_train') return;
          const now = this.ctx.currentTime;
          [0, 0.22].forEach((offset, idx) => {
            if (!this.ctx || !this.ambientMasterGain) return;
            const src = this.ctx.createBufferSource();
            src.buffer = railBuf;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = idx === 0 ? 180 : 155;
            bp.Q.value = 1.6;
            const env = this.ctx.createGain();
            env.gain.setValueAtTime(0.0001, now + offset);
            env.gain.linearRampToValueAtTime(0.32, now + offset + 0.02);
            env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);
            src.connect(bp);
            bp.connect(env);
            env.connect(this.ambientMasterGain);
            src.start(now + offset);
            src.stop(now + offset + 0.16);
          });
        }, 1250);
        this.ambientTimers.push(railTick);
      } else if (type === 'fan_hum') {
        // Smooth steady room fan / air-con hum (pink noise + soft motor resonance)
        const air = ctx.createBufferSource();
        air.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
        air.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        const g = ctx.createGain();
        g.gain.value = 0.75;
        air.connect(lp);
        lp.connect(g);
        g.connect(master);
        air.start();

        const hum = ctx.createOscillator();
        hum.type = 'sine';
        hum.frequency.value = 112;
        const humG = ctx.createGain();
        humG.gain.value = 0.07;
        hum.connect(humG);
        humG.connect(master);
        hum.start();

        this.ambientNodes.push(air, lp, g, hum, humG);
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
