import React, { useEffect, useRef, useState } from 'react';
import { localizeEncounter, tx } from '../i18n/translations';
import {
  getClassVfxKind,
  preloadCorePixel32Assets,
  resolveEnemySpriteId,
  type Pixel32EnemySpriteId,
  type Pixel32VfxKind,
} from '../services/pixel32Assets';
import type {
  AppLanguage,
  ClassRank,
  EnemyArtKind,
  FlatEncounter,
  MageClass,
  SpellSlot,
  ThemeMode,
  TravelPropKind,
} from '../types/game';
import {
  CANVAS_H_32,
  CANVAS_W_32,
  drawEnemy32,
  drawHero32,
  drawMiniHealthBar32,
  drawSceneBackdrop32,
  drawTravelProp32,
  drawVfxFrame32,
  drawVillageScene32,
  FLOOR_Y_32,
  LOGICAL_W,
  lpx,
  PIXEL_SCALE,
} from './pixelRenderer32';
import { getMagePalette64 } from './pixelSprites64';

export interface RoadsideRewardEvent {
  xp: number;
  shards: number;
  bossChipDmg: number;
  monsterNameTh: string;
  monsterNameEn: string;
  won: boolean;
}

interface PixelBattleCanvasProps {
  mageClass: MageClass;
  classRank: ClassRank;
  heroLevel: number;
  heroAttackPower: number;
  encounter: FlatEncounter;
  heroName: string;
  currentBossDamage: number;
  timerRunning: boolean;
  timerPaused: boolean;
  isBreak?: boolean;
  armedSpellSlot: SpellSlot;
  themeMode: ThemeMode;
  lang?: AppLanguage;
  activeQuestProp?: TravelPropKind | null;
  travelLootEffect?: { text: string; color: string; key: number } | null;
  sessionDistanceM?: number;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
  onRoadsideReward?: (reward: RoadsideRewardEvent) => void;
}

type AdventurePhase = 'town_idle' | 'town_depart' | 'travel' | 'village_stop' | 'skirmish' | 'inn_rest';

interface WanderingMonsterDef {
  spriteId: Pixel32EnemySpriteId;
  thName: string;
  enName: string;
  hpMult: number;
  atkMult: number;
  xpBase: number;
  shardBase: number;
}

const WANDERING_POOL: WanderingMonsterDef[] = [
  { spriteId: 'monster_slime', thName: 'สไลม์เวทย์', enName: 'Arcane Slime', hpMult: 0.78, atkMult: 0.75, xpBase: 4, shardBase: 3 },
  { spriteId: 'monster_goblin', thName: 'ก็อบลินพเนจร', enName: 'Road Goblin', hpMult: 0.92, atkMult: 0.95, xpBase: 5, shardBase: 4 },
  { spriteId: 'elite_skeleton', thName: 'โครงกระดูกรูน', enName: 'Rune Skeleton', hpMult: 1.12, atkMult: 1.15, xpBase: 7, shardBase: 5 },
  { spriteId: 'miniboss_knight', thName: 'อัศวินทมิฬ', enName: 'Dread Knight', hpMult: 1.32, atkMult: 1.38, xpBase: 9, shardBase: 7 },
  { spriteId: 'boss_lich', thName: 'จอมเวทย์ลีช', enName: 'Shadow Lich', hpMult: 1.45, atkMult: 1.48, xpBase: 11, shardBase: 9 },
];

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
  damage: number;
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

interface HudSnapshot {
  phase: AdventurePhase;
  heroHp: number;
  heroMaxHp: number;
  monsterNameTh: string;
  monsterNameEn: string;
  skirmishWins: number;
  innVisits: number;
  logTh: string;
  logEn: string;
}

// Logical 192x102 coordinates
const HERO_X = 44;
const HERO_FEET_Y = FLOOR_Y_32 + 2;
const ENEMY_X = 144;
const ENEMY_FEET_Y = FLOOR_Y_32 + 2;

