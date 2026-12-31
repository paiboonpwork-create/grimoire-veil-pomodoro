import type {
  ClassRank,
  EndlessRealmTheme,
  MageClassId,
  PetId,
  RaidArenaTheme,
  SpellSlot,
  ThemeMode,
  TravelPropKind,
  VillageBuildingId,
} from '../types/game';
import {
  getBattleBackground,
  getChapterGroundTile,
  getEnemySpriteSheet,
  getHeroSpriteSheet,
  getPetSpriteSheet,
  getPropSprite,
  getTileSprite,
  getVfxSpriteSheet,
  getVillageSprite,
  isLargeBossSprite,
  resolveBattleBackgroundId,
  type Pixel32BackgroundId,
  type Pixel32EnemySpriteId,
  type Pixel32VfxKind,
} from '../services/pixel32Assets';

// Logical 32-bit JRPG pixel resolution: 384x204 integer-scaled 2x onto a 768x408 canvas.
// Every pixel in this renderer is a crisp 2x2 physical canvas block with zero anti-aliasing.
export const LOGICAL_W = 384;
export const LOGICAL_H = 204;
export const PIXEL_SCALE = 3;
export const CANVAS_W_32 = LOGICAL_W * PIXEL_SCALE; // 1152
export const CANVAS_H_32 = LOGICAL_H * PIXEL_SCALE; // 612
export const FLOOR_Y_32 = 158; // Logical ground contact line (316px on 768x408 canvas)

// Ordered 4x4 Bayer threshold matrix (normalized 0..15) for authentic 32-bit dithered skies
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

interface ChapterPalette32 {
  skyBands: [string, string, string, string];
  farHill: string;
  midHill: string;
  landmark: string;
  landmarkGlow: string;
  groundTint: string;
  trimTop: string;
  trimShadow: string;
  moteColor: string;
  celestial: string;
}

export function getChapterPalette32(
  chapterId: number,
  mode: ThemeMode,
  isEndless?: boolean,
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): ChapterPalette32 {
  const isDark = mode === 'dark';

  // 5 Dedicated Colossal World Raid Arena Atmospheres!
  if (raidArenaTheme) {
    if (raidArenaTheme === 'abyssal_trench') {
      return {
        skyBands: ['#021017', '#052230', '#0a3a4a', '#105466'],
        farHill: '#072a36',
        midHill: '#0c3b4a',
        landmark: '#06202b',
        landmarkGlow: '#22d3ee',
        groundTint: '#082c38',
        trimTop: '#67e8f9',
        trimShadow: '#02121a',
        moteColor: '#a5f3fc',
        celestial: '#67e8f9',
      };
    }
    if (raidArenaTheme === 'magma_caldera') {
      return {
        skyBands: ['#140504', '#2b0b07', '#4a140b', '#7c2410'],
        farHill: '#260a07',
        midHill: '#38100a',
        landmark: '#1a0705',
        landmarkGlow: '#fb923c',
        groundTint: '#2b0d08',
        trimTop: '#fb923c',
        trimShadow: '#120403',
        moteColor: '#fde047',
        celestial: '#fca5a5',
      };
    }
    if (raidArenaTheme === 'eclipse_cathedral') {
      return {
        skyBands: ['#12040a', '#260a14', '#4a141c', '#7c2d12'],
        farHill: '#240b14',
        midHill: '#36111c',
        landmark: '#17070c',
        landmarkGlow: '#f59e0b',
        groundTint: '#240f17',
        trimTop: '#fbbf24',
        trimShadow: '#0f0408',
        moteColor: '#fde68a',
        celestial: '#f59e0b',
      };
    }
    if (raidArenaTheme === 'chrono_vault') {
      return {
        skyBands: ['#090d1c', '#151c36', '#262d52', '#423859'],
        farHill: '#1a203d',
        midHill: '#26294a',
        landmark: '#14152b',
        landmarkGlow: '#38bdf8',
        groundTint: '#241e2e',
        trimTop: '#fbbf24',
        trimShadow: '#0c0d1a',
        moteColor: '#7dd3fc',
        celestial: '#fde047',
      };
    }
    // void_horizon — Event Horizon Void Citadel
    return {
      skyBands: ['#070212', '#150629', '#2b0b47', '#4c1147'],
      farHill: '#17072b',
      midHill: '#260b42',
      landmark: '#110421',
      landmarkGlow: '#f43f5e',
      groundTint: '#1c0930',
      trimTop: '#e879f9',
      trimShadow: '#080212',
      moteColor: '#f5d0fe',
      celestial: '#f43f5e',
    };
  }

  // 3 Rotating Endless Tower Realms!
  if (isEndless) {
    if (endlessRealmTheme === 'chrono_rift') {
      return {
        skyBands: ['#0f051f', '#220b42', '#3d146b', '#5e1f7a'],
        farHill: '#200b3d',
        midHill: '#301057',
        landmark: '#16072b',
        landmarkGlow: '#e879f9',
        groundTint: '#220c3d',
        trimTop: '#f0abfc',
        trimShadow: '#0d041c',
        moteColor: '#f5d0fe',
        celestial: '#e879f9',
      };
    }
    if (endlessRealmTheme === 'celestial_summit') {
      return isDark
        ? {
            skyBands: ['#111438', '#1e2761', '#31458c', '#63689c'],
            farHill: '#24316e',
            midHill: '#33458a',
            landmark: '#1b2454',
            landmarkGlow: '#fde047',
            groundTint: '#293366',
            trimTop: '#fef08a',
            trimShadow: '#101533',
            moteColor: '#fef9c3',
            celestial: '#fef08a',
          }
        : {
            skyBands: ['#1e3a8a', '#3b82f6', '#93c5fd', '#fef3c7'],
            farHill: '#4f6db8',
            midHill: '#3b569c',
            landmark: '#1e3a8a',
            landmarkGlow: '#fde047',
            groundTint: '#3e4c7a',
            trimTop: '#fef08a',
            trimShadow: '#1e2959',
            moteColor: '#fffbeb',
            celestial: '#fef9c3',
          };
    }
    // astral_spire (default Endless realm)
    return isDark
      ? {
          skyBands: ['#06081a', '#0f1638', '#1b285c', '#2b3f7a'],
          farHill: '#121b42',
          midHill: '#1b2859',
          landmark: '#0d1433',
          landmarkGlow: '#38bdf8',
          groundTint: '#141d42',
          trimTop: '#67e8f9',
          trimShadow: '#080c21',
          moteColor: '#a5f3fc',
          celestial: '#c4b5fd',
        }
      : {
          skyBands: ['#1e1b4b', '#3730a3', '#6366f1', '#a5b4fc'],
          farHill: '#312e81',
          midHill: '#4338ca',
          landmark: '#1e1b4b',
          landmarkGlow: '#67e8f9',
          groundTint: '#312e81',
          trimTop: '#e0e7ff',
          trimShadow: '#1e1b4b',
          moteColor: '#fef08a',
          celestial: '#fef9c3',
        };
  }

  if (isDark) {
    switch (chapterId) {
      case 1: // Arcane Dusk Academy
        return {
          skyBands: ['#0b0f1f', '#131a33', '#1f294d', '#2e3a66'],
          farHill: '#141a30',
          midHill: '#1d2542',
          landmark: '#111629',
          landmarkGlow: '#f59e0b',
          groundTint: '#1a2033',
          trimTop: '#d8bc82',
          trimShadow: '#0d101c',
          moteColor: '#fde68a',
          celestial: '#fef3c7',
        };
      case 2: // Ember Ashlands
        return {
          skyBands: ['#17090d', '#291117', '#421a1e', '#612622'],
          farHill: '#240f14',
          midHill: '#36161b',
          landmark: '#1c0b0e',
          landmarkGlow: '#fb923c',
          groundTint: '#2b1417',
          trimTop: '#f59e0b',
          trimShadow: '#14080a',
          moteColor: '#fdba74',
          celestial: '#fca5a5',
        };
      case 3: // Starlight Sanctuary
        return {
          skyBands: ['#0d0a1f', '#1a1438', '#2a2059', '#3f2e7a'],
          farHill: '#181236',
          midHill: '#241b4d',
          landmark: '#140f2b',
          landmarkGlow: '#c084fc',
          groundTint: '#1f183d',
          trimTop: '#c084fc',
          trimShadow: '#0e0a1f',
          moteColor: '#e9d5ff',
          celestial: '#e0e7ff',
        };
      case 4: // Sun-Forged Spire
        return {
          skyBands: ['#1c0e0a', '#301710', '#4d2616', '#703a1e'],
          farHill: '#2b150d',
          midHill: '#3d1f13',
          landmark: '#21100a',
          landmarkGlow: '#fde047',
          groundTint: '#2e1a10',
          trimTop: '#fbbf24',
          trimShadow: '#170c07',
          moteColor: '#fef08a',
          celestial: '#fde68a',
        };
      case 5: // Frost Citadel of the Veil
        return {
          skyBands: ['#080d1a', '#101b30', '#1b2d4a', '#2b4466'],
          farHill: '#121d33',
          midHill: '#1b2a47',
          landmark: '#0d1526',
          landmarkGlow: '#7dd3fc',
          groundTint: '#182438',
          trimTop: '#bae6fd',
          trimShadow: '#090e1a',
          moteColor: '#e0f2fe',
          celestial: '#f0f9ff',
        };
      case 6: // Sunken Abyss of Atlantis
        return {
          skyBands: ['#03131c', '#062636', '#0b4154', '#136073'],
          farHill: '#072c3b',
          midHill: '#0d4154',
          landmark: '#05202b',
          landmarkGlow: '#2dd4bf',
          groundTint: '#082c38',
          trimTop: '#5eead4',
          trimShadow: '#02121a',
          moteColor: '#99f6e4',
          celestial: '#a5f3fc',
        };
      case 7: // Verdant Labyrinth of Yggdrasil
        return {
          skyBands: ['#061710', '#0c2b1d', '#15472d', '#22663f'],
          farHill: '#0d2e1e',
          midHill: '#16452c',
          landmark: '#0a2417',
          landmarkGlow: '#a3e635',
          groundTint: '#123020',
          trimTop: '#bef264',
          trimShadow: '#06140d',
          moteColor: '#d9f99d',
          celestial: '#fef08a',
        };
      case 8: // Aether Skyforge Citadel
        return {
          skyBands: ['#121829', '#1e2c4a', '#31466e', '#575269'],
          farHill: '#212d47',
          midHill: '#2f3d59',
          landmark: '#1a2236',
          landmarkGlow: '#fbbf24',
          groundTint: '#26293d',
          trimTop: '#fcd34d',
          trimShadow: '#121524',
          moteColor: '#fde68a',
          celestial: '#fef3c7',
        };
      case 9: // Mirror Sanctum of Illusions
        return {
          skyBands: ['#140a24', '#241442', '#3a2266', '#5e3578'],
          farHill: '#251745',
          midHill: '#36235e',
          landmark: '#1c1036',
          landmarkGlow: '#f472b6',
          groundTint: '#271947',
          trimTop: '#f9a8d4',
          trimShadow: '#120824',
          moteColor: '#fbcfe8',
          celestial: '#f1f5f9',
        };
      case 10: // Cosmic Throne of the Veil
      default:
        return {
          skyBands: ['#080417', '#140933', '#251257', '#3f1e75'],
          farHill: '#170b38',
          midHill: '#261452',
          landmark: '#12072b',
          landmarkGlow: '#facc15',
          groundTint: '#1b0f3b',
          trimTop: '#fde047',
          trimShadow: '#090317',
          moteColor: '#67e8f9',
          celestial: '#fef08a',
        };
    }
  }

  // Light parchment / golden-hour fantasy themes
  switch (chapterId) {
    case 1:
      return {
        skyBands: ['#3b5998', '#5c7ec2', '#8fabde', '#d9c8a9'],
        farHill: '#5a6b8c',
        midHill: '#465675',
        landmark: '#34415c',
        landmarkGlow: '#fde047',
        groundTint: '#594e3f',
        trimTop: '#f5d796',
        trimShadow: '#2b241c',
        moteColor: '#fffbeb',
        celestial: '#fef9c3',
      };
    case 2:
      return {
        skyBands: ['#7c2d12', '#b45309', '#d97706', '#fcd34d'],
        farHill: '#78350f',
        midHill: '#5c260d',
        landmark: '#431407',
        landmarkGlow: '#fef08a',
        groundTint: '#5c2c18',
        trimTop: '#fbbf24',
        trimShadow: '#30140a',
        moteColor: '#fef3c7',
        celestial: '#fffbeb',
      };
    case 3:
      return {
        skyBands: ['#312e81', '#4f46e5', '#818cf8', '#ddd6fe'],
        farHill: '#4338ca',
        midHill: '#3730a3',
        landmark: '#2e1065',
        landmarkGlow: '#f5d0fe',
        groundTint: '#3b2c63',
        trimTop: '#e9d5ff',
        trimShadow: '#1e133b',
        moteColor: '#faf5ff',
        celestial: '#ffffff',
      };
    case 4:
      return {
        skyBands: ['#9a3412', '#c2410c', '#ea580c', '#fed7aa'],
        farHill: '#7c2d12',
        midHill: '#5c2310',
        landmark: '#451a03',
        landmarkGlow: '#fef08a',
        groundTint: '#63371b',
        trimTop: '#fde68a',
        trimShadow: '#2e170a',
        moteColor: '#fffbeb',
        celestial: '#fef9c3',
      };
    case 5:
      return {
        skyBands: ['#1e3a5f', '#2b5876', '#5b8fb9', '#cfe6f7'],
        farHill: '#335275',
        midHill: '#253e5c',
        landmark: '#1a2d45',
        landmarkGlow: '#e0f2fe',
        groundTint: '#384c63',
        trimTop: '#f0f9ff',
        trimShadow: '#172333',
        moteColor: '#ffffff',
        celestial: '#ffffff',
      };
    case 6:
      return {
        skyBands: ['#0e4f63', '#0d7377', '#2dd4bf', '#ccfbf1'],
        farHill: '#115e59',
        midHill: '#134e4a',
        landmark: '#083344',
        landmarkGlow: '#99f6e4',
        groundTint: '#155e75',
        trimTop: '#a5f3fc',
        trimShadow: '#082f49',
        moteColor: '#f0fdfa',
        celestial: '#ecfeff',
      };
    case 7:
      return {
        skyBands: ['#14532d', '#15803d', '#4ade80', '#fef08a'],
        farHill: '#166534',
        midHill: '#14532d',
        landmark: '#052e16',
        landmarkGlow: '#bef264',
        groundTint: '#244d2c',
        trimTop: '#d9f99d',
        trimShadow: '#052e16',
        moteColor: '#fef9c3',
        celestial: '#fffbeb',
      };
    case 8:
      return {
        skyBands: ['#1e40af', '#3b82f6', '#93c5fd', '#fde68a'],
        farHill: '#475569',
        midHill: '#334155',
        landmark: '#1e293b',
        landmarkGlow: '#fbbf24',
        groundTint: '#475569',
        trimTop: '#fde68a',
        trimShadow: '#1e293b',
        moteColor: '#fffbeb',
        celestial: '#ffffff',
      };
    case 9:
      return {
        skyBands: ['#4c1d95', '#7c3aed', '#c084fc', '#fbcfe8'],
        farHill: '#5b21b6',
        midHill: '#4c1d95',
        landmark: '#2e1065',
        landmarkGlow: '#f9a8d4',
        groundTint: '#4c286e',
        trimTop: '#fce7f3',
        trimShadow: '#2e1065',
        moteColor: '#fdf2f8',
        celestial: '#ffffff',
      };
    case 10:
    default:
      return {
        skyBands: ['#1e1b4b', '#312e81', '#6366f1', '#fde68a'],
        farHill: '#312e81',
        midHill: '#1e1b4b',
        landmark: '#0f172a',
        landmarkGlow: '#fde047',
        groundTint: '#2b2459',
        trimTop: '#fef08a',
        trimShadow: '#0f172a',
        moteColor: '#e0f2fe',
        celestial: '#fef9c3',
      };
  }
}

