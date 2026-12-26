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
  | 'boss_demon';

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
  return spriteId === 'boss_dragon' || spriteId === 'boss_hydra' || spriteId === 'boss_demon';
}

const ENCOUNTER_SPRITE_MAP: Record<string, Pixel32EnemySpriteId> = {
  c1_m1: 'monster_slime',
  c1_m2: 'monster_bat',
  c1_m3: 'monster_ghost',
  c1_mb: 'boss_lich',
  c1_e1: 'elite_skeleton',
  c1_boss: 'miniboss_knight',
  c2_m1: 'monster_ghost',
  c2_m2: 'boss_hydra',
  c2_m3: 'monster_goblin',
  c2_mb: 'boss_lich',
  c2_e1: 'elite_mimic',
  c2_boss: 'miniboss_knight',
  c3_m1: 'monster_ghost',
  c3_m2: 'miniboss_vampire',
  c3_m3: 'elite_mimic',
  c3_mb: 'boss_lich',
  c3_e1: 'elite_skeleton',
  c3_boss: 'boss_demon',
  c4_m1: 'monster_ghost',
  c4_m2: 'elite_golem',
  c4_m3: 'monster_bat',
  c4_mb: 'boss_lich',
  c4_e1: 'boss_hydra',
  c4_boss: 'boss_demon',
  c5_m1: 'boss_dragon',
  c5_m2: 'elite_golem',
  c5_m3: 'miniboss_knight',
  c5_mb: 'boss_lich',
  c5_e1: 'miniboss_vampire',
  c5_boss: 'boss_dragon',
};

export function resolveEnemySpriteId(artKind: EnemyArtKind, encounterId: string): Pixel32EnemySpriteId {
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

export function getChapterGroundTile(chapterId: number, isTravel: boolean, isEndless?: boolean): Pixel32TileKind {
  if (isEndless) return isTravel ? 'dungeon' : 'stone';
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
  ];
  for (const p of scenicLandmarks) getPropSprite(p);

  getTileSprite(getChapterGroundTile(chapterId, true));
  getTileSprite(getChapterGroundTile(chapterId, false));
  getTileSprite('cobblestone');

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
