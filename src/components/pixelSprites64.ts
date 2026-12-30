import type { ClassRank, EnemyArtKind, MageClass, SpellSlot, TravelPropKind } from '../types/game';

export const CANVAS_W = 384;
export const CANVAS_H = 204;
export const FLOOR_Y = 158;

export interface MageVisualPalette {
  // Rank I base robe
  robe: string;
  robeDark: string;
  robeLight: string;
  trim: string;
  // Rank II evolved costume (noticeably upgraded regal/armored palette)
  r2Robe: string;
  r2RobeDark: string;
  r2Trim: string;
  r2Cape: string;
  // Rank III sovereign costume (radiant ascended regalia)
  r3Robe: string;
  r3RobeDark: string;
  r3Trim: string;
  r3Cape: string;
  // Character features
  skin: string;
  skinShade: string;
  hair: string;
  hairLight: string;
  eye: string;
  magic: string;
  magicCore: string;
  hatStyle:
    | 'flame_hood'
    | 'chrono_hat'
    | 'rune_helm'
    | 'void_cowl'
    | 'frost_hat'
    | 'storm_hood'
    | 'alch_goggles'
    | 'star_hat'
    | 'blood_collar'
    | 'paladin_crown'
    | 'mirror_mask'
    | 'necro_hood'
    | 'druid_antlers'
    | 'coral_tiara'
    | 'bard_plume'
    | 'dragon_horns';
  weaponStyle:
    | 'staff'
    | 'grimoire'
    | 'lantern'
    | 'flask'
    | 'sunblade'
    | 'hourglass'
    | 'mirror_orb'
    | 'frost_spire'
    | 'astrolabe'
    | 'trident'
    | 'arcane_blade'
    | 'harp_lute'
    | 'aether_cannon'
    | 'earth_scepter'
    | 'nature_staff'
    | 'dragon_scepter';
  wingStyle:
    | 'phoenix'
    | 'clockwork'
    | 'runes'
    | 'eclipse'
    | 'crystal'
    | 'lightning'
    | 'alchemy'
    | 'astral'
    | 'vampire'
    | 'seraph'
    | 'mirrors'
    | 'wraith'
    | 'galaxy'
    | 'worldtree'
    | 'monoliths'
    | 'tidal'
    | 'blades'
    | 'symphony'
    | 'dragon';
}

