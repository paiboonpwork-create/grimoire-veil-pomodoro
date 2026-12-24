import React, { useState } from 'react';
import { MAGE_CLASSES } from '../data/gameData';
import { getTierMeta } from '../engine/gameLogic';
import type { ClassEvolutionStage, MageClass, MageClassId, SessionResultSummary, TimerMode } from '../types/game';
import { Icon } from './Icon';

interface ClassModalProps {
  open: boolean;
  allowClose: boolean;
  initialHeroName: string;
  initialClassId: MageClassId;
  onClose: () => void;
  onConfirm: (classId: MageClassId, heroName?: string) => void;
}

type ClassFilterId = 'all' | 'damage' | 'xp' | 'shards' | 'utility';

const CLASS_FILTER_GROUPS: Record<Exclude<ClassFilterId, 'all'>, MageClassId[]> = {
  damage: ['pyromancer', 'voidweaver', 'stormcaller', 'bloodmage', 'geomancer', 'spellblade', 'dragonmage'],
  xp: ['chronomancer', 'cryomancer', 'paladin_sage', 'astromancer', 'druid', 'arcanebard'],
  shards: ['runesmith', 'alchemist', 'illusionist', 'necromancer', 'artificer'],
  utility: ['summoner', 'hydromancer', 'astromancer', 'druid', 'arcanebard'],
};

