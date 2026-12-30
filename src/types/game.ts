import type { AmbientSoundId, BgmTrackId } from '../services/audioEngine';

export type BgmPlayMode = 'shuffle' | 'sequential' | 'single';

export type MageClassId =
  | 'pyromancer'
  | 'chronomancer'
  | 'runesmith'
  | 'voidweaver'
  | 'cryomancer'
  | 'stormcaller'
  | 'alchemist'
  | 'summoner'
  | 'bloodmage'
  | 'paladin_sage'
  | 'illusionist'
  | 'necromancer'
  | 'astromancer'
  | 'druid'
  | 'geomancer'
  | 'hydromancer'
  | 'spellblade'
  | 'arcanebard'
  | 'artificer'
  | 'dragonmage'
  | 'inkmage'
  | 'gravimancer'
  | 'mirrormage'
  | 'fatemage'
  | 'plaguemage'
  | 'riftwalker'
  | 'hexwarlock'
  | 'shadowarch'
  | 'empathmage'
  | 'apocalypse'
  | 'lawmage'
  | 'memorymage'
  | 'weathercaller'
  | 'godshard';

export type FocusCategoryId = 'study' | 'exam' | 'reading' | 'work' | 'notes' | 'open';

export type EnemyTier = 'monster' | 'elite' | 'miniboss' | 'boss';

export type EnemyArtKind = 'monster' | 'elite' | 'miniboss' | 'boss' | 'dragon';

export type NeutralSpellId =
  | 'neutral_bolt'
  | 'neutral_nova'
  | 'spell_shatter'
  | 'neutral_starfall'
  | 'comet_barrage'
  | 'neutral_prism'
  | 'neutral_eclipse'
  | 'supernova_singularity'
  | 'aether_mend'
  | 'mana_tap'
  | 'arcane_barrier'
  | 'soul_mirror'
  | 'aether_sanctuary'
  | 'panacea'
  | 'phoenix_veil'
  | 'libra'
  | 'quickstep'
  | 'scholars_chant'
  | 'chrono_bookmark'
  | 'chain_resonance'
  | 'dualcast'
  | 'grimoire_overdrive';

export type NeutralTreeBranch = 'root' | 'destruction' | 'sustain' | 'tactician' | 'bridge' | 'keystone';

export type NeutralNodeType = 'active' | 'passive' | 'keystone';

export type NeutralKeystoneId = 'overload' | 'blood_pact' | 'polymath';

export interface NeutralSkillNodeDef {
  id: string;
  branch: NeutralTreeBranch;
  type: NeutralNodeType;
  maxRank: number;
  mpCost?: number;
  cooldown?: number;
  requires: string[];
  minNeutralPoints?: number;
  gridPos: { col: number; row: number };
  icon: string;
  emoji: string;
  accent: string;
  isSignature?: boolean;
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  thShortEffect: string;
  enShortEffect: string;
}

export type SpellSlot = 'none' | 'basic' | 'rank2' | 'ultimate' | 'rank3' | NeutralSpellId;

export type SpellGambitRule = 'smart' | 'opener' | 'boss_only' | 'hp_low' | 'mp_low' | 'execute';

export type ItemSlot = 'weapon' | 'armor' | 'relic';

export type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type PotionId =
  | 'elixir_xp'
  | 'draught_dmg'
  | 'gilded_tincture'
  | 'mana_wellspring'
  | 'critical_elixir'
  | 'scroll_haste'
  | 'lucky_wayfarer_brew'
  | 'titan_slayer_tonic'
  | 'astral_clarity_tea'
  | 'berserk_dragon_elixir'
  | 'scholar_grand_scroll'
  | 'mana_crystal_surge'
  | 'raid_breaker_elixir'
  | 'ascension_tonic'
  | 'runic_fortune_scroll'
  | 'immortal_mana_nectar'
  | 'gilded_sovereign_brew'
  | 'eclipse_crit_scroll';

export type ArcaneKeystoneId = 'reality_glitch' | 'glass_archmage' | 'grand_scholar';

