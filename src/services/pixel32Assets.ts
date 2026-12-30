import type { ClassRank, EnemyArtKind, MageClassId, PetId, TravelPropKind } from '../types/game';

export type Pixel32VfxKind =
  | 'magic_orb'
  | 'fire'
  | 'lightning'
  | 'slash'
  | 'explosion'
  | 'hit_impact'
  | 'sparkle'
  | 'portal'
  | 'heal_aura'
  | 'water_splash'
  | 'coin_spin';

export type Pixel32TileKind =
  | 'grass'
  | 'cobblestone'
  | 'dirt'
  | 'stone'
  | 'dungeon'
  | 'lava'
  | 'snow'
  | 'water';

export type Pixel32EnemySpriteId =
  | 'monster_slime'
  | 'monster_goblin'
  | 'monster_bat'
  | 'monster_wolf'
  | 'monster_mushroom'
  | 'monster_ghost'
  | 'elite_skeleton'
  | 'elite_golem'
  | 'elite_orc'
  | 'elite_mimic'
  | 'miniboss_knight'
  | 'miniboss_vampire'
  | 'boss_lich'
  | 'boss_dragon'
  | 'boss_hydra'
  | 'boss_demon'
  | 'c1_m1'
  | 'c1_m2'
  | 'c1_m3'
  | 'c1_mb'
  | 'c1_e1'
  | 'c1_boss'
  | 'c2_m1'
  | 'c2_m2'
  | 'c2_m3'
  | 'c2_mb'
  | 'c2_e1'
  | 'c2_boss'
  | 'c3_m1'
  | 'c3_m2'
  | 'c3_m3'
  | 'c3_mb'
  | 'c3_e1'
  | 'c3_boss'
  | 'c4_m1'
  | 'c4_m2'
  | 'c4_m3'
  | 'c4_mb'
  | 'c4_e1'
  | 'c4_boss'
  | 'c5_m1'
  | 'c5_m2'
  | 'c5_m3'
  | 'c5_mb'
  | 'c5_e1'
  | 'c5_boss'
  | 'et_astral_sentinel'
  | 'et_void_weaver'
  | 'et_chrono_wraith'
  | 'et_starlight_phoenix'
  | 'et_eclipse_warden'
  | 'et_aether_wyrm'
  | 'et_nebula_archon'
  | 'raid_abyssal_kraken'
  | 'raid_magma_colossus'
  | 'raid_eclipse_seraph'
  | 'raid_chrono_behemoth'
  | 'raid_void_emperor'
  | 'c6_m1' | 'c6_m2' | 'c6_m3' | 'c6_mb' | 'c6_e1' | 'c6_boss'
  | 'c7_m1' | 'c7_m2' | 'c7_m3' | 'c7_mb' | 'c7_e1' | 'c7_boss'
  | 'c8_m1' | 'c8_m2' | 'c8_m3' | 'c8_mb' | 'c8_e1' | 'c8_boss'
  | 'c9_m1' | 'c9_m2' | 'c9_m3' | 'c9_mb' | 'c9_e1' | 'c9_boss'
  | 'c10_m1' | 'c10_m2' | 'c10_m3' | 'c10_mb' | 'c10_e1' | 'c10_boss';

export type VillagePropKind =
  | 'village_inn'
  | 'village_inn_grand'
  | 'village_house'
  | 'village_sign'
  | 'village_library'
  | 'village_forge'
  | 'village_garden';

interface CachedSprite {
  img: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
}

const spriteCache = new Map<string, CachedSprite>();

export function getSpriteBaseUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? `${base}sprites/` : `${base}/sprites/`;
}

export function getPixel32Image(relativePath: string): HTMLImageElement | null {
  const existing = spriteCache.get(relativePath);
  if (existing) {
    return existing.loaded && !existing.failed ? existing.img : null;
  }

  const img = new Image();
  const entry: CachedSprite = { img, loaded: false, failed: false };
  spriteCache.set(relativePath, entry);

  img.onload = () => {
    entry.loaded = true;
  };
  img.onerror = () => {
    entry.failed = true;
  };
  img.src = `${getSpriteBaseUrl()}${relativePath}`;
  return null;
}

