import type { DailyDungeonTier, GameState, PetId, VillageBuildingId } from '../types/game';
import type { Pixel32EnemySpriteId } from '../services/pixel32Assets';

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
  bossSpriteId: Pixel32EnemySpriteId;
  minionSprites: Pixel32EnemySpriteId[];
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
    bossSpriteId: 'boss_dragon',
    minionSprites: ['elite_golem', 'miniboss_knight', 'boss_dragon'],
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
    bossSpriteId: 'elite_mimic',
    minionSprites: ['monster_goblin', 'monster_slime', 'elite_mimic'],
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
    bossSpriteId: 'elite_golem',
    minionSprites: ['elite_orc', 'elite_skeleton', 'elite_golem'],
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
    bossSpriteId: 'monster_mushroom',
    minionSprites: ['monster_mushroom', 'monster_ghost', 'monster_slime'],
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
    bossSpriteId: 'miniboss_vampire',
    minionSprites: ['monster_bat', 'monster_wolf', 'miniboss_vampire'],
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
    thDesc: 'รังลึกของไฮดร้าสามเศียรขนาดยักษ์ 48×48 แจกอุปกรณ์สายวารีและคริสตัล',
    enDesc: 'Sunken lair of the 48×48 Abyssal Hydra guarding deep-sea mythic gear.',
    bossSpriteId: 'boss_hydra',
    minionSprites: ['monster_ghost', 'elite_skeleton', 'boss_hydra'],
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
    thDesc: 'ศึกชี้ชะตากับจอมมารดาบเพลิง 48×48 รางวัลใหญ่ทั้งหินรูนและของตำนาน!',
    enDesc: 'Clash against the 48×48 Rift Demon Lord for massive Rune Stones & mythics!',
    bossSpriteId: 'boss_demon',
    minionSprites: ['elite_orc', 'boss_lich', 'boss_demon'],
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
