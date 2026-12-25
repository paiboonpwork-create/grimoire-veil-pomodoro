import type { ClassRank, MageClassId, SpellSlot, ThemeMode, TravelPropKind } from '../types/game';
import {
  getChapterGroundTile,
  getEnemySpriteSheet,
  getHeroSpriteSheet,
  getPropSprite,
  getTileSprite,
  getVfxSpriteSheet,
  getVillageSprite,
  type Pixel32EnemySpriteId,
  type Pixel32VfxKind,
} from '../services/pixel32Assets';

// Logical 32-bit pixel resolution: 192x102 integer-scaled 2x onto a 384x204 canvas.
// Every pixel in this renderer is a crisp 2x2 physical canvas block with zero anti-aliasing.
export const LOGICAL_W = 192;
export const LOGICAL_H = 102;
export const PIXEL_SCALE = 2;
export const CANVAS_W_32 = LOGICAL_W * PIXEL_SCALE; // 384
export const CANVAS_H_32 = LOGICAL_H * PIXEL_SCALE; // 204
export const FLOOR_Y_32 = 76; // Logical ground line (152px on 384x204 canvas)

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

export function getChapterPalette32(chapterId: number, mode: ThemeMode, isEndless?: boolean): ChapterPalette32 {
  const isDark = mode === 'dark';
  if (isEndless) {
    return isDark
      ? {
          skyBands: ['#090717', '#161133', '#251b52', '#3a2875'],
          farHill: '#171236',
          midHill: '#211948',
          landmark: '#2d235e',
          landmarkGlow: '#67e8f9',
          groundTint: '#1b1433',
          trimTop: '#67e8f9',
          trimShadow: '#100c24',
          moteColor: '#a5f3fc',
          celestial: '#c4b5fd',
        }
      : {
          skyBands: ['#1e1b4b', '#3730a3', '#6366f1', '#a5b4fc'],
          farHill: '#312e81',
          midHill: '#4338ca',
          landmark: '#1e1b4b',
          landmarkGlow: '#fef08a',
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
      default:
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
    default:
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

/** Draw distant pixel moon/sun + twinkling pixel stars or crisp pixel clouds. */
function drawSkyDetails32(
  ctx: CanvasRenderingContext2D,
  pal: ChapterPalette32,
  mode: ThemeMode,
  scrollX: number,
  tick: number
): void {
  // Celestial disc (crescent moon in dark, radiant sun in light)
  const cx = mode === 'dark' ? 156 : 154;
  const cy = 15;
  lpx(ctx, cx - 5, cy - 3, 10, 6, pal.celestial);
  lpx(ctx, cx - 3, cy - 5, 6, 10, pal.celestial);
  lpx(ctx, cx - 4, cy - 4, 8, 8, pal.celestial);
  if (mode === 'dark') {
    // Bite shadow out for crescent moon
    lpx(ctx, cx - 2, cy - 4, 6, 7, pal.skyBands[0]);
    lpx(ctx, cx - 1, cy - 5, 5, 6, pal.skyBands[0]);
  }

  if (mode === 'dark') {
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

/** Draw multi-layer parallax hills & chapter landmarks (Academy spires, volcanoes, floating ruins, citadel). */
function drawParallaxHorizon32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  pal: ChapterPalette32,
  scrollX: number,
  isTravel: boolean,
  isEndless?: boolean
): void {
  const farScroll = isTravel ? scrollX * 0.14 : 0;
  const midScroll = isTravel ? scrollX * 0.32 : 0;

  // Far mountain ridge
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const wx = x + farScroll;
    const h =
      14 +
      Math.round(Math.sin(wx * 0.045) * 7 + Math.cos(wx * 0.095) * 4);
    lpx(ctx, x, FLOOR_Y_32 - h, 2, h, pal.farHill);
  }

  // Midground rolling silhouettes + chapter architectural landmarks
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const wx = x + midScroll;
    const h =
      8 +
      Math.round(Math.sin(wx * 0.075 + 1.4) * 4 + Math.cos(wx * 0.16) * 2);
    lpx(ctx, x, FLOOR_Y_32 - h, 2, h, pal.midHill);
  }

  // Chapter signature silhouettes (repeating every 96 logical px in travel, anchored in battle)
  const spacing = 96;
  const startIdx = Math.floor(midScroll / spacing) - 1;
  for (let idx = startIdx; idx <= startIdx + 3; idx++) {
    const lx = Math.round(idx * spacing - midScroll + 52);
    if (lx < -32 || lx > LOGICAL_W + 32) continue;

    if (isEndless || chapterId === 3) {
      // Floating Starlight Crystal Obelisk / Ruin Arch
      lpx(ctx, lx, FLOOR_Y_32 - 28, 8, 22, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 33, 4, 5, pal.landmark);
      lpx(ctx, lx + 3, FLOOR_Y_32 - 24, 2, 8, pal.landmarkGlow);
      lpx(ctx, lx + 14, FLOOR_Y_32 - 20, 4, 14, pal.landmark);
      lpx(ctx, lx + 15, FLOOR_Y_32 - 18, 2, 3, pal.landmarkGlow);
    } else if (chapterId === 2) {
      // Volcanic jagged crag with ember fissure
      lpx(ctx, lx - 6, FLOOR_Y_32 - 14, 22, 14, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 24, 14, 10, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 30, 6, 6, pal.landmark);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 28, 2, 12, pal.landmarkGlow);
    } else if (chapterId === 4) {
      // Sun-Forged Golden Spire Archway
      lpx(ctx, lx, FLOOR_Y_32 - 26, 4, 26, pal.landmark);
      lpx(ctx, lx + 12, FLOOR_Y_32 - 26, 4, 26, pal.landmark);
      lpx(ctx, lx - 2, FLOOR_Y_32 - 28, 20, 4, pal.landmark);
      lpx(ctx, lx + 6, FLOOR_Y_32 - 22, 4, 4, pal.landmarkGlow);
    } else {
      // Ch.1 Academy / Ch.5 Citadel Gothic Spire with warm lit windows
      lpx(ctx, lx, FLOOR_Y_32 - 26, 12, 26, pal.landmark);
      lpx(ctx, lx + 2, FLOOR_Y_32 - 33, 8, 7, pal.landmark);
      lpx(ctx, lx + 4, FLOOR_Y_32 - 38, 4, 5, pal.landmark);
      lpx(ctx, lx + 5, FLOOR_Y_32 - 41, 2, 3, pal.landmarkGlow);
      // Lit arched windows
      lpx(ctx, lx + 3, FLOOR_Y_32 - 21, 2, 4, pal.landmarkGlow);
      lpx(ctx, lx + 7, FLOOR_Y_32 - 21, 2, 4, pal.landmarkGlow);
      lpx(ctx, lx + 5, FLOOR_Y_32 - 13, 2, 4, pal.landmarkGlow);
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
  isEndless?: boolean
): void {
  const tileKind = getChapterGroundTile(chapterId, isTravel, isEndless);
  const tileImg = getTileSprite(tileKind);
  const groundY = FLOOR_Y_32 * PIXEL_SCALE;
  const groundH = CANVAS_H_32 - groundY;

  // Base fallback fill
  ctx.fillStyle = pal.groundTint;
  ctx.fillRect(0, groundY, CANVAS_W_32, groundH);

  if (tileImg) {
    const tileDrawSize = 32 * PIXEL_SCALE; // 64px physical = crisp 2x of 32x32 tile
    const offsetLogical = isTravel ? Math.floor(scrollX) % 32 : 0;
    const startX = -offsetLogical * PIXEL_SCALE;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY, CANVAS_W_32, groundH);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let x = startX; x < CANVAS_W_32 + tileDrawSize; x += tileDrawSize) {
      ctx.drawImage(tileImg, x, groundY, tileDrawSize, tileDrawSize);
    }
    // Subtle dark grounding wash on lower half for UI readability
    ctx.fillStyle = 'rgba(12, 10, 22, 0.24)';
    ctx.fillRect(0, groundY + 26, CANVAS_W_32, groundH - 26);
    ctx.restore();
  }

  // Crisp 32-bit horizon bevel rim & shadow line
  lpx(ctx, 0, FLOOR_Y_32 - 1, LOGICAL_W, 1, pal.trimShadow);
  lpx(ctx, 0, FLOOR_Y_32, LOGICAL_W, 1, pal.trimTop);
}

/** Full 32-bit scene backdrop (Bayer sky + celestial + parallax + PixelForge seamless ground tiles). */
export function drawSceneBackdrop32(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  mode: ThemeMode,
  scrollX: number,
  tick: number,
  isTravel: boolean,
  isEndless?: boolean
): ChapterPalette32 {
  const pal = getChapterPalette32(chapterId, mode, isEndless);
  drawBayerSky32(ctx, pal.skyBands);
  drawSkyDetails32(ctx, pal, mode, scrollX, tick);
  drawParallaxHorizon32(ctx, chapterId, pal, scrollX, isTravel, isEndless);
  drawTiledGround32(ctx, chapterId, pal, scrollX, isTravel, isEndless);
  return pal;
}

/** Draw crisp pixel ellipse ground shadow under sprites. */
export function drawGroundShadow32(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfW: number
): void {
  ctx.save();
  ctx.globalAlpha = 0.36;
  lpx(ctx, cx - halfW, y, halfW * 2, 2, '#090714');
  lpx(ctx, cx - halfW + 2, y - 1, (halfW - 2) * 2, 4, '#090714');
  ctx.restore();
}

/**
 * Draw animated 32-bit PixelForge Hero sprite sheet (192x96: 6 cols x 3 rows of 32x32).
 * Row 0: idle | Row 1: walk | Row 2: cast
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
  drawGroundShadow32(ctx, centerX, feetY - 1, 9);

  // Rank II / III or Armed Spell animated PixelForge aura behind hero
  if (rank >= 2 || spellSlot !== 'none') {
    const auraKind: Pixel32VfxKind = spellSlot === 'ultimate' || rank === 3 ? 'heal_aura' : 'sparkle';
    const auraSheet = getVfxSpriteSheet(auraKind);
    if (auraSheet) {
      const f = Math.floor(tick / 6) % 8;
      ctx.save();
      ctx.globalAlpha = rank === 3 || spellSlot === 'ultimate' ? 0.82 : 0.52;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        auraSheet,
        f * 32,
        0,
        32,
        32,
        Math.round(centerX - 18) * PIXEL_SCALE,
        Math.round(feetY - 34) * PIXEL_SCALE,
        36 * PIXEL_SCALE,
        36 * PIXEL_SCALE
      );
      ctx.restore();
    }
  }

  if (!sheet) {
    // Lightweight crisp placeholder while sprite finishes first load (<10ms local)
    lpx(ctx, centerX - 6, feetY - 22, 12, 20, '#818cf8');
    lpx(ctx, centerX - 4, feetY - 26, 8, 6, '#f4d2b8');
    return;
  }

  const row = action === 'walk' ? 1 : action === 'cast' ? 2 : 0;
  const fpsDiv = action === 'cast' ? 4 : action === 'walk' ? 6 : 9;
  const frameIdx = Math.floor(tick / fpsDiv) % 6;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    frameIdx * 32,
    row * 32,
    32,
    32,
    Math.round(centerX - 16) * PIXEL_SCALE,
    Math.round(feetY - 31) * PIXEL_SCALE,
    32 * PIXEL_SCALE,
    32 * PIXEL_SCALE
  );
}

/**
 * Draw animated 32-bit PixelForge Enemy sprite sheet (32x32 or 48x48 for Ancient Dragon).
 * Row 0: idle | Row 1: attack | Row 2: hurt
 */
export function drawEnemy32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  feetY: number,
  spriteId: Pixel32EnemySpriteId,
  action: 'idle' | 'attack' | 'hurt',
  hitFlashFrames: number,
  tick: number
): void {
  const isDragon = spriteId === 'boss_dragon';
  const frameSize = isDragon ? 48 : 32;
  const sheet = getEnemySpriteSheet(spriteId);

  drawGroundShadow32(ctx, centerX, feetY - 1, isDragon ? 16 : 10);

  if (!sheet) {
    lpx(ctx, centerX - 8, feetY - 24, 16, 22, '#f43f5e');
    return;
  }

  const row = hitFlashFrames > 0 || action === 'hurt' ? 2 : action === 'attack' ? 1 : 0;
  const fpsDiv = action === 'attack' ? 5 : 8;
  const frameIdx = Math.floor(tick / fpsDiv) % 6;

  // Crisp 32-bit boss scale (Boss Lich slightly taller, Dragon full 48x48!)
  const drawLogicalSize = isDragon ? 50 : spriteId === 'boss_lich' || spriteId === 'miniboss_knight' ? 36 : 32;
  const knockX = hitFlashFrames > 0 ? (hitFlashFrames % 2 === 0 ? 2 : 1) : 0;
  const dx = Math.round(centerX - drawLogicalSize / 2 + knockX);
  const dy = Math.round(feetY - drawLogicalSize + (isDragon ? 4 : 1));

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (hitFlashFrames > 0 && hitFlashFrames % 3 !== 0) {
    ctx.filter = 'brightness(2.2) contrast(1.2)';
  }
  ctx.drawImage(
    sheet,
    frameIdx * frameSize,
    row * frameSize,
    frameSize,
    frameSize,
    dx * PIXEL_SCALE,
    dy * PIXEL_SCALE,
    drawLogicalSize * PIXEL_SCALE,
    drawLogicalSize * PIXEL_SCALE
  );
  ctx.restore();
}

