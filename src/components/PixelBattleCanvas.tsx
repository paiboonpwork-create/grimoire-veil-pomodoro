import React, { useEffect, useRef } from 'react';
import type { EnemyArtKind, FlatEncounter, MageClass, SpellSlot, ThemeMode } from '../types/game';

interface PixelBattleCanvasProps {
  mageClass: MageClass;
  encounter: FlatEncounter;
  heroName: string;
  currentBossDamage: number;
  timerRunning: boolean;
  timerPaused: boolean;
  armedSpellSlot: SpellSlot;
  themeMode: ThemeMode;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface PixelProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'orb' | 'bolt' | 'beam' | 'lance' | 'potion' | 'owl' | 'wisp' | 'enemy_spark';
  color: string;
  coreColor: string;
  fromEnemy?: boolean;
  isUltimate?: boolean;
  life: number;
}

interface FloatingPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

// Virtual retro pixel resolution (scaled crisply via image-rendering: pixelated)
const W = 180;
const H = 96;
const FLOOR_Y = 74;

function getChapterTheme(chapterId: number, isDark: boolean) {
  if (isDark) {
    switch (chapterId) {
      case 1:
        // Classic Obsidian Tower Crypt
        return { skyTop: '#0c101b', skyBot: '#171c2b', floorA: '#23283b', floorB: '#161a29', accent: '#d8bc82', ambient: '#ebd29b' };
      case 2:
        // Smoldering Obsidian Forge
        return { skyTop: '#160d0e', skyBot: '#241417', floorA: '#301d21', floorB: '#1e1114', accent: '#f59e0b', ambient: '#fb923c' };
      case 3:
        // Midnight Arcane Archive
        return { skyTop: '#110d1b', skyBot: '#1d162e', floorA: '#2a2240', floorB: '#181326', accent: '#c0a3e8', ambient: '#d8b4fe' };
      case 4:
        // Blood Eclipse Sanctum
        return { skyTop: '#19100a', skyBot: '#291a10', floorA: '#382518', floorB: '#21150d', accent: '#fbbf24', ambient: '#fde68a' };
      case 5:
        // Starlit Dragon Summit
        return { skyTop: '#0b0e14', skyBot: '#1a1714', floorA: '#292524', floorB: '#161414', accent: '#ebd29b', ambient: '#fef08a' };
      default:
        // Endless Astral Void
        return { skyTop: '#080b18', skyBot: '#121936', floorA: '#1d274d', floorB: '#111830', accent: '#7cc4fa', ambient: '#bae6fd' };
    }
  }

  switch (chapterId) {
    case 1:
      // Sunlit Academy Meadow & Blue Sky
      return { skyTop: '#3b82c4', skyBot: '#8ecae6', floorA: '#5c9450', floorB: '#44733b', accent: '#f59e0b', ambient: '#ffffff' };
    case 2:
      // Golden Sunset Forge Courtyard
      return { skyTop: '#9a3412', skyBot: '#f59e0b', floorA: '#7c5338', floorB: '#593a27', accent: '#fde047', ambient: '#fef08a' };
    case 3:
      // Twilight Lavender Library Sky
      return { skyTop: '#4c3a8a', skyBot: '#9381d4', floorA: '#5b5678', floorB: '#403c59', accent: '#fcd34d', ambient: '#f3e8ff' };
    case 4:
      // Amber Eclipse Horizon
      return { skyTop: '#7c2d12', skyBot: '#fb923c', floorA: '#6b4c3b', floorB: '#4a3327', accent: '#fef08a', ambient: '#ffedd5' };
    case 5:
      // Radiant Dragon Peak Sky
      return { skyTop: '#1e3a5f', skyBot: '#60a5fa', floorA: '#64748b', floorB: '#475569', accent: '#fbbf24', ambient: '#fef9c3' };
    default:
      // Astral Aurora Sky
      return { skyTop: '#1d4ed8', skyBot: '#38bdf8', floorA: '#3b5978', floorB: '#283d54', accent: '#fef08a', ambient: '#e0f2fe' };
  }
}

