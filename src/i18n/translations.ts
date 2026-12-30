import type {
  AmbientCategoryId,
  AmbientSoundDef,
  BgmCategoryId,
  BgmTrackDef,
  DailyQuestDef,
} from '../data/gameData';
import type {
  AppLanguage,
  ArmoryItem,
  Chapter,
  ClassEvolutionStage,
  Encounter,
  EnemyTier,
  FocusCategoryId,
  MageClass,
  MageClassId,
  PotionDef,
  PotionId,
  TalentDef,
  TalentId,
} from '../types/game';
import type { BuiltinAmbientSoundId, BuiltinBgmTrackId } from '../services/audioEngine';

export function tx(lang: AppLanguage, th: string, en: string): string {
  return lang === 'en' ? en : th;
}

// =========================================================================
// 1. MAGE CLASSES (20) & EVOLUTION STAGES (40) — ENGLISH METADATA
// =========================================================================
interface EnClassCopy {
  roleTag: string;
  passiveName: string;
  passiveDesc: string;
  activeName: string;
  activeDesc: string;
  ultName: string;
  ultDesc: string;
  masteryName: string;
  masteryDesc: string;
  evo2Bonus: string;
  evo3Bonus: string;
}

const EN_CLASSES: Record<MageClassId, EnClassCopy> = {
  pyromancer: {
    roleTag: 'Heavy Burst · Study & Exam Specialist',
    passiveName: 'Ember Surge',
    passiveDesc: 'Focus 25+ min for +25% Damage · Study & Exam modes grant +15% XP',
    activeName: 'Ignite Focus',
    activeDesc: 'Channels blazing flame for +45% Damage this session',
    ultName: 'Solar Cataclysm',
    ultDesc: 'Meteor blaze deals +75% Damage plus +35 flat HP damage',
    masteryName: 'Ignite Soul (Lv.3)',
    masteryDesc: 'Scorches the enemy for +12 extra flat damage every focus session',
    evo2Bonus: '+24% DMG · +5% Crit · +15 Max MP',
    evo3Bonus: '+44% DMG · +12% Crit · +30 Max MP',
  },
  chronomancer: {
    roleTag: 'Marathon Focus · Rapid Leveling',
    passiveName: 'Temporal Flow',
    passiveDesc: 'Long focus sessions (45+ min) gain +30% bonus XP',
    activeName: 'Time Dilation',
    activeDesc: 'Multiplies session XP by x1.4 for rapid leveling',
    ultName: 'Chrono Singularity',
    ultDesc: 'Multiplies XP by x1.75 and restores +30 Mana after session',
    masteryName: 'Astral Echo (Lv.3)',
    masteryDesc: 'Restores +15 extra Mana after every completed focus session',
    evo2Bonus: '+20% XP · +8% DMG · +20 Max MP',
    evo3Bonus: '+36% XP · +16% DMG · +40 Max MP',
  },
  runesmith: {
    roleTag: 'Shard Farmer · Relic Synergy',
    passiveName: 'Runic Harvest',
    passiveDesc: 'Earns +40% bonus Veil Shards from every focus session',
    activeName: 'Forge Resonance',
    activeDesc: 'Doubles (x2) Veil Shards earned this focus session',
    ultName: 'Sovereign Anvil',
    ultDesc: 'Multiplies Veil Shards by x2.8 and grants +25% XP',
    masteryName: 'Relic Resonance (Lv.3)',
    masteryDesc: 'While equipping at least 1 item, gain +12% XP and +12% Damage',
    evo2Bonus: '+12% XP · +12% DMG · +6% Shards · +15 Max MP',
    evo3Bonus: '+22% XP · +24% DMG · +10% Shards · +30 Max MP',
  },
  voidweaver: {
    roleTag: 'Boss Execution · Guaranteed Crits',
    passiveName: 'Void Rend',
    passiveDesc: 'Guaranteed x1.5 Critical Hit from your 2nd session of the day onward',
    activeName: 'Abyssal Rift',
    activeDesc: 'Tears reality for a guaranteed x1.8 Critical Damage strike',
    ultName: 'Event Horizon',
    ultDesc: 'Guaranteed x2.2 Critical Hit +30% extra damage vs Mini-Boss/Boss',
    masteryName: 'Midnight Pact (Lv.3)',
    masteryDesc: 'Deals +20% extra damage against Mini-Bosses and Chapter Bosses',
    evo2Bonus: '+16% DMG · +15% Crit · +15 Max MP',
    evo3Bonus: '+32% DMG · +25% Crit · +30 Max MP',
  },
  cryomancer: {
    roleTag: 'Reading & Notes · Steady All-Rounder',
    passiveName: 'Frost Clarity',
    passiveDesc: 'Reading & Notes categories grant +25% XP and +15% Damage',
    activeName: 'Glacial Prism',
    activeDesc: 'Crystalline frost grants +30% Damage and +20% XP',
    ultName: 'Absolute Zero',
    ultDesc: 'Shattering blizzard grants +55% Damage, +40% XP & +30% Shards',
    masteryName: 'Permafrost Will (Lv.3)',
    masteryDesc: 'Permanent +10% XP and +10% Damage across all focus categories',
    evo2Bonus: '+13% XP · +14% DMG · +15 Max MP',
    evo3Bonus: '+25% XP · +27% DMG · +30 Max MP',
  },
  stormcaller: {
    roleTag: 'Short Sprints · Lightning Strikes',
    passiveName: 'Static Rush',
    passiveDesc: 'Short sprints (≤25 min) unleash +35% Damage and +10% XP',
    activeName: 'Chain Bolt',
    activeDesc: 'Calls lightning for +25 flat bonus HP damage this session',
    ultName: 'Tempest Judgement',
    ultDesc: 'Triple thunderbolts strike for +65 flat HP damage and +30% XP',
    masteryName: 'Overcharge (Lv.3)',
    masteryDesc: 'Reduces all spell Mana costs by -10 MP permanently',
    evo2Bonus: '+14% DMG · +18% Crit · +15 Max MP',
    evo3Bonus: '+30% DMG · +28% Crit · +30 Max MP',
  },
  alchemist: {
    roleTag: 'Balanced Growth · Potion Master',
    passiveName: 'Botanical Brew',
    passiveDesc: 'Always grants +12% XP, +12% Damage, and +20% Shards every session',
    activeName: 'Golden Elixir',
    activeDesc: 'Grants +25% XP, +30% Shards, and restores +20 Mana',
    ultName: 'Philosopher Transmute',
    ultDesc: 'Supreme elixir grants +45% XP, +40% Damage, +60% Shards & +25 MP',
    masteryName: 'Verdant Bloom (Lv.3)',
    masteryDesc: 'Harvests +4 extra flat Veil Shards after every focus session',
    evo2Bonus: '+15% XP · +8% DMG · +8% Shards · +15 Max MP',
    evo3Bonus: '+26% XP · +18% DMG · +12% Shards · +30 Max MP',
  },
  summoner: {
    roleTag: 'Companion Owl · Guaranteed Flat Output',
    passiveName: 'Owl Familiar',
    passiveDesc: 'Astral Owl strikes for +10 flat Damage and +10 flat XP every round',
    activeName: 'Starlight Familiar',
    activeDesc: 'Guardian spirit dives for +35 flat Damage and +20% XP',
    ultName: 'Celestial Archon',
    ultDesc: 'Summons an Astral Archon for +75 flat HP, +35% XP & +12 Shards',
    masteryName: 'Spirit Bond (Lv.3)',
    masteryDesc: 'Doubles your Owl Familiar strike to +20 flat Damage every session',
    evo2Bonus: '+14% XP · +14% DMG · +15 Max MP',
    evo3Bonus: '+26% XP · +26% DMG · +35 Max MP',
  },
  bloodmage: {
    roleTag: 'Boss Finisher · Execute Below 50% HP',
    passiveName: 'Crimson Tithe',
    passiveDesc: 'Deals +35% Damage when enemy HP is ≤50%, and +10% XP always',
    activeName: 'Sanguine Rite',
    activeDesc: 'Blood rite surges for +50% Damage and +15% XP',
    ultName: 'Crimson Eclipse',
    ultDesc: 'Blood moon detonation deals +55 flat HP plus +40% Damage',
    masteryName: 'Scarlet Drain (Lv.3)',
    masteryDesc: 'Drains enemy vitality to restore +12 Mana after every session',
    evo2Bonus: '+22% DMG · +8% Crit · +15 Max MP',
    evo3Bonus: '+42% DMG · +16% Crit · +30 Max MP',
  },
  paladin_sage: {
    roleTag: 'Streak Master · Stronger Every Day',
    passiveName: 'Radiant Discipline',
    passiveDesc: 'Scales with daily streak (+6% Damage & +5% XP per day, up to 5 days)',
    activeName: 'Dawn Aegis',
    activeDesc: 'Radiant blessing grants +30% XP, +25% Damage & +20% Shards',
    ultName: 'Solar Judgment',
    ultDesc: 'Solar pillar strikes for +45 flat HP and multiplies XP by x1.45',
    masteryName: 'Sunlit Focus (Lv.3)',
    masteryDesc: 'Work & Study modes gain an extra +18% XP bonus',
    evo2Bonus: '+14% XP · +14% DMG · +20 Max MP',
    evo3Bonus: '+26% XP · +26% DMG · +35 Max MP',
  },
  illusionist: {
    roleTag: 'Trickster · To-Do Synergy & Crits',
    passiveName: 'Phantom Echo',
    passiveDesc: '35% Critical chance (x1.55) and +20% XP when linked to a To-Do task',
    activeName: 'Mirror Clone',
    activeDesc: 'Illusionary clone amplifies +40% Damage and +25% Shards',
    ultName: 'Grand Masquerade',
    ultDesc: 'Guaranteed x2.0 Critical Hit and +35% XP this session',
    masteryName: 'Lucid Mirage (Lv.3)',
    masteryDesc: 'Boosts base Critical Chance to 55% and adds +6 flat Shards',
    evo2Bonus: '+10% XP · +8% DMG · +13% Crit · +15 Max MP',
    evo3Bonus: '+20% XP · +18% DMG · +20% Crit · +30 Max MP',
  },
  necromancer: {
    roleTag: 'Soul Collector · Scales With Defeats',
    passiveName: 'Soul Harvest',
    passiveDesc: 'Gains +3% Damage per defeated stage/tower floor (up to +45%)',
    activeName: 'Soul Barrage',
    activeDesc: 'Unleashes spirits for +30 flat Damage and +30% Shards',
    ultName: 'Reaper Requiem',
    ultDesc: 'Spectral scythe deals +65 flat HP and multiplies Shards by x1.8',
    masteryName: 'Eternal Vessel (Lv.3)',
    masteryDesc: 'Grants +20 Max Mana while active and +15% XP every session',
    evo2Bonus: '+20% DMG · +8% Crit · +20 Max MP',
    evo3Bonus: '+38% DMG · +14% Crit · +40 Max MP',
  },
  astromancer: {
    roleTag: 'Night/Morning Owl · High Max MP',
    passiveName: 'Celestial Alignment',
    passiveDesc: '+25% XP & +20% Damage during golden hours (20:00–09:00), or +15% XP anytime',
    activeName: 'Starfall Chart',
    activeDesc: 'Calls shooting stars for +30 flat HP damage and +25% XP',
    ultName: 'Supernova Prophecy',
    ultDesc: 'Stellar burst deals +60 flat HP, +45% XP & +30% Shards',
    masteryName: 'Cosmic Observatory (Lv.3)',
    masteryDesc: 'Grants +25 Max Mana and restores +12 Mana after each session',
    evo2Bonus: '+16% XP · +12% DMG · +20 Max MP',
    evo3Bonus: '+28% XP · +24% DMG · +40 Max MP',
  },
  druid: {
    roleTag: 'Daily Momentum · Scales Per Session',
    passiveName: 'World Tree Growth',
    passiveDesc: 'Grows stronger with each session today (+10% Damage & +8% XP, max 5)',
    activeName: 'Thornbind Bloom',
    activeDesc: 'Vines deal +35% Damage and grant +15 flat XP',
    ultName: 'Wrath of Yggdrasil',
    ultDesc: 'World Tree surge grants +60% Damage, +35% XP & restores +25 MP',
    masteryName: 'Forest Sanctuary (Lv.3)',
    masteryDesc: 'Gathers +20% Shards and restores +15 Mana after every session',
    evo2Bonus: '+14% XP · +14% DMG · +15 Max MP',
    evo3Bonus: '+26% XP · +26% DMG · +30 Max MP',
  },
  geomancer: {
    roleTag: 'Boss Crusher · High Flat Damage',
    passiveName: 'Tectonic Might',
    passiveDesc: 'Grants +15 flat Damage every round and +30% Damage vs Mini-Boss/Boss',
    activeName: 'Earthshatter Pillar',
    activeDesc: 'Crushes foes for +55% Damage and +15% Shards',
    ultName: 'Meteor Bastion',
    ultDesc: 'Colossal meteor slams for +85 flat HP and +45% total Damage',
    masteryName: 'Obsidian Core (Lv.3)',
    masteryDesc: 'While equipping gear, gain +18 flat Damage and +12% XP',
    evo2Bonus: '+26% DMG · +5% Shards · +20 Max MP',
    evo3Bonus: '+48% DMG · +10% Shards · +35 Max MP',
  },
  hydromancer: {
    roleTag: 'Mana Saver · Rapid Spellcaster',
    passiveName: 'Tidal Flow',
    passiveDesc: 'Reduces all spell Mana costs by 20% · Reading/Study/Notes gain +22% XP',
    activeName: 'Abyssal Surge',
    activeDesc: 'Crashing tide grants +35% Damage, +25% XP & restores +10 MP',
    ultName: 'Tsunami Maelstrom',
    ultDesc: 'Ocean vortex grants +50% Damage, +50% XP & restores +35 MP',
    masteryName: 'Oceanic Calm (Lv.3)',
    masteryDesc: 'Restores +18 Mana after every session and grants +15% Damage',
    evo2Bonus: '+15% XP · +13% DMG · +20 Max MP',
    evo3Bonus: '+27% XP · +25% DMG · +35 Max MP',
  },
  spellblade: {
    roleTag: 'Blade Crit · Exam & Work Ace',
    passiveName: 'Runic Edge',
    passiveDesc: '+30% Critical Chance (x1.6) and +25% Damage in Exam & Work modes',
    activeName: 'Aether Slash',
    activeDesc: 'Arcane sword wave deals +45% Damage and +35% Critical Chance',
    ultName: 'Astral Omnislash',
    ultDesc: 'Guaranteed x2.3 Critical Hit plus +40 flat HP blade damage',
    masteryName: 'Blade Resonance (Lv.3)',
    masteryDesc: 'Upgrades Critical Multiplier to x1.85 and grants +15% XP',
    evo2Bonus: '+16% DMG · +15% Crit · +10 Max MP',
    evo3Bonus: '+32% DMG · +26% Crit · +25 Max MP',
  },
  arcanebard: {
    roleTag: 'Music Synergy · Smooth XP & Shards',
    passiveName: 'Symphony of Focus',
    passiveDesc: '+18% XP & +25% Shards always (+12% extra XP while BGM or Noise plays!)',
    activeName: 'Crescendo Ballad',
    activeDesc: 'Inspiring melody grants +30% XP, +30% Damage & +35% Shards',
    ultName: 'Grand Finale',
    ultDesc: 'Multiplies XP x1.5, +50% Shards & +45 flat HP sonic blast',
    masteryName: 'Golden Aria (Lv.3)',
    masteryDesc: 'Grants +15 flat XP and +8 flat Shards after every session',
    evo2Bonus: '+18% XP · +10% DMG · +20 Max MP',
    evo3Bonus: '+32% XP · +20% DMG · +40 Max MP',
  },
  artificer: {
    roleTag: 'Gear Scaler · Clockwork Engineer',
    passiveName: 'Arcane Engineering',
    passiveDesc: 'Scales per equipped item (+12% Damage & +15% Shards each, up to 3)',
    activeName: 'Overclock Turret',
    activeDesc: 'Clockwork turret fires for +40 flat HP and +40% Shards',
    ultName: 'Aether Cannon',
    ultDesc: 'Fires aether beam for +75 flat HP, +50% Damage & x1.7 Shards',
    masteryName: 'Masterwork Blueprint (Lv.3)',
    masteryDesc: 'Grants +15% XP and +10 flat Shards every focus session',
    evo2Bonus: '+10% XP · +15% DMG · +5% Shards · +15 Max MP',
    evo3Bonus: '+20% XP · +26% DMG · +10% Shards · +30 Max MP',
  },
  dragonmage: {
    roleTag: 'Ancient Wyrm · Scales With Hero Level',
    passiveName: 'Draconic Bloodline',
    passiveDesc: 'Grows with Hero Level (+3% Damage & +2% XP per level, up to Lv.15)',
    activeName: 'Dragonbreath Nova',
    activeDesc: 'Scorching dragon flame deals +55% Damage and +25 flat HP',
    ultName: 'Cataclysmic Wyrm',
    ultDesc: 'Summons an Elder Wyrm for +90 flat HP, +65% Damage & +35% XP',
    masteryName: 'Ancient Scales (Lv.3)',
    masteryDesc: 'Grants +20 Max Mana and +25% extra damage vs Mini-Boss/Boss',
    evo2Bonus: '+6% XP · +22% DMG · +15 Max MP',
    evo3Bonus: '+10% XP · +42% DMG · +30 Max MP',
  },
  inkmage: {
    roleTag: 'Grimoire Scholar · +Job XP & Dispel',
    passiveName: "Scholar's Ink",
    passiveDesc: '+15% Job XP from Study Contracts & Grimoire Recall',
    activeName: 'Calligraphy Slash',
    activeDesc: 'Ink brush arc deals 130% DMG and dispels 1 enemy buff',
    ultName: 'Edict of Erasure',
    ultDesc: '260% armor-piercing DMG and reduces ally skill cooldowns by 1',
    masteryName: 'Living Manuscript (Lv.3)',
    masteryDesc: '+12% party Spell DMG and restores +10 MP',
    evo2Bonus: '+14% XP · +16% DMG · +15 Max MP',
    evo3Bonus: '+26% XP · +30% DMG · +30 Max MP',
  },
  gravimancer: {
    roleTag: 'Gravity Control · %HP Demi & Slow',
    passiveName: 'Heavy Aura',
    passiveDesc: 'Slows enemy attack speed by 10% and deals +18% DMG to bosses',
    activeName: 'Crush',
    activeDesc: '125% gravity pressure DMG and slows enemy counter-attacks',
    ultName: 'Black Hole',
    ultDesc: '280% true armor-piercing singularity DMG + heavy slow',
    masteryName: 'Event Horizon (Lv.3)',
    masteryDesc: '+5% stacking Spell DMG per cast (max 5 stacks)',
    evo2Bonus: '+8% XP · +20% DMG · +15 Max MP',
    evo3Bonus: '+14% XP · +38% DMG · +30 Max MP',
  },
  mirrormage: {
    roleTag: 'Reflect & Mimic · Ward & Double-Cast',
    passiveName: 'Polished Ward',
    passiveDesc: '-12% incoming DMG and counter-reflects enemy strikes',
    activeName: 'Prism Bolt',
    activeDesc: '125% refracted crystal DMG + 20% reflect ward for 1 turn',
    ultName: 'Grand Mimic',
    ultDesc: 'Copies ally or boss spell at 125% power with guaranteed Crit',
    masteryName: 'Twin Reflection (Lv.3)',
    masteryDesc: '20% chance to double-cast any spell at 50% power for 0 MP',
    evo2Bonus: '+10% XP · +16% DMG · +12% Shards · +15 Max MP',
    evo3Bonus: '+18% XP · +30% DMG · +22% Shards · +30 Max MP',
  },
  fatemage: {
    roleTag: 'High Crit & Luck · Tarot & Shards',
    passiveName: 'Lucky Draw',
    passiveDesc: '+12% Shard drops and +6% Crit Rate every session',
    activeName: 'Tarot Flick',
    activeDesc: 'Throws 2–4 random glowing tarot cards at 45% DMG each',
    ultName: 'Rewrite Fate',
    ultDesc: 'Random 1.8x–3.2x DMG multiplier + restores 15% HP/MP on jackpot',
    masteryName: 'Wheel of Fortune (Lv.3)',
    masteryDesc: '+25% Rare Break-Time Event chance and +30% Crit DMG',
    evo2Bonus: '+10% XP · +16% DMG · +16% Shards · +10 Max MP',
    evo3Bonus: '+18% XP · +30% DMG · +30% Shards · +25 Max MP',
  },
  plaguemage: {
    roleTag: 'Poison DoT · Ramp & Pandemic Burst',
    passiveName: 'Lingering Spores',
    passiveDesc: 'Basic attacks apply Poison stacks that scale with focus minutes',
    activeName: 'Toxic Vial',
    activeDesc: '110% DMG + inflicts 2 Poison stacks on the target',
    ultName: 'Pandemic Burst',
    ultDesc: 'Detonates all active Poison stacks for 45% DMG each without removing them',
    masteryName: 'Virulent Strain (Lv.3)',
    masteryDesc: 'Poison ticks can Crit and leech 10% HP back to the hero',
    evo2Bonus: '+8% XP · +20% DMG · +12 Max MP',
    evo3Bonus: '+14% XP · +38% DMG · +28 Max MP',
  },
  riftwalker: {
    roleTag: 'Space & Mobility · Dodge & True DMG',
    passiveName: 'Spatial Step',
    passiveDesc: '+10% travel distance/XP and +6% Dodge chance',
    activeName: 'Rift Dart',
    activeDesc: '135% unavoidable dimensional DMG piercing evasion',
    ultName: 'Spatial Rend',
    ultDesc: '270% DMG ignoring shields and DEF + travel speed boost',
    masteryName: 'Phase Shift (Lv.3)',
    masteryDesc: 'Dodging restores 10% MP and lowers spell MP cost at Rank III',
    evo2Bonus: '+12% XP · +18% DMG · +15 Max MP',
    evo3Bonus: '+22% XP · +34% DMG · +30 Max MP',
  },
  hexwarlock: {
    roleTag: 'Curse & Debuff · MP Siphon & Detonate',
    passiveName: 'Evil Eye',
    passiveDesc: '+10% DMG vs debuffed enemies and +20 Max MP',
    activeName: 'Minor Hex',
    activeDesc: '120% DMG and reduces enemy ATK by 10%',
    ultName: 'Hex Detonation',
    ultDesc: '210% DMG + 35% per active debuff + restores 15% party MP',
    masteryName: 'Soul Siphon (Lv.3)',
    masteryDesc: 'Regenerates +2 MP per turn for each debuff on the enemy',
    evo2Bonus: '+10% XP · +18% DMG · +20 Max MP',
    evo3Bonus: '+18% XP · +34% DMG · +38 Max MP',
  },
  shadowarch: {
    roleTag: 'Fortress Tank · Party Shield & Mitigation',
    passiveName: 'Dark Foundation',
    passiveDesc: '+15% Max HP and +10% DEF against enemy counter-attacks',
    activeName: 'Shade Pillar',
    activeDesc: '115% DMG and grants a 12% Max HP shadow shield',
    ultName: 'Obsidian Cage',
    ultDesc: '220% DMG and reduces enemy outgoing DMG by 35% for 2 turns',
    masteryName: 'Living Fortress (Lv.3)',
    masteryDesc: 'When your shield breaks, explode for 120% shadow DMG',
    evo2Bonus: '+10% XP · +16% DMG · +10% Shards · +15 Max MP',
    evo3Bonus: '+18% XP · +30% DMG · +18% Shards · +30 Max MP',
  },
  empathmage: {
    roleTag: 'Tri-Stance Support · Wrath/Resolve/Heal',
    passiveName: 'Heart Resonance',
    passiveDesc: 'Auto-stance: HP > 70% Wrath (+12% ATK) · HP ≤ 70% Resolve (+15% DEF)',
    activeName: 'Pulse of Feeling',
    activeDesc: '130% DMG enhanced with your active emotional stance',
    ultName: 'Catharsis',
    ultDesc: '250% DMG + heals party 18% HP and restores 12% MP',
    masteryName: 'Harmony (Lv.3)',
    masteryDesc: 'Activates all 3 stance bonuses simultaneously at 50% strength',
    evo2Bonus: '+12% XP · +16% DMG · +10% Shards · +18 Max MP',
    evo3Bonus: '+22% XP · +30% DMG · +18% Shards · +35 Max MP',
  },
  apocalypse: {
    roleTag: 'Hidden Endgame · Omen Stack Burst',
    passiveName: 'Foreshadow',
    passiveDesc: 'Gains +1 Omen stack per cast/focus minute (+3% Spell DMG per stack)',
    activeName: 'Omen Bolt',
    activeDesc: '135% eclipse comet DMG and grants +2 Omen stacks',
    ultName: 'Final Calamity',
    ultDesc: 'Consumes all Omen stacks for 260% + 18%/stack cataclysmic burst',
    masteryName: 'Boss Aura (Lv.3)',
    masteryDesc: 'Immune to ATK debuffs/slow; +30% all DMG in final 25% of focus',
    evo2Bonus: '+12% XP · +24% DMG · +22 Max MP',
    evo3Bonus: '+20% XP · +46% DMG · +42 Max MP',
  },
  lawmage: {
    roleTag: 'Hidden Class · Judicial True DMG & Rule Control',
    passiveName: 'Codex of Order',
    passiveDesc: '+16% DMG, +15% Boss DMG, and +10% bonus DMG when casting via Gambit AI',
    activeName: 'Verdict Bolt',
    activeDesc: '+34% DMG, +20% Boss DMG, and +12% Crit Chance',
    ultName: 'Supreme Execution',
    ultDesc: 'Guaranteed x2.25 Crit, +62% DMG, and +60 flat true DMG',
    masteryName: 'Immutable Decree (Lv.3)',
    masteryDesc: '+12% Boss DMG and +10% Shards permanently across all classes',
    evo2Bonus: '+22% DMG · +8% Crit · +20 Max MP',
    evo3Bonus: '+42% DMG · +14% Crit · +38 Max MP',
  },
  memorymage: {
    roleTag: 'Hidden Class · Memory Erasure & Grimoire Recall Synergy',
    passiveName: 'Eidetic Echo',
    passiveDesc: '+20% XP in all sessions and +1% Job XP per mastered Grimoire Recall card (max +30%)',
    activeName: 'Mind Erasure',
    activeDesc: '+32% DMG, -15% enemy ATK (35% Boss Cap), and siphons +12 MP',
    ultName: 'Oblivion Wipe',
    ultDesc: 'Guaranteed x2.15 Crit, +58% DMG, siphons +25 MP & +45 flat DMG',
    masteryName: 'Permanent Imprint (Lv.3)',
    masteryDesc: '+15% Job XP (ABP) and +10 Max MP permanently across all classes',
    evo2Bonus: '+18% XP · +16% DMG · +22 Max MP',
    evo3Bonus: '+34% XP · +32% DMG · +42 Max MP',
  },
  weathercaller: {
    roleTag: 'Hidden Class · Four-Season Tempest & Nature Ambient Synergy',
    passiveName: 'Atmospheric Attunement',
    passiveDesc: '+16% DMG & +15% XP (+14% DMG & +10% XP extra while Nature/Rain/Snow Ambient is ON)',
    activeName: 'Gale Lightning',
    activeDesc: '+36% DMG, +14% Crit Chance, and +16 flat DMG',
    ultName: 'Cataclysmic Cyclone',
    ultDesc: 'Guaranteed x2.25 Crit, +60% DMG, and +65 flat DMG',
    masteryName: 'Barometric Blessing (Lv.3)',
    masteryDesc: '+12% All DMG and +12% Shards permanently across all classes',
    evo2Bonus: '+22% DMG · +10% XP · +20 Max MP',
    evo3Bonus: '+42% DMG · +20% XP · +38 Max MP',
  },
  godshard: {
    roleTag: 'Hidden Endgame · Divine Fragment True DMG & Demi-God Aura',
    passiveName: 'Fractured Divinity',
    passiveDesc: '+22% All DMG, +15% Boss DMG, and +15% XP in all sessions',
    activeName: 'Relic Lance',
    activeDesc: '+40% DMG, +24 flat true DMG, and +12% Crit Chance',
    ultName: 'Apotheosis Sundering',
    ultDesc: 'Guaranteed x2.35 Crit, +68% DMG, and +85 flat true DMG',
    masteryName: 'Spark of Apotheosis (Lv.3)',
    masteryDesc: '+15% All DMG, +10% Crit, and +15 Max MP permanently across all classes',
    evo2Bonus: '+26% DMG · +10% Crit · +24 Max MP',
    evo3Bonus: '+48% DMG · +16% Crit · +44 Max MP',
  },
};

