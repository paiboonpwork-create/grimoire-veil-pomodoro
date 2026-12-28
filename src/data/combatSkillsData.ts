import type { PetId } from '../types/game';
import type { Pixel32EnemySpriteId, Pixel32VfxKind } from '../services/pixel32Assets';

export interface PetCombatSkillDef {
  id: string;
  thName: string;
  enName: string;
  thDesc: string;
  enDesc: string;
  vfxKey: string; // Key in CUSTOM_SPELL_VFX_KEYS (8-frame 512x64 sheet)
  projectileVfx: Pixel32VfxKind;
  color: string;
  dmgMult: number; // Multiplier on pet base damage
  healHero?: number; // Instant HP healed to hero during fight
  delayEnemyTicks?: number; // Chill / Blind / Stun delay added to enemyCounterCooldown
  guardBoost?: number; // Extra guard chance for hero's next incoming hit (0..0.4)
  hasteHeroTicks?: number; // Reduces hero's attackCooldown
  burnTicks?: number; // Applies DoT burn ticks to enemy
  guaranteedCrit?: boolean;
}

export const PET_COMBAT_SKILLS: Record<PetId, PetCombatSkillDef> = {
  arcane_owl: {
    id: 'rune_insight',
    thName: 'ศรตรารูน',
    enName: 'Rune Insight',
    thDesc: 'ยิงศรรูน 1.35x DMG + ฟื้นฟู +4 HP และเพิ่มโอกาส Guard +15%',
    enDesc: '1.35x DMG rune volley, +4 HP & +15% next Guard',
    vfxKey: 'runesmith_basic',
    projectileVfx: 'sparkle',
    color: '#38bdf8',
    dmgMult: 1.35,
    healHero: 4,
    guardBoost: 0.15,
  },
  ember_drake: {
    id: 'ember_flare',
    thName: 'เพลิงคำราม',
    enName: 'Ember Flare',
    thDesc: 'พ่นเพลิงมังกร 1.6x DMG + เผาไหม้ศัตรูต่อเนื่อง 2 รอบ',
    enDesc: '1.6x DMG dragonfire + inflicts 2 Burn ticks',
    vfxKey: 'pyromancer_basic',
    projectileVfx: 'fire',
    color: '#fb923c',
    dmgMult: 1.6,
    burnTicks: 2,
  },
  frost_wolf: {
    id: 'frostbite_fang',
    thName: 'เขี้ยวเหมันต์',
    enName: 'Frostbite Fang',
    thDesc: 'กัดเยือกแข็ง 1.45x DMG + แช่แข็งหน่วงการโจมตีศัตรู',
    enDesc: '1.45x DMG frost strike + Chills enemy counterattack',
    vfxKey: 'pet_frost_fang',
    projectileVfx: 'sparkle',
    color: '#67e8f9',
    dmgMult: 1.45,
    delayEnemyTicks: 28,
  },
  shadow_cat: {
    id: 'moonshadow_rend',
    thName: 'กรงเล็บเงาจันทร์',
    enName: 'Moonshadow Rend',
    thDesc: 'ฟันเงาราตรี 1.55x DMG การันตีคริติคอล (×1.5)!',
    enDesc: '1.55x DMG shadow slash with Guaranteed Crit (x1.5)',
    vfxKey: 'pet_shadow_claw',
    projectileVfx: 'magic_orb',
    color: '#a855f7',
    dmgMult: 1.55,
    guaranteedCrit: true,
  },
  crystal_slime: {
    id: 'prism_barrier',
    thName: 'เกราะผลึกแก้ว',
    enName: 'Prism Barrier',
    thDesc: 'ระเบิดผลึก 1.25x DMG + ฮีล +6 HP และเพิ่ม Guard +35%',
    enDesc: '1.25x DMG prism pulse, +6 HP & +35% next Guard',
    vfxKey: 'paladin_sage_basic',
    projectileVfx: 'sparkle',
    color: '#38bdf8',
    dmgMult: 1.25,
    healHero: 6,
    guardBoost: 0.35,
  },
  spirit_fox: {
    id: 'kitsune_mending',
    thName: 'จิ้งจอกฟื้นวิญญาณ',
    enName: 'Kitsune Mending',
    thDesc: 'เปลวไฟวิญญาณ 1.3x DMG + ฟื้นฟูพลังชีวิตฮีโร่ +10 HP กลางไฟต์',
    enDesc: '1.3x DMG spirit flare + restores +10 Hero HP mid-battle',
    vfxKey: 'summoner_basic',
    projectileVfx: 'heal_aura',
    color: '#f9a8d4',
    dmgMult: 1.3,
    healHero: 10,
  },
  mini_phoenix: {
    id: 'solar_rebirth',
    thName: 'ปีกสุริยันฟีนิกซ์',
    enName: 'Solar Rebirth',
    thDesc: 'เพลิงสุริยัน 1.65x DMG + เผาไหม้ 2 รอบ + ฮีลฮีโร่ +8 HP',
    enDesc: '1.65x DMG solar flame + 2 Burn ticks + heals +8 HP',
    vfxKey: 'pyromancer_rank2',
    projectileVfx: 'fire',
    color: '#fbbf24',
    dmgMult: 1.65,
    healHero: 8,
    burnTicks: 2,
  },
  star_sprite: {
    id: 'starlight_shower',
    thName: 'ฝนดาวตกจิ๋ว',
    enName: 'Starlight Shower',
    thDesc: 'ฝนดาวตก 1.75x DMG + ฮีล +6 HP และหน่วงศัตรูด้วยแสงดาว',
    enDesc: '1.75x DMG starfall, +6 HP & dazzles enemy attack',
    vfxKey: 'astromancer_rank2',
    projectileVfx: 'sparkle',
    color: '#fef08a',
    dmgMult: 1.75,
    healHero: 6,
    delayEnemyTicks: 18,
  },
  abyssal_octoling: {
    id: 'abyssal_ink',
    thName: 'หมึกมรณะบาดาล',
    enName: 'Abyssal Ink Splash',
    thDesc: 'พ่นหมึกบาดาล 1.5x DMG + ทำให้ศัตรูตาบอดชะงัก + Guard +20%',
    enDesc: '1.5x DMG abyssal ink + Blinds enemy (+20% Guard)',
    vfxKey: 'pet_ink_splash',
    projectileVfx: 'water_splash',
    color: '#22d3ee',
    dmgMult: 1.5,
    delayEnemyTicks: 34,
    guardBoost: 0.2,
  },
  clockwork_owl: {
    id: 'chrono_overclock',
    thName: 'เฟืองสายฟ้าโอเวอร์ไดรฟ์',
    enName: 'Chrono Overclock',
    thDesc: 'ช็อตสายฟ้า 1.55x DMG + เร่งคูลดาวน์ให้ฮีโร่ร่ายเวทย์ไวขึ้น',
    enDesc: '1.55x DMG volt strike + Hastes hero next spell cast',
    vfxKey: 'chronomancer_basic',
    projectileVfx: 'lightning',
    color: '#facc15',
    dmgMult: 1.55,
    hasteHeroTicks: 14,
  },
  lunar_dryad: {
    id: 'lunar_blossom',
    thName: 'หยาดน้ำค้างจันทรา',
    enName: 'Lunar Blossom',
    thDesc: 'กลีบพฤกษา 1.35x DMG + ฟื้นฟู +12 HP + หน่วงศัตรู',
    enDesc: '1.35x DMG lunar petals + heals +12 HP + slows enemy',
    vfxKey: 'pet_lunar_blossom',
    projectileVfx: 'heal_aura',
    color: '#4ade80',
    dmgMult: 1.35,
    healHero: 12,
    delayEnemyTicks: 20,
  },
  void_wyrmling: {
    id: 'void_singularity',
    thName: 'คมเขี้ยวสุญญากาศ',
    enName: 'Void Singularity',
    thDesc: 'ระเบิดห้วงมิติ 1.95x DMG การันตีคริติคอลและกระแทกศัตรูถอย!',
    enDesc: '1.95x DMG cosmic rift burst with Guaranteed Crit!',
    vfxKey: 'voidweaver_ultimate',
    projectileVfx: 'magic_orb',
    color: '#c084fc',
    dmgMult: 1.95,
    guaranteedCrit: true,
  },
};