/** Integer-aligned pixel rect in logical 192x102 space (automatically scaled by PIXEL_SCALE = 2). */
export function lpx(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(x) * PIXEL_SCALE,
    Math.round(y) * PIXEL_SCALE,
    Math.max(1, Math.round(w)) * PIXEL_SCALE,
    Math.max(1, Math.round(h)) * PIXEL_SCALE
  );
}

/**
 * Draw authentic 32-bit 4x4 Bayer-dithered sky gradient across logical (0..192, 0..FLOOR_Y_32).
 * Uses pre-quantized horizontal bands with 4-row Bayer dither transitions for crisp retro depth.
 */
function drawBayerSky32(ctx: CanvasRenderingContext2D, bands: [string, string, string, string]): void {
  const skyH = FLOOR_Y_32;
  const bandH = Math.floor(skyH / 4);

  for (let i = 0; i < 4; i++) {
    const y0 = i * bandH;
    const h = i === 3 ? skyH - y0 : bandH;
    lpx(ctx, 0, y0, LOGICAL_W, h, bands[i]);

    // 4-row ordered Bayer dither seam into the next band
    if (i < 3) {
      const seamY = (i + 1) * bandH - 3;
      const nextColor = bands[i + 1];
      ctx.fillStyle = nextColor;
      for (let dy = 0; dy < 5; dy++) {
        const y = seamY + dy;
        if (y < 0 || y >= skyH) continue;
        const threshold = ((dy + 1) / 6) * 16;
        for (let x = 0; x < LOGICAL_W; x++) {
          if (BAYER_4X4[y & 3][x & 3] < threshold) {
            ctx.fillRect(x * PIXEL_SCALE, y * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE);
          }
        }
      }
    }
  }
}