export function getHeroSpriteSheet(classId: MageClassId, rank: ClassRank): HTMLImageElement | null {
  return getPixel32Image(`heroes/${classId}_r${rank}.png`);
}

export function getPetSpriteSheet(petId: PetId): HTMLImageElement | null {
  return getPixel32Image(`pets/${petId}.png`);
}

export function isLargeBossSprite(spriteId: Pixel32EnemySpriteId): boolean {
  return (
    spriteId === 'boss_dragon' ||
    spriteId === 'boss_hydra' ||
    spriteId === 'boss_demon' ||
    spriteId === 'c1_boss' ||
    spriteId === 'c2_m2' ||
    spriteId === 'c2_boss' ||
    spriteId === 'c3_boss' ||
    spriteId === 'c4_e1' ||
    spriteId === 'c4_boss' ||
    spriteId === 'c5_boss' ||
    spriteId === 'c6_e1' ||
    spriteId === 'c6_boss' ||
    spriteId === 'c7_boss' ||
    spriteId === 'c8_boss' ||
    spriteId === 'c9_boss' ||
    spriteId === 'c10_boss' ||
    spriteId === 'et_aether_wyrm' ||
    spriteId === 'et_nebula_archon' ||
    spriteId === 'raid_abyssal_kraken' ||
    spriteId === 'raid_magma_colossus' ||
    spriteId === 'raid_eclipse_seraph' ||
    spriteId === 'raid_chrono_behemoth' ||
    spriteId === 'raid_void_emperor'
  );
}

const ENCOUNTER_SPRITE_MAP: Record<string, Pixel32EnemySpriteId> = {
  c1_m1: 'c1_m1', c1_m2: 'c1_m2', c1_m3: 'c1_m3', c1_mb: 'c1_mb', c1_e1: 'c1_e1', c1_boss: 'c1_boss',
  c2_m1: 'c2_m1', c2_m2: 'c2_m2', c2_m3: 'c2_m3', c2_mb: 'c2_mb', c2_e1: 'c2_e1', c2_boss: 'c2_boss',
  c3_m1: 'c3_m1', c3_m2: 'c3_m2', c3_m3: 'c3_m3', c3_mb: 'c3_mb', c3_e1: 'c3_e1', c3_boss: 'c3_boss',
  c4_m1: 'c4_m1', c4_m2: 'c4_m2', c4_m3: 'c4_m3', c4_mb: 'c4_mb', c4_e1: 'c4_e1', c4_boss: 'c4_boss',
  c5_m1: 'c5_m1', c5_m2: 'c5_m2', c5_m3: 'c5_m3', c5_mb: 'c5_mb', c5_e1: 'c5_e1', c5_boss: 'c5_boss',
  c6_m1: 'c6_m1', c6_m2: 'c6_m2', c6_m3: 'c6_m3', c6_mb: 'c6_mb', c6_e1: 'c6_e1', c6_boss: 'c6_boss',
  c7_m1: 'c7_m1', c7_m2: 'c7_m2', c7_m3: 'c7_m3', c7_mb: 'c7_mb', c7_e1: 'c7_e1', c7_boss: 'c7_boss',
  c8_m1: 'c8_m1', c8_m2: 'c8_m2', c8_m3: 'c8_m3', c8_mb: 'c8_mb', c8_e1: 'c8_e1', c8_boss: 'c8_boss',
  c9_m1: 'c9_m1', c9_m2: 'c9_m2', c9_m3: 'c9_m3', c9_mb: 'c9_mb', c9_e1: 'c9_e1', c9_boss: 'c9_boss',
  c10_m1: 'c10_m1', c10_m2: 'c10_m2', c10_m3: 'c10_m3', c10_mb: 'c10_mb', c10_e1: 'c10_e1', c10_boss: 'c10_boss',
  et_astral_sentinel: 'et_astral_sentinel',
  et_void_weaver: 'et_void_weaver',
  et_chrono_wraith: 'et_chrono_wraith',
  et_starlight_phoenix: 'et_starlight_phoenix',
  et_eclipse_warden: 'et_eclipse_warden',
  et_aether_wyrm: 'et_aether_wyrm',
  et_nebula_archon: 'et_nebula_archon',
  raid_abyssal_kraken: 'raid_abyssal_kraken',
  raid_magma_colossus: 'raid_magma_colossus',
  raid_eclipse_seraph: 'raid_eclipse_seraph',
  raid_chrono_behemoth: 'raid_chrono_behemoth',
  raid_void_emperor: 'raid_void_emperor',
};

