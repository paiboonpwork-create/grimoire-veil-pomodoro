import type { SpellChoreographyKind } from '../components/spellChoreography32';
import type { MageClassId, SpellSlot } from '../types/game';
import type { Pixel32VfxKind } from './pixel32Assets';

export type CombatSfxFamily =
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'water'
  | 'earth'
  | 'slash'
  | 'arcane'
  | 'void'
  | 'holy'
  | 'nature'
  | 'sonic'
  | 'chrono'
  | 'soul'
  | 'blood'
  | 'poison'
  | 'mirror'
  | 'card'
  | 'ink'
  | 'mech'
  | 'dragon'
  | 'harp'
  | 'law'
  | 'memory'
  | 'weather'
  | 'divine';

export interface CombatSfxProfileInfo {
  family: CombatSfxFamily;
  thLabel: string;
  enLabel: string;
}

export const COMBAT_SFX_PROFILES: Record<CombatSfxFamily, CombatSfxProfileInfo> = {
  fire: { family: 'fire', thLabel: 'เพลิงและอุกกาบาต', enLabel: 'Fire & Meteor' },
  ice: { family: 'ice', thLabel: 'ผลึกน้ำแข็ง', enLabel: 'Frost & Crystal' },
  lightning: { family: 'lightning', thLabel: 'สายฟ้าและพายุ', enLabel: 'Lightning & Storm' },
  water: { family: 'water', thLabel: 'คลื่นวารี', enLabel: 'Tidal Water' },
  earth: { family: 'earth', thLabel: 'ปฐพีและค้อนรูน', enLabel: 'Earth & Runic Hammer' },
  slash: { family: 'slash', thLabel: 'คมดาบเวทย์และกรงเล็บ', enLabel: 'Arcane Blade & Claw' },
  arcane: { family: 'arcane', thLabel: 'ลำแสงอาเคนและดารา', enLabel: 'Arcane Beam & Starlight' },
  void: { family: 'void', thLabel: 'มิติมืดและแรงโน้มถ่วง', enLabel: 'Void, Rift & Gravity' },
  holy: { family: 'holy', thLabel: 'แสงศักดิ์สิทธิ์และเกราะ', enLabel: 'Holy Light & Barrier' },
  nature: { family: 'nature', thLabel: 'พฤกษาและปรุงยา', enLabel: 'Nature & Alchemy' },
  sonic: { family: 'sonic', thLabel: 'คลื่นเสียงและจิตสัมผัส', enLabel: 'Sonic Wave & Spirit' },
  chrono: { family: 'chrono', thLabel: 'กาลเวลา', enLabel: 'Chrono & Time' },
  soul: { family: 'soul', thLabel: 'วิญญาณและคำสาป', enLabel: 'Necromancy Soul & Curse' },
  blood: { family: 'blood', thLabel: 'เวทย์โลหิต', enLabel: 'Blood Magic' },
  poison: { family: 'poison', thLabel: 'พิษและกรดกัดกร่อน', enLabel: 'Plague & Venom' },
  mirror: { family: 'mirror', thLabel: 'กระจกและผลึกปริซึม', enLabel: 'Mirror & Prism Glass' },
  card: { family: 'card', thLabel: 'ไพ่ทาโรต์แห่งชะตา', enLabel: 'Tarot & Fate Cards' },
  ink: { family: 'ink', thLabel: 'พู่กันหมึกเวทย์', enLabel: 'Calligraphy Ink' },
  mech: { family: 'mech', thLabel: 'จักรกลและปืนใหญ่อีเธอร์', enLabel: 'Magitech & Aether Cannon' },
  dragon: { family: 'dragon', thLabel: 'เพลิงมังกรบรรพกาล', enLabel: 'Dragonfire & Roar' },
  harp: { family: 'harp', thLabel: 'พิณฮาร์ปและท่วงทำนอง', enLabel: 'Celestial Harp & Melody' },
  law: { family: 'law', thLabel: 'ค้อนพิพากษาและบัญญัติกฎ', enLabel: 'Judicial Gavel & Decree' },
  memory: { family: 'memory', thLabel: 'ย้อนความทรงจำอาคาชิก', enLabel: 'Akashic Memory Rewind' },
  weather: { family: 'weather', thLabel: 'มรสุมและพายุสี่ฤดู', enLabel: 'Typhoon & Sky Tempest' },
  divine: { family: 'divine', thLabel: 'ระฆังสวรรค์และเศษเสี้ยวเทพ', enLabel: 'Celestial Bell & Godshard' },
};

/**
 * Resolves the ideal Combat SFX family from the active spell choreography,
 * class archetype, and spell slot so every class & skill sounds authentic to its theme.
 */