/** Draw distant pixel moon/sun + bespoke Raid/Endless celestial spectacles (Black Sun Eclipse, Event Horizon, Underwater Light Rays, Aurora). */
function drawSkyDetails32(
  ctx: CanvasRenderingContext2D,
  pal: ChapterPalette32,
  mode: ThemeMode,
  scrollX: number,
  tick: number,
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): void {
  if (raidArenaTheme === 'abyssal_trench') {
    // Underwater bioluminescent light shafts & rising pixel bubbles!
    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 4; i++) {
      const rx = 24 + i * 44 + Math.round(Math.sin(tick * 0.03 + i) * 3);
      lpx(ctx, rx, 0, 10, FLOOR_Y_32 - 6, '#67e8f9');
      lpx(ctx, rx + 3, 0, 4, FLOOR_Y_32 - 2, '#e0f2fe');
    }
    ctx.restore();
    for (let b = 0; b < 14; b++) {
      const bx = ((b * 17 + Math.round(Math.sin(tick * 0.08 + b) * 3)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const by = FLOOR_Y_32 - 4 - ((Math.floor(tick * 0.55) + b * 9) % (FLOOR_Y_32 - 8));
      lpx(ctx, bx, by, b % 3 === 0 ? 2 : 1, b % 3 === 0 ? 2 : 1, '#a5f3fc');
    }
    return;
  }

  if (raidArenaTheme === 'eclipse_cathedral') {
    // Giant Black Sun Solar Eclipse with blazing golden corona!
    const ex = 132;
    const ey = 21;
    const pulse = (tick % 32) < 16 ? 1 : 0;
    lpx(ctx, ex - 10 - pulse, ey - 10 - pulse, 20 + pulse * 2, 20 + pulse * 2, '#f59e0b');
    lpx(ctx, ex - 12, ey - 6, 24, 12, '#fde047');
    lpx(ctx, ex - 6, ey - 12, 12, 24, '#fde047');
    lpx(ctx, ex - 8, ey - 8, 16, 16, '#090306');
    // Falling golden ash motes
    for (let a = 0; a < 12; a++) {
      const ax = ((a * 19 - Math.floor(tick * 0.25)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ay = (a * 11 + Math.floor(tick * 0.35)) % (FLOOR_Y_32 - 6);
      lpx(ctx, ax, ay, 1, 1, a % 2 === 0 ? '#fde047' : '#fb923c');
    }
    return;
  }

  if (raidArenaTheme === 'void_horizon') {
    // Pulsing Cosmic Black Hole & Event Horizon Accretion Ring!
    const vx = 130;
    const vy = 22;
    lpx(ctx, vx - 18, vy - 2, 36, 4, '#a855f7');
    lpx(ctx, vx - 14, vy - 1, 28, 2, '#f43f5e');
    lpx(ctx, vx - 9, vy - 9, 18, 18, '#e879f9');
    lpx(ctx, vx - 7, vy - 7, 14, 14, '#05010a');
    // Occasional pixel void lightning crack
    if (tick % 48 < 5) {
      const lx = 34 + ((Math.floor(tick / 48) * 53) % 120);
      lpx(ctx, lx, 2, 2, 16, '#f0abfc');
      lpx(ctx, lx + 2, 16, 2, 14, '#f43f5e');
      lpx(ctx, lx, 28, 2, 14, '#ffffff');
    }
  }

  if (raidArenaTheme === 'magma_caldera') {
    // Rising volcanic embers across crimson sky
    for (let e = 0; e < 16; e++) {
      const ex = ((e * 13 + Math.round(Math.sin(tick * 0.06 + e) * 4)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ey = FLOOR_Y_32 - 4 - ((Math.floor(tick * 0.65) + e * 7) % (FLOOR_Y_32 - 6));
      lpx(ctx, ex, ey, e % 4 === 0 ? 2 : 1, 1, e % 3 === 0 ? '#fef08a' : '#fb923c');
    }
  }

  if (endlessRealmTheme === 'chrono_rift') {
    // Diagonal dimensional rift cracks glowing magenta/cyan in the sky!
    ctx.save();
    ctx.globalAlpha = 0.55;
    for (let r = 0; r < 3; r++) {
      const rx = 28 + r * 58;
      lpx(ctx, rx, 8 + r * 3, 2, 10, '#e879f9');
      lpx(ctx, rx + 2, 16 + r * 3, 2, 9, '#67e8f9');
      lpx(ctx, rx + 4, 23 + r * 3, 1, 7, '#ffffff');
    }
    ctx.restore();
  }

  // Celestial disc (crescent moon in dark/raid/endless, radiant sun in light)
  const useDarkSky = mode === 'dark' || Boolean(raidArenaTheme) || endlessRealmTheme === 'chrono_rift';
  const cx = useDarkSky ? 156 : 154;
  const cy = 15;
  if (raidArenaTheme !== 'void_horizon') {
    lpx(ctx, cx - 5, cy - 3, 10, 6, pal.celestial);
    lpx(ctx, cx - 3, cy - 5, 6, 10, pal.celestial);
    lpx(ctx, cx - 4, cy - 4, 8, 8, pal.celestial);
    if (useDarkSky) {
      lpx(ctx, cx - 2, cy - 4, 6, 7, pal.skyBands[0]);
      lpx(ctx, cx - 1, cy - 5, 5, 6, pal.skyBands[0]);
    }
  }

  if (useDarkSky) {
    // Twinkling pixel stars
    const stars = [
      [14, 9], [31, 18], [52, 7], [68, 22], [87, 11], [104, 16],
      [121, 8], [136, 21], [176, 12], [22, 28], [94, 29], [142, 27],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const twinkle = (Math.floor(tick / 18) + i) % 4;
      if (twinkle === 0) continue;
      const pxX = ((sx - Math.floor(scrollX * 0.04)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      lpx(ctx, pxX, sy, 1, 1, twinkle === 3 ? '#ffffff' : pal.moteColor);
    }
  } else {
    // Crisp flat-bottomed 32-bit pixel clouds
    const clouds = [
      { x: 24, y: 12, w: 22 },
      { x: 96, y: 18, w: 18 },
      { x: 162, y: 10, w: 20 },
    ];
    for (const c of clouds) {
      const pxX = ((c.x - Math.floor(scrollX * 0.08)) % (LOGICAL_W + 32) + (LOGICAL_W + 32)) % (LOGICAL_W + 32) - 20;
      lpx(ctx, pxX + 4, c.y - 3, c.w - 8, 3, '#fffbeb');
      lpx(ctx, pxX + 2, c.y - 1, c.w - 4, 3, '#fffbeb');
      lpx(ctx, pxX, c.y + 1, c.w, 3, '#fef3c7');
    }
  }
}

export interface SubZoneInfo32 {
  zoneIdx: 0 | 1 | 2;
  thName: string;
  enName: string;
}

const CHAPTER_SUBZONES: Record<number, [SubZoneInfo32, SubZoneInfo32, SubZoneInfo32]> = {
  1: [
    { zoneIdx: 0, thName: 'ชานเมืองสถาบัน', enName: 'Academy Outskirts' },
    { zoneIdx: 1, thName: 'ป่าสนหมอกจาง', enName: 'Misty Pinewood' },
    { zoneIdx: 2, thName: 'หุบเขาปราสาทริมน้ำ', enName: 'Highland Lake Valley' },
  ],
  2: [
    { zoneIdx: 0, thName: 'ถนนภูเขาไฟ', enName: 'Volcanic Road' },
    { zoneIdx: 1, thName: 'ทุ่งลาวาเถ้าถ่าน', enName: 'Ember Ashfields' },
    { zoneIdx: 2, thName: 'โรงหลอมจักรกล', enName: 'Clockwork Foundry' },
  ],
  3: [
    { zoneIdx: 0, thName: 'ป่าคริสตัลม่านหมอก', enName: 'Crystal Mistwood' },
    { zoneIdx: 1, thName: 'วิหารเงียบงัน', enName: 'Silent Cloister' },
    { zoneIdx: 2, thName: 'ทะเลสาบกระจกจันทรา', enName: 'Mirror Moonlake' },
  ],
  4: [
    { zoneIdx: 0, thName: 'เนินทรายสุริยะ', enName: 'Sun-Forged Dunes' },
    { zoneIdx: 1, thName: 'โบราณสถานคราส', enName: 'Eclipse Sanctuary' },
    { zoneIdx: 2, thName: 'หอคอยตะวันอัสดง', enName: 'Twilight Spire' },
  ],
  5: [
    { zoneIdx: 0, thName: 'ทุ่งหิมะดารา', enName: 'Starlight Snowfield' },
    { zoneIdx: 1, thName: 'สะพานน้ำแข็งนิรันดร์', enName: 'Glacial Bridge' },
    { zoneIdx: 2, thName: 'ป้อมออบซิเดียน', enName: 'Obsidian Citadel' },
  ],
  6: [
    { zoneIdx: 0, thName: 'แนวปะการังเรืองแสง', enName: 'Luminous Coral Reef' },
    { zoneIdx: 1, thName: 'ซากวิหารแอตแลนติส', enName: 'Sunken Atlantis Ruins' },
    { zoneIdx: 2, thName: 'หุบเหวบาดาลนิรันดร์', enName: 'Abyssal Trench Floor' },
  ],
  7: [
    { zoneIdx: 0, thName: 'ป่าเถาวัลย์บรรพกาล', enName: 'Primordial Vinewood' },
    { zoneIdx: 1, thName: 'เขาวงกตพฤกษามรกต', enName: 'Emerald Root Labyrinth' },
    { zoneIdx: 2, thName: 'ลานต้นไม้โลกอิกดราซิล', enName: 'Yggdrasil Heart Canopy' },
  ],
  8: [
    { zoneIdx: 0, thName: 'สะพานลอยฟ้าอีเธอร์', enName: 'Aether Sky-Bridge' },
    { zoneIdx: 1, thName: 'โรงหลอมกังหันทองเหลือง', enName: 'Brass Turbine Foundry' },
    { zoneIdx: 2, thName: 'ป้อมปราการเหนือเมฆ', enName: 'Cloudspire Skyforge' },
  ],
  9: [
    { zoneIdx: 0, thName: 'โถงกระจกเงินสะท้อน', enName: 'Silver Mirror Hall' },
    { zoneIdx: 1, thName: 'วิหารภาพลวงตาอนันต์', enName: 'Hall of Endless Mirage' },
    { zoneIdx: 2, thName: 'เขาวงกตปริซึมจันทรา', enName: 'Lunar Prism Sanctum' },
  ],
  10: [
    { zoneIdx: 0, thName: 'ทางเดินวงแหวนดารา', enName: 'Astral Ring Causeway' },
    { zoneIdx: 1, thName: 'วิหารสุริยจักรวาล', enName: 'Galactic Spire Walk' },
    { zoneIdx: 2, thName: 'บัลลังก์แห่งม่านนิรันดร์', enName: 'Cosmic Veil Throne' },
  ],
};

export function getSubZoneInfo32(
  chapterId: number,
  scrollX: number,
  isEndless?: boolean,
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): SubZoneInfo32 {
  if (raidArenaTheme) {
    if (raidArenaTheme === 'abyssal_trench') return { zoneIdx: 0, thName: 'วิหารใต้บาดาลเรืองแสง', enName: 'Abyssal Trench' };
    if (raidArenaTheme === 'magma_caldera') return { zoneIdx: 1, thName: 'ปากปล่องภูเขาไฟเดือด', enName: 'Molten Caldera' };
    if (raidArenaTheme === 'eclipse_cathedral') return { zoneIdx: 2, thName: 'มหาวิหารคราสสุริยัน', enName: 'Eclipse Cathedral' };
    if (raidArenaTheme === 'chrono_vault') return { zoneIdx: 1, thName: 'คลังเฟืองกาลเวลาดารา', enName: 'Chrono Vault' };
    return { zoneIdx: 2, thName: 'ปราการขอบฟ้าเหตุการณ์', enName: 'Event Horizon' };
  }
  if (isEndless) {
    if (endlessRealmTheme === 'chrono_rift') return { zoneIdx: 1, thName: 'รอยแยกมิติสุญญากาศ', enName: 'Chrono-Void Rift' };
    if (endlessRealmTheme === 'celestial_summit') return { zoneIdx: 2, thName: 'บัลลังก์เมฆาดารา', enName: 'Celestial Summit' };
    return { zoneIdx: 0, thName: 'หอคอยดาราอนันต์', enName: 'Astral Observatory' };
  }
  const ch = Math.max(1, Math.min(10, chapterId || 1));
  const idx = (Math.floor(Math.max(0, scrollX) / 260) % 3) as 0 | 1 | 2;
  return CHAPTER_SUBZONES[ch][idx];
}

/** Draw multi-layer parallax hills, 15 chapter sub-zones, 3 Endless Tower Realms & 5 Raid Arenas! */
function drawParallaxHorizon32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  pal: ChapterPalette32,
  scrollX: number,
  tick: number,
  isTravel: boolean,
  isEndless?: boolean,
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): void {
  const farScroll = isTravel ? scrollX * 0.14 : 0;
  const midScroll = isTravel ? scrollX * 0.34 : 0;
  const zoneIdx = getSubZoneInfo32(chapterId, scrollX, isEndless, raidArenaTheme, endlessRealmTheme).zoneIdx;

  // Special atmospheric bands (Magma Horizon / Abyssal Seafloor / Aurora / Cloud Sea)
  if (raidArenaTheme === 'magma_caldera') {
    lpx(ctx, 0, FLOOR_Y_32 - 9, LOGICAL_W, 9, '#7c2d12');
    for (let sx = 0; sx < LOGICAL_W; sx += 12) {
      const rx = ((sx - Math.floor(midScroll * 0.5)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      lpx(ctx, rx, FLOOR_Y_32 - 6 + (sx % 3), 6, 2, (tick + sx) % 18 < 9 ? '#fb923c' : '#fde047');
    }
  } else if (raidArenaTheme === 'abyssal_trench') {
    lpx(ctx, 0, FLOOR_Y_32 - 12, LOGICAL_W, 12, '#083344');
    for (let sx = 0; sx < LOGICAL_W; sx += 14) {
      const rx = ((sx - Math.floor(midScroll * 0.45)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      lpx(ctx, rx, FLOOR_Y_32 - 8 + (sx % 4), 5, 1, '#22d3ee');
    }
  } else if (endlessRealmTheme === 'celestial_summit') {
    // Golden cloud sea billowing below the floating marble summit!
    for (let cx = 0; cx < LOGICAL_W; cx += 12) {
      const rx = ((cx - Math.floor(midScroll * 0.4)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ch = 6 + ((cx / 12) % 3) * 2;
      lpx(ctx, rx, FLOOR_Y_32 - ch, 14, ch, '#fef3c7');
      lpx(ctx, rx + 2, FLOOR_Y_32 - ch - 2, 10, 3, '#ffffff');
    }
  } else if ((chapterId === 1 || chapterId === 3) && !raidArenaTheme && !isEndless && zoneIdx === 2) {
    lpx(ctx, 0, FLOOR_Y_32 - 11, LOGICAL_W, 11, chapterId === 3 ? '#1e1b4b' : '#1d4ed8');
    for (let sx = 0; sx < LOGICAL_W; sx += 16) {
      const rx = ((sx - Math.floor(midScroll * 0.6)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const shimmerW = 4 + ((sx + Math.floor(tick / 12)) % 4);
      lpx(ctx, rx, FLOOR_Y_32 - 8 + (sx % 4), shimmerW, 1, pal.landmarkGlow);
    }
  } else if (chapterId === 2 && !raidArenaTheme && !isEndless && zoneIdx === 1) {
    lpx(ctx, 0, FLOOR_Y_32 - 7, LOGICAL_W, 7, '#7c2d12');
    for (let sx = 0; sx < LOGICAL_W; sx += 14) {
      const rx = ((sx - Math.floor(midScroll * 0.5)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      lpx(ctx, rx, FLOOR_Y_32 - 5 + (sx % 3), 5, 1, '#fb923c');
    }
  } else if ((chapterId === 5 || (isEndless && endlessRealmTheme === 'astral_spire')) && !raidArenaTheme) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    for (let ax = 0; ax < LOGICAL_W; ax += 4) {
      const ay = 18 + Math.round(Math.sin(ax * 0.06 + tick * 0.04) * 5);
      lpx(ctx, ax, ay, 4, 7, ax % 8 === 0 ? '#38bdf8' : '#a855f7');
    }
    ctx.restore();
  } else if (chapterId === 6 && !raidArenaTheme && !isEndless) {
    // Sunken Abyss: shimmering underwater teal seafloor band & rising bubbles
    lpx(ctx, 0, FLOOR_Y_32 - 11, LOGICAL_W, 11, '#083344');
    for (let sx = 0; sx < LOGICAL_W; sx += 16) {
      const rx = ((sx - Math.floor(midScroll * 0.5)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      lpx(ctx, rx, FLOOR_Y_32 - 8 + (sx % 3), 5, 1, '#2dd4bf');
      const by = FLOOR_Y_32 - 14 - ((Math.floor(tick * 0.45) + sx) % 44);
      lpx(ctx, rx + 4, by, 1, 1, '#99f6e4');
    }
  } else if (chapterId === 8 && !raidArenaTheme && !isEndless) {
    // Aether Skyforge: golden-white cloud bank below floating sky-bridges
    for (let cx = 0; cx < LOGICAL_W; cx += 14) {
      const rx = ((cx - Math.floor(midScroll * 0.45)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ch = 5 + ((cx / 14) % 3) * 2;
      lpx(ctx, rx, FLOOR_Y_32 - ch, 16, ch, '#cbd5e1');
      lpx(ctx, rx + 2, FLOOR_Y_32 - ch - 2, 11, 2, '#f8fafc');
    }
  } else if (chapterId === 10 && !raidArenaTheme && !isEndless) {
    // Cosmic Throne: shimmering aurora star-ribbons across the deep galaxy sky
    ctx.save();
    ctx.globalAlpha = 0.25;
    for (let ax = 0; ax < LOGICAL_W; ax += 4) {
      const ay = 14 + Math.round(Math.sin(ax * 0.05 + tick * 0.03) * 6);
      lpx(ctx, ax, ay, 4, 6, ax % 12 === 0 ? '#fde047' : ax % 8 === 0 ? '#67e8f9' : '#c084fc');
    }
    ctx.restore();
  }

  // Far mountain ridge
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const wx = x + farScroll;
    const ridgeBase = raidArenaTheme ? 20 : zoneIdx === 1 ? 18 : zoneIdx === 2 ? 22 : 14;
    const h =
      ridgeBase +
      Math.round(Math.sin(wx * 0.045 + zoneIdx) * 7 + Math.cos(wx * 0.095) * 4);
    lpx(ctx, x, FLOOR_Y_32 - h, 2, h, pal.farHill);
    if (!raidArenaTheme && !isEndless && (chapterId === 5 || (chapterId === 1 && zoneIdx === 2)) && h > 23) {
      lpx(ctx, x, FLOOR_Y_32 - h, 2, 3, '#e0f2fe');
    }
  }

  // Midground rolling hills
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const wx = x + midScroll;
    if (
      !raidArenaTheme &&
      !isEndless &&
      ((zoneIdx === 1 && (chapterId === 1 || chapterId === 3 || chapterId === 5)) || chapterId === 7)
    ) {
      const treeH = 12 + Math.round(Math.abs(Math.sin(wx * 0.24)) * 11 + Math.cos(wx * 0.09) * 4);
      lpx(ctx, x, FLOOR_Y_32 - treeH, 2, treeH, pal.midHill);
    } else {
      const h =
        9 +
        Math.round(Math.sin(wx * 0.075 + 1.4 + zoneIdx) * 4 + Math.cos(wx * 0.16) * 2);
      lpx(ctx, x, FLOOR_Y_32 - h, 2, h, pal.midHill);
    }
  }

  // Signature horizon architecture (Raid Arenas, Endless Realms, and Chapters 1-10)
  const spacing = 76;
  const startIdx = Math.floor(midScroll / spacing) - 1;
  for (let idx = startIdx; idx <= startIdx + 4; idx++) {
    const lx = Math.round(idx * spacing - midScroll + 36);
    if (lx < -36 || lx > LOGICAL_W + 36) continue;

    if (raidArenaTheme === 'abyssal_trench') {
      // Sunken Atlantis temple columns + swaying giant abyssal tentacles in distance!
      lpx(ctx, lx, FLOOR_Y_32 - 32, 6, 32, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 34, 10, 3, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 26, 2, 14, pal.landmarkGlow);
      const sway = Math.round(Math.sin(tick * 0.07 + idx) * 2);
      lpx(ctx, lx + 18 + sway, FLOOR_Y_32 - 24, 4, 24, pal.landmark);
      lpx(ctx, lx + 19 + sway, FLOOR_Y_32 - 30, 3, 6, pal.landmarkGlow);
      continue;
    }

    if (raidArenaTheme === 'magma_caldera') {
      // Erupting obsidian basalt spires with dripping molten lava veins!
      lpx(ctx, lx - 6, FLOOR_Y_32 - 18, 24, 18, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 30, 16, 12, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 40, 8, 10, pal.landmark);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 42, 4, 4, '#fde047');
      lpx(ctx, lx + 5, FLOOR_Y_32 - 38, 2, 24, '#fb923c');
      continue;
    }

    if (raidArenaTheme === 'eclipse_cathedral') {
      // Towering shattered Gothic Cathedral arches & glowing stained-glass windows!
      lpx(ctx, lx, FLOOR_Y_32 - 36, 5, 36, pal.landmark);
      lpx(ctx, lx + 18, FLOOR_Y_32 - 36, 5, 36, pal.landmark);
      lpx(ctx, lx + 3, FLOOR_Y_32 - 42, 17, 6, pal.landmark);
      lpx(ctx, lx + 8, FLOOR_Y_32 - 47, 7, 5, pal.landmark);
      lpx(ctx, lx + 9, FLOOR_Y_32 - 32, 5, 10, pal.landmarkGlow);
      lpx(ctx, lx + 10, FLOOR_Y_32 - 30, 3, 6, '#f43f5e');
      continue;
    }

    if (raidArenaTheme === 'chrono_vault') {
      // Giant animated turning pixel clockwork gears & brass spire!
      const toothShift = Math.floor(tick / 10) % 2;
      lpx(ctx, lx + 4, FLOOR_Y_32 - 32, 18, 18, pal.landmark);
      lpx(ctx, lx + 8, FLOOR_Y_32 - 28, 10, 10, pal.farHill);
      lpx(ctx, lx + 12, FLOOR_Y_32 - 24, 2, 2, pal.landmarkGlow);
      // Animated gear teeth
      lpx(ctx, lx + 11 + toothShift, FLOOR_Y_32 - 35, 4, 3, '#fbbf24');
      lpx(ctx, lx + 11 - toothShift, FLOOR_Y_32 - 14, 4, 3, '#fbbf24');
      lpx(ctx, lx + 1, FLOOR_Y_32 - 24 + toothShift, 3, 4, '#fbbf24');
      lpx(ctx, lx + 22, FLOOR_Y_32 - 24 - toothShift, 3, 4, '#fbbf24');
      lpx(ctx, lx - 6, FLOOR_Y_32 - 38, 4, 38, pal.landmark);
      continue;
    }

    if (raidArenaTheme === 'void_horizon') {
      // Floating shattered obsidian citadel shards levitating over the void!
      const floatY = Math.round(Math.sin(tick * 0.06 + idx * 1.4) * 3);
      lpx(ctx, lx, FLOOR_Y_32 - 36 + floatY, 9, 24, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 43 + floatY, 5, 7, pal.landmark);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 32 + floatY, 2, 11, pal.landmarkGlow);
      lpx(ctx, lx + 16, FLOOR_Y_32 - 24 - floatY, 7, 16, pal.landmark);
      lpx(ctx, lx + 18, FLOOR_Y_32 - 20 - floatY, 2, 6, '#e879f9');
      continue;
    }

    if (isEndless) {
      if (endlessRealmTheme === 'celestial_summit') {
        // Floating white-gold celestial marble colonnade & beacon!
        const floatY = Math.round(Math.sin(tick * 0.05 + idx) * 2);
        lpx(ctx, lx, FLOOR_Y_32 - 34 + floatY, 5, 28, '#cbd5e1');
        lpx(ctx, lx + 16, FLOOR_Y_32 - 34 + floatY, 5, 28, '#cbd5e1');
        lpx(ctx, lx - 3, FLOOR_Y_32 - 38 + floatY, 27, 4, '#fbbf24');
        lpx(ctx, lx + 8, FLOOR_Y_32 - 28 + floatY, 5, 5, '#fef08a');
      } else if (endlessRealmTheme === 'chrono_rift') {
        // Shattered floating violet monoliths & glowing hourglass rune!
        const floatY = Math.round(Math.sin(tick * 0.07 + idx) * 3);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 36 + floatY, 10, 22, pal.landmark);
        lpx(ctx, lx + 5, FLOOR_Y_32 - 31 + floatY, 4, 4, '#e879f9');
        lpx(ctx, lx + 6, FLOOR_Y_32 - 27 + floatY, 2, 2, '#67e8f9');
        lpx(ctx, lx + 5, FLOOR_Y_32 - 25 + floatY, 4, 4, '#e879f9');
      } else {
        // Astral Observatory Spire: Floating crystal obelisk + constellation beam!
        const floatY = Math.round(Math.sin(tick * 0.06 + idx) * 2);
        lpx(ctx, lx, FLOOR_Y_32 - 32 + floatY, 8, 24, pal.landmark);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 38 + floatY, 4, 6, pal.landmark);
        lpx(ctx, lx + 3, FLOOR_Y_32 - 28 + floatY, 2, 11, pal.landmarkGlow);
        lpx(ctx, lx + 15, FLOOR_Y_32 - 22, 5, 16, pal.landmark);
        lpx(ctx, lx + 17, FLOOR_Y_32 - 19, 1, 6, pal.landmarkGlow);
      }
      continue;
    }

    if (chapterId === 1) {
      if (zoneIdx === 0) {
        lpx(ctx, lx, FLOOR_Y_32 - 28, 12, 28, pal.landmark);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 35, 8, 7, pal.landmark);
        lpx(ctx, lx + 4, FLOOR_Y_32 - 40, 4, 5, pal.landmark);
        lpx(ctx, lx + 5, FLOOR_Y_32 - 43, 2, 3, pal.landmarkGlow);
        lpx(ctx, lx + 3, FLOOR_Y_32 - 22, 2, 4, pal.landmarkGlow);
        lpx(ctx, lx + 7, FLOOR_Y_32 - 22, 2, 4, pal.landmarkGlow);
        lpx(ctx, lx + 12, FLOOR_Y_32 - 14, 18, 4, pal.landmark);
        lpx(ctx, lx + 18, FLOOR_Y_32 - 10, 4, 10, pal.landmark);
        lpx(ctx, lx + 27, FLOOR_Y_32 - 10, 4, 10, pal.landmark);
      } else if (zoneIdx === 1) {
        lpx(ctx, lx + 4, FLOOR_Y_32 - 12, 4, 12, pal.trimShadow);
        lpx(ctx, lx - 3, FLOOR_Y_32 - 20, 18, 9, pal.landmark);
        lpx(ctx, lx - 1, FLOOR_Y_32 - 28, 14, 9, pal.landmark);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 35, 8, 8, pal.landmark);
        lpx(ctx, lx + 5, FLOOR_Y_32 - 39, 2, 4, pal.landmark);
        lpx(ctx, lx + 18, FLOOR_Y_32 - 16 - (tick % 16 < 8 ? 1 : 0), 2, 2, pal.landmarkGlow);
      } else {
        lpx(ctx, lx - 4, FLOOR_Y_32 - 24, 28, 24, pal.landmark);
        lpx(ctx, lx - 6, FLOOR_Y_32 - 34, 8, 34, pal.landmark);
        lpx(ctx, lx + 18, FLOOR_Y_32 - 34, 8, 34, pal.landmark);
        lpx(ctx, lx + 6, FLOOR_Y_32 - 42, 8, 18, pal.landmark);
        lpx(ctx, lx + 8, FLOOR_Y_32 - 46, 4, 4, pal.landmark);
        lpx(ctx, lx + 10, FLOOR_Y_32 - 49, 5, 2, '#f43f5e');
        lpx(ctx, lx - 3, FLOOR_Y_32 - 28, 2, 4, pal.landmarkGlow);
        lpx(ctx, lx + 21, FLOOR_Y_32 - 28, 2, 4, pal.landmarkGlow);
        lpx(ctx, lx + 9, FLOOR_Y_32 - 35, 2, 4, pal.landmarkGlow);
        lpx(ctx, lx + 5, FLOOR_Y_32 - 16, 10, 6, pal.farHill);
      }
    } else if (chapterId === 2) {
      if (zoneIdx === 2) {
        lpx(ctx, lx, FLOOR_Y_32 - 32, 6, 32, pal.landmark);
        lpx(ctx, lx + 1, FLOOR_Y_32 - 36, 4, 4, pal.landmarkGlow);
        lpx(ctx, lx + 12, FLOOR_Y_32 - 26, 14, 14, pal.landmark);
        lpx(ctx, lx + 15, FLOOR_Y_32 - 23, 8, 8, pal.farHill);
        lpx(ctx, lx + 18, FLOOR_Y_32 - 20, 2, 2, pal.landmarkGlow);
      } else {
        lpx(ctx, lx - 6, FLOOR_Y_32 - 16, 24, 16, pal.landmark);
        lpx(ctx, lx - 2, FLOOR_Y_32 - 26, 16, 10, pal.landmark);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 34, 8, 8, pal.landmark);
        lpx(ctx, lx + 5, FLOOR_Y_32 - 31, 2, 16, pal.landmarkGlow);
      }
    } else if (chapterId === 3) {
      if (zoneIdx === 1) {
        lpx(ctx, lx, FLOOR_Y_32 - 26, 4, 26, pal.landmark);
        lpx(ctx, lx + 14, FLOOR_Y_32 - 26, 4, 26, pal.landmark);
        lpx(ctx, lx - 2, FLOOR_Y_32 - 29, 22, 4, pal.landmark);
        lpx(ctx, lx + 7, FLOOR_Y_32 - 22, 4, 4, pal.landmarkGlow);
      } else {
        const floatY = Math.round(Math.sin(tick * 0.06 + idx) * 2);
        lpx(ctx, lx, FLOOR_Y_32 - 30 + floatY, 8, 22, pal.landmark);
        lpx(ctx, lx + 2, FLOOR_Y_32 - 35 + floatY, 4, 5, pal.landmark);
        lpx(ctx, lx + 3, FLOOR_Y_32 - 26 + floatY, 2, 9, pal.landmarkGlow);
        lpx(ctx, lx + 15, FLOOR_Y_32 - 22, 5, 16, pal.landmark);
        lpx(ctx, lx + 17, FLOOR_Y_32 - 19, 1, 5, pal.landmarkGlow);
      }
    } else if (chapterId === 4) {
      lpx(ctx, lx, FLOOR_Y_32 - 30, 5, 30, pal.landmark);
      lpx(ctx, lx + 14, FLOOR_Y_32 - 30, 5, 30, pal.landmark);
      lpx(ctx, lx - 3, FLOOR_Y_32 - 33, 25, 4, pal.landmark);
      lpx(ctx, lx + 7, FLOOR_Y_32 - 25, 5, 5, pal.landmarkGlow);
      if (zoneIdx >= 1) {
        lpx(ctx, lx + 8, FLOOR_Y_32 - 42, 3, 9, pal.landmarkGlow);
      }
    } else if (chapterId === 5) {
      lpx(ctx, lx, FLOOR_Y_32 - 30, 12, 30, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 38, 8, 8, pal.landmark);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 44, 4, 6, pal.landmark);
      lpx(ctx, lx + 5, FLOOR_Y_32 - 47, 2, 3, pal.landmarkGlow);
      lpx(ctx, lx + 3, FLOOR_Y_32 - 24, 2, 5, pal.landmarkGlow);
      lpx(ctx, lx + 7, FLOOR_Y_32 - 24, 2, 5, pal.landmarkGlow);
    } else if (chapterId === 6) {
      // Sunken Abyss: Bioluminescent coral pillars & ruined Atlantis columns
      lpx(ctx, lx, FLOOR_Y_32 - 30, 6, 30, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 33, 10, 3, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 24, 2, 14, pal.landmarkGlow);
      lpx(ctx, lx + 15, FLOOR_Y_32 - 20, 4, 20, '#0f766e');
      lpx(ctx, lx + 13, FLOOR_Y_32 - 25, 8, 5, '#2dd4bf');
      lpx(ctx, lx + 18, FLOOR_Y_32 - 29, 3, 5, '#99f6e4');
    } else if (chapterId === 7) {
      // Verdant Labyrinth: Giant World-Tree trunks & glowing emerald canopies
      lpx(ctx, lx + 5, FLOOR_Y_32 - 26, 8, 26, '#271c15');
      lpx(ctx, lx - 5, FLOOR_Y_32 - 36, 28, 12, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 43, 22, 8, pal.midHill);
      lpx(ctx, lx + 7, FLOOR_Y_32 - 22, 3, 5, pal.landmarkGlow);
      lpx(ctx, lx + 1, FLOOR_Y_32 - 32, 2, 2, pal.landmarkGlow);
      lpx(ctx, lx + 15, FLOOR_Y_32 - 35, 2, 2, pal.landmarkGlow);
    } else if (chapterId === 8) {
      // Aether Skyforge: Floating brass sky-bridges & turning steampunk turbines
      const shift = Math.floor(tick / 9) % 2;
      lpx(ctx, lx, FLOOR_Y_32 - 34, 5, 34, pal.landmark);
      lpx(ctx, lx + 18, FLOOR_Y_32 - 34, 5, 34, pal.landmark);
      lpx(ctx, lx - 4, FLOOR_Y_32 - 22, 31, 4, '#64748b');
      lpx(ctx, lx + 6, FLOOR_Y_32 - 36, 11, 11, pal.landmark);
      lpx(ctx, lx + 9, FLOOR_Y_32 - 33, 5, 5, pal.farHill);
      lpx(ctx, lx + 10 + shift, FLOOR_Y_32 - 38, 3, 2, pal.landmarkGlow);
      lpx(ctx, lx + 10 - shift, FLOOR_Y_32 - 25, 3, 2, pal.landmarkGlow);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 31 + shift, 2, 3, pal.landmarkGlow);
      lpx(ctx, lx + 17, FLOOR_Y_32 - 31 - shift, 2, 3, pal.landmarkGlow);
    } else if (chapterId === 9) {
      // Mirror Sanctum: Towering silver mirror obelisks & crystalline prism arches
      const floatY = Math.round(Math.sin(tick * 0.05 + idx) * 2);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 38 + floatY, 8, 30, '#475569');
      lpx(ctx, lx + 4, FLOOR_Y_32 - 36 + floatY, 4, 26, '#e2e8f0');
      lpx(ctx, lx + 5, FLOOR_Y_32 - 32 + floatY, 2, 18, pal.landmarkGlow);
      lpx(ctx, lx + 15, FLOOR_Y_32 - 26, 6, 26, pal.landmark);
      lpx(ctx, lx + 17, FLOOR_Y_32 - 24, 2, 20, '#f9a8d4');
    } else {
      // Chapter 10 — Cosmic Throne: Levitating galaxy spires & golden orbital rings!
      const floatY = Math.round(Math.sin(tick * 0.06 + idx * 1.3) * 3);
      lpx(ctx, lx + 3, FLOOR_Y_32 - 42 + floatY, 10, 28, pal.landmark);
      lpx(ctx, lx + 6, FLOOR_Y_32 - 49 + floatY, 4, 7, pal.landmarkGlow);
      lpx(ctx, lx - 4, FLOOR_Y_32 - 30 + floatY, 24, 2, '#fde047');
      lpx(ctx, lx + 7, FLOOR_Y_32 - 36 + floatY, 2, 14, '#67e8f9');
      lpx(ctx, lx + 18, FLOOR_Y_32 - 22 - floatY, 5, 14, pal.landmark);
      lpx(ctx, lx + 20, FLOOR_Y_32 - 19 - floatY, 1, 7, '#f472b6');
    }
  }
}

export interface SceneryExclusionZone32 {
  cx: number;
  halfW: number;
}

/**
 * Draw continuous roadside mid-foreground scenery (trees, glowing street lamps, wooden fences,
 * mossy rocks, bushes, torches, crystals) locked to 1.0x ground scroll speed and strictly
 * respecting exclusion zones so trees/lamps NEVER overlap villages, fountains, caves, or arches!
 */
function drawRoadsideScenery32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  pal: ChapterPalette32,
  scrollX: number,
  tick: number,
  isTravel: boolean,
  isEndless?: boolean,
  exclusionZones: SceneryExclusionZone32[] = [],
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): void {
  const roadScroll = isTravel ? scrollX : 0;
  const zoneIdx = getSubZoneInfo32(chapterId, scrollX, isEndless, raidArenaTheme, endlessRealmTheme).zoneIdx;
  const spacing = 54;
  const startIdx = Math.floor((roadScroll - 28) / spacing);
  const endIdx = Math.ceil((roadScroll + LOGICAL_W + 28) / spacing);

  for (let idx = startIdx; idx <= endIdx; idx++) {
    const sx = Math.round(idx * spacing - roadScroll + 16);
    if (sx < -24 || sx > LOGICAL_W + 24) continue;

    // Never draw a roadside tree, lamp, fence, or rock on top of any landmark, fountain, village, or prop!
    const itemCx = sx + 7;
    const itemHalfW = 11;
    let overlaps = false;
    for (let z = 0; z < exclusionZones.length; z++) {
      if (Math.abs(itemCx - exclusionZones[z].cx) < exclusionZones[z].halfW + itemHalfW) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) continue;

    const variant = ((idx % 4) + 4) % 4;

    // Thematic Raid, Endless & High-Realm (Ch.9-10) crystalline/runic roadside props
    if (raidArenaTheme || isEndless || chapterId === 9 || chapterId === 10) {
      if (variant === 0 || variant === 2) {
        lpx(ctx, sx + 2, FLOOR_Y_32 - 14, 4, 14, pal.landmark);
        lpx(ctx, sx + 3, FLOOR_Y_32 - 12, 2, 10, pal.landmarkGlow);
        lpx(ctx, sx + 8, FLOOR_Y_32 - 9, 3, 9, pal.trimTop);
      } else if (variant === 1) {
        lpx(ctx, sx + 4, FLOOR_Y_32 - 16, 4, 16, pal.landmark);
        lpx(ctx, sx + 2, FLOOR_Y_32 - 18, 8, 3, pal.midHill);
        const flameH = (tick + idx * 5) % 14 < 7 ? 5 : 7;
        lpx(ctx, sx + 4, FLOOR_Y_32 - 18 - flameH, 4, flameH, pal.landmarkGlow);
        lpx(ctx, sx + 5, FLOOR_Y_32 - 18 - Math.max(2, flameH - 2), 2, 3, '#ffffff');
      } else {
        lpx(ctx, sx + 1, FLOOR_Y_32 - 8, 10, 8, pal.landmark);
        lpx(ctx, sx + 3, FLOOR_Y_32 - 6, 6, 2, pal.landmarkGlow);
      }
      continue;
    }

    if (variant === 0) {
      const trunkCol = chapterId === 2 ? '#292524' : chapterId === 6 ? '#0f766e' : chapterId === 8 ? '#475569' : '#451a03';
      const leafDark =
        chapterId === 2
          ? '#7c2d12'
          : chapterId === 3
            ? '#4c1d95'
            : chapterId === 4
              ? '#92400e'
              : chapterId === 5
                ? '#1e3a5f'
                : chapterId === 6
                  ? '#0e7490'
                  : chapterId === 7
                    ? '#14532d'
                    : chapterId === 8
                      ? '#334155'
                      : zoneIdx === 1
                        ? '#14532d'
                        : '#166534';
      const leafLight =
        chapterId === 2
          ? '#ea580c'
          : chapterId === 3
            ? '#a855f7'
            : chapterId === 4
              ? '#d97706'
              : chapterId === 5
                ? '#7dd3fc'
                : chapterId === 6
                  ? '#2dd4bf'
                  : chapterId === 7
                    ? '#84cc16'
                    : chapterId === 8
                      ? '#fbbf24'
                      : zoneIdx === 1
                        ? '#22c55e'
                        : '#4ade80';
      lpx(ctx, sx + 5, FLOOR_Y_32 - 10, 4, 10, trunkCol);
      lpx(ctx, sx, FLOOR_Y_32 - 18, 14, 9, leafDark);
      lpx(ctx, sx + 1, FLOOR_Y_32 - 25, 12, 8, leafDark);
      lpx(ctx, sx + 3, FLOOR_Y_32 - 31, 8, 7, leafLight);
      lpx(ctx, sx + 5, FLOOR_Y_32 - 35, 4, 4, leafLight);
      if (chapterId === 5) {
        lpx(ctx, sx + 3, FLOOR_Y_32 - 31, 8, 2, '#f0f9ff');
      }
    } else if (variant === 1) {
      lpx(ctx, sx + 4, FLOOR_Y_32 - 22, 2, 22, '#334155');
      lpx(ctx, sx + 2, FLOOR_Y_32 - 2, 6, 2, '#475569');
      lpx(ctx, sx + 4, FLOOR_Y_32 - 22, 6, 2, '#475569');
      const glowOn = (tick + idx * 7) % 24 < 20;
      lpx(ctx, sx + 8, FLOOR_Y_32 - 20, 3, 4, glowOn ? pal.landmarkGlow : '#fbbf24');
      ctx.save();
      ctx.globalAlpha = 0.22;
      lpx(ctx, sx + 6, FLOOR_Y_32 - 22, 7, 8, pal.landmarkGlow);
      ctx.restore();
    } else if (variant === 2) {
      if (chapterId === 3 || chapterId === 5) {
        lpx(ctx, sx + 2, FLOOR_Y_32 - 11, 4, 11, pal.landmarkGlow);
        lpx(ctx, sx + 7, FLOOR_Y_32 - 7, 3, 7, pal.trimTop);
      } else {
        lpx(ctx, sx, FLOOR_Y_32 - 9, 2, 9, '#78350f');
        lpx(ctx, sx + 10, FLOOR_Y_32 - 9, 2, 9, '#78350f');
        lpx(ctx, sx - 1, FLOOR_Y_32 - 7, 14, 2, '#92400e');
        lpx(ctx, sx - 1, FLOOR_Y_32 - 4, 14, 2, '#92400e');
        lpx(ctx, sx + 3, FLOOR_Y_32 - 5, 7, 5, chapterId === 2 ? '#57534e' : '#15803d');
        lpx(ctx, sx + 5, FLOOR_Y_32 - 4, 2, 2, pal.landmarkGlow);
      }
    } else {
      lpx(ctx, sx + 1, FLOOR_Y_32 - 7, 10, 7, '#475569');
      lpx(ctx, sx + 3, FLOOR_Y_32 - 9, 6, 3, '#64748b');
      lpx(ctx, sx + 2, FLOOR_Y_32 - 7, 5, 2, chapterId === 5 ? '#e0f2fe' : '#22c55e');
      if (zoneIdx === 1) {
        lpx(ctx, sx + 13, FLOOR_Y_32 - 4, 2, 4, '#fef3c7');
        lpx(ctx, sx + 11, FLOOR_Y_32 - 6, 6, 3, '#e879f9');
      }
    }
  }
}

/**
 * Draw seamless 32x32 PixelForge terrain tile ground (scrolled cleanly in Travel mode).
 * Each 32x32 tile is drawn at 1:1 logical pixel resolution (= 64x64 on 384x204 canvas).
 */
function drawTiledGround32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  pal: ChapterPalette32,
  scrollX: number,
  isTravel: boolean,
  isEndless?: boolean,
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme
): void {
  const tileKind = getChapterGroundTile(chapterId, isTravel, isEndless, raidArenaTheme, endlessRealmTheme);
  const tileImg = getTileSprite(tileKind);
  const groundY = FLOOR_Y_32 * PIXEL_SCALE;
  const groundH = CANVAS_H_32 - groundY;

  ctx.fillStyle = pal.groundTint;
  ctx.fillRect(0, groundY, CANVAS_W_32, groundH);

  if (tileImg) {
    const tileDrawSize = 32 * PIXEL_SCALE;
    const offsetLogical = ((Math.floor(scrollX) % 32) + 32) % 32;
    const startX = -offsetLogical * PIXEL_SCALE;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY, CANVAS_W_32, groundH);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let y = groundY; y < CANVAS_H_32; y += tileDrawSize) {
      for (let x = startX; x < CANVAS_W_32 + tileDrawSize; x += tileDrawSize) {
        ctx.drawImage(tileImg, x, y, tileDrawSize, tileDrawSize);
      }
    }
    ctx.fillStyle = 'rgba(12, 10, 22, 0.22)';
    ctx.fillRect(0, groundY + 36, CANVAS_W_32, Math.max(0, groundH - 36));
    ctx.restore();
  }

  lpx(ctx, 0, FLOOR_Y_32 - 1, LOGICAL_W, 1, pal.trimShadow);
  lpx(ctx, 0, FLOOR_Y_32, LOGICAL_W, 1, pal.trimTop);
}

/**
 * Full 32-bit JRPG scene backdrop at 384x204 logical resolution:
 * Uses full-bleed indexed pixel-art PNG from public/sprites/backgrounds/{bgId}.png when loaded
 * (scrolling seamlessly during travel mode), or gracefully falls back to the procedural Bayer sky + tiled ground.
 */
export function drawSceneBackdrop32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  mode: ThemeMode,
  scrollX: number,
  tick: number,
  isTravel: boolean,
  isEndless?: boolean,
  exclusionZones: SceneryExclusionZone32[] = [],
  raidArenaTheme?: RaidArenaTheme,
  endlessRealmTheme?: EndlessRealmTheme,
  explicitBgId?: Pixel32BackgroundId,
  blendOverlay?: { bgId: Pixel32BackgroundId; alpha: number }
): ChapterPalette32 {
  const pal = getChapterPalette32(chapterId, mode, isEndless, raidArenaTheme, endlessRealmTheme);
  const bgId =
    explicitBgId ||
    resolveBattleBackgroundId(chapterId, {
      isEndless,
      isRaid: Boolean(raidArenaTheme),
    });
  const bgImg = getBattleBackground(bgId);

  const drawFullBleed = (img: HTMLImageElement, targetId: Pixel32BackgroundId, alpha: number) => {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const useScrollWrap = targetId !== 'village' || isTravel;
    if (useScrollWrap) {
      const offsetLogical = ((Math.round(scrollX) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
      const offsetPx = offsetLogical * PIXEL_SCALE;
      ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, -offsetPx, 0, CANVAS_W_32, CANVAS_H_32);
      ctx.drawImage(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        CANVAS_W_32 - offsetPx,
        0,
        CANVAS_W_32,
        CANVAS_H_32
      );
    } else {
      ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, CANVAS_W_32, CANVAS_H_32);
    }
    ctx.restore();
  };

  if (bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    const overlayAlpha = blendOverlay ? Math.max(0, Math.min(1, blendOverlay.alpha)) : 0;
    const overlayImg = blendOverlay && overlayAlpha > 0.004 ? getBattleBackground(blendOverlay.bgId) : null;
    const hasOverlay = Boolean(overlayImg && overlayImg.naturalWidth > 0 && overlayImg.naturalHeight > 0);

    // Draw base backdrop (skip if overlay is 100% opaque to save fillrate)
    if (!hasOverlay || overlayAlpha < 0.996) {
      drawFullBleed(bgImg, bgId, 1);
    }
    if (hasOverlay && overlayImg && blendOverlay) {
      drawFullBleed(overlayImg, blendOverlay.bgId, overlayAlpha);
    }

    // Soft atmospheric mist/sunbeam veil across the midpoint of village <-> wilds crossfade
    if (hasOverlay && overlayAlpha > 0.04 && overlayAlpha < 0.96) {
      const mistPeak = Math.sin(overlayAlpha * Math.PI);
      ctx.save();
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H_32);
      grad.addColorStop(0, 'rgba(255, 248, 224, 0.04)');
      grad.addColorStop(0.55, 'rgba(226, 232, 240, 0.20)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.14)');
      ctx.globalAlpha = mistPeak * 0.85;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W_32, CANVAS_H_32);

      // Gentle drifting transition wisps along the horizon
      for (let w = 0; w < 5; w++) {
        const wx =
          (((w * 92 - Math.floor(scrollX * 1.1) - tick * (0.4 + w * 0.12)) % (LOGICAL_W + 70)) + (LOGICAL_W + 70)) %
            (LOGICAL_W + 70) -
          35;
        const wy = 44 + w * 22 + Math.round(Math.sin(tick * 0.05 + w * 1.7) * 4);
        ctx.globalAlpha = mistPeak * (0.18 + (w % 2) * 0.08);
        lpx(ctx, wx, wy, 28 + (w % 3) * 10, 3, w % 2 === 0 ? '#f8fafc' : pal.moteColor);
        ctx.globalAlpha = mistPeak * 0.12;
        lpx(ctx, wx + 6, wy - 2, 16 + (w % 2) * 8, 2, '#ffffff');
      }
      ctx.restore();
    }
    return pal;
  }

  drawBayerSky32(ctx, pal.skyBands);
  drawSkyDetails32(ctx, pal, mode, scrollX, tick, raidArenaTheme, endlessRealmTheme);
  drawParallaxHorizon32(ctx, chapterId, pal, scrollX, tick, isTravel, isEndless, raidArenaTheme, endlessRealmTheme);
  drawRoadsideScenery32(ctx, chapterId, pal, scrollX, tick, isTravel, isEndless, exclusionZones, raidArenaTheme, endlessRealmTheme);
  drawTiledGround32(ctx, chapterId, pal, scrollX, isTravel, isEndless, raidArenaTheme, endlessRealmTheme);
  return pal;
}