function getMagePalette(classId: MageClass['id']) {
  const map: Record<MageClass['id'], { robe: string; robeDark: string; trim: string; skin: string; magic: string; magicCore: string; hatType: 'hood' | 'crown' | 'wizard' }> = {
    pyromancer: { robe: '#5c2320', robeDark: '#3b1514', trim: '#e07a5f', skin: '#e8c3a5', magic: '#ff6b4a', magicCore: '#fff0b3', hatType: 'hood' },
    chronomancer: { robe: '#232d54', robeDark: '#161c38', trim: '#7aa2f7', skin: '#e8c7ae', magic: '#7aa2f7', magicCore: '#e8f1ff', hatType: 'wizard' },
    runesmith: { robe: '#1f4236', robeDark: '#132a22', trim: '#52b788', skin: '#e5be9e', magic: '#52b788', magicCore: '#d8ffea', hatType: 'hood' },
    voidweaver: { robe: '#2d2144', robeDark: '#1a122a', trim: '#c0a3e8', skin: '#d8c2d8', magic: '#b88cf5', magicCore: '#f5e8ff', hatType: 'hood' },
    cryomancer: { robe: '#1b3d4f', robeDark: '#102533', trim: '#67e8f9', skin: '#ead0c4', magic: '#67e8f9', magicCore: '#ecfeff', hatType: 'wizard' },
    stormcaller: { robe: '#2d3240', robeDark: '#1a1e29', trim: '#facc15', skin: '#e6c1a2', magic: '#facc15', magicCore: '#fefce8', hatType: 'hood' },
    alchemist: { robe: '#2c4022', robeDark: '#1b2915', trim: '#a3e635', skin: '#e5c1a4', magic: '#a3e635', magicCore: '#f7fee7', hatType: 'hood' },
    summoner: { robe: '#47253e', robeDark: '#2c1627', trim: '#f472b6', skin: '#edd0be', magic: '#f472b6', magicCore: '#fdf2f8', hatType: 'wizard' },
    bloodmage: { robe: '#4a1222', robeDark: '#2b0913', trim: '#f43f5e', skin: '#dfc0ba', magic: '#f43f5e', magicCore: '#ffe4e6', hatType: 'hood' },
    paladin_sage: { robe: '#2c3247', robeDark: '#1a1f2e', trim: '#fbbf24', skin: '#e8c5a8', magic: '#fbbf24', magicCore: '#fef9c3', hatType: 'crown' },
    illusionist: { robe: '#1e334a', robeDark: '#111f2e', trim: '#38bdf8', skin: '#e5c8bb', magic: '#38bdf8', magicCore: '#e0f2fe', hatType: 'hood' },
    necromancer: { robe: '#1b2f2d', robeDark: '#0f1c1b', trim: '#34d399', skin: '#cdd6d0', magic: '#34d399', magicCore: '#d1fae5', hatType: 'hood' },
  };
  return map[classId] || map.pyromancer;
}

