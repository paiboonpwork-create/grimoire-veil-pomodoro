import React from 'react';
import type { ArmoryItem, ItemRarity, ItemSlot } from '../types/game';

interface RpgItemIconProps {
  item?: Pick<ArmoryItem, 'id' | 'slot' | 'rarity' | 'icon' | 'name'> | null;
  slot?: ItemSlot;
  size?: number;
}

interface Palette {
  primary: string;
  secondary: string;
  glow: string;
  metal: string;
  dark: string;
}

const RARITY_PALETTES: Record<ItemRarity, Palette> = {
  COMMON: {
    primary: '#94a3b8',
    secondary: '#cbd5e1',
    glow: '#e2e8f0',
    metal: '#9ca3af',
    dark: '#334155',
  },
  RARE: {
    primary: '#38bdf8',
    secondary: '#7dd3fc',
    glow: '#bae6fd',
    metal: '#cbd5e1',
    dark: '#1e3a5f',
  },
  EPIC: {
    primary: '#a855f7',
    secondary: '#d8b4fe',
    glow: '#e9d5ff',
    metal: '#e2c07d',
    dark: '#3b1c5a',
  },
  LEGENDARY: {
    primary: '#f59e0b',
    secondary: '#fde047',
    glow: '#fef08a',
    metal: '#fbbf24',
    dark: '#5c2d0c',
  },
};

function getThemePalette(item: Pick<ArmoryItem, 'id' | 'rarity' | 'icon' | 'name'>): Palette {
  const base = RARITY_PALETTES[item.rarity] || RARITY_PALETTES.RARE;
  const key = `${item.id} ${item.name} ${item.icon}`.toLowerCase();

  if (/(blood|crimson|vampire|nosferatu)/.test(key)) {
    return { ...base, primary: '#e11d48', secondary: '#fb7185', glow: '#fda4af', dark: '#4c0519' };
  }
  if (/(fire|flame|ember|magma|caldera|phoenix|wyrm|hellfire|cinder|sun|seraph|solar)/.test(key)) {
    return { ...base, primary: '#f97316', secondary: '#fdba74', glow: '#fef08a', dark: '#5c1d0c' };
  }
  if (/(frost|ice|snow|winter|glacier)/.test(key)) {
    return { ...base, primary: '#38bdf8', secondary: '#bae6fd', glow: '#e0f2fe', dark: '#0c3556' };
  }
  if (/(emerald|verdant|vine|leaf|worldbranch|myconid|spore|yggdrasil|seed|oak|mossy|clover|druid)/.test(key)) {
    return { ...base, primary: '#10b981', secondary: '#6ee7b7', glow: '#a7f3d0', dark: '#064e3b' };
  }
  if (/(tide|tidal|abyss|kraken|hydra|coral|deepsea|kelp|atlantis|leviathan|waves|droplets|sea)/.test(key)) {
    return { ...base, primary: '#06b6d4', secondary: '#67e8f9', glow: '#cffafe', dark: '#164e63' };
  }
  if (/(storm|zap|thunder|lightning|skyforge|aether)/.test(key)) {
    return { ...base, primary: '#3b82f6', secondary: '#93c5fd', glow: '#fde047', dark: '#1e3a8a' };
  }
  if (/(chrono|clock|hourglass|brass|gear|pendulum|watch)/.test(key)) {
    return { ...base, primary: '#d97706', secondary: '#fcd34d', glow: '#fef3c7', metal: '#eab308', dark: '#451a03' };
  }
  if (/(void|shadow|eclipse|rift|obsidian|demon|singularity|night|dark)/.test(key)) {
    return { ...base, primary: '#7c3aed', secondary: '#c084fc', glow: '#f0abfc', dark: '#240b42' };
  }
  if (/(star|astral|nebula|cosmic|celestial|galaxy|prism|mirror|aurora)/.test(key)) {
    return { ...base, primary: '#818cf8', secondary: '#e879f9', glow: '#fef08a', dark: '#1e1b4b' };
  }
  return base;
}