export function getMagePalette64(classId: MageClass['id']): MageVisualPalette {
  const map: Record<MageClass['id'], MageVisualPalette> = {
    pyromancer: {
      robe: '#8f2d24',
      robeDark: '#521714',
      robeLight: '#b83d30',
      trim: '#f59e0b',
      r2Robe: '#a81e22',
      r2RobeDark: '#5c0e14',
      r2Trim: '#fbbf24',
      r2Cape: '#dc2626',
      r3Robe: '#7f1218',
      r3RobeDark: '#3f080d',
      r3Trim: '#fde047',
      r3Cape: '#f97316',
      skin: '#f2cba9',
      skinShade: '#d4a37d',
      hair: '#4a1c14',
      hairLight: '#8c3523',
      eye: '#f97316',
      magic: '#ff6b35',
      magicCore: '#fff3b0',
      hatStyle: 'flame_hood',
      weaponStyle: 'staff',
      wingStyle: 'phoenix',
    },
    chronomancer: {
      robe: '#273669',
      robeDark: '#162042',
      robeLight: '#3c5096',
      trim: '#93c5fd',
      r2Robe: '#1e3a8a',
      r2RobeDark: '#0f1d4a',
      r2Trim: '#fbbf24',
      r2Cape: '#2563eb',
      r3Robe: '#172554',
      r3RobeDark: '#0b122e',
      r3Trim: '#fef08a',
      r3Cape: '#60a5fa',
      skin: '#f4d2b8',
      skinShade: '#d4ad90',
      hair: '#cbd5e1',
      hairLight: '#f8fafc',
      eye: '#60a5fa',
      magic: '#7aa2f7',
      magicCore: '#eef6ff',
      hatStyle: 'chrono_hat',
      weaponStyle: 'hourglass',
      wingStyle: 'clockwork',
    },
    runesmith: {
      robe: '#1f513f',
      robeDark: '#123025',
      robeLight: '#2d7057',
      trim: '#6ee7b7',
      r2Robe: '#14532d',
      r2RobeDark: '#0b2e19',
      r2Trim: '#eab308',
      r2Cape: '#15803d',
      r3Robe: '#064e3b',
      r3RobeDark: '#03291f',
      r3Trim: '#fef08a',
      r3Cape: '#34d399',
      skin: '#ecc29e',
      skinShade: '#c99c77',
      hair: '#5c4033',
      hairLight: '#8a624a',
      eye: '#34d399',
      magic: '#34d399',
      magicCore: '#d1fae5',
      hatStyle: 'rune_helm',
      weaponStyle: 'grimoire',
      wingStyle: 'runes',
    },
    voidweaver: {
      robe: '#3b245e',
      robeDark: '#201336',
      robeLight: '#543485',
      trim: '#c084fc',
      r2Robe: '#311459',
      r2RobeDark: '#17082e',
      r2Trim: '#e879f9',
      r2Cape: '#4c1d95',
      r3Robe: '#1e0b36',
      r3RobeDark: '#0e041c',
      r3Trim: '#f5d0fe',
      r3Cape: '#7e22ce',
      skin: '#e6d3e8',
      skinShade: '#bfa6c4',
      hair: '#1e1b2e',
      hairLight: '#4c3f73',
      eye: '#d8b4fe',
      magic: '#a855f7',
      magicCore: '#f5e8ff',
      hatStyle: 'void_cowl',
      weaponStyle: 'staff',
      wingStyle: 'eclipse',
    },
    cryomancer: {
      robe: '#1d4e68',
      robeDark: '#102e3e',
      robeLight: '#2b6f91',
      trim: '#67e8f9',
      r2Robe: '#0e4f6e',
      r2RobeDark: '#082c3f',
      r2Trim: '#e0f2fe',
      r2Cape: '#0284c7',
      r3Robe: '#e0f2fe',
      r3RobeDark: '#7dd3fc',
      r3Trim: '#38bdf8',
      r3Cape: '#bae6fd',
      skin: '#f5ded6',
      skinShade: '#d5b7ae',
      hair: '#bae6fd',
      hairLight: '#f0f9ff',
      eye: '#22d3ee',
      magic: '#38bdf8',
      magicCore: '#ecfeff',
      hatStyle: 'frost_hat',
      weaponStyle: 'frost_spire',
      wingStyle: 'crystal',
    },
    stormcaller: {
      robe: '#31394d',
      robeDark: '#1b202e',
      robeLight: '#475370',
      trim: '#facc15',
      r2Robe: '#1e293b',
      r2RobeDark: '#0f172a',
      r2Trim: '#fde047',
      r2Cape: '#334155',
      r3Robe: '#0f172a',
      r3RobeDark: '#050811',
      r3Trim: '#fef08a',
      r3Cape: '#eab308',
      skin: '#efc7a4',
      skinShade: '#cc9f7a',
      hair: '#334155',
      hairLight: '#94a3b8',
      eye: '#fde047',
      magic: '#facc15',
      magicCore: '#fefce8',
      hatStyle: 'storm_hood',
      weaponStyle: 'staff',
      wingStyle: 'lightning',
    },
    alchemist: {
      robe: '#355228',
      robeDark: '#1e3017',
      robeLight: '#4c7539',
      trim: '#a3e635',
      r2Robe: '#1d4d31',
      r2RobeDark: '#0e2919',
      r2Trim: '#fbbf24',
      r2Cape: '#3f6212',
      r3Robe: '#14532d',
      r3RobeDark: '#082614',
      r3Trim: '#bef264',
      r3Cape: '#84cc16',
      skin: '#f0caa8',
      skinShade: '#cba27e',
      hair: '#78350f',
      hairLight: '#b45309',
      eye: '#84cc16',
      magic: '#84cc16',
      magicCore: '#f7fee7',
      hatStyle: 'alch_goggles',
      weaponStyle: 'flask',
      wingStyle: 'alchemy',
    },
    summoner: {
      robe: '#5c2c50',
      robeDark: '#36182f',
      robeLight: '#803f70',
      trim: '#f472b6',
      r2Robe: '#701a5c',
      r2RobeDark: '#3d0d32',
      r2Trim: '#fbcfe8',
      r2Cape: '#be185d',
      r3Robe: '#4a1d6e',
      r3RobeDark: '#260d3b',
      r3Trim: '#fde047',
      r3Cape: '#ec4899',
      skin: '#f5d8c8',
      skinShade: '#d4b3a2',
      hair: '#f9a8d4',
      hairLight: '#fce7f3',
      eye: '#ec4899',
      magic: '#f472b6',
      magicCore: '#fdf2f8',
      hatStyle: 'star_hat',
      weaponStyle: 'staff',
      wingStyle: 'astral',
    },
    bloodmage: {
      robe: '#5e1427',
      robeDark: '#330814',
      robeLight: '#851e38',
      trim: '#fb7185',
      r2Robe: '#7f1d1d',
      r2RobeDark: '#3b0712',
      r2Trim: '#fda4af',
      r2Cape: '#9f1239',
      r3Robe: '#3b0714',
      r3RobeDark: '#1a0208',
      r3Trim: '#f43f5e',
      r3Cape: '#be123c',
      skin: '#eed6d3',
      skinShade: '#caaeb0',
      hair: '#1f161a',
      hairLight: '#59232f',
      eye: '#f43f5e',
      magic: '#f43f5e',
      magicCore: '#ffe4e6',
      hatStyle: 'blood_collar',
      weaponStyle: 'grimoire',
      wingStyle: 'vampire',
    },
    paladin_sage: {
      robe: '#33405c',
      robeDark: '#1d2538',
      robeLight: '#4b5d85',
      trim: '#fbbf24',
      r2Robe: '#e2e8f0',
      r2RobeDark: '#94a3b8',
      r2Trim: '#f59e0b',
      r2Cape: '#1d4ed8',
      r3Robe: '#fffbeb',
      r3RobeDark: '#cbd5e1',
      r3Trim: '#fbbf24',
      r3Cape: '#f59e0b',
      skin: '#f2ccb0',
      skinShade: '#cfa688',
      hair: '#fef3c7',
      hairLight: '#ffffff',
      eye: '#f59e0b',
      magic: '#fbbf24',
      magicCore: '#fef9c3',
      hatStyle: 'paladin_crown',
      weaponStyle: 'sunblade',
      wingStyle: 'seraph',
    },
    illusionist: {
      robe: '#1e3f5c',
      robeDark: '#102436',
      robeLight: '#2e5d85',
      trim: '#38bdf8',
      r2Robe: '#1e3a6e',
      r2RobeDark: '#0f1f3d',
      r2Trim: '#7dd3fc',
      r2Cape: '#0369a1',
      r3Robe: '#172554',
      r3RobeDark: '#091029',
      r3Trim: '#e0f2fe',
      r3Cape: '#38bdf8',
      skin: '#f0d4c8',
      skinShade: '#cdb0a4',
      hair: '#38bdf8',
      hairLight: '#bae6fd',
      eye: '#7dd3fc',
      magic: '#38bdf8',
      magicCore: '#e0f2fe',
      hatStyle: 'mirror_mask',
      weaponStyle: 'mirror_orb',
      wingStyle: 'mirrors',
    },
    necromancer: {
      robe: '#1c3b37',
      robeDark: '#0f211f',
      robeLight: '#2a5751',
      trim: '#34d399',
      r2Robe: '#132a2c',
      r2RobeDark: '#081415',
      r2Trim: '#6ee7b7',
      r2Cape: '#065f46',
      r3Robe: '#0d1b1e',
      r3RobeDark: '#050b0d',
      r3Trim: '#a7f3d0',
      r3Cape: '#10b981',
      skin: '#d9e3dd',
      skinShade: '#adbab3',
      hair: '#0f172a',
      hairLight: '#334155',
      eye: '#34d399',
      magic: '#10b981',
      magicCore: '#d1fae5',
      hatStyle: 'necro_hood',
      weaponStyle: 'lantern',
      wingStyle: 'wraith',
    },
    astromancer: {
      robe: '#252a64',
      robeDark: '#14173c',
      robeLight: '#3b4291',
      trim: '#fbbf24',
      r2Robe: '#1e225c',
      r2RobeDark: '#0f1238',
      r2Trim: '#fcd34d',
      r2Cape: '#4f46e5',
      r3Robe: '#171747',
      r3RobeDark: '#0b0b29',
      r3Trim: '#fef08a',
      r3Cape: '#6366f1',
      skin: '#f2d3be',
      skinShade: '#d0ac95',
      hair: '#e2e8f0',
      hairLight: '#ffffff',
      eye: '#818cf8',
      magic: '#818cf8',
      magicCore: '#fef08a',
      hatStyle: 'star_hat',
      weaponStyle: 'astrolabe',
      wingStyle: 'galaxy',
    },
    druid: {
      robe: '#1c5238',
      robeDark: '#0f3020',
      robeLight: '#2b7350',
      trim: '#a3e635',
      r2Robe: '#14452f',
      r2RobeDark: '#0a261a',
      r2Trim: '#fde047',
      r2Cape: '#15803d',
      r3Robe: '#0f3d29',
      r3RobeDark: '#062115',
      r3Trim: '#fef08a',
      r3Cape: '#10b981',
      skin: '#f2d0b4',
      skinShade: '#cfab8e',
      hair: '#d6d3d1',
      hairLight: '#f5f5f4',
      eye: '#10b981',
      magic: '#10b981',
      magicCore: '#d9f99d',
      hatStyle: 'druid_antlers',
      weaponStyle: 'nature_staff',
      wingStyle: 'worldtree',
    },
    geomancer: {
      robe: '#664829',
      robeDark: '#3d2a16',
      robeLight: '#8a633b',
      trim: '#f59e0b',
      r2Robe: '#52381c',
      r2RobeDark: '#2e1e0d',
      r2Trim: '#fbbf24',
      r2Cape: '#92400e',
      r3Robe: '#3d2a14',
      r3RobeDark: '#211508',
      r3Trim: '#fde047',
      r3Cape: '#d97706',
      skin: '#e0b38d',
      skinShade: '#b88b66',
      hair: '#78716c',
      hairLight: '#a8a29e',
      eye: '#f59e0b',
      magic: '#f59e0b',
      magicCore: '#fef3c7',
      hatStyle: 'rune_helm',
      weaponStyle: 'earth_scepter',
      wingStyle: 'monoliths',
    },
    hydromancer: {
      robe: '#125e70',
      robeDark: '#0a3945',
      robeLight: '#1c839c',
      trim: '#99f6e4',
      r2Robe: '#0e4c63',
      r2RobeDark: '#072a38',
      r2Trim: '#67e8f9',
      r2Cape: '#0891b2',
      r3Robe: '#0c3f59',
      r3RobeDark: '#052130',
      r3Trim: '#e0f2fe',
      r3Cape: '#06b6d4',
      skin: '#f2d3c2',
      skinShade: '#cfb09f',
      hair: '#38bdf8',
      hairLight: '#bae6fd',
      eye: '#06b6d4',
      magic: '#06b6d4',
      magicCore: '#cffafe',
      hatStyle: 'coral_tiara',
      weaponStyle: 'trident',
      wingStyle: 'tidal',
    },
    spellblade: {
      robe: '#5e1a2f',
      robeDark: '#330d19',
      robeLight: '#852443',
      trim: '#cbd5e1',
      r2Robe: '#4c142a',
      r2RobeDark: '#260814',
      r2Trim: '#f472b6',
      r2Cape: '#be123c',
      r3Robe: '#380e24',
      r3RobeDark: '#1c0511',
      r3Trim: '#e0f2fe',
      r3Cape: '#f43f5e',
      skin: '#f0cbb0',
      skinShade: '#cca58b',
      hair: '#1e1b4b',
      hairLight: '#4338ca',
      eye: '#f43f5e',
      magic: '#f43f5e',
      magicCore: '#bae6fd',
      hatStyle: 'blood_collar',
      weaponStyle: 'arcane_blade',
      wingStyle: 'blades',
    },
    arcanebard: {
      robe: '#8a1c4a',
      robeDark: '#520f2c',
      robeLight: '#b82965',
      trim: '#fbbf24',
      r2Robe: '#781542',
      r2RobeDark: '#420a24',
      r2Trim: '#fde047',
      r2Cape: '#db2777',
      r3Robe: '#610f39',
      r3RobeDark: '#36071f',
      r3Trim: '#fef08a',
      r3Cape: '#ec4899',
      skin: '#f5d2bc',
      skinShade: '#d4ae98',
      hair: '#785746',
      hairLight: '#a67f68',
      eye: '#ec4899',
      magic: '#ec4899',
      magicCore: '#fef08a',
      hatStyle: 'bard_plume',
      weaponStyle: 'harp_lute',
      wingStyle: 'symphony',
    },
    artificer: {
      robe: '#6e4726',
      robeDark: '#422914',
      robeLight: '#946338',
      trim: '#f59e0b',
      r2Robe: '#5c381c',
      r2RobeDark: '#331e0e',
      r2Trim: '#fbbf24',
      r2Cape: '#b45309',
      r3Robe: '#472a12',
      r3RobeDark: '#261508',
      r3Trim: '#fde047',
      r3Cape: '#d97706',
      skin: '#f0caa8',
      skinShade: '#cfa684',
      hair: '#7c3f1d',
      hairLight: '#b45f2c',
      eye: '#38bdf8',
      magic: '#38bdf8',
      magicCore: '#fef08a',
      hatStyle: 'alch_goggles',
      weaponStyle: 'aether_cannon',
      wingStyle: 'clockwork',
    },
    dragonmage: {
      robe: '#7f141b',
      robeDark: '#47090d',
      robeLight: '#ab1f28',
      trim: '#f59e0b',
      r2Robe: '#6e0d14',
      r2RobeDark: '#380509',
      r2Trim: '#fbbf24',
      r2Cape: '#dc2626',
      r3Robe: '#54080e',
      r3RobeDark: '#290306',
      r3Trim: '#fef08a',
      r3Cape: '#ef4444',
      skin: '#f0cab0',
      skinShade: '#cda68c',
      hair: '#5c3c28',
      hairLight: '#8c5f42',
      eye: '#fbbf24',
      magic: '#ef4444',
      magicCore: '#fef08a',
      hatStyle: 'dragon_horns',
      weaponStyle: 'dragon_scepter',
      wingStyle: 'dragon',
    },
    inkmage: {
      robe: '#23202a',
      robeDark: '#121017',
      robeLight: '#3c3747',
      trim: '#e2c275',
      r2Robe: '#1b1822',
      r2RobeDark: '#0e0c12',
      r2Trim: '#f4d35e',
      r2Cape: '#f3ecd8',
      r3Robe: '#14111b',
      r3RobeDark: '#09070d',
      r3Trim: '#fef08a',
      r3Cape: '#d9a441',
      skin: '#f2d3b3',
      skinShade: '#cfa987',
      hair: '#1a1824',
      hairLight: '#433e54',
      eye: '#f4d35e',
      magic: '#d9a441',
      magicCore: '#fef9c3',
      hatStyle: 'chrono_hat',
      weaponStyle: 'grimoire',
      wingStyle: 'runes',
    },
    gravimancer: {
      robe: '#282357',
      robeDark: '#161233',
      robeLight: '#3f3880',
      trim: '#94a3b8',
      r2Robe: '#211b4d',
      r2RobeDark: '#110d2b',
      r2Trim: '#c4b5fd',
      r2Cape: '#4c1d95',
      r3Robe: '#18123b',
      r3RobeDark: '#0c0821',
      r3Trim: '#a78bfa',
      r3Cape: '#6d28d9',
      skin: '#e8c7b0',
      skinShade: '#c29f88',
      hair: '#334155',
      hairLight: '#64748b',
      eye: '#a855f7',
      magic: '#7c3aed',
      magicCore: '#e9d5ff',
      hatStyle: 'void_cowl',
      weaponStyle: 'mirror_orb',
      wingStyle: 'eclipse',
    },
    mirrormage: {
      robe: '#94a3b8',
      robeDark: '#475569',
      robeLight: '#cbd5e1',
      trim: '#38bdf8',
      r2Robe: '#cbd5e1',
      r2RobeDark: '#64748b',
      r2Trim: '#67e8f9',
      r2Cape: '#38bdf8',
      r3Robe: '#e2e8f0',
      r3RobeDark: '#94a3b8',
      r3Trim: '#f0f9ff',
      r3Cape: '#7dd3fc',
      skin: '#f5d6c3',
      skinShade: '#d4b09b',
      hair: '#cbd5e1',
      hairLight: '#f8fafc',
      eye: '#22d3ee',
      magic: '#38bdf8',
      magicCore: '#f0f9ff',
      hatStyle: 'mirror_mask',
      weaponStyle: 'mirror_orb',
      wingStyle: 'mirrors',
    },
    fatemage: {
      robe: '#881337',
      robeDark: '#4c0519',
      robeLight: '#be123c',
      trim: '#f59e0b',
      r2Robe: '#9f1239',
      r2RobeDark: '#52081c',
      r2Trim: '#fbbf24',
      r2Cape: '#1e1b4b',
      r3Robe: '#7f1d1d',
      r3RobeDark: '#450a0a',
      r3Trim: '#fde047',
      r3Cape: '#dc2626',
      skin: '#f2ccb0',
      skinShade: '#cfa68a',
      hair: '#1e1b4b',
      hairLight: '#4338ca',
      eye: '#fbbf24',
      magic: '#f59e0b',
      magicCore: '#fef08a',
      hatStyle: 'bard_plume',
      weaponStyle: 'grimoire',
      wingStyle: 'astral',
    },
    plaguemage: {
      robe: '#1f3a2e',
      robeDark: '#102119',
      robeLight: '#2f5745',
      trim: '#b48a3e',
      r2Robe: '#173025',
      r2RobeDark: '#0b1a13',
      r2Trim: '#d4a74e',
      r2Cape: '#15803d',
      r3Robe: '#11261d',
      r3RobeDark: '#07140e',
      r3Trim: '#4ade80',
      r3Cape: '#16a34a',
      skin: '#d9d3c3',
      skinShade: '#b0a996',
      hair: '#292524',
      hairLight: '#57534e',
      eye: '#22c55e',
      magic: '#22c55e',
      magicCore: '#bbf7d0',
      hatStyle: 'alch_goggles',
      weaponStyle: 'lantern',
      wingStyle: 'alchemy',
    },
    riftwalker: {
      robe: '#172554',
      robeDark: '#0c1430',
      robeLight: '#1e3a8a',
      trim: '#22d3ee',
      r2Robe: '#1e3a8a',
      r2RobeDark: '#0f1d4a',
      r2Trim: '#67e8f9',
      r2Cape: '#0284c7',
      r3Robe: '#0f172a',
      r3RobeDark: '#020617',
      r3Trim: '#e0f2fe',
      r3Cape: '#06b6d4',
      skin: '#ebd0bc',
      skinShade: '#c7aa95',
      hair: '#0f172a',
      hairLight: '#38bdf8',
      eye: '#22d3ee',
      magic: '#06b6d4',
      magicCore: '#ecfeff',
      hatStyle: 'star_hat',
      weaponStyle: 'arcane_blade',
      wingStyle: 'galaxy',
    },
    hexwarlock: {
      robe: '#3b1054',
      robeDark: '#1e082b',
      robeLight: '#581c87',
      trim: '#d946ef',
      r2Robe: '#2e1038',
      r2RobeDark: '#15071c',
      r2Trim: '#e879f9',
      r2Cape: '#6b21a8',
      r3Robe: '#1f0b29',
      r3RobeDark: '#0d0412',
      r3Trim: '#f5d0fe',
      r3Cape: '#a21caf',
      skin: '#e7d5d0',
      skinShade: '#bfa9a4',
      hair: '#1c1917',
      hairLight: '#581c87',
      eye: '#e879f9',
      magic: '#d946ef',
      magicCore: '#fae8ff',
      hatStyle: 'necro_hood',
      weaponStyle: 'staff',
      wingStyle: 'wraith',
    },
    shadowarch: {
      robe: '#1e2430',
      robeDark: '#0f1117',
      robeLight: '#475569',
      trim: '#cbd5e1',
      r2Robe: '#171c26',
      r2RobeDark: '#0a0c12',
      r2Trim: '#e2e8f0',
      r2Cape: '#334155',
      r3Robe: '#0f1117',
      r3RobeDark: '#07080c',
      r3Trim: '#f1f5f9',
      r3Cape: '#1e293b',
      skin: '#e5cdb8',
      skinShade: '#bf9f88',
      hair: '#0f172a',
      hairLight: '#475569',
      eye: '#e2e8f0',
      magic: '#94a3b8',
      magicCore: '#f8fafc',
      hatStyle: 'rune_helm',
      weaponStyle: 'earth_scepter',
      wingStyle: 'monoliths',
    },
    empathmage: {
      robe: '#e2e8f0',
      robeDark: '#94a3b8',
      robeLight: '#f8fafc',
      trim: '#f59e0b',
      r2Robe: '#f1f5f9',
      r2RobeDark: '#cbd5e1',
      r2Trim: '#ef4444',
      r2Cape: '#3b82f6',
      r3Robe: '#f8fafc',
      r3RobeDark: '#cbd5e1',
      r3Trim: '#fbbf24',
      r3Cape: '#f59e0b',
      skin: '#f5d6be',
      skinShade: '#d4b298',
      hair: '#e2e8f0',
      hairLight: '#ffffff',
      eye: '#3b82f6',
      magic: '#f59e0b',
      magicCore: '#fef08a',
      hatStyle: 'paladin_crown',
      weaponStyle: 'mirror_orb',
      wingStyle: 'seraph',
    },
    apocalypse: {
      robe: '#181520',
      robeDark: '#09080d',
      robeLight: '#2e293d',
      trim: '#f59e0b',
      r2Robe: '#120f18',
      r2RobeDark: '#050408',
      r2Trim: '#dc2626',
      r2Cape: '#7f1d1d',
      r3Robe: '#09080d',
      r3RobeDark: '#050408',
      r3Trim: '#f59e0b',
      r3Cape: '#dc2626',
      skin: '#e7d5c3',
      skinShade: '#bfa691',
      hair: '#09080d',
      hairLight: '#52525b',
      eye: '#dc2626',
      magic: '#dc2626',
      magicCore: '#fef08a',
      hatStyle: 'void_cowl',
      weaponStyle: 'hourglass',
      wingStyle: 'eclipse',
    },
    lawmage: {
      robe: '#f5f0e6',
      robeDark: '#cfc2ae',
      robeLight: '#fffdf8',
      trim: '#b45309',
      r2Robe: '#f5f0e6',
      r2RobeDark: '#bfa98a',
      r2Trim: '#d97706',
      r2Cape: '#9a3412',
      r3Robe: '#fffdf8',
      r3RobeDark: '#cfc2ae',
      r3Trim: '#f59e0b',
      r3Cape: '#9a3412',
      skin: '#f8d6b8',
      skinShade: '#dab090',
      hair: '#8a745c',
      hairLight: '#b8a186',
      eye: '#78350f',
      magic: '#f59e0b',
      magicCore: '#fffbeb',
      hatStyle: 'paladin_crown',
      weaponStyle: 'grimoire',
      wingStyle: 'seraph',
    },
    memorymage: {
      robe: '#2e1065',
      robeDark: '#1e0a45',
      robeLight: '#4c1d95',
      trim: '#c4b5fd',
      r2Robe: '#3b0764',
      r2RobeDark: '#1e0a45',
      r2Trim: '#2dd4bf',
      r2Cape: '#5b21b6',
      r3Robe: '#2e1065',
      r3RobeDark: '#1e0a45',
      r3Trim: '#5eead4',
      r3Cape: '#7c3aed',
      skin: '#f8d6b8',
      skinShade: '#dab090',
      hair: '#d8d4ec',
      hairLight: '#f5f3ff',
      eye: '#38bdf8',
      magic: '#2dd4bf',
      magicCore: '#f0fdfa',
      hatStyle: 'void_cowl',
      weaponStyle: 'mirror_orb',
      wingStyle: 'mirrors',
    },
    weathercaller: {
      robe: '#1e3a5f',
      robeDark: '#0f223d',
      robeLight: '#2d5a8a',
      trim: '#d97706',
      r2Robe: '#1e3a5f',
      r2RobeDark: '#0f223d',
      r2Trim: '#fde047',
      r2Cape: '#e0f2fe',
      r3Robe: '#0c4a6e',
      r3RobeDark: '#082f49',
      r3Trim: '#fde047',
      r3Cape: '#f0f9ff',
      skin: '#f8d6b8',
      skinShade: '#dab090',
      hair: '#7c634a',
      hairLight: '#a88b6d',
      eye: '#0284c7',
      magic: '#38bdf8',
      magicCore: '#f0f9ff',
      hatStyle: 'coral_tiara',
      weaponStyle: 'staff',
      wingStyle: 'lightning',
    },
    godshard: {
      robe: '#f8fafc',
      robeDark: '#cbd5e1',
      robeLight: '#ffffff',
      trim: '#ca8a04',
      r2Robe: '#f8fafc',
      r2RobeDark: '#94a3b8',
      r2Trim: '#eab308',
      r2Cape: '#1e1b4b',
      r3Robe: '#ffffff',
      r3RobeDark: '#cbd5e1',
      r3Trim: '#fef08a',
      r3Cape: '#1e1b4b',
      skin: '#f8d6b8',
      skinShade: '#dab090',
      hair: '#dcd6c8',
      hairLight: '#faf8f2',
      eye: '#fef9c3',
      magic: '#fef08a',
      magicCore: '#ffffff',
      hatStyle: 'paladin_crown',
      weaponStyle: 'sunblade',
      wingStyle: 'seraph',
    },
  };
  return map[classId] || map.pyromancer;
}

