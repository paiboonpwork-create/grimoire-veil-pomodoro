import { ARMORY_ITEMS, POTIONS } from '../data/gameData';
import { getCurrentEncounter, getEncounterXpModifier } from './gameLogic';
import { localizeArmoryItem, localizePotion, tx } from '../i18n/translations';
import type {
  ActiveJourneyQuest,
  AppLanguage,
  ArmoryItem,
  GameState,
  JourneyQuestDef,
  JourneyQuestOutcome,
  PotionId,
} from '../types/game';

export const JOURNEY_QUESTS: JourneyQuestDef[] = [
  {
    id: 'ancient_roadside_chest',
    propKind: 'chest',
    icon: 'gem',
    accent: '#f59e0b',
    thTitle: 'หีบสมบัติโบราณข้างทาง',
    enTitle: 'Ancient Roadside Chest',
    thDesc: 'หีบเหล็กสลักรูนสีทองโผล่พ้นรากไม้ริมเส้นทาง มีแสงเวทย์เล็ดลอดออกมา...',
    enDesc: 'A rune-carved golden chest peeks out beneath ancient roots, humming with arcane light...',
    choices: [
      {
        id: 'bold',
        thLabel: 'เปิดหีบสมบัติทันที!',
        enLabel: 'Open the Chest!',
        thHint: 'โอกาสสูงดรอปอาวุธ/อุปกรณ์ + Shards',
        enHint: 'High chance for Gear Drop + Shards',
        gearDropChance: 0.38,
        potionDropChance: 0.35,
        bonusShardsRange: [12, 26],
        bonusXpRange: [8, 16],
        bonusManaRange: [0, 8],
        bonusDamageRange: [0, 0],
      },
      {
        id: 'wise',
        thLabel: 'ถอดรหัสผนึกอย่างระมัดระวัง',
        enLabel: 'Safely Disarm the Seal',
        thHint: 'การันตีน้ำยาหรือ XP + โอกาสได้อุปกรณ์',
        enHint: 'Guaranteed XP/Potion + modest Gear chance',
        gearDropChance: 0.18,
        potionDropChance: 0.65,
        bonusShardsRange: [8, 16],
        bonusXpRange: [16, 28],
        bonusManaRange: [10, 18],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'wandering_peddler',
    propKind: 'merchant',
    icon: 'backpack',
    accent: '#eab308',
    thTitle: 'พ่อค้าพเนจรแห่งหุบเขา',
    enTitle: 'Wandering Arcane Peddler',
    thDesc: 'เกวียนพ่อค้าลึกลับจอดพักริมทาง พร้อมกล่องศาสตราเวทย์หายากที่ห่อด้วยผ้ากำมะหยี่',
    enDesc: 'A mysterious merchant cart rests by the trail, offering velvet-wrapped arcane relics.',
    choices: [
      {
        id: 'bold',
        thLabel: 'สุ่มกล่องศาสตรา (-15 Shards)',
        enLabel: 'Buy Mystery Relic (-15 Shards)',
        thHint: 'โอกาสสุ่มได้อาวุธ/เกราะ/เรลิกสูงมาก!',
        enHint: 'Very high Weapon/Armor/Relic drop rate!',
        shardCost: 15,
        gearDropChance: 0.56,
        potionDropChance: 0.55,
        bonusShardsRange: [5, 14],
        bonusXpRange: [14, 24],
        bonusManaRange: [0, 10],
        bonusDamageRange: [10, 18],
      },
      {
        id: 'wise',
        thLabel: 'ทักทายและรับของฝากนักเดินทาง',
        enLabel: 'Greet & Accept Travel Gift',
        thHint: 'รับ Shards ฟรี + ฟื้น Mana',
        enHint: 'Free Shards + Mana restore',
        gearDropChance: 0.14,
        potionDropChance: 0.4,
        bonusShardsRange: [14, 24],
        bonusXpRange: [10, 18],
        bonusManaRange: [12, 22],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'mana_shrine',
    propKind: 'shrine',
    icon: 'sparkles',
    accent: '#38bdf8',
    thTitle: 'แท่นบูชามานาโบราณ',
    enTitle: 'Ancient Mana Shrine',
    thDesc: 'เสาหินคริสตัลกลางป่าเปล่งรัศมีสีฟ้าอ่อน ละอองมานาไหลเวียนรอบแท่นบูชา',
    enDesc: 'A crystalline monolith glows softly along the road, radiating pure restorative mana.',
    choices: [
      {
        id: 'bold',
        thLabel: 'สำรวจช่องลับใต้แท่นบูชา',
        enLabel: 'Inspect Hidden Vault Below',
        thHint: 'โอกาสพบเรลิก/อาวุธ + ดาเมจเสริมรอบนี้',
        enHint: 'Chance for Relic/Gear + bonus Damage',
        gearDropChance: 0.34,
        potionDropChance: 0.4,
        bonusShardsRange: [10, 20],
        bonusXpRange: [12, 22],
        bonusManaRange: [12, 20],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'ทำสมาธิรับพรแห่งมานา',
        enLabel: 'Meditate for Mana Blessing',
        thHint: 'ฟื้น Mana เยอะ + โบนัส XP',
        enHint: 'Large Mana restore + XP boost',
        gearDropChance: 0.12,
        potionDropChance: 0.35,
        bonusShardsRange: [6, 12],
        bonusXpRange: [22, 36],
        bonusManaRange: [28, 42],
        bonusDamageRange: [8, 14],
      },
    ],
  },
  {
    id: 'nomad_runesmith',
    propKind: 'anvil',
    icon: 'swords',
    accent: '#f97316',
    thTitle: 'ช่างตีเหล็กอักขระเร่ร่อน',
    enTitle: 'Nomad Runesmith',
    thDesc: 'เสียงค้อนกระทบทั่งเวทย์ดังก้องข้างทาง ช่างตีเหล็กเสนอช่วยเสริมพลังอาวุธให้คุณ',
    enDesc: 'Sparks fly from a portable rune anvil. The nomad smith offers to temper your focus!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ตีอาวุธเวทย์ร่วมกับช่าง',
        enLabel: 'Forge Together at the Anvil',
        thHint: 'ดาเมจเสริมรอบนี้สูง + โอกาสได้อาวุธ/เกราะ!',
        enHint: 'Heavy Bonus Damage + Weapon/Armor drop chance!',
        gearDropChance: 0.36,
        potionDropChance: 0.28,
        bonusShardsRange: [10, 20],
        bonusXpRange: [14, 24],
        bonusManaRange: [0, 8],
        bonusDamageRange: [22, 36],
      },
      {
        id: 'wise',
        thLabel: 'รับเศษศิลารูนและคำชี้แนะ',
        enLabel: 'Collect Rune Shards & Tips',
        thHint: 'การันตี Shards เยอะ + ดาเมจเสริม',
        enHint: 'Guaranteed Shards + steady Damage boost',
        gearDropChance: 0.14,
        potionDropChance: 0.3,
        bonusShardsRange: [18, 30],
        bonusXpRange: [12, 20],
        bonusManaRange: [8, 15],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'golden_mimic_slime',
    propKind: 'slime',
    icon: 'crown',
    accent: '#facc15',
    thTitle: 'สไลม์ทองคำวิ่งตัดหน้า!',
    enTitle: 'Golden Treasure Slime!',
    thDesc: 'สไลม์สีทองแวววาวแบกของหายากเด้งดึ๋งผ่านหน้าคุณไปอย่างรวดเร็ว!',
    enDesc: 'A gleaming golden slime carrying shiny treasure bounces right across your path!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ร่ายเวทย์สกัดจับสมบัติ!',
        enLabel: 'Cast Snare & Grab Loot!',
        thHint: 'Shards ก้อนโต + โอกาสดรอปอุปกรณ์สูง!',
        enHint: 'Big Shard haul + high Gear drop chance!',
        gearDropChance: 0.4,
        potionDropChance: 0.45,
        bonusShardsRange: [22, 38],
        bonusXpRange: [10, 18],
        bonusManaRange: [0, 6],
        bonusDamageRange: [12, 22],
      },
      {
        id: 'wise',
        thLabel: 'เก็บละอองทองที่ร่วงตามทาง',
        enLabel: 'Gather Dropped Gold Dust',
        thHint: 'ได้ Shards + XP + Mana แบบสบายๆ',
        enHint: 'Safe Shards + XP + Mana',
        gearDropChance: 0.16,
        potionDropChance: 0.35,
        bonusShardsRange: [15, 25],
        bonusXpRange: [16, 26],
        bonusManaRange: [12, 20],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'forgotten_archive',
    propKind: 'archive',
    icon: 'book-open',
    accent: '#a78bfa',
    thTitle: 'หอสมุดร้างกลางป่าเวทย์',
    enTitle: 'Forgotten Forest Archive',
    thDesc: 'แท่นวางคัมภีร์เก่าแก่ซ่อนอยู่ในซากหอคอย มีบันทึกเวทย์โบราณรอผู้ค้นพบ',
    enDesc: 'A moss-covered lectern inside ruined stone arches holds glowing forgotten manuscripts.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ถอดรหัสคัมภีร์ต้องห้าม',
        enLabel: 'Decipher the Ancient Tome',
        thHint: 'XP ก้อนใหญ่ + โอกาสปลดล็อกคัมภีร์/เรลิก!',
        enHint: 'Huge XP + Tome/Relic discovery chance!',
        gearDropChance: 0.35,
        potionDropChance: 0.35,
        bonusShardsRange: [8, 18],
        bonusXpRange: [30, 48],
        bonusManaRange: [8, 16],
        bonusDamageRange: [10, 18],
      },
      {
        id: 'wise',
        thLabel: 'คัดลอกสูตรปรุงยาเวทย์',
        enLabel: 'Copy Arcane Elixir Formula',
        thHint: 'โอกาสสูงได้รับน้ำยาฟรี + XP',
        enHint: 'High chance for free Potion + XP',
        gearDropChance: 0.14,
        potionDropChance: 0.78,
        bonusShardsRange: [8, 16],
        bonusXpRange: [20, 32],
        bonusManaRange: [14, 22],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'golden_astral_rift',
    propKind: 'rift',
    icon: 'zap',
    accent: '#c084fc',
    thTitle: 'รอยแยกมิติสีทองเปิดออก!',
    enTitle: 'Golden Astral Rift Opens!',
    thDesc: 'ประตูมิติขนาดเล็กหมุนวนกลางเส้นทาง แสงศาสตราจากต่างภพส่องประกายอยู่ข้างใน',
    enDesc: 'A shimmering golden rift swirls ahead—rare artifacts from distant realms glint inside!',
    choices: [
      {
        id: 'bold',
        thLabel: 'เอื้อมมือคว้าศาสตราข้ามมิติ!',
        enLabel: 'Reach Into the Rift!',
        thHint: 'โอกาสสูงสุดในการดรอปอาวุธ/เกราะ/เรลิก!',
        enHint: 'Highest drop chance for Weapons/Armor/Relics!',
        gearDropChance: 0.48,
        potionDropChance: 0.4,
        bonusShardsRange: [14, 26],
        bonusXpRange: [18, 30],
        bonusManaRange: [6, 14],
        bonusDamageRange: [16, 28],
      },
      {
        id: 'wise',
        thLabel: 'ดูดซับพลังงานดาราอย่างสงบ',
        enLabel: 'Absorb Starlight Energy',
        thHint: 'XP + Mana + ดาเมจเสริมสมดุล',
        enHint: 'Balanced XP + Mana + Bonus Damage',
        gearDropChance: 0.2,
        potionDropChance: 0.45,
        bonusShardsRange: [12, 20],
        bonusXpRange: [24, 38],
        bonusManaRange: [22, 34],
        bonusDamageRange: [12, 20],
      },
    ],
  },
  {
    id: 'crystal_wyrm_nest',
    propKind: 'dragon_nest',
    icon: 'flame',
    accent: '#fb7185',
    thTitle: 'รังมังกรคริสตัลหลับใหล',
    enTitle: 'Slumbering Crystal Wyrm Nest',
    thDesc: 'คุณเดินผ่านถ้ำเกล็ดมังกรที่เต็มไปด้วยกองสมบัติและผลึกเวทย์ส่องแสงระยิบระยับ',
    enDesc: 'You pass a glittering alcove lined with shed dragon scales and ancient mage relics.',
    choices: [
      {
        id: 'bold',
        thLabel: 'หยิบสมบัติมังกรอย่างเงียบเชียบ',
        enLabel: 'Claim a Relic From the Hoard',
        thHint: 'โอกาสสูงมากได้ของ Epic/Legendary + Shards!',
        enHint: 'High Epic/Legendary Gear chance + Shards!',
        gearDropChance: 0.44,
        potionDropChance: 0.4,
        bonusShardsRange: [20, 36],
        bonusXpRange: [16, 28],
        bonusManaRange: [0, 10],
        bonusDamageRange: [20, 34],
      },
      {
        id: 'wise',
        thLabel: 'เก็บเกล็ดคริสตัลริมทางเดิน',
        enLabel: 'Collect Fallen Crystal Scales',
        thHint: 'ได้ Shards เยอะ + ดาเมจเสริมรอบนี้',
        enHint: 'Rich Shards + safe Bonus Damage',
        gearDropChance: 0.18,
        potionDropChance: 0.35,
        bonusShardsRange: [18, 32],
        bonusXpRange: [16, 26],
        bonusManaRange: [10, 18],
        bonusDamageRange: [14, 24],
      },
    ],
  },
  {
    id: 'mystic_apothecary',
    propKind: 'merchant',
    icon: 'flask-conical',
    accent: '#34d399',
    thTitle: 'นักปรุงยาลึกลับริมเส้นทาง',
    enTitle: 'Mysterious Trail Apothecary',
    thDesc: 'นักปรุงยาสวมฮู้ดกำลังเคี่ยวน้ำยาเรืองแสง และชวนคุณทดลองดื่มสูตรลับประจำวัน',
    enDesc: 'A hooded alchemist brews glowing elixirs by a lantern and offers you a fresh vial.',
    choices: [
      {
        id: 'bold',
        thLabel: 'รับน้ำยาสูตรลับ + แลกของหายาก',
        enLabel: 'Try Secret Brew & Trade',
        thHint: 'การันตีน้ำยาฟรี 1 ขวด + โอกาสได้เรลิก!',
        enHint: 'Guaranteed Free Potion + Relic drop chance!',
        gearDropChance: 0.3,
        potionDropChance: 0.95,
        bonusShardsRange: [10, 18],
        bonusXpRange: [14, 22],
        bonusManaRange: [12, 22],
        bonusDamageRange: [12, 20],
      },
      {
        id: 'wise',
        thLabel: 'รับผงสมุนไพรฟื้นพลัง',
        enLabel: 'Take Restorative Herb Dust',
        thHint: 'ฟื้น Mana + Shards + โอกาสได้น้ำยา',
        enHint: 'Mana restore + Shards + Potion chance',
        gearDropChance: 0.14,
        potionDropChance: 0.65,
        bonusShardsRange: [14, 22],
        bonusXpRange: [14, 24],
        bonusManaRange: [24, 36],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'ancient_archmage_trial',
    propKind: 'shrine',
    icon: 'award',
    accent: '#d8bc82',
    thTitle: 'บททดสอบวิญญาณมหาจอมเวทย์',
    enTitle: 'Archmage Spirit Trial',
    thDesc: 'เงาร่างสีทองของมหาจอมเวทย์โบราณปรากฏขึ้นกลางทาง เพื่อทดสอบความแน่วแน่ของคุณ',
    enDesc: 'A golden projection of an ancient Archmage appears to reward your unbroken focus.',
    choices: [
      {
        id: 'bold',
        thLabel: 'รับคำท้าปลุกพลังเวทย์!',
        enLabel: 'Accept the Focus Trial!',
        thHint: 'ดาเมจเสริมมหาศาล + โอกาสรับศาสตราในตำนาน!',
        enHint: 'Massive Bonus Damage + Gear drop chance!',
        gearDropChance: 0.42,
        potionDropChance: 0.35,
        bonusShardsRange: [14, 26],
        bonusXpRange: [26, 42],
        bonusManaRange: [10, 18],
        bonusDamageRange: [26, 44],
      },
      {
        id: 'wise',
        thLabel: 'น้อมรับพรแห่งสติปัญญา',
        enLabel: 'Receive Wisdom Blessing',
        thHint: 'XP ก้อนใหญ่ + ฟื้น Mana',
        enHint: 'Huge XP + Mana restore',
        gearDropChance: 0.16,
        potionDropChance: 0.45,
        bonusShardsRange: [10, 18],
        bonusXpRange: [34, 52],
        bonusManaRange: [20, 32],
        bonusDamageRange: [12, 20],
      },
    ],
  },
  {
    id: 'wandering_bard_camp',
    propKind: 'campfire_npc',
    icon: 'music',
    accent: '#fb923c',
    thTitle: 'กองไฟนักกวีพเนจรยามค่ำ',
    enTitle: "Wandering Bard's Campfire",
    thDesc: 'เสียงพิณอันอบอุ่นดังมาจากกองไฟข้างทาง นักกวีชวนคุณพักฟังบทเพลงแห่งวีรบุรุษ',
    enDesc: 'Warm lute melodies drift from a roadside campfire. A traveling bard invites you to listen.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ร่วมบรรเลงเวทย์กับนักกวี',
        enLabel: 'Weave Magic Into the Song',
        thHint: 'โอกาสรับคัมภีร์/เครื่องราง + XP และดาเมจเสริม',
        enHint: 'Gear drop chance + XP & Bonus Damage',
        gearDropChance: 0.36,
        potionDropChance: 0.42,
        bonusShardsRange: [12, 22],
        bonusXpRange: [22, 36],
        bonusManaRange: [15, 25],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'นั่งอุ่นไฟและฟื้นฟูจิตใจ',
        enLabel: 'Warm Up & Restore Spirit',
        thHint: 'ฟื้น Mana มหาศาล + XP สม่ำเสมอ',
        enHint: 'Massive Mana restore + steady XP',
        gearDropChance: 0.15,
        potionDropChance: 0.4,
        bonusShardsRange: [8, 16],
        bonusXpRange: [20, 32],
        bonusManaRange: [30, 46],
        bonusDamageRange: [8, 14],
      },
    ],
  },
  {
    id: 'moonlit_wishing_fountain',
    propKind: 'fountain',
    icon: 'droplets',
    accent: '#38bdf8',
    thTitle: 'น้ำพุอธิษฐานแสงจันทร์',
    enTitle: 'Moonlit Wishing Fountain',
    thDesc: 'น้ำพุหินอ่อนโบราณสะท้อนแสงดาวเป็นประกาย มีเหรียญทองและเรลิกจมอยู่ก้นบ่อน้ำใส',
    enDesc: 'A silver marble fountain shimmers under starlight; glinting relics rest beneath the ripples.',
    choices: [
      {
        id: 'bold',
        thLabel: 'โยนศิลาอธิษฐาน (-10 Shards)',
        enLabel: 'Toss a Wishing Shard (-10 Shards)',
        thHint: 'โอกาสสูงมากที่น้ำพุจะมอบอาวุธ/เรลิกหายาก!',
        enHint: 'Very high chance for rare Weapon/Relic gift!',
        shardCost: 10,
        gearDropChance: 0.52,
        potionDropChance: 0.55,
        bonusShardsRange: [6, 16],
        bonusXpRange: [18, 30],
        bonusManaRange: [20, 34],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'ดื่มน้ำศักดิ์สิทธิ์เติมมานา',
        enLabel: 'Drink the Sacred Water',
        thHint: 'ฟื้น Mana เต็มอิ่ม + โอกาสได้น้ำยาฟรี',
        enHint: 'Huge Mana boost + high Potion chance',
        gearDropChance: 0.14,
        potionDropChance: 0.65,
        bonusShardsRange: [8, 16],
        bonusXpRange: [16, 26],
        bonusManaRange: [34, 50],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'ancient_star_obelisk',
    propKind: 'obelisk',
    icon: 'zap',
    accent: '#818cf8',
    thTitle: 'เสาโอเบลิสก์จารึกดารา',
    enTitle: 'Starlight Rune Obelisk',
    thDesc: 'เสาหินสีนิลสูงตระหง่านสลักอักขระเวทย์โบราณ กำลังส่งคลื่นพลังสะท้อนกับคทาของคุณ',
    enDesc: 'A towering obsidian obelisk pulses with ancient runes, resonating directly with your staff.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ถ่ายทอดมานาปลุกเสาเวทย์!',
        enLabel: 'Channel Power Into Obelisk!',
        thHint: 'ดาเมจเสริมรอบนี้สูงมาก + โอกาสดรอปอุปกรณ์!',
        enHint: 'Huge Bonus Damage + strong Gear chance!',
        gearDropChance: 0.4,
        potionDropChance: 0.32,
        bonusShardsRange: [12, 24],
        bonusXpRange: [24, 38],
        bonusManaRange: [0, 10],
        bonusDamageRange: [28, 46],
      },
      {
        id: 'wise',
        thLabel: 'จดบันทึกอักขระโบราณ',
        enLabel: 'Transcribe the Star Runes',
        thHint: 'รับ XP ก้อนโต + Shards',
        enHint: 'Big XP haul + Shards',
        gearDropChance: 0.16,
        potionDropChance: 0.35,
        bonusShardsRange: [14, 24],
        bonusXpRange: [32, 48],
        bonusManaRange: [12, 20],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'glowing_fairy_tree',
    propKind: 'fairy_tree',
    icon: 'trees',
    accent: '#4ade80',
    thTitle: 'ต้นไม้ภูตเรืองแสงกลางป่า',
    enTitle: 'Luminous Fairy Tree',
    thDesc: 'ฝูงภูตตัวจิ๋วบินวนรอบต้นไม้โบราณที่ผลิใบสีทอง พวกมันยื่นห่อของขวัญให้ผู้มีสมาธิแน่วแน่',
    enDesc: 'Tiny golden sprites dance around an ancient glowing tree, offering gifts to focused mages.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ตามแสงภูตเข้าโพรงไม้ทองคำ',
        enLabel: 'Follow Sprites to Golden Hollow',
        thHint: 'โอกาสสูงพบผ้าคลุม/คทา/เรลิกธรรมชาติ!',
        enHint: 'High chance for rare Gear + Shards!',
        gearDropChance: 0.42,
        potionDropChance: 0.5,
        bonusShardsRange: [14, 26],
        bonusXpRange: [18, 28],
        bonusManaRange: [14, 24],
        bonusDamageRange: [10, 18],
      },
      {
        id: 'wise',
        thLabel: 'รับน้ำค้างวิเศษจากใบไม้',
        enLabel: 'Gather Magic Leaf Dew',
        thHint: 'โอกาสสูงได้น้ำยาฟรี + ฟื้น Mana + XP',
        enHint: 'High Potion chance + Mana + XP',
        gearDropChance: 0.16,
        potionDropChance: 0.78,
        bonusShardsRange: [10, 18],
        bonusXpRange: [20, 32],
        bonusManaRange: [22, 36],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'sunken_treasure_wagon',
    propKind: 'chest',
    icon: 'compass',
    accent: '#d97706',
    thTitle: 'เกวียนสมบัติหลวงที่ถูกทิ้งร้าง',
    enTitle: 'Abandoned Royal Treasure Wagon',
    thDesc: 'เกวียนขนศาสตราเวทย์เก่าจอดติดหล่มริมหุบเขา หีบเหล็กด้านในยังคงปิดผนึกแน่นหนา',
    enDesc: 'An old royal supply cart sits half-buried by the pass, its iron strongbox still sealed.',
    choices: [
      {
        id: 'bold',
        thLabel: 'งัดผนึกหีบศาสตราหลวง!',
        enLabel: 'Break the Royal Seal!',
        thHint: 'โอกาสดรอปอาวุธ/เกราะสูงมาก + Shards เยอะ!',
        enHint: 'Very high Gear drop chance + rich Shards!',
        gearDropChance: 0.45,
        potionDropChance: 0.35,
        bonusShardsRange: [18, 34],
        bonusXpRange: [12, 22],
        bonusManaRange: [0, 8],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'เก็บเสบียงน้ำยาและศิลาเวทย์',
        enLabel: 'Salvage Potions & Shards',
        thHint: 'รับ Shards + โอกาสได้น้ำยาสูง',
        enHint: 'Solid Shards + high Potion drop',
        gearDropChance: 0.16,
        potionDropChance: 0.72,
        bonusShardsRange: [16, 28],
        bonusXpRange: [14, 24],
        bonusManaRange: [10, 18],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'clockwork_automaton',
    propKind: 'anvil',
    icon: 'rocket',
    accent: '#60a5fa',
    thTitle: 'หุ่นจักรกลเวทย์หยุดทำงาน',
    enTitle: 'Dormant Clockwork Automaton',
    thDesc: 'หุ่นจักรกลโบราณนั่งพิงโขดหิน แกนพลังงานอีเธอร์กลางอกกะพริบขอความช่วยเหลือ',
    enDesc: 'An antique arcane automaton leans against a boulder, its aether core flickering softly.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ซ่อมแกนพลังงานด้วยเวทย์',
        enLabel: 'Repair Its Aether Core',
        thHint: 'หุ่นมอบศาสตราตอบแทน + ดาเมจเสริมแรง!',
        enHint: 'High Gear reward + big Bonus Damage!',
        gearDropChance: 0.4,
        potionDropChance: 0.38,
        bonusShardsRange: [16, 28],
        bonusXpRange: [20, 32],
        bonusManaRange: [8, 16],
        bonusDamageRange: [24, 38],
      },
      {
        id: 'wise',
        thLabel: 'ศึกษาเฟืองจักรกลโบราณ',
        enLabel: 'Study Its Clockwork Gears',
        thHint: 'รับ XP เยอะ + Shards',
        enHint: 'Great XP + Shards',
        gearDropChance: 0.16,
        potionDropChance: 0.35,
        bonusShardsRange: [16, 26],
        bonusXpRange: [28, 42],
        bonusManaRange: [14, 22],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'sleeping_phoenix_chick',
    propKind: 'dragon_nest',
    icon: 'flame',
    accent: '#f97316',
    thTitle: 'ลูกนกฟีนิกซ์หลงทาง',
    enTitle: 'Lost Phoenix Fledgling',
    thDesc: 'ลูกนกไฟตัวน้อยซุกตัวอยู่ในกองขี้เถ้าอุ่นๆ ขนสีทองของมันส่องประกายอบอุ่นจับใจ',
    enDesc: 'A tiny glowing phoenix chick nestles in warm embers, shedding shimmering golden down.',
    choices: [
      {
        id: 'bold',
        thLabel: 'แบ่งปันมานาช่วยปลุกเปลวไฟ',
        enLabel: 'Share Mana to Warm Its Flame',
        thHint: 'โอกาสรับอุปกรณ์หายาก + ดาเมจเพลิงมหาศาล!',
        enHint: 'High Gear drop + massive Fire Bonus Damage!',
        gearDropChance: 0.42,
        potionDropChance: 0.45,
        bonusShardsRange: [14, 26],
        bonusXpRange: [22, 34],
        bonusManaRange: [6, 14],
        bonusDamageRange: [26, 42],
      },
      {
        id: 'wise',
        thLabel: 'เก็บขนนกสีทองที่ร่วงหล่น',
        enLabel: 'Gather Fallen Golden Feathers',
        thHint: 'Shards + XP + ฟื้น Mana สมดุล',
        enHint: 'Balanced Shards + XP + Mana',
        gearDropChance: 0.18,
        potionDropChance: 0.45,
        bonusShardsRange: [16, 28],
        bonusXpRange: [20, 30],
        bonusManaRange: [18, 28],
        bonusDamageRange: [12, 20],
      },
    ],
  },
  {
    id: 'phantom_librarian',
    propKind: 'archive',
    icon: 'book-marked',
    accent: '#c084fc',
    thTitle: 'บรรณารักษ์วิญญาณผู้พิทักษ์',
    enTitle: 'Phantom Grand Archivist',
    thDesc: 'วิญญาณผู้เฝ้าหอสมุดลอยผ่านพร้อมตะเกียงสีม่วง เขายินดีมอบตำราลับแก่ผู้ใฝ่รู้',
    enDesc: 'A spectral librarian drifts past with a violet lantern, offering secret tomes to scholars.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ตอบปริศนาเวทย์ของบรรณารักษ์',
        enLabel: 'Answer the Arcane Riddle',
        thHint: 'XP มหาศาล + โอกาสได้คัมภีร์/เรลิกสูง!',
        enHint: 'Massive XP + high Tome/Relic drop chance!',
        gearDropChance: 0.4,
        potionDropChance: 0.4,
        bonusShardsRange: [12, 22],
        bonusXpRange: [36, 56],
        bonusManaRange: [12, 22],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'ขอยืมม้วนคัมภีร์เสริมพลัง',
        enLabel: 'Borrow a Focus Scroll',
        thHint: 'โอกาสสูงมากได้น้ำยา/คัมภีร์ฟรี + XP',
        enHint: 'Very high Potion/Scroll chance + XP',
        gearDropChance: 0.15,
        potionDropChance: 0.85,
        bonusShardsRange: [10, 18],
        bonusXpRange: [24, 36],
        bonusManaRange: [16, 26],
        bonusDamageRange: [0, 0],
      },
    ],
  },
  {
    id: 'twin_portal_crossroads',
    propKind: 'rift',
    icon: 'infinity',
    accent: '#e879f9',
    thTitle: 'ทางแยกประตูมิติคู่',
    enTitle: 'Twin Dimensional Crossroads',
    thDesc: 'ประตูมิติสีทองและสีครามเปิดเคียงคู่กันกลางถนน ลมเวทย์จากอีกฟากพัดพาสมบัติออกมา',
    enDesc: 'Twin portals of gold and indigo open side-by-side, spilling starlight treasures onto the trail.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ก้าวเข้าประตูสีทองแห่งโชคลาภ!',
        enLabel: 'Step Into the Golden Portal!',
        thHint: 'โอกาสสูงสุดดรอปอาวุธ/เกราะ/เรลิก Legendary!',
        enHint: 'Top chance for Epic/Legendary Gear + Shards!',
        gearDropChance: 0.5,
        potionDropChance: 0.42,
        bonusShardsRange: [18, 32],
        bonusXpRange: [18, 30],
        bonusManaRange: [8, 16],
        bonusDamageRange: [18, 30],
      },
      {
        id: 'wise',
        thLabel: 'รับพลังจากประตูสีครามแห่งปัญญา',
        enLabel: 'Draw From the Indigo Portal',
        thHint: 'XP + Mana + ดาเมจเสริมครบทุกด้าน',
        enHint: 'Rich XP + Mana + Bonus Damage',
        gearDropChance: 0.2,
        potionDropChance: 0.48,
        bonusShardsRange: [12, 22],
        bonusXpRange: [30, 46],
        bonusManaRange: [26, 40],
        bonusDamageRange: [16, 26],
      },
    ],
  },
  {
    id: 'crystal_goblin_raider',
    propKind: 'slime',
    icon: 'gem',
    accent: '#2dd4bf',
    thTitle: 'กอบลินแบกถุงศิลาเวทย์!',
    enTitle: 'Crystal-Hoard Goblin!',
    thDesc: 'เจ้าตัวป่วนแบกกระสอบเต็มไปด้วย Veil Shards และอาวุธเรืองแสงกำลังวิ่งหนีไปตามทาง!',
    enDesc: 'A cheeky treasure goblin lugging an overflowing sack of Shards & glowing gear dashes past!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ปล่อยคลื่นเวทย์สะกัดถุงสมบัติ!',
        enLabel: 'Blast the Treasure Sack!',
        thHint: 'Shards เยอะสุดๆ + โอกาสดรอปอุปกรณ์สูง!',
        enHint: 'Massive Shard jackpot + high Gear drop!',
        gearDropChance: 0.44,
        potionDropChance: 0.45,
        bonusShardsRange: [26, 44],
        bonusXpRange: [12, 22],
        bonusManaRange: [0, 8],
        bonusDamageRange: [16, 28],
      },
      {
        id: 'wise',
        thLabel: 'เก็บผลึกที่ร่วงตามรอยเท้า',
        enLabel: 'Collect Dropped Crystals',
        thHint: 'รับ Shards ชัวร์ๆ + XP',
        enHint: 'Guaranteed Shards + XP',
        gearDropChance: 0.16,
        potionDropChance: 0.4,
        bonusShardsRange: [18, 30],
        bonusXpRange: [16, 26],
        bonusManaRange: [10, 18],
        bonusDamageRange: [8, 14],
      },
    ],
  },
  // ── 10 NEW LANDMARK EXPEDITION QUESTS (21–30) ──
  {
    id: 'crystal_observatory_lens',
    propKind: 'observatory',
    icon: 'sparkles',
    accent: '#38bdf8',
    thTitle: 'หอดูดาวคริสตัลแห่งนักปราชญ์',
    enTitle: 'The Crystal Observatory',
    thDesc: 'กล้องโทรทรรศน์ทองเหลืองบนยอดหอคอยกำลังชี้ไปยังดาวหางที่ปล่อยละอองมานาสีคราม!',
    enDesc: 'A brass telescope atop the sapphire dome locks onto a mana-trailing comet!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ปรับเลนส์รับแสงดาวหางโดยตรง',
        enLabel: 'Channel the Comet Lens',
        thHint: 'XP & โอกาสดรอปอุปกรณ์ดาราสูงมาก',
        enHint: 'High XP & rare Starlight gear drop',
        gearDropChance: 0.44,
        potionDropChance: 0.42,
        bonusShardsRange: [14, 26],
        bonusXpRange: [26, 42],
        bonusManaRange: [12, 24],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'จดแผนที่ดวงดาวลงคัมภีร์',
        enLabel: 'Chart the Star Map',
        thHint: 'ฟื้น Mana เยอะ + XP สม่ำเสมอ',
        enHint: 'Steady XP + generous Mana recovery',
        gearDropChance: 0.18,
        potionDropChance: 0.48,
        bonusShardsRange: [12, 20],
        bonusXpRange: [22, 34],
        bonusManaRange: [24, 38],
        bonusDamageRange: [8, 14],
      },
    ],
  },
  {
    id: 'arcane_windmill_breeze',
    propKind: 'windmill',
    icon: 'wind',
    accent: '#f59e0b',
    thTitle: 'กังหันลมทุ่งหญ้าเวทมนตร์',
    enTitle: 'Arcane Meadow Windmill',
    thDesc: 'ช่างทำแป้งชราขอให้คุณช่วยเติมลมเวทย์หมุนใบพัดกังหัน แลกกับของเก่าในห้องใต้หลังคา',
    enDesc: 'An old miller asks you to boost the windmill sails in exchange for relics in the loft.',
    choices: [
      {
        id: 'bold',
        thLabel: 'ร่ายพายุลมหมุนเต็มกำลัง!',
        enLabel: 'Cast Full Gale Boost!',
        thHint: 'ลุ้นอุปกรณ์หายากจากห้องใต้หลังคา + Shards',
        enHint: 'High attic gear drop + Shards',
        gearDropChance: 0.4,
        potionDropChance: 0.44,
        bonusShardsRange: [20, 34],
        bonusXpRange: [16, 26],
        bonusManaRange: [6, 14],
        bonusDamageRange: [12, 22],
      },
      {
        id: 'wise',
        thLabel: 'ส่งลมเอื่อยๆ แล้วรับขนมปังอุ่น + น้ำยา',
        enLabel: 'Gentle Breeze & Warm Provisions',
        thHint: 'ลุ้นน้ำยาบัฟสูง + ฟื้น Mana สบายๆ',
        enHint: 'High potion reward + Mana restore',
        gearDropChance: 0.16,
        potionDropChance: 0.62,
        bonusShardsRange: [14, 24],
        bonusXpRange: [18, 28],
        bonusManaRange: [18, 30],
        bonusDamageRange: [8, 14],
      },
    ],
  },
  {
    id: 'ancient_rune_bridge_troll',
    propKind: 'stone_bridge',
    icon: 'shield',
    accent: '#22c55e',
    thTitle: 'สะพานหินรูนข้ามลำธารใส',
    enTitle: 'Ancient Rune Bridge',
    thDesc: 'โคมไฟรูนสองข้างสะพานส่องสว่างเผยหีบโบราณที่ซ่อนอยู่ใต้ซุ้มโค้งกลางลำธาร!',
    enDesc: 'Twin rune lanterns illuminate a forgotten chest wedged beneath the mossy bridge arch!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ใช้เวทย์ยกหีบขึ้นมาจากใต้สะพาน!',
        enLabel: 'Levitate the Sunken Chest!',
        thHint: 'โอกาสดรอปอุปกรณ์สูง + Shards',
        enHint: 'Strong Gear drop chance + Shards',
        gearDropChance: 0.46,
        potionDropChance: 0.36,
        bonusShardsRange: [18, 32],
        bonusXpRange: [16, 26],
        bonusManaRange: [4, 12],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'จุดโคมรูนขอพรนักเดินทาง',
        enLabel: 'Light the Wayfarer Lanterns',
        thHint: 'รับ XP & Mana อย่างมั่นคง',
        enHint: 'Reliable XP & Mana boost',
        gearDropChance: 0.16,
        potionDropChance: 0.45,
        bonusShardsRange: [14, 22],
        bonusXpRange: [22, 34],
        bonusManaRange: [20, 32],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'golden_bell_tower_chime',
    propKind: 'bell_tower',
    icon: 'bell',
    accent: '#fbbf24',
    thTitle: 'หอระฆังทองคำแห่งหุบเขา',
    enTitle: 'Golden Valley Bell Tower',
    thDesc: 'ระฆังทองโบราณกำลังสั่นสะเทือนตามคลื่นสมาธิของคุณ หากตีให้ก้องจะปลุกพลังทั้งหุบเขา!',
    enDesc: 'An ancient golden bell resonates with your focus—ringing it awakens valley magic!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ร่ายคลื่นเสียงตีระฆังให้ก้องฟ้า!',
        enLabel: 'Strike the Sky-Chime!',
        thHint: 'ตีบอสแรงมาก + ลุ้นอุปกรณ์ระดับสูง',
        enHint: 'Huge Boss DMG + high-tier Gear drop',
        gearDropChance: 0.42,
        potionDropChance: 0.38,
        bonusShardsRange: [16, 30],
        bonusXpRange: [20, 34],
        bonusManaRange: [10, 20],
        bonusDamageRange: [22, 36],
      },
      {
        id: 'wise',
        thLabel: 'นั่งฟังเสียงกังวานปรับคลื่นจิต',
        enLabel: 'Meditate on the Chime',
        thHint: 'ฟื้น Mana มหาศาล + XP สูง',
        enHint: 'Massive Mana restore + strong XP',
        gearDropChance: 0.15,
        potionDropChance: 0.46,
        bonusShardsRange: [12, 22],
        bonusXpRange: [24, 38],
        bonusManaRange: [28, 42],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'mystic_seer_fortune_tent',
    propKind: 'fortune_tent',
    icon: 'sparkles',
    accent: '#a855f7',
    thTitle: 'กระโจมนักพยากรณ์ไพ่เวทย์',
    enTitle: 'Mystic Seer\'s Caravan Tent',
    thDesc: 'แม่หมอพยากรณ์ในผ้าคลุมม่วงเชิญคุณจับไพ่ทาโรต์แห่งโชคชะตา 1 ใบโดยไม่คิดเงิน!',
    enDesc: 'A velvet-cloaked seer invites you to draw one card of arcane destiny for free!',
    choices: [
      {
        id: 'bold',
        thLabel: 'จับไพ่ "หีบสมบัติแห่งราชันย์"',
        enLabel: 'Draw "The Sovereign Vault"',
        thHint: 'ลุ้นดรอปอุปกรณ์สูงที่สุดในเกม!',
        enHint: 'Highest Gear drop roll on the road!',
        gearDropChance: 0.5,
        potionDropChance: 0.4,
        bonusShardsRange: [18, 34],
        bonusXpRange: [14, 24],
        bonusManaRange: [6, 14],
        bonusDamageRange: [14, 24],
      },
      {
        id: 'wise',
        thLabel: 'จับไพ่ "ปัญญาแห่งดารา"',
        enLabel: 'Draw "The Starlit Sage"',
        thHint: 'XP เยอะ + น้ำยาบัฟ + ฟื้น Mana',
        enHint: 'Rich XP + Potion + Mana restore',
        gearDropChance: 0.18,
        potionDropChance: 0.58,
        bonusShardsRange: [14, 24],
        bonusXpRange: [28, 42],
        bonusManaRange: [20, 32],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'amethyst_crystal_cave',
    propKind: 'crystal_cave',
    icon: 'gem',
    accent: '#c084fc',
    thTitle: 'ถ้ำผลึกอเมทิสต์เรืองแสง',
    enTitle: 'Amethyst Crystal Cavern',
    thDesc: 'ภายในถ้ำหินเต็มไปด้วยผลึกมานาสีม่วง-ฟ้า และมีศาสตราเวทย์โบราณฝังอยู่ในหินคริสตัล!',
    enDesc: 'Luminous violet crystals line the cave mouth, encasing a gleaming arcane relic!',
    choices: [
      {
        id: 'bold',
        thLabel: 'สกัดศาสตราเวทย์ออกจากหินผลึก!',
        enLabel: 'Extract the Encased Relic!',
        thHint: 'โอกาสดรอปอุปกรณ์สูงมาก + Shards จุใจ',
        enHint: 'Very high Gear drop + rich Shards',
        gearDropChance: 0.48,
        potionDropChance: 0.35,
        bonusShardsRange: [22, 38],
        bonusXpRange: [16, 26],
        bonusManaRange: [8, 16],
        bonusDamageRange: [16, 28],
      },
      {
        id: 'wise',
        thLabel: 'ดูดซับไอผลึกมานาบริเวณปากถ้ำ',
        enLabel: 'Absorb Crystal Mana Mist',
        thHint: 'ฟื้น Mana เต็มอิ่ม + Shards ปลอดภัย',
        enHint: 'Huge Mana recovery + safe Shards',
        gearDropChance: 0.16,
        potionDropChance: 0.46,
        bonusShardsRange: [18, 28],
        bonusXpRange: [18, 28],
        bonusManaRange: [26, 40],
        bonusDamageRange: [10, 16],
      },
    ],
  },
  {
    id: 'starlight_lighthouse_beacon',
    propKind: 'lighthouse',
    icon: 'sun',
    accent: '#fb7185',
    thTitle: 'ประภาคารแสงดาวริมผา',
    enTitle: 'Starlight Cliff Lighthouse',
    thDesc: 'ประภาคารสีแดงสลับขาวกำลังหมุนไฟนำทางเรือเหาะยามค่ำ ผู้เฝ้าประภาคารแบ่งปันเสบียงลับ!',
    enDesc: 'The crimson lighthouse beacon guides night airships; its keeper offers hidden supplies!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ปีนขึ้นยอดหอเติมพลังโคมแสงดาว',
        enLabel: 'Supercharge the Star Beacon',
        thHint: 'ดาเมจบอสแรง + โอกาสดรอปอุปกรณ์ดี',
        enHint: 'Heavy Boss DMG + great Gear drop',
        gearDropChance: 0.42,
        potionDropChance: 0.42,
        bonusShardsRange: [16, 28],
        bonusXpRange: [22, 36],
        bonusManaRange: [12, 22],
        bonusDamageRange: [20, 34],
      },
      {
        id: 'wise',
        thLabel: 'จิบชาร้อนฟังเรื่องเล่ากัปตันเรือเหาะ',
        enLabel: 'Share Tea with the Keeper',
        thHint: 'XP สูง + น้ำยาบัฟ + ฟื้น Mana',
        enHint: 'High XP + Potion + Mana boost',
        gearDropChance: 0.16,
        potionDropChance: 0.56,
        bonusShardsRange: [14, 24],
        bonusXpRange: [26, 40],
        bonusManaRange: [22, 34],
        bonusDamageRange: [10, 16],
      },
    ],
  },
  {
    id: 'ancient_astral_portal_gate',
    propKind: 'portal_gate',
    icon: 'sparkles',
    accent: '#38bdf8',
    thTitle: 'ประตูมิติศิลาโบราณ',
    enTitle: 'Ancient Astral Portal Gate',
    thDesc: 'ซุ้มหินสลักรูนเปิดรอยแยกสีคราม-ม่วง เผยคลังอาวุธจากต่างมิติอยู่ด้านหลังม่านแสง!',
    enDesc: 'Carved stone pillars open a swirling cyan-violet gate revealing an otherworldly vault!',
    choices: [
      {
        id: 'bold',
        thLabel: 'เอื้อมมือคว้าศาสตราข้ามมิติ!',
        enLabel: 'Reach Through the Astral Gate!',
        thHint: 'โอกาสดรอปอุปกรณ์ระดับ EPIC/LEGENDARY สูง!',
        enHint: 'High EPIC/LEGENDARY Gear drop!',
        gearDropChance: 0.5,
        potionDropChance: 0.42,
        bonusShardsRange: [20, 36],
        bonusXpRange: [20, 32],
        bonusManaRange: [8, 16],
        bonusDamageRange: [18, 32],
      },
      {
        id: 'wise',
        thLabel: 'ซึมซับพลังรูนที่เสาประตูมิติ',
        enLabel: 'Channel the Pillar Runes',
        thHint: 'รับ XP & Mana สมดุล + Shards',
        enHint: 'Balanced XP, Mana & Shards',
        gearDropChance: 0.2,
        potionDropChance: 0.46,
        bonusShardsRange: [16, 26],
        bonusXpRange: [24, 38],
        bonusManaRange: [24, 36],
        bonusDamageRange: [12, 22],
      },
    ],
  },
  {
    id: 'starfall_observatory_meteor',
    propKind: 'observatory',
    icon: 'flame',
    accent: '#f97316',
    thTitle: 'อุกกาบาตเวทย์ตกข้างหอดูดาว',
    enTitle: 'Fallen Star-Iron Meteor',
    thDesc: 'สะเก็ดดาวเหล็กเวทย์เพิ่งตกลงข้างหอดูดาว ยังร้อนระอุด้วยพลังแห่งการตีบวก!',
    enDesc: 'A fresh star-iron meteor still glows beside the observatory, brimming with arcane forge fire!',
    choices: [
      {
        id: 'bold',
        thLabel: 'หลอมสะเก็ดดาวเป็นศาสตราเวทย์!',
        enLabel: 'Forge the Star-Iron Core!',
        thHint: 'ลุ้นอาวุธหายาก + ดาเมจบอสหนักมาก',
        enHint: 'High rare weapon chance + Boss DMG',
        gearDropChance: 0.46,
        potionDropChance: 0.34,
        bonusShardsRange: [20, 36],
        bonusXpRange: [18, 28],
        bonusManaRange: [4, 12],
        bonusDamageRange: [24, 38],
      },
      {
        id: 'wise',
        thLabel: 'เก็บแร่ดาวตกไปขายที่หมู่บ้าน',
        enLabel: 'Harvest Star-Iron Shards',
        thHint: 'รับ Veil Shards ก้อนโต + XP',
        enHint: 'Huge Veil Shards payout + XP',
        gearDropChance: 0.16,
        potionDropChance: 0.42,
        bonusShardsRange: [28, 46],
        bonusXpRange: [18, 28],
        bonusManaRange: [12, 20],
        bonusDamageRange: [10, 18],
      },
    ],
  },
  {
    id: 'astral_gate_guardian_echo',
    propKind: 'portal_gate',
    icon: 'crown',
    accent: '#eab308',
    thTitle: 'เงาผู้พิทักษ์ประตูสวรรค์',
    enTitle: 'Echo of the Gate Guardian',
    thDesc: 'อัศวินแสงจากต่างมิติปรากฏหน้าประตูหิน เพื่อทดสอบพลังสมาธิของจอมเวทย์ผู้ผ่านทาง!',
    enDesc: 'A luminous knight emerges before the stone gate to test a passing mage\'s focus!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ประลองเวทย์กับเงาผู้พิทักษ์!',
        enLabel: 'Duel the Guardian Echo!',
        thHint: 'รางวัลครบชุด: อุปกรณ์ + XP + ดาเมจบอส',
        enHint: 'All-in jackpot: Gear + XP + Boss DMG',
        gearDropChance: 0.48,
        potionDropChance: 0.44,
        bonusShardsRange: [22, 38],
        bonusXpRange: [26, 40],
        bonusManaRange: [8, 16],
        bonusDamageRange: [22, 36],
      },
      {
        id: 'wise',
        thLabel: 'โค้งคำนับขอรับพรแห่งปัญญา',
        enLabel: 'Bow for the Sage Blessing',
        thHint: 'รับ XP มหาศาล + ฟื้น Mana สูงสุด',
        enHint: 'Massive XP + top Mana restoration',
        gearDropChance: 0.18,
        potionDropChance: 0.52,
        bonusShardsRange: [14, 24],
        bonusXpRange: [32, 48],
        bonusManaRange: [28, 42],
        bonusDamageRange: [12, 20],
      },
    ],
  },
  {
    id: 'arcane_mana_fountain',
    propKind: 'magic_fountain',
    icon: 'droplets',
    accent: '#38bdf8',
    thTitle: 'น้ำพุแห่งเวทย์มนตร์บรรพกาล',
    enTitle: 'Primordial Magic Fountain',
    thDesc: 'น้ำพุหินอ่อนสลักรูนทองคำกลางทางพวยพุ่งสายน้ำมานาสีฟ้าม่วง มีผลึกคริสตัลลอยหมุนเปล่งประกายอยู่เหนือยอดน้ำพุ!',
    enDesc: 'A rune-carved fountain surges with luminous cyan-violet mana streams beneath a hovering arcane crystal!',
    choices: [
      {
        id: 'bold',
        thLabel: 'ดูดซับพลังจากแกนผลึกคริสตัล!',
        enLabel: 'Channel the Hovering Crystal Core!',
        thHint: 'ฟื้น Mana สูง + โอกาสได้อุปกรณ์ + ดาเมจเสริม',
        enHint: 'Strong Mana surge + Gear chance + Bonus DMG',
        gearDropChance: 0.34,
        potionDropChance: 0.45,
        bonusShardsRange: [14, 26],
        bonusXpRange: [16, 28],
        bonusManaRange: [26, 40],
        bonusDamageRange: [18, 30],
      },
      {
        id: 'wise',
        thLabel: 'ดื่มน้ำพุแห่งเวทย์มนตร์เติมมานาเต็มเปี่ยม',
        enLabel: 'Drink Deeply to Refill Mana',
        thHint: 'ฟื้นฟู Mana มหาศาล (+40–60 MP) + ลุ้นน้ำยามานา',
        enHint: 'Massive Mana restore (+40–60 MP) + Potion chance',
        gearDropChance: 0.14,
        potionDropChance: 0.62,
        bonusShardsRange: [8, 16],
        bonusXpRange: [18, 30],
        bonusManaRange: [40, 60],
        bonusDamageRange: [8, 14],
      },
    ],
  },
];

