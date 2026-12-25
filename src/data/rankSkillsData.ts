import type { AppLanguage, MageClassId } from '../types/game';

export interface RankSkillCombatEffect {
  dmgMult?: number;
  flatDmg?: number;
  bossDmgMult?: number;
  xpMult?: number;
  flatXp?: number;
  shardMult?: number;
  flatShards?: number;
  critBonus?: number;
  guaranteedCrit?: boolean;
  critMult?: number;
  manaRegen?: number;
  bonusRuneChance?: number; // 0..1 chance to gain +1 extra Rune Stone on focus completion
  minMinutesForBonus?: number; // optional long-session condition (e.g. 25 or 45m)
}

export interface RankPassiveSkillDef {
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  effect: RankSkillCombatEffect;
}

export interface RankActiveSkillDef {
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  manaCost: number;
  icon: string;
  effect: RankSkillCombatEffect;
}

export interface ClassRankSkillSet {
  rank2Passive: RankPassiveSkillDef;
  rank2Active: RankActiveSkillDef;
  rank3Passive: RankPassiveSkillDef;
  rank3Active: RankActiveSkillDef;
}

/**
 * 80 Unique Class Evolution Skills across all 20 Mage Classes:
 * - Rank II (Lv.5 Promotion): 1 Permanent Rank II Passive + 1 Castable Rank II Active Spell
 * - Rank III (Lv.10 Ascended): 1 Permanent Rank III Passive + 1 Castable Ascended Mythic Spell
 */
