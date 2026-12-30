import type {
  BreakTimeEventDef,
  DailyDungeonTier,
  GameState,
  PetId,
  StudyContractDef,
  StudyContractId,
  TravelPropKind,
  VillageBuildingId,
} from '../types/game';
import type { Pixel32BackgroundId, Pixel32EnemySpriteId } from '../services/pixel32Assets';

// =========================================================================
// 1. EIGHT ARCANE FAMILIAR PETS (32-Bit Animated Companions)
// =========================================================================
export interface PetDef {
  id: PetId;
  thName: string;
  enName: string;
  thRole: string;
  enRole: string;
  thSkill: string;
  enSkill: string;
  accent: string;
  cost: number; // 0 = Starter gift or cheap unlock
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  xpBonusBase: number;
  dmgBonusBase: number;
  shardBonusBase: number;
  healPerWin: number;
}

export const PETS_CATALOG: PetDef[] = [
  {
    id: 'arcane_owl',
    thName: 'นกฮูกเวทย์แห่งหอคอย',
    enName: 'Arcane Tower Owl',
    thRole: 'สายเร่งปัญญา XP',
    enRole: 'Scholar Companion',
    thSkill: '+6% XP (+1.5%/เลเวลสัตว์เลี้ยง) และช่วยยิงแสงรูน',
    enSkill: '+6% XP (+1.5%/pet lv) & fires arcane bolts',
    accent: '#38bdf8',
    cost: 0, // Starter familiar unlocked for free!
    rarity: 'COMMON',
    xpBonusBase: 0.06,
    dmgBonusBase: 0.02,
    shardBonusBase: 0.02,
    healPerWin: 4,
  },
  {
    id: 'crystal_slime',
    thName: 'สไลม์คริสตัลนำโชค',
    enName: 'Crystal Fortune Slime',
    thRole: 'สายฟาร์ม Shards & ฮีล',
    enRole: 'Fortune & Healing',
    thSkill: '+8% Shards (+2%/เลเวล) และฟื้น +10 HP หลังชนะมอน',
    enSkill: '+8% Shards (+2%/lv) & restores +10 HP per skirmish win',
    accent: '#22d3ee',
    cost: 45,
    rarity: 'RARE',
    xpBonusBase: 0.03,
    dmgBonusBase: 0.02,
    shardBonusBase: 0.08,
    healPerWin: 10,
  },
  {
    id: 'shadow_cat',
    thName: 'แมวดำหมวกแม่มด',
    enName: 'Hexhat Shadow Cat',
    thRole: 'สายคริ & ล่าสมบัติ',
    enRole: 'Crit & Loot Seeker',
    thSkill: '+7% ดาเมจ & +7% Shards (+1.5%/เลเวล)',
    enSkill: '+7% DMG & +7% Shards (+1.5%/lv)',
    accent: '#a855f7',
    cost: 75,
    rarity: 'RARE',
    xpBonusBase: 0.04,
    dmgBonusBase: 0.07,
    shardBonusBase: 0.07,
    healPerWin: 6,
  },
  {
    id: 'frost_wolf',
    thName: 'หมาป่าหิมะพิทักษ์',
    enName: 'Frostfang Pup',
    thRole: 'สายแทงก์ & โจมตี',
    enRole: 'Guardian Striker',
    thSkill: '+10% ดาเมจ (+2%/เลเวล) และฟื้น +8 HP หลังสู้',
    enSkill: '+10% DMG (+2%/lv) & restores +8 HP after battle',
    accent: '#60a5fa',
    cost: 110,
    rarity: 'EPIC',
    xpBonusBase: 0.04,
    dmgBonusBase: 0.1,
    shardBonusBase: 0.04,
    healPerWin: 8,
  },
  {
    id: 'spirit_fox',
    thName: 'จิ้งจอกวิญญาณหางแสง',
    enName: 'Luminous Spirit Fox',
    thRole: 'สายสมดุล XP & ฮีล',
    enRole: 'Spirit Mystic',
    thSkill: '+11% XP (+2%/เลเวล) และฟื้น +14 HP ทุกการปะทะ',
    enSkill: '+11% XP (+2%/lv) & heals +14 HP every skirmish',
    accent: '#34d399',
    cost: 145,
    rarity: 'EPIC',
    xpBonusBase: 0.11,
    dmgBonusBase: 0.05,
    shardBonusBase: 0.06,
    healPerWin: 14,
  },
  {
    id: 'ember_drake',
    thName: 'ลูกมังกรเพลิงโลกันตร์',
    enName: 'Ember Whelp Drake',
    thRole: 'สายดาเมจเพลิง',
    enRole: 'Pyro Striker',
    thSkill: '+14% ดาเมจ (+2.5%/เลเวล) พ่นไฟช่วยเผามอนกลางทาง',
    enSkill: '+14% DMG (+2.5%/lv), breathes fire in skirmishes',
    accent: '#f97316',
    cost: 185,
    rarity: 'EPIC',
    xpBonusBase: 0.05,
    dmgBonusBase: 0.14,
    shardBonusBase: 0.06,
    healPerWin: 6,
  },
  {
    id: 'mini_phoenix',
    thName: 'ลูกฟีนิกซ์สุริยันอมตะ',
    enName: 'Sunfire Mini Phoenix',
    thRole: 'สายตำนาน (ฮีล+ตีแรง)',
    enRole: 'Mythic Phoenix',
    thSkill: '+15% ดาเมจ, +12% XP, ฟื้น +18 HP หลังชนะทุกครั้ง',
    enSkill: '+15% DMG, +12% XP, +18 HP healed every victory',
    accent: '#fbbf24',
    cost: 260,
    rarity: 'LEGENDARY',
    xpBonusBase: 0.12,
    dmgBonusBase: 0.15,
    shardBonusBase: 0.1,
    healPerWin: 18,
  },
  {
    id: 'star_sprite',
    thName: 'ภูตดวงดาวจักรวาล',
    enName: 'Astral Star Sprite',
    thRole: 'สายตำนานครบเครื่อง',
    enRole: 'Cosmic Familiar',
    thSkill: '+16% XP, +14% ดาเมจ, +16% Shards (+2.5%/เลเวล)',
    enSkill: '+16% XP, +14% DMG, +16% Shards (+2.5%/lv)',
    accent: '#e879f9',
    cost: 320,
    rarity: 'LEGENDARY',
    xpBonusBase: 0.16,
    dmgBonusBase: 0.14,
    shardBonusBase: 0.16,
    healPerWin: 14,
  },
  {
    id: 'abyssal_octoling',
    thName: 'หมึกน้อยเรืองแสงบาดาล',
    enName: 'Abyssal Octoling',
    thRole: 'สายบาดาล & ฟาร์ม Shards',
    enRole: 'Deepsea Collector',
    thSkill: '+13% Shards, +11% ดาเมจ (+2%/เลเวล) พ่นหมึกคริสตัล',
    enSkill: '+13% Shards, +11% DMG (+2%/lv) with bioluminescent ink',
    accent: '#2dd4bf',
    cost: 195,
    rarity: 'EPIC',
    xpBonusBase: 0.08,
    dmgBonusBase: 0.11,
    shardBonusBase: 0.13,
    healPerWin: 11,
  },
  {
    id: 'clockwork_owl',
    thName: 'นกฮูกเฟืองจักรกลอีเธอร์',
    enName: 'Aether Clockwork Owl',
    thRole: 'สายโฟกัสแม่นยำ XP',
    enRole: 'Precision Automaton',
    thSkill: '+15% XP, +10% ดาเมจ (+2%/เลเวล) คำนวณจุดอ่อนศัตรู',
    enSkill: '+15% XP, +10% DMG (+2%/lv), scans enemy weakpoints',
    accent: '#fbbf24',
    cost: 220,
    rarity: 'EPIC',
    xpBonusBase: 0.15,
    dmgBonusBase: 0.1,
    shardBonusBase: 0.09,
    healPerWin: 9,
  },
  {
    id: 'lunar_dryad',
    thName: 'ภูตพฤกษาจันทรา',
    enName: 'Lunar Blossom Dryad',
    thRole: 'สายฟื้นฟูตำนาน & XP',
    enRole: 'Verdant Lifebringer',
    thSkill: '+17% XP, +13% Shards และฟื้น +24 HP หลังชนะทุกครั้ง',
    enSkill: '+17% XP, +13% Shards & restores +24 HP every victory',
    accent: '#4ade80',
    cost: 290,
    rarity: 'LEGENDARY',
    xpBonusBase: 0.17,
    dmgBonusBase: 0.1,
    shardBonusBase: 0.13,
    healPerWin: 24,
  },
  {
    id: 'void_wyrmling',
    thName: 'ลูกมังกรมิติดารา',
    enName: 'Voidstar Wyrmling',
    thRole: 'สายราชันย์ทำลายล้าง',
    enRole: 'Cosmic Sovereign Pet',
    thSkill: '+20% ดาเมจ, +15% XP, +15% Shards (+3%/เลเวล)',
    enSkill: '+20% DMG, +15% XP, +15% Shards (+3%/lv)',
    accent: '#c084fc',
    cost: 380,
    rarity: 'LEGENDARY',
    xpBonusBase: 0.15,
    dmgBonusBase: 0.2,
    shardBonusBase: 0.15,
    healPerWin: 16,
  },
];

export function getPetLevel(xp: number): { level: number; curXp: number; nextXp: number } {
  let lvl = 1;
  let rem = Math.max(0, Math.floor(xp || 0));
  while (lvl < 10) {
    const need = 40 + lvl * 28;
    if (rem < need) return { level: lvl, curXp: rem, nextXp: need };
    rem -= need;
    lvl += 1;
  }
  return { level: 10, curXp: 1, nextXp: 1 };
}

export function getActivePetBonuses(state: GameState): {
  pet: PetDef | null;
  level: number;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
  healPerWin: number;
} {
  if (!state.activePetId) {
    return { pet: null, level: 1, xpBonus: 0, dmgBonus: 0, shardBonus: 0, healPerWin: 0 };
  }
  const pet = PETS_CATALOG.find((p) => p.id === state.activePetId) || null;
  if (!pet) return { pet: null, level: 1, xpBonus: 0, dmgBonus: 0, shardBonus: 0, healPerWin: 0 };
  const { level } = getPetLevel(state.petXp?.[pet.id] || 0);
  const scale = 1 + (level - 1) * 0.18;
  return {
    pet,
    level,
    xpBonus: Number((pet.xpBonusBase * scale).toFixed(3)),
    dmgBonus: Number((pet.dmgBonusBase * scale).toFixed(3)),
    shardBonus: Number((pet.shardBonusBase * scale).toFixed(3)),
    healPerWin: Math.round(pet.healPerWin + (level - 1) * 2),
  };
}