/** Draw soft dark-tinted pixel elliptical drop shadow directly beneath a sprite's foot anchor. */
export function drawGroundShadow32(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfW: number
): void {
  const hw = Math.max(4, Math.round(halfW));
  const innerW = Math.max(2, hw - 3);
  const coreW = Math.max(1, hw - 6);
  ctx.save();
  ctx.globalAlpha = 0.24;
  lpx(ctx, cx - hw, y - 1, hw * 2, 4, '#080612');
  ctx.globalAlpha = 0.32;
  lpx(ctx, cx - innerW, y - 2, innerW * 2, 6, '#080612');
  ctx.globalAlpha = 0.22;
  lpx(ctx, cx - coreW, y - 1, coreW * 2, 4, '#05040c');
  ctx.restore();
}

/** Resolve Hero logical draw size (48x48 on the 384x204 32-bit JRPG stage). */
export function getHeroLogicalSize32(_srcFrameW: number): number {
  return 48;
}

/** Resolve Enemy/Boss logical draw size cleanly by role (48 standard, 64 elite/miniboss, 96 large boss). */
export function getEnemyLogicalSize32(spriteId: Pixel32EnemySpriteId, isStageBoss = false): number {
  if (isLargeBossSprite(spriteId)) return 96;
  if (
    isStageBoss ||
    spriteId === 'boss_lich' ||
    spriteId.startsWith('elite_') ||
    spriteId.startsWith('miniboss_') ||
    spriteId.endsWith('_e1') ||
    spriteId.endsWith('_mb') ||
    spriteId.startsWith('et_')
  ) {
    return 64;
  }
  return 48;
}