export function resolveEnemySpriteId(
  artKind: EnemyArtKind,
  encounterId: string,
  explicitSpriteId?: string
): Pixel32EnemySpriteId {
  if (explicitSpriteId && ENCOUNTER_SPRITE_MAP[explicitSpriteId]) {
    return ENCOUNTER_SPRITE_MAP[explicitSpriteId];
  }
  if (ENCOUNTER_SPRITE_MAP[encounterId]) {
    return ENCOUNTER_SPRITE_MAP[encounterId];
  }
  let hash = 0;
  for (let i = 0; i < encounterId.length; i++) {
    hash = (hash * 31 + encounterId.charCodeAt(i)) | 0;
  }
  const h = Math.abs(hash);
  if (artKind === 'dragon') return 'boss_dragon';
  if (artKind === 'boss') {
    const bosses: Pixel32EnemySpriteId[] = ['boss_lich', 'boss_hydra', 'boss_demon'];
    return bosses[h % bosses.length];
  }
  if (artKind === 'miniboss') {
    return h % 2 === 0 ? 'miniboss_knight' : 'miniboss_vampire';
  }
  if (artKind === 'elite') {
    const elites: Pixel32EnemySpriteId[] = ['elite_skeleton', 'elite_golem', 'elite_orc', 'elite_mimic'];
    return elites[h % elites.length];
  }
  const normals: Pixel32EnemySpriteId[] = [
    'monster_slime',
    'monster_goblin',
    'monster_bat',
    'monster_wolf',
    'monster_mushroom',
    'monster_ghost',
  ];
  return normals[h % normals.length];
}

export function getEnemySpriteSheet(spriteId: Pixel32EnemySpriteId): HTMLImageElement | null {
  return getPixel32Image(`enemies/${spriteId}.png`);
}

export function getVfxSpriteSheet(vfx: Pixel32VfxKind): HTMLImageElement | null {
  return getPixel32Image(`vfx/${vfx}.png`);
}

