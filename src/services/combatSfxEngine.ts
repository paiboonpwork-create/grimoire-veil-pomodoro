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
  | 'chrono';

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
  slash: { family: 'slash', thLabel: 'คมดาบและหอกเงา', enLabel: 'Blade & Spear Slash' },
  arcane: { family: 'arcane', thLabel: 'ลำแสงอาเคนและดารา', enLabel: 'Arcane Beam & Starlight' },
  void: { family: 'void', thLabel: 'มิติมืดและแรงโน้มถ่วง', enLabel: 'Void, Gravity & Curse' },
  holy: { family: 'holy', thLabel: 'แสงศักดิ์สิทธิ์และเกราะ', enLabel: 'Holy Light & Barrier' },
  nature: { family: 'nature', thLabel: 'พฤกษา พิษ และปรุงยา', enLabel: 'Nature, Poison & Alchemy' },
  sonic: { family: 'sonic', thLabel: 'คลื่นเสียงและวิญญาณ', enLabel: 'Sonic Wave & Spirit' },
  chrono: { family: 'chrono', thLabel: 'กาลเวลาและโชคชะตา', enLabel: 'Chrono & Fate' },
};

/**
 * Resolves the ideal Combat SFX family from the active spell choreography,
 * class archetype, and spell slot so every class & skill sounds distinct.
 */
