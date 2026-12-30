import type { GameState, NeutralKeystoneId, NeutralSkillNodeDef, NeutralSpellId } from '../types/game';

/**
 * Complete 32-Node Neutral Magic Skill Tree:
 * - 1 Root (`aether_spark`)
 * - 9 Destruction Branch (including 3 signature spells)
 * - 8 Aegis & Sustain Branch (including 3 signature spells)
 * - 8 Tactician & Focus Branch (including 3 signature spells)
 * - 3 Cross-Branch Synergy Bridges
 * - 3 Mutually Exclusive Apex Keystones
 */
export const NEUTRAL_SKILL_TREE: NeutralSkillNodeDef[] = [
  // =========================================================================
  // ROOT (1)
  // =========================================================================
  {
    id: 'aether_spark',
    branch: 'root',
    type: 'passive',
    maxRank: 3,
    requires: [],
    gridPos: { col: 1, row: 0 },
    icon: 'sparkles',
    emoji: '✨',
    accent: '#38bdf8',
    thName: 'ประกายอีเธอร์บริสุทธิ์',
    enName: 'Aether Spark',
    thDesc: 'จุดประกายแหล่งมานาไร้ธาตุ: เพิ่ม Max MP +5% ต่อขั้น (+5%/10%/15%) และเปิดเส้นทางสู่มหาเวทย์กลางทั้ง 3 กิ่ง',
    enDesc: 'Ignite pure aether reserves: +5% Max MP per rank (+5%/10%/15%) and unlocks all 3 Neutral Magic branches.',
    thShortEffect: '+5%/10%/15% Max MP',
    enShortEffect: '+5%/10%/15% Max MP',
  },

  // =========================================================================
  // BRANCH 1 — DESTRUCTION (9) [col: 0]
  // =========================================================================
  {
    id: 'neutral_bolt',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 18,
    cooldown: 0,
    requires: ['aether_spark'],
    gridPos: { col: 0, row: 1 },
    icon: 'zap',
    emoji: '💠',
    accent: '#fb923c',
    thName: 'ศรเวทย์อาร์เคน',
    enName: 'Arcane Missile Barrage',
    thDesc: 'ยิงลำแสงอาร์เคนไร้ธาตุ (18 MP): +26% ดาเมจ และ +14 ดาเมจคงที่ ทุกอาชีพใช้ได้',
    enDesc: 'Fires an arcane beam (18 MP): +26% DMG & +14 flat DMG. Usable by all classes.',
    thShortEffect: '+26% DMG · 18 MP',
    enShortEffect: '+26% DMG · 18 MP',
  },
  {
    id: 'neutral_nova',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 32,
    cooldown: 1,
    requires: ['neutral_bolt'],
    gridPos: { col: 0, row: 2 },
    icon: 'flame',
    emoji: '🌌',
    accent: '#fb923c',
    thName: 'คลื่นระเบิดอีเธอร์',
    enName: 'Aether Nova Pulse',
    thDesc: 'ปล่อยคลื่นกระแทกไร้ธาตุ (32 MP): +36% ดาเมจ และ +16% โอกาสคริติคอล',
    enDesc: 'Unleashes an aether shockwave (32 MP): +36% DMG & +16% Crit chance.',
    thShortEffect: '+36% DMG · +16% Crit',
    enShortEffect: '+36% DMG · +16% Crit',
  },
  {
    id: 'spell_piercing',
    branch: 'destruction',
    type: 'passive',
    maxRank: 3,
    requires: ['neutral_nova'],
    gridPos: { col: 0, row: 3 },
    icon: 'swords',
    emoji: '🗡️',
    accent: '#fb923c',
    thName: 'เจาะเกราะเวทย์มนตร์',
    enName: 'Spell Piercing',
    thDesc: 'เวทย์มนตร์ทะลุเกราะศัตรู: เพิ่มเจาะเกราะเวทย์ +6% ต่อขั้น (+6%/12%/18%)',
    enDesc: 'Arcane strikes bypass enemy defense: +6% magic penetration per rank (+6%/12%/18%).',
    thShortEffect: '+6%/12%/18% เจาะเกราะ',
    enShortEffect: '+6%/12%/18% Magic Pen',
  },
  {
    id: 'spell_shatter',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 26,
    cooldown: 2,
    requires: ['spell_piercing'],
    gridPos: { col: 0, row: 4 },
    icon: 'zap',
    emoji: '💥',
    accent: '#f97316',
    isSignature: true,
    thName: 'ลำแสงสลายโล่เวทย์',
    enName: 'Spell Shatter',
    thDesc: 'สกิลว้าว (26 MP): ยิงลำแสงทำลายโล่/บัฟป้องกันของศัตรู หากทำลายสำเร็จจะสร้างดาเมจสลายโล่ +100% และคืน 40% MP ทันที!',
    enDesc: 'Signature (26 MP): Strips enemy shields & defensive buffs. If stripped, deals +100% shatter bonus DMG & refunds 40% MP!',
    thShortEffect: 'สลายโล่ +100% DMG · คืน 40% MP',
    enShortEffect: 'Strip Shield +100% DMG · 40% MP Refund',
  },
  {
    id: 'neutral_starfall',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 48,
    cooldown: 2,
    requires: ['spell_shatter'],
    gridPos: { col: 0, row: 5 },
    icon: 'star',
    emoji: '🌠',
    accent: '#fb923c',
    thName: 'ฝนดาราไร้ธาตุ',
    enName: 'Starfall Singularity',
    thDesc: 'อัญเชิญฝนดาราไร้ธาตุ (48 MP): +50% ดาเมจ, +26 คงที่ และ +12% XP',
    enDesc: 'Calls down starfall meteors (48 MP): +50% DMG, +26 flat DMG & +12% XP.',
    thShortEffect: '+50% DMG · +12% XP',
    enShortEffect: '+50% DMG · +12% XP',
  },
  {
    id: 'comet_barrage',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 32,
    cooldown: 2,
    requires: ['neutral_starfall'],
    gridPos: { col: 0, row: 6 },
    icon: 'sparkles',
    emoji: '☄️',
    accent: '#f97316',
    isSignature: true,
    thName: 'ฝนดาวหางถล่มฟ้า',
    enName: 'Comet Barrage',
    thDesc: 'สกิลว้าว (32 MP): เรียกดาวหางตกรัว 3–6 ลูก (ขั้นต่ำ 4 ลูกเมื่อจัดปาร์ตี้ครบ 3 คน) แต่ละลูกคำนวณคริติคอลแยกอิสระ!',
    enDesc: 'Signature (32 MP): Calls 3–6 multi-hit falling comets (min 4 hits with a 3-hero party), each with independent Crit rolls!',
    thShortEffect: '3–6 ฮิตดาวหาง · คริแยกลูก',
    enShortEffect: '3–6 Comets · Independent Crits',
  },
  {
    id: 'neutral_prism',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 58,
    cooldown: 3,
    requires: ['comet_barrage'],
    gridPos: { col: 0, row: 7 },
    icon: 'sun',
    emoji: '🌈',
    accent: '#fb923c',
    thName: 'เสาแสงปริซึมไร้ธาตุ',
    enName: 'Prismatic Pillar Ray',
    thDesc: 'ปลดปล่อยเสาแสงปริซึมเจ็ดสี (58 MP): +62% ดาเมจ, +34 คงที่, +15% คริ และ +14% XP',
    enDesc: 'Unleashes a piercing prismatic pillar (58 MP): +62% DMG, +34 flat, +15% Crit & +14% XP.',
    thShortEffect: '+62% DMG · +15% Crit',
    enShortEffect: '+62% DMG · +15% Crit',
  },
  {
    id: 'neutral_eclipse',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 70,
    cooldown: 3,
    requires: ['neutral_prism'],
    gridPos: { col: 0, row: 8 },
    icon: 'infinity',
    emoji: '🌑',
    accent: '#fb923c',
    thName: 'หลุมดำสุริยคราสมิติ',
    enName: 'Void Eclipse Cataclysm',
    thDesc: 'เปิดหลุมดำสุริยคราสกลืนมิติ (70 MP): +78% ดาเมจ, +45 คงที่, +20% คริ และ +20% XP',
    enDesc: 'Opens a dimensional void eclipse (70 MP): +78% DMG, +45 flat, +20% Crit & +20% XP.',
    thShortEffect: '+78% DMG · +20% XP',
    enShortEffect: '+78% DMG · +20% XP',
  },
  {
    id: 'supernova_singularity',
    branch: 'destruction',
    type: 'active',
    maxRank: 1,
    mpCost: 55,
    cooldown: 4,
    requires: ['neutral_eclipse'],
    gridPos: { col: 0, row: 9 },
    icon: 'sun',
    emoji: '🌟',
    accent: '#fbbf24',
    isSignature: true,
    thName: 'ซูเปอร์โนวาเอกฐาน',
    enName: 'Supernova Singularity',
    thDesc: 'อัลติเมททำลายล้าง (55 MP): ระเบิดแสงขาวทองเต็มฉาก ดาเมจเจาะเกราะ 340% และโบนัสปลิดชีพ +50% เมื่อศัตรู HP < 30%!',
    enDesc: 'Destruction Ultimate (55 MP): Full-stage white-gold flash burst, 340% armor-piercing DMG, +50% execute bonus when enemy HP < 30%!',
    thShortEffect: '340% เจาะเกราะ · +50% ปลิดชีพ',
    enShortEffect: '340% Armor-Pierce · +50% Execute',
  },

  // =========================================================================
  // BRANCH 2 — AEGIS & SUSTAIN (8) [col: 1]
  // =========================================================================
  {
    id: 'aether_mend',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 16,
    cooldown: 1,
    requires: ['aether_spark'],
    gridPos: { col: 1, row: 1 },
    icon: 'heart',
    emoji: '💚',
    accent: '#34d399',
    thName: 'ฟื้นฟูอีเธอร์',
    enName: 'Aether Mend',
    thDesc: 'ร่ายแสงเยียวยา (16 MP): ฟื้นฟู HP 20% ของ Max HP ทันที (AI ร่ายอัตโนมัติเมื่อ HP ต่ำ)',
    enDesc: 'Channels healing aether (16 MP): Restores 20% Max HP immediately (AI auto-casts at low HP).',
    thShortEffect: 'ฮีล 20% HP · 16 MP',
    enShortEffect: 'Heal 20% HP · 16 MP',
  },
  {
    id: 'mana_tap',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 0,
    cooldown: 3,
    requires: ['aether_mend'],
    gridPos: { col: 1, row: 2 },
    icon: 'droplets',
    emoji: '💧',
    accent: '#34d399',
    thName: 'ดูดซับมานา',
    enName: 'Mana Tap',
    thDesc: 'ดึงกระแสอีเธอร์รอบตัว (0 MP · คูลดาวน์ 3 เทิร์น): ฟื้นฟู MP 25% ทันทีเมื่อ MP < 30%',
    enDesc: 'Draws ambient aether (0 MP · 3t CD): Restores 25% Max MP automatically when MP < 30%.',
    thShortEffect: '0 MP · ฟื้น 25% MP',
    enShortEffect: '0 MP · Restore 25% MP',
  },
  {
    id: 'aether_flow',
    branch: 'sustain',
    type: 'passive',
    maxRank: 3,
    requires: ['mana_tap'],
    gridPos: { col: 1, row: 3 },
    icon: 'waves',
    emoji: '🌊',
    accent: '#34d399',
    thName: 'สายธารอีเธอร์',
    enName: 'Aether Flow',
    thDesc: 'มานาไหลเวียนไม่ขาดสาย: ฟื้นฟู MP อัตโนมัติ +3% ต่อเทิร์นต่อขั้น (+3%/6%/9%)',
    enDesc: 'Continuous mana circulation: +3% MP regen per turn per rank (+3%/6%/9%).',
    thShortEffect: '+3%/6%/9% MP/เทิร์น',
    enShortEffect: '+3%/6%/9% MP/turn',
  },
  {
    id: 'arcane_barrier',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 20,
    cooldown: 2,
    requires: ['aether_flow'],
    gridPos: { col: 1, row: 4 },
    icon: 'shield',
    emoji: '🛡️',
    accent: '#34d399',
    thName: 'ม่านพลังอาร์เคน',
    enName: 'Arcane Barrier',
    thDesc: 'กางโล่มานา (20 MP): สร้างเกราะ 18% ของ Max HP นาน 2 เทิร์น ป้องกันดาเมจบอส',
    enDesc: 'Raises an arcane ward (20 MP): Grants 18% Max HP shield for 2 turns.',
    thShortEffect: 'โล่ 18% HP · 2 เทิร์น',
    enShortEffect: '18% HP Shield · 2t',
  },
  {
    id: 'soul_mirror',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 28,
    cooldown: 3,
    requires: ['arcane_barrier'],
    gridPos: { col: 1, row: 5 },
    icon: 'shield-check',
    emoji: '🪞',
    accent: '#10b981',
    isSignature: true,
    thName: 'กระจกวิญญาณสะท้อนเวทย์',
    enName: 'Soul Mirror',
    thDesc: 'สกิลว้าว (28 MP): ทำให้การโจมตีครั้งถัดไปของบอสเป็น 0 DMG และแปลง 50% ของดาเมจที่ดูดซับเป็น MP และเกราะให้ปาร์ตี้!',
    enDesc: 'Signature (28 MP): Nullifies boss\'s next attack to 0 DMG and converts 50% of absorbed damage into party MP & Shield!',
    thShortEffect: 'กันตี 0 DMG · แปลงเป็น MP+โล่',
    enShortEffect: 'Nullify Hit · 50% to MP & Shield',
  },
  {
    id: 'aether_sanctuary',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 30,
    cooldown: 4,
    requires: ['soul_mirror'],
    gridPos: { col: 1, row: 6 },
    icon: 'compass',
    emoji: '🔮',
    accent: '#10b981',
    isSignature: true,
    thName: 'วงเวทย์วิหารอีเธอร์',
    enName: 'Aether Sanctuary',
    thDesc: 'สกิลว้าว (30 MP): กางวงเวทย์พื้นสนาม 3 เทิร์น ฟื้น +10% HP และ +10% MP ต่อเทิร์น พร้อมลดดาเมจที่ได้รับ 20%!',
    enDesc: 'Signature (30 MP): 3-turn ground magic circle; party regens +10% HP & +10% MP/turn and takes 20% less DMG!',
    thShortEffect: 'วงเวทย์ 3t · +10% HP/MP · -20% DMG',
    enShortEffect: '3t Circle · +10% HP/MP · -20% DMG',
  },
  {
    id: 'panacea',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 34,
    cooldown: 3,
    requires: ['aether_sanctuary'],
    gridPos: { col: 1, row: 7 },
    icon: 'flask-conical',
    emoji: '🧪',
    accent: '#34d399',
    thName: 'โอสถทิพย์ชำระล้าง',
    enName: 'Panacea',
    thDesc: 'ชำระล้างดีบัฟทั้งหมดและฟื้นฟู HP ปาร์ตี้ +20% (34 MP)',
    enDesc: 'Cleanses all debuffs and heals the party for +20% HP (34 MP).',
    thShortEffect: 'ล้างดีบัฟ + ฮีล 20% HP',
    enShortEffect: 'Cleanse + 20% Party Heal',
  },
  {
    id: 'phoenix_veil',
    branch: 'sustain',
    type: 'active',
    maxRank: 1,
    mpCost: 40,
    cooldown: 5,
    requires: ['panacea'],
    gridPos: { col: 1, row: 8 },
    icon: 'flame',
    emoji: '🔥',
    accent: '#fbbf24',
    isSignature: true,
    thName: 'ม่านปีกฟีนิกซ์อมตะ',
    enName: 'Phoenix Veil',
    thDesc: 'อัลติเมทพิทักษ์ (40 MP): กางออร่าฟื้นคืนชีพอัตโนมัติ (Reraise) นาน 4 เทิร์น หากโดนโจมตีถึงตายจะฟื้นขึ้นทันทีที่ 40% HP พร้อมล้างดีบัฟ!',
    enDesc: 'Sustain Ultimate (40 MP): 4-turn Auto-Revive/Reraise aura; revives at 40% HP and cleanses debuffs upon fatal blow!',
    thShortEffect: 'คืนชีพอัตโนมัติ 40% HP (4t)',
    enShortEffect: 'Auto-Revive 40% HP (4t)',
  },

  // =========================================================================
  // BRANCH 3 — TACTICIAN & FOCUS (8) [col: 2]
  // =========================================================================
  {
    id: 'libra',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 14,
    cooldown: 2,
    requires: ['aether_spark'],
    gridPos: { col: 2, row: 1 },
    icon: 'eye',
    emoji: '👁️',
    accent: '#a78bfa',
    thName: 'เนตรวิเคราะห์จุดอ่อน',
    enName: 'Libra',
    thDesc: 'สแกนจุดอ่อนศัตรู (14 MP): ศัตรูรับดาเมจแรงขึ้น +15% นาน 3 เทิร์น (AI ใช้เปิดฉากบอสอัตโนมัติ)',
    enDesc: 'Scans enemy weakness (14 MP): Enemy takes +15% DMG for 3 turns (AI casts as opener).',
    thShortEffect: 'ศัตรูโดนแรงขึ้น +15% (3t)',
    enShortEffect: '+15% Enemy DMG Taken (3t)',
  },
  {
    id: 'quickstep',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 16,
    cooldown: 2,
    requires: ['libra'],
    gridPos: { col: 2, row: 2 },
    icon: 'wind',
    emoji: '💨',
    accent: '#a78bfa',
    thName: 'ก้าวพริบตา',
    enName: 'Quickstep',
    thDesc: 'เร่งจังหวะร่ายเวทย์ (16 MP): ลดคูลดาวน์สกิลถัดไปลง 1 เทิร์น และเร่งเกจโจมตี',
    enDesc: 'Accelerates casting cadence (16 MP): -1 CD to next skill and hastens attack gauge.',
    thShortEffect: '-1 CD สกิลถัดไป · 16 MP',
    enShortEffect: '-1 CD Next Skill · 16 MP',
  },
  {
    id: 'spell_echo',
    branch: 'tactician',
    type: 'passive',
    maxRank: 3,
    requires: ['quickstep'],
    gridPos: { col: 2, row: 3 },
    icon: 'sparkles',
    emoji: '🔁',
    accent: '#a78bfa',
    thName: 'เสียงสะท้อนเวทย์มนตร์',
    enName: 'Spell Echo',
    thDesc: 'โอกาส +6% ต่อขั้น (+6%/12%/18%) ที่จะร่ายซ้ำเวทย์กลางอัตโนมัติโดยไม่เสีย MP!',
    enDesc: '+6% chance per rank (+6%/12%/18%) to auto-recast any Neutral spell for 0 MP!',
    thShortEffect: '+6%/12%/18% ร่ายซ้ำ 0 MP',
    enShortEffect: '+6%/12%/18% Free Recast',
  },
  {
    id: 'scholars_chant',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 20,
    cooldown: 2,
    requires: ['spell_echo'],
    gridPos: { col: 2, row: 4 },
    icon: 'book-open',
    emoji: '📜',
    accent: '#a78bfa',
    thName: 'บทสวดมหาปราชญ์',
    enName: "Scholar's Chant",
    thDesc: 'บทสวดเร่งปัญญา (20 MP): เพิ่ม Job XP และโบนัส Grimoire Recall / Study Contract +20%',
    enDesc: 'Chant of wisdom (20 MP): +20% Job XP & Grimoire Recall/Contract bonus.',
    thShortEffect: '+20% Job XP & สัญญา',
    enShortEffect: '+20% Job XP & Contract',
  },
  {
    id: 'chrono_bookmark',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 34,
    cooldown: 4,
    requires: ['scholars_chant'],
    gridPos: { col: 2, row: 5 },
    icon: 'hourglass',
    emoji: '⏳',
    accent: '#8b5cf6',
    isSignature: true,
    thName: 'ที่คั่นกาลเวลา',
    enName: 'Chrono Bookmark',
    thDesc: 'สกิลว้าว (34 MP): บันทึกค่า HP/MP ปัจจุบันไว้ หลังครบ 3 เทิร์นจะย้อนคืนค่าที่สูงกว่าพร้อมบัฟ +25% ATK!',
    enDesc: 'Signature (34 MP): Bookmarks current HP/MP; after 3 turns restores whichever is higher + grants +25% ATK!',
    thShortEffect: 'ย้อนคืน HP/MP สูงสุด +25% ATK',
    enShortEffect: 'Restore Higher HP/MP +25% ATK',
  },
  {
    id: 'chain_resonance',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 36,
    cooldown: 3,
    requires: ['chrono_bookmark'],
    gridPos: { col: 2, row: 6 },
    icon: 'users',
    emoji: '🔗',
    accent: '#8b5cf6',
    isSignature: true,
    thName: 'ประสานเวทย์ปาร์ตี้',
    enName: 'Chain Resonance',
    thDesc: 'สกิลว้าว (36 MP): โจมตีประสานพร้อมกันทั้งจอมเวทย์หลัก + เพื่อนร่วมปาร์ตี้ทุกคน เพิ่มดาเมจ +25% ต่อเพื่อนร่วมทีม!',
    enDesc: 'Signature (36 MP): Synchronized All-Out Attack with Main Hero + active Party Allies, +25% bonus DMG per ally!',
    thShortEffect: 'รุมเวทย์ทั้งทีม +25%/คน',
    enShortEffect: 'Party All-Out +25%/Ally',
  },
  {
    id: 'dualcast',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 40,
    cooldown: 3,
    requires: ['chain_resonance'],
    gridPos: { col: 2, row: 7 },
    icon: 'layers',
    emoji: '⚡',
    accent: '#a78bfa',
    thName: 'ร่ายเวทย์คู่ขนาน',
    enName: 'Dualcast',
    thDesc: 'ปลดล็อกขีดจำกัดการร่าย (40 MP): ร่ายเวทย์ต่อเนื่อง 2 ครั้งใน 1 เทิร์น!',
    enDesc: 'Breaks casting limits (40 MP): Casts 2 spells in 1 turn!',
    thShortEffect: 'ร่าย 2 เวทย์ใน 1 เทิร์น',
    enShortEffect: 'Cast 2 Spells in 1 Turn',
  },
  {
    id: 'grimoire_overdrive',
    branch: 'tactician',
    type: 'active',
    maxRank: 1,
    mpCost: 48,
    cooldown: 5,
    requires: ['dualcast'],
    gridPos: { col: 2, row: 8 },
    icon: 'crown',
    emoji: '📖',
    accent: '#e879f9',
    isSignature: true,
    thName: 'มหาคัมภีร์โอเวอร์ไดรฟ์',
    enName: 'Grimoire Overdrive',
    thDesc: 'อัลติเมทกลยุทธ์ (48 MP): เข้าสู่โหมด Overdrive 3 เทิร์น — เวทย์กลางใช้ 0 MP, คูลดาวน์ลดครึ่งหนึ่ง และทุกร่ายจะยิงอักขระตามซ้ำ +40% DMG!',
    enDesc: 'Tactician Ultimate (48 MP): 3-turn Overdrive — Neutral spells cost 0 MP, cooldowns halved, every cast triggers an automatic +40% rune follow-up strike!',
    thShortEffect: '3t 0 MP · ลด CD ครึ่ง · ซ้ำ +40%',
    enShortEffect: '3t 0 MP · Half CD · +40% Follow-up',
  },

  // =========================================================================
  // MID-TIER CROSS-BRANCH FUSIONS (3 — diagonal web nodes between columns)
  // =========================================================================
  {
    id: 'aether_leech',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['spell_shatter', 'arcane_barrier'],
    gridPos: { col: 0.5, row: 4.5 },
    icon: 'sparkles',
    emoji: '💠',
    accent: '#ec4899',
    thName: 'ดูดกลืนพลังเวทย์',
    enName: 'Aether Leech',
    thDesc: 'ผสานกลางสาย (ทำลายล้าง + พิทักษ์): ดาเมจเวทย์กลาง +14% และฟื้นฟู +8 MP / +6% HP หลังจบรอบโฟกัส',
    enDesc: 'Mid-Fusion (Destruction + Sustain): +14% Neutral DMG and restore +8 MP & +6% HP after each focus session.',
    thShortEffect: '+14% เวทย์กลาง · คืน +8 MP / +6% HP',
    enShortEffect: '+14% Neutral DMG · +8 MP / +6% HP',
  },
  {
    id: 'flow_sanctuary',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['arcane_barrier', 'scholars_chant'],
    gridPos: { col: 1.5, row: 4.5 },
    icon: 'hourglass',
    emoji: '🌌',
    accent: '#38bdf8',
    thName: 'ห้วงสมาธิไร้สิ้นสุด',
    enName: 'Flow Sanctuary',
    thDesc: 'ผสานกลางสาย (พิทักษ์ + กลยุทธ์): โฟกัสยาวตั้งแต่ 40 นาทีขึ้นไป ได้ +18% Job XP และลดค่า MP เวทย์กลาง -15%',
    enDesc: 'Mid-Fusion (Sustain + Tactician): 40m+ deep focus grants +18% Job XP and -15% Neutral spell MP cost.',
    thShortEffect: '40m+ +18% Job XP · -15% MP เวทย์กลาง',
    enShortEffect: '40m+ +18% Job XP · -15% Neutral MP',
  },
  {
    id: 'tactical_overdrive',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['neutral_prism', 'dualcast'],
    gridPos: { col: 0.5, row: 7.5 },
    icon: 'zap',
    emoji: '🎯',
    accent: '#f59e0b',
    thName: 'จู่โจมยุทธวิธี',
    enName: 'Tactical Overdrive',
    thDesc: 'ผสานขั้นสูง (ทำลายล้าง + กลยุทธ์): เมื่อตั้ง Gambit AI อย่างน้อย 1 เวทย์ เพิ่มดาเมจเวทย์กลางต่อบอส +20% และ +10% Shards',
    enDesc: 'High-Fusion (Destruction + Tactician): With any Gambit AI set, +20% Neutral Boss DMG and +10% Shards.',
    thShortEffect: 'Gambit AI: +20% ตีบอส · +10% Shards',
    enShortEffect: 'Gambit AI: +20% Boss DMG · +10% Shards',
  },

  // =========================================================================
  // CROSS-BRANCH SYNERGY BRIDGES (3 — require Tier 4+ from both branches)
  // =========================================================================
  {
    id: 'siphon_nova',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['spell_shatter', 'arcane_barrier'],
    gridPos: { col: 0, row: 10 },
    icon: 'heart',
    emoji: '🩸',
    accent: '#f472b6',
    thName: 'โนวาดูดกลืนพลัง',
    enName: 'Siphon Nova',
    thDesc: 'โหนดลูกผสม (ทำลายล้าง + พิทักษ์): เวทย์กลางดูดเลือด 10% HP และฟื้นฟู 5% MP ทุกครั้งที่ติดคริติคอล',
    enDesc: 'Bridge (Destruction + Sustain): Neutral spells leech 10% HP and restore 5% MP on Crit.',
    thShortEffect: 'ดูดเลือด 10% HP · คริคืน 5% MP',
    enShortEffect: '10% HP Leech · +5% MP on Crit',
  },
  {
    id: 'tactical_ward',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['arcane_barrier', 'scholars_chant'],
    gridPos: { col: 1, row: 10 },
    icon: 'shield',
    emoji: '⏱️',
    accent: '#2dd4bf',
    thName: 'เกราะยุทธวิธี',
    enName: 'Tactical Ward',
    thDesc: 'โหนดลูกผสม (พิทักษ์ + กลยุทธ์): ทุกครั้งที่ร่ายฮีลหรือโล่ จะลดคูลดาวน์สกิลของทั้งปาร์ตี้ลง 1 เทิร์น',
    enDesc: 'Bridge (Sustain + Tactician): Casting Heal or Shield reduces party skill cooldowns by 1 turn.',
    thShortEffect: 'ฮีล/โล่ ลด CD ปาร์ตี้ -1 เทิร์น',
    enShortEffect: 'Heal/Shield -> -1t Party CD',
  },
  {
    id: 'chromatic_convergence',
    branch: 'bridge',
    type: 'passive',
    maxRank: 1,
    requires: ['spell_shatter', 'scholars_chant'],
    gridPos: { col: 2, row: 10 },
    icon: 'sparkles',
    emoji: '🌈',
    accent: '#facc15',
    thName: 'บรรจบหลากสีสัน',
    enName: 'Chromatic Convergence',
    thDesc: 'โหนดลูกผสม (ทำลายล้าง + กลยุทธ์): เพิ่มดาเมจเวทย์กลาง +10% ต่อ 1 อาชีพที่ไม่ซ้ำกันในปาร์ตี้ 3 คน (สูงสุด +30%)',
    enDesc: 'Bridge (Destruction + Tactician): +10% Neutral DMG per unique class in active 3-hero party (up to +30%).',
    thShortEffect: '+10% DMG/อาชีพในทีม',
    enShortEffect: '+10% DMG per Unique Class',
  },

  // =========================================================================
  // APEX KEYSTONES (3 — require 12+ points in Neutral Tree; 1 active at a time)
  // =========================================================================
  {
    id: 'overload',
    branch: 'keystone',
    type: 'keystone',
    maxRank: 1,
    requires: [],
    minNeutralPoints: 12,
    gridPos: { col: 0, row: 11 },
    icon: 'zap',
    emoji: '⚡',
    accent: '#ef4444',
    thName: 'โอเวอร์โหลดไร้ขีดจำกัด',
    enName: 'Overload',
    thDesc: 'คีย์สโตน (12+ แต้มเวทย์กลาง): ดาเมจเวทย์กลาง +45% แต่ใช้ MP เพิ่มขึ้น +35% และ Max HP ลดลง -15%',
    enDesc: 'Apex Keystone (12+ Neutral pts): +45% Neutral DMG, +35% MP cost, -15% Max HP.',
    thShortEffect: '+45% DMG · +35% MP · -15% HP',
    enShortEffect: '+45% DMG · +35% MP · -15% HP',
  },
  {
    id: 'blood_pact',
    branch: 'keystone',
    type: 'keystone',
    maxRank: 1,
    requires: [],
    minNeutralPoints: 12,
    gridPos: { col: 1, row: 11 },
    icon: 'flame',
    emoji: '🩸',
    accent: '#ec4899',
    thName: 'พันธสัญญาโลหิตเวทย์',
    enName: 'Blood Pact',
    thDesc: 'คีย์สโตน (12+ แต้มเวทย์กลาง): สามารถใช้ HP แทน MP เพื่อร่ายเวทย์กลางได้ทันทีเมื่อมานาไม่พอ!',
    enDesc: 'Apex Keystone (12+ Neutral pts): Allow casting Neutral spells using HP when MP is insufficient.',
    thShortEffect: 'ใช้ HP แทน MP เมื่อมานาหมด',
    enShortEffect: 'Cast Neutral Spells with HP',
  },
  {
    id: 'polymath',
    branch: 'keystone',
    type: 'keystone',
    maxRank: 1,
    requires: [],
    minNeutralPoints: 12,
    gridPos: { col: 2, row: 11 },
    icon: 'crown',
    emoji: '👑',
    accent: '#f59e0b',
    thName: 'พหูสูตแห่งมหาเวทย์',
    enName: 'Polymath',
    thDesc: 'คีย์สโตน (12+ แต้มเวทย์กลาง): เพิ่มดาเมจเวทย์กลาง +4% ต่อทุกอาชีพที่ Master (Rank III) จากทั้ง 34 อาชีพ (สูงสุด +40%)',
    enDesc: 'Apex Keystone (12+ Neutral pts): +4% Neutral DMG per Mastered (Rank III) class across the 34-class roster (cap +40%).',
    thShortEffect: '+4% DMG/อาชีพ Rank III (Max +40%)',
    enShortEffect: '+4% DMG/Rank III Class (Cap +40%)',
  },
];