export function localizeClass(cls: MageClass, lang: AppLanguage): MageClass {
  if (lang !== 'en') return cls;
  const en = EN_CLASSES[cls.id];
  if (!en) return cls;
  const evo2: ClassEvolutionStage = {
    ...cls.evolutions[0],
    name: cls.evolutions[0].enName,
    bonusText: en.evo2Bonus,
  };
  const evo3: ClassEvolutionStage = {
    ...cls.evolutions[1],
    name: cls.evolutions[1].enName,
    bonusText: en.evo3Bonus,
  };
  return {
    ...cls,
    name: cls.enName,
    roleTag: en.roleTag,
    passiveName: en.passiveName,
    passiveDesc: en.passiveDesc,
    activeSpell: { ...cls.activeSpell, name: en.activeName, desc: en.activeDesc },
    ultimateSpell: { ...cls.ultimateSpell, name: en.ultName, desc: en.ultDesc },
    masteryName: en.masteryName,
    masteryDesc: en.masteryDesc,
    evolutions: [evo2, evo3],
  };
}

// =========================================================================
// 2. BGM TRACKS (24) & AMBIENT SOUNDS (40)
// =========================================================================
const EN_BGM: Record<BuiltinBgmTrackId, { label: string; desc: string }> = {
  // JRPG Lo-Fi Collection (10)
  jrpg_crystal_prelude: { label: 'Crystal Screen (JRPG Prelude Lo-Fi)', desc: 'Shimmering concert harp, felt piano & dusty lo-fi beats inspired by classic title screens' },
  jrpg_town_beginnings: { label: 'Village Morning (JRPG Town Lo-Fi)', desc: 'Fingerpicked nylon guitar & warm wooden flute nostalgic fantasy village chillhop' },
  jrpg_twilight_memory: { label: 'Dusk Fantasy (JRPG Ballad Lo-Fi)', desc: 'Bittersweet solo felt piano & lush soft strings for tranquil evening focus' },
  jrpg_chrono_wind: { label: "Wanderer's Map (Overworld Lo-Fi)", desc: 'Acoustic guitar, airy ocarina & cello overworld journey lo-fi study beats' },
  jrpg_rainy_citadel: { label: 'Midnight Cafe (Rainy Citadel Lo-Fi)', desc: 'Lush Rhodes 9th jazz-hop chords & clean guitar in a rainy magical metropolis' },
  jrpg_starlight_inn: { label: 'Midnight Inn (Save Room Lo-Fi)', desc: 'Delicate music box, fantasy harp & sleepy lo-fi pulse for calm late-night study' },
  jrpg_sky_airship: { label: 'Skyship Drift (Airship Lo-Fi)', desc: 'Breezy uplifting acoustic guitar & flute chillhop for productive daytime momentum' },
  jrpg_ancient_ruins: { label: 'Crystal Temple (Ancient Ruins Lo-Fi)', desc: 'Hypnotic plucked harp, kalimba & deep cello meditative fantasy soundscape' },
  jrpg_guild_tavern: { label: 'Tavern Hearth (Guild Hall Lo-Fi)', desc: 'Cozy accordion, mandolin & swinging lo-fi brush drums in an afternoon guild tavern' },
  jrpg_campfire_horizon: { label: 'Starlit Rest (Campfire Map Lo-Fi)', desc: 'Intimate fingerstyle acoustic guitar & flute resting under the starry world map' },
  // Cafe Jazz, Lo-Fi & Waltz (14)
  sanctum: { label: 'Sanctum Cafe Jazz (Tavern Glow)', desc: 'Warm Rhodes electric piano, wooden flute & walking bass RPG cafe vibe' },
  hearthside_brew: { label: 'Hearthside Brew (Bonus)', desc: 'Cozy smooth cafe jazz chords for effortless long reading sessions' },
  tavern_hearth: { label: 'Seaside Espresso (Bossa Nova)', desc: 'Acoustic nylon-string bossa nova & light rim click seaside coffee vibe' },
  emerald_meadow: { label: 'Morning Stroll (Town Bossa)', desc: 'Bright nostalgic classic JRPG morning town guitar & flute bossa' },
  morning_stroll_v2: { label: 'Morning Stroll v.2 (Bonus)', desc: 'Warm uplifting alternate morning bossa arrangement for fresh focus' },
  elven_glade: { label: 'Twilight Tea House (Elven Lounge)', desc: 'Shimmering vibraphone, Rhodes 9th chords & gentle jazz brushes' },
  starlight_study: { label: 'Midnight Study (Felt Piano)', desc: 'Intimate muffled felt piano & soft strings for calm midnight reading' },
  academy_lofi: { label: 'Academy Chillhop (Lo-Fi Beats)', desc: 'Smooth study hip-hop groove with warm Rhodes chords & clean guitar' },
  sakura_shrine: { label: 'Twilight Cafe (Kyoto Jazz)', desc: 'Graceful Japanese cafe piano trio at dusk, warm and distraction-free' },
  crystal_cavern: { label: 'Velvet Window (Rain Lounge)', desc: 'Floating Rhodes & vibraphone lounge jazz for rainy study afternoons' },
  midnight_cathedral: { label: 'Midnight Velvet (Jazz Bar)', desc: 'Mellow muted trumpet, lush jazz piano & soft brushes for late study' },
  clockwork_observatory: { label: 'Parisian Waltz (3/4 Jazz)', desc: 'Charming European storybook cafe waltz with piano & vibraphone' },
  boss_sanctum: { label: 'Study Flow (Arcane Groove)', desc: 'Crisp smooth lo-fi jazzhop rhythm to spark steady work momentum' },
  dragon_horizon: { label: 'Golden Horizon (Sunset Jazz)', desc: 'Warm hollow-body jazz guitar & Rhodes pads for golden-hour focus' },
  off: { label: 'Silent (BGM Off)', desc: 'No background music' },
};

