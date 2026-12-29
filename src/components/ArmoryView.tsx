import React, { useMemo, useState } from 'react';
import {
  getEnhanceCost,
  getEnhancementMultiplier,
  getVillageBonuses,
  MAX_ENHANCEMENT_LEVEL,
  PETS_CATALOG,
} from '../data/expansionData';
import { ARMORY_ITEMS, ARMORY_SETS, POTIONS } from '../data/gameData';
import { getActiveThemedSetBonus, getClassDisplayInfo, getEquippedItems, isItemUnlocked } from '../engine/gameLogic';
import { localizeArmoryItem, localizePotion, tExpansion, tx } from '../i18n/translations';
import type { AppLanguage, ArmoryItem, GameState, ItemSlot, MageClassId, PetId, PotionId, TalentId } from '../types/game';
import { JobPartyPanel, PetsPanel } from './ExpansionPanels';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';
import { Icon } from './Icon';
import { RpgItemIcon } from './RpgItemIcon';
import { SkillTreePanel } from './SkillTreePanel';

interface ArmoryViewProps {
  state: GameState;
  onEquipItem: (item: ArmoryItem) => void;
  onBuyItem: (item: ArmoryItem) => void;
  onEnhanceItem: (item: ArmoryItem) => void;
  onUnlockOrEquipPet: (petId: PetId) => void;
  onBuyPotion: (id: PotionId) => void;
  onDrinkInstantPotion: (id: PotionId) => void;
  onUpgradeTalent: (id: TalentId) => void;
  onResetTalents: () => void;
  onToggleArcaneKeystone: (keystoneId: import('../types/game').ArcaneKeystoneId) => void;
  onUpgradeNeutralNode: (nodeId: string) => void;
  onToggleNeutralKeystone: (keystoneId: 'overload' | 'blood_pact' | 'polymath') => void;
  onResetNeutralTree: () => void;
  onSelectSpellSlot: (slot: import('../types/game').SpellSlot) => void;
  onToggleSupportSlot: (slot: import('../types/game').NeutralSpellId) => void;
  onCycleSpellGambit: (slot: import('../types/game').SpellSlot) => void;
  timerRunning: boolean;
  onSwitchMainJob: (classId: MageClassId) => void;
  onSetSubClass: (classId: MageClassId | null) => void;
  onTogglePartyAlly: (classId: MageClassId) => void;
}

const SLOT_META: { id: ItemSlot; thLabel: string; enLabel: string; shortTh: string; shortEn: string; icon: string }[] = [
  { id: 'weapon', thLabel: 'คัมภีร์ / คทา', enLabel: 'Tome / Staff', shortTh: 'อาวุธ', shortEn: 'Weapon', icon: 'wand-2' },
  { id: 'armor', thLabel: 'ชุด / ผ้าคลุม', enLabel: 'Robe / Mantle', shortTh: 'ชุดเกราะ', shortEn: 'Armor', icon: 'shield' },
  { id: 'relic', thLabel: 'เครื่องราง', enLabel: 'Relic', shortTh: 'เรลิก', shortEn: 'Relic', icon: 'gem' },
];

type OwnershipFilter = 'all' | 'owned' | 'shop' | 'drops' | 'raid_endless';