export const NEUTRAL_NODE_MAP: Record<string, NeutralSkillNodeDef> = Object.fromEntries(
  NEUTRAL_SKILL_TREE.map((n) => [n.id, n])
);

export const LEGACY_NEUTRAL_TALENT_IDS = [
  'neutral_bolt',
  'neutral_nova',
  'neutral_starfall',
  'neutral_prism',
  'neutral_eclipse',
] as const;

export const NEUTRAL_ACTIVE_SPELL_IDS = new Set<string>(
  NEUTRAL_SKILL_TREE.filter((n) => n.type === 'active').map((n) => n.id)
);

export const NEUTRAL_KEYSTONE_IDS: NeutralKeystoneId[] = ['overload', 'blood_pact', 'polymath'];

export function getNeutralNodeRank(state: Pick<GameState, 'neutralTreeRanks' | 'talents'>, nodeId: string): number {
  const fromNew = state.neutralTreeRanks?.[nodeId];
  if (typeof fromNew === 'number' && fromNew > 0) return fromNew;
  // Backward-compatibility fallback for legacy 5 spells
  if ((LEGACY_NEUTRAL_TALENT_IDS as readonly string[]).includes(nodeId)) {
    const legacy = state.talents?.[nodeId as keyof GameState['talents']] || 0;
    return legacy > 0 ? 1 : 0;
  }
  return 0;
}