export function resolveCombatSfxFamily(
  kind: SpellChoreographyKind,
  classId?: MageClassId,
  slot?: SpellSlot
): CombatSfxFamily {
  // Support / Neutral special slots take priority
  if (slot === 'soul_mirror') return 'mirror';
  if (slot === 'aether_mend' || slot === 'panacea' || slot === 'arcane_barrier' || slot === 'aether_sanctuary') {
    return 'holy';
  }
  if (slot === 'phoenix_veil') return 'fire';
  if (slot === 'libra' || slot === 'quickstep' || slot === 'scholars_chant' || slot === 'chrono_bookmark') {
    return 'chrono';
  }
  if (slot === 'neutral_eclipse') return 'void';
  if (slot === 'neutral_prism') return 'mirror';
  if (slot === 'neutral_nova') return 'sonic';
  if (slot === 'neutral_bolt' || slot === 'spell_shatter' || slot === 'comet_barrage' || slot === 'supernova_singularity' || slot === 'chain_resonance' || slot === 'dualcast' || slot === 'grimoire_overdrive') {
    return 'arcane';
  }
  if (slot === 'neutral_starfall') return 'arcane';

  // Class-specific elemental identity overrides (strictly authentic per archetype)
  if (classId) {
    switch (classId) {
      case 'pyromancer':
      case 'apocalypse':
        return 'fire';
      case 'dragonmage':
        return 'dragon';
      case 'cryomancer':
        return 'ice';
      case 'stormcaller':
        return 'lightning';
      case 'hydromancer':
        return 'water';
      case 'inkmage':
        return 'ink';
      case 'geomancer':
      case 'runesmith':
        return 'earth';
      case 'spellblade':
        return 'slash';
      case 'voidweaver':
      case 'gravimancer':
      case 'riftwalker':
        return 'void';
      case 'necromancer':
      case 'hexwarlock':
      case 'shadowarch':
        return 'soul';
      case 'bloodmage':
        return 'blood';
      case 'plaguemage':
        return 'poison';
      case 'paladin_sage':
        return 'holy';
      case 'mirrormage':
        return 'mirror';
      case 'empathmage':
        return kind === 'holy_pillar' ? 'holy' : 'sonic';
      case 'druid':
        return 'nature';
      case 'alchemist':
        return kind === 'fire_vortex' ? 'fire' : 'nature';
      case 'arcanebard':
        return 'harp';
      case 'summoner':
        return kind === 'holy_pillar' ? 'holy' : 'sonic';
      case 'illusionist':
        return kind === 'soul_mirror' ? 'mirror' : 'sonic';
      case 'chronomancer':
        return 'chrono';
      case 'fatemage':
        return 'card';
      case 'artificer':
        return 'mech';
      case 'astromancer':
        return 'arcane';
      case 'lawmage':
        return 'law';
      case 'memorymage':
        return 'memory';
      case 'weathercaller':
        return 'weather';
      case 'godshard':
        return 'divine';
    }
  }

  switch (kind) {
    case 'fire_vortex':
    case 'meteor_rain':
    case 'phoenix_veil':
      return 'fire';
    case 'ice_spires':
      return 'ice';
    case 'lightning_chain':
      return 'lightning';
    case 'tidal_surge':
      return 'water';
    case 'earth_eruption':
    case 'runic_hammer':
      return 'earth';
    case 'dash_omnislash':
      return 'slash';
    case 'crimson_spears':
      return 'blood';
    case 'spectral_scythe':
      return 'soul';
    case 'void_singularity':
      return 'void';
    case 'soul_mirror':
      return 'mirror';
    case 'holy_pillar':
    case 'aether_sanctuary':
      return 'holy';
    case 'vine_entangle':
    case 'alch_flasks':
      return 'nature';
    case 'sonic_waves':
    case 'spirit_flock':
      return 'sonic';
    case 'chrono_clock':
    case 'chrono_bookmark':
      return 'chrono';
    default:
      return 'arcane';
  }
}

/**
 * Resolves Combat SFX family for pet skills, ally projectiles, and enemy signature attacks.
 */
export function resolveProjectileSfxFamily(vfxKind: Pixel32VfxKind, customVfxKey?: string): CombatSfxFamily {
  const key = (customVfxKey || '').toLowerCase();
  if (key.includes('lawmage') || key.includes('verdict') || key.includes('gavel')) return 'law';
  if (key.includes('memorymage') || key.includes('akashic')) return 'memory';
  if (key.includes('weathercaller') || key.includes('typhoon') || key.includes('cyclone')) return 'weather';
  if (key.includes('godshard') || key.includes('apotheosis') || key.includes('divine')) return 'divine';
  if (key.includes('dragon') || key.includes('wyrm')) return 'dragon';
  if (key.includes('pyro') || key.includes('apocalypse') || key.includes('flame') || key.includes('fire')) return 'fire';
  if (key.includes('cryo') || key.includes('frost') || key.includes('ice')) return 'ice';
  if (key.includes('storm') || key.includes('lightning') || key.includes('volt')) return 'lightning';
  if (key.includes('ink') || key.includes('calligraphy')) return 'ink';
  if (key.includes('hydro') || key.includes('water') || key.includes('tidal')) return 'water';
  if (key.includes('geo') || key.includes('rune') || key.includes('earth') || key.includes('quake')) return 'earth';
  if (key.includes('blood') || key.includes('vamp') || key.includes('crimson')) return 'blood';
  if (key.includes('plague') || key.includes('poison') || key.includes('venom') || key.includes('spore')) return 'poison';
  if (key.includes('necro') || key.includes('hex') || key.includes('lich') || key.includes('ghost') || key.includes('shadowarch') || key.includes('wraith')) return 'soul';
  if (key.includes('blade') || key.includes('claw') || key.includes('slash')) return 'slash';
  if (key.includes('void') || key.includes('gravi') || key.includes('rift') || key.includes('shadow')) return 'void';
  if (key.includes('mirror') || key.includes('prism')) return 'mirror';
  if (key.includes('fate') || key.includes('tarot') || key.includes('card')) return 'card';
  if (key.includes('artificer') || key.includes('mech') || key.includes('turret') || key.includes('cannon')) return 'mech';
  if (key.includes('bard') || key.includes('harp') || key.includes('melody')) return 'harp';
  if (key.includes('paladin') || key.includes('holy')) return 'holy';
  if (key.includes('druid') || key.includes('alch') || key.includes('blossom')) return 'nature';
  if (key.includes('illusion') || key.includes('summon') || key.includes('empath') || key.includes('sonic')) return 'sonic';
  if (key.includes('chrono')) return 'chrono';

  switch (vfxKind) {
    case 'fire':
    case 'explosion':
      return 'fire';
    case 'lightning':
      return 'lightning';
    case 'water_splash':
      return 'water';
    case 'slash':
      return 'slash';
    case 'heal_aura':
      return 'holy';
    case 'sparkle':
      return 'arcane';
    case 'hit_impact':
      return 'earth';
    default:
      return 'arcane';
  }
}

