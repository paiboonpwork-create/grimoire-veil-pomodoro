import React, { useEffect, useRef, useState } from 'react';
import { PET_COMBAT_SKILLS, resolveEnemySignatureSkill } from '../data/combatSkillsData';
import { getChapterEventProps, getTodayDailyDungeon } from '../data/expansionData';
import { getClassRankSkills } from '../data/rankSkillsData';
import { getEncounterXpModifier, getHeroMaxHp, getLiveCastManaCost } from '../engine/gameLogic';
import { localizeEncounter, tx } from '../i18n/translations';
import {
  getBattleBackground,
  getCustomSpellVfxSheet,
  isLargeBossSprite,
  preloadCorePixel32Assets,
  resolveBattleBackgroundId,
  resolveCustomSpellVfxKey,
  resolveEnemySpriteId,
  type Pixel32EnemySpriteId,
  type Pixel32VfxKind,
} from '../services/pixel32Assets';
import type {
  AppLanguage,
  ClassRank,
  DailyDungeonTier,
  EnemyArtKind,
  FlatEncounter,
  MageClass,
  MageClassId,
  PetId,
  SpellSlot,
  ThemeMode,
  TravelPropKind,
  VillageBuildingId,
} from '../types/game';
import {
  CANVAS_H_32,
  CANVAS_W_32,
  drawEnemy32,
  drawHero32,
  drawMiniHealthBar32,
  drawPet32,
  drawSceneBackdrop32,
  drawSyncedWeather32,
  drawTravelProp32,
  drawVfxFrame32,
  drawVillageScene32,
  FLOOR_Y_32,
  getEnemyLogicalSize32,
  getPropAtmosphere32,
  getPropLogicalSize32,
  getSubZoneInfo32,
  LOGICAL_W,
  lpx,
  PIXEL_SCALE,
  resolveSyncedWeather32,
  type SceneryExclusionZone32,
} from './pixelRenderer32';
import { getMagePalette64 } from './pixelSprites64';
import {
  drawCastingCircle32,
  drawSpellChoreography32,
  getHeroCastOffsets32,
  resolveSpellChoreography,
  type ActiveSpellCast32,
} from './spellChoreography32';

export interface RoadsideRewardEvent {
  kind?: 'skirmish' | 'magic_fountain' | 'roadside_loot' | 'boss_hit' | 'boss_hero_defeated' | 'spell_cast_mana' | 'travel_mana_regen';
  xp: number;
  shards: number;
  runeStones: number;
  bossChipDmg: number;
  manaGain?: number;
  manaCost?: number;
  monsterNameTh: string;
  monsterNameEn: string;
  won: boolean;
}

interface PixelBattleCanvasProps {
  isVisible?: boolean;
  mageClass: MageClass;
  classRank: ClassRank;
  heroLevel: number;
  heroJobLevel?: number;
  masteryHpBonus?: number;
  partyAllies?: { classId: MageClassId; rank: ClassRank }[];
  heroMana?: number;
  heroMaxMana?: number;
  equippedGearCount?: number;
  heroAttackPower: number;
  encounter: FlatEncounter;
  heroName: string;
  equippedTitleLabel?: string | null;
  activePetId?: PetId | null;
  petHealPerWin?: number;
  villageLevels?: Record<VillageBuildingId, number>;
  ambientEnabled?: boolean;
  ambientSound?: string;
  armedDailyDungeonTier?: DailyDungeonTier | null;
  currentBossDamage: number;
  timerRunning: boolean;
  timerPaused: boolean;
  remainingSeconds?: number;
  totalSeconds?: number;
  isBreak?: boolean;
  armedSpellSlot: SpellSlot;
  armedSpellSlots?: SpellSlot[];
  themeMode: ThemeMode;
  reduceMotion?: boolean;
  lang?: AppLanguage;
  activeQuestProp?: TravelPropKind | null;
  travelLootEffect?: { text: string; color: string; key: number } | null;
  sessionDistanceM?: number;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
  onRoadsideReward?: (reward: RoadsideRewardEvent) => void;
  onEventPropPassed?: (prop: TravelPropKind) => void;
  duelMode?: PixelDuelModeConfig | null;
}

export interface PixelDuelModeConfig {
  remainingCards: number;
  totalCards: number;
  heroStrike?: { isCrit: boolean; key: number } | null;
  enemyStrike?: { key: number } | null;
}

type AdventurePhase =
  | 'town_idle'
  | 'town_depart'
  | 'travel'
  | 'village_stop'
  | 'village_return'
  | 'loot_stop'
  | 'fountain_rest'
  | 'skirmish'
  | 'stage_boss'
  | 'inn_rest';

interface WanderingMonsterDef {
  spriteId: Pixel32EnemySpriteId;
  thName: string;
  enName: string;
  hpMult: number;
  atkMult: number;
  xpBase: number;
  shardBase: number;
  runeChance: number;
}

const WANDERING_POOL: WanderingMonsterDef[] = [
  { spriteId: 'monster_slime', thName: 'สไลม์เวทย์', enName: 'Arcane Slime', hpMult: 0.72, atkMult: 0.72, xpBase: 4, shardBase: 3, runeChance: 0.1 },
  { spriteId: 'monster_bat', thName: 'ค้างคาวเงา', enName: 'Shadow Bat', hpMult: 0.76, atkMult: 0.82, xpBase: 5, shardBase: 3, runeChance: 0.12 },
  { spriteId: 'monster_mushroom', thName: 'เห็ดสปอร์เรืองแสง', enName: 'Spore Myconid', hpMult: 0.84, atkMult: 0.86, xpBase: 5, shardBase: 4, runeChance: 0.18 },
  { spriteId: 'monster_goblin', thName: 'ก็อบลินพเนจร', enName: 'Road Goblin', hpMult: 0.9, atkMult: 0.92, xpBase: 6, shardBase: 4, runeChance: 0.18 },
  { spriteId: 'monster_wolf', thName: 'หมาป่าจันทรา', enName: 'Dire Moonwolf', hpMult: 0.96, atkMult: 1.0, xpBase: 6, shardBase: 5, runeChance: 0.22 },
  { spriteId: 'monster_ghost', thName: 'ภูตโคมไฟ', enName: 'Lantern Wisp', hpMult: 1.0, atkMult: 1.04, xpBase: 7, shardBase: 5, runeChance: 0.26 },
  { spriteId: 'elite_skeleton', thName: 'โครงกระดูกรูน', enName: 'Rune Skeleton', hpMult: 1.1, atkMult: 1.12, xpBase: 8, shardBase: 6, runeChance: 0.35 },
  { spriteId: 'elite_orc', thName: 'ออร์คเกราะเหล็ก', enName: 'Ironhide Orc', hpMult: 1.18, atkMult: 1.2, xpBase: 9, shardBase: 7, runeChance: 0.4 },
  { spriteId: 'elite_mimic', thName: 'หีบมิมีคทองคำ', enName: 'Gilded Mimic', hpMult: 1.16, atkMult: 1.18, xpBase: 8, shardBase: 11, runeChance: 0.55 },
  { spriteId: 'elite_golem', thName: 'โกเลมหินรูน', enName: 'Runestone Golem', hpMult: 1.26, atkMult: 1.22, xpBase: 10, shardBase: 8, runeChance: 0.65 },
  { spriteId: 'miniboss_knight', thName: 'อัศวินทมิฬ', enName: 'Dread Knight', hpMult: 1.32, atkMult: 1.32, xpBase: 11, shardBase: 9, runeChance: 0.6 },
  { spriteId: 'miniboss_vampire', thName: 'แวมไพร์ลอร์ด', enName: 'Crimson Vampire', hpMult: 1.36, atkMult: 1.36, xpBase: 12, shardBase: 10, runeChance: 0.7 },
  { spriteId: 'boss_lich', thName: 'จอมเวทย์ลีช', enName: 'Shadow Lich', hpMult: 1.44, atkMult: 1.42, xpBase: 13, shardBase: 11, runeChance: 0.75 },
  { spriteId: 'boss_hydra', thName: 'ไฮดร้าสามเศียร', enName: 'Abyssal Hydra', hpMult: 1.52, atkMult: 1.46, xpBase: 15, shardBase: 13, runeChance: 0.85 },
  { spriteId: 'boss_demon', thName: 'จอมมารแห่งรอยแยก', enName: 'Rift Demon Lord', hpMult: 1.58, atkMult: 1.5, xpBase: 16, shardBase: 14, runeChance: 0.9 },
  { spriteId: 'boss_dragon', thName: 'มังกรลาดตระเวน', enName: 'Roaming Wyrm', hpMult: 1.56, atkMult: 1.48, xpBase: 16, shardBase: 14, runeChance: 0.9 },
];

const TOWER_WANDERING_POOL: WanderingMonsterDef[] = [
  { spriteId: 'et_astral_sentinel', thName: 'อัศวินผลึกดารา', enName: 'Astral Prism Sentinel', hpMult: 0.95, atkMult: 0.92, xpBase: 9, shardBase: 7, runeChance: 0.35 },
  { spriteId: 'et_void_weaver', thName: 'แมงมุมถักทอสุญญากาศ', enName: 'Voidloom Arachnid', hpMult: 1.02, atkMult: 0.98, xpBase: 10, shardBase: 8, runeChance: 0.4 },
  { spriteId: 'et_chrono_wraith', thName: 'ภูตนาฬิกาทรายแตก', enName: 'Hourglass Chrono-Wraith', hpMult: 1.12, atkMult: 1.08, xpBase: 12, shardBase: 9, runeChance: 0.48 },
  { spriteId: 'et_starlight_phoenix', thName: 'ฟีนิกซ์ดาราจักร', enName: 'Starlight Nova Phoenix', hpMult: 1.24, atkMult: 1.16, xpBase: 14, shardBase: 11, runeChance: 0.6 },
  { spriteId: 'et_eclipse_warden', thName: 'ผู้พิทักษ์ประตูคราส', enName: 'Umbral Gate Warden', hpMult: 1.32, atkMult: 1.22, xpBase: 15, shardBase: 12, runeChance: 0.7 },
];

interface PixelParticle32 {
  active: boolean;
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
  customImpactVfxKey?: string;
  slowHeroTicks?: number;
  heavyShake?: boolean;
  isGuaranteedCrit?: boolean;
  burnTicks?: number;
  delayEnemyTicks?: number;
}

interface ActiveVfxBurst32 {
  x: number;
  y: number;
  vfxKind: Pixel32VfxKind;
  size: number;
  age: number;
  maxAge: number;
  customVfxKey?: string;
}

interface FloatingPop32 {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  gravity?: number;
  text: string;
  color: string;
  life: number;
  maxLife?: number;
  isBig?: boolean;
}

interface HudSnapshot {
  phase: AdventurePhase;
  heroHp: number;
  heroMaxHp: number;
  monsterNameTh: string;
  monsterNameEn: string;
  skirmishWins: number;
  subZoneTh: string;
  subZoneEn: string;
  logTh: string;
  logEn: string;
}

// Logical 384x204 32-bit JRPG stage coordinates (768x408 internal)
const HERO_X = 96;
const PET_X = 48;
const HERO_FEET_Y = FLOOR_Y_32 + 4;
const ENEMY_X = 286;
const ENEMY_FEET_Y = FLOOR_Y_32 + 4;
const VILLAGE_REST_X = 228;
const QUEST_PARK_X = 276;
const LOOT_PARK_X = 236;
const FOUNTAIN_PARK_X = 236;
// Unified 1:1 logical px/frame ground scroll speed shared by backdrop, village, and all roadside props
const ROAD_SCROLL_SPEED = 1.0;

