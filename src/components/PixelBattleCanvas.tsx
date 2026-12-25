import React, { useEffect, useRef } from 'react';
import { localizeEncounter, tx } from '../i18n/translations';
import {
  getClassVfxKind,
  preloadCorePixel32Assets,
  resolveEnemySpriteId,
  type Pixel32VfxKind,
} from '../services/pixel32Assets';
import type {
  AppLanguage,
  ClassRank,
  EnemyArtKind,
  FlatEncounter,
  MageClass,
  SceneMode,
  SpellSlot,
  ThemeMode,
  TravelPropKind,
} from '../types/game';
import {
  CANVAS_H_32,
  CANVAS_W_32,
  drawEnemy32,
  drawHero32,
  drawSceneBackdrop32,
  drawTravelProp32,
  drawVfxFrame32,
  FLOOR_Y_32,
  LOGICAL_W,
  lpx,
  PIXEL_SCALE,
} from './pixelRenderer32';
import { getMagePalette64 } from './pixelSprites64';

interface PixelBattleCanvasProps {
  mageClass: MageClass;
  classRank: ClassRank;
  encounter: FlatEncounter;
  heroName: string;
  currentBossDamage: number;
  timerRunning: boolean;
  timerPaused: boolean;
  armedSpellSlot: SpellSlot;
  themeMode: ThemeMode;
  lang?: AppLanguage;
  sceneMode?: SceneMode;
  onChangeSceneMode?: (mode: SceneMode) => void;
  activeQuestProp?: TravelPropKind | null;
  travelLootEffect?: { text: string; color: string; key: number } | null;
  sessionDistanceM?: number;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
}

interface PixelParticle32 {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface PixelProjectile32 {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vfxKind: Pixel32VfxKind;
  color: string;
  coreColor: string;
  fromEnemy?: boolean;
  isUltimate?: boolean;
  isSkyStrike?: boolean;
  rank?: ClassRank;
  life: number;
  age: number;
}

interface ActiveVfxBurst32 {
  x: number;
  y: number;
  vfxKind: Pixel32VfxKind;
  size: number;
  age: number;
  maxAge: number;
}

interface FloatingPop32 {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

// Logical 192x102 coordinates
const HERO_X = 44;
const HERO_FEET_Y = FLOOR_Y_32 + 2;
const ENEMY_X = 144;
const ENEMY_FEET_Y = FLOOR_Y_32 + 2;

export const PixelBattleCanvas: React.FC<PixelBattleCanvasProps> = ({
  mageClass,
  classRank,
  encounter,
  heroName,
  currentBossDamage,
  timerRunning,
  timerPaused,
  armedSpellSlot,
  themeMode,
  lang = 'th',
  sceneMode = 'travel',
  onChangeSceneMode,
  activeQuestProp = null,
  travelLootEffect = null,
  sessionDistanceM = 0,
  lastHitEffect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    mageClass,
    classRank,
    encounter,
    timerRunning,
    timerPaused,
    armedSpellSlot,
    themeMode,
    sceneMode,
    activeQuestProp,
  });
  propsRef.current = {
    mageClass,
    classRank,
    encounter,
    timerRunning,
    timerPaused,
    armedSpellSlot,
    themeMode,
    sceneMode,
    activeQuestProp,
  };

  // Eagerly preload sprites for the current class, rank, enemy, chapter, and active travel prop
  useEffect(() => {
    const artKind: EnemyArtKind =
      encounter.artKind ||
      (encounter.tier === 'boss'
        ? 'boss'
        : encounter.tier === 'miniboss'
          ? 'miniboss'
          : encounter.tier === 'elite'
            ? 'elite'
            : 'monster');
    const enemySpriteId = resolveEnemySpriteId(artKind, encounter.id);
    preloadCorePixel32Assets(mageClass.id, classRank, enemySpriteId, encounter.chapterId, activeQuestProp);
  }, [mageClass.id, classRank, encounter.id, encounter.artKind, encounter.tier, encounter.chapterId, activeQuestProp]);

  const finisherTriggerRef = useRef<{ damage: number; isCrit: boolean; key: number } | null>(null);
  const lastProcessedHitKey = useRef<number>(0);

