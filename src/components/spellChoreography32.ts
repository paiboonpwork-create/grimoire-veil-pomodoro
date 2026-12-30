import type { ClassRank, MageClassId, SpellSlot } from '../types/game';
import { getCustomSpellVfxSheet } from '../services/pixel32Assets';
import { FLOOR_Y_32, lpx, PIXEL_SCALE } from './pixelRenderer32';

export type SpellChoreographyKind =
  | 'fire_vortex'
  | 'meteor_rain'
  | 'lightning_chain'
  | 'ice_spires'
  | 'earth_eruption'
  | 'dash_omnislash'
  | 'void_singularity'
  | 'holy_pillar'
  | 'aether_beam'
  | 'tidal_surge'
  | 'vine_entangle'
  | 'chrono_clock'
  | 'crimson_spears'
  | 'spectral_scythe'
  | 'sonic_waves'
  | 'runic_hammer'
  | 'alch_flasks'
  | 'spirit_flock'
  | 'shatter_beam'
  | 'comet_barrage'
  | 'supernova_flash'
  | 'soul_mirror'
  | 'aether_sanctuary'
  | 'phoenix_veil'
  | 'chrono_bookmark'
  | 'chain_resonance'
  | 'overdrive_runes';

export type HeroCastMotion = 'normal' | 'levitate' | 'dash' | 'recoil';

export interface ActiveSpellCast32 {
  kind: SpellChoreographyKind;
  tier: 0 | 1 | 2 | 3 | 4; // 0=normal attack, 1=basic, 2=rank2, 3=ultimate, 4=rank3
  heroMotion: HeroCastMotion;
  color: string;
  coreColor: string;
  accentColor: string;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  age: number;
  duration: number;
  impactFrame: number;
  impacted: boolean;
  damage: number;
  isCrit: boolean;
  bannerText?: string;
  customVfxKey?: string;
  sfxFamily?: import('../services/combatSfxEngine').CombatSfxFamily;
}

/**
 * Resolves a distinct 32-bit choreography per (MageClassId, SpellSlot) so
 * switching classes OR casting Basic vs Rank II vs Ultimate vs Rank III
 * looks genuinely different on the battlefield — never repetitive generic booms!
 */