function getEnemyPalette(chapterId: number, artKind: EnemyArtKind) {
  if (artKind === 'dragon') {
    return { body: '#222026', dark: '#111015', accent: '#ebd29b', eye: '#fbbf24', glow: '#f59e0b' };
  }
  const byChapter: Record<number, { body: string; dark: string; accent: string; eye: string; glow: string }> = {
    1: { body: '#272a36', dark: '#14161f', accent: '#d8bc82', eye: '#f43f5e', glow: '#e07a5f' },
    2: { body: '#362328', dark: '#1d1216', accent: '#f59e0b', eye: '#fbbf24', glow: '#e06c75' },
    3: { body: '#2b223d', dark: '#171124', accent: '#c0a3e8', eye: '#67e8f9', glow: '#a78bfa' },
    4: { body: '#38251a', dark: '#1f130c', accent: '#fbbf24', eye: '#ff6b4a', glow: '#f59e0b' },
    5: { body: '#23262e', dark: '#111318', accent: '#ebd29b', eye: '#facc15', glow: '#d8bc82' },
  };
  return byChapter[chapterId] || { body: '#1f2842', dark: '#101526', accent: '#67e8f9', eye: '#f472b6', glow: '#7aa2f7' };
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelMage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  classId: MageClass['id'],
  castFrame: number,
  tick: number,
  armedSpell: SpellSlot
) {
  const pal = getMagePalette(classId);
  const bob = Math.sin(tick * 0.08) > 0.35 ? -1 : 0;
  const by = y + bob;

  // Ground shadow
  px(ctx, x - 6, y + 18, 16, 3, 'rgba(0,0,0,0.45)');

  // Arcane rune aura under feet when spell is armed
  if (armedSpell !== 'none') {
    const pulse = Math.sin(tick * 0.16) * 0.25 + 0.65;
    ctx.fillStyle = armedSpell === 'ultimate' ? `rgba(251,191,36,${pulse})` : `rgba(124,196,250,${pulse})`;
    ctx.fillRect(Math.round(x - 10), Math.round(y + 18), 24, 2);
    ctx.fillRect(Math.round(x - 7), Math.round(y + 17), 18, 1);
  }

  // Illusionist spectral clone behind hero!
  if (classId === 'illusionist') {
    ctx.globalAlpha = 0.32 + Math.sin(tick * 0.14) * 0.12;
    px(ctx, x - 11, by + 1, 9, 15, '#38bdf8');
    px(ctx, x - 10, by - 4, 7, 5, '#7dd3fc');
    ctx.globalAlpha = 1;
  }

  // Boots
  px(ctx, x - 3, by + 15, 3, 3, '#17151b');
  px(ctx, x + 3, by + 15, 3, 3, '#17151b');

  // Robe body + shading + gold/accent trim
  px(ctx, x - 5, by + 4, 13, 12, pal.robe);
  px(ctx, x - 5, by + 5, 3, 11, pal.robeDark);
  px(ctx, x + 1, by + 5, 2, 11, pal.trim);
  px(ctx, x - 4, by + 14, 11, 2, pal.trim);

  // Head & Face
  px(ctx, x - 2, by - 3, 7, 7, pal.skin);
  // Eyes looking right toward monster
  px(ctx, x + 2, by - 1, 1, 2, '#141218');
  px(ctx, x + 4, by - 1, 1, 2, '#141218');

  // Headgear (hood / wizard hat / crown)
  if (pal.hatType === 'crown') {
    px(ctx, x - 3, by - 5, 9, 2, '#fbbf24');
    px(ctx, x - 3, by - 7, 2, 2, '#fef08a');
    px(ctx, x + 1, by - 8, 2, 3, '#fef08a');
    px(ctx, x + 4, by - 7, 2, 2, '#fef08a');
    px(ctx, x - 3, by - 3, 2, 5, '#d6d3d1'); // sage hair
  } else if (pal.hatType === 'wizard') {
    px(ctx, x - 5, by - 4, 13, 2, pal.robeDark);
    px(ctx, x - 3, by - 7, 9, 3, pal.robe);
    px(ctx, x - 1, by - 10, 5, 3, pal.robe);
    px(ctx, x + 1, by - 12, 3, 2, pal.trim);
  } else {
    px(ctx, x - 4, by - 5, 10, 3, pal.robe);
    px(ctx, x - 4, by - 3, 3, 7, pal.robeDark);
    px(ctx, x + 4, by - 4, 2, 3, pal.trim);
  }

  // Casting arm + Staff / Grimoire / Lantern
  const armLift = castFrame > 0 ? -3 : 0;
  px(ctx, x + 6, by + 6 + armLift, 4, 3, pal.robe);
  px(ctx, x + 9, by + 6 + armLift, 2, 2, pal.skin);

  if (classId === 'necromancer') {
    // Spirit Lantern
    px(ctx, x + 10, by + 7 + armLift, 4, 6, '#27302e');
    px(ctx, x + 11, by + 8 + armLift, 2, 4, pal.magic);
    px(ctx, x + 11, by + 9 + armLift, 1, 2, pal.magicCore);
  } else if (classId === 'runesmith' || classId === 'bloodmage') {
    // Floating Open Grimoire
    const bookY = by + 4 + armLift + (Math.sin(tick * 0.14) > 0 ? -1 : 0);
    px(ctx, x + 10, bookY, 7, 5, pal.trim);
    px(ctx, x + 11, bookY + 1, 5, 3, '#f5ebd1');
    px(ctx, x + 12, bookY - 2, 3, 2, pal.magic);
  } else {
    // Arcane Staff
    px(ctx, x + 11, by - 2 + armLift, 2, 18, '#6e5236');
    const orbPulse = castFrame > 0 || Math.sin(tick * 0.16) > 0.2;
    px(ctx, x + 10, by - 5 + armLift, 4, 4, pal.magic);
    if (orbPulse) {
      px(ctx, x + 11, by - 4 + armLift, 2, 2, pal.magicCore);
    }
  }

  // Summoner Pixel Owl Familiar hovering near shoulder!
  if (classId === 'summoner') {
    const owlX = x - 12;
    const owlY = by - 8 + Math.round(Math.sin(tick * 0.14) * 2);
    const wingUp = Math.sin(tick * 0.32) > 0;
    px(ctx, owlX, owlY, 6, 6, '#e7d7c1');
    px(ctx, owlX + 1, owlY + 1, 4, 3, '#f8efe2');
    px(ctx, owlX + 1, owlY + 2, 1, 1, '#f472b6');
    px(ctx, owlX + 4, owlY + 2, 1, 1, '#f472b6');
    px(ctx, owlX - 2, owlY + (wingUp ? 0 : 2), 2, 3, '#bfa78a');
    px(ctx, owlX + 6, owlY + (wingUp ? 0 : 2), 2, 3, '#bfa78a');
  }
}

function drawPixelEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  artKind: EnemyArtKind,
  chapterId: number,
  hitFlash: number,
  tick: number
) {
  const pal = getEnemyPalette(chapterId, artKind);
  const floatY = Math.round(Math.sin(tick * 0.09) * (artKind === 'dragon' ? 2.5 : 2));
  const recoilX = hitFlash > 0 ? Math.min(4, Math.ceil(hitFlash / 3)) : 0;
  const ex = x + recoilX;
  const ey = y + floatY;

  // Ground shadow
  px(ctx, ex - 10, y + 19, artKind === 'dragon' ? 28 : 22, 3, 'rgba(0,0,0,0.48)');

  const bodyCol = hitFlash > 4 ? '#ffffff' : pal.body;
  const darkCol = hitFlash > 4 ? '#f5d0d0' : pal.dark;
  const accentCol = hitFlash > 4 ? '#ffffff' : pal.accent;

  if (artKind === 'dragon') {
    // Eclipse Halo behind dragon
    ctx.strokeStyle = 'rgba(235, 210, 155, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ex + 3, ey - 3, 13, 0, Math.PI * 2);
    ctx.stroke();

    // Flapping Wings
    const wingY = Math.sin(tick * 0.16) > 0 ? -3 : 1;
    px(ctx, ex - 13, ey - 6 + wingY, 10, 9, darkCol);
    px(ctx, ex - 11, ey - 4 + wingY, 7, 5, bodyCol);
    px(ctx, ex + 9, ey - 6 + wingY, 10, 9, darkCol);
    px(ctx, ex + 10, ey - 4 + wingY, 7, 5, bodyCol);

    // Torso & Tail
    px(ctx, ex - 4, ey - 2, 12, 15, bodyCol);
    px(ctx, ex - 2, ey + 1, 6, 10, accentCol);
    px(ctx, ex + 7, ey + 9, 8, 4, darkCol);
    px(ctx, ex + 12, ey + 6, 4, 4, accentCol);

    // Dragon Head + Horns + Glowing Eye
    px(ctx, ex - 8, ey - 10, 11, 8, bodyCol);
    px(ctx, ex - 11, ey - 7, 4, 4, darkCol); // snout
    px(ctx, ex - 3, ey - 14, 2, 4, accentCol); // horn
    px(ctx, ex + 1, ey - 14, 2, 4, accentCol); // horn
    px(ctx, ex - 6, ey - 8, 2, 2, pal.eye);
    px(ctx, ex - 9, ey - 5, 3, 1, pal.glow); // fire breath glow
  } else if (artKind === 'boss') {
    // Floating Crowned Sovereign
    px(ctx, ex - 8, ey - 4, 18, 20, darkCol);
    px(ctx, ex - 6, ey - 2, 14, 16, bodyCol);
    px(ctx, ex - 5, ey - 11, 12, 8, darkCol);
    // Golden Crown
    px(ctx, ex - 5, ey - 14, 12, 3, accentCol);
    px(ctx, ex - 5, ey - 16, 2, 2, '#fff5cc');
    px(ctx, ex, ey - 17, 2, 3, '#fff5cc');
    px(ctx, ex + 5, ey - 16, 2, 2, '#fff5cc');
    // Glowing eyes
    px(ctx, ex - 3, ey - 8, 2, 2, pal.eye);
    px(ctx, ex + 2, ey - 8, 2, 2, pal.eye);
    // Floating runes
    const rOff = Math.round(Math.sin(tick * 0.14) * 2);
    px(ctx, ex - 12, ey + rOff, 3, 3, accentCol);
    px(ctx, ex + 11, ey - rOff, 3, 3, accentCol);
  } else if (artKind === 'miniboss') {
    // Chained Mirror Wraith
    px(ctx, ex - 7, ey - 6, 16, 21, bodyCol);
    px(ctx, ex - 5, ey - 11, 12, 7, darkCol);
    // Glowing Golden Chains across chest
    px(ctx, ex - 6, ey, 14, 2, accentCol);
    px(ctx, ex - 4, ey + 5, 10, 2, accentCol);
    // Eyes
    px(ctx, ex - 3, ey - 8, 2, 2, pal.eye);
    px(ctx, ex + 2, ey - 8, 2, 2, pal.eye);
    // Orbiting mirror shards
    const mY = Math.round(Math.cos(tick * 0.12) * 3);
    px(ctx, ex - 13, ey - 4 + mY, 4, 5, '#cbd5e1');
    px(ctx, ex + 11, ey - 2 - mY, 4, 5, '#cbd5e1');
  } else if (artKind === 'elite') {
    // Armored Clockwork Sentinel
    px(ctx, ex - 7, ey - 3, 16, 18, bodyCol);
    px(ctx, ex - 9, ey - 2, 4, 10, darkCol);
    px(ctx, ex + 7, ey - 2, 4, 10, darkCol);
    // Horned Helm
    px(ctx, ex - 5, ey - 11, 12, 8, darkCol);
    px(ctx, ex - 5, ey - 14, 2, 3, bodyCol);
    px(ctx, ex + 5, ey - 14, 2, 3, bodyCol);
    // Ice-blue glowing visor
    px(ctx, ex - 3, ey - 8, 3, 2, '#67e8f9');
    px(ctx, ex + 2, ey - 8, 3, 2, '#67e8f9');
    // Spinning golden clockwork gear accent
    px(ctx, ex - 2, ey + 2, 6, 6, accentCol);
    px(ctx, ex, ey + 4, 2, 2, darkCol);
  } else {
    // Ink Imp / Winged Shadow Monster
    const wingFlap = Math.sin(tick * 0.25) > 0 ? -2 : 1;
    px(ctx, ex - 10, ey - 2 + wingFlap, 5, 6, darkCol);
    px(ctx, ex + 7, ey - 2 + wingFlap, 5, 6, darkCol);
    px(ctx, ex - 5, ey - 4, 12, 14, bodyCol);
    px(ctx, ex - 4, ey - 7, 3, 3, darkCol); // ear/horn
    px(ctx, ex + 3, ey - 7, 3, 3, darkCol);
    px(ctx, ex - 3, ey - 1, 2, 2, pal.eye);
    px(ctx, ex + 2, ey - 1, 2, 2, pal.eye);
    px(ctx, ex - 2, ey + 4, 6, 2, accentCol);
  }
}