export interface EnemySignatureSkillDef {
  thName: string;
  enName: string;
  vfxKey: string; // Key in CUSTOM_SPELL_VFX_KEYS rendered over Hero on impact
  projectileVfx: Pixel32VfxKind;
  color: string;
  dmgMult: number; // Multiplier on monsterAtk
  slowHeroTicks?: number; // Slightly delays hero's next cast if unguarded
  heavyShake?: boolean;
}

const EXACT_ENEMY_SKILLS: Partial<Record<Pixel32EnemySpriteId, EnemySignatureSkillDef>> = {
  // 5 Raid Bosses
  raid_abyssal_kraken: {
    thName: 'คลื่นยักษ์เหวสมุทร',
    enName: 'Abyssal Maelstrom',
    vfxKey: 'boss_kraken_tentacle',
    projectileVfx: 'water_splash',
    color: '#38bdf8',
    dmgMult: 1.35,
    heavyShake: true,
  },
  raid_magma_colossus: {
    thName: 'ค้อนศิลาหลอมละลาย',
    enName: 'Magma Cataclysm',
    vfxKey: 'geomancer_ultimate',
    projectileVfx: 'fire',
    color: '#f97316',
    dmgMult: 1.4,
    heavyShake: true,
  },
  raid_eclipse_seraph: {
    thName: 'หอกพิพากษาคราส',
    enName: 'Eclipse Judgment',
    vfxKey: 'boss_eclipse_spear',
    projectileVfx: 'fire',
    color: '#fbbf24',
    dmgMult: 1.4,
    heavyShake: true,
  },
  raid_chrono_behemoth: {
    thName: 'คลื่นหยุดกาลเวลา',
    enName: 'Temporal Rupture',
    vfxKey: 'chronomancer_ultimate',
    projectileVfx: 'lightning',
    color: '#60a5fa',
    dmgMult: 1.3,
    slowHeroTicks: 10,
    heavyShake: true,
  },
  raid_void_emperor: {
    thName: 'มหาหลุมดำอนันต์',
    enName: 'Imperial Singularity',
    vfxKey: 'voidweaver_rank3',
    projectileVfx: 'magic_orb',
    color: '#a855f7',
    dmgMult: 1.45,
    heavyShake: true,
  },

  // 7 Endless Tower Bosses
  et_astral_sentinel: {
    thName: 'หอกผลึกดารา',
    enName: 'Astral Prism Lance',
    vfxKey: 'astromancer_basic',
    projectileVfx: 'sparkle',
    color: '#38bdf8',
    dmgMult: 1.25,
  },
  et_void_weaver: {
    thName: 'ใยสุญญากาศ',
    enName: 'Voidloom Snare',
    vfxKey: 'voidweaver_rank2',
    projectileVfx: 'magic_orb',
    color: '#c084fc',
    dmgMult: 1.25,
    slowHeroTicks: 8,
  },
  et_chrono_wraith: {
    thName: 'ทรายกาลเวลาแตก',
    enName: 'Shattered Hourglass',
    vfxKey: 'chronomancer_rank2',
    projectileVfx: 'magic_orb',
    color: '#60a5fa',
    dmgMult: 1.25,
    slowHeroTicks: 8,
  },
  et_starlight_phoenix: {
    thName: 'เพลิงดาราจักร',
    enName: 'Starlight Nova',
    vfxKey: 'pyromancer_ultimate',
    projectileVfx: 'fire',
    color: '#fb923c',
    dmgMult: 1.3,
  },
  et_eclipse_warden: {
    thName: 'ดาบคราสทมิฬ',
    enName: 'Umbral Cleave',
    vfxKey: 'boss_stagnation_chains',
    projectileVfx: 'slash',
    color: '#f43f5e',
    dmgMult: 1.3,
  },
  et_aether_wyrm: {
    thName: 'ลมหายใจผลึกอีเธอร์',
    enName: 'Aether Crystal Breath',
    vfxKey: 'cryomancer_ultimate',
    projectileVfx: 'sparkle',
    color: '#67e8f9',
    dmgMult: 1.35,
    heavyShake: true,
  },
  et_nebula_archon: {
    thName: 'มหาพายุเนบิวลา',
    enName: 'Nebula Supernova',
    vfxKey: 'boss_genesis_nova',
    projectileVfx: 'magic_orb',
    color: '#e879f9',
    dmgMult: 1.4,
    heavyShake: true,
  },

  // 10 Chapter Bosses
  c1_boss: {
    thName: 'โซ่ตรวนหยุดนิ่ง',
    enName: 'Chains of Stagnation',
    vfxKey: 'boss_stagnation_chains',
    projectileVfx: 'magic_orb',
    color: '#f59e0b',
    dmgMult: 1.25,
    slowHeroTicks: 6,
  },
  c2_boss: {
    thName: 'เคียวลูกตุ้มเวลา',
    enName: 'Pendulum Reap',
    vfxKey: 'chronomancer_rank2',
    projectileVfx: 'slash',
    color: '#38bdf8',
    dmgMult: 1.28,
  },
  c3_boss: {
    thName: 'พายุม่านหมอก',
    enName: 'Veil Tempest',
    vfxKey: 'illusionist_ultimate',
    projectileVfx: 'magic_orb',
    color: '#a78bfa',
    dmgMult: 1.3,
  },
  c4_boss: {
    thName: 'สุริยุปราคาอนันต์',
    enName: 'Eternal Eclipse Flare',
    vfxKey: 'boss_eclipse_spear',
    projectileVfx: 'fire',
    color: '#fbbf24',
    dmgMult: 1.35,
    heavyShake: true,
  },
  c5_boss: {
    thName: 'เพลิงมังกรดารา',
    enName: 'Astral Wyrmfire',
    vfxKey: 'dragonmage_ultimate',
    projectileVfx: 'fire',
    color: '#f97316',
    dmgMult: 1.38,
    heavyShake: true,
  },
  c6_boss: {
    thName: 'ตรีศูลมหาสมุทร',
    enName: 'Trench Sovereign Surge',
    vfxKey: 'hydromancer_rank3',
    projectileVfx: 'water_splash',
    color: '#22d3ee',
    dmgMult: 1.38,
    heavyShake: true,
  },
  c7_boss: {
    thName: 'รากพฤกษาพันปี',
    enName: 'World-Treant Wrath',
    vfxKey: 'druid_rank3',
    projectileVfx: 'magic_orb',
    color: '#4ade80',
    dmgMult: 1.38,
    heavyShake: true,
  },
  c8_boss: {
    thName: 'ปืนใหญ่อีเธอร์สกายฟอร์จ',
    enName: 'Skyforge Aether Cannon',
    vfxKey: 'artificer_rank3',
    projectileVfx: 'lightning',
    color: '#38bdf8',
    dmgMult: 1.4,
    heavyShake: true,
  },
  c9_boss: {
    thName: 'ลำแสงกระจกนิรันดร์',
    enName: 'Eternity Prism Array',
    vfxKey: 'illusionist_rank3',
    projectileVfx: 'sparkle',
    color: '#c084fc',
    dmgMult: 1.4,
    heavyShake: true,
  },
  c10_boss: {
    thName: 'มหาปฐมกาลเอกภพ',
    enName: 'Astral Genesis Nova',
    vfxKey: 'boss_genesis_nova',
    projectileVfx: 'fire',
    color: '#fde047',
    dmgMult: 1.45,
    heavyShake: true,
  },

  // 4 Classic Bosses
  boss_lich: {
    thName: 'คำสาปมรณะ',
    enName: 'Soul Blight',
    vfxKey: 'necromancer_ultimate',
    projectileVfx: 'magic_orb',
    color: '#2dd4bf',
    dmgMult: 1.3,
  },
  boss_dragon: {
    thName: 'ลมหายใจมังกรเพลิง',
    enName: 'Crimson Dragonbreath',
    vfxKey: 'dragonmage_basic',
    projectileVfx: 'fire',
    color: '#ef4444',
    dmgMult: 1.35,
    heavyShake: true,
  },
  boss_hydra: {
    thName: 'พิษไฮดราสามหัว',
    enName: 'Tri-Venom Deluge',
    vfxKey: 'alchemist_ultimate',
    projectileVfx: 'water_splash',
    color: '#84cc16',
    dmgMult: 1.32,
  },
  boss_demon: {
    thName: 'ดาบเพลิงอเวจี',
    enName: 'Infernal Execution',
    vfxKey: 'bloodmage_ultimate',
    projectileVfx: 'fire',
    color: '#f43f5e',
    dmgMult: 1.38,
    heavyShake: true,
  },
};

