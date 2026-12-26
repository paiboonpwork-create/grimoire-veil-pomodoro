import type {
  AppLanguage,
  EnemyArtKind,
  EnemyTier,
  EndlessRealmTheme,
  FlatEncounter,
  FocusCategoryId,
  RaidArenaTheme,
  RaidBossId,
} from '../types/game';

export interface RaidBossDef {
  id: RaidBossId;
  tier: 'boss';
  artKind: EnemyArtKind;
  name: string;
  thName: string;
  subtitle: string;
  thLore: string;
  enLore: string;
  weaknessCategory: FocusCategoryId;
  maxHp: number;
  rewardShards: number;
  rewardXp: number;
  bonusRunes: number;
  recommendedLevel: number;
  arenaTheme: RaidArenaTheme;
  arenaThName: string;
  arenaEnName: string;
  accent: string;
  phase2Th: string;
  phase2En: string;
  phase3Th: string;
  phase3En: string;
}

export const RAID_BOSSES: RaidBossDef[] = [
  {
    id: 'raid_abyssal_kraken',
    tier: 'boss',
    artKind: 'boss',
    name: 'Leviathan of the Abyssal Trench',
    thName: 'คราเคนห้วงสมุทรอนันต์',
    subtitle: 'WORLD RAID I · ABYSSAL TRENCH',
    thLore: 'อสูรยักษ์แห่งวิหารใต้บาดาลที่ตื่นขึ้นจากห้วงสมุทรลึก หนวดเรืองแสงของมันดึงจิตใจให้จมดิ่งสู่ความเฉื่อยชา ต้องผนึกกำลังหลายรอบโฟกัสเพื่อโค่นมัน!',
    enLore: 'An ancient deep-sea leviathan awakened within a sunken temple. Sustained focus sessions are needed to sever its abyssal grasp!',
    weaknessCategory: 'reading',
    maxHp: 950,
    rewardShards: 180,
    rewardXp: 420,
    bonusRunes: 3,
    recommendedLevel: 3,
    arenaTheme: 'abyssal_trench',
    arenaThName: 'วิหารใต้บาดาลเรืองแสง',
    arenaEnName: 'Bioluminescent Abyssal Trench',
    accent: '#22d3ee',
    phase2Th: '🌊 เฟส 2: คลื่นบาดาลคลั่ง! คราเคนเร่งออร่าเรืองแสง!',
    phase2En: '🌊 Phase 2: Abyssal Surge! The Kraken awakens its bioluminescent fury!',
    phase3Th: '⚡ เฟส 3: มหาวังวนก้นสมุทร! เหลืออีกนิดเดียวโค่นมันเลย!',
    phase3En: '⚡ Phase 3: Maelstrom Cataclysm! One final push to slay the Leviathan!',
  },
  {
    id: 'raid_magma_colossus',
    tier: 'boss',
    artKind: 'boss',
    name: 'Ignis Titan, Heart of the Caldera',
    thName: 'ยักษ์ศิลาอัคนีภูเขาไฟ',
    subtitle: 'WORLD RAID II · MOLTEN CALDERA',
    thLore: 'โกเลมภูเขาไฟบรรพกาลที่หลอมขึ้นจากแกนลาวา เกราะหินออบซิเดียนของมันทนทานต่อการโจมตีธรรมดา ต้องใช้วินัยอันร้อนแรงและเวทย์ระดับสูง!',
    enLore: 'A colossal basalt titan forged inside an active caldera. Break through its molten obsidian plating with relentless focus!',
    weaknessCategory: 'study',
    maxHp: 1450,
    rewardShards: 260,
    rewardXp: 620,
    bonusRunes: 4,
    recommendedLevel: 5,
    arenaTheme: 'magma_caldera',
    arenaThName: 'ปากปล่องภูเขาไฟลาวาเดือด',
    arenaEnName: 'Molten Obsidian Caldera',
    accent: '#fb923c',
    phase2Th: '🔥 เฟส 2: แกนภูเขาไฟปะทุ! พื้นหินลุกเป็นเปลวเพลิง!',
    phase2En: '🔥 Phase 2: Caldera Eruption! Molten fissures tear the ground!',
    phase3Th: '🌋 เฟส 3: อุกกาบาตลาวาพิโรธ! เกราะออบซิเดียนแตกร้าวแล้ว!',
    phase3En: '🌋 Phase 3: Volcanic Meltdown! Its obsidian core is fracturing!',
  },
  {
    id: 'raid_eclipse_seraph',
    tier: 'boss',
    artKind: 'boss',
    name: 'Malakor, Fallen Eclipse Seraph',
    thName: 'เซราฟแห่งคราสสุริยัน',
    subtitle: 'WORLD RAID III · ECLIPSE CATHEDRAL',
    thLore: 'ทูตสวรรค์ผู้ร่วงหล่นใต้ดวงอาทิตย์ดับแสง ณ มหาวิหารกระจกสีร้าง หอกสุริยคราสของมันทดสอบความมั่นคงของจิตใจในชั่วโมงสำคัญ',
    enLore: 'A fallen seraph beneath a blackened sun in a ruined gothic cathedral. Its eclipse lance tests the resolve of seasoned mages.',
    weaknessCategory: 'exam',
    maxHp: 2100,
    rewardShards: 360,
    rewardXp: 880,
    bonusRunes: 5,
    recommendedLevel: 8,
    arenaTheme: 'eclipse_cathedral',
    arenaThName: 'มหาวิหารคราสสุริยัน',
    arenaEnName: 'Fallen Eclipse Cathedral',
    accent: '#f59e0b',
    phase2Th: '☀️ เฟส 2: วงแหวนสุริยคราสเปิดออก! ปีกเพลิงทองแผ่เต็มวิหาร!',
    phase2En: '☀️ Phase 2: Solar Corona Unleashed! Blazing wings fill the cathedral!',
    phase3Th: '⚔️ เฟส 3: พิพากษาแห่งคราส! ซัดมหาเวทย์ปิดฉากเลย!',
    phase3En: '⚔️ Phase 3: Eclipse Judgment! Unleash your ultimate spells!',
  },
  {
    id: 'raid_chrono_behemoth',
    tier: 'boss',
    artKind: 'boss',
    name: 'Kronos-IX, The Clockwork Behemoth',
    thName: 'บีฮีมอธกลไกนิรันดร์',
    subtitle: 'WORLD RAID IV · ASTRAL CLOCKWORK VAULT',
    thLore: 'อสูรจักรกลทองเหลืองขนาดมหึมาผู้เฝ้าคลังเฟืองกาลเวลา ทุกฟันเฟืองที่หมุนบดขยี้ผู้ที่ปล่อยเวลาให้ไหลผ่านอย่างไร้จุดหมาย',
    enLore: 'A towering brass-and-sapphire colossus guarding the Astral Clockwork Vault, crushing wasted hours beneath turning gears.',
    weaknessCategory: 'work',
    maxHp: 2800,
    rewardShards: 480,
    rewardXp: 1180,
    bonusRunes: 6,
    recommendedLevel: 10,
    arenaTheme: 'chrono_vault',
    arenaThName: 'คลังเฟืองกาลเวลาดารา',
    arenaEnName: 'Astral Clockwork Vault',
    accent: '#38bdf8',
    phase2Th: '⚙️ เฟส 2: โอเวอร์คล็อกกาลเวลา! เฟืองยักษ์หมุนเร่งความเร็ว!',
    phase2En: '⚙️ Phase 2: Chrono Overclock! Colossal gears spin into overdrive!',
    phase3Th: '⏳ เฟส 3: แกนปฏิกรณ์ใกล้ระเบิด! ทุ่มพลังปิดการทำงานมัน!',
    phase3En: '⏳ Phase 3: Reactor Critical! Shut down Kronos-IX!',
  },
  {
    id: 'raid_void_emperor',
    tier: 'boss',
    artKind: 'dragon',
    name: 'Nihilus, Sovereign of the Starless Void',
    thName: 'จักรพรรดิมังกรสุญญากาศ',
    subtitle: 'WORLD RAID V · EVENT HORIZON CITADEL',
    thLore: 'ราชันย์มังกรแห่งขอบฟ้าเหตุการณ์ผู้กลืนกินดวงดาวทั้งกาแล็กซี มีเพียงมหาจอมเวทย์ระดับตำนานที่รวบรวมสมาธิครบทุกศาสตร์จึงจะพิชิตได้!',
    enLore: 'The apex void dragon ruling the Event Horizon Citadel. Only ascended archmages can withstand its singularity wrath!',
    weaknessCategory: 'notes',
    maxHp: 3600,
    rewardShards: 650,
    rewardXp: 1600,
    bonusRunes: 8,
    recommendedLevel: 12,
    arenaTheme: 'void_horizon',
    arenaThName: 'ปราการขอบฟ้าเหตุการณ์',
    arenaEnName: 'Event Horizon Void Citadel',
    accent: '#e879f9',
    phase2Th: '🌀 เฟส 2: ขอบฟ้าเหตุการณ์ขยายตัว! อัสนีสุญญากาศฟาดทั่วฟ้า!',
    phase2En: '🌀 Phase 2: Event Horizon Expanding! Void lightning cracks the cosmos!',
    phase3Th: '💀 เฟส 3: เอกภาวะกลืนดารา! ชัยชนะแห่งตำนานอยู่แค่เอื้อม!',
    phase3En: '💀 Phase 3: Starless Singularity! Legendary victory is within reach!',
  },
];