  if (lastHitEffect && lastHitEffect.key !== lastProcessedHitKey.current) {
    lastProcessedHitKey.current = lastHitEffect.key;
    finisherTriggerRef.current = lastHitEffect;
  }

  const lootTriggerRef = useRef<{ text: string; color: string; key: number } | null>(null);
  const lastProcessedLootKey = useRef<number>(0);

  if (travelLootEffect && travelLootEffect.key !== lastProcessedLootKey.current) {
    lastProcessedLootKey.current = travelLootEffect.key;
    lootTriggerRef.current = travelLootEffect;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    let scrollX = 0;
    let questPropX = LOGICAL_W + 24;
    let lastQuestProp: TravelPropKind | null = null;
    let castAnimFrames = 0;
    let enemyAttackFrames = 0;
    let enemyHitFlash = 0;
    let shieldFlash = 0;
    let shakeFrames = 0;
    let attackCooldown = 36;
    let enemyCounterCooldown = 140;

    const particles: PixelParticle32[] = [];
    const projectiles: PixelProjectile32[] = [];
    const bursts: ActiveVfxBurst32[] = [];
    const pops: FloatingPop32[] = [];

    // Ambient floating fireflies / stardust motes in logical 192x102 space
    const motes = Array.from({ length: 20 }).map((_, i) => ({
      x: Math.random() * LOGICAL_W,
      y: 6 + Math.random() * (FLOOR_Y_32 - 14),
      speed: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      size: i % 4 === 0 ? 2 : 1,
    }));

    const spawnParticles = (x: number, y: number, color: string, coreColor: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const spd = 0.5 + Math.random() * 1.6;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 0.35,
          color: i % 3 === 0 ? coreColor : color,
          size: Math.random() > 0.6 ? 2 : 1,
          life: 16 + Math.floor(Math.random() * 16),
          maxLife: 32,
        });
      }
    };

    const spawnVfxBurst = (x: number, y: number, vfxKind: Pixel32VfxKind, size = 28, maxAge = 24) => {
      bursts.push({ x, y, vfxKind, size, age: 0, maxAge });
    };

    const launchClassAttack = (isFinisher = false, finisherDmg = 0, finisherCrit = false) => {
      const { mageClass: mc, classRank: rank, armedSpellSlot: spell } = propsRef.current;
      const pal = getMagePalette64(mc.id);
      const classVfx = getClassVfxKind(mc.id);
      castAnimFrames = 24;

      const isUlt = isFinisher || spell === 'ultimate';
      const isSkyStrike = classVfx === 'lightning';

      if (isSkyStrike) {
        enemyHitFlash = isUlt ? 18 : 12;
        if (isUlt || rank === 3) shakeFrames = isUlt ? 10 : 5;
        spawnVfxBurst(ENEMY_X, ENEMY_FEET_Y - 22, 'lightning', isUlt ? 42 : 34, 24);
        spawnVfxBurst(ENEMY_X, ENEMY_FEET_Y - 14, isUlt ? 'explosion' : 'hit_impact', isUlt ? 34 : 24, 22);
        spawnParticles(ENEMY_X, ENEMY_FEET_Y - 14, pal.magic, pal.magicCore, isUlt ? 18 : 10);
        pops.push({
          x: ENEMY_X - 10 + Math.random() * 12,
          y: 34,
          text: isFinisher
            ? `-${finisherDmg}${finisherCrit ? '!' : ''}`
            : isUlt
              ? 'CRIT!'
              : `-${4 + rank * 2 + Math.floor(Math.random() * 6)}`,
          color: isUlt || finisherCrit ? '#fef08a' : pal.magicCore,
          life: 40,
        });
      } else {
        projectiles.push({
          x: HERO_X + 14,
          y: HERO_FEET_Y - 16,
          vx: classVfx === 'slash' ? 3.8 : 2.9,
          vy: 0,
          vfxKind: classVfx,
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt,
          rank,
          life: 60,
          age: 0,
        });

        // Twin arcane volley for Illusionist, Ultimates, or Ascended Rank III mages
        if (mc.id === 'illusionist' || isUlt || rank === 3) {
          projectiles.push({
            x: HERO_X + 8,
            y: HERO_FEET_Y - 24,
            vx: 3.1,
            vy: 0.22,
            vfxKind: 'magic_orb',
            color: pal.magic,
            coreColor: pal.magicCore,
            isUltimate: isUlt,
            rank,
            life: 60,
            age: 2,
          });
        }

        if (isFinisher) {
          setTimeout(() => {
            pops.push({
              x: ENEMY_X - 14,
              y: 32,
              text: `-${finisherDmg}${finisherCrit ? ' CRIT!' : ''}`,
              color: finisherCrit ? '#fef08a' : '#ff9f8e',
              life: 52,
            });
          }, 260);
        }
      }
    };

    const renderFrame = () => {
      tick += 1;
      const {
        mageClass: mc,
        classRank: rank,
        encounter: enc,
        timerRunning: running,
        timerPaused: paused,
        armedSpellSlot: spell,
        themeMode: mode,
        sceneMode: curScene,
        activeQuestProp: curQuestProp,
      } = propsRef.current;

      const artKind: EnemyArtKind =
        enc.artKind ||
        (enc.tier === 'boss'
          ? 'boss'
          : enc.tier === 'miniboss'
            ? 'miniboss'
            : enc.tier === 'elite'
              ? 'elite'
              : 'monster');
      const enemySpriteId = resolveEnemySpriteId(artKind, enc.id);
      const isFighting = running && !paused;
      const isTravel = curScene === 'travel';

      // Session-completion finisher trigger
      if (finisherTriggerRef.current) {
        const hit = finisherTriggerRef.current;
        finisherTriggerRef.current = null;
        if (isTravel) {
          const pal = getMagePalette64(mc.id);
          castAnimFrames = 24;
          spawnVfxBurst(HERO_X + 28, HERO_FEET_Y - 16, 'explosion', 34, 24);
          spawnParticles(HERO_X + 28, HERO_FEET_Y - 16, pal.magic, '#fef08a', 18);
          pops.push({
            x: HERO_X + 18,
            y: 34,
            text: `-${hit.damage}${hit.isCrit ? ' CRIT!' : ''}`,
            color: hit.isCrit ? '#fef08a' : '#ff9f8e',
            life: 52,
          });
        } else {
          launchClassAttack(true, hit.damage, hit.isCrit);
        }
      }

      // Travel quest loot celebration burst (PixelForge coin_spin + sparkle!)
      if (lootTriggerRef.current) {
        const loot = lootTriggerRef.current;
        lootTriggerRef.current = null;
        castAnimFrames = 20;
        const bx = isTravel ? 136 : HERO_X + 22;
        const by = FLOOR_Y_32 - 18;
        spawnVfxBurst(bx, by, 'coin_spin', 26, 28);
        spawnVfxBurst(bx, by - 4, 'sparkle', 34, 26);
        spawnParticles(bx, by, loot.color, '#fef08a', 16);
        pops.push({
          x: isTravel ? 96 : HERO_X + 6,
          y: 34,
          text: loot.text,
          color: loot.color,
          life: 56,
        });
      }

      // Live combat cadence while Pomodoro timer runs in Battle mode
      if (isFighting && !isTravel) {
        attackCooldown -= 1;
        if (attackCooldown <= 0) {
          launchClassAttack(false);
          attackCooldown = spell !== 'none' ? 84 : 114;
        }

        enemyCounterCooldown -= 1;
        if (enemyCounterCooldown <= 0) {
          enemyAttackFrames = 24;
          projectiles.push({
            x: ENEMY_X - 14,
            y: ENEMY_FEET_Y - 16,
            vx: -2.5,
            vy: 0,
            vfxKind: artKind === 'dragon' ? 'fire' : 'magic_orb',
            color: '#f43f5e',
            coreColor: '#ffffff',
            fromEnemy: true,
            life: 64,
            age: 0,
          });
          enemyCounterCooldown = 190 + Math.floor(Math.random() * 80);
        }
      }

      if (castAnimFrames > 0) castAnimFrames -= 1;
      if (enemyAttackFrames > 0) enemyAttackFrames -= 1;
      if (enemyHitFlash > 0) enemyHitFlash -= 1;
      if (shieldFlash > 0) shieldFlash -= 1;
      if (shakeFrames > 0) shakeFrames -= 1;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (shakeFrames > 0) {
        const sx = Math.round((Math.random() - 0.5) * 3) * PIXEL_SCALE;
        const sy = Math.round((Math.random() - 0.5) * 2) * PIXEL_SCALE;
        ctx.translate(sx, sy);
      }

      // Advance Travel scroll & prop entrance
      let propParked = false;
      if (isTravel) {
        if (curQuestProp && curQuestProp !== lastQuestProp) {
          lastQuestProp = curQuestProp;
          questPropX = LOGICAL_W + 22;
        } else if (!curQuestProp) {
          lastQuestProp = null;
        }

        propParked = Boolean(curQuestProp && questPropX <= 138);
        if (isFighting && !propParked) {
          scrollX += 0.7;
          if (curQuestProp && questPropX > 138) {
            questPropX = Math.max(138, questPropX - 1.25);
          }
        } else if (!running) {
          scrollX += 0.14;
        } else if (curQuestProp && questPropX > 138) {
          questPropX = Math.max(138, questPropX - 1.25);
        }
      }

      // 1. 32-Bit Bayer-Dithered Sky + Parallax Silhouettes + PixelForge Seamless Tiled Ground
      const chapterPal = drawSceneBackdrop32(ctx, enc.chapterId, mode, scrollX, tick, isTravel, Boolean(enc.isEndless));

      // Ambient fireflies / stardust motes
      for (const m of motes) {
        m.x -= isTravel && isFighting && !propParked ? m.speed * 2.2 : m.speed * 0.65;
        if (m.x < -2) m.x = LOGICAL_W + 2;
        const my = m.y + Math.sin(tick * 0.05 + m.phase) * 1.6;
        ctx.globalAlpha = 0.35 + 0.38 * Math.sin(tick * 0.08 + m.phase);
        lpx(ctx, m.x, my, m.size, m.size, chapterPal.moteColor);
      }
      ctx.globalAlpha = 1;

      if (isTravel) {
        // 2. Roadside 32x32 PixelForge Prop (active quest with pulsing "!" OR ambient scenic landmark)
        if (curQuestProp) {
          drawTravelProp32(ctx, curQuestProp, questPropX, FLOOR_Y_32 + 2, tick, true);
        } else {
          const scenicCycle = Math.floor(scrollX / 220);
          const scenicOffset = 210 - (scrollX % 220);
          if (scenicOffset > -20 && scenicOffset < LOGICAL_W + 20) {
            const scenicKinds: TravelPropKind[] = [
              'shrine',
              'campfire_npc',
              'fountain',
              'archive',
              'obelisk',
              'fairy_tree',
              'chest',
              'anvil',
            ];
            const scenicProp = scenicKinds[scenicCycle % scenicKinds.length];
            drawTravelProp32(ctx, scenicProp, scenicOffset, FLOOR_Y_32 + 2, tick, false);
          }
        }

        // 3. 32-Bit Walking / Idle / Casting Hero Sprite Sheet
        const heroAction: 'idle' | 'walk' | 'cast' =
          castAnimFrames > 0 ? 'cast' : isFighting && !propParked ? 'walk' : 'idle';
        if (heroAction === 'walk' && tick % 14 === 0) {
          const pal = getMagePalette64(mc.id);
          particles.push({
            x: HERO_X - 4,
            y: HERO_FEET_Y - 2,
            vx: -0.6 - Math.random() * 0.35,
            vy: -0.25 - Math.random() * 0.25,
            color: pal.magicCore,
            size: 1,
            life: 14,
            maxLife: 14,
          });
        }
        drawHero32(ctx, HERO_X, HERO_FEET_Y, mc.id, rank, heroAction, tick, spell);
      } else {
        // Battle Mode: Hero (Left) vs Animated Enemy / 48x48 Dragon (Right)
        const heroAction: 'idle' | 'cast' = castAnimFrames > 0 ? 'cast' : 'idle';
        const enemyAction: 'idle' | 'attack' | 'hurt' =
          enemyHitFlash > 0 ? 'hurt' : enemyAttackFrames > 0 ? 'attack' : 'idle';

        drawHero32(ctx, HERO_X, HERO_FEET_Y, mc.id, rank, heroAction, tick, spell);
        drawEnemy32(ctx, ENEMY_X, ENEMY_FEET_Y, enemySpriteId, enemyAction, enemyHitFlash, tick);

        // Crisp 32-bit pixel Focus Barrier Shield flash
        if (shieldFlash > 0) {
          drawVfxFrame32(ctx, 'heal_aura', HERO_X + 10, HERO_FEET_Y - 14, Math.floor((16 - shieldFlash) / 2), 28, 0.9);
          lpx(ctx, HERO_X + 16, HERO_FEET_Y - 26, 2, 22, '#fbbf24');
          lpx(ctx, HERO_X + 17, HERO_FEET_Y - 24, 1, 18, '#fef9c3');
        }
      }

      // 4. Update & Draw PixelForge Animated VFX Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= 1;
        p.age += 1;
        p.x += p.vx;
        p.y += p.vy;

        // Crisp pixel trail
        if (tick % 2 === 0) {
          particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            color: p.color,
            size: p.isUltimate ? 2 : 1,
            life: 10,
            maxLife: 10,
          });
        }

        const sz = p.isUltimate ? 28 : p.rank === 3 ? 24 : 20;
        drawVfxFrame32(ctx, p.vfxKind, p.x, p.y, Math.floor(p.age / 2) % 8, sz, 1);

        // Collision check
        if (p.fromEnemy && p.x <= HERO_X + 16) {
          shieldFlash = 16;
          spawnVfxBurst(HERO_X + 16, p.y, 'sparkle', 22, 18);
          spawnParticles(HERO_X + 16, p.y, '#fbbf24', '#ffffff', 8);
          pops.push({ x: HERO_X + 2, y: HERO_FEET_Y - 34, text: 'GUARD', color: '#fef08a', life: 32 });
          projectiles.splice(i, 1);
        } else if (!p.fromEnemy && p.x >= ENEMY_X - 12) {
          enemyHitFlash = p.isUltimate ? 16 : 10;
          if (p.isUltimate) shakeFrames = 8;
          spawnVfxBurst(ENEMY_X - 4, p.y, p.isUltimate ? 'explosion' : 'hit_impact', p.isUltimate ? 34 : 24, 22);
          spawnParticles(ENEMY_X - 4, p.y, p.color, p.coreColor, p.isUltimate ? 16 : 10);
          pops.push({
            x: ENEMY_X - 12 + Math.random() * 14,
            y: 36 + Math.random() * 8,
            text: p.isUltimate ? 'SPELL!' : `-${4 + (p.rank || 1) * 2 + Math.floor(Math.random() * 6)}`,
            color: p.isUltimate ? '#fef08a' : p.coreColor,
            life: 36,
          });
          projectiles.splice(i, 1);
        } else if (p.life <= 0) {
          projectiles.splice(i, 1);
        }
      }

      // 5. Update & Draw Active PixelForge Animated VFX Bursts (hits, explosions, loot coins)
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const frameIdx = Math.min(7, Math.floor((b.age / b.maxAge) * 8));
        drawVfxFrame32(ctx, b.vfxKind, b.x, b.y, frameIdx, b.size, 1);
        b.age += 1;
        if (b.age >= b.maxAge) bursts.splice(i, 1);
      }

      // 6. Update & Draw Crisp 32-Bit Pixel Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        lpx(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
        if (pt.life <= 0) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // 7. Crisp Floating Damage & Loot Numbers (drawn at 2x physical scale for legibility)
      ctx.font = 'bold 13px monospace';
      for (let i = pops.length - 1; i >= 0; i--) {
        const pop = pops[i];
        pop.y -= 0.36;
        pop.life -= 1;
        const pxX = Math.round(pop.x * PIXEL_SCALE);
        const pxY = Math.round(pop.y * PIXEL_SCALE);
        ctx.globalAlpha = Math.min(1, pop.life / 16);
        ctx.fillStyle = '#09070f';
        ctx.fillText(pop.text, pxX + 2, pxY + 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pxX, pxY);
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
      {/* Top HUD bar inside 32-Bit Pixel Arena */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          padding: '7px 10px',
          background: 'var(--hud-bg)',
          borderBottom: '1px solid var(--divider-color)',
          fontSize: 11,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flex: '1 1 auto' }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: mageClass.accent, flexShrink: 0 }} />
          <span style={{ fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {heroName}
          </span>
          {classRank > 1 && (
            <span
              style={{
                fontSize: 9,
                fontWeight: 800,
                padding: '1px 5px',
                borderRadius: 999,
                flexShrink: 0,
                background: 'var(--chip-gold-bg)',
                border: '1px solid var(--chip-gold-border)',
                color: 'var(--chip-gold-text)',
              }}
            >
              {classRank === 3 ? 'III' : 'II'}
            </span>
          )}
        </div>

        {onChangeSceneMode ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              padding: 2,
              borderRadius: 999,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-gold)',
              flexShrink: 0,
            }}
          >
            <button
              id="sceneModeTravelBtn"
              onClick={() => onChangeSceneMode('travel')}
              style={{
                padding: '2px 7px',
                borderRadius: 999,
                fontSize: 9.5,
                fontWeight: 800,
                background: sceneMode === 'travel' ? 'var(--chip-gold-active-bg)' : 'transparent',
                color: sceneMode === 'travel' ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
              }}
            >
              {tx(lang, 'เดินทาง', 'Travel')}
            </button>
            <button
              id="sceneModeBattleBtn"
              onClick={() => onChangeSceneMode('battle')}
              style={{
                padding: '2px 7px',
                borderRadius: 999,
                fontSize: 9.5,
                fontWeight: 800,
                background: sceneMode === 'battle' ? 'var(--chip-gold-active-bg)' : 'transparent',
                color: sceneMode === 'battle' ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
              }}
            >
              {tx(lang, 'ต่อสู้', 'Battle')}
            </button>
          </div>
        ) : (
          <span
            style={{
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: '0.09em',
              padding: '2px 7px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              background: timerRunning && !timerPaused ? 'var(--chip-gold-bg)' : 'var(--chip-muted-bg)',
              color: timerRunning && !timerPaused ? 'var(--chip-gold-text)' : 'var(--text-muted)',
            }}
          >
            {timerRunning ? (timerPaused ? 'PAUSED' : 'BATTLE LIVE') : '32-BIT ARENA'}
          </span>
        )}

        <div style={{ textAlign: 'right', minWidth: 0, flex: '1 1 auto', maxWidth: '34%' }}>
          {sceneMode === 'travel' ? (
            <div
              className="tabular-nums"
              style={{
                fontWeight: 800,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: activeQuestProp ? 'var(--text-gold-accent)' : 'var(--text-emerald-accent)',
              }}
            >
              {activeQuestProp
                ? tx(lang, '✦ พบเควส!', '✦ Quest!')
                : timerRunning
                  ? `${sessionDistanceM}m`
                  : tx(lang, `บทที่ ${encounter.chapterRoman}`, `Ch. ${encounter.chapterRoman}`)}
            </div>
          ) : (
            <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-crimson-accent)' }}>
              {localizeEncounter(encounter, lang).name}
            </div>
          )}
        </div>
      </div>

      {/* Crisp 32-Bit PixelForge Sprite Canvas (192x102 logical integer-scaled 2x) */}
      <canvas
        ref={canvasRef}
        id="pixelBattleCanvas"
        width={CANVAS_W_32}
        height={CANVAS_H_32}
        style={{
          width: '100%',
          height: 'auto',
          aspectRatio: `${CANVAS_W_32} / ${CANVAS_H_32}`,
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 10, marginBottom: 4 }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {sceneMode === 'travel'
              ? `${tx(lang, 'เป้าหมาย', 'Target')}: ${localizeEncounter(encounter, lang).name}`
              : encounter.subtitle}
          </span>
          <span className="tabular-nums" style={{ color: 'var(--text-crimson-accent)', fontWeight: 700, flexShrink: 0 }}>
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