export function localizeBgm(track: BgmTrackDef, lang: AppLanguage): BgmTrackDef {
  if (lang !== 'en') return track;
  const en = EN_BGM[track.id as BuiltinBgmTrackId];
  return en ? { ...track, label: en.label, desc: en.desc } : track;
}

export function localizeBgmCategory(id: BgmCategoryId | 'all', thLabel: string, lang: AppLanguage): string {
  if (lang !== 'en') return thLabel;
  if (id === 'all') return 'All (24)';
  if (id === 'jrpg') return 'JRPG Lo-Fi';
  if (id === 'cozy') return 'Cafe Jazz & Bossa';
  if (id === 'study') return 'Lo-Fi & Piano';
  return 'Groove & Waltz';
}

const EN_AMBIENT: Record<BuiltinAmbientSoundId, { label: string; shortLabel: string; desc: string }> = {
  white_noise: { label: 'Pure White Noise', shortLabel: 'White Noise', desc: 'Full-spectrum sound masking to block outside distractions' },
  soft_white_noise: { label: 'Velvet Soft White Noise', shortLabel: 'Soft White', desc: 'Rolled-off gentle white noise comfortable for hours' },
  brown_noise: { label: 'Deep Brown Noise', shortLabel: 'Brown Noise', desc: 'Warm low rumble that calms racing thoughts and deepens focus' },
  pink_noise: { label: 'Soft Pink Noise', shortLabel: 'Pink Noise', desc: 'Balanced natural waterfall-like tone for smooth concentration' },
  green_noise: { label: 'Nature Green Noise', shortLabel: 'Green Noise', desc: '500Hz nature-centered spectrum for calm forest serenity' },
  blue_noise: { label: 'Crisp Blue Noise', shortLabel: 'Blue Noise', desc: 'Bright airy upper frequencies that help counter drowsiness' },
  violet_noise: { label: 'Fine Violet Noise', shortLabel: 'Violet Noise', desc: 'Crisp fine texture effective at masking nearby voices' },
  grey_noise: { label: 'Psychoacoustic Grey Noise', shortLabel: 'Grey Noise', desc: 'Equal-loudness contoured balance for fatigue-free long reading' },
  deep_sub_brown: { label: 'Ultra Deep Sub-Brown', shortLabel: 'Sub-Brown', desc: 'Sub-135Hz warm bass cocoon that melts anxiety & noise' },
  warm_amber_noise: { label: 'Warm Amber Noise', shortLabel: 'Amber Noise', desc: 'Golden caramel midrange warmer than pink, brighter than brown' },
  celestial_shimmer: { label: 'Silky Pearl Noise', shortLabel: 'Pearl Noise', desc: 'Delicate breathing high-mid silk to keep the mind fresh' },
  tv_static_soft: { label: 'Soft Analog Radio Haze', shortLabel: 'Analog Haze', desc: 'Warm nostalgic filtered vintage static without harsh hiss' },
  binaural_focus: { label: 'Alpha 12Hz Binaural Focus', shortLabel: 'Alpha 12Hz', desc: 'Calm 12Hz Alpha binaural beat + soft pad (best with headphones)' },
  gamma_40hz: { label: 'Gamma 40Hz Peak Memory', shortLabel: 'Gamma 40Hz', desc: '40Hz Gamma beat for sharp memory, coding & problem solving' },
  beta_16hz: { label: 'Beta 16Hz Active Alert', shortLabel: 'Beta 16Hz', desc: 'Low-Beta 16Hz beat to stay awake and alert while studying' },
  theta_6hz: { label: 'Theta 6Hz Creative Flow', shortLabel: 'Theta 6Hz', desc: 'Deep 6Hz Theta wave ideal for writing, notes & brainstorming' },
  delta_2hz: { label: 'Delta 2.5Hz Deep Calm', shortLabel: 'Delta 2.5Hz', desc: 'Ultra-slow 2.5Hz soothing pulse to release stress & tension' },
  solfeggio_432: { label: '432Hz Warm Harmonic Pad', shortLabel: '432Hz Pad', desc: 'Pure gently breathing 432Hz harmonic drone for inner stillness' },
  campfire: { label: 'Cozy Night Campfire', shortLabel: 'Campfire', desc: 'Warm hearth embers with soft natural wood crackles' },
  rain: { label: 'Tower Window Rain', shortLabel: 'Soft Rain', desc: 'Steady gentle rainfall for peaceful study isolation' },
  heavy_rain: { label: 'Heavy Rain on Window', shortLabel: 'Heavy Rain', desc: 'Dense rainstorm drumming on glass to block loud surroundings' },
  thunder_rain: { label: 'Distant Thunderstorm', shortLabel: 'Storm Rain', desc: 'Steady rain with soft rolling distant thunder' },
  rain_on_tent: { label: 'Rain on Canvas Tent', shortLabel: 'Tent Rain', desc: 'Hollow cozy rain patter drumming on a warm camping tent' },
  rain_on_leaves: { label: 'Light Rain on Forest Leaves', shortLabel: 'Leaf Rain', desc: 'Fresh forest drizzle with soft organic droplet splashes' },
  ocean_waves: { label: 'Rolling Ocean Waves', shortLabel: 'Ocean Waves', desc: 'Natural slow-swelling coastal surf for deep relaxation' },
  mountain_stream: { label: 'Mountain Forest Stream', shortLabel: 'Stream', desc: 'Clear babbling brook flowing gently over mossy stones' },
  waterfall_mist: { label: 'Deep Valley Waterfall', shortLabel: 'Waterfall', desc: 'Full-spectrum continuous cascade for ultimate noise masking' },
  forest_night: { label: 'Night Forest & Crickets', shortLabel: 'Night Forest', desc: 'Sweeping pine breeze with soft distant evening crickets' },
  winter_blizzard: { label: 'Winter Cabin Blizzard', shortLabel: 'Snow Wind', desc: 'Muffled whistling snow wind outside a warm cozy study' },
  underwater_deep: { label: 'Deep Underwater Hush', shortLabel: 'Underwater', desc: 'Tranquil muffled ocean depths with rare gentle bubbles' },
  morning_birds: { label: 'Morning Forest Birds', shortLabel: 'Morning Birds', desc: 'Peaceful dawn pine forest with soft distant songbirds & light breeze' },
  bamboo_wind: { label: 'Bamboo Grove Breeze', shortLabel: 'Bamboo Wind', desc: 'Tranquil bamboo leaves rustling and swaying softly in a calm breeze' },
  rain_on_window: { label: 'Soft Rain on Window', shortLabel: 'Window Drizzle', desc: 'Cozy indoor muffled drizzle tapping softly against glass panes' },
  summer_cicadas: { label: 'Summer Cicadas & Meadow', shortLabel: 'Cicadas', desc: 'Nostalgic quiet summer afternoon with gentle distant cicada hum' },
  cave_drips: { label: 'Crystal Cave Water Drips', shortLabel: 'Cave Drips', desc: 'Serene underground cavern with gentle echoing water droplets' },
  desert_wind: { label: 'Night Desert Wind', shortLabel: 'Desert Wind', desc: 'Smooth warm low-frequency wind sweeping gently across sand dunes' },
  fireplace_hearth: { label: 'Cozy Indoor Fireplace', shortLabel: 'Hearth Fire', desc: 'Warm indoor stone hearth with soft steady embers and gentle crackles' },
  frog_pond: { label: 'Twilight Frog Pond', shortLabel: 'Frog Pond', desc: 'Peaceful evening pond after rain with distant gentle frogs & crickets' },
  alpine_meadow_wind: { label: 'Alpine Meadow Wind', shortLabel: 'Alpine Wind', desc: 'Crisp refreshing high-altitude breeze flowing through tall mountain grass' },
  autumn_leaves: { label: 'Autumn Leaves Breeze', shortLabel: 'Autumn Leaves', desc: 'Calm autumn woodland breeze gently rustling dry golden leaves' },
  tropical_palm_breeze: { label: 'Tropical Palm Breeze', shortLabel: 'Palm Breeze', desc: 'Warm coastal breeze gently rustling palm fronds under an open sky' },
  onsen_hot_spring: { label: 'Outdoor Onsen Hot Spring', shortLabel: 'Onsen Spring', desc: 'Warm mineral water pouring gently from a bamboo spout into a stone bath' },
  wooden_boat_lake: { label: 'Wooden Boat on Calm Lake', shortLabel: 'Lake Boat', desc: 'Misty mountain lake water lapping softly against a quiet wooden hull' },
  library: { label: 'Ancient Study Library', shortLabel: 'Library', desc: 'Quiet warm reading hall with occasional soft page turns' },
  cozy_cafe: { label: 'Scholar Study Café', shortLabel: 'Study Café', desc: 'Warm indoor coffee shop murmur with faint ceramic cup clinks' },
  night_train: { label: 'Midnight Magic Train', shortLabel: 'Night Train', desc: 'Steady cozy cabin hum with soothing rhythmic rail pulses' },
  airplane_cabin: { label: 'Airplane Cabin Cruise', shortLabel: 'Jet Cabin', desc: 'Iconic steady pressurized flight hum for deep uninterrupted work' },
  fan_hum: { label: 'Steady Room Fan', shortLabel: 'Room Fan', desc: 'Familiar smooth fan airflow to mask household sounds' },
  air_conditioner: { label: 'Office Air-Conditioner', shortLabel: 'Air-Con', desc: 'Clean, cool steady airflow softer and crisper than a fan' },
  spaceship_bridge: { label: 'Starship Warp Bridge', shortLabel: 'Starship', desc: 'Deep sci-fi engine core hum ideal for late-night coding & study' },
  wooden_clock: { label: 'Soft Wooden Pendulum', shortLabel: 'Wood Clock', desc: 'Quiet room warmth with gentle 1-second wooden tick-tock pacing' },
  tibetan_bowl: { label: 'Tibetan Singing Bowl', shortLabel: 'Singing Bowl', desc: 'Peaceful sanctuary air with periodic resonant Zen chimes' },
  astral: { label: 'Astral Celestial Drone', shortLabel: 'Astral Drone', desc: 'Warm low celestial harmonics for deep meditative focus' },
  off: { label: 'Silent (Ambient Off)', shortLabel: 'Silent', desc: 'Complete silence during focus sessions' },
};