// Registry of bespoke 8-frame 32-bit Spell VFX sheets generated in Block 3 (avoids 404 probes for classes not yet upgraded)
const CUSTOM_SPELL_VFX_KEYS = new Set<string>([
  'pyromancer_basic',
  'pyromancer_rank2',
  'pyromancer_ultimate',
  'pyromancer_rank3',
  // Block 1 Path B Active VFX (10 core classes x 3 ranks = 30 sprites)
  'pyromancer_basic_b',
  'pyromancer_rank2_b',
  'pyromancer_rank3_b',
  'chronomancer_basic_b',
  'chronomancer_rank2_b',
  'chronomancer_rank3_b',
  'runesmith_basic_b',
  'runesmith_rank2_b',
  'runesmith_rank3_b',
  'voidweaver_basic_b',
  'voidweaver_rank2_b',
  'voidweaver_rank3_b',
  'cryomancer_basic_b',
  'cryomancer_rank2_b',
  'cryomancer_rank3_b',
  'stormcaller_basic_b',
  'stormcaller_rank2_b',
  'stormcaller_rank3_b',
  'alchemist_basic_b',
  'alchemist_rank2_b',
  'alchemist_rank3_b',
  'summoner_basic_b',
  'summoner_rank2_b',
  'summoner_rank3_b',
  'bloodmage_basic_b',
  'bloodmage_rank2_b',
  'bloodmage_rank3_b',
  'paladin_sage_basic_b',
  'paladin_sage_rank2_b',
  'paladin_sage_rank3_b',
  // Block 2 Path B Active VFX (Classes 11-20 x 3 ranks = 30 sprites)
  'illusionist_basic_b',
  'illusionist_rank2_b',
  'illusionist_rank3_b',
  'necromancer_basic_b',
  'necromancer_rank2_b',
  'necromancer_rank3_b',
  'astromancer_basic_b',
  'astromancer_rank2_b',
  'astromancer_rank3_b',
  'druid_basic_b',
  'druid_rank2_b',
  'druid_rank3_b',
  'geomancer_basic_b',
  'geomancer_rank2_b',
  'geomancer_rank3_b',
  'hydromancer_basic_b',
  'hydromancer_rank2_b',
  'hydromancer_rank3_b',
  'spellblade_basic_b',
  'spellblade_rank2_b',
  'spellblade_rank3_b',
  'arcanebard_basic_b',
  'arcanebard_rank2_b',
  'arcanebard_rank3_b',
  'artificer_basic_b',
  'artificer_rank2_b',
  'artificer_rank3_b',
  'dragonmage_basic_b',
  'dragonmage_rank2_b',
  'dragonmage_rank3_b',
  // Block 3 Path B Active VFX (Classes 21-30 x 3 ranks = 30 sprites; 90/90 complete!)
  'inkmage_basic_b',
  'inkmage_rank2_b',
  'inkmage_rank3_b',
  'gravimancer_basic_b',
  'gravimancer_rank2_b',
  'gravimancer_rank3_b',
  'mirrormage_basic_b',
  'mirrormage_rank2_b',
  'mirrormage_rank3_b',
  'fatemage_basic_b',
  'fatemage_rank2_b',
  'fatemage_rank3_b',
  'plaguemage_basic_b',
  'plaguemage_rank2_b',
  'plaguemage_rank3_b',
  'riftwalker_basic_b',
  'riftwalker_rank2_b',
  'riftwalker_rank3_b',
  'hexwarlock_basic_b',
  'hexwarlock_rank2_b',
  'hexwarlock_rank3_b',
  'shadowarch_basic_b',
  'shadowarch_rank2_b',
  'shadowarch_rank3_b',
  'empathmage_basic_b',
  'empathmage_rank2_b',
  'empathmage_rank3_b',
  'apocalypse_basic_b',
  'apocalypse_rank2_b',
  'apocalypse_rank3_b',
  'lawmage_basic_b',
  'lawmage_rank2_b',
  'lawmage_rank3_b',
  'memorymage_basic_b',
  'memorymage_rank2_b',
  'memorymage_rank3_b',
  'weathercaller_basic_b',
  'weathercaller_rank2_b',
  'weathercaller_rank3_b',
  'godshard_basic_b',
  'godshard_rank2_b',
  'godshard_rank3_b',
  'neutral_bolt',
  'neutral_nova',
  'neutral_starfall',
  'neutral_prism',
  'neutral_eclipse',
  'spell_shatter',
  'comet_barrage',
  'supernova_singularity',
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
  'chain_resonance',
  'dualcast',
  'grimoire_overdrive',
  'chronomancer_basic',
  'chronomancer_rank2',
  'chronomancer_ultimate',
  'chronomancer_rank3',
  'runesmith_basic',
  'runesmith_rank2',
  'runesmith_ultimate',
  'runesmith_rank3',
  'voidweaver_basic',
  'voidweaver_rank2',
  'voidweaver_ultimate',
  'voidweaver_rank3',
  'cryomancer_basic',
  'cryomancer_rank2',
  'cryomancer_ultimate',
  'cryomancer_rank3',
  'stormcaller_basic',
  'stormcaller_rank2',
  'stormcaller_ultimate',
  'stormcaller_rank3',
  'alchemist_basic',
  'alchemist_rank2',
  'alchemist_ultimate',
  'alchemist_rank3',
  'summoner_basic',
  'summoner_rank2',
  'summoner_ultimate',
  'summoner_rank3',
  'bloodmage_basic',
  'bloodmage_rank2',
  'bloodmage_ultimate',
  'bloodmage_rank3',
  'paladin_sage_basic',
  'paladin_sage_rank2',
  'paladin_sage_ultimate',
  'paladin_sage_rank3',
  'illusionist_basic',
  'illusionist_rank2',
  'illusionist_ultimate',
  'illusionist_rank3',
  'necromancer_basic',
  'necromancer_rank2',
  'necromancer_ultimate',
  'necromancer_rank3',
  'astromancer_basic',
  'astromancer_rank2',
  'astromancer_ultimate',
  'astromancer_rank3',
  'druid_basic',
  'druid_rank2',
  'druid_ultimate',
  'druid_rank3',
  'geomancer_basic',
  'geomancer_rank2',
  'geomancer_ultimate',
  'geomancer_rank3',
  'hydromancer_basic',
  'hydromancer_rank2',
  'hydromancer_ultimate',
  'hydromancer_rank3',
  'spellblade_basic',
  'spellblade_rank2',
  'spellblade_ultimate',
  'spellblade_rank3',
  'arcanebard_basic',
  'arcanebard_rank2',
  'arcanebard_ultimate',
  'arcanebard_rank3',
  'artificer_basic',
  'artificer_rank2',
  'artificer_ultimate',
  'artificer_rank3',
  'dragonmage_basic',
  'dragonmage_rank2',
  'dragonmage_ultimate',
  'dragonmage_rank3',
  'pet_frost_fang',
  'pet_shadow_claw',
  'pet_ink_splash',
  'pet_lunar_blossom',
  'boss_kraken_tentacle',
  'boss_eclipse_spear',
  'boss_stagnation_chains',
  'boss_genesis_nova',
  // Mini Expansion: Classes 21-30 bespoke spell VFX strips
  'inkmage_calligraphy_slash',
  'inkmage_ink_redact',
  'inkmage_edict_erasure',
  'gravimancer_crush',
  'gravimancer_demi',
  'gravimancer_black_hole',
  'mirrormage_prism_bolt',
  'mirrormage_mirror_reflect',
  'mirrormage_grand_mimic',
  'fatemage_tarot_flick',
  'fatemage_loaded_dice',
  'fatemage_rewrite_fate',
  'plaguemage_toxic_vial',
  'plaguemage_blight_miasma',
  'plaguemage_pandemic_burst',
  'riftwalker_rift_dart',
  'riftwalker_phase_blink',
  'riftwalker_spatial_rend',
  'hexwarlock_minor_hex',
  'hexwarlock_curse_frailty',
  'hexwarlock_hex_detonation',
  'shadowarch_shade_pillar',
  'shadowarch_shadow_wall',
  'shadowarch_obsidian_cage',
  'empathmage_pulse_feeling',
  'empathmage_emotional_shift',
  'empathmage_catharsis',
  'apocalypse_omen_bolt',
  'apocalypse_seventh_seal',
  'apocalypse_final_calamity',
  'lawmage_basic',
  'lawmage_rank2',
  'lawmage_rank3',
  'memorymage_basic',
  'memorymage_rank2',
  'memorymage_rank3',
  'weathercaller_basic',
  'weathercaller_rank2',
  'weathercaller_rank3',
  'godshard_basic',
  'godshard_rank2',
  'godshard_rank3',
]);

