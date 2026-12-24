import React, { useState } from 'react';
import { AMBIENT_SOUNDS, FOCUS_CATEGORIES, POTIONS, type AmbientCategoryId } from '../data/gameData';
import {
  calculateSessionRewards,
  formatClock,
  getCategoryLabel,
  getClassDisplayInfo,
  getCurrentEncounter,
  getSpellCost,
  getTierMeta,
} from '../engine/gameLogic';
import type { AmbientSoundId } from '../services/audioEngine';
import type { FocusCategoryId, GameState, PotionId, SpellSlot, TimerMode } from '../types/game';
import { Icon } from './Icon';
import { PixelBattleCanvas } from './PixelBattleCanvas';

interface FocusViewProps {
  state: GameState;
  timerMode: TimerMode;
  timerRunning: boolean;
  timerPaused: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  ambientPreviewing: boolean;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
  onSelectMode: (mode: TimerMode) => void;
  onSetFocusMinutes: (mins: number) => void;
  onOpenCustomMinutes: () => void;
  onToggleDemoMode: () => void;
  onSelectSpellSlot: (slot: SpellSlot) => void;
  onToggleArmPotion: (id: PotionId) => void;
  onDrinkInstantPotion: (id: PotionId) => void;
  onSelectCategory: (cat: FocusCategoryId) => void;
  onSelectTask: (taskId: string | null) => void;
  onToggleAmbientEnabled: () => void;
  onChangeAmbient: (sound: AmbientSoundId) => void;
  onToggleAmbientPreview: () => void;
  onChangeVolume: (vol: number) => void;
  onToggleBgm: () => void;
  onOpenAudioMixer: () => void;
  onToggleSfx: () => void;
  onStart: () => void;
  onTogglePause: () => void;
  onAbandon: () => void;
}