export function resolveSpellChoreography(
  classId: MageClassId,
  slot: SpellSlot,
  rank: ClassRank
): { kind: SpellChoreographyKind; motion: HeroCastMotion; duration: number; impactFrame: number; tier: 0 | 1 | 2 | 3 | 4 } {
  if (slot === 'neutral_bolt') {
    return { kind: 'aether_beam', motion: 'recoil', duration: 30, impactFrame: 13, tier: 1 };
  }
  if (slot === 'neutral_nova') {
    return { kind: 'sonic_waves', motion: 'normal', duration: 36, impactFrame: 16, tier: 2 };
  }
  if (slot === 'spell_shatter') {
    return { kind: 'shatter_beam', motion: 'recoil', duration: 38, impactFrame: 15, tier: 3 };
  }
  if (slot === 'neutral_starfall') {
    return { kind: 'meteor_rain', motion: 'levitate', duration: 42, impactFrame: 19, tier: 3 };
  }
  if (slot === 'comet_barrage') {
    return { kind: 'comet_barrage', motion: 'levitate', duration: 46, impactFrame: 22, tier: 3 };
  }
  if (slot === 'neutral_prism') {
    return { kind: 'holy_pillar', motion: 'levitate', duration: 44, impactFrame: 20, tier: 3 };
  }
  if (slot === 'neutral_eclipse') {
    return { kind: 'void_singularity', motion: 'levitate', duration: 48, impactFrame: 22, tier: 4 };
  }
  if (slot === 'supernova_singularity') {
    return { kind: 'supernova_flash', motion: 'levitate', duration: 54, impactFrame: 26, tier: 4 };
  }
  if (slot === 'aether_mend' || slot === 'panacea') {
    return { kind: 'aether_sanctuary', motion: 'normal', duration: 36, impactFrame: 16, tier: 2 };
  }
  if (slot === 'mana_tap') {
    return { kind: 'soul_mirror', motion: 'normal', duration: 34, impactFrame: 15, tier: 2 };
  }
  if (slot === 'arcane_barrier' || slot === 'soul_mirror') {
    return { kind: 'soul_mirror', motion: 'normal', duration: 40, impactFrame: 16, tier: 3 };
  }
  if (slot === 'aether_sanctuary') {
    return { kind: 'aether_sanctuary', motion: 'levitate', duration: 46, impactFrame: 18, tier: 3 };
  }
  if (slot === 'phoenix_veil') {
    return { kind: 'phoenix_veil', motion: 'levitate', duration: 50, impactFrame: 20, tier: 4 };
  }
  if (slot === 'libra' || slot === 'quickstep' || slot === 'scholars_chant') {
    return { kind: 'chrono_clock', motion: 'normal', duration: 34, impactFrame: 15, tier: 2 };
  }
  if (slot === 'chrono_bookmark') {
    return { kind: 'chrono_bookmark', motion: 'levitate', duration: 44, impactFrame: 18, tier: 3 };
  }
  if (slot === 'chain_resonance') {
    return { kind: 'chain_resonance', motion: 'dash', duration: 48, impactFrame: 22, tier: 3 };
  }
  if (slot === 'dualcast') {
    return { kind: 'overdrive_runes', motion: 'recoil', duration: 40, impactFrame: 18, tier: 3 };
  }
  if (slot === 'grimoire_overdrive') {
    return { kind: 'overdrive_runes', motion: 'levitate', duration: 52, impactFrame: 22, tier: 4 };
  }

  const tier: 0 | 1 | 2 | 3 | 4 =
    slot === 'rank3' ? 4 : slot === 'ultimate' ? 3 : slot === 'rank2' ? 2 : slot === 'basic' ? 1 : 0;

  // Higher rank passive flair: when auto-attacking with no armed spell, occasionally weave class signature
  let kind: SpellChoreographyKind;
  switch (classId) {
    case 'pyromancer':
      kind = tier >= 3 ? 'meteor_rain' : tier === 2 ? 'fire_vortex' : rank >= 2 && tier === 0 ? 'fire_vortex' : 'fire_vortex';
      if (slot === 'basic') kind = 'aether_beam'; // focused fire jet vs Rank2 tornado vs Ult/Rank3 meteor eclipse!
      break;
    case 'chronomancer':
      kind = tier >= 3 ? 'chrono_clock' : tier === 2 ? 'aether_beam' : 'chrono_clock';
      break;
    case 'runesmith':
      kind = tier >= 2 ? 'runic_hammer' : tier === 1 ? 'earth_eruption' : 'runic_hammer';
      break;
    case 'voidweaver':
      kind = tier >= 2 ? 'void_singularity' : 'aether_beam';
      break;
    case 'cryomancer':
      kind = tier >= 3 ? 'ice_spires' : tier === 2 ? 'aether_beam' : 'ice_spires';
      break;
    case 'stormcaller':
      kind = 'lightning_chain';
      break;
    case 'alchemist':
      kind = tier >= 3 ? 'fire_vortex' : 'alch_flasks';
      break;
    case 'summoner':
      kind = tier >= 4 ? 'holy_pillar' : 'spirit_flock';
      break;
    case 'bloodmage':
      kind = tier >= 4 ? 'void_singularity' : 'crimson_spears';
      break;
    case 'paladin_sage':
      kind = tier >= 2 ? 'holy_pillar' : 'aether_beam';
      break;
    case 'illusionist':
      kind = tier >= 3 ? 'sonic_waves' : tier === 2 ? 'spirit_flock' : 'aether_beam';
      break;
    case 'necromancer':
      kind = tier >= 4 ? 'void_singularity' : 'spectral_scythe';
      break;
    case 'astromancer':
      kind = tier >= 2 ? 'meteor_rain' : 'chrono_clock';
      break;
    case 'druid':
      kind = tier >= 4 ? 'holy_pillar' : 'vine_entangle';
      break;
    case 'geomancer':
      kind = tier >= 4 ? 'meteor_rain' : 'earth_eruption';
      break;
    case 'hydromancer':
      kind = 'tidal_surge';
      break;
    case 'spellblade':
      kind = 'dash_omnislash';
      break;
    case 'arcanebard':
      kind = 'sonic_waves';
      break;
    case 'artificer':
      kind = tier === 1 ? 'alch_flasks' : 'aether_beam';
      break;
    case 'dragonmage':
      kind = tier >= 4 ? 'meteor_rain' : tier >= 2 ? 'aether_beam' : 'fire_vortex';
      break;
    case 'inkmage':
      kind = tier >= 3 ? 'holy_pillar' : tier === 2 ? 'runic_hammer' : 'dash_omnislash';
      break;
    case 'gravimancer':
      kind = tier >= 2 ? 'void_singularity' : 'earth_eruption';
      break;
    case 'mirrormage':
      kind = tier >= 3 ? 'sonic_waves' : tier === 2 ? 'holy_pillar' : 'aether_beam';
      break;
    case 'fatemage':
      kind = tier >= 3 ? 'chrono_clock' : tier === 2 ? 'meteor_rain' : 'crimson_spears';
      break;
    case 'plaguemage':
      kind = tier >= 3 ? 'void_singularity' : 'alch_flasks';
      break;
    case 'riftwalker':
      kind = tier >= 3 ? 'dash_omnislash' : tier === 2 ? 'spirit_flock' : 'aether_beam';
      break;
    case 'hexwarlock':
      kind = tier >= 3 ? 'void_singularity' : tier === 2 ? 'vine_entangle' : 'spectral_scythe';
      break;
    case 'shadowarch':
      kind = tier >= 3 ? 'crimson_spears' : 'earth_eruption';
      break;
    case 'empathmage':
      kind = tier >= 3 ? 'holy_pillar' : tier === 2 ? 'spirit_flock' : 'sonic_waves';
      break;
    case 'apocalypse':
      kind = tier >= 3 ? 'meteor_rain' : tier === 2 ? 'chrono_clock' : 'fire_vortex';
      break;
    case 'lawmage':
      kind = tier >= 3 ? 'runic_hammer' : tier === 2 ? 'holy_pillar' : 'aether_beam';
      break;
    case 'memorymage':
      kind = tier >= 3 ? 'chrono_clock' : tier === 2 ? 'void_singularity' : 'soul_mirror';
      break;
    case 'weathercaller':
      kind = tier >= 3 ? 'lightning_chain' : tier === 2 ? 'ice_spires' : 'tidal_surge';
      break;
    case 'godshard':
      kind = tier >= 3 ? 'meteor_rain' : tier === 2 ? 'holy_pillar' : 'aether_beam';
      break;
    default:
      kind = 'fire_vortex';
  }

  const motion: HeroCastMotion =
    kind === 'dash_omnislash'
      ? 'dash'
      : kind === 'meteor_rain' ||
          kind === 'holy_pillar' ||
          kind === 'void_singularity' ||
          kind === 'chrono_clock' ||
          kind === 'runic_hammer' ||
          kind === 'lightning_chain'
        ? 'levitate'
        : kind === 'aether_beam' || kind === 'tidal_surge' || kind === 'crimson_spears'
          ? 'recoil'
          : 'normal';

  const duration = tier >= 4 ? 46 : tier >= 3 ? 40 : tier >= 2 ? 36 : 30;
  const impactFrame = Math.round(duration * 0.45);
  return { kind, motion, duration, impactFrame, tier };
}

/**
 * Computes hero X/Y offset and optional ghost trail positions during an active spell cast!
 */