export function getEnemyPalette64(chapterId: number, artKind: EnemyArtKind) {
  if (artKind === 'dragon') {
    return { body: '#27232e', dark: '#131018', light: '#453e52', accent: '#eab308', eye: '#fbbf24', glow: '#f97316' };
  }
  const byChapter: Record<number, { body: string; dark: string; light: string; accent: string; eye: string; glow: string }> = {
    1: { body: '#313647', dark: '#181b26', light: '#4b536b', accent: '#d8bc82', eye: '#f43f5e', glow: '#fb7185' },
    2: { body: '#45282e', dark: '#241317', light: '#663c45', accent: '#f59e0b', eye: '#fbbf24', glow: '#f97316' },
    3: { body: '#362952', dark: '#1b142b', light: '#533f7d', accent: '#c084fc', eye: '#38bdf8', glow: '#a855f7' },
    4: { body: '#472c1d', dark: '#24150d', light: '#6b442d', accent: '#fbbf24', eye: '#ff6b4a', glow: '#f59e0b' },
    5: { body: '#2c313d', dark: '#14171f', light: '#474f63', accent: '#ebd29b', eye: '#facc15', glow: '#fbbf24' },
  };
  return byChapter[chapterId] || { body: '#233154', dark: '#11192e', light: '#384d80', accent: '#67e8f9', eye: '#f472b6', glow: '#7aa2f7' };
}

export function getChapterTheme64(chapterId: number, isDark: boolean) {
  if (isDark) {
    switch (chapterId) {
      case 1:
        return { skyTop: '#0b0f1c', skyMid: '#13192b', skyBot: '#1d243b', hillA: '#151a2c', hillB: '#1d2338', floorA: '#272e45', floorB: '#191e30', floorLine: '#d8bc82', accent: '#d8bc82', ambient: '#ebd29b', isDark: true };
      case 2:
        return { skyTop: '#170b0d', skyMid: '#261317', skyBot: '#381a1c', hillA: '#241013', hillB: '#30161a', floorA: '#3b2126', floorB: '#241317', floorLine: '#f59e0b', accent: '#f59e0b', ambient: '#fb923c', isDark: true };
      case 3:
        return { skyTop: '#100b1d', skyMid: '#1b1430', skyBot: '#291e47', hillA: '#19122b', hillB: '#23193b', floorA: '#322652', floorB: '#1d1633', floorLine: '#c084fc', accent: '#c0a3e8', ambient: '#d8b4fe', isDark: true };
      case 4:
        return { skyTop: '#1c0f0a', skyMid: '#2e1810', skyBot: '#452315', hillA: '#29150e', hillB: '#381e14', floorA: '#42291c', floorB: '#26170f', floorLine: '#fbbf24', accent: '#fbbf24', ambient: '#fde68a', isDark: true };
      case 5:
        return { skyTop: '#0a0d16', skyMid: '#161721', skyBot: '#24211f', hillA: '#17171d', hillB: '#211f24', floorA: '#302c2c', floorB: '#1c191a', floorLine: '#ebd29b', accent: '#ebd29b', ambient: '#fef08a', isDark: true };
      default:
        return { skyTop: '#070b1a', skyMid: '#0f1736', skyBot: '#192652', hillA: '#0e1633', hillB: '#152247', floorA: '#233261', floorB: '#131d3b', floorLine: '#7cc4fa', accent: '#7cc4fa', ambient: '#bae6fd', isDark: true };
    }
  }

  switch (chapterId) {
    case 1:
      return { skyTop: '#2f78c4', skyMid: '#5ca9e6', skyBot: '#a8dcf5', hillA: '#69a870', hillB: '#4f8c56', floorA: '#5f9e52', floorB: '#44783b', floorLine: '#92cf76', accent: '#f59e0b', ambient: '#ffffff', isDark: false };
    case 2:
      return { skyTop: '#9a3412', skyMid: '#ea580c', skyBot: '#fbbf24', hillA: '#7c2d12', hillB: '#5c210e', floorA: '#85583c', floorB: '#5e3c28', floorLine: '#f59e0b', accent: '#fde047', ambient: '#fef08a', isDark: false };
    case 3:
      return { skyTop: '#4c3a8a', skyMid: '#7360b8', skyBot: '#b6a6eb', hillA: '#504282', hillB: '#3c3163', floorA: '#655f87', floorB: '#474263', floorLine: '#c4b5fd', accent: '#fcd34d', ambient: '#f3e8ff', isDark: false };
    case 4:
      return { skyTop: '#7c2d12', skyMid: '#c2410c', skyBot: '#fdba74', hillA: '#6b321a', hillB: '#4a2110', floorA: '#755340', floorB: '#52382a', floorLine: '#fb923c', accent: '#fef08a', ambient: '#ffedd5', isDark: false };
    case 5:
      return { skyTop: '#1e3a6e', skyMid: '#3b82f6', skyBot: '#93c5fd', hillA: '#475569', hillB: '#334155', floorA: '#6e7c91', floorB: '#4b5566', floorLine: '#cbd5e1', accent: '#fbbf24', ambient: '#fef9c3', isDark: false };
    default:
      return { skyTop: '#1d4ed8', skyMid: '#0ea5e9', skyBot: '#7dd3fc', hillA: '#1e40af', hillB: '#1e3a8a', floorA: '#3f6285', floorB: '#2a435c', floorLine: '#7dd3fc', accent: '#fef08a', ambient: '#e0f2fe', isDark: false };
  }
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxOut(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, outline = '#120e1a') {
  px(ctx, x - 1, y - 1, w + 2, h + 2, outline);
  px(ctx, x, y, w, h, fill);
}

/**
 * Rich 64-pixel HD chapter backdrop (castle battlements, clouds/moon, glowing floor tiles)
 */
export function drawPixelBackdrop64(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  isDark: boolean,
  tick: number,
  motes: { x: number; y: number; speed: number; phase: number; size: number }[]
) {
  const theme = getChapterTheme64(chapterId, isDark);

  // 1. Multi-stop pixel sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(0.55, theme.skyMid);
  skyGrad.addColorStop(1, theme.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

  // 2. Celestial element (Crescent Moon / Stars in Dark, Soft Pixel Sun / Clouds in Light)
  if (isDark) {
    // Twinkling starfield
    for (let i = 0; i < 24; i++) {
      const sx = (i * 53 + 17) % CANVAS_W;
      const sy = (i * 29 + 9) % 72;
      const alpha = 0.25 + Math.sin(tick * 0.05 + i) * 0.35;
      ctx.globalAlpha = Math.max(0.1, alpha);
      px(ctx, sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, '#fef9c3');
    }
    ctx.globalAlpha = 1;
    // Pixel Crescent Moon (pure pixel strips for crisp edges over gradient sky)
    px(ctx, 319, 16, 6, 2, '#fef3c7');
    px(ctx, 316, 18, 5, 2, '#fef3c7');
    px(ctx, 314, 20, 4, 3, '#fef3c7');
    px(ctx, 313, 23, 4, 4, '#fef3c7');
    px(ctx, 314, 27, 4, 3, '#fef3c7');
    px(ctx, 316, 30, 5, 2, '#fef3c7');
    px(ctx, 319, 32, 7, 2, '#fef3c7');
    px(ctx, 324, 30, 4, 2, '#fde68a');
  } else {
    // Warm sunlit halo + pixel clouds drifting slowly
    ctx.globalAlpha = 0.28;
    px(ctx, 310, 14, 24, 24, '#fef08a');
    ctx.globalAlpha = 0.88;
    px(ctx, 315, 19, 14, 14, '#fffbeb');
    ctx.globalAlpha = 1;

    const drift = (tick * 0.08) % (CANVAS_W + 80);
    const drawCloud = (cx: number, cy: number, scale: number) => {
      const x = ((cx + drift) % (CANVAS_W + 80)) - 40;
      ctx.globalAlpha = 0.72;
      px(ctx, x, cy + 4 * scale, 26 * scale, 6 * scale, '#ffffff');
      px(ctx, x + 4 * scale, cy, 16 * scale, 8 * scale, '#ffffff');
      px(ctx, x + 8 * scale, cy - 3 * scale, 10 * scale, 6 * scale, '#ffffff');
      ctx.globalAlpha = 1;
    };
    drawCloud(30, 24, 1);
    drawCloud(190, 18, 1.2);
    drawCloud(310, 34, 0.9);
  }

  // 3. Distant Mountain / Castle Tower Silhouette (parallax horizon)
  // Rolling distant ridge
  for (let hx = 0; hx < CANVAS_W; hx += 16) {
    const hgt = 22 + Math.round(Math.sin(hx * 0.03 + chapterId) * 10);
    px(ctx, hx, FLOOR_Y - hgt - 14, 18, hgt + 14, theme.hillA);
  }
  // Arcane Academy Spire / Gothic Fortress Pillars in midground
  const towerPositions = [22, 166, 206, 344];
  towerPositions.forEach((tx, idx) => {
    const th = idx === 1 || idx === 2 ? 62 : 76;
    const tw = idx === 1 || idx === 2 ? 22 : 26;
    px(ctx, tx, FLOOR_Y - th, tw, th, theme.hillB);
    // Battlements
    px(ctx, tx - 2, FLOOR_Y - th - 4, 6, 4, theme.hillB);
    px(ctx, tx + Math.floor(tw / 2) - 3, FLOOR_Y - th - 4, 6, 4, theme.hillB);
    px(ctx, tx + tw - 4, FLOOR_Y - th - 4, 6, 4, theme.hillB);
    // Glowing stained-glass window slit
    px(ctx, tx + Math.floor(tw / 2) - 3, FLOOR_Y - th + 14, 6, 14, isDark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.22)');
    px(ctx, tx + Math.floor(tw / 2) - 2, FLOOR_Y - th + 16, 4, 10, theme.accent + (isDark ? '55' : '88'));
  });

  // Central Sanctuary Archway
  px(ctx, 184, FLOOR_Y - 46, 24, 46, theme.hillB);
  px(ctx, 189, FLOOR_Y - 38, 14, 38, isDark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.16)');

  // 4. Floating ambient motes / embers / fireflies
  motes.forEach((m) => {
    m.y -= m.speed;
    if (m.y < 6) {
      m.y = FLOOR_Y - 8;
      m.x = Math.random() * CANVAS_W;
    }
    const alpha = 0.28 + Math.sin(tick * 0.06 + m.phase) * 0.25;
    ctx.fillStyle = theme.ambient;
    ctx.globalAlpha = Math.max(0.1, alpha);
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
  });
  ctx.globalAlpha = 1;

  // 5. Detailed 64px Stone / Meadow Floor
  px(ctx, 0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y, theme.floorB);
  px(ctx, 0, FLOOR_Y, CANVAS_W, 3, theme.floorLine + '88');
  px(ctx, 0, FLOOR_Y + 3, CANVAS_W, 2, 'rgba(0,0,0,0.25)');

  for (let tx = 0; tx < CANVAS_W; tx += 24) {
    px(ctx, tx + 1, FLOOR_Y + 6, 21, 10, theme.floorA);
    px(ctx, tx + 1, FLOOR_Y + 6, 21, 2, 'rgba(255,255,255,0.08)');
    px(ctx, tx + 12, FLOOR_Y + 18, 21, 12, theme.floorA);
    px(ctx, tx + 3, FLOOR_Y + 32, 21, 12, theme.floorA);
  }

  // Meadow grass tufts in sunlit Chapter 1
  if (!isDark && chapterId === 1) {
    for (let gx = 8; gx < CANVAS_W; gx += 28) {
      px(ctx, gx, FLOOR_Y - 2, 2, 4, '#86efac');
      px(ctx, gx + 3, FLOOR_Y - 3, 2, 5, '#4ade80');
      px(ctx, gx + 6, FLOOR_Y - 1, 2, 3, '#86efac');
    }
  }
}

/**
 * Draw class-specific Ascended Rank III Wings / Back Regalia (~64px scale)
 */
function drawRank3BackRegalia(
  ctx: CanvasRenderingContext2D,
  x: number,
  by: number,
  pal: MageVisualPalette,
  tick: number
) {
  const flap = Math.round(Math.sin(tick * 0.14) * 3);
  const pulse = 0.72 + Math.sin(tick * 0.12) * 0.16;
  ctx.globalAlpha = pulse;

  switch (pal.wingStyle) {
    case 'clockwork': {
      // Rotating Golden Astral Clockwork Ring behind Chronomancer
      const cx = x + 2;
      const cy = by + 4;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = tick * 0.03 + (i * Math.PI) / 4;
        px(ctx, cx + Math.cos(a) * 22 - 2, cy + Math.sin(a) * 22 - 2, 4, 4, i % 2 === 0 ? '#fef08a' : '#60a5fa');
      }
      break;
    }
    case 'runes': {
      // Floating Orbiting Mythic Emerald Rune Tablets
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.04 + (i * Math.PI) / 2;
        const rx = x + Math.cos(a) * 24;
        const ry = by + 4 + Math.sin(a) * 10 + flap * 0.4;
        pxOut(ctx, rx - 3, ry - 6, 7, 12, '#065f46');
        px(ctx, rx - 1, ry - 4, 3, 8, '#6ee7b7');
        px(ctx, rx, ry - 2, 1, 4, '#fef08a');
      }
      break;
    }
    case 'mirrors': {
      // Floating Prismatic Mirror Shards around Sovereign of Mirrors
      const offsets = [
        [-24, -10 + flap],
        [-28, 6 - flap],
        [20, -14 - flap],
        [22, 4 + flap],
      ];
      offsets.forEach(([ox, oy]) => {
        pxOut(ctx, x + ox, by + oy, 8, 12, '#7dd3fc');
        px(ctx, x + ox + 2, by + oy + 2, 4, 8, '#ffffff');
      });
      break;
    }
    case 'alchemy': {
      // Orbiting Philosopher's Stone Orbs + Emerald Energy Wings
      px(ctx, x - 26, by - 6 + flap, 18, 6, '#84cc16');
      px(ctx, x - 22, by + flap, 14, 6, '#bef264');
      px(ctx, x + 12, by - 6 + flap, 14, 6, '#84cc16');
      for (let i = 0; i < 3; i++) {
        const a = tick * 0.05 + (i * Math.PI * 2) / 3;
        pxOut(ctx, x + Math.cos(a) * 24 - 3, by + 2 + Math.sin(a) * 14 - 3, 6, 6, '#ef4444');
        px(ctx, x + Math.cos(a) * 24 - 1, by + 2 + Math.sin(a) * 14 - 1, 2, 2, '#fef08a');
      }
      break;
    }
    case 'vampire': {
      // Crimson Sovereign Bat Wings
      pxOut(ctx, x - 30, by - 12 + flap, 20, 6, '#9f1239');
      pxOut(ctx, x - 26, by - 6 + flap, 18, 8, '#be123c');
      pxOut(ctx, x - 20, by + 2 + flap, 12, 8, '#881337');
      px(ctx, x - 28, by - 10 + flap, 3, 12, '#f43f5e');
      // Right wing peek
      pxOut(ctx, x + 12, by - 10 + flap, 16, 6, '#9f1239');
      pxOut(ctx, x + 12, by - 4 + flap, 12, 7, '#be123c');
      break;
    }
    case 'wraith': {
      // Spectral Emerald Wraith Wings + Orbiting Spirit Skulls
      px(ctx, x - 28, by - 10 + flap, 20, 7, '#059669');
      px(ctx, x - 24, by - 3 + flap, 16, 7, '#34d399');
      px(ctx, x - 18, by + 4 + flap, 12, 7, '#6ee7b7');
      px(ctx, x + 12, by - 8 + flap, 14, 6, '#059669');
      // Floating mini spirit skull
      const sy = by - 18 + Math.round(Math.sin(tick * 0.11) * 3);
      pxOut(ctx, x - 26, sy, 8, 7, '#e2e8f0');
      px(ctx, x - 24, sy + 2, 2, 2, '#10b981');
      px(ctx, x - 20, sy + 2, 2, 2, '#10b981');
      break;
    }
    case 'lightning': {
      // Crackling Golden Raijin Thunder Wings + Lightning Halo Ring
      px(ctx, x - 30, by - 12 + flap, 16, 5, '#facc15');
      px(ctx, x - 24, by - 6 + flap, 16, 5, '#fef08a');
      px(ctx, x - 28, by + flap, 14, 5, '#facc15');
      px(ctx, x - 20, by + 6 + flap, 12, 5, '#fef08a');
      px(ctx, x + 12, by - 10 + flap, 14, 5, '#facc15');
      px(ctx, x + 14, by - 3 + flap, 12, 5, '#fef08a');
      break;
    }
    case 'crystal': {
      // Diamond Frost Crystal Wings
      pxOut(ctx, x - 30, by - 12 + flap, 22, 6, '#38bdf8', '#0c4a6e');
      pxOut(ctx, x - 26, by - 5 + flap, 18, 6, '#bae6fd', '#0c4a6e');
      pxOut(ctx, x - 20, by + 2 + flap, 14, 6, '#e0f2fe', '#0c4a6e');
      pxOut(ctx, x + 12, by - 10 + flap, 16, 6, '#38bdf8', '#0c4a6e');
      pxOut(ctx, x + 12, by - 3 + flap, 12, 5, '#e0f2fe', '#0c4a6e');
      break;
    }
    case 'eclipse': {
      // Dark-Violet Eclipse Wings + Crescent Eclipse Aura
      pxOut(ctx, x - 30, by - 12 + flap, 22, 7, '#581c87');
      pxOut(ctx, x - 26, by - 4 + flap, 18, 7, '#9333ea');
      pxOut(ctx, x - 20, by + 4 + flap, 14, 6, '#d8b4fe');
      pxOut(ctx, x + 12, by - 10 + flap, 16, 7, '#581c87');
      pxOut(ctx, x + 12, by - 2 + flap, 12, 6, '#a855f7');
      break;
    }
    case 'seraph': {
      // Grand 6-Feathered Golden Seraph Wings
      pxOut(ctx, x - 32, by - 16 + flap, 24, 7, '#fffbeb', '#b45309');
      px(ctx, x - 28, by - 14 + flap, 18, 3, '#fde047');
      pxOut(ctx, x - 28, by - 8 + flap, 22, 7, '#fef3c7', '#b45309');
      pxOut(ctx, x - 22, by + flap, 16, 7, '#fde047', '#b45309');
      // Right feathered wing
      pxOut(ctx, x + 12, by - 14 + flap, 18, 6, '#fffbeb', '#b45309');
      pxOut(ctx, x + 12, by - 7 + flap, 14, 6, '#fef3c7', '#b45309');
      break;
    }
    case 'astral': {
      // Starlight Feathered Wings
      pxOut(ctx, x - 30, by - 14 + flap, 22, 7, '#f472b6', '#500724');
      pxOut(ctx, x - 26, by - 6 + flap, 18, 7, '#fbcfe8', '#500724');
      pxOut(ctx, x - 20, by + 2 + flap, 14, 6, '#fde047', '#500724');
      pxOut(ctx, x + 12, by - 12 + flap, 16, 6, '#f472b6', '#500724');
      pxOut(ctx, x + 12, by - 5 + flap, 12, 6, '#fbcfe8', '#500724');
      break;
    }
    case 'galaxy': {
      // Swirling Cosmic Astrolabe Halo & Starlight Nebula Wings
      pxOut(ctx, x - 30, by - 16 + flap, 24, 6, '#4f46e5', '#1e1b4b');
      pxOut(ctx, x - 26, by - 8 + flap, 20, 6, '#818cf8', '#1e1b4b');
      px(ctx, x - 22, by + flap, 14, 5, '#fef08a');
      pxOut(ctx, x + 12, by - 14 + flap, 18, 6, '#4f46e5', '#1e1b4b');
      px(ctx, x + 14, by - 6 + flap, 12, 5, '#c7d2fe');
      // Orbiting golden zodiac stars
      const s1 = Math.round(Math.sin(tick * 0.14) * 3);
      px(ctx, x - 32, by - 20 + s1, 4, 4, '#fef08a');
      px(ctx, x + 22, by - 18 - s1, 4, 4, '#fef08a');
      break;
    }
    case 'worldtree': {
      // Emerald Living Leaf-Vine Wings + Glowing Blossoms
      pxOut(ctx, x - 32, by - 14 + flap, 24, 7, '#15803d', '#052e16');
      pxOut(ctx, x - 28, by - 6 + flap, 20, 7, '#10b981', '#052e16');
      pxOut(ctx, x - 22, by + 2 + flap, 15, 6, '#a3e635', '#052e16');
      pxOut(ctx, x + 12, by - 12 + flap, 18, 6, '#15803d', '#052e16');
      pxOut(ctx, x + 12, by - 5 + flap, 14, 6, '#34d399', '#052e16');
      px(ctx, x - 28, by - 12 + flap, 3, 3, '#fef08a');
      px(ctx, x - 20, by - 2 + flap, 3, 3, '#fef08a');
      break;
    }
    case 'monoliths': {
      // Orbiting Runic Amber Stone Monolith Pillars
      const bob1 = Math.round(Math.sin(tick * 0.1) * 3);
      const bob2 = Math.round(Math.cos(tick * 0.1) * 3);
      pxOut(ctx, x - 30, by - 16 + bob1, 9, 24, '#57534e', '#1c1917');
      px(ctx, x - 27, by - 12 + bob1, 3, 16, '#f59e0b');
      px(ctx, x - 27, by - 6 + bob1, 3, 4, '#fef08a');
      pxOut(ctx, x + 18, by - 14 + bob2, 9, 22, '#57534e', '#1c1917');
      px(ctx, x + 21, by - 10 + bob2, 3, 14, '#f59e0b');
      break;
    }
    case 'tidal': {
      // Surging Luminous Cyan Ocean-Wave Wings
      pxOut(ctx, x - 32, by - 14 + flap, 24, 7, '#0891b2', '#083344');
      pxOut(ctx, x - 28, by - 6 + flap, 20, 7, '#06b6d4', '#083344');
      pxOut(ctx, x - 22, by + 2 + flap, 15, 6, '#a5f3fc', '#083344');
      pxOut(ctx, x + 12, by - 12 + flap, 18, 6, '#0891b2', '#083344');
      pxOut(ctx, x + 12, by - 5 + flap, 14, 6, '#67e8f9', '#083344');
      break;
    }
    case 'blades': {
      // Crossed Floating Spectral Energy Swords Behind Hero!
      const hover = Math.round(Math.sin(tick * 0.14) * 2);
      pxOut(ctx, x - 26, by - 22 + hover, 5, 34, '#f43f5e', '#4c0519');
      px(ctx, x - 24, by - 20 + hover, 2, 30, '#e0f2fe');
      pxOut(ctx, x - 18, by - 18 - hover, 5, 30, '#38bdf8', '#0c4a6e');
      px(ctx, x - 16, by - 16 - hover, 2, 26, '#ffffff');
      pxOut(ctx, x + 16, by - 20 + hover, 5, 32, '#f43f5e', '#4c0519');
      px(ctx, x + 18, by - 18 + hover, 2, 28, '#e0f2fe');
      break;
    }
    case 'symphony': {
      // Radiant Rose-Gold Musical Aura Wings + Floating Golden Notes
      pxOut(ctx, x - 30, by - 14 + flap, 22, 6, '#db2777', '#500724');
      pxOut(ctx, x - 26, by - 7 + flap, 18, 6, '#f472b6', '#500724');
      pxOut(ctx, x - 20, by + flap, 14, 6, '#fde047', '#500724');
      pxOut(ctx, x + 12, by - 12 + flap, 16, 6, '#db2777', '#500724');
      px(ctx, x + 14, by - 5 + flap, 12, 5, '#fef08a');
      break;
    }
    case 'dragon': {
      // Massive Imperial Crimson-Gold Dragon Wings!!
      pxOut(ctx, x - 38, by - 20 + flap, 30, 8, '#991b1b', '#450a0a');
      px(ctx, x - 36, by - 18 + flap, 26, 3, '#fbbf24');
      pxOut(ctx, x - 34, by - 11 + flap, 26, 8, '#dc2626', '#450a0a');
      pxOut(ctx, x - 26, by - 2 + flap, 18, 8, '#f97316', '#450a0a');
      px(ctx, x - 22, by + 6 + flap, 12, 5, '#fef08a');
      // Right dragon wing
      pxOut(ctx, x + 12, by - 18 + flap, 22, 7, '#991b1b', '#450a0a');
      px(ctx, x + 14, by - 16 + flap, 18, 3, '#fbbf24');
      pxOut(ctx, x + 12, by - 10 + flap, 18, 7, '#dc2626', '#450a0a');
      break;
    }
    case 'phoenix':
    default: {
      // Blazing Solar Phoenix Wings
      px(ctx, x - 32, by - 14 + flap, 24, 7, '#dc2626');
      px(ctx, x - 28, by - 11 + flap, 20, 5, '#f97316');
      px(ctx, x - 26, by - 5 + flap, 18, 6, '#fbbf24');
      px(ctx, x - 20, by + 2 + flap, 14, 6, '#fef08a');
      px(ctx, x + 12, by - 12 + flap, 16, 6, '#dc2626');
      px(ctx, x + 12, by - 6 + flap, 14, 5, '#fbbf24');
      break;
    }
  }

  ctx.globalAlpha = 1;
}