export const PixelBattleCanvas: React.FC<PixelBattleCanvasProps> = ({
  mageClass,
  encounter,
  heroName,
  currentBossDamage,
  timerRunning,
  timerPaused,
  armedSpellSlot,
  themeMode,
  lastHitEffect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ mageClass, encounter, timerRunning, timerPaused, armedSpellSlot, themeMode });
  propsRef.current = { mageClass, encounter, timerRunning, timerPaused, armedSpellSlot, themeMode };

  const finisherTriggerRef = useRef<{ damage: number; isCrit: boolean; key: number } | null>(null);
  const lastProcessedHitKey = useRef<number>(0);

  if (lastHitEffect && lastHitEffect.key !== lastProcessedHitKey.current) {
    lastProcessedHitKey.current = lastHitEffect.key;
    finisherTriggerRef.current = lastHitEffect;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    let castAnimFrames = 0;
    let enemyHitFlash = 0;
    let shieldFlash = 0;
    let shakeFrames = 0;
    let attackCooldown = 36;
    let enemyCounterCooldown = 140;

    const particles: PixelParticle[] = [];
    const projectiles: PixelProjectile[] = [];
    const pops: FloatingPop[] = [];

    // Ambient floating dungeon motes
    const motes = Array.from({ length: 14 }).map(() => ({
      x: Math.random() * W,
      y: Math.random() * (FLOOR_Y - 6),
      speed: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
    }));

    const spawnBurst = (x: number, y: number, color: string, coreColor: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = 0.5 + Math.random() * 1.9;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 0.4,
          color: i % 3 === 0 ? coreColor : color,
          size: Math.random() > 0.65 ? 2 : 1,
          life: 18 + Math.floor(Math.random() * 16),
          maxLife: 34,
        });
      }
    };

    const launchClassAttack = (isFinisher = false, finisherDmg = 0, finisherCrit = false) => {
      const { mageClass: mc, armedSpellSlot: spell } = propsRef.current;
      const pal = getMagePalette(mc.id);
      castAnimFrames = 22;

      const isUlt = isFinisher || spell === 'ultimate';
      const kind: PixelProjectile['kind'] =
        mc.id === 'stormcaller' || mc.id === 'paladin_sage'
          ? 'bolt'
          : mc.id === 'cryomancer' || mc.id === 'bloodmage'
            ? 'lance'
            : mc.id === 'alchemist'
              ? 'potion'
              : mc.id === 'summoner'
                ? 'owl'
                : mc.id === 'necromancer' || mc.id === 'voidweaver'
                  ? 'wisp'
                  : 'orb';

      if (kind === 'bolt') {
        // Instant sky-strike bolt (lightning / solar pillar) directly on enemy!
        enemyHitFlash = isUlt ? 16 : 10;
        if (isUlt) shakeFrames = 10;
        spawnBurst(132, 52, pal.magic, pal.magicCore, isUlt ? 22 : 12);
        projectiles.push({
          x: 132,
          y: 10,
          vx: 0,
          vy: 0,
          kind: 'bolt',
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt,
          life: 14,
        });
        pops.push({
          x: 124 + Math.random() * 14,
          y: 34,
          text: isFinisher ? `-${finisherDmg}${finisherCrit ? '!' : ''}` : isUlt ? 'CRIT!' : `-${4 + Math.floor(Math.random() * 6)}`,
          color: isUlt || finisherCrit ? '#fef08a' : pal.magicCore,
          life: 36,
        });
      } else {
        projectiles.push({
          x: 48,
          y: kind === 'potion' ? 54 : 56,
          vx: kind === 'lance' ? 3.8 : 2.9,
          vy: kind === 'potion' ? -1.4 : 0,
          kind,
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt,
          life: 60,
        });

        // Illusionist fires twin clone missile
        if (mc.id === 'illusionist' || isUlt) {
          projectiles.push({
            x: 40,
            y: 48,
            vx: 3.1,
            vy: 0.25,
            kind: 'orb',
            color: pal.magic,
            coreColor: pal.magicCore,
            isUltimate: isUlt,
            life: 60,
          });
        }

        if (isFinisher) {
          setTimeout(() => {
            pops.push({
              x: 122,
              y: 30,
              text: `-${finisherDmg}${finisherCrit ? ' CRIT!' : ''}`,
              color: finisherCrit ? '#fef08a' : '#ff9f8e',
              life: 48,
            });
          }, 260);
        }
      }
    };

    const renderFrame = () => {
      tick += 1;
      const { mageClass: mc, encounter: enc, timerRunning: running, timerPaused: paused, armedSpellSlot: spell, themeMode: mode } = propsRef.current;
      const theme = getChapterTheme(enc.chapterId, mode === 'dark');
      const artKind: EnemyArtKind = enc.artKind || (enc.tier === 'boss' ? 'boss' : enc.tier === 'miniboss' ? 'miniboss' : enc.tier === 'elite' ? 'elite' : 'monster');
      const isFighting = running && !paused;

      // Check session-completion finisher trigger
      if (finisherTriggerRef.current) {
        const hit = finisherTriggerRef.current;
        finisherTriggerRef.current = null;
        launchClassAttack(true, hit.damage, hit.isCrit);
      }

      // Live combat cadence while Pomodoro timer is running
      if (isFighting) {
        attackCooldown -= 1;
        if (attackCooldown <= 0) {
          launchClassAttack(false);
          attackCooldown = spell !== 'none' ? 88 : 118;
        }

        enemyCounterCooldown -= 1;
        if (enemyCounterCooldown <= 0) {
          const ep = getEnemyPalette(enc.chapterId, artKind);
          projectiles.push({
            x: 118,
            y: 55,
            vx: -2.4,
            vy: 0,
            kind: 'enemy_spark',
            color: ep.eye,
            coreColor: '#ffffff',
            fromEnemy: true,
            life: 60,
          });
          enemyCounterCooldown = 195 + Math.floor(Math.random() * 80);
        }
      }

      if (castAnimFrames > 0) castAnimFrames -= 1;
      if (enemyHitFlash > 0) enemyHitFlash -= 1;
      if (shieldFlash > 0) shieldFlash -= 1;
      if (shakeFrames > 0) shakeFrames -= 1;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (shakeFrames > 0) {
        const sx = (Math.random() - 0.5) * 3;
        const sy = (Math.random() - 0.5) * 2;
        ctx.translate(Math.round(sx), Math.round(sy));
      }

      // 1. Sky / Dungeon Wall Backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(1, theme.skyBot);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, FLOOR_Y);

      // Subtle Gothic Stone Pillars & Window Arch
      px(ctx, 12, 8, 12, FLOOR_Y - 8, 'rgba(255,255,255,0.03)');
      px(ctx, 156, 8, 12, FLOOR_Y - 8, 'rgba(255,255,255,0.03)');
      px(ctx, 76, 12, 28, 36, 'rgba(255,255,255,0.025)');
      px(ctx, 82, 16, 16, 26, 'rgba(0,0,0,0.22)');

      // Twinkling distant stars/embers in background
      motes.forEach((m) => {
        m.y -= m.speed;
        if (m.y < 3) {
          m.y = FLOOR_Y - 4;
          m.x = Math.random() * W;
        }
        const alpha = 0.25 + Math.sin(tick * 0.06 + m.phase) * 0.2;
        ctx.fillStyle = theme.ambient;
        ctx.globalAlpha = Math.max(0.08, alpha);
        ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
      });
      ctx.globalAlpha = 1;

      // 2. Pixel Stone Floor Tiles
      px(ctx, 0, FLOOR_Y, W, H - FLOOR_Y, theme.floorB);
      px(ctx, 0, FLOOR_Y, W, 2, theme.accent + '44');
      for (let tx = 0; tx < W; tx += 16) {
        px(ctx, tx, FLOOR_Y + 4, 14, 6, theme.floorA);
        px(ctx, tx + 8, FLOOR_Y + 12, 14, 7, theme.floorA);
      }

      // 3. Draw Pixel Mage (Left) & Pixel Enemy (Right)
      drawPixelMage(ctx, 36, 56, mc.id, castAnimFrames, tick, spell);
      drawPixelEnemy(ctx, 134, 54, artKind, enc.chapterId, enemyHitFlash, tick);

      // Focus Barrier Shield flash when blocking enemy counter-spark
      if (shieldFlash > 0) {
        ctx.strokeStyle = 'rgba(216, 188, 130, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(46, 62, 12, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }

      // 4. Update & Draw Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= 1;

        if (p.kind === 'bolt') {
          // Jagged Lightning / Solar Pillar Bolt
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.isUltimate ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(p.x, 2);
          ctx.lineTo(p.x - 4, 22);
          ctx.lineTo(p.x + 3, 38);
          ctx.lineTo(p.x - 1, 56);
          ctx.stroke();

          ctx.strokeStyle = p.coreColor;
          ctx.lineWidth = 1;
          ctx.stroke();

          if (p.life <= 0) projectiles.splice(i, 1);
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'potion') p.vy += 0.08;
        if (p.kind === 'wisp') p.y += Math.sin(tick * 0.35 + i) * 0.65;

        // Trail particle
        if (tick % 2 === 0) {
          particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            color: p.color,
            size: 1,
            life: 10,
            maxLife: 10,
          });
        }

        // Render projectile sprite
        if (p.kind === 'lance') {
          px(ctx, p.x - 5, p.y - 1, 9, 3, p.color);
          px(ctx, p.x - 3, p.y, 6, 1, p.coreColor);
        } else if (p.kind === 'owl') {
          px(ctx, p.x - 3, p.y - 2, 6, 4, '#f8efe2');
          px(ctx, p.x + 2, p.y - 1, 2, 2, p.color);
        } else {
          const sz = p.isUltimate ? 6 : 4;
          px(ctx, p.x - sz / 2, p.y - sz / 2, sz, sz, p.color);
          px(ctx, p.x - 1, p.y - 1, 2, 2, p.coreColor);
        }

        // Collision check
        if (p.fromEnemy && p.x <= 54) {
          shieldFlash = 14;
          spawnBurst(54, p.y, '#d8bc82', '#ffffff', 7);
          pops.push({ x: 42, y: 42, text: 'GUARD', color: '#ebd29b', life: 28 });
          projectiles.splice(i, 1);
        } else if (!p.fromEnemy && p.x >= 124) {
          enemyHitFlash = p.isUltimate ? 14 : 9;
          if (p.isUltimate) shakeFrames = 8;
          spawnBurst(130, p.y, p.color, p.coreColor, p.isUltimate ? 18 : 10);
          pops.push({
            x: 122 + Math.random() * 14,
            y: 38 + Math.random() * 6,
            text: p.isUltimate ? 'SPELL!' : `-${3 + Math.floor(Math.random() * 6)}`,
            color: p.isUltimate ? '#fef08a' : p.coreColor,
            life: 32,
          });
          projectiles.splice(i, 1);
        } else if (p.life <= 0) {
          projectiles.splice(i, 1);
        }
      }

      // 5. Update & Draw Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        px(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
        if (pt.life <= 0) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // 6. Draw Floating Pixel Damage Numbers
      ctx.font = 'bold 7px monospace';
      for (let i = pops.length - 1; i >= 0; i--) {
        const pop = pops[i];
        pop.y -= 0.35;
        pop.life -= 1;
        ctx.globalAlpha = Math.min(1, pop.life / 14);
        ctx.fillStyle = '#000000';
        ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
        if (pop.life <= 0) pops.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const bossRemainHp = Math.max(0, encounter.maxHp - currentBossDamage);
  const bossHpLeftPct = Math.max(0, Math.min(100, Math.round((bossRemainHp / encounter.maxHp) * 100)));

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.16)',
        marginBottom: 14,
      }}
    >
      {/* Top HUD bar inside Pixel Arena */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '7px 11px',
          background: 'var(--hud-bg)',
          borderBottom: '1px solid var(--divider-color)',
          fontSize: 11,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: mageClass.accent, flexShrink: 0 }} />
          <span style={{ fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {heroName}
          </span>
        </div>

        <span
          style={{
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.12em',
            padding: '2px 8px',
            borderRadius: 999,
            background: timerRunning && !timerPaused ? 'var(--chip-gold-bg)' : 'var(--chip-muted-bg)',
            color: timerRunning && !timerPaused ? 'var(--chip-gold-text)' : 'var(--text-muted)',
          }}
        >
          {timerRunning ? (timerPaused ? 'PAUSED' : 'BATTLE LIVE') : 'PIXEL ARENA'}
        </span>

        <div style={{ textAlign: 'right', minWidth: 0, maxWidth: '42%' }}>
          <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-crimson-accent)' }}>
            {encounter.thName}
          </div>
        </div>
      </div>

      {/* Crisp Pixel-Art Canvas */}
      <canvas
        ref={canvasRef}
        id="pixelBattleCanvas"
        width={W}
        height={H}
        style={{
          width: '100%',
          height: 'auto',
          aspectRatio: `${W} / ${H}`,
          display: 'block',
          imageRendering: 'pixelated',
        }}
      />

      {/* Enemy HP Bar Footer */}
      <div
        style={{
          padding: '8px 11px 9px',
          background: 'var(--hud-bg)',
          borderTop: '1px solid var(--divider-color)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
            {encounter.subtitle}
          </span>
          <span className="tabular-nums" style={{ color: 'var(--text-crimson-accent)', fontWeight: 700 }}>
            HP {bossRemainHp} / {encounter.maxHp}
          </span>
        </div>
        <div className="progress-track" style={{ height: 6 }}>
          <div
            className="progress-fill"
            style={{ width: `${bossHpLeftPct}%`, background: 'linear-gradient(90deg, #f43f5e, #f59e0b)' }}
          />
        </div>
      </div>
    </div>
  );
};