// Named spell VFX mapping for Classes 21-34 (maps basic / rank2 / ultimate / rank3 slots to bespoke strips)
const EXPANSION_SPELL_VFX_MAP: Partial<Record<MageClassId, { basic: string; rank2: string; ultimate: string; rank3: string }>> = {
  inkmage: {
    basic: 'inkmage_calligraphy_slash',
    rank2: 'inkmage_ink_redact',
    ultimate: 'inkmage_edict_erasure',
    rank3: 'inkmage_edict_erasure',
  },
  gravimancer: {
    basic: 'gravimancer_crush',
    rank2: 'gravimancer_demi',
    ultimate: 'gravimancer_black_hole',
    rank3: 'gravimancer_black_hole',
  },
  mirrormage: {
    basic: 'mirrormage_prism_bolt',
    rank2: 'mirrormage_mirror_reflect',
    ultimate: 'mirrormage_grand_mimic',
    rank3: 'mirrormage_grand_mimic',
  },
  fatemage: {
    basic: 'fatemage_tarot_flick',
    rank2: 'fatemage_loaded_dice',
    ultimate: 'fatemage_rewrite_fate',
    rank3: 'fatemage_rewrite_fate',
  },
  plaguemage: {
    basic: 'plaguemage_toxic_vial',
    rank2: 'plaguemage_blight_miasma',
    ultimate: 'plaguemage_pandemic_burst',
    rank3: 'plaguemage_pandemic_burst',
  },
  riftwalker: {
    basic: 'riftwalker_rift_dart',
    rank2: 'riftwalker_phase_blink',
    ultimate: 'riftwalker_spatial_rend',
    rank3: 'riftwalker_spatial_rend',
  },
  hexwarlock: {
    basic: 'hexwarlock_minor_hex',
    rank2: 'hexwarlock_curse_frailty',
    ultimate: 'hexwarlock_hex_detonation',
    rank3: 'hexwarlock_hex_detonation',
  },
  shadowarch: {
    basic: 'shadowarch_shade_pillar',
    rank2: 'shadowarch_shadow_wall',
    ultimate: 'shadowarch_obsidian_cage',
    rank3: 'shadowarch_obsidian_cage',
  },
  empathmage: {
    basic: 'empathmage_pulse_feeling',
    rank2: 'empathmage_emotional_shift',
    ultimate: 'empathmage_catharsis',
    rank3: 'empathmage_catharsis',
  },
  apocalypse: {
    basic: 'apocalypse_omen_bolt',
    rank2: 'apocalypse_seventh_seal',
    ultimate: 'apocalypse_final_calamity',
    rank3: 'apocalypse_final_calamity',
  },
  lawmage: {
    basic: 'lawmage_basic',
    rank2: 'lawmage_rank2',
    ultimate: 'lawmage_rank3',
    rank3: 'lawmage_rank3',
  },
  memorymage: {
    basic: 'memorymage_basic',
    rank2: 'memorymage_rank2',
    ultimate: 'memorymage_rank3',
    rank3: 'memorymage_rank3',
  },
  weathercaller: {
    basic: 'weathercaller_basic',
    rank2: 'weathercaller_rank2',
    ultimate: 'weathercaller_rank3',
    rank3: 'weathercaller_rank3',
  },
  godshard: {
    basic: 'godshard_basic',
    rank2: 'godshard_rank2',
    ultimate: 'godshard_rank3',
    rank3: 'godshard_rank3',
  },
};

