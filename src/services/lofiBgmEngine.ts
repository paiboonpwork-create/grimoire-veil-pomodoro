// =============================================================================
// REAL STUDIO AUDIO BGM PLAYER (24 MP3 Tracks · Hardware-Decoded · Crossfade)
// Replaces procedural Web Audio synth with clean HTML5 <audio> streaming for
// zero-noise, studio-quality JRPG Lo-Fi, Cafe Jazz & Bossa playback offline.
// =============================================================================

import { customAudioStore, isCustomBgmId, type CustomBgmId } from './customAudioStore';

export type BuiltinBgmTrackId =
  | 'sanctum'
  | 'hearthside_brew'
  | 'tavern_hearth'
  | 'emerald_meadow'
  | 'morning_stroll_v2'
  | 'elven_glade'
  | 'starlight_study'
  | 'academy_lofi'
  | 'sakura_shrine'
  | 'crystal_cavern'
  | 'midnight_cathedral'
  | 'clockwork_observatory'
  | 'boss_sanctum'
  | 'dragon_horizon'
  // JRPG Lo-Fi Collection (10)
  | 'jrpg_crystal_prelude'
  | 'jrpg_town_beginnings'
  | 'jrpg_twilight_memory'
  | 'jrpg_chrono_wind'
  | 'jrpg_rainy_citadel'
  | 'jrpg_starlight_inn'
  | 'jrpg_sky_airship'
  | 'jrpg_ancient_ruins'
  | 'jrpg_guild_tavern'
  | 'jrpg_campfire_horizon'
  | 'off';

export type BgmTrackId = BuiltinBgmTrackId | CustomBgmId;

const TRACK_FILES: Record<Exclude<BuiltinBgmTrackId, 'off'>, string> = {
  sanctum: 'sanctum.mp3',
  hearthside_brew: 'hearthside_brew.mp3',
  tavern_hearth: 'tavern_hearth.mp3',
  emerald_meadow: 'emerald_meadow.mp3',
  morning_stroll_v2: 'morning_stroll_v2.mp3',
  elven_glade: 'elven_glade.mp3',
  starlight_study: 'starlight_study.mp3',
  academy_lofi: 'academy_lofi.mp3',
  sakura_shrine: 'sakura_shrine.mp3',
  crystal_cavern: 'crystal_cavern.mp3',
  midnight_cathedral: 'midnight_cathedral.mp3',
  clockwork_observatory: 'clockwork_observatory.mp3',
  boss_sanctum: 'boss_sanctum.mp3',
  dragon_horizon: 'dragon_horizon.mp3',
  // JRPG Lo-Fi Collection (10)
  jrpg_crystal_prelude: 'jrpg_crystal_prelude.mp3',
  jrpg_town_beginnings: 'jrpg_town_beginnings.mp3',
  jrpg_twilight_memory: 'jrpg_twilight_memory.mp3',
  jrpg_chrono_wind: 'jrpg_chrono_wind.mp3',
  jrpg_rainy_citadel: 'jrpg_rainy_citadel.mp3',
  jrpg_starlight_inn: 'jrpg_starlight_inn.mp3',
  jrpg_sky_airship: 'jrpg_sky_airship.mp3',
  jrpg_ancient_ruins: 'jrpg_ancient_ruins.mp3',
  jrpg_guild_tavern: 'jrpg_guild_tavern.mp3',
  jrpg_campfire_horizon: 'jrpg_campfire_horizon.mp3',
};