/**
 * 64-Pixel Detailed Hero Mage Renderer!
 * Each of the 20 classes changes outfits, pauldrons, capes, headgear, weapons, and wings across Rank I / II / III.
 */
export function drawPixelMage64(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  classId: MageClass['id'],
  classRank: ClassRank,
  castFrame: number,
  tick: number,
  armedSpell: SpellSlot
) {
  const pal = getMagePalette64(classId);
  const bob = Math.round(Math.sin(tick * 0.085) * 1.5);
  const by = y + bob;

  // Resolve evolved costume colors per Rank!
  const robeCol = classRank === 3 ? pal.r3Robe : classRank === 2 ? pal.r2Robe : pal.robe;
  const robeDark = classRank === 3 ? pal.r3RobeDark : classRank === 2 ? pal.r2RobeDark : pal.robeDark;
  const trimCol = classRank === 3 ? pal.r3Trim : classRank === 2 ? pal.r2Trim : pal.trim;
  const capeCol = classRank === 3 ? pal.r3Cape : pal.r2Cape;

  // 1. Ground shadow
  px(ctx, x - 16, y + 34, 36, 6, 'rgba(0,0,0,0.42)');
  px(ctx, x - 12, y + 35, 28, 4, 'rgba(0,0,0,0.32)');

  // 2. Ground Magic Circle (Rank II+ permanent aura OR armed spell)
  if (classRank >= 2 || armedSpell !== 'none') {
    const pulse = 0.45 + Math.sin(tick * 0.14) * 0.25;
    const circleCol =
      armedSpell === 'ultimate'
        ? '#fbbf24'
        : armedSpell === 'basic'
          ? '#60a5fa'
          : classRank === 3
            ? '#fde047'
            : pal.magic;
    ctx.globalAlpha = pulse;
    px(ctx, x - 24, y + 34, 52, 4, circleCol);
    px(ctx, x - 18, y + 32, 40, 2, pal.magicCore);
    if (classRank === 3) {
      // Rising sovereign energy sparks
      for (let i = 0; i < 4; i++) {
        const sy = ((tick * 0.6 + i * 16) % 44);
        const sx = x - 18 + i * 12 + Math.round(Math.sin(tick * 0.1 + i) * 3);
        px(ctx, sx, y + 32 - sy, 2, 2, i % 2 === 0 ? '#fef08a' : pal.magic);
      }
    }
    ctx.globalAlpha = 1;
  }

  // 3. Illusionist spectral mirror clone(s) behind hero
  if (classId === 'illusionist') {
    ctx.globalAlpha = 0.34 + Math.sin(tick * 0.14) * 0.12;
    px(ctx, x - 24, by + 4, 18, 28, '#38bdf8');
    px(ctx, x - 21, by - 10, 12, 12, '#bae6fd');
    if (classRank === 3) {
      px(ctx, x - 38, by + 8, 14, 24, '#7dd3fc');
      px(ctx, x - 35, by - 4, 10, 10, '#e0f2fe');
    }
    ctx.globalAlpha = 1;
  }

  // 4. Rank III Back Regalia (Wings / Clockwork / Runes / Mirrors)
  if (classRank === 3) {
    drawRank3BackRegalia(ctx, x, by, pal, tick);
  }

  // 5. Rank II & III Flowing Royal Cape billowing behind hero!
  if (classRank >= 2) {
    const billow = Math.round(Math.sin(tick * 0.12) * 2);
    pxOut(ctx, x - 16 - billow, by + 4, 12, 26, capeCol);
    px(ctx, x - 14 - billow, by + 6, 4, 22, robeDark);
    px(ctx, x - 16 - billow, by + 27, 12, 3, trimCol);
    if (classRank === 3) {
      // Longer sovereign cape train
      pxOut(ctx, x - 21 - billow, by + 12, 8, 20, capeCol);
      px(ctx, x - 21 - billow, by + 29, 8, 3, '#fef08a');
    }
  }

  // 6. Boots (upgraded armored greaves at Rank II+)
  const bootCol = classRank >= 2 ? '#292524' : '#1c1917';
  pxOut(ctx, x - 8, by + 29, 7, 6, bootCol);
  pxOut(ctx, x + 5, by + 29, 7, 6, bootCol);
  if (classRank >= 2) {
    px(ctx, x - 7, by + 29, 5, 2, trimCol);
    px(ctx, x + 6, by + 29, 5, 2, trimCol);
  }

  // 7. Robe / Tunic / Armored Surcoat Body (~24px wide x 26px tall)
  pxOut(ctx, x - 10, by + 4, 24, 26, robeCol);
  // Left shadow fold & right highlight fold
  px(ctx, x - 10, by + 5, 5, 24, robeDark);
  px(ctx, x + 9, by + 6, 4, 22, classRank === 1 ? pal.robeLight : robeCol);
  // Central royal stole / tabard stripe
  px(ctx, x + 1, by + 5, 5, 24, trimCol);
  px(ctx, x + 2, by + 5, 2, 24, classRank === 3 ? '#ffffff' : pal.magicCore);
  // Bottom ornate hem
  px(ctx, x - 10, by + 26, 24, 3, trimCol);
  // Waist sash & jewel buckle
  px(ctx, x - 10, by + 16, 24, 3, robeDark);
  px(ctx, x + 1, by + 15, 5, 5, trimCol);
  px(ctx, x + 2, by + 16, 3, 3, pal.magic);

  // Rank II & III Class Costume Upgrades: Armored Shoulder Pauldrons, Chest Crest & High Collar!
  if (classRank >= 2) {
    // High dramatic collar behind neck
    pxOut(ctx, x - 11, by - 1, 26, 6, robeDark);
    px(ctx, x - 10, by, 24, 2, trimCol);

    // Ornate Shoulder Pauldrons (wider & gold-trimmed at Rank III)
    const pauldronCol = classRank === 3 ? trimCol : robeDark;
    pxOut(ctx, x - 14, by + 3, 9, 8, pauldronCol);
    px(ctx, x - 13, by + 4, 7, 3, classRank === 3 ? '#fffbeb' : trimCol);
    pxOut(ctx, x + 10, by + 3, 9, 8, pauldronCol);
    px(ctx, x + 11, by + 4, 7, 3, classRank === 3 ? '#fffbeb' : trimCol);

    // Glowing Chest Relic / Crest
    pxOut(ctx, x, by + 8, 6, 6, trimCol);
    px(ctx, x + 1, by + 9, 4, 4, pal.magic);
    px(ctx, x + 2, by + 10, 2, 2, pal.magicCore);
  }

  // 8. Detailed Head, Hair & Expressive Pixel Face (~16px x 15px)
  pxOut(ctx, x - 5, by - 12, 15, 15, pal.skin);
  // Face shading on left cheek
  px(ctx, x - 5, by - 11, 3, 13, pal.skinShade);
  // Back & side hair locks
  px(ctx, x - 7, by - 11, 5, 14, pal.hair);
  px(ctx, x - 6, by - 10, 2, 9, pal.hairLight);
  px(ctx, x - 4, by - 13, 13, 4, pal.hair);
  // Expressive Eyes looking right toward enemy (with crisp white specular shine!)
  px(ctx, x + 2, by - 6, 3, 4, '#14111c');
  px(ctx, x + 3, by - 5, 2, 2, pal.eye);
  px(ctx, x + 3, by - 6, 1, 1, '#ffffff');

  px(ctx, x + 7, by - 6, 3, 4, '#14111c');
  px(ctx, x + 8, by - 5, 2, 2, pal.eye);
  px(ctx, x + 8, by - 6, 1, 1, '#ffffff');
  // Subtle warm cheek blush & determined brow
  px(ctx, x + 2, by - 8, 3, 1, pal.hair);
  px(ctx, x + 7, by - 8, 3, 1, pal.hair);

  // 9. Class-Specific Headgear (visibly upgrades at Rank II & Rank III!)
  switch (pal.hatStyle) {
    case 'chrono_hat':
    case 'frost_hat':
    case 'star_hat': {
      // Classic Pointed Wizard / Archmage Hat -> becomes ornate wide-brim gilded hat at Rank II/III!
      pxOut(ctx, x - 12, by - 14, 28, 4, robeDark);
      px(ctx, x - 11, by - 13, 26, 2, trimCol);
      pxOut(ctx, x - 7, by - 21, 18, 7, robeCol);
      pxOut(ctx, x - 4, by - 27, 11, 6, robeCol);
      pxOut(ctx, x - 1, by - 31, 6, 4, trimCol);
      // Hat band gem
      px(ctx, x - 6, by - 16, 16, 2, trimCol);
      px(ctx, x + 2, by - 17, 4, 4, pal.magic);
      if (classRank >= 2) {
        // Ornate star/crystal crest on hat front
        px(ctx, x + 3, by - 23, 3, 5, '#fef08a');
        px(ctx, x + 2, by - 21, 5, 2, pal.magicCore);
      }
      if (classRank === 3) {
        // Sovereign Floating Crown Ring around hat tip!
        px(ctx, x - 5, by - 34, 14, 2, '#fbbf24');
        px(ctx, x - 3, by - 35, 10, 1, '#fef08a');
      }
      break;
    }
    case 'paladin_crown': {
      // Radiant Templar / Seraph Crown (Rank II adds winged visor crest, Rank III grand sun crown)
      pxOut(ctx, x - 7, by - 16, 19, 4, '#f59e0b');
      px(ctx, x - 6, by - 15, 17, 2, '#fef08a');
      pxOut(ctx, x - 6, by - 20, 3, 4, '#fbbf24');
      pxOut(ctx, x + 1, by - 23, 4, 7, '#fef08a');
      pxOut(ctx, x + 8, by - 20, 3, 4, '#fbbf24');
      px(ctx, x + 2, by - 19, 2, 3, '#38bdf8');
      if (classRank >= 2) {
        // Side angel-wing ear guards on crown
        pxOut(ctx, x - 11, by - 17, 5, 8, '#fffbeb');
        px(ctx, x - 10, by - 15, 3, 4, '#fbbf24');
      }
      break;
    }
    case 'alch_goggles': {
      // Alchemist Hood + Brass Goggles (Rank II adds emerald alchemist beret/plume, Rank III golden crest)
      pxOut(ctx, x - 8, by - 18, 20, 6, robeCol);
      px(ctx, x - 7, by - 17, 18, 2, trimCol);
      // Iconic brass goggles on forehead
      pxOut(ctx, x - 1, by - 15, 5, 4, '#d97706');
      px(ctx, x, by - 14, 3, 2, '#a3e635');
      pxOut(ctx, x + 6, by - 15, 5, 4, '#d97706');
      px(ctx, x + 7, by - 14, 3, 2, '#a3e635');
      if (classRank >= 2) {
        // Alchemist plume feather
        pxOut(ctx, x - 11, by - 23, 6, 7, '#a3e635');
        px(ctx, x - 10, by - 22, 3, 4, '#fef08a');
      }
      break;
    }
    case 'rune_helm': {
      // Runesmith Circlet / Runemaster Horned Crown
      pxOut(ctx, x - 7, by - 16, 19, 4, '#475569');
      px(ctx, x - 6, by - 15, 17, 2, trimCol);
      px(ctx, x + 2, by - 17, 4, 4, '#34d399');
      if (classRank >= 2) {
        // Twin forged rune-wings/horns
        pxOut(ctx, x - 10, by - 22, 4, 8, trimCol);
        pxOut(ctx, x + 10, by - 22, 4, 8, trimCol);
      }
      break;
    }
    case 'blood_collar': {
      // Bloodmage Aristocrat Hair + High Crimson Collar + Scarlet Crown at Rank II/III
      pxOut(ctx, x - 9, by - 15, 22, 5, pal.hair);
      px(ctx, x - 10, by - 6, 4, 10, '#9f1239'); // high vampire collar
      if (classRank >= 2) {
        pxOut(ctx, x - 6, by - 19, 17, 4, '#fbbf24');
        px(ctx, x + 1, by - 22, 3, 5, '#f43f5e');
        px(ctx, x - 5, by - 21, 2, 3, '#fda4af');
        px(ctx, x + 8, by - 21, 2, 3, '#fda4af');
      }
      break;
    }
    case 'mirror_mask': {
      // Illusionist Phantom Tricorne / Crystal Masquerade Mask
      pxOut(ctx, x - 9, by - 17, 22, 5, robeDark);
      px(ctx, x - 8, by - 16, 20, 2, trimCol);
      // Phantom masquerade visor across eyes
      px(ctx, x + 1, by - 7, 10, 2, '#e0f2fe');
      if (classRank >= 2) {
        pxOut(ctx, x - 10, by - 23, 7, 7, '#38bdf8');
        px(ctx, x - 8, by - 21, 3, 4, '#ffffff');
      }
      break;
    }
    case 'druid_antlers': {
      // Emerald Living Wooden Antler Crown + Leaf Blossoms
      pxOut(ctx, x - 7, by - 15, 19, 3, '#78350f');
      px(ctx, x + 1, by - 16, 4, 4, '#10b981'); // forehead emerald gem
      // Left & right branching wooden antlers
      pxOut(ctx, x - 10, by - 24, 3, 10, '#92400e');
      pxOut(ctx, x - 14, by - 26, 4, 4, '#92400e');
      pxOut(ctx, x + 11, by - 24, 3, 10, '#92400e');
      pxOut(ctx, x + 14, by - 26, 4, 4, '#92400e');
      // Glowing green leaves on antlers
      px(ctx, x - 13, by - 28, 4, 3, '#a3e635');
      px(ctx, x + 14, by - 28, 4, 3, '#a3e635');
      if (classRank >= 2) {
        px(ctx, x - 7, by - 22, 4, 3, '#fef08a');
        px(ctx, x + 8, by - 22, 4, 3, '#fef08a');
      }
      break;
    }
    case 'coral_tiara': {
      // Hydromancer Pearl & Coral Ocean Crown
      pxOut(ctx, x - 7, by - 15, 19, 3, '#cbd5e1');
      px(ctx, x + 1, by - 17, 4, 4, '#06b6d4');
      px(ctx, x + 2, by - 16, 2, 2, '#ffffff');
      // Pink-white coral branches
      pxOut(ctx, x - 9, by - 22, 3, 7, '#fda4af');
      pxOut(ctx, x + 10, by - 22, 3, 7, '#fda4af');
      if (classRank >= 2) {
        pxOut(ctx, x - 12, by - 24, 4, 4, '#67e8f9');
        pxOut(ctx, x + 12, by - 24, 4, 4, '#67e8f9');
      }
      break;
    }
    case 'bard_plume': {
      // Cavalier Velvet Bard Hat with Sweeping Gilded Feather Plume!
      pxOut(ctx, x - 12, by - 15, 28, 4, robeDark);
      px(ctx, x - 11, by - 14, 26, 2, trimCol);
      pxOut(ctx, x - 7, by - 21, 17, 6, robeCol);
      px(ctx, x - 6, by - 17, 15, 2, trimCol);
      // Sweeping feather plume on left side
      pxOut(ctx, x - 14, by - 26, 9, 8, '#f472b6');
      px(ctx, x - 13, by - 25, 6, 4, '#fef08a');
      if (classRank >= 2) {
        px(ctx, x - 17, by - 28, 5, 5, '#fde047');
      }
      break;
    }
    case 'dragon_horns': {
      // Imperial Curved Golden Dragon-Horn Crown!!
      pxOut(ctx, x - 7, by - 16, 19, 4, '#d97706');
      px(ctx, x - 6, by - 15, 17, 2, '#fef08a');
      px(ctx, x + 1, by - 17, 4, 4, '#ef4444'); // crimson dragon ruby
      // Curved golden dragon horns
      pxOut(ctx, x - 11, by - 24, 4, 9, '#f59e0b', '#78350f');
      pxOut(ctx, x - 14, by - 29, 4, 6, '#fde047', '#78350f');
      pxOut(ctx, x + 11, by - 24, 4, 9, '#f59e0b', '#78350f');
      pxOut(ctx, x + 14, by - 29, 4, 6, '#fde047', '#78350f');
      if (classRank >= 2) {
        // Secondary lower dragon horn spikes
        pxOut(ctx, x - 14, by - 19, 4, 4, '#fbbf24');
        pxOut(ctx, x + 14, by - 19, 4, 4, '#fbbf24');
      }
      break;
    }
    case 'flame_hood':
    case 'void_cowl':
    case 'storm_hood':
    case 'necro_hood':
    default: {
      // Dramatic Arcane Hood / Cowl -> Rank II adds gilded hood mantle & horns/crest, Rank III adds sovereign diadem!
      pxOut(ctx, x - 9, by - 17, 21, 6, robeCol);
      pxOut(ctx, x - 9, by - 12, 6, 16, robeDark);
      px(ctx, x + 7, by - 15, 4, 6, trimCol);
      if (classRank >= 2) {
        // Evolved archmage hood crest / twin elemental horns
        pxOut(ctx, x - 6, by - 21, 15, 4, trimCol);
        px(ctx, x + 1, by - 23, 4, 5, pal.magic);
        px(ctx, x + 2, by - 22, 2, 3, pal.magicCore);
      }
      break;
    }
  }

  // Floating Golden Ascended Halo above head for Rank III!
  if (classRank === 3 && pal.hatStyle !== 'chrono_hat' && pal.hatStyle !== 'frost_hat' && pal.hatStyle !== 'star_hat') {
    const haloY = by - 28 + Math.round(Math.sin(tick * 0.12) * 1.5);
    pxOut(ctx, x - 7, haloY, 19, 3, '#fbbf24', '#78350f');
    px(ctx, x - 4, haloY, 13, 1, '#fef08a');
  }

  // 10. Casting Arm & Detailed Class Weapon (Upgrades at Rank II & Rank III!)
  const armLift = castFrame > 0 ? -6 : 0;
  pxOut(ctx, x + 11, by + 9 + armLift, 9, 6, robeCol);
  px(ctx, x + 17, by + 9 + armLift, 3, 6, trimCol);
  pxOut(ctx, x + 19, by + 10 + armLift, 4, 4, pal.skin);

  const wx = x + 22;
  const wy = by + armLift;

  if (pal.weaponStyle === 'lantern') {
    // Necromancer Spirit Lantern -> Rank III becomes Soul Scythe-Lantern!
    pxOut(ctx, wx + 1, wy - 4, 3, 34, '#334155');
    if (classRank === 3) {
      // Spectral Scythe Crescent Blade at top!
      pxOut(ctx, wx - 6, wy - 10, 18, 5, '#34d399');
      px(ctx, wx - 4, wy - 9, 14, 2, '#d1fae5');
    }
    // Hanging glowing soul lantern
    pxOut(ctx, wx + 3, wy + 2, 9, 13, '#1e293b');
    px(ctx, wx + 5, wy + 4, 5, 9, pal.magic);
    px(ctx, wx + 6, wy + 6, 3, 5, pal.magicCore);
  } else if (pal.weaponStyle === 'grimoire') {
    // Runesmith / Bloodmage Floating Open Grimoire
    const floatY = Math.round(Math.sin(tick * 0.14) * 2);
    pxOut(ctx, wx - 1, wy + 4 + floatY, 16, 12, trimCol);
    px(ctx, wx + 1, wy + 6 + floatY, 12, 8, '#fef3c7');
    px(ctx, wx + 6, wy + 6 + floatY, 2, 8, '#d6c5a3'); // spine
    // Floating magic sigil above pages (bigger at Rank II/III)
    const sigSz = classRank === 3 ? 8 : classRank === 2 ? 6 : 4;
    px(ctx, wx + 7 - sigSz / 2, wy - 3 + floatY, sigSz, sigSz, pal.magic);
    px(ctx, wx + 6, wy - 1 + floatY, 2, 2, pal.magicCore);
  } else if (pal.weaponStyle === 'flask') {
    // Alchemist Glowing Crystal Flask / Philosopher Staff
    pxOut(ctx, wx, wy + 6, 10, 10, '#e2e8f0');
    px(ctx, wx + 2, wy + 10, 6, 5, classRank === 3 ? '#ef4444' : pal.magic);
    px(ctx, wx + 3, wy + 3, 4, 4, '#cbd5e1');
    px(ctx, wx + 4, wy + 1, 2, 2, '#fef08a');
    if (classRank >= 2) {
      // Rising alchemy bubbles
      const bY = (tick * 0.5) % 12;
      px(ctx, wx + 3, wy - bY, 3, 3, pal.magicCore);
    }
  } else if (pal.weaponStyle === 'sunblade') {
    // Paladin Sage Sun Staff / Radiant Greatsword at Rank II+!
    if (classRank >= 2) {
      // Gleaming Solar Templar Blade!
      pxOut(ctx, wx + 1, wy - 18, 5, 28, '#f8fafc', '#92400e');
      px(ctx, wx + 3, wy - 16, 2, 24, '#fef08a');
      pxOut(ctx, wx - 3, wy + 8, 13, 4, '#f59e0b'); // golden crossguard
      pxOut(ctx, wx + 2, wy + 12, 3, 9, '#78350f'); // hilt
      if (classRank === 3) {
        px(ctx, wx + 2, wy - 22, 3, 5, '#fef08a'); // radiant blade tip
      }
    } else {
      pxOut(ctx, wx + 1, wy - 8, 4, 38, '#785735');
      pxOut(ctx, wx - 2, wy - 15, 10, 9, '#fbbf24');
      px(ctx, wx + 1, wy - 12, 4, 4, '#fffbeb');
    }
  } else if (pal.weaponStyle === 'hourglass') {
    // Chronomancer Temporal Hourglass Scepter
    pxOut(ctx, wx + 1, wy - 6, 4, 36, '#475569');
    pxOut(ctx, wx - 2, wy - 18, 10, 12, '#fbbf24');
    px(ctx, wx, wy - 16, 6, 8, '#1e3a8a');
    px(ctx, wx + 1, wy - 15, 4, 3, '#fef08a');
    px(ctx, wx + 1, wy - 11, 4, 2, '#93c5fd');
  } else if (pal.weaponStyle === 'mirror_orb') {
    // Illusionist Floating Mirror Prism & Staff
    pxOut(ctx, wx + 1, wy - 4, 3, 34, '#334155');
    const orbY = wy - 14 + Math.round(Math.sin(tick * 0.15) * 2);
    pxOut(ctx, wx - 3, orbY, 11, 11, '#38bdf8');
    px(ctx, wx - 1, orbY + 2, 7, 7, '#e0f2fe');
    px(ctx, wx + 1, orbY + 4, 3, 3, '#ffffff');
  } else if (pal.weaponStyle === 'frost_spire') {
    // Cryomancer Glacial Crystal Staff
    pxOut(ctx, wx + 1, wy - 8, 4, 38, '#0284c7');
    pxOut(ctx, wx - 2, wy - 18, 10, 12, '#67e8f9', '#0c4a6e');
    px(ctx, wx + 1, wy - 22, 4, 6, '#e0f2fe');
    px(ctx, wx, wy - 15, 6, 6, '#ffffff');
  } else if (pal.weaponStyle === 'astrolabe') {
    // Astromancer Spinning Golden Brass Astrolabe
    const bob = Math.round(Math.sin(tick * 0.14) * 2);
    pxOut(ctx, wx - 1, wy - 2 + bob, 14, 14, '#f59e0b', '#78350f');
    px(ctx, wx + 1, wy + bob, 10, 10, '#1e1b4b');
    px(ctx, wx + 2, wy + 4 + bob, 8, 2, '#fde047');
    px(ctx, wx + 5, wy + 1 + bob, 2, 8, '#fde047');
    px(ctx, wx + 4, wy + 3 + bob, 4, 4, '#818cf8');
    if (classRank >= 2) {
      px(ctx, wx + 5, wy - 6 + bob, 2, 3, '#fef08a');
    }
  } else if (pal.weaponStyle === 'trident') {
    // Hydromancer Gleaming 3-Prong Ocean Trident
    pxOut(ctx, wx + 1, wy - 8, 4, 38, '#0e7490');
    pxOut(ctx, wx - 4, wy - 18, 14, 4, '#cbd5e1', '#0c4a6e');
    pxOut(ctx, wx - 4, wy - 25, 3, 8, '#67e8f9', '#0c4a6e');
    pxOut(ctx, wx + 1, wy - 28, 4, 11, '#e0f2fe', '#0c4a6e');
    pxOut(ctx, wx + 7, wy - 25, 3, 8, '#67e8f9', '#0c4a6e');
  } else if (pal.weaponStyle === 'arcane_blade') {
    // Spellblade Glowing Runic Magenta-Cyan Arcane Greatsword!
    const bladeH = classRank === 3 ? 34 : 28;
    pxOut(ctx, wx + 1, wy - bladeH + 10, 6, bladeH, '#f43f5e', '#4c0519');
    px(ctx, wx + 3, wy - bladeH + 12, 2, bladeH - 4, '#e0f2fe');
    pxOut(ctx, wx - 4, wy + 9, 15, 4, '#cbd5e1', '#334155'); // silver crossguard
    px(ctx, wx + 2, wy + 10, 3, 2, '#38bdf8');
    pxOut(ctx, wx + 2, wy + 13, 3, 9, '#4c0519'); // hilt
  } else if (pal.weaponStyle === 'harp_lute') {
    // Arcane Bard Golden Celestial Harp-Lute
    pxOut(ctx, wx - 2, wy + 2, 13, 14, '#d97706', '#78350f');
    px(ctx, wx, wy + 4, 9, 10, '#fde047');
    px(ctx, wx + 2, wy + 6, 5, 6, '#92400e');
    pxOut(ctx, wx + 3, wy - 10, 3, 13, '#b45309'); // lute neck
    px(ctx, wx + 2, wy - 12, 5, 3, '#fef08a');
  } else if (pal.weaponStyle === 'aether_cannon') {
    // Artificer Brass & Blue-Crystal Clockwork Aether Caster
    pxOut(ctx, wx - 1, wy + 2, 15, 9, '#b45309', '#451a03');
    px(ctx, wx + 1, wy + 4, 11, 5, '#fbbf24');
    px(ctx, wx + 4, wy + 5, 6, 3, '#38bdf8');
    pxOut(ctx, wx + 13, wy + 1, 5, 11, '#475569'); // barrel nozzle
    px(ctx, wx + 15, wy + 4, 3, 5, '#e0f2fe');
  } else if (pal.weaponStyle === 'earth_scepter') {
    // Geomancer Towering Amber-Crystal Earth Monolith Scepter
    pxOut(ctx, wx + 1, wy - 6, 4, 36, '#57534e');
    pxOut(ctx, wx - 3, wy - 20, 12, 14, '#f59e0b', '#78350f');
    px(ctx, wx, wy - 24, 6, 5, '#fde047');
    px(ctx, wx + 1, wy - 16, 4, 6, '#fef3c7');
  } else if (pal.weaponStyle === 'nature_staff') {
    // Druid Living Oak Staff with Emerald Crystal & Blossoms
    pxOut(ctx, wx + 1, wy - 8, 4, 38, '#78350f');
    pxOut(ctx, wx - 3, wy - 18, 12, 11, '#78350f');
    px(ctx, wx, wy - 16, 6, 7, '#10b981');
    px(ctx, wx + 2, wy - 14, 2, 3, '#d9f99d');
    px(ctx, wx - 5, wy - 17, 3, 3, '#a3e635');
    px(ctx, wx + 8, wy - 20, 3, 3, '#a3e635');
  } else if (pal.weaponStyle === 'dragon_scepter') {
    // Dragonmage Crimson-Gold Dragon-Claw Flame Scepter!
    pxOut(ctx, wx + 1, wy - 8, 4, 38, '#450a0a');
    pxOut(ctx, wx - 4, wy - 17, 4, 9, '#f59e0b', '#450a0a'); // left claw
    pxOut(ctx, wx + 6, wy - 17, 4, 9, '#f59e0b', '#450a0a'); // right claw
    pxOut(ctx, wx - 1, wy - 19, 8, 10, '#ef4444', '#7f1d1d'); // dragon flame orb
    px(ctx, wx + 1, wy - 17, 4, 5, '#fef08a');
    if (classRank >= 2) {
      px(ctx, wx + 1, wy - 23, 4, 4, '#fbbf24');
    }
  } else {
    // Classic Arcane Staff -> evolves into Winged Sovereign Scepter at Rank II/III!
    pxOut(ctx, wx + 1, wy - 8, 4, 38, classRank >= 2 ? '#573b26' : '#785735');
    if (classRank >= 2) {
      // Ornamental gilded staff prongs
      pxOut(ctx, wx - 4, wy - 16, 4, 9, trimCol);
      pxOut(ctx, wx + 6, wy - 16, 4, 9, trimCol);
    }
    const orbSize = classRank === 3 ? 11 : classRank === 2 ? 9 : 8;
    pxOut(ctx, wx + 3 - orbSize / 2, wy - 16, orbSize, orbSize, pal.magic);
    px(ctx, wx + 1, wy - 14, 4, 4, pal.magicCore);
    if (castFrame > 0 || classRank === 3) {
      ctx.globalAlpha = 0.55;
      px(ctx, wx - 3, wy - 19, orbSize + 5, orbSize + 5, pal.magicCore);
      ctx.globalAlpha = 1;
    }
  }

  // 11. Class-Specific Companions & Idle Magic Flourishes!
  if (classId === 'summoner') {
    const owlX = x - 28;
    const owlY = by - 20 + Math.round(Math.sin(tick * 0.14) * 3);
    const wingUp = Math.sin(tick * 0.3) > 0;
    const owlBody = classRank === 3 ? '#fef08a' : '#e7d7c1';
    const owlWing = classRank === 3 ? '#f59e0b' : '#b89f82';
    pxOut(ctx, owlX, owlY, 12, 12, owlBody);
    px(ctx, owlX + 2, owlY + 2, 8, 6, '#fffbeb');
    px(ctx, owlX + 3, owlY + 4, 2, 2, '#ec4899');
    px(ctx, owlX + 7, owlY + 4, 2, 2, '#ec4899');
    px(ctx, owlX + 5, owlY + 6, 2, 2, '#f59e0b'); // beak
    pxOut(ctx, owlX - 4, owlY + (wingUp ? 0 : 4), 4, 6, owlWing);
    pxOut(ctx, owlX + 12, owlY + (wingUp ? 0 : 4), 4, 6, owlWing);
  } else if (classId === 'artificer') {
    // Floating mini brass clockwork drone orb!
    const dx = x - 24;
    const dy = by - 16 + Math.round(Math.sin(tick * 0.16) * 3);
    pxOut(ctx, dx, dy, 9, 9, '#d97706', '#451a03');
    px(ctx, dx + 2, dy + 2, 5, 5, '#38bdf8');
    px(ctx, dx + 3, dy + 3, 2, 2, '#ffffff');
  } else if (classId === 'arcanebard') {
    // Floating golden musical note sparkles!
    const ny = by - 18 - ((tick * 0.4) % 14);
    px(ctx, x - 22, ny, 3, 3, '#fde047');
    px(ctx, x - 20, ny - 5, 2, 6, '#fde047');
    px(ctx, x + 28, ny + 4, 3, 3, '#f472b6');
  } else if (classId === 'druid') {
    // Forest emerald fireflies orbiting gently
    const fx = x - 22 + Math.round(Math.sin(tick * 0.09) * 5);
    const fy = by - 14 + Math.round(Math.cos(tick * 0.11) * 4);
    px(ctx, fx, fy, 3, 3, '#d9f99d');
    px(ctx, x + 26, by - 18 - Math.round(Math.sin(tick * 0.1) * 4), 3, 3, '#6ee7b7');
  } else if (classId === 'astromancer') {
    // Orbiting tiny starlight constellation dots
    const sx = x - 24 + Math.round(Math.cos(tick * 0.08) * 4);
    const sy = by - 18 + Math.round(Math.sin(tick * 0.08) * 4);
    px(ctx, sx, sy, 3, 3, '#fef08a');
    px(ctx, x + 26, by - 20 + Math.round(Math.cos(tick * 0.09) * 3), 2, 2, '#c7d2fe');
  }
}