export const ClassModal: React.FC<ClassModalProps> = ({
  open,
  allowClose,
  initialHeroName,
  initialClassId,
  onClose,
  onConfirm,
}) => {
  const [selectedId, setSelectedId] = useState<MageClassId>(initialClassId);
  const [heroName, setHeroName] = useState(initialHeroName);
  const [filter, setFilter] = useState<ClassFilterId>('all');

  if (!open) return null;

  const visibleClasses =
    filter === 'all' ? MAGE_CLASSES : MAGE_CLASSES.filter((c) => CLASS_FILTER_GROUPS[filter].includes(c.id));

  return (
    <div className="modal-backdrop">
      <div className="surface-card surface-card-gold modal-panel">
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--divider-color)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <p className="eyebrow">ARCANE ACADEMY · 20 สายจอมเวทย์ (60 ขั้นอาชีพ)</p>
              <h2 className="font-display" style={{ fontSize: 25, fontWeight: 700, margin: '3px 0 0' }}>
                เลือกเส้นทางจอมเวทย์
              </h2>
            </div>
            {allowClose && (
              <button onClick={onClose} aria-label="ปิด" className="btn-subtle" style={{ padding: 6 }}>
                <Icon name="x" size={17} />
              </button>
            )}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '6px 0 0', lineHeight: 1.5 }}>
            ทุกสายมี <strong style={{ color: 'var(--text-gold-accent)' }}>3 ขั้นพัฒนาอาชีพ</strong> (Lv.1 → Lv.5 → Lv.10) พร้อม{' '}
            <strong style={{ color: 'var(--text-sky-accent)' }}>Active Spell</strong>,{' '}
            <strong style={{ color: 'var(--text-emerald-accent)' }}>Mastery Lv.3</strong> และ{' '}
            <strong style={{ color: 'var(--text-ult-accent)' }}>Ultimate Lv.5</strong>
          </p>

          {/* Playstyle filter pills for easy browsing of 20 classes */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 9 }}>
            {(
              [
                { id: 'all', label: `ทั้งหมด (${MAGE_CLASSES.length})` },
                { id: 'damage', label: 'สายตีแรง/คริ' },
                { id: 'xp', label: 'สายอัปเวล XP' },
                { id: 'shards', label: 'สายฟาร์ม Shards' },
                { id: 'utility', label: 'สาย MP/สมดุล' },
              ] as { id: ClassFilterId; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 700,
                    background: active ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                    border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    color: active ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {!allowClose && (
            <div style={{ marginTop: 12 }}>
              <label htmlFor="onboardingNameInput" className="eyebrow" style={{ display: 'block', marginBottom: 4, color: 'var(--text-secondary)' }}>
                นามแห่งจอมเวทย์
              </label>
              <input
                id="onboardingNameInput"
                type="text"
                maxLength={24}
                value={heroName}
                onChange={(e) => setHeroName(e.target.value)}
                placeholder="เช่น Dexter, นักปราชญ์แห่งหอคอย"
                className="text-input"
              />
            </div>
          )}
        </div>

        <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          {visibleClasses.map((c) => {
            const selected = c.id === selectedId;
            const [evo2, evo3] = c.evolutions;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  borderRadius: 15,
                  padding: 12,
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  background: selected ? 'var(--selected-row-bg)' : 'var(--card-item-bg)',
                  border: `1.5px solid ${selected ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                  boxShadow: selected ? '0 4px 14px rgba(217,119,6,0.14)' : 'none',
                }}
              >
                <img
                  src={c.image}
                  alt={c.name}
                  style={{ width: 62, height: 62, borderRadius: 13, objectFit: 'cover', flexShrink: 0, border: '1.5px solid var(--border-gold)' }}
                />
                <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span className="font-display" style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-main)' }}>{c.name}</span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontWeight: 700,
                        background: c.badgeBg,
                        color: 'var(--text-main)',
                        border: `1px solid ${c.accent}55`,
                        flexShrink: 0,
                      }}
                    >
                      {c.enName}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>{c.roleTag}</div>
                  {/* 3-Tier Class Evolution Path Preview */}
                  <div
                    style={{
                      marginTop: 2,
                      padding: '5px 8px',
                      borderRadius: 9,
                      background: 'var(--bg-inset)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: 10,
                      lineHeight: 1.45,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--text-gold-accent)' }}>สายพัฒนาอาชีพ:</strong>{' '}
                    Lv.5 <strong>{evo2.name}</strong> ({evo2.enName}) → Lv.10 <strong>{evo3.name}</strong> ({evo3.enName})
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: 2 }}>
                    <strong style={{ color: 'var(--text-main)' }}>Passive:</strong> {c.passiveDesc}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-sky-accent)', lineHeight: 1.4 }}>
                    <strong>Active ({c.activeSpell.manaCost} MP):</strong> {c.activeSpell.name} — {c.activeSpell.desc}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-ult-accent)', lineHeight: 1.4 }}>
                    <strong>Ultimate Lv.{c.ultimateSpell.unlockLevel} ({c.ultimateSpell.manaCost} MP):</strong> {c.ultimateSpell.name} — {c.ultimateSpell.desc}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-emerald-accent)', lineHeight: 1.4 }}>
                    <strong>{c.masteryName}:</strong> {c.masteryDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ padding: '12px 16px 14px', borderTop: '1px solid var(--divider-color)', background: 'var(--modal-footer-bg)' }}>
          <button
            id="confirmClassBtn"
            className="btn-gold"
            onClick={() => onConfirm(selectedId, !allowClose ? heroName.trim() : undefined)}
          >
            <Icon name="sparkles" size={16} />
            <span>{allowClose ? 'เปลี่ยนสายจอมเวทย์นี้' : 'เริ่มต้นการเดินทาง'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface EvolutionModalProps {
  info: {
    cls: MageClass;
    fromName: string;
    evolution: ClassEvolutionStage;
  } | null;
  onClose: () => void;
}

export const EvolutionModal: React.FC<EvolutionModalProps> = ({ info, onClose }) => {
  if (!info) return null;
  const { cls, fromName, evolution } = info;
  return (
    <div className="modal-backdrop">
      <div className="surface-card surface-card-gold" style={{ width: '100%', maxWidth: 390, padding: 22, textAlign: 'center' }}>
        <div
          style={{
            margin: '0 auto 12px',
            width: 68,
            height: 68,
            borderRadius: 18,
            overflow: 'hidden',
            border: `2.5px solid ${evolution.auraColor}`,
            boxShadow: `0 0 24px ${evolution.auraColor}66`,
          }}
        >
          <img src={cls.image} alt={evolution.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <p className="eyebrow" style={{ color: 'var(--text-gold-accent)' }}>
          CLASS ADVANCEMENT · {evolution.titleBadge}
        </p>

        <h3 className="font-display" style={{ fontSize: 27, fontWeight: 700, margin: '6px 0 0' }}>
          {evolution.name}
        </h3>
        <div style={{ fontSize: 12, fontWeight: 700, color: evolution.auraColor, marginTop: 2 }}>
          {evolution.enName}
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '10px 0 0', lineHeight: 1.5 }}>
          เลื่อนขั้นจาก <strong>{fromName}</strong> สำเร็จแล้ว! พลังเวทย์ประจำสายอาชีพของคุณถูกปลุกตื่นขึ้นสู่ระดับใหม่
        </p>

        <div
          className="surface-inset"
          style={{
            marginTop: 14,
            padding: '11px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
            textAlign: 'left',
            borderColor: 'var(--chip-gold-border)',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
            👑 โบนัสถาวรใหม่ที่ปลดล็อก:
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-main)' }}>
            ✦ {evolution.bonusText}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-emerald-accent)', fontWeight: 600 }}>
            ✦ {evolution.rank === 3
              ? 'เปลี่ยนชุดราชันย์ 64-Pixel + อาวุธขั้นเทพ + ปีก/วงเวทย์และรัศมีแสงใน Arena'
              : 'เปลี่ยนชุดเกราะ 64-Pixel + ผ้าคลุม + เกราะไหล่และอาวุธขั้น 2 ใน Arena'} + ฟื้นฟู +30 MP
          </div>
        </div>

        <button id="closeEvolutionModalBtn" className="btn-gold" style={{ marginTop: 16 }} onClick={onClose}>
          <Icon name="crown" size={16} />
          <span>รับพลังขั้นใหม่และลุยต่อ!</span>
        </button>
      </div>
    </div>
  );
};

interface ResultModalProps {
  summary: SessionResultSummary | null;
  currentMana: number;
  maxMana: number;
  nextBreakSuggestion: TimerMode;
  shortBreakMins: number;
  longBreakMins: number;
  onClose: () => void;
  onStartSuggestedBreak: (mode: TimerMode) => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  summary,
  currentMana,
  maxMana,
  nextBreakSuggestion,
  shortBreakMins,
  longBreakMins,
  onClose,
  onStartSuggestedBreak,
}) => {
  if (!summary) return null;

  const isBreak = summary.mode !== 'focus';
  const tierInfo = summary.defeatedEnc ? getTierMeta(summary.defeatedEnc.tier) : null;

  return (
    <div className="modal-backdrop">
      <div className="surface-card surface-card-gold" style={{ width: '100%', maxWidth: 400, padding: 22, textAlign: 'center' }}>
        <div
          style={{
            margin: '0 auto 12px',
            width: 56,
            height: 56,
            borderRadius: 16,
            background: isBreak ? 'var(--chip-emerald-bg)' : 'var(--chip-gold-bg)',
            border: `1.5px solid ${isBreak ? 'var(--chip-emerald-border)' : 'var(--chip-gold-border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-gold-accent)',
          }}
        >
          <Icon name={isBreak ? 'coffee' : summary.defeatedEnc ? 'crown' : 'flame'} size={28} />
        </div>

        <p className="eyebrow" style={{ color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-gold-accent)' }}>
          {isBreak
            ? 'พักผ่อนสำเร็จ · ฟื้นฟูมานา'
            : summary.defeatedEnc
              ? `พิชิต${tierInfo?.label}สำเร็จ!`
              : summary.leveledUp
                ? `LEVEL UP! · ขึ้นสู่เลเวล ${summary.newLevel}`
                : 'โฟกัสสำเร็จ! · สมาธิสัมฤทธิ์ผล'}
        </p>

        <h3 className="font-display" style={{ fontSize: 26, fontWeight: 700, margin: '6px 0 0' }}>
          {isBreak
            ? 'พลังจิตและมานาฟื้นฟูแล้ว!'
            : summary.defeatedEnc
              ? `พิชิต ${summary.defeatedEnc.thName}!`
              : summary.leveledUp
                ? `เลื่อนขั้นเป็นเลเวล ${summary.newLevel}!`
                : `โฟกัสครบ ${summary.mins} นาทีแล้ว`}
        </h3>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '8px 0 0', lineHeight: 1.55 }}>
          {isBreak
            ? `ฟื้นฟู Mana +${summary.breakManaRestored || 20} MP (ปัจจุบัน ${currentMana}/${maxMana} MP) พร้อมลุยรอบโฟกัสถัดไป`
            : summary.defeatedEnc
              ? `คุณปราบ ${summary.defeatedEnc.name} สำเร็จ รับโบนัส +${summary.defeatedEnc.rewardXp} XP และ +${summary.defeatedEnc.rewardShards} Shards!`
              : `ฟื้นฟู Mana +${summary.rewards?.manaGain || 35} MP (ปัจจุบัน ${currentMana}/${maxMana} MP)`}
        </p>

        {(summary.skillPointsGained ?? 0) > 0 && (
          <div
            style={{
              marginTop: 10,
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--chip-gold-bg)',
              border: '1px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✦ ได้รับ +{summary.skillPointsGained} Skill Point สำหรับอัปเกรดสกิลทรี!
          </div>
        )}

        {summary.chestDrop && (
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 11,
              background: 'var(--chip-gold-bg)',
              border: '1.5px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
              fontSize: 12,
              textAlign: 'left',
            }}
          >
            <div style={{ fontWeight: 800 }}>🎁 ดรอปพิเศษ: {summary.chestDrop.title}!</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>{summary.chestDrop.desc}</div>
          </div>
        )}

        {summary.completedTaskTitle && (
          <div
            style={{
              marginTop: 10,
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--chip-emerald-bg)',
              border: '1px solid var(--chip-emerald-border)',
              color: 'var(--chip-emerald-text)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✓ ทำภารกิจ &quot;{summary.completedTaskTitle}&quot; ครบเป้าหมาย! (+15 XP, +5 Shards)
          </div>
        )}

        {!isBreak && summary.rewards && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '15px 0' }}>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>XP ที่ได้รับ</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-gold-accent)', marginTop: 3 }}>
                  +{summary.rewards.xp}
                </div>
              </div>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>ดาเมจที่ทำ</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-crimson-accent)', marginTop: 3 }}>
                  -{summary.rewards.damage}{summary.rewards.isCrit ? '!' : ''}
                </div>
              </div>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>Veil Shards</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-sky-accent)', marginTop: 3 }}>
                  +{summary.rewards.shards}
                </div>
              </div>
            </div>

            {summary.rewards.notes.length > 0 && (
              <div
                className="surface-inset"
                style={{ padding: '10px 12px', textAlign: 'left', marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 3 }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)', marginBottom: 2 }}>
                  สกิลและโบนัสที่ทำงาน:
                </div>
                {summary.rewards.notes.map((n, idx) => (
                  <div key={idx} style={{ fontSize: 11, color: 'var(--text-secondary)' }}>• {n}</div>
                ))}
              </div>
            )}
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
          {!isBreak && (
            <button
              className="btn-outline-gold"
              onClick={() => onStartSuggestedBreak(nextBreakSuggestion)}
            >
              <Icon name="coffee" size={15} />
              <span>
                {nextBreakSuggestion === 'longBreak'
                  ? `ครบ 4 รอบแล้ว! เริ่มพักยาว (${longBreakMins} นาที)`
                  : `เริ่มพักสั้น (${shortBreakMins} นาที · +20 MP)`}
              </span>
            </button>
          )}
          <button id="closeResultBtn" className="btn-gold" onClick={onClose}>
            {isBreak ? 'กลับสู่ลานโฟกัส' : 'รับรางวัลและไปต่อ'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface CustomMinModalProps {
  open: boolean;
  currentMinutes: number;
  onCancel: () => void;
  onSave: (mins: number) => void;
}

export const CustomMinModal: React.FC<CustomMinModalProps> = ({ open, currentMinutes, onCancel, onSave }) => {
  const [val, setVal] = useState(String(currentMinutes));
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="surface-card" style={{ width: '100%', maxWidth: 340, padding: 20 }}>
        <h3 className="font-display" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>กำหนดเวลาโฟกัส</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 12px' }}>ใส่จำนวนนาทีที่ต้องการ (5 – 120 นาที)</p>
        <input
          type="number"
          min={5}
          max={120}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="text-input tabular-nums"
          style={{ textAlign: 'center', fontSize: 20, fontWeight: 700 }}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
          <button className="btn-subtle" onClick={onCancel}>ยกเลิก</button>
          <button
            className="btn-gold"
            style={{ padding: '10px 14px', fontSize: 13 }}
            onClick={() => onSave(Math.max(5, Math.min(120, Number(val) || 25)))}
          >
            ตกลง
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  open: boolean;
  title: string;
  body: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ open, title, body, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div className="surface-card" style={{ width: '100%', maxWidth: 360, padding: 20 }}>
        <h3 className="font-display" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{title}</h3>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '8px 0 18px', lineHeight: 1.55 }}>{body}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn-subtle" onClick={onCancel}>ยกเลิก</button>
          <button className="btn-danger" style={{ padding: '10px 14px', borderRadius: 11 }} onClick={onConfirm}>
            ยืนยัน
          </button>
        </div>
      </div>
    </div>
  );
};