export type TalentId =
  | 'arcane_focus'
  | 'arcane_power'
  | 'scholar_mind'
  | 'shard_magnet'
  | 'mana_reservoir'
  | 'critical_eye'
  | 'boss_slayer'
  | 'treasure_hunter'
  | 'expedition_stride'
  | 'alchemist_mastery'
  | 'arcane_endurance'
  | 'blood_pact'
  | 'chaos_dice'
  | 'echo_cast'
  | 'night_owl_curse'
  | 'mimic_whisper'
  | 'overkill_spill'
  | 'focus_momentum'
  | 'deep_flow'
  | 'party_mentor'
  | 'double_chest'
  | 'endless_flask'
  | 'blood_fortune'
  | 'chrono_wrath'
  | 'sage_merchant'
  | 'reality_glitch'
  | 'glass_archmage'
  | 'grand_scholar'
  | 'neutral_bolt'
  | 'neutral_nova'
  | 'neutral_starfall'
  | 'neutral_prism'
  | 'neutral_eclipse';

export type TalentBranchId = 'root' | 'wrath' | 'arcana' | 'fortune' | 'bridge' | 'apex' | 'neutral';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type ThemeMode = 'light' | 'dark';

export type AppLanguage = 'th' | 'en';

export type SceneMode = 'travel' | 'battle';

export type TravelPropKind =
  | 'chest'
  | 'shrine'
  | 'merchant'
  | 'slime'
  | 'anvil'
  | 'archive'
  | 'rift'
  | 'dragon_nest'
  | 'campfire_npc'
  | 'fountain'
  | 'obelisk'
  | 'fairy_tree'
  | 'observatory'
  | 'windmill'
  | 'stone_bridge'
  | 'bell_tower'
  | 'fortune_tent'
  | 'crystal_cave'
  | 'lighthouse'
  | 'portal_gate'
  | 'magic_fountain'
  | 'watchtower'
  | 'ancient_ruins'
  | 'waterfall_cliff'
  | 'lantern_arch'
  | 'job_obelisk'
  | 'moon_altar'
  | 'blood_shrine'
  | 'chrono_sundial'
  | 'astral_well'
  | 'wandering_scribe'
  | 'goblin_peddler'
  | 'blind_oracle'
  | 'smith_wagon'
  | 'bard_campfire'
  | 'mimic_chest'
  | 'sealed_reliquary'
  | 'cursed_grimoire'
  | 'sunken_coffer'
  | 'gilded_urn'
  | 'crystal_geode'
  | 'ancient_waystone'
  | 'whispering_tree'
  | 'skyforge_anvil'
  | 'void_rift_shard'
  | 'herbalist_girl'
  | 'patrol_knight'
  | 'potion_witch'
  | 'forest_ranger'
  | 'wandering_minstrel'
  | 'trail_hiker'
  | 'woodcutter'
  | 'villager_basket'
  | 'shepherd_boy'
  | 'foot_traveler';

export type TabId = 'home' | 'focus' | 'journey' | 'armory' | 'profile';

export type ClassRank = 1 | 2 | 3;

export interface ClassEvolutionStage {
  rank: 2 | 3;
  unlockLevel: number;
  name: string;
  enName: string;
  titleBadge: string;
  auraColor: string;
  bonusText: string;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
  critBonus: number;
  manaBonus: number;
  manaCostDiscount: number;
}

export interface MageClass {
  id: MageClassId;
  name: string;
  enName: string;
  accent: string;
  badgeBg: string;
  icon: string;
  image: string;
  roleTag: string;
  passiveName: string;
  passiveDesc: string;
  activeSpell: {
    name: string;
    manaCost: number;
    desc: string;
  };
  ultimateSpell: {
    name: string;
    manaCost: number;
    unlockLevel: number;
    desc: string;
  };
  masteryName: string;
  masteryDesc: string;
  evolutions: [ClassEvolutionStage, ClassEvolutionStage];
  hiddenUnlock?: 'chapter10';
}

export interface Encounter {
  id: string;
  tier: EnemyTier;
  artKind?: EnemyArtKind;
  name: string;
  thName: string;
  subtitle: string;
  lore: string;
  weaknessCategory: FocusCategoryId;
  maxHp: number;
  rewardShards: number;
  rewardXp: number;
}

export interface Chapter {
  id: number;
  roman: string;
  name: string;
  enName: string;
  tint: string;
  encounters: Encounter[];
}

export type AdventureMode = 'campaign' | 'endless' | 'raid';

export type RaidBossId =
  | 'raid_abyssal_kraken'
  | 'raid_magma_colossus'
  | 'raid_eclipse_seraph'
  | 'raid_chrono_behemoth'
  | 'raid_void_emperor';

export type RaidArenaTheme =
  | 'abyssal_trench'
  | 'magma_caldera'
  | 'eclipse_cathedral'
  | 'chrono_vault'
  | 'void_horizon';