/**
 * 64-Pixel Detailed RPG Enemy / Boss / Ancient Dragon Renderer!
 */
export function drawPixelEnemy64(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  artKind: EnemyArtKind,
  chapterId: number,
  hitFlash: number,
  tick: number
) {
  const pal = getEnemyPalette64(chapterId, artKind);
  const floatY = Math.round(Math.sin(tick * 0.085) * (artKind === 'dragon' ? 4 : 3));
  const recoilX = hitFlash > 0 ? Math.min(8, Math.ceil(hitFlash * 0.6)) : 0;
  const ex = x + recoilX;
  const ey = y + floatY;

  // Ground shadow
  px(ctx, ex - 22, y + 40, artKind === 'dragon' ? 62 : 46, 6, 'rgba(0,0,0,0.45)');

  const bodyCol = hitFlash > 4 ? '#ffffff' : pal.body;
  const darkCol = hitFlash > 4 ? '#fecaca' : pal.dark;
  const lightCol = hitFlash > 4 ? '#ffffff' : pal.light;
  const accentCol = hitFlash > 4 ? '#ffffff' : pal.accent;

  if (artKind === 'dragon') {
    // Grand 78px Ancient Eclipse Dragon!
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ex + 6, ey - 4, 29, 0, Math.PI * 2);
    ctx.stroke();

    const wingY = Math.sin(tick * 0.15) > 0 ? -6 : 3;
    // Left & Right Articulated Dragon Wings
    pxOut(ctx, ex - 30, ey - 16 + wingY, 24, 18, darkCol);
    px(ctx, ex - 26, ey - 12 + wingY, 18, 12, bodyCol);
    px(ctx, ex - 28, ey - 16 + wingY, 22, 3, accentCol);

    pxOut(ctx, ex + 18, ey - 16 + wingY, 24, 18, darkCol);
    px(ctx, ex + 20, ey - 12 + wingY, 18, 12, bodyCol);
    px(ctx, ex + 18, ey - 16 + wingY, 22, 3, accentCol);

    // Armored Torso, Golden Belly Plates & Barbed Tail
    pxOut(ctx, ex - 10, ey - 4, 28, 34, bodyCol);
    px(ctx, ex - 6, ey + 2, 14, 24, accentCol);
    for (let s = 0; s < 5; s++) {
      px(ctx, ex - 6, ey + 5 + s * 5, 14, 2, darkCol);
    }
    pxOut(ctx, ex + 16, ey + 18, 18, 9, darkCol);
    pxOut(ctx, ex + 28, ey + 11, 10, 10, accentCol); // tail spike

    // Fierce Horned Dragon Head
    pxOut(ctx, ex - 18, ey - 22, 24, 18, bodyCol);
    px(ctx, ex - 16, ey - 20, 18, 5, lightCol);
    pxOut(ctx, ex - 26, ey - 15, 10, 9, darkCol); // snout
    px(ctx, ex - 25, ey - 8, 3, 3, '#ffffff'); // fang
    // Twin Curved Horns
    pxOut(ctx, ex - 8, ey - 32, 5, 10, accentCol);
    pxOut(ctx, ex + 2, ey - 32, 5, 10, accentCol);
    // Glowing Eye & Fire Breath Ember
    px(ctx, ex - 14, ey - 17, 5, 4, pal.eye);
    px(ctx, ex - 13, ey - 16, 2, 2, '#ffffff');
    px(ctx, ex - 26, ey - 11, 7, 2, pal.glow);
  } else if (artKind === 'boss') {
    // 68px Crowned Arcane Sovereign Boss
    pxOut(ctx, ex - 18, ey - 8, 38, 44, darkCol);
    px(ctx, ex - 14, ey - 4, 30, 36, bodyCol);
    px(ctx, ex - 4, ey - 4, 10, 36, accentCol); // royal stole
    pxOut(ctx, ex - 22, ey - 6, 10, 14, lightCol); // left pauldron
    pxOut(ctx, ex + 14, ey - 6, 10, 14, lightCol); // right pauldron
    // Hooded Skull/Sovereign Head + 5-Pointed Jeweled Crown
    pxOut(ctx, ex - 12, ey - 24, 26, 16, darkCol);
    pxOut(ctx, ex - 13, ey - 30, 28, 6, accentCol);
    pxOut(ctx, ex - 13, ey - 35, 4, 5, '#fff5cc');
    pxOut(ctx, ex - 2, ey - 37, 6, 7, '#fff5cc');
    pxOut(ctx, ex + 11, ey - 35, 4, 5, '#fff5cc');
    // Piercing Glowing Eyes
    px(ctx, ex - 8, ey - 18, 5, 4, pal.eye);
    px(ctx, ex + 4, ey - 18, 5, 4, pal.eye);
    px(ctx, ex - 7, ey - 17, 2, 2, '#ffffff');
    px(ctx, ex + 5, ey - 17, 2, 2, '#ffffff');
    // Orbiting Arcane Runes
    const rOff = Math.round(Math.sin(tick * 0.14) * 5);
    pxOut(ctx, ex - 28, ey + rOff, 7, 7, accentCol);
    pxOut(ctx, ex + 23, ey - rOff, 7, 7, accentCol);
  } else if (artKind === 'miniboss') {
    // 64px Chained Mirror Wraith Miniboss
    pxOut(ctx, ex - 16, ey - 12, 34, 44, bodyCol);
    px(ctx, ex - 14, ey - 10, 10, 40, darkCol);
    pxOut(ctx, ex - 12, ey - 24, 26, 15, darkCol);
    // Golden Shackle Chains
    pxOut(ctx, ex - 15, ey, 32, 4, accentCol);
    pxOut(ctx, ex - 11, ey + 11, 24, 4, accentCol);
    px(ctx, ex - 2, ey + 4, 6, 7, accentCol);
    // Glowing Wraith Eyes
    px(ctx, ex - 8, ey - 18, 5, 4, pal.eye);
    px(ctx, ex + 4, ey - 18, 5, 4, pal.eye);
    // Floating Reflective Mirror Shards
    const mY = Math.round(Math.cos(tick * 0.12) * 6);
    pxOut(ctx, ex - 28, ey - 10 + mY, 9, 13, '#cbd5e1');
    px(ctx, ex - 26, ey - 8 + mY, 4, 9, '#ffffff');
    pxOut(ctx, ex + 22, ey - 6 - mY, 9, 13, '#cbd5e1');
    px(ctx, ex + 24, ey - 4 - mY, 4, 9, '#ffffff');
  } else if (artKind === 'elite') {
    // 64px Armored Clockwork Sentinel Elite
    pxOut(ctx, ex - 16, ey - 6, 34, 38, bodyCol);
    px(ctx, ex - 14, ey - 4, 30, 8, lightCol);
    // Heavy Shoulder Armor
    pxOut(ctx, ex - 22, ey - 4, 9, 20, darkCol);
    px(ctx, ex - 20, ey - 2, 5, 4, accentCol);
    pxOut(ctx, ex + 15, ey - 4, 9, 20, darkCol);
    px(ctx, ex + 17, ey - 2, 5, 4, accentCol);
    // Horned Knight Helm
    pxOut(ctx, ex - 12, ey - 24, 26, 18, darkCol);
    pxOut(ctx, ex - 12, ey - 31, 5, 7, lightCol);
    pxOut(ctx, ex + 9, ey - 31, 5, 7, lightCol);
    // Glowing Ice-Cyan Visor
    px(ctx, ex - 8, ey - 17, 7, 4, '#38bdf8');
    px(ctx, ex + 3, ey - 17, 7, 4, '#38bdf8');
    px(ctx, ex - 7, ey - 16, 4, 2, '#e0f2fe');
    px(ctx, ex + 4, ey - 16, 4, 2, '#e0f2fe');
    // Golden Clockwork Gear Core
    pxOut(ctx, ex - 6, ey + 4, 14, 14, accentCol);
    px(ctx, ex - 2, ey + 8, 6, 6, darkCol);
    px(ctx, ex, ey + 10, 2, 2, pal.glow);
  } else {
    // 56px Winged Shadow Imp / Gargoyle Monster
    const wingFlap = Math.sin(tick * 0.24) > 0 ? -5 : 3;
    pxOut(ctx, ex - 24, ey - 6 + wingFlap, 14, 14, darkCol);
    px(ctx, ex - 22, ey - 3 + wingFlap, 10, 8, bodyCol);
    pxOut(ctx, ex + 12, ey - 6 + wingFlap, 14, 14, darkCol);
    px(ctx, ex + 14, ey - 3 + wingFlap, 10, 8, bodyCol);

    pxOut(ctx, ex - 12, ey - 10, 26, 30, bodyCol);
    px(ctx, ex - 10, ey - 8, 8, 26, lightCol);
    // Devilish Ears / Horns
    pxOut(ctx, ex - 10, ey - 18, 6, 8, darkCol);
    pxOut(ctx, ex + 6, ey - 18, 6, 8, darkCol);
    // Fierce Glowing Eyes & Grin
    px(ctx, ex - 7, ey - 3, 5, 4, pal.eye);
    px(ctx, ex + 4, ey - 3, 5, 4, pal.eye);
    px(ctx, ex - 6, ey - 2, 2, 2, '#ffffff');
    px(ctx, ex + 5, ey - 2, 2, 2, '#ffffff');
    px(ctx, ex - 6, ey + 8, 14, 4, accentCol);
    px(ctx, ex - 4, ey + 8, 2, 3, '#ffffff');
    px(ctx, ex + 4, ey + 8, 2, 3, '#ffffff');
  }
}

