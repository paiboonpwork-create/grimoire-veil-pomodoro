import { customAudioStore, isCustomAmbientId, type CustomAmbientId } from './customAudioStore';
import { LofiBgmEngine, type BgmTrackId, type BuiltinBgmTrackId } from './lofiBgmEngine';

export type { BgmTrackId, BuiltinBgmTrackId };

export type BuiltinAmbientSoundId =
  // Color & Acoustic Noises (12)
  | 'white_noise'
  | 'soft_white_noise'
  | 'brown_noise'
  | 'pink_noise'
  | 'green_noise'
  | 'blue_noise'
  | 'violet_noise'
  | 'grey_noise'
  | 'deep_sub_brown'
  | 'warm_amber_noise'
  | 'celestial_shimmer'
  | 'tv_static_soft'
  // Brainwaves & Harmonic Focus (6)
  | 'binaural_focus'
  | 'gamma_40hz'
  | 'beta_16hz'
  | 'theta_6hz'
  | 'delta_2hz'
  | 'solfeggio_432'
  // Nature, Rain & Water (12)
  | 'campfire'
  | 'rain'
  | 'heavy_rain'
  | 'thunder_rain'
  | 'ocean_waves'
  | 'mountain_stream'
  | 'forest_night'
  | 'rain_on_tent'
  | 'rain_on_leaves'
  | 'waterfall_mist'
  | 'winter_blizzard'
  | 'underwater_deep'
  // Cozy Places, Vehicles & Rhythm (10)
  | 'library'
  | 'cozy_cafe'
  | 'night_train'
  | 'fan_hum'
  | 'astral'
  | 'airplane_cabin'
  | 'air_conditioner'
  | 'spaceship_bridge'
  | 'wooden_clock'
  | 'tibetan_bowl'
  | 'off';

export type AmbientSoundId = BuiltinAmbientSoundId | CustomAmbientId;