export function resolveCustomSpellVfxKey(
  classId: MageClassId,
  slot: string,
  rankChoice?: { rank1?: 'a' | 'b'; rank2?: 'a' | 'b'; rank3?: 'a' | 'b' }
): string | undefined {
  if (!slot || slot === 'none') return undefined;
  if (CUSTOM_SPELL_VFX_KEYS.has(slot)) return slot; // Universal Neutral Magic VFX (neutral_bolt, etc.)
  const isPathB =
    (slot === 'basic' && rankChoice?.rank1 === 'b') ||
    (slot === 'rank2' && rankChoice?.rank2 === 'b') ||
    (slot === 'rank3' && rankChoice?.rank3 === 'b');
  if (isPathB) {
    const bKey = `${classId}_${slot}_b`;
    if (CUSTOM_SPELL_VFX_KEYS.has(bKey)) return bKey;
  }
  const expMap = EXPANSION_SPELL_VFX_MAP[classId];
  if (expMap && (slot === 'basic' || slot === 'rank2' || slot === 'ultimate' || slot === 'rank3')) {
    const mapped = expMap[slot];
    if (CUSTOM_SPELL_VFX_KEYS.has(mapped)) return mapped;
  }
  const key = `${classId}_${slot}`;
  return CUSTOM_SPELL_VFX_KEYS.has(key) ? key : undefined;
}