export interface EndlessMonsterDef {
  spriteId:
    | 'et_astral_sentinel'
    | 'et_void_weaver'
    | 'et_chrono_wraith'
    | 'et_starlight_phoenix'
    | 'et_eclipse_warden'
    | 'et_aether_wyrm'
    | 'et_nebula_archon';
  name: string;
  thName: string;
  tier: EnemyTier;
  artKind: EnemyArtKind;
  weaknessCategory: FocusCategoryId;
  thLore: string;
  enLore: string;
}

export const ENDLESS_TOWER_ROSTER: EndlessMonsterDef[] = [
  {
    spriteId: 'et_astral_sentinel',
    name: 'Astral Prism Sentinel',
    thName: 'อัศวินผลึกดารา',
    tier: 'monster',
    artKind: 'monster',
    weaknessCategory: 'study',
    thLore: 'ทหารผลึกแห่งหอคอยดาราอนันต์ คอยทดสอบสมาธิผู้ปีนหอคอยด้วยหอกแสงดาว',
    enLore: 'A crystalline knight of the Astral Spire who tests climbers with a prism halberd.',
  },
  {
    spriteId: 'et_void_weaver',
    name: 'Voidloom Arachnid',
    thName: 'แมงมุมถักทอสุญญากาศ',
    tier: 'monster',
    artKind: 'monster',
    weaknessCategory: 'reading',
    thLore: 'อสูรแมงมุมมิติที่ชักใยแห่งความวอกแวกขวางทางเดินในรอยแยกกาลเวลา',
    enLore: 'An eldritch void spider weaving webs of distraction across dimensional rifts.',
  },
  {
    spriteId: 'et_chrono_wraith',
    name: 'Hourglass Chrono-Wraith',
    thName: 'ภูตนาฬิกาทรายแตก',
    tier: 'elite',
    artKind: 'elite',
    weaknessCategory: 'work',
    thLore: 'วิญญาณผู้พิทักษ์ทรายกาลเวลาที่สูญหาย ทุกนาทีที่จดจ่อจะสั่นคลอนแกนนาฬิกาของมัน',
    enLore: 'A spectral keeper of shattered hourglasses weakened by every uninterrupted minute.',
  },
  {
    spriteId: 'et_starlight_phoenix',
    name: 'Starlight Nova Phoenix',
    thName: 'ฟีนิกซ์ดาราจักร',
    tier: 'miniboss',
    artKind: 'miniboss',
    weaknessCategory: 'notes',
    thLore: 'วิหคเพลิงเนบิวลาที่เกิดใหม่จากแสงดาว เฝ้าจุดเปลี่ยนผ่านสู่ชั้นที่สูงขึ้นของหอคอย',
    enLore: 'A cosmic nebula phoenix reborn from starlight, guarding the higher vaults of the tower.',
  },
  {
    spriteId: 'et_eclipse_warden',
    name: 'Umbral Gate Warden',
    thName: 'ผู้พิทักษ์ประตูคราส',
    tier: 'miniboss',
    artKind: 'miniboss',
    weaknessCategory: 'exam',
    thLore: 'อัศวินออบซิเดียนร่างยักษ์ผู้ถือดาบใหญ่สลักรูน ขวางประตูสู่ยอดหอคอยอนันต์',
    enLore: 'A horned obsidian juggernaut wielding a runic greatsword before the tower summit.',
  },
  {
    spriteId: 'et_aether_wyrm',
    name: 'Aether Crystal Wyrm',
    thName: 'มังกรอีเธอร์ผลึกแก้ว',
    tier: 'boss',
    artKind: 'dragon',
    weaknessCategory: 'open',
    thLore: 'มังกรผลึกฟ้าผู้โบยบินเหนือหอคอยดารา ทุกชั้นที่ลงท้ายด้วยเลข 5 จะต้องเผชิญหน้ากับมัน!',
    enLore: 'A crystalline sapphire dragon soaring above the Astral Spire, guarding milestone floors!',
  },
  {
    spriteId: 'et_nebula_archon',
    name: 'Nebula Celestial Archon',
    thName: 'อาร์คอนแห่งเนบิวลา',
    tier: 'boss',
    artKind: 'boss',
    weaknessCategory: 'study',
    thLore: 'มหาเทพหกปีกผู้ถือดวงดาวคู่แห่งบัลลังก์เมฆาดารา บอสใหญ่ประจำทุกๆ 10 ชั้นของหอคอยอนันต์!',
    enLore: 'A six-winged celestial archon wielding twin stars, supreme guardian of every 10th Endless floor!',
  },
];