export type EndlessRealmTheme = 'astral_spire' | 'chrono_rift' | 'celestial_summit';

export interface FlatEncounter extends Encounter {
  chapterId: number;
  chapterRoman: string;
  chapterName: string;
  chapterEn: string;
  chapterTint: string;
  indexInChapter: number;
  totalInChapter: number;
  flatIndex: number;
  spriteId?: string;
  isEndless?: boolean;
  endlessFloor?: number;
  endlessRealmTheme?: EndlessRealmTheme;
  isRaid?: boolean;
  raidBossId?: RaidBossId;
  raidArenaTheme?: RaidArenaTheme;
  raidRecommendedLevel?: number;
  raidBonusRunes?: number;
}

export type PetId =
  | 'arcane_owl'
  | 'ember_drake'
  | 'shadow_cat'
  | 'spirit_fox'
  | 'crystal_slime'
  | 'mini_phoenix'
  | 'frost_wolf'
  | 'star_sprite'
  | 'abyssal_octoling'
  | 'clockwork_owl'
  | 'lunar_dryad'
  | 'void_wyrmling';

export type VillageBuildingId = 'inn' | 'library' | 'forge' | 'garden';

export type DailyDungeonTier = 'normal' | 'heroic' | 'mythic';

export type ArmorySetId =
  | 'raid_titan'
  | 'endless_astral'
  | 'sunken_abyss'
  | 'skyforge_aether'
  | 'cosmic_throne';

export interface ArmorySetDef {
  id: ArmorySetId;
  thName: string;
  enName: string;
  accent: string;
  thBonus: string;
  enBonus: string;
  xpBonus: number;
  dmgBonus: number;
  bossDmgBonus: number;
  shardBonus: number;
  critBonus: number;
  manaRegen: number;
}

export interface ArmoryItem {
  id: string;
  slot: ItemSlot;
  name: string;
  thName: string;
  rarity: ItemRarity;
  source: 'progression' | 'shop' | 'expedition' | 'daily_dungeon' | 'raid' | 'endless';
  unlockType?: 'free' | 'level' | 'boss' | 'expedition' | 'daily_dungeon' | 'raid' | 'endless_floor';
  unlockValue?: number | string;
  unlockLabel?: string;
  setId?: ArmorySetId;
  cost?: number;
  icon: string;
  bonusText: string;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
}

export interface PotionDef {
  id: PotionId;
  name: string;
  thName: string;
  desc: string;
  cost: number;
  icon: string;
  accent: string;
  instant?: boolean;
}

export interface TalentDef {
  id: TalentId;
  name: string;
  thName: string;
  desc: string;
  maxRank: number;
  icon: string;
  branch: TalentBranchId;
  tier: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  requires?: TalentId[];
  minTotalSp?: number;
  isExotic?: boolean;
  emoji?: string;
}

export interface FocusTask {
  id: string;
  title: string;
  categoryId: FocusCategoryId;
  targetPomodoros: number;
  completedPomodoros: number;
  done: boolean;
  createdAt: string;
}

export interface DailyStatEntry {
  minutes: number;
  sessions: number;
  xp: number;
  damage: number;
}

export interface RecentSession {
  id: number;
  date: string;
  dayKey: string;
  category: string;
  taskTitle?: string;
  minutes: number;
  xp: number;
  damage: number;
  shards: number;
  classId: MageClassId;
  isCrit?: boolean;
  weaknessHit?: boolean;
}

export interface PersistedTimer {
  running: boolean;
  paused: boolean;
  mode: TimerMode;
  totalSeconds: number;
  endAtMs: number | null;
  remainingOnPause: number;
  armedSpellSlot: SpellSlot;
  armedSpellSlots?: SpellSlot[];
  armedPotionId: PotionId | null;
  linkedTaskId: string | null;
  focusMinutesSnapshot: number;
}

export interface JobProgress {
  jobLevel: number;
  jobXp: number;
  rank: ClassRank;
  mastered: boolean;
}

export type StudyContractId =
  | 'contract_reading'
  | 'contract_drills'
  | 'contract_notes'
  | 'contract_memorize'
  | 'contract_deepwork';

export interface StudyContractDef {
  id: StudyContractId;
  categoryId: FocusCategoryId;
  icon: string;
  accent: string;
  targetSessions: number;
  rewardJobXp: number;
  rewardShards: number;
  thTitle: string;
  enTitle: string;
  thDesc: string;
  enDesc: string;
}