export type CombatSfxSampleKey =
  | `${CombatSfxFamily}_cast`
  | `${CombatSfxFamily}_impact`
  | 'crit_overlay'
  | 'guard_block'
  | 'mirror_reflect'
  | 'hero_hurt'
  | 'heal_chime'
  | 'phoenix_revive';

const STUDIO_SFX_FILES: Record<CombatSfxSampleKey, string> = {
  fire_cast: 'sfx_fire_cast.mp3',
  fire_impact: 'sfx_fire_impact.mp3',
  ice_cast: 'sfx_ice_cast.mp3',
  ice_impact: 'sfx_ice_impact.mp3',
  lightning_cast: 'sfx_lightning_cast.mp3',
  lightning_impact: 'sfx_lightning_impact.mp3',
  water_cast: 'sfx_water_cast.mp3',
  water_impact: 'sfx_water_impact.mp3',
  earth_cast: 'sfx_earth_cast.mp3',
  earth_impact: 'sfx_earth_impact.mp3',
  slash_cast: 'sfx_slash_cast.mp3',
  slash_impact: 'sfx_slash_impact.mp3',
  arcane_cast: 'sfx_arcane_cast.mp3',
  arcane_impact: 'sfx_arcane_impact.mp3',
  void_cast: 'sfx_void_cast.mp3',
  void_impact: 'sfx_void_impact.mp3',
  holy_cast: 'sfx_holy_cast.mp3',
  holy_impact: 'sfx_holy_impact.mp3',
  nature_cast: 'sfx_nature_cast.mp3',
  nature_impact: 'sfx_nature_impact.mp3',
  sonic_cast: 'sfx_sonic_cast.mp3',
  sonic_impact: 'sfx_sonic_impact.mp3',
  chrono_cast: 'sfx_chrono_cast.mp3',
  chrono_impact: 'sfx_chrono_impact.mp3',
  soul_cast: 'sfx_soul_cast.mp3',
  soul_impact: 'sfx_soul_impact.mp3',
  blood_cast: 'sfx_blood_cast.mp3',
  blood_impact: 'sfx_blood_impact.mp3',
  poison_cast: 'sfx_poison_cast.mp3',
  poison_impact: 'sfx_poison_impact.mp3',
  mirror_cast: 'sfx_mirror_cast.mp3',
  mirror_impact: 'sfx_mirror_impact.mp3',
  card_cast: 'sfx_card_cast.mp3',
  card_impact: 'sfx_card_impact.mp3',
  ink_cast: 'sfx_ink_cast.mp3',
  ink_impact: 'sfx_ink_impact.mp3',
  mech_cast: 'sfx_mech_cast.mp3',
  mech_impact: 'sfx_mech_impact.mp3',
  dragon_cast: 'sfx_dragon_cast.mp3',
  dragon_impact: 'sfx_dragon_impact.mp3',
  harp_cast: 'sfx_harp_cast.mp3',
  harp_impact: 'sfx_harp_impact.mp3',
  law_cast: 'sfx_law_cast.mp3',
  law_impact: 'sfx_law_impact.mp3',
  memory_cast: 'sfx_memory_cast.mp3',
  memory_impact: 'sfx_memory_impact.mp3',
  weather_cast: 'sfx_weather_cast.mp3',
  weather_impact: 'sfx_weather_impact.mp3',
  divine_cast: 'sfx_divine_cast.mp3',
  divine_impact: 'sfx_divine_impact.mp3',
  crit_overlay: 'sfx_crit_overlay.mp3',
  guard_block: 'sfx_guard_block.mp3',
  mirror_reflect: 'sfx_mirror_reflect.mp3',
  hero_hurt: 'sfx_hero_hurt.mp3',
  heal_chime: 'sfx_heal_chime.mp3',
  phoenix_revive: 'sfx_phoenix_revive.mp3',
};