export function localizeAmbient(sound: AmbientSoundDef, lang: AppLanguage): AmbientSoundDef {
  if (lang !== 'en') return sound;
  const en = EN_AMBIENT[sound.id as BuiltinAmbientSoundId];
  return en ? { ...sound, label: en.label, shortLabel: en.shortLabel, desc: en.desc } : sound;
}

export function localizeAmbientCategory(id: AmbientCategoryId | 'all', thLabel: string, lang: AppLanguage): string {
  if (lang !== 'en') return thLabel;
  if (id === 'all') return 'All (53)';
  if (id === 'noise') return 'White & Color Noise';
  if (id === 'brainwave') return 'Brainwaves & Calm';
  if (id === 'nature') return 'Nature & Rain';
  return 'Places & Vehicles';
}

// =========================================================================
// 3. CHAPTERS, ENCOUNTERS, ARMORY, POTIONS, TALENTS, QUESTS
// =========================================================================
const EN_ENCOUNTER_LORE: Record<string, string> = {
  c1_m1: 'A tiny fiend whispering for you to drop your book and check your phone. Vanquish it with your first focus session!',
  c1_m2: 'Flutters across your pages scattering your focus. Stay calm and steady to drive it away.',
  c1_m3: 'Scribbles restless thoughts across your mind. Organize your notes clearly to break its spell.',
  c1_mb: 'A Mini-Boss binding time in heavy chains. Every focused minute shatters another link.',
  c1_e1: 'An iron-clad phantom mimicking endless alerts. Breathe steadily and read straight through.',
  c1_boss: 'Chapter I Boss guarding the Awakening Gate. Defeat it to advance into The Tempering.',
  c2_m1: 'A drowsy mist weighing down your eyelids. Splash water, sit tall, and cast focus to clear it.',
  c2_m2: 'Grows stronger with every open browser tab. Focus on one task at a time to sever its heads.',
  c2_m3: 'A noisy imp feeding on ambient chaos. Put on headphones with campfire or rain to calm it.',
  c2_mb: 'Chapter II Mini-Boss. Balanced work sessions and mindful breaks are its greatest weakness.',
  c2_e1: 'Devours unreviewed lessons. Deep note-taking and active recall will break its armor.',
  c2_boss: 'Chapter II Boss wielding shattered clock hands. Turn every focused minute into victory.',
  c3_m1: 'A quiet shadow asking if you can really finish. Answer it with one solid focus session.',
  c3_m2: 'Triggers panic until your mind freezes. Break the work into small chunks and conquer step by step.',
  c3_m3: 'Makes your eyes skim without absorbing. Summarize in your own words to pierce its shield.',
  c3_mb: 'Tricks you into endless polishing without finishing. Real progress beats perfection.',
  c3_e1: 'Guardian of the innermost library vault. Only true, quiet concentration can pass.',
  c3_boss: 'Ruler of the Mist Veil. Vanquish the Sovereign to unlock the Eclipse Spire.',
  c4_m1: 'Lures you into endless scrolling feeds. Mute notifications and channel your spell to silence it.',
  c4_m2: 'A stone construct splitting your attention a hundred ways. Gather your mind into one point.',
  c4_m3: 'Steals precious evening hours without a trace. Plan your focus block to intercept it.',
  c4_mb: 'A reflection of aimless reading. Link a concrete To-Do quest to your session to defeat it.',
  c4_e1: 'Consumes unguarded hours without leaving a mark. Prove your unshakable daily discipline.',
  c4_boss: 'Warden of the Eclipse Gate. Triumph to unseal the Eternal Dragon Citadel!',
  c5_m1: 'Guardian wyvern of the Citadel gates. Its scales deflect half-hearted focus.',
  c5_m2: 'An ancient colossus awakened from forbidden tomes. Sustained multi-round focus shatters its guard.',
  c5_m3: 'Sleepless dark vanguard. Sharp exam prep and deep work cut cleanly through its plate.',
  c5_mb: 'A legendary mage lost to distraction. Prove you will rise where they fell.',
  c5_e1: 'The final trial before the Dragon Throne. Only structured mastery can prevail.',
  c5_boss: 'The primordial Eclipse Wyrm. Slay Aurelion to carve your legend and unlock the Endless Tower!',
};

