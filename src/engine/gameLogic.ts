import {
  getActivePetBonuses,
  getEnhancementMultiplier,
  getEquippedTitleDef,
  getTodayDailyDungeon,
  getVillageBonuses,
} from '../data/expansionData';
import {
  ARMORY_ITEMS,
  ARMORY_SETS,
  CHAPTERS,
  ENEMY_IMAGES,
  FOCUS_CATEGORIES,
  MAGE_CLASSES,
  NEUTRAL_SPELLS,
  POTIONS,
} from '../data/gameData';
import {
  getNeutralNodeRank,
  getNeutralTreeBonuses,
  getNeutralTreeSpentPoints,
  isNeutralSpellId,
  isNeutralSupportSpell,
  LEGACY_NEUTRAL_TALENT_IDS,
  MAX_SUPPORT_SPELLS,
  NEUTRAL_KEYSTONE_IDS,
  NEUTRAL_NODE_MAP,
} from '../data/neutralSkillTreeData';
import {
  ENDLESS_REALM_META,
  ENDLESS_TOWER_ROSTER,
  getEndlessRealmForFloor,
  getRaidEncounter,
} from '../data/raidEndlessData';
import {
  getClassRank1Variant,
  getClassRankSkills,
  getRankActiveLabel,
  getRankPassiveLabel,
  type RankSkillCombatEffect,
} from '../data/rankSkillsData';
import {
  localizeClass,
  localizeCombatNote,
  localizeFocusCategory,
  localizeTierLabel,
  tx,
} from '../i18n/translations';
import type {
  AdventureMode,
  AppLanguage,
  ArmoryItem,
  ArmorySetDef,
  ChestDropReward,
  ClassEvolutionStage,
  ClassRank,
  EnemyArtKind,
  EnemyTier,
  FlatEncounter,
  FocusCategoryId,
  GameState,
  ItemSlot,
  JobProgress,
  MageClass,
  MageClassId,
  NeutralSpellId,
  PotionId,
  RaidBossId,
  SessionRewardPreview,
  SpellSlot,
  StudyContractId,
  TalentDef,
} from '../types/game';

export const STORAGE_KEY_V3 = 'grimoire_veil_rpg_pomodoro_v3';
export const STORAGE_KEY_V3_BACKUP = 'grimoire_veil_rpg_pomodoro_v3_backup';
export const CURRENT_SAVE_SCHEMA_VERSION = 9;
const LEGACY_STORAGE_KEY_V2 = 'grimoire_veil_rpg_pomodoro_v2';