export const PixelBattleCanvas: React.FC<PixelBattleCanvasProps> = ({
  mageClass,
  classRank,
  heroLevel,
  heroAttackPower,
  encounter,
  heroName,
  currentBossDamage,
  timerRunning,
  timerPaused,
  isBreak = false,
  armedSpellSlot,
  themeMode,
  lang = 'th',
  activeQuestProp = null,
  travelLootEffect = null,
  sessionDistanceM = 0,
  lastHitEffect,
  onRoadsideReward,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialMaxHp = 100 + heroLevel * 16 + (classRank - 1) * 25;

  const [hud, setHud] = useState<HudSnapshot>({
    phase: isBreak ? 'inn_rest' : 'town_idle',
    heroHp: initialMaxHp,
    heroMaxHp: initialMaxHp,
    monsterNameTh: '',
    monsterNameEn: '',
    skirmishWins: 0,
    innVisits: 0,
    logTh: isBreak ? '🛏️ พักผ่อนในโรงแรมหมู่บ้าน ฟื้นฟู HP & Mana...' : '🏡 พร้อมออกเดินทางจากหมู่บ้านเมื่อเริ่มโฟกัส',
    logEn: isBreak ? '🛏️ Resting at the Village Inn, restoring HP & Mana...' : '🏡 Ready to depart the village when Focus begins',
  });

  const propsRef = useRef({
    mageClass,
    classRank,
    heroLevel,
    heroAttackPower,
    encounter,
    timerRunning,
    timerPaused,
    isBreak,
    armedSpellSlot,
    themeMode,
    activeQuestProp,
    onRoadsideReward,
  });
  propsRef.current = {
    mageClass,
    classRank,
    heroLevel,
    heroAttackPower,
    encounter,
    timerRunning,
    timerPaused,
    isBreak,
    armedSpellSlot,
    themeMode,
    activeQuestProp,
    onRoadsideReward,
  };

  // Eagerly preload sprites for the current class, rank, wandering monsters, village buildings, and active prop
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

    // Autonomous Adventure State Machine
    const calcHeroMaxHp = () =>
      100 + propsRef.current.heroLevel * 16 + (propsRef.current.classRank - 1) * 25;

    let phase: AdventurePhase = propsRef.current.isBreak ? 'inn_rest' : 'town_idle';
    let phaseTimer = 0;
    let travelFramesUntilEvent = 340; // ~5.5s first roadside event
    let villageAnchorX = 114;
    let heroHp = calcHeroMaxHp();
    let skirmishWins = 0;
    let innVisits = 0;
    let prevRunning = propsRef.current.timerRunning;
    let prevBreak = propsRef.current.isBreak;

    // Active wandering roadside monster state
    let monsterSpriteId: Pixel32EnemySpriteId = 'monster_slime';
    let monsterNameTh = 'สไลม์เวทย์';
    let monsterNameEn = 'Arcane Slime';
    let monsterX = LOGICAL_W + 24;
    let monsterHp = 50;
    let monsterMaxHp = 50;
    let monsterAtk = 12;
    let monsterXpReward = 5;
    let monsterShardReward = 3;

    // Active quest prop position
    let questPropX = LOGICAL_W + 24;
    let lastQuestProp: TravelPropKind | null = null;

    // Animation counters
    let castAnimFrames = 0;
    let heroHitFlash = 0;
    let enemyAttackFrames = 0;
    let enemyHitFlash = 0;
    let shieldFlash = 0;
    let shakeFrames = 0;
    let attackCooldown = 42;
    let enemyCounterCooldown = 78;

    let latestLogTh = '🏡 พร้อมออกเดินทางจากหมู่บ้านเมื่อเริ่มโฟกัส';
    let latestLogEn = '🏡 Ready to depart the village when Focus begins';

    const particles: PixelParticle32[] = [];
    const projectiles: PixelProjectile32[] = [];
    const bursts: ActiveVfxBurst32[] = [];
    const pops: FloatingPop32[] = [];

    const pushHud = () => {
      const maxHp = calcHeroMaxHp();
      setHud({
        phase,
        heroHp: Math.max(0, Math.min(maxHp, Math.round(heroHp))),
        heroMaxHp: maxHp,
        monsterNameTh,
        monsterNameEn,
        skirmishWins,
        innVisits,
        logTh: latestLogTh,
        logEn: latestLogEn,
      });
    };

    const motes = Array.from({ length: 18 }).map((_, i) => ({
      x: Math.random() * LOGICAL_W,
      y: 6 + Math.random() * (FLOOR_Y_32 - 14),
      speed: 0.08 + Math.random() * 0.15,
      phase: Math.random() * Math.PI * 2,
      size: i % 4 === 0 ? 2 : 1,
    }));

    const spawnParticles = (x: number, y: number, color: string, coreColor: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const spd = 0.5 + Math.random() * 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 0.35,
          color: i % 3 === 0 ? coreColor : color,
          size: Math.random() > 0.6 ? 2 : 1,
          life: 16 + Math.floor(Math.random() * 14),
          maxLife: 30,
        });
      }
    };

    const spawnVfxBurst = (x: number, y: number, vfxKind: Pixel32VfxKind, size = 28, maxAge = 24) => {
      bursts.push({ x, y, vfxKind, size, age: 0, maxAge });
    };

    const pickRoadsideMonster = () => {
      const { encounter: enc, heroLevel: lvl } = propsRef.current;
      // 18% chance to encounter a scouting variant of the stage's boss/dragon on the road!
      if (enc.artKind === 'dragon' && Math.random() < 0.22) {
        monsterSpriteId = 'boss_dragon';
        monsterNameTh = 'มังกรลาดตระเวน';
        monsterNameEn = 'Roaming Wyrm';
        const baseHp = 75 + lvl * 12;
        monsterMaxHp = Math.round(baseHp * 1.35);
        monsterHp = monsterMaxHp;
        monsterAtk = Math.round((13 + lvl * 2.1) * 1.35);
        monsterXpReward = 12 + Math.floor(lvl * 0.8);
        monsterShardReward = 9 + Math.floor(lvl * 0.5);
        return;
      }

      // Weight tougher enemies slightly higher in later chapters so defeats & Inn trips happen naturally!
      const maxIdx = Math.min(WANDERING_POOL.length - 1, Math.max(1, enc.chapterId));
      const pool = WANDERING_POOL.slice(0, maxIdx + 1);
      // Roll with slight excitement for an occasional tough elite/miniboss ambush
      const pick =
        Math.random() < 0.24
          ? pool[pool.length - 1]
          : pool[Math.floor(Math.random() * pool.length)];

      monsterSpriteId = pick.spriteId;
      monsterNameTh = pick.thName;
      monsterNameEn = pick.enName;
      const baseHp = 58 + lvl * 10;
      monsterMaxHp = Math.round(baseHp * pick.hpMult);
      monsterHp = monsterMaxHp;
      monsterAtk = Math.round((12 + lvl * 2.0) * pick.atkMult);
      monsterXpReward = pick.xpBase + Math.floor(lvl * 0.6);
      monsterShardReward = pick.shardBase + Math.floor(lvl * 0.4);
    };

    const enterInnRest = (fromDefeat: boolean) => {
      phase = 'inn_rest';
      phaseTimer = 0;
      villageAnchorX = 114;
      projectiles.length = 0;
      innVisits += 1;
      spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'portal', 34, 24);
      if (fromDefeat) {
        latestLogTh = '💫 พลาดท่ากลางทาง! ถอยกลับเมืองพักโรงแรมฟื้น HP...';
        latestLogEn = '💫 Defeated on the road! Retreating to Village Inn...';
        pops.push({ x: HERO_X - 8, y: HERO_FEET_Y - 34, text: 'INN REST', color: '#bae6fd', life: 54 });
      } else {
        latestLogTh = '🛏️ พักผ่อนในโรงแรมหมู่บ้าน ฟื้นฟูพลังเต็มเปี่ยม';
        latestLogEn = '🛏️ Resting at the Village Inn, recovering full vitality';
      }
      pushHud();
    };

    const launchHeroSkirmishSpell = () => {
      const { mageClass: mc, classRank: rank, heroAttackPower: atk, armedSpellSlot: spell } = propsRef.current;
      const pal = getMagePalette64(mc.id);
      const classVfx = getClassVfxKind(mc.id);
      castAnimFrames = 22;

      const isUlt = spell === 'ultimate';
      const crit = Math.random() < (isUlt ? 0.4 : 0.2 + rank * 0.05);
      const baseDmg = Math.max(12, Math.round(atk * (0.48 + Math.random() * 0.26) * (isUlt ? 1.35 : 1) * (crit ? 1.45 : 1)));

      if (classVfx === 'lightning') {
        enemyHitFlash = 12;
        if (crit) shakeFrames = 5;
        spawnVfxBurst(monsterX, ENEMY_FEET_Y - 22, 'lightning', crit ? 38 : 30, 22);
        spawnVfxBurst(monsterX, ENEMY_FEET_Y - 14, crit ? 'explosion' : 'hit_impact', 26, 20);
        spawnParticles(monsterX, ENEMY_FEET_Y - 14, pal.magic, pal.magicCore, crit ? 14 : 9);
        monsterHp = Math.max(0, monsterHp - baseDmg);
        pops.push({
          x: monsterX - 10 + Math.random() * 8,
          y: 34,
          text: `-${baseDmg}${crit ? '!' : ''}`,
          color: crit ? '#fef08a' : pal.magicCore,
          life: 36,
        });
      } else {
        projectiles.push({
          x: HERO_X + 14,
          y: HERO_FEET_Y - 16,
          vx: classVfx === 'slash' ? 3.8 : 3.0,
          vy: 0,
          vfxKind: classVfx,
          color: pal.magic,
          coreColor: pal.magicCore,
          isUltimate: isUlt || crit,
          damage: baseDmg,
          life: 55,
          age: 0,
        });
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
        isBreak: breakNow,
        armedSpellSlot: spell,
        themeMode: mode,
        activeQuestProp: curQuestProp,
        onRoadsideReward: rewardCb,
      } = propsRef.current;

      const isActive = running && !paused && !breakNow;
      const maxHp = calcHeroMaxHp();
      if (heroHp > maxHp) heroHp = maxHp;

      // Handle Break Mode transition seamlessly -> cozy Village Inn Rest!
      if (breakNow && !prevBreak) {
        prevBreak = true;
        enterInnRest(false);
      } else if (!breakNow && prevBreak) {
        prevBreak = false;
        heroHp = maxHp;
        phase = running ? 'town_depart' : 'town_idle';
        phaseTimer = 0;
        villageAnchorX = 114;
        latestLogTh = '🏡 พักเสร็จแล้ว! พร้อมออกเดินทางจากหมู่บ้าน';
        latestLogEn = '🏡 Rested! Ready to leave the village';
        pushHud();
      }

      // Handle Focus Start -> depart from town!
      if (running && !prevRunning && !breakNow) {
        prevRunning = true;
        if (phase === 'town_idle') {
          phase = 'town_depart';
          phaseTimer = 0;
          villageAnchorX = 114;
          latestLogTh = '🚪 ออกจากหมู่บ้าน มุ่งหน้าสู่เส้นทางผจญภัย!';
          latestLogEn = '🚪 Departing the village onto the adventure road!';
          pushHud();
        }
      } else if (!running && prevRunning) {
        prevRunning = false;
        if (!breakNow) {
          phase = 'town_idle';
          villageAnchorX = 114;
          projectiles.length = 0;
          latestLogTh = '🏡 กลับมารอหน้าหมู่บ้าน พร้อมออกลุยรอบถัดไป';
          latestLogEn = '🏡 Back at the village gate, ready for the next session';
          pushHud();
        }
      }

      // Session-completion Grand Boss Finisher celebration!
      if (finisherTriggerRef.current) {
        const hit = finisherTriggerRef.current;
        finisherTriggerRef.current = null;
        castAnimFrames = 26;
        shakeFrames = 9;
        spawnVfxBurst(HERO_X + 34, HERO_FEET_Y - 16, 'explosion', 38, 26);
        spawnVfxBurst(HERO_X + 46, HERO_FEET_Y - 22, 'sparkle', 34, 26);
        pops.push({
          x: HERO_X + 16,
          y: 30,
          text: `BOSS -${hit.damage}${hit.isCrit ? '!' : ''}`,
          color: hit.isCrit ? '#fef08a' : '#ff9f8e',
          life: 58,
        });
        latestLogTh = `💥 ปิดฉากโฟกัส! โจมตีบอสประจำด่าน -${hit.damage} DMG!`;
        latestLogEn = `💥 Focus Finisher! Struck Stage Boss for -${hit.damage} DMG!`;
        pushHud();
      }

      // Travel quest loot celebration burst
      if (lootTriggerRef.current) {
        const loot = lootTriggerRef.current;
        lootTriggerRef.current = null;
        castAnimFrames = 20;
        const bx = 136;
        const by = FLOOR_Y_32 - 18;
        spawnVfxBurst(bx, by, 'coin_spin', 26, 28);
        spawnVfxBurst(bx, by - 4, 'sparkle', 34, 26);
        spawnParticles(bx, by, loot.color, '#fef08a', 14);
        pops.push({ x: 96, y: 34, text: loot.text, color: loot.color, life: 56 });
      }

      if (castAnimFrames > 0) castAnimFrames -= 1;
      if (heroHitFlash > 0) heroHitFlash -= 1;
      if (enemyAttackFrames > 0) enemyAttackFrames -= 1;
      if (enemyHitFlash > 0) enemyHitFlash -= 1;
      if (shieldFlash > 0) shieldFlash -= 1;
      if (shakeFrames > 0) shakeFrames -= 1;

      // Track active quest prop sliding in
      if (curQuestProp && curQuestProp !== lastQuestProp) {
        lastQuestProp = curQuestProp;
        questPropX = LOGICAL_W + 22;
      } else if (!curQuestProp) {
        lastQuestProp = null;
      }

      // ──────────────────────────────────────────────────────────────────
      // AUTONOMOUS ADVENTURE STATE MACHINE UPDATE
      // ──────────────────────────────────────────────────────────────────
      let isScrollingRoad = false;
      let heroAction: 'idle' | 'walk' | 'cast' = castAnimFrames > 0 ? 'cast' : 'idle';

      if (breakNow) {
        phase = 'inn_rest';
        villageAnchorX = 114;
        if (heroHp < maxHp && tick % 8 === 0) {
          heroHp = Math.min(maxHp, heroHp + Math.max(2, Math.ceil(maxHp * 0.04)));
          if (tick % 32 === 0) pushHud();
        }
      } else if (phase === 'town_idle') {
        villageAnchorX = 114;
        if (heroHp < maxHp && tick % 12 === 0) {
          heroHp = Math.min(maxHp, heroHp + 2);
          if (tick % 36 === 0) pushHud();
        }
      } else if (phase === 'town_depart') {
        if (isActive) {
          phaseTimer += 1;
          isScrollingRoad = true;
          heroAction = castAnimFrames > 0 ? 'cast' : 'walk';
          scrollX += 0.72;
          villageAnchorX -= 0.95;
          if (villageAnchorX < -76 || phaseTimer > 190) {
            phase = 'travel';
            phaseTimer = 0;
            travelFramesUntilEvent = 280 + Math.floor(Math.random() * 200);
            latestLogTh = '🥾 กำลังเดินทางสำรวจเส้นทาง...';
            latestLogEn = '🥾 Exploring the wild road ahead...';
            pushHud();
          }
        }
      } else if (phase === 'travel') {
        const questParked = Boolean(curQuestProp && questPropX <= 138);
        if (isActive && !questParked) {
          isScrollingRoad = true;
          heroAction = castAnimFrames > 0 ? 'cast' : 'walk';
          scrollX += 0.75;
          if (curQuestProp && questPropX > 138) {
            questPropX = Math.max(138, questPropX - 1.3);
          }

          // Count down to next roadside encounter (only when no quest pop-up is waiting)
          if (!curQuestProp) {
            travelFramesUntilEvent -= 1;
            if (travelFramesUntilEvent <= 0) {
              const needHeal = heroHp <= maxHp * 0.38;
              if (needHeal || Math.random() < 0.24) {
                // Enter a cozy roadside Village Stop!
                phase = 'village_stop';
                phaseTimer = 0;
                villageAnchorX = LOGICAL_W + 64;
                latestLogTh = '🏡 เจอหมู่บ้านข้างทาง! กำลังแวะพักเติมพลัง...';
                latestLogEn = '🏡 Spotted a roadside village! Stopping to rest...';
                pushHud();
              } else {
                // Roadside Monster Skirmish!
                pickRoadsideMonster();
                phase = 'skirmish';
                phaseTimer = 0;
                monsterX = LOGICAL_W + 22;
                attackCooldown = 36;
                enemyCounterCooldown = 68;
                latestLogTh = `⚔️ เจอ${monsterNameTh}กลางทาง! เข้าปะทะทันที`;
                latestLogEn = `⚔️ Ambush! Fighting ${monsterNameEn} on the road`;
                pushHud();
              }
            }
          }
        } else if (curQuestProp && questPropX > 138) {
          questPropX = Math.max(138, questPropX - 1.3);
        }
      } else if (phase === 'village_stop') {
        if (isActive) {
          if (villageAnchorX > 118) {
            // Walk up to the roadside village
            isScrollingRoad = true;
            heroAction = 'walk';
            scrollX += 0.72;
            villageAnchorX = Math.max(118, villageAnchorX - 0.9);
          } else {
            // Brief cozy stop at the Village Inn & Market
            phaseTimer += 1;
            heroAction = 'idle';
            if (phaseTimer === 24) {
              const healAmt = Math.round(maxHp * 0.42);
              heroHp = Math.min(maxHp, heroHp + healAmt);
              innVisits += 1;
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'heal_aura', 34, 28);
              pops.push({ x: HERO_X - 6, y: HERO_FEET_Y - 34, text: `+${healAmt} HP`, color: '#6ee7b7', life: 48 });
              latestLogTh = `🏡 แวะหมู่บ้านข้างทาง ฟื้น +${healAmt} HP พร้อมออกเดินทางต่อ!`;
              latestLogEn = `🏡 Village stop! Restored +${healAmt} HP before heading out`;
              pushHud();
            }
            if (phaseTimer > 195) {
              // Depart village smoothly
              phase = 'town_depart';
              phaseTimer = 0;
              latestLogTh = '🚪 ออกจากหมู่บ้าน มุ่งหน้าต่อ!';
              latestLogEn = '🚪 Leaving the village, back on the trail!';
              pushHud();
            }
          }
        }
      } else if (phase === 'skirmish') {
        if (isActive) {
          if (monsterX > ENEMY_X) {
            // Monster enters from right
            monsterX = Math.max(ENEMY_X, monsterX - 1.6);
            heroAction = 'idle';
          } else {
            // Active real-time 32-bit roadside combat!
            heroAction = castAnimFrames > 0 ? 'cast' : 'idle';

            // Check if wandering monster already defeated
            if (monsterHp <= 0) {
              phaseTimer += 1;
              if (phaseTimer === 1) {
                skirmishWins += 1;
                spawnVfxBurst(monsterX, ENEMY_FEET_Y - 16, 'explosion', 36, 26);
                spawnVfxBurst(monsterX, ENEMY_FEET_Y - 22, 'coin_spin', 26, 28);
                pops.push({
                  x: monsterX - 18,
                  y: 30,
                  text: `+${monsterXpReward}XP +${monsterShardReward}✦`,
                  color: '#fef08a',
                  life: 54,
                });
                latestLogTh = `🏆 ชนะ${monsterNameTh}! ได้รับ +${monsterXpReward} XP · +${monsterShardReward} Shards`;
                latestLogEn = `🏆 Beat ${monsterNameEn}! +${monsterXpReward} XP · +${monsterShardReward} Shards`;
                pushHud();
                if (rewardCb) {
                  rewardCb({
                    xp: monsterXpReward,
                    shards: monsterShardReward,
                    bossChipDmg: Math.max(2, Math.round(monsterXpReward * 0.45)),
                    monsterNameTh,
                    monsterNameEn,
                    won: true,
                  });
                }
              }
              if (phaseTimer > 78) {
                projectiles.length = 0;
                phase = 'travel';
                phaseTimer = 0;
                travelFramesUntilEvent = 300 + Math.floor(Math.random() * 220);
                pushHud();
              }
            } else {
              // Hero auto-casts spells
              attackCooldown -= 1;
              if (attackCooldown <= 0) {
                launchHeroSkirmishSpell();
                attackCooldown = spell !== 'none' ? 56 : 72;
              }

              // Wandering monster attacks back!
              enemyCounterCooldown -= 1;
              if (enemyCounterCooldown <= 0) {
                enemyAttackFrames = 22;
                projectiles.push({
                  x: monsterX - 14,
                  y: ENEMY_FEET_Y - 16,
                  vx: -2.6,
                  vy: 0,
                  vfxKind: monsterSpriteId === 'boss_dragon' ? 'fire' : 'magic_orb',
                  color: '#f43f5e',
                  coreColor: '#ffffff',
                  fromEnemy: true,
                  damage: Math.max(8, Math.round(monsterAtk * (0.85 + Math.random() * 0.35))),
                  life: 60,
                  age: 0,
                });
                enemyCounterCooldown = 84 + Math.floor(Math.random() * 34);
              }
            }
          }
        }
      } else if (phase === 'inn_rest') {
        villageAnchorX = 114;
        heroAction = 'idle';
        if (isActive) {
          phaseTimer += 1;
          // Rapidly refill Hero HP at the Village Inn (~4.5 seconds from 0 -> 100%)
          if (tick % 6 === 0 && heroHp < maxHp) {
            const stepHeal = Math.max(4, Math.ceil(maxHp / 28));
            heroHp = Math.min(maxHp, heroHp + stepHeal);
            if (tick % 24 === 0) {
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'heal_aura', 30, 22);
              pops.push({ x: HERO_X - 4, y: HERO_FEET_Y - 30, text: `+${stepHeal}`, color: '#6ee7b7', life: 28 });
              pushHud();
            }
          }

          if (heroHp >= maxHp && phaseTimer > 210) {
            heroHp = maxHp;
            spawnVfxBurst(HERO_X, HERO_FEET_Y - 16, 'sparkle', 34, 24);
            pops.push({ x: HERO_X - 6, y: HERO_FEET_Y - 34, text: 'FULL HP!', color: '#fef08a', life: 44 });
            phase = 'town_depart';
            phaseTimer = 0;
            latestLogTh = '✨ พักโรงแรมฟื้นพลัง 100% แล้ว! ออกไปตีมอนต่อ!';
            latestLogEn = '✨ Fully rested at the Inn! Heading back out to battle!';
            pushHud();
          }
        }
      }

      // ──────────────────────────────────────────────────────────────────
      // RENDER 32-BIT PIXELFORGE SCENE (192x102 logical -> 384x204)
      // ──────────────────────────────────────────────────────────────────
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (shakeFrames > 0) {
        const sx = Math.round((Math.random() - 0.5) * 3) * PIXEL_SCALE;
        const sy = Math.round((Math.random() - 0.5) * 2) * PIXEL_SCALE;
        ctx.translate(sx, sy);
      }

      const inTownBackdrop = phase === 'town_idle' || phase === 'inn_rest' || phase === 'village_stop' || phase === 'town_depart';
      const chapterPal = drawSceneBackdrop32(
        ctx,
        enc.chapterId,
        mode,
        scrollX,
        tick,
        true,
        Boolean(enc.isEndless)
      );

      // Ambient fireflies / stardust motes
      for (const m of motes) {
        m.x -= isScrollingRoad ? m.speed * 2.2 : m.speed * 0.55;
        if (m.x < -2) m.x = LOGICAL_W + 2;
        const my = m.y + Math.sin(tick * 0.05 + m.phase) * 1.6;
        ctx.globalAlpha = 0.35 + 0.38 * Math.sin(tick * 0.08 + m.phase);
        lpx(ctx, m.x, my, m.size, m.size, chapterPal.moteColor);
      }
      ctx.globalAlpha = 1;

      // Draw Village Inn + Cottage + Signpost when in Town, Departing, Stopping, or Resting at Inn
      if (inTownBackdrop && villageAnchorX > -90 && villageAnchorX < LOGICAL_W + 90) {
        drawVillageScene32(ctx, villageAnchorX, FLOOR_Y_32 + 2, tick, phase === 'inn_rest');
      }

      // Draw Roadside Quest Prop OR Scenic Landmark while on the open road
      if (phase === 'travel') {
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
            drawTravelProp32(ctx, scenicKinds[scenicCycle % scenicKinds.length], scenicOffset, FLOOR_Y_32 + 2, tick, false);
          }
        }
      }

      // Footstep dust particles while marching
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

      // Draw 32-Bit Hero Sprite (with brief red hurt tint if struck!)
      ctx.save();
      if (heroHitFlash > 0 && heroHitFlash % 2 === 0) {
        ctx.filter = 'brightness(1.8) saturate(1.8)';
      }
      drawHero32(ctx, HERO_X, HERO_FEET_Y, mc.id, rank, heroAction, tick, spell);
      ctx.restore();

      // Continuous gentle healing aura during Inn Rest
      if (phase === 'inn_rest') {
        drawVfxFrame32(ctx, 'heal_aura', HERO_X, HERO_FEET_Y - 14, Math.floor(tick / 6) % 8, 30, 0.72);
      }

      // Draw Focus Barrier Shield when blocking a monster attack
      if (shieldFlash > 0) {
        drawVfxFrame32(ctx, 'heal_aura', HERO_X + 10, HERO_FEET_Y - 14, Math.floor((16 - shieldFlash) / 2), 28, 0.9);
        lpx(ctx, HERO_X + 16, HERO_FEET_Y - 26, 2, 22, '#fbbf24');
        lpx(ctx, HERO_X + 17, HERO_FEET_Y - 24, 1, 18, '#fef9c3');
      }

      // Draw Wandering Roadside Monster + Crisp Pixel Mini HP Bar during Skirmish
      if (phase === 'skirmish' && monsterHp > 0) {
        const enemyAction: 'idle' | 'attack' | 'hurt' =
          enemyHitFlash > 0 ? 'hurt' : enemyAttackFrames > 0 ? 'attack' : 'idle';
        drawEnemy32(ctx, monsterX, ENEMY_FEET_Y, monsterSpriteId, enemyAction, enemyHitFlash, tick);
        const barY = monsterSpriteId === 'boss_dragon' ? ENEMY_FEET_Y - 52 : ENEMY_FEET_Y - 36;
        drawMiniHealthBar32(ctx, monsterX, barY, 26, monsterHp / Math.max(1, monsterMaxHp), '#f43f5e');
      }

      // Update & Draw PixelForge Animated VFX Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= 1;
        p.age += 1;
        p.x += p.vx;
        p.y += p.vy;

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

        const sz = p.isUltimate ? 26 : 20;
        drawVfxFrame32(ctx, p.vfxKind, p.x, p.y, Math.floor(p.age / 2) % 8, sz, 1);

        if (p.fromEnemy && p.x <= HERO_X + 14) {
          // 28% Guard block vs 72% real HP damage so hero fights genuinely & visits Inn when low!
          const blocked = Math.random() < 0.28 + (rank - 1) * 0.05;
          if (blocked) {
            shieldFlash = 16;
            spawnVfxBurst(HERO_X + 14, p.y, 'sparkle', 22, 18);
            pops.push({ x: HERO_X + 2, y: HERO_FEET_Y - 34, text: 'GUARD', color: '#fef08a', life: 32 });
          } else {
            heroHitFlash = 12;
            shakeFrames = 4;
            heroHp = Math.max(0, heroHp - p.damage);
            spawnVfxBurst(HERO_X + 4, p.y, 'hit_impact', 22, 18);
            pops.push({ x: HERO_X - 4, y: HERO_FEET_Y - 34, text: `-${p.damage}`, color: '#fb7185', life: 36 });
            if (heroHp <= 0) {
              // Defeated on the road -> retreat to Village Inn to recover and try again!
              projectiles.splice(i, 1);
              enterInnRest(true);
              break;
            } else {
              pushHud();
            }
          }
          projectiles.splice(i, 1);
        } else if (!p.fromEnemy && phase === 'skirmish' && monsterHp > 0 && p.x >= monsterX - 12) {
          enemyHitFlash = p.isUltimate ? 14 : 10;
          if (p.isUltimate) shakeFrames = 6;
          monsterHp = Math.max(0, monsterHp - p.damage);
          spawnVfxBurst(monsterX - 4, p.y, p.isUltimate ? 'explosion' : 'hit_impact', p.isUltimate ? 30 : 22, 20);
          spawnParticles(monsterX - 4, p.y, p.color, p.coreColor, p.isUltimate ? 14 : 9);
          pops.push({
            x: monsterX - 10 + Math.random() * 10,
            y: 36 + Math.random() * 6,
            text: `-${p.damage}${p.isUltimate ? '!' : ''}`,
            color: p.isUltimate ? '#fef08a' : p.coreColor,
            life: 34,
          });
          projectiles.splice(i, 1);
        } else if (p.life <= 0) {
          projectiles.splice(i, 1);
        }
      }

      // Update & Draw Active PixelForge Animated VFX Bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const frameIdx = Math.min(7, Math.floor((b.age / b.maxAge) * 8));
        drawVfxFrame32(ctx, b.vfxKind, b.x, b.y, frameIdx, b.size, 1);
        b.age += 1;
        if (b.age >= b.maxAge) bursts.splice(i, 1);
      }

      // Update & Draw Particles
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

      // Floating Damage & Loot Numbers
      ctx.font = 'bold 12px monospace';
      for (let i = pops.length - 1; i >= 0; i--) {
        const pop = pops[i];
        pop.y -= 0.35;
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
  const heroHpPct = Math.max(0, Math.min(100, Math.round((hud.heroHp / Math.max(1, hud.heroMaxHp)) * 100)));
  const heroHpColor = heroHpPct > 50 ? '#10b981' : heroHpPct > 25 ? '#f59e0b' : '#f43f5e';

  const statusBadge = (() => {
    if (activeQuestProp) {
      return {
        label: tx(lang, '✦ พบเควส!', '✦ Quest!'),
        bg: 'var(--chip-gold-active-bg)',
        color: 'var(--chip-gold-active-text)',
      };
    }
    if (isBreak || hud.phase === 'inn_rest') {
      return {
        label: tx(lang, '🛏️ พักโรงแรม', '🛏️ Inn Rest'),
        bg: 'var(--chip-sky-bg, rgba(56, 189, 248, 0.16))',
        color: 'var(--text-sky-accent, #38bdf8)',
      };
    }
    if (timerPaused) {
      return {
        label: tx(lang, '⏸ พักชั่วคราว', '⏸ Paused'),
        bg: 'var(--chip-muted-bg)',
        color: 'var(--text-muted)',
      };
    }
    switch (hud.phase) {
      case 'skirmish':
        return {
          label: tx(lang, `⚔️ ปะทะ ${hud.monsterNameTh}`, `⚔️ vs ${hud.monsterNameEn}`),
          bg: 'rgba(244, 63, 94, 0.16)',
          color: 'var(--text-crimson-accent)',
        };
      case 'village_stop':
        return {
          label: tx(lang, '🏡 แวะหมู่บ้าน', '🏡 Village Stop'),
          bg: 'var(--chip-emerald-bg)',
          color: 'var(--chip-emerald-text)',
        };
      case 'town_depart':
        return {
          label: tx(lang, '🚪 ออกจากเมือง', '🚪 Leaving Town'),
          bg: 'var(--chip-gold-bg)',
          color: 'var(--chip-gold-text)',
        };
      case 'travel':
        return {
          label: tx(lang, `🥾 เดินทาง · ${sessionDistanceM}m`, `🥾 Road · ${sessionDistanceM}m`),
          bg: 'var(--chip-emerald-bg)',
          color: 'var(--chip-emerald-text)',
        };
      default:
        return {
          label: tx(lang, '🏡 หน้าหมู่บ้าน', '🏡 Village Gate'),
          bg: 'var(--chip-muted-bg)',
          color: 'var(--text-muted)',
        };
    }
  })();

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
      {/* Top HUD: Hero Vitality + Automatic Live Adventure Status Pill + Skirmish Counter */}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '1 1 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: mageClass.accent, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {heroName}
            </span>
            {classRank > 1 && (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '0 4px',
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
          {/* Compact Hero Adventure HP Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 58, height: 4, borderRadius: 99, background: 'var(--bg-inset)', overflow: 'hidden', flexShrink: 0 }}>
              <div style={{ width: `${heroHpPct}%`, height: '100%', background: heroHpColor, transition: 'width 0.25s ease' }} />
            </div>
            <span className="tabular-nums" style={{ fontSize: 9, fontWeight: 700, color: heroHpColor }}>
              HP {hud.heroHp}/{hud.heroMaxHp}
            </span>
          </div>
        </div>

        {/* Live Automatic Adventure Phase Pill (no manual toggle needed!) */}
        <span
          id="adventurePhaseBadge"
          style={{
            fontSize: 9.5,
            fontWeight: 800,
            padding: '3px 9px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            background: statusBadge.bg,
            color: statusBadge.color,
            border: '1px solid var(--border-subtle)',
          }}
        >
          {statusBadge.label}
        </span>

        <div style={{ textAlign: 'right', minWidth: 0, flex: '0 0 auto' }}>
          <div className="tabular-nums" style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
            ⚔️ {hud.skirmishWins}
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>
            {tx(lang, `บทที่ ${encounter.chapterRoman}`, `Ch.${encounter.chapterRoman}`)}
          </div>
        </div>
      </div>

      {/* Crisp 32-Bit PixelForge Living Adventure Canvas (192x102 logical integer-scaled 2x) */}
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

      {/* Footer: Live 1-Line Adventure Ticker + Stage Boss HP Bar */}
      <div
        style={{
          padding: '7px 11px 9px',
          background: 'var(--hud-bg)',
          borderTop: '1px solid var(--divider-color)',
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: 'var(--text-main)',
            marginBottom: 5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {lang === 'en' ? hud.logEn : hud.logTh}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 9.5, marginBottom: 3 }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {tx(lang, 'บอสประจำด่าน', 'Stage Boss')}: {localizeEncounter(encounter, lang).name}
          </span>
          <span className="tabular-nums" style={{ color: 'var(--text-crimson-accent)', fontWeight: 700, flexShrink: 0 }}>
            HP {bossRemainHp} / {encounter.maxHp}
          </span>
        </div>
        <div className="progress-track" style={{ height: 5 }}>
          <div
            className="progress-fill"
            style={{ width: `${bossHpLeftPct}%`, background: 'linear-gradient(90deg, #f43f5e, #f59e0b)' }}
          />
        </div>
      </div>
    </div>
  );
};
