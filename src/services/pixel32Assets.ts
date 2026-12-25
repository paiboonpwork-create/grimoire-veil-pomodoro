import type { ClassRank, EnemyArtKind, MageClassId, TravelPropKind } from '../types/game';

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
  | 'elite_skeleton'
  | 'miniboss_knight'
  | 'boss_lich'
  | 'boss_dragon';

interface CachedSprite {
  img: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
}

const spriteCache = new Map<string, CachedSprite>();

function getSpriteBaseUrl(): string {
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

export function resolveEnemySpriteId(artKind: EnemyArtKind, encounterId: string): Pixel32EnemySpriteId {
  if (artKind === 'dragon') return 'boss_dragon';
  if (artKind === 'boss') return 'boss_lich';
  if (artKind === 'miniboss') return 'miniboss_knight';
  if (artKind === 'elite') return 'elite_skeleton';
  // Alternate between Arcane Slime and Cavern Goblin for normal monsters
  let hash = 0;
  for (let i = 0; i < encounterId.length; i++) {
    hash = (hash * 31 + encounterId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2 === 0 ? 'monster_slime' : 'monster_goblin';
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

export type VillagePropKind = 'village_inn' | 'village_house' | 'village_sign';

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

/**
 * Eagerly warm up core VFX, active hero, wandering monsters, village buildings, and chapter tiles
 * so the 32-bit autonomous adventure loop renders with zero pop-in.
 */
export function preloadCorePixel32Assets(
  classId: MageClassId,
  rank: ClassRank,
  enemySpriteId: Pixel32EnemySpriteId,
  chapterId: number,
  activeProp?: TravelPropKind | null
): void {
  getHeroSpriteSheet(classId, rank);
  getEnemySpriteSheet(enemySpriteId);
  // Preload roadside wandering monsters + village buildings
  const roamingEnemies: Pixel32EnemySpriteId[] = [
    'monster_slime',
    'monster_goblin',
    'elite_skeleton',
    'miniboss_knight',
    'boss_lich',
  ];
  for (const e of roamingEnemies) getEnemySpriteSheet(e);
  getVillageSprite('village_inn');
  getVillageSprite('village_house');
  getVillageSprite('village_sign');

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
    'portal',
    'coin_spin',
  ];
  for (const v of coreVfx) getVfxSpriteSheet(v);

  if (activeProp) getPropSprite(activeProp);
}
