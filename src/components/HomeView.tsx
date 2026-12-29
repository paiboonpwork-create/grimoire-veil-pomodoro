import React, { useState } from 'react';
import { DAILY_QUESTS_DEF, FOCUS_CATEGORIES } from '../data/gameData';
import {
  getActiveBossDamage,
  getClassDisplayInfo,
  getCurrentEncounter,
  getTierMeta,
  xpNeededForLevel,
} from '../engine/gameLogic';
import {
  localizeEncounter,
  localizeFocusCategory,
  localizeQuest,
  tx,
} from '../i18n/translations';
import type { AppLanguage, FocusCategoryId, GameState, TabId } from '../types/game';
import { Icon } from './Icon';

interface HomeViewProps {
  state: GameState;
  timerRunning: boolean;
  onNavigate: (tab: TabId) => void;
  onOpenSkillTrees: () => void;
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
  onOpenSkillTrees,
  onOpenClassModal,
  onPromoteClass,
  onClaimQuest,
  onAddTask,
  onSelectTask,
  onToggleTaskDone,
  onDeleteTask,
}) => {
  const claimableQuestsCount = DAILY_QUESTS_DEF.filter(
    (q) => !state.claimedQuests[q.id] && q.getProgress(state) >= q.target
  ).length;
  const completedQuestsCount = DAILY_QUESTS_DEF.filter((q) => state.claimedQuests[q.id]).length;
  const openTasksCount = state.tasks.filter((t) => !t.done).length;

  const [deckTab, setDeckTab] = useState<'tasks' | 'quests'>(claimableQuestsCount > 0 ? 'quests' : 'tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPomos, setNewTaskPomos] = useState(2);
  const [showAddTask, setShowAddTask] = useState(false);

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const neededXp = xpNeededForLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const manaPct = Math.min(100, Math.round((state.mana / state.maxMana) * 100));
  const enc = getCurrentEncounter(state);
  const encLoc = localizeEncounter(enc, lang);
  const tierMeta = getTierMeta(enc.tier, lang);
  const activeBossDmg = getActiveBossDamage(state);
  const bossPct = Math.min(100, Math.round((activeBossDmg / enc.maxHp) * 100));

  const defaultThaiStatus = 'กำลังฝึกฝนสมาธิและพิชิตหอคอยแห่งปัญญา';
  const displayStatus =
    lang === 'en' && (!state.statusText || state.statusText === defaultThaiStatus)
      ? 'Channeling focus and conquering the Arcane Tower'
      : state.statusText || tx(lang, 'ทุกนาทีที่จดจ่อ คือพลังเวทย์ที่แข็งแกร่งขึ้น', 'Every focused minute empowers your arcane craft.');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, state.focusCategory, newTaskPomos);
    setNewTaskTitle('');
    setNewTaskPomos(2);
    setShowAddTask(false);
    setDeckTab('tasks');
  };

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            GRIMOIRE VEIL · ARCANE ACADEMY
          </p>
          <h1 className="font-display page-title">{tx(lang, 'หอคอยจอมเวทย์', 'Arcane Sanctum')}</h1>
        </div>
        <button id="homeSwitchClassBtn" className="btn-outline-gold" onClick={onOpenClassModal} style={{ padding: '6px 11px', fontSize: 11.5, borderRadius: 11 }}>
          <Icon name="sparkles" size={13} />
          <span>{tx(lang, '20 สายเวทย์', '20 Classes')}</span>
        </button>
      </header>

      {/* Compact Hero Card */}
      <section className="surface-card surface-card-gold" style={{ padding: 13 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 84px', gap: 12, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: cls.badgeBg,
                  color: 'var(--text-main)',
                  border: `1px solid ${classInfo.auraColor}66`,
                }}
              >
                <Icon name={cls.icon} size={11} style={{ color: classInfo.auraColor }} />
                <span>{classInfo.name}</span>
              </span>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: classInfo.rank > 1 ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  border: `1px solid ${classInfo.rank > 1 ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                  color: classInfo.rank > 1 ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                }}
              >
                {classInfo.rankLabel}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
              <h2
                className="font-display"
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: 'var(--text-main)',
                }}
              >
                {state.heroName}
              </h2>
              {state.skillPoints > 0 && (
                <button
                  onClick={onOpenSkillTrees}
                  style={{
                    padding: '1px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-bg)',
                    border: '1px solid var(--chip-gold-border)',
                    color: 'var(--chip-gold-text)',
                    fontSize: 10,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  +{state.skillPoints} SP
                </button>
              )}
            </div>

            <p
              style={{
                fontSize: 11.5,
                color: 'var(--text-muted)',
                margin: '4px 0 0',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={displayStatus}
            >
              {displayStatus}
            </p>
          </div>

          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 15,
              overflow: 'hidden',
              border: `2px solid ${classInfo.rank > 1 ? classInfo.auraColor : 'var(--border-gold)'}`,
              boxShadow: classInfo.rank === 3 ? `0 0 16px ${classInfo.auraColor}55` : '0 4px 12px rgba(99, 75, 42, 0.14)',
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
                padding: '8px 4px 3px',
                background: 'linear-gradient(to top, rgba(24,18,12,0.85), transparent)',
                textAlign: 'center',
                fontSize: 9,
                fontWeight: 700,
                color: '#fff6de',
              }}
            >
              Lv.{state.level}
            </div>
          </div>
        </div>

        {/* Side-by-side compact XP & Mana Bars */}
        <div
          className="divider-line"
          style={{
            marginTop: 10,
            paddingTop: 9,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
              <span style={{ fontWeight: 800, color: 'var(--gold-bright)' }}>LV.{String(state.level).padStart(2, '0')} XP</span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                {state.xp}/{neededXp}
              </span>
            </div>
            <div className="progress-track" style={{ height: 6 }}>
              <div
                className="progress-fill"
                style={{ width: `${xpPct}%`, background: `linear-gradient(90deg, ${cls.accent}, var(--gold))` }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--sky)', fontWeight: 800 }}>
                <Icon name="droplets" size={10} />
                MP
              </span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                {state.mana}/{state.maxMana}
              </span>
            </div>
            <div className="progress-track" style={{ height: 6 }}>
              <div
                className="progress-fill"
                style={{ width: `${manaPct}%`, background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }}
              />
            </div>
          </div>
        </div>

        {/* Promotion Ready Banner (only when ready) or ultra-slim next-rank link */}
        {classInfo.canEvolve && classInfo.nextEvo ? (
          <button
            id="homePromoteClassBtn"
            onClick={onPromoteClass}
            style={{
              width: '100%',
              marginTop: 9,
              padding: '8px 10px',
              borderRadius: 10,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <Icon name="crown" size={14} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 11.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {tx(lang, `พร้อมเลื่อนขั้น! → ${classInfo.nextEvo.name}`, `Promotion Ready! → ${classInfo.nextEvo.enName}`)}
              </span>
            </div>
            <span
              style={{
                padding: '3px 8px',
                borderRadius: 999,
                background: 'var(--chip-gold-active-bg)',
                color: 'var(--chip-gold-active-text)',
                fontSize: 10,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {tx(lang, 'เลื่อนขั้น', 'Promote')}
            </span>
          </button>
        ) : classInfo.nextEvo ? (
          <button
            onClick={() => onNavigate('profile')}
            style={{
              width: '100%',
              marginTop: 8,
              padding: '5px 8px',
              borderRadius: 8,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 10.5,
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              ✦ {tx(lang, 'ขั้นถัดไป:', 'Next:')}{' '}
              <strong style={{ color: 'var(--text-gold-accent)' }}>{classInfo.nextEvo.name}</strong>
            </span>
            <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0 }}>
              Lv.{state.level}/{classInfo.nextEvo.unlockLevel}
            </span>
          </button>
        ) : null}
      </section>

      {/* Quick Skill Trees & Class Path A/B Shortcut Card */}
      {(() => {
        const curChoice = state.rankSkillChoices?.[cls.id];
        const r1 = (curChoice?.rank1 || 'a').toUpperCase();
        const r2 = (curChoice?.rank2 || 'a').toUpperCase();
        const r3 = (curChoice?.rank3 || 'a').toUpperCase();
        const pathSummary =
          classInfo.rank >= 3
            ? `R1:${r1} · R2:${r2} · R3:${r3}`
            : classInfo.rank >= 2
              ? `R1:${r1} · R2:${r2}`
              : `Rank I: ${tx(lang, `สาย ${r1}`, `Path ${r1}`)}`;
        return (
          <button
            id="homeOpenSkillTreesBtn"
            onClick={onOpenSkillTrees}
            className="surface-card"
            style={{
              width: '100%',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              textAlign: 'left',
              borderColor: state.skillPoints > 0 ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
              background: state.skillPoints > 0 ? 'var(--chip-gold-bg)' : 'var(--bg-surface)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0, flex: 1 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--chip-gold-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-gold-accent)',
                  flexShrink: 0,
                }}
              >
                <Icon name="wand-2" size={16} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-main)' }}>
                  {tx(lang, '🌳 ตั้งค่าสกิล & ผังสกิลทรี', '🌳 Skill Trees & Class Paths')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {tx(lang, `อาชีพ A/B (${pathSummary}) · เวทย์กลาง · อาเคน`, `Class A/B (${pathSummary}) · Neutral · Arcane`)}
                </div>
              </div>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
              {state.skillPoints > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-active-bg)',
                    color: 'var(--chip-gold-active-text)',
                    fontSize: 10,
                    fontWeight: 900,
                  }}
                >
                  +{state.skillPoints} SP
                </span>
              )}
              <Icon name="chevron-right" size={15} style={{ color: 'var(--text-gold-accent)' }} />
            </div>
          </button>
        );
      })()}

      {/* Compact 3-Stat Strip (Today Focus · Streak · Shards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <div className="surface-card" style={{ padding: '9px 10px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>
            <Icon name="clock" size={12} style={{ color: 'var(--gold)' }} />
            <span>{tx(lang, 'วันนี้', 'Today')}</span>
          </div>
          <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 800, marginTop: 2, color: 'var(--text-main)' }}>
            {state.todayMinutes} <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-muted)' }}>{tx(lang, 'น.', 'm')}</span>
          </div>
        </div>

        <div className="surface-card" style={{ padding: '9px 10px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>
            <Icon name="flame" size={12} style={{ color: 'var(--text-ult-accent)' }} />
            <span>{tx(lang, 'สตรีค', 'Streak')}</span>
          </div>
          <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 800, marginTop: 2, color: 'var(--text-main)' }}>
            {state.streak} <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-muted)' }}>{tx(lang, 'วัน', 'd')}</span>
          </div>
        </div>

        <div className="surface-card" style={{ padding: '9px 10px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>
            <Icon name="gem" size={12} style={{ color: 'var(--text-sky-accent)' }} />
            <span>Shards</span>
          </div>
          <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 800, marginTop: 2, color: 'var(--text-sky-accent)' }}>
            {state.shards}
          </div>
        </div>
      </div>

      {/* Start Focus Primary CTA */}
      <button id="homeStartFocusBtn" className="btn-gold" onClick={() => onNavigate('focus')} style={{ padding: '12px 16px' }}>
        <Icon name="play" size={16} />
        <span>
          {timerRunning
            ? tx(lang, 'กลับไปยังการต่อสู้ที่กำลังเดินอยู่', 'Return to Active Battle')
            : tx(lang, 'เข้าสู่ลานโฟกัส · เริ่มจับเวลา', 'Enter Focus Arena · Start Timer')}
        </span>
      </button>

      {/* Compact Current Encounter Preview */}
      <button
        id="homeGoJourneyBtn"
        className="surface-card"
        onClick={() => onNavigate('journey')}
        style={{ width: '100%', padding: '11px 13px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 7 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
            <span className={`tier-badge ${tierMeta.colorClass}`} style={{ padding: '2px 7px', fontSize: 9.5 }}>
              <Icon name={tierMeta.icon} size={11} />
              {tierMeta.label}
            </span>
            <span className="font-display" style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {encLoc.name}
            </span>
          </div>
          <span className="tabular-nums" style={{ fontSize: 10.5, fontWeight: 700, color: enc.isRaid ? '#f43f5e' : enc.isEndless ? '#38bdf8' : 'var(--text-muted)', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            {enc.isRaid ? `RAID ${enc.indexInChapter}` : enc.isEndless ? `∞ F${enc.endlessFloor}` : `${enc.chapterRoman}-${enc.indexInChapter}`}
            <Icon name="chevron-right" size={14} />
          </span>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 600 }}>
            <span className="tabular-nums">{activeBossDmg} / {enc.maxHp} DMG</span>
            <span className="tabular-nums">{bossPct}%</span>
          </div>
          <div className="progress-track" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${bossPct}%`, background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }} />
          </div>
        </div>
      </button>

      {/* Unified 2-Tab Deck: Tasks & Daily Quests */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr', flex: 1 }}>
            <button
              onClick={() => setDeckTab('tasks')}
              className={`segmented-btn ${deckTab === 'tasks' ? 'active' : ''}`}
              style={{ fontSize: 11.5, padding: '7px 8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
            >
              <Icon name="list-todo" size={13} />
              <span>{tx(lang, 'งานวันนี้', 'Tasks')}</span>
              {openTasksCount > 0 && (
                <span className="tabular-nums" style={{ fontSize: 10, opacity: 0.85 }}>({openTasksCount})</span>
              )}
            </button>
            <button
              onClick={() => setDeckTab('quests')}
              className={`segmented-btn ${deckTab === 'quests' ? 'active' : ''}`}
              style={{ fontSize: 11.5, padding: '7px 8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, position: 'relative' }}
            >
              <Icon name="award" size={13} />
              <span>{tx(lang, 'ภารกิจรายวัน', 'Daily Quests')}</span>
              {claimableQuestsCount > 0 ? (
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 9.5,
                    fontWeight: 900,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-active-bg)',
                    color: 'var(--chip-gold-active-text)',
                  }}
                >
                  {claimableQuestsCount}
                </span>
              ) : (
                <span className="tabular-nums" style={{ fontSize: 10, opacity: 0.75 }}>
                  {completedQuestsCount}/{DAILY_QUESTS_DEF.length}
                </span>
              )}
            </button>
          </div>

          {deckTab === 'tasks' && (
            <button
              id="toggleAddTaskBtn"
              className="btn-subtle"
              style={{ padding: '7px 10px', fontSize: 11, color: 'var(--text-gold-accent)', flexShrink: 0 }}
              onClick={() => setShowAddTask((v) => !v)}
            >
              <Icon name={showAddTask ? 'x' : 'plus'} size={13} />
              <span>{showAddTask ? tx(lang, 'ปิด', 'Close') : tx(lang, 'เพิ่ม', 'Add')}</span>
            </button>
          )}
        </div>

        {/* TASKS DECK */}
        {deckTab === 'tasks' && (
          <>
            {showAddTask && (
              <form
                onSubmit={handleCreateTask}
                className="surface-card"
                style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}
              >
                <input
                  id="newTaskInput"
                  type="text"
                  maxLength={60}
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder={tx(lang, 'เช่น สรุปชีววิทยา บทที่ 4, ทำโจทย์คณิต 10 ข้อ', 'e.g. Summarize Chapter 4, Solve 10 math problems')}
                  className="text-input"
                  autoFocus
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    <span>{tx(lang, 'เป้า:', 'Goal:')}</span>
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNewTaskPomos(n)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: 7,
                          fontSize: 11,
                          fontWeight: 700,
                          background: newTaskPomos === n ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                          color: newTaskPomos === n ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                          border: `1px solid ${newTaskPomos === n ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        {tx(lang, `${n} รอบ`, `${n}x`)}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: '6px 13px',
                      borderRadius: 9,
                      background: 'var(--chip-gold-active-bg)',
                      color: 'var(--chip-gold-active-text)',
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    {tx(lang, 'บันทึก', 'Save')}
                  </button>
                </div>
              </form>
            )}

            <div className="surface-card" style={{ overflow: 'hidden' }}>
              {state.tasks.length === 0 ? (
                <div style={{ padding: 14, textAlign: 'center', fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {tx(
                    lang,
                    'ยังไม่มีรายการงาน · กด "+ เพิ่ม" เพื่อผูกเป้าหมายจริงกับรอบโฟกัส',
                    'No tasks yet · Tap "+ Add" to link a real goal to your focus rounds.'
                  )}
                </div>
              ) : (
                state.tasks.map((task, idx) => {
                  const isSelected = state.activeTaskId === task.id && !task.done;
                  const catObj = FOCUS_CATEGORIES.find((c) => c.id === task.categoryId);
                  const catLabel = catObj
                    ? localizeFocusCategory(catObj.id, catObj.label, catObj.en, lang)
                    : tx(lang, 'โฟกัส', 'Focus');
                  return (
                    <div
                      key={task.id}
                      style={{
                        padding: '10px 12px',
                        borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                        background: isSelected ? 'var(--selected-row-bg)' : 'transparent',
                      }}
                    >
                      <button
                        onClick={() => onToggleTaskDone(task.id)}
                        aria-label={tx(lang, 'ทำเครื่องหมายว่าเสร็จ', 'Mark completed')}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 7,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          background: task.done ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
                          border: `1px solid ${task.done ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
                          color: task.done ? 'var(--chip-emerald-text)' : 'var(--text-muted)',
                        }}
                      >
                        {task.done && <Icon name="check" size={13} />}
                      </button>

                      <button
                        onClick={() => !task.done && onSelectTask(isSelected ? null : task.id)}
                        style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                      >
                        <div
                          style={{
                            fontSize: 12.5,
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
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 1, display: 'flex', gap: 7 }}>
                          <span>{catLabel}</span>
                          <span className="tabular-nums" style={{ color: isSelected ? 'var(--text-gold-accent)' : 'var(--text-muted)', fontWeight: 600 }}>
                            {task.completedPomodoros}/{task.targetPomodoros}
                          </span>
                          {isSelected && (
                            <span style={{ color: 'var(--text-gold-accent)', fontWeight: 700 }}>
                              · {tx(lang, 'กำลังโฟกัส', 'Active')}
                            </span>
                          )}
                        </div>
                      </button>

                      <button
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={tx(lang, 'ลบงาน', 'Delete task')}
                        style={{ color: 'var(--text-muted)', padding: 4 }}
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* DAILY QUESTS DECK */}
        {deckTab === 'quests' && (
          <div className="surface-card" style={{ overflow: 'hidden' }}>
            {DAILY_QUESTS_DEF.map((q, idx) => {
              const prog = q.getProgress(state);
              const done = prog >= q.target;
              const claimed = !!state.claimedQuests[q.id];
              const qLoc = localizeQuest(q, lang);
              return (
                <div
                  key={q.id}
                  style={{
                    padding: '10px 12px',
                    borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    opacity: claimed ? 0.65 : 1,
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: 'var(--chip-gold-bg)',
                      border: '1px solid var(--border-gold)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--chip-gold-text)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={q.icon} size={14} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {qLoc.title}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 1, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span>{qLoc.desc}</span>
                      <span style={{ color: 'var(--text-gold-accent)', fontWeight: 700 }}>+{q.xp}XP</span>
                      <span style={{ color: 'var(--text-sky-accent)', fontWeight: 700 }}>+{q.shards}✦</span>
                    </div>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {claimed ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10.5, color: 'var(--text-emerald-accent)', fontWeight: 700 }}>
                        <Icon name="check-circle-2" size={13} />
                        {tx(lang, 'รับแล้ว', 'Done')}
                      </span>
                    ) : done ? (
                      <button
                        onClick={() => onClaimQuest(q.id)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 8,
                          background: 'var(--chip-gold-active-bg)',
                          color: 'var(--chip-gold-active-text)',
                          fontSize: 10.5,
                          fontWeight: 800,
                        }}
                      >
                        {tx(lang, 'รับรางวัล', 'Claim')}
                      </button>
                    ) : (
                      <span className="tabular-nums" style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
                        {prog}/{q.target}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