export function getCustomSpellVfxSheet(vfxKey?: string): HTMLImageElement | null {
  if (!vfxKey || !CUSTOM_SPELL_VFX_KEYS.has(vfxKey)) return null;
  return getPixel32Image(`vfx/${vfxKey}.png`);
}

export function getTileSprite(tile: Pixel32TileKind): HTMLImageElement | null {
  return getPixel32Image(`tiles/${tile}.png`);
}

export function getPropSprite(prop: TravelPropKind): HTMLImageElement | null {
  return getPixel32Image(`props/${prop}.png`);
}

export function getVillageSprite(kind: VillagePropKind): HTMLImageElement | null {
  return getPixel32Image(`props/${kind}.png`);
}

export type Pixel32BackgroundId =
  | 'village'
  | 'ch1_battle'
  | 'ch2_battle'
  | 'ch3_battle'
  | 'ch4_battle'
  | 'ch5_battle'
  | 'ch6_battle'
  | 'ch7_battle'
  | 'ch8_battle'
  | 'ch9_battle'
  | 'ch10_battle'
  | 'raid_arena'
  | 'endless_tower';

export function resolveBattleBackgroundId(
  chapterId: number,
  options?: {
    isVillage?: boolean;
    isEndless?: boolean;
    isRaid?: boolean;
  }
): Pixel32BackgroundId {
  if (options?.isVillage) return 'village';
  if (options?.isRaid) return 'raid_arena';
  if (options?.isEndless) return 'endless_tower';
  const ch = Math.max(1, Math.min(10, Math.floor(chapterId || 1)));
  return `ch${ch}_battle` as Pixel32BackgroundId;
}

export function getBattleBackground(bgId: Pixel32BackgroundId): HTMLImageElement | null {
  return getPixel32Image(`backgrounds/${bgId}.png`);
}

export function getClassVfxKind(classId: MageClassId): Pixel32VfxKind {
  switch (classId) {
    case 'pyromancer':
    case 'dragonmage':
    case 'apocalypse':
      return 'fire';
    case 'stormcaller':
    case 'paladin_sage':
    case 'astromancer':
    case 'mirrormage':
    case 'lawmage':
    case 'weathercaller':
      return 'lightning';
    case 'spellblade':
    case 'bloodmage':
    case 'runesmith':
    case 'geomancer':
    case 'inkmage':
    case 'shadowarch':
      return 'slash';
    case 'cryomancer':
    case 'hydromancer':
      return 'water_splash';
    case 'voidweaver':
    case 'chronomancer':
    case 'illusionist':
    case 'gravimancer':
    case 'riftwalker':
    case 'hexwarlock':
    case 'memorymage':
      return 'portal';
    case 'druid':
    case 'alchemist':
    case 'arcanebard':
    case 'fatemage':
    case 'plaguemage':
    case 'empathmage':
    case 'godshard':
      return 'sparkle';
    case 'necromancer':
    case 'summoner':
    case 'artificer':
    default:
      return 'magic_orb';
  }
}