export const CLASS_RANK_SKILLS: Record<MageClassId, ClassRankSkillSet> = {
  pyromancer: {
    rank2Passive: {
      thName: 'แก่นอัคคีเผาผลาญ (Blazing Core)',
      enName: 'Blazing Core',
      thDesc: 'เพิ่มดาเมจต่อมินิบอส/บอส +18% และเผาไหม้เสริมคงที่ +16 HP ทุกรอบโฟกัส',
      enDesc: '+18% Boss/Mini-Boss DMG and +16 flat burn HP every focus session',
      effect: { bossDmgMult: 0.18, flatDmg: 16 },
    },
    rank2Active: {
      thName: 'พายุเพลิงนรก (Inferno Tempest)',
      enName: 'Inferno Tempest',
      thDesc: 'เผาผลาญศัตรู +58% ดาเมจ, เผาไหม้คงที่ +28 HP และ +12% คริติคอล',
      enDesc: '+58% DMG, +28 flat burn HP, and +12% Crit Chance',
      manaCost: 48,
      icon: 'flame',
      effect: { dmgMult: 0.58, flatDmg: 28, critBonus: 0.12 },
    },
    rank3Passive: {
      thName: 'มงกุฎสุริยันนิรันดร์ (Solaris Sovereign)',
      enName: 'Solaris Sovereign',
      thDesc: 'เพิ่มดาเมจทุกชนิด +20%, +10% คริติคอล และเผาไหม้บอสเพิ่ม +28 HP ทุกรอบ',
      enDesc: '+20% All DMG, +10% Crit Chance, and +28 flat solar burn HP every session',
      effect: { dmgMult: 0.2, critBonus: 0.1, flatDmg: 28 },
    },
    rank3Active: {
      thName: 'สุริยคราสผลาญพิภพ (Solaris Cataclysm)',
      enName: 'Solaris Cataclysm',
      thDesc: 'มหาเวทย์เพลิงสุริยัน: การันตีคริติคอล x2.2, +55% ดาเมจ และเผาไหม้ +65 HP',
      enDesc: 'Ascended Solar Magic: Guaranteed x2.2 Crit, +55% DMG, and +65 flat burn HP',
      manaCost: 78,
      icon: 'sun',
      effect: { dmgMult: 0.55, flatDmg: 65, guaranteedCrit: true, critMult: 2.2 },
    },
  },

  chronomancer: {
    rank2Passive: {
      thName: 'กระแสนาฬิกาซ้อนมิติ (Chrono Cadence)',
      enName: 'Chrono Cadence',
      thDesc: 'รับ +16% XP ทุกโหมด และฟื้นฟู Mana เพิ่ม +12 MP หลังจบรอบโฟกัส',
      enDesc: '+16% XP in all sessions and +12 bonus MP restored on completion',
      effect: { xpMult: 0.16, manaRegen: 12 },
    },
    rank2Active: {
      thName: 'เร่งห้วงเวลา (Temporal Overclock)',
      enName: 'Temporal Overclock',
      thDesc: 'เพิ่ม +55% XP, +28% ดาเมจ และฟื้นคืน +22 MP หลังจบรอบ',
      enDesc: '+55% XP, +28% DMG, and +22 MP restored after focus',
      manaCost: 48,
      icon: 'clock',
      effect: { xpMult: 0.55, dmgMult: 0.28, manaRegen: 22 },
    },
    rank3Passive: {
      thName: 'ผู้คุมกงล้อนิรันดร์ (Eternity Keeper)',
      enName: 'Eternity Keeper',
      thDesc: 'รับ +25% XP, +15% ดาเมจ และคืน +18 MP ทุกรอบ (รอบ 25 นาทีขึ้นไปยิ่งคุ้ม)',
      enDesc: '+25% XP, +15% DMG, and +18 MP restored every session',
      effect: { xpMult: 0.25, dmgMult: 0.15, manaRegen: 18 },
    },
    rank3Active: {
      thName: 'เอกภพหยุดนิ่ง (Epoch Collapse)',
      enName: 'Epoch Collapse',
      thDesc: 'มหาเวทย์กาลเวลา: +95% XP, +45% ดาเมจ, ฟื้น +45 MP และ +40% โอกาสดรอปหินรูน',
      enDesc: 'Ascended Time Magic: +95% XP, +45% DMG, +45 MP restored, +40% Rune Stone chance',
      manaCost: 76,
      icon: 'sparkles',
      effect: { xpMult: 0.95, dmgMult: 0.45, manaRegen: 45, bonusRuneChance: 0.4 },
    },
  },

  runesmith: {
    rank2Passive: {
      thName: 'สลักรูนแห่งความมั่งคั่ง (Gilded Engraving)',
      enName: 'Gilded Engraving',
      thDesc: 'เพิ่ม +24% Shards และมีโอกาส +25% พบหินรูนพิเศษ +1 ก้อนหลังจบรอบ',
      enDesc: '+24% Shards and +25% chance to forge +1 extra Rune Stone on completion',
      effect: { shardMult: 0.24, bonusRuneChance: 0.25 },
    },
    rank2Active: {
      thName: 'ค้อนรูนกัมปนาท (Runic Hammerfall)',
      enName: 'Runic Hammerfall',
      thDesc: 'ตีทำลายเกราะ +35% ดาเมจ, +90% Shards และ +45% โอกาสดรอปหินรูน',
      enDesc: '+35% DMG, +90% Shards, and +45% extra Rune Stone chance',
      manaCost: 46,
      icon: 'shield',
      effect: { dmgMult: 0.35, shardMult: 0.9, bonusRuneChance: 0.45 },
    },
    rank3Passive: {
      thName: 'เตาหลอมมหาเทพ (Mythril Forgeheart)',
      enName: 'Mythril Forgeheart',
      thDesc: 'เพิ่ม +35% Shards, +18% ดาเมจ และ +45% โอกาสรับหินรูนเสริมทุกรอบ',
      enDesc: '+35% Shards, +18% DMG, and +45% bonus Rune Stone chance every session',
      effect: { shardMult: 0.35, dmgMult: 0.18, bonusRuneChance: 0.45 },
    },
    rank3Active: {
      thName: 'อักษรรูนพิพากษา (Grand Relic Sovereign)',
      enName: 'Grand Relic Sovereign',
      thDesc: 'มหาเวทย์ช่างรูน: +180% Shards, +50% ดาเมจ, +25 Shards คงที่ และ +90% โอกาสดรอปหินรูน!',
      enDesc: 'Ascended Runecraft: +180% Shards, +50% DMG, +25 flat Shards & 90% extra Rune Stone!',
      manaCost: 75,
      icon: 'gem',
      effect: { shardMult: 1.8, dmgMult: 0.5, flatShards: 25, bonusRuneChance: 0.9 },
    },
  },

  voidweaver: {
    rank2Passive: {
      thName: 'เส้นใยเงาไร้รูป (Phantom Weave)',
      enName: 'Phantom Weave',
      thDesc: 'เพิ่มโอกาสคริติคอลถาวร +14% และเพิ่มดาเมจต่อบอส +15%',
      enDesc: '+14% permanent Crit Chance and +15% Boss DMG',
      effect: { critBonus: 0.14, bossDmgMult: 0.15 },
    },
    rank2Active: {
      thName: 'กรงเล็บรอยแยก (Rift Sever)',
      enName: 'Rift Sever',
      thDesc: 'การันตีคริติคอล x1.95 พร้อมเจาะเกราะ +25 HP และ +18% XP',
      enDesc: 'Guaranteed x1.95 Crit, +25 flat void HP pierce, and +18% XP',
      manaCost: 50,
      icon: 'moon',
      effect: { guaranteedCrit: true, critMult: 1.95, flatDmg: 25, xpMult: 0.18 },
    },
    rank3Passive: {
      thName: 'เนตรสุญญากาศแท้จริง (Abyssal Omniscience)',
      enName: 'Abyssal Omniscience',
      thDesc: 'เพิ่ม +20% คริติคอล, +18% ดาเมจ และ +15% XP จากทุกการโจมตี',
      enDesc: '+20% Crit Chance, +18% DMG, and +15% XP from every strike',
      effect: { critBonus: 0.2, dmgMult: 0.18, xpMult: 0.15 },
    },
    rank3Active: {
      thName: 'หลุมดำกลืนดารา (Void Singularity)',
      enName: 'Void Singularity',
      thDesc: 'มหาเวทย์สุญญากาศ: การันตีคริติคอลมหาศาล x2.65 + เจาะเกราะ +45 HP และ +25% XP',
      enDesc: 'Ascended Void Magic: Guaranteed x2.65 Crit, +45 flat pierce HP, and +25% XP',
      manaCost: 80,
      icon: 'sparkles',
      effect: { guaranteedCrit: true, critMult: 2.65, flatDmg: 45, xpMult: 0.25 },
    },
  },

  cryomancer: {
    rank2Passive: {
      thName: 'ผลึกเยือกแข็งนิรันดร์ (Permafrost Crystal)',
      enName: 'Permafrost Crystal',
      thDesc: 'เพิ่ม +12% ดาเมจ, +12% XP และ +14% Shards อย่างสมดุลทุกรอบ',
      enDesc: 'Balanced +12% DMG, +12% XP, and +14% Shards every session',
      effect: { dmgMult: 0.12, xpMult: 0.12, shardMult: 0.14 },
    },
    rank2Active: {
      thName: 'หอกน้ำแข็งพินาศ (Glacier Lance)',
      enName: 'Glacier Lance',
      thDesc: 'แทงทะลุด้วยหอกน้ำแข็ง +45% ดาเมจ, +30% XP และ +25% Shards',
      enDesc: '+45% DMG, +30% XP, and +25% Shards with piercing frost',
      manaCost: 48,
      icon: 'snowflake',
      effect: { dmgMult: 0.45, xpMult: 0.3, shardMult: 0.25 },
    },
    rank3Passive: {
      thName: 'บัลลังก์เหมันต์ (Absolute Zero Aura)',
      enName: 'Absolute Zero Aura',
      thDesc: 'เพิ่ม +20% ดาเมจ, +18% XP, +20% Shards และ +10% คริติคอลถาวร',
      enDesc: '+20% DMG, +18% XP, +20% Shards, and +10% Crit permanently',
      effect: { dmgMult: 0.2, xpMult: 0.18, shardMult: 0.2, critBonus: 0.1 },
    },
    rank3Active: {
      thName: 'ยุคน้ำแข็งนิรันดร์ (Eternal Glaciation)',
      enName: 'Eternal Glaciation',
      thDesc: 'มหาเวทย์เหมันต์: +75% ดาเมจ, +55% XP, +55% Shards และแช่แข็งเสริม +50 HP',
      enDesc: 'Ascended Frost: +75% DMG, +55% XP, +55% Shards, and +50 flat frost HP',
      manaCost: 78,
      icon: 'snowflake',
      effect: { dmgMult: 0.75, xpMult: 0.55, shardMult: 0.55, flatDmg: 50 },
    },
  },

  stormcaller: {
    rank2Passive: {
      thName: 'ประจุสายฟ้าต่อเนื่อง (Static Overcharge)',
      enName: 'Static Overcharge',
      thDesc: 'ฟาดสายฟ้าเสริม +18 HP ทุกรอบ พร้อมเพิ่ม +10% คริติคอล และคืน +10 MP',
      enDesc: '+18 flat lightning HP, +10% Crit, and +10 MP restored every session',
      effect: { flatDmg: 18, critBonus: 0.1, manaRegen: 10 },
    },
    rank2Active: {
      thName: 'โซ่อัสนีฟาดฟัน (Chain Volt Surge)',
      enName: 'Chain Volt Surge',
      thDesc: 'ช็อตสายฟ้าต่อเนื่อง +48 HP คงที่, +30% ดาเมจ และ +22% XP (ประหยัด MP)',
      enDesc: '+48 flat lightning HP, +30% DMG, and +22% XP at low MP cost',
      manaCost: 42,
      icon: 'zap',
      effect: { flatDmg: 48, dmgMult: 0.3, xpMult: 0.22 },
    },
    rank3Passive: {
      thName: 'จักรพรรดิพายุคลั่ง (Tempest Ascension)',
      enName: 'Tempest Ascension',
      thDesc: 'ฟาดอัสนี +32 HP คงที่, +18% ดาเมจ, +15% XP และคืน +18 MP ทุกรอบ',
      enDesc: '+32 flat lightning HP, +18% DMG, +15% XP, and +18 MP restored',
      effect: { flatDmg: 32, dmgMult: 0.18, xpMult: 0.15, manaRegen: 18 },
    },
    rank3Active: {
      thName: 'ทัณฑ์อัสนีเก้าสวรรค์ (Nine-Heaven Thunderfall)',
      enName: 'Nine-Heaven Thunderfall',
      thDesc: 'มหาเวทย์สายฟ้า: ฟาด 9 ระลอก +95 HP คงที่, +55% ดาเมจ, +40% XP และ +25 MP',
      enDesc: 'Ascended Storm: 9-strike +95 flat HP, +55% DMG, +40% XP, and +25 MP',
      manaCost: 68,
      icon: 'zap',
      effect: { flatDmg: 95, dmgMult: 0.55, xpMult: 0.4, manaRegen: 25 },
    },
  },

  alchemist: {
    rank2Passive: {
      thName: 'สกัดศิลาอาถรรพ์ (Philosopher Catalyst)',
      enName: 'Philosopher Catalyst',
      thDesc: 'เพิ่ม +15% XP, +22% Shards และ +25% โอกาสสกัดหินรูนพิเศษหลังจบรอบ',
      enDesc: '+15% XP, +22% Shards, and +25% chance to transmute an extra Rune Stone',
      effect: { xpMult: 0.15, shardMult: 0.22, bonusRuneChance: 0.25 },
    },
    rank2Active: {
      thName: 'น้ำยาเร่งปฏิกิริยา (Elixir Overdrive)',
      enName: 'Elixir Overdrive',
      thDesc: 'เร่งทุกค่าพลังพร้อมกัน: +38% XP, +38% ดาเมจ และ +45% Shards',
      enDesc: 'Triple-boost synthesis: +38% XP, +38% DMG, and +45% Shards',
      manaCost: 48,
      icon: 'flask-conical',
      effect: { xpMult: 0.38, dmgMult: 0.38, shardMult: 0.45 },
    },
    rank3Passive: {
      thName: 'มหาปรัชญาแปรธาตุ (Magnum Opus)',
      enName: 'Magnum Opus',
      thDesc: 'เพิ่ม +22% XP, +20% ดาเมจ, +30% Shards และ +40% โอกาสรับหินรูนเสริม',
      enDesc: '+22% XP, +20% DMG, +30% Shards, and +40% bonus Rune Stone chance',
      effect: { xpMult: 0.22, dmgMult: 0.2, shardMult: 0.3, bonusRuneChance: 0.4 },
    },
    rank3Active: {
      thName: 'ศิลาอาถรรพ์สัมบูรณ์ (Philosopher Nova)',
      enName: 'Philosopher Nova',
      thDesc: 'มหาเวทย์แปรธาตุ: +68% XP, +60% ดาเมจ, +90% Shards และ +70% โอกาสดรอปหินรูน',
      enDesc: 'Ascended Alchemy: +68% XP, +60% DMG, +90% Shards, and 70% extra Rune Stone',
      manaCost: 78,
      icon: 'flask-conical',
      effect: { xpMult: 0.68, dmgMult: 0.6, shardMult: 0.9, bonusRuneChance: 0.7 },
    },
  },

  summoner: {
    rank2Passive: {
      thName: 'พันธะอสูรพิทักษ์ (Spirit Bond)',
      enName: 'Spirit Bond',
      thDesc: 'อสูรช่วยโจมตีเสริม +22 HP คงที่, +12% XP และเก็บ +8 Shards ทุกรอบ',
      enDesc: 'Familiars deal +22 flat HP, +12% XP, and gather +8 flat Shards every session',
      effect: { flatDmg: 22, xpMult: 0.12, flatShards: 8 },
    },
    rank2Active: {
      thName: 'ฝูงอสูรจู่โจม (Spectral Stampede)',
      enName: 'Spectral Stampede',
      thDesc: 'อัญเชิญฝูงอสูรเวทย์ +55 HP คงที่, +28% XP และ +14 Shards คงที่',
      enDesc: 'Summon a spirit pack: +55 flat HP, +28% XP, and +14 flat Shards',
      manaCost: 48,
      icon: 'sparkles',
      effect: { flatDmg: 55, xpMult: 0.28, flatShards: 14 },
    },
    rank3Passive: {
      thName: 'ราชันย์แห่งกองทัพอสูร (Astral Sovereign Pact)',
      enName: 'Astral Sovereign Pact',
      thDesc: 'กองทัพอสูรโจมตีเสริม +38 HP คงที่, +20% XP และ +16 Shards ทุกรอบ',
      enDesc: 'Astral legion adds +38 flat HP, +20% XP, and +16 flat Shards every session',
      effect: { flatDmg: 38, xpMult: 0.2, flatShards: 16 },
    },
    rank3Active: {
      thName: 'อัญเชิญเทพอสูรบรรพกาล (Primordial Avatar)',
      enName: 'Primordial Avatar',
      thDesc: 'มหาเวทย์อัญเชิญ: เทพอสูรฟาด +115 HP คงที่, +55% XP และ +28 Shards คงที่',
      enDesc: 'Ascended Summon: Primordial Avatar deals +115 flat HP, +55% XP, +28 flat Shards',
      manaCost: 78,
      icon: 'crown',
      effect: { flatDmg: 115, xpMult: 0.55, flatShards: 28 },
    },
  },

  bloodmage: {
    rank2Passive: {
      thName: 'สูบวิญญาณโลหิต (Crimson Siphon)',
      enName: 'Crimson Siphon',
      thDesc: 'เพิ่ม +20% ดาเมจต่อบอส, +14 HP คงที่ และสูบคืน +12 MP ทุกรอบ',
      enDesc: '+20% Boss DMG, +14 flat crimson HP, and siphon +12 MP every session',
      effect: { bossDmgMult: 0.2, flatDmg: 14, manaRegen: 12 },
    },
    rank2Active: {
      thName: 'หอกโลหิตทะลวง (Sanguine Spear)',
      enName: 'Sanguine Spear',
      thDesc: 'พุ่งหอกโลหิต +50% ดาเมจ, +38 HP คงที่ และสูบคืน +16 MP',
      enDesc: '+50% DMG, +38 flat crimson HP, and siphon +16 MP',
      manaCost: 48,
      icon: 'flame',
      effect: { dmgMult: 0.5, flatDmg: 38, manaRegen: 16 },
    },
    rank3Passive: {
      thName: 'พันธสัญญาโลหิตนิรันดร์ (Immortal Crimson Pact)',
      enName: 'Immortal Crimson Pact',
      thDesc: 'เพิ่ม +24% ดาเมจ, +12% คริติคอล, +25 HP คงที่ และฟื้น +18 MP ทุกรอบ',
      enDesc: '+24% DMG, +12% Crit, +25 flat HP, and +18 MP restored every session',
      effect: { dmgMult: 0.24, critBonus: 0.12, flatDmg: 25, manaRegen: 18 },
    },
    rank3Active: {
      thName: 'จันทราโลหิตกลืนวิญญาณ (Blood Moon Eclipse)',
      enName: 'Blood Moon Eclipse',
      thDesc: 'มหาเวทย์โลหิต: การันตีคริติคอล x2.15, +75 HP คงที่ และดูดคืน +32 MP',
      enDesc: 'Ascended Blood Magic: Guaranteed x2.15 Crit, +75 flat HP, and siphon +32 MP',
      manaCost: 76,
      icon: 'moon',
      effect: { guaranteedCrit: true, critMult: 2.15, flatDmg: 75, manaRegen: 32 },
    },
  },

  paladin_sage: {
    rank2Passive: {
      thName: 'คำสาบานแห่งแสง (Oath of Radiance)',
      enName: 'Oath of Radiance',
      thDesc: 'เพิ่มดาเมจปราบบอส +22% และรับโบนัส +14% XP ทุกการโฟกัส',
      enDesc: '+22% Boss/Mini-Boss DMG and +14% XP on every focus session',
      effect: { bossDmgMult: 0.22, xpMult: 0.14 },
    },
    rank2Active: {
      thName: 'ดาบแสงพิพากษา (Radiant Smite)',
      enName: 'Radiant Smite',
      thDesc: 'ฟาดฟันด้วยแสงศักดิ์สิทธิ์ +45% ดาเมจ, +30 HP คงที่ และ +35% XP',
      enDesc: 'Holy strike: +45% DMG, +30 flat radiant HP, and +35% XP',
      manaCost: 48,
      icon: 'shield',
      effect: { dmgMult: 0.45, flatDmg: 30, xpMult: 0.35 },
    },
    rank3Passive: {
      thName: 'ปราการศักดิ์สิทธิ์นิรันดร์ (Aegis of the Dawn)',
      enName: 'Aegis of the Dawn',
      thDesc: 'เพิ่ม +20% ดาเมจ, +25% ดาเมจบอส, +20% XP และ +15 MP ฟื้นฟูทุกรอบ',
      enDesc: '+20% DMG, +25% Boss DMG, +20% XP, and +15 MP restored every session',
      effect: { dmgMult: 0.2, bossDmgMult: 0.25, xpMult: 0.2, manaRegen: 15 },
    },
    rank3Active: {
      thName: 'แสงพิพากษาแห่งสวรรค์ (Celestial Judgment)',
      enName: 'Celestial Judgment',
      thDesc: 'มหาเวทย์ศักดิ์สิทธิ์: +70% ดาเมจ, +75 HP คงที่, +65% XP และฟื้น +25 MP',
      enDesc: 'Ascended Holy Magic: +70% DMG, +75 flat HP, +65% XP, and +25 MP',
      manaCost: 78,
      icon: 'sun',
      effect: { dmgMult: 0.7, flatDmg: 75, xpMult: 0.65, manaRegen: 25 },
    },
  },

  illusionist: {
    rank2Passive: {
      thName: 'เงาสะท้อนคู่ขนาน (Mirror Phantasm)',
      enName: 'Mirror Phantasm',
      thDesc: 'เพิ่ม +14% คริติคอล และ +14% XP จากภาพลวงตาช่วยร่ายเวทย์',
      enDesc: '+14% Crit Chance and +14% XP from mirroring arcane illusions',
      effect: { critBonus: 0.14, xpMult: 0.14 },
    },
    rank2Active: {
      thName: 'พันร่างมายา (Thousand Mirrors)',
      enName: 'Thousand Mirrors',
      thDesc: 'การันตีคริติคอล x1.85 พร้อมเพิ่ม +32% XP และ +20% Shards',
      enDesc: 'Guaranteed x1.85 Crit with +32% XP and +20% Shards',
      manaCost: 48,
      icon: 'sparkles',
      effect: { guaranteedCrit: true, critMult: 1.85, xpMult: 0.32, shardMult: 0.2 },
    },
    rank3Passive: {
      thName: 'ราชันย์แห่งมิติกระจก (Sovereign of Mirage)',
      enName: 'Sovereign of Mirage',
      thDesc: 'เพิ่ม +20% คริติคอล, +22% XP และ +20% Shards ถาวรทุกรอบ',
      enDesc: '+20% Crit Chance, +22% XP, and +20% Shards permanently',
      effect: { critBonus: 0.2, xpMult: 0.22, shardMult: 0.2 },
    },
    rank3Active: {
      thName: 'เขาวงกตมายานิรันดร์ (Grand Kaleidoscope)',
      enName: 'Grand Kaleidoscope',
      thDesc: 'มหาเวทย์มายา: การันตีคริติคอล x2.45 พร้อม +60% XP และ +50% Shards',
      enDesc: 'Ascended Illusion: Guaranteed x2.45 Crit with +60% XP and +50% Shards',
      manaCost: 78,
      icon: 'sparkles',
      effect: { guaranteedCrit: true, critMult: 2.45, xpMult: 0.6, shardMult: 0.5 },
    },
  },

  necromancer: {
    rank2Passive: {
      thName: 'เก็บเกี่ยววิญญาณ (Soul Harvest)',
      enName: 'Soul Harvest',
      thDesc: 'ดูดพลังวิญญาณ +18 HP คงที่, +20% Shards และคืน +12 MP ทุกรอบ',
      enDesc: '+18 flat soul HP, +20% Shards, and +12 MP harvested every session',
      effect: { flatDmg: 18, shardMult: 0.2, manaRegen: 12 },
    },
    rank2Active: {
      thName: 'เคียววิญญาณสะบั้น (Wraith Scythe)',
      enName: 'Wraith Scythe',
      thDesc: 'ฟันวิญญาณ +48 HP คงที่, +65% Shards และฟื้น +18 MP',
      enDesc: '+48 flat soul HP, +65% Shards, and +18 MP restored',
      manaCost: 48,
      icon: 'moon',
      effect: { flatDmg: 48, shardMult: 0.65, manaRegen: 18 },
    },
    rank3Passive: {
      thName: 'บัลลังก์แห่งความตาย (Lich Monarch)',
      enName: 'Lich Monarch',
      thDesc: 'เพิ่ม +35 HP คงที่, +30% Shards, +18% ดาเมจ และ +25% โอกาสดรอปหินรูน',
      enDesc: '+35 flat soul HP, +30% Shards, +18% DMG, and +25% bonus Rune Stone chance',
      effect: { flatDmg: 35, shardMult: 0.3, dmgMult: 0.18, bonusRuneChance: 0.25 },
    },
    rank3Active: {
      thName: 'พิพากษาแห่งยมโลก (Underworld Requiem)',
      enName: 'Underworld Requiem',
      thDesc: 'มหาเวทย์มรณะ: +105 HP คงที่, +125% Shards, +35 MP และ +50% โอกาสดรอปหินรูน',
      enDesc: 'Ascended Necromancy: +105 flat HP, +125% Shards, +35 MP, and 50% extra Rune Stone',
      manaCost: 78,
      icon: 'castle',
      effect: { flatDmg: 105, shardMult: 1.25, manaRegen: 35, bonusRuneChance: 0.5 },
    },
  },

  astromancer: {
    rank2Passive: {
      thName: 'แรงดึงดูดดาราจักร (Orbital Resonance)',
      enName: 'Orbital Resonance',
      thDesc: 'เพิ่ม +15% XP, +15% ดาเมจ และฟื้นฟู +14 MP ทุกรอบโฟกัส',
      enDesc: '+15% XP, +15% DMG, and +14 MP restored every session',
      effect: { xpMult: 0.15, dmgMult: 0.15, manaRegen: 14 },
    },
    rank2Active: {
      thName: 'ฝนดาวตกดารา (Starfall Cascade)',
      enName: 'Starfall Cascade',
      thDesc: 'เรียกฝนดาวตก +45 HP คงที่, +35% XP และ +30% Shards',
      enDesc: 'Meteor shower: +45 flat cosmic HP, +35% XP, and +30% Shards',
      manaCost: 50,
      icon: 'sparkles',
      effect: { flatDmg: 45, xpMult: 0.35, shardMult: 0.3 },
    },
    rank3Passive: {
      thName: 'ห้วงจักรวาลนิรันดร์ (Cosmic Crown)',
      enName: 'Cosmic Crown',
      thDesc: 'เพิ่ม +22% XP, +20% ดาเมจ, +20% Shards และคืน +20 MP ทุกรอบ',
      enDesc: '+22% XP, +20% DMG, +20% Shards, and +20 MP restored every session',
      effect: { xpMult: 0.22, dmgMult: 0.2, shardMult: 0.2, manaRegen: 20 },
    },
    rank3Active: {
      thName: 'บิ๊กแบงดาราจักร (Galactic Supernova)',
      enName: 'Galactic Supernova',
      thDesc: 'มหาเวทย์ดารา: +95 HP คงที่, +70% XP, +60% Shards และ +35 MP',
      enDesc: 'Ascended Starlight: +95 flat cosmic HP, +70% XP, +60% Shards, and +35 MP',
      manaCost: 82,
      icon: 'sparkles',
      effect: { flatDmg: 95, xpMult: 0.7, shardMult: 0.6, manaRegen: 35 },
    },
  },

  druid: {
    rank2Passive: {
      thName: 'รากแก้วแห่งพงไพร (Elder Root)',
      enName: 'Elder Root',
      thDesc: 'เพิ่ม +15% ดาเมจ, +14% XP และฟื้นฟู +14 MP จากพลังธรรมชาติ',
      enDesc: '+15% DMG, +14% XP, and +14 MP renewed from nature',
      effect: { dmgMult: 0.15, xpMult: 0.14, manaRegen: 14 },
    },
    rank2Active: {
      thName: 'เถาวัลย์พฤกษารัดตรึง (Verdant Wrath)',
      enName: 'Verdant Wrath',
      thDesc: 'ปลุกเถาวัลย์ +48% ดาเมจ, +30% XP และฟื้นคืน +20 MP',
      enDesc: '+48% DMG, +30% XP, and +20 MP restored from the grove',
      manaCost: 46,
      icon: 'trees',
      effect: { dmgMult: 0.48, xpMult: 0.3, manaRegen: 20 },
    },
    rank3Passive: {
      thName: 'จิตวิญญาณพฤกษาโลก (Worldtree Heart)',
      enName: 'Worldtree Heart',
      thDesc: 'เพิ่ม +22% ดาเมจ, +22% XP, +15% Shards และคืน +22 MP ทุกรอบ',
      enDesc: '+22% DMG, +22% XP, +15% Shards, and +22 MP restored every session',
      effect: { dmgMult: 0.22, xpMult: 0.22, shardMult: 0.15, manaRegen: 22 },
    },
    rank3Active: {
      thName: 'พฤกษาโลกาภิวัตน์ (Yggdrasil Bloom)',
      enName: 'Yggdrasil Bloom',
      thDesc: 'มหาเวทย์พงไพร: +85% ดาเมจ, +60% XP, ฟื้น +45 MP และ +35% โอกาสดรอปหินรูน',
      enDesc: 'Ascended Nature: +85% DMG, +60% XP, +45 MP restored, +35% extra Rune Stone',
      manaCost: 76,
      icon: 'trees',
      effect: { dmgMult: 0.85, xpMult: 0.6, manaRegen: 45, bonusRuneChance: 0.35 },
    },
  },

  geomancer: {
    rank2Passive: {
      thName: 'แกนศิลาแกร่ง (Tectonic Core)',
      enName: 'Tectonic Core',
      thDesc: 'บดขยี้ศัตรู +25 HP คงที่ และเพิ่มดาเมจต่อบอส +18% ทุกรอบ',
      enDesc: '+25 flat seismic HP and +18% Boss DMG every session',
      effect: { flatDmg: 25, bossDmgMult: 0.18 },
    },
    rank2Active: {
      thName: 'แผ่นดินแยกพิภพ (Tectonic Quake)',
      enName: 'Tectonic Quake',
      thDesc: 'ถล่มปฐพี +62 HP คงที่, +38% ดาเมจ และ +25% โอกาสดรอปหินรูน',
      enDesc: '+62 flat seismic HP, +38% DMG, and +25% bonus Rune Stone chance',
      manaCost: 50,
      icon: 'mountain',
      effect: { flatDmg: 62, dmgMult: 0.38, bonusRuneChance: 0.25 },
    },
    rank3Passive: {
      thName: 'ยักษ์ศิลาบรรพกาล (Titan Monolith)',
      enName: 'Titan Monolith',
      thDesc: 'เพิ่ม +45 HP คงที่, +24% ดาเมจต่อบอส และ +30% โอกาสดรอปหินรูนทุกรอบ',
      enDesc: '+45 flat seismic HP, +24% Boss DMG, and +30% extra Rune Stone chance',
      effect: { flatDmg: 45, bossDmgMult: 0.24, bonusRuneChance: 0.3 },
    },
    rank3Active: {
      thName: 'อุกกาบาตถล่มปฐพี (Continental Impact)',
      enName: 'Continental Impact',
      thDesc: 'มหาเวทย์ปฐพี: ถล่ม +125 HP คงที่, +65% ดาเมจ และ +60% โอกาสดรอปหินรูน',
      enDesc: 'Ascended Earth: Massive +125 flat HP, +65% DMG, and 60% extra Rune Stone',
      manaCost: 80,
      icon: 'mountain',
      effect: { flatDmg: 125, dmgMult: 0.65, bonusRuneChance: 0.6 },
    },
  },

  hydromancer: {
    rank2Passive: {
      thName: 'น้ำพุเวทมนตร์ไม่เหือดแห้ง (Endless Spring)',
      enName: 'Endless Spring',
      thDesc: 'เพิ่ม +16% XP, +12% ดาเมจ และฟื้นฟู +16 MP ทุกรอบ (ร่ายเวทย์ได้แทบทุกรอบ)',
      enDesc: '+16% XP, +12% DMG, and +16 MP restored every session',
      effect: { xpMult: 0.16, dmgMult: 0.12, manaRegen: 16 },
    },
    rank2Active: {
      thName: 'น้ำวนสมุทรคลั่ง (Maelstrom Vortex)',
      enName: 'Maelstrom Vortex',
      thDesc: 'ซัดคลื่นน้ำวน +42% ดาเมจ, +38% XP และคืน +24 MP',
      enDesc: '+42% DMG, +38% XP, and +24 MP restored',
      manaCost: 44,
      icon: 'droplets',
      effect: { dmgMult: 0.42, xpMult: 0.38, manaRegen: 24 },
    },
    rank3Passive: {
      thName: 'เจ้าแห่งมหาสมุทร (Leviathan Flow)',
      enName: 'Leviathan Flow',
      thDesc: 'เพิ่ม +22% XP, +20% ดาเมจ และคืน +26 MP ทุกรอบโฟกัส',
      enDesc: '+22% XP, +20% DMG, and +26 MP restored every session',
      effect: { xpMult: 0.22, dmgMult: 0.2, manaRegen: 26 },
    },
    rank3Active: {
      thName: 'มหาสึนามิกลืนฟ้า (Abyssal Leviathan)',
      enName: 'Abyssal Leviathan',
      thDesc: 'มหาเวทย์วารี: +72% ดาเมจ, +72% XP และฟื้นคืน +50 MP เต็มเปี่ยม',
      enDesc: 'Ascended Water: +72% DMG, +72% XP, and +50 MP restored',
      manaCost: 70,
      icon: 'waves',
      effect: { dmgMult: 0.72, xpMult: 0.72, manaRegen: 50 },
    },
  },

  spellblade: {
    rank2Passive: {
      thName: 'คมดาบผ่าอาคม (Arcane Edge)',
      enName: 'Arcane Edge',
      thDesc: 'เพิ่ม +14% คริติคอล, +15% ดาเมจ และฟันเสริม +16 HP ทุกรอบ',
      enDesc: '+14% Crit Chance, +15% DMG, and +16 flat blade HP every session',
      effect: { critBonus: 0.14, dmgMult: 0.15, flatDmg: 16 },
    },
    rank2Active: {
      thName: 'เพลงดาบห้าแฉก (Astral Cross Slash)',
      enName: 'Astral Cross Slash',
      thDesc: 'การันตีคริติคอล x2.0 พร้อมฟันทะลวงเสริม +32 HP',
      enDesc: 'Guaranteed x2.0 Crit plus +32 flat arcane slash HP',
      manaCost: 48,
      icon: 'swords',
      effect: { guaranteedCrit: true, critMult: 2.0, flatDmg: 32 },
    },
    rank3Passive: {
      thName: 'ราชันย์ดาบเวทย์ (Grand Blade Sovereign)',
      enName: 'Grand Blade Sovereign',
      thDesc: 'เพิ่ม +20% คริติคอล, +22% ดาเมจ และฟันเสริม +30 HP ทุกรอบ',
      enDesc: '+20% Crit Chance, +22% DMG, and +30 flat slash HP every session',
      effect: { critBonus: 0.2, dmgMult: 0.22, flatDmg: 30 },
    },
    rank3Active: {
      thName: 'ดาบดาราผ่ามิติ (Omnislash Eclipse)',
      enName: 'Omnislash Eclipse',
      thDesc: 'มหาเวทย์ดาบ: การันตีคริติคอลสุดแรง x2.75 พร้อมฟันปิดฉาก +68 HP!',
      enDesc: 'Ascended Blade: Guaranteed x2.75 Crit plus +68 flat finisher HP!',
      manaCost: 80,
      icon: 'swords',
      effect: { guaranteedCrit: true, critMult: 2.75, flatDmg: 68 },
    },
  },

  arcanebard: {
    rank2Passive: {
      thName: 'ทำนองปลุกใจนิรันดร์ (Inspiring Encore)',
      enName: 'Inspiring Encore',
      thDesc: 'เพิ่ม +16% XP, +20% Shards และคืน +12 MP จากเสียงดนตรีเวทย์',
      enDesc: '+16% XP, +20% Shards, and +12 MP restored from arcane melody',
      effect: { xpMult: 0.16, shardMult: 0.2, manaRegen: 12 },
    },
    rank2Active: {
      thName: 'บทเพลงแห่งชัยชนะ (Ballad of Triumph)',
      enName: 'Ballad of Triumph',
      thDesc: 'บรรเลงเพิ่ม +42% XP, +45% Shards และโจมตีเสียงก้อง +32 HP',
      enDesc: '+42% XP, +45% Shards, and +32 flat sonic HP',
      manaCost: 46,
      icon: 'music',
      effect: { xpMult: 0.42, shardMult: 0.45, flatDmg: 32 },
    },
    rank3Passive: {
      thName: 'มหาซิมโฟนีไร้ขอบเขต (Maestro\'s Magnum)',
      enName: 'Maestro\'s Magnum',
      thDesc: 'เพิ่ม +24% XP, +30% Shards, +15% ดาเมจ และคืน +18 MP ทุกรอบ',
      enDesc: '+24% XP, +30% Shards, +15% DMG, and +18 MP restored every session',
      effect: { xpMult: 0.24, shardMult: 0.3, dmgMult: 0.15, manaRegen: 18 },
    },
    rank3Active: {
      thName: 'บทเพลงสรรสร้างจักรวาล (Symphony of Creation)',
      enName: 'Symphony of Creation',
      thDesc: 'มหาเวทย์กวี: +75% XP, +85% Shards, +65 HP คงที่ และฟื้น +30 MP',
      enDesc: 'Ascended Symphony: +75% XP, +85% Shards, +65 flat HP, and +30 MP',
      manaCost: 76,
      icon: 'music',
      effect: { xpMult: 0.75, shardMult: 0.85, flatDmg: 65, manaRegen: 30 },
    },
  },

  artificer: {
    rank2Passive: {
      thName: 'กลไกอีเธอร์อัตโนมัติ (Aether Auto-Turret)',
      enName: 'Aether Auto-Turret',
      thDesc: 'ป้อมปืนยิงเสริม +22 HP คงที่, +20% Shards และ +25% โอกาสดรอปหินรูน',
      enDesc: 'Auto-turret adds +22 flat HP, +20% Shards, and +25% extra Rune Stone chance',
      effect: { flatDmg: 22, shardMult: 0.2, bonusRuneChance: 0.25 },
    },
    rank2Active: {
      thName: 'ป้อมปืนเลเซอร์อีเธอร์ (Aether Railgun)',
      enName: 'Aether Railgun',
      thDesc: 'ยิงลำแสงเจาะเกราะ +58 HP คงที่, +38% ดาเมจ และ +50% Shards',
      enDesc: '+58 flat beam HP, +38% DMG, and +50% Shards',
      manaCost: 48,
      icon: 'zap',
      effect: { flatDmg: 58, dmgMult: 0.38, shardMult: 0.5 },
    },
    rank3Passive: {
      thName: 'จักรกลเทวะ (Clockwork Sovereign)',
      enName: 'Clockwork Sovereign',
      thDesc: 'ยิงเสริม +40 HP คงที่, +28% Shards, +18% ดาเมจ และ +45% โอกาสดรอปหินรูน',
      enDesc: '+40 flat HP, +28% Shards, +18% DMG, and +45% bonus Rune Stone chance',
      effect: { flatDmg: 40, shardMult: 0.28, dmgMult: 0.18, bonusRuneChance: 0.45 },
    },
    rank3Active: {
      thName: 'ปืนใหญ่วงโคจรอีเธอร์ (Orbital Aether Cannon)',
      enName: 'Orbital Aether Cannon',
      thDesc: 'มหาเวทย์จักรกล: ยิง +115 HP คงที่, +70% ดาเมจ, +110% Shards และ +75% หินรูน!',
      enDesc: 'Ascended Artifice: +115 flat HP, +70% DMG, +110% Shards, and 75% extra Rune Stone!',
      manaCost: 80,
      icon: 'rocket',
      effect: { flatDmg: 115, dmgMult: 0.7, shardMult: 1.1, bonusRuneChance: 0.75 },
    },
  },

  dragonmage: {
    rank2Passive: {
      thName: 'เกล็ดมังกรบรรพกาล (Elder Dragonscale)',
      enName: 'Elder Dragonscale',
      thDesc: 'เพิ่ม +20% ดาเมจต่อบอส, +15% XP และพ่นไฟเสริม +22 HP ทุกรอบ',
      enDesc: '+20% Boss DMG, +15% XP, and +22 flat dragonfire HP every session',
      effect: { bossDmgMult: 0.2, xpMult: 0.15, flatDmg: 22 },
    },
    rank2Active: {
      thName: 'ลมหายใจมังกรเพลิง (Wyrmfire Breath)',
      enName: 'Wyrmfire Breath',
      thDesc: 'พ่นเพลิงมังกร +52% ดาเมจ, +55 HP คงที่ และ +28% XP',
      enDesc: '+52% DMG, +55 flat dragonfire HP, and +28% XP',
      manaCost: 52,
      icon: 'flame',
      effect: { dmgMult: 0.52, flatDmg: 55, xpMult: 0.28 },
    },
    rank3Passive: {
      thName: 'ราชันย์มังกรนิรันดร์ (Dragon Emperor\'s Might)',
      enName: 'Dragon Emperor\'s Might',
      thDesc: 'เพิ่ม +25% ดาเมจ, +20% XP, +12% คริติคอล และ +42 HP คงที่ทุกรอบ',
      enDesc: '+25% DMG, +20% XP, +12% Crit, and +42 flat dragonfire HP every session',
      effect: { dmgMult: 0.25, xpMult: 0.2, critBonus: 0.12, flatDmg: 42 },
    },
    rank3Active: {
      thName: 'เพลิงพิพากษาจักรพรรดิมังกร (Draconic Apocalypse)',
      enName: 'Draconic Apocalypse',
      thDesc: 'มหาเวทย์มังกร: การันตีคริติคอล x2.35, +120 HP คงที่, +50% XP และ +50% หินรูน!',
      enDesc: 'Ascended Dragonfire: Guaranteed x2.35 Crit, +120 flat HP, +50% XP, 50% extra Rune Stone!',
      manaCost: 84,
      icon: 'crown',
      effect: { guaranteedCrit: true, critMult: 2.35, flatDmg: 120, xpMult: 0.5, bonusRuneChance: 0.5 },
    },
  },
};

export function getClassRankSkills(classId: MageClassId): ClassRankSkillSet {
  return CLASS_RANK_SKILLS[classId];
}

export function getRankPassiveLabel(skill: RankPassiveSkillDef, lang: AppLanguage): { name: string; desc: string } {
  return lang === 'en'
    ? { name: skill.enName, desc: skill.enDesc }
    : { name: skill.thName, desc: skill.thDesc };
}

export function getRankActiveLabel(skill: RankActiveSkillDef, lang: AppLanguage): { name: string; desc: string } {
  return lang === 'en'
    ? { name: skill.enName, desc: skill.enDesc }
    : { name: skill.thName, desc: skill.thDesc };
}
