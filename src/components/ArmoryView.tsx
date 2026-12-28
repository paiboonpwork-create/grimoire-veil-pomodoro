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
import { Icon } from './Icon';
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
          {/* Compact Equipped Loadout Card */}
          <section className={`surface-card ${hasFullSet ? 'surface-card-gold' : ''}`} style={{ padding: '11px 12px', display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={cls.image}
                alt={cls.name}
                style={{ width: 42, height: 42, borderRadius: 11, objectFit: 'cover', border: '1.5px solid var(--border-gold)', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11.5, fontWeight: 800 }}>
                  <span style={{ color: 'var(--text-gold-accent)' }}>+{totalXpBonus}% XP</span>
                  <span style={{ color: 'var(--text-crimson-accent)' }}>+{totalDmgBonus}% {tx(lang, 'ดาเมจ', 'DMG')}</span>
                  <span style={{ color: 'var(--text-sky-accent)' }}>+{totalShardBonus}% Shards</span>
                </div>
                <div style={{ fontSize: 10, marginTop: 2, fontWeight: 600, color: hasFullSet ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
                  {hasFullSet
                    ? tx(lang, '✦ เซตครบ 3 ช่องทำงาน (+10% ทุกค่า)', '✦ Full 3-Slot Set Active (+10% All)')
                    : tx(lang, `ใส่ครบ 3 ช่อง (${equippedList.length}/3) รับโบนัสเซต +10%`, `Equip 3 slots (${equippedList.length}/3) for +10% Set Bonus`)}
                </div>
                {activeThemedSet && (
                  <div
                    style={{
                      marginTop: 4,
                      padding: '3px 7px',
                      borderRadius: 8,
                      fontSize: 9.5,
                      fontWeight: 800,
                      background: `${activeThemedSet.accent}22`,
                      border: `1px solid ${activeThemedSet.accent}66`,
                      color: activeThemedSet.accent,
                      display: 'inline-block',
                    }}
                  >
                    👑 {lang === 'en' ? activeThemedSet.enName : activeThemedSet.thName}:{' '}
                    {lang === 'en' ? activeThemedSet.enBonus : activeThemedSet.thBonus}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
              {SLOT_META.map((slot) => {
                const eqId = state.equippedSlots[slot.id];
                const eqItem = ARMORY_ITEMS.find((i) => i.id === eqId) || null;
                const eqLoc = eqItem ? localizeArmoryItem(eqItem, lang) : null;
                const eqPlus = eqItem ? enhMap[eqItem.id] || 0 : 0;
                const active = slotFilter === slot.id;
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSlotFilter(active ? 'all' : slot.id)}
                    className="surface-inset"
                    style={{
                      minWidth: 0,
                      padding: '7px 6px',
                      textAlign: 'center',
                      background: active ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      borderColor: active ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: eqItem ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                      <Icon name={eqItem ? eqItem.icon : slot.icon} size={14} />
                      <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                        {lang === 'en' ? slot.shortEn : slot.shortTh}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        marginTop: 2,
                        color: eqItem ? 'var(--text-main)' : 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {eqLoc ? `${eqLoc.name}${eqPlus > 0 ? ` +${eqPlus}` : ''}` : tx(lang, 'ว่าง', 'Empty')}
                    </div>
                  </button>
                );
              })}
            </div>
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

          {/* Compact Item List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {filteredItems.length === 0 ? (
              <div className="surface-card" style={{ padding: 18, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                {tx(lang, 'ไม่มีอุปกรณ์ในหมวดตัวกรองนี้', 'No gear matches the selected filter.')}
              </div>
            ) : (
              filteredItems.map((item) => {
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
                      padding: '9px 11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      opacity: owned || canBuy ? 1 : 0.78,
                    }}
                  >
                    <div
                      className={`surface-inset rarity-${item.rarity}`}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 11,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        position: 'relative',
                        boxShadow: plusLv >= 5 ? `0 0 10px ${plusColor}55` : undefined,
                      }}
                    >
                      <Icon name={item.icon} size={19} />
                      {plusLv > 0 && (
                        <span
                          className="tabular-nums"
                          style={{
                            position: 'absolute',
                            bottom: -4,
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                        <span className="font-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.15 }}>
                          {itemLoc.name}
                        </span>
                        <span className={`rarity-${item.rarity}`} style={{ fontSize: 9, fontWeight: 800 }}>
                          {item.rarity}
                        </span>
                        <span style={{ fontSize: 9.5, color: 'var(--text-muted)', fontWeight: 600 }}>· {slotLabel}</span>
                        {item.source === 'expedition' && (
                          <span
                            style={{
                              fontSize: 8.5,
                              fontWeight: 800,
                              padding: '0 5px',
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
                              fontSize: 8.5,
                              fontWeight: 800,
                              padding: '0 5px',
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
                              fontSize: 8.5,
                              fontWeight: 800,
                              padding: '0 5px',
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
                              fontSize: 8.5,
                              fontWeight: 800,
                              padding: '0 5px',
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
                              fontSize: 8.5,
                              fontWeight: 800,
                              padding: '0 5px',
                              borderRadius: 999,
                              background: `${itemSetDef.accent}22`,
                              color: itemSetDef.accent,
                              border: `1px solid ${itemSetDef.accent}55`,
                            }}
                          >
                            👑 {lang === 'en' ? itemSetDef.enName : itemSetDef.thName}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-gold-accent)', fontWeight: 700, marginTop: 2 }}>
                        ✦ {itemLoc.bonusText}
                        {plusLv > 0 && (
                          <span style={{ color: plusColor, marginLeft: 4 }}>
                            (×{getEnhancementMultiplier(plusLv).toFixed(2)})
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      {isEq ? (
                        <span
                          style={{
                            padding: '4px 8px',
                            borderRadius: 8,
                            background: 'var(--chip-gold-bg)',
                            border: '1px solid var(--chip-gold-border)',
                            color: 'var(--chip-gold-text)',
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          {tx(lang, 'ใส่อยู่', 'Equipped')}
                        </span>
                      ) : owned ? (
                        <button
                          onClick={() => onEquipItem(item)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 8,
                            background: 'var(--btn-equip-bg)',
                            color: 'var(--btn-equip-text)',
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          {tx(lang, 'สวมใส่', 'Equip')}
                        </button>
                      ) : item.source === 'shop' ? (
                        shopLevelLocked ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                              padding: '4px 8px',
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
                              padding: '5px 9px',
                              borderRadius: 8,
                              background: canBuy ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                              color: canBuy ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                              fontSize: 10.5,
                              fontWeight: 700,
                            }}
                          >
                            {item.cost} ✦
                          </button>
                        )
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                            fontSize: 9.5,
                            color:
                              item.source === 'daily_dungeon'
                                ? '#c084fc'
                                : item.source === 'expedition'
                                  ? 'var(--text-emerald-accent)'
                                  : 'var(--text-muted)',
                            fontWeight: 700,
                          }}
                        >
                          <Icon name={item.source === 'expedition' ? 'compass' : 'lock'} size={11} />
                          {itemLoc.unlockLabel}
                        </span>
                      )}

                      {owned && (
                        <button
                          disabled={!canEnhance}
                          onClick={() => onEnhanceItem(item)}
                          style={{
                            padding: '3px 7px',
                            borderRadius: 7,
                            fontSize: 9,
                            fontWeight: 800,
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
                            ? '★ MAX'
                            : `⚒️ +${plusLv + 1} (${enhCost.shards}✦ ${enhCost.runeStones}🪨)`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* POTIONS TAB */}
      {subTab === 'potions' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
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

      {/* SKILL TREE TAB (16-Node Visual Arcane Skill Tree + 6 Exotic Skills) */}
      {subTab === 'talents' && (
        <SkillTreePanel
          state={state}
          lang={lang}
          onUpgradeTalent={onUpgradeTalent}
          onResetTalents={onResetTalents}
        />
      )}
    </div>
  );
};