/**
 * Draw 32x32 PixelForge Roadside Travel Prop + optional pulsing golden "!" quest marker.
 */
export function drawTravelProp32(
  ctx: CanvasRenderingContext2D,
  prop: TravelPropKind,
  centerX: number,
  feetY: number,
  tick: number,
  hasQuestMarker: boolean
): void {
  const img = getPropSprite(prop);
  drawGroundShadow32(ctx, centerX, feetY - 1, 10);

  // Subtle floating bob for magical props
  const isFloatProp = prop === 'rift' || prop === 'archive' || prop === 'slime';
  const bob = isFloatProp ? Math.round(Math.sin(tick * 0.1) * 1.5) : 0;

  if (img) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      img,
      0,
      0,
      32,
      32,
      Math.round(centerX - 16) * PIXEL_SCALE,
      Math.round(feetY - 30 + bob) * PIXEL_SCALE,
      32 * PIXEL_SCALE,
      32 * PIXEL_SCALE
    );
  } else {
    lpx(ctx, centerX - 6, feetY - 16, 12, 14, '#f59e0b');
  }

  if (hasQuestMarker) {
    const markerY = feetY - 40 + Math.round(Math.sin(tick * 0.16) * 2);
    // Crisp 32-bit pixel diamond badge with "!"
    lpx(ctx, centerX - 4, markerY - 1, 9, 11, '#181425');
    lpx(ctx, centerX - 3, markerY, 7, 9, '#fbbf24');
    lpx(ctx, centerX - 2, markerY + 1, 5, 7, '#fef08a');
    // Exclamation mark inside
    lpx(ctx, centerX, markerY + 2, 1, 3, '#78350f');
    lpx(ctx, centerX, markerY + 6, 1, 1, '#78350f');
  }
}