export function getHeroCastOffsets32(cast: ActiveSpellCast32 | null): {
  dx: number;
  dy: number;
  ghosts: { x: number; y: number; alpha: number }[];
  showMagicCircle: boolean;
  circleColor: string;
} {
  if (!cast) {
    return { dx: 0, dy: 0, ghosts: [], showMagicCircle: false, circleColor: '#fbbf24' };
  }
  const p = cast.age / Math.max(1, cast.duration);

  if (cast.heroMotion === 'dash') {
    const dashDist = Math.max(24, cast.targetX - cast.originX - 24);
    let dashFactor = 0;
    if (p < 0.28) {
      dashFactor = p / 0.28;
    } else if (p < 0.68) {
      dashFactor = 1;
    } else {
      dashFactor = 1 - (p - 0.68) / 0.32;
    }
    const dx = Math.round(dashDist * Math.max(0, Math.min(1, dashFactor)));
    const dy = p > 0.22 && p < 0.72 ? -3 : 0;
    const ghosts: { x: number; y: number; alpha: number }[] = [];
    if (dashFactor > 0.15) {
      ghosts.push({ x: cast.originX + Math.round(dx * 0.35), y: cast.originY - 1, alpha: 0.28 });
      ghosts.push({ x: cast.originX + Math.round(dx * 0.7), y: cast.originY - 2, alpha: 0.48 });
    }
    return { dx, dy, ghosts, showMagicCircle: cast.tier >= 2, circleColor: cast.color };
  }

  if (cast.heroMotion === 'levitate') {
    const lift = Math.sin(Math.min(1, p) * Math.PI) * (cast.tier >= 3 ? 5 : 3);
    return { dx: 0, dy: -Math.round(lift), ghosts: [], showMagicCircle: true, circleColor: cast.color };
  }

  if (cast.heroMotion === 'recoil') {
    const kick = p > 0.18 && p < 0.62 ? -Math.round(Math.sin(((p - 0.18) / 0.44) * Math.PI) * 4) : 0;
    return { dx: kick, dy: 0, ghosts: [], showMagicCircle: cast.tier >= 2, circleColor: cast.color };
  }

  return { dx: 0, dy: 0, ghosts: [], showMagicCircle: cast.tier >= 2, circleColor: cast.color };
}

/**
 * Draws the spinning glowing 32-bit pixel magic circle beneath the hero's feet while casting!
 */
export function drawCastingCircle32(
  ctx: CanvasRenderingContext2D,
  heroX: number,
  feetY: number,
  color: string,
  coreColor: string,
  tick: number,
  tier: number
): void {
  const rx = tier >= 4 ? 19 : tier >= 2 ? 15 : 12;
  const ry = 4;
  ctx.save();
  ctx.globalAlpha = tier >= 3 ? 0.9 : 0.72;
  // Outer ellipse dots
  const dots = tier >= 4 ? 16 : 12;
  for (let i = 0; i < dots; i++) {
    const a = (i / dots) * Math.PI * 2 + tick * 0.14;
    const x = heroX + Math.cos(a) * rx;
    const y = feetY - 1 + Math.sin(a) * ry;
    lpx(ctx, x, y, i % 2 === 0 ? 2 : 1, 1, i % 3 === 0 ? coreColor : color);
  }
  // Rising arcane pillars for Rank II / III / Ult
  if (tier >= 2) {
    const rays = tier >= 4 ? 4 : 2;
    for (let r = 0; r < rays; r++) {
      const a = (r / rays) * Math.PI * 2 + tick * 0.1;
      const x = heroX + Math.cos(a) * (rx - 3);
      const h = 8 + ((tick + r * 7) % 14);
      ctx.globalAlpha = 0.45;
      lpx(ctx, x, feetY - h, 1, h, coreColor);
    }
  }
  ctx.restore();
}

/**
 * Renders the distinct 32-bit pixel spell animation on the arena canvas!
 */
