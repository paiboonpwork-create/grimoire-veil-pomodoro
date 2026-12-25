import React, { useState } from 'react';
import { ARMORY_ITEMS, POTIONS, TALENTS } from '../data/gameData';
import { getClassDisplayInfo, getEquippedItems, isItemUnlocked } from '../engine/gameLogic';
import { localizeArmoryItem, localizePotion, localizeTalent, tx } from '../i18n/translations';
import type { AppLanguage, ArmoryItem, GameState, ItemSlot, PotionId, TalentId } from '../types/game';
import { Icon } from './Icon';

interface ArmoryViewProps {
  state: GameState;
  onEquipItem: (item: ArmoryItem) => void;
  onBuyItem: (item: ArmoryItem) => void;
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
  onBuyPotion,
  onDrinkInstantPotion,
  onUpgradeTalent,
}) => {
  const [subTab, setSubTab] = useState<'gear' | 'potions' | 'talents'>('gear');
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'all' | 'expedition'>('all');

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const equippedList = getEquippedItems(state);
  const hasFullSet = equippedList.length === 3;
  const totalXpBonus = Math.round((equippedList.reduce((acc, i) => acc + i.xpBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);
  const totalDmgBonus = Math.round((equippedList.reduce((acc, i) => acc + i.dmgBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);
  const totalShardBonus = Math.round((equippedList.reduce((acc, i) => acc + i.shardBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);

  const expeditionItemCount = ARMORY_ITEMS.filter((i) => i.source === 'expedition').length;
  const filteredItems =
    slotFilter === 'all'
      ? ARMORY_ITEMS
      : slotFilter === 'expedition'
        ? ARMORY_ITEMS.filter((i) => i.source === 'expedition')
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
            {tx(lang, `ARCANE TREASURY · ${ARMORY_ITEMS.length} ศาสตราเวทย์`, `ARCANE TREASURY · ${ARMORY_ITEMS.length} RELICS`)}
          </p>
          <h1 className="font-display page-title">{tx(lang, 'คลังศาสตราเวทย์', 'Arcane Armory')}</h1>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'var(--chip-sky-bg)',
              border: '1px solid var(--chip-sky-border)',
              fontSize: 12,
              fontWeight: 800,
              color: 'var(--chip-sky-text)',
            }}
          >
            <Icon name="gem" size={14} />
            <span className="tabular-nums">{state.shards} Shards</span>
          </div>
          {state.skillPoints > 0 && (
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
              ✦ {state.skillPoints} {tx(lang, 'Skill Points พร้อมใช้', 'Skill Points Ready')}
            </span>
          )}
        </div>
      </header>

      {/* Sub-Tabs */}
      <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <button
          id="armoryTabGear"
          onClick={() => setSubTab('gear')}
          className={`segmented-btn ${subTab === 'gear' ? 'active' : ''}`}
        >
          {tx(lang, `อุปกรณ์ (${ARMORY_ITEMS.length})`, `Gear (${ARMORY_ITEMS.length})`)}
        </button>
        <button
          id="armoryTabPotions"
          onClick={() => setSubTab('potions')}
          className={`segmented-btn ${subTab === 'potions' ? 'active' : ''}`}
        >
          {tx(lang, `ร้านปรุงยา (${POTIONS.length})`, `Potions (${POTIONS.length})`)}
        </button>
        <button
          id="armoryTabTalents"
          onClick={() => setSubTab('talents')}
          className={`segmented-btn ${subTab === 'talents' ? 'active' : ''}`}
        >
          {tx(lang, 'สกิลทรี', 'Talents')} {state.skillPoints > 0 ? `(${state.skillPoints})` : `(${TALENTS.length})`}
        </button>
      </div>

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
              <span>{tx(lang, `ดรอปเดินทาง (${expeditionItemCount})`, `Journey Drops (${expeditionItemCount})`)}</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredItems.map((item) => {
              const owned = state.ownedItems.includes(item.id) || (item.source === 'progression' && isItemUnlocked(item, state));
              const isEq = state.equippedSlots[item.slot] === item.id;
              const canBuy = item.source === 'shop' && !owned && state.shards >= (item.cost || 0);
              const slotLabel = getSlotLabel(item.slot);
              const itemLoc = localizeArmoryItem(item, lang);

              return (
                <div
                  key={item.id}
                  className={`surface-card ${isEq ? 'surface-card-gold' : ''}`}
                  style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <div
                    className={`surface-inset rarity-${item.rarity}`}
                    style={{ width: 46, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                  >
                    <Icon name={item.icon} size={22} />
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
                    </div>
                    <div className="font-display" style={{ fontSize: 18, fontWeight: 700, marginTop: 2, lineHeight: 1.15 }}>
                      {itemLoc.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 700, marginTop: 3 }}>✦ {itemLoc.bonusText}</div>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {isEq ? (
                      <span
                        style={{
                          padding: '6px 10px',
                          borderRadius: 9,
                          background: 'var(--chip-gold-bg)',
                          border: '1px solid var(--chip-gold-border)',
                          color: 'var(--chip-gold-text)',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {tx(lang, 'สวมใส่อยู่', 'Equipped')}
                      </span>
                    ) : owned ? (
                      <button
                        onClick={() => onEquipItem(item)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9,
                          background: 'var(--btn-equip-bg)',
                          color: 'var(--btn-equip-text)',
                          fontSize: 11,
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
                          fontSize: 10.5,
                          color: item.source === 'expedition' ? 'var(--text-emerald-accent)' : 'var(--text-muted)',
                          fontWeight: 700,
                        }}
                      >
                        <Icon name={item.source === 'expedition' ? 'compass' : 'lock'} size={12} />
                        {itemLoc.unlockLabel}
                      </span>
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