export function localizeChapterName(ch: Chapter, lang: AppLanguage): string {
  return lang === 'en' ? ch.enName : ch.name;
}

export function localizeEncounter(enc: Encounter, lang: AppLanguage): { name: string; lore: string } {
  if (lang !== 'en') return { name: enc.thName, lore: enc.lore };
  if (enc.id.startsWith('endless_')) {
    const floorMatch = enc.id.match(/endless_(\d+)/);
    const floor = floorMatch ? floorMatch[1] : '1';
    return {
      name: enc.name,
      lore: `Endless Arcane Tower Floor ${floor}. Each cleared floor grants bonus Veil Shards and strengthens future guardians.`,
    };
  }
  return {
    name: enc.name,
    lore: EN_ENCOUNTER_LORE[enc.id] || enc.lore,
  };
}

const EN_UNLOCK_LABELS: Record<string, string> = {
  'ถึงเลเวล 2': 'Reach Level 2',
  'ถึงเลเวล 4': 'Reach Level 4',
  'ถึงเลเวล 5': 'Reach Level 5',
  'ถึงเลเวล 8': 'Reach Level 8',
  'ถึงเลเวล 10': 'Reach Level 10',
  'ถึงเลเวล 12': 'Reach Level 12',
  'ถึงเลเวล 15': 'Reach Level 15',
  'ถึงเลเวล 18': 'Reach Level 18',
  'ถึงเลเวล 22': 'Reach Level 22',
  'ถึงเลเวล 25': 'Reach Level 25',
  'ปลดล็อกเริ่มต้น': 'Starter Gear',
  'ปราบมินิบอส บทที่ I': 'Defeat Chapter I Mini-Boss',
  'ปราบบอสบทที่ III': 'Defeat Chapter III Boss',
  'ปราบบอสบทที่ IV': 'Defeat Chapter IV Boss',
  'ปราบมังกร บทที่ V': 'Slay Chapter V Dragon',
  'ปราบบอสบทที่ VI': 'Defeat Chapter VI Boss',
  'ปราบบอสบทที่ VII': 'Defeat Chapter VII Boss',
  'ปราบบอสบทที่ VIII': 'Defeat Chapter VIII Boss',
  'ปราบบอสบทที่ IX': 'Defeat Chapter IX Boss',
  'ปราบบอสสุดท้าย บทที่ X': 'Defeat Chapter X Final Boss',
  'พิชิต Raid I: คราเคนบาดาล': 'Clear Raid I: Abyssal Kraken',
  'พิชิต Raid II: ไททันลาวา': 'Clear Raid II: Magma Colossus',
  'พิชิต Raid III: เทพสุริยคราส': 'Clear Raid III: Eclipse Seraph',
  'พิชิต Raid IV: ยักษ์กาลเวลา': 'Clear Raid IV: Chrono Behemoth',
  'พิชิต Raid V: จักรพรรดิมิติมืด': 'Clear Raid V: Void Emperor',
  'ผ่านหอคอยอนันต์ ชั้น 5': 'Clear Endless Tower Floor 5',
  'ผ่านหอคอยอนันต์ ชั้น 10': 'Clear Endless Tower Floor 10',
  'ผ่านหอคอยอนันต์ ชั้น 15': 'Clear Endless Tower Floor 15',
  'ผ่านหอคอยอนันต์ ชั้น 20': 'Clear Endless Tower Floor 20',
  'ผ่านหอคอยอนันต์ ชั้น 25': 'Clear Endless Tower Floor 25',
  'ผ่านหอคอยอนันต์ ชั้น 30': 'Clear Endless Tower Floor 30',
  'ดรอปจากการเดินทาง': 'Journey Drop',
  'ดรอปจากเควสเดินทาง (บท VI+)': 'Journey Drop (Ch.VI+)',
  'ดรอปจากเควสเดินทาง (บท VII+)': 'Journey Drop (Ch.VII+)',
  'ดรอปจากเควสเดินทาง (บท VIII+)': 'Journey Drop (Ch.VIII+)',
  'ดรอปจากเควสเดินทาง (บท IX+)': 'Journey Drop (Ch.IX+)',
  'ดรอปจาก Daily Dungeon (จันทร์)': 'Daily Dungeon Drop (Mon)',
  'ดรอปจาก Daily Dungeon (อังคาร)': 'Daily Dungeon Drop (Tue)',
  'ดรอปจาก Daily Dungeon (พุธ)': 'Daily Dungeon Drop (Wed)',
  'ดรอปจาก Daily Dungeon (พฤหัส)': 'Daily Dungeon Drop (Thu)',
  'ดรอปจาก Daily Dungeon (ศุกร์)': 'Daily Dungeon Drop (Fri)',
  'ดรอปจาก Daily Dungeon (เสาร์)': 'Daily Dungeon Drop (Sat)',
  'ดรอปจาก Daily Dungeon (อาทิตย์)': 'Daily Dungeon Drop (Sun)',
};