export function getNeutralTreeSpentPoints(state: Pick<GameState, 'neutralTreeRanks'>): number {
  return Object.values(state.neutralTreeRanks || {}).reduce((sum, v) => sum + Math.max(0, Number(v) || 0), 0);
}

export function isNeutralNodeUnlocked(
  node: NeutralSkillNodeDef,
  state: Pick<GameState, 'neutralTreeRanks' | 'talents'>
): boolean {
  if (getNeutralNodeRank(state, node.id) > 0) return true;
  if (node.minNeutralPoints && getNeutralTreeSpentPoints(state) < node.minNeutralPoints) {
    return false;
  }
  if (!node.requires || node.requires.length === 0) return true;
  return node.requires.every((reqId) => getNeutralNodeRank(state, reqId) >= 1);
}

export function getMasteredClassCount(state: Pick<GameState, 'jobProgress' | 'classRanks'>): number {
  const masteredSet = new Set<string>();
  if (state.jobProgress) {
    for (const [cid, jp] of Object.entries(state.jobProgress)) {
      if (jp && (jp.mastered || jp.rank >= 3)) masteredSet.add(cid);
    }
  }
  if (state.classRanks) {
    for (const [cid, r] of Object.entries(state.classRanks)) {
      if (r && r >= 3) masteredSet.add(cid);
    }
  }
  return masteredSet.size;
}

