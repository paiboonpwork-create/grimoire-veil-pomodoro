import { CombatSfxSynthesizer, type CombatSfxFamily, type CombatSfxLane } from './combatSfxEngine';
import { customAudioStore, isCustomAmbientId, type CustomAmbientId } from './customAudioStore';
import { LofiBgmEngine, type BgmTrackId, type BuiltinBgmTrackId } from './lofiBgmEngine';

export type { BgmTrackId, BuiltinBgmTrackId, CombatSfxFamily, CombatSfxLane };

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
  // Nature, Rain & Water (22)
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
  | 'morning_birds'
  | 'bamboo_wind'
  | 'rain_on_window'
  | 'summer_cicadas'
  | 'cave_drips'
  | 'desert_wind'
  | 'fireplace_hearth'
  | 'frog_pond'
  | 'alpine_meadow_wind'
  | 'autumn_leaves'
  | 'tropical_palm_breeze'
  | 'onsen_hot_spring'
  | 'wooden_boat_lake'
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

// 35 Real Studio Field-Recording MP3 Ambient Tracks (Nature 25 + Cozy Places 10)
const RECORDED_AMBIENT_FILES: Partial<Record<BuiltinAmbientSoundId, string>> = {
  // Category 3: Nature, Rain & Water (25)
  campfire: 'campfire.mp3',
  rain: 'rain.mp3',
  heavy_rain: 'heavy_rain.mp3',
  thunder_rain: 'thunder_rain.mp3',
  rain_on_tent: 'rain_on_tent.mp3',
  rain_on_leaves: 'rain_on_leaves.mp3',
  ocean_waves: 'ocean_waves.mp3',
  mountain_stream: 'mountain_stream.mp3',
  waterfall_mist: 'waterfall_mist.mp3',
  forest_night: 'forest_night.mp3',
  winter_blizzard: 'winter_blizzard.mp3',
  underwater_deep: 'underwater_deep.mp3',
  morning_birds: 'morning_birds.mp3',
  bamboo_wind: 'bamboo_wind.mp3',
  rain_on_window: 'rain_on_window.mp3',
  summer_cicadas: 'summer_cicadas.mp3',
  cave_drips: 'cave_drips.mp3',
  desert_wind: 'desert_wind.mp3',
  fireplace_hearth: 'fireplace_hearth.mp3',
  frog_pond: 'frog_pond.mp3',
  alpine_meadow_wind: 'alpine_meadow_wind.mp3',
  autumn_leaves: 'autumn_leaves.mp3',
  tropical_palm_breeze: 'tropical_palm_breeze.mp3',
  onsen_hot_spring: 'onsen_hot_spring.mp3',
  wooden_boat_lake: 'wooden_boat_lake.mp3',
  // Category 4: Cozy Places, Vehicles & Rhythm (10)
  library: 'library.mp3',
  cozy_cafe: 'cozy_cafe.mp3',
  night_train: 'night_train.mp3',
  airplane_cabin: 'airplane_cabin.mp3',
  fan_hum: 'fan_hum.mp3',
  air_conditioner: 'air_conditioner.mp3',
  spaceship_bridge: 'spaceship_bridge.mp3',
  wooden_clock: 'wooden_clock.mp3',
  tibetan_bowl: 'tibetan_bowl.mp3',
  astral: 'astral.mp3',
};

