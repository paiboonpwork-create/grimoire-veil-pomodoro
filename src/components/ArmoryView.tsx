import React, { useState } from 'react';
import {
  getEnhanceCost,
  getEnhancementMultiplier,
  getVillageBonuses,
  MAX_ENHANCEMENT_LEVEL,
  PETS_CATALOG,
} from '../data/expansionData';
import { ARMORY_ITEMS, POTIONS, TALENTS } from '../data/gameData';
import { getClassDisplayInfo, getEquippedItems, isItemUnlocked } from '../engine/gameLogic';
import { localizeArmoryItem, localizePotion, localizeTalent, tx } from '../i18n/translations';
import type { AppLanguage, ArmoryItem, GameState, ItemSlot, PetId, PotionId, TalentId } from '../types/game';
import { PetsPanel } from './ExpansionPanels';
import { Icon } from './Icon';

interface ArmoryViewProps {
  state: GameState;
  onEquipItem: (item: ArmoryItem) => void;
  onBuyItem: (item: ArmoryItem) => void;
  onEnhanceItem: (item: ArmoryItem) => void;
  onUnlockOrEquipPet: (petId: PetId) => void;
  onBuyPotion: (id: PotionId) => void;
  onDrinkInstantPotion: (id: PotionId) => void;
  onUpgradeTalent: (id: TalentId) => void;
}

const SLOT_META: { id: ItemSlot; thLabel: string; enLabel: string; icon: string }[] = [
  { id: 'weapon', thLabel: 'คัมภีร์ / คทา', enLabel: 'Tome / Staff', icon: 'wand-2' },
  { id: 'armor', thLabel: 'ชุด / ผ้าคลุม', enLabel: 'Robe / Mantle', icon: 'shield' },
  { id: 'relic', thLabel: 'เครื่องราง', enLabel: 'Relic', icon: 'gem' },
];