export function getTodayStr(dateObj = new Date()): string {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(
    dateObj.getDate()
  ).padStart(2, '0')}`;
}

export function getDayKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getTodayStr(d);
}

/**
 * Long-term RPG XP curve across 10 Chapters & 30 Classes (Lv.1 -> Lv.40+):
 * - Lv.1->2: 300 XP (~2-3 focus sessions)
 * - Lv.1->10 (Rank II & Ultimate): steeper mid-game progression so gear & spells shine
 * - Lv.1->25 (Rank III): rewarding multi-month mastery journey
 */
export function xpNeededForLevel(lvl: number): number {
  const n = Math.max(0, Math.floor(lvl) - 1);
  return Math.round(300 + n * 115 + n * n * 26);
}

export interface RecommendedLevelRange {
  min: number;
  max: number;
}

export const CHAPTER_RECOMMENDED_LEVELS: Record<number, RecommendedLevelRange> = {
  1: { min: 1, max: 4 },
  2: { min: 4, max: 7 },
  3: { min: 7, max: 10 },
  4: { min: 10, max: 14 },
  5: { min: 14, max: 18 },
  6: { min: 18, max: 22 },
  7: { min: 22, max: 26 },
  8: { min: 26, max: 30 },
  9: { min: 30, max: 34 },
  10: { min: 34, max: 38 },
};

export function getChapterRecommendedLevel(chapterId: number): RecommendedLevelRange {
  const clamped = Math.max(1, Math.min(10, Math.floor(chapterId || 1)));
  return CHAPTER_RECOMMENDED_LEVELS[clamped] || { min: 1, max: 4 };
}

export function getEncounterRecommendedLevel(enc: {
  chapterId?: number;
  isRaid?: boolean;
  isEndless?: boolean;
  endlessFloor?: number;
  indexInChapter?: number;
}): RecommendedLevelRange {
  if (enc.isRaid) {
    const raidMins = [12, 17, 22, 27, 33];
    const idx = Math.max(0, Math.min(4, (enc.indexInChapter || 1) - 1));
    const min = raidMins[idx];
    return { min, max: min + 5 };
  }
  if (enc.isEndless) {
    const floor = Math.max(1, enc.endlessFloor || 1);
    const min = 10 + (floor - 1) * 2;
    return { min, max: min + 5 };
  }
  return getChapterRecommendedLevel(enc.chapterId || 1);
}

/**
 * Scales earned XP based on hero level vs encounter recommended level:
 * - Overleveled by 1 / 2 / 3 / 4+: 80% / 55% / 35% / 20% (encourages pushing harder chapters)
 * - Within recommended range: 100%
 * - Underleveled challenge bonus: +10% per level below min, capped at +35% (1.35x)
 */
export function getEncounterXpModifier(
  heroLevel: number,
  enc: {
    chapterId?: number;
    isRaid?: boolean;
    isEndless?: boolean;
    endlessFloor?: number;
    indexInChapter?: number;
  }
): { multiplier: number; status: 'underleveled' | 'optimal' | 'overleveled'; range: RecommendedLevelRange } {
  const range = getEncounterRecommendedLevel(enc);
  const lvl = Math.max(1, Math.floor(heroLevel || 1));

  if (lvl > range.max) {
    const diff = lvl - range.max;
    const mult = diff === 1 ? 0.8 : diff === 2 ? 0.55 : diff === 3 ? 0.35 : 0.2;
    return { multiplier: mult, status: 'overleveled', range };
  }
  if (lvl < range.min) {
    const diff = range.min - lvl;
    const mult = Math.min(1.35, 1 + diff * 0.1);
    return { multiplier: Number(mult.toFixed(2)), status: 'underleveled', range };
  }
  return { multiplier: 1, status: 'optimal', range };
}

export const EXPANSION_UNLOCK_GATES = {
  jobSwitchingChapter: 1,
  subClassMinRank: 2 as ClassRank,
  subClassMinJobLevel: 10,
  partyAlly1ChapterCleared: 3,
  partyAlly1AltRank2Classes: 2,
  partyAlly2ChapterCleared: 6,
  partyAlly2AltRank3Classes: 1,
  jobRank2Level: 10,
  jobRank3Level: 25,
} as const;

/** Balanced ABP curve per Job Level: meaningful multi-session progression across 30 classes. */
export function jobXpNeededForLevel(jobLevel: number): number {
  const n = Math.max(0, Math.floor(jobLevel) - 1);
  return Math.round(170 + n * 70 + n * n * 15);
}

export function deriveJobRank(jobLevel: number): ClassRank {
  if (jobLevel >= EXPANSION_UNLOCK_GATES.jobRank3Level) return 3;
  if (jobLevel >= EXPANSION_UNLOCK_GATES.jobRank2Level) return 2;
  return 1;
}

export function createInitialJobProgress(
  activeClassId: MageClassId,
  seedLevel = 1
): Record<MageClassId, JobProgress> {
  const map = {} as Record<MageClassId, JobProgress>;
  const safeSeed = Math.max(1, Math.floor(seedLevel || 1));
  for (const cls of MAGE_CLASSES) {
    if (cls.id === activeClassId) {
      const rank = deriveJobRank(safeSeed);
      map[cls.id] = {
        jobLevel: safeSeed,
        jobXp: 0,
        rank,
        mastered: safeSeed >= EXPANSION_UNLOCK_GATES.jobRank3Level,
      };
    } else {
      map[cls.id] = {
        jobLevel: 1,
        jobXp: 0,
        rank: 1,
        mastered: false,
      };
    }
  }
  return map;
}

export function getActiveJobProgress(state: GameState, classId: MageClassId = state.classId): JobProgress {
  const entry = state.jobProgress?.[classId];
  if (entry) return entry;
  const fallbackRank = state.classRanks?.[classId] === 3 ? 3 : state.classRanks?.[classId] === 2 ? 2 : 1;
  const fallbackLevel = fallbackRank === 3 ? 25 : fallbackRank === 2 ? 10 : 1;
  return {
    jobLevel: fallbackLevel,
    jobXp: 0,
    rank: fallbackRank,
    mastered: fallbackRank === 3,
  };
}

export function getMasteredClassIds(state: GameState): MageClassId[] {
  const out: MageClassId[] = [];
  for (const cls of MAGE_CLASSES) {
    const jp = state.jobProgress?.[cls.id];
    if (jp?.mastered || (jp && jp.jobLevel >= EXPANSION_UNLOCK_GATES.jobRank3Level)) {
      out.push(cls.id);
    }
  }
  return out;
}

const MASTERY_OFFENSE_CLASSES = new Set<MageClassId>([
  'pyromancer',
  'stormcaller',
  'bloodmage',
  'spellblade',
  'dragonmage',
  'geomancer',
  'voidweaver',
  'gravimancer',
  'plaguemage',
  'apocalypse',
]);

const MASTERY_SCHOLAR_CLASSES = new Set<MageClassId>([
  'chronomancer',
  'runesmith',
  'astromancer',
  'illusionist',
  'arcanebard',
  'summoner',
  'necromancer',
  'inkmage',
  'riftwalker',
  'hexwarlock',
]);

export function getGlobalMasteryPassives(state: GameState): {
  count: number;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
  hpMpBonus: number;
} {
  const masteredIds = getMasteredClassIds(state);
  let xpBonus = 0;
  let dmgBonus = 0;
  let shardBonus = 0;
  let hpMpBonus = 0;
  for (const cid of masteredIds) {
    if (cid === 'apocalypse') {
      dmgBonus += 0.03; // Master Bonus: +3% Final Burst DMG
    } else if (MASTERY_OFFENSE_CLASSES.has(cid)) {
      dmgBonus += 0.02;
    } else if (MASTERY_SCHOLAR_CLASSES.has(cid)) {
      xpBonus += 0.02;
      if (cid === 'inkmage') dmgBonus += 0.02;
      if (cid === 'hexwarlock') hpMpBonus += 0.02;
    } else {
      shardBonus += 0.02;
      hpMpBonus += 0.02;
      if (cid === 'empathmage') {
        xpBonus += 0.02;
        dmgBonus += 0.02;
      }
    }
  }
  return { count: masteredIds.length, xpBonus, dmgBonus, shardBonus, hpMpBonus };
}

export function getClearedChapterCount(state: GameState): number {
  const byIndex = Math.floor(Math.max(0, Number(state.currentEncounterIndex) || 0) / 6);
  const defeatedSet = new Set(state.defeatedBossIds || []);
  let byBoss = 0;
  for (const ch of CHAPTERS) {
    const boss = ch.encounters[ch.encounters.length - 1];
    if (boss && defeatedSet.has(boss.id)) byBoss += 1;
  }
  return Math.max(byIndex, byBoss);
}

function getMasteredRecallCardCount(): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem('grimoire_flashcards_v1');
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { cards?: Array<{ box?: number }> };
    if (!Array.isArray(parsed?.cards)) return 0;
    return parsed.cards.filter((c) => (c?.box ?? 0) >= 3).length;
  } catch {
    return 0;
  }
}

export function isClassUnlocked(state: GameState, classId: MageClassId): boolean {
  if (state.demoFastMode) return true;
  if (classId === 'apocalypse' || classId === 'godshard') {
    if (state.apocalypseUnlocked) return true;
    if ((state.defeatedBossIds || []).includes('c10_boss')) return true;
    return getClearedChapterCount(state) >= 10;
  }
  const jp = state.jobProgress || {};
  const masteryLv = EXPANSION_UNLOCK_GATES.jobRank3Level;
  const isMastered = (cid: MageClassId) => Boolean(jp[cid]?.mastered) || (jp[cid]?.jobLevel ?? 0) >= masteryLv;
  if (classId === 'lawmage') {
    return isMastered('runesmith') && isMastered('inkmage');
  }
  if (classId === 'memorymage') {
    const recallMastered = getMasteredRecallCardCount();
    return (isMastered('chronomancer') && isMastered('illusionist')) || recallMastered >= 50;
  }
  if (classId === 'weathercaller') {
    return isMastered('stormcaller') && isMastered('cryomancer');
  }
  return true;
}

export function getClassUnlockHint(state: GameState, classId: MageClassId, lang: 'th' | 'en'): string | null {
  if (isClassUnlocked(state, classId)) return null;
  const jp = state.jobProgress || {};
  const masteryLv = EXPANSION_UNLOCK_GATES.jobRank3Level;
  const lv = (cid: MageClassId) => Math.min(masteryLv, jp[cid]?.jobLevel ?? 0);
  if (classId === 'lawmage') {
    return lang === 'en'
      ? `Unlock: Master Runic Scholar (Lv.${lv('runesmith')}/${masteryLv}) + Ink Mage (Lv.${lv('inkmage')}/${masteryLv})`
      : `ปลดล็อก: Master คัมภีร์รูน (Lv.${lv('runesmith')}/${masteryLv}) + จอมเวทย์หมึก (Lv.${lv('inkmage')}/${masteryLv})`;
  }
  if (classId === 'memorymage') {
    const recallMastered = getMasteredRecallCardCount();
    return lang === 'en'
      ? `Unlock: Master Chronomancer (Lv.${lv('chronomancer')}/${masteryLv}) + Illusionist (Lv.${lv('illusionist')}/${masteryLv}) OR ${recallMastered}/50 Recall cards`
      : `ปลดล็อก: Master กาลเวลา (Lv.${lv('chronomancer')}/${masteryLv}) + ภาพลวงตา (Lv.${lv('illusionist')}/${masteryLv}) หรือ Recall ${recallMastered}/50 ใบ`;
  }
  if (classId === 'weathercaller') {
    return lang === 'en'
      ? `Unlock: Master Stormcaller (Lv.${lv('stormcaller')}/${masteryLv}) + Cryomancer (Lv.${lv('cryomancer')}/${masteryLv})`
      : `ปลดล็อก: Master อัสนี (Lv.${lv('stormcaller')}/${masteryLv}) + เหมันต์ (Lv.${lv('cryomancer')}/${masteryLv})`;
  }
  if (classId === 'godshard' || classId === 'apocalypse') {
    const cleared = getClearedChapterCount(state);
    return lang === 'en'
      ? `Unlock: Clear Chapter X: The Cosmic Throne (${cleared}/10)`
      : `ปลดล็อก: ผ่านบทที่ X (บัลลังก์แห่งจักรวาล) (${cleared}/10)`;
  }
  return null;
}

export function getPartyUnlockStatus(state: GameState): {
  clearedChapters: number;
  rank2Count: number;
  rank3Count: number;
  subClassUnlocked: boolean;
  partySlot1Unlocked: boolean;
  partySlot2Unlocked: boolean;
  maxPartyAllies: number;
} {
  const clearedChapters = getClearedChapterCount(state);
  let rank2Count = 0;
  let rank3Count = 0;
  for (const cls of MAGE_CLASSES) {
    const r = getClassRank(state, cls.id);
    if (r >= 2) rank2Count += 1;
    if (r >= 3) rank3Count += 1;
  }
  const subClassUnlocked = rank2Count >= 1;
  const partySlot1Unlocked =
    clearedChapters >= EXPANSION_UNLOCK_GATES.partyAlly1ChapterCleared ||
    rank2Count >= EXPANSION_UNLOCK_GATES.partyAlly1AltRank2Classes;
  const partySlot2Unlocked =
    clearedChapters >= EXPANSION_UNLOCK_GATES.partyAlly2ChapterCleared ||
    rank3Count >= EXPANSION_UNLOCK_GATES.partyAlly2AltRank3Classes;
  return {
    clearedChapters,
    rank2Count,
    rank3Count,
    subClassUnlocked,
    partySlot1Unlocked,
    partySlot2Unlocked,
    maxPartyAllies: partySlot2Unlocked ? 2 : partySlot1Unlocked ? 1 : 0,
  };
}

export function applyJobXp(
  state: GameState,
  activeAmount: number,
  includeSpillover = true
): {
  jobLeveledUp: boolean;
  newJobLevel: number;
  newJobRank: ClassRank;
  jobMasteredNow: boolean;
  spilloverAmount: number;
} {
  if (!state.jobProgress) {
    state.jobProgress = createInitialJobProgress(state.classId, state.level);
  }
  const safeAmt = Math.max(0, Math.round(activeAmount));
  const grantToClass = (cid: MageClassId, amount: number) => {
    if (amount <= 0) return { leveledUp: false, masteredNow: false, jobLevel: 1, rank: 1 as ClassRank };
    const entry = state.jobProgress[cid] || { jobLevel: 1, jobXp: 0, rank: 1 as ClassRank, mastered: false };
    const wasMastered = entry.mastered;
    let lvl = Math.max(1, entry.jobLevel);
    let xp = Math.max(0, entry.jobXp) + amount;
    let leveledUp = false;
    while (xp >= jobXpNeededForLevel(lvl)) {
      xp -= jobXpNeededForLevel(lvl);
      lvl += 1;
      leveledUp = true;
    }
    const derived = deriveJobRank(lvl);
    const existingRank = state.classRanks?.[cid] || 1;
    const rank = (Math.max(derived, existingRank) as ClassRank);
    const mastered = wasMastered || lvl >= EXPANSION_UNLOCK_GATES.jobRank3Level;
    state.jobProgress[cid] = { jobLevel: lvl, jobXp: xp, rank, mastered };
    if (rank >= 2) {
      state.classRanks = { ...(state.classRanks || {}), [cid]: rank };
    }
    return { leveledUp, masteredNow: !wasMastered && mastered, jobLevel: lvl, rank };
  };

  const mainRes = grantToClass(state.classId, safeAmt);
  let spilloverAmount = 0;
  if (includeSpillover && safeAmt > 0) {
    const spillTargets = new Set<MageClassId>();
    if (state.subClassId && state.subClassId !== state.classId) {
      spillTargets.add(state.subClassId);
    }
    for (const allyId of state.partyAllyIds || []) {
      if (allyId && allyId !== state.classId) {
        spillTargets.add(allyId);
      }
    }
    if (spillTargets.size > 0) {
      spilloverAmount = Math.max(1, Math.round(safeAmt * 0.25));
      for (const targetCid of spillTargets) {
        grantToClass(targetCid, spilloverAmount);
      }
    }
  }

  return {
    jobLeveledUp: mainRes.leveledUp,
    newJobLevel: mainRes.jobLevel,
    newJobRank: mainRes.rank,
    jobMasteredNow: mainRes.masteredNow,
    spilloverAmount,
  };
}

export function getClassRank(state: GameState, classId: MageClassId = state.classId): ClassRank {
  const jpRank = state.jobProgress?.[classId]?.rank;
  const legacyRank = state.classRanks?.[classId];
  const best = Math.max(jpRank || 1, legacyRank || 1);
  if (best >= 3) return 3;
  if (best >= 2) return 2;
  return 1;
}

export function getActiveEvolution(cls: MageClass, rank: ClassRank): ClassEvolutionStage | null {
  if (rank === 2) return cls.evolutions[0];
  if (rank === 3) return cls.evolutions[1];
  return null;
}

export function getNextEvolution(cls: MageClass, rank: ClassRank): ClassEvolutionStage | null {
  if (rank === 1) return cls.evolutions[0];
  if (rank === 2) return cls.evolutions[1];
  return null;
}

export function getClassDisplayInfo(state: GameState, classId: MageClassId = state.classId) {
  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const cls = localizeClass(getMageClass(classId), lang);
  const rank = getClassRank(state, classId);
  const jp = getActiveJobProgress(state, classId);
  const activeEvo = getActiveEvolution(cls, rank);
  const nextEvo = getNextEvolution(cls, rank);
  const canEvolve = !!nextEvo && (jp.jobLevel >= nextEvo.unlockLevel || state.level >= nextEvo.unlockLevel);
  return {
    cls,
    rank,
    jobLevel: jp.jobLevel,
    jobXp: jp.jobXp,
    jobXpNeeded: jobXpNeededForLevel(jp.jobLevel),
    mastered: jp.mastered,
    rankLabel: rank === 3 ? 'RANK III' : rank === 2 ? 'RANK II' : 'RANK I',
    name: activeEvo ? activeEvo.name : cls.name,
    enName: activeEvo ? activeEvo.enName : cls.enName,
    auraColor: activeEvo ? activeEvo.auraColor : cls.accent,
    activeEvo,
    nextEvo,
    canEvolve,
  };
}

export function getEffectiveMaxMana(state: GameState): number {
  const safeLevel = Math.max(1, Math.floor(Number(state.level) || 1));
  const activeJob = getActiveJobProgress(state, state.classId);
  // 70% Character Level + 30% Active Job Level MP scaling
  const levelManaBonus = Math.round((safeLevel - 1) * 3.5 + (activeJob.jobLevel - 1) * 1.5);
  const masteryManaBonus =
    safeLevel >= 3
      ? state.classId === 'necromancer'
        ? 20
        : state.classId === 'astromancer'
          ? 25
          : state.classId === 'dragonmage'
            ? 20
            : state.classId === 'hexwarlock'
              ? 20
              : state.classId === 'apocalypse'
                ? 25
                : 0
      : 0;
  const cls = getMageClass(state.classId);
  const evo = getActiveEvolution(cls, getClassRank(state));
  const evoMana = evo ? evo.manaBonus : 0;
  // Rarity-scaled Max MP bonus from equipped Armory / Artifacts (supports Multi-Skill Loadout!)
  const equippedIds = [state.equippedSlots?.weapon, state.equippedSlots?.armor, state.equippedSlots?.relic].filter(Boolean) as string[];
  let gearManaBonus = 0;
  for (const itemId of equippedIds) {
    const item = ARMORY_ITEMS.find((a) => a.id === itemId);
    if (!item) continue;
    gearManaBonus +=
      item.rarity === 'LEGENDARY' ? 28 : item.rarity === 'EPIC' ? 18 : item.rarity === 'RARE' ? 10 : 5;
  }
  const globalMastery = getGlobalMasteryPassives(state);
  const neutralBonuses = getNeutralTreeBonuses(state);
  const rawMax = 100 + levelManaBonus + (state.talents.mana_reservoir || 0) * 15 + masteryManaBonus + evoMana + gearManaBonus;
  return Math.round(rawMax * (1 + globalMastery.hpMpBonus + neutralBonuses.maxMpPct));
}

export function getHeroMaxHp(
  level: number,
  classRank: ClassRank,
  innLevel = 1,
  equippedGearCount = 0,
  jobLevel?: number,
  masteryHpBonus = 0,
  classId?: MageClassId,
  activeNeutralKeystone?: GameState['activeNeutralKeystone']
): number {
  const safeLvl = Math.max(1, Math.floor(level || 1));
  const safeJobLvl = Math.max(1, Math.floor(jobLevel ?? safeLvl));
  const safeInn = Math.max(1, Math.floor(innLevel || 1));
  const safeGear = Math.max(0, Math.min(3, Math.floor(equippedGearCount || 0)));
  // 70% Character Level + 30% Active Job Level HP scaling (rebalanced so defensive classes, gear & Inn matter!)
  const rawHp =
    110 +
    Math.round((safeLvl - 1) * 12.0 + (safeJobLvl - 1) * 5.0) +
    (classRank - 1) * 35 +
    (safeInn - 1) * 24 +
    safeGear * 18;
  // Shadow Architect Rank I Passive "Dark Foundation": +15% Max HP
  const classHpBonus = classId === 'shadowarch' ? 0.15 : 0;
  const keystoneMult = activeNeutralKeystone === 'overload' ? 0.85 : 1.0;
  return Math.max(60, Math.round(rawHp * (1 + Math.max(0, masteryHpBonus) + classHpBonus) * keystoneMult));
}

export function getBreakManaRestore(maxMana: number, mode: 'shortBreak' | 'longBreak'): number {
  const safeMax = Math.max(100, Math.round(maxMana || 100));
  return mode === 'longBreak'
    ? Math.max(55, Math.round(safeMax * 0.6))
    : Math.max(26, Math.round(safeMax * 0.32));
}

export function getTotalSpentSkillPoints(state: GameState): number {
  const legacySet = new Set<string>(LEGACY_NEUTRAL_TALENT_IDS);
  const arcaneSpent = Object.entries(state.talents || {}).reduce((sum, [k, v]) => {
    if (legacySet.has(k)) return sum;
    return sum + Math.max(0, Number(v) || 0);
  }, 0);
  return arcaneSpent + getNeutralTreeSpentPoints(state);
}

export function getArcaneTreeSpentPoints(state: GameState): number {
  const legacySet = new Set<string>(LEGACY_NEUTRAL_TALENT_IDS);
  return Object.entries(state.talents || {}).reduce((sum, [k, v]) => {
    if (legacySet.has(k)) return sum;
    return sum + Math.max(0, Number(v) || 0);
  }, 0);
}

export function isTalentUnlocked(def: TalentDef, state: GameState): boolean {
  // Always keep already-invested nodes unlocked for older saves
  if ((state.talents?.[def.id] || 0) > 0) return true;
  if (def.tier <= 1 || (!def.requires?.length && !def.minTotalSp)) return true;

  // Apex keystones (3 mutually exclusive): unlocked if ANY Tier 5+ node is learned OR Arcane SP >= minTotalSp
  if (def.branch === 'apex') {
    const anyReq = (def.requires || []).some((reqId) => (state.talents?.[reqId] || 0) >= 1);
    const enoughTotal = def.minTotalSp ? getArcaneTreeSpentPoints(state) >= def.minTotalSp : false;
    return anyReq || enoughTotal;
  }

  // Standard branch & Cross-Branch Bridge nodes: require all listed prerequisites >= 1
  if (def.requires && def.requires.length > 0) {
    return def.requires.every((reqId) => (state.talents?.[reqId] || 0) >= 1);
  }
  return true;
}

export function createInitialState(): GameState {
  return {
    schemaVersion: 5,
    appName: 'GRIMOIRE VEIL',
    onboarded: false,
    heroName: 'Dexter',
    statusText: 'กำลังฝึกฝนสมาธิและพิชิตหอคอยแห่งปัญญา',
    primaryGoal: 'อ่านหนังสือ',
    classId: 'pyromancer',
    classRanks: {},
    rankSkillChoices: {},
    jobProgress: createInitialJobProgress('pyromancer', 1),
    subClassId: null,
    partyAllyIds: [],
    classesTried: ['pyromancer'],
    level: 1,
    xp: 0,
    mana: 70,
    maxMana: 100,
    shards: 25,
    skillPoints: 1,
    talents: {
      arcane_focus: 0,
      arcane_power: 0,
      scholar_mind: 0,
      shard_magnet: 0,
      mana_reservoir: 0,
      critical_eye: 0,
      boss_slayer: 0,
      treasure_hunter: 0,
      expedition_stride: 0,
      alchemist_mastery: 0,
      arcane_endurance: 0,
      blood_pact: 0,
      chaos_dice: 0,
      echo_cast: 0,
      night_owl_curse: 0,
      mimic_whisper: 0,
      overkill_spill: 0,
      focus_momentum: 0,
      deep_flow: 0,
      party_mentor: 0,
      double_chest: 0,
      endless_flask: 0,
      blood_fortune: 0,
      chrono_wrath: 0,
      sage_merchant: 0,
      reality_glitch: 0,
      glass_archmage: 0,
      grand_scholar: 0,
      neutral_bolt: 0,
      neutral_nova: 0,
      neutral_starfall: 0,
      neutral_prism: 0,
      neutral_eclipse: 0,
    },
    neutralTreeRanks: {},
    activeNeutralKeystone: null,
    activeArcaneKeystone: null,
    arcaneTempoSpec: null,
    arcaneGoalSpec: null,
    totalMinutes: 0,
    totalSessions: 0,
    todayDate: getTodayStr(),
    todayMinutes: 0,
    todaySessions: 0,
    spellsCastToday: 0,
    streak: 0,
    bestStreak: 0,
    focusDays: 0,
    lastFocusDayDate: null,
    claimedQuests: {},
    selectedChapterId: 1,
    adventureMode: 'campaign',
    currentEncounterIndex: 0,
    currentBossDamage: 0,
    defeatedBossIds: [],
    bestiaryKills: {},
    totalChestsOpened: 0,
    endlessFloor: 1,
    endlessClearedCount: 0,
    endlessBossDamage: 0,
    activeRaidBossId: 'raid_abyssal_kraken',
    raidBossDamage: {},
    raidBossClears: {},
    totalRaidsCleared: 0,
    ownedItems: ['silent_greaves'],
    equippedSlots: {
      weapon: null,
      armor: 'silent_greaves',
      relic: null,
    },
    potions: {
      elixir_xp: 1,
      draught_dmg: 0,
      gilded_tincture: 0,
      mana_wellspring: 1,
      critical_elixir: 0,
      scroll_haste: 0,
      lucky_wayfarer_brew: 1,
      titan_slayer_tonic: 0,
      astral_clarity_tea: 0,
      berserk_dragon_elixir: 0,
      scholar_grand_scroll: 0,
      mana_crystal_surge: 0,
      raid_breaker_elixir: 0,
      ascension_tonic: 0,
      runic_fortune_scroll: 0,
      immortal_mana_nectar: 0,
      gilded_sovereign_brew: 0,
      eclipse_crit_scroll: 0,
    },
    armedPotionId: null,
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    pomodoroCycleCount: 0,
    autoSuggestBreak: true,
    focusCategory: 'study',
    bgmEnabled: true,
    bgmTrack: 'sanctum',
    bgmVolume: 0.35,
    bgmPlayMode: 'shuffle',
    ambientEnabled: true,
    ambientSound: 'campfire',
    ambientVolume: 0.55,
    sfxEnabled: false,
    combatSfxEnabled: true,
    keepAwakeEnabled: true,
    notificationsEnabled: true,
    themeMode: 'light',
    language: 'th',
    sceneMode: 'travel',
    expeditionsCompleted: 0,
    expeditionDistanceM: 0,
    roadsideKills: 0,
    runeStones: 3,
    itemEnhancements: {},
    ownedPets: ['arcane_owl'],
    activePetId: 'arcane_owl',
    petXp: {},
    villageLevels: { inn: 1, library: 0, forge: 0, garden: 0 },
    lastGardenClaimDate: null,
    claimedAchievements: [],
    equippedTitleId: null,
    dailyDungeonsCleared: 0,
    dailyDungeonClearedDate: null,
    armedDailyDungeonTier: null,
    activeStudyContractId: null,
    studyContractProgress: 0,
    studyContractsCompleted: 0,
    guaranteedRareBreakEvent: false,
    nextSessionBuff: null,
    recentEventProps: [],
    demoFastMode: false,
    armedSpellSlot: 'none',
    armedSpellSlots: [],
    tasks: [
      {
        id: 'starter_task_1',
        title: 'อ่านสรุปบทเรียน 1 บท',
        categoryId: 'study',
        targetPomodoros: 2,
        completedPomodoros: 0,
        done: false,
        createdAt: getTodayStr(),
      },
    ],
    activeTaskId: 'starter_task_1',
    dailyHistory: {},
    recentSessions: [],
    activeTimer: null,
  };
}

function normalizeAndMigrate(rawObj: Record<string, unknown>): GameState {
  const base = createInitialState();
  const merged: GameState = {
    ...base,
    ...(rawObj as Partial<GameState>),
    appName: 'GRIMOIRE VEIL',
    language: rawObj.language === 'en' ? 'en' : 'th',
    sceneMode: rawObj.sceneMode === 'battle' ? 'battle' : 'travel',
    expeditionsCompleted: Number(rawObj.expeditionsCompleted || 0),
    expeditionDistanceM: Number(rawObj.expeditionDistanceM || 0),
    roadsideKills: Number(rawObj.roadsideKills || 0),
    runeStones: typeof rawObj.runeStones === 'number' ? rawObj.runeStones : base.runeStones,
    itemEnhancements: {
      ...((rawObj.itemEnhancements as Record<string, number>) || {}),
    },
    ownedPets: Array.isArray(rawObj.ownedPets) && rawObj.ownedPets.length > 0
      ? (rawObj.ownedPets as GameState['ownedPets'])
      : base.ownedPets,
    activePetId:
      rawObj.activePetId !== undefined
        ? (rawObj.activePetId as GameState['activePetId'])
        : base.activePetId,
    petXp: {
      ...((rawObj.petXp as GameState['petXp']) || {}),
    },
    villageLevels: {
      ...base.villageLevels,
      ...((rawObj.villageLevels as Partial<GameState['villageLevels']>) || {}),
    },
    lastGardenClaimDate: typeof rawObj.lastGardenClaimDate === 'string' ? rawObj.lastGardenClaimDate : null,
    claimedAchievements: Array.isArray(rawObj.claimedAchievements)
      ? (rawObj.claimedAchievements as string[])
      : [],
    equippedTitleId: typeof rawObj.equippedTitleId === 'string' ? rawObj.equippedTitleId : null,
    dailyDungeonsCleared: Number(rawObj.dailyDungeonsCleared || 0),
    dailyDungeonClearedDate:
      typeof rawObj.dailyDungeonClearedDate === 'string' ? rawObj.dailyDungeonClearedDate : null,
    armedDailyDungeonTier:
      rawObj.armedDailyDungeonTier === 'normal' ||
      rawObj.armedDailyDungeonTier === 'heroic' ||
      rawObj.armedDailyDungeonTier === 'mythic'
        ? rawObj.armedDailyDungeonTier
        : null,
    classRanks: {
      ...((rawObj.classRanks as Partial<Record<MageClassId, ClassRank>>) || {}),
    },
    rankSkillChoices: {
      ...((rawObj.rankSkillChoices as GameState['rankSkillChoices']) || {}),
    },
    talents: {
      ...base.talents,
      ...((rawObj.talents as Partial<GameState['talents']>) || {}),
    },
    potions: {
      ...base.potions,
      ...((rawObj.potions as Partial<GameState['potions']>) || {}),
    },
    equippedSlots: {
      ...base.equippedSlots,
      ...((rawObj.equippedSlots as Partial<GameState['equippedSlots']>) || {}),
    },
    bestiaryKills: {
      ...((rawObj.bestiaryKills as Record<string, number>) || {}),
    },
    adventureMode:
      rawObj.adventureMode === 'endless' || rawObj.adventureMode === 'raid'
        ? (rawObj.adventureMode as AdventureMode)
        : 'campaign',
    endlessBossDamage: Math.max(0, Number(rawObj.endlessBossDamage || 0)),
    activeRaidBossId:
      typeof rawObj.activeRaidBossId === 'string' && rawObj.activeRaidBossId.startsWith('raid_')
        ? (rawObj.activeRaidBossId as RaidBossId)
        : 'raid_abyssal_kraken',
    raidBossDamage: {
      ...((rawObj.raidBossDamage as Partial<Record<RaidBossId, number>>) || {}),
    },
    raidBossClears: {
      ...((rawObj.raidBossClears as Partial<Record<RaidBossId, number>>) || {}),
    },
    totalRaidsCleared: Math.max(0, Number(rawObj.totalRaidsCleared || 0)),
  };

  if (!Array.isArray(merged.classesTried) || merged.classesTried.length === 0) {
    merged.classesTried = [merged.classId];
  }

  // Migrate legacy 'forge' ambient id to 'campfire'
  if ((merged.ambientSound as string) === 'forge') {
    merged.ambientSound = 'campfire';
  }

  // Migrate legacy activeSpellArmed boolean -> armedSpellSlot
  if (rawObj.activeSpellArmed === true && !rawObj.armedSpellSlot) {
    merged.armedSpellSlot = 'basic';
  }
  const rawSlots = Array.isArray(rawObj.armedSpellSlots)
    ? (rawObj.armedSpellSlots as SpellSlot[]).filter((sl) => sl && sl !== 'none').slice(0, MAX_ARMED_SPELLS)
    : [];
  if (rawSlots.length > 0) {
    merged.armedSpellSlots = Array.from(new Set(rawSlots));
    merged.armedSpellSlot = merged.armedSpellSlots[0];
  } else if (merged.armedSpellSlot && merged.armedSpellSlot !== 'none') {
    merged.armedSpellSlots = [merged.armedSpellSlot];
  } else {
    merged.armedSpellSlots = [];
  }

  // Migrate v2 single equippedItemId into appropriate slot
  const legacyEquipped = rawObj.equippedItemId as string | undefined;
  if (legacyEquipped && !rawObj.equippedSlots) {
    const item = ARMORY_ITEMS.find((i) => i.id === legacyEquipped);
    if (item) {
      merged.equippedSlots[item.slot] = item.id;
    }
  }

  // Migrate activeTimer legacy armedSpell boolean
  if (merged.activeTimer && !merged.activeTimer.armedSpellSlot) {
    const legacyTimer = merged.activeTimer as unknown as { armedSpell?: boolean };
    merged.activeTimer.armedSpellSlot = legacyTimer.armedSpell ? 'basic' : 'none';
  }

  // Populate bestiaryKills from defeatedBossIds if empty
  merged.defeatedBossIds.forEach((id) => {
    if (!merged.bestiaryKills[id]) merged.bestiaryKills[id] = 1;
  });

  // Daily rollover check & streak validation
  const today = getTodayStr();
  if (merged.todayDate !== today) {
    const yesterday = getDayKeyOffset(1);
    if (merged.lastFocusDayDate && merged.lastFocusDayDate !== yesterday && merged.lastFocusDayDate !== today) {
      merged.streak = 0;
    }
    merged.todayDate = today;
    merged.todayMinutes = 0;
    merged.todaySessions = 0;
    merged.spellsCastToday = 0;
    merged.claimedQuests = {};
  }

  // v7 migration: default combat/UI SFX to OFF for distraction-free focus (user can re-enable anytime)
  if (Number(rawObj.schemaVersion || 0) < 7) {
    merged.sfxEnabled = false;
  }
  merged.combatSfxEnabled = typeof rawObj.combatSfxEnabled === 'boolean' ? rawObj.combatSfxEnabled : true;

  merged.reduceMotion = Boolean(rawObj.reduceMotion);
  merged.level = Math.max(1, Math.floor(Number(merged.level) || 1));

  // v8 migration: recalibrate hero level from real accumulated focus time under the new XP curve
  // (preserves unlocked classRanks, ownedItems, and already-invested talents)
  if (Number(rawObj.schemaVersion || 0) < 8 && (merged.level > 1 || merged.xp > 0)) {
    const focusMins = Math.max(0, Number(merged.totalMinutes) || 0);
    const bossClears = Array.isArray(merged.defeatedBossIds) ? merged.defeatedBossIds.length : 0;
    const endgameClears = (Number(merged.totalRaidsCleared) || 0) + (Number(merged.endlessClearedCount) || 0);
    const estimatedTotalXp = Math.round(focusMins * 7.5 + bossClears * 45 + endgameClears * 120);

    let recalLevel = 1;
    let remXp = estimatedTotalXp;
    while (remXp >= xpNeededForLevel(recalLevel)) {
      remXp -= xpNeededForLevel(recalLevel);
      recalLevel += 1;
    }

    if (recalLevel < merged.level) {
      merged.level = recalLevel;
      merged.xp = remXp;
      const spentSp = getTotalSpentSkillPoints(merged);
      merged.skillPoints = Math.max(0, recalLevel - spentSp);
    } else {
      merged.xp = Math.max(0, Math.min(merged.xp, xpNeededForLevel(merged.level) - 1));
    }
  }

  // v9 migration: FFV Job Mastery, Sub-Class, 3-Hero Party, Study Contracts & Break-Time Events
  const validClassSet = new Set<string>(MAGE_CLASSES.map((c) => c.id));
  const rawJobProg = rawObj.jobProgress as Partial<Record<MageClassId, Partial<JobProgress>>> | undefined;
  if (!rawJobProg || typeof rawJobProg !== 'object' || Array.isArray(rawJobProg)) {
    const seeded = createInitialJobProgress(merged.classId, merged.level);
    for (const cls of MAGE_CLASSES) {
      const existingRank = merged.classRanks?.[cls.id];
      if (existingRank && existingRank > seeded[cls.id].rank) {
        const minLvl = existingRank === 3 ? EXPANSION_UNLOCK_GATES.jobRank3Level : EXPANSION_UNLOCK_GATES.jobRank2Level;
        seeded[cls.id] = {
          jobLevel: Math.max(seeded[cls.id].jobLevel, minLvl),
          jobXp: 0,
          rank: existingRank,
          mastered: existingRank === 3,
        };
      }
      if (seeded[cls.id].rank >= 2) {
        merged.classRanks = { ...(merged.classRanks || {}), [cls.id]: seeded[cls.id].rank };
      }
    }
    merged.jobProgress = seeded;
  } else {
    const normalizedJobs = {} as Record<MageClassId, JobProgress>;
    for (const cls of MAGE_CLASSES) {
      const entry = rawJobProg[cls.id];
      const jl = Math.max(1, Math.floor(Number(entry?.jobLevel) || 1));
      const jx = Math.max(0, Math.floor(Number(entry?.jobXp) || 0));
      const derived = deriveJobRank(jl);
      const legacyR = merged.classRanks?.[cls.id] || 1;
      const storedR = entry?.rank === 3 ? 3 : entry?.rank === 2 ? 2 : 1;
      const rank = Math.max(derived, legacyR, storedR) as ClassRank;
      const mastered = Boolean(entry?.mastered) || jl >= EXPANSION_UNLOCK_GATES.jobRank3Level;
      normalizedJobs[cls.id] = { jobLevel: jl, jobXp: jx, rank, mastered };
      if (rank >= 2) {
        merged.classRanks = { ...(merged.classRanks || {}), [cls.id]: rank };
      }
    }
    merged.jobProgress = normalizedJobs;
  }

  const rawSub = rawObj.subClassId;
  merged.subClassId =
    typeof rawSub === 'string' && validClassSet.has(rawSub) && rawSub !== merged.classId
      ? (rawSub as MageClassId)
      : null;

  const rawAllies = Array.isArray(rawObj.partyAllyIds) ? rawObj.partyAllyIds : [];
  merged.partyAllyIds = Array.from(
    new Set(
      rawAllies.filter(
        (id): id is MageClassId => typeof id === 'string' && validClassSet.has(id) && id !== merged.classId
      )
    )
  ).slice(0, 2);

  const validContracts = new Set<StudyContractId>([
    'contract_reading',
    'contract_drills',
    'contract_notes',
    'contract_memorize',
    'contract_deepwork',
  ]);
  merged.activeStudyContractId =
    typeof rawObj.activeStudyContractId === 'string' && validContracts.has(rawObj.activeStudyContractId as StudyContractId)
      ? (rawObj.activeStudyContractId as StudyContractId)
      : null;
  merged.studyContractProgress = Math.max(0, Math.floor(Number(rawObj.studyContractProgress) || 0));
  merged.studyContractsCompleted = Math.max(0, Math.floor(Number(rawObj.studyContractsCompleted) || 0));
  merged.guaranteedRareBreakEvent = Boolean(rawObj.guaranteedRareBreakEvent);
  merged.nextSessionBuff = rawObj.nextSessionBuff && typeof rawObj.nextSessionBuff === 'object' ? (rawObj.nextSessionBuff as GameState['nextSessionBuff']) : null;
  merged.recentEventProps = Array.isArray(rawObj.recentEventProps)
    ? (rawObj.recentEventProps.filter((p) => typeof p === 'string').slice(-6) as GameState['recentEventProps'])
    : [];
  merged.apocalypseUnlocked = Boolean(rawObj.apocalypseUnlocked);

  // Backward-compatible Neutral Magic 32-Node Skill Tree migration:
  // Preserve existing unlocks for neutral_bolt, neutral_nova, neutral_starfall, neutral_prism, neutral_eclipse
  const rawNeutralRanks =
    rawObj.neutralTreeRanks && typeof rawObj.neutralTreeRanks === 'object' && !Array.isArray(rawObj.neutralTreeRanks)
      ? (rawObj.neutralTreeRanks as Record<string, unknown>)
      : null;
  const normalizedNeutralRanks: Record<string, number> = {};
  if (rawNeutralRanks) {
    for (const [nid, val] of Object.entries(rawNeutralRanks)) {
      const def = NEUTRAL_NODE_MAP[nid];
      if (!def) continue;
      const r = Math.max(0, Math.min(def.maxRank, Math.floor(Number(val) || 0)));
      if (r > 0) normalizedNeutralRanks[nid] = r;
    }
  } else {
    let anyLegacy = false;
    let legacyRefundSp = 0;
    for (const legacyId of LEGACY_NEUTRAL_TALENT_IDS) {
      const oldRank = Math.max(0, Math.floor(Number(merged.talents?.[legacyId]) || 0));
      if (oldRank > 0) {
        anyLegacy = true;
        normalizedNeutralRanks[legacyId] = 1;
        // Refund any extra ranks above 1 so players never lose spent SP!
        if (oldRank > 1) legacyRefundSp += oldRank - 1;
      }
    }
    if (anyLegacy) {
      if (!normalizedNeutralRanks.aether_spark) {
        normalizedNeutralRanks.aether_spark = 1;
        if (legacyRefundSp > 0) legacyRefundSp -= 1;
      }
      if (legacyRefundSp > 0) {
        merged.skillPoints = Math.max(0, (Number(merged.skillPoints) || 0) + legacyRefundSp);
      }
    }
  }
  merged.neutralTreeRanks = normalizedNeutralRanks;
  const rawKs = rawObj.activeNeutralKeystone;
  merged.activeNeutralKeystone =
    typeof rawKs === 'string' &&
    (NEUTRAL_KEYSTONE_IDS as string[]).includes(rawKs) &&
    (normalizedNeutralRanks[rawKs] || 0) >= 1
      ? (rawKs as GameState['activeNeutralKeystone'])
      : null;

  const rawArcKs = rawObj.activeArcaneKeystone;
  const validArcKs = new Set(['reality_glitch', 'glass_archmage', 'grand_scholar']);
  if (
    typeof rawArcKs === 'string' &&
    validArcKs.has(rawArcKs) &&
    (merged.talents?.[rawArcKs as keyof GameState['talents']] || 0) >= 1
  ) {
    merged.activeArcaneKeystone = rawArcKs as GameState['activeArcaneKeystone'];
  } else if ((merged.talents?.reality_glitch || 0) >= 1) {
    merged.activeArcaneKeystone = 'reality_glitch';
  } else {
    merged.activeArcaneKeystone = null;
  }

  merged.armedSupportSlots = Array.isArray(rawObj.armedSupportSlots)
    ? Array.from(
        new Set(
          rawObj.armedSupportSlots.filter(
            (id): id is NeutralSpellId =>
              typeof id === 'string' && isNeutralSupportSpell(id) && (normalizedNeutralRanks[id] || 0) >= 1
          )
        )
      ).slice(0, MAX_SUPPORT_SPELLS)
    : [];

  const validGambits = new Set(['smart', 'opener', 'boss_only', 'hp_low', 'mp_low', 'execute']);
  const normalizedGambits: NonNullable<GameState['spellGambits']> = {};
  if (rawObj.spellGambits && typeof rawObj.spellGambits === 'object' && !Array.isArray(rawObj.spellGambits)) {
    for (const [k, v] of Object.entries(rawObj.spellGambits as Record<string, unknown>)) {
      if (typeof v === 'string' && validGambits.has(v)) {
        normalizedGambits[k as SpellSlot] = v as import('../types/game').SpellGambitRule;
      }
    }
  }
  merged.spellGambits = normalizedGambits;

  merged.maxMana = getEffectiveMaxMana(merged);
  merged.mana = Math.max(0, Math.min(merged.mana, merged.maxMana));
  merged.shards = Math.max(0, Math.floor(Number(merged.shards) || 0));
  merged.schemaVersion = CURRENT_SAVE_SCHEMA_VERSION;
  return merged;
}

function tryParseSaveRecord(raw: string | null): Record<string, unknown> | null {
  if (!raw || raw.trim().length < 2) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.heroName !== 'string' && typeof obj.level !== 'number') return null;
    return obj;
  } catch {
    return null;
  }
}

export function loadGameState(): GameState {
  try {
    const primaryObj = tryParseSaveRecord(localStorage.getItem(STORAGE_KEY_V3));
    if (primaryObj) {
      return normalizeAndMigrate(primaryObj);
    }

    // Automatic crash-recovery fallback to rolling backup if primary save is corrupted
    const backupObj = tryParseSaveRecord(localStorage.getItem(STORAGE_KEY_V3_BACKUP));
    if (backupObj) {
      const recovered = normalizeAndMigrate(backupObj);
      try {
        localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(recovered));
      } catch {
        // ignore quota error
      }
      return recovered;
    }

    const legacyObj = tryParseSaveRecord(localStorage.getItem(LEGACY_STORAGE_KEY_V2));
    if (legacyObj) {
      const migrated = normalizeAndMigrate(legacyObj);
      saveGameState(migrated);
      return migrated;
    }

    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    const payload = JSON.stringify({
      ...state,
      schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
    });
    if (!payload || payload.length < 10) return;

    // Preserve previous valid primary save in rolling backup before overwriting
    const prevPrimary = localStorage.getItem(STORAGE_KEY_V3);
    if (prevPrimary && prevPrimary !== payload && tryParseSaveRecord(prevPrimary)) {
      try {
        localStorage.setItem(STORAGE_KEY_V3_BACKUP, prevPrimary);
      } catch {
        // backup write failure should not block primary save
      }
    }
    localStorage.setItem(STORAGE_KEY_V3, payload);
  } catch {
    // ignore quota error
  }
}

export function parseImportedSave(jsonText: string): GameState | null {
  const parsed = tryParseSaveRecord(jsonText);
  if (!parsed || !('heroName' in parsed)) return null;
  return normalizeAndMigrate(parsed);
}

export function getMageClass(id: MageClassId): MageClass {
  return MAGE_CLASSES.find((c) => c.id === id) || MAGE_CLASSES[0];
}

export const MAX_ARMED_SPELLS = 3;

export function isNeutralSpellSlot(slot: SpellSlot): slot is NeutralSpellId {
  return isNeutralSpellId(slot);
}

export function getArmedSpellSlots(state: Pick<GameState, 'armedSpellSlot' | 'armedSpellSlots'>): SpellSlot[] {
  if (Array.isArray(state.armedSpellSlots) && state.armedSpellSlots.length > 0) {
    return Array.from(new Set(state.armedSpellSlots.filter((sl) => sl && sl !== 'none'))).slice(0, MAX_ARMED_SPELLS);
  }
  return state.armedSpellSlot && state.armedSpellSlot !== 'none' ? [state.armedSpellSlot] : [];
}

export function getArmedSupportSlots(state: Pick<GameState, 'armedSupportSlots'>): NeutralSpellId[] {
  if (!Array.isArray(state.armedSupportSlots) || state.armedSupportSlots.length === 0) return [];
  return Array.from(new Set(state.armedSupportSlots.filter((sl) => isNeutralSupportSpell(sl)))).slice(
    0,
    MAX_SUPPORT_SPELLS
  );
}

export function getSpellCost(
  cls: MageClass,
  slot: SpellSlot,
  level: number,
  rank: ClassRank = 1,
  activeNeutralKeystone?: GameState['activeNeutralKeystone'],
  rankChoice?: NonNullable<GameState['rankSkillChoices']>[MageClassId]
): number {
  if (slot === 'none') return 0;
  const neutralCfg = NEUTRAL_SPELLS.find((n) => n.id === slot);
  const rankSkills = getClassRankSkills(cls.id, rankChoice);
  const rank1B = getClassRank1Variant(cls.id, rankChoice);
  let cost = neutralCfg
    ? neutralCfg.manaCost
    : slot === 'ultimate'
      ? cls.ultimateSpell.manaCost
      : slot === 'rank2'
        ? rankSkills.rank2Active.manaCost
        : slot === 'rank3'
          ? rankSkills.rank3Active.manaCost
          : rank1B
            ? rank1B.active.manaCost
            : cls.activeSpell.manaCost;
  if (cost === 0) return 0; // Mana Tap costs 0 MP
  if (cls.id === 'stormcaller' && level >= 3) cost = Math.max(12, cost - 10);
  if (cls.id === 'hydromancer') cost = Math.max(12, Math.round(cost * 0.8));
  if (cls.id === 'riftwalker' && rank >= 3) cost = Math.max(10, Math.round(cost * 0.85));
  const evo = getActiveEvolution(cls, rank);
  if (evo && evo.manaCostDiscount > 0) {
    cost = Math.max(12, Math.round(cost * (1 - evo.manaCostDiscount)));
  }
  if (neutralCfg && activeNeutralKeystone === 'overload') {
    cost = Math.round(cost * 1.35);
  }
  return cost;
}

/**
 * Balanced real-time per-cast MP cost deducted each time the hero casts an armed spell in combat.
 * Scaled to ~28% of the base spell sheet cost so a 25m focus session supports multiple smart casts
 * without draining the mana bar on the first skirmish.
 */
export function getLiveCastManaCost(
  cls: MageClass,
  slot: SpellSlot,
  level: number,
  rank: ClassRank = 1,
  activeNeutralKeystone?: GameState['activeNeutralKeystone'],
  rankChoice?: NonNullable<GameState['rankSkillChoices']>[MageClassId]
): number {
  if (slot === 'none') return 0;
  const base = getSpellCost(cls, slot, level, rank, activeNeutralKeystone, rankChoice);
  if (base === 0) return 0;
  return Math.max(5, Math.round(base * 0.28));
}

export function getCombinedSpellCost(cls: MageClass, slots: SpellSlot[], level: number, rank: ClassRank = 1): number {
  return slots.reduce((sum, sl) => sum + getSpellCost(cls, sl, level, rank), 0);
}

export function getActiveSpellCost(cls: MageClass, level: number, rank: ClassRank = 1): number {
  return getSpellCost(cls, 'basic', level, rank);
}

export function getAllEncountersFlat(): FlatEncounter[] {
  const list: FlatEncounter[] = [];
  let flatIdx = 0;
  CHAPTERS.forEach((ch) => {
    ch.encounters.forEach((enc, idx) => {
      list.push({
        ...enc,
        chapterId: ch.id,
        chapterRoman: ch.roman,
        chapterName: ch.name,
        chapterEn: ch.enName,
        chapterTint: ch.tint,
        indexInChapter: idx + 1,
        totalInChapter: ch.encounters.length,
        flatIndex: flatIdx++,
      });
    });
  });
  return list;
}

const ENDLESS_WEAKNESSES: FocusCategoryId[] = ['study', 'exam', 'reading', 'work', 'notes', 'open'];

export function getEndlessEncounter(floor: number): FlatEncounter {
  const safeFloor = Math.max(1, Math.floor(floor || 1));
  const isBoss = safeFloor % 5 === 0;
  const isMiniBoss = !isBoss && safeFloor % 3 === 0;
  const tier: EnemyTier = isBoss ? 'boss' : isMiniBoss ? 'miniboss' : safeFloor % 2 === 0 ? 'elite' : 'monster';

  // Pick from our 7 brand-new Endless Tower exclusive monsters & bosses!
  let monsterDef = ENDLESS_TOWER_ROSTER[0];
  if (isBoss) {
    // Floor 10, 20, 30... -> Nebula Celestial Archon; Floor 5, 15, 25... -> Aether Crystal Wyrm
    monsterDef =
      safeFloor % 10 === 0
        ? ENDLESS_TOWER_ROSTER.find((m) => m.spriteId === 'et_nebula_archon') || ENDLESS_TOWER_ROSTER[6]
        : ENDLESS_TOWER_ROSTER.find((m) => m.spriteId === 'et_aether_wyrm') || ENDLESS_TOWER_ROSTER[5];
  } else if (isMiniBoss) {
    const minis = ENDLESS_TOWER_ROSTER.filter((m) => m.tier === 'miniboss');
    monsterDef = minis[Math.floor(safeFloor / 3) % minis.length] || ENDLESS_TOWER_ROSTER[3];
  } else {
    const regulars = ENDLESS_TOWER_ROSTER.filter((m) => m.tier === 'monster' || m.tier === 'elite');
    monsterDef = regulars[(safeFloor - 1) % regulars.length] || ENDLESS_TOWER_ROSTER[0];
  }

  const realmTheme = getEndlessRealmForFloor(safeFloor);
  const realmMeta = ENDLESS_REALM_META[realmTheme];

  // Approachable starting HP (Floor 1 = 165 HP) that climbs steadily into epic endgame heights!
  const baseHp = 115 + safeFloor * 55 + Math.floor(Math.pow(safeFloor, 1.32) * 8);
  const hpMult = isBoss ? 2.6 : isMiniBoss ? 1.9 : tier === 'elite' ? 1.45 : 1.0;

  return {
    id: `endless_f${safeFloor}`,
    spriteId: monsterDef.spriteId,
    tier,
    artKind: monsterDef.artKind,
    name: `${monsterDef.name} · Floor ${safeFloor}`,
    thName: `${monsterDef.thName} (ชั้น ${safeFloor})`,
    subtitle: `ENDLESS TOWER · FLOOR ${safeFloor}`,
    lore: monsterDef.thLore,
    weaknessCategory: monsterDef.weaknessCategory || ENDLESS_WEAKNESSES[(safeFloor - 1) % ENDLESS_WEAKNESSES.length],
    maxHp: Math.round(baseHp * hpMult),
    rewardShards: Math.round(35 + safeFloor * 14 + (isBoss ? 45 : 0)),
    rewardXp: Math.round(110 + safeFloor * 34 + (isBoss ? 120 : 0)),
    chapterId: 99,
    chapterRoman: '∞',
    chapterName: realmMeta.thName,
    chapterEn: realmMeta.enName,
    chapterTint: 'none',
    indexInChapter: ((safeFloor - 1) % 5) + 1,
    totalInChapter: 5,
    flatIndex: getAllEncountersFlat().length + safeFloor - 1,
    isEndless: true,
    endlessFloor: safeFloor,
    endlessRealmTheme: realmTheme,
  };
}

export function getCurrentEncounter(state: GameState): FlatEncounter {
  if (state.adventureMode === 'raid') {
    return getRaidEncounter(state.activeRaidBossId || 'raid_abyssal_kraken');
  }
  if (state.adventureMode === 'endless') {
    return getEndlessEncounter(state.endlessFloor || 1);
  }
  const all = getAllEncountersFlat();
  if (state.defeatedBossIds.length >= all.length) {
    return getEndlessEncounter(state.endlessFloor || 1);
  }
  const idx = Math.min(state.currentEncounterIndex, all.length - 1);
  return all[idx];
}

export function getActiveBossDamage(state: GameState): number {
  if (state.adventureMode === 'raid') {
    const rid = state.activeRaidBossId || 'raid_abyssal_kraken';
    return Math.max(0, state.raidBossDamage?.[rid] || 0);
  }
  if (state.adventureMode === 'endless' || isStoryCompleted(state)) {
    return Math.max(0, state.endlessBossDamage || 0);
  }
  return Math.max(0, state.currentBossDamage || 0);
}

export function isStoryCompleted(state: GameState): boolean {
  return state.defeatedBossIds.length >= getAllEncountersFlat().length;
}

const CUSTOM_ENEMY_PORTRAIT_IDS = new Set([
  'c1_m1', 'c1_m2', 'c1_m3', 'c1_mb', 'c1_e1', 'c1_boss',
  'c2_m1', 'c2_m2', 'c2_m3', 'c2_mb', 'c2_e1', 'c2_boss',
  'c3_m1', 'c3_m2', 'c3_m3', 'c3_mb', 'c3_e1', 'c3_boss',
  'c4_m1', 'c4_m2', 'c4_m3', 'c4_mb', 'c4_e1', 'c4_boss',
  'c5_m1', 'c5_m2', 'c5_m3', 'c5_mb', 'c5_e1', 'c5_boss',
  'c6_m1', 'c6_m2', 'c6_m3', 'c6_mb', 'c6_e1', 'c6_boss',
  'c7_m1', 'c7_m2', 'c7_m3', 'c7_mb', 'c7_e1', 'c7_boss',
  'c8_m1', 'c8_m2', 'c8_m3', 'c8_mb', 'c8_e1', 'c8_boss',
  'c9_m1', 'c9_m2', 'c9_m3', 'c9_mb', 'c9_e1', 'c9_boss',
  'c10_m1', 'c10_m2', 'c10_m3', 'c10_mb', 'c10_e1', 'c10_boss',
  'et_astral_sentinel', 'et_void_weaver', 'et_chrono_wraith',
  'et_starlight_phoenix', 'et_eclipse_warden', 'et_aether_wyrm', 'et_nebula_archon',
  'raid_abyssal_kraken', 'raid_magma_colossus', 'raid_eclipse_seraph',
  'raid_chrono_behemoth', 'raid_void_emperor',
]);

const ENDLESS_PORTRAIT_IDS = [
  'et_astral_sentinel',
  'et_void_weaver',
  'et_chrono_wraith',
  'et_starlight_phoenix',
  'et_eclipse_warden',
  'et_aether_wyrm',
  'et_nebula_archon',
];

export function getEncounterImage(enc: {
  id?: string;
  spriteId?: string;
  tier: EnemyTier;
  artKind?: EnemyArtKind;
  isEndless?: boolean;
  endlessFloor?: number;
}): string {
  const base = import.meta.env.BASE_URL || '/';
  const prefix = base.endsWith('/') ? `${base}images/enemies/` : `${base}/images/enemies/`;

  if (enc.spriteId && CUSTOM_ENEMY_PORTRAIT_IDS.has(enc.spriteId)) {
    return `${prefix}${enc.spriteId}.jpg`;
  }
  if (enc.id && CUSTOM_ENEMY_PORTRAIT_IDS.has(enc.id)) {
    return `${prefix}${enc.id}.jpg`;
  }
  if (enc.isEndless && enc.endlessFloor) {
    const pick = ENDLESS_PORTRAIT_IDS[(enc.endlessFloor - 1) % ENDLESS_PORTRAIT_IDS.length];
    return `${prefix}${pick}.jpg`;
  }
  if (enc.artKind && ENEMY_IMAGES[enc.artKind]) {
    return ENEMY_IMAGES[enc.artKind];
  }
  if (enc.tier === 'elite') return ENEMY_IMAGES.elite;
  if (enc.tier === 'miniboss') return ENEMY_IMAGES.miniboss;
  if (enc.tier === 'boss') return ENEMY_IMAGES.boss;
  return ENEMY_IMAGES.monster;
}

export function getCategoryLabel(catId: FocusCategoryId, lang: AppLanguage = 'th'): string {
  const found = FOCUS_CATEGORIES.find((c) => c.id === catId);
  if (!found) return tx(lang, 'โฟกัส', 'Focus');
  return localizeFocusCategory(catId, found.label, found.en, lang);
}

export function getTierMeta(tier: EnemyTier, lang: AppLanguage = 'th'): { label: string; colorClass: string; icon: string } {
  const label = localizeTierLabel(tier, lang);
  if (tier === 'monster') return { label, colorClass: 'badge-tier-monster', icon: 'skull' };
  if (tier === 'elite') return { label, colorClass: 'badge-tier-elite', icon: 'swords' };
  if (tier === 'miniboss') return { label, colorClass: 'badge-tier-miniboss', icon: 'flame' };
  return { label, colorClass: 'badge-tier-boss', icon: 'crown' };
}

export function getEquippedItems(state: GameState): ArmoryItem[] {
  const slots: ItemSlot[] = ['weapon', 'armor', 'relic'];
  const items: ArmoryItem[] = [];
  for (const slot of slots) {
    const id = state.equippedSlots[slot];
    if (id) {
      const found = ARMORY_ITEMS.find((i) => i.id === id);
      if (found) items.push(found);
    }
  }
  return items;
}

export function getActiveThemedSetBonus(state: GameState): ArmorySetDef | null {
  const equipped = getEquippedItems(state);
  if (equipped.length < 3) return null;
  const setId = equipped[0]?.setId;
  if (!setId) return null;
  if (equipped.every((it) => it.setId === setId)) {
    return ARMORY_SETS.find((s) => s.id === setId) || null;
  }
  return null;
}

export function isItemUnlocked(item: ArmoryItem, state: GameState): boolean {
  if (state.ownedItems.includes(item.id)) return true;
  if (item.source === 'progression') {
    if (item.unlockType === 'free') return true;
    if (item.unlockType === 'level') return state.level >= Number(item.unlockValue || 1);
    if (item.unlockType === 'boss') return state.defeatedBossIds.includes(String(item.unlockValue));
  }
  if (item.source === 'raid' && item.unlockType === 'raid' && item.unlockValue) {
    return (state.raidBossClears?.[item.unlockValue as RaidBossId] || 0) >= 1;
  }
  if (item.source === 'endless' && item.unlockType === 'endless_floor') {
    const highestCleared = Math.max(state.endlessClearedCount || 0, Math.max(0, (state.endlessFloor || 1) - 1));
    return highestCleared >= Number(item.unlockValue || 1);
  }
  return false;
}

export function isShopItemPurchasable(item: ArmoryItem, state: GameState): boolean {
  if (item.source !== 'shop') return false;
  if (item.unlockType === 'level') {
    return state.level >= Number(item.unlockValue || 1);
  }
  if (item.unlockType === 'boss' && item.unlockValue) {
    return state.defeatedBossIds.includes(String(item.unlockValue));
  }
  return true;
}

export function calculateSessionRewards(
  state: GameState,
  minutes: number,
  categoryId: FocusCategoryId,
  spellSlotInput: SpellSlot | SpellSlot[] = getArmedSpellSlots(state),
  potionId: PotionId | null = state.armedPotionId,
  rollRandomCrit = false
): SessionRewardPreview {
  const cls = getMageClass(state.classId);
  const classRank = getClassRank(state);
  const activeEvo = getActiveEvolution(cls, classRank);
  const equipped = getEquippedItems(state);
  const activeThemedSet = getActiveThemedSetBonus(state);
  const enc = getCurrentEncounter(state);
  const isMastery = state.level >= 3;
  const hasFullSetBonus = equipped.length === 3;
  const isBossOrMini = enc.tier === 'miniboss' || enc.tier === 'boss';

  // Chapter / Endgame base XP scale so pushing to harder stages yields progressively more XP
  const chapterBaseXpScale = enc.isRaid
    ? 1.55 + Math.max(0, Math.min(4, (enc.indexInChapter || 1) - 1)) * 0.2
    : enc.isEndless
      ? 1.45 + Math.max(0, (enc.endlessFloor || 1) - 1) * 0.08
      : 1 + Math.max(0, Math.min(10, enc.chapterId || 1) - 1) * 0.14;
  const encounterXpMod = getEncounterXpModifier(state.level, enc);

  const baseXp = Math.round(minutes * 2.15 * chapterBaseXpScale);
  const baseDmg = Math.round(minutes * 1.15);
  const baseShards = Math.max(4, Math.round(minutes * 0.28));

  // 70% Character Level + 30% Active Job Level Combat Scaling (up to +100% so gear, skills & rank evolutions matter!)
  const activeJob = getActiveJobProgress(state, state.classId);
  const levelDmgBonus = Math.min(
    1.0,
    Math.max(0, state.level - 1) * 0.016 + Math.max(0, activeJob.jobLevel - 1) * 0.008
  );
  const globalMastery = getGlobalMasteryPassives(state);
  const subCls =
    state.subClassId && state.subClassId !== state.classId && getClassRank(state, state.subClassId) >= 2
      ? getMageClass(state.subClassId)
      : null;
  const subEvo = subCls ? getActiveEvolution(subCls, getClassRank(state, subCls.id)) : null;
  const subXpBonus = subEvo ? Number((subEvo.xpBonus * 0.5).toFixed(3)) : 0;
  const subDmgBonus = subEvo ? Number((subEvo.dmgBonus * 0.5).toFixed(3)) : 0;
  const subShardBonus = subEvo ? Number((subEvo.shardBonus * 0.5).toFixed(3)) : 0;
  const subCritBonus = subEvo ? Number((subEvo.critBonus * 0.5).toFixed(3)) : 0;
  const nextBuff = state.nextSessionBuff || null;

  // Deep Focus Duration Bonus: longer uninterrupted focus sessions earn stronger combat & study yields
  const durationBonus = minutes >= 60 ? 0.3 : minutes >= 45 ? 0.2 : minutes >= 25 ? 0.1 : 0;

  const enhMap = state.itemEnhancements || {};
  const equipXp = equipped.reduce((acc, it) => acc + it.xpBonus * getEnhancementMultiplier(enhMap[it.id] || 0), 0);
  const equipDmg = equipped.reduce((acc, it) => acc + it.dmgBonus * getEnhancementMultiplier(enhMap[it.id] || 0), 0);
  const equipShard = equipped.reduce((acc, it) => acc + it.shardBonus * getEnhancementMultiplier(enhMap[it.id] || 0), 0);

  const petInfo = getActivePetBonuses(state);
  const villageBonus = getVillageBonuses(state.villageLevels);
  const equippedTitle = getEquippedTitleDef(state);

  const talentExpeditionBonus = (state.talents.expedition_stride || 0) * 0.04;
  const talentEnduranceBonus = minutes >= 25 ? (state.talents.arcane_endurance || 0) * 0.05 : 0;
  const talentDmg = (state.talents.arcane_power || 0) * 0.06 + talentExpeditionBonus + talentEnduranceBonus;
  const talentXp = (state.talents.scholar_mind || 0) * 0.06 + talentExpeditionBonus + talentEnduranceBonus;
  const talentShard = (state.talents.shard_magnet || 0) * 0.08 + talentEnduranceBonus;
  const talentManaRegen = (state.talents.mana_reservoir || 0) * 5;
  const talentCritChance = (state.talents.critical_eye || 0) * 0.06;
  const talentBossDmg = isBossOrMini ? (state.talents.boss_slayer || 0) * 0.08 : 0;
  const setBossDmg = activeThemedSet && (isBossOrMini || enc.isRaid) ? activeThemedSet.bossDmgBonus : 0;

  let xpMult =
    1 +
    durationBonus +
    equipXp +
    talentXp +
    petInfo.xpBonus +
    villageBonus.xpBonus +
    (equippedTitle?.xpBonus || 0) +
    (hasFullSetBonus ? 0.1 : 0) +
    (activeThemedSet?.xpBonus || 0) +
    (activeEvo?.xpBonus || 0) +
    globalMastery.xpBonus +
    subXpBonus +
    (nextBuff?.xpBonus || 0);
  let dmgMult =
    1 +
    levelDmgBonus +
    durationBonus +
    equipDmg +
    talentDmg +
    talentBossDmg +
    setBossDmg +
    petInfo.dmgBonus +
    villageBonus.dmgBonus +
    (equippedTitle?.dmgBonus || 0) +
    (hasFullSetBonus ? 0.1 : 0) +
    (activeThemedSet?.dmgBonus || 0) +
    (activeEvo?.dmgBonus || 0) +
    globalMastery.dmgBonus +
    subDmgBonus +
    (nextBuff?.dmgBonus || 0);
  let shardMult =
    1 +
    durationBonus +
    equipShard +
    talentShard +
    petInfo.shardBonus +
    villageBonus.shardBonus +
    (equippedTitle?.shardBonus || 0) +
    (hasFullSetBonus ? 0.1 : 0) +
    (activeThemedSet?.shardBonus || 0) +
    (activeEvo?.shardBonus || 0) +
    globalMastery.shardBonus +
    subShardBonus +
    (nextBuff?.shardBonus || 0);
  let flatDmg = 0;
  let flatXp = 0;
  let flatShards = 0;
  let bonusManaRestore = talentManaRegen + (activeThemedSet?.manaRegen || 0);
  let bonusRuneChance = 0;
  let isCrit = false;
  let critChance = talentCritChance + (activeEvo?.critBonus || 0) + (activeThemedSet?.critBonus || 0) + subCritBonus;
  let critMultiplier = 1.5;
  const notes: string[] = [];
  const curLang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const rankSkills = getClassRankSkills(cls.id, state.rankSkillChoices?.[cls.id]);

  if (globalMastery.count > 0) {
    notes.push(
      tx(
        curLang,
        `🌟 Job Mastery ถาวร (${globalMastery.count} อาชีพ): +${Math.round(globalMastery.dmgBonus * 100)}% DMG / +${Math.round(globalMastery.xpBonus * 100)}% XP / +${Math.round(globalMastery.shardBonus * 100)}% Shards`,
        `🌟 Global Job Mastery (${globalMastery.count} mastered): +${Math.round(globalMastery.dmgBonus * 100)}% DMG / +${Math.round(globalMastery.xpBonus * 100)}% XP / +${Math.round(globalMastery.shardBonus * 100)}% Shards`
      )
    );
  }
  if (subCls && subEvo) {
    const locSub = localizeClass(subCls, curLang);
    notes.push(
      tx(
        curLang,
        `⚔️ อาชีพรอง [${locSub.name}]: รับโบนัส Passive 50% + สกิลเสริม`,
        `⚔️ Sub-Class [${locSub.enName}]: 50% Rank Passive & Assist Skill`
      )
    );
  }
  if (nextBuff) {
    notes.push(
      tx(curLang, `✨ บัฟจากเหตุการณ์พักเบรก: ${nextBuff.thLabel}`, `✨ Break-Time Event Buff: ${nextBuff.enLabel}`)
    );
  }

  if (activeThemedSet) {
    notes.push(
      tx(
        curLang,
        `👑 โบนัสชุดเซ็ตตำนาน [${activeThemedSet.thName}]: ${activeThemedSet.thBonus}`,
        `👑 Set Synergy [${activeThemedSet.enName}]: ${activeThemedSet.enBonus}`
      )
    );
  }

  if (durationBonus > 0) {
    const pct = Math.round(durationBonus * 100);
    notes.push(
      tx(
        curLang,
        `⏱️ โบนัสสมาธิลึก (${minutes} นาที): +${pct}% XP, ดาเมจ และ Shards`,
        `⏱️ Deep Focus (${minutes}m): +${pct}% XP, DMG & Shards`
      )
    );
  }
  if (levelDmgBonus > 0) {
    notes.push(
      tx(
        curLang,
        `⭐ พลังจอมเวทย์ Lv.${state.level}: +${Math.round(levelDmgBonus * 100)}% ดาเมจพื้นฐาน`,
        `⭐ Mage Mastery Lv.${state.level}: +${Math.round(levelDmgBonus * 100)}% Base DMG`
      )
    );
  }

  const applyRankEffect = (eff: RankSkillCombatEffect) => {
    if (eff.minMinutesForBonus && minutes < eff.minMinutesForBonus) return;
    if (eff.dmgMult) dmgMult += eff.dmgMult;
    if (eff.bossDmgMult && isBossOrMini) dmgMult += eff.bossDmgMult;
    if (eff.flatDmg) flatDmg += eff.flatDmg;
    if (eff.xpMult) xpMult += eff.xpMult;
    if (eff.flatXp) flatXp += eff.flatXp;
    if (eff.shardMult) shardMult += eff.shardMult;
    if (eff.flatShards) flatShards += eff.flatShards;
    if (eff.critBonus) critChance += eff.critBonus;
    if (eff.guaranteedCrit) isCrit = true;
    if (eff.critMult) critMultiplier = Math.max(critMultiplier, eff.critMult);
    if (eff.manaRegen) bonusManaRestore += eff.manaRegen;
    if (eff.bonusRuneChance) bonusRuneChance = Math.min(1, bonusRuneChance + eff.bonusRuneChance);
  };

  if (activeEvo) {
    notes.push(`👑 คลาสขั้น ${activeEvo.rank === 3 ? 'III' : 'II'} (${activeEvo.name}): ${activeEvo.bonusText}`);
  }
  const rank1B = getClassRank1Variant(cls.id, state.rankSkillChoices?.[cls.id]);
  if (rank1B) {
    applyRankEffect(rank1B.passive.effect);
    const p1 = getRankPassiveLabel(rank1B.passive, curLang);
    notes.push(`✦ Passive Rank I สาย B (${p1.name}): ${p1.desc}`);
  }
  if (classRank >= 2) {
    applyRankEffect(rankSkills.rank2Passive.effect);
    const p2 = getRankPassiveLabel(rankSkills.rank2Passive, curLang);
    notes.push(`✦ Passive Rank II (${p2.name}): ${p2.desc}`);
  }
  if (classRank >= 3) {
    applyRankEffect(rankSkills.rank3Passive.effect);
    const p3 = getRankPassiveLabel(rankSkills.rank3Passive, curLang);
    notes.push(`👑 Passive Rank III (${p3.name}): ${p3.desc}`);
  }
  if (petInfo.pet) {
    notes.push(
      `🐾 ${petInfo.pet.thName} Lv.${petInfo.level}: +${Math.round(petInfo.xpBonus * 100)}% XP, +${Math.round(petInfo.dmgBonus * 100)}% ดาเมจ, +${Math.round(petInfo.shardBonus * 100)}% Shards`
    );
  }
  if (villageBonus.xpBonus > 0 || villageBonus.dmgBonus > 0 || villageBonus.shardBonus > 0) {
    notes.push(
      `🏡 หมู่บ้านจอมเวทย์: +${Math.round(villageBonus.xpBonus * 100)}% XP, +${Math.round(villageBonus.dmgBonus * 100)}% ดาเมจ, +${Math.round(villageBonus.shardBonus * 100)}% Shards`
    );
  }
  if (equippedTitle) {
    notes.push(`🏆 ฉายา "${equippedTitle.thBadgeTitle}": ${equippedTitle.titleBonusTextTh}`);
  }

  if (hasFullSetBonus) {
    notes.push('✦ เซตครบ 3 ช่อง (Arcane Resonance): +10% XP, ดาเมจ และ Shards');
  } else if (equipped.length > 0) {
    notes.push(`วัตถุเวทย์ (${equipped.length}/3 ช่อง): +${Math.round(equipXp * 100)}% XP, +${Math.round(equipDmg * 100)}% ดาเมจ`);
  }

  // Weakness Advantage (+20% Damage)
  const weaknessHit = enc.weaknessCategory === categoryId;
  if (weaknessHit) {
    dmgMult += 0.2;
    notes.push(`⚔️ แพ้ทางหมวด "${getCategoryLabel(categoryId)}": +20% ดาเมจ!`);
  }

  if (talentBossDmg > 0) {
    notes.push(`จิตสังหารบอส: +${Math.round(talentBossDmg * 100)}% ดาเมจบอส/มินิบอส`);
  }

  // Passive & Mastery Skills for all 12 Mage Classes
  if (cls.id === 'pyromancer') {
    if (minutes >= 25) {
      dmgMult += 0.25;
      notes.push('Ember Surge: +25% ดาเมจ');
    }
    if (categoryId === 'study' || categoryId === 'exam') {
      xpMult += 0.15;
      notes.push('Ember Surge: +15% XP อ่าน/สอบ');
    }
    if (isMastery) {
      flatDmg += 12;
      notes.push('Ignite Soul (Lv.3): เผาไหม้ +12 HP');
    }
  } else if (cls.id === 'chronomancer') {
    if (minutes >= 45) {
      xpMult += 0.3;
      notes.push('Temporal Flow: โฟกัสยาว +30% XP');
    }
    if (isMastery) {
      bonusManaRestore += 15;
      notes.push('Astral Echo (Lv.3): ฟื้น Mana +15');
    }
  } else if (cls.id === 'runesmith') {
    shardMult += 0.4;
    notes.push('Runic Harvest: +40% Shards');
    if (isMastery && equipped.length > 0) {
      xpMult += 0.12;
      dmgMult += 0.12;
      notes.push('Relic Resonance (Lv.3): +12% XP/ดาเมจ');
    }
  } else if (cls.id === 'voidweaver') {
    if (state.todaySessions >= 1) {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 1.5);
      notes.push('Void Rend: การันตีคริติคอล x1.5 ดาเมจ');
    }
    if (isMastery && isBossOrMini) {
      dmgMult += 0.2;
      notes.push('Midnight Pact (Lv.3): ตีบอสแรงขึ้น +20%');
    }
  } else if (cls.id === 'cryomancer') {
    if (categoryId === 'reading' || categoryId === 'notes') {
      xpMult += 0.25;
      dmgMult += 0.15;
      notes.push('Frost Clarity: +25% XP, +15% ดาเมจ');
    }
    if (isMastery) {
      xpMult += 0.1;
      dmgMult += 0.1;
      notes.push('Permafrost Will (Lv.3): +10% XP/ดาเมจ');
    }
  } else if (cls.id === 'stormcaller') {
    if (minutes <= 25) {
      dmgMult += 0.35;
      xpMult += 0.1;
      notes.push('Static Rush: สปรินต์สั้น +35% ดาเมจ');
    }
  } else if (cls.id === 'alchemist') {
    xpMult += 0.12;
    dmgMult += 0.12;
    shardMult += 0.2;
    notes.push('Botanical Brew: +12% XP/ดาเมจ, +20% Shards');
    if (isMastery) {
      flatShards += 4;
      notes.push('Verdant Bloom (Lv.3): +4 Shards');
    }
  } else if (cls.id === 'summoner') {
    const owlDmg = isMastery ? 20 : 10;
    flatDmg += owlDmg;
    flatXp += 10;
    notes.push(`Owl Familiar: ภูตช่วยตี +${owlDmg} ดาเมจ, +10 XP`);
  } else if (cls.id === 'bloodmage') {
    xpMult += 0.1;
    const enemyRemainRatio = Math.max(0, enc.maxHp - getActiveBossDamage(state)) / enc.maxHp;
    if (enemyRemainRatio <= 0.5) {
      dmgMult += 0.35;
      notes.push('Crimson Tithe: ศัตรูเลือดต่ำกว่า 50% (+35% ดาเมจ)');
    } else {
      notes.push('Crimson Tithe: +10% XP');
    }
    if (isMastery) {
      bonusManaRestore += 12;
      notes.push('Scarlet Drain (Lv.3): ฟื้น Mana +12');
    }
  } else if (cls.id === 'paladin_sage') {
    const effectiveStreak = Math.min(5, Math.max(1, state.streak));
    dmgMult += effectiveStreak * 0.06;
    xpMult += effectiveStreak * 0.05;
    notes.push(`Radiant Discipline: สตรีคพลัง +${effectiveStreak * 6}% ดาเมจ, +${effectiveStreak * 5}% XP`);
    if (isMastery && (categoryId === 'work' || categoryId === 'study')) {
      xpMult += 0.18;
      notes.push('Sunlit Focus (Lv.3): +18% XP ทำงาน/อ่าน');
    }
  } else if (cls.id === 'illusionist') {
    critChance += isMastery ? 0.55 : 0.35;
    critMultiplier = Math.max(critMultiplier, 1.55);
    if (state.activeTaskId) {
      xpMult += 0.2;
      notes.push('Phantom Echo: ผูกงาน To-Do (+20% XP)');
    }
    if (isMastery) {
      flatShards += 6;
      notes.push('Lucid Mirage (Lv.3): คริติคอล 55%, +6 Shards');
    }
  } else if (cls.id === 'necromancer') {
    const soulStacks = Math.min(15, state.defeatedBossIds.length + state.endlessClearedCount);
    if (soulStacks > 0) {
      dmgMult += soulStacks * 0.03;
      notes.push(`Soul Harvest (${soulStacks} ดวงวิญญาณ): +${soulStacks * 3}% ดาเมจ`);
    }
    if (isMastery) {
      xpMult += 0.15;
      notes.push('Eternal Vessel (Lv.3): +20 Max MP, +15% XP');
    }
  } else if (cls.id === 'astromancer') {
    const hour = new Date().getHours();
    const isStarlightHour = hour >= 20 || hour < 9;
    if (isStarlightHour) {
      xpMult += 0.25;
      dmgMult += 0.2;
      notes.push('Celestial Alignment (เวลาทอง): +25% XP, +20% ดาเมจ');
    } else {
      xpMult += 0.15;
      notes.push('Celestial Alignment: +15% XP');
    }
    if (isMastery) {
      bonusManaRestore += 12;
      notes.push('Cosmic Observatory (Lv.3): +25 Max MP, ฟื้น Mana +12');
    }
  } else if (cls.id === 'druid') {
    const stacks = Math.min(5, Math.max(1, state.todaySessions + 1));
    dmgMult += stacks * 0.1;
    xpMult += stacks * 0.08;
    notes.push(`World Tree Growth (รอบที่ ${stacks}): +${stacks * 10}% ดาเมจ, +${stacks * 8}% XP`);
    if (isMastery) {
      shardMult += 0.2;
      bonusManaRestore += 15;
      notes.push('Forest Sanctuary (Lv.3): +20% Shards, ฟื้น Mana +15');
    }
  } else if (cls.id === 'geomancer') {
    flatDmg += 15;
    if (isBossOrMini) {
      dmgMult += 0.3;
      notes.push('Tectonic Might: +15 ดาเมจคงที่ & ตีบอส +30%');
    } else {
      notes.push('Tectonic Might: +15 ดาเมจคงที่');
    }
    if (isMastery && equipped.length > 0) {
      flatDmg += 18;
      xpMult += 0.12;
      notes.push('Obsidian Core (Lv.3): +18 ดาเมจคงที่, +12% XP');
    }
  } else if (cls.id === 'hydromancer') {
    if (categoryId === 'reading' || categoryId === 'study' || categoryId === 'notes') {
      xpMult += 0.22;
      notes.push('Tidal Flow: ประหยัด MP 20%, +22% XP อ่าน/สรุปโน้ต');
    } else {
      notes.push('Tidal Flow: ประหยัดค่าร่ายเวทย์ 20%');
    }
    if (isMastery) {
      bonusManaRestore += 18;
      dmgMult += 0.15;
      notes.push('Oceanic Calm (Lv.3): ฟื้น Mana +18, +15% ดาเมจ');
    }
  } else if (cls.id === 'spellblade') {
    critChance += 0.3;
    critMultiplier = Math.max(critMultiplier, isMastery ? 1.85 : 1.6);
    if (categoryId === 'exam' || categoryId === 'work') {
      dmgMult += 0.25;
      notes.push('Runic Edge: +30% คริติคอล, โหมดสอบ/งาน +25% ดาเมจ');
    } else {
      notes.push('Runic Edge: +30% คริติคอล');
    }
    if (isMastery) {
      xpMult += 0.15;
      notes.push('Blade Resonance (Lv.3): คริติคอล x1.85, +15% XP');
    }
  } else if (cls.id === 'arcanebard') {
    xpMult += 0.18;
    shardMult += 0.25;
    const musicActive =
      (state.bgmEnabled && state.bgmTrack !== 'off') || (state.ambientEnabled && state.ambientSound !== 'off');
    if (musicActive) {
      xpMult += 0.12;
      notes.push('Symphony of Focus (คู่เสียงเพลง): +30% XP, +25% Shards');
    } else {
      notes.push('Symphony of Focus: +18% XP, +25% Shards');
    }
    if (isMastery) {
      flatXp += 15;
      flatShards += 8;
      notes.push('Golden Aria (Lv.3): +15 XP, +8 Shards');
    }
  } else if (cls.id === 'artificer') {
    const gearCount = Math.min(3, equipped.length);
    if (gearCount > 0) {
      dmgMult += gearCount * 0.12;
      shardMult += gearCount * 0.15;
      notes.push(`Arcane Engineering (${gearCount} ชิ้น): +${gearCount * 12}% ดาเมจ, +${gearCount * 15}% Shards`);
    }
    if (isMastery) {
      xpMult += 0.15;
      flatShards += 10;
      notes.push('Masterwork Blueprint (Lv.3): +15% XP, +10 Shards');
    }
  } else if (cls.id === 'dragonmage') {
    const lvlScale = Math.min(15, state.level);
    dmgMult += lvlScale * 0.03;
    xpMult += lvlScale * 0.02;
    notes.push(`Draconic Bloodline (Lv.${lvlScale}): +${lvlScale * 3}% ดาเมจ, +${lvlScale * 2}% XP`);
    if (isMastery && isBossOrMini) {
      dmgMult += 0.25;
      notes.push('Ancient Scales (Lv.3): +20 Max MP, ตีบอส +25%');
    }
  } else if (cls.id === 'inkmage') {
    xpMult += 0.15;
    notes.push("Scholar's Ink: +15% Job XP & Study/Recall XP");
    if (isMastery) {
      dmgMult += 0.12;
      bonusManaRestore += 10;
      notes.push('Living Manuscript (Lv.3): +12% ดาเมจเวท, ฟื้นฟู +10 MP');
    }
  } else if (cls.id === 'gravimancer') {
    dmgMult += isBossOrMini ? 0.18 : 0.12;
    notes.push(`Heavy Aura: กดทับศัตรู +${isBossOrMini ? 18 : 12}% ดาเมจ`);
    if (isMastery) {
      dmgMult += 0.15;
      notes.push('Event Horizon (Lv.3): แรงโน้มถ่วงซ้อนทับ +15% ดาเมจเวท');
    }
  } else if (cls.id === 'mirrormage') {
    dmgMult += 0.14;
    shardMult += 0.1;
    notes.push('Polished Ward: ลดดาเมจที่ได้รับ 12% & สะท้อน +14% ดาเมจ');
    if (isMastery) {
      critChance += 0.15;
      dmgMult += 0.1;
      notes.push('Twin Reflection (Lv.3): โอกาสร่ายซ้ำ 20%, +15% คริ');
    }
  } else if (cls.id === 'fatemage') {
    shardMult += 0.12;
    critChance += 0.06;
    notes.push('Lucky Draw: +12% Shards, +6% คริติคอล');
    if (isMastery) {
      critChance += 0.12;
      critMultiplier = Math.max(critMultiplier, 1.85);
      notes.push('Wheel of Fortune (Lv.3): +12% คริ, +30% คริดาเมจ');
    }
  } else if (cls.id === 'plaguemage') {
    const focusBlocks = Math.min(10, Math.floor(minutes / 5));
    const poisonBonus = Number((0.1 + focusBlocks * 0.04).toFixed(2));
    dmgMult += poisonBonus;
    notes.push(`Lingering Spores & Contagion: พิษสะสม +${Math.round(poisonBonus * 100)}% ดาเมจ`);
    if (isMastery) {
      critChance += 0.1;
      notes.push('Virulent Strain (Lv.3): พิษติดคริติคอลได้ +10% คริ');
    }
  } else if (cls.id === 'riftwalker') {
    dmgMult += 0.12;
    xpMult += 0.1;
    notes.push('Spatial Step: +10% ระยะเดินทาง/XP, +12% ดาเมจทะลุมิติ');
    if (isMastery) {
      bonusManaRestore += 12;
      notes.push('Phase Shift (Lv.3): หลบหลีกและฟื้นฟู +12 MP');
    }
  } else if (cls.id === 'hexwarlock') {
    dmgMult += 0.14;
    bonusManaRestore += 8;
    notes.push('Evil Eye: +14% ดาเมจต่อศัตรูที่ติดคำสาป, +8 MP');
    if (isMastery) {
      dmgMult += 0.12;
      bonusManaRestore += 12;
      notes.push('Soul Siphon (Lv.3): ดูด MP +12 และ +12% ดาเมจคำสาป');
    }
  } else if (cls.id === 'shadowarch') {
    dmgMult += 0.12;
    xpMult += 0.1;
    notes.push('Dark Foundation: +15% Max HP, +12% ดาเมจเงา');
    if (isMastery) {
      dmgMult += 0.14;
      shardMult += 0.1;
      notes.push('Living Fortress (Lv.3): โล่แตกระเบิดเงา +14% ดาเมจ');
    }
  } else if (cls.id === 'empathmage') {
    dmgMult += 0.12;
    xpMult += 0.12;
    bonusManaRestore += 8;
    notes.push('Heart Resonance: ปรับท่วงท่าอารมณ์ +12% ดาเมจ/XP, +8 MP');
    if (isMastery) {
      dmgMult += 0.1;
      xpMult += 0.1;
      shardMult += 0.1;
      notes.push('Harmony (Lv.3): รวมพลัง 3 ท่วงท่า +10% ทุกค่า');
    }
  } else if (cls.id === 'apocalypse') {
    const omenStacks = Math.min(15, Math.max(3, Math.floor(minutes / 2)));
    const omenBonus = Number((omenStacks * 0.03).toFixed(2));
    dmgMult += omenBonus;
    notes.push(`Foreshadow & Inevitable End (${omenStacks} Omen): +${Math.round(omenBonus * 100)}% ดาเมจเวท`);
    if (isMastery) {
      dmgMult += 0.3;
      notes.push('Boss Aura (Lv.3): ช่วงท้ายโฟกัส +30% ดาเมจทั้งหมด');
    }
  } else if (cls.id === 'lawmage') {
    dmgMult += 0.16;
    if (isBossOrMini) dmgMult += 0.15;
    if (state.spellGambits && Object.keys(state.spellGambits).length > 0) {
      dmgMult += 0.1;
    }
    notes.push('Codex of Order: +16% ดาเมจ (+15% บอส · +10% Gambit AI)');
    if (isMastery) {
      if (isBossOrMini) dmgMult += 0.12;
      shardMult += 0.1;
    }
  } else if (cls.id === 'memorymage') {
    xpMult += 0.2;
    const recallMastered = getMasteredRecallCardCount();
    const recallBonus = Math.min(0.3, recallMastered * 0.01);
    if (recallBonus > 0) xpMult += recallBonus;
    notes.push(`Eidetic Echo: +20% XP${recallBonus > 0 ? ` (+${Math.round(recallBonus * 100)}% Recall Mastery)` : ''}`);
    if (isMastery) {
      xpMult += 0.15;
    }
  } else if (cls.id === 'weathercaller') {
    dmgMult += 0.16;
    xpMult += 0.15;
    if (state.ambientEnabled && state.ambientSound !== 'off') {
      dmgMult += 0.14;
      xpMult += 0.1;
      notes.push('Atmospheric Attunement (Weather Sync): +30% ดาเมจ, +25% XP');
    } else {
      notes.push('Atmospheric Attunement: +16% ดาเมจ, +15% XP');
    }
    if (isMastery) {
      dmgMult += 0.12;
      shardMult += 0.12;
    }
  } else if (cls.id === 'godshard') {
    dmgMult += 0.22;
    if (isBossOrMini) dmgMult += 0.15;
    xpMult += 0.15;
    notes.push('Fractured Divinity: +22% ดาเมจ, +15% ดาเมจบอส, +15% XP');
    if (isMastery) {
      dmgMult += 0.15;
    }
  }

  // Active Spell I (Basic) or Ultimate Spell II (Lv.5)
  const baseAttackList: SpellSlot[] = Array.isArray(spellSlotInput)
    ? Array.from(new Set(spellSlotInput.filter((sl) => sl && sl !== 'none'))).slice(0, MAX_ARMED_SPELLS)
    : spellSlotInput && spellSlotInput !== 'none'
      ? [spellSlotInput]
      : [];
  const supportList = getArmedSupportSlots(state);
  const activeSpellList: SpellSlot[] = Array.from(new Set([...baseAttackList, ...supportList]));

  const neutralBonuses = getNeutralTreeBonuses(state);
  if (neutralBonuses.magicPenPct > 0) {
    dmgMult += neutralBonuses.magicPenPct;
  }

  for (let spellIdx = 0; spellIdx < activeSpellList.length; spellIdx++) {
    const spellSlot = activeSpellList[spellIdx];
    const comboScale = spellIdx === 0 ? 1 : 0.72;
    if (isNeutralSpellSlot(spellSlot)) {
      const nCfg = NEUTRAL_SPELLS.find((n) => n.id === spellSlot);
      const tRank = Math.max(1, Math.min(3, getNeutralNodeRank(state, spellSlot) || 1));
      if (nCfg) {
        const idx = Math.min(2, tRank - 1);
        const neutralAmp = 1 + neutralBonuses.chromaticDmgBonus + neutralBonuses.keystoneDmgBonus;
        let dGain = Number((nCfg.dmgMultByRank[idx] * comboScale * neutralAmp).toFixed(2));
        let fGain = Math.round(nCfg.flatDmgByRank[idx] * comboScale * neutralAmp);
        const cGain = Number((nCfg.critByRank[idx] * comboScale).toFixed(2));
        const xGain = Number((nCfg.xpMultByRank[idx] * comboScale).toFixed(2));

        // Signature / special active bonuses in session resolution
        if (spellSlot === 'chain_resonance') {
          const allyCount = (state.partyAllyIds || []).length;
          dGain = Number((dGain + allyCount * 0.25 * comboScale).toFixed(2));
        }
        if (spellSlot === 'mana_tap') {
          bonusManaRestore += Math.round((state.maxMana || 100) * 0.25);
        } else if (spellSlot === 'aether_sanctuary') {
          bonusManaRestore += Math.round((state.maxMana || 100) * 0.2);
        } else if (spellSlot === 'spell_shatter') {
          bonusManaRestore += Math.round(nCfg.manaCost * 0.4);
        }
        if (neutralBonuses.spellEchoChance > 0 && Math.random() < neutralBonuses.spellEchoChance) {
          dGain = Number((dGain * 1.45).toFixed(2));
          fGain = Math.round(fGain * 1.45);
          notes.push(`🔁 ${tx(curLang, 'เสียงสะท้อนเวทย์มนตร์ร่ายซ้ำ 0 MP!', 'Spell Echo free recast!')}`);
        }

        dmgMult += dGain;
        flatDmg += fGain;
        critChance += cGain;
        xpMult += xGain;
        const nName = curLang === 'en' ? nCfg.enName : nCfg.thName;
        const pList: string[] = [];
        if (dGain > 0) pList.push(`+${Math.round(dGain * 100)}% ${tx(curLang, 'ดาเมจ', 'DMG')}`);
        if (fGain > 0) pList.push(`+${fGain} HP`);
        if (cGain > 0) pList.push(`+${Math.round(cGain * 100)}% ${tx(curLang, 'คริ', 'Crit')}`);
        if (xGain > 0) pList.push(`+${Math.round(xGain * 100)}% XP`);
        notes.push(`${nCfg.emoji} ${tx(curLang, 'เวทย์กลาง', 'Neutral')} ${nName}: ${pList.join(' · ')}`);
      }
    } else if (spellSlot === 'basic') {
    if (rank1B) {
      applyRankEffect(rank1B.active.effect);
      const a1 = getRankActiveLabel(rank1B.active, curLang);
      notes.push(`✦ เวทย์สาย B ${a1.name}: ${a1.desc}`);
    } else if (cls.id === 'pyromancer') {
      dmgMult += 0.45;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +45% ดาเมจ`);
    } else if (cls.id === 'chronomancer') {
      xpMult *= 1.4;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: XP x1.4`);
    } else if (cls.id === 'runesmith') {
      shardMult *= 2.0;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: Shards x2`);
    } else if (cls.id === 'voidweaver') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 1.8);
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: คริติคอล x1.8`);
    } else if (cls.id === 'cryomancer') {
      dmgMult += 0.3;
      xpMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +30% ดาเมจ, +20% XP`);
    } else if (cls.id === 'stormcaller') {
      flatDmg += 25;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: สายฟ้าฟาด +25 ดาเมจ`);
    } else if (cls.id === 'alchemist') {
      xpMult += 0.25;
      shardMult += 0.3;
      bonusManaRestore += 20;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +25% XP, +30% Shards, +20 MP`);
    } else if (cls.id === 'summoner') {
      flatDmg += 35;
      xpMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ภูตช่วยตี +35 ดาเมจ, +20% XP`);
    } else if (cls.id === 'bloodmage') {
      dmgMult += 0.5;
      xpMult += 0.15;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +50% ดาเมจ, +15% XP`);
    } else if (cls.id === 'paladin_sage') {
      xpMult += 0.3;
      dmgMult += 0.25;
      shardMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +30% XP, +25% ดาเมจ, +20% Shards`);
    } else if (cls.id === 'illusionist') {
      dmgMult += 0.4;
      shardMult += 0.25;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +40% ดาเมจ, +25% Shards`);
    } else if (cls.id === 'necromancer') {
      flatDmg += 30;
      shardMult += 0.3;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +30 ดาเมจวิญญาณ, +30% Shards`);
    } else if (cls.id === 'astromancer') {
      flatDmg += 30;
      xpMult += 0.25;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ฝนดาวตก +30 HP, +25% XP`);
    } else if (cls.id === 'druid') {
      dmgMult += 0.35;
      flatXp += 15;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +35% ดาเมจ, +15 XP`);
    } else if (cls.id === 'geomancer') {
      dmgMult += 0.55;
      shardMult += 0.15;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: เศษศิลา +55% ดาเมจ, +15% Shards`);
    } else if (cls.id === 'hydromancer') {
      dmgMult += 0.35;
      xpMult += 0.25;
      bonusManaRestore += 10;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +35% ดาเมจ, +25% XP, +10 MP`);
    } else if (cls.id === 'spellblade') {
      dmgMult += 0.45;
      critChance += 0.35;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +45% ดาเมจ, +35% คริติคอล`);
    } else if (cls.id === 'arcanebard') {
      xpMult += 0.3;
      dmgMult += 0.3;
      shardMult += 0.35;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: +30% XP/ดาเมจ, +35% Shards`);
    } else if (cls.id === 'artificer') {
      flatDmg += 40;
      shardMult += 0.4;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ป้อมปืน +40 HP, +40% Shards`);
    } else if (cls.id === 'dragonmage') {
      dmgMult += 0.55;
      flatDmg += 25;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: เพลิงมังกร +55% ดาเมจ, +25 HP`);
    } else if (cls.id === 'inkmage') {
      dmgMult += 0.3;
      xpMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ฟันพู่กัน +30% ดาเมจ, ล้างบัฟศัตรู, +20% XP`);
    } else if (cls.id === 'gravimancer') {
      dmgMult += 0.25;
      flatDmg += 20;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: กดทับแรงโน้มถ่วง +25% ดาเมจ, +20 HP`);
    } else if (cls.id === 'mirrormage') {
      dmgMult += 0.25;
      shardMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ศรผลึกสะท้อน +25% ดาเมจ, โล่สะท้อน 20%`);
    } else if (cls.id === 'fatemage') {
      dmgMult += 0.35;
      critChance += 0.18;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: โปรยไพ่ 2–4 ใบ +35% ดาเมจ, +18% คริ`);
    } else if (cls.id === 'plaguemage') {
      dmgMult += 0.28;
      flatDmg += 24;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ขวดพิษสะสม 2 ขั้น +28% ดาเมจ, +24 HP`);
    } else if (cls.id === 'riftwalker') {
      dmgMult += 0.35;
      xpMult += 0.15;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ศรทะลุมิติแม่นยำ 100% +35% ดาเมจ, +15% XP`);
    } else if (cls.id === 'hexwarlock') {
      dmgMult += 0.26;
      bonusManaRestore += 12;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: คำสาปลด ATK ศัตรู +26% ดาเมจ, +12 MP`);
    } else if (cls.id === 'shadowarch') {
      dmgMult += 0.25;
      flatDmg += 18;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: เสาเงาพิทักษ์ +25% ดาเมจ, โล่ 12% Max HP`);
    } else if (cls.id === 'empathmage') {
      dmgMult += 0.3;
      xpMult += 0.15;
      bonusManaRestore += 10;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ชีพจรอารมณ์ +30% ดาเมจ, +15% XP, +10 MP`);
    } else if (cls.id === 'apocalypse') {
      dmgMult += 0.4;
      flatDmg += 30;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ศรลางร้าย (+2 Omen) +40% ดาเมจ, +30 HP`);
    } else if (cls.id === 'lawmage') {
      dmgMult += 0.34;
      if (isBossOrMini) dmgMult += 0.2;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ศรพิพากษา +34% ดาเมจ (+20% บอส)`);
    } else if (cls.id === 'memorymage') {
      dmgMult += 0.32;
      bonusManaRestore += 12;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: ลบล้างความทรงจำ +32% ดาเมจ, ขโมย +12 MP`);
    } else if (cls.id === 'weathercaller') {
      dmgMult += 0.36;
      flatDmg += 16;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: วายุสายฟ้า +36% ดาเมจ, +16 HP`);
    } else if (cls.id === 'godshard') {
      dmgMult += 0.4;
      flatDmg += 24;
      notes.push(`✦ เวทย์ ${cls.activeSpell.name}: หอกเศษเทพ +40% ดาเมจ, +24 True DMG`);
    }
  } else if (spellSlot === 'ultimate') {
    if (cls.id === 'pyromancer') {
      dmgMult += 0.75;
      flatDmg += 35;
      notes.push(`🔥 ท่าไม้ตาย ${cls.ultimateSpell.name}: +75% ดาเมจ และ +35 HP`);
    } else if (cls.id === 'chronomancer') {
      xpMult *= 1.75;
      bonusManaRestore += 30;
      notes.push(`⏳ ท่าไม้ตาย ${cls.ultimateSpell.name}: XP x1.75 และ +30 MP`);
    } else if (cls.id === 'runesmith') {
      shardMult *= 2.8;
      xpMult += 0.25;
      notes.push(`💎 ท่าไม้ตาย ${cls.ultimateSpell.name}: Shards x2.8 และ +25% XP`);
    } else if (cls.id === 'voidweaver') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.2);
      if (isBossOrMini) dmgMult += 0.3;
      notes.push(`🌑 ท่าไม้ตาย ${cls.ultimateSpell.name}: คริติคอล x2.2`);
    } else if (cls.id === 'cryomancer') {
      dmgMult += 0.55;
      xpMult += 0.4;
      shardMult += 0.3;
      notes.push(`❄️ ท่าไม้ตาย ${cls.ultimateSpell.name}: +55% ดาเมจ, +40% XP, +30% Shards`);
    } else if (cls.id === 'stormcaller') {
      flatDmg += 65;
      xpMult += 0.3;
      notes.push(`⚡ ท่าไม้ตาย ${cls.ultimateSpell.name}: อัสนี 3 ระลอก +65 HP, +30% XP`);
    } else if (cls.id === 'alchemist') {
      xpMult += 0.45;
      dmgMult += 0.4;
      shardMult += 0.6;
      bonusManaRestore += 25;
      notes.push(`⚗️ ท่าไม้ตาย ${cls.ultimateSpell.name}: +45% XP, +40% ดาเมจ, +60% Shards`);
    } else if (cls.id === 'summoner') {
      flatDmg += 75;
      xpMult += 0.35;
      flatShards += 12;
      notes.push(`🦉 ท่าไม้ตาย ${cls.ultimateSpell.name}: อสูรพิทักษ์ +75 HP, +35% XP, +12 Shards`);
    } else if (cls.id === 'bloodmage') {
      flatDmg += 55;
      dmgMult += 0.4;
      notes.push(`🩸 ท่าไม้ตาย ${cls.ultimateSpell.name}: ระเบิดโลหิต +55 HP และ +40% ดาเมจ`);
    } else if (cls.id === 'paladin_sage') {
      flatDmg += 45;
      xpMult *= 1.45;
      notes.push(`☀️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ลำแสงสุริยัน +45 HP และ XP x1.45`);
    } else if (cls.id === 'illusionist') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.0);
      xpMult += 0.35;
      notes.push(`🪞 ท่าไม้ตาย ${cls.ultimateSpell.name}: คริติคอล x2.0 และ +35% XP`);
    } else if (cls.id === 'necromancer') {
      flatDmg += 65;
      shardMult *= 1.8;
      notes.push(`💀 ท่าไม้ตาย ${cls.ultimateSpell.name}: คมเคียว +65 HP และ Shards x1.8`);
    } else if (cls.id === 'astromancer') {
      flatDmg += 60;
      xpMult += 0.45;
      shardMult += 0.3;
      notes.push(`🌟 ท่าไม้ตาย ${cls.ultimateSpell.name}: ซูเปอร์โนวา +60 HP, +45% XP, +30% Shards`);
    } else if (cls.id === 'druid') {
      dmgMult += 0.6;
      xpMult += 0.35;
      bonusManaRestore += 25;
      notes.push(`🌿 ท่าไม้ตาย ${cls.ultimateSpell.name}: พฤกษาโลก +60% ดาเมจ, +35% XP, +25 MP`);
    } else if (cls.id === 'geomancer') {
      flatDmg += 85;
      dmgMult += 0.45;
      notes.push(`🪨 ท่าไม้ตาย ${cls.ultimateSpell.name}: อุกกาบาต +85 HP และ +45% ดาเมจ`);
    } else if (cls.id === 'hydromancer') {
      dmgMult += 0.5;
      xpMult += 0.5;
      bonusManaRestore += 35;
      notes.push(`🌊 ท่าไม้ตาย ${cls.ultimateSpell.name}: มหาคลื่น +50% ดาเมจ/XP และ +35 MP`);
    } else if (cls.id === 'spellblade') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.3);
      flatDmg += 40;
      notes.push(`⚔️ ท่าไม้ตาย ${cls.ultimateSpell.name}: คริติคอล x2.3 และฟันเสริม +40 HP`);
    } else if (cls.id === 'arcanebard') {
      xpMult *= 1.5;
      shardMult += 0.5;
      flatDmg += 45;
      notes.push(`🎵 ท่าไม้ตาย ${cls.ultimateSpell.name}: มหาซิมโฟนี XP x1.5, +50% Shards, +45 HP`);
    } else if (cls.id === 'artificer') {
      flatDmg += 75;
      dmgMult += 0.5;
      shardMult *= 1.7;
      notes.push(`⚙️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ปืนใหญ่อีเธอร์ +75 HP, +50% ดาเมจ, Shards x1.7`);
    } else if (cls.id === 'dragonmage') {
      flatDmg += 90;
      dmgMult += 0.65;
      xpMult += 0.35;
      notes.push(`🐉 ท่าไม้ตาย ${cls.ultimateSpell.name}: พิโรธมังกร +90 HP, +65% ดาเมจ, +35% XP`);
    } else if (cls.id === 'inkmage') {
      flatDmg += 70;
      dmgMult += 0.6;
      xpMult += 0.3;
      notes.push(`🖋️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ลิขิตลบสูญเจาะเกราะ +70 HP, +60% ดาเมจ, +30% XP`);
    } else if (cls.id === 'gravimancer') {
      flatDmg += 85;
      dmgMult += 0.68;
      notes.push(`🌌 ท่าไม้ตาย ${cls.ultimateSpell.name}: หลุมดำทะลุเกราะ +85 HP, +68% ดาเมจ`);
    } else if (cls.id === 'mirrormage') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.1);
      dmgMult += 0.45;
      notes.push(`🪞 ท่าไม้ตาย ${cls.ultimateSpell.name}: เลียนแบบมหาเวท 125% คริ x2.1, +45% ดาเมจ`);
    } else if (cls.id === 'fatemage') {
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.35);
      shardMult += 0.45;
      bonusManaRestore += 20;
      notes.push(`🃏 ท่าไม้ตาย ${cls.ultimateSpell.name}: ลิขิตชะตาใหม่ คริ x2.35, +45% Shards, +20 MP`);
    } else if (cls.id === 'plaguemage') {
      flatDmg += 80;
      dmgMult += 0.6;
      notes.push(`🧪 ท่าไม้ตาย ${cls.ultimateSpell.name}: ระเบิดพิษสะสมทั้งหมด +80 HP, +60% ดาเมจ`);
    } else if (cls.id === 'riftwalker') {
      flatDmg += 75;
      dmgMult += 0.65;
      xpMult += 0.25;
      notes.push(`🌀 ท่าไม้ตาย ${cls.ultimateSpell.name}: ฉีกห้วงมิติทะลุเกราะ +75 HP, +65% ดาเมจ, +25% XP`);
    } else if (cls.id === 'hexwarlock') {
      flatDmg += 70;
      dmgMult += 0.55;
      bonusManaRestore += 25;
      notes.push(`⛓️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ระเบิดคำสาป +70 HP, +55% ดาเมจ, +25 MP ปาร์ตี้`);
    } else if (cls.id === 'shadowarch') {
      flatDmg += 65;
      dmgMult += 0.52;
      shardMult += 0.25;
      notes.push(`🏰 ท่าไม้ตาย ${cls.ultimateSpell.name}: กรงออบซิเดียน +65 HP, +52% ดาเมจ, ลดดาเมจศัตรู 35%`);
    } else if (cls.id === 'empathmage') {
      flatDmg += 70;
      dmgMult += 0.55;
      xpMult += 0.35;
      bonusManaRestore += 20;
      notes.push(`🎭 ท่าไม้ตาย ${cls.ultimateSpell.name}: ปลดปล่อยจิตวิญญาณ +70 HP, +55% ดาเมจ, ฟื้นฟูปาร์ตี้ +20 MP`);
    } else if (cls.id === 'apocalypse') {
      flatDmg += 110;
      dmgMult += 0.85;
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.4);
      notes.push(`☄️ ท่าไม้ตาย ${cls.ultimateSpell.name}: มหาวินาศกาล (เผาผลาญ Omen ทั้งหมด) +110 HP, +85% ดาเมจ, คริ x2.4`);
    } else if (cls.id === 'lawmage') {
      flatDmg += 60;
      dmgMult += 0.62;
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.25);
      notes.push(`⚖️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ประหารตามบัญญัติสูงสุด +60 True DMG, +62% ดาเมจ, คริ x2.25`);
    } else if (cls.id === 'memorymage') {
      flatDmg += 45;
      dmgMult += 0.58;
      bonusManaRestore += 25;
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.15);
      notes.push(`🔮 ท่าไม้ตาย ${cls.ultimateSpell.name}: ลบเลือนนิรันดร์ +45 HP, +58% ดาเมจ, ขโมย +25 MP, คริ x2.15`);
    } else if (cls.id === 'weathercaller') {
      flatDmg += 65;
      dmgMult += 0.6;
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.25);
      notes.push(`🌪️ ท่าไม้ตาย ${cls.ultimateSpell.name}: ไซโคลนถล่มนภา +65 HP, +60% ดาเมจ, คริ x2.25`);
    } else if (cls.id === 'godshard') {
      flatDmg += 85;
      dmgMult += 0.68;
      isCrit = true;
      critMultiplier = Math.max(critMultiplier, 2.35);
      notes.push(`✨ ท่าไม้ตาย ${cls.ultimateSpell.name}: พิพากษาทลายสวรรค์ +85 True DMG, +68% ดาเมจ, คริ x2.35`);
    }
  } else if (spellSlot === 'rank2' && classRank >= 2) {
    applyRankEffect(rankSkills.rank2Active.effect);
    const a2 = getRankActiveLabel(rankSkills.rank2Active, curLang);
    notes.push(`⚡ ${tx(curLang, 'สกิล Rank II', 'Rank II Skill')} ${a2.name}: ${a2.desc}`);
  } else if (spellSlot === 'rank3' && classRank >= 3) {
    applyRankEffect(rankSkills.rank3Active.effect);
    const a3 = getRankActiveLabel(rankSkills.rank3Active, curLang);
    notes.push(`👑 ${tx(curLang, 'มหาเวทย์ Rank III', 'Ascended Rank III Spell')} ${a3.name}: ${a3.desc}`);
  }
  }
  if (activeSpellList.length >= 2) {
    const comboBonus = activeSpellList.length === 3 ? 0.12 : 0.06;
    dmgMult += comboBonus;
    notes.push(
      tx(
        curLang,
        `✨ คอมโบเวทย์ผสม (${activeSpellList.length} สกิล): โบนัสดาเมจประสาน +${Math.round(comboBonus * 100)}%`,
        `✨ Multi-Spell Combo (${activeSpellList.length} Spells): +${Math.round(comboBonus * 100)}% Synergy DMG`
      )
    );
  }

  // Potion Buffs (scaled by Alchemical Potency talent)
  if (potionId) {
    const pot = POTIONS.find((p) => p.id === potionId);
    if (pot) {
      const potName = state.language === 'en' ? pot.name : pot.thName;
      const potMult = 1 + (state.talents.alchemist_mastery || 0) * 0.15;
      if (potionId === 'elixir_xp') {
        const gain = 0.3 * potMult;
        xpMult += gain;
        notes.push(`⚗️ ${potName}: +${Math.round(gain * 100)}% XP`);
      } else if (potionId === 'draught_dmg') {
        const gain = 0.35 * potMult;
        dmgMult += gain;
        notes.push(`⚗️ ${potName}: +${Math.round(gain * 100)}% ${tx(state.language || 'th', 'ดาเมจ', 'Damage')}`);
      } else if (potionId === 'gilded_tincture') {
        const gain = 0.5 * potMult;
        shardMult += gain;
        notes.push(`⚗️ ${potName}: +${Math.round(gain * 100)}% Shards`);
      } else if (potionId === 'critical_elixir') {
        isCrit = true;
        critMultiplier = Math.max(critMultiplier, Number((1.6 + (potMult - 1) * 0.4).toFixed(2)));
        notes.push(`⚡ ${potName}: ${tx(state.language || 'th', `การันตีคริติคอล x${critMultiplier}`, `Guaranteed Crit x${critMultiplier}`)}`);
      } else if (potionId === 'scroll_haste') {
        xpMult += 0.22 * potMult;
        dmgMult += 0.22 * potMult;
        shardMult += 0.25 * potMult;
        notes.push(`📜 ${potName}: +${Math.round(22 * potMult)}% XP/${tx(state.language || 'th', 'ดาเมจ', 'DMG')}, +${Math.round(25 * potMult)}% Shards`);
      } else if (potionId === 'lucky_wayfarer_brew') {
        shardMult += 0.25 * potMult;
        notes.push(`🧭 ${potName}: ${tx(state.language || 'th', `โอกาสดรอปเดินทาง x1.85, +${Math.round(25 * potMult)}% Shards`, `Journey Drop x1.85, +${Math.round(25 * potMult)}% Shards`)}`);
      } else if (potionId === 'titan_slayer_tonic') {
        const gain = 0.45 * potMult;
        dmgMult += gain;
        if (isBossOrMini) {
          isCrit = true;
          critMultiplier = Math.max(critMultiplier, 1.65);
          notes.push(`⚔️ ${potName}: +${Math.round(gain * 100)}% ${tx(state.language || 'th', 'ดาเมจ + การันตีคริบอส x1.65', 'DMG + Guaranteed Boss Crit x1.65')}`);
        } else {
          notes.push(`⚔️ ${potName}: +${Math.round(gain * 100)}% ${tx(state.language || 'th', 'ดาเมจ', 'Damage')}`);
        }
      } else if (potionId === 'astral_clarity_tea') {
        const xpGain = 0.35 * potMult;
        const mpGain = Math.round(25 * potMult);
        xpMult += xpGain;
        bonusManaRestore += mpGain;
        notes.push(`🍵 ${potName}: +${Math.round(xpGain * 100)}% XP, +${mpGain} MP`);
      } else if (potionId === 'berserk_dragon_elixir') {
        const gain = 0.55 * potMult;
        dmgMult += gain;
        notes.push(`🐉 ${potName}: +${Math.round(gain * 100)}% ${tx(state.language || 'th', 'ดาเมจ', 'Damage')}`);
      } else if (potionId === 'scholar_grand_scroll') {
        xpMult += 0.4 * potMult;
        dmgMult += 0.3 * potMult;
        shardMult += 0.35 * potMult;
        notes.push(
          `👑 ${potName}: +${Math.round(40 * potMult)}% XP, +${Math.round(30 * potMult)}% ${tx(state.language || 'th', 'ดาเมจ', 'DMG')}, +${Math.round(35 * potMult)}% Shards`
        );
      } else if (potionId === 'raid_breaker_elixir') {
        const gain = (isBossOrMini || enc.isRaid ? 0.65 : 0.4) * potMult;
        dmgMult += gain;
        xpMult += 0.2 * potMult;
        notes.push(
          `🔥 ${potName}: +${Math.round(gain * 100)}% ${tx(state.language || 'th', 'ดาเมจ', 'DMG')}, +${Math.round(20 * potMult)}% XP`
        );
      } else if (potionId === 'ascension_tonic') {
        const xpGain = 0.6 * potMult;
        const mpGain = Math.round(30 * potMult);
        xpMult += xpGain;
        bonusManaRestore += mpGain;
        notes.push(`✨ ${potName}: +${Math.round(xpGain * 100)}% XP, +${mpGain} MP`);
      } else if (potionId === 'runic_fortune_scroll') {
        shardMult += 0.35 * potMult;
        notes.push(
          `🪨 ${potName}: ${tx(state.language || 'th', `การันตี +2 หินรูน, +${Math.round(35 * potMult)}% Shards`, `Guaranteed +2 Runes, +${Math.round(35 * potMult)}% Shards`)}`
        );
      } else if (potionId === 'gilded_sovereign_brew') {
        const shGain = 0.85 * potMult;
        shardMult += shGain;
        dmgMult += 0.2 * potMult;
        notes.push(
          `👑 ${potName}: +${Math.round(shGain * 100)}% Shards, +${Math.round(20 * potMult)}% ${tx(state.language || 'th', 'ดาเมจ', 'DMG')}`
        );
      } else if (potionId === 'eclipse_crit_scroll') {
        isCrit = true;
        dmgMult += 0.35 * potMult;
        critMultiplier = Math.max(critMultiplier, Number((1.8 + (potMult - 1) * 0.4).toFixed(2)));
        notes.push(
          `🌑 ${potName}: ${tx(state.language || 'th', `+${Math.round(35 * potMult)}% ดาเมจ + การันตีคริ x${critMultiplier}`, `+${Math.round(35 * potMult)}% DMG + Guaranteed Crit x${critMultiplier}`)}`
        );
      }
    }
  }

  // Exotic Skill Tree Talents (Blood Pact, Twilight Owl, Temporal Echo, Chaos Dice, Mimic Whisper, Arcane Paradox)
  const bloodPactRank = state.talents.blood_pact || 0;
  if (bloodPactRank > 0 && state.mana > 0) {
    const sacrificedMp = Math.min(25, Math.max(4, Math.round(state.mana * 0.2)));
    const dmgPerMp = [0, 2.5, 4, 6][bloodPactRank] || 2.5;
    const pactDmg = Math.round(sacrificedMp * dmgPerMp);
    flatDmg += pactDmg;
    bonusManaRestore -= sacrificedMp;
    notes.push(
      tx(
        curLang,
        `🩸 พันธสัญญาโลหิต: สละ ${sacrificedMp} MP → +${pactDmg} ดาเมจทะลุ!`,
        `🩸 Blood-Mana Pact: Sacrificed ${sacrificedMp} MP → +${pactDmg} True DMG!`
      )
    );
  }

  const owlRank = state.talents.night_owl_curse || 0;
  if (owlRank > 0) {
    const hour = new Date().getHours();
    const bigBoost = [0, 0.18, 0.32, 0.48][owlRank] || 0.18;
    const dayBoost = [0, 0.08, 0.14, 0.22][owlRank] || 0.08;
    if (hour >= 21 || hour < 5) {
      xpMult += bigBoost;
      notes.push(
        tx(
          curLang,
          `🦉 คำสาปนกฮูกราตรี (21–05น.): +${Math.round(bigBoost * 100)}% XP!`,
          `🦉 Twilight Owl (Night 21–05h): +${Math.round(bigBoost * 100)}% XP!`
        )
      );
    } else if (hour >= 5 && hour < 9) {
      dmgMult += bigBoost;
      const dawnMp = owlRank * 6;
      bonusManaRestore += dawnMp;
      notes.push(
        tx(
          curLang,
          `🌅 พลังรุ่งอรุณ (05–09น.): +${Math.round(bigBoost * 100)}% ดาเมจ & +${dawnMp} MP!`,
          `🌅 Dawn Sage (05–09h): +${Math.round(bigBoost * 100)}% DMG & +${dawnMp} MP!`
        )
      );
    } else {
      shardMult += dayBoost;
      notes.push(
        tx(
          curLang,
          `☀️ รัศมีตะวัน (กลางวัน): +${Math.round(dayBoost * 100)}% Shards`,
          `☀️ Sunlit Aura (Daytime): +${Math.round(dayBoost * 100)}% Shards`
        )
      );
    }
  }

  const mimicRank = state.talents.mimic_whisper || 0;
  if (mimicRank > 0) {
    const extraRune = [0, 0.12, 0.24, 0.36][mimicRank] || 0.12;
    bonusRuneChance = Math.min(1, bonusRuneChance + extraRune);
  }

  const echoRank = state.talents.echo_cast || 0;
  if (echoRank > 0 && rollRandomCrit) {
    const echoChance = [0, 0.2, 0.35, 0.5][echoRank] || 0.2;
    if (Math.random() < echoChance) {
      dmgMult += 0.45;
      xpMult += 0.25;
      notes.push(
        tx(
          curLang,
          `⏳ เสียงสะท้อนกาลเวลาทำงาน! ยิงเวทย์เบิ้ลซ้ำ +45% ดาเมจ & +25% XP!`,
          `⏳ Temporal Echo Procced! Double-Cast +45% DMG & +25% XP!`
        )
      );
    }
  }

  const chaosRank = state.talents.chaos_dice || 0;
  if (chaosRank > 0 && rollRandomCrit) {
    let roll = 1 + Math.floor(Math.random() * 6);
    if (chaosRank === 2 && roll === 1) roll = 1 + Math.floor(Math.random() * 6);
    if (chaosRank >= 3) roll = Math.min(6, roll + 1);
    if (roll === 1) {
      bonusManaRestore += 12;
      notes.push(
        tx(curLang, `🎲 ลูกเต๋ากลียุค ออก [1]: แห้ว! แต่ได้ปลอบใจ +12 MP`, `🎲 Chaos Dice rolled [1]: Fumble! Consolation +12 MP`)
      );
    } else if (roll <= 4) {
      dmgMult += 0.15;
      xpMult += 0.15;
      notes.push(
        tx(curLang, `🎲 ลูกเต๋ากลียุค ออก [${roll}]: +15% ดาเมจ & XP!`, `🎲 Chaos Dice rolled [${roll}]: +15% DMG & XP!`)
      );
    } else {
      const jackMult = [1, 1.45, 1.65, 1.85][chaosRank] || 1.45;
      const jackShards = 10 + chaosRank * 5;
      dmgMult *= jackMult;
      flatShards += jackShards;
      bonusRuneChance = Math.min(1, bonusRuneChance + 0.25);
      notes.push(
        tx(
          curLang,
          `🎲 ลูกเต๋ากลียุค ออก [${roll}] JACKPOT! ดาเมจ x${jackMult} +${jackShards} Shards!`,
          `🎲 Chaos Dice rolled [${roll}] JACKPOT! DMG x${jackMult} +${jackShards} Shards!`
        )
      );
    }
  }

  // Arcane 28-Node Tree Expansions (Root, Tier 6-7, 3 Cross-Branch Bridges, 3 Apex Keystones)
  const coreFocusRank = state.talents.arcane_focus || 0;
  if (coreFocusRank > 0) {
    xpMult += coreFocusRank * 0.05;
    dmgMult += coreFocusRank * 0.05;
  }
  const overkillRank = state.talents.overkill_spill || 0;
  if (overkillRank > 0) {
    dmgMult += overkillRank * 0.12;
  }
  const momentumRank = state.talents.focus_momentum || 0;
  if (momentumRank > 0 && state.todaySessions > 0) {
    const momGain = Math.min(momentumRank * 0.3, state.todaySessions * momentumRank * 0.06);
    dmgMult += momGain;
    notes.push(
      tx(
        curLang,
        `⚡ โมเมนตัมสมาธิต่อเนื่อง (${state.todaySessions} รอบวันนี้): +${Math.round(momGain * 100)}% ดาเมจ`,
        `⚡ Focus Momentum (${state.todaySessions} sessions today): +${Math.round(momGain * 100)}% DMG`
      )
    );
  }
  const deepFlowRank = state.talents.deep_flow || 0;
  if (deepFlowRank > 0 && minutes >= 25) {
    xpMult += deepFlowRank * 0.15;
    bonusManaRestore += deepFlowRank * 10;
    notes.push(
      tx(
        curLang,
        `🌊 กระแสสมาธิลึก (25+ นาที): +${deepFlowRank * 15}% XP & +${deepFlowRank * 10} MP`,
        `🌊 Deep Flow (25+ min): +${deepFlowRank * 15}% XP & +${deepFlowRank * 10} MP`
      )
    );
  }
  const mentorRank = state.talents.party_mentor || 0;
  if (mentorRank > 0 && (state.partyAllyIds || []).length > 0) {
    xpMult += mentorRank * 0.1;
    dmgMult += mentorRank * 0.08;
  }
  const dblChestRank = state.talents.double_chest || 0;
  if (dblChestRank > 0) {
    bonusRuneChance = Math.min(1, bonusRuneChance + dblChestRank * 0.15);
    if (rollRandomCrit && Math.random() < dblChestRank * 0.15) {
      shardMult *= 2;
      notes.push(
        tx(curLang, '🎁 หีบสมบัติทวีคูณทำงาน! Shards x2!', '🎁 Gilded Double Chest! Shards x2!')
      );
    }
  }
  const endlessFlaskRank = state.talents.endless_flask || 0;
  if (endlessFlaskRank > 0 && potionId) {
    xpMult += endlessFlaskRank * 0.06;
    dmgMult += endlessFlaskRank * 0.06;
  }
  // 3 Cross-Branch Synergy Bridges
  if ((state.talents.blood_fortune || 0) >= 1) {
    critChance += 0.08;
    if (isCrit) shardMult += 0.18;
  }
  if ((state.talents.chrono_wrath || 0) >= 1 && minutes >= 20) {
    dmgMult += 0.2;
    xpMult += 0.1;
  }
  if ((state.talents.sage_merchant || 0) >= 1) {
    xpMult += 0.12;
    shardMult += 0.18;
  }

  // Active Arcane Apex Keystone (1 active at a time!)
  const activeArcKs =
    state.activeArcaneKeystone && (state.talents[state.activeArcaneKeystone] || 0) >= 1
      ? state.activeArcaneKeystone
      : (state.talents.reality_glitch || 0) >= 1 && !state.activeArcaneKeystone
        ? 'reality_glitch'
        : null;

  if (activeArcKs === 'reality_glitch') {
    xpMult += 0.12;
    dmgMult += 0.12;
    shardMult += 0.12;
    if (rollRandomCrit && Math.random() < 0.3) {
      isCrit = true;
      bonusManaRestore += 30;
      flatShards += 25;
      bonusRuneChance = Math.min(1, bonusRuneChance + 0.5);
      notes.push(
        tx(
          curLang,
          `🌀 รอยแยกแห่งมิติทำงาน! การันตีคริ +30 MP +25 Shards + ลุ้นหินรูน!`,
          `🌀 Arcane Paradox Rift! Guaranteed Crit +30 MP +25 Shards + Rune Chance!`
        )
      );
    }
  } else if (activeArcKs === 'glass_archmage') {
    dmgMult += 0.5;
    critChance += 0.2;
    notes.push(
      tx(
        curLang,
        '⚔️ คีย์สโตนมหาจอมเวทย์แก้วผลึก: +50% ดาเมจ & +20% คริติคอล!',
        '⚔️ Glass Archmage Keystone: +50% DMG & +20% Crit!'
      )
    );
  } else if (activeArcKs === 'grand_scholar') {
    xpMult += 0.5;
    shardMult += 0.35;
    dmgMult = Math.max(0.5, dmgMult - 0.15);
    notes.push(
      tx(
        curLang,
        '📚 คีย์สโตนมหาปราชญ์ผู้รอบรู้: +50% XP & +35% Shards!',
        '📚 Grand Scholar Keystone: +50% XP & +35% Shards!'
      )
    );
  }

  // Neutral Tree Mid-Tier Cross-Branch Fusion Nodes
  const neutralFusion = getNeutralTreeBonuses(state);
  if (neutralFusion.hasAetherLeech) {
    dmgMult += 0.14;
    bonusManaRestore += 8;
    notes.push(tx(curLang, '💠 ดูดกลืนพลังเวทย์: +14% ดาเมจ & ฟื้น +8 MP', '💠 Aether Leech: +14% DMG & +8 MP'));
  }
  if (neutralFusion.hasFlowSanctuary && minutes >= 40) {
    xpMult += 0.18;
    notes.push(tx(curLang, '🌌 ห้วงสมาธิไร้สิ้นสุด (40m+): +18% XP/Job XP', '🌌 Flow Sanctuary (40m+): +18% XP/Job XP'));
  }
  if (neutralFusion.hasTacticalOverdrive && state.spellGambits && Object.keys(state.spellGambits).length > 0) {
    if (isBossOrMini) dmgMult += 0.2;
    shardMult += 0.1;
    notes.push(tx(curLang, '🎯 จู่โจมยุทธวิธี (Gambit): +20% ตีบอส · +10% Shards', '🎯 Tactical Overdrive: +20% Boss DMG · +10% Shards'));
  }

  // Arcane Pomodoro Specialization Forks (Free-Swap)
  if (state.arcaneTempoSpec === 'sprint_caster' && minutes <= 25) {
    dmgMult += 0.22;
    critChance += 0.1;
    notes.push(tx(curLang, '⚡ จอมเวทย์สปรินต์ (≤25m): +22% ดาเมจ · +10% คริ', '⚡ Sprint Caster (≤25m): +22% DMG · +10% Crit'));
  } else if (state.arcaneTempoSpec === 'deep_focus' && minutes >= 45) {
    xpMult += 0.25;
    bonusManaRestore += 15;
    notes.push(tx(curLang, '⏳ มหาปราชญ์สมาธิลึก (≥45m): +25% XP · +15 MP', '⏳ Deep Focus Archmage (≥45m): +25% XP · +15 MP'));
  }
  if (state.arcaneGoalSpec === 'recall_scholar') {
    xpMult += 0.12;
    if (categoryId === 'study' || categoryId === 'exam' || categoryId === 'reading') {
      xpMult += 0.18;
    }
    notes.push(tx(curLang, '📖 ปราชญ์ทบทวนความทรงจำ: +12% XP (+18% อ่าน/สอบ)', '📖 Recall Scholar: +12% XP (+18% Study/Exam)'));
  } else if (state.arcaneGoalSpec === 'boss_executioner' && isBossOrMini) {
    dmgMult += 0.25;
    shardMult += 0.2;
    notes.push(tx(curLang, '⚔️ เพชฌฆาตล่าบอส: +25% ดาเมจบอส · +20% Shards', '⚔️ Boss Executioner: +25% Boss DMG · +20% Shards'));
  }

  // Active Daily Dungeon Unique Battle Modifier (scales with Normal / Heroic / Mythic tier!)
  if (state.armedDailyDungeonTier) {
    const dd = getTodayDailyDungeon();
    const tierScale =
      state.armedDailyDungeonTier === 'mythic' ? 1.4 : state.armedDailyDungeonTier === 'heroic' ? 1.2 : 1.0;
    xpMult += dd.xpBonus * tierScale;
    dmgMult += dd.dmgBonus * tierScale;
    shardMult += dd.shardBonus * tierScale;
    critChance += dd.critBonus * tierScale;
    bonusManaRestore += Math.round(dd.bonusMana * tierScale);
    bonusRuneChance = Math.min(1, bonusRuneChance + dd.bonusRuneChance * tierScale);
    notes.push(
      tx(
        curLang,
        `🏰 บัฟดันเจี้ยนรายวัน (${state.armedDailyDungeonTier.toUpperCase()}): ${dd.modifierTh}`,
        `🏰 Daily Dungeon Buff (${state.armedDailyDungeonTier.toUpperCase()}): ${dd.modifierEn}`
      )
    );
  }

  // Random Critical Roll on actual session completion
  const clampedCritChance = Math.min(0.95, critChance);
  if (!isCrit && rollRandomCrit && clampedCritChance > 0 && Math.random() < clampedCritChance) {
    isCrit = true;
    notes.push(tx(state.language || 'th', `⚡ ติดคริติคอล! (ดาเมจ x${critMultiplier})`, `⚡ Critical Hit! (Damage x${critMultiplier})`));
  }

  if (isCrit) {
    dmgMult *= critMultiplier;
  }

  if (encounterXpMod.status === 'underleveled') {
    const pct = Math.round((encounterXpMod.multiplier - 1) * 100);
    notes.push(
      tx(
        curLang,
        `🔥 ท้าทายด่านเกินเลเวล (แนะนำ Lv.${encounterXpMod.range.min}–${encounterXpMod.range.max}): โบนัส +${pct}% XP`,
        `🔥 Underleveled Challenge (Rec. Lv.${encounterXpMod.range.min}–${encounterXpMod.range.max}): +${pct}% XP Bonus`
      )
    );
  } else if (encounterXpMod.status === 'overleveled') {
    const pct = Math.round(encounterXpMod.multiplier * 100);
    notes.push(
      tx(
        curLang,
        `⚖️ ด่านต่ำกว่าเลเวล (แนะนำ Lv.${encounterXpMod.range.min}–${encounterXpMod.range.max}): ได้รับ XP ${pct}%`,
        `⚖️ Low-Level Stage (Rec. Lv.${encounterXpMod.range.min}–${encounterXpMod.range.max}): ${pct}% XP Rate`
      )
    );
  }

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const localizedNotes = lang === 'en' ? notes.map((n) => localizeCombatNote(n, 'en')) : notes;

  const baseManaGain = Math.round(12 + minutes * 1.0);
  const rawSessionXp = Math.round(baseXp * xpMult) + flatXp;
  const finalSessionXp = Math.max(5, Math.round(rawSessionXp * encounterXpMod.multiplier));

  return {
    xp: finalSessionXp,
    damage: Math.round(baseDmg * dmgMult) + flatDmg,
    shards: Math.round(baseShards * shardMult) + flatShards,
    manaGain: Math.max(8, baseManaGain + bonusManaRestore),
    notes: localizedNotes,
    isCrit,
    critChance: Math.round(clampedCritChance * 100),
    weaknessHit,
    hasFullSetBonus,
    bonusRuneChance,
  };
}