export interface NextSessionBuff {
  jobXpBonus?: number;
  xpBonus?: number;
  dmgBonus?: number;
  shardBonus?: number;
  thLabel: string;
  enLabel: string;
}

export interface BreakEventChoice {
  id: string;
  thLabel: string;
  enLabel: string;
  thHint: string;
  enHint: string;
  requiredClasses?: MageClassId[];
  shardCost?: number;
  grantJobXp?: number;
  grantXp?: number;
  grantShards?: number;
  gambleShardsRange?: [number, number];
  restoreMpPct?: number;
  grantRuneStones?: number;
  nextBuff?: NextSessionBuff;
  isSkip?: boolean;
}

export interface BreakTimeEventDef {
  id: string;
  propKind: TravelPropKind;
  rarity: 'common' | 'rare';
  chapters: number[];
  icon: string;
  accent: string;
  thTitle: string;
  enTitle: string;
  thDesc: string;
  enDesc: string;
  choices: BreakEventChoice[];
}

export interface BreakEventOutcome {
  eventId: string;
  title: string;
  choiceLabel: string;
  summary: string;
  icon: string;
  accent: string;
  jobXpGained: number;
  xpGained: number;
  shardsDelta: number;
  manaRestored: number;
  runeStonesGained: number;
  nextBuffLabel?: string | null;
}

export type RankSkillPath = 'a' | 'b';

export interface ClassRankChoice {
  rank1?: RankSkillPath;
  rank2?: RankSkillPath;
  rank3?: RankSkillPath;
}

export interface GameState {
  schemaVersion: number;
  appName: string;
  onboarded: boolean;
  heroName: string;
  statusText: string;
  primaryGoal: string;
  classId: MageClassId;
  classRanks: Partial<Record<MageClassId, ClassRank>>;
  rankSkillChoices?: Partial<Record<MageClassId, ClassRankChoice>>;
  jobProgress: Record<MageClassId, JobProgress>;
  subClassId: MageClassId | null;
  partyAllyIds: MageClassId[];
  classesTried: MageClassId[];
  level: number;
  xp: number;
  mana: number;
  maxMana: number;
  shards: number;
  skillPoints: number;
  talents: Record<TalentId, number>;
  totalMinutes: number;
  totalSessions: number;
  todayDate: string;
  todayMinutes: number;
  todaySessions: number;
  spellsCastToday: number;
  streak: number;
  bestStreak: number;
  focusDays: number;
  lastFocusDayDate: string | null;
  claimedQuests: Record<string, boolean>;
  selectedChapterId: number;
  adventureMode: AdventureMode;
  currentEncounterIndex: number;
  currentBossDamage: number;
  defeatedBossIds: string[];
  bestiaryKills: Record<string, number>;
  totalChestsOpened: number;
  endlessFloor: number;
  endlessClearedCount: number;
  endlessBossDamage: number;
  activeRaidBossId: RaidBossId;
  raidBossDamage: Partial<Record<RaidBossId, number>>;
  raidBossClears: Partial<Record<RaidBossId, number>>;
  totalRaidsCleared: number;
  ownedItems: string[];
  equippedSlots: Record<ItemSlot, string | null>;
  potions: Record<PotionId, number>;
  armedPotionId: PotionId | null;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  pomodoroCycleCount: number;
  autoSuggestBreak: boolean;
  focusCategory: FocusCategoryId;
  bgmEnabled: boolean;
  bgmTrack: BgmTrackId;
  bgmVolume: number;
  bgmPlayMode?: BgmPlayMode;
  ambientEnabled: boolean;
  ambientSound: AmbientSoundId;
  ambientVolume: number;
  sfxEnabled: boolean;
  combatSfxEnabled: boolean;
  keepAwakeEnabled: boolean;
  reduceMotion?: boolean;
  notificationsEnabled: boolean;
  themeMode: ThemeMode;
  language: AppLanguage;
  sceneMode: SceneMode;
  expeditionsCompleted: number;
  expeditionDistanceM: number;
  roadsideKills: number;
  runeStones: number;
  itemEnhancements: Record<string, number>;
  ownedPets: PetId[];
  activePetId: PetId | null;
  petXp: Partial<Record<PetId, number>>;
  villageLevels: Record<VillageBuildingId, number>;
  lastGardenClaimDate: string | null;
  claimedAchievements: string[];
  equippedTitleId: string | null;
  dailyDungeonsCleared: number;
  dailyDungeonClearedDate: string | null;
  armedDailyDungeonTier: DailyDungeonTier | null;
  activeStudyContractId: StudyContractId | null;
  studyContractProgress: number;
  studyContractsCompleted: number;
  guaranteedRareBreakEvent?: boolean;
  nextSessionBuff?: NextSessionBuff | null;
  recentEventProps?: TravelPropKind[];
  demoFastMode: boolean;
  apocalypseUnlocked?: boolean;
  neutralTreeRanks?: Record<string, number>;
  activeNeutralKeystone?: NeutralKeystoneId | null;
  activeArcaneKeystone?: ArcaneKeystoneId | null;
  arcaneTempoSpec?: 'sprint_caster' | 'deep_focus' | null;
  arcaneGoalSpec?: 'recall_scholar' | 'boss_executioner' | null;
  armedSpellSlot: SpellSlot;
  armedSpellSlots?: SpellSlot[];
  armedSupportSlots?: NeutralSpellId[];
  spellGambits?: Partial<Record<SpellSlot, SpellGambitRule>>;
  tasks: FocusTask[];
  activeTaskId: string | null;
  dailyHistory: Record<string, DailyStatEntry>;
  recentSessions: RecentSession[];
  activeTimer: PersistedTimer | null;
}