export function localizeBonusText(text: string, lang: AppLanguage): string {
  if (lang !== 'en') return text;
  return text
    .replace(/และ/g, '&')
    .replace(/ดาเมจต่อศัตรู/g, 'Damage')
    .replace(/ดาเมจ/g, 'Damage')
    .replace(/ทุกรอบโฟกัส/g, 'every session')
    .replace(/คริติคอล/g, 'Crit')
    .replace(/ลดค่า MP/g, 'Spell MP');
}

export function localizeArmoryItem(item: ArmoryItem, lang: AppLanguage): { name: string; bonusText: string; unlockLabel?: string } {
  if (lang !== 'en') {
    return { name: item.thName, bonusText: item.bonusText, unlockLabel: item.unlockLabel };
  }
  return {
    name: item.name,
    bonusText: localizeBonusText(item.bonusText, 'en'),
    unlockLabel: item.unlockLabel ? EN_UNLOCK_LABELS[item.unlockLabel] || item.unlockLabel : undefined,
  };
}

const EN_POTION_DESC: Record<PotionId, string> = {
  elixir_xp: 'Grants +30% bonus XP on your next focus session',
  draught_dmg: 'Deals +35% bonus Damage on your next focus session',
  gilded_tincture: 'Earns +50% more Veil Shards on your next focus session',
  critical_elixir: 'Guarantees a Critical Hit (x1.6 Damage) on your next session',
  scroll_haste: 'Grants +22% XP, +22% Damage & +25% Shards all at once',
  lucky_wayfarer_brew: 'Nearly doubles gear drop rate from Journey Quests & grants +25% Shards',
  titan_slayer_tonic: 'Deals +45% Damage & guarantees a Critical Hit vs Mini-Bosses/Bosses',
  astral_clarity_tea: 'Grants +35% bonus XP & restores +25 MP after the focus session',
  berserk_dragon_elixir: 'Unleashes wyrm fury for a massive +55% Damage on your next session',
  scholar_grand_scroll: 'Supreme scroll granting +40% XP, +30% Damage & +35% Shards',
  raid_breaker_elixir: 'Shatters Boss & Raid shields for +65% Damage & +20% XP on your next session',
  ascension_tonic: 'Accelerates mastery with +60% XP & restores +30 MP after the focus session',
  runic_fortune_scroll: 'Guarantees +2 Blacksmith Rune Stones & +35% Shards on session completion',
  gilded_sovereign_brew: 'Royal brew granting a massive +85% Veil Shards & +20% Damage next session',
  eclipse_crit_scroll: 'Guarantees an Eclipse Critical Hit (x1.8 DMG) plus +35% base Damage!',
  mana_wellspring: 'Drink immediately to restore +50 MP right away',
  immortal_mana_nectar: 'Drink immediately to restore +75 MP right away for sustained spellcasting',
  mana_crystal_surge: 'Use immediately to restore 100% Full Mana for instant Ultimates!',
};

export function localizePotion(pot: PotionDef, lang: AppLanguage): { name: string; desc: string } {
  if (lang !== 'en') return { name: pot.thName, desc: pot.desc };
  return { name: pot.name, desc: EN_POTION_DESC[pot.id] || pot.desc };
}

const EN_TALENT_DESC: Record<TalentId, string> = {
  arcane_focus: 'Awakens core focus: +5% XP and +5% DMG per rank (+5%/10%/15%) across all Arcane branches.',
  arcane_power: 'Increases base Damage by +6% per rank (max +30%)',
  scholar_mind: 'Increases earned XP by +6% per rank (max +30%)',
  shard_magnet: 'Increases earned Veil Shards by +8% per rank (max +40%)',
  mana_reservoir: 'Increases Max Mana +15 MP and post-session regen +5 MP per rank',
  critical_eye: 'Increases Critical Chance by +6% per rank (max +30% · x1.5 DMG)',
  boss_slayer: 'Deals +8% bonus Damage to Mini-Bosses & Bosses per rank (max +40%)',
  treasure_hunter: 'Boosts Journey Quest gear drop rate +6% & grants bonus Shards per rank',
  expedition_stride: 'Triggers Journey Quests more often & adds +4% XP/Damage per rank on travel',
  alchemist_mastery: 'Boosts Potion buffs +15% & Journey Potion drop chance +8% per rank',
  arcane_endurance: 'For 25+ min sessions, grants +5% XP, Damage & Shards per rank',
  blood_pact: 'Exotic: Sacrifices 20% Mana (up to 25 MP) on finish for +2.5/+4/+6 true DMG per MP!',
  chaos_dice: 'Exotic: Rolls a 1–6 fate die on finish! 1 = +12 MP, 2–4 = +15% DMG/XP, 5–6 = Jackpot x1.45–1.85 DMG + Shards!',
  echo_cast: 'Exotic: 20%/35%/50% chance to double-cast finish strike for +45% bonus DMG & +25% XP!',
  night_owl_curse: 'Exotic: Reacts to real clock! Night (21–05h) +18%/32%/48% XP · Dawn (05–09h) +18%/32%/48% DMG & MP · Day +8–22% Shards.',
  mimic_whisper: 'Exotic: Speak Mimic! 25%/45%/65% chance to DOUBLE Journey Quest rewards + +12–36% Rune Stone drop!',
  overkill_spill: 'Excess skirmish damage spills directly onto the Chapter Boss! +12%/+24% Boss piercing DMG every focus session.',
  focus_momentum: 'Consecutive focus sessions today stack power! +6%/+12% DMG per completed session today (cap +30%/+60%).',
  deep_flow: 'Focus sessions 25+ min grant +15%/+30% bonus Job XP & +10/+20 MP restore on finish!',
  party_mentor: 'Mentors active Party Allies: Allies gain +15%/+30% extra Job XP & +8%/+16% Party DMG.',
  double_chest: '+15%/+30% chance to double session Shards & +1/+2 bonus Rune Stones on boss defeats!',
  endless_flask: '15%/25% chance to drink your equipped Potion without consuming it, plus +15%/+30% potion potency!',
  blood_fortune: 'Bridge (Wrath + Fortune): +8% Crit Chance, and Critical session finishes grant +18% bonus Shards!',
  chrono_wrath: 'Bridge (Wrath + Arcana): Focus sessions 20+ min grant +20% Ultimate/Rank III DMG & +10% XP!',
  sage_merchant: 'Bridge (Arcana + Fortune): +30% bonus XP & Shards from Study Contracts, Grimoire Recall & Daily Quests!',
  reality_glitch: 'Apex Keystone (12+ Arcane SP): Permanent +12% XP/DMG/Shards & 30% Paradox Rift chance (Guaranteed Crit +30 MP +25 Shards + Rune chance)!',
  glass_archmage: 'Apex Keystone (12+ Arcane SP): +50% DMG & +20% Crit Chance, but -25% Max HP (great synergy with Soul Mirror / Phoenix Veil!).',
  grand_scholar: 'Apex Keystone (12+ Arcane SP): +50% Job XP & +35% Shards every focus session, but -15% DMG (ideal for leveling all 30 classes!).',
  neutral_bolt: 'Universal Neutral Attack Spell (18 MP · All Classes): Fires an arcane beam for +18%/26%/34% DMG & +8/14/20 flat DMG.',
  neutral_nova: 'Universal Neutral Attack Spell (32 MP · All Classes): Unleashes an aether shockwave for +26%/36%/46% DMG & +10%/16%/22% Crit.',
  neutral_starfall: 'Advanced Neutral Attack Spell (48 MP · All Classes): Calls down starfall meteors for +38%/50%/64% DMG, +16/26/36 flat DMG & +8%/12%/16% XP.',
  neutral_prism: 'Tier 4 Neutral Attack Spell (58 MP · All Classes): Unleashes a piercing prismatic pillar for +48%/62%/78% DMG, +22/34/46 flat DMG, +10%/15%/20% Crit & +10%/14%/18% XP.',
  neutral_eclipse: 'Apex Neutral Attack Spell (70 MP · All Classes): Opens a dimensional void eclipse for +60%/78%/96% DMG, +30/45/60 flat DMG, +14%/20%/26% Crit & +14%/20%/26% XP.',
};