export function rollBossChestDrop(enc: FlatEncounter, lang: AppLanguage = 'th'): ChestDropReward | null {
  if (enc.tier !== 'miniboss' && enc.tier !== 'boss') return null;

  const roll = Math.random();
  if (enc.tier === 'boss') {
    if (roll < 0.2) {
      return {
        title: tx(lang, 'หีบสมบัติราชันย์บอส (หายาก!)', 'Sovereign Boss Chest (Rare!)'),
        desc: tx(lang, 'ได้รับ คัมภีร์เร่งพลังรอบด้าน x1 และ +32 Veil Shards!', 'Received Scroll of Arcane Surge x1 & +32 Veil Shards!'),
        potionId: 'scroll_haste',
        bonusShards: 32,
      };
    }
    if (roll < 0.58) {
      return {
        title: tx(lang, 'หีบสมบัติเนตรคริติคอล', 'Keen Eye Treasure Chest'),
        desc: tx(lang, 'ได้รับ น้ำยาเนตรคมกริบ x1 และ +16 Veil Shards!', 'Received Keen Eye Elixir x1 & +16 Veil Shards!'),
        potionId: 'critical_elixir',
        bonusShards: 16,
      };
    }
    return {
      title: tx(lang, 'หีบศิลามหาเวทย์', 'Grand Shard Coffer'),
      desc: tx(lang, 'ได้รับโบนัสพิเศษ +24 Veil Shards!', 'Received bonus +24 Veil Shards!'),
      bonusShards: 24,
    };
  }

  // Mini-boss drop (70% drop chance so chest drops feel rewarding & rare!)
  if (roll > 0.7) return null;
  if (roll < 0.35) {
    return {
      title: tx(lang, 'หีบสมบัติมินิบอส', 'Mini-Boss Chest'),
      desc: tx(lang, 'ได้รับ น้ำยาเพลิงมังกร x1 และ +8 Veil Shards!', 'Received Dragonfire Draught x1 & +8 Veil Shards!'),
      potionId: 'draught_dmg',
      bonusShards: 8,
    };
  }
  return {
    title: tx(lang, 'หีบโอสถแห่งปัญญา', "Scholar's Elixir Chest"),
    desc: tx(lang, 'ได้รับ โอสถเร่งปัญญา x1 และ +8 Veil Shards!', 'Received Elixir of Focus x1 & +8 Veil Shards!'),
    potionId: 'elixir_xp',
    bonusShards: 8,
  };
}

export function applyXpAndLevelUp(state: GameState, amount: number): { leveledUp: boolean; levelsGained: number } {
  let xp = state.xp + amount;
  let level = state.level;
  let levelsGained = 0;

  while (xp >= xpNeededForLevel(level)) {
    xp -= xpNeededForLevel(level);
    level += 1;
    levelsGained += 1;
  }

  state.xp = xp;
  state.level = level;
  if (levelsGained > 0) {
    state.skillPoints += levelsGained;
  }

  state.maxMana = getEffectiveMaxMana(state);

  // Auto-unlock progression, raid, and endless milestone items
  ARMORY_ITEMS.forEach((it) => {
    if (
      (it.source === 'progression' || it.source === 'raid' || it.source === 'endless') &&
      isItemUnlocked(it, state) &&
      !state.ownedItems.includes(it.id)
    ) {
      state.ownedItems.push(it.id);
    }
  });

  return { leveledUp: levelsGained > 0, levelsGained };
}

export function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHoursMinutes(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}