function resolveTrackUrl(track: Exclude<BuiltinBgmTrackId, 'off'>): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}audio/bgm/${TRACK_FILES[track]}`;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export class LofiBgmEngine {
  private activeAudio: HTMLAudioElement | null = null;
  private activeFadeRaf: number | null = null;
  private fadingOutAudios: Set<HTMLAudioElement> = new Set();

  private currentTrack: BgmTrackId = 'off';
  private volume = 0.45;
  private running = false;
  private playGeneration = 0;

  private targetGain(): number {
    // Map user slider 0..1 cleanly to 0..0.9 for comfortable headroom with ambient/SFX
    return clamp01(this.volume * 0.9);
  }

  public setVolume(vol: number) {
    this.volume = clamp01(vol);
    // If not currently fading in, apply immediately; if fading in, the RAF loop reads targetGain() live
    if (this.activeAudio && this.activeFadeRaf === null) {
      this.activeAudio.volume = this.targetGain();
    }
  }

  public isPlaying(): boolean {
    return this.running && this.currentTrack !== 'off' && this.activeAudio !== null && !this.activeAudio.paused;
  }

  public getCurrentTrack(): BgmTrackId {
    return this.currentTrack;
  }

  private cancelActiveFade() {
    if (this.activeFadeRaf !== null) {
      window.cancelAnimationFrame(this.activeFadeRaf);
      this.activeFadeRaf = null;
    }
  }

  private releaseAudio(el: HTMLAudioElement) {
    try {
      el.pause();
      el.currentTime = 0;
      el.removeAttribute('src');
      el.load();
    } catch {
      // ignore cleanup errors
    }
  }

  private fadeOutAndDispose(el: HTMLAudioElement, durationMs = 420) {
    this.fadingOutAudios.add(el);
    const startVol = el.volume;
    if (startVol <= 0.005 || el.paused) {
      this.fadingOutAudios.delete(el);
      this.releaseAudio(el);
      return;
    }
    const startTs = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTs) / durationMs);
      // Smooth ease-out curve
      const factor = (1 - progress) * (1 - progress);
      try {
        el.volume = clamp01(startVol * factor);
      } catch {
        // ignore
      }
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        this.fadingOutAudios.delete(el);
        this.releaseAudio(el);
      }
    };
    window.requestAnimationFrame(step);
  }

  public stop() {
    this.playGeneration += 1;
    this.running = false;
    this.currentTrack = 'off';
    this.cancelActiveFade();

    if (this.activeAudio) {
      const prev = this.activeAudio;
      this.activeAudio = null;
      this.fadeOutAndDispose(prev, 350);
    }
  }

  public start(_ctx: AudioContext | null, track: BgmTrackId) {
    if (track === 'off') {
      this.stop();
      return;
    }

    let safeTrack: BgmTrackId;
    let url: string;

    if (isCustomBgmId(track)) {
      const customUrl = customAudioStore.getBlobUrl(track);
      if (!customUrl) {
        // Not hydrated yet or track removed — avoid playing wrong track
        return;
      }
      safeTrack = track;
      url = customUrl;
    } else {
      // Fallback to sanctum if an unknown legacy/corrupted track ID was saved
      const builtin: Exclude<BuiltinBgmTrackId, 'off'> =
        track in TRACK_FILES ? (track as Exclude<BuiltinBgmTrackId, 'off'>) : 'sanctum';
      safeTrack = builtin;
      url = resolveTrackUrl(builtin);
    }

    // Already playing this exact track
    if (this.running && this.currentTrack === safeTrack && this.activeAudio && !this.activeAudio.paused) {
      return;
    }

    const gen = ++this.playGeneration;
    this.cancelActiveFade();

    // Smoothly crossfade out previous track
    if (this.activeAudio) {
      const prev = this.activeAudio;
      this.activeAudio = null;
      this.fadeOutAndDispose(prev, 420);
    }

    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    this.activeAudio = audio;
    this.currentTrack = safeTrack;
    this.running = true;

    const fadeIn = () => {
      if (gen !== this.playGeneration || this.activeAudio !== audio) return;
      const startTs = performance.now();
      const durationMs = 650;
      const tick = (now: number) => {
        if (gen !== this.playGeneration || this.activeAudio !== audio) {
          this.activeFadeRaf = null;
          return;
        }
        const progress = Math.min(1, (now - startTs) / durationMs);
        // Smooth ease-in-out volume curve
        const eased = progress * progress * (3 - 2 * progress);
        try {
          audio.volume = clamp01(this.targetGain() * eased);
        } catch {
          // ignore
        }
        if (progress < 1) {
          this.activeFadeRaf = window.requestAnimationFrame(tick);
        } else {
          this.activeFadeRaf = null;
          try {
            audio.volume = this.targetGain();
          } catch {
            // ignore
          }
        }
      };
      this.activeFadeRaf = window.requestAnimationFrame(tick);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (gen !== this.playGeneration || this.activeAudio !== audio) {
            this.releaseAudio(audio);
            return;
          }
          fadeIn();
        })
        .catch(() => {
          // Autoplay blocked before first user gesture — clean up so next tap starts cleanly
          if (gen === this.playGeneration && this.activeAudio === audio) {
            this.running = false;
            this.activeAudio = null;
            this.releaseAudio(audio);
          }
        });
    } else {
      fadeIn();
    }
  }
}