export function resolveCombatSfxFamily(
  kind: SpellChoreographyKind,
  classId?: MageClassId,
  slot?: SpellSlot
): CombatSfxFamily {
  // Support / Neutral special slots take priority
  if (slot === 'aether_mend' || slot === 'panacea' || slot === 'arcane_barrier' || slot === 'soul_mirror' || slot === 'aether_sanctuary') {
    return 'holy';
  }
  if (slot === 'phoenix_veil') return 'fire';
  if (slot === 'libra' || slot === 'quickstep' || slot === 'scholars_chant' || slot === 'chrono_bookmark') {
    return 'chrono';
  }
  if (slot === 'neutral_eclipse') return 'void';
  if (slot === 'neutral_prism') return 'holy';
  if (slot === 'neutral_nova') return 'sonic';
  if (slot === 'neutral_bolt' || slot === 'spell_shatter' || slot === 'comet_barrage' || slot === 'supernova_singularity' || slot === 'chain_resonance' || slot === 'dualcast' || slot === 'grimoire_overdrive') {
    return 'arcane';
  }
  if (slot === 'neutral_starfall') return 'arcane';

  // Class-specific elemental identity overrides when choreography is shared (e.g. aether_beam / meteor_rain)
  if (classId) {
    switch (classId) {
      case 'pyromancer':
      case 'dragonmage':
      case 'apocalypse':
        return 'fire';
      case 'cryomancer':
        return 'ice';
      case 'stormcaller':
        return 'lightning';
      case 'hydromancer':
        return 'water';
      case 'geomancer':
      case 'runesmith':
        return 'earth';
      case 'spellblade':
      case 'inkmage':
      case 'riftwalker':
        return 'slash';
      case 'voidweaver':
      case 'gravimancer':
      case 'necromancer':
      case 'hexwarlock':
      case 'bloodmage':
      case 'shadowarch':
        return kind === 'crimson_spears' || kind === 'spectral_scythe' ? 'slash' : 'void';
      case 'paladin_sage':
      case 'mirrormage':
      case 'empathmage':
        return 'holy';
      case 'druid':
      case 'alchemist':
      case 'plaguemage':
        return 'nature';
      case 'arcanebard':
      case 'illusionist':
      case 'summoner':
        return 'sonic';
      case 'chronomancer':
      case 'fatemage':
        return 'chrono';
      case 'astromancer':
      case 'artificer':
        return 'arcane';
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
    case 'crimson_spears':
    case 'spectral_scythe':
      return 'slash';
    case 'void_singularity':
      return 'void';
    case 'holy_pillar':
    case 'soul_mirror':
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
  if (key.includes('pyro') || key.includes('dragon') || key.includes('apocalypse') || key.includes('flame') || key.includes('fire')) return 'fire';
  if (key.includes('cryo') || key.includes('frost') || key.includes('ice')) return 'ice';
  if (key.includes('storm') || key.includes('lightning') || key.includes('volt')) return 'lightning';
  if (key.includes('hydro') || key.includes('ink') || key.includes('water') || key.includes('tidal')) return 'water';
  if (key.includes('geo') || key.includes('rune') || key.includes('earth') || key.includes('quake')) return 'earth';
  if (key.includes('blade') || key.includes('claw') || key.includes('slash') || key.includes('rift') || key.includes('blood')) return 'slash';
  if (key.includes('void') || key.includes('gravi') || key.includes('necro') || key.includes('hex') || key.includes('shadow')) return 'void';
  if (key.includes('paladin') || key.includes('mirror') || key.includes('empath') || key.includes('holy')) return 'holy';
  if (key.includes('druid') || key.includes('alch') || key.includes('plague') || key.includes('blossom') || key.includes('poison')) return 'nature';
  if (key.includes('bard') || key.includes('illusion') || key.includes('summon') || key.includes('sonic')) return 'sonic';
  if (key.includes('chrono') || key.includes('fate')) return 'chrono';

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

export class CombatSfxSynthesizer {
  private noiseBuffer: AudioBuffer | null = null;
  private noiseCtx: AudioContext | null = null;
  private lastPlayTime: Record<string, number> = {};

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
    g.connect(ctx.destination);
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
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /**
   * Plays the skill launch / cast sound tailored to the elemental family and tier (0..4).
   */
  public playCast(ctx: AudioContext, family: CombatSfxFamily, tier: 0 | 1 | 2 | 3 | 4, volScale = 1) {
    if (!this.canPlay(`cast_${family}`, 80)) return;
    const jitter = 0.94 + Math.random() * 0.12;
    const tierGain = (0.72 + tier * 0.11) * volScale;

    switch (family) {
      case 'fire':
        // Warm surging flame whoosh + ember crackle
        this.playFilteredNoise(ctx, 0, 0.22 + tier * 0.04, 'bandpass', 260 * jitter, 1150 * jitter, 1.3, 0.075 * tierGain, 0.03);
        this.playSweepOsc(ctx, 0, 0.16, 'triangle', 150 * jitter, 90 * jitter, 0.045 * tierGain);
        break;
      case 'ice':
        // Crystalline frosty shimmer chime
        this.playSweepOsc(ctx, 0, 0.18, 'sine', 1320 * jitter, 1980 * jitter, 0.048 * tierGain, 0.008);
        this.playSweepOsc(ctx, 0.035, 0.2, 'triangle', 1760 * jitter, 2480 * jitter, 0.034 * tierGain, 0.008);
        this.playFilteredNoise(ctx, 0, 0.14, 'highpass', 3200, 5600, 1.2, 0.028 * tierGain);
        break;
      case 'lightning':
        // Crisp electric arc zap
        this.playFilteredNoise(ctx, 0, 0.12, 'bandpass', 2200 * jitter, 4800 * jitter, 2.2, 0.068 * tierGain, 0.004);
        this.playSweepOsc(ctx, 0, 0.11, 'sawtooth', 780 * jitter, 210 * jitter, 0.038 * tierGain, 0.004);
        if (tier >= 2) {
          this.playSweepOsc(ctx, 0.05, 0.1, 'square', 1120 * jitter, 340 * jitter, 0.024 * tierGain, 0.004);
        }
        break;
      case 'water':
        // Flowing tidal wave sweep
        this.playFilteredNoise(ctx, 0, 0.24 + tier * 0.03, 'bandpass', 320 * jitter, 1380 * jitter, 2.0, 0.072 * tierGain, 0.04);
        this.playSweepOsc(ctx, 0.03, 0.14, 'sine', 420 * jitter, 680 * jitter, 0.032 * tierGain);
        break;
      case 'earth':
        // Deep stone rumble + anvil strike
        this.playSweepOsc(ctx, 0, 0.2, 'triangle', 130 * jitter, 52 * jitter, 0.075 * tierGain, 0.008);
        this.playFilteredNoise(ctx, 0, 0.2, 'lowpass', 540, 180, 1.2, 0.068 * tierGain, 0.015);
        break;
      case 'slash':
        // Fast blade air-slice whoosh + subtle steel ring
        this.playFilteredNoise(ctx, 0, 0.11, 'highpass', 1400 * jitter, 4600 * jitter, 1.4, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.13, 'triangle', 920 * jitter, 380 * jitter, 0.04 * tierGain, 0.004);
        break;
      case 'void':
        // Eerie dark gravity warp
        this.playSweepOsc(ctx, 0, 0.26, 'sawtooth', 220 * jitter, 76 * jitter, 0.04 * tierGain, 0.03);
        this.playSweepOsc(ctx, 0.02, 0.26, 'sine', 165 * jitter, 58 * jitter, 0.055 * tierGain, 0.03);
        break;
      case 'holy':
        // Radiant celestial major chord swell
        [523.25, 659.25, 783.99].forEach((f, idx) => {
          this.playSweepOsc(ctx, idx * 0.035, 0.28, 'sine', f * jitter, f * jitter * 1.02, 0.038 * tierGain, 0.015);
        });
        break;
      case 'nature':
        // Vine whip / alchemy bubble pop
        this.playSweepOsc(ctx, 0, 0.12, 'sine', 290 * jitter, 640 * jitter, 0.044 * tierGain, 0.01);
        this.playFilteredNoise(ctx, 0.02, 0.15, 'bandpass', 900 * jitter, 2200 * jitter, 1.8, 0.048 * tierGain);
        break;
      case 'sonic':
        // Melodic harp/wind harmonic sweep
        [440, 554.37, 659.25].forEach((f, idx) => {
          this.playSweepOsc(ctx, idx * 0.03, 0.22, 'triangle', f * jitter, f * jitter * 1.04, 0.034 * tierGain, 0.01);
        });
        break;
      case 'chrono':
        // Crisp clockwork double-tick + hourglass shimmer
        this.playSweepOsc(ctx, 0, 0.045, 'triangle', 1480 * jitter, 980 * jitter, 0.048 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.075, 0.055, 'triangle', 1860 * jitter, 1240 * jitter, 0.044 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.04, 0.2, 'sine', 660 * jitter, 990 * jitter, 0.03 * tierGain, 0.02);
        break;
      case 'arcane':
      default:
        // Resonant arcane charge-up
        this.playSweepOsc(ctx, 0, 0.18, 'triangle', 380 * jitter, 820 * jitter, 0.046 * tierGain, 0.012);
        this.playSweepOsc(ctx, 0.03, 0.2, 'sine', 570 * jitter, 1140 * jitter, 0.034 * tierGain, 0.015);
        break;
    }
  }

  /**
   * Plays the skill impact / hit sound tailored to the elemental family, tier, and crit flag.
   */
  public playImpact(
    ctx: AudioContext,
    family: CombatSfxFamily,
    tier: 0 | 1 | 2 | 3 | 4,
    isCrit: boolean,
    volScale = 1
  ) {
    if (!this.canPlay(`impact_${family}`, 70)) return;
    const jitter = 0.92 + Math.random() * 0.16;
    const tierGain = (0.76 + tier * 0.1 + (isCrit ? 0.16 : 0)) * volScale;

    switch (family) {
      case 'fire':
        // Punchy fiery detonation boom
        this.playSweepOsc(ctx, 0, 0.22 + tier * 0.03, 'sine', 135 * jitter, 38 * jitter, 0.095 * tierGain, 0.005);
        this.playFilteredNoise(ctx, 0, 0.24 + tier * 0.04, 'lowpass', 1400 * jitter, 260, 0.9, 0.085 * tierGain, 0.006);
        break;
      case 'ice':
        // Crisp crystal shatter crunch
        this.playFilteredNoise(ctx, 0, 0.16, 'highpass', 2400 * jitter, 5200, 1.5, 0.068 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0, 0.14, 'triangle', 1680 * jitter, 720 * jitter, 0.052 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.02, 0.18, 'sine', 2420 * jitter, 1180 * jitter, 0.036 * tierGain, 0.004);
        break;
      case 'lightning':
        // Sharp thunder snap + brief low rumble
        this.playFilteredNoise(ctx, 0, 0.15, 'bandpass', 2600 * jitter, 780, 1.3, 0.082 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0, 0.19, 'sawtooth', 320 * jitter, 55 * jitter, 0.052 * tierGain, 0.004);
        break;
      case 'water':
        // Splash crash + water bubble resonance
        this.playFilteredNoise(ctx, 0, 0.22, 'bandpass', 1200 * jitter, 420, 1.1, 0.075 * tierGain, 0.008);
        this.playSweepOsc(ctx, 0, 0.14, 'sine', 260 * jitter, 110 * jitter, 0.06 * tierGain, 0.006);
        break;
      case 'earth':
        // Heavy seismic slam
        this.playSweepOsc(ctx, 0, 0.24, 'triangle', 118 * jitter, 34 * jitter, 0.105 * tierGain, 0.004);
        this.playFilteredNoise(ctx, 0, 0.2, 'lowpass', 720, 140, 1.0, 0.082 * tierGain, 0.005);
        break;
      case 'slash':
        // Crisp metallic cut + sharp hit snap
        this.playFilteredNoise(ctx, 0, 0.1, 'bandpass', 2800 * jitter, 1100, 1.6, 0.072 * tierGain, 0.002);
        this.playSweepOsc(ctx, 0, 0.13, 'sawtooth', 460 * jitter, 120 * jitter, 0.056 * tierGain, 0.003);
        this.playSweepOsc(ctx, 0.015, 0.14, 'triangle', 1520 * jitter, 1120 * jitter, 0.034 * tierGain, 0.003);
        break;
      case 'void':
        // Deep implosion sub-bass + eerie overtone
        this.playSweepOsc(ctx, 0, 0.28, 'sine', 125 * jitter, 32 * jitter, 0.1 * tierGain, 0.006);
        this.playSweepOsc(ctx, 0.01, 0.22, 'sawtooth', 195 * jitter, 62 * jitter, 0.042 * tierGain, 0.008);
        break;
      case 'holy':
        // Luminous bell resonance + soft impact
        this.playSweepOsc(ctx, 0, 0.18, 'sine', 240 * jitter, 110 * jitter, 0.055 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.28, 'sine', 1046.5 * jitter, 1046.5 * jitter, 0.046 * tierGain, 0.006);
        this.playSweepOsc(ctx, 0.03, 0.3, 'triangle', 1567.98 * jitter, 1567.98 * jitter, 0.03 * tierGain, 0.006);
        break;
      case 'nature':
        // Lash snap + bubbly acid sizzle
        this.playFilteredNoise(ctx, 0, 0.18, 'bandpass', 1800 * jitter, 760, 1.8, 0.064 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0, 0.15, 'triangle', 260 * jitter, 88 * jitter, 0.062 * tierGain, 0.005);
        break;
      case 'sonic':
        // Resonant harmonic pulse boom
        this.playSweepOsc(ctx, 0, 0.2, 'triangle', 330 * jitter, 110 * jitter, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.015, 0.24, 'sine', 880 * jitter, 660 * jitter, 0.042 * tierGain, 0.008);
        break;
      case 'chrono':
        // Temporal gong + crisp tick echo
        this.playSweepOsc(ctx, 0, 0.24, 'sine', 420 * jitter, 180 * jitter, 0.065 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.02, 0.22, 'triangle', 1320 * jitter, 1180 * jitter, 0.04 * tierGain, 0.004);
        break;
      case 'arcane':
      default:
        // Crisp magical burst
        this.playSweepOsc(ctx, 0, 0.17, 'triangle', 280 * jitter, 72 * jitter, 0.072 * tierGain, 0.005);
        this.playSweepOsc(ctx, 0.01, 0.22, 'sine', 980 * jitter, 620 * jitter, 0.044 * tierGain, 0.005);
        break;
    }

    // Critical hit bright crystalline ring overlay
    if (isCrit) {
      this.playSweepOsc(ctx, 0.02, 0.24, 'triangle', 1174.66 * jitter, 1567.98 * jitter, 0.052 * volScale, 0.004);
      this.playSweepOsc(ctx, 0.05, 0.26, 'sine', 1760 * jitter, 1760 * jitter, 0.036 * volScale, 0.005);
    }
  }

  /**
   * Crisp shield block / guard / mirror deflection chime.
   */
  public playGuard(ctx: AudioContext, isMirror = false) {
    if (!this.canPlay('guard', 90)) return;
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
    if (!this.canPlay('hero_hurt', 90)) return;
    const jitter = 0.94 + Math.random() * 0.12;
    this.playSweepOsc(ctx, 0, heavy ? 0.2 : 0.14, 'sawtooth', (heavy ? 145 : 120) * jitter, 44 * jitter, heavy ? 0.068 : 0.048, 0.004);
    this.playFilteredNoise(ctx, 0, heavy ? 0.15 : 0.1, 'lowpass', 620, 180, 1.0, heavy ? 0.055 : 0.036, 0.004);
  }

  /**
   * Gentle warm ascending chime for mid-battle heals and Phoenix revive.
   */
  public playHeal(ctx: AudioContext, isRevive = false) {
    if (!this.canPlay('heal', 140)) return;
    const notes = isRevive ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 783.99];
    notes.forEach((f, idx) => {
      this.playSweepOsc(ctx, idx * 0.065, isRevive ? 0.34 : 0.22, 'sine', f, f * 1.01, isRevive ? 0.052 : 0.036, 0.01);
    });
  }
}