function resolveStudioSfxUrl(filename: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}audio/sfx/${filename}`;
}

export type CombatSfxLane = 'hero_cast' | 'hero_impact' | 'companion' | 'enemy' | 'reaction';

interface ActiveVoice {
  src: AudioBufferSourceNode;
  gain: GainNode;
  endAt: number;
}

export class CombatSfxSynthesizer {
  private noiseBuffer: AudioBuffer | null = null;
  private noiseCtx: AudioContext | null = null;
  private lastPlayTime: Record<string, number> = {};
  private sampleCache: Map<CombatSfxSampleKey, AudioBuffer> = new Map();
  private sampleCtx: AudioContext | null = null;
  private loadingKeys: Set<CombatSfxSampleKey> = new Set();
  private preloadStarted = false;

  // Master Combat Bus (DynamicsCompressor + Master Gain) to prevent clipping/muddy overlap
  private busCtx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private activeLaneVoice: Partial<Record<CombatSfxLane, ActiveVoice>> = {};

  private ensureMasterBus(ctx: AudioContext): AudioNode {
    if (this.masterBus && this.busCtx === ctx) {
      return this.masterBus;
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;

    const bus = ctx.createGain();
    bus.gain.value = 0.92;
    bus.connect(comp);
    comp.connect(ctx.destination);

    this.busCtx = ctx;
    this.masterBus = bus;
    this.activeLaneVoice = {};
    return bus;
  }

  /**
   * Smoothly fades out & stops any currently playing voice in the given lane
   * so consecutive spells or Cast -> Impact transitions never overlap muddily.
   */
  private chokeLane(ctx: AudioContext, lane: CombatSfxLane, fadeSec = 0.055) {
    const prev = this.activeLaneVoice[lane];
    if (!prev) return;
    delete this.activeLaneVoice[lane];
    const now = ctx.currentTime;
    if (now >= prev.endAt) return;
    try {
      prev.gain.gain.cancelScheduledValues(now);
      prev.gain.gain.setValueAtTime(Math.max(0.0002, prev.gain.gain.value), now);
      prev.gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      prev.src.stop(now + fadeSec + 0.015);
    } catch {
      // Already stopped
    }
  }

  /**
   * Trims leading silence/pre-noise accurately and normalizes RMS loudness
   * specifically over the first 0.9s active punch window (so long 3-8s reverb tails
   * don't skew loudness normalization).
   */
  private trimAndNormalizeBuffer(ctx: AudioContext, decoded: AudioBuffer): AudioBuffer {
    const sr = decoded.sampleRate;
    const total = decoded.length;
    const chCount = Math.min(2, decoded.numberOfChannels);
    if (total < 64) return decoded;

    const ch0 = decoded.getChannelData(0);
    const ch1 = chCount > 1 ? decoded.getChannelData(1) : ch0;

    // 1. Find real transient onset (skip leading silence / faint pre-roll up to 320ms)
    const maxLeadTrim = Math.min(Math.floor(sr * 0.32), Math.floor(total * 0.35));
    const leadThresh = 0.012;
    let startIdx = 0;
    while (startIdx < maxLeadTrim && Math.abs(ch0[startIdx]) < leadThresh && Math.abs(ch1[startIdx]) < leadThresh) {
      startIdx++;
    }
    startIdx = Math.max(0, startIdx - Math.floor(sr * 0.004));

    // 2. Cap stored buffer at 1.6s max (plenty for Phoenix Revive, trims wasteful 5-8s tails!)
    const maxKeepSamples = Math.floor(sr * 1.6);
    const rawEnd = Math.min(total - 1, startIdx + maxKeepSamples);
    const tailThresh = 0.002;
    let endIdx = rawEnd;
    while (endIdx > startIdx + 64 && Math.abs(ch0[endIdx]) < tailThresh && Math.abs(ch1[endIdx]) < tailThresh) {
      endIdx--;
    }
    endIdx = Math.min(rawEnd, endIdx + Math.floor(sr * 0.02));

    const trimmedLen = endIdx - startIdx + 1;
    if (trimmedLen < 64) return decoded;

    // 3. Measure RMS over the active first 0.85s window so normalization is consistent
    const rmsEnd = Math.min(endIdx, startIdx + Math.floor(sr * 0.85));
    let sumSq = 0;
    let peak = 0;
    let counted = 0;
    for (let i = startIdx; i <= rmsEnd; i += 2) {
      const aL = Math.abs(ch0[i]);
      const aR = Math.abs(ch1[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
      sumSq += aL * aL + aR * aR;
      counted += 2;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, counted));
    const targetRms = 0.145;
    let gain = rms > 0.005 ? targetRms / rms : 1.0;
    gain = Math.max(0.45, Math.min(2.0, gain));
    if (peak * gain > 0.86) {
      gain = 0.86 / Math.max(peak, 0.001);
    }

    const out = ctx.createBuffer(chCount, trimmedLen, sr);
    const fadeOutLen = Math.min(Math.floor(sr * 0.04), Math.floor(trimmedLen * 0.2));
    for (let ch = 0; ch < chCount; ch++) {
      const src = ch === 0 ? ch0 : ch1;
      const dest = out.getChannelData(ch);
      for (let i = 0; i < trimmedLen; i++) {
        let s = src[startIdx + i] * gain;
        if (i >= trimmedLen - fadeOutLen) {
          s *= (trimmedLen - i) / Math.max(1, fadeOutLen);
        }
        dest[i] = s;
      }
    }
    return out;
  }

  private ensureSampleLoaded(ctx: AudioContext, key: CombatSfxSampleKey): AudioBuffer | null {
    if (this.sampleCtx !== ctx) {
      this.sampleCache.clear();
      this.loadingKeys.clear();
      this.preloadStarted = false;
      this.sampleCtx = ctx;
    }
    const cached = this.sampleCache.get(key);
    if (cached) return cached;
    if (this.loadingKeys.has(key)) return null;

    this.loadingKeys.add(key);
    const url = resolveStudioSfxUrl(STUDIO_SFX_FILES[key]);
    void fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        if (this.sampleCtx === ctx) {
          this.sampleCache.set(key, this.trimAndNormalizeBuffer(ctx, decoded));
        }
      })
      .catch(() => {
        // Fallback to procedural Web Audio synthesis
      })
      .finally(() => {
        this.loadingKeys.delete(key);
      });
    return null;
  }

  public preloadAll(ctx: AudioContext) {
    if (this.sampleCtx !== ctx) {
      this.sampleCache.clear();
      this.loadingKeys.clear();
      this.preloadStarted = false;
      this.sampleCtx = ctx;
    }
    if (this.preloadStarted) return;
    this.preloadStarted = true;
    (Object.keys(STUDIO_SFX_FILES) as CombatSfxSampleKey[]).forEach((key) => {
      this.ensureSampleLoaded(ctx, key);
    });
  }

  private playSampleBuffer(
    ctx: AudioContext,
    key: CombatSfxSampleKey,
    gainLevel: number,
    options: {
      lane?: CombatSfxLane;
      maxDurationSec: number;
      releaseSec?: number;
      baseRate?: number;
      rateJitter?: number;
      startOffset?: number;
    }
  ): boolean {
    const buf = this.ensureSampleLoaded(ctx, key);
    if (!buf) return false;

    const {
      lane,
      maxDurationSec,
      releaseSec = 0.14,
      baseRate = 1.0,
      rateJitter = 0.045,
      startOffset = 0,
    } = options;

    if (lane) {
      this.chokeLane(ctx, lane, 0.05);
    }

    const now = ctx.currentTime + startOffset;
    const rate = Math.max(0.8, Math.min(1.35, baseRate * (1 + (Math.random() * 2 - 1) * rateJitter)));
    const effectiveDur = Math.min(buf.duration / rate, maxDurationSec);
    const fadeStart = Math.max(0.04, effectiveDur - Math.min(releaseSec, effectiveDur * 0.45));

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;

    const g = ctx.createGain();
    const peak = Math.max(0.01, Math.min(0.85, gainLevel));
    g.gain.setValueAtTime(0.0002, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.008);
    g.gain.setValueAtTime(peak, now + fadeStart);
    g.gain.exponentialRampToValueAtTime(0.0001, now + effectiveDur);

    src.connect(g);
    g.connect(this.ensureMasterBus(ctx));
    src.start(now);
    src.stop(now + effectiveDur + 0.02);

    if (lane) {
      this.activeLaneVoice[lane] = { src, gain: g, endAt: now + effectiveDur };
    }
    return true;
  }

  private canPlay(channel: string, minGapMs = 75): boolean {
    const now = performance.now();
    const prev = this.lastPlayTime[channel] || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayTime[channel] = now;
    return true;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseCtx === ctx) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Slightly warm pink-ish noise for pleasant non-harsh elemental SFX
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.24) * 1.65));
    }
    this.noiseBuffer = buf;
    this.noiseCtx = ctx;
    return buf;
  }

  private playFilteredNoise(
    ctx: AudioContext,
    startOffset: number,
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q: number,
    peakGain: number,
    attack = 0.012
  ) {
    const now = ctx.currentTime + startOffset;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(40, freqStart), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ensureMasterBus(ctx));
    src.start(now, Math.random() * 0.35, duration + 0.04);
    src.stop(now + duration + 0.05);
  }

  private playSweepOsc(
    ctx: AudioContext,
    startOffset: number,
    duration: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    peakGain: number,
    attack = 0.01
  ) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(28, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, freqEnd), now + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(this.ensureMasterBus(ctx));
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /**
   * Plays the skill launch / cast sound tailored to the elemental family, tier (0..4),
   * actor lane, and exact visual cast-to-impact window (seconds) so Cast never bleeds over Impact!
   */
  public playCast(
    ctx: AudioContext,
    family: CombatSfxFamily,
    tier: 0 | 1 | 2 | 3 | 4,
    volScale = 1,
    lane: CombatSfxLane = 'hero_cast',
    castWindowSec?: number
  ) {
    const minGap = lane === 'companion' ? 420 : lane === 'enemy' ? 320 : 180;
    if (!this.canPlay(`cast_${lane}`, minGap)) return;

    const maxDur = castWindowSec
      ? Math.max(0.36, Math.min(0.88, castWindowSec + 0.08))
      : 0.48 + tier * 0.07;
    const sampleGain = (lane === 'companion' ? 0.19 : lane === 'enemy' ? 0.21 : 0.27) * (0.78 + tier * 0.07) * volScale;
    // Gently speed up longer cast clips so the gesture completes crisply inside the cast window
    const baseRate = family === 'earth' || family === 'void' || family === 'holy' ? 1.14 : 1.08;
    if (
      this.playSampleBuffer(ctx, `${family}_cast`, sampleGain, {
        lane,
        maxDurationSec: maxDur,
        releaseSec: 0.12,
        baseRate,
        rateJitter: 0.045,
      })
    ) {
      return;
    }

    const jitter = 0.94 + Math.random() * 0.12;
    const tierGain = (0.72 + tier * 0.11) * volScale;

    switch (family) {
      case 'fire':
        this.playFilteredNoise(ctx, 0, 0.22 + tier * 0.04, 'bandpass', 260 * jitter, 1150 * jitter, 1.3, 0.075 * tierGain, 0.03);
        this.playSweepOsc(ctx, 0, 0.16, 'triangle', 150 * jitter, 90 * jitter, 0.045 * tierGain);
        break;
      case 'ice':
        this.playSweepOsc(ctx, 0, 0.18, 'sine', 1320 * jitter, 1980 * jitter, 0.048 * tierGain, 0.008);
        this.playSweepOsc(ctx, 0.035, 0.2, 'triangle', 1760 * jitter, 2480 * jitter, 0.034 * tierGain, 0.008);
        this.playFilteredNoise(ctx, 0, 0.14, 'highpass', 3200, 5600, 1.2, 0.028 * tierGain);
        break;
      case 'lightning':
        this.playFilteredNoise(ctx, 0, 0.12, 'bandpass', 2200 * jitter, 4800 * jitter, 2.2, 0.068 * tierGain, 0.004);
        this.playSweepOsc(ctx, 0, 0.11, 'sawtooth', 780 * jitter, 210 * jitter, 0.038 * tierGain, 0.004);
        if (tier >= 2) {
          this.playSweepOsc(ctx, 0.05, 0.1, 'square', 1120 * jitter, 340 * jitter, 0.024 * tierGain, 0.004);
        }
        break;
      case 'water':
        this.playFilteredNoise(ctx, 0, 0.24 + tier * 0.03, 'bandpass', 320 * jitter, 1380 * jitter, 2.0, 0.072 * tierGain, 0.04);
        this.playSweepOsc(ctx, 0.03, 0.14, 'sine', 420 * jitter, 680 * jitter, 0.032 * tierGain);
        break;
      case 'earth':
        this.playSweepOsc(ctx, 0, 0.2, 'triangle', 130 * jitter, 52 * jitter, 0.075 * tierGain, 0.008);
        this.playFilteredNoise(ctx, 0, 0.2, 'lowpass', 540, 180, 1.2, 0.068 * tierGain, 0.015);
        break;
      case 'slash':
        this.playFilteredNoise(ctx, 0, 0.11, 'highpass', 1400 * jitter, 4600 * jitter, 1.4, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.13, 'triangle', 920 * jitter, 380 * jitter, 0.04 * tierGain, 0.004);
        break;
      case 'void':
      case 'soul':
        this.playSweepOsc(ctx, 0, 0.26, 'sawtooth', 220 * jitter, 76 * jitter, 0.04 * tierGain, 0.03);
        this.playSweepOsc(ctx, 0.02, 0.26, 'sine', 165 * jitter, 58 * jitter, 0.055 * tierGain, 0.03);
        break;
      case 'blood':
        this.playFilteredNoise(ctx, 0, 0.22, 'bandpass', 240 * jitter, 780 * jitter, 2.2, 0.068 * tierGain, 0.025);
        this.playSweepOsc(ctx, 0, 0.18, 'sine', 140 * jitter, 72 * jitter, 0.055 * tierGain, 0.015);
        break;
      case 'holy':
        [523.25, 659.25, 783.99].forEach((f, idx) => {
          this.playSweepOsc(ctx, idx * 0.035, 0.28, 'sine', f * jitter, f * jitter * 1.02, 0.038 * tierGain, 0.015);
        });
        break;
      case 'nature':
      case 'poison':
        this.playSweepOsc(ctx, 0, 0.12, 'sine', 290 * jitter, 640 * jitter, 0.044 * tierGain, 0.01);
        this.playFilteredNoise(ctx, 0.02, 0.15, 'bandpass', 900 * jitter, 2200 * jitter, 1.8, 0.048 * tierGain);
        break;
      case 'sonic':
        [440, 554.37, 659.25].forEach((f, idx) => {
          this.playSweepOsc(ctx, idx * 0.03, 0.22, 'triangle', f * jitter, f * jitter * 1.04, 0.034 * tierGain, 0.01);
        });
        break;
      case 'chrono':
        this.playSweepOsc(ctx, 0, 0.045, 'triangle', 1480 * jitter, 980 * jitter, 0.048 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.075, 0.055, 'triangle', 1860 * jitter, 1240 * jitter, 0.044 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.04, 0.2, 'sine', 660 * jitter, 990 * jitter, 0.03 * tierGain, 0.02);
        break;
      case 'arcane':
      default:
        this.playSweepOsc(ctx, 0, 0.18, 'triangle', 380 * jitter, 820 * jitter, 0.046 * tierGain, 0.012);
        this.playSweepOsc(ctx, 0.03, 0.2, 'sine', 570 * jitter, 1140 * jitter, 0.034 * tierGain, 0.015);
        break;
    }
  }

  /**
   * Plays the skill impact / hit sound with smooth Cast->Impact handoff choking
   * and tight duration envelopes so rapid hits stay crystal-clear.
   */
  public playImpact(
    ctx: AudioContext,
    family: CombatSfxFamily,
    tier: 0 | 1 | 2 | 3 | 4,
    isCrit: boolean,
    volScale = 1,
    lane: CombatSfxLane = 'hero_impact'
  ) {
    const minGap = lane === 'companion' ? 380 : 140;
    if (!this.canPlay(`impact_${lane}`, minGap)) return;

    // Cross-fade out hero's Cast voice right as Impact lands so Cast never muddies Impact!
    if (lane === 'hero_impact') {
      this.chokeLane(ctx, 'hero_cast', 0.065);
    }

    const maxDur = lane === 'companion' ? 0.62 : 0.72 + tier * 0.1 + (isCrit ? 0.1 : 0);
    const sampleGain = (lane === 'companion' ? 0.22 : 0.34) * (0.78 + tier * 0.07 + (isCrit ? 0.08 : 0)) * volScale;
    const baseRate = family === 'fire' || family === 'earth' || family === 'void' ? 1.08 : 1.04;
    if (
      this.playSampleBuffer(ctx, `${family}_impact`, sampleGain, {
        lane,
        maxDurationSec: maxDur,
        releaseSec: 0.18,
        baseRate,
        rateJitter: 0.055,
      })
    ) {
      if (isCrit && lane === 'hero_impact') {
        this.playSampleBuffer(ctx, 'crit_overlay', 0.27 * volScale, {
          lane: 'reaction',
          maxDurationSec: 0.55,
          releaseSec: 0.14,
          rateJitter: 0.035,
          startOffset: 0.02,
        });
      }
      return;
    }

    const jitter = 0.92 + Math.random() * 0.16;
    const tierGain = (0.76 + tier * 0.1 + (isCrit ? 0.16 : 0)) * volScale;

    switch (family) {
      case 'fire':
        this.playSweepOsc(ctx, 0, 0.22 + tier * 0.03, 'sine', 135 * jitter, 38 * jitter, 0.095 * tierGain, 0.005);
        this.playFilteredNoise(ctx, 0, 0.24 + tier * 0.04, 'lowpass', 1400 * jitter, 260, 0.9, 0.085 * tierGain, 0.006);
        break;
      case 'ice':
        this.playFilteredNoise(ctx, 0, 0.16, 'highpass', 2400 * jitter, 5200, 1.5, 0.068 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0, 0.14, 'triangle', 1680 * jitter, 720 * jitter, 0.052 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.02, 0.18, 'sine', 2420 * jitter, 1180 * jitter, 0.036 * tierGain, 0.004);
        break;
      case 'lightning':
        this.playFilteredNoise(ctx, 0, 0.15, 'bandpass', 2600 * jitter, 780, 1.3, 0.082 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0, 0.19, 'sawtooth', 320 * jitter, 55 * jitter, 0.052 * tierGain, 0.004);
        break;
      case 'water':
        this.playFilteredNoise(ctx, 0, 0.22, 'bandpass', 1200 * jitter, 420, 1.1, 0.075 * tierGain, 0.008);
        this.playSweepOsc(ctx, 0, 0.14, 'sine', 260 * jitter, 110 * jitter, 0.06 * tierGain, 0.006);
        break;
      case 'earth':
        this.playSweepOsc(ctx, 0, 0.24, 'triangle', 118 * jitter, 34 * jitter, 0.105 * tierGain, 0.004);
        this.playFilteredNoise(ctx, 0, 0.2, 'lowpass', 720, 140, 1.0, 0.082 * tierGain, 0.005);
        break;
      case 'slash':
        this.playFilteredNoise(ctx, 0, 0.1, 'bandpass', 2800 * jitter, 1100, 1.6, 0.072 * tierGain, 0.002);
        this.playSweepOsc(ctx, 0, 0.13, 'sawtooth', 460 * jitter, 120 * jitter, 0.056 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.015, 0.14, 'triangle', 1520 * jitter, 1120 * jitter, 0.034 * tierGain, 0.003);
        break;
      case 'void':
      case 'soul':
        this.playSweepOsc(ctx, 0, 0.28, 'sine', 125 * jitter, 32 * jitter, 0.1 * tierGain, 0.006);
        this.playSweepOsc(ctx, 0.01, 0.22, 'sawtooth', 195 * jitter, 62 * jitter, 0.042 * tierGain, 0.008);
        break;
      case 'blood':
        this.playFilteredNoise(ctx, 0, 0.2, 'bandpass', 880 * jitter, 260, 1.4, 0.072 * tierGain, 0.006);
        this.playSweepOsc(ctx, 0, 0.19, 'sine', 150 * jitter, 42 * jitter, 0.088 * tierGain, 0.005);
        break;
      case 'holy':
        this.playSweepOsc(ctx, 0, 0.18, 'sine', 240 * jitter, 110 * jitter, 0.055 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.28, 'sine', 1046.5 * jitter, 1046.5 * jitter, 0.046 * tierGain, 0.006);
        this.playSweepOsc(ctx, 0.03, 0.3, 'triangle', 1567.98 * jitter, 1567.98 * jitter, 0.03 * tierGain, 0.006);
        break;
      case 'nature':
      case 'poison':
        this.playFilteredNoise(ctx, 0, 0.18, 'bandpass', 1800 * jitter, 760, 1.8, 0.064 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0, 0.15, 'triangle', 260 * jitter, 88 * jitter, 0.062 * tierGain, 0.005);
        break;
      case 'sonic':
        this.playSweepOsc(ctx, 0, 0.2, 'triangle', 330 * jitter, 110 * jitter, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.015, 0.24, 'sine', 880 * jitter, 660 * jitter, 0.042 * tierGain, 0.008);
        break;
      case 'chrono':
        this.playSweepOsc(ctx, 0, 0.24, 'sine', 420 * jitter, 180 * jitter, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.02, 0.22, 'triangle', 1320 * jitter, 1180 * jitter, 0.04 * tierGain, 0.004);
        break;
      case 'arcane':
      default:
        this.playSweepOsc(ctx, 0, 0.17, 'triangle', 280 * jitter, 72 * jitter, 0.072 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.22, 'sine', 980 * jitter, 620 * jitter, 0.044 * tierGain, 0.005);
        break;
    }

    if (isCrit) {
      this.playSweepOsc(ctx, 0.02, 0.24, 'triangle', 1174.66 * jitter, 1567.98 * jitter, 0.052 * volScale, 0.004);
      this.playSweepOsc(ctx, 0.05, 0.26, 'sine', 1760 * jitter, 1760 * jitter, 0.036 * volScale, 0.005);
    }
  }

  /**
   * Crisp shield block / guard / mirror deflection chime.
   */
  public playGuard(ctx: AudioContext, isMirror = false) {
    if (!this.canPlay('guard', 220)) return;
    if (
      this.playSampleBuffer(ctx, isMirror ? 'mirror_reflect' : 'guard_block', isMirror ? 0.32 : 0.28, {
        lane: 'reaction',
        maxDurationSec: isMirror ? 0.65 : 0.48,
        releaseSec: 0.14,
        rateJitter: 0.04,
      })
    ) {
      return;
    }
    const jitter = 0.96 + Math.random() * 0.08;
    if (isMirror) {
      this.playSweepOsc(ctx, 0, 0.22, 'sine', 1046.5 * jitter, 1567.98 * jitter, 0.055, 0.004);
      this.playSweepOsc(ctx, 0.03, 0.26, 'triangle', 1318.5 * jitter, 1975.5 * jitter, 0.04, 0.004);
    } else {
      this.playSweepOsc(ctx, 0, 0.12, 'triangle', 740 * jitter, 520 * jitter, 0.055, 0.003);
      this.playSweepOsc(ctx, 0.015, 0.15, 'sine', 1180 * jitter, 940 * jitter, 0.035, 0.003);
    }
  }

  /**
   * Distinct low thud when an enemy attack lands on the hero.
   */
  public playHeroHurt(ctx: AudioContext, heavy = false) {
    if (!this.canPlay('hero_hurt', 220)) return;
    if (
      this.playSampleBuffer(ctx, 'hero_hurt', heavy ? 0.32 : 0.24, {
        lane: 'enemy',
        maxDurationSec: heavy ? 0.46 : 0.36,
        releaseSec: 0.1,
        rateJitter: 0.05,
      })
    ) {
      return;
    }
    const jitter = 0.94 + Math.random() * 0.12;
    this.playSweepOsc(ctx, 0, heavy ? 0.2 : 0.14, 'sawtooth', (heavy ? 145 : 120) * jitter, 44 * jitter, heavy ? 0.068 : 0.048, 0.004);
    this.playFilteredNoise(ctx, 0, heavy ? 0.15 : 0.1, 'lowpass', 620, 180, 1.0, heavy ? 0.055 : 0.036, 0.004);
  }

  /**
   * Gentle warm ascending chime for mid-battle heals and Phoenix revive.
   */
  public playHeal(ctx: AudioContext, isRevive = false) {
    if (!this.canPlay('heal', 280)) return;
    if (
      this.playSampleBuffer(ctx, isRevive ? 'phoenix_revive' : 'heal_chime', isRevive ? 0.36 : 0.26, {
        lane: 'reaction',
        maxDurationSec: isRevive ? 1.35 : 0.72,
        releaseSec: isRevive ? 0.28 : 0.18,
        rateJitter: 0.025,
      })
    ) {
      return;
    }
    const notes = isRevive ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 783.99];
    notes.forEach((f, idx) => {
      this.playSweepOsc(ctx, idx * 0.065, isRevive ? 0.34 : 0.22, 'sine', f, f * 1.01, isRevive ? 0.052 : 0.036, 0.01);
    });
  }
}