/**
 * Draw animated 32-bit Hero sprite sheet (6 cols x 3 rows: idle, walk, cast).
 * Auto-detects frame dimensions from naturalWidth/naturalHeight and anchors by bottom-center foot point.
 */
export function drawHero32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  feetY: number,
  classId: MageClassId,
  rank: ClassRank,
  action: 'idle' | 'walk' | 'cast',
  tick: number,
  spellSlot: SpellSlot
): void {
  const sheet = getHeroSpriteSheet(classId, rank);
  const srcW = sheet && sheet.naturalWidth > 0 ? Math.max(1, Math.floor(sheet.naturalWidth / 6)) : 32;
  const srcH = sheet && sheet.naturalHeight > 0 ? Math.max(1, Math.floor(sheet.naturalHeight / 3)) : 32;
  const drawSize = getHeroLogicalSize32(srcW);

  drawGroundShadow32(ctx, centerX, feetY - 1, Math.round(drawSize * 0.34));

  // Show Rank II / III or Armed Spell animated aura only while casting (keep walking/idle crisp and clean)
  if (action === 'cast' && (rank >= 2 || spellSlot !== 'none')) {
    const highTierSpell = spellSlot === 'ultimate' || spellSlot === 'rank3';
    const auraKind: Pixel32VfxKind = highTierSpell || rank === 3 ? 'heal_aura' : 'sparkle';
    const auraSheet = getVfxSpriteSheet(auraKind);
    if (auraSheet && auraSheet.naturalWidth > 0 && auraSheet.naturalHeight > 0) {
      const f = Math.floor(tick / 6) % 8;
      const auraSrcW = Math.max(1, Math.floor(auraSheet.naturalWidth / 8));
      const auraSrcH = Math.max(1, auraSheet.naturalHeight);
      const auraSize = Math.round(drawSize * 1.15);
      ctx.save();
      ctx.globalAlpha = rank === 3 || highTierSpell ? 0.85 : spellSlot === 'rank2' ? 0.68 : 0.52;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        auraSheet,
        f * auraSrcW,
        0,
        auraSrcW,
        auraSrcH,
        Math.round(centerX - auraSize / 2) * PIXEL_SCALE,
        Math.round(feetY - auraSize + 3) * PIXEL_SCALE,
        auraSize * PIXEL_SCALE,
        auraSize * PIXEL_SCALE
      );
      ctx.restore();
    }
  }

  if (!sheet || sheet.naturalWidth === 0) {
    // Lightweight crisp placeholder while sprite finishes first load (<10ms local)
    lpx(ctx, centerX - 9, feetY - 34, 18, 32, '#818cf8');
    lpx(ctx, centerX - 6, feetY - 40, 12, 9, '#f4d2b8');
    return;
  }

  const row = action === 'walk' ? 1 : action === 'cast' ? 2 : 0;
  const fpsDiv = action === 'cast' ? 4 : action === 'walk' ? 6 : 9;
  const frameIdx = Math.floor(tick / fpsDiv) % 6;

  ctx.imageSmoothingEnabled = srcW >= 80;
  if (srcW >= 80) ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    sheet,
    frameIdx * srcW,
    row * srcH,
    srcW,
    srcH,
    Math.round(centerX - drawSize / 2) * PIXEL_SCALE,
    Math.round(feetY - drawSize + 2) * PIXEL_SCALE,
    drawSize * PIXEL_SCALE,
    drawSize * PIXEL_SCALE
  );
}