export interface NeutralTreeComputedBonuses {
  maxMpPct: number; // from aether_spark (+0.05/rank)
  magicPenPct: number; // from spell_piercing (+0.06/rank)
  mpRegenPctPerTurn: number; // from aether_flow (+0.03/rank)
  spellEchoChance: number; // from spell_echo (+0.06/rank)
  hasAetherLeech: boolean;
  hasFlowSanctuary: boolean;
  hasTacticalOverdrive: boolean;
  hasSiphonNova: boolean;
  hasTacticalWard: boolean;
  hasChromaticConvergence: boolean;
  chromaticDmgBonus: number;
  activeKeystone: NeutralKeystoneId | null;
  keystoneDmgBonus: number;
  keystoneMpCostMult: number;
  keystoneMaxHpMult: number;
  canBloodPactCast: boolean;
  polymathDmgBonus: number;
}

export function getNeutralTreeBonuses(
  state: Pick<GameState, 'neutralTreeRanks' | 'talents' | 'activeNeutralKeystone' | 'classId' | 'partyAllyIds' | 'jobProgress' | 'classRanks'>
): NeutralTreeComputedBonuses {
  const sparkRank = getNeutralNodeRank(state, 'aether_spark');
  const pierceRank = getNeutralNodeRank(state, 'spell_piercing');
  const flowRank = getNeutralNodeRank(state, 'aether_flow');
  const echoRank = getNeutralNodeRank(state, 'spell_echo');

  const hasAetherLeech = getNeutralNodeRank(state, 'aether_leech') >= 1;
  const hasFlowSanctuary = getNeutralNodeRank(state, 'flow_sanctuary') >= 1;
  const hasTacticalOverdrive = getNeutralNodeRank(state, 'tactical_overdrive') >= 1;
  const hasSiphonNova = getNeutralNodeRank(state, 'siphon_nova') >= 1;
  const hasTacticalWard = getNeutralNodeRank(state, 'tactical_ward') >= 1;
  const hasChromaticConvergence = getNeutralNodeRank(state, 'chromatic_convergence') >= 1;

  const uniqueClasses = new Set<string>([state.classId, ...(state.partyAllyIds || [])]);
  const chromaticDmgBonus = hasChromaticConvergence ? Math.min(0.3, uniqueClasses.size * 0.1) : 0;

  const ks = state.activeNeutralKeystone && getNeutralNodeRank(state, state.activeNeutralKeystone) >= 1
    ? state.activeNeutralKeystone
    : null;

  const masteredCount = getMasteredClassCount(state);
  const polymathDmgBonus = ks === 'polymath' ? Math.min(0.4, masteredCount * 0.04) : 0;
  const keystoneDmgBonus = ks === 'overload' ? 0.45 : polymathDmgBonus;
  const keystoneMpCostMult = (ks === 'overload' ? 1.35 : 1.0) * (hasFlowSanctuary ? 0.85 : 1.0);
  const keystoneMaxHpMult = ks === 'overload' ? 0.85 : 1.0;
  const canBloodPactCast = ks === 'blood_pact';

  return {
    maxMpPct: sparkRank * 0.05,
    magicPenPct: pierceRank * 0.06,
    mpRegenPctPerTurn: flowRank * 0.03,
    spellEchoChance: echoRank * 0.06,
    hasAetherLeech,
    hasFlowSanctuary,
    hasTacticalOverdrive,
    hasSiphonNova,
    hasTacticalWard,
    hasChromaticConvergence,
    chromaticDmgBonus,
    activeKeystone: ks,
    keystoneDmgBonus,
    keystoneMpCostMult,
    keystoneMaxHpMult,
    canBloodPactCast,
    polymathDmgBonus,
  };
}