// =========================================================================
// 2. FOUR UPGRADABLE VILLAGE BUILDINGS (Lv.0 -> Lv.5)
// =========================================================================
export interface VillageBuildingDef {
  id: VillageBuildingId;
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  spriteKey: 'village_inn' | 'village_inn_grand' | 'village_library' | 'village_forge' | 'village_garden';
  accent: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export const VILLAGE_BUILDINGS: VillageBuildingDef[] = [
  {
    id: 'inn',
    thName: 'โรงแรมหมู่บ้าน (Village Inn)',
    enName: 'Village Inn',
    thDesc: 'เพิ่ม Max HP ฮีโร่ (+22/ขั้น) และฟื้นฟูเลือดไวขึ้น (ขั้น 3+ อัปเกรดเป็นโรงแรมราชันย์ในฉาก!)',
    enDesc: '+22 Hero Max HP per level & faster Inn rest (Lv.3+ upgrades to Grand Royal Inn on canvas!)',
    spriteKey: 'village_inn_grand',
    accent: '#f59e0b',
    maxLevel: 5,
    baseCost: 50,
    costStep: 45,
  },
  {
    id: 'library',
    thName: 'หอสมุดเวทย์ (Arcane Library)',
    enName: 'Arcane Library',
    thDesc: 'เพิ่มโบนัส +4% XP ถาวรต่อเลเวล และปรากฏหอสมุดยอดม่วงในหมู่บ้าน',
    enDesc: 'Permanent +4% XP per level and adds the Arcane Spire Library to your village skyline',
    spriteKey: 'village_library',
    accent: '#a855f7',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
  },
  {
    id: 'forge',
    thName: 'โรงตีเหล็กรูน (Runic Forge)',
    enName: 'Runic Forge',
    thDesc: 'เพิ่มโบนัส +4% ดาเมจถาวรต่อเลเวล และลดค่า Shards ตีบวกอุปกรณ์ (-6%/ขั้น)',
    enDesc: 'Permanent +4% DMG per level & lowers Blacksmith enhancement Shards cost (-6%/lv)',
    spriteKey: 'village_forge',
    accent: '#f97316',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
  },
  {
    id: 'garden',
    thName: 'สวนสมุนไพรเวทย์ (Herb Garden)',
    enName: 'Alchemy Herb Garden',
    thDesc: 'เพิ่ม +4% Shards ถาวรต่อเลเวล และเก็บโพชั่นฟรีประจำวันได้ทุกวัน!',
    enDesc: 'Permanent +4% Shards per level & harvest free daily potions from your village!',
    spriteKey: 'village_garden',
    accent: '#10b981',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
  },
];

export function getVillageUpgradeCost(def: VillageBuildingDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.costStep;
}

export function getVillageBonuses(levels: Record<VillageBuildingId, number>) {
  const inn = Math.max(1, levels?.inn || 1);
  const library = Math.max(0, levels?.library || 0);
  const forge = Math.max(0, levels?.forge || 0);
  const garden = Math.max(0, levels?.garden || 0);
  return {
    innBonusHp: (inn - 1) * 22,
    xpBonus: library * 0.04,
    dmgBonus: forge * 0.04,
    shardBonus: garden * 0.04,
    forgeDiscount: Math.min(0.3, forge * 0.06),
  };
}

// =========================================================================
// 3. BLACKSMITH ENHANCEMENT (+0 -> +10)
// =========================================================================
export const MAX_ENHANCEMENT_LEVEL = 10;

export function getEnhanceCost(currentPlus: number, forgeDiscount = 0): { shards: number; runeStones: number } {
  const rawShards = 18 + currentPlus * 16;
  const shards = Math.max(8, Math.round(rawShards * (1 - forgeDiscount)));
  const runeStones = 1 + Math.floor(currentPlus / 2);
  return { shards, runeStones };
}

/** Each +1 level scales an item's XP / DMG / Shard bonuses by +12% (up to +120% at +10!). */
export function getEnhancementMultiplier(plusLevel: number): number {
  return 1 + Math.max(0, Math.min(MAX_ENHANCEMENT_LEVEL, plusLevel)) * 0.12;
}

// =========================================================================
// 4. SEVEN ROTATING DAILY DUNGEONS (MON -> SUN) + 3 DIFFICULTY TIERS
// =========================================================================
export interface DailyDungeonDef {
  dayOfWeek: number; // 0=Sun, 1=Mon, ... 6=Sat
  id: string;
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  backdropId: Pixel32BackgroundId;
  themeChapterId: number;
  bossSpriteId: Pixel32EnemySpriteId;
  bossThName: string;
  bossEnName: string;
  minionSprites: Pixel32EnemySpriteId[];
  themeProps: TravelPropKind[];
  accent: string;
  icon: string;
  featuredDropIds: string[];
  modifierTh: string;
  modifierEn: string;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
  critBonus: number;
  bonusMana: number;
  bonusRuneChance: number;
}

export const DAILY_DUNGEONS: DailyDungeonDef[] = [
  {
    dayOfWeek: 0, // Sunday
    id: 'sun_astral_citadel',
    thName: 'ป้อมมังกรดาราจักร (วันอาทิตย์)',
    enName: 'Astral Dragon Citadel (Sun)',
    thDesc: 'รังมังกรโบราณแห่งยอดหอคอย ดรอปหินรูนและศาสตราตำนานระดับสูง',
    enDesc: 'Ancient wyrm spire brimming with Rune Stones and legendary relics.',
    backdropId: 'ch10_battle',
    themeChapterId: 10,
    bossSpriteId: 'boss_dragon',
    bossThName: 'มังกรดาราจักรโบราณ',
    bossEnName: 'Ancient Astral Wyrm',
    minionSprites: ['elite_golem', 'miniboss_knight', 'boss_lich'],
    themeProps: ['job_obelisk', 'astral_well', 'skyforge_anvil', 'void_rift_shard'],
    accent: '#fbbf24',
    icon: 'flame',
    featuredDropIds: ['wyrmking_halberd_staff', 'celestial_dragon_plate', 'astraldawn_heart'],
    modifierTh: 'ดาราจักรเสริมพลัง: +25% XP & +20% DMG',
    modifierEn: 'Astral Surge: +25% XP & +20% DMG',
    xpBonus: 0.25,
    dmgBonus: 0.2,
    shardBonus: 0.1,
    critBonus: 0,
    bonusMana: 0,
    bonusRuneChance: 0.15,
  },
  {
    dayOfWeek: 1, // Monday
    id: 'mon_mimic_vault',
    thName: 'คลังสมบัติหีบมิมีค (วันจันทร์)',
    enName: 'Gilded Mimic Vault (Mon)',
    thDesc: 'ห้องนิรภัยทองคำที่เต็มไปด้วยหีบมิมีคและก็อบลิน โบนัส Shards มหาศาล!',
    enDesc: 'A treasure vault guarded by Gilded Mimics & Goblins — huge Shard payout!',
    backdropId: 'ch4_battle',
    themeChapterId: 4,
    bossSpriteId: 'elite_mimic',
    bossThName: 'ราชาหีบมิมีคทองคำ',
    bossEnName: 'Gilded Mimic King',
    minionSprites: ['monster_goblin', 'monster_slime', 'elite_skeleton'],
    themeProps: ['mimic_chest', 'gilded_urn', 'sealed_reliquary', 'goblin_peddler'],
    accent: '#f59e0b',
    icon: 'coins',
    featuredDropIds: ['vaultbreaker_scepter', 'gilded_vault_coat', 'mimic_royal_signet'],
    modifierTh: 'คลังทองคำทวีคูณ: +45% Shards & +10% Crit',
    modifierEn: 'Golden Hoard: +45% Shards & +10% Crit',
    xpBonus: 0.1,
    dmgBonus: 0.1,
    shardBonus: 0.45,
    critBonus: 0.1,
    bonusMana: 0,
    bonusRuneChance: 0.1,
  },
  {
    dayOfWeek: 2, // Tuesday
    id: 'tue_golem_foundry',
    thName: 'เตาหลอมโกเลมหินรูน (วันอังคาร)',
    enName: 'Runestone Golem Foundry (Tue)',
    thDesc: 'โรงหลอมใต้ดินแหล่งขุดหินรูนสำหรับตีบวกอาวุธและชุดเกราะ',
    enDesc: 'Subterranean foundry rich with Rune Stones for Blacksmith forging.',
    backdropId: 'ch2_battle',
    themeChapterId: 2,
    bossSpriteId: 'elite_golem',
    bossThName: 'โกเลมเตาหลอมหินรูน',
    bossEnName: 'Runeforge Titan Golem',
    minionSprites: ['elite_orc', 'elite_skeleton', 'monster_goblin'],
    themeProps: ['smith_wagon', 'skyforge_anvil', 'crystal_geode', 'ancient_waystone'],
    accent: '#38bdf8',
    icon: 'hammer',
    featuredDropIds: ['runeforge_warhammer_wand', 'titanstone_bulwark_robe', 'runecore_prism'],
    modifierTh: 'เตาหลอมหินรูน: +35% โอกาสดรอปหินรูน & +20% DMG',
    modifierEn: 'Runic Resonance: +35% Bonus Rune Chance & +20% DMG',
    xpBonus: 0.1,
    dmgBonus: 0.2,
    shardBonus: 0.15,
    critBonus: 0,
    bonusMana: 0,
    bonusRuneChance: 0.35,
  },
  {
    dayOfWeek: 3, // Wednesday
    id: 'wed_spore_cavern',
    thName: 'ถ้ำเห็ดสปอร์มรกต (วันพุธ)',
    enName: 'Emerald Spore Cavern (Wed)',
    thDesc: 'ถ้ำเรืองแสงของเห็ดสปอร์และภูตโคมไฟ เต็มไปด้วยโพชั่นและสมุนไพรหายาก',
    enDesc: 'Bioluminescent caverns teeming with Myconids, wisps, and alchemy loot.',
    backdropId: 'ch7_battle',
    themeChapterId: 7,
    bossSpriteId: 'c7_mb',
    bossThName: 'จักรพรรดินีสปอร์มรกต',
    bossEnName: 'Mycelia, Spore Empress',
    minionSprites: ['monster_mushroom', 'monster_ghost', 'monster_slime'],
    themeProps: ['whispering_tree', 'crystal_geode', 'astral_well', 'wandering_scribe'],
    accent: '#10b981',
    icon: 'leaf',
    featuredDropIds: ['myconid_spore_staff', 'emerald_mycelium_cloak', 'alchemist_spore_vial'],
    modifierTh: 'ละอองสปอร์ฟื้นฟู: ฟื้น +20 MP & +25% XP',
    modifierEn: 'Spore Tide: +20 MP Restore & +25% XP',
    xpBonus: 0.25,
    dmgBonus: 0.1,
    shardBonus: 0.1,
    critBonus: 0,
    bonusMana: 20,
    bonusRuneChance: 0.15,
  },
  {
    dayOfWeek: 4, // Thursday
    id: 'thu_crimson_spire',
    thName: 'หอคอยแวมไพร์จันทราแดง (วันพฤหัส)',
    enName: 'Crimson Vampire Spire (Thu)',
    thDesc: 'ปราสาทค้างคาวเงาและแวมไพร์ลอร์ด ทดสอบพลังคริติคอลและเวทย์ธาตุ',
    enDesc: 'Nocturnal castle ruled by Shadow Bats and the Crimson Vampire Lord.',
    backdropId: 'ch5_battle',
    themeChapterId: 5,
    bossSpriteId: 'miniboss_vampire',
    bossThName: 'แวมไพร์ลอร์ดจันทราแดง',
    bossEnName: 'Crimson Vampire Lord',
    minionSprites: ['monster_bat', 'monster_wolf', 'monster_ghost'],
    themeProps: ['blood_shrine', 'moon_altar', 'cursed_grimoire', 'blind_oracle'],
    accent: '#f43f5e',
    icon: 'moon',
    featuredDropIds: ['nosferatu_blood_blade', 'crimson_count_mantle', 'bloodmoon_fang_brooch'],
    modifierTh: 'จันทราโลหิต: +30% DMG & +18% โอกาสคริติคอล',
    modifierEn: 'Blood Moon Fury: +30% DMG & +18% Crit Chance',
    xpBonus: 0.15,
    dmgBonus: 0.3,
    shardBonus: 0.1,
    critBonus: 0.18,
    bonusMana: 0,
    bonusRuneChance: 0.15,
  },
  {
    dayOfWeek: 5, // Friday
    id: 'fri_hydra_trench',
    thName: 'หุบเหวไฮดร้าสามเศียร (วันศุกร์)',
    enName: 'Abyssal Hydra Trench (Fri)',
    thDesc: 'รังลึกของไฮดร้าสามเศียรขนาดยักษ์ แจกอุปกรณ์สายวารีและคริสตัล',
    enDesc: 'Sunken lair of the Abyssal Hydra guarding deep-sea mythic gear.',
    backdropId: 'ch6_battle',
    themeChapterId: 6,
    bossSpriteId: 'boss_hydra',
    bossThName: 'ไฮดร้าสามเศียรแห่งหุบเหว',
    bossEnName: 'Abyssal Three-Headed Hydra',
    minionSprites: ['monster_ghost', 'elite_skeleton', 'monster_slime'],
    themeProps: ['sunken_coffer', 'astral_well', 'crystal_geode', 'gilded_urn'],
    accent: '#06b6d4',
    icon: 'waves',
    featuredDropIds: ['hydra_fang_trident', 'abyssal_scale_vestments', 'leviathan_tear_charm'],
    modifierTh: 'กระแสน้ำลึกอัญมณี: +30% Shards & +20% XP & +12 MP',
    modifierEn: 'Abyssal Tide: +30% Shards, +20% XP & +12 MP',
    xpBonus: 0.2,
    dmgBonus: 0.1,
    shardBonus: 0.3,
    critBonus: 0,
    bonusMana: 12,
    bonusRuneChance: 0.2,
  },
  {
    dayOfWeek: 6, // Saturday
    id: 'sat_demon_rift',
    thName: 'รอยแยกจอมมารโลกันตร์ (วันเสาร์)',
    enName: 'Rift Demon Sanctum (Sat)',
    thDesc: 'ศึกชี้ชะตากับจอมมารดาบเพลิง รางวัลใหญ่ทั้งหินรูนและของตำนาน!',
    enDesc: 'Clash against the Rift Demon Lord for massive Rune Stones & mythics!',
    backdropId: 'raid_arena',
    themeChapterId: 10,
    bossSpriteId: 'boss_demon',
    bossThName: 'จอมมารดาบเพลิงโลกันตร์',
    bossEnName: 'Rift Demon Overlord',
    minionSprites: ['elite_orc', 'boss_lich', 'miniboss_knight'],
    themeProps: ['void_rift_shard', 'blood_shrine', 'cursed_grimoire', 'sealed_reliquary'],
    accent: '#ef4444',
    icon: 'swords',
    featuredDropIds: ['hellfire_rift_scythe', 'demonlord_obsidian_mail', 'rift_sovereign_eye'],
    modifierTh: 'รอยแยกจอมมารเดือดพล่าน: +35% DMG & +25% XP',
    modifierEn: 'Rift Overdrive: +35% DMG & +25% XP',
    xpBonus: 0.25,
    dmgBonus: 0.35,
    shardBonus: 0.15,
    critBonus: 0.1,
    bonusMana: 0,
    bonusRuneChance: 0.25,
  },
];

export const DAILY_DUNGEON_TIERS: Record<
  DailyDungeonTier,
  {
    thLabel: string;
    enLabel: string;
    shards: number;
    runeStones: number;
    gearDropChance: number;
    minMinutesHint: number;
    accent: string;
  }
> = {
  normal: {
    thLabel: 'ปกติ (Normal)',
    enLabel: 'Normal',
    shards: 35,
    runeStones: 3,
    gearDropChance: 0.65,
    minMinutesHint: 15,
    accent: '#10b981',
  },
  heroic: {
    thLabel: 'วีรชน (Heroic)',
    enLabel: 'Heroic',
    shards: 65,
    runeStones: 6,
    gearDropChance: 0.85,
    minMinutesHint: 25,
    accent: '#f59e0b',
  },
  mythic: {
    thLabel: 'ตำนาน (Mythic)',
    enLabel: 'Mythic',
    shards: 110,
    runeStones: 10,
    gearDropChance: 1.0,
    minMinutesHint: 45,
    accent: '#a855f7',
  },
};

export function getTodayDailyDungeon(date = new Date()): DailyDungeonDef {
  const dow = date.getDay();
  return DAILY_DUNGEONS.find((d) => d.dayOfWeek === dow) || DAILY_DUNGEONS[0];
}

// =========================================================================
// 5. SIXTEEN ACHIEVEMENTS & EQUIPABLE TITLES
// =========================================================================
export interface AchievementDef {
  id: string;
  icon: string;
  accent: string;
  thTitle: string;
  enTitle: string;
  thDesc: string;
  enDesc: string;
  thBadgeTitle: string; // Equipable title displayed beside hero name!
  enBadgeTitle: string;
  rewardShards: number;
  rewardRuneStones: number;
  titleBonusTextTh: string;
  titleBonusTextEn: string;
  xpBonus: number;
  dmgBonus: number;
  shardBonus: number;
  target: number;
  getProgress: (s: GameState) => number;
}

export const ACHIEVEMENTS_CATALOG: AchievementDef[] = [
  {
    id: 'ach_first_focus',
    icon: 'flame',
    accent: '#f97316',
    thTitle: 'ก้าวแรกแห่งสมาธิ',
    enTitle: 'First Spark of Focus',
    thDesc: 'ทำรอบโฟกัสสำเร็จครบ 3 รอบ',
    enDesc: 'Complete 3 focus sessions',
    thBadgeTitle: 'ศิษย์หอคอยเวทย์',
    enBadgeTitle: 'Academy Initiate',
    rewardShards: 25,
    rewardRuneStones: 2,
    titleBonusTextTh: '+2% XP',
    titleBonusTextEn: '+2% XP',
    xpBonus: 0.02,
    dmgBonus: 0,
    shardBonus: 0,
    target: 3,
    getProgress: (s) => s.totalSessions,
  },
  {
    id: 'ach_focus_25',
    icon: 'book-open',
    accent: '#38bdf8',
    thTitle: 'จอมปราชญ์ผู้แน่วแน่',
    enTitle: 'Steadfast Scholar',
    thDesc: 'ทำรอบโฟกัสสำเร็จครบ 25 รอบ',
    enDesc: 'Complete 25 focus sessions',
    thBadgeTitle: 'ปราชญ์แห่งสมาธิ',
    enBadgeTitle: 'Mindful Sage',
    rewardShards: 80,
    rewardRuneStones: 5,
    titleBonusTextTh: '+5% XP',
    titleBonusTextEn: '+5% XP',
    xpBonus: 0.05,
    dmgBonus: 0,
    shardBonus: 0,
    target: 25,
    getProgress: (s) => s.totalSessions,
  },
  {
    id: 'ach_hours_10',
    icon: 'clock',
    accent: '#6366f1',
    thTitle: 'ผู้พิทักษ์กาลเวลา 10 ชม.',
    enTitle: '10-Hour Timekeeper',
    thDesc: 'สะสมเวลาโฟกัสครบ 600 นาที (10 ชั่วโมง)',
    enDesc: 'Accumulate 600 focus minutes (10 hours)',
    thBadgeTitle: 'ผู้พิทักษ์กาลเวลา',
    enBadgeTitle: 'Chrono Keeper',
    rewardShards: 120,
    rewardRuneStones: 8,
    titleBonusTextTh: '+6% XP & +3% ดาเมจ',
    titleBonusTextEn: '+6% XP & +3% DMG',
    xpBonus: 0.06,
    dmgBonus: 0.03,
    shardBonus: 0,
    target: 600,
    getProgress: (s) => s.totalMinutes,
  },
  {
    id: 'ach_streak_7',
    icon: 'sun',
    accent: '#fbbf24',
    thTitle: 'เปลวไฟไม่ดับ 7 วัน',
    enTitle: '7-Day Unbroken Flame',
    thDesc: 'รักษาสถิติโฟกัสต่อเนื่อง 7 วัน',
    enDesc: 'Reach a 7-day focus streak',
    thBadgeTitle: 'เปลวไฟนิรันดร์',
    enBadgeTitle: 'Eternal Flame',
    rewardShards: 110,
    rewardRuneStones: 6,
    titleBonusTextTh: '+5% XP & +5% Shards',
    titleBonusTextEn: '+5% XP & +5% Shards',
    xpBonus: 0.05,
    dmgBonus: 0,
    shardBonus: 0.05,
    target: 7,
    getProgress: (s) => Math.max(s.streak, s.bestStreak),
  },
  {
    id: 'ach_level_10',
    icon: 'crown',
    accent: '#eab308',
    thTitle: 'ราชันย์จอมเวทย์ Lv.10',
    enTitle: 'Sovereign Archmage Lv.10',
    thDesc: 'อัปเลเวลตัวละครถึง Lv.10',
    enDesc: 'Reach Hero Level 10',
    thBadgeTitle: 'มหาจอมเวทย์ราชันย์',
    enBadgeTitle: 'Grand Archmage',
    rewardShards: 140,
    rewardRuneStones: 8,
    titleBonusTextTh: '+6% ดาเมจ & +4% XP',
    titleBonusTextEn: '+6% DMG & +4% XP',
    xpBonus: 0.04,
    dmgBonus: 0.06,
    shardBonus: 0,
    target: 10,
    getProgress: (s) => s.level,
  },
  {
    id: 'ach_road_kills_10',
    icon: 'swords',
    accent: '#f43f5e',
    thTitle: 'นักล่ามอนสเตอร์กลางทาง',
    enTitle: 'Roadside Monster Hunter',
    thDesc: 'ปราบมอนสเตอร์กลางทางครบ 10 ตัว',
    enDesc: 'Defeat 10 wandering roadside monsters',
    thBadgeTitle: 'นักล่าพเนจร',
    enBadgeTitle: 'Wandering Slayer',
    rewardShards: 45,
    rewardRuneStones: 4,
    titleBonusTextTh: '+4% ดาเมจ',
    titleBonusTextEn: '+4% DMG',
    xpBonus: 0,
    dmgBonus: 0.04,
    shardBonus: 0,
    target: 10,
    getProgress: (s) => s.roadsideKills || 0,
  },
  {
    id: 'ach_road_kills_50',
    icon: 'skull',
    accent: '#ef4444',
    thTitle: 'จอมพิฆาต 50 อสูร',
    enTitle: 'Scourge of 50 Fiends',
    thDesc: 'ปราบมอนสเตอร์กลางทางครบ 50 ตัว',
    enDesc: 'Defeat 50 wandering roadside monsters',
    thBadgeTitle: 'ผู้พิชิตมอนสเตอร์',
    enBadgeTitle: 'Fiend Vanquisher',
    rewardShards: 130,
    rewardRuneStones: 10,
    titleBonusTextTh: '+8% ดาเมจ',
    titleBonusTextEn: '+8% DMG',
    xpBonus: 0,
    dmgBonus: 0.08,
    shardBonus: 0,
    target: 50,
    getProgress: (s) => s.roadsideKills || 0,
  },
  {
    id: 'ach_boss_5',
    icon: 'shield',
    accent: '#dc2626',
    thTitle: 'ผู้สยบราชาอสูร',
    enTitle: 'Boss Conqueror',
    thDesc: 'โค่นบอสประจำด่านครบ 5 ด่าน',
    enDesc: 'Defeat 5 stage bosses',
    thBadgeTitle: 'ผู้สยบมังกร',
    enBadgeTitle: 'Dragonbane',
    rewardShards: 120,
    rewardRuneStones: 8,
    titleBonusTextTh: '+7% ดาเมจ & +4% Shards',
    titleBonusTextEn: '+7% DMG & +4% Shards',
    xpBonus: 0,
    dmgBonus: 0.07,
    shardBonus: 0.04,
    target: 5,
    getProgress: (s) => s.defeatedBossIds.length,
  },
  {
    id: 'ach_daily_dungeon_1',
    icon: 'castle',
    accent: '#a855f7',
    thTitle: 'นักบุกดันเจี้ยนรายวัน',
    enTitle: 'Daily Dungeon Raider',
    thDesc: 'พิชิต Daily Dungeon สำเร็จครั้งแรก',
    enDesc: 'Clear your first Daily Dungeon',
    thBadgeTitle: 'นักสำรวจดันเจี้ยน',
    enBadgeTitle: 'Dungeon Raider',
    rewardShards: 55,
    rewardRuneStones: 5,
    titleBonusTextTh: '+4% ดาเมจ & +4% Shards',
    titleBonusTextEn: '+4% DMG & +4% Shards',
    xpBonus: 0,
    dmgBonus: 0.04,
    shardBonus: 0.04,
    target: 1,
    getProgress: (s) => s.dailyDungeonsCleared || 0,
  },
  {
    id: 'ach_daily_dungeon_7',
    icon: 'trophy',
    accent: '#c084fc',
    thTitle: 'เจ้าแห่ง 7 ดันเจี้ยน',
    enTitle: 'Lord of Seven Dungeons',
    thDesc: 'พิชิต Daily Dungeon ครบ 7 ครั้ง',
    enDesc: 'Clear 7 Daily Dungeons',
    thBadgeTitle: 'จักรพรรดิดันเจี้ยน',
    enBadgeTitle: 'Dungeon Sovereign',
    rewardShards: 180,
    rewardRuneStones: 14,
    titleBonusTextTh: '+8% ดาเมจ & +8% Shards',
    titleBonusTextEn: '+8% DMG & +8% Shards',
    xpBonus: 0,
    dmgBonus: 0.08,
    shardBonus: 0.08,
    target: 7,
    getProgress: (s) => s.dailyDungeonsCleared || 0,
  },
  {
    id: 'ach_enhance_5',
    icon: 'hammer',
    accent: '#f97316',
    thTitle: 'ช่างตีเหล็กฝึกหัด (+5)',
    enTitle: 'Runic Forgemaster (+5)',
    thDesc: 'ตีบวกอุปกรณ์ชิ้นใดก็ได้ถึงระดับ +5',
    enDesc: 'Enhance any gear piece to +5',
    thBadgeTitle: 'ช่างหลอมรูน',
    enBadgeTitle: 'Runesmith Master',
    rewardShards: 70,
    rewardRuneStones: 6,
    titleBonusTextTh: '+5% ดาเมจ',
    titleBonusTextEn: '+5% DMG',
    xpBonus: 0,
    dmgBonus: 0.05,
    shardBonus: 0,
    target: 5,
    getProgress: (s) => Math.max(0, ...Object.values(s.itemEnhancements || {})),
  },
  {
    id: 'ach_enhance_10',
    icon: 'sparkles',
    accent: '#fbbf24',
    thTitle: 'ตำนานตีบวกสูงสุด (+10)',
    enTitle: 'Mythic +10 Perfection',
    thDesc: 'ตีบวกอุปกรณ์ถึงระดับสูงสุด +10',
    enDesc: 'Enhance any gear piece to max +10',
    thBadgeTitle: 'หัตถ์เทพตีเหล็ก',
    enBadgeTitle: 'Mythic Artisan',
    rewardShards: 220,
    rewardRuneStones: 15,
    titleBonusTextTh: '+10% ดาเมจ & +5% XP',
    titleBonusTextEn: '+10% DMG & +5% XP',
    xpBonus: 0.05,
    dmgBonus: 0.1,
    shardBonus: 0,
    target: 10,
    getProgress: (s) => Math.max(0, ...Object.values(s.itemEnhancements || {})),
  },
  {
    id: 'ach_pets_3',
    icon: 'heart',
    accent: '#ec4899',
    thTitle: 'ผู้ฝึกสัตว์เลี้ยงเวทย์',
    enTitle: 'Arcane Beast Tamer',
    thDesc: 'สะสมสัตว์เลี้ยงคู่ใจครบ 3 ตัว',
    enDesc: 'Collect 3 Arcane Familiar pets',
    thBadgeTitle: 'มิตรแห่งสัตว์วิเศษ',
    enBadgeTitle: 'Familiar Tamer',
    rewardShards: 75,
    rewardRuneStones: 5,
    titleBonusTextTh: '+4% XP & +4% Shards',
    titleBonusTextEn: '+4% XP & +4% Shards',
    xpBonus: 0.04,
    dmgBonus: 0,
    shardBonus: 0.04,
    target: 3,
    getProgress: (s) => (s.ownedPets || []).length,
  },
  {
    id: 'ach_village_8',
    icon: 'home',
    accent: '#10b981',
    thTitle: 'ผู้สร้างหมู่บ้านรุ่งเรือง',
    enTitle: 'Prosperous Town Founder',
    thDesc: 'อัปเกรดเลเวลอาคารในหมู่บ้านรวมกันครบ 8 ระดับ',
    enDesc: 'Reach 8 total Village Building upgrade levels',
    thBadgeTitle: 'เจ้าเมืองแห่งม่านหมอก',
    enBadgeTitle: 'Lord of the Veil',
    rewardShards: 120,
    rewardRuneStones: 8,
    titleBonusTextTh: '+6% Shards & +4% XP',
    titleBonusTextEn: '+6% Shards & +4% XP',
    xpBonus: 0.04,
    dmgBonus: 0,
    shardBonus: 0.06,
    target: 8,
    getProgress: (s) =>
      Object.values(s.villageLevels || { inn: 1, library: 0, forge: 0, garden: 0 }).reduce((a, b) => a + b, 0),
  },
  {
    id: 'ach_gear_15',
    icon: 'backpack',
    accent: '#f59e0b',
    thTitle: 'นักสะสมคลังศาสตรา',
    enTitle: 'Grand Armory Collector',
    thDesc: 'สะสมอุปกรณ์ในคลังครบ 15 ชิ้น',
    enDesc: 'Collect 15 weapons, armors, or relics',
    thBadgeTitle: 'เศรษฐีศาสตรา',
    enBadgeTitle: 'Relic Tycoon',
    rewardShards: 100,
    rewardRuneStones: 7,
    titleBonusTextTh: '+8% Shards',
    titleBonusTextEn: '+8% Shards',
    xpBonus: 0,
    dmgBonus: 0,
    shardBonus: 0.08,
    target: 15,
    getProgress: (s) => s.ownedItems.length,
  },
  {
    id: 'ach_quests_10',
    icon: 'compass',
    accent: '#14b8a6',
    thTitle: 'นักผจญภัยไร้พรมแดน',
    enTitle: 'Boundless Wayfarer',
    thDesc: 'พิชิตเควสระหว่างเดินทางครบ 10 ครั้ง',
    enDesc: 'Complete 10 mid-focus journey quests',
    thBadgeTitle: 'นักผจญภัยในตำนาน',
    enBadgeTitle: 'Mythic Wayfarer',
    rewardShards: 95,
    rewardRuneStones: 6,
    titleBonusTextTh: '+5% XP, +5% DMG, +5% Shards',
    titleBonusTextEn: '+5% XP, +5% DMG, +5% Shards',
    xpBonus: 0.05,
    dmgBonus: 0.05,
    shardBonus: 0.05,
    target: 10,
    getProgress: (s) => s.expeditionsCompleted || 0,
  },
];

export function getEquippedTitleDef(state: GameState): AchievementDef | null {
  if (!state.equippedTitleId) return null;
  return ACHIEVEMENTS_CATALOG.find((a) => a.id === state.equippedTitleId) || null;
}

// =========================================================================
// 5. BREAK-TIME CHRONICLES: 20 EVENT-LINKED PROPS & CHOICE EVENTS
// =========================================================================
export const EVENT_TRAVEL_PROPS_BY_CHAPTER: Record<number, TravelPropKind[]> = {
  1: [
    'whispering_tree',
    'bard_campfire',
    'job_obelisk',
    'herbalist_girl',
    'trail_hiker',
    'woodcutter',
    'villager_basket',
    'shepherd_boy',
    'foot_traveler',
    'forest_ranger',
    'wandering_minstrel',
    'patrol_knight',
    'wandering_scribe',
  ],
  2: ['smith_wagon', 'gilded_urn', 'blood_shrine', 'goblin_peddler', 'patrol_knight', 'trail_hiker', 'potion_witch'],
  3: ['crystal_geode', 'sealed_reliquary', 'mimic_chest', 'job_obelisk', 'potion_witch', 'foot_traveler', 'wandering_minstrel'],
  4: ['ancient_waystone', 'chrono_sundial', 'gilded_urn', 'goblin_peddler', 'trail_hiker', 'foot_traveler', 'patrol_knight'],
  5: ['sunken_coffer', 'moon_altar', 'sealed_reliquary', 'cursed_grimoire', 'forest_ranger', 'potion_witch', 'herbalist_girl'],
  6: ['skyforge_anvil', 'smith_wagon', 'crystal_geode', 'blind_oracle', 'patrol_knight', 'wandering_minstrel'],
  7: ['blood_shrine', 'cursed_grimoire', 'mimic_chest', 'blind_oracle', 'forest_ranger', 'potion_witch'],
  8: ['astral_well', 'chrono_sundial', 'moon_altar', 'ancient_waystone', 'foot_traveler', 'wandering_scribe'],
  9: ['void_rift_shard', 'blind_oracle', 'skyforge_anvil', 'cursed_grimoire', 'patrol_knight'],
  10: ['void_rift_shard', 'astral_well', 'job_obelisk', 'chrono_sundial', 'blind_oracle'],
};

export function getChapterEventProps(chapterId: number): TravelPropKind[] {
  const clamped = Math.max(1, Math.min(10, Math.floor(chapterId || 1)));
  return EVENT_TRAVEL_PROPS_BY_CHAPTER[clamped] || EVENT_TRAVEL_PROPS_BY_CHAPTER[1];
}

export const EVENT_PROP_META: Record<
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
  | 'void_rift_shard',
  { thName: string; enName: string; icon: string; accent: string }
> = {
  job_obelisk: { thName: 'เสาหินแห่งอาชีพ', enName: 'Job Obelisk', icon: 'sparkles', accent: '#fbbf24' },
  moon_altar: { thName: 'แท่นบูชาจันทรา', enName: 'Moon Altar', icon: 'moon', accent: '#c084fc' },
  blood_shrine: { thName: 'ศาลเจ้าโลหิต', enName: 'Blood Shrine', icon: 'flame', accent: '#f43f5e' },
  chrono_sundial: { thName: 'นาฬิกาแดดกาลเวลา', enName: 'Chrono Sundial', icon: 'clock', accent: '#38bdf8' },
  astral_well: { thName: 'บ่อน้ำดาราจักร', enName: 'Astral Well', icon: 'star', accent: '#818cf8' },
  wandering_scribe: { thName: 'อาลักษณ์พเนจร', enName: 'Wandering Scribe', icon: 'book-open', accent: '#10b981' },
  goblin_peddler: { thName: 'พ่อค้าก็อบลินเร่', enName: 'Goblin Peddler', icon: 'gem', accent: '#f59e0b' },
  blind_oracle: { thName: 'ผู้หยั่งรู้ตาบอด', enName: 'Blind Oracle', icon: 'eye', accent: '#a855f7' },
  smith_wagon: { thName: 'เกวียนช่างตีเหล็ก', enName: 'Smith Wagon', icon: 'hammer', accent: '#fb923c' },
  bard_campfire: { thName: 'กองไฟนักกวี', enName: 'Bard Campfire', icon: 'music', accent: '#f472b6' },
  mimic_chest: { thName: 'หีบมิ้มิกเจ้าเล่ห์', enName: 'Mimic Chest', icon: 'package', accent: '#ef4444' },
  sealed_reliquary: { thName: 'ผอบผนึกโบราณ', enName: 'Sealed Reliquary', icon: 'shield', accent: '#eab308' },
  cursed_grimoire: { thName: 'คัมภีร์ต้องคำสาป', enName: 'Cursed Grimoire', icon: 'book-open', accent: '#9333ea' },
  sunken_coffer: { thName: 'หีบสมบัติใต้บาดาล', enName: 'Sunken Coffer', icon: 'compass', accent: '#06b6d4' },
  gilded_urn: { thName: 'โกศทองคำโบราณ', enName: 'Gilded Urn', icon: 'crown', accent: '#facc15' },
  crystal_geode: { thName: 'ผลึกคริสตัลยักษ์', enName: 'Crystal Geode', icon: 'gem', accent: '#22d3ee' },
  ancient_waystone: { thName: 'ศิลานำทางโบราณ', enName: 'Ancient Waystone', icon: 'map', accent: '#34d399' },
  whispering_tree: { thName: 'พฤกษาเสียงกระซิบ', enName: 'Whispering Tree', icon: 'sparkles', accent: '#4ade80' },
  skyforge_anvil: { thName: 'ทั่งตีเวทย์นภา', enName: 'Skyforge Anvil', icon: 'zap', accent: '#60a5fa' },
  void_rift_shard: { thName: 'เศษรอยแยกความว่าง', enName: 'Void Rift Shard', icon: 'moon', accent: '#e879f9' },
};

export const BREAK_TIME_EVENTS: BreakTimeEventDef[] = [
  {
    id: 'evt_job_obelisk',
    propKind: 'job_obelisk',
    rarity: 'rare',
    chapters: [1, 3, 10],
    icon: 'sparkles',
    accent: '#fbbf24',
    thTitle: 'เสาหินแห่งอาชีพ (Job Obelisk)',
    enTitle: 'Obelisk of Ancient Jobs',
    thDesc: 'เสาหินคริสตัลเปล่งแสงสะท้อนศาสตร์แห่งจอมเวทย์โบราณ สัมผัสมันเพื่อซึมซับประสบการณ์อาชีพ',
    enDesc: 'A glowing crystal obelisk hums with echoes of forgotten masters. Touch it to absorb Job ABP.',
    choices: [
      {
        id: 'meditate',
        thLabel: 'ทำสมาธิรับพลังอาชีพ (+45 ABP)',
        enLabel: 'Absorb Job Resonance (+45 ABP)',
        thHint: 'รับ Job XP ทันที + ฟื้น MP 30%',
        enHint: 'Instant Job XP + 30% MP restore',
        grantJobXp: 45,
        restoreMpPct: 0.3,
      },
      {
        id: 'attune',
        thLabel: 'จารึกบัฟรอบหน้า (+35% Job XP)',
        enLabel: 'Inscribe Next-Session Buff (+35% Job XP)',
        thHint: 'รอบโฟกัสถัดไปได้รับ Job XP เพิ่ม 35%',
        enHint: '+35% Job XP on your next focus session',
        nextBuff: {
          jobXpBonus: 0.35,
          thLabel: '+35% Job XP รอบถัดไป',
          enLabel: '+35% Job XP next session',
        },
      },
      {
        id: 'skip',
        thLabel: 'พักสายตาเงียบๆ (+25% MP)',
        enLabel: 'Rest quietly (+25% MP)',
        thHint: 'ข้ามเหตุการณ์และฟื้น MP เล็กน้อย',
        enHint: 'Skip event & restore a bit of MP',
        restoreMpPct: 0.25,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_moon_altar',
    propKind: 'moon_altar',
    rarity: 'rare',
    chapters: [5, 8],
    icon: 'moon',
    accent: '#c084fc',
    thTitle: 'แท่นบูชาจันทรา (Moon Altar)',
    enTitle: 'Silver Moon Altar',
    thDesc: 'แสงจันทร์อาบแท่นหินสีเงิน พลังมานาไหลเวียนเข้มข้นรอบตัวคุณ',
    enDesc: 'Silver moonlight bathes an ancient altar, overflowing with pure arcane mana.',
    choices: [
      {
        id: 'drink_moonlight',
        thLabel: 'อาบแสงจันทร์ (ฟื้น MP 75% + 25 ABP)',
        enLabel: 'Bathe in Moonlight (75% MP + 25 ABP)',
        thHint: 'เติม MP เกือบเต็มทันที',
        enHint: 'Major MP restore + Job XP',
        restoreMpPct: 0.75,
        grantJobXp: 25,
      },
      {
        id: 'lunar_blessing',
        thLabel: 'อธิษฐานเฉพาะสายจันทรา/ดารา (+65 ABP +1 รูน)',
        enLabel: 'Lunar Rite (Void/Astro/Illusionist: +65 ABP +1 Rune)',
        thHint: 'โบนัสพิเศษเมื่ออาชีพหลักหรือรองตรงสาย',
        enHint: 'Class-specific bonus for Voidweaver / Astromancer / Illusionist',
        requiredClasses: ['voidweaver', 'astromancer', 'illusionist'],
        grantJobXp: 65,
        grantRuneStones: 1,
      },
      {
        id: 'skip',
        thLabel: 'เดินผ่านอย่างสงบ (+15 Shards)',
        enLabel: 'Pass peacefully (+15 Shards)',
        thHint: 'เก็บเศษคริสตัลข้างแท่นแล้วพักต่อ',
        enHint: 'Collect stray shards and rest',
        grantShards: 15,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_blood_shrine',
    propKind: 'blood_shrine',
    rarity: 'rare',
    chapters: [2, 7],
    icon: 'flame',
    accent: '#f43f5e',
    thTitle: 'ศาลเจ้าโลหิต (Blood Shrine)',
    enTitle: 'Crimson Blood Shrine',
    thDesc: 'ศาลเจ้าสีชาดเสนอพลังโจมตีอันดุดันแลกกับเศษคริสตัลบางส่วน',
    enDesc: 'A crimson altar offers fierce arcane might in exchange for a small offering.',
    choices: [
      {
        id: 'crimson_pact',
        thLabel: 'ถวาย 15 Shards → รอบหน้า +30% DMG & +25% Job XP',
        enLabel: 'Offer 15 Shards → Next Session +30% DMG & +25% Job XP',
        thHint: 'เพิ่มพลังโจมตีบอสและ Job XP รอบถัดไป',
        enHint: 'Strong next-session damage & ABP buff',
        shardCost: 15,
        nextBuff: {
          dmgBonus: 0.3,
          jobXpBonus: 0.25,
          thLabel: '+30% DMG & +25% Job XP',
          enLabel: '+30% DMG & +25% Job XP',
        },
      },
      {
        id: 'blood_affinity',
        thLabel: 'ดูดซับพลังสายเพลิง/โลหิต (+55 ABP + 30 XP)',
        enLabel: 'Siphon Crimson Mastery (Blood/Pyro/Dragon: +55 ABP)',
        thHint: 'เฉพาะสาย Bloodmage / Pyromancer / Dragonmage',
        enHint: 'Class-specific bonus for Bloodmage / Pyromancer / Dragonmage',
        requiredClasses: ['bloodmage', 'pyromancer', 'dragonmage'],
        grantJobXp: 55,
        grantXp: 30,
      },
      {
        id: 'skip',
        thLabel: 'ปฏิเสธคำสัญญา (+30% MP)',
        enLabel: 'Decline the pact (+30% MP)',
        thHint: 'ไม่เสี่ยงและฟื้นฟูมานา',
        enHint: 'Stay safe and recover MP',
        restoreMpPct: 0.3,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_chrono_sundial',
    propKind: 'chrono_sundial',
    rarity: 'rare',
    chapters: [4, 8, 10],
    icon: 'clock',
    accent: '#38bdf8',
    thTitle: 'นาฬิกาแดดกาลเวลา (Chrono Sundial)',
    enTitle: 'Chrono Sundial',
    thDesc: 'เงาของนาฬิกาแดดหมุนย้อนทวนเข็ม เปิดช่องว่างแห่งสมาธิที่ลึกกว่าเดิม',
    enDesc: 'The sundial shadow spins backward, condensing time into pure study insight.',
    choices: [
      {
        id: 'time_focus',
        thLabel: 'ตั้งเข็มเวลา → รอบหน้า +30% XP & +25% Job XP',
        enLabel: 'Set Dial → Next Session +30% XP & +25% Job XP',
        thHint: 'เร่งการเก็บเลเวลทั้งตัวละครและอาชีพ',
        enHint: 'Boosts both Character XP & Job XP next session',
        nextBuff: {
          xpBonus: 0.3,
          jobXpBonus: 0.25,
          thLabel: '+30% XP & +25% Job XP',
          enLabel: '+30% XP & +25% Job XP',
        },
      },
      {
        id: 'chrono_affinity',
        thLabel: 'เร่งเวลากาลอวกาศ (Chrono/Artificer: +65 ABP)',
        enLabel: 'Temporal Surge (Chrono/Artificer: +65 ABP)',
        thHint: 'เฉพาะสาย Chronomancer / Artificer',
        enHint: 'Class bonus for Chronomancer / Artificer',
        requiredClasses: ['chronomancer', 'artificer'],
        grantJobXp: 65,
        restoreMpPct: 0.4,
      },
      {
        id: 'skip',
        thLabel: 'ปล่อยเวลาผ่านไป (+25 XP)',
        enLabel: 'Let time flow (+25 XP)',
        thHint: 'รับ XP เล็กน้อยแล้วพักต่อ',
        enHint: 'Gain mild XP and continue resting',
        grantXp: 25,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_astral_well',
    propKind: 'astral_well',
    rarity: 'rare',
    chapters: [8, 10],
    icon: 'star',
    accent: '#818cf8',
    thTitle: 'บ่อน้ำดาราจักร (Astral Well)',
    enTitle: 'Astral Starlight Well',
    thDesc: 'น้ำในบ่อสะท้อนภาพกาแล็กซีระยิบระยับ มอบปัญญาและมานาไร้ขีดจำกัด',
    enDesc: 'Liquid starlight shimmers inside the well, radiating celestial clarity.',
    choices: [
      {
        id: 'sip_stars',
        thLabel: 'ดื่มน้ำดารา (ฟื้น MP 100% + 35 ABP)',
        enLabel: 'Drink Starlight (100% MP + 35 ABP)',
        thHint: 'ฟื้นมานาเต็มหลอดทันทีพร้อม Job XP',
        enHint: 'Full MP recovery + Job XP',
        restoreMpPct: 1,
        grantJobXp: 35,
      },
      {
        id: 'gaze_cosmos',
        thLabel: 'เพ่งมองดวงดาว (+45 XP + 1 รูน)',
        enLabel: 'Gaze into Cosmos (+45 XP + 1 Rune)',
        thHint: 'รับ EXP และหินรูนเสริมพลัง',
        enHint: 'Earn Character XP + Rune Stone',
        grantXp: 45,
        grantRuneStones: 1,
      },
    ],
  },
  {
    id: 'evt_wandering_scribe',
    propKind: 'wandering_scribe',
    rarity: 'common',
    chapters: [1, 2, 3, 4],
    icon: 'book-open',
    accent: '#10b981',
    thTitle: 'อาลักษณ์พเนจร (Wandering Scribe)',
    enTitle: 'Wandering Scribe',
    thDesc: 'นักบันทึกคัมภีร์ข้างทางชวนแลกเปลี่ยนบันทึกการเรียนรู้ระหว่างพักเบรก',
    enDesc: 'A traveling scholar invites you to trade study notes during your break.',
    choices: [
      {
        id: 'trade_notes',
        thLabel: 'แลกเปลี่ยนบันทึก (+35 ABP + 20 XP)',
        enLabel: 'Exchange Notes (+35 ABP + 20 XP)',
        thHint: 'เพิ่มประสบการณ์อาชีพและตัวละครทันที',
        enHint: 'Instant Job XP & Character XP',
        grantJobXp: 35,
        grantXp: 20,
      },
      {
        id: 'scribe_affinity',
        thLabel: 'ถอดรหัสรูนโบราณ (Runesmith/Summoner: +55 ABP)',
        enLabel: 'Decode Runes (Runesmith/Summoner: +55 ABP)',
        thHint: 'โบนัสเฉพาะสาย Runesmith / Summoner / Arcanebard',
        enHint: 'Class bonus for Runesmith / Summoner / Arcanebard',
        requiredClasses: ['runesmith', 'summoner', 'arcanebard'],
        grantJobXp: 55,
        grantShards: 15,
      },
      {
        id: 'skip',
        thLabel: 'กล่าวทักทายแล้วพักต่อ (+20% MP)',
        enLabel: 'Wave & rest (+20% MP)',
        thHint: 'ฟื้น MP เล็กน้อย',
        enHint: 'Small MP recovery',
        restoreMpPct: 0.2,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_goblin_peddler',
    propKind: 'goblin_peddler',
    rarity: 'common',
    chapters: [2, 4, 5],
    icon: 'gem',
    accent: '#f59e0b',
    thTitle: 'พ่อค้าก็อบลินเร่ (Goblin Peddler)',
    enTitle: 'Goblin Peddler',
    thDesc: 'พ่อค้าก็อบลินเปิดกระเป๋าสุ่มสมบัติ ชวนเสี่ยงโชค Shards ในราคาถูก!',
    enDesc: 'A grinning goblin opens a mystery pouch for a quick Shard gamble.',
    choices: [
      {
        id: 'gamble_pouch',
        thLabel: 'เสี่ยงดวงถุงสมบัติ (จ่าย 15 → ลุ้น 10–65 Shards)',
        enLabel: 'Mystery Pouch (Pay 15 → Win 10–65 Shards)',
        thHint: 'ลุ้นกำไร Shards ก้อนใหญ่!',
        enHint: 'Gamble Shards for a big payout!',
        shardCost: 15,
        gambleShardsRange: [10, 65],
      },
      {
        id: 'buy_abp_scroll',
        thLabel: 'ซื้อคัมภีร์ฝึกอาชีพ (จ่าย 20 Shards → +50 ABP)',
        enLabel: 'Buy Job Manual (20 Shards → +50 ABP)',
        thHint: 'เร่งเลเวลอาชีพทันที',
        enHint: 'Instant Job XP boost',
        shardCost: 20,
        grantJobXp: 50,
      },
      {
        id: 'skip',
        thLabel: 'ไม่ซื้ออะไร (+10 Shards)',
        enLabel: 'Decline politely (+10 Shards)',
        thHint: 'เก็บเหรียญตกข้างเกวียนแล้วเดินต่อ',
        enHint: 'Pocket a few stray shards',
        grantShards: 10,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_blind_oracle',
    propKind: 'blind_oracle',
    rarity: 'rare',
    chapters: [6, 7, 9],
    icon: 'eye',
    accent: '#a855f7',
    thTitle: 'ผู้หยั่งรู้ตาบอด (Blind Oracle)',
    enTitle: 'The Blind Oracle',
    thDesc: 'ผู้หยั่งรู้เอ่ยคำทำนายถึงบอสด่านหน้า พร้อมมอบนิมิตเพิ่มพลัง',
    enDesc: 'A hooded oracle speaks a prophecy of the coming boss battle.',
    choices: [
      {
        id: 'prophecy_dmg',
        thLabel: 'รับนิมิตพิชิตบอส (รอบหน้า +35% DMG)',
        enLabel: 'Boss-Slayer Vision (Next Session +35% DMG)',
        thHint: 'เพิ่มดาเมจรอบถัดไปอย่างมาก',
        enHint: 'Heavy damage boost next session',
        nextBuff: {
          dmgBonus: 0.35,
          thLabel: '+35% DMG รอบถัดไป',
          enLabel: '+35% DMG next session',
        },
      },
      {
        id: 'prophecy_abp',
        thLabel: 'ฟังคำสอนแห่งโชคชะตา (+45 ABP + 40% MP)',
        enLabel: 'Listen to Fate (+45 ABP + 40% MP)',
        thHint: 'รับ Job XP และฟื้น MP',
        enHint: 'Job XP + MP restore',
        grantJobXp: 45,
        restoreMpPct: 0.4,
      },
    ],
  },
  {
    id: 'evt_smith_wagon',
    propKind: 'smith_wagon',
    rarity: 'common',
    chapters: [2, 6],
    icon: 'hammer',
    accent: '#fb923c',
    thTitle: 'เกวียนช่างตีเหล็ก (Smith Wagon)',
    enTitle: 'Traveling Smith Wagon',
    thDesc: 'ช่างตีเหล็กข้างทางอาสาลับอาวุธเวทย์และแบ่งหินรูนให้ระหว่างพัก',
    enDesc: 'A roadside blacksmith offers to sharpen your arcane focus and share rune stones.',
    choices: [
      {
        id: 'sharpen_gear',
        thLabel: 'ลับคมอาวุธเวทย์ (รอบหน้า +25% DMG + 20 ABP)',
        enLabel: 'Hone Arcane Gear (Next +25% DMG + 20 ABP)',
        thHint: 'เสริมพลังรอบถัดไป + Job XP',
        enHint: 'Next-session DMG buff + Job XP',
        grantJobXp: 20,
        nextBuff: {
          dmgBonus: 0.25,
          thLabel: '+25% DMG รอบถัดไป',
          enLabel: '+25% DMG next session',
        },
      },
      {
        id: 'buy_runes',
        thLabel: 'แลก 18 Shards → รับ +2 หินรูนตีบวก',
        enLabel: 'Trade 18 Shards → +2 Rune Stones',
        thHint: 'คุ้มมากสำหรับสายตีบวกอาวุธ',
        enHint: 'Great value for Armory enhancement',
        shardCost: 18,
        grantRuneStones: 2,
      },
      {
        id: 'skip',
        thLabel: 'ผิงไฟเตาหลอม (+30% MP)',
        enLabel: 'Warm by the forge (+30% MP)',
        thHint: 'พักผ่อนฟื้นมานา',
        enHint: 'Relax and restore MP',
        restoreMpPct: 0.3,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_bard_campfire',
    propKind: 'bard_campfire',
    rarity: 'common',
    chapters: [1, 3, 5],
    icon: 'music',
    accent: '#f472b6',
    thTitle: 'กองไฟนักกวี (Bard Campfire)',
    enTitle: 'Wandering Bard Campfire',
    thDesc: 'เสียงพิณอันอบอุ่นรอบกองไฟช่วยคลายความเหนื่อยล้าและปลุกใจปาร์ตี้',
    enDesc: 'A cheerful bard strums a melody by the fire, lifting the entire party’s spirits.',
    choices: [
      {
        id: 'listen_ballad',
        thLabel: 'ฟังบทเพลงปลุกใจ (ฟื้น MP 60% + 25 ABP)',
        enLabel: 'Listen to Ballad (60% MP + 25 ABP)',
        thHint: 'เติม MP และเพิ่ม Job XP ให้ทั้งปาร์ตี้',
        enHint: 'MP restore + Job XP for active & party',
        restoreMpPct: 0.6,
        grantJobXp: 25,
      },
      {
        id: 'duet_bard',
        thLabel: 'บรรเลงร่วมกัน (Bard/Paladin/Druid: +55 ABP + 25 Shards)',
        enLabel: 'Join the Duet (Bard/Paladin/Druid: +55 ABP + 25 Shards)',
        thHint: 'โบนัสเฉพาะสาย Arcanebard / Paladin Sage / Druid',
        enHint: 'Class bonus for Arcanebard / Paladin Sage / Druid',
        requiredClasses: ['arcanebard', 'paladin_sage', 'druid'],
        grantJobXp: 55,
        grantShards: 25,
      },
    ],
  },
  {
    id: 'evt_mimic_chest',
    propKind: 'mimic_chest',
    rarity: 'common',
    chapters: [3, 7],
    icon: 'package',
    accent: '#ef4444',
    thTitle: 'หีบมิ้มิกเจ้าเล่ห์ (Mimic Chest)',
    enTitle: 'Suspicious Mimic Chest',
    thDesc: 'หีบไม้ใบนี้ขยับได้เล็กน้อย... ข้างในอาจมีสมบัติก้อนโต หรืออาจโดนงับ Shards!',
    enDesc: 'This chest twitches slightly... huge treasure inside, or a hungry mimic!',
    choices: [
      {
        id: 'pry_open',
        thLabel: 'งัดเปิดวัดดวง! (ลุ้น 5–70 Shards + 30 ABP)',
        enLabel: 'Pry It Open! (Gamble 5–70 Shards + 30 ABP)',
        thHint: 'รับ Job XP แน่นอนและสุ่ม Shards ก้อนโต',
        enHint: 'Guaranteed Job XP + big Shard roll',
        grantJobXp: 30,
        gambleShardsRange: [5, 70],
      },
      {
        id: 'spellblade_slash',
        thLabel: 'ฟันสกัดก่อนเปิด (Spellblade/Storm: +45 Shards + 45 ABP)',
        enLabel: 'Preemptive Strike (Spellblade/Storm: +45 Shards + 45 ABP)',
        thHint: 'เฉพาะสาย Spellblade / Stormcaller / Cryomancer',
        enHint: 'Class bonus for Spellblade / Stormcaller / Cryomancer',
        requiredClasses: ['spellblade', 'stormcaller', 'cryomancer'],
        grantShards: 45,
        grantJobXp: 45,
      },
      {
        id: 'skip',
        thLabel: 'เดินอ้อมไปเงียบๆ (+25% MP)',
        enLabel: 'Walk around safely (+25% MP)',
        thHint: 'ปลอดภัยไว้ก่อน',
        enHint: 'Play it safe',
        restoreMpPct: 0.25,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_sealed_reliquary',
    propKind: 'sealed_reliquary',
    rarity: 'rare',
    chapters: [3, 5],
    icon: 'shield',
    accent: '#eab308',
    thTitle: 'ผอบผนึกโบราณ (Sealed Reliquary)',
    enTitle: 'Sealed Arcane Reliquary',
    thDesc: 'ผอบทองคำที่มีผนึกเวทย์ 3 ชั้นซ่อนพลังแห่งนักปราชญ์รุ่นก่อนเอาไว้',
    enDesc: 'A triple-sealed golden reliquary hums with ancient scholar energy.',
    choices: [
      {
        id: 'unseal_wisdom',
        thLabel: 'คลายผนึกปัญญา (+40 ABP + 35 XP)',
        enLabel: 'Unseal Wisdom (+40 ABP + 35 XP)',
        thHint: 'เพิ่มทั้ง Job XP และ Character XP',
        enHint: 'Balanced Job XP & Character XP',
        grantJobXp: 40,
        grantXp: 35,
      },
      {
        id: 'extract_rune',
        thLabel: 'สกัดแกนรูน (+1 หินรูน + 20 Shards)',
        enLabel: 'Extract Rune Core (+1 Rune + 20 Shards)',
        thHint: 'รับวัตถุดิบตีบวกและ Shards',
        enHint: 'Upgrade materials + Shards',
        grantRuneStones: 1,
        grantShards: 20,
      },
    ],
  },
  {
    id: 'evt_cursed_grimoire',
    propKind: 'cursed_grimoire',
    rarity: 'rare',
    chapters: [5, 7, 9],
    icon: 'book-open',
    accent: '#9333ea',
    thTitle: 'คัมภีร์ต้องคำสาป (Cursed Grimoire)',
    enTitle: 'Whispering Cursed Grimoire',
    thDesc: 'คัมภีร์สีม่วงเข้มลอยอยู่กลางอากาศ เสนอความรู้ต้องห้ามที่เร่ง Job XP มหาศาล',
    enDesc: 'A floating violet tome whispers forbidden mastery techniques.',
    choices: [
      {
        id: 'read_forbidden',
        thLabel: 'อ่านบทต้องห้าม (จ่าย 12 Shards → +60 ABP)',
        enLabel: 'Read Forbidden Page (12 Shards → +60 ABP)',
        thHint: 'ได้ Job XP ก้อนใหญ่ทันที',
        enHint: 'Massive instant Job XP boost',
        shardCost: 12,
        grantJobXp: 60,
      },
      {
        id: 'necro_affinity',
        thLabel: 'ควบคุมคำสาป (Necro/Void/Alchemist: +70 ABP + 30% MP)',
        enLabel: 'Master the Curse (Necro/Void/Alchemist: +70 ABP)',
        thHint: 'เฉพาะสาย Necromancer / Voidweaver / Alchemist',
        enHint: 'Class bonus for Necromancer / Voidweaver / Alchemist',
        requiredClasses: ['necromancer', 'voidweaver', 'alchemist'],
        grantJobXp: 70,
        restoreMpPct: 0.3,
      },
      {
        id: 'skip',
        thLabel: 'ปิดผนึกแล้วเดินจาก (+20 XP)',
        enLabel: 'Seal and leave (+20 XP)',
        thHint: 'รับ XP เล็กน้อยอย่างปลอดภัย',
        enHint: 'Safe minor XP reward',
        grantXp: 20,
        isSkip: true,
      },
    ],
  },
  {
    id: 'evt_sunken_coffer',
    propKind: 'sunken_coffer',
    rarity: 'common',
    chapters: [5],
    icon: 'compass',
    accent: '#06b6d4',
    thTitle: 'หีบสมบัติใต้บาดาล (Sunken Coffer)',
    enTitle: 'Barnacled Sunken Coffer',
    thDesc: 'หีบสมบัติโบราณที่ถูกคลื่นซัดขึ้นฝั่ง เต็มไปด้วยไข่มุกมานาและ Shards',
    enDesc: 'An ancient sea-worn coffer washed ashore, glinting with mana pearls.',
    choices: [
      {
        id: 'open_coffer',
        thLabel: 'เก็บสมบัติบาดาล (+35 Shards + 20 ABP)',
        enLabel: 'Claim Sunken Loot (+35 Shards + 20 ABP)',
        thHint: 'รับ Shards และ Job XP ทันที',
        enHint: 'Instant Shards & Job XP',
        grantShards: 35,
        grantJobXp: 20,
      },
      {
        id: 'hydro_affinity',
        thLabel: 'ดึงพลังวารี (Hydromancer/Cryo: +55 ABP + 60% MP)',
        enLabel: 'Channel Tides (Hydro/Cryo: +55 ABP + 60% MP)',
        thHint: 'เฉพาะสาย Hydromancer / Cryomancer',
        enHint: 'Class bonus for Hydromancer / Cryomancer',
        requiredClasses: ['hydromancer', 'cryomancer'],
        grantJobXp: 55,
        restoreMpPct: 0.6,
      },
    ],
  },
  {
    id: 'evt_gilded_urn',
    propKind: 'gilded_urn',
    rarity: 'common',
    chapters: [2, 4],
    icon: 'crown',
    accent: '#facc15',
    thTitle: 'โกศทองคำโบราณ (Gilded Urn)',
    enTitle: 'Ancient Gilded Urn',
    thDesc: 'โกศทองคำสลักลายสุริยะบรรจุผงทองและอักขระโบราณ',
    enDesc: 'An ornate golden urn sealed with royal wax glimmers beside the trail.',
    choices: [
      {
        id: 'claim_gold',
        thLabel: 'รับผงทอง (+30 Shards + รอบหน้า +25% Shards)',
        enLabel: 'Gather Gold (+30 Shards + Next +25% Shards)',
        thHint: 'ฟาร์ม Shards ได้เร็วขึ้นในรอบถัดไป',
        enHint: 'Shards now + Shard multiplier next session',
        grantShards: 30,
        nextBuff: {
          shardBonus: 0.25,
          thLabel: '+25% Shards รอบถัดไป',
          enLabel: '+25% Shards next session',
        },
      },
      {
        id: 'study_engravings',
        thLabel: 'ศึกษาลวดลายโบราณ (+35 ABP)',
        enLabel: 'Study Engravings (+35 ABP)',
        thHint: 'เพิ่มประสบการณ์อาชีพ',
        enHint: 'Instant Job XP',
        grantJobXp: 35,
      },
    ],
  },
  {
    id: 'evt_crystal_geode',
    propKind: 'crystal_geode',
    rarity: 'common',
    chapters: [3, 6],
    icon: 'gem',
    accent: '#22d3ee',
    thTitle: 'ผลึกคริสตัลยักษ์ (Crystal Geode)',
    enTitle: 'Resonant Crystal Geode',
    thDesc: 'โพรงคริสตัลสีฟ้าใสเปล่งคลื่นมานาเย็นสบาย เหมาะแก่การฟื้นพลัง',
    enDesc: 'A hollow crystal geode radiates soothing blue mana waves.',
    choices: [
      {
        id: 'absorb_crystal',
        thLabel: 'ดูดซับคลื่นมานา (ฟื้น MP 70% + 25 ABP)',
        enLabel: 'Absorb Crystal Mana (70% MP + 25 ABP)',
        thHint: 'เติม MP และเพิ่ม Job XP',
        enHint: 'Strong MP restore + Job XP',
        restoreMpPct: 0.7,
        grantJobXp: 25,
      },
      {
        id: 'geo_affinity',
        thLabel: 'สกัดผลึกบริสุทธิ์ (Geomancer/Alchemist: +2 รูน + 40 ABP)',
        enLabel: 'Refine Crystal (Geomancer/Alchemist: +2 Runes + 40 ABP)',
        thHint: 'เฉพาะสาย Geomancer / Alchemist',
        enHint: 'Class bonus for Geomancer / Alchemist',
        requiredClasses: ['geomancer', 'alchemist'],
        grantRuneStones: 2,
        grantJobXp: 40,
      },
    ],
  },
  {
    id: 'evt_ancient_waystone',
    propKind: 'ancient_waystone',
    rarity: 'common',
    chapters: [4, 8],
    icon: 'map',
    accent: '#34d399',
    thTitle: 'ศิลานำทางโบราณ (Ancient Waystone)',
    enTitle: 'Ancient Waystone',
    thDesc: 'ศิลาบอกทางสลักแผนที่เส้นทางลัดของเหล่านักเดินทางยุคเก่า',
    enDesc: 'A weathered waystone reveals a hidden ley-line shortcut across the realm.',
    choices: [
      {
        id: 'trace_leyline',
        thLabel: 'ตามเส้นทางเลย์ไลน์ (รอบหน้า +25% XP & +25% Job XP)',
        enLabel: 'Follow Ley-Line (Next +25% XP & +25% Job XP)',
        thHint: 'เร่ง EXP ทั้งตัวละครและอาชีพรอบถัดไป',
        enHint: 'Boosts XP & Job XP on next focus session',
        nextBuff: {
          xpBonus: 0.25,
          jobXpBonus: 0.25,
          thLabel: '+25% XP & +25% Job XP',
          enLabel: '+25% XP & +25% Job XP',
        },
      },
      {
        id: 'rest_by_stone',
        thLabel: 'พักพิงข้างศิลา (+30 ABP + 30% MP)',
        enLabel: 'Rest by Waystone (+30 ABP + 30% MP)',
        thHint: 'รับ Job XP และฟื้นมานา',
        enHint: 'Job XP + MP recovery',
        grantJobXp: 30,
        restoreMpPct: 0.3,
      },
    ],
  },
  {
    id: 'evt_whispering_tree',
    propKind: 'whispering_tree',
    rarity: 'common',
    chapters: [1],
    icon: 'sparkles',
    accent: '#4ade80',
    thTitle: 'พฤกษาเสียงกระซิบ (Whispering Tree)',
    enTitle: 'Whispering Spirit Tree',
    thDesc: 'ต้นไม้โบราณผลิใบเรืองแสงอ่อนๆ ราวกับกำลังกระซิบให้กำลังใจนักผจญภัย',
    enDesc: 'Luminous leaves rustle softly, offering calm focus and renewal.',
    choices: [
      {
        id: 'listen_leaves',
        thLabel: 'ฟังเสียงใบไม้ (ฟื้น MP 50% + 30 ABP)',
        enLabel: 'Listen to Leaves (50% MP + 30 ABP)',
        thHint: 'ผ่อนคลายสายตาพร้อมรับ Job XP',
        enHint: 'Calm MP restore + Job XP',
        restoreMpPct: 0.5,
        grantJobXp: 30,
      },
      {
        id: 'druid_affinity',
        thLabel: 'สื่อสารกับวิญญาณป่า (Druid/Summoner: +55 ABP + 25 XP)',
        enLabel: 'Commune with Spirits (Druid/Summoner: +55 ABP + 25 XP)',
        thHint: 'เฉพาะสาย Druid / Summoner',
        enHint: 'Class bonus for Druid / Summoner',
        requiredClasses: ['druid', 'summoner'],
        grantJobXp: 55,
        grantXp: 25,
      },
      {
        id: 'lawmage_edict_seal',
        thLabel: 'ประทับตราคำพิพากษารูน (Law Mage: +70 ABP +1 รูน)',
        enLabel: 'Judicial Decree Seal (Law Mage: +70 ABP +1 Rune)',
        thHint: 'เฉพาะสาย Law Mage (จอมเวทย์กฎ)',
        enHint: 'Class-exclusive bonus for Law Mage',
        requiredClasses: ['lawmage'],
        grantJobXp: 70,
        grantRuneStones: 1,
      },
      {
        id: 'memorymage_akashic_imprint',
        thLabel: 'ผนึกความทรงจำอาคาชิก (Memory Mage: +75 ABP +35 XP)',
        enLabel: 'Akashic Imprint (Memory Mage: +75 ABP +35 XP)',
        thHint: 'เฉพาะสาย Memory Mage (จอมเวทย์ความทรงจำ)',
        enHint: 'Class-exclusive bonus for Memory Mage',
        requiredClasses: ['memorymage'],
        grantJobXp: 75,
        grantXp: 35,
      },
      {
        id: 'weathercaller_storm_shift',
        thLabel: 'เบี่ยงทิศทางเมฆมรสุม (Weather Caller: +65 ABP +55 Shards)',
        enLabel: 'Redirect Stormfront (Weather Caller: +65 ABP +55 Shards)',
        thHint: 'เฉพาะสาย Weather Caller (ผู้ควบคุมสภาพอากาศ)',
        enHint: 'Class-exclusive bonus for Weather Caller',
        requiredClasses: ['weathercaller'],
        grantJobXp: 65,
        grantShards: 55,
      },
      {
        id: 'godshard_divine_convergence',
        thLabel: 'หลอมรวมเศษเสี้ยวเทพ (Godshard Mage: +80 ABP +1 รูน)',
        enLabel: 'Divine Fragment Convergence (Godshard: +80 ABP +1 Rune)',
        thHint: 'เฉพาะสาย Godshard Mage (จอมเวทย์เศษเสี้ยวเทพ)',
        enHint: 'Class-exclusive bonus for Godshard Mage',
        requiredClasses: ['godshard'],
        grantJobXp: 80,
        grantRuneStones: 1,
      },
    ],
  },
  {
    id: 'evt_skyforge_anvil',
    propKind: 'skyforge_anvil',
    rarity: 'rare',
    chapters: [6, 9],
    icon: 'zap',
    accent: '#60a5fa',
    thTitle: 'ทั่งตีเวทย์นภา (Skyforge Anvil)',
    enTitle: 'Celestial Skyforge Anvil',
    thDesc: 'ทั่งเหล็กสวรรค์ที่สายฟ้ายังคงเต้นระบำอยู่บนผิวโลหะ',
    enDesc: 'A sky-forged anvil crackles with living lightning and runic sparks.',
    choices: [
      {
        id: 'temper_spirit',
        thLabel: 'หลอมจิตวิญญาณ (+45 ABP + 1 หินรูน)',
        enLabel: 'Temper Spirit (+45 ABP + 1 Rune Stone)',
        thHint: 'รับ Job XP และหินรูนเสริมพลัง',
        enHint: 'Job XP + Rune Stone',
        grantJobXp: 45,
        grantRuneStones: 1,
      },
      {
        id: 'overcharge_next',
        thLabel: 'อัดประจุสายฟ้า (รอบหน้า +35% DMG + 20% Job XP)',
        enLabel: 'Overcharge Next Session (+35% DMG + 20% Job XP)',
        thHint: 'พลังโจมตีพุ่งทะลุเพดานในรอบถัดไป',
        enHint: 'High DMG & Job XP buff next session',
        nextBuff: {
          dmgBonus: 0.35,
          jobXpBonus: 0.2,
          thLabel: '+35% DMG & +20% Job XP',
          enLabel: '+35% DMG & +20% Job XP',
        },
      },
    ],
  },
  {
    id: 'evt_void_rift_shard',
    propKind: 'void_rift_shard',
    rarity: 'rare',
    chapters: [9, 10],
    icon: 'moon',
    accent: '#e879f9',
    thTitle: 'เศษรอยแยกความว่าง (Void Rift Shard)',
    enTitle: 'Void Rift Shard',
    thDesc: 'เศษผลึกมิติที่สั่นสะเทือนด้วยพลังแห่งห้วงอวกาศ มอบรางวัลระดับตำนาน',
    enDesc: 'A pulsing dimensional shard bends gravity around it with mythic power.',
    choices: [
      {
        id: 'harness_void',
        thLabel: 'ดูดซับพลังมิติ (+65 ABP + 30 XP)',
        enLabel: 'Harness Rift Power (+65 ABP + 30 XP)',
        thHint: 'รางวัล Job XP สูงสุดสำหรับดันเลเวลอาชีพ',
        enHint: 'Top-tier Job XP & Character XP',
        grantJobXp: 65,
        grantXp: 30,
      },
      {
        id: 'rift_gamble',
        thLabel: 'เสี่ยงเปิดรอยแยก (+2 รูน & สุ่ม 20–80 Shards)',
        enLabel: 'Open Rift Cache (+2 Runes & 20–80 Shards)',
        thHint: 'ลุ้นรางวัล Shards + หินรูน',
        enHint: 'Rune Stones + high-roll Shards',
        grantRuneStones: 2,
        gambleShardsRange: [20, 80],
      },
    ],
  },
];

export function pickBreakTimeEvent(state: GameState, preferRare = false): BreakTimeEventDef {
  const chapterId = Math.max(1, Math.min(10, state.selectedChapterId || 1));
  const recentProps = state.recentEventProps || [];
  const wantRare = preferRare || Boolean(state.guaranteedRareBreakEvent);

  // 1. Prioritize an event tied to a recently encountered prop during the focus session!
  for (let i = recentProps.length - 1; i >= 0; i--) {
    const prop = recentProps[i];
    const match = BREAK_TIME_EVENTS.find(
      (ev) => ev.propKind === prop && (!wantRare || ev.rarity === 'rare')
    );
    if (match) return match;
  }

  // 2. Otherwise pick from chapter-themed pool (respecting rare guarantee when active)
  const chapterPool = BREAK_TIME_EVENTS.filter(
    (ev) => ev.chapters.includes(chapterId) && (!wantRare || ev.rarity === 'rare')
  );
  if (chapterPool.length > 0) {
    return chapterPool[Math.floor(Math.random() * chapterPool.length)];
  }

  const rareFallback = wantRare
    ? BREAK_TIME_EVENTS.filter((ev) => ev.rarity === 'rare')
    : BREAK_TIME_EVENTS;
  return rareFallback[Math.floor(Math.random() * rareFallback.length)] || BREAK_TIME_EVENTS[0];
}

// =========================================================================
// 6. STUDY CONTRACTS (Category-Tied Weekly/Session Missions)
// =========================================================================
export const STUDY_CONTRACTS: StudyContractDef[] = [
  {
    id: 'contract_reading',
    categoryId: 'reading',
    icon: 'book-open',
    accent: '#10b981',
    targetSessions: 3,
    rewardJobXp: 110,
    rewardShards: 45,
    thTitle: 'สัญญาอ่านตำราเจาะลึก',
    enTitle: 'Tome Reading Contract',
    thDesc: 'โฟกัสหมวด "อ่านหนังสือ / ตำรา" ครบ 3 รอบ เพื่อรับโบนัส Job XP และเหตุการณ์พักเบรกระดับ Rare',
    enDesc: 'Complete 3 Reading focus sessions for bonus Job XP, Shards & a guaranteed Rare Break-Time Event.',
  },
  {
    id: 'contract_drills',
    categoryId: 'exam',
    icon: 'flame',
    accent: '#f43f5e',
    targetSessions: 3,
    rewardJobXp: 120,
    rewardShards: 50,
    thTitle: 'สัญญาฝึกทำโจทย์พิชิตข้อสอบ',
    enTitle: 'Practice Drills Contract',
    thDesc: 'โฟกัสหมวด "ทำโจทย์ / ติวสอบ" ครบ 3 รอบ รับโบนัส Job XP + การันตีเหตุการณ์ Rare',
    enDesc: 'Complete 3 Exam / Practice Drill sessions for high Job XP, Shards & a Rare Break-Time Event.',
  },
  {
    id: 'contract_notes',
    categoryId: 'notes',
    icon: 'sparkles',
    accent: '#a855f7',
    targetSessions: 2,
    rewardJobXp: 90,
    rewardShards: 35,
    thTitle: 'สัญญาสรุปโน้ตคัมภีร์',
    enTitle: 'Note Synthesis Contract',
    thDesc: 'โฟกัสหมวด "สรุปโน้ต / จดบันทึก" ครบ 2 รอบ รับโบนัส Job XP + การันตีเหตุการณ์ Rare',
    enDesc: 'Complete 2 Note Summary sessions for Job XP, Shards & a guaranteed Rare Break-Time Event.',
  },
  {
    id: 'contract_memorize',
    categoryId: 'study',
    icon: 'star',
    accent: '#38bdf8',
    targetSessions: 3,
    rewardJobXp: 115,
    rewardShards: 45,
    thTitle: 'สัญญาท่องจำและทบทวน',
    enTitle: 'Arcane Memorization Contract',
    thDesc: 'โฟกัสหมวด "อ่านเรียน / ท่องจำ" ครบ 3 รอบ รับโบนัส Job XP + การันตีเหตุการณ์ Rare',
    enDesc: 'Complete 3 Study / Memorization sessions for Job XP, Shards & a Rare Break-Time Event.',
  },
  {
    id: 'contract_deepwork',
    categoryId: 'work',
    icon: 'zap',
    accent: '#f59e0b',
    targetSessions: 3,
    rewardJobXp: 125,
    rewardShards: 55,
    thTitle: 'สัญญาโฟกัสงานเชิงลึก',
    enTitle: 'Deep Work Marathon Contract',
    thDesc: 'โฟกัสหมวด "ทำงาน / โปรเจกต์" ครบ 3 รอบ รับโบนัส Job XP สูงสุด + การันตีเหตุการณ์ Rare',
    enDesc: 'Complete 3 Deep Work sessions for maximum Job XP, Shards & a guaranteed Rare Break-Time Event.',
  },
];

export function getStudyContractDef(id: StudyContractId | null | undefined): StudyContractDef | null {
  if (!id) return null;
  return STUDY_CONTRACTS.find((c) => c.id === id) || null;
}