/**
 * Draw animated 32-bit Enemy/Boss sprite sheet (6 cols x 3 rows: idle, attack, hurt).
 * Auto-detects frame dimensions from naturalWidth/naturalHeight and anchors by bottom-center foot point.
 */
export function drawEnemy32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  feetY: number,
  spriteId: Pixel32EnemySpriteId,
  action: 'idle' | 'attack' | 'hurt',
  hitFlashFrames: number,
  tick: number,
  isStageBoss = false
): void {
  const isLarge = isLargeBossSprite(spriteId);
  const sheet = getEnemySpriteSheet(spriteId);
  const drawLogicalSize = getEnemyLogicalSize32(spriteId, isStageBoss);

  drawGroundShadow32(ctx, centerX, feetY - 1, Math.round(drawLogicalSize * 0.34));

  if (isStageBoss) {
    // Pulsing crimson-gold arcane circle beneath the Stage Encounter Boss!
    const pulse = 0.35 + 0.2 * Math.sin(tick * 0.14);
    const ringW = Math.round(drawLogicalSize * 0.4);
    ctx.save();
    ctx.globalAlpha = pulse;
    lpx(ctx, centerX - ringW, feetY - 2, ringW * 2, 4, '#f43f5e');
    lpx(ctx, centerX - ringW + 4, feetY - 1, (ringW - 4) * 2, 2, '#fbbf24');
    ctx.restore();
  }

  if (!sheet || sheet.naturalWidth === 0 || sheet.naturalHeight === 0) {
    const pw = Math.round(drawLogicalSize * 0.5);
    const ph = Math.round(drawLogicalSize * 0.65);
    lpx(ctx, centerX - pw / 2, feetY - ph, pw, ph, '#f43f5e');
    return;
  }

  const srcW = Math.max(1, Math.floor(sheet.naturalWidth / 6));
  const srcH = Math.max(1, Math.floor(sheet.naturalHeight / 3));
  const row = hitFlashFrames > 0 || action === 'hurt' ? 2 : action === 'attack' ? 1 : 0;
  const fpsDiv = action === 'attack' ? 5 : 8;
  const frameIdx = Math.floor(tick / fpsDiv) % 6;

  const knockX = hitFlashFrames > 0 ? (hitFlashFrames % 2 === 0 ? 3 : 1) : 0;
  const dx = Math.round(centerX - drawLogicalSize / 2 + knockX);
  const dy = Math.round(feetY - drawLogicalSize + (isLarge ? 6 : 2));

  ctx.save();
  ctx.imageSmoothingEnabled = srcW >= 80;
  if (srcW >= 80) ctx.imageSmoothingQuality = 'high';
  if (hitFlashFrames > 0 && hitFlashFrames % 3 !== 0) {
    ctx.filter = 'brightness(2.2) contrast(1.2)';
  }
  ctx.drawImage(
    sheet,
    frameIdx * srcW,
    row * srcH,
    srcW,
    srcH,
    dx * PIXEL_SCALE,
    dy * PIXEL_SCALE,
    drawLogicalSize * PIXEL_SCALE,
    drawLogicalSize * PIXEL_SCALE
  );
  ctx.restore();
}

/**
 * Draw animated Arcane Familiar Pet companion (4 cols x 1 row) trailing the Hero Mage.
 * Auto-detects frame dimensions from naturalWidth/naturalHeight and anchors by bottom-center foot point.
 */
export function drawPet32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  feetY: number,
  petId: PetId,
  tick: number
): void {
  const sheet = getPetSpriteSheet(petId);
  const isFlying =
    petId === 'arcane_owl' ||
    petId === 'ember_drake' ||
    petId === 'mini_phoenix' ||
    petId === 'star_sprite' ||
    petId === 'abyssal_octoling' ||
    petId === 'clockwork_owl' ||
    petId === 'lunar_dryad' ||
    petId === 'void_wyrmling';
  const drawSize = 36;
  const hoverOffset = isFlying ? Math.round(Math.sin(tick * 0.14) * 3.5) - 9 : 0;
  drawGroundShadow32(ctx, centerX, feetY - 1, Math.round(drawSize * 0.28));

  if (!sheet || sheet.naturalWidth === 0 || sheet.naturalHeight === 0) return;
  const srcW = Math.max(1, Math.floor(sheet.naturalWidth / 4));
  const srcH = Math.max(1, sheet.naturalHeight);
  const frame = Math.floor(tick / 8) % 4;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    frame * srcW,
    0,
    srcW,
    srcH,
    Math.round(centerX - drawSize / 2) * PIXEL_SCALE,
    Math.round(feetY - drawSize + 2 + hoverOffset) * PIXEL_SCALE,
    drawSize * PIXEL_SCALE,
    drawSize * PIXEL_SCALE
  );
}

/**
 * Proportional logical display sizes (in 384x204 space, where Hero Mage is 48px tall)
 * tuned so roadside structures sit naturally on the 3/4 battle floor without clashing with background architecture.
 */
export function getPropLogicalSize32(prop: TravelPropKind): number {
  switch (prop) {
    // Monumental towers, cliffs & giant trees (~1.9-2.0x Hero)
    case 'lighthouse':
    case 'bell_tower':
      return 108;
    case 'windmill':
    case 'watchtower':
    case 'waterfall_cliff':
    case 'fairy_tree':
      return 102;
    // Tall mystic tree (64x80 native -> drawW 84 gives drawH 105, ~1.9x Hero)
    case 'whispering_tree':
      return 84;
    // Grand architectural landmarks (~1.6-1.7x Hero)
    case 'observatory':
    case 'portal_gate':
    case 'lantern_arch':
    case 'ancient_ruins':
    case 'crystal_cave':
      return 94;
    case 'stone_bridge':
      return 88;
    // Tall carved stone monuments (64x80 native -> drawH 88 / 78)
    case 'job_obelisk':
      return 70;
    case 'ancient_waystone':
      return 62;
    // Large structures: wagons, tents, shrines, fountains, wells (~1.3-1.45x Hero)
    case 'smith_wagon':
    case 'fortune_tent':
    case 'obelisk':
      return 80;
    case 'shrine':
    case 'blood_shrine':
    case 'moon_altar':
    case 'magic_fountain':
    case 'fountain':
    case 'astral_well':
    case 'dragon_nest':
      return 74;
    // Medium arcane objects & campfires (~1.1-1.2x Hero)
    case 'archive':
    case 'rift':
    case 'void_rift_shard':
    case 'bard_campfire':
    case 'campfire_npc':
      return 64;
    case 'chrono_sundial':
    case 'skyforge_anvil':
    case 'crystal_geode':
      return 58;
    // Human-sized NPCs (~1.0x Hero height of 56px)
    case 'wandering_scribe':
    case 'blind_oracle':
    case 'merchant':
    case 'herbalist_girl':
    case 'patrol_knight':
    case 'potion_witch':
    case 'forest_ranger':
    case 'wandering_minstrel':
    case 'trail_hiker':
    case 'woodcutter':
    case 'villager_basket':
    case 'shepherd_boy':
    case 'foot_traveler':
      return 56;
    // Small creatures
    case 'goblin_peddler':
      return 42;
    case 'slime':
      return 36;
    // Waist-high ground objects (chests, reliquaries, urns, lecterns, anvils)
    case 'cursed_grimoire':
    case 'anvil':
      return 42;
    case 'chest':
    case 'mimic_chest':
    case 'sealed_reliquary':
    case 'sunken_coffer':
    case 'gilded_urn':
      return 38;
    default:
      return 60;
  }
}

export interface PropAtmosphere32 {
  filter: string;
  baseTint: string;
  baseTintAlpha: number;
}

/**
 * Computes per-chapter / per-arena color-temperature and luminance harmonization
 * so building & location props blend naturally into the 32-bit FFV battle backgrounds
 * instead of looking overly bright or pasted on.
 */
export function getPropAtmosphere32(
  chapterId: number,
  isEndless?: boolean,
  raidArenaTheme?: RaidArenaTheme
): PropAtmosphere32 {
  if (raidArenaTheme) {
    return {
      filter: 'brightness(0.82) contrast(0.95) saturate(0.78) sepia(0.16)',
      baseTint: '#1c1512',
      baseTintAlpha: 0.28,
    };
  }
  if (isEndless) {
    return {
      filter: 'brightness(0.90) contrast(0.96) saturate(0.76) hue-rotate(8deg)',
      baseTint: '#1a1b34',
      baseTintAlpha: 0.24,
    };
  }
  switch (chapterId) {
    case 1:
      return {
        filter: 'brightness(0.90) contrast(0.95) saturate(0.80) sepia(0.16)',
        baseTint: '#241c12',
        baseTintAlpha: 0.22,
      };
    case 2:
      return {
        filter: 'brightness(0.90) contrast(0.96) saturate(0.80) sepia(0.20)',
        baseTint: '#261e12',
        baseTintAlpha: 0.24,
      };
    case 3:
      return {
        filter: 'brightness(0.83) contrast(0.98) saturate(0.84) sepia(0.22) hue-rotate(-14deg)',
        baseTint: '#26120e',
        baseTintAlpha: 0.28,
      };
    case 4:
      return {
        filter: 'brightness(0.94) contrast(0.95) saturate(0.80) sepia(0.24)',
        baseTint: '#2c2012',
        baseTintAlpha: 0.22,
      };
    case 5:
      return {
        filter: 'brightness(0.90) contrast(0.96) saturate(0.72) hue-rotate(14deg)',
        baseTint: '#16202e',
        baseTintAlpha: 0.24,
      };
    case 6:
      return {
        filter: 'brightness(0.87) contrast(0.96) saturate(0.78) hue-rotate(20deg)',
        baseTint: '#0e242a',
        baseTintAlpha: 0.26,
      };
    case 7:
      return {
        filter: 'brightness(0.96) contrast(0.95) saturate(0.82) sepia(0.10)',
        baseTint: '#262218',
        baseTintAlpha: 0.18,
      };
    case 8:
      return {
        filter: 'brightness(0.84) contrast(0.96) saturate(0.70) hue-rotate(16deg)',
        baseTint: '#141824',
        baseTintAlpha: 0.28,
      };
    case 9:
      return {
        filter: 'brightness(0.85) contrast(0.96) saturate(0.82) hue-rotate(-22deg)',
        baseTint: '#1e142c',
        baseTintAlpha: 0.28,
      };
    case 10:
      return {
        filter: 'brightness(0.83) contrast(0.98) saturate(0.84) hue-rotate(-16deg)',
        baseTint: '#141226',
        baseTintAlpha: 0.30,
      };
    default:
      return {
        filter: 'brightness(0.90) contrast(0.95) saturate(0.80) sepia(0.14)',
        baseTint: '#201a14',
        baseTintAlpha: 0.22,
      };
  }
}

