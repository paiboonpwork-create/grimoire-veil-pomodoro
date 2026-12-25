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
type TextureKind = 'campfire_crackle' | 'rain_patter' | 'tent_drops' | 'stream_gurgle';

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private lofiBgm = new LofiBgmEngine();

  // Cached seamless loop noise & physical-modeling texture buffers (DC-removed, equal-power crossfaded)
  private noiseCache: Partial<Record<NoiseColor, AudioBuffer>> = {};
  private textureCache: Partial<Record<TextureKind, AudioBuffer>> = {};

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
        this.textureCache = {};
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

  /**
   * Physical-modeling stereo texture buffers (10-12s seamless equal-power loops):
   * - campfire_crackle: sample-accurate wood sap snaps, clustered bursts, hollow log pops & chaotic flame licking
   * - rain_patter: dense stereo micro-droplet impacts across 1.6-6.2 kHz
   * - tent_drops: hollow taut-canvas raindrop drumming (280-820 Hz damped membrane taps)
   * - stream_gurgle: overlapping Minnaert rising-pitch liquid bubbles (520-2400 Hz)
   */
  private getTextureBuffer(ctx: AudioContext, kind: TextureKind): AudioBuffer {
    const cached = this.textureCache[kind];
    if (cached && cached.sampleRate === ctx.sampleRate) {
      return cached;
    }

    const sr = ctx.sampleRate;
    const loopSec = kind === 'campfire_crackle' ? 12 : 10;
    const fadeSec = 0.65;
    const loopLen = Math.floor(sr * loopSec);
    const fadeLen = Math.floor(sr * fadeSec);
    const totalLen = loopLen + fadeLen;
    const rawL = new Float32Array(totalLen);
    const rawR = new Float32Array(totalLen);

    if (kind === 'campfire_crackle') {
      // 1) Irregular chaotic flame-licking turbulence (stochastic low-mid whoosh, NO sine LFO!)
      let fLP1 = 0;
      let fLP2 = 0;
      let envWalkL = 0.35;
      let envWalkR = 0.35;
      let targetWalkL = 0.35;
      let targetWalkR = 0.35;
      for (let i = 0; i < totalLen; i++) {
        // Smooth random-walk flame intensity so fire flickers organically with zero step artifacts
        if ((i & 511) === 0) {
          targetWalkL = Math.max(0.08, Math.min(1.0, targetWalkL + (Math.random() - 0.5) * 0.28));
          targetWalkR = Math.max(0.08, Math.min(1.0, targetWalkR + (Math.random() - 0.5) * 0.28));
        }
        envWalkL += (targetWalkL - envWalkL) * 0.0025;
        envWalkR += (targetWalkR - envWalkR) * 0.0025;
        const wL = Math.random() * 2 - 1;
        const wR = Math.random() * 2 - 1;
        fLP1 = fLP1 * 0.945 + wL * 0.055; // ~380 Hz warm flame body
        fLP2 = fLP2 * 0.945 + wR * 0.055;
        rawL[i] += fLP1 * envWalkL * 0.95;
        rawR[i] += fLP2 * envWalkR * 0.95;
      }

      // 2) Fine continuous sizzling ember micro-crackles (clustered sap bursts!)
      let cursor = Math.floor(sr * 0.05);
      while (cursor < totalLen - Math.floor(sr * 0.08)) {
        const clusterSize = Math.random() < 0.42 ? 2 + Math.floor(Math.random() * 4) : 1;
        const pan = 0.15 + Math.random() * 0.7; // stereo spread across the firepit
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);

        for (let c = 0; c < clusterSize; c++) {
          const start = cursor + Math.floor(c * (0.012 + Math.random() * 0.042) * sr);
          if (start >= totalLen - 600) break;

          const isWoodPop = Math.random() < 0.26;
          if (isWoodPop) {
            // Crisp resonant wood-fiber SNAP / POP ("เปรี๊ยะ / ป๊อก"): fast 0.15ms attack + dual woody ring
            const durSamples = Math.floor((0.004 + Math.random() * 0.01) * sr);
            const ringHz = 950 + Math.random() * 1900;
            const highHz = 3200 + Math.random() * 3400;
            const amp = 0.28 + Math.random() * 0.48;
            const decay = 4.5 + Math.random() * 4.5;
            for (let k = 0; k < durSamples && start + k < totalLen; k++) {
              const t = k / sr;
              const norm = k / durSamples;
              const env = Math.exp(-norm * decay) * (k < 6 ? k / 6 : 1);
              const snap =
                (Math.random() * 2 - 1) * 0.55 * Math.exp(-norm * 9) +
                Math.sin(2 * Math.PI * ringHz * t) * 0.42 +
                Math.sin(2 * Math.PI * highHz * t) * 0.25 * Math.exp(-norm * 6);
              const s = snap * env * amp;
              rawL[start + k] += s * gainL;
              rawR[start + k] += s * gainR;
            }
          } else {
            // Dry needle-sharp sap micro-crackle (1-3ms razor impulse, 2.5-7kHz)
            const durSamples = Math.floor((0.0012 + Math.random() * 0.0032) * sr);
            const amp = 0.16 + Math.random() * 0.36;
            let prevW = 0;
            for (let k = 0; k < durSamples && start + k < totalLen; k++) {
              const norm = k / durSamples;
              const env = Math.exp(-norm * 6.5);
              const w = Math.random() * 2 - 1;
              const hp = w - 0.72 * prevW; // crisp high-frequency dry crackle!
              prevW = w;
              const s = hp * env * amp;
              rawL[start + k] += s * gainL;
              rawR[start + k] += s * gainR;
            }
          }
        }
        // Natural irregular gap between crackle clusters (45ms to 290ms)
        cursor += Math.floor((0.045 + Math.random() * Math.random() * 0.28) * sr);
      }

      // 3) Occasional deeper hollow burning-log split crack (every ~1.2-2.6s)
      let logCursor = Math.floor(sr * 0.5);
      while (logCursor < totalLen - Math.floor(sr * 0.1)) {
        const pan = 0.2 + Math.random() * 0.6;
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);
        const durSamples = Math.floor((0.018 + Math.random() * 0.022) * sr);
        const bodyHz = 420 + Math.random() * 480;
        const crackHz = 2100 + Math.random() * 1800;
        const amp = 0.38 + Math.random() * 0.34;
        for (let k = 0; k < durSamples && logCursor + k < totalLen; k++) {
          const t = k / sr;
          const norm = k / durSamples;
          const env = Math.exp(-norm * 5.2);
          const s =
            (Math.sin(2 * Math.PI * bodyHz * t) * 0.45 +
              Math.sin(2 * Math.PI * crackHz * t) * 0.28 * Math.exp(-norm * 8) +
              (Math.random() * 2 - 1) * 0.5 * Math.exp(-norm * 10)) *
            env *
            amp;
          rawL[logCursor + k] += s * gainL;
          rawR[logCursor + k] += s * gainR;
        }
        logCursor += Math.floor((1.1 + Math.random() * 1.9) * sr);
      }
    } else if (kind === 'rain_patter') {
      // Dense stereo individual raindrops pattering across surfaces (45-65 drops/sec)
      let cursor = Math.floor(sr * 0.01);
      while (cursor < totalLen - 800) {
        const pan = Math.random();
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);
        const durSamples = Math.floor((0.0025 + Math.random() * 0.0075) * sr);
        const freq = 1500 + Math.random() * 4400;
        const amp = 0.22 + Math.random() * 0.44;
        let prev = 0;
        for (let k = 0; k < durSamples && cursor + k < totalLen; k++) {
          const t = k / sr;
          const norm = k / durSamples;
          const env = Math.exp(-norm * 5.6);
          const w = Math.random() * 2 - 1;
          const splash = (w - 0.5 * prev) * 0.65 + Math.sin(2 * Math.PI * freq * t) * 0.35;
          prev = w;
          const s = splash * env * amp;
          rawL[cursor + k] += s * gainL;
          rawR[cursor + k] += s * gainR;
        }
        cursor += Math.floor((0.01 + Math.random() * 0.026) * sr);
      }
    } else if (kind === 'tent_drops') {
      // Hollow taut-canvas tent raindrop drum taps (pitched damped membrane resonance 280-820Hz)
      let cursor = Math.floor(sr * 0.015);
      while (cursor < totalLen - 1200) {
        const pan = 0.1 + Math.random() * 0.8;
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);
        const durSamples = Math.floor((0.008 + Math.random() * 0.016) * sr);
        const f0 = 280 + Math.random() * 520;
        const amp = 0.26 + Math.random() * 0.46;
        let phase = 0;
        for (let k = 0; k < durSamples && cursor + k < totalLen; k++) {
          const norm = k / durSamples;
          const env = Math.exp(-norm * 5.6);
          const instFreq = f0 * (1 - 0.18 * norm);
          phase += (2 * Math.PI * instFreq) / sr;
          const s =
            (Math.sin(phase) * 0.65 +
              (Math.random() * 2 - 1) * 0.35 * Math.exp(-norm * 9)) *
            env *
            amp;
          rawL[cursor + k] += s * gainL;
          rawR[cursor + k] += s * gainR;
        }
        cursor += Math.floor((0.018 + Math.random() * 0.048) * sr);
      }
    } else if (kind === 'stream_gurgle') {
      // Minnaert rising-pitch liquid water bubbles for authentic babbling mountain stream!
      let cursor = Math.floor(sr * 0.01);
      while (cursor < totalLen - 2200) {
        const pan = 0.1 + Math.random() * 0.8;
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);
        const durSamples = Math.floor((0.014 + Math.random() * 0.028) * sr);
        const fStart = 520 + Math.random() * 1450;
        const fRise = 1.28 + Math.random() * 0.42;
        const amp = 0.24 + Math.random() * 0.38;
        let phase = 0;
        for (let k = 0; k < durSamples && cursor + k < totalLen; k++) {
          const norm = k / durSamples;
          const instFreq = fStart * (1 + (fRise - 1) * norm);
          phase += (2 * Math.PI * instFreq) / sr;
          const env = Math.sin(Math.PI * Math.min(1, norm * 1.4)) * Math.exp(-norm * 3.8);
          const s = Math.sin(phase) * env * amp;
          rawL[cursor + k] += s * gainL;
          rawR[cursor + k] += s * gainR;
        }
        cursor += Math.floor((0.016 + Math.random() * 0.04) * sr);
      }
    }

    // Soft-clip & equal-power crossfade stereo channels cleanly
    const buffer = ctx.createBuffer(2, loopLen, sr);
    [rawL, rawR].forEach((raw, ch) => {
      let sum = 0;
      for (let i = 0; i < totalLen; i++) sum += raw[i];
      const mean = sum / totalLen;
      for (let i = 0; i < totalLen; i++) raw[i] = Math.tanh((raw[i] - mean) * 1.05);

      const dest = buffer.getChannelData(ch);
      for (let i = 0; i < loopLen; i++) dest[i] = raw[i];
      for (let i = 0; i < fadeLen; i++) {
        const t = i / fadeLen;
        dest[i] = raw[i] * Math.sin(t * Math.PI * 0.5) + raw[loopLen + i] * Math.cos(t * Math.PI * 0.5);
      }
    });

    this.textureCache[kind] = buffer;
    return buffer;
  }

  private createTextureLoopSource(ctx: AudioContext, kind: TextureKind, offsetSec = 0): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.getTextureBuffer(ctx, kind);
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
        lp.frequency.value = 6800;
        const g = ctx.createGain();
        g.gain.value = 0.32;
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
        lp.frequency.value = 2800;
        const g = ctx.createGain();
        g.gain.value = 0.62;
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
        lp.frequency.value = 5200;
        const g = ctx.createGain();
        g.gain.value = 0.23;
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
        // Silky airy pearl noise with gentle slow breathing sweep + whisper-soft celestial harmonics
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
        g.gain.value = 0.52;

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

        [528, 792].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const og = ctx.createGain();
          og.gain.value = idx === 0 ? 0.022 : 0.012;
          osc.connect(og);
          og.connect(bus);
          osc.start();
          this.ambientNodes.push(osc, og);
        });

        this.ambientNodes.push(hp, bp, lp, g, lfo, lfoG);
      } else if (type === 'tv_static_soft') {
        // Warm nostalgic analog CRT/TV snow haze with faint vintage 120Hz transformer hum
        const src = this.createLoopSource(ctx, 'white');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 340;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3100;
        const notch = ctx.createBiquadFilter();
        notch.type = 'peaking';
        notch.frequency.value = 1250;
        notch.Q.value = 1.1;
        notch.gain.value = 3.5;
        const g = ctx.createGain();
        g.gain.value = 0.34;
        src.connect(hp);
        hp.connect(notch);
        notch.connect(lp);
        lp.connect(g);
        g.connect(bus);

        const crtHum = ctx.createOscillator();
        crtHum.type = 'sine';
        crtHum.frequency.value = 120;
        const crtG = ctx.createGain();
        crtG.gain.value = 0.022;
        crtHum.connect(crtG);
        crtG.connect(bus);
        crtHum.start();

        this.ambientNodes.push(hp, notch, lp, g, crtHum, crtG);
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
      // CATEGORY 3: NATURE, RAIN & WATER (12 — PHYSICAL-MODELING REALISM)
      // =====================================================================
      else if (type === 'campfire') {
        // 1. Primary Stereo Physical-Modeling Campfire Crackle + Sap Snaps + Chaotic Flame Licking
        const fireTex = this.createTextureLoopSource(ctx, 'campfire_crackle', 0);
        const fireWarmth = ctx.createBiquadFilter();
        fireWarmth.type = 'lowshelf';
        fireWarmth.frequency.value = 280;
        fireWarmth.gain.value = 2.5;
        const fireCap = ctx.createBiquadFilter();
        fireCap.type = 'lowpass';
        fireCap.frequency.value = 7200;
        const fireGain = ctx.createGain();
        fireGain.gain.value = 0.96;
        fireTex.connect(fireWarmth);
        fireWarmth.connect(fireCap);
        fireCap.connect(fireGain);
        fireGain.connect(bus);

        // 2. Subtle warm glowing hearth base (gentle <115Hz air warmth — NOT a drony sine LFO!)
        const hearth = this.createLoopSource(ctx, 'brown');
        const hearthLp = ctx.createBiquadFilter();
        hearthLp.type = 'lowpass';
        hearthLp.frequency.value = 115;
        const hearthG = ctx.createGain();
        hearthG.gain.value = 0.34;
        hearth.connect(hearthLp);
        hearthLp.connect(hearthG);
        hearthG.connect(bus);

        // 3. Soft glowing ember hiss cushion (warm 380-1100Hz)
        const ember = this.createLoopSource(ctx, 'pink', 4.3);
        const emberBp = ctx.createBiquadFilter();
        emberBp.type = 'bandpass';
        emberBp.frequency.value = 520;
        emberBp.Q.value = 0.7;
        const emberG = ctx.createGain();
        emberG.gain.value = 0.14;
        ember.connect(emberBp);
        emberBp.connect(emberG);
        emberG.connect(bus);

        this.ambientNodes.push(fireWarmth, fireCap, fireGain, hearthLp, hearthG, emberBp, emberG);

        // 4. Live organic burning-log shifts & sudden flame whooshes (non-periodic)
        const flameBuf = this.getNoiseBuffer(ctx, 'brown');
        const flameWhooshLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.58) return;
          const now = this.ctx.currentTime + 0.04;
          const src = this.ctx.createBufferSource();
          src.buffer = flameBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(160 + Math.random() * 140, now);
          bp.frequency.linearRampToValueAtTime(310 + Math.random() * 180, now + 0.28);
          bp.Q.value = 0.95;
          const env = this.ctx.createGain();
          const dur = 0.45 + Math.random() * 0.65;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.24 + Math.random() * 0.18, now + dur * 0.32);
          env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          src.connect(bp);
          bp.connect(env);
          env.connect(this.ambientBusInput);
          src.start(now, Math.random() * 5, dur + 0.05);
        }, 1450);
        this.ambientTimers.push(flameWhooshLoop);
      } else if (type === 'rain' || type === 'heavy_rain' || type === 'thunder_rain') {
        // Steady rain sheet bed + realistic stereo individual raindrop patter!
        const rainBody = this.createLoopSource(ctx, 'pink');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'heavy_rain' ? 2100 : type === 'thunder_rain' ? 1450 : 1250;
        const bodyGain = ctx.createGain();
        bodyGain.gain.value = type === 'heavy_rain' ? 0.68 : 0.52;
        rainBody.connect(lp);
        lp.connect(bodyGain);
        bodyGain.connect(bus);

        const patter = this.createTextureLoopSource(ctx, 'rain_patter', 0);
        const patHp = ctx.createBiquadFilter();
        patHp.type = 'highpass';
        patHp.frequency.value = 900;
        const patGain = ctx.createGain();
        patGain.gain.value = type === 'heavy_rain' ? 0.62 : 0.48;
        patter.connect(patHp);
        patHp.connect(patGain);
        patGain.connect(bus);

        this.ambientNodes.push(lp, bodyGain, patHp, patGain);

        if (type === 'heavy_rain') {
          // Second offset raindrop layer + heavy rooftop weight
          const patter2 = this.createTextureLoopSource(ctx, 'rain_patter', 4.7);
          const pat2G = ctx.createGain();
          pat2G.gain.value = 0.44;
          patter2.connect(pat2G);
          pat2G.connect(bus);

          const roof = this.createLoopSource(ctx, 'brown', 1.5);
          const roofLp = ctx.createBiquadFilter();
          roofLp.type = 'lowpass';
          roofLp.frequency.value = 310;
          const roofGain = ctx.createGain();
          roofGain.gain.value = 0.44;
          roof.connect(roofLp);
          roofLp.connect(roofGain);
          roofGain.connect(bus);
          this.ambientNodes.push(pat2G, roofLp, roofGain);
        }

        if (type === 'thunder_rain') {
          const thunderBuf = this.getNoiseBuffer(ctx, 'brown');
          const crackBuf = this.getNoiseBuffer(ctx, 'pink');
          const triggerThunder = () => {
            if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
            const now = this.ctx.currentTime + 0.04;
            // Distant initial lightning crack
            const cr = this.ctx.createBufferSource();
            cr.buffer = crackBuf;
            const crBp = this.ctx.createBiquadFilter();
            crBp.type = 'bandpass';
            crBp.frequency.value = 420;
            crBp.Q.value = 0.8;
            const crG = this.ctx.createGain();
            crG.gain.setValueAtTime(0.0001, now);
            crG.gain.linearRampToValueAtTime(0.32, now + 0.07);
            crG.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
            cr.connect(crBp);
            crBp.connect(crG);
            crG.connect(this.ambientBusInput);
            cr.start(now, Math.random() * 4, 0.7);

            // Multi-peaked rolling distant thunder rumble
            const th = this.ctx.createBufferSource();
            th.buffer = thunderBuf;
            const thLp = ctx.createBiquadFilter();
            thLp.type = 'lowpass';
            thLp.frequency.setValueAtTime(175, now + 0.08);
            thLp.frequency.exponentialRampToValueAtTime(42, now + 4.4);
            const thGain = this.ctx.createGain();
            thGain.gain.setValueAtTime(0.0001, now);
            thGain.gain.linearRampToValueAtTime(0.82, now + 0.35);
            thGain.gain.linearRampToValueAtTime(0.45, now + 1.15);
            thGain.gain.linearRampToValueAtTime(0.68, now + 1.75);
            thGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.6);

            th.connect(thLp);
            thLp.connect(thGain);
            thGain.connect(this.ambientBusInput);
            th.start(now, Math.random() * 3, 4.8);
          };

          const firstTimeout = window.setTimeout(triggerThunder, 2600);
          const thunderLoop = window.setInterval(() => {
            if (Math.random() < 0.78) triggerThunder();
          }, 12500);
          this.ambientTimers.push(firstTimeout, thunderLoop);
        }
      } else if (type === 'ocean_waves') {
        // Deep ocean horizon bed + realistic asymmetric crashing surf waves receding across sand!
        const deep = this.createLoopSource(ctx, 'brown', 2.4);
        const deepLp = ctx.createBiquadFilter();
        deepLp.type = 'lowpass';
        deepLp.frequency.value = 170;
        const deepGain = ctx.createGain();
        deepGain.gain.value = 0.42;
        deep.connect(deepLp);
        deepLp.connect(deepGain);
        deepGain.connect(bus);
        this.ambientNodes.push(deepLp, deepGain);

        const surfBuf = this.getNoiseBuffer(ctx, 'pink');
        const foamBuf = this.getNoiseBuffer(ctx, 'white');
        const triggerWave = () => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.05;
          const buildDur = 1.8 + Math.random() * 0.9;
          const recedeDur = 3.8 + Math.random() * 1.4;
          const totalDur = buildDur + recedeDur;

          // Rolling surf body (asymmetric rise -> crest -> slow recede)
          const wSrc = this.ctx.createBufferSource();
          wSrc.buffer = surfBuf;
          const wLp = this.ctx.createBiquadFilter();
          wLp.type = 'lowpass';
          wLp.frequency.setValueAtTime(220, now);
          wLp.frequency.exponentialRampToValueAtTime(1150 + Math.random() * 350, now + buildDur);
          wLp.frequency.exponentialRampToValueAtTime(200, now + totalDur);
          const wG = this.ctx.createGain();
          wG.gain.setValueAtTime(0.02, now);
          wG.gain.linearRampToValueAtTime(0.72, now + buildDur);
          wG.gain.exponentialRampToValueAtTime(0.02, now + totalDur);
          wSrc.connect(wLp);
          wLp.connect(wG);
          wG.connect(this.ambientBusInput);
          wSrc.start(now, Math.random() * 2, totalDur + 0.1);

          // Foamy white-water hiss cresting & receding over shore
          const fSrc = this.ctx.createBufferSource();
          fSrc.buffer = foamBuf;
          const fBp = this.ctx.createBiquadFilter();
          fBp.type = 'bandpass';
          fBp.frequency.setValueAtTime(2200, now + buildDur * 0.7);
          fBp.frequency.exponentialRampToValueAtTime(950, now + totalDur);
          fBp.Q.value = 0.85;
          const fG = this.ctx.createGain();
          fG.gain.setValueAtTime(0.0001, now);
          fG.gain.setValueAtTime(0.0001, now + buildDur * 0.72);
          fG.gain.linearRampToValueAtTime(0.14, now + buildDur + 0.15);
          fG.gain.exponentialRampToValueAtTime(0.0001, now + totalDur - 0.3);
          fSrc.connect(fBp);
          fBp.connect(fG);
          fG.connect(this.ambientBusInput);
          fSrc.start(now, Math.random() * 2, totalDur + 0.1);
        };

        triggerWave();
        const waveLoop = window.setInterval(triggerWave, 6400);
        this.ambientTimers.push(waveLoop);
      } else if (type === 'mountain_stream') {
        // Authentic babbling mountain brook: Minnaert liquid water bubbles + sparkling rushing flow!
        const gurgle = this.createTextureLoopSource(ctx, 'stream_gurgle', 0);
        const gurgleG = ctx.createGain();
        gurgleG.gain.value = 0.72;
        gurgle.connect(gurgleG);
        gurgleG.connect(bus);

        const flow = this.createLoopSource(ctx, 'pink');
        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 780;
        bp1.Q.value = 0.9;
        const g1 = ctx.createGain();
        g1.gain.value = 0.44;
        flow.connect(bp1);
        bp1.connect(g1);
        g1.connect(bus);

        const sparkle = this.createLoopSource(ctx, 'white', 4.2);
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 2650;
        bp2.Q.value = 1.6;
        const g2 = ctx.createGain();
        g2.gain.value = 0.075;
        sparkle.connect(bp2);
        bp2.connect(g2);
        g2.connect(bus);

        this.ambientNodes.push(gurgleG, bp1, g1, bp2, g2);
      } else if (type === 'forest_night') {
        // Sweeping forest breeze + realistic audible stereo field crickets + distant night owl!
        const wind = this.createLoopSource(ctx, 'pink');
        const windBp = ctx.createBiquadFilter();
        windBp.type = 'bandpass';
        windBp.frequency.value = 390;
        windBp.Q.value = 1.25;
        const windGain = ctx.createGain();
        windGain.gain.value = 0.44;

        const windLfo = ctx.createOscillator();
        const windLfoGain = ctx.createGain();
        windLfo.frequency.value = 0.095;
        windLfoGain.gain.value = 155;
        windLfo.connect(windLfoGain);
        windLfoGain.connect(windBp.frequency);
        windLfo.start();

        wind.connect(windBp);
        windBp.connect(windGain);
        windGain.connect(bus);
        this.ambientNodes.push(windBp, windGain, windLfo, windLfoGain);

        // Audible, organic dual-harmonic field cricket chirps
        const cricketLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.65) return;
          const baseTime = this.ctx.currentTime + 0.04;
          const baseFreq = 4120 + Math.random() * 260;
          const pulses = 4;
          for (let p = 0; p < pulses; p++) {
            const t = baseTime + p * 0.048;
            [baseFreq, baseFreq * 1.07].forEach((f, hi) => {
              if (!this.ctx || !this.ambientBusInput) return;
              const osc = this.ctx.createOscillator();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(f, t);
              const g = this.ctx.createGain();
              const peak = hi === 0 ? 0.028 : 0.011;
              g.gain.setValueAtTime(0.0001, t);
              g.gain.linearRampToValueAtTime(peak, t + 0.006);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
              osc.connect(g);
              g.connect(this.ambientBusInput);
              osc.start(t);
              osc.stop(t + 0.042);
            });
          }
        }, 1350);

        // Occasional soft distant forest owl double-hoot ("hoo... hoo-hoo")
        const owlLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.48) return;
          const now = this.ctx.currentTime + 0.05;
          [
            { off: 0, dur: 0.36, f0: 410, f1: 375 },
            { off: 0.56, dur: 0.48, f0: 388, f1: 335 },
          ].forEach(({ off, dur, f0, f1 }) => {
            if (!this.ctx || !this.ambientBusInput) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f0, now + off);
            osc.frequency.exponentialRampToValueAtTime(f1, now + off + dur);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, now + off);
            g.gain.linearRampToValueAtTime(0.042, now + off + 0.09);
            g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
            osc.connect(g);
            g.connect(this.ambientBusInput);
            osc.start(now + off);
            osc.stop(now + off + dur + 0.05);
          });
        }, 11500);
        this.ambientTimers.push(cricketLoop, owlLoop);
      } else if (type === 'rain_on_tent') {
        // Enclosed cozy tent resonance + realistic hollow taut-canvas raindrop drumming!
        const enclosed = this.createLoopSource(ctx, 'brown');
        const encLp = ctx.createBiquadFilter();
        encLp.type = 'lowpass';
        encLp.frequency.value = 210;
        const encG = ctx.createGain();
        encG.gain.value = 0.42;
        enclosed.connect(encLp);
        encLp.connect(encG);
        encG.connect(bus);

        const canvas = this.createLoopSource(ctx, 'pink', 1.8);
        const canvasBp = ctx.createBiquadFilter();
        canvasBp.type = 'bandpass';
        canvasBp.frequency.value = 600;
        canvasBp.Q.value = 1.25;
        const canvasG = ctx.createGain();
        canvasG.gain.value = 0.42;
        canvas.connect(canvasBp);
        canvasBp.connect(canvasG);
        canvasG.connect(bus);

        const tentDrums = this.createTextureLoopSource(ctx, 'tent_drops', 0);
        const drumG = ctx.createGain();
        drumG.gain.value = 0.85;
        tentDrums.connect(drumG);
        drumG.connect(bus);

        this.ambientNodes.push(encLp, encG, canvasBp, canvasG, drumG);
      } else if (type === 'rain_on_leaves') {
        // Fresh light forest drizzle + crisp stereo liquid leaf-drip plips!
        const drizzle = this.createLoopSource(ctx, 'pink');
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 380;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2250;
        const g = ctx.createGain();
        g.gain.value = 0.34;
        drizzle.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(bus);

        const patter = this.createTextureLoopSource(ctx, 'rain_patter', 2.2);
        const patLp = ctx.createBiquadFilter();
        patLp.type = 'lowpass';
        patLp.frequency.value = 3200;
        const patG = ctx.createGain();
        patG.gain.value = 0.32;
        patter.connect(patLp);
        patLp.connect(patG);
        patG.connect(bus);

        this.ambientNodes.push(hp, lp, g, patLp, patG);

        // Occasional clear liquid leaf-drip "plip!" (rising bubble chirp)
        const leafDrops = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.62) return;
          const now = this.ctx.currentTime + 0.03;
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          const f0 = 920 + Math.random() * 750;
          osc.frequency.setValueAtTime(f0, now);
          osc.frequency.exponentialRampToValueAtTime(f0 * 1.55, now + 0.045);
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.042 + Math.random() * 0.03, now + 0.006);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          osc.connect(env);
          env.connect(this.ambientBusInput);
          osc.start(now);
          osc.stop(now + 0.065);
        }, 320);
        this.ambientTimers.push(leafDrops);
      } else if (type === 'waterfall_mist') {
        // Powerful cascading waterfall wall with subtle living water-surge turbulence
        const roar = this.createLoopSource(ctx, 'brown');
        const roarLp = ctx.createBiquadFilter();
        roarLp.type = 'lowpass';
        roarLp.frequency.value = 210;
        const roarG = ctx.createGain();
        roarG.gain.value = 0.72;
        const surgeLfo = ctx.createOscillator();
        const surgeG = ctx.createGain();
        surgeLfo.frequency.value = 0.14;
        surgeG.gain.value = 0.09;
        surgeLfo.connect(surgeG);
        surgeG.connect(roarG.gain);
        surgeLfo.start();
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
        mistG.gain.value = 0.14;
        mist.connect(mistBp);
        mistBp.connect(mistG);
        mistG.connect(bus);

        this.ambientNodes.push(roarLp, roarG, surgeLfo, surgeG, casBp, casG, mistBp, mistG);
      } else if (type === 'winter_blizzard') {
        // Cozy muffled winter storm outside a warm cabin (dual sweeping howling wind + icy snow sleet)
        const cabin = this.createLoopSource(ctx, 'brown');
        const cabLp = ctx.createBiquadFilter();
        cabLp.type = 'lowpass';
        cabLp.frequency.value = 220;
        const cabG = ctx.createGain();
        cabG.gain.value = 0.54;
        cabin.connect(cabLp);
        cabLp.connect(cabG);
        cabG.connect(bus);

        const howl1 = this.createLoopSource(ctx, 'pink', 1.2);
        const h1Bp = ctx.createBiquadFilter();
        h1Bp.type = 'bandpass';
        h1Bp.frequency.value = 360;
        h1Bp.Q.value = 3.5;
        const h1G = ctx.createGain();
        h1G.gain.value = 0.44;
        const h1Lfo = ctx.createOscillator();
        const h1LfoG = ctx.createGain();
        h1Lfo.frequency.value = 0.085;
        h1LfoG.gain.value = 145;
        h1Lfo.connect(h1LfoG);
        h1LfoG.connect(h1Bp.frequency);
        h1Lfo.start();
        howl1.connect(h1Bp);
        h1Bp.connect(h1G);
        h1G.connect(bus);

        const howl2 = this.createLoopSource(ctx, 'pink', 4.7);
        const h2Bp = ctx.createBiquadFilter();
        h2Bp.type = 'bandpass';
        h2Bp.frequency.value = 820;
        h2Bp.Q.value = 4.6;
        const h2G = ctx.createGain();
        h2G.gain.value = 0.17;
        const h2Lfo = ctx.createOscillator();
        const h2LfoG = ctx.createGain();
        h2Lfo.frequency.value = 0.055;
        h2LfoG.gain.value = 225;
        h2Lfo.connect(h2LfoG);
        h2LfoG.connect(h2Bp.frequency);
        h2Lfo.start();
        howl2.connect(h2Bp);
        h2Bp.connect(h2G);
        h2G.connect(bus);

        // Subtle icy sleet brushing against cabin glass
        const sleet = this.createTextureLoopSource(ctx, 'rain_patter', 3.1);
        const sleetHp = ctx.createBiquadFilter();
        sleetHp.type = 'highpass';
        sleetHp.frequency.value = 2800;
        const sleetG = ctx.createGain();
        sleetG.gain.value = 0.14;
        sleet.connect(sleetHp);
        sleetHp.connect(sleetG);
        sleetG.connect(bus);

        this.ambientNodes.push(cabLp, cabG, h1Bp, h1G, h1Lfo, h1LfoG, h2Bp, h2G, h2Lfo, h2LfoG, sleetHp, sleetG);
      } else if (type === 'underwater_deep') {
        // Ultra-serene submerged ocean hush + slow pressure current + clustered rising bubble streams
        const sub = this.createLoopSource(ctx, 'brown');
        const subLp = ctx.createBiquadFilter();
        subLp.type = 'lowpass';
        subLp.frequency.value = 230;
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

        // Clustered rising water bubble streams (2-5 ascending Minnaert bubbles)
        const bubbleLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.58) return;
          const count = 2 + Math.floor(Math.random() * 4);
          const baseT = this.ctx.currentTime + 0.04;
          for (let b = 0; b < count; b++) {
            const t = baseT + b * (0.075 + Math.random() * 0.06);
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            const startF = 240 + b * 45 + Math.random() * 140;
            osc.frequency.setValueAtTime(startF, t);
            osc.frequency.exponentialRampToValueAtTime(startF * 1.95, t + 0.12);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.042, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
            osc.connect(g);
            g.connect(this.ambientBusInput);
            osc.start(t);
            osc.stop(t + 0.16);
          }
        }, 2350);
        this.ambientTimers.push(bubbleLoop);
      }

      // =====================================================================
      // CATEGORY 4: COZY PLACES, VEHICLES & RHYTHM (10 — PHYSICAL REALISM)
      // =====================================================================
      else if (type === 'library') {
        // Warm quiet study hall air + realistic pencil/quill writing strokes + crisp page-turn rustles
        const air = this.createLoopSource(ctx, 'brown');
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 390;
        bp.Q.value = 0.65;
        const g = ctx.createGain();
        g.gain.value = 0.4;
        air.connect(bp);
        bp.connect(g);
        g.connect(bus);
        this.ambientNodes.push(bp, g);

        const paperBuf = this.getNoiseBuffer(ctx, 'pink');
        const studyLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const roll = Math.random();
          const now = this.ctx.currentTime + 0.04;
          if (roll < 0.36) {
            // Crisp two-stage paper page turn rustle
            const src = this.ctx.createBufferSource();
            src.buffer = paperBuf;
            const pBp = ctx.createBiquadFilter();
            pBp.type = 'bandpass';
            pBp.frequency.setValueAtTime(1600, now);
            pBp.frequency.linearRampToValueAtTime(2500, now + 0.16);
            pBp.Q.value = 1.1;
            const env = this.ctx.createGain();
            env.gain.setValueAtTime(0.0001, now);
            env.gain.linearRampToValueAtTime(0.095, now + 0.08);
            env.gain.linearRampToValueAtTime(0.035, now + 0.18);
            env.gain.linearRampToValueAtTime(0.075, now + 0.25);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
            src.connect(pBp);
            pBp.connect(env);
            env.connect(this.ambientBusInput);
            src.start(now, Math.random() * 5, 0.46);
          } else if (roll < 0.72) {
            // Soft pencil/quill writing strokes (3-4 short textured scratches on paper)
            const strokes = 3 + Math.floor(Math.random() * 2);
            for (let s = 0; s < strokes; s++) {
              const t = now + s * 0.13;
              const src = this.ctx.createBufferSource();
              src.buffer = paperBuf;
              const sBp = ctx.createBiquadFilter();
              sBp.type = 'bandpass';
              sBp.frequency.value = 2100 + Math.random() * 650;
              sBp.Q.value = 2.2;
              const env = this.ctx.createGain();
              env.gain.setValueAtTime(0.0001, t);
              env.gain.linearRampToValueAtTime(0.055, t + 0.025);
              env.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
              src.connect(sBp);
              sBp.connect(env);
              env.connect(this.ambientBusInput);
              src.start(t, Math.random() * 5, 0.12);
            }
          }
        }, 3200);
        this.ambientTimers.push(studyLoop);
      } else if (type === 'cozy_cafe') {
        const room = this.createLoopSource(ctx, 'brown');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 340;
        const roomGain = ctx.createGain();
        roomGain.gain.value = 0.5;
        room.connect(roomLp);
        roomLp.connect(roomGain);
        roomGain.connect(bus);

        const chatter = this.createLoopSource(ctx, 'pink', 2.2);
        const chatBp = ctx.createBiquadFilter();
        chatBp.type = 'bandpass';
        chatBp.frequency.value = 690;
        chatBp.Q.value = 1.3;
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

        const steamBuf = this.getNoiseBuffer(ctx, 'white');
        const cafeEvents = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const r = Math.random();
          const now = this.ctx.currentTime + 0.04;
          if (r < 0.36) {
            // Delicate ceramic cup & saucer clink
            const f1 = 2350 + Math.random() * 450;
            [
              [f1, 0.024, 0.048],
              [f1 * 1.58, 0.014, 0.03],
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
          } else if (r < 0.56) {
            // Soft distant espresso milk-frother steam wand hiss
            const src = this.ctx.createBufferSource();
            src.buffer = steamBuf;
            const sBp = ctx.createBiquadFilter();
            sBp.type = 'bandpass';
            sBp.frequency.value = 2900;
            sBp.Q.value = 1.1;
            const env = this.ctx.createGain();
            env.gain.setValueAtTime(0.0001, now);
            env.gain.linearRampToValueAtTime(0.055, now + 0.25);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
            src.connect(sBp);
            sBp.connect(env);
            env.connect(this.ambientBusInput);
            src.start(now, Math.random() * 4, 1.35);
          }
        }, 3800);
        this.ambientTimers.push(cafeEvents);
      } else if (type === 'night_train') {
        // Warm sleeper carriage rumble + iconic 4-beat railway joint rhythm ("ka-chunk ka-chunk ... ka-chunk ka-chunk")!
        const cabin = this.createLoopSource(ctx, 'brown');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 215;
        const cabinGain = ctx.createGain();
        cabinGain.gain.value = 0.72;
        cabin.connect(lp);
        lp.connect(cabinGain);
        cabinGain.connect(bus);
        this.ambientNodes.push(lp, cabinGain);

        const railBuf = this.getNoiseBuffer(ctx, 'brown');
        const clackBuf = this.getNoiseBuffer(ctx, 'pink');
        const railTick = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.04;
          // Iconic 4-wheel bogie railway joint cadence
          [0, 0.16, 0.58, 0.74].forEach((offset, idx) => {
            if (!this.ctx || !this.ambientBusInput) return;
            // Heavy bogie thump
            const src = this.ctx.createBufferSource();
            src.buffer = railBuf;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = idx % 2 === 0 ? 168 : 138;
            bp.Q.value = 1.4;
            const env = this.ctx.createGain();
            const amp = idx < 2 ? 0.3 : 0.23;
            env.gain.setValueAtTime(0.0001, now + offset);
            env.gain.linearRampToValueAtTime(amp, now + offset + 0.015);
            env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);
            src.connect(bp);
            bp.connect(env);
            env.connect(this.ambientBusInput);
            src.start(now + offset, Math.random() * 5, 0.16);

            // Subtle metallic rail-joint click on top
            const cl = this.ctx.createBufferSource();
            cl.buffer = clackBuf;
            const cBp = this.ctx.createBiquadFilter();
            cBp.type = 'bandpass';
            cBp.frequency.value = idx % 2 === 0 ? 920 : 780;
            cBp.Q.value = 2.6;
            const cEnv = this.ctx.createGain();
            cEnv.gain.setValueAtTime(0.0001, now + offset);
            cEnv.gain.linearRampToValueAtTime(0.085, now + offset + 0.005);
            cEnv.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.045);
            cl.connect(cBp);
            cBp.connect(cEnv);
            cEnv.connect(this.ambientBusInput);
            cl.start(now + offset, Math.random() * 5, 0.06);
          });
        }, 1920);
        this.ambientTimers.push(railTick);
      } else if (type === 'fan_hum') {
        // Realistic electric desk/box fan: smooth airflow + authentic gentle 15.5Hz blade-pass flutter + motor hum
        const air = this.createLoopSource(ctx, 'pink');
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        const g = ctx.createGain();
        g.gain.value = 0.68;

        const bladeLfo = ctx.createOscillator();
        const bladeG = ctx.createGain();
        bladeLfo.frequency.value = 15.5; // realistic 3-blade electric fan pass frequency
        bladeG.gain.value = 0.045;
        bladeLfo.connect(bladeG);
        bladeG.connect(g.gain);
        bladeLfo.start();

        air.connect(lp);
        lp.connect(g);
        g.connect(bus);

        const hum = ctx.createOscillator();
        hum.type = 'sine';
        hum.frequency.value = 108;
        const humG = ctx.createGain();
        humG.gain.value = 0.052;
        hum.connect(humG);
        humG.connect(bus);
        hum.start();

        this.ambientNodes.push(lp, g, bladeLfo, bladeG, hum, humG);
      } else if (type === 'astral') {
        // Warm breathing cosmic fifths pad + delicate rare stardust crystal chimes
        const padGain = ctx.createGain();
        padGain.gain.value = 0.7;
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

        const chimeNotes = [659.25, 880, 987.77, 1318.5];
        const starLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          if (Math.random() > 0.55) return;
          const now = this.ctx.currentTime + 0.05;
          const f = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.025, now + 0.25);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          osc.connect(g);
          g.connect(this.ambientBusInput);
          osc.start(now);
          osc.stop(now + 3.5);
        }, 4800);
        this.ambientTimers.push(starLoop);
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
        // Authentic mechanical wooden pendulum clock: crisp 2ms escapement click + hollow wood case resonance (60 BPM)
        const room = this.createLoopSource(ctx, 'brown');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 280;
        const roomG = ctx.createGain();
        roomG.gain.value = 0.3;
        room.connect(roomLp);
        roomLp.connect(roomG);
        roomG.connect(bus);
        this.ambientNodes.push(roomLp, roomG);

        const clickBuf = this.getNoiseBuffer(ctx, 'white');
        let isTick = true;
        const tickLoop = window.setInterval(() => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.03;

          // 1) Crisp mechanical escapement impulse (tight high-Q noise burst — NOT a synth tone!)
          const click = this.ctx.createBufferSource();
          click.buffer = clickBuf;
          const cBp = this.ctx.createBiquadFilter();
          cBp.type = 'bandpass';
          cBp.frequency.value = isTick ? 2850 : 2250;
          cBp.Q.value = 3.2;
          const cEnv = this.ctx.createGain();
          cEnv.gain.setValueAtTime(0.0001, now);
          cEnv.gain.linearRampToValueAtTime(isTick ? 0.24 : 0.19, now + 0.0015);
          cEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
          click.connect(cBp);
          cBp.connect(cEnv);
          cEnv.connect(this.ambientBusInput);
          click.start(now, Math.random() * 6, 0.02);

          // 2) Hollow wooden cabinet body knock ("Tick" higher, "Tock" lower)
          const body = this.ctx.createBufferSource();
          body.buffer = clickBuf;
          const bBp = this.ctx.createBiquadFilter();
          bBp.type = 'bandpass';
          bBp.frequency.value = isTick ? 920 : 720;
          bBp.Q.value = 6.5;
          const bEnv = this.ctx.createGain();
          bEnv.gain.setValueAtTime(0.0001, now);
          bEnv.gain.linearRampToValueAtTime(isTick ? 0.26 : 0.22, now + 0.002);
          bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
          body.connect(bBp);
          bBp.connect(bEnv);
          bEnv.connect(this.ambientBusInput);
          body.start(now, Math.random() * 6, 0.035);

          isTick = !isTick;
        }, 1000);
        this.ambientTimers.push(tickLoop);
      } else if (type === 'tibetan_bowl') {
        // Peaceful sanctuary cushion + resonant Tibetan singing bowl chimes with soft felt-mallet attack
        const room = this.createLoopSource(ctx, 'pink');
        const roomLp = ctx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 420;
        const roomG = ctx.createGain();
        roomG.gain.value = 0.26;
        room.connect(roomLp);
        roomLp.connect(roomG);
        roomG.connect(bus);
        this.ambientNodes.push(roomLp, roomG);

        const malletBuf = this.getNoiseBuffer(ctx, 'brown');
        const strikeBowl = () => {
          if (!this.ctx || !this.ambientBusInput || this.ambientSessionId !== sessionId) return;
          const now = this.ctx.currentTime + 0.05;
          const root = Math.random() > 0.45 ? 256 : 288;

          // Soft felt mallet thud
          const mSrc = this.ctx.createBufferSource();
          mSrc.buffer = malletBuf;
          const mLp = this.ctx.createBiquadFilter();
          mLp.type = 'lowpass';
          mLp.frequency.value = 320;
          const mG = this.ctx.createGain();
          mG.gain.setValueAtTime(0.0001, now);
          mG.gain.linearRampToValueAtTime(0.14, now + 0.015);
          mG.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
          mSrc.connect(mLp);
          mLp.connect(mG);
          mG.connect(this.ambientBusInput);
          mSrc.start(now, Math.random() * 5, 0.12);

          const partials: [number, number, number][] = [
            [root, 0.14, 7.6],
            [root * 2.756, 0.048, 5.2],
            [root * 1.004, 0.082, 7.0],
          ];
          partials.forEach(([freq, peak, dur]) => {
            if (!this.ctx || !this.ambientBusInput) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(peak, now + 0.16);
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
