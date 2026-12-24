import React, { useEffect, useRef } from 'react';
import { localizeEncounter } from '../i18n/translations';
import type { AppLanguage, ClassRank, EnemyArtKind, FlatEncounter, MageClass, SpellSlot, ThemeMode } from '../types/game';
import {
  CANVAS_H,
  CANVAS_W,
  drawPixelBackdrop64,
  drawPixelEnemy64,
  drawPixelMage64,
  FLOOR_Y,
  getEnemyPalette64,
  getMagePalette64,
  px,
} from './pixelSprites64';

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
  kind: 'orb' | 'bolt' | 'lance' | 'potion' | 'owl' | 'wisp' | 'enemy_spark';
  color: string;
  coreColor: string;
  fromEnemy?: boolean;
  isUltimate?: boolean;
  rank?: ClassRank;
  life: number;
}

interface FloatingPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const HERO_X = 84;
const HERO_Y = 124;
const ENEMY_X = 286;
const ENEMY_Y = 118;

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
  lastHitEffect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ mageClass, classRank, encounter, timerRunning, timerPaused, armedSpellSlot, themeMode });
  propsRef.current = { mageClass, classRank, encounter, timerRunning, timerPaused, armedSpellSlot, themeMode };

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

    // Ambient floating dust/fireflies/embers across the 384x204 arena
    const motes = Array.from({ length: 24 }).map((_, i) => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * (FLOOR_Y - 12),
      speed: 0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      size: i % 3 === 0 ? 3 : 2,
    }));

    const spawnBurst = (x: number, y: number, color: string, coreColor: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const spd = 1.0 + Math.random() * 3.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 0.7,
          color: i % 3 === 0 ? coreColor : color,
          size: Math.random() > 0.55 ? 4 : 2,
          life: 20 + Math.floor(Math.random() * 18),
          maxLife: 38,
        });
      }
    };

    const launchClassAttack = (isFinisher = false, finisherDmg = 0, finisherCrit = false) => {
      const { mageClass: mc, classRank: rank, armedSpellSlot: spell } = propsRef.current;
      const pal = getMagePalette64(mc.id);
      castAnimFrames = 24;

      const isUlt = isFinisher || spell === 'ultimate';
      const kind: PixelProjectile['kind'] =
        mc.id === 'stormcaller' || mc.id === 'paladin_sage' || mc.id === 'astromancer' || mc.id === 'geomancer'
          ? 'bolt'
          : mc.id === 'cryomancer' ||
              mc.id === 'bloodmage' ||
              mc.id === 'spellblade' ||
              mc.id === 'hydromancer' ||
              mc.id === 'dragonmage'
            ? 'lance'
            : mc.id === 'alchemist'
              ? 'potion'
              : mc.id === 'summoner'
                ? 'owl'
                : mc.id === 'necromancer' || mc.id === 'voidweaver' || mc.id === 'druid' || mc.id === 'arcanebard'
                  ? 'wisp'
                  : 'orb';

      if (kind === 'bolt') {
        // Sky-strike lightning / radiant solar pillar directly on enemy!
        enemyHitFlash = isUlt ? 18 : 11;
        if (isUlt || rank === 3) shakeFrames = isUlt ? 11 : 5;
        spawnBurst(ENEMY_X, ENEMY_Y - 2, pal.magic, pal.magicCore, isUlt ? 28 : 16);
        projectiles.push({
          x: ENEMY_X,
          y: 12,
          vx: 0,
          vy: 0,
          kind: 'bolt',
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt,
          rank,
          life: 16,
        });
        pops.push({
          x: ENEMY_X - 18 + Math.random() * 24,
          y: 72,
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
          x: HERO_X + 28,
          y: kind === 'potion' ? HERO_Y - 2 : HERO_Y + 2,
          vx: kind === 'lance' ? 7.4 : 5.8,
          vy: kind === 'potion' ? -2.9 : 0,
          kind,
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt,
          rank,
          life: 64,
        });

        // Twin cast for Illusionist, Ultimates, or Ascended Rank III mages!
        if (mc.id === 'illusionist' || isUlt || rank === 3) {
          projectiles.push({
            x: HERO_X + 16,
            y: HERO_Y - 16,
            vx: 6.2,
            vy: 0.45,
            kind: 'orb',
            color: pal.magic,
            coreColor: pal.magicCore,
            isUltimate: isUlt,
            rank,
            life: 64,
          });
        }

        if (isFinisher) {
          setTimeout(() => {
            pops.push({
              x: ENEMY_X - 24,
              y: 66,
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
      } = propsRef.current;

      const artKind: EnemyArtKind =
        enc.artKind ||
        (enc.tier === 'boss' ? 'boss' : enc.tier === 'miniboss' ? 'miniboss' : enc.tier === 'elite' ? 'elite' : 'monster');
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
          attackCooldown = spell !== 'none' ? 84 : 114;
        }

        enemyCounterCooldown -= 1;
        if (enemyCounterCooldown <= 0) {
          const ep = getEnemyPalette64(enc.chapterId, artKind);
          projectiles.push({
            x: ENEMY_X - 26,
            y: ENEMY_Y,
            vx: -5.0,
            vy: 0,
            kind: 'enemy_spark',
            color: ep.eye,
            coreColor: '#ffffff',
            fromEnemy: true,
            life: 64,
          });
          enemyCounterCooldown = 190 + Math.floor(Math.random() * 80);
        }
      }

      if (castAnimFrames > 0) castAnimFrames -= 1;
      if (enemyHitFlash > 0) enemyHitFlash -= 1;
      if (shieldFlash > 0) shieldFlash -= 1;
      if (shakeFrames > 0) shakeFrames -= 1;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (shakeFrames > 0) {
        const sx = (Math.random() - 0.5) * 6;
        const sy = (Math.random() - 0.5) * 4;
        ctx.translate(Math.round(sx), Math.round(sy));
      }

      // 1. Layered 64px Chapter Backdrop (sky, castle, moon/clouds, floor tiles)
      drawPixelBackdrop64(ctx, enc.chapterId, mode === 'dark', tick, motes);

      // 2. Draw 64px Evolved Hero Mage (Left) & 64px-78px Enemy (Right)
      drawPixelMage64(ctx, HERO_X, HERO_Y, mc.id, rank, castAnimFrames, tick, spell);
      drawPixelEnemy64(ctx, ENEMY_X, ENEMY_Y, artKind, enc.chapterId, enemyHitFlash, tick);

      // Focus Barrier Shield flash when blocking enemy counter-spark
      if (shieldFlash > 0) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(HERO_X + 18, HERO_Y + 6, 26, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 3. Update & Draw 64px Magic Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= 1;

        if (p.kind === 'bolt') {
          // Multi-segment jagged Lightning / Radiant Solar Pillar
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.isUltimate ? 9 : p.rank === 3 ? 7 : 5;
          ctx.beginPath();
          ctx.moveTo(p.x, 4);
          ctx.lineTo(p.x - 10, 44);
          ctx.lineTo(p.x + 8, 82);
          ctx.lineTo(p.x - 4, 124);
          ctx.stroke();

          ctx.strokeStyle = p.coreColor;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          if (p.life <= 0) projectiles.splice(i, 1);
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'potion') p.vy += 0.16;
        if (p.kind === 'wisp') p.y += Math.sin(tick * 0.32 + i) * 1.3;

        // Glowing pixel trail
        if (tick % 2 === 0) {
          particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 0.6,
            vy: (Math.random() - 0.5) * 0.6,
            color: p.color,
            size: p.isUltimate ? 3 : 2,
            life: 12,
            maxLife: 12,
          });
        }

        // Render detailed 64px projectile sprite
        if (p.kind === 'lance') {
          px(ctx, p.x - 12, p.y - 3, 22, 6, p.color);
          px(ctx, p.x - 8, p.y - 1, 16, 2, p.coreColor);
          px(ctx, p.x + 8, p.y - 2, 4, 4, '#ffffff');
        } else if (p.kind === 'owl') {
          px(ctx, p.x - 7, p.y - 5, 14, 10, '#fffbeb');
          px(ctx, p.x - 5, p.y - 3, 10, 6, p.coreColor);
          px(ctx, p.x + 5, p.y - 2, 4, 4, p.color);
        } else if (p.kind === 'potion') {
          px(ctx, p.x - 5, p.y - 5, 10, 10, '#e2e8f0');
          px(ctx, p.x - 3, p.y - 1, 6, 5, p.color);
          px(ctx, p.x - 2, p.y - 8, 4, 3, '#cbd5e1');
        } else {
          const sz = p.isUltimate ? 13 : p.rank === 3 ? 11 : 9;
          px(ctx, p.x - sz / 2, p.y - sz / 2, sz, sz, p.color);
          px(ctx, p.x - sz / 4, p.y - sz / 4, sz / 2, sz / 2, p.coreColor);
        }

        // Collision check
        if (p.fromEnemy && p.x <= HERO_X + 34) {
          shieldFlash = 16;
          spawnBurst(HERO_X + 34, p.y, '#fbbf24', '#ffffff', 12);
          pops.push({ x: HERO_X + 8, y: HERO_Y - 26, text: 'GUARD', color: '#fef08a', life: 32 });
          projectiles.splice(i, 1);
        } else if (!p.fromEnemy && p.x >= ENEMY_X - 24) {
          enemyHitFlash = p.isUltimate ? 16 : 10;
          if (p.isUltimate) shakeFrames = 9;
          spawnBurst(ENEMY_X - 10, p.y, p.color, p.coreColor, p.isUltimate ? 24 : 14);
          pops.push({
            x: ENEMY_X - 20 + Math.random() * 24,
            y: 78 + Math.random() * 14,
            text: p.isUltimate ? 'SPELL!' : `-${4 + (p.rank || 1) * 2 + Math.floor(Math.random() * 6)}`,
            color: p.isUltimate ? '#fef08a' : p.coreColor,
            life: 36,
          });
          projectiles.splice(i, 1);
        } else if (p.life <= 0) {
          projectiles.splice(i, 1);
        }
      }

      // 4. Update & Draw Particles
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

      // 5. Crisp Pixel Floating Damage Numbers
      ctx.font = 'bold 13px monospace';
      for (let i = pops.length - 1; i >= 0; i--) {
        const pop = pops[i];
        pop.y -= 0.7;
        pop.life -= 1;
        ctx.globalAlpha = Math.min(1, pop.life / 16);
        ctx.fillStyle = '#09070f';
        ctx.fillText(pop.text, Math.round(pop.x) + 2, Math.round(pop.y) + 2);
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
      {/* Top HUD bar inside 64px Pixel Arena */}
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
          {timerRunning ? (timerPaused ? 'PAUSED' : 'BATTLE LIVE') : '64PX ARENA'}
        </span>

        <div style={{ textAlign: 'right', minWidth: 0, flex: '1 1 auto', maxWidth: '38%' }}>
          <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-crimson-accent)' }}>
            {localizeEncounter(encounter, lang).name}
          </div>
        </div>
      </div>

      {/* Crisp 64-Pixel HD Pixel-Art Canvas */}
      <canvas
        ref={canvasRef}
        id="pixelBattleCanvas"
        width={CANVAS_W}
        height={CANVAS_H}
        style={{
          width: '100%',
          height: 'auto',
          aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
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
