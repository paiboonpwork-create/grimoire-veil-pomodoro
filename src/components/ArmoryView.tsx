import React, { useState } from 'react';
import { ARMORY_ITEMS, POTIONS, TALENTS } from '../data/gameData';
import { getEquippedItems, getMageClass, isItemUnlocked } from '../engine/gameLogic';
import type { ArmoryItem, GameState, ItemSlot, PotionId, TalentId } from '../types/game';
import { Icon } from './Icon';

interface ArmoryViewProps {
  state: GameState;
  onEquipItem: (item: ArmoryItem) => void;
  onBuyItem: (item: ArmoryItem) => void;
  onBuyPotion: (id: PotionId) => void;
  onDrinkInstantPotion: (id: PotionId) => void;
  onUpgradeTalent: (id: TalentId) => void;
}

const SLOT_META: { id: ItemSlot; label: string; icon: string }[] = [
  { id: 'weapon', label: 'คัมภีร์ / คทา', icon: 'wand-2' },
  { id: 'armor', label: 'ชุด / ผ้าคลุม', icon: 'shield' },
  { id: 'relic', label: 'เครื่องราง', icon: 'gem' },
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
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'all'>('all');

  const cls = getMageClass(state.classId);
  const equippedList = getEquippedItems(state);
  const hasFullSet = equippedList.length === 3;
  const totalXpBonus = Math.round((equippedList.reduce((acc, i) => acc + i.xpBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);
  const totalDmgBonus = Math.round((equippedList.reduce((acc, i) => acc + i.dmgBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);
  const totalShardBonus = Math.round((equippedList.reduce((acc, i) => acc + i.shardBonus, 0) + (hasFullSet ? 0.1 : 0)) * 100);

  const filteredItems =
    slotFilter === 'all' ? ARMORY_ITEMS : ARMORY_ITEMS.filter((i) => i.slot === slotFilter);

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <p className="eyebrow">ARCANE TREASURY · 18 ศาสตราเวทย์</p>
          <h1 className="font-display page-title">คลังศาสตราเวทย์</h1>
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
              ✦ {state.skillPoints} Skill Points พร้อมใช้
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
          อุปกรณ์ ({ARMORY_ITEMS.length})
        </button>
        <button
          id="armoryTabPotions"
          onClick={() => setSubTab('potions')}
          className={`segmented-btn ${subTab === 'potions' ? 'active' : ''}`}
        >
          ร้านปรุงยา ({POTIONS.length})
        </button>
        <button
          id="armoryTabTalents"
          onClick={() => setSubTab('talents')}
          className={`segmented-btn ${subTab === 'talents' ? 'active' : ''}`}
        >
          สกิลทรี {state.skillPoints > 0 ? `(${state.skillPoints})` : `(${TALENTS.length})`}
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
                  โบนัสรวมจากอุปกรณ์ที่สวมใส่
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4, fontSize: 12, fontWeight: 800 }}>
                  <span style={{ color: 'var(--text-gold-accent)' }}>+{totalXpBonus}% XP</span>
                  <span style={{ color: 'var(--text-crimson-accent)' }}>+{totalDmgBonus}% ดาเมจ</span>
                  <span style={{ color: 'var(--text-sky-accent)' }}>+{totalShardBonus}% Shards</span>
                </div>
                <div style={{ fontSize: 10, marginTop: 4, fontWeight: 700, color: hasFullSet ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
                  {hasFullSet
                    ? '✦ โบนัสเซตครบ 3 ช่องทำงาน! (+10% XP, ดาเมจ, Shards)'
                    : `สวมใส่ครบ 3 ช่อง (${equippedList.length}/3) เพื่อปลดล็อกโบนัสเซต +10% ทุกค่า`}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {SLOT_META.map((slot) => {
                const eqId = state.equippedSlots[slot.id];
                const eqItem = ARMORY_ITEMS.find((i) => i.id === eqId) || null;
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSlotFilter(slotFilter === slot.id ? 'all' : slot.id)}
                    className="surface-inset"
                    style={{
                      padding: '10px 8px',
                      textAlign: 'center',
                      background: slotFilter === slot.id ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      borderColor: slotFilter === slot.id ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', color: eqItem ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                      <Icon name={eqItem ? eqItem.icon : slot.icon} size={18} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 5, fontWeight: 600 }}>{slot.label}</div>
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
                      {eqItem ? eqItem.thName : 'ว่าง'}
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
              ทั้งหมด ({ARMORY_ITEMS.length})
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
                {s.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredItems.map((item) => {
              const owned = state.ownedItems.includes(item.id) || (item.source === 'progression' && isItemUnlocked(item, state));
              const isEq = state.equippedSlots[item.slot] === item.id;
              const canBuy = item.source === 'shop' && !owned && state.shards >= (item.cost || 0);
              const slotLabel = SLOT_META.find((s) => s.id === item.slot)?.label || '';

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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className={`rarity-${item.rarity}`} style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em' }}>
                        {item.rarity}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>· {slotLabel}</span>
                    </div>
                    <div className="font-display" style={{ fontSize: 18, fontWeight: 700, marginTop: 2, lineHeight: 1.15 }}>
                      {item.thName}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 700, marginTop: 3 }}>✦ {item.bonusText}</div>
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
                        สวมใส่อยู่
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
                        สวมใส่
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
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                        <Icon name="lock" size={12} />
                        {item.unlockLabel}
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
            ซื้อน้ำยาบัฟด้วย Veil Shards เพื่อเตรียมใช้ก่อนเริ่มรอบโฟกัส หรือดื่มน้ำทิพย์ฟื้น Mana ทันที
          </p>
          {POTIONS.map((pot) => {
            const count = state.potions[pot.id] || 0;
            const canBuy = state.shards >= pot.cost;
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
                    <span className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{pot.thName}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>x{count}</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.45 }}>{pot.desc}</div>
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
                    ซื้อ {pot.cost} Shards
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
                      ดื่มเลย (+50 MP)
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
              <div style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 800 }}>ARCANE SKILL TREE · 6 สายอัปเกรด</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                รับ +1 Skill Point ทุกครั้งที่เลื่อนเลเวล อัปเกรดติดตัวถาวรทุกสายอาชีพ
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
                    <span className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{t.thName}</span>
                    <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                      Lv.{rank}/{t.maxRank}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{t.desc}</div>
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
                  {maxed ? 'MAX' : 'อัปเกรด (1 SP)'}
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