function resolveRecordedAmbientUrl(file: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}audio/ambient/${file}`;
}

const MAX_DECODED_AMBIENT_CACHE = 6;

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private lofiBgm = new LofiBgmEngine();

  // Cached seamless loop noise buffers (DC-removed, equal-power crossfaded)
  private noiseCache: Partial<Record<NoiseColor, AudioBuffer>> = {};
  // LRU cache of decoded seamless-loop real ambient MP3 recordings (capped to protect mobile RAM)
  private recordedAmbientCache: Map<BuiltinAmbientSoundId, AudioBuffer> = new Map();

  // Ambient soundscape state (procedural Web Audio + decoded seamless MP3 loops)
  private ambientNodes: AudioNode[] = [];
  private ambientTimers: number[] = [];
  private ambientMasterGain: GainNode | null = null;
  private ambientGainScale = 0.24;
  private currentAmbient: AmbientSoundId = 'off';
  private ambientVolume = 0.55;
  private ambientSessionId = 0;

  // Custom MP3 / Fallback White Noise HTML5 player state
  private customAmbientAudio: HTMLAudioElement | null = null;
  private customAmbientFadeRaf: number | null = null;
  private customAmbientGen = 0;

  // SFX state
  private sfxEnabled = false;
  private combatSfxEnabled = true;
  private combatSfx = new CombatSfxSynthesizer();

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
        this.recordedAmbientCache.clear();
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
    const ctx = this.ensureContext();
    if (ctx && this.combatSfxEnabled) {
      this.combatSfx.preloadAll(ctx);
    }
  }

  private perceptualAmbientGain(): number {
    const v = Math.max(0, Math.min(1, this.ambientVolume));
    return v <= 0.001 ? 0 : Math.pow(v, 1.45);
  }

  private targetCustomAmbientVol(): number {
    return Math.max(0, Math.min(1, this.perceptualAmbientGain() * 0.88));
  }

  public setVolume(vol: number) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientMasterGain && this.ctx) {
      this.ambientMasterGain.gain.setTargetAtTime(
        this.perceptualAmbientGain() * this.ambientGainScale,
        this.ctx.currentTime,
        0.08
      );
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

  public setCombatSfxEnabled(enabled: boolean) {
    this.combatSfxEnabled = enabled;
  }

  public isCombatSfxEnabled(): boolean {
    return this.combatSfxEnabled;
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

  public setBgmLoopSingle(loop: boolean) {
    this.lofiBgm.setLoopSingle(loop);
  }

  public setOnBgmTrackEnded(cb: (() => void) | null) {
    this.lofiBgm.setOnTrackEnded(cb);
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

  private startHtmlAudioLoop(id: AmbientSoundId, url: string) {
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

  private startCustomAmbient(id: CustomAmbientId) {
    const url = customAudioStore.getBlobUrl(id);
    if (!url) {
      this.currentAmbient = 'off';
      return;
    }
    this.startHtmlAudioLoop(id, url);
  }

  /**
   * Turns any decoded ~30s studio MP3 recording into a 100% gapless, click-free
   * infinite stereo loop:
   * 1. Trims MP3 encoder silence padding from head/tail
   * 2. Gently normalizes RMS loudness so all 22 field recordings sit evenly with BGM
   * 3. Applies a 2.0s equal-power overlap-add crossfade across the loop seam
   */
  private buildSeamlessLoopBuffer(ctx: AudioContext, decoded: AudioBuffer): AudioBuffer {
    const sr = decoded.sampleRate;
    const chCount = Math.min(2, decoded.numberOfChannels);
    const total = decoded.length;
    if (total < sr * 4) return decoded;

    const ch0 = decoded.getChannelData(0);
    const ch1 = chCount > 1 ? decoded.getChannelData(1) : ch0;

    // 1. Trim leading/trailing MP3 encoder silence padding (capped at 0.8s each side)
    const maxTrim = Math.min(Math.floor(sr * 0.8), Math.floor(total * 0.08));
    const silenceThresh = 0.0018;
    let startIdx = 0;
    while (startIdx < maxTrim && Math.abs(ch0[startIdx]) < silenceThresh && Math.abs(ch1[startIdx]) < silenceThresh) {
      startIdx++;
    }
    let endIdx = total - 1;
    while (
      endIdx > total - 1 - maxTrim &&
      Math.abs(ch0[endIdx]) < silenceThresh &&
      Math.abs(ch1[endIdx]) < silenceThresh
    ) {
      endIdx--;
    }

    const trimmedLen = endIdx - startIdx + 1;
    const fadeLen = Math.min(Math.floor(sr * 2.0), Math.floor(trimmedLen * 0.16));
    const loopLen = trimmedLen - fadeLen;
    if (loopLen < sr * 2) return decoded;

    // 2. Measure stereo RMS and compute gentle loudness-matching gain (peak-protected)
    let sumSq = 0;
    let peak = 0;
    const stride = 4;
    let samplesCounted = 0;
    for (let i = startIdx; i <= endIdx; i += stride) {
      const aL = Math.abs(ch0[i]);
      const aR = Math.abs(ch1[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
      sumSq += aL * aL + aR * aR;
      samplesCounted += 2;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, samplesCounted));
    const targetRms = 0.135;
    let gain = rms > 0.005 ? targetRms / rms : 1.0;
    gain = Math.max(0.55, Math.min(1.85, gain));
    if (peak * gain > 0.92) {
      gain = 0.92 / Math.max(peak, 0.001);
    }

    // 3. Build seamless equal-power overlap-add stereo loop buffer
    const out = ctx.createBuffer(2, loopLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const src = ch === 0 ? ch0 : ch1;
      const dest = out.getChannelData(ch);
      for (let i = 0; i < loopLen; i++) {
        dest[i] = src[startIdx + i] * gain;
      }
      for (let i = 0; i < fadeLen; i++) {
        const t = i / fadeLen;
        const headW = Math.sin(t * Math.PI * 0.5);
        const tailW = Math.cos(t * Math.PI * 0.5);
        const headSample = src[startIdx + i] * gain;
        const tailSample = src[startIdx + loopLen + i] * gain;
        dest[i] = headSample * headW + tailSample * tailW;
      }
    }
    return out;
  }

  private cacheDecodedAmbient(id: BuiltinAmbientSoundId, buffer: AudioBuffer) {
    if (this.recordedAmbientCache.has(id)) {
      this.recordedAmbientCache.delete(id);
    }
    this.recordedAmbientCache.set(id, buffer);
    while (this.recordedAmbientCache.size > MAX_DECODED_AMBIENT_CACHE) {
      const oldestKey = this.recordedAmbientCache.keys().next().value;
      if (oldestKey !== undefined) {
        this.recordedAmbientCache.delete(oldestKey);
      } else {
        break;
      }
    }
  }

  private startRecordedAmbient(type: BuiltinAmbientSoundId, filename: string) {
    const url = resolveRecordedAmbientUrl(filename);
    const ctx = this.ensureContext();
    if (!ctx) {
      this.startHtmlAudioLoop(type, url);
      return;
    }

    const sessionId = this.ambientSessionId;
    this.ambientGainScale = 0.85;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    this.ambientMasterGain = master;
    this.ambientNodes.push(master);

    const playBuffer = (buffer: AudioBuffer) => {
      if (this.ambientSessionId !== sessionId || !this.ctx || this.ambientMasterGain !== master) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        src.connect(master);
        src.start(this.ctx.currentTime, 0);
        this.ambientNodes.push(src);

        const now = this.ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(
          Math.max(0.0001, this.perceptualAmbientGain() * this.ambientGainScale),
          now + 0.38
        );
      } catch {
        if (this.ambientSessionId === sessionId) {
          this.startHtmlAudioLoop(type, url);
        }
      }
    };

    const cached = this.recordedAmbientCache.get(type);
    if (cached && cached.sampleRate === ctx.sampleRate) {
      // Refresh LRU position
      this.cacheDecodedAmbient(type, cached);
      playBuffer(cached);
      return;
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arrBuf) => {
        if (this.ambientSessionId !== sessionId || !this.ctx) return null;
        return this.ctx.decodeAudioData(arrBuf);
      })
      .then((decoded) => {
        if (!decoded || this.ambientSessionId !== sessionId || !this.ctx) return;
        const seamless = this.buildSeamlessLoopBuffer(this.ctx, decoded);
        this.cacheDecodedAmbient(type, seamless);
        playBuffer(seamless);
      })
      .catch(() => {
        // Guaranteed fallback to hardware HTML5 <audio loop> if fetch/decode fails
        if (this.ambientSessionId === sessionId) {
          this.ambientNodes = this.ambientNodes.filter((n) => n !== master);
          try {
            master.disconnect();
          } catch {
            // ignore
          }
          if (this.ambientMasterGain === master) {
            this.ambientMasterGain = null;
          }
          this.startHtmlAudioLoop(type, url);
        }
      });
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

    const recordedFile = RECORDED_AMBIENT_FILES[type];
    if (recordedFile) {
      this.startRecordedAmbient(type, recordedFile);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      this.ambientGainScale = 0.24;

      // Master gain with smooth fade-in
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(
        Math.max(0.0001, this.perceptualAmbientGain() * this.ambientGainScale),
        ctx.currentTime + 0.55
      );
      master.connect(ctx.destination);

      // Transparent safety soft-limiter for procedural color & harmonic noises
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 18;
      limiter.ratio.value = 3;
      limiter.attack.value = 0.015;
      limiter.release.value = 0.25;
      limiter.connect(master);

      this.ambientMasterGain = master;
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

    } catch {
      // Audio playback blocked before interaction
    }
  }

  // =========================================================================
  // RPG SOUND EFFECTS (SFX — Organic Pitch/Gain Variation + BGM Ducking)
  // =========================================================================
  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.08,
    pitchJitter = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    const jitterMult = pitchJitter > 0 ? 1 + (Math.random() * 2 - 1) * pitchJitter : 1;
    const gainJitter = 0.94 + Math.random() * 0.12;
    osc.frequency.setValueAtTime(freq * jitterMult, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain * gainJitter), now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  public playChime() {
    if (!this.sfxEnabled) return;
    this.lofiBgm.duck(0.38, 900, 550);
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      this.playTone(freq, i * 0.11, 0.85, 'sine', 0.085, 0.008);
    });
  }

  public playBreakChime() {
    if (!this.sfxEnabled) return;
    this.lofiBgm.duck(0.42, 950, 600);
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      this.playTone(freq, i * 0.14, 1.0, 'sine', 0.065, 0.008);
    });
  }

  public playSpellCast() {
    if (!this.sfxEnabled) return;
    // Organic pitch shift per cast (±5%) so repeated spells feel alive
    const castTranspose = 0.95 + Math.random() * 0.1;
    [392, 523.25, 659.25, 987.77].forEach((freq, i) => {
      this.playTone(freq * castTranspose, i * 0.055, 0.45, 'triangle', 0.075, 0.012);
    });
  }

  public playHit(isCrit: boolean) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const pitchVar = 0.92 + Math.random() * 0.16;
    const gainVar = 0.92 + Math.random() * 0.14;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime((isCrit ? 210 : 150) * pitchVar, now);
    osc.frequency.exponentialRampToValueAtTime(42 * pitchVar, now + 0.18);
    g.gain.setValueAtTime(0.11 * gainVar, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    if (isCrit) {
      this.lofiBgm.duck(0.55, 320, 350);
      this.playTone(880 * pitchVar, 0.04, 0.35, 'triangle', 0.08);
      this.playTone(1318.5 * pitchVar, 0.09, 0.4, 'sine', 0.07);
    }
  }

  public playBossDefeat() {
    if (!this.sfxEnabled) return;
    this.lofiBgm.duck(0.32, 1200, 650);
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, i * 0.12, 0.9, 'triangle', 0.09, 0.006);
    });
  }

  public playLevelUp() {
    if (!this.sfxEnabled) return;
    this.lofiBgm.duck(0.34, 1050, 600);
    [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
      this.playTone(freq, i * 0.09, 0.7, 'sine', 0.08, 0.006);
    });
  }

  public playPotion() {
    if (!this.sfxEnabled) return;
    const pitchVar = 0.96 + Math.random() * 0.08;
    [349.23, 440, 587.33].forEach((freq, i) => {
      this.playTone(freq * pitchVar, i * 0.07, 0.35, 'sine', 0.07);
    });
  }

  // =========================================================================
  // SKILL-AWARE LIVE COMBAT SFX (Independent toggle from UI/Chime SFX)
  // =========================================================================
  public playCombatCast(
    family: CombatSfxFamily,
    tier: 0 | 1 | 2 | 3 | 4,
    volScale = 1,
    lane: CombatSfxLane = 'hero_cast',
    castWindowSec?: number
  ) {
    if (!this.combatSfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.combatSfx.playCast(ctx, family, tier, volScale, lane, castWindowSec);
  }

  public playCombatImpact(
    family: CombatSfxFamily,
    tier: 0 | 1 | 2 | 3 | 4,
    isCrit: boolean,
    volScale = 1,
    lane: CombatSfxLane = 'hero_impact'
  ) {
    if (!this.combatSfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.combatSfx.playImpact(ctx, family, tier, isCrit, volScale, lane);
  }

  public playCombatGuard(isMirror = false) {
    if (!this.combatSfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.combatSfx.playGuard(ctx, isMirror);
  }

  public playCombatHeroHurt(heavy = false) {
    if (!this.combatSfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.combatSfx.playHeroHurt(ctx, heavy);
  }

  public playCombatHeal(isRevive = false) {
    if (!this.combatSfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.combatSfx.playHeal(ctx, isRevive);
  }
}

export const audioEngine = new AudioEngineService();