/**
 * Graceful 32-bit pixel art fallback renderer for event-linked TravelPropKind sprites
 * when a dedicated PNG asset is not yet generated.
 */
function drawEventPropFallback32(
  ctx: CanvasRenderingContext2D,
  prop: TravelPropKind,
  cx: number,
  feetY: number,
  tick: number
): void {
  const pulse = Math.sin(tick * 0.12);
  const glow = pulse > 0 ? 1 : 0;

  switch (prop) {
    case 'job_obelisk':
    case 'ancient_waystone': {
      const accent = prop === 'job_obelisk' ? '#fbbf24' : '#34d399';
      lpx(ctx, cx - 8, feetY - 6, 16, 6, '#334155');
      lpx(ctx, cx - 6, feetY - 32, 12, 26, '#475569');
      lpx(ctx, cx - 4, feetY - 36, 8, 4, '#64748b');
      lpx(ctx, cx - 2, feetY - 39, 4, 3, accent);
      lpx(ctx, cx - 2, feetY - 26 + glow, 4, 14, accent);
      lpx(ctx, cx - 1, feetY - 24 + glow, 2, 10, '#fef9c3');
      break;
    }
    case 'moon_altar':
    case 'blood_shrine':
    case 'astral_well': {
      const col = prop === 'moon_altar' ? '#c084fc' : prop === 'blood_shrine' ? '#f43f5e' : '#818cf8';
      const core = prop === 'moon_altar' ? '#f5f3ff' : prop === 'blood_shrine' ? '#fecdd3' : '#e0e7ff';
      lpx(ctx, cx - 12, feetY - 7, 24, 7, '#1e293b');
      lpx(ctx, cx - 10, feetY - 16, 20, 9, '#334155');
      lpx(ctx, cx - 7, feetY - 21, 14, 5, col);
      lpx(ctx, cx - 4, feetY - 26 - glow, 8, 5, core);
      lpx(ctx, cx - 1, feetY - 30 - glow, 2, 4, col);
      break;
    }
    case 'chrono_sundial':
    case 'skyforge_anvil': {
      const col = prop === 'chrono_sundial' ? '#38bdf8' : '#60a5fa';
      lpx(ctx, cx - 10, feetY - 6, 20, 6, '#334155');
      lpx(ctx, cx - 6, feetY - 18, 12, 12, '#475569');
      lpx(ctx, cx - 12, feetY - 23, 24, 5, '#94a3b8');
      lpx(ctx, cx - 2, feetY - 30, 4, 8, col);
      lpx(ctx, cx - 1 + glow, feetY - 32, 3, 2, '#fef08a');
      break;
    }
    case 'wandering_scribe':
    case 'goblin_peddler':
    case 'blind_oracle': {
      const cloak = prop === 'wandering_scribe' ? '#10b981' : prop === 'goblin_peddler' ? '#f59e0b' : '#7e22ce';
      const trim = prop === 'wandering_scribe' ? '#fef08a' : prop === 'goblin_peddler' ? '#fde68a' : '#e9d5ff';
      lpx(ctx, cx - 6, feetY - 18, 12, 18, cloak);
      lpx(ctx, cx - 4, feetY - 26, 8, 8, '#fde68a');
      lpx(ctx, cx - 5, feetY - 29, 10, 4, cloak);
      lpx(ctx, cx + 6, feetY - 22 - glow, 3, 20, '#92400e');
      lpx(ctx, cx + 5, feetY - 25 - glow, 5, 4, trim);
      break;
    }
    case 'smith_wagon':
    case 'bard_campfire': {
      const fire = tick % 10 < 5 ? '#fb923c' : '#facc15';
      lpx(ctx, cx - 13, feetY - 16, 26, 12, '#78350f');
      lpx(ctx, cx - 11, feetY - 22, 22, 6, prop === 'smith_wagon' ? '#b45309' : '#be185d');
      lpx(ctx, cx - 10, feetY - 5, 6, 5, '#1e293b');
      lpx(ctx, cx + 4, feetY - 5, 6, 5, '#1e293b');
      lpx(ctx, cx - 3, feetY - 12 - glow, 6, 6, fire);
      lpx(ctx, cx - 1, feetY - 15 - glow, 2, 4, '#fef9c3');
      break;
    }
    case 'mimic_chest':
    case 'sealed_reliquary':
    case 'sunken_coffer':
    case 'gilded_urn': {
      const body =
        prop === 'mimic_chest'
          ? '#991b1b'
          : prop === 'sunken_coffer'
            ? '#0e7490'
            : prop === 'gilded_urn'
              ? '#ca8a04'
              : '#78350f';
      const trim = prop === 'mimic_chest' ? '#fca5a5' : '#fde047';
      lpx(ctx, cx - 9, feetY - 14, 18, 14, body);
      lpx(ctx, cx - 9, feetY - 16, 18, 3, trim);
      lpx(ctx, cx - 2, feetY - 12, 4, 4, trim);
      if (glow) lpx(ctx, cx - 1, feetY - 20, 2, 2, '#fef9c3');
      break;
    }
    case 'cursed_grimoire':
    case 'void_rift_shard':
    case 'crystal_geode': {
      const col = prop === 'cursed_grimoire' ? '#9333ea' : prop === 'void_rift_shard' ? '#e879f9' : '#22d3ee';
      const hover = Math.round(Math.sin(tick * 0.14) * 2);
      lpx(ctx, cx - 7, feetY - 24 + hover, 14, 16, col);
      lpx(ctx, cx - 4, feetY - 21 + hover, 8, 10, '#fdf4ff');
      lpx(ctx, cx - 2, feetY - 18 + hover, 4, 4, col);
      break;
    }
    case 'whispering_tree': {
      lpx(ctx, cx - 4, feetY - 18, 8, 18, '#78350f');
      lpx(ctx, cx - 14, feetY - 34, 28, 18, '#15803d');
      lpx(ctx, cx - 10, feetY - 40, 20, 10, '#22c55e');
      lpx(ctx, cx - 6 + glow * 4, feetY - 30, 3, 3, '#bbf7d0');
      lpx(ctx, cx + 4 - glow * 3, feetY - 26, 2, 2, '#fef08a');
      break;
    }
    default:
      lpx(ctx, cx - 6, feetY - 16, 12, 14, '#f59e0b');
      break;
  }
}

/**
 * Draw proportionally scaled Roadside Travel Prop with chapter-harmonized atmospheric lighting,
 * soft ground-contact AO shadow, animated accents, and optional quest marker.
 */
export function drawTravelProp32(
  ctx: CanvasRenderingContext2D,
  prop: TravelPropKind,
  centerX: number,
  feetY: number,
  tick: number,
  hasQuestMarker: boolean,
  atmosphere?: PropAtmosphere32
): void {
  const img = getPropSprite(prop);
  const drawSize = getPropLogicalSize32(prop);

  const isFloatProp = prop === 'rift' || prop === 'archive' || prop === 'slime' || prop === 'cursed_grimoire' || prop === 'void_rift_shard';
  const bob = isFloatProp ? Math.round(Math.sin(tick * 0.1) * 1.5) : 0;

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const isAnimStrip = img.naturalWidth >= img.naturalHeight * 3;
    const frameCount = isAnimStrip ? 4 : 1;
    const srcW = Math.max(1, Math.floor(img.naturalWidth / frameCount));
    const srcH = img.naturalHeight;
    const drawW = drawSize;
    const drawH = Math.round(drawSize * (srcH / srcW));
    const frameIdx = isAnimStrip ? Math.floor(tick / 9) % frameCount : 0;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (atmosphere?.filter) {
      ctx.filter = atmosphere.filter;
    }
    ctx.drawImage(
      img,
      frameIdx * srcW,
      0,
      srcW,
      srcH,
      Math.round(centerX - drawW / 2) * PIXEL_SCALE,
      Math.round(feetY - drawH + 2 + bob) * PIXEL_SCALE,
      drawW * PIXEL_SCALE,
      drawH * PIXEL_SCALE
    );
    ctx.restore();
  } else {
    drawEventPropFallback32(ctx, prop, centerX, feetY, tick);
  }

  // Living 32-bit animated accents aligned to each landmark's true proportional height
  if (prop === 'lighthouse') {
    const beamDir = Math.sin(tick * 0.05) >= 0 ? 1 : -1;
    const beamLen = 18 + Math.round(Math.abs(Math.sin(tick * 0.05)) * 16);
    const lanternY = feetY - drawSize + 10;
    ctx.save();
    ctx.globalAlpha = 0.42;
    lpx(ctx, beamDir > 0 ? centerX + 5 : centerX - 5 - beamLen, lanternY, beamLen, 4, '#fef08a');
    ctx.restore();
  } else if (prop === 'watchtower') {
    // Flickering brazier flames atop the tall battlements
    const fl = tick % 10 < 5 ? 0 : 1;
    lpx(ctx, centerX - 11, feetY - drawSize + 6 - fl, 3, 3, '#fef08a');
    lpx(ctx, centerX + 9, feetY - drawSize + 6 - (1 - fl), 3, 3, '#fef08a');
  } else if (prop === 'waterfall_cliff') {
    // Sparkling cascading water foam & mist at cliff base
    const shift = (tick % 10) < 5 ? 0 : 2;
    lpx(ctx, centerX - 3, feetY - 22 + shift, 2, 5, '#e0f2fe');
    lpx(ctx, centerX + 1, feetY - 34 + ((tick % 12) < 6 ? 1 : 3), 2, 5, '#e0f2fe');
    lpx(ctx, centerX - 8 + shift, feetY - 4, 5, 2, '#bae6fd');
    lpx(ctx, centerX + 4 - shift, feetY - 4, 5, 2, '#e0f2fe');
  } else if (prop === 'lantern_arch') {
    // Warm glowing halos around the two hanging golden lanterns
    ctx.save();
    ctx.globalAlpha = 0.24 + 0.12 * Math.sin(tick * 0.1);
    lpx(ctx, centerX - 11, feetY - 29, 7, 9, '#fef08a');
    lpx(ctx, centerX + 5, feetY - 29, 7, 9, '#fef08a');
    ctx.restore();
  } else if (prop === 'portal_gate') {
    const orbitX = centerX + Math.cos(tick * 0.14) * 9;
    const orbitY = feetY - 24 + Math.sin(tick * 0.14) * 11;
    lpx(ctx, orbitX, orbitY, 2, 2, tick % 12 < 6 ? '#38bdf8' : '#e879f9');
  } else if (prop === 'crystal_cave' || prop === 'observatory' || prop === 'fortune_tent' || prop === 'ancient_ruins') {
    if (tick % 16 < 8) {
      lpx(ctx, centerX - 10 + ((tick * 3) % 21), feetY - Math.round(drawSize * 0.55) - ((tick * 2) % 10), 2, 2, '#e0f2fe');
    }
  } else if (prop === 'bell_tower' && tick % 28 < 10) {
    lpx(ctx, centerX - 11, feetY - drawSize + 14, 3, 1, '#fef08a');
    lpx(ctx, centerX + 9, feetY - drawSize + 15, 3, 1, '#fef08a');
  } else if (prop === 'magic_fountain') {
    // Pulsing arcane aura halo + dancing fountain crest + rising cyan/violet mana motes
    const pulse = 0.22 + 0.16 * Math.sin(tick * 0.12);
    ctx.save();
    ctx.globalAlpha = pulse;
    lpx(ctx, centerX - 13, feetY - 12, 26, 5, '#38bdf8');
    lpx(ctx, centerX - 5, feetY - 35, 10, 7, '#c084fc');
    ctx.restore();

    const splashShift = (tick % 12) < 6 ? 0 : 1;
    lpx(ctx, centerX - 3, feetY - 27 - splashShift, 6, 1, '#e0f2fe');
    lpx(ctx, centerX - 10 + splashShift, feetY - 10, 4, 1, '#e0f2fe');
    lpx(ctx, centerX + 6 - splashShift, feetY - 10, 4, 1, '#7dd3fc');

    for (let i = 0; i < 3; i++) {
      const phase = (tick + i * 11) % 28;
      const mx = centerX - 8 + i * 8 + Math.round(Math.sin((tick + i * 9) * 0.15) * 2);
      const my = feetY - 11 - Math.floor(phase * 0.95);
      const col = i === 1 ? '#e879f9' : phase % 6 < 3 ? '#e0f2fe' : '#38bdf8';
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, 1 - phase / 28);
      lpx(ctx, mx, my, 1, 1, col);
      ctx.restore();
    }
  }

  if (hasQuestMarker) {
    const markerY = Math.max(4, feetY - drawSize - 10) + Math.round(Math.sin(tick * 0.16) * 2);
    lpx(ctx, centerX - 4, markerY - 1, 9, 11, '#181425');
    lpx(ctx, centerX - 3, markerY, 7, 9, '#fbbf24');
    lpx(ctx, centerX - 2, markerY + 1, 5, 7, '#fef08a');
    lpx(ctx, centerX, markerY + 2, 1, 3, '#78350f');
    lpx(ctx, centerX, markerY + 6, 1, 1, '#78350f');
  }
}