export function getChapterGroundTile(
  chapterId: number,
  _isTravel: boolean,
  isEndless?: boolean,
  raidArenaTheme?: string,
  endlessRealmTheme?: string
): Pixel32TileKind {
  if (raidArenaTheme) {
    if (raidArenaTheme === 'abyssal_trench') return 'water';
    if (raidArenaTheme === 'magma_caldera') return 'lava';
    if (raidArenaTheme === 'eclipse_cathedral') return 'dungeon';
    if (raidArenaTheme === 'chrono_vault') return 'cobblestone';
    return 'dungeon';
  }
  if (isEndless) {
    if (endlessRealmTheme === 'celestial_summit') return 'cobblestone';
    if (endlessRealmTheme === 'chrono_rift') return 'dungeon';
    return 'stone';
  }
  switch (chapterId) {
    case 1:
      return 'cobblestone';
    case 2:
      return 'dirt';
    case 3:
      return 'grass';
    case 4:
      return 'stone';
    case 5:
      return 'snow';
    case 6:
      return 'water';
    case 7:
      return 'grass';
    case 8:
      return 'cobblestone';
    case 9:
      return 'stone';
    case 10:
      return 'dungeon';
    default:
      return 'cobblestone';
  }
}

export function preloadCorePixel32Assets(
  classId: MageClassId,
  rank: ClassRank,
  enemySpriteId: Pixel32EnemySpriteId,
  chapterId: number,
  activeProp?: TravelPropKind | null,
  activePetId?: PetId | null
): void {
  getHeroSpriteSheet(classId, rank);
  getEnemySpriteSheet(enemySpriteId);
  if (activePetId) getPetSpriteSheet(activePetId);

  const allEnemies: Pixel32EnemySpriteId[] = [
    'monster_slime',
    'monster_goblin',
    'monster_bat',
    'monster_wolf',
    'monster_mushroom',
    'monster_ghost',
    'elite_skeleton',
    'elite_golem',
    'elite_orc',
    'elite_mimic',
    'miniboss_knight',
    'miniboss_vampire',
    'boss_lich',
    'boss_dragon',
    'boss_hydra',
    'boss_demon',
    'et_astral_sentinel',
    'et_void_weaver',
    'et_chrono_wraith',
    'et_starlight_phoenix',
    'et_eclipse_warden',
  ];
  for (const e of allEnemies) getEnemySpriteSheet(e);

  const villageSprites: VillagePropKind[] = [
    'village_inn',
    'village_inn_grand',
    'village_house',
    'village_sign',
    'village_library',
    'village_forge',
    'village_garden',
  ];
  for (const v of villageSprites) getVillageSprite(v);

  const scenicLandmarks: TravelPropKind[] = [
    'magic_fountain',
    'observatory',
    'windmill',
    'stone_bridge',
    'bell_tower',
    'fortune_tent',
    'crystal_cave',
    'lighthouse',
    'portal_gate',
    'watchtower',
    'ancient_ruins',
    'waterfall_cliff',
    'lantern_arch',
    'fairy_tree',
    'shrine',
    'obelisk',
  ];
  for (const p of scenicLandmarks) getPropSprite(p);

  getTileSprite(getChapterGroundTile(chapterId, true));
  getTileSprite(getChapterGroundTile(chapterId, false));
  getTileSprite('cobblestone');

  getBattleBackground('village');
  getBattleBackground(resolveBattleBackgroundId(chapterId));
  getBattleBackground('raid_arena');
  getBattleBackground('endless_tower');

  const coreVfx: Pixel32VfxKind[] = [
    getClassVfxKind(classId),
    'magic_orb',
    'fire',
    'hit_impact',
    'explosion',
    'sparkle',
    'heal_aura',
    'water_splash',
    'portal',
    'coin_spin',
  ];
  for (const v of coreVfx) getVfxSpriteSheet(v);
  for (const slot of ['basic', 'rank2', 'ultimate', 'rank3']) {
    const ck = resolveCustomSpellVfxKey(classId, slot);
    if (ck) getCustomSpellVfxSheet(ck);
  }

  if (activeProp) getPropSprite(activeProp);
}