export function resolveEnemySignatureSkill(spriteId: Pixel32EnemySpriteId): EnemySignatureSkillDef {
  const exact = EXACT_ENEMY_SKILLS[spriteId];
  if (exact) return exact;

  // Chapter-themed signature skills for regular / elite / miniboss enemies
  if (spriteId.startsWith('c6_')) {
    return {
      thName: 'คลื่นบาดาล',
      enName: 'Abyssal Tide',
      vfxKey: 'hydromancer_basic',
      projectileVfx: 'water_splash',
      color: '#38bdf8',
      dmgMult: 1.2,
    };
  }
  if (spriteId.startsWith('c7_')) {
    return {
      thName: 'สปอร์หนามพฤกษา',
      enName: 'Briar Spore Burst',
      vfxKey: 'druid_basic',
      projectileVfx: 'magic_orb',
      color: '#4ade80',
      dmgMult: 1.2,
    };
  }
  if (spriteId.startsWith('c8_')) {
    return {
      thName: 'ประจุสายฟ้าจักรกล',
      enName: 'Voltstream Spark',
      vfxKey: 'artificer_basic',
      projectileVfx: 'lightning',
      color: '#facc15',
      dmgMult: 1.22,
    };
  }
  if (spriteId.startsWith('c9_')) {
    return {
      thName: 'เศษกระจกมายา',
      enName: 'Mirror Shard Volley',
      vfxKey: 'illusionist_basic',
      projectileVfx: 'sparkle',
      color: '#c084fc',
      dmgMult: 1.22,
    };
  }
  if (spriteId.startsWith('c10_')) {
    return {
      thName: 'ดาวหางทมิฬ',
      enName: 'Cosmic Comet Strike',
      vfxKey: 'astromancer_basic',
      projectileVfx: 'sparkle',
      color: '#fde047',
      dmgMult: 1.25,
    };
  }
  if (spriteId.startsWith('c4_') || spriteId.startsWith('c5_')) {
    return {
      thName: 'เพลิงเงาคราส',
      enName: 'Umbral Flare',
      vfxKey: 'bloodmage_basic',
      projectileVfx: 'fire',
      color: '#fb7185',
      dmgMult: 1.22,
    };
  }
  if (spriteId.startsWith('c2_') || spriteId.startsWith('c3_')) {
    return {
      thName: 'คลื่นรบกวนสมาธิ',
      enName: 'Static Hex',
      vfxKey: 'voidweaver_basic',
      projectileVfx: 'magic_orb',
      color: '#a855f7',
      dmgMult: 1.18,
    };
  }
  if (spriteId === 'miniboss_vampire' || spriteId === 'monster_bat') {
    return {
      thName: 'คมเขี้ยวโลหิต',
      enName: 'Crimson Fang',
      vfxKey: 'bloodmage_basic',
      projectileVfx: 'slash',
      color: '#f43f5e',
      dmgMult: 1.22,
    };
  }
  if (spriteId === 'miniboss_knight' || spriteId === 'elite_skeleton' || spriteId === 'elite_orc') {
    return {
      thName: 'ดาบกระแทกศิลา',
      enName: 'Brutal Cleave',
      vfxKey: 'spellblade_basic',
      projectileVfx: 'slash',
      color: '#f97316',
      dmgMult: 1.22,
    };
  }
  if (spriteId === 'monster_mushroom' || spriteId === 'monster_slime') {
    return {
      thName: 'ฟองพิษอาร์เคน',
      enName: 'Toxic Spore Splash',
      vfxKey: 'alchemist_basic',
      projectileVfx: 'magic_orb',
      color: '#84cc16',
      dmgMult: 1.16,
    };
  }
  return {
    thName: 'จู่โจมเงามืด',
    enName: 'Shadow Strike',
    vfxKey: 'neutral_bolt',
    projectileVfx: 'magic_orb',
    color: '#f43f5e',
    dmgMult: 1.18,
  };
}