/**
 * Draw a single frame from an 8-frame 32x32 PixelForge VFX strip (256x32).
 */
export function drawVfxFrame32(
  ctx: CanvasRenderingContext2D,
  vfx: Pixel32VfxKind,
  centerX: number,
  centerY: number,
  frameIdx: number,
  logicalSize = 26,
  alpha = 1
): void {
  const sheet = getVfxSpriteSheet(vfx);
  if (!sheet) return;
  const f = ((frameIdx % 8) + 8) % 8;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    f * 32,
    0,
    32,
    32,
    Math.round(centerX - logicalSize / 2) * PIXEL_SCALE,
    Math.round(centerY - logicalSize / 2) * PIXEL_SCALE,
    logicalSize * PIXEL_SCALE,
    logicalSize * PIXEL_SCALE
  );
  ctx.restore();
}

/**
 * Draw 32-bit PixelForge Village cluster (Cozy Timber Inn + Cottage + Signpost + Chimney Smoke)
 * used when visiting a roadside village, leaving town, or resting at the Inn after defeat / break.
 */
export function drawVillageScene32(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  feetY: number,
  tick: number,
  isInnRest: boolean
): void {
  const innImg = getVillageSprite('village_inn');
  const houseImg = getVillageSprite('village_house');
  const signImg = getVillageSprite('village_sign');

  ctx.imageSmoothingEnabled = false;

  // Adjacent blue-roof cottage behind-right of Inn
  if (houseImg) {
    ctx.drawImage(
      houseImg,
      0,
      0,
      48,
      48,
      Math.round(anchorX + 22) * PIXEL_SCALE,
      Math.round(feetY - 45) * PIXEL_SCALE,
      48 * PIXEL_SCALE,
      48 * PIXEL_SCALE
    );
  }

  // Main Cozy Village Inn
  if (innImg) {
    ctx.drawImage(
      innImg,
      0,
      0,
      48,
      48,
      Math.round(anchorX - 24) * PIXEL_SCALE,
      Math.round(feetY - 45) * PIXEL_SCALE,
      48 * PIXEL_SCALE,
      48 * PIXEL_SCALE
    );
  }

  // Warm pulsing lantern aura around the Inn doorway
  ctx.save();
  ctx.globalAlpha = 0.22 + 0.1 * Math.sin(tick * 0.12);
  lpx(ctx, anchorX - 14, feetY - 16, 16, 14, '#fef08a');
  ctx.restore();

  // Rising pixel chimney smoke puffs
  const smokePhase = (tick * 0.12) % 12;
  for (let i = 0; i < 3; i++) {
    const p = (smokePhase + i * 4) % 12;
    const sx = anchorX + 12 + Math.round(Math.sin(p * 0.6 + i) * 2);
    const sy = feetY - 46 - Math.round(p * 1.1);
    ctx.save();
    ctx.globalAlpha = Math.max(0.12, 0.72 - p / 14);
    lpx(ctx, sx, sy, p > 6 ? 3 : 2, 2, '#e2e8f0');
    ctx.restore();
  }

  // Wooden roadside signpost to the left of the Inn
  if (signImg) {
    ctx.drawImage(
      signImg,
      0,
      0,
      32,
      32,
      Math.round(anchorX - 46) * PIXEL_SCALE,
      Math.round(feetY - 29) * PIXEL_SCALE,
      32 * PIXEL_SCALE,
      32 * PIXEL_SCALE
    );
  }

  // Cozy "INN" floating badge & Zzz when resting
  if (isInnRest) {
    const bob = Math.round(Math.sin(tick * 0.1) * 1.5);
    const zPhase = Math.floor(tick / 18) % 3;
    ctx.save();
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#09070f';
    ctx.fillText(zPhase === 0 ? 'z' : zPhase === 1 ? 'zZ' : 'zZZ', Math.round((anchorX - 30) * PIXEL_SCALE) + 1, Math.round((feetY - 34 + bob) * PIXEL_SCALE) + 1);
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(zPhase === 0 ? 'z' : zPhase === 1 ? 'zZ' : 'zZZ', Math.round((anchorX - 30) * PIXEL_SCALE), Math.round((feetY - 34 + bob) * PIXEL_SCALE));
    ctx.restore();
  }
}

/** Crisp 32-bit pixel mini HP bar floating over wandering roadside enemies. */
export function drawMiniHealthBar32(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  logicalWidth: number,
  ratio: number,
  fillColor: string
): void {
  const clamped = Math.max(0, Math.min(1, ratio));
  const x0 = Math.round(centerX - logicalWidth / 2);
  lpx(ctx, x0 - 1, y - 1, logicalWidth + 2, 4, '#181425');
  lpx(ctx, x0, y, logicalWidth, 2, '#332940');
  const fillW = Math.round(logicalWidth * clamped);
  if (fillW > 0) {
    lpx(ctx, x0, y, fillW, 2, fillColor);
  }
}
