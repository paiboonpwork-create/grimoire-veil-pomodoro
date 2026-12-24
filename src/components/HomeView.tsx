import React, { useState } from 'react';
import { DAILY_QUESTS_DEF, FOCUS_CATEGORIES } from '../data/gameData';
import {
  getClassDisplayInfo,
  getCurrentEncounter,
  getTierMeta,
  xpNeededForLevel,
} from '../engine/gameLogic';
import type { FocusCategoryId, GameState, TabId } from '../types/game';
import { Icon } from './Icon';

interface HomeViewProps {
  state: GameState;
  timerRunning: boolean;
  onNavigate: (tab: TabId) => void;
  onOpenClassModal: () => void;
  onPromoteClass: () => void;
  onClaimQuest: (questId: string) => void;
  onAddTask: (title: string, categoryId: FocusCategoryId, targetPomos: number) => void;
  onSelectTask: (taskId: string | null) => void;
  onToggleTaskDone: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  timerRunning,
  onNavigate,
  onOpenClassModal,
  onPromoteClass,
  onClaimQuest,
  onAddTask,
  onSelectTask,
  onToggleTaskDone,
  onDeleteTask,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPomos, setNewTaskPomos] = useState(2);
  const [showAddTask, setShowAddTask] = useState(false);

  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const neededXp = xpNeededForLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const manaPct = Math.min(100, Math.round((state.mana / state.maxMana) * 100));
  const enc = getCurrentEncounter(state);
  const tierMeta = getTierMeta(enc.tier);
  const bossPct = Math.min(100, Math.round((state.currentBossDamage / enc.maxHp) * 100));
  const completedQuestsCount = DAILY_QUESTS_DEF.filter((q) => state.claimedQuests[q.id]).length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, state.focusCategory, newTaskPomos);
    setNewTaskTitle('');
    setNewTaskPomos(2);
    setShowAddTask(false);
  };

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            GRIMOIRE VEIL · ARCANE ACADEMY
          </p>
          <h1 className="font-display page-title">หอคอยจอมเวทย์</h1>
        </div>
        <button id="homeSwitchClassBtn" className="btn-outline-gold" onClick={onOpenClassModal} style={{ padding: '7px 12px', fontSize: 12, borderRadius: 12 }}>
          <Icon name="sparkles" size={14} />
          <span>20 สายเวทย์</span>
        </button>
      </header>

      {/* Hero Card */}
      <section className="surface-card surface-card-gold" style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 108px', gap: 14, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <p className="eyebrow">จอมเวทย์ของคุณ</p>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: classInfo.rank > 1 ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  border: `1px solid ${classInfo.rank > 1 ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                  color: classInfo.rank > 1 ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                }}
              >
                {classInfo.rankLabel}
              </span>
            </div>
            <h2
              className="font-display"
              style={{
                fontSize: 25,
                fontWeight: 700,
                margin: '3px 0 6px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: 'var(--text-main)',
              }}
            >
              {state.heroName}
            </h2>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                background: cls.badgeBg,
                color: 'var(--text-main)',
                border: `1px solid ${classInfo.auraColor}66`,
              }}
            >
              <Icon name={cls.icon} size={13} style={{ color: classInfo.auraColor }} />
              <span>{classInfo.name}</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '8px 0 0', lineHeight: 1.5 }}>
              {state.statusText || 'ทุกนาทีที่จดจ่อ คือพลังเวทย์ที่แข็งแกร่งขึ้น'}
            </p>
          </div>

          <div
            style={{
              width: 108,
              height: 108,
              borderRadius: 18,
              overflow: 'hidden',
              border: `2px solid ${classInfo.rank > 1 ? classInfo.auraColor : 'var(--border-gold)'}`,
              boxShadow: classInfo.rank === 3 ? `0 0 18px ${classInfo.auraColor}55` : '0 6px 16px rgba(99, 75, 42, 0.16)',
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <img
              src={cls.image}
              alt={classInfo.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 'auto 0 0 0',
                padding: '10px 6px 5px',
                background: 'linear-gradient(to top, rgba(24,18,12,0.85), transparent)',
                textAlign: 'center',
                fontSize: 10,
                fontWeight: 700,
                color: '#fff6de',
              }}
            >
              {classInfo.enName}
            </div>
          </div>
        </div>

        {/* Class Evolution Promotion Ready Banner or Next Goal Hint */}
        {classInfo.canEvolve && classInfo.nextEvo ? (
          <button
            id="homePromoteClassBtn"
            onClick={onPromoteClass}
            style={{
              width: '100%',
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'var(--chip-gold-bg)',
              border: '1.5px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <Icon name="crown" size={16} style={{ flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800 }}>
                  พร้อมเลื่อนขั้นสายอาชีพ! → {classInfo.nextEvo.name}
                </div>
                <div style={{ fontSize: 10, opacity: 0.9 }}>
                  {classInfo.nextEvo.enName} · {classInfo.nextEvo.bonusText}
                </div>
              </div>
            </div>
            <span
              style={{
                padding: '4px 9px',
                borderRadius: 999,
                background: 'var(--chip-gold-active-bg)',
                color: 'var(--chip-gold-active-text)',
                fontSize: 10,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              เลื่อนขั้น
            </span>
          </button>
        ) : classInfo.nextEvo ? (
          <button
            onClick={() => onNavigate('profile')}
            style={{
              width: '100%',
              marginTop: 11,
              padding: '7px 10px',
              borderRadius: 10,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 11,
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              ✦ ขั้นถัดไป: <strong style={{ color: 'var(--text-gold-accent)' }}>{classInfo.nextEvo.name}</strong>
            </span>
            <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0 }}>
              Lv.{state.level}/{classInfo.nextEvo.unlockLevel}
            </span>
          </button>
        ) : null}

        {/* XP & Mana Bars */}
        <div
          className="divider-line"
          style={{
            marginTop: 14,
            paddingTop: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
              <span style={{ fontWeight: 700, color: 'var(--gold-bright)', letterSpacing: '0.04em' }}>
                LEVEL {String(state.level).padStart(2, '0')}
                {state.skillPoints > 0 && (
                  <button
                    onClick={() => onNavigate('armory')}
                    style={{
                      marginLeft: 8,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'var(--chip-gold-bg)',
                      border: '1px solid var(--chip-gold-border)',
                      color: 'var(--chip-gold-text)',
                      fontSize: 10,
                      fontWeight: 800,
                    }}
                  >
                    +{state.skillPoints} SP
                  </button>
                )}
              </span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                {state.xp} / {neededXp} XP
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${xpPct}%`, background: `linear-gradient(90deg, ${cls.accent}, var(--gold))` }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--sky)', fontWeight: 700 }}>
                <Icon name="droplets" size={12} />
                MANA (MP)
              </span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                {state.mana} / {state.maxMana} MP
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${manaPct}%`, background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Today Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="surface-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            <Icon name="clock" size={14} style={{ color: 'var(--gold)' }} />
            <span>โฟกัสวันนี้</span>
          </div>
          <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, marginTop: 6, color: 'var(--text-main)' }}>
            {state.todayMinutes} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>นาที</span>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            <Icon name="flame" size={14} style={{ color: 'var(--text-ult-accent)' }} />
            <span>สตรีคต่อเนื่อง</span>
          </div>
          <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, marginTop: 6, color: 'var(--text-main)' }}>
            {state.streak} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>วัน</span>
          </div>
        </div>
      </div>

      {/* Start Focus CTA */}
      <button id="homeStartFocusBtn" className="btn-gold" onClick={() => onNavigate('focus')}>
        <Icon name="play" size={16} />
        <span>{timerRunning ? 'กลับไปยังการต่อสู้ที่กำลังเดินอยู่' : 'เข้าสู่ลานโฟกัส · เริ่มจับเวลา'}</span>
      </button>

      {/* Focus Tasks / To-Do Quests */}
      <section>
        <div className="section-header">
          <h3 className="font-display section-title">ภารกิจงานวันนี้</h3>
          <button
            id="toggleAddTaskBtn"
            className="btn-subtle"
            style={{ padding: '5px 10px', fontSize: 11, color: 'var(--text-gold-accent)' }}
            onClick={() => setShowAddTask((v) => !v)}
          >
            <Icon name={showAddTask ? 'x' : 'plus'} size={13} />
            <span>{showAddTask ? 'ปิด' : 'เพิ่มงาน'}</span>
          </button>
        </div>

        {showAddTask && (
          <form
            onSubmit={handleCreateTask}
            className="surface-card"
            style={{ padding: 14, marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <input
              id="newTaskInput"
              type="text"
              maxLength={60}
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="เช่น สรุปชีววิทยา บทที่ 4, ทำโจทย์คณิต 10 ข้อ"
              className="text-input"
              autoFocus
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>เป้าหมาย:</span>
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNewTaskPomos(n)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 700,
                      background: newTaskPomos === n ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      color: newTaskPomos === n ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                      border: `1px solid ${newTaskPomos === n ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {n} รอบ
                  </button>
                ))}
              </div>
              <button
                type="submit"
                style={{
                  padding: '7px 14px',
                  borderRadius: 10,
                  background: 'var(--chip-gold-active-bg)',
                  color: 'var(--chip-gold-active-text)',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                บันทึก
              </button>
            </div>
          </form>
        )}

        <div className="surface-card" style={{ overflow: 'hidden' }}>
          {state.tasks.length === 0 ? (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              ยังไม่มีรายการงาน กด &quot;เพิ่มงาน&quot; เพื่อผูกเป้าหมายจริงกับรอบโฟกัส (+โบนัสเมื่อทำเสร็จ)
            </div>
          ) : (
            state.tasks.map((task, idx) => {
              const isSelected = state.activeTaskId === task.id && !task.done;
              const catLabel = FOCUS_CATEGORIES.find((c) => c.id === task.categoryId)?.label || 'โฟกัส';
              return (
                <div
                  key={task.id}
                  style={{
                    padding: '12px 14px',
                    borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: isSelected ? 'var(--selected-row-bg)' : 'transparent',
                  }}
                >
                  <button
                    onClick={() => onToggleTaskDone(task.id)}
                    aria-label="ทำเครื่องหมายว่าเสร็จ"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      background: task.done ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
                      border: `1px solid ${task.done ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
                      color: task.done ? 'var(--chip-emerald-text)' : 'var(--text-muted)',
                    }}
                  >
                    {task.done && <Icon name="check" size={14} />}
                  </button>

                  <button
                    onClick={() => !task.done && onSelectTask(isSelected ? null : task.id)}
                    style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: task.done ? 'var(--text-muted)' : 'var(--text-main)',
                        textDecoration: task.done ? 'line-through' : 'none',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: 8 }}>
                      <span>{catLabel}</span>
                      <span className="tabular-nums" style={{ color: isSelected ? 'var(--text-gold-accent)' : 'var(--text-muted)', fontWeight: 600 }}>
                        {task.completedPomodoros}/{task.targetPomodoros} รอบ
                      </span>
                      {isSelected && <span style={{ color: 'var(--text-gold-accent)', fontWeight: 600 }}>· ผูกอยู่</span>}
                    </div>
                  </button>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="ลบงาน"
                    style={{ color: 'var(--text-muted)', padding: 4 }}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Daily Quests */}
      <section>
        <div className="section-header">
          <h3 className="font-display section-title">กระดานภารกิจรายวัน</h3>
          <span className="section-meta">
            {completedQuestsCount} / {DAILY_QUESTS_DEF.length} สำเร็จ
          </span>
        </div>
        <div className="surface-card" style={{ overflow: 'hidden' }}>
          {DAILY_QUESTS_DEF.map((q, idx) => {
            const prog = q.getProgress(state);
            const done = prog >= q.target;
            const claimed = !!state.claimedQuests[q.id];
            return (
              <div
                key={q.id}
                style={{
                  padding: '13px 14px',
                  borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'var(--chip-gold-bg)',
                    border: '1px solid var(--border-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--chip-gold-text)',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={q.icon} size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{q.thTitle}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{q.desc}</div>
                  <div style={{ display: 'flex', gap: 10, fontSize: 11, marginTop: 4, fontWeight: 700 }}>
                    <span style={{ color: 'var(--text-gold-accent)' }}>+{q.xp} XP</span>
                    <span style={{ color: 'var(--text-sky-accent)' }}>+{q.shards} Shards</span>
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  {claimed ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-emerald-accent)', fontWeight: 700 }}>
                      <Icon name="check-circle-2" size={14} />
                      รับแล้ว
                    </span>
                  ) : done ? (
                    <button
                      onClick={() => onClaimQuest(q.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 9,
                        background: 'var(--chip-gold-active-bg)',
                        color: 'var(--chip-gold-active-text)',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      รับรางวัล
                    </button>
                  ) : (
                    <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>
                      {prog}/{q.target}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Current Encounter Preview */}
      <section>
        <div className="section-header">
          <h3 className="font-display section-title">ศัตรูที่กำลังเผชิญหน้า</h3>
          <span className="section-meta">
            {enc.isEndless
              ? `ENDLESS · ชั้น ${enc.endlessFloor}`
              : `บทที่ ${enc.chapterRoman} · ด่าน ${enc.indexInChapter}/${enc.totalInChapter}`}
          </span>
        </div>
        <button
          id="homeGoJourneyBtn"
          className="surface-card"
          onClick={() => onNavigate('journey')}
          style={{ width: '100%', padding: 16, textAlign: 'left' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className={`tier-badge ${tierMeta.colorClass}`}>
              <Icon name={tierMeta.icon} size={12} />
              {tierMeta.label}
            </span>
            <Icon name="chevron-right" size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="font-display" style={{ fontSize: 21, fontWeight: 700, marginTop: 8, color: 'var(--text-main)' }}>
            {enc.thName}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{enc.name}</div>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 5, fontWeight: 600 }}>
              <span className="tabular-nums">
                {state.currentBossDamage} / {enc.maxHp} Damage
              </span>
              <span className="tabular-nums">{bossPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${bossPct}%`, background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }} />
            </div>
          </div>
        </button>
      </section>
    </div>
  );
};