export const ArmoryView: React.FC<ArmoryViewProps> = ({
  state,
  onEquipItem,
  onBuyItem,
  onEnhanceItem,
  onUnlockOrEquipPet,
  onBuyPotion,
  onDrinkInstantPotion,
  onUpgradeTalent,
}) => {
  const [subTab, setSubTab] = useState<'gear' | 'pets' | 'potions' | 'talents'>('gear');
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'all' | 'expedition' | 'daily_dungeon'>('all');

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const equippedList = getEquippedItems(state);
  const hasFullSet = equippedList.length === 3;
  const enhMap = state.itemEnhancements || {};
  const forgeDiscount = getVillageBonuses(state.villageLevels).forgeDiscount;

  const totalXpBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.xpBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0)) *
      100
  );
  const totalDmgBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.dmgBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0)) *
      100
  );
  const totalShardBonus = Math.round(
    (equippedList.reduce((acc, i) => acc + i.shardBonus * getEnhancementMultiplier(enhMap[i.id] || 0), 0) +
      (hasFullSet ? 0.1 : 0)) *
      100
  );

  const expeditionItemCount = ARMORY_ITEMS.filter((i) => i.source === 'expedition').length;
  const dailyDungeonItemCount = ARMORY_ITEMS.filter((i) => i.source === 'daily_dungeon').length;
  const filteredItems =
    slotFilter === 'all'
      ? ARMORY_ITEMS
      : slotFilter === 'expedition'
        ? ARMORY_ITEMS.filter((i) => i.source === 'expedition')
        : slotFilter === 'daily_dungeon'
          ? ARMORY_ITEMS.filter((i) => i.source === 'daily_dungeon')
          : ARMORY_ITEMS.filter((i) => i.slot === slotFilter);

  const getSlotLabel = (slotId: ItemSlot) => {
    const found = SLOT_META.find((s) => s.id === slotId);
    if (!found) return '';
    return lang === 'en' ? found.enLabel : found.thLabel;
  };

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <p className="eyebrow">
            {tx(lang, `ARCANE TREASURY · ${ARMORY_ITEMS.length} ศาสตรา & ช่างตีเหล็ก`, `ARCANE TREASURY · ${ARMORY_ITEMS.length} RELICS & FORGE`)}
          </p>
          <h1 className="font-display page-title">{tx(lang, 'คลังศาสตราเวทย์', 'Arcane Armory')}</h1>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'var(--chip-sky-bg)',
                border: '1px solid var(--chip-sky-border)',
                fontSize: 11.5,
                fontWeight: 800,
                color: 'var(--chip-sky-text)',
              }}
            >
              <Icon name="gem" size={13} />
              <span className="tabular-nums">{state.shards}</span>
            </div>
            <div
              title={tx(lang, 'หินรูนสำหรับตีบวกอุปกรณ์ (+1 ถึง +10)', 'Rune Stones for Blacksmith Enhancement (+1 to +10)')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 9px',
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
          {state.skillPoints > 0 && (
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
              ✦ {state.skillPoints} {tx(lang, 'Skill Points พร้อมใช้', 'Skill Points Ready')}
            </span>
          )}
        </div>
      </header>

      {/* Sub-Tabs (4 Tabs: Gear & Forge, Pets, Potions, Talents) */}
      <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <button
          id="armoryTabGear"
          onClick={() => setSubTab('gear')}
          className={`segmented-btn ${subTab === 'gear' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 4px' }}
        >
          {tx(lang, `อุปกรณ์ (${ARMORY_ITEMS.length})`, `Gear (${ARMORY_ITEMS.length})`)}
        </button>
        <button
          id="armoryTabPets"
          onClick={() => setSubTab('pets')}
          className={`segmented-btn ${subTab === 'pets' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 4px' }}
        >
          {tx(lang, `สัตว์เลี้ยง (${PETS_CATALOG.length})`, `Pets (${PETS_CATALOG.length})`)}
        </button>
        <button
          id="armoryTabPotions"
          onClick={() => setSubTab('potions')}
          className={`segmented-btn ${subTab === 'potions' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 4px' }}
        >
          {tx(lang, `ยา (${POTIONS.length})`, `Potions`)}
        </button>
        <button
          id="armoryTabTalents"
          onClick={() => setSubTab('talents')}
          className={`segmented-btn ${subTab === 'talents' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 4px' }}
        >
          {tx(lang, 'สกิล', 'Talents')} {state.skillPoints > 0 ? `(${state.skillPoints})` : ''}
        </button>
      </div>

      {/* PETS TAB */}
      {subTab === 'pets' && (
        <PetsPanel state={state} lang={lang} onUnlockOrEquipPet={onUnlockOrEquipPet} />
      )}

      {/* GEAR TAB */}
      {subTab === 'gear' && (
        <>
          <section className={`surface-card ${hasFullSet ? 'surface-card-gold' : ''}`} style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={cls.image}
                alt={cls.name}
                style={{ width: 58, height: 58, borderRadius: 14, objectFit: 'cover', border: '2px solid var(--border-gold)' }}
              />
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  {tx(lang, 'โบนัสรวมจากอุปกรณ์ที่สวมใส่', 'TOTAL EQUIPPED GEAR BONUS')}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4, fontSize: 12, fontWeight: 800 }}>
                  <span style={{ color: 'var(--text-gold-accent)' }}>+{totalXpBonus}% XP</span>
                  <span style={{ color: 'var(--text-crimson-accent)' }}>+{totalDmgBonus}% {tx(lang, 'ดาเมจ', 'DMG')}</span>
                  <span style={{ color: 'var(--text-sky-accent)' }}>+{totalShardBonus}% Shards</span>
                </div>
                <div style={{ fontSize: 10, marginTop: 4, fontWeight: 700, color: hasFullSet ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
                  {hasFullSet
                    ? tx(lang, '✦ โบนัสเซตครบ 3 ช่องทำงาน! (+10% XP, ดาเมจ, Shards)', '✦ Full 3-Slot Set Bonus Active! (+10% XP, DMG, Shards)')
                    : tx(lang, `สวมใส่ครบ 3 ช่อง (${equippedList.length}/3) เพื่อปลดล็อกโบนัสเซต +10% ทุกค่า`, `Equip all 3 slots (${equippedList.length}/3) to unlock +10% Set Bonus`)}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {SLOT_META.map((slot) => {
                const eqId = state.equippedSlots[slot.id];
                const eqItem = ARMORY_ITEMS.find((i) => i.id === eqId) || null;
                const eqLoc = eqItem ? localizeArmoryItem(eqItem, lang) : null;
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSlotFilter(slotFilter === slot.id ? 'all' : slot.id)}
                    className="surface-inset"
                    style={{
                      minWidth: 0,
                      padding: '10px 8px',
                      textAlign: 'center',
                      background: slotFilter === slot.id ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      borderColor: slotFilter === slot.id ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', color: eqItem ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                      <Icon name={eqItem ? eqItem.icon : slot.icon} size={18} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 5, fontWeight: 600 }}>
                      {lang === 'en' ? slot.enLabel : slot.thLabel}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        marginTop: 2,
                        color: eqItem ? 'var(--text-main)' : 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {eqLoc ? eqLoc.name : tx(lang, 'ว่าง', 'Empty')}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              onClick={() => setSlotFilter('all')}
              className="btn-subtle"
              style={{
                padding: '6px 11px',
                fontSize: 11,
                background: slotFilter === 'all' ? 'var(--chip-gold-bg)' : undefined,
                borderColor: slotFilter === 'all' ? 'var(--chip-gold-border)' : undefined,
                color: slotFilter === 'all' ? 'var(--chip-gold-text)' : undefined,
              }}
            >
              {tx(lang, `ทั้งหมด (${ARMORY_ITEMS.length})`, `All (${ARMORY_ITEMS.length})`)}
            </button>
            {SLOT_META.map((s) => (
              <button
                key={s.id}
                onClick={() => setSlotFilter(s.id)}
                className="btn-subtle"
                style={{
                  padding: '6px 11px',
                  fontSize: 11,
                  background: slotFilter === s.id ? 'var(--chip-gold-bg)' : undefined,
                  borderColor: slotFilter === s.id ? 'var(--chip-gold-border)' : undefined,
                  color: slotFilter === s.id ? 'var(--chip-gold-text)' : undefined,
                }}
              >
                {lang === 'en' ? s.enLabel : s.thLabel}
              </button>
            ))}
            <button
              onClick={() => setSlotFilter('expedition')}
              className="btn-subtle"
              style={{
                padding: '6px 11px',
                fontSize: 11,
                background: slotFilter === 'expedition' ? 'var(--chip-emerald-bg)' : undefined,
                borderColor: slotFilter === 'expedition' ? 'var(--chip-emerald-border)' : undefined,
                color: slotFilter === 'expedition' ? 'var(--chip-emerald-text)' : undefined,
              }}
            >
              <Icon name="compass" size={12} />
              <span>{tx(lang, `ดรอปเดินทาง (${expeditionItemCount})`, `Journey (${expeditionItemCount})`)}</span>
            </button>
            <button
              onClick={() => setSlotFilter('daily_dungeon')}
              className="btn-subtle"
              style={{
                padding: '6px 11px',
                fontSize: 11,
                background: slotFilter === 'daily_dungeon' ? 'rgba(168, 85, 247, 0.18)' : undefined,
                borderColor: slotFilter === 'daily_dungeon' ? 'rgba(168, 85, 247, 0.45)' : undefined,
                color: slotFilter === 'daily_dungeon' ? '#c084fc' : undefined,
              }}
            >
              <span>🏰 {tx(lang, `ดันเจี้ยน (${dailyDungeonItemCount})`, `Dungeon (${dailyDungeonItemCount})`)}</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredItems.map((item) => {
              const owned = state.ownedItems.includes(item.id) || (item.source === 'progression' && isItemUnlocked(item, state));
              const isEq = state.equippedSlots[item.slot] === item.id;
              const canBuy = item.source === 'shop' && !owned && state.shards >= (item.cost || 0);
              const slotLabel = getSlotLabel(item.slot);
              const itemLoc = localizeArmoryItem(item, lang);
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
                  style={{ padding: 13, display: 'flex', alignItems: 'center', gap: 11 }}
                >
                  <div
                    className={`surface-inset rarity-${item.rarity}`}
                    style={{
                      width: 46,
                      height: 46,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      position: 'relative',
                      boxShadow: plusLv >= 5 ? `0 0 12px ${plusColor}55` : undefined,
                    }}
                  >
                    <Icon name={item.icon} size={22} />
                    {plusLv > 0 && (
                      <span
                        className="tabular-nums"
                        style={{
                          position: 'absolute',
                          bottom: -4,
                          right: -4,
                          fontSize: 9,
                          fontWeight: 900,
                          padding: '0 4px',
                          borderRadius: 6,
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span className={`rarity-${item.rarity}`} style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em' }}>
                        {item.rarity}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>· {slotLabel}</span>
                      {item.source === 'expedition' && (
                        <span
                          style={{
                            fontSize: 9,
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: 'var(--chip-emerald-bg)',
                            border: '1px solid var(--chip-emerald-border)',
                            color: 'var(--chip-emerald-text)',
                          }}
                        >
                          {tx(lang, 'ดรอปเดินทาง', 'Journey')}
                        </span>
                      )}
                      {item.source === 'daily_dungeon' && (
                        <span
                          style={{
                            fontSize: 9,
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: 'rgba(168, 85, 247, 0.18)',
                            border: '1px solid rgba(168, 85, 247, 0.4)',
                            color: '#c084fc',
                          }}
                        >
                          🏰 Daily
                        </span>
                      )}
                    </div>
                    <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, lineHeight: 1.15 }}>
                      {itemLoc.name}
                      {plusLv > 0 && <span style={{ color: plusColor, marginLeft: 5 }}>+{plusLv}</span>}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 700, marginTop: 3 }}>
                      ✦ {itemLoc.bonusText}
                      {plusLv > 0 && (
                        <span style={{ color: plusColor, marginLeft: 5 }}>
                          (×{getEnhancementMultiplier(plusLv).toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                    {isEq ? (
                      <span
                        style={{
                          padding: '5px 10px',
                          borderRadius: 9,
                          background: 'var(--chip-gold-bg)',
                          border: '1px solid var(--chip-gold-border)',
                          color: 'var(--chip-gold-text)',
                          fontSize: 10.5,
                          fontWeight: 700,
                        }}
                      >
                        {tx(lang, 'สวมใส่อยู่', 'Equipped')}
                      </span>
                    ) : owned ? (
                      <button
                        onClick={() => onEquipItem(item)}
                        style={{
                          padding: '5px 12px',
                          borderRadius: 9,
                          background: 'var(--btn-equip-bg)',
                          color: 'var(--btn-equip-text)',
                          fontSize: 10.5,
                          fontWeight: 700,
                        }}
                      >
                        {tx(lang, 'สวมใส่', 'Equip')}
                      </button>
                    ) : item.source === 'shop' ? (
                      <button
                        disabled={!canBuy}
                        onClick={() => onBuyItem(item)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: 9,
                          background: canBuy ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                          color: canBuy ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {item.cost} Shards
                      </button>
                    ) : (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 10,
                          color:
                            item.source === 'daily_dungeon'
                              ? '#c084fc'
                              : item.source === 'expedition'
                                ? 'var(--text-emerald-accent)'
                                : 'var(--text-muted)',
                          fontWeight: 700,
                        }}
                      >
                        <Icon name={item.source === 'expedition' ? 'compass' : 'lock'} size={12} />
                        {itemLoc.unlockLabel}
                      </span>
                    )}

                    {/* Blacksmith Enhancement (+1 -> +10) for owned items */}
                    {owned && (
                      <button
                        disabled={!canEnhance}
                        onClick={() => onEnhanceItem(item)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: 8,
                          fontSize: 9.5,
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
                          ? '★ MAX +10'
                          : `⚒️ +${plusLv + 1} (${enhCost.shards}✦ ${enhCost.runeStones}🪨)`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* POTIONS TAB */}
      {subTab === 'potions' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
            {tx(
              lang,
              'ซื้อน้ำยาบัฟด้วย Veil Shards เพื่อเตรียมใช้ก่อนเริ่มรอบโฟกัส หรือดื่มน้ำทิพย์ฟื้น Mana ทันที',
              'Craft potions with Veil Shards to arm before a focus session, or drink Mana Wellspring anytime.'
            )}
          </p>
          {POTIONS.map((pot) => {
            const count = state.potions[pot.id] || 0;
            const canBuy = state.shards >= pot.cost;
            const potLoc = localizePotion(pot, lang);
            return (
              <div key={pot.id} className="surface-card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  className="surface-inset"
                  style={{ width: 46, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', color: pot.accent, flexShrink: 0 }}
                >
                  <Icon name={pot.icon} size={22} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{potLoc.name}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>x{count}</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.45 }}>{potLoc.desc}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                  <button
                    disabled={!canBuy}
                    onClick={() => onBuyPotion(pot.id)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: 9,
                      background: canBuy ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                      color: canBuy ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {tx(lang, `ซื้อ ${pot.cost} Shards`, `Buy ${pot.cost}`)}
                  </button>
                  {pot.instant && count > 0 && (
                    <button
                      onClick={() => onDrinkInstantPotion(pot.id)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 9,
                        background: 'var(--chip-sky-bg)',
                        border: '1px solid var(--chip-sky-border)',
                        color: 'var(--chip-sky-text)',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {tx(lang, 'ดื่มเลย (+50 MP)', 'Drink (+50 MP)')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* TALENTS TAB */}
      {subTab === 'talents' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="surface-card surface-card-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 800 }}>
                {tx(lang, 'ARCANE SKILL TREE · 6 สายอัปเกรด', 'ARCANE SKILL TREE · 6 TALENTS')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                {tx(
                  lang,
                  'รับ +1 Skill Point ทุกครั้งที่เลื่อนเลเวล อัปเกรดติดตัวถาวรทุกสายอาชีพ',
                  'Earn +1 Skill Point every level up. Upgrades apply permanently across all 20 classes.'
                )}
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-gold-accent)', paddingLeft: 10 }}>
              {state.skillPoints} SP
            </div>
          </div>

          {TALENTS.map((t) => {
            const rank = state.talents[t.id] || 0;
            const maxed = rank >= t.maxRank;
            const canUp = state.skillPoints > 0 && !maxed;
            const talLoc = localizeTalent(t, lang);
            return (
              <div key={t.id} className="surface-card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  className="surface-inset"
                  style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-gold-accent)', flexShrink: 0 }}
                >
                  <Icon name={t.icon} size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{talLoc.name}</span>
                    <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                      Lv.{rank}/{t.maxRank}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{talLoc.desc}</div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 7 }}>
                    {Array.from({ length: t.maxRank }).map((_, idx) => (
                      <span
                        key={idx}
                        style={{
                          flex: 1,
                          height: 5,
                          borderRadius: 99,
                          background: idx < rank ? 'var(--gold)' : 'var(--track-bg)',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <button
                  disabled={!canUp}
                  onClick={() => onUpgradeTalent(t.id)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 9,
                    background: maxed ? 'var(--chip-emerald-bg)' : canUp ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                    color: maxed ? 'var(--chip-emerald-text)' : canUp ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {maxed ? 'MAX' : tx(lang, 'อัปเกรด (1 SP)', 'Upgrade (1 SP)')}
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