// =============================================================================
// 64-PIXEL HD PARALLAX TRAVEL SCENE BACKDROP & ROADSIDE ENCOUNTER PROPS
// =============================================================================
export function drawPixelTravelBackdrop64(
  ctx: CanvasRenderingContext2D,
  chapterId: number,
  themeMode: 'light' | 'dark',
  scrollX: number,
  tick: number,
  isEndless = false
) {
  const isLight = themeMode === 'light';
  const ch = isEndless ? 6 : Math.max(1, Math.min(5, chapterId || 1));

  // Sky palettes per chapter (distinct, atmospheric RPG biomes)
  const skyPalettes: Record<number, [string, string, string, string, string, string]> = {
    // [skyTop, skyMid, skyLow, mountainFar, hillMid, roadMain]
    1: isLight
      ? ['#5b86c5', '#87b1de', '#dbe9f4', '#6d8aa8', '#4f7a59', '#b89f7d']
      : ['#10182b', '#1b2b4a', '#263f5c', '#18273d', '#1c3b34', '#4d4138'],
    2: isLight
      ? ['#c97b4b', '#e6a76c', '#fae0b4', '#9c6648', '#7d4d2c', '#bfa07a']
      : ['#211524', '#382135', '#52303c', '#2b1b29', '#3d2424', '#4d3b32'],
    3: isLight
      ? ['#36507d', '#5878ab', '#8fb1d9', '#3b4e73', '#2e4466', '#7b8aa6']
      : ['#0c1224', '#162040', '#23325e', '#141d38', '#1d2d52', '#37425e'],
    4: isLight
      ? ['#433878', '#6b5aa8', '#a892db', '#4a3d78', '#3c3066', '#8d83ad']
      : ['#09071a', '#161136', '#281d54', '#181136', '#251c4d', '#3e3561'],
    5: isLight
      ? ['#7a2e2e', '#b84c38', '#e88b5a', '#632929', '#4a1f24', '#7a5248']
      : ['#17090d', '#301018', '#521b22', '#260e14', '#3d151c', '#452b29'],
    6: isLight
      ? ['#2c2d6e', '#564799', '#9975cc', '#393170', '#2b2559', '#7d73a8']
      : ['#060714', '#131130', '#281e54', '#151238', '#221a4f', '#383063'],
  };

  const [skyTop, skyMid, skyLow, mountainFar, hillMid, roadMain] = skyPalettes[ch] || skyPalettes[1];

  // Layered retro sky bands
  px(ctx, 0, 0, CANVAS_W, 46, skyTop);
  px(ctx, 0, 46, CANVAS_W, 48, skyMid);
  px(ctx, 0, 94, CANVAS_W, FLOOR_Y - 94, skyLow);

  // Twinkling stars (Dark mode or Chapters 3-6) or drifting sunlit clouds
  if (!isLight || ch >= 3) {
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 53 + 17 - Math.floor(scrollX * 0.05)) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const sy = 8 + ((i * 29) % 72);
      const twinkle = (tick + i * 7) % 44 < 26;
      px(ctx, sx, sy, twinkle ? 2 : 1, twinkle ? 2 : 1, i % 4 === 0 ? '#fde68a' : '#e0f2fe');
    }
  } else {
    // Soft scrolling pixel clouds
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 115 + 30 - Math.floor(scrollX * 0.08)) % (CANVAS_W + 80) + (CANVAS_W + 80)) % (CANVAS_W + 80) - 40;
      const cy = 18 + (i % 2) * 18;
      px(ctx, cx, cy, 42, 8, 'rgba(255,255,255,0.45)');
      px(ctx, cx + 8, cy - 5, 24, 6, 'rgba(255,255,255,0.55)');
    }
  }

  // Celestial sun / crescent moon / astral ring
  const orbX = 312;
  const orbY = 36;
  if (ch === 5) {
    px(ctx, orbX - 16, orbY - 16, 32, 32, 'rgba(251, 146, 60, 0.24)');
    px(ctx, orbX - 10, orbY - 10, 20, 20, '#f97316');
    px(ctx, orbX - 6, orbY - 6, 12, 12, '#fef08a');
  } else if (!isLight || ch >= 4) {
    px(ctx, orbX - 14, orbY - 14, 28, 28, 'rgba(254, 240, 138, 0.16)');
    px(ctx, orbX - 9, orbY - 9, 18, 18, '#fef3c7');
    px(ctx, orbX - 4, orbY - 10, 14, 14, skyTop);
  } else {
    px(ctx, orbX - 15, orbY - 15, 30, 30, 'rgba(254, 240, 138, 0.26)');
    px(ctx, orbX - 9, orbY - 9, 18, 18, '#fde68a');
    px(ctx, orbX - 6, orbY - 6, 12, 12, '#fffbeb');
  }

  // Parallax Layer 1: Distant Mountain Peaks (0.18x speed)
  const mPeriod = 96;
  const mShift = Math.floor(scrollX * 0.18) % mPeriod;
  for (let i = -1; i < Math.ceil(CANVAS_W / mPeriod) + 2; i++) {
    const bx = i * mPeriod - mShift;
    const h = 42 + ((i * 19) % 3) * 10;
    for (let step = 0; step < h; step += 4) {
      const w = Math.max(8, Math.round(((h - step) / h) * 86));
      px(ctx, bx + Math.round((86 - w) / 2), FLOOR_Y - 16 - step, w, 5, mountainFar);
    }
    // Snow/highlight peak tip
    px(ctx, bx + 38, FLOOR_Y - 16 - h, 10, 6, ch === 5 ? '#fb923c' : isLight ? 'rgba(255,255,255,0.45)' : 'rgba(186,230,253,0.22)');
  }

  // Parallax Layer 2: Mid-ground Biome Landmarks (0.48x speed)
  const midPeriod = 84;
  const midShift = Math.floor(scrollX * 0.48) % midPeriod;
  for (let i = -1; i < Math.ceil(CANVAS_W / midPeriod) + 2; i++) {
    const lx = i * midPeriod - midShift;
    const variant = ((i % 3) + 3) % 3;

    if (ch === 1 || ch === 2) {
      // Enchanted pine / autumn oak trees & stone arch ruins
      const leafCol = ch === 2 ? (variant === 0 ? '#d97706' : '#b45309') : (isLight ? '#2f6f4e' : '#1b473a');
      const leafHi = ch === 2 ? '#fbbf24' : (isLight ? '#4ca372' : '#2c6b56');
      if (variant === 2) {
        // Ancient mossy stone ruin pillar
        px(ctx, lx + 26, FLOOR_Y - 38, 12, 38, isLight ? '#8b95a5' : '#334155');
        px(ctx, lx + 24, FLOOR_Y - 42, 16, 5, isLight ? '#aeb8c7' : '#475569');
        px(ctx, lx + 29, FLOOR_Y - 26, 4, 8, '#38bdf8');
      } else {
        px(ctx, lx + 30, FLOOR_Y - 18, 6, 18, '#5c3d2e');
        px(ctx, lx + 18, FLOOR_Y - 34, 30, 18, leafCol);
        px(ctx, lx + 23, FLOOR_Y - 46, 20, 14, leafCol);
        px(ctx, lx + 25, FLOOR_Y - 44, 10, 6, leafHi);
      }
    } else if (ch === 3) {
      // Glowing crystal cavern formations
      const crysCol = variant === 0 ? '#38bdf8' : '#818cf8';
      px(ctx, lx + 22, FLOOR_Y - 36, 10, 36, hillMid);
      px(ctx, lx + 26, FLOOR_Y - 46, 6, 46, crysCol);
      px(ctx, lx + 28, FLOOR_Y - 44, 2, 24, '#e0f2fe');
      px(ctx, lx + 36, FLOOR_Y - 26, 8, 26, crysCol);
    } else if (ch === 4 || ch === 6) {
      // Floating Astral Monoliths
      const floatY = Math.round(Math.sin(tick * 0.06 + i * 1.5) * 4);
      px(ctx, lx + 24, FLOOR_Y - 54 + floatY, 12, 30, hillMid);
      px(ctx, lx + 28, FLOOR_Y - 48 + floatY, 4, 16, ch === 6 ? '#f59e0b' : '#c084fc');
      px(ctx, lx + 27, FLOOR_Y - 60 + floatY, 6, 6, '#fde68a');
    } else {
      // Chapter 5: Obsidian Spires & Magma glow
      px(ctx, lx + 20, FLOOR_Y - 44, 14, 44, hillMid);
      px(ctx, lx + 24, FLOOR_Y - 56, 6, 14, '#291518');
      px(ctx, lx + 26, FLOOR_Y - 22, 3, 22, '#f97316');
    }
  }

  // Horizon grass / terrain strip right above the road
  px(ctx, 0, FLOOR_Y - 6, CANVAS_W, 8, hillMid);

  // Foreground Travel Road (1.0x speed)
  const roadDark = isLight ? '#8f7759' : '#2e2724';
  const roadStone = isLight ? '#d4be9c' : '#574c45';
  const roadEdge = ch === 3 ? '#38bdf8' : ch === 4 || ch === 6 ? '#a78bfa' : ch === 5 ? '#f97316' : '#d8bc82';

  px(ctx, 0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y, roadMain);
  px(ctx, 0, FLOOR_Y, CANVAS_W, 3, roadDark);
  px(ctx, 0, FLOOR_Y + 34, CANVAS_W, CANVAS_H - (FLOOR_Y + 34), roadDark);

  // Scrolling flagstones & arcane trail markers
  const tileW = 32;
  const tileShift = Math.floor(scrollX) % tileW;
  for (let i = -1; i < Math.ceil(CANVAS_W / tileW) + 2; i++) {
    const tx = i * tileW - tileShift;
    px(ctx, tx + 3, FLOOR_Y + 8, 16, 6, roadStone);
    px(ctx, tx + 18, FLOOR_Y + 20, 12, 5, roadStone);
    // Subtle glowing rune pebble every 4 tiles
    if (((i % 4) + 4) % 4 === 0) {
      px(ctx, tx + 12, FLOOR_Y + 14, 4, 3, roadEdge);
    }
    // Roadside grass tufts / small crystals
    px(ctx, tx + 6, FLOOR_Y - 3, 4, 4, ch >= 3 ? roadEdge : '#4ade80');
  }
}