/**
 * Draw a single frame from an 8-frame horizontal VFX strip (auto-detects frame size from naturalWidth / 8).
 */
export function drawVfxFrame32(
  ctx: CanvasRenderingContext2D,
  vfx: Pixel32VfxKind,
  centerX: number,
  centerY: number,
  frameIdx: number,
  logicalSize = 42,
  alpha = 1
): void {
  const sheet = getVfxSpriteSheet(vfx);
  if (!sheet || sheet.naturalWidth === 0 || sheet.naturalHeight === 0) return;
  const f = ((frameIdx % 8) + 8) % 8;
  const srcW = Math.max(1, Math.floor(sheet.naturalWidth / 8));
  const srcH = Math.max(1, sheet.naturalHeight);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    f * srcW,
    0,
    srcW,
    srcH,
    Math.round(centerX - logicalSize / 2) * PIXEL_SCALE,
    Math.round(centerY - logicalSize / 2) * PIXEL_SCALE,
    logicalSize * PIXEL_SCALE,
    logicalSize * PIXEL_SCALE
  );
  ctx.restore();
}

/**
 * Draw 32-bit Upgradable Village Skyline (scaled cleanly to 88x88 logical px on the 384x204 stage):
 * Shows Village Inn (upgrades to Grand Royal Inn at Lv.3+), plus unlocked Library, Forge, or Garden!
 */
export function drawVillageScene32(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  feetY: number,
  tick: number,
  isInnRest: boolean,
  villageLevels?: Record<VillageBuildingId, number>,
  atmosphere?: PropAtmosphere32
): void {
  const innLvl = villageLevels?.inn || 1;
  const libLvl = villageLevels?.library || 0;
  const forgeLvl = villageLevels?.forge || 0;
  const gardenLvl = villageLevels?.garden || 0;

  const innImg = getVillageSprite(innLvl >= 3 ? 'village_inn_grand' : 'village_inn');
  const rightBuildingImg =
    forgeLvl > 0
      ? getVillageSprite('village_forge')
      : gardenLvl > 0
        ? getVillageSprite('village_garden')
        : getVillageSprite('village_house');
  const farLeftBuildingImg =
    libLvl > 0
      ? getVillageSprite('village_library')
      : gardenLvl > 0 && forgeLvl > 0
        ? getVillageSprite('village_garden')
        : null;
  const signImg = getVillageSprite('village_sign');

  const bSize = 92;
  const drawBuilding = (img: HTMLImageElement, leftX: number) => {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (atmosphere?.filter) {
      ctx.filter = atmosphere.filter;
    }
    ctx.drawImage(
      img,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      Math.round(leftX) * PIXEL_SCALE,
      Math.round(feetY - bSize + 4) * PIXEL_SCALE,
      bSize * PIXEL_SCALE,
      bSize * PIXEL_SCALE
    );
    ctx.restore();
  };

  // Unlocked Arcane Library / Herb Garden cleanly spaced to the left of the Inn (12px gap)
  if (farLeftBuildingImg && farLeftBuildingImg.naturalWidth > 0) {
    drawBuilding(farLeftBuildingImg, anchorX - 150);
  }

  // Right building: Runic Forge / Herb Garden / Cozy Cottage cleanly spaced to the right of the Inn (12px gap)
  if (rightBuildingImg && rightBuildingImg.naturalWidth > 0) {
    drawBuilding(rightBuildingImg, anchorX + 58);
  }

  // Main Village Inn (or Grand Royal Inn Lv.3+!)
  if (innImg && innImg.naturalWidth > 0) {
    drawBuilding(innImg, anchorX - 46);
  }

  // Rising pixel chimney smoke puffs
  const smokePhase = (tick * 0.12) % 12;
  for (let i = 0; i < 3; i++) {
    const p = (smokePhase + i * 4) % 12;
    const sx = anchorX + 18 + Math.round(Math.sin(p * 0.6 + i) * 3);
    const sy = feetY - bSize + 3 - Math.round(p * 1.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0.12, 0.72 - p / 14);
    lpx(ctx, sx, sy, p > 6 ? 4 : 3, 3, '#e2e8f0');
    ctx.restore();
  }

  // Living accents for unlocked village buildings (forge embers, garden fireflies, library spire glint)
  if (forgeLvl > 0) {
    for (let i = 0; i < 3; i++) {
      const ep = (tick * 0.2 + i * 5) % 15;
      const ex = anchorX + 104 + Math.round(Math.sin(ep * 0.9 + i * 2) * 5);
      const ey = feetY - bSize + 10 - Math.round(ep * 1.1);
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, 0.9 - ep / 16);
      lpx(ctx, ex, ey, 2, 2, i % 2 === 0 ? '#fb923c' : '#fef08a');
      ctx.restore();
    }
  }
  if (gardenLvl > 0) {
    const gxBase = forgeLvl > 0 ? anchorX - 104 : anchorX + 104;
    for (let i = 0; i < 3; i++) {
      const fx = gxBase + Math.round(Math.sin(tick * 0.06 + i * 2.1) * 14);
      const fy = feetY - 24 - Math.round(Math.cos(tick * 0.08 + i * 1.7) * 8);
      ctx.save();
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(tick * 0.14 + i * 2);
      lpx(ctx, fx, fy, 2, 2, i === 0 ? '#67e8f9' : '#fef08a');
      ctx.restore();
    }
  }
  if (libLvl > 0) {
    const glint = 0.35 + 0.55 * Math.abs(Math.sin(tick * 0.08));
    ctx.save();
    ctx.globalAlpha = glint;
    lpx(ctx, anchorX - 104, feetY - bSize + 3, 2, 2, '#fef9c3');
    lpx(ctx, anchorX - 105, feetY - bSize + 4, 4, 1, '#fde047');
    ctx.restore();
  }

  // Wooden roadside signpost
  if (signImg && signImg.naturalWidth > 0) {
    const signSize = 38;
    const signX = anchorX - 72;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (atmosphere?.filter) {
      ctx.filter = atmosphere.filter;
    }
    ctx.drawImage(
      signImg,
      0,
      0,
      signImg.naturalWidth,
      signImg.naturalHeight,
      Math.round(signX) * PIXEL_SCALE,
      Math.round(feetY - signSize + 4) * PIXEL_SCALE,
      signSize * PIXEL_SCALE,
      signSize * PIXEL_SCALE
    );
    ctx.restore();
  }

  // Eastern village border gate (Lantern Arch spaced cleanly 19px east of the right cottage)
  drawTravelProp32(ctx, 'lantern_arch', anchorX + 216, feetY, tick, false, atmosphere);

  if (isInnRest) {
    const bob = Math.round(Math.sin(tick * 0.1) * 2);
    const zPhase = Math.floor(tick / 18) % 3;
    ctx.save();
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#09070f';
    ctx.fillText(
      zPhase === 0 ? 'z' : zPhase === 1 ? 'zZ' : 'zZZ',
      Math.round((anchorX - 44) * PIXEL_SCALE) + 2,
      Math.round((feetY - 50 + bob) * PIXEL_SCALE) + 2
    );
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(
      zPhase === 0 ? 'z' : zPhase === 1 ? 'zZ' : 'zZZ',
      Math.round((anchorX - 44) * PIXEL_SCALE),
      Math.round((feetY - 50 + bob) * PIXEL_SCALE)
    );
    ctx.restore();
  }
}

export type WeatherKind32 = 'rain' | 'storm' | 'snow' | 'embers' | 'meteors' | 'fireflies';

export function resolveSyncedWeather32(
  ambientEnabled: boolean,
  ambientSound: string,
  chapterId: number
): WeatherKind32 {
  if (ambientEnabled && ambientSound !== 'off') {
    if (ambientSound === 'thunder_rain') return 'storm';
    if (
      ambientSound === 'rain' ||
      ambientSound === 'heavy_rain' ||
      ambientSound === 'rain_on_tent' ||
      ambientSound === 'rain_on_leaves' ||
      ambientSound === 'rain_on_window' ||
      ambientSound === 'waterfall_mist'
    ) {
      return 'rain';
    }
    if (ambientSound === 'winter_blizzard') return 'snow';
    if (ambientSound === 'campfire' || ambientSound === 'fireplace_hearth' || ambientSound === 'warm_amber_noise') return 'embers';
    if (
      ambientSound === 'astral' ||
      ambientSound === 'celestial_shimmer' ||
      ambientSound === 'spaceship_bridge' ||
      ambientSound === 'binaural_focus' ||
      ambientSound === 'gamma_40hz'
    ) {
      return 'meteors';
    }
  }
  if (chapterId === 5) return 'snow';
  if (chapterId === 2 || chapterId === 8) return 'embers';
  if (chapterId === 3 || chapterId === 9 || chapterId === 10 || chapterId === 99) return 'meteors';
  return 'fireflies';
}

/**
 * Draw crisp 32-bit Pixel Weather synced with the active White Noise / Ambient Sound!
 */
export function drawSyncedWeather32(
  ctx: CanvasRenderingContext2D,
  weather: WeatherKind32,
  tick: number,
  motes: { x: number; y: number; speed: number; phase: number; size: number }[],
  isScrolling: boolean,
  moteColor: string
): void {
  if (weather === 'rain' || weather === 'storm') {
    // Occasional distant pixel lightning flash during Thunderstorm!
    if (weather === 'storm' && tick % 240 > 233 && tick % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      lpx(ctx, 0, 0, LOGICAL_W, FLOOR_Y_32, '#e0f2fe');
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = weather === 'storm' ? 0.68 : 0.52;
    const dropCount = weather === 'storm' ? 48 : 34;
    for (let i = 0; i < dropCount; i++) {
      const rx = ((i * 29 - tick * (weather === 'storm' ? 4 : 3)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ry = ((i * 19 + tick * (weather === 'storm' ? 6 : 5)) % (FLOOR_Y_32 + 6));
      lpx(ctx, rx, ry, 1, 4, '#bae6fd');
      lpx(ctx, rx - 1, ry + 3, 1, 2, '#7dd3fc');
    }
    ctx.restore();
    return;
  }

  if (weather === 'snow') {
    ctx.save();
    for (let i = 0; i < 38; i++) {
      const sx =
        ((i * 23 - tick * (isScrolling ? 1.1 : 0.5) + Math.sin(tick * 0.05 + i) * 5) % LOGICAL_W + LOGICAL_W) %
        LOGICAL_W;
      const sy = ((i * 17 + tick * 0.9) % (FLOOR_Y_32 + 4));
      ctx.globalAlpha = i % 3 === 0 ? 0.92 : 0.65;
      lpx(ctx, sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, i % 2 === 0 ? '#ffffff' : '#bae6fd');
    }
    ctx.restore();
    return;
  }

  if (weather === 'embers') {
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const ex = ((i * 31 - tick * 0.5 + Math.sin(tick * 0.08 + i) * 4) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const ey = FLOOR_Y_32 - ((i * 13 + tick * 0.95) % (FLOOR_Y_32 - 6));
      ctx.globalAlpha = 0.55 + 0.4 * Math.sin(tick * 0.14 + i);
      lpx(ctx, ex, ey, i % 3 === 0 ? 2 : 1, 1, i % 2 === 0 ? '#fb923c' : '#fef08a');
    }
    ctx.restore();
    return;
  }

  if (weather === 'meteors') {
    // Diagonal shooting stars streaking across the upper sky
    const cycle = tick % 110;
    if (cycle < 28) {
      const mx = 330 - cycle * 6.5;
      const my = 10 + cycle * 2.0;
      lpx(ctx, mx, my, 3, 2, '#ffffff');
      lpx(ctx, mx + 3, my - 1, 3, 1, '#fef08a');
      lpx(ctx, mx + 7, my - 2, 3, 1, '#a5f3fc');
    }
    const cycle2 = (tick + 55) % 130;
    if (cycle2 < 24) {
      const mx = 220 - cycle2 * 5.8;
      const my = 16 + cycle2 * 1.8;
      lpx(ctx, mx, my, 2, 2, '#fef08a');
      lpx(ctx, mx + 3, my - 1, 3, 1, '#e879f9');
    }
  }

  // Soft fireflies / stardust motes
  for (const m of motes) {
    m.x -= isScrolling ? m.speed * 2.2 : m.speed * 0.55;
    if (m.x < -2) m.x = LOGICAL_W + 2;
    const my = m.y + Math.sin(tick * 0.05 + m.phase) * 1.6;
    ctx.globalAlpha = 0.35 + 0.38 * Math.sin(tick * 0.08 + m.phase);
    lpx(ctx, m.x, my, m.size, m.size, moteColor);
  }
  ctx.globalAlpha = 1;
}

/** Crisp 32-bit pixel mini HP bar floating over wandering roadside enemies. */
export function drawMiniHealthBar32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  logicalWidth: number,
  ratio: number,
  fillColor: string,
  trailRatio?: number
): void {
  const clamped = Math.max(0, Math.min(1, ratio));
  const x0 = Math.round(centerX - logicalWidth / 2);
  lpx(ctx, x0 - 1, y - 1, logicalWidth + 2, 4, '#181425');
  lpx(ctx, x0, y, logicalWidth, 2, '#332940');
  if (trailRatio !== undefined) {
    const clampedTrail = Math.max(clamped, Math.min(1, trailRatio));
    const trailW = Math.round(logicalWidth * clampedTrail);
    if (trailW > 0) {
      lpx(ctx, x0, y, trailW, 2, '#fef08a');
    }
  }
  const fillW = Math.round(logicalWidth * clamped);
  if (fillW > 0) {
    lpx(ctx, x0, y, fillW, 2, fillColor);
  }
}