export const ENDLESS_REALM_META: Record<
  EndlessRealmTheme,
  { thName: string; enName: string; accent: string; descTh: string; descEn: string }
> = {
  astral_spire: {
    thName: 'หอคอยดาราอนันต์',
    enName: 'Astral Observatory Spire',
    accent: '#38bdf8',
    descTh: 'ท้องฟ้าเนบิวลาสีคราม เสาผลึกดาราลอยฟ้า และม่านแสงออโรรา',
    descEn: 'Indigo nebula vault, levitating crystal obelisks & aurora ribbons',
  },
  chrono_rift: {
    thName: 'รอยแยกมิติสุญญากาศ',
    enName: 'Chrono-Void Rift Hall',
    accent: '#c084fc',
    descTh: 'ห้วงมิติสีม่วงอมชมพู ศิลาลอยกลางอากาศ และประกายเวลานับถอยหลัง',
    descEn: 'Amethyst dimensional rift, shattered monoliths & rising void embers',
  },
  celestial_summit: {
    thName: 'บัลลังก์เมฆาดารา',
    enName: 'Celestial Sanctum Summit',
    accent: '#fbbf24',
    descTh: 'ทะเลเมฆทองเหนือหมู่ดาว ซุ้มเสาหินอ่อนสวรรค์ และละอองแสงสุริยะ',
    descEn: 'Golden cloud sea above the stars, floating marble colonnades & sun-motes',
  },
};