export function drawSpellChoreography32(
  ctx: CanvasRenderingContext2D,
  cast: ActiveSpellCast32,
  tick: number
): void {
  const p = Math.max(0, Math.min(1, cast.age / Math.max(1, cast.duration)));
  const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
  const tx = cast.targetX;
  const ty = cast.targetY;
  const ox = cast.originX + 10;
  const oy = cast.originY - 16;
  const cMain = cast.color;
  const cCore = cast.coreColor;
  const cAcc = cast.accentColor;
  const intensity = 1 + cast.tier * 0.32;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));

  const customSheet = cast.customVfxKey ? getCustomSpellVfxSheet(cast.customVfxKey) : null;
  if (customSheet && customSheet.naturalWidth > 0 && customSheet.naturalHeight > 0) {
    const frames = 8;
    const frameIdx = Math.min(frames - 1, Math.floor(p * frames));
    const srcW = Math.max(1, Math.floor(customSheet.naturalWidth / frames));
    const srcH = customSheet.naturalHeight;
    const drawSize =
      cast.tier >= 4 ? 116 : cast.tier === 3 ? 102 : cast.tier === 2 ? 86 : 74;
    const dx = Math.round(tx - drawSize / 2) * PIXEL_SCALE;
    const dy = Math.round(ty - drawSize + 12) * PIXEL_SCALE;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      customSheet,
      frameIdx * srcW,
      0,
      srcW,
      srcH,
      dx,
      dy,
      drawSize * PIXEL_SCALE,
      drawSize * PIXEL_SCALE
    );
    ctx.restore();
    return;
  }

  switch (cast.kind) {
    case 'meteor_rain': {
      // Diagonal flaming meteors plunging from upper-left sky + solar orb for Rank III!
      const count = cast.tier >= 4 ? 4 : cast.tier >= 3 ? 3 : 2;
      if (cast.tier >= 4) {
        // Giant solar eclipse halo high above monster
        const haloR = 11 + Math.sin(tick * 0.3) * 1.5;
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2 + tick * 0.08;
          lpx(ctx, tx + Math.cos(ang) * haloR, 18 + Math.sin(ang) * haloR, 2, 2, a % 2 === 0 ? '#fef08a' : cMain);
        }
        lpx(ctx, tx - 5, 13, 10, 10, '#1e1b4b');
        lpx(ctx, tx - 3, 15, 6, 6, '#f97316');
      }
      for (let m = 0; m < count; m++) {
        const mp = Math.max(0, Math.min(1, (p - m * 0.1) / 0.58));
        if (mp <= 0 || mp >= 1) continue;
        const startX = tx - 56 + m * 14;
        const startY = -6 - m * 4;
        const mx = startX + (tx - startX + (m - 1) * 7) * mp;
        const my = startY + (ty - 10 - startY) * mp;
        // Smoke & flame tail
        for (let t = 1; t <= 6; t++) {
          lpx(ctx, mx - t * 3.5, my - t * 3.2, Math.max(1, 5 - Math.floor(t / 2)), Math.max(1, 5 - Math.floor(t / 2)), t % 2 === 0 ? cMain : cAcc);
        }
        // Meteor core
        lpx(ctx, mx - 4, my - 4, 8, 8, cMain);
        lpx(ctx, mx - 2, my - 2, 5, 5, cCore);
      }
      if (p > 0.42) {
        const ringP = (p - 0.42) / 0.58;
        const rad = Math.round(ringP * 28 * intensity * 0.75);
        lpx(ctx, tx - rad, FLOOR_Y_32, rad * 2, 2, cCore);
        lpx(ctx, tx - Math.round(rad * 0.7), FLOOR_Y_32 - 3, Math.round(rad * 1.4), 2, cMain);
      }
      break;
    }

    case 'fire_vortex': {
      // Swirling flame tornado coiling upward around the monster!
      const height = Math.round(Math.min(1, p * 2.1) * (34 + cast.tier * 6));
      for (let y = 0; y < height; y += 2) {
        const sway = Math.sin(tick * 0.45 + y * 0.25) * (4 + y * 0.18);
        const w = Math.max(3, Math.round(5 + y * 0.22));
        lpx(ctx, tx + sway - w / 2, ty - y, w, 2, y % 4 === 0 ? cCore : cMain);
        if (y % 6 === 0) {
          lpx(ctx, tx - sway, ty - y - 1, 2, 2, '#fef08a');
        }
      }
      // Swirling base ember ring
      lpx(ctx, tx - 14, ty, 28, 2, cMain);
      lpx(ctx, tx - 9, ty - 1, 18, 2, cCore);
      break;
    }

    case 'lightning_chain': {
      // Forked jagged lightning bolts striking straight from sky storm cloud!
      const bolts = cast.tier >= 4 ? 4 : cast.tier >= 3 ? 3 : cast.tier >= 2 ? 2 : 1;
      // Overhead flash cloud
      lpx(ctx, tx - 22, 4, 44, 6, '#334155');
      lpx(ctx, tx - 16, 8, 32, 4, '#64748b');
      if (p > 0.12 && p < 0.85) {
        for (let b = 0; b < bolts; b++) {
          let bx = tx + (b - (bolts - 1) / 2) * 11;
          for (let y = 10; y < ty - 2; y += 5) {
            const jitter = Math.sin(y * 0.7 + tick * 1.4 + b * 3) * 5;
            const nx = bx + jitter;
            lpx(ctx, Math.min(bx, nx), y, Math.abs(nx - bx) + 2, 2, cCore);
            lpx(ctx, nx, y, 2, 6, b % 2 === 0 ? '#fef08a' : cMain);
            bx = nx;
          }
        }
        // Electric ground arcs
        for (let s = -16; s <= 16; s += 6) {
          lpx(ctx, tx + s, ty - ((tick + Math.abs(s)) % 5), 3, 1, '#fef08a');
        }
      }
      break;
    }

    case 'ice_spires': {
      // Crystalline ice spikes erupting UPWARD from beneath the monster!
      const spires = cast.tier >= 4 ? 5 : cast.tier >= 2 ? 3 : 2;
      const grow = Math.min(1, p * 2.4);
      // Frost ground carpet
      lpx(ctx, tx - 22, ty, 44, 2, '#bae6fd');
      for (let i = 0; i < spires; i++) {
        const offset = (i - (spires - 1) / 2) * 10;
        const maxH = (i % 2 === 0 ? 28 : 20) + cast.tier * 4;
        const h = Math.round(maxH * grow);
        const sx = tx + offset;
        for (let y = 0; y < h; y += 2) {
          const w = Math.max(1, Math.round((1 - y / Math.max(1, maxH)) * 7));
          lpx(ctx, sx - w / 2, ty - y, w, 2, y > h * 0.65 ? '#ffffff' : y % 4 === 0 ? '#7dd3fc' : cMain);
        }
      }
      break;
    }

    case 'earth_eruption': {
      // Seismic fissure racing along floor + jagged rock pillars bursting upward!
      const crackP = Math.min(1, p * 2.6);
      const crackEnd = ox + (tx - ox) * crackP;
      for (let x = ox + 4; x < crackEnd; x += 4) {
        lpx(ctx, x, FLOOR_Y_32 + (x % 8 === 0 ? 1 : 0), 3, 2, '#78350f');
        lpx(ctx, x, FLOOR_Y_32 - 1, 2, 1, '#fbbf24');
      }
      if (p > 0.24) {
        const erupt = Math.sin(Math.min(1, (p - 0.24) / 0.76) * Math.PI);
        const pillars = cast.tier >= 3 ? 4 : 3;
        for (let i = 0; i < pillars; i++) {
          const px = tx + (i - (pillars - 1) / 2) * 11;
          const h = Math.round((16 + (i % 2) * 10 + cast.tier * 4) * erupt);
          lpx(ctx, px - 4, ty - h, 8, h, '#78350f');
          lpx(ctx, px - 3, ty - h, 5, Math.max(2, h - 2), '#b45309');
          lpx(ctx, px - 2, ty - h, 3, 3, '#fde68a');
        }
      }
      break;
    }

    case 'dash_omnislash': {
      // Razor-sharp glowing diagonal sword slashes crisscrossing the monster!
      if (p > 0.22 && p < 0.85) {
        const slashCount = cast.tier >= 4 ? 5 : cast.tier >= 2 ? 3 : 2;
        for (let s = 0; s < slashCount; s++) {
          const sp = (p - 0.22 - s * 0.08) / 0.3;
          if (sp < 0 || sp > 1.2) continue;
          const len = Math.round(Math.min(1, sp) * 28);
          const dirX = s % 2 === 0 ? 1 : -1;
          const dirY = s % 3 === 0 ? 1 : -1;
          const cx = tx + (s - 1) * 4;
          const cy = ty - 16 + ((s % 2) - 0.5) * 8;
          for (let k = -len / 2; k < len / 2; k += 2) {
            const x = cx + k * dirX;
            const y = cy + k * dirY * 0.75;
            lpx(ctx, x, y, 3, 2, cMain);
            lpx(ctx, x + 1, y, 2, 1, '#ffffff');
          }
        }
      }
      break;
    }

    case 'void_singularity': {
      // Dark violet black hole sucking spiraling starlight inward, then imploding!
      const cy = ty - 16;
      const coreR = Math.round(Math.sin(p * Math.PI) * (8 + cast.tier * 2));
      // Inward swirling particles
      for (let i = 0; i < 14; i++) {
        const dist = (1 - ((p * 2 + i * 0.09) % 1)) * (24 + cast.tier * 4);
        const ang = i * 0.9 + tick * 0.25;
        lpx(ctx, tx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.7, 2, 2, i % 2 === 0 ? cCore : cMain);
      }
      // Event horizon ring + pitch-black core
      if (coreR > 1) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2 - tick * 0.2;
          lpx(ctx, tx + Math.cos(ang) * (coreR + 2), cy + Math.sin(ang) * (coreR + 2), 2, 2, a % 2 === 0 ? '#e879f9' : cMain);
        }
        lpx(ctx, tx - coreR, cy - coreR, coreR * 2, coreR * 2, '#09070f');
      }
      break;
    }

    case 'holy_pillar': {
      // Towering golden pillar of heaven light descending onto the monster!
      const beamW = Math.round(Math.sin(p * Math.PI) * (14 + cast.tier * 4));
      if (beamW > 1) {
        ctx.globalAlpha = 0.35 * fade;
        lpx(ctx, tx - beamW, 0, beamW * 2, ty + 2, cMain);
        ctx.globalAlpha = 0.85 * fade;
        lpx(ctx, tx - Math.round(beamW * 0.55), 0, Math.round(beamW * 1.1), ty + 2, '#fef08a');
        lpx(ctx, tx - Math.max(1, Math.round(beamW * 0.25)), 0, Math.max(2, Math.round(beamW * 0.5)), ty + 2, '#ffffff');
        // Halo ring descending
        const haloY = Math.round(8 + p * (ty - 14));
        lpx(ctx, tx - beamW - 4, haloY, (beamW + 4) * 2, 2, '#fef9c3');
      }
      break;
    }

    case 'aether_beam': {
      // Continuous piercing energy laser / dragonfire jet spanning Hero -> Monster!
      const beamH = Math.round(Math.sin(p * Math.PI) * (6 + cast.tier * 2.2));
      const beamLen = Math.max(10, Math.round((tx - ox + 10) * Math.min(1, p * 3.5)));
      if (beamH > 0) {
        // Charge orb at hero staff
        lpx(ctx, ox - 3, oy - 3, 7, 7, cCore);
        // Outer glow + bright inner core beam
        lpx(ctx, ox, oy - beamH, beamLen, beamH * 2, cMain);
        lpx(ctx, ox, oy - Math.max(1, Math.round(beamH * 0.45)), beamLen, Math.max(2, Math.round(beamH * 0.9)), '#ffffff');
        // Crackling energy rings pulsing along the beam
        for (let r = 0; r < 4; r++) {
          const rx = ox + ((tick * 5 + r * 24) % Math.max(12, beamLen));
          lpx(ctx, rx, oy - beamH - 2, 2, (beamH + 2) * 2, cCore);
        }
      }
      break;
    }

    case 'tidal_surge': {
      // Cresting pixel ocean wave surging from hero to monster with foam spray!
      const waveX = ox + (tx - ox + 12) * Math.min(1, p * 1.45);
      const waveH = 14 + cast.tier * 4;
      for (let w = 0; w < 24; w += 2) {
        const colX = waveX - w;
        if (colX < ox - 4) continue;
        const h = Math.round(waveH * Math.sin((1 - w / 24) * Math.PI * 0.85));
        lpx(ctx, colX, ty - h, 2, h, w < 6 ? '#38bdf8' : cMain);
        if (w < 8) {
          lpx(ctx, colX, ty - h - 2, 3, 2, '#e0f2fe');
        }
      }
      break;
    }

    case 'vine_entangle': {
      // Emerald thorny vines curling upward from the ground around the monster!
      const vines = cast.tier >= 3 ? 4 : 3;
      const grow = Math.min(1, p * 2.2);
      for (let v = 0; v < vines; v++) {
        const maxH = 26 + cast.tier * 4;
        const h = Math.round(maxH * grow);
        for (let y = 0; y < h; y += 2) {
          const x = tx + Math.sin(y * 0.35 + v * 2.1 + tick * 0.12) * (9 - v);
          lpx(ctx, x, ty - y, 2, 2, y % 4 === 0 ? '#10b981' : '#047857');
          if (y % 8 === 0) {
            lpx(ctx, x + 2, ty - y - 1, 2, 2, v % 2 === 0 ? '#86efac' : '#fde047');
          }
        }
      }
      break;
    }

    case 'chrono_clock': {
      // Luminous golden clock face with spinning hands around the monster!
      const cy = ty - 16;
      const rad = Math.round(Math.min(1, p * 2.5) * (14 + cast.tier * 2));
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        lpx(ctx, tx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, '#fef08a');
      }
      // Minute & hour hands spinning rapidly
      const mAng = tick * 0.45;
      const hAng = tick * 0.12;
      for (let r = 0; r < rad - 2; r += 2) {
        lpx(ctx, tx + Math.cos(mAng) * r, cy + Math.sin(mAng) * r, 2, 2, cCore);
      }
      for (let r = 0; r < Math.round(rad * 0.6); r += 2) {
        lpx(ctx, tx + Math.cos(hAng) * r, cy + Math.sin(hAng) * r, 2, 2, cMain);
      }
      break;
    }

    case 'crimson_spears': {
      // Crimson spears darting sequentially into the monster + ruby siphon orbs returning to hero!
      const spears = cast.tier >= 4 ? 4 : cast.tier >= 2 ? 3 : 2;
      for (let s = 0; s < spears; s++) {
        const sp = Math.max(0, Math.min(1, (p - s * 0.1) / 0.55));
        if (sp <= 0 || sp >= 1) continue;
        const sx = ox + (tx - ox) * sp;
        const sy = oy - 6 + s * 5 + Math.sin(sp * Math.PI) * -4;
        lpx(ctx, sx - 10, sy, 12, 2, '#e11d48');
        lpx(ctx, sx + 1, sy - 1, 3, 4, '#fecdd3');
      }
      if (p > 0.45) {
        // Siphon lifesteal orbs returning back to Hero!
        const retP = (p - 0.45) / 0.55;
        for (let o = 0; o < 3; o++) {
          const rx = tx - (tx - ox) * retP + o * 5;
          const ry = ty - 14 - Math.sin(retP * Math.PI) * (10 + o * 4);
          lpx(ctx, rx, ry, 3, 3, '#fb7185');
          lpx(ctx, rx + 1, ry + 1, 1, 1, '#ffffff');
        }
      }
      break;
    }

    case 'spectral_scythe': {
      // Spinning ghostly boomerang scythe carving a wide curved arc through the monster!
      const arcP = Math.min(1, p * 1.45);
      const sx = ox + (tx - ox + 6) * Math.sin(arcP * Math.PI * 0.85);
      const sy = oy - Math.sin(arcP * Math.PI) * 18;
      const spin = tick * 0.65;
      // Glowing crescent blade rotating
      for (let a = -2; a <= 3; a++) {
        const ang = spin + a * 0.45;
        lpx(ctx, sx + Math.cos(ang) * 8, sy + Math.sin(ang) * 8, 3, 2, a === 0 ? '#ffffff' : cMain);
      }
      lpx(ctx, sx - 2, sy - 2, 4, 4, cCore);
      break;
    }

    case 'sonic_waves': {
      // Flowing barrage of glowing pixel musical notes (♫, ♪, ♩) riding a melody wave + note burst on impact!
      const noteCount = cast.tier >= 3 ? 5 : cast.tier >= 1 ? 4 : 3;
      const palette = ['#fde047', cMain, '#7dd3fc', '#f472b6', '#fef08a'];

      // Subtle glowing 3-line musical staff ribbon trailing behind the melody
      if (p < 0.78) {
        const staffEnd = ox + (tx - ox) * Math.min(1, p * 1.45);
        for (let s = 0; s < 3; s++) {
          const sy = oy - 6 + s * 5 + Math.sin(tick * 0.22 + s) * 1.5;
          lpx(ctx, ox + 4, sy, Math.max(4, staffEnd - ox - 4), 1, s === 1 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(236, 72, 153, 0.28)');
        }
      }

      for (let w = 0; w < noteCount; w++) {
        const wp = Math.max(0, Math.min(1, p * 1.55 - w * 0.14));
        if (wp <= 0 || wp >= 0.99) continue;

        const nx = Math.round(ox + (tx - ox) * wp);
        const baseY = oy + (ty - 14 - oy) * wp;
        const ny = Math.round(baseY + Math.sin(wp * Math.PI * 2.4 + w * 1.45 + tick * 0.12) * (6 + (w % 2) * 3));
        const col = palette[w % palette.length];
        const noteType = w % 3;

        // Soft sparkle trail behind each flying note
        lpx(ctx, nx - 6, ny + 1, 2, 1, 'rgba(254, 240, 138, 0.55)');
        lpx(ctx, nx - 10, ny + (w % 2 === 0 ? -1 : 2), 1, 1, 'rgba(255, 255, 255, 0.5)');

        if (noteType === 0) {
          // ♫ Beamed double eighth-note (โน้ตเขบ็ตคู่)
          lpx(ctx, nx - 5, ny, 4, 3, col);
          lpx(ctx, nx - 4, ny + 1, 2, 1, '#ffffff');
          lpx(ctx, nx + 1, ny - 1, 4, 3, col);
          lpx(ctx, nx + 2, ny, 2, 1, '#ffffff');
          lpx(ctx, nx - 2, ny - 8, 1, 9, col);
          lpx(ctx, nx + 4, ny - 9, 1, 9, col);
          lpx(ctx, nx - 2, ny - 9, 7, 2, col);
          lpx(ctx, nx - 1, ny - 9, 5, 1, '#ffffff');
        } else if (noteType === 1) {
          // ♪ Flagged eighth-note (โน้ตเขบ็ตชั้นเดียว)
          lpx(ctx, nx - 2, ny, 4, 3, col);
          lpx(ctx, nx - 1, ny + 1, 2, 1, '#ffffff');
          lpx(ctx, nx + 1, ny - 8, 2, 9, col);
          lpx(ctx, nx + 3, ny - 8, 3, 2, col);
          lpx(ctx, nx + 4, ny - 6, 2, 2, '#fef08a');
          lpx(ctx, nx + 2, ny - 7, 2, 1, '#ffffff');
        } else {
          // ♩ Bold quarter-note with musical twinkle
          lpx(ctx, nx - 2, ny, 5, 3, col);
          lpx(ctx, nx - 1, ny + 1, 2, 1, '#ffffff');
          lpx(ctx, nx + 2, ny - 8, 2, 9, col);
          lpx(ctx, nx - 4, ny - 5, 1, 3, '#ffffff');
          lpx(ctx, nx - 5, ny - 4, 3, 1, '#fef08a');
        }
      }

      // Musical note scatter burst when melody hits the enemy!
      if (p >= 0.52) {
        const bp = Math.min(1, (p - 0.52) / 0.48);
        const burstNotes = cast.tier >= 3 ? 6 : 4;
        for (let b = 0; b < burstNotes; b++) {
          const ang = (b / burstNotes) * Math.PI * 2 + 0.4;
          const dist = 5 + bp * (14 + cast.tier * 2);
          const bx = Math.round(tx + Math.cos(ang) * dist);
          const by = Math.round(ty - 14 + Math.sin(ang) * dist * 0.75 - bp * 6);
          const bCol = palette[b % palette.length];
          // Mini floating eighth-note sparkle
          lpx(ctx, bx, by, 3, 2, bCol);
          lpx(ctx, bx + 2, by - 4, 1, 5, bCol);
          lpx(ctx, bx + 3, by - 4, 2, 1, '#ffffff');
        }
      }
      break;
    }

    case 'runic_hammer': {
      // Giant glowing golden pixel hammer dropping from sky & slamming down!
      const dropP = Math.min(1, p / 0.48);
      const hy = -10 + (ty - 6 - -10) * (dropP * dropP);
      // Hammer handle & runic head
      lpx(ctx, tx - 2, hy - 18, 4, 14, '#b45309');
      lpx(ctx, tx - 11, hy - 8, 22, 10, '#f59e0b');
      lpx(ctx, tx - 9, hy - 6, 18, 6, '#fef08a');
      lpx(ctx, tx - 3, hy - 4, 6, 2, '#38bdf8'); // glowing rune core
      if (p >= 0.45) {
        const shock = Math.round(((p - 0.45) / 0.55) * 26);
        lpx(ctx, tx - shock, ty, shock * 2, 2, '#fef08a');
        lpx(ctx, tx - shock - 2, ty - 4, 3, 3, '#38bdf8');
        lpx(ctx, tx + shock - 1, ty - 4, 3, 3, '#38bdf8');
      }
      break;
    }

    case 'alch_flasks': {
      // Glowing parabolic potion flasks arcing from hero and bursting into alchemical mist!
      const flasks = cast.tier >= 3 ? 3 : 2;
      for (let f = 0; f < flasks; f++) {
        const fp = Math.max(0, Math.min(1, (p - f * 0.12) / 0.55));
        if (fp > 0 && fp < 1) {
          const fx = ox + (tx - ox) * fp;
          const fy = oy - Math.sin(fp * Math.PI) * (24 + f * 6);
          lpx(ctx, fx - 2, fy - 2, 5, 5, f % 2 === 0 ? '#10b981' : '#f59e0b');
          lpx(ctx, fx - 1, fy - 4, 3, 2, '#e2e8f0');
        }
      }
      if (p > 0.42) {
        // Bubbling emerald & gold cloud on monster
        const cloudR = Math.round(((p - 0.42) / 0.58) * 18);
        for (let b = 0; b < 8; b++) {
          const bx = tx + Math.cos(b * 1.1 + tick * 0.2) * cloudR;
          const by = ty - 12 + Math.sin(b * 1.4) * (cloudR * 0.6) - (p - 0.42) * 10;
          lpx(ctx, bx, by, 4, 4, b % 2 === 0 ? '#34d399' : '#fde047');
        }
      }
      break;
    }

    case 'spirit_flock': {
      // Swooping spectral guardian wisps carving sinusoidal arcs onto the monster!
      const wisps = cast.tier >= 3 ? 5 : 3;
      for (let w = 0; w < wisps; w++) {
        const wp = Math.max(0, Math.min(1, (p - w * 0.08) / 0.65));
        if (wp <= 0 || wp >= 1) continue;
        const wx = ox + (tx - ox) * wp;
        const wy = oy - 4 + Math.sin(wp * Math.PI * 2 + w * 1.3) * 12;
        lpx(ctx, wx - 4, wy, 4, 2, cMain);
        lpx(ctx, wx, wy - 1, 4, 4, cCore);
        lpx(ctx, wx + 1, wy, 2, 2, '#ffffff');
      }
      break;
    }

    case 'shatter_beam': {
      // Piercing orange-gold shatter beam + exploding crystal shield shards!
      const beamP = Math.min(1, p / 0.42);
      const bxEnd = ox + (tx - ox) * beamP;
      if (p < 0.65) {
        lpx(ctx, ox, oy - 3, Math.max(4, bxEnd - ox), 6, '#f97316');
        lpx(ctx, ox, oy - 1, Math.max(4, bxEnd - ox), 2, '#fef08a');
        lpx(ctx, bxEnd - 3, oy - 5, 6, 10, '#ffffff');
      }
      if (p >= 0.36) {
        const sp = (p - 0.36) / 0.64;
        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2 + 0.3;
          const dist = sp * 28;
          const sx = tx + Math.cos(ang) * dist;
          const sy = ty - 14 + Math.sin(ang) * dist * 0.8;
          lpx(ctx, sx, sy, 3, 3, s % 2 === 0 ? '#38bdf8' : '#fef08a');
          lpx(ctx, sx + 1, sy + 1, 1, 1, '#ffffff');
        }
      }
      break;
    }

    case 'comet_barrage': {
      // 5 staggered falling arcane comets streaking across the 384x204 stage!
      const comets = 5;
      for (let i = 0; i < comets; i++) {
        const cp = Math.max(0, Math.min(1, (p - i * 0.1) / 0.48));
        if (cp <= 0) continue;
        const startX = tx - 46 + i * 11;
        const startY = -8;
        const cx = startX + (tx - startX + (i - 2) * 5) * cp;
        const cy = startY + (ty - 4 - startY) * cp;
        if (cp < 0.92) {
          // Tail
          lpx(ctx, cx - 8, cy - 8, 5, 2, '#fb923c');
          lpx(ctx, cx - 5, cy - 5, 4, 3, '#fde047');
          // Comet core
          lpx(ctx, cx - 2, cy - 2, 5, 5, '#ffffff');
          lpx(ctx, cx - 3, cy - 1, 7, 3, '#38bdf8');
        } else {
          // Impact flare
          const r = Math.round((cp - 0.85) * 70);
          lpx(ctx, cx - r, ty - 2, r * 2, 2, '#fef08a');
          lpx(ctx, cx - 2, ty - 8, 4, 6, '#fb923c');
        }
      }
      break;
    }

    case 'supernova_flash': {
      // Imploding star core -> full-stage white-gold flash burst!
      if (p < 0.42) {
        const r = Math.max(2, Math.round((1 - p / 0.42) * 20));
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + tick * 0.25;
          lpx(ctx, tx + Math.cos(ang) * r, ty - 14 + Math.sin(ang) * r, 3, 3, '#fbbf24');
        }
        lpx(ctx, tx - 3, ty - 17, 6, 6, '#ffffff');
      } else {
        const ep = (p - 0.42) / 0.58;
        // Full-stage white-gold flash overlay
        if (ep < 0.35) {
          ctx.save();
          ctx.globalAlpha = (1 - ep / 0.35) * 0.72;
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(0, 0, 384, 204);
          ctx.restore();
        }
        const waveR = Math.round(ep * 48);
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const rx = tx + Math.cos(ang) * waveR;
          const ry = ty - 14 + Math.sin(ang) * waveR * 0.65;
          lpx(ctx, rx - 1, ry - 1, 3, 3, i % 2 === 0 ? '#fef08a' : '#f59e0b');
        }
        lpx(ctx, tx - 4, 0, 8, ty, ep < 0.5 ? '#ffffff' : '#fbbf24');
      }
      break;
    }

    case 'soul_mirror': {
      // Shimmering hexagonal prismatic mirror barrier in front of the hero!
      const mx = ox + 10;
      const my = oy - 6;
      const pulse = Math.sin(tick * 0.35) * 2;
      lpx(ctx, mx - 2, my - 12, 4, 24, '#10b981');
      lpx(ctx, mx - 1, my - 10, 2, 20, '#a7f3d0');
      lpx(ctx, mx - 4, my - 7, 8, 2, '#6ee7b7');
      lpx(ctx, mx - 4, my + 5, 8, 2, '#6ee7b7');
      // Orbiting mana reflection motes
      for (let i = 0; i < 5; i++) {
        const a = tick * 0.22 + i * 1.25;
        lpx(ctx, mx + Math.cos(a) * (7 + pulse), my + Math.sin(a) * 11, 2, 2, i % 2 === 0 ? '#38bdf8' : '#ffffff');
      }
      break;
    }

    case 'aether_sanctuary': {
      // Glowing emerald-cyan ground magic circle pulsing under Hero & Party!
      const cx = ox - 4;
      const cy = FLOOR_Y_32 + 1;
      const rad = Math.min(28, Math.round(p * 54));
      lpx(ctx, cx - rad, cy, rad * 2, 2, '#10b981');
      lpx(ctx, cx - Math.round(rad * 0.72), cy - 1, Math.round(rad * 1.44), 1, '#6ee7b7');
      lpx(ctx, cx - Math.round(rad * 0.45), cy + 1, Math.round(rad * 0.9), 1, '#38bdf8');
      for (let i = 0; i < 8; i++) {
        const sx = cx - rad + ((i * 9 + tick * 2) % Math.max(6, rad * 2));
        const sy = cy - 2 - ((tick * 1.5 + i * 7) % 24);
        lpx(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#6ee7b7' : '#bae6fd');
      }
      break;
    }

    case 'phoenix_veil': {
      // Golden-crimson phoenix wings unfurling behind the hero + rising embers!
      const wingSpread = Math.min(22, Math.round(p * 42));
      const hy = oy - 6;
      // Left & Right pixel wings
      for (let f = 0; f < 4; f++) {
        const wy = hy - 8 + f * 4;
        const wLen = Math.max(4, wingSpread - f * 3);
        lpx(ctx, ox - 8 - wLen, wy, wLen, 2, f % 2 === 0 ? '#f59e0b' : '#ef4444');
        lpx(ctx, ox + 4, wy, wLen, 2, f % 2 === 0 ? '#f59e0b' : '#ef4444');
        lpx(ctx, ox - 8 - Math.round(wLen * 0.6), wy, Math.round(wLen * 0.5), 1, '#fef08a');
        lpx(ctx, ox + 4, wy, Math.round(wLen * 0.5), 1, '#fef08a');
      }
      // Rising halo feathers
      for (let i = 0; i < 6; i++) {
        const fx = ox - 12 + i * 5;
        const fy = hy + 8 - ((tick * 1.4 + i * 6) % 26);
        lpx(ctx, fx, fy, 2, 2, '#fef08a');
      }
      break;
    }

    case 'chrono_bookmark': {
      // Floating golden hourglass & violet-cyan rewind shimmer rings!
      const cx = ox;
      const cy = oy - 18;
      // Pixel hourglass
      lpx(ctx, cx - 5, cy - 6, 10, 2, '#fbbf24');
      lpx(ctx, cx - 5, cy + 5, 10, 2, '#fbbf24');
      lpx(ctx, cx - 3, cy - 4, 6, 3, '#38bdf8');
      lpx(ctx, cx - 1, cy - 1, 2, 2, '#ffffff');
      lpx(ctx, cx - 3, cy + 1, 6, 4, '#a78bfa');
      // Rewind shimmer rings
      for (let r = 0; r < 6; r++) {
        const a = -tick * 0.3 + r * 1.05;
        lpx(ctx, ox + Math.cos(a) * 14, oy - 4 + Math.sin(a) * 8, 2, 2, r % 2 === 0 ? '#c4b5fd' : '#fde047');
      }
      break;
    }

    case 'chain_resonance': {
      // Synchronized 3-beam party all-out convergence rays!
      const origins = [
        { x: ox - 18, y: oy - 2, col: '#38bdf8' },
        { x: ox, y: oy - 6, col: '#e879f9' },
        { x: ox - 12, y: oy + 4, col: '#fbbf24' },
      ];
      const beamP = Math.min(1, p / 0.55);
      for (const o of origins) {
        const ex = o.x + (tx - o.x) * beamP;
        const ey = o.y + (ty - 12 - o.y) * beamP;
        for (let s = 0; s < 8; s++) {
          const t = s / 7;
          const sx = o.x + (ex - o.x) * t;
          const sy = o.y + (ey - o.y) * t;
          lpx(ctx, sx, sy, 4, 3, o.col);
        }
      }
      if (p >= 0.45) {
        const r = Math.round(((p - 0.45) / 0.55) * 24);
        lpx(ctx, tx - r, ty - 14, r * 2, 3, '#ffffff');
        lpx(ctx, tx - 2, ty - 14 - r, 4, r * 2, '#e879f9');
      }
      break;
    }

    case 'overdrive_runes': {
      // Rotating violet-gold rune ring + rapid automatic follow-up rune bolts!
      for (let i = 0; i < 8; i++) {
        const a = tick * 0.28 + (i / 8) * Math.PI * 2;
        lpx(ctx, ox + Math.cos(a) * 13, oy - 6 + Math.sin(a) * 10, 2, 2, i % 2 === 0 ? '#e879f9' : '#fbbf24');
      }
      for (let b = 0; b < 4; b++) {
        const bp = Math.max(0, Math.min(1, (p - b * 0.14) / 0.45));
        if (bp <= 0 || bp >= 1) continue;
        const bx = ox + (tx - ox) * bp;
        const by = oy - 6 + Math.sin(bp * Math.PI + b) * 9;
        lpx(ctx, bx - 4, by, 6, 3, '#e879f9');
        lpx(ctx, bx, by, 3, 2, '#fef08a');
      }
      break;
    }
  }

  // Optional dramatic pixel spell-name callout banner above hero for Rank II / Ult / Rank III!
  if (cast.bannerText && p < 0.72) {
    ctx.globalAlpha = Math.min(1, (0.72 - p) * 3.5);
    ctx.font = 'bold 11px monospace';
    const pxX = Math.round((cast.originX - 18) * PIXEL_SCALE);
    const pxY = Math.round((cast.originY - 40 - p * 8) * PIXEL_SCALE);
    ctx.fillStyle = '#09070f';
    ctx.fillText(cast.bannerText, pxX + 2, pxY + 2);
    ctx.fillStyle = cast.tier >= 4 ? '#fef08a' : cast.coreColor;
    ctx.fillText(cast.bannerText, pxX, pxY);
  }

  ctx.restore();
}