export interface JourneyQuestChoice {
  id: 'bold' | 'wise';
  thLabel: string;
  enLabel: string;
  thHint: string;
  enHint: string;
  shardCost?: number;
  gearDropChance: number;
  potionDropChance: number;
  bonusShardsRange: [number, number];
  bonusXpRange: [number, number];
  bonusManaRange: [number, number];
  bonusDamageRange: [number, number];
}

export interface JourneyQuestDef {
  id: string;
  propKind: TravelPropKind;
  icon: string;
  accent: string;
  thTitle: string;
  enTitle: string;
  thDesc: string;
  enDesc: string;
  choices: [JourneyQuestChoice, JourneyQuestChoice];
}

export interface ActiveJourneyQuest {
  uid: string;
  quest: JourneyQuestDef;
  spawnedAtMs: number;
  expiresAtMs: number;
}

export interface JourneyQuestOutcome {
  uid: string;
  questTitle: string;
  choiceLabel: string;
  summary: string;
  icon: string;
  accent: string;
  droppedItem?: ArmoryItem | null;
  droppedPotionId?: PotionId | null;
  bonusShards: number;
  bonusXp: number;
  bonusMana: number;
  bonusDamage: number;
  shardCost: number;
  autoResolved?: boolean;
}

export interface SessionRewardPreview {
  xp: number;
  damage: number;
  shards: number;
  manaGain: number;
  notes: string[];
  isCrit: boolean;
  critChance: number;
  weaknessHit: boolean;
  hasFullSetBonus: boolean;
  bonusRuneChance?: number;
}

export interface ChestDropReward {
  title: string;
  desc: string;
  bonusShards?: number;
  potionId?: PotionId;
}

export interface DailyDungeonClearSummary {
  dungeonThName: string;
  dungeonEnName: string;
  tier: DailyDungeonTier;
  bonusShards: number;
  bonusRuneStones: number;
  droppedItem?: ArmoryItem | null;
}

export interface SessionResultSummary {
  mode: TimerMode;
  mins: number;
  rewards?: SessionRewardPreview;
  leveledUp?: boolean;
  newLevel?: number;
  skillPointsGained?: number;
  defeatedEnc?: FlatEncounter | null;
  chestDrop?: ChestDropReward | null;
  completedTaskTitle?: string | null;
  breakManaRestored?: number;
  expeditionOutcomes?: JourneyQuestOutcome[];
  expeditionDistanceGained?: number;
  runeStonesGained?: number;
  dailyDungeonClear?: DailyDungeonClearSummary | null;
  jobXpGained?: number;
  jobLeveledUp?: boolean;
  newJobLevel?: number;
  newJobRank?: ClassRank;
  jobMasteredNow?: boolean;
  spilloverJobXp?: number;
  contractCompletedTitle?: string | null;
  contractBonusJobXp?: number;
}

export interface FlashcardDeck {
  id: string;
  name: string;
  createdAt: number;
}

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  choices?: string[];
  correctIndex?: number;
  explanation?: string;
  box: 0 | 1 | 2 | 3;
  nextReviewAt: number;
  streak: number;
}