export function isNeutralSpellId(id: string): id is NeutralSpellId {
  return NEUTRAL_ACTIVE_SPELL_IDS.has(id);
}

export const MAX_SUPPORT_SPELLS = 2;

export const NEUTRAL_SUPPORT_SPELL_IDS = new Set<NeutralSpellId>([
  'aether_mend',
  'mana_tap',
  'arcane_barrier',
  'soul_mirror',
  'aether_sanctuary',
  'panacea',
  'phoenix_veil',
  'libra',
  'quickstep',
  'scholars_chant',
  'chrono_bookmark',
  'grimoire_overdrive',
]);

export function isNeutralSupportSpell(id: string): id is NeutralSpellId {
  return NEUTRAL_SUPPORT_SPELL_IDS.has(id as NeutralSpellId);
}

export interface SpellGambitOption {
  id: import('../types/game').SpellGambitRule;
  emoji: string;
  thLabel: string;
  enLabel: string;
  thHint: string;
  enHint: string;
}

export const SPELL_GAMBIT_OPTIONS: SpellGambitOption[] = [
  {
    id: 'smart',
    emoji: '🧠',
    thLabel: 'อัตโนมัติ (Smart)',
    enLabel: 'Smart AI',
    thHint: 'ให้ AI ตัดสินใจร่ายตามจังหวะที่เหมาะสมที่สุดของสกิล',
    enHint: 'AI automatically casts at the optimal tactical moment',
  },
  {
    id: 'opener',
    emoji: '🎯',
    thLabel: 'เปิดฉาก (Opener)',
    enLabel: 'Opener',
    thHint: 'ร่ายทันทีเป็นท่าแรกเมื่อเริ่มปะทะศัตรู/บอส',
    enHint: 'Casts immediately on turn 1 of each battle',
  },
  {
    id: 'boss_only',
    emoji: '👑',
    thLabel: 'เฉพาะสู้บอส',
    enLabel: 'Boss Only',
    thHint: 'เก็บมานาไว้ใช้เฉพาะตอนสู้บอสประจำบท/เรด/หอคอย',
    enHint: 'Conserves MP and fires only against Bosses',
  },
  {
    id: 'hp_low',
    emoji: '❤️',
    thLabel: 'เมื่อ HP < 55%',
    enLabel: 'HP < 55%',
    thHint: 'ร่ายทันทีเมื่อพลังชีวิตจอมเวทย์ต่ำกว่า 55%',
    enHint: 'Triggers immediately when Hero HP drops below 55%',
  },
  {
    id: 'mp_low',
    emoji: '💧',
    thLabel: 'เมื่อ MP < 35%',
    enLabel: 'MP < 35%',
    thHint: 'ร่ายทันทีเมื่อมานาต่ำกว่า 35%',
    enHint: 'Triggers immediately when Mana drops below 35%',
  },
  {
    id: 'execute',
    emoji: '💀',
    thLabel: 'ปิดฉาก (<30% HP)',
    enLabel: 'Execute <30%',
    thHint: 'เก็บไว้ปิดฉากเมื่อ HP ศัตรู/บอสต่ำกว่า 30%',
    enHint: 'Holds spell to finish off enemies below 30% HP',
  },
];

export function getGambitOption(rule?: import('../types/game').SpellGambitRule): SpellGambitOption {
  return SPELL_GAMBIT_OPTIONS.find((o) => o.id === rule) || SPELL_GAMBIT_OPTIONS[0];
}

export function getNextGambitRule(current?: import('../types/game').SpellGambitRule): import('../types/game').SpellGambitRule {
  const idx = SPELL_GAMBIT_OPTIONS.findIndex((o) => o.id === (current || 'smart'));
  const next = SPELL_GAMBIT_OPTIONS[(idx + 1) % SPELL_GAMBIT_OPTIONS.length];
  return next.id;
}