type NoiseColor = 'brown' | 'pink' | 'white' | 'blue' | 'violet';

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private lofiBgm = new LofiBgmEngine();

  // Cached seamless loop noise buffers (8s, DC-removed, equal-power crossfaded)
  private noiseCache: Partial<Record<NoiseColor, AudioBuffer>> = {};

  // Ambient soundscape state (procedural Web Audio)
  private ambientNodes: AudioNode[] = [];
  private ambientTimers: number[] = [];
  private ambientMasterGain: GainNode | null = null;
  private ambientBusInput: AudioNode | null = null;
  private currentAmbient: AmbientSoundId = 'off';
  private ambientVolume = 0.55;
  private ambientSessionId = 0;

  // Custom MP3 White Noise / Ambient HTML5 player state
  private customAmbientAudio: HTMLAudioElement | null = null;
  private customAmbientFadeRaf: number | null = null;
  private customAmbientGen = 0;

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
        this.noiseCache = {};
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

  private targetCustomAmbientVol(): number {
    return Math.max(0, Math.min(1, this.ambientVolume * 0.85));
  }

  public setVolume(vol: number) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientMasterGain && this.ctx) {
      this.ambientMasterGain.gain.setTargetAtTime(this.ambientVolume * 0.24, this.ctx.currentTime, 0.08);
    }
    if (this.customAmbientAudio && this.customAmbientFadeRaf === null) {
      this.customAmbientAudio.volume = this.targetCustomAmbientVol();
    }
  }

  public setBgmVolume(vol: number) {
    this.lofiBgm.setVolume(vol);
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public isAmbientPlaying(): boolean {
    if (this.currentAmbient === 'off') return false;
    if (this.ambientNodes.length > 0) return true;
    return this.customAmbientAudio !== null && !this.customAmbientAudio.paused;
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
  // REAL STUDIO AUDIO BGM ENGINE (14 MP3 TRACKS + CUSTOM USER MP3s)
  // =========================================================================
  public stopBgm() {
    this.lofiBgm.stop();
  }

  public startBgm(track: BgmTrackId) {
    if (track === 'off') {
      this.lofiBgm.stop();
      return;
    }
    this.lofiBgm.start(this.ctx, track);
  }

  // =========================================================================
  // POMODORO FOCUS SOUNDSCAPE & WHITE NOISE ENGINE (40 PROFILES + CUSTOM MP3s)
  // =========================================================================
  private releaseCustomAmbientElement(el: HTMLAudioElement) {
    try {
      el.pause();
      el.currentTime = 0;
      el.removeAttribute('src');
      el.load();
    } catch {
      // ignore
    }
  }

  private stopCustomAmbient() {
    this.customAmbientGen += 1;
    if (this.customAmbientFadeRaf !== null) {
      window.cancelAnimationFrame(this.customAmbientFadeRaf);
      this.customAmbientFadeRaf = null;
    }
    const prev = this.customAmbientAudio;
    this.customAmbientAudio = null;
    if (!prev) return;

    const startVol = prev.volume;
    if (startVol <= 0.005 || prev.paused) {
      this.releaseCustomAmbientElement(prev);
      return;
    }
    const startTs = performance.now();
    const durationMs = 240;
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTs) / durationMs);
      const factor = (1 - progress) * (1 - progress);
      try {
        prev.volume = Math.max(0, Math.min(1, startVol * factor));
      } catch {
        // ignore
      }
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        this.releaseCustomAmbientElement(prev);
      }
    };
    window.requestAnimationFrame(step);
  }

  private startCustomAmbient(id: CustomAmbientId) {
    const url = customAudioStore.getBlobUrl(id);
    if (!url) {
      this.currentAmbient = 'off';
      return;
    }

    const gen = ++this.customAmbientGen;
    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    this.customAmbientAudio = audio;
    this.currentAmbient = id;

    const fadeIn = () => {
      if (gen !== this.customAmbientGen || this.customAmbientAudio !== audio) return;
      const startTs = performance.now();
      const durationMs = 480;
      const tick = (now: number) => {
        if (gen !== this.customAmbientGen || this.customAmbientAudio !== audio) {
          this.customAmbientFadeRaf = null;
          return;
        }
        const progress = Math.min(1, (now - startTs) / durationMs);
        const eased = progress * progress * (3 - 2 * progress);
        try {
          audio.volume = Math.max(0, Math.min(1, this.targetCustomAmbientVol() * eased));
        } catch {
          // ignore
        }
        if (progress < 1) {
          this.customAmbientFadeRaf = window.requestAnimationFrame(tick);
        } else {
          this.customAmbientFadeRaf = null;
          try {
            audio.volume = this.targetCustomAmbientVol();
          } catch {
            // ignore
          }
        }
      };
      this.customAmbientFadeRaf = window.requestAnimationFrame(tick);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (gen !== this.customAmbientGen || this.customAmbientAudio !== audio) {
            this.releaseCustomAmbientElement(audio);
            return;
          }
          fadeIn();
        })
        .catch(() => {
          if (gen === this.customAmbientGen && this.customAmbientAudio === audio) {
            this.customAmbientAudio = null;
            this.currentAmbient = 'off';
            this.releaseCustomAmbientElement(audio);
          }
        });
    } else {
      fadeIn();
    }
  }

  public stopAmbient() {
    this.ambientSessionId += 1;
    this.stopCustomAmbient();

    for (const tid of this.ambientTimers) {
      window.clearInterval(tid);
      window.clearTimeout(tid);
    }
    this.ambientTimers = [];

    const oldNodes = this.ambientNodes;
    const oldMaster = this.ambientMasterGain;
    this.ambientNodes = [];
    this.ambientMasterGain = null;
    this.ambientBusInput = null;
    this.currentAmbient = 'off';

    if (oldNodes.length === 0) return;

    const cleanup = () => {
      for (const node of oldNodes) {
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
    };

    // Smooth 110ms fade-out prevents clicks/pops when switching or stopping noise
    if (oldMaster && this.ctx && this.ctx.state === 'running') {
      try {
        const now = this.ctx.currentTime;
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
        oldMaster.gain.linearRampToValueAtTime(0.0001, now + 0.11);
        window.setTimeout(cleanup, 145);
        return;
      } catch {
        // fallback to immediate cleanup
      }
    }
    cleanup();
  }

  /**
   * Generates a truly seamless, DC-free stereo noise buffer using equal-power
   * overlap-add crossfading across the loop boundary (0.6s fade window on an 8s loop).
   * Eliminates periodic loop thumps/clicks especially in brown & pink noise.
   */
  private getNoiseBuffer(ctx: AudioContext, kind: NoiseColor): AudioBuffer {
    const cached = this.noiseCache[kind];
    if (cached && cached.sampleRate === ctx.sampleRate) {
      return cached;
    }

    const loopSec = 8;
    const fadeSec = 0.6;
    const loopLen = Math.floor(ctx.sampleRate * loopSec);
    const fadeLen = Math.floor(ctx.sampleRate * fadeSec);
    const totalLen = loopLen + fadeLen;
    const buffer = ctx.createBuffer(2, loopLen, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const raw = new Float32Array(totalLen);

      if (kind === 'white') {
        for (let i = 0; i < totalLen; i++) {
          raw[i] = Math.random() * 2 - 1;
        }
      } else if (kind === 'brown') {
        // Warmup 2000 samples so initial value is in steady state
        let lastOut = 0;
        for (let w = 0; w < 2000; w++) {
          lastOut = (lastOut + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        }
        for (let i = 0; i < totalLen; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          raw[i] = Math.max(-1, Math.min(1, lastOut * 3.1));
        }
      } else if (kind === 'violet') {
        let prev = 0;
        for (let i = 0; i < totalLen; i++) {
          const white = Math.random() * 2 - 1;
          raw[i] = (white - prev) * 0.42;
          prev = white;
        }
      } else if (kind === 'blue') {
        let prev = 0;
        for (let i = 0; i < totalLen; i++) {
          const white = Math.random() * 2 - 1;
          raw[i] = (white - 0.55 * prev) * 0.5;
          prev = white;
        }
      } else {
        // Paul Kellet refined pink noise (-3 dB/octave) with warmup
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = -1000; i < totalLen; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          const out = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
          if (i >= 0) raw[i] = out;
        }
      }

      // Remove DC offset so looping never shifts baseline
      let sum = 0;
      for (let i = 0; i < totalLen; i++) sum += raw[i];
      const mean = sum / totalLen;
      for (let i = 0; i < totalLen; i++) raw[i] -= mean;

      // Equal-power crossfade tail into head for click-free infinite looping
      const dest = buffer.getChannelData(ch);
      for (let i = 0; i < loopLen; i++) {
        dest[i] = raw[i];
      }
      for (let i = 0; i < fadeLen; i++) {
        const t = i / fadeLen;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        dest[i] = raw[i] * fadeIn + raw[loopLen + i] * fadeOut;
      }
    }

    this.noiseCache[kind] = buffer;
    return buffer;
  }

  private createLoopSource(ctx: AudioContext, kind: NoiseColor, offsetSec = 0): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx, kind);
    src.loop = true;
    const startOffset = offsetSec > 0 ? offsetSec % src.buffer.duration : Math.random() * 2;
    src.start(ctx.currentTime, startOffset);
    this.ambientNodes.push(src);
    return src;
  }

  private buildBinauralLayer(
    ctx: AudioContext,
    bus: AudioNode,
    leftHz: number,
    beatHz: number,
    toneLevel: number,
    bedKind: NoiseColor,
    bedCutoff: number,
    bedLevel: number
  ) {
    const merger = ctx.createChannelMerger(2);
    const oscL = ctx.createOscillator();
    const oscR = ctx.createOscillator();
    oscL.type = 'sine';
    oscR.type = 'sine';
    oscL.frequency.value = leftHz;
    oscR.frequency.value = leftHz + beatHz;

    const gainL = ctx.createGain();
    const gainR = ctx.createGain();
    gainL.gain.value = toneLevel;
    gainR.gain.value = toneLevel;

    oscL.connect(gainL);
    oscR.connect(gainR);
    gainL.connect(merger, 0, 0);
    gainR.connect(merger, 0, 1);
    merger.connect(bus);
    oscL.start();
    oscR.start();

    const bed = this.createLoopSource(ctx, bedKind);
    const bedLp = ctx.createBiquadFilter();
    bedLp.type = 'lowpass';
    bedLp.frequency.value = bedCutoff;
    const bedGain = ctx.createGain();
    bedGain.gain.value = bedLevel;
    bed.connect(bedLp);
    bedLp.connect(bedGain);
    bedGain.connect(bus);

    this.ambientNodes.push(merger, oscL, oscR, gainL, gainR, bedLp, bedGain);
  }

  public startAmbient(type: AmbientSoundId) {
    this.stopAmbient();
    this.currentAmbient = type;
    if (type === 'off') return;

    if (isCustomAmbientId(type)) {
      this.startCustomAmbient(type);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const sessionId = this.ambientSessionId;

    try {
      // Master gain with smooth fade-in
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, this.ambientVolume * 0.24), ctx.currentTime + 0.55);
      master.connect(ctx.destination);

      // Transparent safety soft-limiter so bursts (thunder, fire crackle, bowls) never clip
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 18;
      limiter.ratio.value = 3;
      limiter.attack.value = 0.015;
      limiter.release.value = 0.25;
      limiter.connect(master);

      this.ambientMasterGain = master;
      this.ambientBusInput = limiter;
      this.ambientNodes.push(master, limiter);

      const bus = limiter;

      // =====================================================================
      // CATEGORY 1: WHITE NOISE & COLOR NOISES (12)
      // =====================================================================
      if (type === 'white_noise') {
        const src = this.createLoopSource(ctx, 'white');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5400;
        const g = ctx.createGain();
        g.gain.value = 0.34;
        src.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(lp, g);
      } else if (type === 'soft_white_noise') {
        const src = this.createLoopSource(ctx, 'white');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 130;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2050;
        const g = ctx.createGain();
        g.gain.value = 0.44;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, lp, g);
      } else if (type === 'brown_noise') {
        const src = this.createLoopSource(ctx, 'brown');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 290;
        const g = ctx.createGain();
        g.gain.value = 0.85;
        src.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(lp, g);
      } else if (type === 'pink_noise') {
        const src = this.createLoopSource(ctx, 'pink');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1450;
        const g = ctx.createGain();
        g.gain.value = 0.68;
        src.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(lp, g);
      } else if (type === 'green_noise') {
        // Nature mid-frequency spectrum centered around 500 Hz
        const src = this.createLoopSource(ctx, 'pink');
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 500;
        bp.Q.value = 0.8;
        const g = ctx.createGain();
        g.gain.value = 0.82;
        src.connect(bp);
        bp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(bp, g);
      } else if (type === 'blue_noise') {
        // Crisp airy upper-mid noise, gently rolled off above 4.4kHz to prevent ear fatigue
        const src = this.createLoopSource(ctx, 'blue');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 620;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4400;
        const g = ctx.createGain();
        g.gain.value = 0.28;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, lp, g);
      } else if (type === 'violet_noise') {
        // Fine high-detail speech-masking noise with smooth top cap so it stays silk-crisp
        const src = this.createLoopSource(ctx, 'violet');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1100;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4800;
        const g = ctx.createGain();
        g.gain.value = 0.24;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, lp, g);
      } else if (type === 'grey_noise') {
        // Psychoacoustic equal-loudness curve (dips harsh 2.2kHz ear-sensitivity peak)
        const src = this.createLoopSource(ctx, 'pink');
        const lowShelf = ctx.createBiquadFilter();
        lowShelf.type = 'lowshelf';
        lowShelf.frequency.value = 180;
        lowShelf.gain.value = 4.5;
        const midDip = ctx.createBiquadFilter();
        midDip.type = 'peaking';
        midDip.frequency.value = 2300;
        midDip.Q.value = 0.9;
        midDip.gain.value = -7.5;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4800;
        const g = ctx.createGain();
        g.gain.value = 0.62;
        src.connect(lowShelf);
        lowShelf.connect(midDip);
        midDip.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(lowShelf, midDip, lp, g);
      } else if (type === 'deep_sub_brown') {
        // Ultra-deep 130Hz rolled-off warm rumble for ADHD calm & total distraction blocking
        const src = this.createLoopSource(ctx, 'brown');
        const lp1 = ctx.createBiquadFilter();
        lp1.type = 'lowpass';
        lp1.frequency.value = 135;
        lp1.Q.value = 0.6;
        const lp2 = ctx.createBiquadFilter();
        lp2.type = 'lowpass';
        lp2.frequency.value = 165;
        const g = ctx.createGain();
        g.gain.value = 1.05;
        src.connect(lp1);
        lp1.connect(lp2);
        lp2.connect(g);
        g.connect(bus);
        this.ambientNodes.push(lp1, lp2, g);
      } else if (type === 'warm_amber_noise') {
        // Golden caramel midrange cushion (220–950Hz) — warmer than pink, brighter than brown
        const src = this.createLoopSource(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 95;
        const peak = ctx.createBiquadFilter();
        peak.type = 'peaking';
        peak.frequency.value = 380;
        peak.Q.value = 0.9;
        peak.gain.value = 5.5;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1050;
        const g = ctx.createGain();
        g.gain.value = 0.64;
        src.connect(hp);
        hp.connect(peak);
        peak.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, peak, lp, g);
      } else if (type === 'celestial_shimmer') {
        // Silky airy pearl noise with gentle slow breathing sweep
        const src = this.createLoopSource(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 850;
        const bp = ctx.createBiquadFilter();
        bp.type = 'peaking';
        bp.frequency.value = 1750;
        bp.Q.value = 1.1;
        bp.gain.value = 4;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3400;
        const g = ctx.createGain();
        g.gain.value = 0.56;

        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = 0.08;
        lfoG.gain.value = 320;
        lfo.connect(lfoG);
        lfoG.connect(bp.frequency);
        lfo.start();

        src.connect(hp);
        hp.connect(bp);
        bp.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, bp, lp, g, lfo, lfoG);
      } else if (type === 'tv_static_soft') {
        // Warm nostalgic analog radio/TV haze with gentle vintage band contour
        const src = this.createLoopSource(ctx, 'white');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 310;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2600;
        const notch = ctx.createBiquadFilter();
        notch.type = 'peaking';
        notch.frequency.value = 1150;
        notch.Q.value = 1.2;
        notch.gain.value = 3.5;
        const g = ctx.createGain();
        g.gain.value = 0.34;
        src.connect(hp);
        hp.connect(notch);
        notch.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, notch, lp, g);
      }

      // =====================================================================
      // CATEGORY 2: BRAINWAVES & HARMONIC FOCUS (6)
      // =====================================================================
      else if (type === 'binaural_focus') {
        // 12 Hz Alpha calm focus (180Hz L / 192Hz R) + velvety pink bed
        this.buildBinauralLayer(ctx, bus, 180, 12, 0.2, 'pink', 480, 0.32);
      } else if (type === 'gamma_40hz') {
        // 40 Hz Gamma peak memory & analytical problem solving (220Hz L / 260Hz R)
        this.buildBinauralLayer(ctx, bus, 220, 40, 0.17, 'pink', 620, 0.3);
      } else if (type === 'beta_16hz') {
        // 16 Hz Low-Beta active reading & alertness (232Hz L / 248Hz R)
        this.buildBinauralLayer(ctx, bus, 232, 16, 0.17, 'pink', 820, 0.28);
      } else if (type === 'theta_6hz') {
        // 6 Hz Theta deep creative flow & relaxed writing (154Hz L / 160Hz R)
        this.buildBinauralLayer(ctx, bus, 154, 6, 0.21, 'brown', 340, 0.36);
      } else if (type === 'delta_2hz') {
        // 2.5 Hz Delta ultra-calm anxiety relief (128Hz L / 130.5Hz R)
        this.buildBinauralLayer(ctx, bus, 128, 2.5, 0.22, 'brown', 220, 0.44);
      } else if (type === 'solfeggio_432') {
        // Warm pure 432Hz harmonic drone (216Hz, 432Hz, 648Hz) with gentle internal breathing
        const padGain = ctx.createGain();
        padGain.gain.value = 0.65;
        const padLp = ctx.createBiquadFilter();
        padLp.type = 'lowpass';
        padLp.frequency.value = 920;
        padGain.connect(padLp);
        padLp.connect(bus);

        const breath = ctx.createOscillator();
        const breathG = ctx.createGain();
        breath.frequency.value = 0.1;
        breathG.gain.value = 0.12;
        breath.connect(breathG);
        breathG.connect(padGain.gain);
        breath.start();

        const partials: [number, number][] = [
          [216, 0.22],
          [432, 0.14],
          [432.6, 0.08],
          [648, 0.045],
        ];
        partials.forEach(([freq, lvl]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.value = lvl;
          osc.connect(g);
          g.connect(padGain);
          osc.start();
          this.ambientNodes.push(osc, g);
        });

        const air = this.createLoopSource(ctx, 'pink');
        const airLp = ctx.createBiquadFilter();
        airLp.type = 'lowpass';
        airLp.frequency.value = 380;
        const airG = ctx.createGain();
        airG.gain.value = 0.22;
        air.connect(airLp);
        airLp.connect(airG);
        airG.connect(bus);

        this.ambientNodes.push(padGain, padLp, breath, breathG, airLp, airG);
      }

      // =====================================================================
      // CATEGORY 3: NATURE, RAIN & WATER (12)
      // =====================================================================
      else if (type === 'campfire') {
        const rumble = this.createLoopSource(ctx, 'brown');
        const rumbleLp = ctx.createBiquadFilter();
        rumbleLp.type = 'lowpass';
        rumbleLp.frequency.value = 175;
        const rumbleGain = ctx.createGain();
        rumbleGain.gain.value = 0.85;

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.52;
        lfoGain.gain.value = 0.14;
        lfo.connect(lfoGain);
        lfoGain.connect(rumbleGain.gain);
        lfo.start();

        rumble.connect(rumbleLp);
        rumbleLp.connect(rumbleGain);
        rumbleGain.connect(bus);

        const hiss = this.createLoopSource(ctx, 'pink', 3.1);
        const hissBp = ctx.createBiquadFilter();
        hissBp.type = 'bandpass';
        hissBp.frequency.value = 780;
        hissBp.Q.value = 0.85;
        const hissGain = ctx.createGain();
        hissGain.gain.value = 0.22;
        hiss.connect(hissBp);
        hissBp.connect(hissGain);
        hissGain.connect(bus);

        this.ambientNodes.push(rumbleLp, rumbleGain, lfo, lfoGain, hissBp, hissGain);

        // Organic wood crackle pops with lookahead (never starts in the past)
        const crackleBuf = this.getNoiseBuffer(ctx, 'white');
        const crackleInterval = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.52) return;
          const now = this.ctx.currentTime + 0.03;
          const pop = this.ctx.createBufferSource();
          pop.buffer = crackleBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1350 + Math.random() * 2100;
          bp.Q.value = 2.4;
          const env = this.ctx.createGain();
          const peak = 0.14 + Math.random() * 0.24;
          const dur = 0.014 + Math.random() * 0.028;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(peak, now + 0.004);
          env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          pop.connect(bp);
          bp.connect(env);
          env.connect(this.ambientBusInput);
          pop.start(now, Math.random() * 6, dur + 0.015);
        }, 210);
        this.ambientTimers.push(crackleInterval);
      } else if (type === 'rain' || type === 'heavy_rain' || type === 'thunder_rain') {
        const rainBody = this.createLoopSource(ctx, 'pink');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'heavy_rain' ? 1750 : type === 'thunder_rain' ? 1200 : 1020;
        const bodyGain = ctx.createGain();
        bodyGain.gain.value = type === 'heavy_rain' ? 0.8 : 0.68;
        rainBody.connect(lp);
        lp.connect(bodyGain);
        bodyGain.connect(bus);

        const drops = this.createLoopSource(ctx, 'white', 2.7);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = type === 'heavy_rain' ? 3100 : 2850;
        bp.Q.value = 1.05;
        const dropGain = ctx.createGain();
        dropGain.gain.value = type === 'heavy_rain' ? 0.11 : 0.062;
        drops.connect(bp);
        bp.connect(dropGain);
        dropGain.connect(bus);

        this.ambientNodes.push(lp, bodyGain, bp, dropGain);

        if (type === 'heavy_rain') {
          const roof = this.createLoopSource(ctx, 'brown', 1.5);
          const roofLp = ctx.createBiquadFilter();
          roofLp.type = 'lowpass';
          roofLp.frequency.value = 300;
          const roofGain = ctx.createGain();
          roofGain.gain.value = 0.38;
          roof.connect(roofLp);
          roofLp.connect(roofGain);
          roofGain.connect(bus);
          this.ambientNodes.push(roofLp, roofGain);
        }

        if (type === 'thunder_rain') {
          const thunderBuf = this.getNoiseBuffer(ctx, 'brown');
          const triggerThunder = () => {
            if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
            const now = this.ctx.currentTime + 0.04;
            const th = this.ctx.createBufferSource();
            th.buffer = thunderBuf;
            const thLp = this.ctx.createBiquadFilter();
            thLp.type = 'lowpass';
            thLp.frequency.setValueAtTime(125, now);
            thLp.frequency.exponentialRampToValueAtTime(44, now + 3.8);
            const thGain = this.ctx.createGain();
            thGain.gain.setValueAtTime(0.0001, now);
            thGain.gain.linearRampToValueAtTime(0.75, now + 0.55);
            thGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.1);

            th.connect(thLp);
            thLp.connect(thGain);
            thGain.connect(this.ambientBusInput);
            th.start(now, Math.random() * 3, 4.3);
          };

          const firstTimeout = window.setTimeout(triggerThunder, 3200);
          const thunderLoop = window.setInterval(() => {
            if (Math.random() < 0.72) triggerThunder();
          }, 13500);
          this.ambientTimers.push(firstTimeout, thunderLoop);
        }
      } else if (type === 'ocean_waves') {
        // Organic dual-LFO ocean surf (non-repetitive wave cadence)
        const surf = this.createLoopSource(ctx, 'pink');
        const surfLp = ctx.createBiquadFilter();
        surfLp.type = 'lowpass';
        surfLp.frequency.value = 600;
        const surfGain = ctx.createGain();
        surfGain.gain.value = 0.52;

        const swell1 = ctx.createOscillator();
        const swell1Gain = ctx.createGain();
        const swell1Freq = ctx.createGain();
        swell1.frequency.value = 0.095;
        swell1Gain.gain.value = 0.24;
        swell1Freq.gain.value = 280;
        swell1.connect(swell1Gain);
        swell1Gain.connect(surfGain.gain);
        swell1.connect(swell1Freq);
        swell1Freq.connect(surfLp.frequency);
        swell1.start();

        const swell2 = ctx.createOscillator();
        const swell2Gain = ctx.createGain();
        swell2.frequency.value = 0.061;
        swell2Gain.gain.value = 0.11;
        swell2.connect(swell2Gain);
        swell2Gain.connect(surfGain.gain);
        swell2.start();

        surf.connect(surfLp);
        surfLp.connect(surfGain);
        surfGain.connect(bus);

        const deep = this.createLoopSource(ctx, 'brown', 2.4);
        const deepLp = ctx.createBiquadFilter();
        deepLp.type = 'lowpass';
        deepLp.frequency.value = 185;
        const deepGain = ctx.createGain();
        deepGain.gain.value = 0.42;
        deep.connect(deepLp);
        deepLp.connect(deepGain);
        deepGain.connect(bus);

        this.ambientNodes.push(
          surfLp, surfGain, swell1, swell1Gain, swell1Freq, swell2, swell2Gain, deepLp, deepGain
        );
      } else if (type === 'mountain_stream') {
        const stream1 = this.createLoopSource(ctx, 'pink');
        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 880;
        bp1.Q.value = 1.15;
        const g1 = ctx.createGain();
        g1.gain.value = 0.56;

        const lfo1 = ctx.createOscillator();
        const lfo1G = ctx.createGain();
        lfo1.frequency.value = 0.34;
        lfo1G.gain.value = 240;
        lfo1.connect(lfo1G);
        lfo1G.connect(bp1.frequency);
        lfo1.start();

        stream1.connect(bp1);
        bp1.connect(g1);
        g1.connect(bus);

        const sparkle = this.createLoopSource(ctx, 'white', 4.2);
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 2450;
        bp2.Q.value = 1.9;
        const g2 = ctx.createGain();
        g2.gain.value = 0.095;
        sparkle.connect(bp2);
        bp2.connect(g2);
        g2.connect(bus);

        this.ambientNodes.push(bp1, g1, lfo1, lfo1G, bp2, g2);
      } else if (type === 'forest_night') {
        // Sweeping forest wind + realistic distant cricket trills (no electronic beeps)
        const wind = this.createLoopSource(ctx, 'pink');
        const windBp = ctx.createBiquadFilter();
        windBp.type = 'bandpass';
        windBp.frequency.value = 420;
        windBp.Q.value = 1.4;
        const windGain = ctx.createGain();
        windGain.gain.value = 0.5;

        const windLfo = ctx.createOscillator();
        const windLfoGain = ctx.createGain();
        windLfo.frequency.value = 0.1;
        windLfoGain.gain.value = 175;
        windLfo.connect(windLfoGain);
        windLfoGain.connect(windBp.frequency);
        windLfo.start();

        wind.connect(windBp);
        windBp.connect(windGain);
        windGain.connect(bus);
        this.ambientNodes.push(windBp, windGain, windLfo, windLfoGain);

        // Realistic distant cricket 3-pulse AM trill
        const nightLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.55) return;
          const baseTime = this.ctx.currentTime + 0.04;
          const baseFreq = 4050 + Math.random() * 220;
          const pulses = 3 + (Math.random() > 0.5 ? 1 : 0);
          for (let p = 0; p < pulses; p++) {
            const t = baseTime + p * 0.055;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq, t);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.0085, t + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
            osc.connect(g);
            g.connect(this.ambientBusInput);
            osc.start(t);
            osc.stop(t + 0.048);
          }
        }, 1450);
        this.ambientTimers.push(nightLoop);
      } else if (type === 'rain_on_tent') {
        // Hollow cozy canvas tent resonance + tight raindrop drum patter
        const enclosed = this.createLoopSource(ctx, 'brown');
        const encLp = ctx.createBiquadFilter();
        encLp.type = 'lowpass';
        encLp.frequency.value = 210;
        const encG = ctx.createGain();
        encG.gain.value = 0.45;
        enclosed.connect(encLp);
        encLp.connect(encG);
        encG.connect(bus);

        const canvas = this.createLoopSource(ctx, 'pink', 1.8);
        const canvasBp = ctx.createBiquadFilter();
        canvasBp.type = 'bandpass';
        canvasBp.frequency.value = 640;
        canvasBp.Q.value = 1.55;
        const canvasG = ctx.createGain();
        canvasG.gain.value = 0.62;
        canvas.connect(canvasBp);
        canvasBp.connect(canvasG);
        canvasG.connect(bus);

        const patter = this.createLoopSource(ctx, 'white', 4.1);
        const patBp = ctx.createBiquadFilter();
        patBp.type = 'bandpass';
        patBp.frequency.value = 1780;
        patBp.Q.value = 1.8;
        const patG = ctx.createGain();
        patG.gain.value = 0.14;
        patter.connect(patBp);
        patBp.connect(patG);
        patG.connect(bus);

        this.ambientNodes.push(encLp, encG, canvasBp, canvasG, patBp, patG);
      } else if (type === 'rain_on_leaves') {
        // Delicate fresh forest drizzle + organic soft leaf droplet ticks
        const drizzle = this.createLoopSource(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 340;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2250;
        const g = ctx.createGain();
        g.gain.value = 0.42;
        drizzle.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(hp, lp, g);

        const dropBuf = this.getNoiseBuffer(ctx, 'pink');
        const leafDrops = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.72) return;
          const now = this.ctx.currentTime + 0.03;
          const src = this.ctx.createBufferSource();
          src.buffer = dropBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1200 + Math.random() * 2000;
          bp.Q.value = 2.6;
          const env = this.ctx.createGain();
          const peak = 0.12 + Math.random() * 0.18;
          const dur = 0.025 + Math.random() * 0.04;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(peak, now + 0.005);
          env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          src.connect(bp);
          bp.connect(env);
          env.connect(this.ambientBusInput);
          src.start(now, Math.random() * 6, dur + 0.01);
        }, 230);
        this.ambientTimers.push(leafDrops);
      } else if (type === 'waterfall_mist') {
        // Full-spectrum powerful waterfall wall (deep roar + lush mid cascade + airy mist)
        const roar = this.createLoopSource(ctx, 'brown');
        const roarLp = ctx.createBiquadFilter();
        roarLp.type = 'lowpass';
        roarLp.frequency.value = 210;
        const roarG = ctx.createGain();
        roarG.gain.value = 0.72;
        roar.connect(roarLp);
        roarLp.connect(roarG);
        roarG.connect(bus);

        const cascade = this.createLoopSource(ctx, 'pink', 3.4);
        const casBp = ctx.createBiquadFilter();
        casBp.type = 'bandpass';
        casBp.frequency.value = 760;
        casBp.Q.value = 0.65;
        const casG = ctx.createGain();
        casG.gain.value = 0.56;
        cascade.connect(casBp);
        casBp.connect(casG);
        casG.connect(bus);

        const mist = this.createLoopSource(ctx, 'white', 5.2);
        const mistBp = ctx.createBiquadFilter();
        mistBp.type = 'bandpass';
        mistBp.frequency.value = 2500;
        mistBp.Q.value = 0.9;
        const mistG = ctx.createGain();
        mistG.gain.value = 0.13;
        mist.connect(mistBp);
        mistBp.connect(mistG);
        mistG.connect(bus);

        this.ambientNodes.push(roarLp, roarG, casBp, casG, mistBp, mistG);
      } else if (type === 'winter_blizzard') {
        // Cozy muffled winter storm outside a warm cabin (dual sweeping howling wind bands)
        const cabin = this.createLoopSource(ctx, 'brown');
        const cabLp = ctx.createBiquadFilter();
        cabLp.type = 'lowpass';
        cabLp.frequency.value = 220;
        const cabG = ctx.createGain();
        cabG.gain.value = 0.55;
        cabin.connect(cabLp);
        cabLp.connect(cabG);
        cabG.connect(bus);

        const howl1 = this.createLoopSource(ctx, 'pink', 1.2);
        const h1Bp = ctx.createBiquadFilter();
        h1Bp.type = 'bandpass';
        h1Bp.frequency.value = 360;
        h1Bp.Q.value = 3.2;
        const h1G = ctx.createGain();
        h1G.gain.value = 0.42;
        const h1Lfo = ctx.createOscillator();
        const h1LfoG = ctx.createGain();
        h1Lfo.frequency.value = 0.085;
        h1LfoG.gain.value = 135;
        h1Lfo.connect(h1LfoG);
        h1LfoG.connect(h1Bp.frequency);
        h1Lfo.start();
        howl1.connect(h1Bp);
        h1Bp.connect(h1G);
        h1G.connect(bus);

        const howl2 = this.createLoopSource(ctx, 'pink', 4.7);
        const h2Bp = ctx.createBiquadFilter();
        h2Bp.type = 'bandpass';
        h2Bp.frequency.value = 780;
        h2Bp.Q.value = 4.0;
        const h2G = ctx.createGain();
        h2G.gain.value = 0.16;
        const h2Lfo = ctx.createOscillator();
        const h2LfoG = ctx.createGain();
        h2Lfo.frequency.value = 0.055;
        h2LfoG.gain.value = 210;
        h2Lfo.connect(h2LfoG);
        h2LfoG.connect(h2Bp.frequency);
        h2Lfo.start();
        howl2.connect(h2Bp);
        h2Bp.connect(h2G);
        h2G.connect(bus);

        this.ambientNodes.push(cabLp, cabG, h1Bp, h1G, h1Lfo, h1LfoG, h2Bp, h2G, h2Lfo, h2LfoG);
      } else if (type === 'underwater_deep') {
        // Ultra-serene submerged ocean hush + slow pressure current + rare gentle bubbles
        const sub = this.createLoopSource(ctx, 'brown');
        const subLp = ctx.createBiquadFilter();
        subLp.type = 'lowpass';
        subLp.frequency.value = 240;
        subLp.Q.value = 1.1;
        const subG = ctx.createGain();
        subG.gain.value = 0.85;

        const currLfo = ctx.createOscillator();
        const currLfoG = ctx.createGain();
        currLfo.frequency.value = 0.075;
        currLfoG.gain.value = 75;
        currLfo.connect(currLfoG);
        currLfoG.connect(subLp.frequency);
        currLfo.start();

        sub.connect(subLp);
        subLp.connect(subG);
        subG.connect(bus);
        this.ambientNodes.push(subLp, subG, currLfo, currLfoG);

        // Occasional ultra-soft rising water bubble plops
        const bubbleLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.42) return;
          const now = this.ctx.currentTime + 0.04;
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          const startF = 240 + Math.random() * 140;
          osc.frequency.setValueAtTime(startF, now);
          osc.frequency.exponentialRampToValueAtTime(startF * 1.9, now + 0.14);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.032, now + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          osc.connect(g);
          g.connect(this.ambientBusInput);
          osc.start(now);
          osc.stop(now + 0.18);
        }, 2200);
        this.ambientTimers.push(bubbleLoop);
      }

      // =====================================================================
      // CATEGORY 4: COZY PLACES, VEHICLES & RHYTHM (10)
      // =====================================================================
      else if (type === 'library') {
        // Warm quiet study hall air + subtle occasional paper page-turn rustle
        const air = this.createLoopSource(ctx, 'brown');
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 390;
        bp.Q.value = 0.65;
        const g = ctx.createGain();
        g.gain.value = 0.42;
        air.connect(bp);
        bp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(bp, g);

        const pageBuf = this.getNoiseBuffer(ctx, 'pink');
        const pageLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.5) return;
          const now = this.ctx.currentTime + 0.04;
          const src = this.ctx.createBufferSource();
          src.buffer = pageBuf;
          const pBp = ctx.createBiquadFilter();
          pBp.type = 'bandpass';
          pBp.frequency.value = 1850;
          pBp.Q.value = 1.2;
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.075, now + 0.09);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          src.connect(pBp);
          pBp.connect(env);
          env.connect(this.ambientBusInput);
          src.start(now, Math.random() * 5, 0.38);
        }, 5600);
        this.ambientTimers.push(pageLoop);
      } else if (type === 'cozy_cafe') {
        const room = this.createLoopSource(ctx, 'brown');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 340;
        const roomGain = ctx.createGain();
        roomGain.gain.value = 0.52;
        room.connect(roomLp);
        roomLp.connect(roomGain);
        roomGain.connect(bus);

        const chatter = this.createLoopSource(ctx, 'pink', 2.2);
        const chatBp = ctx.createBiquadFilter();
        chatBp.type = 'bandpass';
        chatBp.frequency.value = 690;
        chatBp.Q.value = 1.35;
        const chatGain = ctx.createGain();
        chatGain.gain.value = 0.34;

        const murmurLfo = ctx.createOscillator();
        const murmurLfoG = ctx.createGain();
        murmurLfo.frequency.value = 0.38;
        murmurLfoG.gain.value = 0.07;
        murmurLfo.connect(murmurLfoG);
        murmurLfoG.connect(chatGain.gain);
        murmurLfo.start();

        chatter.connect(chatBp);
        chatBp.connect(chatGain);
        chatGain.connect(bus);
        this.ambientNodes.push(roomLp, roomGain, chatBp, chatGain, murmurLfo, murmurLfoG);

        // Realistic delicate dual-partial ceramic cup clink (never sounds like a beep)
        const clinkLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.36) return;
          const now = this.ctx.currentTime + 0.04;
          const f1 = 2350 + Math.random() * 450;
          [
            [f1, 0.016, 0.045],
            [f1 * 1.58, 0.01, 0.028],
          ].forEach(([freq, peak, dur]) => {
            if (!this.ctx || !this.ambientBusInput) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(peak, now + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(g);
            g.connect(this.ambientBusInput);
            osc.start(now);
            osc.stop(now + dur + 0.01);
          });
        }, 4200);
        this.ambientTimers.push(clinkLoop);
      } else if (type === 'night_train') {
        const cabin = this.createLoopSource(ctx, 'brown');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 220;
        const cabinGain = ctx.createGain();
        cabinGain.gain.value = 0.74;
        cabin.connect(lp);
        lp.connect(cabinGain);
        cabinGain.connect(bus);
        this.ambientNodes.push(lp, cabinGain);

        const railBuf = this.getNoiseBuffer(ctx, 'brown');
        const railTick = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.04;
          [0, 0.22].forEach((offset, idx) => {
            if (!this.ctx || !this.ambientBusInput) return;
            const src = this.ctx.createBufferSource();
            src.buffer = railBuf;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = idx === 0 ? 175 : 148;
            bp.Q.value = 1.5;
            const env = this.ctx.createGain();
            env.gain.setValueAtTime(0.0001, now + offset);
            env.gain.linearRampToValueAtTime(0.28, now + offset + 0.02);
            env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);
            src.connect(bp);
            bp.connect(env);
            env.connect(this.ambientBusInput);
            src.start(now + offset, Math.random() * 5, 0.18);
          });
        }, 1250);
        this.ambientTimers.push(railTick);
      } else if (type === 'fan_hum') {
        const air = this.createLoopSource(ctx, 'pink');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 440;
        const g = ctx.createGain();
        g.gain.value = 0.7;
        air.connect(lp);
        lp.connect(g);
        g.connect(bus);

        const hum = ctx.createOscillator();
        hum.type = 'sine';
        hum.frequency.value = 108;
        const humG = ctx.createGain();
        humG.gain.value = 0.055;
        hum.connect(humG);
        humG.connect(bus);
        hum.start();

        this.ambientNodes.push(lp, g, hum, humG);
      } else if (type === 'astral') {
        // Fixed: internal padGain (never overwrites master.gain) + warm lowpass filter
        const padGain = ctx.createGain();
        padGain.gain.value = 0.72;
        const padLp = ctx.createBiquadFilter();
        padLp.type = 'lowpass';
        padLp.frequency.value = 820;
        padGain.connect(padLp);
        padLp.connect(bus);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.11;
        lfoGain.gain.value = 0.12;
        lfo.connect(lfoGain);
        lfoGain.connect(padGain.gain);
        lfo.start();

        const freqs: [number, number][] = [
          [110, 0.28],
          [164.81, 0.13],
          [220, 0.08],
          [329.63, 0.04],
        ];
        freqs.forEach(([f, lvl]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = lvl;
          osc.connect(g);
          g.connect(padGain);
          osc.start();
          this.ambientNodes.push(osc, g);
        });

        this.ambientNodes.push(padGain, padLp, lfo, lfoGain);
      } else if (type === 'airplane_cabin') {
        // Iconic pressurized jetliner cruise hum + smooth cabin air vent + soft turbine harmonics
        const fuselage = this.createLoopSource(ctx, 'brown');
        const fusLp = ctx.createBiquadFilter();
        fusLp.type = 'lowpass';
        fusLp.frequency.value = 235;
        const fusG = ctx.createGain();
        fusG.gain.value = 0.78;
        fuselage.connect(fusLp);
        fusLp.connect(fusG);
        fusG.connect(bus);

        const vent = this.createLoopSource(ctx, 'pink', 3.5);
        const ventBp = ctx.createBiquadFilter();
        ventBp.type = 'bandpass';
        ventBp.frequency.value = 460;
        ventBp.Q.value = 0.9;
        const ventG = ctx.createGain();
        ventG.gain.value = 0.36;
        vent.connect(ventBp);
        ventBp.connect(ventG);
        ventG.connect(bus);

        [142, 213].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.value = i === 0 ? 0.045 : 0.02;
          osc.connect(g);
          g.connect(bus);
          osc.start();
          this.ambientNodes.push(osc, g);
        });

        this.ambientNodes.push(fusLp, fusG, ventBp, ventG);
      } else if (type === 'air_conditioner') {
        // Clean, cool steady office/bedroom A/C breeze + subtle 60Hz compressor warmth
        const breeze = this.createLoopSource(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 180;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1180;
        const g = ctx.createGain();
        g.gain.value = 0.56;
        breeze.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);

        const comp = ctx.createOscillator();
        comp.type = 'sine';
        comp.frequency.value = 60;
        const compG = ctx.createGain();
        compG.gain.value = 0.045;
        comp.connect(compG);
        compG.connect(bus);
        comp.start();

        this.ambientNodes.push(hp, lp, g, comp, compG);
      } else if (type === 'spaceship_bridge') {
        // Deep sci-fi starship warp-core hum + subtle bridge life-support air
        const hull = this.createLoopSource(ctx, 'brown');
        const hullLp = ctx.createBiquadFilter();
        hullLp.type = 'lowpass';
        hullLp.frequency.value = 165;
        const hullG = ctx.createGain();
        hullG.gain.value = 0.72;
        hull.connect(hullLp);
        hullLp.connect(hullG);
        hullG.connect(bus);

        const coreGain = ctx.createGain();
        coreGain.gain.value = 0.55;
        coreGain.connect(bus);

        const pulse = ctx.createOscillator();
        const pulseG = ctx.createGain();
        pulse.frequency.value = 0.16;
        pulseG.gain.value = 0.08;
        pulse.connect(pulseG);
        pulseG.connect(coreGain.gain);
        pulse.start();

        [
          [68, 0.2],
          [136.4, 0.09],
          [204, 0.035],
        ].forEach(([f, lvl]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = lvl;
          osc.connect(g);
          g.connect(coreGain);
          osc.start();
          this.ambientNodes.push(osc, g);
        });

        const air = this.createLoopSource(ctx, 'pink', 2.8);
        const airBp = ctx.createBiquadFilter();
        airBp.type = 'bandpass';
        airBp.frequency.value = 920;
        airBp.Q.value = 1.6;
        const airG = ctx.createGain();
        airG.gain.value = 0.14;
        air.connect(airBp);
        airBp.connect(airG);
        airG.connect(bus);

        this.ambientNodes.push(hullLp, hullG, coreGain, pulse, pulseG, airBp, airG);
      } else if (type === 'wooden_clock') {
        // Warm quiet study room air + soft damped wooden pendulum tick-tock (60 BPM)
        const room = this.createLoopSource(ctx, 'brown');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 300;
        const roomG = ctx.createGain();
        roomG.gain.value = 0.34;
        room.connect(roomLp);
        roomLp.connect(roomG);
        roomG.connect(bus);
        this.ambientNodes.push(roomLp, roomG);

        let isTick = true;
        const tickLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.03;
          const osc = this.ctx.createOscillator();
          osc.type = 'triangle';
          const f = isTick ? 690 : 540;
          osc.frequency.setValueAtTime(f, now);
          osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.022);
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = isTick ? 820 : 640;
          bp.Q.value = 2.4;
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(isTick ? 0.13 : 0.1, now + 0.003);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
          osc.connect(bp);
          bp.connect(env);
          env.connect(this.ambientBusInput);
          osc.start(now);
          osc.stop(now + 0.045);
          isTick = !isTick;
        }, 1000);
        this.ambientTimers.push(tickLoop);
      } else if (type === 'tibetan_bowl') {
        // Peaceful sanctuary cushion + resonant Tibetan singing bowl chimes every ~10.5s
        const room = this.createLoopSource(ctx, 'pink');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 420;
        const roomG = ctx.createGain();
        roomG.gain.value = 0.28;
        room.connect(roomLp);
        roomLp.connect(roomG);
        roomG.connect(bus);
        this.ambientNodes.push(roomLp, roomG);

        const strikeBowl = () => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.05;
          const root = Math.random() > 0.45 ? 256 : 288;
          const partials: [number, number, number][] = [
            [root, 0.14, 7.2],
            [root * 2.756, 0.045, 4.8],
            [root * 1.004, 0.08, 6.8], // gentle beating shimmer
          ];
          partials.forEach(([freq, peak, dur]) => {
            if (!this.ctx || !this.ambientBusInput) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(peak, now + 0.18);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(g);
            g.connect(this.ambientBusInput);
            osc.start(now);
            osc.stop(now + dur + 0.1);
          });
        };

        const firstBowl = window.setTimeout(strikeBowl, 700);
        const bowlLoop = window.setInterval(strikeBowl, 10500);
        this.ambientTimers.push(firstBowl, bowlLoop);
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