export const ArmoryView: React.FC<ArmoryViewProps> = ({
  state,
  onEquipItem,
  onBuyItem,
  onEnhanceItem,
  onUnlockOrEquipPet,
  onBuyPotion,
  onDrinkInstantPotion,
  onUpgradeTalent,
  onResetTalents,
  onToggleArcaneKeystone,
  onUpgradeNeutralNode,
  onToggleNeutralKeystone,
  onResetNeutralTree,
  onSelectSpellSlot,
  onToggleSupportSlot,
  onCycleSpellGambit,
  timerRunning,
  onSwitchMainJob,
  onSetSubClass,
  onTogglePartyAlly,
}) => {
  const [subTab, setSubTab] = useState<'gear' | 'jobs' | 'pets' | 'potions' | 'talents'>('gear');
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'all'>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const equippedList = getEquippedItems(state);
  const hasFullSet = equippedList.length === 3;
  const activeThemedSet = getActiveThemedSetBonus(state);
  const enhMap = state.itemEnhancements || {};
  const forgeDiscount = getVillageBonuses(state.villageLevels).forgeDiscount;

  const totalXpBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.xpBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0) +
      (activeThemedSet?.xpBonus || 0)) *
      100
  );
  const totalDmgBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.dmgBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0) +
      (activeThemedSet?.dmgBonus || 0)) *
      100
  );
  const totalShardBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.shardBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0) +
      (activeThemedSet?.shardBonus || 0)) *
      100
  );

  const isOwned = (item: ArmoryItem) =>
    state.ownedItems.includes(item.id) ||
    ((item.source === 'progression' || item.source === 'raid' || item.source === 'endless') &&
      isItemUnlocked(item, state));

  const ownedCount = useMemo(
    () => ARMORY_ITEMS.filter((item) => isOwned(item)).length,
    [state.ownedItems, state.level, state.defeatedBossIds, state.raidBossClears, state.endlessClearedCount, state.endlessFloor]
  );

  // Filter by slot + ownership/source, then smart-sort: Equipped -> Owned -> Affordable Shop -> Locked
  const filteredItems = useMemo(() => {
    const base = ARMORY_ITEMS.filter((item) => {
      if (slotFilter !== 'all' && item.slot !== slotFilter) return false;
      const owned = isOwned(item);
      if (ownershipFilter === 'owned') return owned;
      if (ownershipFilter === 'shop') return item.source === 'shop' && !owned;
      if (ownershipFilter === 'drops') return item.source === 'expedition' || item.source === 'daily_dungeon';
      if (ownershipFilter === 'raid_endless') return item.source === 'raid' || item.source === 'endless' || Boolean(item.setId);
      return true;
    });

    const rankScore = (item: ArmoryItem) => {
      if (state.equippedSlots[item.slot] === item.id) return 0;
      if (isOwned(item)) return 1;
      if (item.source === 'shop' && state.shards >= (item.cost || 0)) return 2;
      if (item.source === 'shop') return 3;
      return 4;
    };

    return [...base].sort((a, b) => rankScore(a) - rankScore(b));
  }, [
    slotFilter,
    ownershipFilter,
    state.ownedItems,
    state.equippedSlots,
    state.shards,
    state.level,
    state.defeatedBossIds,
    state.raidBossClears,
    state.endlessClearedCount,
    state.endlessFloor,
  ]);

  const getSlotLabel = (slotId: ItemSlot) => {
    const found = SLOT_META.find((s) => s.id === slotId);
    if (!found) return '';
    return lang === 'en' ? found.shortEn : found.shortTh;
  };

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Clean Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow">
            {tx(lang, `ARCANE TREASURY · ${ownedCount}/${ARMORY_ITEMS.length} ชิ้น`, `ARCANE TREASURY · ${ownedCount}/${ARMORY_ITEMS.length}`)}
          </p>
          <h1 className="font-display page-title">{tx(lang, 'คลังศาสตราเวทย์', 'Arcane Armory')}</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 9px',
              borderRadius: 999,
              background: 'var(--chip-sky-bg)',
              border: '1px solid var(--chip-sky-border)',
              fontSize: 11.5,
              fontWeight: 800,
              color: 'var(--chip-sky-text)',
            }}
          >
            <Icon name="gem" size={12} />
            <span className="tabular-nums">{state.shards}</span>
          </div>
          <div
            title={tx(lang, 'หินรูนสำหรับตีบวกอุปกรณ์ (+1 ถึง +10)', 'Rune Stones for Blacksmith Enhancement (+1 to +10)')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: '4px 8px',
              borderRadius: 999,
              background: 'rgba(249, 115, 22, 0.14)',
              border: '1px solid rgba(249, 115, 22, 0.35)',
              fontSize: 11.5,
              fontWeight: 800,
              color: '#fb923c',
            }}
          >
            <span>🪨</span>
            <span className="tabular-nums">{state.runeStones || 0}</span>
          </div>
        </div>
      </header>

      {/* Sub-Tabs (4 Tabs: Gear & Forge, Pets, Potions, Skill Tree) */}
      <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <button
          id="armoryTabGear"
          onClick={() => setSubTab('gear')}
          className={`segmented-btn ${subTab === 'gear' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, 'อุปกรณ์', 'Gear')}
        </button>
        <button
          id="armoryTabJobs"
          onClick={() => setSubTab('jobs')}
          className={`segmented-btn ${subTab === 'jobs' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tExpansion(lang, 'jobAndPartyTab')}
        </button>
        <button
          id="armoryTabPets"
          onClick={() => setSubTab('pets')}
          className={`segmented-btn ${subTab === 'pets' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, `สัตว์เลี้ยง`, `Pets`)} ({PETS_CATALOG.length})
        </button>
        <button
          id="armoryTabPotions"
          onClick={() => setSubTab('potions')}
          className={`segmented-btn ${subTab === 'potions' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, 'น้ำยา', 'Potions')}
        </button>
        <button
          id="armoryTabTalents"
          onClick={() => setSubTab('talents')}
          className={`segmented-btn ${subTab === 'talents' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px', position: 'relative' }}
        >
          {tx(lang, 'สกิลทรี', 'Skills')}
          {state.skillPoints > 0 && (
            <span
              className="tabular-nums"
              style={{
                marginLeft: 3,
                padding: '0 4px',
                borderRadius: 999,
                background: 'var(--chip-gold-active-bg)',
                color: 'var(--chip-gold-active-text)',
                fontSize: 9.5,
                fontWeight: 900,
              }}
            >
              {state.skillPoints}
            </span>
          )}
        </button>
      </div>

      {/* JOBS & PARTY TAB */}
      {subTab === 'jobs' && (
        <JobPartyPanel
          state={state}
          lang={lang}
          onSwitchMainJob={onSwitchMainJob}
          onSetSubClass={onSetSubClass}
          onTogglePartyAlly={onTogglePartyAlly}
        />
      )}

      {/* PETS TAB */}
      {subTab === 'pets' && (
        <PetsPanel state={state} lang={lang} onUnlockOrEquipPet={onUnlockOrEquipPet} />
      )}

      {/* GEAR TAB */}
      {subTab === 'gear' && (
        <>
          {/* RPG Character Equipment Loadout Stage */}
          <section className={`surface-card ${hasFullSet ? 'surface-card-gold' : ''}`} style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="armory-loadout-grid">
              {/* Left: Live Animated Hero Pedestal */}
              <div
                className="surface-inset"
                style={{
                  position: 'relative',
                  padding: '10px 8px 9px',
                  borderRadius: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                  background: `radial-gradient(circle at 50% 42%, ${cls.accent}28 0%, rgba(16, 18, 30, 0.92) 78%)`,
                  borderColor: `${cls.accent}55`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    bottom: 34,
                    width: 68,
                    height: 16,
                    borderRadius: '50%',
                    background: `radial-gradient(ellipse at center, ${cls.accent}55 0%, transparent 72%)`,
                    pointerEvents: 'none',
                  }}
                />
                <HeroSprite32Avatar
                  classId={cls.id}
                  rank={classInfo.rank}
                  size={66}
                  action="idle"
                  auraColor={cls.accent}
                />
                <div style={{ textAlign: 'center', minWidth: 0, width: '100%' }}>
                  <div
                    className="font-display"
                    style={{
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#f8f5ee',
                      lineHeight: 1.15,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cls.name}
                  </div>
                  <div style={{ fontSize: 9.5, fontWeight: 800, color: cls.accent, marginTop: 1 }}>
                    Lv.{state.level} · {classInfo.rankLabel}
                  </div>
                </div>
              </div>

              {/* Right: 3 Visual RPG Equipment Slots */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                {SLOT_META.map((slot) => {
                  const eqId = state.equippedSlots[slot.id];
                  const eqItem = ARMORY_ITEMS.find((i) => i.id === eqId) || null;
                  const eqLoc = eqItem ? localizeArmoryItem(eqItem, lang) : null;
                  const eqPlus = eqItem ? enhMap[eqItem.id] || 0 : 0;
                  const eqPlusColor = eqPlus >= 8 ? '#e879f9' : eqPlus >= 5 ? '#fbbf24' : '#38bdf8';
                  const active = slotFilter === slot.id;
                  return (
                    <button
                      key={slot.id}
                      onClick={() => setSlotFilter(active ? 'all' : slot.id)}
                      className="surface-inset"
                      style={{
                        width: '100%',
                        minWidth: 0,
                        padding: '6px 8px',
                        borderRadius: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        textAlign: 'left',
                        background: active ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                        borderColor: active ? 'var(--chip-gold-border)' : eqItem ? 'var(--border-gold)' : 'var(--border-subtle)',
                      }}
                    >
                      <div style={{ position: 'relative', flexShrink: 0 }}>
                        <RpgItemIcon item={eqItem} slot={slot.id} size={36} />
                        {eqPlus > 0 && (
                          <span
                            className="tabular-nums"
                            style={{
                              position: 'absolute',
                              bottom: -3,
                              right: -4,
                              fontSize: 8,
                              fontWeight: 900,
                              padding: '0 3px',
                              borderRadius: 4,
                              background: '#181425',
                              color: eqPlusColor,
                              border: `1px solid ${eqPlusColor}`,
                            }}
                          >
                            +{eqPlus}
                          </span>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                          <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                            {lang === 'en' ? slot.shortEn : slot.shortTh}
                          </span>
                          {eqItem && (
                            <span className={`rarity-${eqItem.rarity}`} style={{ fontSize: 8.5, fontWeight: 800 }}>
                              {eqItem.rarity}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: eqItem ? 'var(--text-main)' : 'var(--text-muted)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            lineHeight: 1.2,
                          }}
                        >
                          {eqLoc ? eqLoc.name : tx(lang, '— ยังไม่ได้ติดตั้ง —', '— Empty Slot —')}
                        </div>
                        {eqLoc && (
                          <div
                            style={{
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: 'var(--text-gold-accent)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {eqLoc.bonusText}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Combined Equipment Stats Bar */}
            <div
              className="divider-line"
              style={{
                paddingTop: 8,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11.5, fontWeight: 800 }}>
                <span style={{ color: 'var(--text-gold-accent)' }}>+{totalXpBonus}% XP</span>
                <span style={{ color: 'var(--text-crimson-accent)' }}>+{totalDmgBonus}% {tx(lang, 'ดาเมจ', 'DMG')}</span>
                <span style={{ color: 'var(--text-sky-accent)' }}>+{totalShardBonus}% Shards</span>
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: hasFullSet ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
                {hasFullSet
                  ? tx(lang, '✦ ครบ 3 ช่อง (+10% ทุกค่า)', '✦ 3/3 Set (+10% All)')
                  : tx(lang, `ใส่ครบ 3 ช่อง (${equippedList.length}/3) +10%`, `Equip 3/3 (${equippedList.length}/3) +10%`)}
              </div>
            </div>

            {activeThemedSet && (
              <div
                style={{
                  padding: '4px 8px',
                  borderRadius: 9,
                  fontSize: 10,
                  fontWeight: 800,
                  background: `${activeThemedSet.accent}20`,
                  border: `1px solid ${activeThemedSet.accent}60`,
                  color: activeThemedSet.accent,
                  alignSelf: 'flex-start',
                }}
              >
                👑 {lang === 'en' ? activeThemedSet.enName : activeThemedSet.thName}:{' '}
                {lang === 'en' ? activeThemedSet.enBonus : activeThemedSet.thBonus}
              </div>
            )}
          </section>

          {/* Clean Ownership + Slot Filter Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
              {(
                [
                  { id: 'all', th: `ทั้งหมด`, en: 'All' },
                  { id: 'owned', th: `มี (${ownedCount})`, en: `Owned` },
                  { id: 'shop', th: 'ร้านค้า', en: 'Shop' },
                  { id: 'drops', th: 'ดรอป/ดัน', en: 'Drops' },
                  { id: 'raid_endless', th: '🔥เรด/เซ็ต', en: '🔥Raid/Set' },
                ] as { id: OwnershipFilter; th: string; en: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setOwnershipFilter(f.id)}
                  className={`segmented-btn ${ownershipFilter === f.id ? 'active' : ''}`}
                  style={{ fontSize: 9.5, padding: '6px 2px', whiteSpace: 'nowrap' }}
                >
                  {lang === 'en' ? f.en : f.th}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <button
                  onClick={() => setSlotFilter('all')}
                  className="btn-subtle"
                  style={{
                    padding: '4px 9px',
                    fontSize: 10.5,
                    background: slotFilter === 'all' ? 'var(--chip-gold-bg)' : undefined,
                    borderColor: slotFilter === 'all' ? 'var(--chip-gold-border)' : undefined,
                    color: slotFilter === 'all' ? 'var(--chip-gold-text)' : undefined,
                  }}
                >
                  {tx(lang, 'ทุกช่อง', 'All Slots')}
                </button>
                {SLOT_META.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSlotFilter(s.id)}
                    className="btn-subtle"
                    style={{
                      padding: '4px 9px',
                      fontSize: 10.5,
                      background: slotFilter === s.id ? 'var(--chip-gold-bg)' : undefined,
                      borderColor: slotFilter === s.id ? 'var(--chip-gold-border)' : undefined,
                      color: slotFilter === s.id ? 'var(--chip-gold-text)' : undefined,
                    }}
                  >
                    {lang === 'en' ? s.shortEn : s.shortTh}
                  </button>
                ))}
              </div>
              <span className="tabular-nums" style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, flexShrink: 0 }}>
                {filteredItems.length} {tx(lang, 'ชิ้น', 'items')}
              </span>
            </div>
          </div>

          {/* Compact Responsive RPG Inventory Grid (2 cols phone, 3 cols Fold 5, 4 cols tablet) */}
          {filteredItems.length === 0 ? (
            <div className="surface-card" style={{ padding: 18, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              {tx(lang, 'ไม่มีอุปกรณ์ในหมวดตัวกรองนี้', 'No gear matches the selected filter.')}
            </div>
          ) : (
            <div className="armory-item-grid">
              {filteredItems.map((item) => {
                const owned = isOwned(item);
                const isEq = state.equippedSlots[item.slot] === item.id;
                const shopLevelLocked =
                  item.source === 'shop' && item.unlockType === 'level' && state.level < Number(item.unlockValue || 1);
                const canBuy = item.source === 'shop' && !owned && !shopLevelLocked && state.shards >= (item.cost || 0);
                const slotLabel = getSlotLabel(item.slot);
                const itemLoc = localizeArmoryItem(item, lang);
                const itemSetDef = item.setId ? ARMORY_SETS.find((s) => s.id === item.setId) || null : null;
                const plusLv = enhMap[item.id] || 0;
                const enhCost = getEnhanceCost(plusLv, forgeDiscount);
                const canEnhance =
                  owned &&
                  plusLv < MAX_ENHANCEMENT_LEVEL &&
                  state.shards >= enhCost.shards &&
                  (state.runeStones || 0) >= enhCost.runeStones;
                const plusColor = plusLv >= 8 ? '#e879f9' : plusLv >= 5 ? '#fbbf24' : '#38bdf8';

                return (
                  <div
                    key={item.id}
                    className={`surface-card ${isEq ? 'surface-card-gold' : ''}`}
                    style={{
                      padding: '9px 9px 8px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 7,
                      opacity: owned || canBuy ? 1 : 0.8,
                      minWidth: 0,
                    }}
                  >
                    {/* Top Row: RPG Icon + Badges */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, minWidth: 0 }}>
                      <div
                        style={{
                          position: 'relative',
                          flexShrink: 0,
                          borderRadius: 11,
                          boxShadow: plusLv >= 5 ? `0 0 10px ${plusColor}55` : undefined,
                        }}
                      >
                        <RpgItemIcon item={item} size={42} />
                        {plusLv > 0 && (
                          <span
                            className="tabular-nums"
                            style={{
                              position: 'absolute',
                              bottom: -3,
                              right: -4,
                              fontSize: 8.5,
                              fontWeight: 900,
                              padding: '0 3px',
                              borderRadius: 5,
                              background: '#181425',
                              color: plusColor,
                              border: `1px solid ${plusColor}`,
                            }}
                          >
                            +{plusLv}
                          </span>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          <span className={`rarity-${item.rarity}`} style={{ fontSize: 8.5, fontWeight: 800 }}>
                            {item.rarity}
                          </span>
                          <span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>· {slotLabel}</span>
                        </div>
                        <div
                          className="font-display"
                          style={{
                            fontSize: 13.5,
                            fontWeight: 700,
                            lineHeight: 1.18,
                            marginTop: 2,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {itemLoc.name}
                        </div>
                      </div>
                    </div>

                    {/* Middle: Source / Set tags + Bonus */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {item.source === 'expedition' && (
                          <span
                            style={{
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: 999,
                              background: 'var(--chip-emerald-bg)',
                              color: 'var(--chip-emerald-text)',
                            }}
                          >
                            {tx(lang, 'เดินทาง', 'Journey')}
                          </span>
                        )}
                        {item.source === 'daily_dungeon' && (
                          <span
                            style={{
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: 999,
                              background: 'rgba(168, 85, 247, 0.18)',
                              color: '#c084fc',
                            }}
                          >
                            🏰 Daily
                          </span>
                        )}
                        {item.source === 'raid' && (
                          <span
                            style={{
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: 999,
                              background: 'rgba(244, 63, 94, 0.18)',
                              color: '#fb7185',
                            }}
                          >
                            🔥 Raid
                          </span>
                        )}
                        {item.source === 'endless' && (
                          <span
                            style={{
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: 999,
                              background: 'rgba(56, 189, 248, 0.18)',
                              color: '#38bdf8',
                            }}
                          >
                            ∞ Tower
                          </span>
                        )}
                        {itemSetDef && (
                          <span
                            style={{
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: 999,
                              background: `${itemSetDef.accent}22`,
                              color: itemSetDef.accent,
                              border: `1px solid ${itemSetDef.accent}55`,
                              maxWidth: '100%',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            👑 {lang === 'en' ? itemSetDef.enName : itemSetDef.thName}
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: 10, color: 'var(--text-gold-accent)', fontWeight: 700, lineHeight: 1.3 }}>
                        ✦ {itemLoc.bonusText}
                        {plusLv > 0 && (
                          <span style={{ color: plusColor, marginLeft: 3 }}>
                            (×{getEnhancementMultiplier(plusLv).toFixed(2)})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 'auto', paddingTop: 2 }}>
                      {isEq ? (
                        <span
                          style={{
                            flex: 1,
                            textAlign: 'center',
                            padding: '4px 6px',
                            borderRadius: 8,
                            background: 'var(--chip-gold-bg)',
                            border: '1px solid var(--chip-gold-border)',
                            color: 'var(--chip-gold-text)',
                            fontSize: 9.5,
                            fontWeight: 800,
                          }}
                        >
                          ✓ {tx(lang, 'ใส่อยู่', 'Equipped')}
                        </span>
                      ) : owned ? (
                        <button
                          onClick={() => onEquipItem(item)}
                          style={{
                            flex: 1,
                            padding: '5px 7px',
                            borderRadius: 8,
                            background: 'var(--btn-equip-bg)',
                            color: 'var(--btn-equip-text)',
                            fontSize: 10,
                            fontWeight: 800,
                          }}
                        >
                          {tx(lang, 'สวมใส่', 'Equip')}
                        </button>
                      ) : item.source === 'shop' ? (
                        shopLevelLocked ? (
                          <span
                            style={{
                              flex: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 3,
                              padding: '5px 6px',
                              borderRadius: 8,
                              background: 'var(--chip-muted-bg)',
                              color: 'var(--text-muted)',
                              fontSize: 9.5,
                              fontWeight: 700,
                            }}
                          >
                            <Icon name="lock" size={10} />
                            Lv.{item.unlockValue} · {item.cost}✦
                          </span>
                        ) : (
                          <button
                            disabled={!canBuy}
                            onClick={() => onBuyItem(item)}
                            style={{
                              flex: 1,
                              padding: '5px 8px',
                              borderRadius: 8,
                              background: canBuy ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                              color: canBuy ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                              fontSize: 10,
                              fontWeight: 800,
                            }}
                          >
                            {tx(lang, `ซื้อ ${item.cost}✦`, `Buy ${item.cost}✦`)}
                          </button>
                        )
                      ) : (
                        <span
                          style={{
                            flex: 1,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 3,
                            padding: '4px 6px',
                            borderRadius: 8,
                            background: 'var(--bg-inset)',
                            fontSize: 9,
                            color:
                              item.source === 'daily_dungeon'
                                ? '#c084fc'
                                : item.source === 'expedition'
                                  ? 'var(--text-emerald-accent)'
                                  : 'var(--text-muted)',
                            fontWeight: 700,
                            textAlign: 'center',
                          }}
                        >
                          <Icon name={item.source === 'expedition' ? 'compass' : 'lock'} size={10} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {itemLoc.unlockLabel}
                          </span>
                        </span>
                      )}

                      {owned && (
                        <button
                          disabled={!canEnhance}
                          onClick={() => onEnhanceItem(item)}
                          title={
                            plusLv >= MAX_ENHANCEMENT_LEVEL
                              ? 'MAX'
                              : `${enhCost.shards}✦ + ${enhCost.runeStones}🪨`
                          }
                          style={{
                            padding: '4px 6px',
                            borderRadius: 8,
                            fontSize: 9,
                            fontWeight: 800,
                            whiteSpace: 'nowrap',
                            background:
                              plusLv >= MAX_ENHANCEMENT_LEVEL
                                ? 'var(--chip-emerald-bg)'
                                : canEnhance
                                  ? 'rgba(249, 115, 22, 0.2)'
                                  : 'var(--bg-inset)',
                            border: `1px solid ${canEnhance ? 'rgba(249, 115, 22, 0.5)' : 'var(--border-subtle)'}`,
                            color:
                              plusLv >= MAX_ENHANCEMENT_LEVEL
                                ? 'var(--chip-emerald-text)'
                                : canEnhance
                                  ? '#fb923c'
                                  : 'var(--text-muted)',
                          }}
                        >
                          {plusLv >= MAX_ENHANCEMENT_LEVEL
                            ? '★MAX'
                            : `⚒️+${plusLv + 1} (${enhCost.shards}✦)`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* POTIONS TAB */}
      {subTab === 'potions' && (
        <section className="armory-potion-grid">
          {POTIONS.map((pot) => {
            const count = state.potions[pot.id] || 0;
            const canBuy = state.shards >= pot.cost;
            const potLoc = localizePotion(pot, lang);
            return (
              <div key={pot.id} className="surface-card" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  className="surface-inset"
                  style={{ width: 40, height: 40, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', color: pot.accent, flexShrink: 0 }}
                >
                  <Icon name={pot.icon} size={19} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="font-display" style={{ fontSize: 16, fontWeight: 700 }}>{potLoc.name}</span>
                    <span style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-gold-accent)' }}>x{count}</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 1, lineHeight: 1.4 }}>{potLoc.desc}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
                  <button
                    disabled={!canBuy}
                    onClick={() => onBuyPotion(pot.id)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: canBuy ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                      color: canBuy ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                      fontSize: 10.5,
                      fontWeight: 700,
                    }}
                  >
                    {tx(lang, `ซื้อ ${pot.cost}✦`, `Buy ${pot.cost}✦`)}
                  </button>
                  {pot.instant && count > 0 && (
                    <button
                      onClick={() => onDrinkInstantPotion(pot.id)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 8,
                        background: 'var(--chip-sky-bg)',
                        border: '1px solid var(--chip-sky-border)',
                        color: 'var(--chip-sky-text)',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {tx(lang, 'ดื่มทันที', 'Drink')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* SKILL TREE TAB (16-Node Arcane Skill Tree + 32-Node Neutral Magic Tree) */}
      {subTab === 'talents' && (
        <SkillTreePanel
          state={state}
          lang={lang}
          onUpgradeTalent={onUpgradeTalent}
          onResetTalents={onResetTalents}
          onToggleArcaneKeystone={onToggleArcaneKeystone}
          onUpgradeNeutralNode={onUpgradeNeutralNode}
          onToggleNeutralKeystone={onToggleNeutralKeystone}
          onResetNeutralTree={onResetNeutralTree}
          onSelectSpellSlot={onSelectSpellSlot}
          onToggleSupportSlot={onToggleSupportSlot}
          onCycleSpellGambit={onCycleSpellGambit}
          timerRunning={timerRunning}
        />
      )}
    </div>
  );
};