export function getEndlessRealmForFloor(floor: number): EndlessRealmTheme {
  const safeFloor = Math.max(1, Math.floor(floor || 1));
  const idx = Math.floor((safeFloor - 1) / 3) % 3;
  if (idx === 0) return 'astral_spire';
  if (idx === 1) return 'chrono_rift';
  return 'celestial_summit';
}

export function getRaidBossDef(id: RaidBossId): RaidBossDef {
  return RAID_BOSSES.find((r) => r.id === id) || RAID_BOSSES[0];
}

export function getRaidEncounter(id: RaidBossId): FlatEncounter {
  const def = getRaidBossDef(id);
  const idx = RAID_BOSSES.findIndex((r) => r.id === def.id);
  return {
    id: def.id,
    spriteId: def.id,
    tier: 'boss',
    artKind: def.artKind,
    name: def.name,
    thName: def.thName,
    subtitle: def.subtitle,
    lore: def.thLore,
    weaknessCategory: def.weaknessCategory,
    maxHp: def.maxHp,
    rewardShards: def.rewardShards,
    rewardXp: def.rewardXp,
    chapterId: 100 + idx + 1,
    chapterRoman: 'RAID',
    chapterName: def.arenaThName,
    chapterEn: def.arenaEnName,
    chapterTint: 'none',
    indexInChapter: idx + 1,
    totalInChapter: RAID_BOSSES.length,
    flatIndex: 200 + idx,
    isRaid: true,
    raidBossId: def.id,
    raidArenaTheme: def.arenaTheme,
    raidRecommendedLevel: def.recommendedLevel,
    raidBonusRunes: def.bonusRunes,
  };
}

export function getRaidPhaseInfo(
  currentDmg: number,
  maxHp: number,
  raidId: RaidBossId,
  lang: AppLanguage = 'th'
): { phase: 1 | 2 | 3; label: string; color: string; callout: string } {
  const def = getRaidBossDef(raidId);
  const remainRatio = Math.max(0, maxHp - currentDmg) / Math.max(1, maxHp);
  if (remainRatio <= 0.2) {
    return {
      phase: 3,
      label: lang === 'en' ? 'PHASE 3 · CATACLYSM' : 'เฟส 3 · วิกฤตมหาเวทย์',
      color: '#f43f5e',
      callout: lang === 'en' ? def.phase3En : def.phase3Th,
    };
  }
  if (remainRatio <= 0.5) {
    return {
      phase: 2,
      label: lang === 'en' ? 'PHASE 2 · ENRAGED' : 'เฟส 2 · อสูรคลั่ง',
      color: '#f97316',
      callout: lang === 'en' ? def.phase2En : def.phase2Th,
    };
  }
  return {
    phase: 1,
    label: lang === 'en' ? 'PHASE 1 · AWAKENED' : 'เฟส 1 · ตื่นบรรทม',
    color: def.accent,
    callout: lang === 'en' ? def.enLore : def.thLore,
  };
}