export function localizeTalent(tal: TalentDef, lang: AppLanguage): { name: string; desc: string } {
  if (lang !== 'en') return { name: tal.thName, desc: tal.desc };
  return { name: tal.name, desc: EN_TALENT_DESC[tal.id] || tal.desc };
}

const EN_QUEST_DESC: Record<string, string> = {
  first_strike: 'Complete at least 1 focus session today',
  arcane_channeler: 'Cast any class spell at least once today',
  scholars_path: 'Accumulate 45 total focus minutes today',
  unbroken_resolve: 'Complete 2 focus sessions today',
  task_slayer: 'Complete at least 1 To-Do task today',
};

export function localizeQuest(q: DailyQuestDef, lang: AppLanguage): { title: string; desc: string } {
  if (lang !== 'en') return { title: q.thTitle, desc: q.desc };
  return { title: q.title, desc: EN_QUEST_DESC[q.id] || q.desc };
}

export function localizeFocusCategory(catId: FocusCategoryId, thLabel: string, enLabel: string, lang: AppLanguage): string {
  if (lang !== 'en') return thLabel;
  if (catId === 'study') return 'Study';
  if (catId === 'exam') return 'Exam Prep';
  if (catId === 'reading') return 'Reading';
  if (catId === 'work') return 'Deep Work';
  if (catId === 'notes') return 'Notes';
  return enLabel || 'Open Focus';
}

export function localizeTierLabel(tier: EnemyTier, lang: AppLanguage): string {
  if (lang === 'en') {
    if (tier === 'boss') return 'Chapter Boss';
    if (tier === 'miniboss') return 'Mini-Boss';
    if (tier === 'elite') return 'Elite';
    return 'Monster';
  }
  if (tier === 'boss') return 'บอสประจำบท';
  if (tier === 'miniboss') return 'มินิบอส';
  if (tier === 'elite') return 'อสูรระดับสูง';
  return 'มอนสเตอร์';
}

/**
 * Cleanly translates dynamic Thai combat reward notes into English when language === 'en'.
 */
export function localizeCombatNote(note: string, lang: AppLanguage): string {
  if (lang !== 'en') return note;
  return note
    .replace(/⚡ แพ้ทางธาตุโฟกัส: \+20% ดาเมจ/g, '⚡ Focus Weakness Hit: +20% Damage')
    .replace(/⚔️ แพ้ทางหมวด /g, '⚔️ Weakness Match ')
    .replace(/✦ โบนัสชุดครบเซต \(อาวุธ\+เกราะ\+เรลิก\): \+10% ทุกค่า/g, '✦ Full Gear Set Bonus (Weapon+Armor+Relic): +10% All')
    .replace(/✦ เซตครบ 3 ช่อง /g, '✦ Full 3-Slot Set ')
    .replace(/👑 คลาสขั้น /g, '👑 Class Rank ')
    .replace(/วัตถุเวทย์ \(/g, 'Equipped Gear (')
    .replace(/\/3 ช่อง\)/g, '/3 slots)')
    .replace(/ประหยัดค่าร่ายเวทย์/g, 'Spell MP Discount')
    .replace(/ประหยัด MP/g, 'MP Discount')
    .replace(/ลดค่าร่ายเวทย์/g, 'Spell MP')
    .replace(/ลดค่า MP/g, 'Spell MP')
    .replace(/จิตสังหารบอส:/g, 'Sovereign Bane:')
    .replace(/ดาเมจบอส\/มินิบอส/g, 'Boss/Mini-Boss Damage')
    .replace(/ท่าไม้ตาย/g, 'Ultimate')
    .replace(/เวทย์/g, 'Spell')
    .replace(/ดาเมจคงที่/g, 'flat Damage')
    .replace(/ดาเมจวิญญาณ/g, 'Spirit Damage')
    .replace(/ดาเมจ/g, 'Damage')
    .replace(/การันตีคริติคอล/g, 'Guaranteed Crit')
    .replace(/คริติคอล/g, 'Crit')
    .replace(/ฟื้น Mana/g, 'Mana Regen')
    .replace(/เวลาทอง/g, 'Golden Hour')
    .replace(/อ่าน\/สอบ/g, 'Study/Exam')
    .replace(/อ่าน\/สรุปโน้ต/g, 'Reading/Notes')
    .replace(/ทำงาน\/อ่าน/g, 'Work/Study')
    .replace(/โหมดสอบ\/งาน/g, 'Exam/Work')
    .replace(/โฟกัสยาว/g, 'Long Focus')
    .replace(/สปรินต์สั้น/g, 'Short Sprint')
    .replace(/เผาไหม้/g, 'Burn')
    .replace(/ตีบอสแรงขึ้น/g, 'Boss Damage')
    .replace(/ตีบอส/g, 'Boss Damage')
    .replace(/ภูตช่วยตี/g, 'Familiar')
    .replace(/ศัตรูเลือดต่ำกว่า 50%/g, 'Enemy HP ≤50%')
    .replace(/สตรีคพลัง/g, 'Streak Power')
    .replace(/ผูกงาน To-Do/g, 'To-Do Linked')
    .replace(/ดวงวิญญาณ/g, 'Souls')
    .replace(/รอบที่/g, 'Session')
    .replace(/คู่เสียงเพลง/g, 'Music Synergy')
    .replace(/ชิ้น/g, 'Equipped')
    .replace(/สายฟ้าฟาด/g, 'Lightning')
    .replace(/ฝนดาวตก/g, 'Starfall')
    .replace(/เศษศิลา/g, 'Stone Pillar')
    .replace(/ป้อมปืน/g, 'Turret')
    .replace(/เพลิงมังกร/g, 'Dragonbreath')
    .replace(/อัสนี 3 ระลอก/g, 'Triple Bolt')
    .replace(/อสูรพิทักษ์/g, 'Archon')
    .replace(/ระเบิดโลหิต/g, 'Crimson Burst')
    .replace(/ลำแสงสุริยัน/g, 'Solar Beam')
    .replace(/คมเคียว/g, 'Scythe')
    .replace(/ซูเปอร์โนวา/g, 'Supernova')
    .replace(/พฤกษาโลก/g, 'World Tree')
    .replace(/อุกกาบาต/g, 'Meteor')
    .replace(/มหาคลื่น/g, 'Maelstrom')
    .replace(/ฟันเสริม/g, 'Bonus Slash')
    .replace(/มหาซิมโฟนี/g, 'Grand Finale')
    .replace(/ปืนใหญ่อีเธอร์/g, 'Aether Cannon')
    .replace(/พิโรธมังกร/g, 'Wyrm Wrath')
    .replace(/และ/g, '&');
}

export const EXPANSION_I18N = {
  jobAndPartyTab: { th: 'อาชีพ & ปาร์ตี้', en: 'Jobs & Party' },
  charLevelLabel: { th: 'เลเวลตัวละคร', en: 'Char Lv.' },
  jobLevelLabel: { th: 'เลเวลอาชีพ', en: 'Job Lv.' },
  masteredBadge: { th: '★ MASTERED', en: '★ MASTERED' },
  masteryPassivesTitle: { th: 'โบนัส Mastery ถาวรทั้งไอดี', en: 'Global Mastery Passives' },
  masteryPassivesDesc: {
    th: 'ทุกอาชีพที่ตัน Job Lv.25 (Rank III) มอบโบนัส +2% ถาวรแม้เปลี่ยนอาชีพ',
    en: 'Every class mastered at Job Lv.25 (Rank III) grants permanent +2% stats across all jobs.',
  },
  subClassSlotTitle: { th: 'ช่องอาชีพรอง (Sub-Class)', en: 'Sub-Class Slot' },
  subClassSlotDesc: {
    th: 'สวมอาชีพรอง Rank II+ เพื่อรับ Passive 50% + สกิลช่วยร่าย และรับ 25% Job XP',
    en: 'Equip a Rank II+ Sub-Class for 50% Rank Passive, assist skill & 25% spillover Job XP.',
  },
  subClassLockedHint: {
    th: 'ปลดล็อกเมื่อมีอาชีพใดก็ได้ถึง Rank II (Job Lv.10)',
    en: 'Unlocks when any class reaches Rank II (Job Lv.10).',
  },
  partySlotsTitle: { th: 'จัดทีมปาร์ตี้ 3 จอมเวทย์', en: '3-Hero Party Formation' },
  partySlotsDesc: {
    th: 'เพื่อนร่วมทีมจะยืนร่ายเวทย์ช่วยโจมตีบนสนามรบและได้รับ 25% Job XP ทุกครั้งที่จบโฟกัส',
    en: 'Party Allies fight beside you in staggered formation & earn 25% spillover Job XP.',
  },
  partySlot1Locked: {
    th: 'ช่องผู้ช่วยที่ 1: ปลดล็อกเมื่อผ่านบทที่ 3 หรือมี 2 อาชีพถึง Rank II',
    en: 'Ally Slot 1: Unlocks at Chapter 3 cleared or 2 classes at Rank II.',
  },
  partySlot2Locked: {
    th: 'ช่องผู้ช่วยที่ 2: ปลดล็อกเมื่อผ่านบทที่ 6 หรือมี 1 อาชีพถึง Rank III',
    en: 'Ally Slot 2: Unlocks at Chapter 6 cleared or 1 class at Rank III.',
  },
  activeLeaderBadge: { th: 'หัวหน้าทีม', en: 'Leader' },
  subClassBadge: { th: 'อาชีพรอง', en: 'Sub-Class' },
  partyAllyBadge: { th: 'ปาร์ตี้', en: 'Ally' },
  noneEquipped: { th: 'ยังไม่ได้ติดตั้ง', en: 'None Equipped' },
  clearSlotBtn: { th: 'ถอดออก', en: 'Unequip' },
  setActiveJobBtn: { th: 'ใช้อาชีพนี้', en: 'Set Main Job' },
  setSubClassBtn: { th: 'ตั้งอาชีพรอง', en: 'Set Sub-Class' },
  addPartyAllyBtn: { th: '+ เข้าปาร์ตี้', en: '+ Join Party' },
  removePartyAllyBtn: { th: 'ออกจากปาร์ตี้', en: 'Leave Party' },
  breakEventTag: { th: 'เหตุการณ์พักเบรก', en: 'Break-Time Chronicle' },
  rareEventTag: { th: '★ เหตุการณ์หายาก', en: '★ RARE EVENT' },
  classBonusBadge: { th: 'โบนัสสายอาชีพตรงกัน!', en: 'Class Affinity Bonus!' },
  classLockedHint: { th: 'ต้องใช้อาชีพหลักหรือรองที่ตรงสาย', en: 'Requires matching Main or Sub-Class' },
  notEnoughShards: { th: 'Shards ไม่พอ', en: 'Not enough Shards' },
  eventOutcomeContinue: { th: 'รับผลลัพธ์และพักเบรกต่อ', en: 'Accept & Continue Break' },
  contractsTitle: { th: 'สัญญาการเรียนรู้ (Study Contracts)', en: 'Study Contracts' },
  contractsSubtitle: {
    th: 'เลือก 1 สัญญาตามหมวดที่กำลังอ่าน/ทำงาน เพื่อรับโบนัส Job XP (ABP) + การันตีเหตุการณ์พักเบรก Rare',
    en: 'Pick 1 active contract matching your study tag for bonus Job XP (ABP), Shards & guaranteed Rare Break-Time Events.',
  },
  contractActiveBadge: { th: 'กำลังทำสัญญา', en: 'Active Contract' },
  contractSelectBtn: { th: 'รับสัญญานี้', en: 'Accept Contract' },
  contractSwitchBtn: { th: 'เปลี่ยนเป็นสัญญานี้', en: 'Switch Contract' },
  contractCompletedCount: { th: 'สำเร็จแล้ว', en: 'Completed' },
  rareGuaranteedBadge: { th: '✨ การันตีเหตุการณ์ Rare รอบถัดไป!', en: '✨ Next Break Event Guaranteed Rare!' },
  nextBuffBadge: { th: 'บัฟรอบถัดไป', en: 'Next Session Buff' },
} as const;

