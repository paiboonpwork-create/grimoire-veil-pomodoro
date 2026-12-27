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
      return 'fire';
    case 'stormcaller':
    case 'paladin_sage':
    case 'astromancer':
      return 'lightning';
    case 'spellblade':
    case 'bloodmage':
    case 'runesmith':
    case 'geomancer':
      return 'slash';
    case 'cryomancer':
    case 'hydromancer':
      return 'water_splash';
    case 'voidweaver':
    case 'chronomancer':
    case 'illusionist':
      return 'portal';
    case 'druid':
    case 'alchemist':
    case 'arcanebard':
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
  isTravel: boolean,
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
      return isTravel ? 'cobblestone' : 'dungeon';
    case 2:
      return isTravel ? 'dirt' : 'lava';
    case 3:
      return isTravel ? 'grass' : 'stone';
    case 4:
      return isTravel ? 'stone' : 'dungeon';
    case 5:
      return isTravel ? 'snow' : 'dungeon';
    case 6:
      return isTravel ? 'water' : 'stone';
    case 7:
      return isTravel ? 'grass' : 'dirt';
    case 8:
      return isTravel ? 'cobblestone' : 'stone';
    case 9:
      return isTravel ? 'stone' : 'dungeon';
    case 10:
      return isTravel ? 'dungeon' : 'dungeon';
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

  if (activeProp) getPropSprite(activeProp);
}