export const PixelBattleCanvas: React.FC<PixelBattleCanvasProps> = ({
  isVisible = true,
  mageClass,
  classRank,
  heroLevel,
  heroJobLevel,
  masteryHpBonus = 0,
  partyAllies = [],
  heroMana = 100,
  heroMaxMana = 100,
  equippedGearCount = 0,
  heroAttackPower,
  encounter,
  heroName,
  equippedTitleLabel = null,
  activePetId = null,
  petHealPerWin = 0,
  villageLevels = { inn: 1, library: 0, forge: 0, garden: 0 },
  ambientEnabled = false,
  ambientSound = 'off',
  armedDailyDungeonTier = null,
  currentBossDamage,
  timerRunning,
  timerPaused,
  remainingSeconds = 0,
  totalSeconds = 0,
  isBreak = false,
  armedSpellSlot,
  armedSpellSlots,
  themeMode,
  reduceMotion = false,
  lang = 'th',
  activeQuestProp = null,
  travelLootEffect = null,
  sessionDistanceM = 0,
  lastHitEffect,
  onRoadsideReward,
  onEventPropPassed,
  duelMode = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialMaxHp = getHeroMaxHp(
    heroLevel,
    classRank,
    villageLevels?.inn || 1,
    equippedGearCount,
    heroJobLevel,
    masteryHpBonus
  );
  const initialPhase: AdventurePhase = duelMode ? 'stage_boss' : isBreak ? 'inn_rest' : timerRunning ? 'travel' : 'town_idle';
  const initZone = getSubZoneInfo32(
    encounter.chapterId,
    0,
    Boolean(encounter.isEndless),
    encounter.raidArenaTheme,
    encounter.endlessRealmTheme
  );

  const [hud, setHud] = useState<HudSnapshot>({
    phase: initialPhase,
    heroHp: initialMaxHp,
    heroMaxHp: initialMaxHp,
    monsterNameTh: '',
    monsterNameEn: '',
    skirmishWins: 0,
    subZoneTh: initZone.thName,
    subZoneEn: initZone.enName,
    logTh: isBreak
      ? '🛏️ พักผ่อนในโรงแรมหมู่บ้าน ฟื้นฟู HP & Mana...'
      : timerRunning
        ? '🥾 กำลังออกเดินทางบนเส้นทางผจญภัย...'
        : '🏡 พร้อมออกเดินทางจากหมู่บ้านเมื่อเริ่มโฟกัส',
    logEn: isBreak
      ? '🛏️ Resting at the Village Inn, restoring HP & Mana...'
      : timerRunning
        ? '🥾 Journeying along the adventure road...'
        : '🏡 Ready to depart the village when Focus begins',
  });

  const propsRef = useRef({
    isVisible,
    mageClass,
    classRank,
    heroLevel,
    heroJobLevel,
    masteryHpBonus,
    partyAllies,
    heroMana,
    heroMaxMana,
    equippedGearCount,
    heroAttackPower,
    encounter,
    activePetId,
    petHealPerWin,
    villageLevels,
    ambientEnabled,
    ambientSound,
    armedDailyDungeonTier,
    currentBossDamage,
    timerRunning,
    timerPaused,
    remainingSeconds,
    totalSeconds,
    isBreak,
    armedSpellSlot,
    armedSpellSlots,
    themeMode,
    reduceMotion,
    lang,
    activeQuestProp,
    onRoadsideReward,
    onEventPropPassed,
    duelMode,
  });
  propsRef.current = {
    isVisible,
    mageClass,
    classRank,
    heroLevel,
    heroJobLevel,
    masteryHpBonus,
    partyAllies,
    heroMana,
    heroMaxMana,
    equippedGearCount,
    heroAttackPower,
    encounter,
    activePetId,
    petHealPerWin,
    villageLevels,
    ambientEnabled,
    ambientSound,
    armedDailyDungeonTier,
    currentBossDamage,
    timerRunning,
    timerPaused,
    remainingSeconds,
    totalSeconds,
    isBreak,
    armedSpellSlot,
    armedSpellSlots,
    themeMode,
    reduceMotion,
    lang,
    activeQuestProp,
    onRoadsideReward,
    onEventPropPassed,
    duelMode,
  };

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
    const activeDd = armedDailyDungeonTier && !encounter.isRaid && !encounter.isEndless ? getTodayDailyDungeon() : null;
    const enemySpriteId = activeDd
      ? activeDd.bossSpriteId
      : resolveEnemySpriteId(artKind, encounter.id, encounter.spriteId);
    const preloadChapterId = activeDd ? activeDd.themeChapterId : encounter.chapterId;
    preloadCorePixel32Assets(mageClass.id, classRank, enemySpriteId, preloadChapterId, activeQuestProp, activePetId);
    for (const ally of partyAllies) {
      preloadCorePixel32Assets(ally.classId, ally.rank, enemySpriteId, preloadChapterId, null, null);
    }
  }, [
    mageClass.id,
    classRank,
    partyAllies,
    encounter.id,
    encounter.spriteId,
    encounter.artKind,
    encounter.tier,
    encounter.chapterId,
    encounter.isRaid,
    encounter.isEndless,
    armedDailyDungeonTier,
    activeQuestProp,
    activePetId,
  ]);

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

    const calcHeroMaxHp = () => {
      const innLvl = propsRef.current.villageLevels?.inn || 1;
      const gearCount = propsRef.current.equippedGearCount || 0;
      return getHeroMaxHp(
        propsRef.current.heroLevel,
        propsRef.current.classRank,
        innLvl,
        gearCount,
        propsRef.current.heroJobLevel,
        propsRef.current.masteryHpBonus || 0
      );
    };

    let phase: AdventurePhase = propsRef.current.isBreak
      ? 'inn_rest'
      : propsRef.current.timerRunning
        ? 'travel'
        : 'town_idle';
    let phaseTimer = 0;
    let travelFramesUntilEvent = 320;
    let villageStopCooldownEvents = 3;
    let villageAnchorX = VILLAGE_REST_X;
    let liveTownBlend = phase === 'town_idle' || phase === 'inn_rest' ? 1 : 0;
    const allyCastFrames = [0, 0];
    const allyCooldowns = [130, 190];
    let eventPropSpawnCooldown = 190;
    let lastDuelHeroKey = 0;
    let lastDuelEnemyKey = 0;
    let heroHp = calcHeroMaxHp();
    let skirmishWins = 0;
    let prevRunning = propsRef.current.timerRunning;
    let prevBreak = propsRef.current.isBreak;

    let monsterSpriteId: Pixel32EnemySpriteId = 'monster_slime';
    let monsterNameTh = 'สไลม์เวทย์';
    let monsterNameEn = 'Arcane Slime';
    let monsterX = LOGICAL_W + 68;
    let monsterHp = 50;
    let monsterTrailHp = 50;
    let monsterMaxHp = 50;
    let monsterKnockbackX = 0;
    let enemySquashFrames = 0;
    let monsterAtk = 12;
    let monsterXpReward = 5;
    let monsterShardReward = 3;
    let monsterRuneChance = 0.2;
    let monsterIsStageBoss = false;
    let sessionBossOutcome: 'none' | 'won' | 'lost' = 'none';
    let finisherShowFrames = 0;
    let finisherSpriteId: Pixel32EnemySpriteId = 'c1_m1';

    let lootPropKind: TravelPropKind = 'chest';
    let lootPropX = LOGICAL_W + 60;
    let lootTitleTh = 'หีบสมบัติโบราณ';
    let lootTitleEn = 'Ancient Chest';

    const LOOT_ASSETS: { prop: TravelPropKind; th: string; en: string; shards: number; xp: number; mp: number; runeChance: number }[] = [
      { prop: 'chest', th: 'หีบสมบัติโบราณ', en: 'Ancient Chest', shards: 6, xp: 5, mp: 0, runeChance: 0.16 },
      { prop: 'shrine', th: 'แท่นบูชาเวทย์มนตร์', en: 'Arcane Shrine', shards: 4, xp: 8, mp: 12, runeChance: 0.12 },
      { prop: 'fairy_tree', th: 'ต้นไม้ภูตแสงดาว', en: 'Starlight Fairy Tree', shards: 5, xp: 6, mp: 14, runeChance: 0.14 },
      { prop: 'crystal_cave', th: 'ถ้ำคริสตัลรูน', en: 'Runic Crystal Cave', shards: 7, xp: 4, mp: 0, runeChance: 0.28 },
      { prop: 'fortune_tent', th: 'กระโจมโชคลาภ', en: 'Fortune Pavilion', shards: 7, xp: 7, mp: 6, runeChance: 0.15 },
      { prop: 'merchant', th: 'พ่อค้าพเนจรใจดี', en: 'Kind Wayfarer Merchant', shards: 6, xp: 5, mp: 8, runeChance: 0.16 },
      { prop: 'ancient_ruins', th: 'ซากวิหารโบราณ', en: 'Ancient Marble Ruins', shards: 7, xp: 8, mp: 8, runeChance: 0.22 },
      { prop: 'waterfall_cliff', th: 'ผาน้ำตกศักดิ์สิทธิ์', en: 'Sacred Waterfall Cliff', shards: 5, xp: 6, mp: 16, runeChance: 0.12 },
      { prop: 'lantern_arch', th: 'ซุ้มโคมไฟนำโชค', en: 'Fortune Lantern Arch', shards: 8, xp: 6, mp: 10, runeChance: 0.18 },
    ];
    let activeLootDef = LOOT_ASSETS[0];
    let lastZoneIdx = -1;

    const getStageEncounterSpriteId = (enc: FlatEncounter): Pixel32EnemySpriteId => {
      const artKind: EnemyArtKind =
        enc.artKind ||
        (enc.tier === 'boss'
          ? 'boss'
          : enc.tier === 'miniboss'
            ? 'miniboss'
            : enc.tier === 'elite'
              ? 'elite'
              : 'monster');
      return resolveEnemySpriteId(artKind, enc.id, enc.spriteId);
    };

    let questPropX = LOGICAL_W + 68;
    let lastQuestProp: TravelPropKind | null = null;
    let fountainX = LOGICAL_W + 60;
    const passingProps: { kind: TravelPropKind; x: number; fadeLife?: number; maxFadeLife?: number }[] = [];
    const recentSpawnedEventProps: TravelPropKind[] = [];
    const landmarkDecision = new Map<number, boolean>();
    let prevScrollX = 0;

    let castAnimFrames = 0;
    let heroHitFlash = 0;
    let enemyAttackFrames = 0;
    let petAttackFrames = 0;
    let enemyHitFlash = 0;
    let shieldFlash = 0;
    let shakeTrauma = 0;
    let hitStopFrames = 0;
    let lastFrameTs = performance.now();
    let frameAccMs = 0;
    let attackCooldown = 42;
    let petAttackCooldown = 96;
    let enemyCounterCooldown = 78;
    let petAttackCount = 0;
    let enemyAttackCount = 0;
    let heroGuardBoost = 0;
    let enemyBurnTicks = 0;
    let enemyBurnTimer = 0;
    // Classes 21-30 live combat mechanics state
    let heroCastCount = 0;
    let enemyPoisonStacks = 0;
    let enemyPoisonTimer = 0;
    let enemyDebuffStacks = 0;
    let enemyAtkDebuffRatio = 0;
    let enemyVulnBonus = 0;
    let omenStacks = 0;
    let heroShieldHp = 0;
    let heroReflectRatio = 0;
    let fateNonCritStacks = 0;
    let fateGuaranteedCrits = 0;
    let phaseBlinkDodge = false;
    let phaseBlinkAtkBoost = false;

    let latestLogTh = '🏡 พร้อมออกเดินทางจากหมู่บ้านเมื่อเริ่มโฟกัส';
    let latestLogEn = '🏡 Ready to depart the village when Focus begins';

    // Pre-allocated Particle Object Pool (zero GC churn in hot 60fps loop!)
    const MAX_PARTICLES = 96;
    const particlePool: PixelParticle32[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      color: '#fef08a',
      size: 1,
      life: 0,
      maxLife: 1,
    }));
    let particleCursor = 0;

    const emitParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      color: string,
      size: number,
      life: number,
      maxLife = life
    ) => {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const idx = (particleCursor + i) % MAX_PARTICLES;
        const pt = particlePool[idx];
        if (!pt.active) {
          pt.active = true;
          pt.x = x;
          pt.y = y;
          pt.vx = vx;
          pt.vy = vy;
          pt.color = color;
          pt.size = size;
          pt.life = life;
          pt.maxLife = maxLife;
          particleCursor = (idx + 1) % MAX_PARTICLES;
          return;
        }
      }
      // Pool saturated: recycle oldest slot cleanly without allocating
      const pt = particlePool[particleCursor];
      pt.active = true;
      pt.x = x;
      pt.y = y;
      pt.vx = vx;
      pt.vy = vy;
      pt.color = color;
      pt.size = size;
      pt.life = life;
      pt.maxLife = maxLife;
      particleCursor = (particleCursor + 1) % MAX_PARTICLES;
    };

    const triggerGameFeel = (tier: 'small' | 'medium' | 'large') => {
      const reduced = Boolean(propsRef.current.reduceMotion);
      if (tier === 'small') {
        if (!reduced) shakeTrauma = Math.min(1, shakeTrauma + 0.16);
      } else if (tier === 'medium') {
        if (!reduced) shakeTrauma = Math.min(1, shakeTrauma + 0.38);
        hitStopFrames = Math.max(hitStopFrames, 3);
      } else {
        if (!reduced) shakeTrauma = Math.min(1, shakeTrauma + 0.82);
        hitStopFrames = Math.max(hitStopFrames, 6);
      }
    };

    const projectiles: PixelProjectile32[] = [];
    const activeCasts: ActiveSpellCast32[] = [];
    const bursts: ActiveVfxBurst32[] = [];
    const pops: FloatingPop32[] = [];

    const pushHud = () => {
      const maxHp = calcHeroMaxHp();
      const curEnc = propsRef.current.encounter;
      const curZone = getSubZoneInfo32(
        curEnc.chapterId,
        scrollX,
        Boolean(curEnc.isEndless),
        curEnc.raidArenaTheme,
        curEnc.endlessRealmTheme
      );
      setHud({
        phase,
        heroHp: Math.max(0, Math.min(maxHp, Math.round(heroHp))),
        heroMaxHp: maxHp,
        monsterNameTh,
        monsterNameEn,
        skirmishWins,
        subZoneTh: curZone.thName,
        subZoneEn: curZone.enName,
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
        const life = 16 + Math.floor(Math.random() * 14);
        emitParticle(
          x,
          y,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd - 0.35,
          i % 3 === 0 ? coreColor : color,
          Math.random() > 0.6 ? 2 : 1,
          life,
          30
        );
      }
    };

    const spawnVfxBurst = (
      x: number,
      y: number,
      vfxKind: Pixel32VfxKind,
      size = 28,
      maxAge = 24,
      customVfxKey?: string
    ) => {
      bursts.push({ x, y, vfxKind, size, age: 0, maxAge, customVfxKey });
    };

    const launchPetCombatAttack = (activePet: PetId, isBossFight: boolean, visibleNow: boolean) => {
      const skill = PET_COMBAT_SKILLS[activePet];
      petAttackCount += 1;
      const isSignature = petAttackCount % 2 === 0;
      const baseDmg = Math.max(
        isBossFight ? 5 : 6,
        Math.round(propsRef.current.heroAttackPower * (isBossFight ? 0.18 : 0.22))
      );
      const finalDmg = isSignature
        ? Math.max(8, Math.round(baseDmg * skill.dmgMult * (skill.guaranteedCrit ? 1.5 : 1)))
        : baseDmg;

      petAttackFrames = isSignature ? 22 : 18;
      if (visibleNow) {
        spawnVfxBurst(PET_X + 16, HERO_FEET_Y - 18, isSignature ? skill.projectileVfx : 'sparkle', isSignature ? 24 : 18, 14);
      }

      if (isSignature) {
        const curLang = propsRef.current.lang;
        if (visibleNow) {
          pops.push({
            x: PET_X - 8,
            y: HERO_FEET_Y - 40,
            vy: -0.35,
            gravity: 0.008,
            text: `✦ ${curLang === 'en' ? skill.enName : skill.thName}`,
            color: skill.color,
            life: 44,
            maxLife: 44,
          });
        }
        const curMaxHp = calcHeroMaxHp();
        if (skill.healHero && heroHp > 0 && heroHp < curMaxHp) {
          const healPct = skill.healHero >= 10 ? 0.055 : 0.035;
          const scaledHeal = Math.max(skill.healHero, Math.round(curMaxHp * healPct));
          heroHp = Math.min(curMaxHp, heroHp + scaledHeal);
          if (visibleNow) {
            spawnVfxBurst(HERO_X, HERO_FEET_Y - 16, 'heal_aura', 28, 22);
            pops.push({ x: HERO_X - 6, y: HERO_FEET_Y - 38, vy: -0.5, gravity: 0.015, text: `+${scaledHeal} HP`, color: '#6ee7b7', life: 36, maxLife: 36 });
          }
          pushHud();
        }
        if (skill.guardBoost) {
          heroGuardBoost = Math.min(0.45, heroGuardBoost + skill.guardBoost);
          if (visibleNow) {
            shieldFlash = 14;
            pops.push({ x: HERO_X + 4, y: HERO_FEET_Y - 28, vy: -0.45, gravity: 0.012, text: 'SHIELD+', color: '#7dd3fc', life: 32, maxLife: 32 });
          }
        }
        if (skill.hasteHeroTicks) {
          attackCooldown = Math.max(8, attackCooldown - skill.hasteHeroTicks);
          if (visibleNow) {
            pops.push({ x: HERO_X - 4, y: HERO_FEET_Y - 28, vy: -0.45, gravity: 0.012, text: 'HASTE!', color: '#facc15', life: 32, maxLife: 32 });
          }
        }
      }

      projectiles.push({
        x: PET_X + 14,
        y: HERO_FEET_Y - 18,
        vx: isSignature ? 6.0 : 5.4,
        vy: 0,
        vfxKind: skill.projectileVfx,
        color: skill.color,
        coreColor: '#ffffff',
        isUltimate: isSignature,
        damage: finalDmg,
        life: 55,
        age: 0,
        customImpactVfxKey: isSignature ? skill.vfxKey : undefined,
        isGuaranteedCrit: isSignature && Boolean(skill.guaranteedCrit),
        burnTicks: isSignature ? skill.burnTicks : undefined,
        delayEnemyTicks: isSignature ? skill.delayEnemyTicks : undefined,
      });
    };

    const launchPartyAllyAttack = (
      allyIdx: number,
      ally: { classId: MageClassId; rank: ClassRank },
      isBossFight: boolean,
      visibleNow: boolean
    ) => {
      const pal = getMagePalette64(ally.classId);
      const scaleFactor = (isBossFight ? 0.35 : 0.42) + Math.random() * 0.08;
      const dmg = Math.max(8, Math.round(propsRef.current.heroAttackPower * scaleFactor));
      const originX = allyIdx === 0 ? HERO_X - 28 : HERO_X - 24;
      const originY = allyIdx === 0 ? HERO_FEET_Y - 12 : HERO_FEET_Y + 8;
      allyCastFrames[allyIdx] = 28;
      if (visibleNow) {
        spawnVfxBurst(originX + 12, originY - 18, 'sparkle', 20, 14);
      }
      const allySlot: SpellSlot = ally.rank >= 3 ? 'rank3' : ally.rank >= 2 ? 'rank2' : 'basic';
      projectiles.push({
        x: originX + 14,
        y: originY - 18,
        vx: 5.8,
        vy: 0,
        vfxKind: 'magic_orb',
        color: pal.magic,
        coreColor: pal.magicCore,
        isUltimate: ally.rank >= 2,
        damage: dmg,
        life: 62,
        age: 0,
        customImpactVfxKey: resolveCustomSpellVfxKey(ally.classId, allySlot),
      });
    };

    const launchEnemyCombatAttack = (isBossFight: boolean, visibleNow: boolean) => {
      enemyAttackCount += 1;
      const isSignature = enemyAttackCount % 2 === 0;
      const eSkill = resolveEnemySignatureSkill(monsterSpriteId);
      enemyAttackFrames = isBossFight ? 24 : 22;
      const baseDmg = Math.max(8, Math.round(monsterAtk * (0.85 + Math.random() * 0.35)));
      const finalDmg = isSignature ? Math.round(baseDmg * eSkill.dmgMult) : baseDmg;

      if (isSignature && visibleNow) {
        const curLang = propsRef.current.lang;
        pops.push({
          x: monsterX - 36,
          y: 22,
          vy: -0.25,
          gravity: 0.006,
          text: `⚠️ ${curLang === 'en' ? eSkill.enName : eSkill.thName}`,
          color: eSkill.color,
          life: 46,
          maxLife: 46,
          isBig: isBossFight,
        });
      }

      projectiles.push({
        x: monsterX - 14,
        y: ENEMY_FEET_Y - (isBossFight ? 20 : 16),
        vx: isSignature ? -5.0 : -4.4,
        vy: 0,
        vfxKind: isSignature ? eSkill.projectileVfx : isLargeBossSprite(monsterSpriteId) ? 'fire' : 'magic_orb',
        color: isSignature ? eSkill.color : '#f43f5e',
        coreColor: '#ffffff',
        fromEnemy: true,
        isUltimate: isSignature && isBossFight,
        damage: finalDmg,
        life: 60,
        age: 0,
        customImpactVfxKey: isSignature ? eSkill.vfxKey : undefined,
        slowHeroTicks: isSignature ? eSkill.slowHeroTicks : undefined,
        heavyShake: isSignature && Boolean(eSkill.heavyShake),
      });
    };

    const pickRoadsideMonster = () => {
      const { encounter: enc, heroLevel: lvl, armedDailyDungeonTier: ddTier } = propsRef.current;

      monsterIsStageBoss = false;
      let pool = WANDERING_POOL;
      if (enc.isEndless || enc.isRaid) {
        // Exclusive Endless Tower & Raid Vanguard Monsters!
        pool = TOWER_WANDERING_POOL;
      } else if (ddTier) {
        const dd = getTodayDailyDungeon();
        const ddFiltered = WANDERING_POOL.filter((m) => dd.minionSprites.includes(m.spriteId));
        if (ddFiltered.length > 0) pool = ddFiltered;
      } else {
        const maxPool = Math.min(WANDERING_POOL.length, 6 + enc.chapterId * 2);
        pool = WANDERING_POOL.slice(0, maxPool);
      }

      const pick = pool[Math.floor(Math.random() * pool.length)];
      const tierScale = ddTier === 'mythic' ? 1.25 : ddTier === 'heroic' ? 1.12 : enc.isRaid ? 1.15 : 1;

      monsterSpriteId = pick.spriteId;
      monsterNameTh = pick.thName;
      monsterNameEn = pick.enName;
      const chapterIdx = enc.isRaid
        ? Math.max(2, Math.min(6, enc.indexInChapter + 1))
        : enc.isEndless
          ? Math.max(2, Math.min(8, 1 + Math.floor((enc.endlessFloor || 1) / 2)))
          : Math.max(1, enc.chapterId);
      const baseHp = 68 + chapterIdx * 28 + lvl * 12;
      monsterMaxHp = Math.round(baseHp * pick.hpMult * tierScale);
      monsterHp = monsterMaxHp;
      monsterTrailHp = monsterMaxHp;
      monsterKnockbackX = 0;
      enemySquashFrames = 0;
      monsterAtk = Math.round((10 + chapterIdx * 4.4 + lvl * 1.25) * pick.atkMult * tierScale);
      const roadsideXpMod = getEncounterXpModifier(lvl, enc).multiplier;
      const rawRoadsideXp = (pick.xpBase * 0.22 + (chapterIdx - 1) * 0.5) * tierScale;
      monsterXpReward = Math.max(1, Math.round(rawRoadsideXp * roadsideXpMod));
      monsterShardReward = Math.max(
        1,
        Math.round((pick.shardBase * 0.65 + chapterIdx * 0.8 + Math.floor(lvl * 0.25)) * tierScale)
      );
      monsterRuneChance = Math.min(0.45, pick.runeChance * 0.45 + (ddTier || enc.isRaid || enc.isEndless ? 0.12 : 0));
    };

    const enterInnRest = (fromDefeat: boolean, defeatedByBoss = false) => {
      phase = 'inn_rest';
      phaseTimer = 0;
      villageAnchorX = VILLAGE_REST_X;
      projectiles.length = 0;
      activeCasts.length = 0;
      spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'portal', 34, 24);
      if (defeatedByBoss) {
        latestLogTh = `💀 ถูก ${monsterNameTh} ตบพ่ายแพ้! เกิดใหม่ที่หมู่บ้าน (รอท้าดวลใหม่รอบหน้า)`;
        latestLogEn = `💀 Slain by ${monsterNameEn}! Respawned at Village (rematch next focus)`;
        pops.push({ x: HERO_X - 10, y: HERO_FEET_Y - 34, text: 'RESPAWN', color: '#fb7185', life: 58 });
      } else if (fromDefeat) {
        latestLogTh = '💫 พลาดท่ากลางทาง! ถอยกลับเมืองพักโรงแรมฟื้น HP...';
        latestLogEn = '💫 Defeated on the road! Retreating to Village Inn...';
        pops.push({ x: HERO_X - 8, y: HERO_FEET_Y - 34, text: 'INN REST', color: '#bae6fd', life: 54 });
      } else {
        latestLogTh = '🛏️ พักผ่อนในโรงแรมหมู่บ้าน ฟื้นฟูพลังเต็มเปี่ยม';
        latestLogEn = '🛏️ Resting at the Village Inn, recovering full vitality';
      }
      pushHud();
    };

    let castRotationIdx = 0;
    let skirmishCastTurn = 0;
    let liveManaTracker = Math.max(0, propsRef.current.heroMana ?? 0);
    let lastSyncedPropMana = liveManaTracker;
    let travelManaRegenTicks = 0;

    const syncLiveMana = () => {
      const propMana = Math.max(0, propsRef.current.heroMana ?? 0);
      if (propMana !== lastSyncedPropMana) {
        liveManaTracker = propMana;
        lastSyncedPropMana = propMana;
      }
      return liveManaTracker;
    };

    const launchHeroSkirmishSpell = (isBossFight = false) => {
      const {
        mageClass: mc,
        classRank: rank,
        heroLevel: lvl,
        heroMaxMana: maxMpProp,
        heroAttackPower: atk,
        armedSpellSlot: fallbackSpell,
        armedSpellSlots: armedSlots,
        onRoadsideReward: rewardCb,
        isVisible: visibleNow,
      } = propsRef.current;

      const curMana = syncLiveMana();
      const maxMp = Math.max(100, maxMpProp || 100);
      const manaPct = curMana / maxMp;
      const enemyHpPct = monsterHp / Math.max(1, monsterMaxHp);

      const rawPool: SpellSlot[] =
        armedSlots && armedSlots.length > 0
          ? armedSlots.filter((s) => s !== 'none')
          : fallbackSpell !== 'none'
            ? [fallbackSpell]
            : [];

      // Smart Hero AI: decide whether to cast an armed spell or conserve MP with a free arcane bolt
      let spell: SpellSlot = 'none';
      let liveCastCost = 0;

      if (rawPool.length > 0) {
        const scored = rawPool
          .map((sl) => ({ slot: sl, cost: getLiveCastManaCost(mc, sl, lvl, rank) }))
          .filter((item) => curMana >= item.cost);

        if (scored.length > 0) {
          if (isBossFight) {
            // Against Stage / Raid / Tower Boss: unleash armed spells smartly!
            if (manaPct >= 0.3) {
              const pick = scored[castRotationIdx % scored.length];
              spell = pick.slot;
              liveCastCost = pick.cost;
              castRotationIdx += 1;
            } else {
              // Low MP (<30%): prefer cheapest armed spell to sustain DPS
              const cheapest = [...scored].sort((a, b) => a.cost - b.cost)[0];
              spell = cheapest.slot;
              liveCastCost = cheapest.cost;
            }
          } else {
            // Against wandering skirmish monsters: conserve MP for the Boss!
            skirmishCastTurn += 1;
            const isToughAmbush =
              monsterSpriteId.startsWith('elite_') ||
              monsterSpriteId.startsWith('miniboss_') ||
              monsterSpriteId.includes('_mb') ||
              monsterSpriteId.includes('_e1');

            // Never waste MP finishing off an almost-dead regular mob (<35% HP)
            if (enemyHpPct >= 0.35 && (skirmishCastTurn % 2 === 0 || isToughAmbush)) {
              const allowed = isToughAmbush
                ? manaPct >= 0.5
                  ? scored
                  : scored.filter((x) => x.cost <= 15)
                : manaPct >= 0.45
                  ? scored.filter((x) => x.cost <= 15)
                  : [];

              if (allowed.length > 0) {
                const pick = allowed[castRotationIdx % allowed.length];
                spell = pick.slot;
                liveCastCost = pick.cost;
                castRotationIdx += 1;
              }
            }
          }
        }
      }

      // Immediately deduct live per-cast MP when casting an armed spell!
      if (spell !== 'none' && liveCastCost > 0) {
        liveManaTracker = Math.max(0, liveManaTracker - liveCastCost);
        if (visibleNow) {
          pops.push({
            x: HERO_X - 10,
            y: HERO_FEET_Y - 42,
            vy: -0.42,
            gravity: 0.01,
            text: `-${liveCastCost} MP`,
            color: '#38bdf8',
            life: 34,
            maxLife: 34,
          });
        }
        if (rewardCb) {
          rewardCb({
            kind: 'spell_cast_mana',
            xp: 0,
            shards: 0,
            runeStones: 0,
            bossChipDmg: 0,
            manaCost: liveCastCost,
            monsterNameTh,
            monsterNameEn,
            won: true,
          });
        }
      }

      const pal = getMagePalette64(mc.id);
      const choreo = resolveSpellChoreography(mc.id, spell, rank);
      castAnimFrames = Math.max(22, choreo.duration - 4);

      const tierMult =
        spell === 'rank3' || spell === 'neutral_eclipse'
          ? 1.65
          : spell === 'ultimate' || spell === 'neutral_starfall' || spell === 'neutral_prism'
            ? 1.44
            : spell === 'rank2' || spell === 'neutral_nova'
              ? 1.24
              : spell === 'basic' || spell === 'neutral_bolt'
                ? 1.12
                : 1.0;
      const critChance =
        spell === 'rank3' || spell === 'neutral_eclipse'
          ? 0.62
          : spell === 'ultimate' || spell === 'neutral_starfall' || spell === 'neutral_prism'
            ? 0.45
            : spell === 'rank2' || spell === 'neutral_nova'
              ? 0.34
              : 0.2 + rank * 0.05;
      heroCastCount += 1;
      const curMaxHp = getHeroMaxHp(
        propsRef.current.heroLevel,
        rank,
        propsRef.current.villageLevels?.inn || 1,
        propsRef.current.equippedGearCount || 0,
        propsRef.current.heroJobLevel,
        propsRef.current.masteryHpBonus,
        mc.id
      );
      const curTotSec = propsRef.current.totalSeconds;
      const curRemSec = propsRef.current.remainingSeconds;
      let effCritChance = critChance;
      let extraMult = 1.0 + enemyVulnBonus;
      let extraFlat = 0;

      // Classes 21-30 live combat mechanics
      if (mc.id === 'inkmage') {
        if (rank >= 3) extraMult += 0.12; // Living Manuscript +12% Spell DMG
        if (spell === 'rank2') {
          enemyAtkDebuffRatio = Math.max(enemyAtkDebuffRatio, 0.15);
          enemyDebuffStacks = Math.min(5, enemyDebuffStacks + 1);
        } else if (spell === 'ultimate' || spell === 'rank3') {
          extraMult += 0.22; // Edict of Erasure armor-piercing
          allyCooldowns[0] = Math.max(8, allyCooldowns[0] - 28);
          allyCooldowns[1] = Math.max(8, allyCooldowns[1] - 28);
        }
      } else if (mc.id === 'gravimancer') {
        if (rank >= 2 && monsterMaxHp > 0 && monsterHp > monsterMaxHp * 0.5) extraMult += 0.18;
        if (rank >= 3) extraMult += Math.min(5, heroCastCount) * 0.05; // Event Horizon
        if (spell === 'basic' || spell === 'ultimate' || spell === 'rank3') {
          enemyCounterCooldown += spell === 'basic' ? 14 : 26; // Heavy slow
        }
        if (spell === 'rank2' && monsterHp > 0) {
          // Demi: 12% of target's current HP, capped appropriately for Raid/Bosses
          const demiCap = phase === 'stage_boss' ? Math.round(atk * 2.2) : Math.round(atk * 3.0);
          extraFlat += Math.min(demiCap, Math.max(8, Math.round(monsterHp * 0.12)));
        }
      } else if (mc.id === 'mirrormage') {
        if (spell === 'basic') heroReflectRatio = Math.max(heroReflectRatio, 0.2);
        else if (spell === 'rank2') heroReflectRatio = Math.max(heroReflectRatio, 0.6);
        else if (spell === 'ultimate' || spell === 'rank3') extraMult += 0.25; // Grand Mimic 125%
        if (rank >= 3 && Math.random() < 0.2) extraMult += 0.5; // Twin Reflection double-cast at 50% power
      } else if (mc.id === 'fatemage') {
        effCritChance += 0.06 + (rank >= 2 ? fateNonCritStacks * 0.15 : 0);
        if (fateGuaranteedCrits > 0) {
          effCritChance = 1.0;
          fateGuaranteedCrits -= 1;
        }
        if (spell === 'basic') {
          const cards = 2 + Math.floor(Math.random() * 3); // 2-4 cards at 45% each
          extraMult *= Math.max(0.9, cards * 0.45);
        } else if (spell === 'rank2') {
          fateGuaranteedCrits = 2; // Loaded Dice: next 2 attacks 100% crit
          effCritChance = 1.0;
        } else if (spell === 'ultimate' || spell === 'rank3') {
          const roll = 1.8 + Math.random() * 1.4; // Rewrite Fate 1.8x-3.2x
          extraMult *= roll * 0.6;
          if (roll >= 2.8) heroHp = Math.min(curMaxHp, heroHp + Math.round(curMaxHp * 0.15));
        }
      } else if (mc.id === 'plaguemage') {
        const addPoison = spell === 'rank2' ? 3 : spell === 'basic' ? 2 : 1;
        enemyPoisonStacks = Math.min(12, enemyPoisonStacks + addPoison);
        enemyPoisonTimer = Math.max(enemyPoisonTimer, 36);
        if (spell === 'rank2') enemyVulnBonus = Math.min(0.3, enemyVulnBonus + 0.15);
        if (spell === 'ultimate' || spell === 'rank3') {
          // Pandemic Burst: detonate all Poison stacks for 45% each without removing stacks
          extraFlat += Math.round(atk * 0.22 * enemyPoisonStacks);
        }
      } else if (mc.id === 'riftwalker') {
        if (phaseBlinkAtkBoost) {
          extraMult += 0.2;
          phaseBlinkAtkBoost = false;
        }
        if (spell === 'rank2') {
          phaseBlinkDodge = true;
          phaseBlinkAtkBoost = true;
        } else if (spell === 'ultimate' || spell === 'rank3') {
          extraMult += 0.28; // Spatial Rend ignores shields/DEF
        }
      } else if (mc.id === 'hexwarlock') {
        if (enemyDebuffStacks > 0) extraMult += 0.1; // Evil Eye
        if (spell === 'basic') {
          enemyAtkDebuffRatio = Math.max(enemyAtkDebuffRatio, 0.1);
          enemyDebuffStacks = Math.min(6, enemyDebuffStacks + 1);
        } else if (spell === 'rank2') {
          enemyAtkDebuffRatio = Math.max(enemyAtkDebuffRatio, 0.2);
          enemyVulnBonus = Math.min(0.3, enemyVulnBonus + 0.2);
          enemyDebuffStacks = Math.min(6, enemyDebuffStacks + 2);
        } else if (spell === 'ultimate' || spell === 'rank3') {
          extraMult += enemyDebuffStacks * 0.25; // Hex Detonation scales per debuff
        }
      } else if (mc.id === 'shadowarch') {
        if (spell === 'basic') {
          heroShieldHp = Math.max(heroShieldHp, Math.round(curMaxHp * 0.12));
        } else if (spell === 'rank2') {
          heroShieldHp = Math.max(heroShieldHp, Math.round(curMaxHp * 0.25));
        } else if (spell === 'ultimate' || spell === 'rank3') {
          enemyAtkDebuffRatio = Math.max(enemyAtkDebuffRatio, 0.35);
          enemyDebuffStacks = Math.min(6, enemyDebuffStacks + 1);
        }
      } else if (mc.id === 'empathmage') {
        const hpRatio = curMaxHp > 0 ? heroHp / curMaxHp : 1;
        if (rank >= 3) {
          extraMult += 0.06; // Harmony: 50% of all 3 stances
        } else if (hpRatio > 0.7) {
          extraMult += 0.12; // Wrath stance +12% ATK
        }
        if (spell === 'rank2') {
          if (hpRatio > 0.7) extraMult += 0.2;
          else heroShieldHp = Math.max(heroShieldHp, Math.round(curMaxHp * 0.15));
        } else if (spell === 'ultimate' || spell === 'rank3') {
          heroHp = Math.min(curMaxHp, heroHp + Math.round(curMaxHp * 0.18)); // Catharsis heal
        }
      } else if (mc.id === 'apocalypse') {
        omenStacks = Math.min(15, omenStacks + (spell === 'basic' ? 2 : 1));
        if (rank >= 2) extraMult += omenStacks * 0.03; // Inevitable End +3% per Omen
        if (rank >= 3 && curTotSec > 0 && curRemSec / curTotSec <= 0.25) extraMult += 0.3; // Boss Aura final 25%
        if (spell === 'rank2') {
          enemyVulnBonus = Math.min(0.35, enemyVulnBonus + 0.15);
          enemyDebuffStacks = Math.min(6, enemyDebuffStacks + 1);
        } else if (spell === 'ultimate' || spell === 'rank3') {
          extraMult += omenStacks * 0.14; // Final Calamity consumes all Omen stacks
          omenStacks = 0;
        }
      }

      const crit = Math.random() < Math.min(1, effCritChance);
      if (mc.id === 'fatemage') {
        fateNonCritStacks = crit ? 0 : Math.min(6, fateNonCritStacks + 1);
      }
      const critMult = mc.id === 'fatemage' && rank >= 3 ? 1.75 : 1.45;
      const baseDmg = Math.max(
        10,
        Math.round(atk * (0.42 + Math.random() * 0.22) * tierMult * extraMult * (crit ? critMult : 1)) + extraFlat
      );

      let bannerText: string | undefined;
      let castColor = pal.magic;
      let castCoreColor = pal.magicCore;
      let castAccentColor = mc.accent;
      if (spell !== 'none') {
        const rs = getClassRankSkills(mc.id);
        if (spell === 'rank3') bannerText = `★ ${rs.rank3Active.enName.toUpperCase()}!`;
        else if (spell === 'rank2') bannerText = `✦ ${rs.rank2Active.enName.toUpperCase()}`;
        else if (spell === 'ultimate') bannerText = `⚡ ${mc.ultimateSpell.name.split('(')[0].trim().toUpperCase()}!`;
        else if (spell === 'basic' && rawPool.length > 1) bannerText = `✦ ${mc.activeSpell.name.split('(')[0].trim().toUpperCase()}`;
        else if (spell === 'neutral_bolt') {
          bannerText = '⚡ ARCANE BARRAGE';
          castColor = '#38bdf8';
          castCoreColor = '#e0f2fe';
          castAccentColor = '#7dd3fc';
        } else if (spell === 'neutral_nova') {
          bannerText = '✦ AETHER NOVA';
          castColor = '#c084fc';
          castCoreColor = '#f5f3ff';
          castAccentColor = '#a855f7';
        } else if (spell === 'neutral_starfall') {
          bannerText = '★ STARFALL SINGULARITY!';
          castColor = '#fbbf24';
          castCoreColor = '#fef9c3';
          castAccentColor = '#f59e0b';
        } else if (spell === 'neutral_prism') {
          bannerText = '✦ PRISMATIC PILLAR!';
          castColor = '#2dd4bf';
          castCoreColor = '#ccfbf1';
          castAccentColor = '#f472b6';
        } else if (spell === 'neutral_eclipse') {
          bannerText = '★ VOID ECLIPSE CATACLYSM!';
          castColor = '#e879f9';
          castCoreColor = '#fdf4ff';
          castAccentColor = '#fbbf24';
        }
      }

      activeCasts.push({
        kind: choreo.kind,
        tier: choreo.tier,
        heroMotion: choreo.motion,
        color: castColor,
        coreColor: castCoreColor,
        accentColor: castAccentColor,
        originX: HERO_X,
        originY: HERO_FEET_Y,
        targetX: monsterX,
        targetY: ENEMY_FEET_Y,
        age: 0,
        duration: choreo.duration,
        impactFrame: choreo.impactFrame,
        impacted: false,
        damage: baseDmg,
        isCrit: crit,
        bannerText,
        customVfxKey: resolveCustomSpellVfxKey(mc.id, spell),
      });
    };

    const renderFrame = (nowTs: number = performance.now()) => {
      const {
        isVisible: visible,
        mageClass: mc,
        classRank: rank,
        encounter: enc,
        activePetId: petId,
        petHealPerWin: petHeal,
        villageLevels: vLevels,
        ambientEnabled: ambOn,
        ambientSound: ambSnd,
        currentBossDamage: curBossDmg,
        timerRunning: running,
        timerPaused: paused,
        remainingSeconds: remSec,
        totalSeconds: totSec,
        isBreak: breakNow,
        armedSpellSlot: spell,
        themeMode: mode,
        reduceMotion: reducedMotion,
        activeQuestProp: curQuestProp,
        onRoadsideReward: rewardCb,
      } = propsRef.current;

      // Save battery/CPU when another tab is open and no focus/break session is running
      if (!visible && !running && !breakNow && !finisherTriggerRef.current && !lootTriggerRef.current && finisherShowFrames <= 0) {
        lastFrameTs = nowTs;
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      // Normalize 60fps simulation pacing (prevents 2x speed on 120Hz Android displays)
      const dtMs = Math.min(48, Math.max(0, nowTs - lastFrameTs));
      lastFrameTs = nowTs;
      frameAccMs += dtMs;
      if (frameAccMs < 13.5) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }
      frameAccMs = Math.min(16.67, frameAccMs - 16.67);

      // Trauma shake always decays in real time (even during hit-stop freeze!)
      if (shakeTrauma > 0) {
        shakeTrauma = Math.max(0, shakeTrauma - 0.048);
      }

      // Hit-stop freeze-frame: hold combat pose briefly while shake & render keep crisp!
      const isFrozen = hitStopFrames > 0;
      if (hitStopFrames > 0) {
        hitStopFrames -= 1;
      } else {
        tick += 1;
      }

      const duelCfg = propsRef.current.duelMode;
      const isActive = duelCfg ? false : running && !paused && !breakNow;
      const maxHp = calcHeroMaxHp();
      if (heroHp > maxHp) heroHp = maxHp;

      if (duelCfg) {
        phase = 'stage_boss';
        liveTownBlend = 0;
        monsterX = ENEMY_X;
        monsterIsStageBoss = true;
        monsterMaxHp = Math.max(1, duelCfg.totalCards);
        monsterHp = Math.max(0, duelCfg.remainingCards);
        const artKind: EnemyArtKind =
          enc.artKind ||
          (enc.tier === 'boss' ? 'boss' : enc.tier === 'miniboss' ? 'miniboss' : enc.tier === 'elite' ? 'elite' : 'monster');
        monsterSpriteId = resolveEnemySpriteId(artKind, enc.id, enc.spriteId);
        monsterNameTh = enc.thName;
        monsterNameEn = enc.name;

        if (duelCfg.heroStrike && duelCfg.heroStrike.key !== lastDuelHeroKey) {
          lastDuelHeroKey = duelCfg.heroStrike.key;
          const isCrit = duelCfg.heroStrike.isCrit;
          const pal = getMagePalette64(mc.id);
          const duelSlot: SpellSlot = isCrit ? 'rank3' : 'basic';
          const choreo = resolveSpellChoreography(mc.id, duelSlot, rank);
          castAnimFrames = Math.max(24, choreo.duration - 2);
          activeCasts.push({
            kind: choreo.kind,
            tier: isCrit ? 4 : 2,
            heroMotion: choreo.motion,
            color: pal.magic,
            coreColor: pal.magicCore,
            accentColor: mc.accent,
            originX: HERO_X,
            originY: HERO_FEET_Y,
            targetX: ENEMY_X,
            targetY: ENEMY_FEET_Y,
            age: 0,
            duration: choreo.duration,
            impactFrame: choreo.impactFrame,
            impacted: false,
            damage: isCrit ? 99 : 45,
            isCrit,
            bannerText: isCrit ? '⚡ CRITICAL RECALL!' : undefined,
            customVfxKey: resolveCustomSpellVfxKey(mc.id, duelSlot),
          });
        }
        if (duelCfg.enemyStrike && duelCfg.enemyStrike.key !== lastDuelEnemyKey) {
          lastDuelEnemyKey = duelCfg.enemyStrike.key;
          launchEnemyCombatAttack(true, visible);
        }
      } else if (breakNow && !prevBreak) {
        prevBreak = true;
        enterInnRest(false);
      } else if (!breakNow && prevBreak) {
        prevBreak = false;
        heroHp = maxHp;
        phase = running ? 'town_depart' : 'town_idle';
        phaseTimer = 0;
        villageAnchorX = VILLAGE_REST_X;
        latestLogTh = '🏡 พักเสร็จแล้ว! พร้อมออกเดินทางจากหมู่บ้าน';
        latestLogEn = '🏡 Rested! Ready to leave the village';
        pushHud();
      }

      if (running && !prevRunning && !breakNow) {
        prevRunning = true;
        finisherShowFrames = 0;
        sessionBossOutcome = 'none';
        if (phase === 'town_idle') {
          phase = 'town_depart';
          phaseTimer = 0;
          villageAnchorX = VILLAGE_REST_X;
          latestLogTh = '🚪 ออกจากหมู่บ้าน มุ่งหน้าสู่เส้นทางผจญภัย!';
          latestLogEn = '🚪 Departing the village onto the adventure road!';
          pushHud();
        }
      } else if (running && !paused && !breakNow && phase === 'town_idle') {
        // Defense-in-depth: never allow hero to remain stuck in town_idle while focus timer is running
        prevRunning = true;
        finisherShowFrames = 0;
        sessionBossOutcome = 'none';
        phase = 'town_depart';
        phaseTimer = 0;
        villageAnchorX = VILLAGE_REST_X;
        latestLogTh = '🚪 ออกจากหมู่บ้าน มุ่งหน้าสู่เส้นทางผจญภัย!';
        latestLogEn = '🚪 Departing the village onto the adventure road!';
        pushHud();
      } else if (!running && prevRunning) {
        prevRunning = false;
        if (!breakNow) {
          phase = 'town_idle';
          villageAnchorX = VILLAGE_REST_X;
          projectiles.length = 0;
          activeCasts.length = 0;
          latestLogTh = '🏡 จบรอบโฟกัส! กลับเข้าสู่หมู่บ้านอย่างปลอดภัย';
          latestLogEn = '🏡 Focus complete! Returned safely to the village';
          pushHud();
        }
      }

      if (finisherTriggerRef.current) {
        const hit = finisherTriggerRef.current;
        finisherTriggerRef.current = null;
        finisherSpriteId = getStageEncounterSpriteId(enc);
        finisherShowFrames = 96;
        monsterX = ENEMY_X;
        enemyHitFlash = 24;
        monsterKnockbackX = 9;
        enemySquashFrames = 14;
        castAnimFrames = 30;
        triggerGameFeel('large');
        spawnVfxBurst(ENEMY_X - 4, ENEMY_FEET_Y - 18, 'explosion', 42, 28);
        spawnVfxBurst(ENEMY_X, ENEMY_FEET_Y - 24, 'sparkle', 36, 26);
        spawnParticles(ENEMY_X, ENEMY_FEET_Y - 18, '#fbbf24', '#f43f5e', 20);
        pops.push({
          x: ENEMY_X - 24,
          y: 26,
          vx: 0.15,
          vy: -0.9,
          gravity: 0.025,
          text: `-${hit.damage}${hit.isCrit ? ' CRIT!' : '!'}`,
          color: hit.isCrit ? '#fef08a' : '#ff9f8e',
          life: 64,
          maxLife: 64,
          isBig: true,
        });
        latestLogTh = `💥 ปิดฉากโฟกัส! ซัดมหาเวทย์ใส่ ${enc.thName} -${hit.damage} DMG!`;
        latestLogEn = `💥 Focus Finisher! Blasted ${enc.name} for -${hit.damage} DMG!`;
        pushHud();
      }

      if (lootTriggerRef.current) {
        const loot = lootTriggerRef.current;
        lootTriggerRef.current = null;
        castAnimFrames = 20;
        triggerGameFeel('small');
        const bx = 136;
        const by = FLOOR_Y_32 - 18;
        spawnVfxBurst(bx, by, 'coin_spin', 26, 28);
        spawnVfxBurst(bx, by - 4, 'sparkle', 34, 26);
        spawnParticles(bx, by, loot.color, '#fef08a', 14);
        pops.push({ x: 96, y: 34, vy: -0.65, gravity: 0.018, text: loot.text, color: loot.color, life: 56, maxLife: 56 });
      }

      if (!isFrozen) {
        if (finisherShowFrames > 0) finisherShowFrames -= 1;
        if (castAnimFrames > 0) castAnimFrames -= 1;
        if (heroHitFlash > 0) heroHitFlash -= 1;
        if (enemyAttackFrames > 0) enemyAttackFrames -= 1;
        if (petAttackFrames > 0) petAttackFrames -= 1;
        if (enemyHitFlash > 0) enemyHitFlash -= 1;
        if (shieldFlash > 0) shieldFlash -= 1;
        if (enemySquashFrames > 0) enemySquashFrames -= 1;
        if (monsterKnockbackX > 0.1) {
          monsterKnockbackX *= 0.8;
        } else {
          monsterKnockbackX = 0;
        }
        if (monsterTrailHp > monsterHp) {
          monsterTrailHp = Math.max(monsterHp, monsterTrailHp - Math.max(0.5, (monsterTrailHp - monsterHp) * 0.1));
        } else {
          monsterTrailHp = monsterHp;
        }
      }

      // Trigger real Stage Boss Encounter ONCE per focus session (never again if already won or lost this session!)
      const elapsedRatio = totSec > 0 ? (totSec - remSec) / totSec : 0;
      const bossTriggerPct = enc.isRaid
        ? totSec <= 20
          ? 0.22
          : 0.34
        : totSec <= 20
          ? 0.3
          : 0.45;
      const bossTriggerReady =
        sessionBossOutcome === 'none' &&
        isActive &&
        totSec > 0 &&
        remSec > 0 &&
        !curQuestProp &&
        elapsedRatio >= bossTriggerPct;

      if (
        bossTriggerReady &&
        phase !== 'stage_boss' &&
        phase !== 'inn_rest' &&
        phase !== 'village_return'
      ) {
        phase = 'stage_boss';
        phaseTimer = 0;
        const activeDdTier = propsRef.current.armedDailyDungeonTier;
        const activeDd = activeDdTier && !enc.isRaid && !enc.isEndless ? getTodayDailyDungeon() : null;
        if (activeDd) {
          monsterSpriteId = activeDd.bossSpriteId;
          monsterNameTh = activeDd.bossThName;
          monsterNameEn = activeDd.bossEnName;
        } else {
          monsterSpriteId = getStageEncounterSpriteId(enc);
          monsterNameTh = enc.thName;
          monsterNameEn = enc.name;
        }
        monsterIsStageBoss = true;
        monsterMaxHp = Math.max(1, enc.maxHp);
        monsterHp = Math.max(1, enc.maxHp - curBossDmg);
        monsterTrailHp = monsterHp;
        monsterX = LOGICAL_W + 68;
        monsterKnockbackX = 0;
        enemySquashFrames = 0;
        // Stage boss ATK depends purely on Raid Tier / Endless Floor / Chapter & Boss Tier!
        const chapterAtkTable = [10, 16, 23, 31, 40, 48, 56, 64, 73, 82];
        const raidAtkTable = [18, 28, 38, 48, 60];
        const chapterBaseAtk = enc.isRaid
          ? raidAtkTable[Math.max(0, Math.min(4, (enc.indexInChapter || 1) - 1))]
          : enc.isEndless
            ? 12 + (enc.endlessFloor || 1) * 3.4
            : chapterAtkTable[Math.max(0, Math.min(9, (enc.chapterId || 1) - 1))];
        const tierAtkBonus = enc.isRaid
          ? 1.18
          : enc.tier === 'boss'
            ? 1.55
            : enc.tier === 'miniboss'
              ? 1.38
              : enc.tier === 'elite'
                ? 1.24
                : 0.95;
        monsterAtk = Math.max(8, Math.round(chapterBaseAtk * tierAtkBonus));
        attackCooldown = totSec <= 20 ? 22 : 34;
        petAttackCooldown = totSec <= 20 ? 52 : 76;
        enemyCounterCooldown = totSec <= 20 ? 50 : 70;
        projectiles.length = 0;
        for (let i = 0; i < passingProps.length; i++) {
          if (passingProps[i].x > 130 && passingProps[i].fadeLife === undefined) {
            passingProps[i].fadeLife = 24;
            passingProps[i].maxFadeLife = 24;
          }
        }
        latestLogTh = enc.isRaid
          ? `🔥 เรดบอสปรากฏกาย! ${enc.thName} แผ่รังสีสังหารทั่วสมรภูมิ!`
          : activeDd
            ? `🏰 บอสดันเจี้ยนปรากฏกาย! ${activeDd.bossThName} ขวางทาง — เข้าต่อสู้!`
            : `👹 พบอสูรประจำด่าน! ${enc.thName} ปรากฏตัวขวางทาง — เข้าต่อสู้!`;
        latestLogEn = enc.isRaid
          ? `🔥 Raid Boss Emerged! ${enc.name} unleashes its terrifying aura!`
          : activeDd
            ? `🏰 Dungeon Boss Emerged! ${activeDd.bossEnName} blocks the path — Battle!`
            : `👹 Stage Boss Appeared! ${enc.name} blocks the path — Battle!`;
        pushHud();
      }

      if (curQuestProp && curQuestProp !== lastQuestProp) {
        if (lastQuestProp && questPropX > -44 && questPropX < LOGICAL_W + 44) {
          passingProps.push({ kind: lastQuestProp, x: questPropX, fadeLife: 28, maxFadeLife: 28 });
        }
        lastQuestProp = curQuestProp;
        questPropX = LOGICAL_W + 68;
      } else if (!curQuestProp && lastQuestProp) {
        if (questPropX > -44 && questPropX < LOGICAL_W + 44) {
          spawnVfxBurst(questPropX, FLOOR_Y_32 - 16, 'sparkle', 30, 22);
          passingProps.push({ kind: lastQuestProp, x: questPropX, fadeLife: 28, maxFadeLife: 28 });
        }
        travelFramesUntilEvent = Math.max(travelFramesUntilEvent, 120);
        lastQuestProp = null;
      }

      // Autonomous Adventure State Machine
      let isScrollingRoad = false;
      let heroAction: 'idle' | 'walk' | 'cast' = castAnimFrames > 0 ? 'cast' : 'idle';

      if (isFrozen) {
        // Hold combat pose during hit-stop freeze frames
      } else if (breakNow) {
        phase = 'inn_rest';
        villageAnchorX = VILLAGE_REST_X;
        if (heroHp < maxHp && tick % 8 === 0) {
          heroHp = Math.min(maxHp, heroHp + Math.max(2, Math.ceil(maxHp * 0.04)));
          if (tick % 32 === 0) pushHud();
        }
      } else if (phase === 'town_idle') {
        villageAnchorX = VILLAGE_REST_X;
        if (heroHp < maxHp && tick % 12 === 0) {
          heroHp = Math.min(maxHp, heroHp + 2);
          if (tick % 36 === 0) pushHud();
        }
      } else if (phase === 'town_depart') {
        if (isActive) {
          phaseTimer += 1;
          isScrollingRoad = true;
          heroAction = castAnimFrames > 0 ? 'cast' : 'walk';
          scrollX += ROAD_SCROLL_SPEED;
          villageAnchorX -= ROAD_SCROLL_SPEED;
          if (villageAnchorX < -268 || phaseTimer > 540) {
            phase = 'travel';
            phaseTimer = 0;
            travelFramesUntilEvent = 260 + Math.floor(Math.random() * 190);
            latestLogTh = '🥾 กำลังเดินทางสำรวจเส้นทาง...';
            latestLogEn = '🥾 Exploring the wild road ahead...';
            pushHud();
          }
        }
      } else if (phase === 'travel') {
        const questParked = Boolean(curQuestProp && questPropX <= QUEST_PARK_X);
        if (isActive && !questParked) {
          isScrollingRoad = true;
          heroAction = castAnimFrames > 0 ? 'cast' : 'walk';
          const step = curQuestProp ? Math.min(ROAD_SCROLL_SPEED, Math.max(0, questPropX - QUEST_PARK_X)) : ROAD_SCROLL_SPEED;
          scrollX += step;
          travelManaRegenTicks += 1;
          if (travelManaRegenTicks >= 360) {
            travelManaRegenTicks = 0;
            const curMp = syncLiveMana();
            const maxMp = Math.max(100, propsRef.current.heroMaxMana || 100);
            if (curMp < maxMp && rewardCb) {
              liveManaTracker = Math.min(maxMp, curMp + 3);
              rewardCb({
                kind: 'travel_mana_regen',
                xp: 0,
                shards: 0,
                runeStones: 0,
                bossChipDmg: 0,
                manaGain: 3,
                monsterNameTh: '',
                monsterNameEn: '',
                won: true,
              });
            }
          }
          eventPropSpawnCooldown -= 1;
          if (eventPropSpawnCooldown <= 0 && passingProps.length < 2) {
            const activeDdForProp =
              propsRef.current.armedDailyDungeonTier && !enc.isRaid && !enc.isEndless
                ? getTodayDailyDungeon()
                : null;
            const chapterProps =
              activeDdForProp && activeDdForProp.themeProps.length > 0
                ? activeDdForProp.themeProps
                : getChapterEventProps(enc.chapterId);
            const activeOnScreen = new Set(passingProps.map((pp) => pp.kind));
            const recentSet = new Set(recentSpawnedEventProps.slice(-3));
            const freshPool = chapterProps.filter((k) => !activeOnScreen.has(k) && !recentSet.has(k));
            const pool = freshPool.length > 0 ? freshPool : chapterProps.filter((k) => !activeOnScreen.has(k));
            const pickFrom = pool.length > 0 ? pool : chapterProps;
            const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)];
            recentSpawnedEventProps.push(picked);
            if (recentSpawnedEventProps.length > 6) recentSpawnedEventProps.shift();
            passingProps.push({ kind: picked, x: LOGICAL_W + 42 });
            propsRef.current.onEventPropPassed?.(picked);
            eventPropSpawnCooldown = 340 + Math.floor(Math.random() * 180);
          }
          if (curQuestProp && questPropX > QUEST_PARK_X) {
            questPropX = Math.max(QUEST_PARK_X, questPropX - step);
          }

          if (!curQuestProp) {
            travelFramesUntilEvent -= 1;
            if (travelFramesUntilEvent <= 0) {
              const propInCombatZone = passingProps.some((pp) => pp.x > 140);
              if (propInCombatZone) {
                travelFramesUntilEvent = 24;
              } else {
              const needHeal = heroHp <= maxHp * 0.30;
              const curMana = propsRef.current.heroMana ?? 100;
              const curMaxMana = Math.max(1, propsRef.current.heroMaxMana ?? 100);
              const manaRatio = curMana / curMaxMana;
              const fountainChance = manaRatio < 0.5 ? 0.38 : manaRatio < 0.9 ? 0.24 : 0.14;
              const canRandomVillage = villageStopCooldownEvents <= 0 && heroHp < maxHp * 0.85;
              const roll = Math.random();
              if (needHeal) {
                phase = 'village_stop';
                phaseTimer = 0;
                villageStopCooldownEvents = 5;
                villageAnchorX = LOGICAL_W + 170;
                latestLogTh = '🏡 เจอหมู่บ้านข้างทาง! กำลังแวะพักเติมพลัง...';
                latestLogEn = '🏡 Spotted a roadside village! Stopping to rest...';
                pushHud();
              } else if (sessionBossOutcome === 'won' && roll < 0.7) {
                // Post-Boss Victory Patrol: discover roadside Treasure/Shrine/Merchant Loot Assets!
                villageStopCooldownEvents = Math.max(0, villageStopCooldownEvents - 1);
                activeLootDef = LOOT_ASSETS[Math.floor(Math.random() * LOOT_ASSETS.length)];
                lootPropKind = activeLootDef.prop;
                lootTitleTh = activeLootDef.th;
                lootTitleEn = activeLootDef.en;
                lootPropX = LOGICAL_W + 60;
                phase = 'loot_stop';
                phaseTimer = 0;
                latestLogTh = `🎁 พบ ${lootTitleTh} กลางทาง! กำลังแวะเก็บของรางวัล...`;
                latestLogEn = `🎁 Discovered ${lootTitleEn} on the road! Collecting loot...`;
                pushHud();
              } else if (roll < fountainChance) {
                villageStopCooldownEvents = Math.max(0, villageStopCooldownEvents - 1);
                phase = 'fountain_rest';
                phaseTimer = 0;
                fountainX = LOGICAL_W + 60;
                latestLogTh = '⛲ พบน้ำพุแห่งเวทย์มนตร์ข้างทาง! กำลังแวะเติมมานา...';
                latestLogEn = '⛲ Spotted a Magic Fountain! Stopping to restore Mana...';
                pushHud();
              } else if (canRandomVillage && roll < fountainChance + 0.06) {
                phase = 'village_stop';
                phaseTimer = 0;
                villageStopCooldownEvents = 5;
                villageAnchorX = LOGICAL_W + 170;
                latestLogTh = '🏡 เจอหมู่บ้านข้างทาง! กำลังแวะพักเติมพลัง...';
                latestLogEn = '🏡 Spotted a roadside village! Stopping to rest...';
                pushHud();
              } else if (sessionBossOutcome === 'won') {
                // Peaceful patrol after winning: pick another loot asset instead of heavy combat
                villageStopCooldownEvents = Math.max(0, villageStopCooldownEvents - 1);
                activeLootDef = LOOT_ASSETS[Math.floor(Math.random() * LOOT_ASSETS.length)];
                lootPropKind = activeLootDef.prop;
                lootTitleTh = activeLootDef.th;
                lootTitleEn = activeLootDef.en;
                lootPropX = LOGICAL_W + 60;
                phase = 'loot_stop';
                phaseTimer = 0;
                latestLogTh = `🎁 พบ ${lootTitleTh} กลางทาง! กำลังแวะเก็บของรางวัล...`;
                latestLogEn = `🎁 Discovered ${lootTitleEn} on the road! Collecting loot...`;
                pushHud();
              } else {
                villageStopCooldownEvents = Math.max(0, villageStopCooldownEvents - 1);
                pickRoadsideMonster();
                phase = 'skirmish';
                phaseTimer = 0;
                monsterX = LOGICAL_W + 68;
                attackCooldown = 34;
                petAttackCooldown = 78;
                enemyCounterCooldown = 68;
                latestLogTh = `⚔️ เจอ${monsterNameTh}กลางทาง! เข้าปะทะทันที`;
                latestLogEn = `⚔️ Ambush! Fighting ${monsterNameEn} on the road`;
                pushHud();
              }
              }
            }
          }
        }
      } else if (phase === 'loot_stop') {
        if (isActive) {
          if (lootPropX > LOOT_PARK_X) {
            isScrollingRoad = true;
            heroAction = 'walk';
            const step = Math.min(ROAD_SCROLL_SPEED, lootPropX - LOOT_PARK_X);
            scrollX += step;
            lootPropX -= step;
          } else {
            phaseTimer += 1;
            heroAction = phaseTimer >= 16 && phaseTimer <= 58 ? 'cast' : 'idle';
            if (phaseTimer === 24) {
              const chapterMult = enc.isEndless
                ? 2.25
                : 1 + Math.max(0, Math.min(10, enc.chapterId || 1) - 1) * 0.22;
              const curMaxMp = Math.max(100, propsRef.current.heroMaxMana ?? 100);
              const lootShards = Math.round(activeLootDef.shards * chapterMult);
              const lootXpMod = getEncounterXpModifier(propsRef.current.heroLevel, enc).multiplier;
              const lootXp = Math.max(1, Math.round(activeLootDef.xp * 0.22 * chapterMult * lootXpMod));
              const lootMp = activeLootDef.mp > 0 ? Math.round((activeLootDef.mp / 100) * curMaxMp) : 0;
              const droppedRune = Math.random() < activeLootDef.runeChance ? 1 : 0;
              spawnVfxBurst(lootPropX, FLOOR_Y_32 - 16, 'coin_spin', 28, 28);
              spawnVfxBurst(lootPropX, FLOOR_Y_32 - 20, 'sparkle', 34, 26);
              spawnParticles(lootPropX, FLOOR_Y_32 - 14, '#fbbf24', '#38bdf8', 16);
              const popParts = [
                lootShards > 0 ? `+${lootShards}✦` : '',
                lootXp > 0 ? `+${lootXp}XP` : '',
                lootMp > 0 ? `+${lootMp}MP` : '',
                droppedRune ? '+1🪨' : '',
              ]
                .filter(Boolean)
                .join(' ');
              pops.push({ x: HERO_X + 6, y: HERO_FEET_Y - 36, text: popParts, color: '#fef08a', life: 56 });
              latestLogTh = `🎁 เก็บของจาก ${lootTitleTh}! (${popParts})`;
              latestLogEn = `🎁 Looted ${lootTitleEn}! (${popParts})`;
              pushHud();
              if (rewardCb) {
                rewardCb({
                  kind: 'roadside_loot',
                  xp: lootXp,
                  shards: lootShards,
                  runeStones: droppedRune,
                  manaGain: lootMp,
                  bossChipDmg: 0,
                  monsterNameTh: lootTitleTh,
                  monsterNameEn: lootTitleEn,
                  won: true,
                });
              }
            }
            if (phaseTimer > 76) {
              passingProps.push({ kind: lootPropKind, x: lootPropX, fadeLife: 28, maxFadeLife: 28 });
              phase = 'travel';
              phaseTimer = 0;
              travelFramesUntilEvent = 220 + Math.floor(Math.random() * 140);
              latestLogTh = '🥾 ออกเดินสำรวจหาสมบัติต่อ...';
              latestLogEn = '🥾 Strolling along the road for more treasures...';
              pushHud();
            }
          }
        }
      } else if (phase === 'village_return') {
        if (isActive) {
          if (villageAnchorX > VILLAGE_REST_X) {
            isScrollingRoad = true;
            heroAction = 'walk';
            const step = Math.min(ROAD_SCROLL_SPEED, villageAnchorX - VILLAGE_REST_X);
            scrollX += step;
            villageAnchorX -= step;
          } else {
            phaseTimer += 1;
            heroAction = 'idle';
            if (phaseTimer === 20) {
              heroHp = maxHp;
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 16, 'heal_aura', 34, 28);
              spawnVfxBurst(HERO_X + 4, HERO_FEET_Y - 22, 'sparkle', 34, 26);
              pops.push({ x: HERO_X - 8, y: HERO_FEET_Y - 36, text: 'VICTORY!', color: '#fef08a', life: 54 });
              latestLogTh =
                remSec > 12
                  ? '🏡 กลับถึงหมู่บ้านฉลองชัยแล้ว! พักสักครู่แล้วออกเดินเก็บสมบัติต่อ'
                  : '🏡 กลับถึงหมู่บ้านอย่างปลอดภัย รอครบเวลาโฟกัส!';
              latestLogEn =
                remSec > 12
                  ? '🏡 Returned to village victorious! Heading out for loot shortly'
                  : '🏡 Safely home in the village until focus ends!';
              pushHud();
            }
            if (phaseTimer > 145 && remSec > 12) {
              phase = 'town_depart';
              phaseTimer = 0;
              latestLogTh = '🎁 ยังมีเวลาเหลือ! ออกเดินสำรวจหาสมบัติและน้ำพุต่อ...';
              latestLogEn = '🎁 Time to spare! Exploring the road for loot & fountains...';
              pushHud();
            }
          }
        }
      } else if (phase === 'fountain_rest') {
        if (isActive) {
          if (fountainX > FOUNTAIN_PARK_X) {
            isScrollingRoad = true;
            heroAction = 'walk';
            const step = Math.min(ROAD_SCROLL_SPEED, fountainX - FOUNTAIN_PARK_X);
            scrollX += step;
            fountainX -= step;
          } else {
            phaseTimer += 1;
            heroAction = phaseTimer >= 16 && phaseTimer <= 96 ? 'cast' : 'idle';
            if (phaseTimer > 18 && phaseTimer < 98 && tick % 6 === 0) {
              // Flowing arcane mana droplets drawn from the Magic Fountain to the hero
              emitParticle(
                fountainX - 6 + (Math.random() - 0.5) * 8,
                FLOOR_Y_32 - 12 - Math.random() * 14,
                -(1.25 + Math.random() * 0.7),
                (Math.random() - 0.5) * 0.45,
                tick % 12 === 0 ? '#e879f9' : '#38bdf8',
                tick % 18 === 0 ? 2 : 1,
                36,
                36
              );
            }
            if (phaseTimer === 24) {
              const curMaxMp = Math.max(100, propsRef.current.heroMaxMana ?? 100);
              const mpGain = Math.max(20, Math.round(curMaxMp * (0.2 + Math.random() * 0.08)));
              const hpRefresh = Math.round(maxHp * 0.16);
              heroHp = Math.min(maxHp, heroHp + hpRefresh);
              spawnVfxBurst(fountainX, FLOOR_Y_32 - 16, 'water_splash', 32, 26);
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'heal_aura', 34, 30);
              spawnVfxBurst(HERO_X + 6, HERO_FEET_Y - 18, 'sparkle', 30, 26);
              spawnParticles(fountainX, FLOOR_Y_32 - 14, '#38bdf8', '#c084fc', 16);
              pops.push({ x: HERO_X - 8, y: HERO_FEET_Y - 36, text: `+${mpGain} MP`, color: '#38bdf8', life: 56 });
              latestLogTh = `⛲ น้ำพุแห่งเวทย์มนตร์! ฟื้นฟู +${mpGain} MP พร้อมร่ายเวทย์ต่อ`;
              latestLogEn = `⛲ Magic Fountain! Restored +${mpGain} MP for spellcasting!`;
              pushHud();
              if (rewardCb) {
                rewardCb({
                  kind: 'magic_fountain',
                  xp: 0,
                  shards: 0,
                  runeStones: 0,
                  bossChipDmg: 0,
                  manaGain: mpGain,
                  monsterNameTh: 'น้ำพุแห่งเวทย์มนตร์',
                  monsterNameEn: 'Magic Fountain',
                  won: true,
                });
              }
            }
            if (phaseTimer > 165) {
              passingProps.push({ kind: 'magic_fountain', x: fountainX });
              phase = 'travel';
              phaseTimer = 0;
              travelFramesUntilEvent = 270 + Math.floor(Math.random() * 190);
              latestLogTh = '✨ พลังมานาเปี่ยมล้น! ออกเดินทางต่อ...';
              latestLogEn = '✨ Mana renewed! Continuing along the trail...';
              pushHud();
            }
          }
        }
      } else if (phase === 'village_stop') {
        if (isActive) {
          if (villageAnchorX > VILLAGE_REST_X) {
            isScrollingRoad = true;
            heroAction = 'walk';
            const step = Math.min(ROAD_SCROLL_SPEED, villageAnchorX - VILLAGE_REST_X);
            scrollX += step;
            villageAnchorX -= step;
          } else {
            phaseTimer += 1;
            heroAction = 'idle';
            if (phaseTimer === 24) {
              const healAmt = Math.round(maxHp * 0.45);
              heroHp = Math.min(maxHp, heroHp + healAmt);
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'heal_aura', 34, 28);
              pops.push({ x: HERO_X - 6, y: HERO_FEET_Y - 34, text: `+${healAmt} HP`, color: '#6ee7b7', life: 48 });
              latestLogTh = `🏡 แวะหมู่บ้านข้างทาง ฟื้น +${healAmt} HP พร้อมออกเดินทางต่อ!`;
              latestLogEn = `🏡 Village stop! Restored +${healAmt} HP before heading out`;
              pushHud();
            }
            if (phaseTimer > 195) {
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
            monsterX = Math.max(ENEMY_X, monsterX - 2.6);
            heroAction = 'idle';
          } else {
            heroAction = castAnimFrames > 0 ? 'cast' : 'idle';

            if (monsterHp <= 0) {
              phaseTimer += 1;
              if (phaseTimer === 1) {
                skirmishWins += 1;
                const droppedRune = Math.random() < monsterRuneChance ? 1 : 0;
                if (petId && petHeal > 0) {
                  heroHp = Math.min(maxHp, heroHp + petHeal);
                  pops.push({ x: PET_X - 4, y: HERO_FEET_Y - 26, text: `+${petHeal}HP`, color: '#6ee7b7', life: 40 });
                }
                spawnVfxBurst(monsterX, ENEMY_FEET_Y - 16, 'explosion', 36, 26);
                spawnVfxBurst(monsterX, ENEMY_FEET_Y - 22, 'coin_spin', 26, 28);
                pops.push({
                  x: monsterX - 22,
                  y: 28,
                  text: `+${monsterXpReward}XP +${monsterShardReward}✦${droppedRune ? ' +1🪨' : ''}`,
                  color: '#fef08a',
                  life: 56,
                });
                latestLogTh = `🏆 ชนะ${monsterNameTh}! +${monsterXpReward} XP · +${monsterShardReward} Shards${droppedRune ? ' · +1 หินรูน' : ''}`;
                latestLogEn = `🏆 Beat ${monsterNameEn}! +${monsterXpReward} XP · +${monsterShardReward} Shards${droppedRune ? ' · +1 Rune' : ''}`;
                pushHud();
                if (rewardCb) {
                  rewardCb({
                    kind: 'skirmish',
                    xp: monsterXpReward,
                    shards: monsterShardReward,
                    runeStones: droppedRune,
                    bossChipDmg: 0,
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
                travelFramesUntilEvent = 280 + Math.floor(Math.random() * 200);
                pushHud();
              }
            } else {
              attackCooldown -= 1;
              if (attackCooldown <= 0) {
                launchHeroSkirmishSpell(false);
                attackCooldown = spell !== 'none' ? 54 : 70;
              }

              // Pet Companion fires elemental bolt or Signature Skill (every 2nd attack)!
              if (petId) {
                petAttackCooldown -= 1;
                if (petAttackCooldown <= 0) {
                  launchPetCombatAttack(petId, false, visible);
                  petAttackCooldown = 104;
                }
              }

              // FFV Party Allies periodically contribute scaled assist spells (35-50% hero output)
              const activeAllies = propsRef.current.partyAllies || [];
              for (let ai = 0; ai < Math.min(2, activeAllies.length); ai++) {
                allyCooldowns[ai] -= 1;
                if (allyCooldowns[ai] <= 0) {
                  launchPartyAllyAttack(ai, activeAllies[ai], false, visible);
                  allyCooldowns[ai] = 128 + ai * 34;
                }
              }

              enemyCounterCooldown -= 1;
              if (enemyCounterCooldown <= 0) {
                launchEnemyCombatAttack(false, visible);
                enemyCounterCooldown = 84 + Math.floor(Math.random() * 34);
              }
            }
          }
        }
      } else if (phase === 'stage_boss') {
        if (isActive) {
          if (monsterX > ENEMY_X) {
            monsterX = Math.max(ENEMY_X, monsterX - 1.8);
            heroAction = 'idle';
          } else if (monsterHp <= 0 || sessionBossOutcome === 'won') {
            // Stage Boss Defeated Live! Celebrate -> walk back to village!
            phaseTimer += 1;
            heroAction = 'idle';
            if (phaseTimer === 1) {
              sessionBossOutcome = 'won';
              skirmishWins += 1;
              projectiles.length = 0;
              activeCasts.length = 0;
              triggerGameFeel('large');
              spawnVfxBurst(monsterX, ENEMY_FEET_Y - 18, 'explosion', 44, 28);
              spawnVfxBurst(monsterX, ENEMY_FEET_Y - 24, 'coin_spin', 30, 30);
              spawnParticles(monsterX, ENEMY_FEET_Y - 16, '#fbbf24', '#38bdf8', 22);
              pops.push({
                x: monsterX - 24,
                y: 26,
                text: 'BOSS SLAIN!',
                color: '#fef08a',
                life: 64,
                maxLife: 64,
                isBig: true,
              });
              latestLogTh = `🏆 ปราบ ${monsterNameTh} สำเร็จ! กำลังเดินทางกลับหมู่บ้าน...`;
              latestLogEn = `🏆 Defeated ${monsterNameEn}! Marching back to the village...`;
              pushHud();
            }
            if (phaseTimer > 76) {
              phase = 'village_return';
              phaseTimer = 0;
              villageAnchorX = LOGICAL_W + 170;
              pushHud();
            }
          } else {
            heroAction = castAnimFrames > 0 ? 'cast' : 'idle';
            attackCooldown -= 1;
            if (attackCooldown <= 0) {
              launchHeroSkirmishSpell(true);
              attackCooldown =
                totSec <= 20 ? (spell !== 'none' ? 32 : 42) : spell !== 'none' ? 56 : 70;
            }

            if (petId) {
              petAttackCooldown -= 1;
              if (petAttackCooldown <= 0) {
                launchPetCombatAttack(petId, true, visible);
                petAttackCooldown = totSec <= 20 ? 64 : 108;
              }
            }

            const activeAllies = propsRef.current.partyAllies || [];
            for (let ai = 0; ai < Math.min(2, activeAllies.length); ai++) {
              allyCooldowns[ai] -= 1;
              if (allyCooldowns[ai] <= 0) {
                launchPartyAllyAttack(ai, activeAllies[ai], true, visible);
                allyCooldowns[ai] = totSec <= 20 ? 78 + ai * 22 : 136 + ai * 36;
              }
            }

            enemyCounterCooldown -= 1;
            if (enemyCounterCooldown <= 0) {
              launchEnemyCombatAttack(true, visible);
              enemyCounterCooldown =
                totSec <= 20 ? 58 + Math.floor(Math.random() * 18) : 86 + Math.floor(Math.random() * 28);
            }
          }
        }
      } else if (phase === 'inn_rest') {
        villageAnchorX = VILLAGE_REST_X;
        heroAction = 'idle';
        if (isActive) {
          phaseTimer += 1;
          const innLvl = vLevels?.inn || 1;
          const healDiv = Math.max(14, 28 - (innLvl - 1) * 3);
          if (tick % 6 === 0 && heroHp < maxHp) {
            const stepHeal = Math.max(4, Math.ceil(maxHp / healDiv));
            heroHp = Math.min(maxHp, heroHp + stepHeal);
            if (tick % 24 === 0) {
              spawnVfxBurst(HERO_X, HERO_FEET_Y - 14, 'heal_aura', 30, 22);
              pops.push({ x: HERO_X - 4, y: HERO_FEET_Y - 30, text: `+${stepHeal}`, color: '#6ee7b7', life: 28 });
              pushHud();
            }
          }

          if (heroHp >= maxHp && phaseTimer > Math.max(130, 210 - (innLvl - 1) * 18)) {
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
      // UPDATE PROJECTILE COMBAT & VFX LIFETIMES (paused during hit-stop!)
      // ──────────────────────────────────────────────────────────────────
      if (!isFrozen) {
        if (visible && heroAction === 'walk' && tick % 14 === 0) {
          const pal = getMagePalette64(mc.id);
          emitParticle(
            HERO_X - 4,
            HERO_FEET_Y - 2,
            -0.6 - Math.random() * 0.35,
            -0.25 - Math.random() * 0.25,
            pal.magicCore,
            1,
            14,
            14
          );
        }

        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.life -= 1;
          p.age += 1;
          p.x += p.vx;
          p.y += p.vy;

          if (visible && tick % 2 === 0) {
            emitParticle(
              p.x,
              p.y,
              (Math.random() - 0.5) * 0.35,
              (Math.random() - 0.5) * 0.35,
              p.color,
              p.isUltimate ? 2 : 1,
              10,
              10
            );
          }

          if (p.fromEnemy && p.x <= HERO_X + 14) {
            const gearCount = propsRef.current.equippedGearCount || 0;
            const riftDodgeBonus = mc.id === 'riftwalker' ? 0.08 : 0;
            const guardChance = Math.min(0.5, 0.1 + (rank - 1) * 0.04 + gearCount * 0.025 + heroGuardBoost + riftDodgeBonus);
            heroGuardBoost = 0; // consumed on incoming hit
            const dodgedByBlink = phaseBlinkDodge;
            phaseBlinkDodge = false;
            const blocked = dodgedByBlink || Math.random() < guardChance;
            if (blocked) {
              shieldFlash = 16;
              triggerGameFeel('small');
              if (visible) {
                spawnVfxBurst(HERO_X + 14, p.y, 'sparkle', 24, 18);
                pops.push({
                  x: HERO_X + 2,
                  y: HERO_FEET_Y - 34,
                  vy: -0.6,
                  gravity: 0.02,
                  text: dodgedByBlink || mc.id === 'riftwalker' ? 'PHASE!' : 'GUARD',
                  color: dodgedByBlink || mc.id === 'riftwalker' ? '#67e8f9' : '#fef08a',
                  life: 32,
                  maxLife: 32,
                });
              }
            } else {
              let incomingDmg = p.damage;
              if (enemyAtkDebuffRatio > 0) {
                incomingDmg = Math.max(1, Math.round(incomingDmg * (1 - Math.min(0.45, enemyAtkDebuffRatio))));
              }
              if (mc.id === 'mirrormage') {
                incomingDmg = Math.max(1, Math.round(incomingDmg * 0.88)); // Polished Ward -12%
                const reflectPct = Math.max(heroReflectRatio, rank >= 2 ? 0.25 : 0);
                heroReflectRatio = 0;
                if (reflectPct > 0 && monsterHp > 0) {
                  const reflected = Math.max(3, Math.round(incomingDmg * reflectPct));
                  monsterHp = Math.max(0, monsterHp - reflected);
                  if (visible) {
                    pops.push({ x: monsterX - 8, y: 28, vy: -0.65, gravity: 0.02, text: `REFLECT -${reflected}`, color: '#67e8f9', life: 32, maxLife: 32 });
                  }
                }
              } else if (mc.id === 'shadowarch') {
                incomingDmg = Math.max(1, Math.round(incomingDmg * (heroShieldHp > 0 && rank >= 2 ? 0.76 : 0.9)));
              } else if (mc.id === 'empathmage') {
                const hpRatio = maxHp > 0 ? heroHp / maxHp : 1;
                if (rank >= 3) incomingDmg = Math.max(1, Math.round(incomingDmg * 0.92));
                else if (hpRatio <= 0.7) incomingDmg = Math.max(1, Math.round(incomingDmg * 0.85));
              }

              // Absorb with HP Shield (Shadow Architect / Empath Mage)
              if (heroShieldHp > 0) {
                const absorbed = Math.min(heroShieldHp, incomingDmg);
                heroShieldHp -= absorbed;
                incomingDmg -= absorbed;
                shieldFlash = 14;
                if (heroShieldHp <= 0 && mc.id === 'shadowarch' && rank >= 3 && monsterHp > 0) {
                  // Living Fortress: shield break shadow explosion!
                  const boom = Math.max(10, Math.round(propsRef.current.heroAttackPower * 0.65));
                  monsterHp = Math.max(0, monsterHp - boom);
                  if (visible) {
                    spawnVfxBurst(monsterX - 4, ENEMY_FEET_Y - 18, 'explosion', 36, 20);
                    pops.push({ x: monsterX - 10, y: 24, vy: -0.7, gravity: 0.02, text: `FORTRESS -${boom}!`, color: '#cbd5e1', life: 34, maxLife: 34, isBig: true });
                  }
                }
              }

              heroHitFlash = p.heavyShake ? 16 : 12;
              triggerGameFeel(p.heavyShake ? 'large' : 'small');
              heroHp = Math.max(0, heroHp - incomingDmg);
              if (p.slowHeroTicks && !(mc.id === 'apocalypse' && rank >= 3)) {
                attackCooldown += p.slowHeroTicks;
              }
              if (visible) {
                if (p.customImpactVfxKey) {
                  spawnVfxBurst(HERO_X + 2, HERO_FEET_Y - 20, 'hit_impact', p.heavyShake ? 78 : 62, 26, p.customImpactVfxKey);
                } else {
                  spawnVfxBurst(HERO_X + 4, p.y, 'hit_impact', 22, 18);
                }
                pops.push({
                  x: HERO_X - 4,
                  y: HERO_FEET_Y - 34,
                  vx: -0.2,
                  vy: -0.75,
                  gravity: 0.028,
                  text: incomingDmg > 0 ? `-${incomingDmg}${p.heavyShake ? '!' : ''}` : 'SHIELD!',
                  color: incomingDmg > 0 ? '#fb7185' : '#cbd5e1',
                  life: 36,
                  maxLife: 36,
                  isBig: Boolean(p.heavyShake),
                });
              }
              if (heroHp <= 0) {
                const diedToBoss = phase === 'stage_boss';
                projectiles.splice(i, 1);
                if (diedToBoss) {
                  sessionBossOutcome = 'lost';
                  if (rewardCb) {
                    rewardCb({
                      kind: 'boss_hero_defeated',
                      xp: 0,
                      shards: 0,
                      runeStones: 0,
                      bossChipDmg: 0,
                      monsterNameTh,
                      monsterNameEn,
                      won: false,
                    });
                  }
                }
                enterInnRest(true, diedToBoss);
                break;
              } else {
                pushHud();
              }
            }
            projectiles.splice(i, 1);
          } else if (!p.fromEnemy && (phase === 'skirmish' || phase === 'stage_boss') && monsterHp > 0 && p.x >= monsterX - 12) {
            enemyHitFlash = p.isUltimate ? 14 : 10;
            monsterKnockbackX = Math.min(9, monsterKnockbackX + (p.isUltimate ? 5.5 : 2.5));
            enemySquashFrames = 8;
            triggerGameFeel(p.isUltimate ? 'large' : 'small');
            const bossArmorMult =
              phase !== 'stage_boss' || totSec <= 20
                ? 1.0
                : enc.isRaid || enc.tier === 'boss'
                  ? 0.62
                  : enc.tier === 'miniboss'
                    ? 0.72
                    : enc.tier === 'elite'
                      ? 0.8
                      : 0.88;
            const petBossScale = totSec <= 20 ? 0.28 : 0.16;
            const appliedDmg =
              phase === 'stage_boss' ? Math.max(2, Math.round(p.damage * petBossScale * bossArmorMult)) : p.damage;
            monsterHp = Math.max(0, monsterHp - appliedDmg);
            if (p.delayEnemyTicks) {
              enemyCounterCooldown += p.delayEnemyTicks;
              if (visible) {
                pops.push({ x: monsterX - 12, y: 24, vy: -0.4, gravity: 0.01, text: 'CHILL!', color: '#67e8f9', life: 30, maxLife: 30 });
              }
            }
            if (p.burnTicks) {
              enemyBurnTicks = Math.max(enemyBurnTicks, p.burnTicks);
              enemyBurnTimer = 42;
            }
            if (phase === 'stage_boss' && rewardCb && sessionBossOutcome === 'none') {
              rewardCb({
                kind: 'boss_hit',
                xp: 0,
                shards: 0,
                runeStones: 0,
                bossChipDmg: appliedDmg,
                monsterNameTh,
                monsterNameEn,
                won: true,
              });
            }
            if (visible) {
              if (p.customImpactVfxKey) {
                spawnVfxBurst(monsterX - 2, ENEMY_FEET_Y - 22, 'explosion', 64, 24, p.customImpactVfxKey);
              } else {
                spawnVfxBurst(monsterX - 4, p.y, p.isUltimate ? 'explosion' : 'hit_impact', p.isUltimate ? 30 : 22, 20);
              }
              spawnParticles(monsterX - 4, p.y, p.color, p.coreColor, p.isUltimate ? 14 : 9);
              pops.push({
                x: monsterX - 10 + Math.random() * 10,
                y: 36 + Math.random() * 6,
                vx: (Math.random() - 0.3) * 0.45,
                vy: -0.85,
                gravity: 0.032,
                text: `${p.isGuaranteedCrit ? 'CRIT ' : ''}-${appliedDmg}${p.isUltimate ? '!' : ''}`,
                color: p.isGuaranteedCrit ? '#fde047' : p.isUltimate ? '#fef08a' : p.coreColor,
                life: 36,
                maxLife: 36,
                isBig: Boolean(p.isUltimate),
              });
            }
            projectiles.splice(i, 1);
          } else if (p.life <= 0) {
            projectiles.splice(i, 1);
          }
        }

        // Pet Ignite Burn DoT ticks on active enemy
        if (enemyBurnTicks > 0 && (phase === 'skirmish' || phase === 'stage_boss') && monsterHp > 0) {
          enemyBurnTimer -= 1;
          if (enemyBurnTimer <= 0) {
            enemyBurnTicks -= 1;
            enemyBurnTimer = 48;
            const burnArmor =
              phase !== 'stage_boss' || totSec <= 20
                ? 1.0
                : enc.isRaid || enc.tier === 'boss'
                  ? 0.7
                  : enc.tier === 'miniboss'
                    ? 0.78
                    : enc.tier === 'elite'
                      ? 0.85
                      : 1.0;
            const burnDmg = Math.max(
              2,
              Math.round(propsRef.current.heroAttackPower * (phase === 'stage_boss' ? 0.06 * burnArmor : 0.14))
            );
            monsterHp = Math.max(0, monsterHp - burnDmg);
            enemyHitFlash = 6;
            if (phase === 'stage_boss' && rewardCb && sessionBossOutcome === 'none') {
              rewardCb({
                kind: 'boss_hit',
                xp: 0,
                shards: 0,
                runeStones: 0,
                bossChipDmg: burnDmg,
                monsterNameTh,
                monsterNameEn,
                won: true,
              });
            }
            if (visible) {
              spawnVfxBurst(monsterX, ENEMY_FEET_Y - 22, 'fire', 26, 18);
              pops.push({ x: monsterX - 8, y: 32, vy: -0.65, gravity: 0.02, text: `🔥-${burnDmg}`, color: '#fb923c', life: 32, maxLife: 32 });
            }
          }
        } else if (monsterHp <= 0) {
          enemyBurnTicks = 0;
          enemyPoisonStacks = 0;
          enemyDebuffStacks = 0;
          enemyAtkDebuffRatio = 0;
          enemyVulnBonus = 0;
        }

        // Plague Mage Poison DoT ticks (scales with stacks; Virulent Strain at Rank III can Crit & leech 10% HP)
        if (enemyPoisonStacks > 0 && (phase === 'skirmish' || phase === 'stage_boss') && monsterHp > 0) {
          enemyPoisonTimer -= 1;
          if (enemyPoisonTimer <= 0) {
            enemyPoisonTimer = 54;
            const poisonCrit = mc.id === 'plaguemage' && rank >= 3 && Math.random() < 0.25;
            const rawPoison = Math.max(
              2,
              Math.round(
                propsRef.current.heroAttackPower *
                  (phase === 'stage_boss' ? 0.035 : 0.08) *
                  enemyPoisonStacks *
                  (poisonCrit ? 1.5 : 1)
              )
            );
            monsterHp = Math.max(0, monsterHp - rawPoison);
            enemyHitFlash = 5;
            if (mc.id === 'plaguemage' && rank >= 3) {
              heroHp = Math.min(maxHp, heroHp + Math.max(1, Math.round(rawPoison * 0.1)));
            }
            if (phase === 'stage_boss' && rewardCb && sessionBossOutcome === 'none') {
              rewardCb({
                kind: 'boss_hit',
                xp: 0,
                shards: 0,
                runeStones: 0,
                bossChipDmg: rawPoison,
                monsterNameTh,
                monsterNameEn,
                won: true,
              });
            }
            if (visible) {
              pops.push({
                x: monsterX - 10,
                y: 28,
                vy: -0.6,
                gravity: 0.02,
                text: `☠️-${rawPoison}${poisonCrit ? '!' : ''}`,
                color: poisonCrit ? '#4ade80' : '#86efac',
                life: 30,
                maxLife: 30,
              });
            }
          }
        }

        // Update choreographed class/rank spell casts (runs even while hidden!)
        for (let i = activeCasts.length - 1; i >= 0; i--) {
          const c = activeCasts[i];
          c.age += 1;
          if (phase === 'skirmish' || phase === 'stage_boss') {
            c.targetX = monsterX;
          }
          if (!c.impacted && c.age >= c.impactFrame) {
            c.impacted = true;
            if ((phase === 'skirmish' || phase === 'stage_boss') && monsterHp > 0) {
              enemyHitFlash = c.tier >= 3 ? 16 : 11;
              monsterKnockbackX = Math.min(10, monsterKnockbackX + (c.tier >= 3 || c.isCrit ? 6.5 : 3.5));
              enemySquashFrames = c.tier >= 3 || c.isCrit ? 11 : 7;
              triggerGameFeel(c.tier >= 3 || c.isCrit ? 'large' : c.tier >= 2 ? 'medium' : 'small');
              const castArmorMult =
                phase !== 'stage_boss' || totSec <= 20
                  ? 1.0
                  : enc.isRaid || enc.tier === 'boss'
                    ? 0.7
                    : enc.tier === 'miniboss'
                      ? 0.78
                      : enc.tier === 'elite'
                        ? 0.85
                        : 1.0;
              const castBossScale = totSec <= 20 ? 0.42 : 0.22;
              const appliedDmg =
                phase === 'stage_boss' ? Math.max(3, Math.round(c.damage * castBossScale * castArmorMult)) : c.damage;
              monsterHp = Math.max(0, monsterHp - appliedDmg);
              if (phase === 'stage_boss' && rewardCb && sessionBossOutcome === 'none') {
                rewardCb({
                  kind: 'boss_hit',
                  xp: 0,
                  shards: 0,
                  runeStones: 0,
                  bossChipDmg: appliedDmg,
                  monsterNameTh,
                  monsterNameEn,
                  won: true,
                });
              }
              if (visible) {
                spawnParticles(c.targetX - 2, ENEMY_FEET_Y - 14, c.color, c.coreColor, c.tier >= 3 ? 18 : c.isCrit ? 14 : 9);
                pops.push({
                  x: c.targetX - 10 + Math.random() * 8,
                  y: 34,
                  vx: 0.2 + Math.random() * 0.35,
                  vy: c.isCrit || c.tier >= 3 ? -1.1 : -0.8,
                  gravity: 0.034,
                  text: `-${appliedDmg}${c.isCrit ? '!' : ''}`,
                  color: c.tier >= 4 || c.isCrit ? '#fef08a' : c.coreColor,
                  life: 40,
                  maxLife: 40,
                  isBig: Boolean(c.isCrit || c.tier >= 3),
                });
              }
            }
          }
          if (c.age >= c.duration) {
            activeCasts.splice(i, 1);
          }
        }
      }

      // Advance any passed roadside props smoothly off the left edge of the screen!
      const scrollDelta = Math.max(0, scrollX - prevScrollX);
      prevScrollX = scrollX;
      if (phase === 'town_idle' || phase === 'inn_rest') {
        passingProps.length = 0;
        landmarkDecision.clear();
      } else {
        for (let i = passingProps.length - 1; i >= 0; i--) {
          const pp = passingProps[i];
          if (scrollDelta > 0) {
            pp.x -= scrollDelta;
          }
          if (pp.fadeLife !== undefined) {
            pp.fadeLife -= 1;
          }
          if (pp.x < -96 || (pp.fadeLife !== undefined && pp.fadeLife <= 0)) {
            passingProps.splice(i, 1);
          }
        }
      }

      // ──────────────────────────────────────────────────────────────────
      // RENDER 32-BIT PIXELFORGE SCENE (only when Focus tab is visible)
      // ──────────────────────────────────────────────────────────────────
      if (visible) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (shakeTrauma > 0.01 && !reducedMotion) {
          const mag = shakeTrauma * shakeTrauma * 5.2;
          const sx = Math.round((Math.random() - 0.5) * 2 * mag) * PIXEL_SCALE;
          const sy = Math.round((Math.random() - 0.5) * 2 * mag * 0.72) * PIXEL_SCALE;
          ctx.translate(sx, sy);
        }

        const inTownBackdrop =
          phase === 'town_idle' ||
          phase === 'inn_rest' ||
          phase === 'village_stop' ||
          phase === 'village_return' ||
          phase === 'town_depart';
        const showVillageNow = inTownBackdrop && villageAnchorX > -278 && villageAnchorX < LOGICAL_W + 220 && finisherShowFrames <= 0;

        // Smooth distance-driven crossfade between village and outdoor chapter backdrop
        const smoothstep = (v: number) => {
          const c = Math.max(0, Math.min(1, v));
          return c * c * (3 - 2 * c);
        };
        let targetTownBlend = 0;
        if (phase === 'town_idle' || phase === 'inn_rest') {
          targetTownBlend = 1;
        } else if (phase === 'town_depart') {
          targetTownBlend = smoothstep((villageAnchorX + 210) / 400);
        } else if (phase === 'village_stop' || phase === 'village_return') {
          targetTownBlend = smoothstep((530 - villageAnchorX) / 285);
        }
        liveTownBlend += (targetTownBlend - liveTownBlend) * 0.14;
        if (Math.abs(targetTownBlend - liveTownBlend) < 0.004) {
          liveTownBlend = targetTownBlend;
        }

        // 1. Collect collision-free exclusion zones for all major structures on the road
        const exclusionZones: SceneryExclusionZone32[] = [];
        if (showVillageNow) {
          exclusionZones.push({ cx: villageAnchorX - 4, halfW: 148 });
        }
        if (phase === 'fountain_rest') {
          exclusionZones.push({ cx: fountainX, halfW: Math.ceil(getPropLogicalSize32('magic_fountain') / 2) + 12 });
        } else if (phase === 'loot_stop') {
          exclusionZones.push({ cx: lootPropX, halfW: Math.ceil(getPropLogicalSize32(lootPropKind) / 2) + 12 });
        } else if (phase === 'travel' && curQuestProp) {
          exclusionZones.push({ cx: questPropX, halfW: Math.ceil(getPropLogicalSize32(curQuestProp) / 2) + 12 });
        }
        for (let i = 0; i < passingProps.length; i++) {
          const pp = passingProps[i];
          if (pp.x > -52 && pp.x < LOGICAL_W + 52) {
            exclusionZones.push({ cx: pp.x, halfW: Math.ceil(getPropLogicalSize32(pp.kind) / 2) + 10 });
          }
        }

        // 2. Select non-overlapping World-Space Scenic Landmarks BEFORE drawing backdrop so trees/lamps respect them too!
        const visibleLandmarks: { kind: TravelPropKind; x: number }[] = [];
        const isOutdoorRoad =
          phase === 'travel' ||
          phase === 'skirmish' ||
          phase === 'stage_boss' ||
          phase === 'fountain_rest' ||
          phase === 'loot_stop';
        if (isOutdoorRoad && finisherShowFrames <= 0) {
          const curZ = getSubZoneInfo32(
            enc.chapterId,
            scrollX,
            Boolean(enc.isEndless),
            enc.raidArenaTheme,
            enc.endlessRealmTheme
          );
          if (phase === 'travel' && lastZoneIdx !== -1 && curZ.zoneIdx !== lastZoneIdx) {
            latestLogTh = `🗺️ เข้าสู่โซนใหม่: ${curZ.thName}!`;
            latestLogEn = `🗺️ Entering new area: ${curZ.enName}!`;
            pushHud();
          }
          lastZoneIdx = curZ.zoneIdx;

          const scenicKinds: TravelPropKind[] =
            enc.isRaid || enc.isEndless
              ? [
                  'portal_gate',
                  'obelisk',
                  'ancient_ruins',
                  'crystal_cave',
                  'observatory',
                  'shrine',
                  'magic_fountain',
                  'lantern_arch',
                ]
              : [
                  'watchtower',
                  'waterfall_cliff',
                  'lantern_arch',
                  'ancient_ruins',
                  'lighthouse',
                  'windmill',
                  'observatory',
                  'fairy_tree',
                  'stone_bridge',
                  'bell_tower',
                  'crystal_cave',
                  'portal_gate',
                  'magic_fountain',
                  'fortune_tent',
                  'shrine',
                  'obelisk',
                  'campfire_npc',
                  'fountain',
                  'archive',
                ];
          const scenicSpacing = 280;
          const baseOffset = LOGICAL_W + 64;
          const startIdx = Math.floor((scrollX - baseOffset - 96) / scenicSpacing);
          const endIdx = Math.ceil((scrollX + LOGICAL_W - baseOffset + 96) / scenicSpacing);
          for (let idx = startIdx; idx <= endIdx; idx++) {
            if (idx < 0) continue;
            const kind = scenicKinds[idx % scenicKinds.length];
            const sx = Math.round(idx * scenicSpacing - scrollX + baseOffset);
            if (sx < -88 || sx > LOGICAL_W + 88) continue;
            const halfW = Math.ceil(getPropLogicalSize32(kind) / 2) + 10;
            let admitted = landmarkDecision.get(idx);
            if (admitted === undefined) {
              // Only admit new landmarks while they are still off the far-right edge (never pop in mid-screen!)
              if (sx < LOGICAL_W + 18) {
                landmarkDecision.set(idx, false);
                admitted = false;
              } else {
                let blocked = false;
                for (let z = 0; z < exclusionZones.length; z++) {
                  if (Math.abs(sx - exclusionZones[z].cx) < halfW + exclusionZones[z].halfW + 12) {
                    blocked = true;
                    break;
                  }
                }
                admitted = !blocked;
                landmarkDecision.set(idx, admitted);
              }
            }
            if (admitted) {
              visibleLandmarks.push({ kind, x: sx });
              exclusionZones.push({ cx: sx, halfW });
            }
          }
        }

        // 3. Draw Backdrop + Ground-Locked Roadside Trees/Lamps (smooth crossfade between village & chapter/daily dungeon!)
        const activeDailyBg =
          propsRef.current.armedDailyDungeonTier && !enc.isRaid && !enc.isEndless ? getTodayDailyDungeon() : null;
        const effectiveChapterId = activeDailyBg ? activeDailyBg.themeChapterId : enc.chapterId;
        const chapterBgId = activeDailyBg
          ? activeDailyBg.backdropId
          : resolveBattleBackgroundId(enc.chapterId, {
              isEndless: Boolean(enc.isEndless),
              isRaid: Boolean(enc.raidArenaTheme),
            });
        const activeBgImg = getBattleBackground(liveTownBlend > 0.5 ? 'village' : chapterBgId);
        const hasFullBleedBg = Boolean(activeBgImg && activeBgImg.naturalWidth > 0 && activeBgImg.naturalHeight > 0);
        const chapterPal = drawSceneBackdrop32(
          ctx,
          effectiveChapterId,
          mode,
          scrollX,
          tick,
          isScrollingRoad,
          Boolean(enc.isEndless),
          exclusionZones,
          enc.raidArenaTheme,
          enc.endlessRealmTheme,
          chapterBgId,
          liveTownBlend > 0.004 ? { bgId: 'village', alpha: liveTownBlend } : undefined
        );

        // Dynamic 32-Bit Pixel Weather synced to active White Noise / Ambient sound!
        const weatherKind = resolveSyncedWeather32(Boolean(ambOn), ambSnd || 'off', effectiveChapterId);
        drawSyncedWeather32(ctx, weatherKind, tick, motes, isScrollingRoad, chapterPal.moteColor);

        const propAtmosphere = getPropAtmosphere32(effectiveChapterId, Boolean(enc.isEndless), enc.raidArenaTheme);

        // Draw verified non-overlapping Scenic Landmarks (only on procedural fallback so full-bleed FFV battle floors stay uncluttered)
        if (!hasFullBleedBg) {
          for (let i = 0; i < visibleLandmarks.length; i++) {
            drawTravelProp32(ctx, visibleLandmarks[i].kind, visibleLandmarks[i].x, FLOOR_Y_32 + 2, tick, false, propAtmosphere);
          }
        }

        // Upgradable Village Skyline (Grand Inn + Library + Forge + Herb Garden!) — always shown when arriving/resting at a village!
        if (showVillageNow) {
          drawVillageScene32(ctx, villageAnchorX, FLOOR_Y_32 + 2, tick, phase === 'inn_rest', vLevels, propAtmosphere);
        }

        // Passed interactive props still scrolling cleanly off the left side of the screen
        for (let i = 0; i < passingProps.length; i++) {
          const pp = passingProps[i];
          if (pp.x > -96 && pp.x < LOGICAL_W + 96) {
            if (pp.fadeLife !== undefined && pp.maxFadeLife) {
              ctx.save();
              ctx.globalAlpha = Math.max(0, Math.min(1, pp.fadeLife / pp.maxFadeLife));
              drawTravelProp32(ctx, pp.kind, pp.x, FLOOR_Y_32 + 2, tick, false, propAtmosphere);
              ctx.restore();
            } else {
              drawTravelProp32(ctx, pp.kind, pp.x, FLOOR_Y_32 + 2, tick, false, propAtmosphere);
            }
          }
        }

        // Active Interactive Prop (Magic Fountain / Loot Asset / Mid-Focus Quest Prop)
        if (phase === 'fountain_rest') {
          drawTravelProp32(ctx, 'magic_fountain', fountainX, FLOOR_Y_32 + 2, tick, false, propAtmosphere);
          if (fountainX <= FOUNTAIN_PARK_X && phaseTimer >= 16 && phaseTimer <= 105) {
            ctx.save();
            ctx.globalAlpha = 0.32 + 0.15 * Math.sin(tick * 0.2);
            lpx(ctx, HERO_X + 10, HERO_FEET_Y - 17, Math.max(8, fountainX - HERO_X - 16), 3, '#38bdf8');
            lpx(ctx, HERO_X + 12, HERO_FEET_Y - 16, Math.max(6, fountainX - HERO_X - 20), 1, '#e0f2fe');
            ctx.restore();
          }
        } else if (phase === 'loot_stop') {
          drawTravelProp32(ctx, lootPropKind, lootPropX, FLOOR_Y_32 + 2, tick, phaseTimer < 24, propAtmosphere);
        } else if (phase === 'travel' && curQuestProp) {
          drawTravelProp32(ctx, curQuestProp, questPropX, FLOOR_Y_32 + 2, tick, true, propAtmosphere);
        }

        // Draw Active Arcane Pet Companion trailing behind Hero (with attack lunge & flash!)
        if (petId) {
          const petLunge = petAttackFrames > 0 ? Math.sin((petAttackFrames / 18) * Math.PI) : 0;
          const petDrawX = PET_X + Math.round(petLunge * 12);
          const petDrawY = HERO_FEET_Y - Math.round(petLunge * 4);
          ctx.save();
          if (!reducedMotion && petAttackFrames > 10) {
            ctx.filter = 'brightness(1.35) saturate(1.25)';
          }
          drawPet32(ctx, petDrawX, petDrawY, petId, tick);
          ctx.restore();
        }

        // Classic FFV Staggered 3-Hero Party Formation (Ally 1 back-upper -> Main Hero -> Ally 2 front-lower)
        const renderAllies = propsRef.current.partyAllies || [];
        if (allyCastFrames[0] > 0) allyCastFrames[0] -= 1;
        if (allyCastFrames[1] > 0) allyCastFrames[1] -= 1;
        const baseAllyAction: 'idle' | 'walk' = heroAction === 'walk' ? 'walk' : 'idle';

        if (renderAllies[0]) {
          const a0 = renderAllies[0];
          const a0Action: 'idle' | 'walk' | 'cast' = allyCastFrames[0] > 0 ? 'cast' : baseAllyAction;
          drawHero32(ctx, HERO_X - 28, HERO_FEET_Y - 12, a0.classId, a0.rank, a0Action, tick + 7, 'none');
        }

        // Compute dynamic Hero casting motion (dash, levitate, recoil, magic circle & ghost trails)
        const latestCast = activeCasts.length > 0 ? activeCasts[activeCasts.length - 1] : null;
        const castMotion = getHeroCastOffsets32(latestCast);
        const heroDrawX = HERO_X + castMotion.dx;
        const heroDrawY = HERO_FEET_Y + castMotion.dy;

        if (castMotion.showMagicCircle) {
          const pal = getMagePalette64(mc.id);
          drawCastingCircle32(ctx, heroDrawX, HERO_FEET_Y, castMotion.circleColor, pal.magicCore, tick, latestCast?.tier || 1);
        }

        // Dash ghost afterimages for Spellblade!
        for (const g of castMotion.ghosts) {
          ctx.save();
          ctx.globalAlpha = g.alpha;
          ctx.filter = 'brightness(1.5) saturate(1.4)';
          drawHero32(ctx, g.x, g.y, mc.id, rank, 'cast', tick, spell);
          ctx.restore();
        }

        // Draw 32-Bit Hero Sprite
        ctx.save();
        if (!reducedMotion && heroHitFlash > 0 && heroHitFlash % 2 === 0) {
          ctx.filter = 'brightness(1.8) saturate(1.8)';
        }
        drawHero32(ctx, heroDrawX, heroDrawY, mc.id, rank, heroAction, tick, spell);
        ctx.restore();

        if (renderAllies[1]) {
          const a1 = renderAllies[1];
          const a1Action: 'idle' | 'walk' | 'cast' = allyCastFrames[1] > 0 ? 'cast' : baseAllyAction;
          drawHero32(ctx, HERO_X - 24, HERO_FEET_Y + 8, a1.classId, a1.rank, a1Action, tick + 15, 'none');
        }

        if (phase === 'inn_rest') {
          drawVfxFrame32(ctx, 'heal_aura', HERO_X, HERO_FEET_Y - 14, Math.floor(tick / 6) % 8, 30, 0.72);
        }

        if (shieldFlash > 0) {
          drawVfxFrame32(ctx, 'heal_aura', HERO_X + 10, HERO_FEET_Y - 14, Math.floor((16 - shieldFlash) / 2), 28, 0.9);
          lpx(ctx, HERO_X + 16, HERO_FEET_Y - 26, 2, 22, '#fbbf24');
          lpx(ctx, HERO_X + 17, HERO_FEET_Y - 24, 1, 18, '#fef9c3');
        }

        const showActiveEnemy = (phase === 'skirmish' || phase === 'stage_boss') && monsterHp > 0;
        const showFinisherEnemy = !showActiveEnemy && finisherShowFrames > 0;
        if (showActiveEnemy || showFinisherEnemy) {
          const activeSpr = showFinisherEnemy ? finisherSpriteId : monsterSpriteId;
          const isBossVisual = showFinisherEnemy || phase === 'stage_boss' || monsterIsStageBoss;
          const enemyAction: 'idle' | 'attack' | 'hurt' =
            showFinisherEnemy || enemyHitFlash > 0 ? 'hurt' : enemyAttackFrames > 0 ? 'attack' : 'idle';
          const drawMonsterX = (showFinisherEnemy ? ENEMY_X : monsterX) + monsterKnockbackX;
          ctx.save();
          if (showFinisherEnemy && finisherShowFrames < 28) {
            ctx.globalAlpha = Math.max(0, finisherShowFrames / 28);
          }
          if (enemySquashFrames > 0 && !reducedMotion) {
            const p = enemySquashFrames / 10;
            const scaleX = 1 + 0.16 * p;
            const scaleY = 1 - 0.14 * p;
            const pivotX = Math.round(drawMonsterX * PIXEL_SCALE);
            const pivotY = Math.round(ENEMY_FEET_Y * PIXEL_SCALE);
            ctx.translate(pivotX, pivotY);
            ctx.scale(scaleX, scaleY);
            ctx.translate(-pivotX, -pivotY);
          }
          drawEnemy32(ctx, drawMonsterX, ENEMY_FEET_Y, activeSpr, enemyAction, reducedMotion ? 0 : enemyHitFlash, tick, isBossVisual);
          ctx.restore();
          if (showActiveEnemy) {
            const enemyLogicalH = getEnemyLogicalSize32(activeSpr, isBossVisual);
            const barY = Math.max(8, ENEMY_FEET_Y - enemyLogicalH - 6);
            drawMiniHealthBar32(
              ctx,
              drawMonsterX,
              barY,
              isBossVisual ? 52 : 38,
              monsterHp / Math.max(1, monsterMaxHp),
              isBossVisual ? '#f59e0b' : '#f43f5e',
              monsterTrailHp / Math.max(1, monsterMaxHp)
            );
          }
        }

        // Draw distinct 32-bit choreographed spell animations!
        for (let i = 0; i < activeCasts.length; i++) {
          drawSpellChoreography32(ctx, activeCasts[i], tick);
        }

        // Draw active projectiles (pet support bolts & enemy counter spells)
        for (let i = 0; i < projectiles.length; i++) {
          const p = projectiles[i];
          const sz = p.isUltimate ? 42 : 30;
          drawVfxFrame32(ctx, p.vfxKind, p.x, p.y, Math.floor(p.age / 2) % 8, sz, 1);
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          const frameIdx = Math.min(7, Math.floor((b.age / b.maxAge) * 8));
          const customSheet = b.customVfxKey ? getCustomSpellVfxSheet(b.customVfxKey) : null;
          if (customSheet && customSheet.naturalWidth > 0 && customSheet.naturalHeight > 0) {
            const fw = Math.max(1, Math.floor(customSheet.naturalWidth / 8));
            const fh = customSheet.naturalHeight;
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(
              customSheet,
              frameIdx * fw,
              0,
              fw,
              fh,
              Math.round(b.x - b.size / 2) * PIXEL_SCALE,
              Math.round(b.y - b.size / 2) * PIXEL_SCALE,
              b.size * PIXEL_SCALE,
              b.size * PIXEL_SCALE
            );
            ctx.restore();
          } else {
            drawVfxFrame32(ctx, b.vfxKind, b.x, b.y, frameIdx, b.size, 1);
          }
          if (!isFrozen) {
            b.age += 1;
            if (b.age >= b.maxAge) bursts.splice(i, 1);
          }
        }

        // Pooled Particle Loop (zero array splices or object allocations!)
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const pt = particlePool[i];
          if (!pt.active) continue;
          if (!isFrozen) {
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 1;
            if (pt.life <= 0) {
              pt.active = false;
              continue;
            }
          }
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          lpx(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
        }
        ctx.globalAlpha = 1;

        for (let i = pops.length - 1; i >= 0; i--) {
          const pop = pops[i];
          const maxL = pop.maxLife || 40;
          if (!isFrozen) {
            if (pop.vx) pop.x += pop.vx;
            if (pop.vy !== undefined) {
              pop.y += pop.vy;
              pop.vy += pop.gravity ?? 0.025;
            } else {
              pop.y -= 0.35;
            }
            pop.life -= 1;
          }
          const age = maxL - pop.life;
          // Snappy overshoot pop scale on spawn (eases back to 1.0)
          const popScale = age < 7 ? 0.85 + (age / 7) * (pop.isBig ? 0.55 : 0.3) : age < 13 ? (pop.isBig ? 1.4 - ((age - 7) / 6) * 0.22 : 1.15 - ((age - 7) / 6) * 0.15) : pop.isBig ? 1.18 : 1.0;
          const fontPx = Math.round(18 * popScale);
          ctx.font = `bold ${fontPx}px monospace`;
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
      } else {
        // Decay any transient visual bursts/particles/pops cleanly while hidden
        for (let i = bursts.length - 1; i >= 0; i--) {
          bursts[i].age += 1;
          if (bursts[i].age >= bursts[i].maxAge) bursts.splice(i, 1);
        }
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const pt = particlePool[i];
          if (!pt.active) continue;
          pt.life -= 1;
          if (pt.life <= 0) pt.active = false;
        }
        for (let i = pops.length - 1; i >= 0; i--) {
          pops[i].life -= 1;
          if (pops[i].life <= 0) pops.splice(i, 1);
        }
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const bossRemainHp = Math.max(0, encounter.maxHp - currentBossDamage);
  const bossHpLeftPct = Math.max(0, Math.min(100, Math.round((bossRemainHp / encounter.maxHp) * 100)));
  const heroHpPct = Math.max(0, Math.min(100, Math.round((hud.heroHp / Math.max(1, hud.heroMaxHp)) * 100)));
  const heroHpColor = heroHpPct > 50 ? '#10b981' : heroHpPct > 25 ? '#f59e0b' : '#f43f5e';
  const weather = resolveSyncedWeather32(ambientEnabled, ambientSound, encounter.chapterId);
  const weatherIcon =
    weather === 'storm' ? '⛈️' : weather === 'rain' ? '🌧️' : weather === 'snow' ? '❄️' : weather === 'embers' ? '🔥' : weather === 'meteors' ? '🌠' : '✨';

  const statusBadge = (() => {
    if (activeQuestProp) {
      return { label: tx(lang, '✦ พบเควส!', '✦ Quest!'), bg: 'var(--chip-gold-active-bg)', color: 'var(--chip-gold-active-text)' };
    }
    if (isBreak || hud.phase === 'inn_rest') {
      return { label: tx(lang, '🛏️ พักโรงแรม', '🛏️ Inn Rest'), bg: 'rgba(56, 189, 248, 0.16)', color: 'var(--text-sky-accent, #38bdf8)' };
    }
    if (timerPaused) {
      return { label: tx(lang, '⏸ พักชั่วคราว', '⏸ Paused'), bg: 'var(--chip-muted-bg)', color: 'var(--text-muted)' };
    }
    if (armedDailyDungeonTier && hud.phase === 'travel') {
      return { label: tx(lang, '🏰 Daily Dungeon', '🏰 Daily Dungeon'), bg: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' };
    }
    switch (hud.phase) {
      case 'stage_boss':
        return {
          label: tx(lang, `👹 ${hud.monsterNameTh}`, `👹 ${hud.monsterNameEn}`),
          bg: 'var(--chip-gold-active-bg)',
          color: 'var(--chip-gold-active-text)',
        };
      case 'skirmish':
        return { label: tx(lang, `⚔️ ${hud.monsterNameTh}`, `⚔️ ${hud.monsterNameEn}`), bg: 'rgba(244, 63, 94, 0.16)', color: 'var(--text-crimson-accent)' };
      case 'fountain_rest':
        return { label: tx(lang, '⛲ น้ำพุเวทย์มนตร์', '⛲ Magic Fountain'), bg: 'rgba(56, 189, 248, 0.2)', color: 'var(--text-sky-accent, #38bdf8)' };
      case 'village_return':
        return { label: tx(lang, '🏡 กลับหมู่บ้าน', '🏡 Returning Home'), bg: 'var(--chip-gold-bg)', color: 'var(--chip-gold-text)' };
      case 'loot_stop':
        return { label: tx(lang, '🎁 เก็บสมบัติ', '🎁 Treasure Stop'), bg: 'var(--chip-gold-bg)', color: 'var(--chip-gold-text)' };
      case 'village_stop':
        return { label: tx(lang, '🏡 แวะหมู่บ้าน', '🏡 Village Stop'), bg: 'var(--chip-emerald-bg)', color: 'var(--chip-emerald-text)' };
      case 'town_depart':
        return { label: tx(lang, '🚪 ออกจากเมือง', '🚪 Leaving Town'), bg: 'var(--chip-gold-bg)', color: 'var(--chip-gold-text)' };
      case 'travel':
        return { label: tx(lang, `🥾 ${sessionDistanceM}m`, `🥾 ${sessionDistanceM}m`), bg: 'var(--chip-emerald-bg)', color: 'var(--chip-emerald-text)' };
      default:
        return { label: tx(lang, '🏡 หน้าหมู่บ้าน', '🏡 Village Gate'), bg: 'var(--chip-muted-bg)', color: 'var(--text-muted)' };
    }
  })();

  if (duelMode) {
    const duelBossPct = Math.max(
      0,
      Math.min(100, Math.round((duelMode.remainingCards / Math.max(1, duelMode.totalCards)) * 100))
    );
    const duelMpPct = Math.max(0, Math.min(100, Math.round((heroMana / Math.max(1, heroMaxMana)) * 100)));
    const locEnc = localizeEncounter(encounter, lang);
    return (
      <div
        style={{
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid var(--border-subtle)',
          background: '#09070f',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minHeight: 0, width: '100%' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W_32}
            height={CANVAS_H_32}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              imageRendering: 'pixelated',
            }}
          />
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            padding: '5px 9px',
            background: 'rgba(11, 9, 20, 0.94)',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            fontSize: 10,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', color: '#e2e8f0', fontWeight: 800 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{heroName}</span>
              <span style={{ color: '#38bdf8' }}>MP {heroMana}/{heroMaxMana}</span>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              <div className="progress-track" style={{ height: 4, flex: 1 }}>
                <div className="progress-fill" style={{ width: `${heroHpPct}%`, background: heroHpColor }} />
              </div>
              <div className="progress-track" style={{ height: 4, flex: 1 }}>
                <div className="progress-fill" style={{ width: `${duelMpPct}%`, background: '#38bdf8' }} />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', color: '#fca5a5', fontWeight: 800 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>👹 {locEnc.name}</span>
              <span>{duelMode.remainingCards}/{duelMode.totalCards}</span>
            </div>
            <div className="progress-track" style={{ height: 4 }}>
              <div className="progress-fill" style={{ width: `${duelBossPct}%`, background: '#f43f5e' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: armedDailyDungeonTier ? '1.5px solid rgba(168, 85, 247, 0.65)' : '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.16)',
        marginBottom: 14,
      }}
    >
      {/* Top HUD — locked height so changing event/monster badges NEVER shifts page layout */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          height: 44,
          boxSizing: 'border-box',
          padding: '6px 10px',
          background: 'var(--hud-bg)',
          borderBottom: '1px solid var(--divider-color)',
          fontSize: 11,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '1 1 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: mageClass.accent, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {heroName}
            </span>
            {equippedTitleLabel && (
              <span
                style={{
                  fontSize: 8.5,
                  fontWeight: 800,
                  padding: '0 4px',
                  borderRadius: 999,
                  background: 'rgba(168, 85, 247, 0.18)',
                  color: '#c084fc',
                  flexShrink: 0,
                  maxWidth: 74,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {equippedTitleLabel}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 54, height: 4, borderRadius: 99, background: 'var(--bg-inset)', overflow: 'hidden', flexShrink: 0 }}>
              <div style={{ width: `${heroHpPct}%`, height: '100%', background: heroHpColor, transition: 'width 0.25s ease' }} />
            </div>
            <span className="tabular-nums" style={{ fontSize: 9, fontWeight: 700, color: heroHpColor }}>
              HP {hud.heroHp}/{hud.heroMaxHp}
            </span>
          </div>
        </div>

        <span
          id="adventurePhaseBadge"
          style={{
            fontSize: 9.5,
            fontWeight: 800,
            padding: '3px 8px',
            borderRadius: 999,
            maxWidth: 132,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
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
            {weatherIcon} ⚔️{hud.skirmishWins}
          </div>
          <div style={{ fontSize: 8.5, color: 'var(--text-muted)', fontWeight: 600, maxWidth: 112, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {armedDailyDungeonTier && !encounter.isRaid && !encounter.isEndless
              ? `🏰 ${tx(lang, getTodayDailyDungeon().thName.split(' (')[0], getTodayDailyDungeon().enName.split(' (')[0])}`
              : tx(lang, `บท ${encounter.chapterRoman} · ${hud.subZoneTh}`, `Ch.${encounter.chapterRoman} · ${hud.subZoneEn}`)}
          </div>
        </div>
      </div>

      {/* Crisp 32-Bit Living Adventure Canvas */}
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

      {/* Footer: Live Adventure Log + Stage Boss HP (locked height for zero layout shift!) */}
      <div
        style={{
          height: 60,
          boxSizing: 'border-box',
          padding: '7px 11px 8px',
          background: 'var(--hud-bg)',
          borderTop: '1px solid var(--divider-color)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            lineHeight: '16px',
            height: 16,
            fontWeight: 700,
            color: 'var(--text-main)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {(lang === 'en' ? hud.logEn : hud.logTh) || '\u00A0'}
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 9.5, marginBottom: 3 }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {armedDailyDungeonTier && !encounter.isRaid && !encounter.isEndless
                ? `${tx(lang, '🏰 บอสดันเจี้ยน', '🏰 Dungeon Boss')}: ${tx(lang, getTodayDailyDungeon().bossThName, getTodayDailyDungeon().bossEnName)}`
                : `${tx(lang, 'บอสประจำด่าน', 'Stage Boss')}: ${localizeEncounter(encounter, lang).name}`}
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
    </div>
  );
};