type VisualKind =
  | 'grimoire'
  | 'staff'
  | 'wand'
  | 'blade'
  | 'trident'
  | 'scythe'
  | 'lantern'
  | 'astrolabe'
  | 'quill'
  | 'harp'
  | 'robe'
  | 'cloak'
  | 'plate'
  | 'boots'
  | 'crown'
  | 'ring'
  | 'hourglass'
  | 'orb'
  | 'amulet'
  | 'vial'
  | 'cards'
  | 'bell'
  | 'compass'
  | 'die';

function inferVisualKind(item: Pick<ArmoryItem, 'id' | 'slot' | 'icon' | 'name'>): VisualKind {
  const key = `${item.id} ${item.name} ${item.icon}`.toLowerCase();

  if (item.slot === 'weapon') {
    if (/(tome|codex|grimoire|spellbook|book)/.test(key)) return 'grimoire';
    if (/(scythe|halberd)/.test(key)) return 'scythe';
    if (/(trident|spear|lance|glaive)/.test(key)) return 'trident';
    if (/(blade|sword|rapier|swords)/.test(key)) return 'blade';
    if (/(lantern|lamp)/.test(key)) return 'lantern';
    if (/(astrolabe|compass)/.test(key)) return 'astrolabe';
    if (/(quill|feather)/.test(key)) return 'quill';
    if (/(harp|lute|music|symphony)/.test(key)) return 'harp';
    if (/(wand|rod|gearwand)/.test(key)) return 'wand';
    return 'staff';
  }

  if (item.slot === 'armor') {
    if (/(greaves|boot|shoe|footprint)/.test(key)) return 'boots';
    if (/(plate|mail|bulwark|pauldron|armor)/.test(key)) return 'plate';
    if (/(cloak|mantle|cape|shroud|shawl|scarf)/.test(key)) return 'cloak';
    return 'robe';
  }

  // Relic
  if (/(crown|halo)/.test(key)) return 'crown';
  if (/(ring|signet|band)/.test(key)) return 'ring';
  if (/(hourglass|watch|pendulum|clock)/.test(key)) return 'hourglass';
  if (/(vial|flask|jar|elixir)/.test(key)) return 'vial';
  if (/(tarot|deck)/.test(key)) return 'cards';
  if (/(bell|chime)/.test(key)) return 'bell';
  if (/(compass|astrolabe|chronometer|monocle)/.test(key)) return 'compass';
  if (/(die|coin|doubloon)/.test(key)) return 'die';
  if (/(orb|prism|eye|core|heart|tear|singularity)/.test(key)) return 'orb';
  return 'amulet';
}