export const FocusView: React.FC<FocusViewProps> = ({
  state,
  timerMode,
  timerRunning,
  timerPaused,
  remainingSeconds,
  totalSeconds,
  ambientPreviewing,
  lastHitEffect,
  onSelectMode,
  onSetFocusMinutes,
  onOpenCustomMinutes,
  onToggleDemoMode,
  onSelectSpellSlot,
  onToggleArmPotion,
  onDrinkInstantPotion,
  onSelectCategory,
  onSelectTask,
  onToggleAmbientEnabled,
  onChangeAmbient,
  onToggleAmbientPreview,
  onChangeVolume,
  onToggleBgm,
  onOpenAudioMixer,
  onToggleSfx,
  onStart,
  onTogglePause,
  onAbandon,
}) => {
  const initialSoundCat: AmbientCategoryId =
    AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound)?.category || 'noise';
  const [soundCat, setSoundCat] = useState<AmbientCategoryId>(initialSoundCat);

  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const enc = getCurrentEncounter(state);
  const tierMeta = getTierMeta(enc.tier);
  const basicCost = getSpellCost(cls, 'basic', state.level, classInfo.rank);
  const ultCost = getSpellCost(cls, 'ultimate', state.level, classInfo.rank);
  const ultUnlocked = state.level >= cls.ultimateSpell.unlockLevel;
  const canCastBasic = state.mana >= basicCost;
  const canCastUlt = ultUnlocked && state.mana >= ultCost;

  const preview = calculateSessionRewards(
    state,
    state.focusMinutes,
    state.focusCategory,
    state.armedSpellSlot,
    state.armedPotionId,
    false
  );

  const presets = [10, 25, 45, 60];
  const elapsedPct = totalSeconds > 0 ? Math.min(100, ((totalSeconds - remainingSeconds) / totalSeconds) * 100) : 0;
  const isBreak = timerMode !== 'focus';
  const openTasks = state.tasks.filter((t) => !t.done);
  const activeTask = openTasks.find((t) => t.id === state.activeTaskId) || null;
  const cycleDotIndex = state.pomodoroCycleCount % 4;
  const weaknessLabel = getCategoryLabel(enc.weaknessCategory);

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <p className="eyebrow">{isBreak ? 'พักฟื้นพลังจิตและมานา' : 'ARCANE FOCUS ARENA'}</p>
          <h1 className="font-display page-title">
            {isBreak ? 'พักผ่อนเติมพลัง' : 'ลานฝึกสมาธิเวทมนตร์'}
          </h1>
        </div>

        {/* Pomodoro 4-Cycle Dots */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.06em' }}>รอบที่ {cycleDotIndex}/4</span>
          <div style={{ display: 'flex', gap: 5 }}>
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  background: i < cycleDotIndex ? 'var(--gold)' : 'var(--track-bg)',
                }}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Mode Switcher */}
      <div className="segmented-bar" style={{ gridTemplateColumns: '1.2fr 1fr 1fr' }}>
        <button
          id="modeFocusBtn"
          disabled={timerRunning}
          onClick={() => onSelectMode('focus')}
          className={`segmented-btn ${timerMode === 'focus' ? 'active' : ''}`}
        >
          โฟกัส ({state.focusMinutes}m)
        </button>
        <button
          id="modeShortBreakBtn"
          disabled={timerRunning}
          onClick={() => onSelectMode('shortBreak')}
          className={`segmented-btn ${timerMode === 'shortBreak' ? 'active' : ''}`}
        >
          พักสั้น ({state.shortBreakMinutes}m)
        </button>
        <button
          id="modeLongBreakBtn"
          disabled={timerRunning}
          onClick={() => onSelectMode('longBreak')}
          className={`segmented-btn ${timerMode === 'longBreak' ? 'active' : ''}`}
        >
          พักยาว ({state.longBreakMinutes}m)
        </button>
      </div>

      {/* Main Pixel Battle Arena & Timer Card */}
      <section className="surface-card" style={{ padding: 15, textAlign: 'center' }}>
        {/* Top badges row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: cls.badgeBg,
              color: 'var(--text-main)',
              border: `1px solid ${classInfo.auraColor}66`,
            }}
          >
            <Icon name={cls.icon} size={12} style={{ color: classInfo.auraColor }} />
            <span>{classInfo.name}</span>
            {classInfo.rank > 1 && (
              <span style={{ fontSize: 9, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                · {classInfo.rankLabel}
              </span>
            )}
          </span>

          <button
            id="toggleDemoModeBtn"
            disabled={timerRunning}
            onClick={onToggleDemoMode}
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 999,
              border: `1px solid ${state.demoFastMode ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
              background: state.demoFastMode ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
              color: state.demoFastMode ? 'var(--chip-gold-text)' : 'var(--text-muted)',
            }}
          >
            {state.demoFastMode ? 'ทดสอบเร็ว 10 วิ: เปิด' : 'โหมดทดสอบ 10 วิ'}
          </button>
        </div>

        {/* Live 16-bit Pixel Art Battle Arena */}
        {!isBreak ? (
          <PixelBattleCanvas
            mageClass={cls}
            classRank={classInfo.rank}
            encounter={enc}
            heroName={state.heroName}
            currentBossDamage={state.currentBossDamage}
            timerRunning={timerRunning}
            timerPaused={timerPaused}
            armedSpellSlot={state.armedSpellSlot}
            themeMode={state.themeMode}
            lastHitEffect={lastHitEffect}
          />
        ) : (
          <div
            className="surface-inset"
            style={{
              padding: '14px 12px',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              background: 'var(--chip-emerald-bg)',
              borderColor: 'var(--chip-emerald-border)',
            }}
          >
            <Icon name="coffee" size={20} style={{ color: 'var(--text-emerald-accent)' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--chip-emerald-text)' }}>
                {timerMode === 'shortBreak' ? 'พักสายตาสั้น · ฟื้นฟู +20 MP' : 'พักยาวประจำรอบ · ฟื้นฟู +40 MP'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                ลุกยืดเส้น ดื่มน้ำ และพักสายตาจากหน้าจอ เมื่อครบเวลาจะได้ Mana กลับไปร่ายเวทย์ต่อ
              </div>
            </div>
          </div>
        )}

        {/* Enemy Weakness Hint Badge */}
        {!isBreak && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 11px',
              borderRadius: 999,
              marginBottom: 10,
              fontSize: 11,
              fontWeight: 700,
              background: preview.weaknessHit ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
              border: `1px solid ${preview.weaknessHit ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
              color: preview.weaknessHit ? 'var(--chip-emerald-text)' : 'var(--text-secondary)',
            }}
          >
            <Icon name="swords" size={12} />
            <span>
              {preview.weaknessHit
                ? `จุดอ่อนทำงาน! แพ้ทาง "${weaknessLabel}" (+20% ดาเมจ)`
                : `จุดอ่อนศัตรู: โหมด "${weaknessLabel}" (+20% ดาเมจ)`}
            </span>
          </div>
        )}

        {/* Timer Digits */}
        <div
          id="timerClockText"
          className="font-display tabular-nums"
          style={{
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '0.04em',
            color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-main)',
            margin: '2px 0',
          }}
        >
          {formatClock(remainingSeconds)}
        </div>
        <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'var(--text-muted)', fontWeight: 700, margin: '4px 0 0' }}>
          {timerRunning
            ? timerPaused
              ? 'หยุดเวลาชั่วคราว'
              : isBreak
                ? 'กำลังฟื้นฟูมานา...'
                : 'กำลังต่อสู้ด้วยพลังสมาธิ!'
            : isBreak
              ? 'พร้อมเริ่มช่วงพักผ่อน'
              : 'พร้อมเริ่มรอบโฟกัส'}
        </p>

        {/* Active Progress Bar or Focus Duration Presets */}
        {timerRunning ? (
          <div className="progress-track" style={{ marginTop: 14 }}>
            <div
              id="timerProgressBar"
              className="progress-fill"
              style={{
                width: `${elapsedPct}%`,
                background: isBreak ? 'var(--emerald)' : 'linear-gradient(90deg, #f59e0b, #ea580c)',
              }}
            />
          </div>
        ) : !isBreak ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 7, marginTop: 14 }}>
            {presets.map((m) => (
              <button
                key={m}
                onClick={() => onSetFocusMinutes(m)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 11,
                  fontSize: 12,
                  fontWeight: 700,
                  background: state.focusMinutes === m ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  color: state.focusMinutes === m ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                  border: `1px solid ${state.focusMinutes === m ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                }}
              >
                {m} นาที
              </button>
            ))}
            <button
              id="openCustomMinBtn"
              onClick={onOpenCustomMinutes}
              style={{
                padding: '8px 13px',
                borderRadius: 11,
                fontSize: 12,
                fontWeight: 700,
                background: !presets.includes(state.focusMinutes) ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                color: !presets.includes(state.focusMinutes) ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                border: `1px solid ${!presets.includes(state.focusMinutes) ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
              }}
            >
              {!presets.includes(state.focusMinutes) ? `${state.focusMinutes} นาที` : 'กำหนดเอง'}
            </button>
          </div>
        ) : null}
      </section>

      {/* Dual Spell Selector (Active Spell I + Ultimate Spell Lv.5) + 6 Potions */}
      {!isBreak && (
        <section
          className="surface-card"
          style={{
            padding: 14,
            borderColor:
              state.armedSpellSlot === 'ultimate'
                ? 'var(--border-gold)'
                : state.armedSpellSlot === 'basic'
                  ? 'var(--chip-sky-border)'
                  : 'var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--sky)' }}>
              <Icon name="wand-2" size={15} />
              <span>เวทย์ประจำสาย ({cls.enName})</span>
            </div>
            <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              Mana: <strong style={{ color: 'var(--sky)' }}>{state.mana}</strong>/{state.maxMana}
            </span>
          </div>

          {/* Spell I (Basic) */}
          <div
            className="surface-inset"
            style={{
              padding: '10px 11px',
              background: state.armedSpellSlot === 'basic' ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
              borderColor: state.armedSpellSlot === 'basic' ? 'var(--chip-sky-border)' : 'var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sky-accent)' }}>{cls.activeSpell.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{cls.activeSpell.desc}</div>
            </div>
            <button
              id="toggleActiveSpellBtn"
              disabled={timerRunning || (!canCastBasic && state.armedSpellSlot !== 'basic')}
              onClick={() => onSelectSpellSlot(state.armedSpellSlot === 'basic' ? 'none' : 'basic')}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                fontSize: 11,
                fontWeight: 700,
                flexShrink: 0,
                background:
                  state.armedSpellSlot === 'basic'
                    ? 'var(--chip-sky-active-bg)'
                    : canCastBasic
                      ? 'var(--chip-sky-bg)'
                      : 'var(--chip-muted-bg)',
                color:
                  state.armedSpellSlot === 'basic'
                    ? 'var(--chip-sky-active-text)'
                    : canCastBasic
                      ? 'var(--chip-sky-text)'
                      : 'var(--text-muted)',
              }}
            >
              {state.armedSpellSlot === 'basic' ? '✦ เตรียมแล้ว' : `${basicCost} MP`}
            </button>
          </div>

          {/* Spell II (Ultimate Lv.5) */}
          <div
            className="surface-inset"
            style={{
              padding: '10px 11px',
              background: state.armedSpellSlot === 'ultimate' ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
              borderColor: state.armedSpellSlot === 'ultimate' ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: ultUnlocked ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                  {cls.ultimateSpell.name}
                </span>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 99,
                    background: ultUnlocked ? 'var(--chip-gold-bg)' : 'var(--chip-muted-bg)',
                    color: ultUnlocked ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                  }}
                >
                  ULT Lv.{cls.ultimateSpell.unlockLevel}
                </span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{cls.ultimateSpell.desc}</div>
            </div>
            <button
              id="toggleUltimateSpellBtn"
              disabled={timerRunning || !ultUnlocked || (!canCastUlt && state.armedSpellSlot !== 'ultimate')}
              onClick={() => onSelectSpellSlot(state.armedSpellSlot === 'ultimate' ? 'none' : 'ultimate')}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                fontSize: 11,
                fontWeight: 700,
                flexShrink: 0,
                background:
                  state.armedSpellSlot === 'ultimate'
                    ? 'var(--chip-gold-active-bg)'
                    : canCastUlt
                      ? 'var(--chip-gold-bg)'
                      : 'var(--chip-muted-bg)',
                color:
                  state.armedSpellSlot === 'ultimate'
                    ? 'var(--chip-gold-active-text)'
                    : canCastUlt
                      ? 'var(--chip-gold-text)'
                      : 'var(--text-muted)',
              }}
            >
              {!ultUnlocked ? `Lv.${cls.ultimateSpell.unlockLevel}` : state.armedSpellSlot === 'ultimate' ? '✦ ไม้ตายพร้อม' : `${ultCost} MP`}
            </button>
          </div>

          {/* Quick Potion Strip (6 Potions) */}
          <div className="divider-line" style={{ paddingTop: 10 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 7 }}>
              น้ำยาบัฟในกระเป๋า (6 ชนิด)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {POTIONS.map((pot) => {
                const count = state.potions[pot.id] || 0;
                const armed = state.armedPotionId === pot.id;
                return (
                  <button
                    key={pot.id}
                    disabled={timerRunning || count <= 0}
                    onClick={() => (pot.instant ? onDrinkInstantPotion(pot.id) : onToggleArmPotion(pot.id))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '7px 9px',
                      borderRadius: 10,
                      textAlign: 'left',
                      background: armed ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      border: `1px solid ${armed ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <Icon name={pot.icon} size={14} style={{ color: pot.accent, flexShrink: 0 }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {pot.thName}
                      </div>
                      <div style={{ fontSize: 10, color: armed ? 'var(--text-gold-accent)' : 'var(--text-muted)', fontWeight: 600 }}>
                        {armed ? '✦ พร้อมใช้รอบนี้' : `มี ${count} ขวด`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Linked Task & Focus Category */}
      {!isBreak && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {openTasks.length > 0 && (
            <div className="surface-card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', flexShrink: 0 }}>
                <Icon name="list-todo" size={15} style={{ color: 'var(--gold)' }} />
                <span>งานที่ทำ</span>
              </div>
              <select
                disabled={timerRunning}
                value={activeTask ? activeTask.id : ''}
                onChange={(e) => onSelectTask(e.target.value || null)}
                className="text-input"
                style={{ width: 'auto', maxWidth: '68%', padding: '6px 10px', fontSize: 12 }}
              >
                <option value="">ไม่ระบุงาน</option>
                {openTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.completedPomodoros}/{t.targetPomodoros})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <p className="eyebrow" style={{ color: 'var(--text-muted)', marginBottom: 8 }}>จะโฟกัสเรื่องอะไร?</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {FOCUS_CATEGORIES.map((cat) => {
                const selected = state.focusCategory === cat.id;
                const isWeakness = enc.weaknessCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    disabled={timerRunning}
                    onClick={() => onSelectCategory(cat.id)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 11,
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      background: selected ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                      color: selected ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                      border: `1px solid ${selected ? 'var(--chip-gold-border)' : isWeakness ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span>{cat.label}</span>
                    {isWeakness && <span style={{ fontSize: 9, color: 'var(--text-emerald-accent)', fontWeight: 800 }}>+20%</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Ambient Sound & RPG BGM Quick Studio */}
      <section
        className="surface-card"
        style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}
      >
        {/* Top Row: Title + Single-line Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, minWidth: 0 }}>
            <Icon name="headphones" size={15} style={{ color: 'var(--text-sky-accent)', flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              เสียงบรรยากาศโหมดโฟกัส
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <button
              id="focusToggleAmbientBtn"
              onClick={onToggleAmbientEnabled}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                background: state.ambientEnabled ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
                border: `1px solid ${state.ambientEnabled ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                color: state.ambientEnabled ? 'var(--chip-sky-text)' : 'var(--text-muted)',
              }}
            >
              {state.ambientEnabled ? 'เปิดอยู่' : 'ปิดเสียง'}
            </button>
            <button
              id="focusOpenMixerBtn"
              onClick={onOpenAudioMixer}
              className="btn-subtle"
              style={{ padding: '4px 9px', fontSize: 11, color: 'var(--text-gold-accent)', whiteSpace: 'nowrap' }}
            >
              <Icon name="sliders" size={12} />
              <span>มิกซ์เสียง</span>
            </button>
          </div>
        </div>

        {/* Distinct Segmented Category Header Bar (Gold Tab Style vs Sky Audio Cards) */}
        <div
          role="tablist"
          aria-label="หมวดหมู่เสียงบรรยากาศ"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 4,
            padding: 4,
            borderRadius: 13,
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-gold)',
          }}
        >
          {(
            [
              { id: 'noise', label: 'Noise', count: 12, icon: 'radio' },
              { id: 'brainwave', label: 'คลื่นสมอง', count: 6, icon: 'brain' },
              { id: 'nature', label: 'ธรรมชาติ', count: 12, icon: 'trees' },
              { id: 'places', label: 'สถานที่', count: 10, icon: 'coffee' },
            ] as { id: AmbientCategoryId; label: string; count: number; icon: string }[]
          ).map((cat) => {
            const active = soundCat === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                onClick={() => setSoundCat(cat.id)}
                style={{
                  minWidth: 0,
                  padding: '6px 3px',
                  borderRadius: 9,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  background: active ? 'var(--chip-gold-active-bg)' : 'transparent',
                  border: active ? '1px solid var(--chip-gold-border)' : '1px solid transparent',
                  color: active ? 'var(--chip-gold-active-text)' : 'var(--text-secondary)',
                  boxShadow: active ? '0 2px 8px rgba(217, 119, 6, 0.22)' : 'none',
                  transition: 'all 0.16s ease',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, maxWidth: '100%' }}>
                  <Icon name={cat.icon} size={11} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cat.label}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    opacity: active ? 0.92 : 0.72,
                    lineHeight: 1,
                  }}
                >
                  {cat.count} เสียง
                </span>
              </button>
            );
          })}
        </div>

        {/* Framed Inner Audio Tray — Zero Overflow, Clean Card Elevation */}
        <div
          style={{
            padding: 8,
            borderRadius: 14,
            background: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            overflow: 'hidden',
          }}
        >
          {/* Active sound description bar inside the tray */}
          {(() => {
            const currentDef = AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound && s.id !== 'off');
            if (!currentDef) return null;
            return (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '5px 8px',
                  borderRadius: 9,
                  background: 'var(--card-item-bg)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flex: 1 }}>
                  <Icon name={currentDef.icon} size={12} style={{ color: 'var(--text-sky-accent)', flexShrink: 0 }} />
                  <span style={{ fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                    {currentDef.shortLabel}:
                  </span>
                  <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentDef.desc}
                  </span>
                </div>
              </div>
            );
          })()}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
            {AMBIENT_SOUNDS.filter((s) => s.id !== 'off' && s.category === soundCat).map((sound) => {
              const selected = state.ambientSound === sound.id;
              const isActive = selected && state.ambientEnabled;
              return (
                <button
                  key={sound.id}
                  onClick={() => onChangeAmbient(sound.id)}
                  style={{
                    minWidth: 0,
                    width: '100%',
                    padding: '9px 6px',
                    borderRadius: 11,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    overflow: 'hidden',
                    background: isActive ? 'var(--chip-sky-bg)' : 'var(--card-item-bg)',
                    border: `1.5px solid ${isActive ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                    color: isActive ? 'var(--chip-sky-text)' : 'var(--text-main)',
                    boxShadow: isActive ? '0 2px 8px rgba(2, 132, 199, 0.16)' : '0 1px 2px rgba(0, 0, 0, 0.03)',
                  }}
                  title={sound.desc}
                >
                  <Icon
                    name={sound.icon}
                    size={15}
                    style={{ color: isActive ? 'var(--text-sky-accent)' : 'var(--text-muted)', flexShrink: 0 }}
                  />
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%',
                      display: 'block',
                    }}
                  >
                    {sound.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            id="focusPreviewAmbientBtn"
            disabled={timerRunning}
            onClick={onToggleAmbientPreview}
            className="btn-subtle"
            style={{
              padding: '6px 10px',
              fontSize: 11,
              background: ambientPreviewing ? 'var(--chip-sky-bg)' : undefined,
              borderColor: ambientPreviewing ? 'var(--chip-sky-border)' : undefined,
              color: ambientPreviewing ? 'var(--chip-sky-text)' : undefined,
              flexShrink: 0,
            }}
          >
            <Icon name={ambientPreviewing ? 'square' : 'play'} size={12} />
            <span>{timerRunning ? 'กำลังเล่น' : ambientPreviewing ? 'หยุดฟัง' : 'ลองฟัง'}</span>
          </button>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(state.ambientVolume * 100)}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="gold-slider"
              aria-label="ระดับเสียงบรรยากาศ"
            />
          </div>

          <button
            onClick={onToggleBgm}
            className="btn-subtle"
            style={{
              padding: '6px 9px',
              fontSize: 11,
              background: state.bgmEnabled ? 'var(--chip-gold-bg)' : undefined,
              borderColor: state.bgmEnabled ? 'var(--chip-gold-border)' : undefined,
              color: state.bgmEnabled ? 'var(--chip-gold-text)' : undefined,
              flexShrink: 0,
            }}
            title="เปิด/ปิดเพลงประกอบ RPG"
          >
            <Icon name="music" size={12} />
            <span>BGM</span>
          </button>

          <button
            onClick={onToggleSfx}
            className="btn-subtle"
            style={{
              padding: '6px 9px',
              fontSize: 11,
              color: state.sfxEnabled ? 'var(--text-gold-accent)' : 'var(--text-muted)',
              flexShrink: 0,
            }}
            title="เปิด/ปิดเสียงเอฟเฟกต์"
          >
            <Icon name={state.sfxEnabled ? 'volume-2' : 'volume-x'} size={13} />
          </button>
        </div>
      </section>

      {/* Action Controls */}
      {timerRunning ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button id="pauseTimerBtn" className="btn-outline-gold" onClick={onTogglePause}>
            <Icon name={timerPaused ? 'play' : 'pause'} size={16} />
            <span>{timerPaused ? 'เดินเวลาต่อ' : 'พักชั่วคราว'}</span>
          </button>
          <button id="abandonTimerBtn" className="btn-danger" onClick={onAbandon}>
            <Icon name="square" size={15} />
            <span>หยุดรอบนี้</span>
          </button>
        </div>
      ) : (
        <button id="beginFocusBtn" className="btn-gold" onClick={onStart}>
          <Icon name={isBreak ? 'coffee' : 'play'} size={16} />
          <span>{isBreak ? 'เริ่มเวลาพัก · เติมมานา' : 'เริ่มโฟกัสและต่อสู้!'}</span>
        </button>
      )}

      {/* Reward Preview */}
      {!isBreak && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <p className="tabular-nums" style={{ fontSize: 12, margin: 0, color: 'var(--text-secondary)', fontWeight: 600 }}>
            <span style={{ color: 'var(--text-gold-accent)', fontWeight: 800 }}>+{preview.xp} XP</span> ·{' '}
            <span style={{ color: 'var(--text-crimson-accent)', fontWeight: 800 }}>
              {preview.damage} Damage{preview.isCrit ? ' (CRIT!)' : preview.critChance > 0 ? ` (${preview.critChance}% คริ)` : ''}
            </span>{' '}
            · <span style={{ color: 'var(--text-sky-accent)', fontWeight: 800 }}>+{preview.shards} Shards</span>
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            เป้าหมาย ({tierMeta.label}): {enc.thName}
          </p>
          {preview.notes.slice(0, 2).map((n, i) => (
            <p key={i} style={{ fontSize: 11, color: 'var(--gold-dim)', fontWeight: 600, margin: 0 }}>
              {n}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