export type ExpansionI18nKey = keyof typeof EXPANSION_I18N;

export function tExpansion(lang: AppLanguage, key: ExpansionI18nKey): string {
  return lang === 'en' ? EXPANSION_I18N[key].en : EXPANSION_I18N[key].th;
}

export const RECALL_I18N = {
  title: { th: 'คัมภีร์ดวลเวท (Grimoire Recall)', en: 'Grimoire Recall' },
  subtitle: {
    th: 'ทบทวน Flashcard & ข้อสอบ 4 ตัวเลือกแบบดวลบอส ระบบจำระยะ 4-Box Leitner',
    en: 'Active Recall Flashcards & 4-Choice MCQ boss duels with 4-Box Leitner SRS',
  },
  dueCardsBadge: { th: 'รอทบทวน', en: 'Due' },
  totalCardsLabel: { th: 'การ์ดทั้งหมด', en: 'Total Cards' },
  freeDuelBtn: { th: 'ดวลอิสระ (10 ข้อ)', en: 'Free Duel (10 Cards)' },
  manageDecksBtn: { th: 'จัดการ / นำเข้าสำรับ', en: 'Manage / Import Decks' },
  quickRecallBtn: { th: 'ดวลทบทวนไว (5 ข้อ)', en: 'Quick Recall (5 Cards)' },
  quickJotBtn: { th: 'จดการ์ดด่วน 1 ใบ', en: 'Quick-Jot 1 Card' },
  breakBannerTitle: { th: 'ช่วงพักเบรก — ลับคมความจำสักหน่อยไหม?', en: 'Break Time — Sharpen Your Recall?' },
  breakBannerDesc: {
    th: 'ชนะดวลไว 5 ข้อเพื่อรับบัฟ +10% Job XP ในรอบโฟกัสถัดไป หรือจดการ์ดด่วนไว้ทวนทีหลัง',
    en: 'Win a 5-card Quick Recall for +10% Job XP next focus session, or jot down 1 takeaway.',
  },
  dismissBtn: { th: 'ปิด', en: 'Dismiss' },
  retreatTitle: { th: 'ออกจากการดวล?', en: 'Retreat from duel?' },
  retreatBody: {
    th: 'ผลคะแนนการ์ดที่ตอบไปแล้วจะถูกบันทึก แต่จะไม่ได้รับโบนัสชนะดวล',
    en: 'Progress on answered cards is saved, but you will forfeit the victory bonus.',
  },
  retreatConfirm: { th: 'ออกจากการดวล', en: 'Retreat' },
  continueDuel: { th: 'สู้ต่อ', en: 'Keep Fighting' },
  breakTimerPill: { th: 'พักเบรก', en: 'Break' },
  tapToReveal: { th: 'แตะกล่องคำถามเพื่อเปิดเฉลย', en: 'Tap question card to reveal answer' },
  answerHeader: { th: 'คำตอบ / เฉลย', en: 'Answer' },
  questionHeader: { th: 'คำถาม', en: 'Question' },
  explanationLabel: { th: 'คำอธิบาย', en: 'Explanation' },
  rememberedBtn: { th: '⚔️ จำได้!', en: '⚔️ Remembered!' },
  needsReviewBtn: { th: '🛡️ ยังไม่แม่น', en: '🛡️ Needs Review' },
  nextCardBtn: { th: 'ข้อถัดไป →', en: 'Next →' },
  autoAdvanceLabel: { th: 'ไปข้อถัดไปอัตโนมัติ (1.5 วิ)', en: 'Auto-advance (1.5s)' },
  requeuedHint: { th: '🔁 นำการ์ดนี้กลับเข้าคิวทวนซ้ำในดวลนี้แล้ว', en: '🔁 Re-queued this card for retry in this duel' },
  critHitBadge: { th: '⚡ CRITICAL SPELL!', en: '⚡ CRITICAL SPELL!' },
  victoryTitle: { th: 'พิชิตการดวลความจำสำเร็จ!', en: 'Grimoire Recall Victory!' },
  accuracyLabel: { th: 'ความแม่นยำ', en: 'Accuracy' },
  maxComboLabel: { th: 'คอมโบสูงสุด', en: 'Max Combo' },
  rewardsLabel: { th: 'รางวัลที่ได้รับ', en: 'Rewards Earned' },
  breakBuffAwarded: {
    th: '✨ ปลดล็อกบัฟ +10% Job XP สำหรับรอบโฟกัสถัดไป!',
    en: '✨ Unlocked +10% Job XP buff for your next focus session!',
  },
  returnBtn: { th: 'กลับหน้าหลัก', en: 'Return' },
  noCardsHint: { th: 'ยังไม่มีการ์ดในสำรับ กรุณานำเข้าหรือเพิ่มการ์ดก่อน', en: 'No cards available yet. Import or jot a card first.' },
  managerTitle: { th: 'จัดการสำรับคัมภีร์ (Deck Manager)', en: 'Grimoire Deck Manager' },
  newDeckPlaceholder: { th: 'ชื่อสำรับใหม่ เช่น กฎหมายแพ่ง / ชีววิทยา...', en: 'New deck name (e.g. Biology, Law)...' },
  createDeckBtn: { th: '+ สร้างสำรับ', en: '+ New Deck' },
  bulkImportTab: { th: 'วางนำเข้าจำนวนมาก', en: 'Bulk Paste Import' },
  cardListTab: { th: 'รายการการ์ด', en: 'Cards List' },
  exportTab: { th: 'ส่งออก / สำรอง', en: 'Export / Backup' },
  bulkFormatHint: {
    th: 'วางจาก NotebookLM หรือโน้ตได้เลย (บรรทัดละ 1 ข้อ): แฟลชการ์ดใช้ "คำถาม :: คำตอบ" | ข้อสอบ 4 ตัวเลือกใช้ "คำถาม :: ก | ข | ค | ง :: 1-4 :: คำอธิบาย"',
    en: 'Paste from NotebookLM or notes (1 per line): Flashcard "Question :: Answer" | MCQ "Question :: opt1 | opt2 | opt3 | opt4 :: 1-4 :: explanation"',
  },
  bulkPlaceholder: {
    th: 'ตัวอย่าง:\nมาตรา 420 คืออะไร? :: ละเมิดต่อชีวิต ร่างกาย อนามัย เสรีภาพ ทรัพย์สิน\nเซลล์พืชมีอะไรที่เซลล์สัตว์ไม่มี? :: ผนังเซลล์ | นิวเคลียส | ไรโบโซม | ไมโทคอนเดรีย :: 1 :: ผนังเซลล์และคลอโรพลาสต์พบในพืช',
    en: 'Example:\nWhat is Active Recall? :: Actively retrieving info from memory\nWhich organelle produces ATP? :: Ribosome | Mitochondria | Golgi | Lysosome :: 2 :: Mitochondria generate cellular ATP',
  },
  importToDeckBtn: { th: 'นำเข้าสู่สำรับ', en: 'Import to Deck' },
  skippedLinesLabel: { th: 'บรรทัดที่ข้าม (รูปแบบไม่ครบ)', en: 'Skipped malformed lines' },
  copyExportBtn: { th: 'คัดลอกข้อความทั้งหมด', en: 'Copy All Text' },
  copiedToast: { th: 'คัดลอกเรียบร้อยแล้ว!', en: 'Copied to clipboard!' },
  editBtn: { th: 'แก้ไข', en: 'Edit' },
  deleteBtn: { th: 'ลบ', en: 'Delete' },
  saveBtn: { th: 'บันทึก', en: 'Save' },
  cancelBtn: { th: 'ยกเลิก', en: 'Cancel' },
  quickJotTitle: { th: 'จดการ์ดด่วน (Quick-Jot)', en: 'Quick-Jot 1 Card' },
  quickJotSubtitle: { th: 'บันทึกความจำสำคัญลงสำรับใน 10 วินาที', en: 'Capture 1 key takeaway in under 10 seconds' },
  deckSelectLabel: { th: 'เลือกสำรับ', en: 'Target Deck' },
  frontInputLabel: { th: 'คำถาม / ด้านหน้า', en: 'Front / Question' },
  backInputLabel: { th: 'คำตอบ / ด้านหลัง', en: 'Back / Answer' },
  saveCardBtn: { th: 'บันทึกการ์ดลงคัมภีร์', en: 'Save Card to Deck' },
  allDecksLabel: { th: 'ทุกสำรับรวมกัน', en: 'All Decks' },
  boxLabel: { th: 'กล่อง', en: 'Box' },
  mcqTag: { th: '4 ตัวเลือก', en: 'MCQ' },
  flashcardTag: { th: 'แฟลชการ์ด', en: 'Flashcard' },
} as const;

export type RecallI18nKey = keyof typeof RECALL_I18N;

export function tRecall(lang: AppLanguage, key: RecallI18nKey): string {
  return lang === 'en' ? RECALL_I18N[key].en : RECALL_I18N[key].th;
}