export const RpgItemIcon: React.FC<RpgItemIconProps> = ({ item, slot = 'weapon', size = 40 }) => {
  if (!item) {
    // Empty RPG equipment slot silhouette
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="42" height="42" rx="10" fill="rgba(255,255,255,0.03)" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 3" />
        {slot === 'weapon' && (
          <path d="M15 33L31 17M27 13L35 21M12 36L17 31" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
        )}
        {slot === 'armor' && (
          <path d="M24 11L35 16V25C35 31.5 29.8 35.8 24 38C18.2 35.8 13 31.5 13 25V16L24 11Z" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2.2" strokeLinejoin="round" />
        )}
        {slot === 'relic' && (
          <path d="M24 12L34 24L24 36L14 24L24 12Z" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2.2" strokeLinejoin="round" />
        )}
      </svg>
    );
  }

  const p = getThemePalette(item);
  const kind = inferVisualKind(item);
  const gradId = `rpg_${item.id.replace(/[^a-z0-9]/gi, '_')}_${size}`;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <defs>
        <radialGradient id={`${gradId}_bg`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={p.primary} stopOpacity="0.38" />
          <stop offset="70%" stopColor={p.dark} stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0f111a" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${gradId}_main`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.secondary} />
          <stop offset="55%" stopColor={p.primary} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
      </defs>

      {/* Rich RPG Icon Frame */}
      <rect x="2" y="2" width="44" height="44" rx="11" fill={`url(#${gradId}_bg)`} stroke={p.primary} strokeOpacity="0.65" strokeWidth="1.4" />
      <rect x="4.5" y="4.5" width="39" height="39" rx="8.5" stroke={p.secondary} strokeOpacity="0.2" strokeWidth="0.9" />

      {/* WEAPONS */}
      {kind === 'grimoire' && (
        <g>
          <rect x="12" y="10" width="24" height="28" rx="3.5" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" />
          <rect x="12" y="10" width="5.5" height="28" rx="2" fill={p.dark} stroke={p.metal} strokeWidth="1.2" />
          <path d="M26 17L30 24L26 31L22 24Z" fill={p.glow} stroke={p.metal} strokeWidth="1" />
          <circle cx="26" cy="24" r="2.2" fill="#ffffff" />
          <path d="M17.5 13H34M17.5 35H34" stroke={p.metal} strokeOpacity="0.7" strokeWidth="1" />
          <path d="M28 38V42L30.5 40.2L33 42V38" fill={p.secondary} />
        </g>
      )}

      {kind === 'staff' && (
        <g>
          <path d="M13 38L31 18" stroke={p.metal} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M13 38L31 18" stroke={p.dark} strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 3" />
          <path d="M26 13C30 9 37 11 36 18C35.5 21 32 23 29 22" stroke={p.metal} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="31.5" cy="16" r="4.8" fill={p.primary} stroke={p.glow} strokeWidth="1.4" />
          <circle cx="30.5" cy="14.8" r="1.6" fill="#ffffff" />
          <circle cx="37" cy="11" r="1.2" fill={p.glow} />
          <circle cx="24" cy="11" r="1" fill={p.secondary} />
        </g>
      )}

      {kind === 'wand' && (
        <g>
          <path d="M12 36L31 17" stroke={p.metal} strokeWidth="3" strokeLinecap="round" />
          <path d="M16 32L27 21" stroke={p.primary} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M33 9L34.7 13.3L39 15L34.7 16.7L33 21L31.3 16.7L27 15L31.3 13.3Z" fill={p.glow} stroke={p.primary} strokeWidth="0.9" />
          <circle cx="23" cy="12" r="1.3" fill={p.secondary} />
          <circle cx="37" cy="24" r="1.2" fill={p.glow} />
        </g>
      )}

      {kind === 'blade' && (
        <g>
          <path d="M36 10L20 26L22 28L38 12L36 10Z" fill={p.secondary} />
          <path d="M37 11L35 19L23 31L17 25L29 13L37 11Z" fill={`url(#${gradId}_main)`} stroke={p.glow} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M15 23L25 33" stroke={p.metal} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M12 36L19 29" stroke={p.dark} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="11.5" cy="36.5" r="2.2" fill={p.metal} />
          <circle cx="20" cy="28" r="1.8" fill={p.glow} />
        </g>
      )}

      {kind === 'trident' && (
        <g>
          <path d="M13 37L31 19" stroke={p.metal} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 14L28 22L36 26" stroke={p.secondary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M36 12L28 20" stroke={p.glow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 14L25 10L28 13" fill={p.glow} />
          <path d="M36 12L38 10L36 15" fill={p.glow} />
          <path d="M36 26L39 24L35 22" fill={p.glow} />
          <circle cx="29" cy="19" r="2.4" fill={p.primary} stroke={p.glow} strokeWidth="1" />
        </g>
      )}

      {kind === 'scythe' && (
        <g>
          <path d="M14 38L30 14" stroke={p.metal} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M29 14C23 11 14 13 11 21C16 18 22 18 28 20L32 16Z" fill={`url(#${gradId}_main)`} stroke={p.glow} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="30" cy="15" r="2.4" fill={p.glow} />
        </g>
      )}

      {kind === 'lantern' && (
        <g>
          <path d="M20 11H28M24 8V11" stroke={p.metal} strokeWidth="2" strokeLinecap="round" />
          <path d="M17 15H31L29 34H19L17 15Z" fill={p.dark} stroke={p.metal} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 19C27 22 27.5 26 24 29C20.5 26 21 22 24 19Z" fill={p.glow} />
          <circle cx="24" cy="25" r="2.2" fill="#ffffff" />
          <path d="M16 15H32M18 34H30" stroke={p.metal} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {kind === 'astrolabe' && (
        <g>
          <circle cx="24" cy="25" r="11" stroke={p.metal} strokeWidth="2" fill="none" />
          <ellipse cx="24" cy="25" rx="11" ry="4.5" transform="rotate(-30 24 25)" stroke={p.secondary} strokeWidth="1.4" fill="none" />
          <ellipse cx="24" cy="25" rx="11" ry="4.5" transform="rotate(30 24 25)" stroke={p.primary} strokeWidth="1.4" fill="none" />
          <circle cx="24" cy="25" r="3.4" fill={p.glow} />
          <circle cx="24" cy="11" r="2.2" stroke={p.metal} strokeWidth="1.6" fill="none" />
        </g>
      )}

      {kind === 'quill' && (
        <g>
          <path d="M13 37C16 25 23 15 36 10C34 22 26 30 16 33L13 37Z" fill={`url(#${gradId}_main)`} stroke={p.glow} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12 38L33 13" stroke={p.glow} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="34" cy="12" r="1.4" fill="#ffffff" />
        </g>
      )}

      {kind === 'harp' && (
        <g>
          <path d="M15 35V14C15 11 20 11 24 14C29 17 34 15 34 19C34 27 28 35 15 35Z" stroke={p.metal} strokeWidth="2.4" fill={p.dark} fillOpacity="0.5" strokeLinejoin="round" />
          <path d="M19 15V33M23 16V31M27 18V28" stroke={p.glow} strokeWidth="1.2" />
          <circle cx="24" cy="14" r="2" fill={p.primary} />
        </g>
      )}

      {/* ARMOR */}
      {kind === 'robe' && (
        <g>
          <path d="M18 11L11 16L14 23L17 21L15 37H33L31 21L34 23L37 16L30 11L24 15L18 11Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M24 15V37" stroke={p.metal} strokeWidth="1.4" />
          <rect x="17" y="23" width="14" height="3" rx="1" fill={p.metal} />
          <circle cx="24" cy="24.5" r="2" fill={p.glow} />
        </g>
      )}

      {kind === 'cloak' && (
        <g>
          <path d="M18 11C21 9 27 9 30 11L36 35C31 38 17 38 12 35L18 11Z" fill={`url(#${gradId}_main)`} stroke={p.secondary} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18 12C20 16 28 16 30 12" stroke={p.metal} strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="15.5" r="2.6" fill={p.glow} stroke={p.metal} strokeWidth="1.1" />
          <path d="M20 22L18 34M28 22L30 34" stroke={p.dark} strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {kind === 'plate' && (
        <g>
          <path d="M14 14L24 10L34 14L37 21L32 23L31 36L24 39L17 36L16 23L11 21L14 14Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M24 16L28 22L24 28L20 22Z" fill={p.glow} stroke={p.metal} strokeWidth="1" />
          <path d="M17 30H31" stroke={p.metal} strokeWidth="1.5" />
        </g>
      )}

      {kind === 'boots' && (
        <g>
          <path d="M14 14H22V28L29 31C31 32 31 35 28 36H13V14Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M26 16H33V26L37 28C38.5 29 38.5 31.5 36 32H29" stroke={p.secondary} strokeWidth="1.6" fill={p.dark} fillOpacity="0.6" strokeLinejoin="round" />
          <path d="M11 19L15 17L13 22" stroke={p.glow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* RELICS */}
      {kind === 'crown' && (
        <g>
          <path d="M11 32L13 17L20 23L24 13L28 23L35 17L37 32H11Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="11" y="31" width="26" height="4.5" rx="2" fill={p.metal} />
          <circle cx="24" cy="25" r="2.4" fill={p.glow} />
          <circle cx="16.5" cy="27" r="1.5" fill="#ffffff" />
          <circle cx="31.5" cy="27" r="1.5" fill="#ffffff" />
        </g>
      )}

      {kind === 'ring' && (
        <g>
          <circle cx="24" cy="27" r="9.5" stroke={p.metal} strokeWidth="3.6" fill="none" />
          <circle cx="24" cy="27" r="9.5" stroke={p.secondary} strokeWidth="1.2" fill="none" />
          <path d="M24 10L29 15L24 20L19 15Z" fill={p.primary} stroke={p.glow} strokeWidth="1.3" />
          <circle cx="24" cy="15" r="1.8" fill="#ffffff" />
        </g>
      )}

      {kind === 'hourglass' && (
        <g>
          <path d="M15 11H33M15 37H33" stroke={p.metal} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M17 12H31L26 24L31 36H17L22 24L17 12Z" fill={p.dark} stroke={p.secondary} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M20 15H28L24 22Z" fill={p.glow} />
          <path d="M24 27L29 35H19Z" fill={p.primary} />
          <circle cx="24" cy="24.5" r="1" fill="#ffffff" />
        </g>
      )}

      {kind === 'orb' && (
        <g>
          <ellipse cx="24" cy="24" rx="15" ry="5.5" transform="rotate(-24 24 24)" stroke={p.secondary} strokeWidth="1.4" strokeOpacity="0.8" fill="none" />
          <circle cx="24" cy="24" r="9.5" fill={`url(#${gradId}_main)`} stroke={p.glow} strokeWidth="1.6" />
          <circle cx="21" cy="20.5" r="3" fill="#ffffff" fillOpacity="0.7" />
          <circle cx="35" cy="17" r="1.6" fill={p.glow} />
        </g>
      )}

      {kind === 'amulet' && (
        <g>
          <path d="M16 10C18 16 30 16 32 10" stroke={p.metal} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M24 16L33 25L24 37L15 25Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M24 20L28.5 25.5L24 32L19.5 25.5Z" fill={p.glow} />
          <circle cx="24" cy="25.5" r="1.8" fill="#ffffff" />
        </g>
      )}

      {kind === 'vial' && (
        <g>
          <rect x="20" y="10" width="8" height="4" rx="1.2" fill={p.metal} />
          <path d="M21 14V19L14 31C13 33.5 14.8 36 17.5 36H30.5C33.2 36 35 33.5 34 31L27 19V14" fill={p.dark} stroke={p.secondary} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M16.5 28H31.5L33 31.5C33.5 33 32.3 34.5 30.5 34.5H17.5C15.7 34.5 14.5 33 15 31.5L16.5 28Z" fill={p.primary} />
          <circle cx="22" cy="31" r="1.5" fill={p.glow} />
          <circle cx="26.5" cy="25" r="1.2" fill={p.glow} />
        </g>
      )}

      {kind === 'cards' && (
        <g>
          <rect x="12" y="14" width="14" height="21" rx="2.5" transform="rotate(-12 19 24)" fill={p.dark} stroke={p.metal} strokeWidth="1.4" />
          <rect x="20" y="12" width="15" height="22" rx="2.5" transform="rotate(8 27 23)" fill={`url(#${gradId}_main)`} stroke={p.glow} strokeWidth="1.4" />
          <path d="M27.5 18L29.5 22.5L27.5 27L25.5 22.5Z" fill={p.glow} />
        </g>
      )}

      {kind === 'bell' && (
        <g>
          <path d="M24 11C18 11 15 16 15 22L12 31H36L33 22C33 16 30 11 24 11Z" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="24" cy="34.5" r="2.8" fill={p.glow} stroke={p.metal} strokeWidth="1.2" />
          <circle cx="24" cy="9.5" r="2" fill={p.metal} />
        </g>
      )}

      {kind === 'compass' && (
        <g>
          <circle cx="24" cy="24" r="12" fill={p.dark} stroke={p.metal} strokeWidth="2.2" />
          <path d="M24 14L27.5 24L24 34L20.5 24Z" fill={p.primary} />
          <path d="M24 14L27.5 24L24 24Z" fill={p.glow} />
          <circle cx="24" cy="24" r="2.2" fill="#ffffff" />
        </g>
      )}

      {kind === 'die' && (
        <g>
          <polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill={`url(#${gradId}_main)`} stroke={p.metal} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M24 10V24M36 17L24 24M12 17L24 24M24 24V38" stroke={p.glow} strokeOpacity="0.6" strokeWidth="1.1" />
          <circle cx="24" cy="24" r="2.5" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};