export function drawPixelTravelProp64(
  ctx: CanvasRenderingContext2D,
  propKind: TravelPropKind,
  x: number,
  y: number,
  tick: number,
  showQuestMarker: boolean
) {
  const bx = Math.round(x);
  const by = Math.round(y);
  const bob = Math.round(Math.sin(tick * 0.12) * 2);

  // Soft ground shadow
  px(ctx, bx - 18, FLOOR_Y + 5, 36, 6, 'rgba(0,0,0,0.28)');

  if (propKind === 'chest') {
    // 64px Golden Rune Treasure Chest
    pxOut(ctx, bx - 16, by - 12, 32, 22, '#92400e');
    px(ctx, bx - 14, by - 10, 28, 7, '#b45309');
    px(ctx, bx - 16, by - 3, 32, 4, '#fbbf24'); // gold rim
    px(ctx, bx - 14, by - 12, 4, 22, '#f59e0b');
    px(ctx, bx + 10, by - 12, 4, 22, '#f59e0b');
    pxOut(ctx, bx - 4, by - 5, 8, 9, '#fef08a'); // lock
    px(ctx, bx - 1, by - 2, 2, 4, '#78350f');
  } else if (propKind === 'shrine') {
    // Glowing Ancient Mana Shrine
    pxOut(ctx, bx - 14, by + 2, 28, 8, '#64748b');
    pxOut(ctx, bx - 9, by - 20, 18, 22, '#94a3b8');
    px(ctx, bx - 3, by - 16, 6, 14, '#38bdf8');
    // Floating crystal diamond
    pxOut(ctx, bx - 6, by - 36 + bob, 12, 12, '#38bdf8');
    px(ctx, bx - 3, by - 33 + bob, 6, 6, '#e0f2fe');
  } else if (propKind === 'merchant') {
    // Cozy Wandering Peddler Cart
    pxOut(ctx, bx - 20, by - 18, 40, 20, '#7c2d12');
    pxOut(ctx, bx - 18, by - 28, 36, 12, '#c2410c'); // awning
    px(ctx, bx - 16, by - 26, 8, 8, '#fef3c7');
    px(ctx, bx, by - 26, 8, 8, '#fef3c7');
    // Hanging glowing lantern
    px(ctx, bx - 22, by - 16, 4, 8, '#fbbf24');
    px(ctx, bx - 21, by - 14, 2, 4, '#fffbeb');
    // Wheels
    pxOut(ctx, bx - 15, by + 1, 10, 10, '#451a03');
    pxOut(ctx, bx + 5, by + 1, 10, 10, '#451a03');
  } else if (propKind === 'slime') {
    // Bouncing Golden Crown Slime
    const hop = Math.abs(Math.round(Math.sin(tick * 0.16) * 8));
    pxOut(ctx, bx - 14, by - 12 - hop, 28, 20, '#eab308');
    px(ctx, bx - 10, by - 10 - hop, 14, 6, '#fef08a');
    px(ctx, bx - 6, by - 4 - hop, 4, 4, '#1e1b4b');
    px(ctx, bx + 4, by - 4 - hop, 4, 4, '#1e1b4b');
    // Tiny royal crown
    pxOut(ctx, bx - 7, by - 19 - hop, 14, 7, '#f59e0b');
    px(ctx, bx - 2, by - 17 - hop, 4, 3, '#ef4444');
  } else if (propKind === 'anvil') {
    // Glowing Runesmith Forge Anvil
    pxOut(ctx, bx - 12, by + 2, 24, 8, '#334155');
    pxOut(ctx, bx - 18, by - 10, 36, 12, '#475569');
    px(ctx, bx - 14, by - 8, 26, 4, '#94a3b8');
    px(ctx, bx - 4, by - 4, 8, 3, '#fb923c'); // glowing rune
    // Rising forge spark
    const spY = (tick * 2) % 24;
    px(ctx, bx - 2 + (tick % 7) - 3, by - 12 - spY, 3, 3, '#fde047');
  } else if (propKind === 'archive') {
    // Forest Archive Stone Lectern & Glowing Tome
    pxOut(ctx, bx - 10, by - 14, 20, 24, '#64748b');
    pxOut(ctx, bx - 14, by - 22, 28, 10, '#94a3b8');
    pxOut(ctx, bx - 11, by - 28 + bob, 22, 10, '#7c3aed');
    px(ctx, bx - 9, by - 26 + bob, 8, 6, '#fef3c7');
    px(ctx, bx + 1, by - 26 + bob, 8, 6, '#fef3c7');
  } else if (propKind === 'rift') {
    // Swirling Golden Astral Rift Portal
    const pulse = Math.round(Math.sin(tick * 0.16) * 2);
    pxOut(ctx, bx - 13 - pulse, by - 32, 26 + pulse * 2, 40, '#7c3aed');
    px(ctx, bx - 9, by - 28, 18, 32, '#c084fc');
    px(ctx, bx - 5, by - 23, 10, 22, '#fef08a');
    px(ctx, bx - 2, by - 18, 4, 12, '#ffffff');
  } else if (propKind === 'campfire_npc') {
    // Cozy Crackling Bard Campfire & Log Seat
    pxOut(ctx, bx - 14, by + 2, 28, 8, '#78350f'); // crossed logs
    pxOut(ctx, bx - 10, by - 2, 20, 6, '#92400e');
    const fl = (tick % 10) < 5 ? 0 : 2;
    pxOut(ctx, bx - 8, by - 14 - fl, 16, 14 + fl, '#ea580c');
    px(ctx, bx - 5, by - 11 - fl, 10, 10 + fl, '#fbbf24');
    px(ctx, bx - 2, by - 7, 4, 6, '#fef08a');
    // Rising embers
    px(ctx, bx - 4 + (tick % 9), by - 20 - ((tick * 2) % 16), 2, 2, '#fde047');
    // Musical note shimmer beside campfire
    const nY = by - 26 + bob;
    px(ctx, bx + 14, nY, 3, 9, '#fde68a');
    px(ctx, bx + 11, nY + 6, 6, 4, '#fde68a');
  } else if (propKind === 'fountain' || propKind === 'magic_fountain') {
    // Moonlit Marble / Arcane Magic Fountain
    pxOut(ctx, bx - 18, by - 2, 36, 12, '#94a3b8');
    px(ctx, bx - 15, by, 30, 5, '#38bdf8'); // shimmering basin water
    pxOut(ctx, bx - 5, by - 20, 10, 20, '#cbd5e1'); // central column
    pxOut(ctx, bx - 11, by - 22, 22, 5, '#e2e8f0'); // upper bowl
    // Animated water arcs
    const splash = (tick % 8) < 4 ? 0 : 2;
    px(ctx, bx - 3, by - 29 - splash, 6, 8 + splash, '#7dd3fc');
    px(ctx, bx - 11, by - 17 + splash, 4, 16 - splash, '#38bdf8');
    px(ctx, bx + 7, by - 17 + splash, 4, 16 - splash, '#38bdf8');
    if (propKind === 'magic_fountain') {
      px(ctx, bx - 3, by - 37 + bob, 6, 6, '#c084fc');
      px(ctx, bx - 1, by - 35 + bob, 2, 2, '#e0f2fe');
    }
  } else if (propKind === 'obelisk') {
    // Towering Obsidian Starlight Rune Obelisk
    pxOut(ctx, bx - 14, by + 2, 28, 8, '#1e293b');
    pxOut(ctx, bx - 9, by - 30, 18, 32, '#334155');
    pxOut(ctx, bx - 6, by - 38, 12, 8, '#475569');
    px(ctx, bx - 3, by - 42, 6, 4, '#818cf8');
    // Pulsing star runes down center
    const glowCol = (tick % 24) < 12 ? '#c084fc' : '#38bdf8';
    px(ctx, bx - 2, by - 26, 4, 4, glowCol);
    px(ctx, bx - 2, by - 18, 4, 6, '#fde68a');
    px(ctx, bx - 2, by - 9, 4, 5, glowCol);
  } else if (propKind === 'fairy_tree') {
    // Luminous Golden Fairy Spirit Tree
    pxOut(ctx, bx - 7, by - 14, 14, 24, '#78350f');
    pxOut(ctx, bx - 20, by - 32, 40, 20, '#15803d');
    pxOut(ctx, bx - 14, by - 42, 28, 14, '#22c55e');
    px(ctx, bx - 10, by - 38, 14, 7, '#86efac');
    // Fluttering golden fairy lights
    const f1x = bx - 16 + Math.round(Math.sin(tick * 0.14) * 5);
    const f2x = bx + 14 + Math.round(Math.cos(tick * 0.12) * 5);
    px(ctx, f1x, by - 26 + bob, 4, 4, '#fef08a');
    px(ctx, f2x, by - 34 - bob, 4, 4, '#fde047');
    px(ctx, bx, by - 20 + bob, 3, 3, '#fffbeb');
  } else {
    // Crystal Wyrm Treasure Hoard Nest
    pxOut(ctx, bx - 18, by - 6, 36, 16, '#d97706');
    px(ctx, bx - 14, by - 4, 28, 8, '#fbbf24');
    pxOut(ctx, bx - 7, by - 20, 14, 18, '#fb7185'); // dragon crystal egg
    px(ctx, bx - 4, by - 16, 4, 8, '#ffe4e6');
    px(ctx, bx + 8, by - 14, 6, 12, '#38bdf8'); // crystal shard
  }

  // Pulsing Golden Quest Beacon "!" above roadside encounter
  if (showQuestMarker) {
    const qY = by - 48 + Math.round(Math.sin(tick * 0.18) * 3);
    pxOut(ctx, bx - 7, qY, 14, 16, '#f59e0b');
    px(ctx, bx - 5, qY + 2, 10, 12, '#fef08a');
    px(ctx, bx - 1, qY + 4, 2, 5, '#78350f');
    px(ctx, bx - 1, qY + 11, 2, 2, '#78350f');
  }
}