function randInt(min: number, max: number): number {
  if (max <= min) return min;
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function getNextQuestIntervalSec(state: GameState, totalFocusSec: number): number {
  if (state.demoFastMode || totalFocusSec <= 20) {
    return 3;
  }
  const strideRank = state.talents.expedition_stride || 0;
  const speedMult = Math.max(0.55, 1 - strideRank * 0.09);

  // Target ~1-2 quests for 10-15m, ~3-4 quests for 25m, ~5-7 quests for 45-60m
  const baseSec =
    totalFocusSec <= 10 * 60
      ? 180
      : totalFocusSec <= 20 * 60
        ? 240
        : totalFocusSec <= 35 * 60
          ? 330
          : 420;
  const jitter = Math.floor((Math.random() - 0.35) * 45);
  return Math.max(60, Math.round((baseSec + jitter) * speedMult));
}

export function pickRandomJourneyQuest(recentQuestIds: string[] = []): ActiveJourneyQuest {
  const pool = JOURNEY_QUESTS.filter((q) => !recentQuestIds.includes(q.id));
  const candidates = pool.length > 0 ? pool : JOURNEY_QUESTS;
  const quest = candidates[Math.floor(Math.random() * candidates.length)] || JOURNEY_QUESTS[0];
  const now = Date.now();
  return {
    uid: `jq_${now}_${Math.random().toString(36).slice(2, 6)}`,
    quest,
    spawnedAtMs: now,
    expiresAtMs: now + 50_000,
  };
}

function rollExpeditionGearDrop(state: GameState): ArmoryItem | null {
  const lvl = Math.max(1, state.level || 1);
  const itemPowerPct = (it: ArmoryItem) => Math.round((it.xpBonus + it.dmgBonus + it.shardBonus) * 100);
  const canDropAtLevel = (it: ArmoryItem): boolean => {
    const pwr = itemPowerPct(it);
    if (lvl < 5) return (it.rarity === 'COMMON' || it.rarity === 'RARE') && pwr <= 45;
    if (lvl < 10) return it.rarity !== 'LEGENDARY' && pwr <= 68;
    if (lvl < 18) return pwr <= 88;
    return true;
  };

  const unownedExpedition = ARMORY_ITEMS.filter(
    (item) => item.source === 'expedition' && !state.ownedItems.includes(item.id) && canDropAtLevel(item)
  );
  const unownedShop = ARMORY_ITEMS.filter(
    (item) =>
      item.source === 'shop' &&
      !state.ownedItems.includes(item.id) &&
      canDropAtLevel(item) &&
      (item.unlockType !== 'level' || lvl >= Number(item.unlockValue || 1))
  );

  // Prioritize exclusive Journey-Drop weapons/armor/relics, with a chance to also discover level-appropriate shop gear
  const pool =
    unownedExpedition.length > 0 && (unownedShop.length === 0 || Math.random() < 0.85)
      ? unownedExpedition
      : unownedShop.length > 0
        ? unownedShop
        : [];

  if (pool.length === 0) return null;

  // Weight rarity smoothly by player level
  const weightFor = (rarity: ArmoryItem['rarity']): number => {
    if (rarity === 'COMMON') return lvl >= 8 ? 8 : 34;
    if (rarity === 'RARE') return lvl >= 10 ? 24 : 46;
    if (rarity === 'EPIC') return lvl >= 12 ? 40 : 24;
    return lvl >= 18 ? 28 : 14; // LEGENDARY (only in pool at Lv.10+)
  };

  const totalWeight = pool.reduce((sum, item) => sum + weightFor(item.rarity), 0);
  let r = Math.random() * totalWeight;
  for (const item of pool) {
    r -= weightFor(item.rarity);
    if (r <= 0) return item;
  }
  return pool[0];
}

function rollRandomPotion(): PotionId {
  const pool = POTIONS.map((p) => p.id);
  return pool[Math.floor(Math.random() * pool.length)] || 'elixir_xp';
}

export function resolveJourneyQuestChoice(
  state: GameState,
  activeQuest: ActiveJourneyQuest,
  choiceIndex: 0 | 1,
  lang: AppLanguage,
  autoResolved = false
): JourneyQuestOutcome {
  const quest = activeQuest.quest;
  const choice = quest.choices[choiceIndex];

  // Check shard cost; if unaffordable, gracefully fall back to Wise choice
  const effectiveChoice =
    choice.shardCost && state.shards < choice.shardCost ? quest.choices[1] : choice;
  const shardCost = effectiveChoice.shardCost || 0;

  const treasureRank = state.talents.treasure_hunter || 0;
  const alchemistRank = state.talents.alchemist_mastery || 0;
  const fortuneBrewActive =
    state.armedPotionId === 'lucky_wayfarer_brew' ||
    state.activeTimer?.armedPotionId === 'lucky_wayfarer_brew';

  const gearChanceRaw = (effectiveChoice.gearDropChance + treasureRank * 0.06) * (fortuneBrewActive ? 1.85 : 1);
  const gearChance = Math.min(0.92, gearChanceRaw);

  let droppedItem: ArmoryItem | null = null;
  if (Math.random() < gearChance) {
    droppedItem = rollExpeditionGearDrop(state);
  }

  let droppedPotionId: PotionId | null = null;
  const potionChance = Math.min(0.96, effectiveChoice.potionDropChance + treasureRank * 0.04 + alchemistRank * 0.08);
  if (!droppedItem && Math.random() < potionChance) {
    droppedPotionId = rollRandomPotion();
  } else if (droppedItem && Math.random() < 0.25 + alchemistRank * 0.06) {
    droppedPotionId = rollRandomPotion();
  }

  let bonusShards = randInt(effectiveChoice.bonusShardsRange[0], effectiveChoice.bonusShardsRange[1]) + treasureRank * 4;
  const encForXp = getCurrentEncounter(state);
  const questChapterScale = encForXp.isRaid
    ? 1.5
    : encForXp.isEndless
      ? 1.4 + Math.max(0, (encForXp.endlessFloor || 1) - 1) * 0.06
      : 1 + Math.max(0, (encForXp.chapterId || 1) - 1) * 0.12;
  const questXpMod = getEncounterXpModifier(state.level, encForXp).multiplier;
  const rawQuestXp = randInt(effectiveChoice.bonusXpRange[0], effectiveChoice.bonusXpRange[1]);
  let bonusXp = rawQuestXp > 0 ? Math.max(2, Math.round(rawQuestXp * 0.42 * questChapterScale * questXpMod)) : 0;
  let bonusMana = randInt(effectiveChoice.bonusManaRange[0], effectiveChoice.bonusManaRange[1]);
  const bonusDamage = randInt(effectiveChoice.bonusDamageRange[0], effectiveChoice.bonusDamageRange[1]);

  // Exotic Talent: Mimic Whisperer — chance to double Journey Quest Shards/XP/Mana
  const mimicRank = state.talents.mimic_whisper || 0;
  let mimicDoubled = false;
  if (mimicRank > 0) {
    const mimicChance = [0, 0.25, 0.45, 0.65][mimicRank] || 0.25;
    if (Math.random() < mimicChance) {
      bonusShards *= 2;
      bonusXp *= 2;
      bonusMana *= 2;
      mimicDoubled = true;
    }
  }

  // If player rolled a gear drop when they ALREADY own every item, grant a generous Shard jackpot instead!
  if (!droppedItem && Math.random() < gearChance * 0.35 && ARMORY_ITEMS.every((i) => state.ownedItems.includes(i.id))) {
    bonusShards += 35;
  }

  const parts: string[] = [];
  if (mimicDoubled) {
    parts.push(tx(lang, '👾 ภาษาหีบปีศาจ! รางวัลเควสคูณ 2!', '👾 Mimic Whisperer! Quest rewards DOUBLED!'));
  }
  if (droppedItem) {
    const loc = localizeArmoryItem(droppedItem, lang);
    parts.push(tx(lang, `🎁 ได้รับอุปกรณ์ [${droppedItem.rarity}] ${loc.name}!`, `🎁 Discovered [${droppedItem.rarity}] ${loc.name}!`));
  }
  if (droppedPotionId) {
    const pot = POTIONS.find((p) => p.id === droppedPotionId);
    if (pot) {
      const locPot = localizePotion(pot, lang);
      parts.push(tx(lang, `⚗️ ได้รับ ${locPot.name} x1`, `⚗️ Found ${locPot.name} x1`));
    }
  }
  if (bonusDamage > 0) parts.push(`+${bonusDamage} ${tx(lang, 'ดาเมจรอบนี้', 'Bonus DMG')}`);
  if (bonusXp > 0) parts.push(`+${bonusXp} XP`);
  if (bonusShards > 0) parts.push(`+${bonusShards} Shards`);
  if (bonusMana > 0) parts.push(`+${bonusMana} MP`);

  return {
    uid: activeQuest.uid,
    questTitle: lang === 'en' ? quest.enTitle : quest.thTitle,
    choiceLabel: lang === 'en' ? effectiveChoice.enLabel : effectiveChoice.thLabel,
    summary: parts.join(' · '),
    icon: quest.icon,
    accent: quest.accent,
    droppedItem,
    droppedPotionId,
    bonusShards,
    bonusXp,
    bonusMana,
    bonusDamage,
    shardCost,
    autoResolved,
  };
}
