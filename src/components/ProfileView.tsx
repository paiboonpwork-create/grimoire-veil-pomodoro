import React, { useRef, useState } from 'react';
import {
  formatHoursMinutes,
  getAllEncountersFlat,
  getClassDisplayInfo,
  getDayKeyOffset,
  getMageClass,
  getSpellCost,
  xpNeededForLevel,
} from '../engine/gameLogic';
import type { GameState } from '../types/game';
import { Icon } from './Icon';

interface ProfileViewProps {
  state: GameState;
  onUpdateProfile: (patch: Partial<GameState>) => void;
  onOpenClassModal: () => void;
  onPromoteClass: () => void;
  onRequestNotifications: () => void;
  onExportSave: () => void;
  onImportSave: (jsonText: string) => void;
  onResetProgress: () => void;
}

const TH_WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateProfile,
  onOpenClassModal,
  onPromoteClass,
  onRequestNotifications,
  onExportSave,
  onImportSave,
  onResetProgress,
}) => {
  const [openMilestone, setOpenMilestone] = useState<string | null>('foundations');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const neededXp = xpNeededForLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const focusDayProg = Math.min(10, state.todayMinutes);
  const masteryUnlocked = state.level >= 3;
  const ultUnlocked = state.level >= cls.ultimateSpell.unlockLevel;
  const totalStoryStages = getAllEncountersFlat().length;

  // Weekly Chart Data (last 7 days)
  const weeklyDays = Array.from({ length: 7 }).map((_, idx) => {
    const offset = 6 - idx;
    const key = getDayKeyOffset(offset);
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const minutes =
      key === state.todayDate
        ? Math.max(state.todayMinutes, state.dailyHistory[key]?.minutes || 0)
        : state.dailyHistory[key]?.minutes || 0;
    return {
      key,
      label: TH_WEEKDAYS[d.getDay()],
      minutes,
      isToday: offset === 0,
    };
  });
  const maxWeeklyMin = Math.max(30, ...weeklyDays.map((d) => d.minutes));
  const weeklyTotalMin = weeklyDays.reduce((acc, d) => acc + d.minutes, 0);

  // 28-Day Heatmap Data
  const heatmapDays = Array.from({ length: 28 }).map((_, idx) => {
    const offset = 27 - idx;
    const key = getDayKeyOffset(offset);
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const mins =
      key === state.todayDate
        ? Math.max(state.todayMinutes, state.dailyHistory[key]?.minutes || 0)
        : state.dailyHistory[key]?.minutes || 0;
    const level = mins === 0 ? 0 : mins < 25 ? 1 : mins < 50 ? 2 : mins < 90 ? 3 : 4;
    return { key, dayNum: d.getDate(), mins, level };
  });

  const milestones = [
    {
      id: 'foundations',
      title: 'ปฐมบทนักปราชญ์ (Foundations)',
      items: [
        { name: 'ก้าวแรกแห่งสมาธิ', desc: 'โฟกัสสำเร็จครั้งแรก', done: state.totalSessions >= 1 },
        { name: 'ผู้สะสมปัญญา', desc: 'สะสมเวลาโฟกัสรวมครบ 60 นาที', done: state.totalMinutes >= 60 },
        { name: 'ปลดล็อกสกิลขั้นสูง', desc: 'ขึ้นสู่เลเวล 3', done: state.level >= 3 },
        { name: 'ปลดล็อกเวทย์ท่าไม้ตาย & คลาสขั้น II', desc: 'ขึ้นสู่เลเวล 5', done: state.level >= 5 },
      ],
    },
    {
      id: 'ch12',
      title: 'บทที่ I – II · หอคอยและเตาหลอม',
      items: [
        { name: 'นักล่าอสูรหมึก', desc: 'ปราบ Sloth Ink Imp', done: state.defeatedBossIds.includes('c1_m1') },
        { name: 'ผู้พิชิตบทที่ I', desc: 'ปราบบอส Warden of Stagnation', done: state.defeatedBossIds.includes('c1_boss') },
        { name: 'เจ้าแห่งกาลเวลา', desc: 'ปราบบอส Clockwork Specter (บทที่ II)', done: state.defeatedBossIds.includes('c2_boss') },
      ],
    },
    {
      id: 'ch345',
      title: 'บทที่ III – V & หอคอยอนันต์',
      items: [
        { name: 'ผู้พิชิตราชันย์ม่านหมอก', desc: 'ปราบบอสบทที่ III', done: state.defeatedBossIds.includes('c3_boss') },
        { name: 'ผู้ทำลายคราสอนันต์', desc: 'ปราบบอสบทที่ IV', done: state.defeatedBossIds.includes('c4_boss') },
        { name: 'ผู้ปราบมังกรดารา', desc: 'ปราบ Aurelion (บอสบทที่ V)', done: state.defeatedBossIds.includes('c5_boss') },
        { name: 'ผู้ไต่หอคอยอนันต์', desc: 'พิชิตหอคอย Endless อย่างน้อย 1 ชั้น', done: state.endlessClearedCount >= 1 },
      ],
    },
    {
      id: 'collector',
      title: 'นักสะสมแห่งสถาบันเวทมนตร์',
      items: [
        { name: 'นักทดลองศาสตร์เวทย์', desc: `ลองเปลี่ยนสายอาชีพอย่างน้อย 3 สาย (${state.classesTried?.length || 1}/20)`, done: (state.classesTried?.length || 1) >= 3 },
        { name: 'ปรมาจารย์ 10 สายเวทย์', desc: `ลองฝึกฝนสายอาชีพครบ 10 สาย (${state.classesTried?.length || 1}/20)`, done: (state.classesTried?.length || 1) >= 10 },
        { name: 'มหาปราชญ์ครบ 20 สาย', desc: `เชี่ยวชาญครบทั้ง 20 สายจอมเวทย์ (${state.classesTried?.length || 1}/20)`, done: (state.classesTried?.length || 1) >= 20 },
        { name: 'นักล่าหีบสมบัติ', desc: 'เปิดหีบสมบัติบอสอย่างน้อย 3 หีบ', done: (state.totalChestsOpened || 0) >= 3 },
        { name: 'คัมภีร์อสูรครึ่งเล่ม', desc: 'ปราบมอนสเตอร์ครบ 15 ชนิด', done: state.defeatedBossIds.length >= 15 },
      ],
    },
  ];

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportSave(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">SCHOLAR CHRONICLE · สถิติและบันทึก</p>
          <h1 className="font-display page-title">บันทึกนักปราชญ์</h1>
        </div>
        <button
          id="profileResetBtn"
          onClick={onResetProgress}
          className="btn-subtle"
          title="รีเซ็ตข้อมูล"
          style={{ padding: 9, color: 'var(--text-crimson-accent)' }}
        >
          <Icon name="rotate-ccw" size={16} />
        </button>
      </header>

      {/* Hero Profile Settings */}
      <section className="surface-card surface-card-gold" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src={cls.image}
            alt={classInfo.name}
            style={{ width: 62, height: 62, borderRadius: 15, objectFit: 'cover', border: `2px solid ${classInfo.rank > 1 ? classInfo.auraColor : 'var(--border-gold)'}` }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <input
              id="profileNameInput"
              type="text"
              maxLength={24}
              defaultValue={state.heroName}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v && v !== state.heroName) onUpdateProfile({ heroName: v });
              }}
              className="font-display"
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid var(--border-subtle)',
                fontSize: 23,
                fontWeight: 700,
                width: '100%',
                outline: 'none',
                paddingBottom: 2,
                color: 'var(--text-main)',
              }}
            />
            <div style={{ fontSize: 12, marginTop: 3, fontWeight: 700, color: classInfo.auraColor }}>
              {classInfo.name} · {classInfo.rankLabel} · Level {state.level}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <div>
            <label htmlFor="profileStatusInput" className="eyebrow" style={{ display: 'block', marginBottom: 5, color: 'var(--text-muted)' }}>
              ปณิธาน / สถานะปัจจุบัน
            </label>
            <input
              id="profileStatusInput"
              type="text"
              maxLength={60}
              defaultValue={state.statusText}
              onBlur={(e) => onUpdateProfile({ statusText: e.target.value.trim() })}
              className="text-input"
            />
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
            <span style={{ color: 'var(--text-gold-accent)', fontWeight: 700 }}>LEVEL {String(state.level).padStart(2, '0')}</span>
            <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{state.xp} / {neededXp} XP</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${xpPct}%`, background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }} />
          </div>
        </div>
      </section>

      {/* Class Evolution Tree (3 Tiers) + Class Skills */}
      <section className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <p className="eyebrow">เส้นทางพัฒนาสายอาชีพ (3 ขั้น)</p>
            <h2 className="font-display" style={{ fontSize: 20, fontWeight: 700, margin: '2px 0 0' }}>
              {classInfo.name} ({classInfo.enName})
            </h2>
          </div>
          <button
            id="profileSwitchClassBtn"
            onClick={onOpenClassModal}
            className="btn-outline-gold"
            style={{ padding: '7px 12px', fontSize: 11, borderRadius: 10, flexShrink: 0 }}
          >
            เปลี่ยนสาย (12)
          </button>
        </div>

        {/* 3-Tier Evolution Ladder */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Tier 1 (Base) */}
          <div
            className="surface-inset"
            style={{
              padding: '9px 11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              borderColor: classInfo.rank === 1 ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 99, background: 'var(--chip-emerald-bg)', color: 'var(--chip-emerald-text)' }}>
                  ขั้น I · Lv.1
                </span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{cls.name}</span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{cls.enName} · {cls.roleTag}</div>
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-emerald-accent)', flexShrink: 0 }}>
              {classInfo.rank === 1 ? 'ปัจจุบัน' : 'ผ่านแล้ว'}
            </span>
          </div>

          {/* Tier 2 (Lv.5) & Tier 3 (Lv.10) */}
          {cls.evolutions.map((evo) => {
            const achieved = classInfo.rank >= evo.rank;
            const isNext = classInfo.nextEvo?.rank === evo.rank;
            const canPromoteNow = isNext && state.level >= evo.unlockLevel;
            return (
              <div
                key={evo.rank}
                className="surface-inset"
                style={{
                  padding: '10px 11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: achieved ? 'var(--selected-row-bg)' : canPromoteNow ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  borderColor: achieved || canPromoteNow ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: achieved ? 'var(--chip-emerald-bg)' : canPromoteNow ? 'var(--chip-gold-active-bg)' : 'var(--chip-muted-bg)',
                        color: achieved ? 'var(--chip-emerald-text)' : canPromoteNow ? 'var(--chip-gold-active-text)' : 'var(--text-muted)',
                      }}
                    >
                      ขั้น {evo.rank === 3 ? 'III' : 'II'} · Lv.{evo.unlockLevel}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: achieved || canPromoteNow ? 'var(--text-main)' : 'var(--text-secondary)' }}>
                      {evo.name}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{evo.enName}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: achieved || canPromoteNow ? 'var(--text-gold-accent)' : 'var(--text-muted)', marginTop: 2 }}>
                    ✦ {evo.bonusText} {evo.rank === 3 ? '· ชุดราชันย์ 64px + ปีก/วงเวทย์' : '· เปลี่ยนชุด+ผ้าคลุม 64px'}
                  </div>
                </div>

                <div style={{ flexShrink: 0 }}>
                  {achieved ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 800, color: 'var(--text-emerald-accent)' }}>
                      <Icon name="check-circle-2" size={13} />
                      {classInfo.rank === evo.rank ? 'ปัจจุบัน' : 'ผ่านแล้ว'}
                    </span>
                  ) : canPromoteNow ? (
                    <button
                      id="profilePromoteClassBtn"
                      onClick={onPromoteClass}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 9,
                        background: 'var(--chip-gold-active-bg)',
                        color: 'var(--chip-gold-active-text)',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      เลื่อนขั้น!
                    </button>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 700, color: 'var(--text-muted)' }}>
                      <Icon name="lock" size={11} />
                      Lv.{evo.unlockLevel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4 Class Skills */}
        <div className="surface-inset" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 12 }}>
          <div>
            <strong style={{ color: 'var(--text-gold-accent)' }}>1. Passive — {cls.passiveName}:</strong>
            <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)', fontSize: 11 }}>{cls.passiveDesc}</p>
          </div>
          <div className="divider-line" style={{ paddingTop: 8 }}>
            <strong style={{ color: 'var(--text-sky-accent)' }}>
              2. Active Spell — {cls.activeSpell.name} ({getSpellCost(cls, 'basic', state.level, classInfo.rank)} MP):
            </strong>
            <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)', fontSize: 11 }}>{cls.activeSpell.desc}</p>
          </div>
          <div className="divider-line" style={{ paddingTop: 8 }}>
            <strong style={{ color: masteryUnlocked ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
              3. Mastery — {cls.masteryName} {masteryUnlocked ? '(ปลดล็อกแล้ว)' : '(ล็อก: Lv.3)'}:
            </strong>
            <p style={{ margin: '2px 0 0', color: masteryUnlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
              {cls.masteryDesc}
            </p>
          </div>
          <div className="divider-line" style={{ paddingTop: 8 }}>
            <strong style={{ color: ultUnlocked ? 'var(--text-ult-accent)' : 'var(--text-muted)' }}>
              4. Ultimate — {cls.ultimateSpell.name} ({getSpellCost(cls, 'ultimate', state.level, classInfo.rank)} MP) {ultUnlocked ? '(พร้อมใช้!)' : `(ล็อก: Lv.${cls.ultimateSpell.unlockLevel})`}:
            </strong>
            <p style={{ margin: '2px 0 0', color: ultUnlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
              {cls.ultimateSpell.desc}
            </p>
          </div>
        </div>
      </section>

      {/* Weekly Focus Bar Chart & 28-Day Heatmap */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">สถิติโฟกัส 7 วัน & 28 วัน</h2>
          <span className="section-meta tabular-nums">7 วัน · {weeklyTotalMin} นาที</span>
        </div>

        <div className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>เวลาโฟกัสรายวัน (นาที)</div>
            <div className="bar-chart">
              {weeklyDays.map((day) => {
                const heightPct = day.minutes > 0 ? Math.max(12, Math.round((day.minutes / maxWeeklyMin) * 100)) : 6;
                return (
                  <div key={day.key} className="bar-col">
                    <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 700, color: day.minutes > 0 ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                      {day.minutes > 0 ? day.minutes : ''}
                    </span>
                    <div
                      className="bar-fill"
                      style={{
                        height: `${heightPct}%`,
                        opacity: day.minutes > 0 ? 1 : 0.25,
                      }}
                    />
                    <span style={{ fontSize: 10, fontWeight: day.isToday ? 800 : 600, color: day.isToday ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="divider-line" style={{ paddingTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>ปฏิทินความสม่ำเสมอ (28 วันล่าสุด)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>
                <span>น้อย</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span key={lvl} className={`heatmap-l${lvl}`} style={{ width: 10, height: 10, borderRadius: 3, display: 'inline-block' }} />
                ))}
                <span>มาก</span>
              </div>
            </div>
            <div className="heatmap-grid">
              {heatmapDays.map((cell) => (
                <div
                  key={cell.key}
                  className={`heatmap-cell heatmap-l${cell.level}`}
                  title={`${cell.key}: ${cell.mins} นาที`}
                >
                  {cell.dayNum}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Overall Stats */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">สถิติสะสมทั้งหมด</h2>
          <span className="section-meta">ALL TIME</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div className="surface-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              <Icon name="clock" size={14} style={{ color: 'var(--gold)' }} />
              เวลาโฟกัสรวม
            </div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
              {formatHoursMinutes(state.totalMinutes)}
            </div>
          </div>
          <div className="surface-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              <Icon name="swords" size={14} style={{ color: 'var(--text-crimson-accent)' }} />
              ด่านที่พิชิตแล้ว
            </div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
              {state.defeatedBossIds.length}{' '}
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>/ {totalStoryStages}</span>
            </div>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center', paddingBottom: 12, borderBottom: '1px solid var(--divider-color)' }}>
            <div>
              <div className="tabular-nums" style={{ fontSize: 23, fontWeight: 800 }}>{state.streak}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>สตรีคปัจจุบัน</div>
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: 23, fontWeight: 800 }}>{state.bestStreak}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>สถิติสูงสุด</div>
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: 23, fontWeight: 800 }}>{state.focusDays}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>วันที่โฟกัส</div>
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '10px 0 0', fontWeight: 500 }}>
            วันนี้: {focusDayProg} / 10 นาที เพื่อนับเป็น 1 วันโฟกัสต่อเนื่อง
          </p>
        </div>
      </section>

      {/* Milestones Accordion */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">ความสำเร็จและเกียรติยศ</h2>
          <span className="section-meta">ACHIEVEMENTS</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {milestones.map((g) => {
            const doneCnt = g.items.filter((x) => x.done).length;
            const isOpen = openMilestone === g.id;
            return (
              <div key={g.id} className="surface-card" style={{ overflow: 'hidden' }}>
                <button
                  onClick={() => setOpenMilestone(isOpen ? null : g.id)}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{g.title}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>
                    <span className="tabular-nums">{doneCnt} / {g.items.length}</span>
                    <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={15} />
                  </span>
                </button>
                {isOpen && (
                  <div className="divider-line" style={{ padding: '12px 16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {g.items.map((it) => (
                      <div key={it.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: it.done ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
                            color: it.done ? 'var(--text-emerald-accent)' : 'var(--text-muted)',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name={it.done ? 'check' : 'lock'} size={14} />
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: it.done ? 'var(--text-main)' : 'var(--text-muted)' }}>{it.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{it.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mobile & Save Backup Settings */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">ตั้งค่ามือถือและสำรองข้อมูล</h2>
          <span className="section-meta">SETTINGS</span>
        </div>

        <div className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Theme Mode Selector (Light Sunlit / Dark Obsidian) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 10, borderBottom: '1px solid var(--divider-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
                <Icon name={state.themeMode === 'dark' ? 'moon' : 'sun'} size={15} style={{ color: 'var(--gold)' }} />
                <span>โหมดสีหน้าจอ (Theme UI)</span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                {state.themeMode === 'dark' ? 'Dark · Obsidian' : 'Light · Sunlit'}
              </span>
            </div>
            <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button
                id="themeLightBtn"
                onClick={() => state.themeMode !== 'light' && onUpdateProfile({ themeMode: 'light' })}
                className={`segmented-btn ${state.themeMode === 'light' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Icon name="sun" size={13} />
                <span>โหมดสว่าง (Sunlit)</span>
              </button>
              <button
                id="toggleThemeModeBtn"
                onClick={() => state.themeMode !== 'dark' && onUpdateProfile({ themeMode: 'dark' })}
                className={`segmented-btn ${state.themeMode === 'dark' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Icon name="moon" size={13} />
                <span>โหมดมืด (Dark UI)</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 4 }}>เวลาพักสั้น (นาที)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={state.shortBreakMinutes}
                onChange={(e) => onUpdateProfile({ shortBreakMinutes: Math.max(1, Math.min(30, Number(e.target.value) || 5)) })}
                className="text-input tabular-nums"
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 4 }}>เวลาพักยาว (นาที)</label>
              <input
                type="number"
                min={5}
                max={60}
                value={state.longBreakMinutes}
                onChange={(e) => onUpdateProfile({ longBreakMinutes: Math.max(5, Math.min(60, Number(e.target.value) || 15)) })}
                className="text-input tabular-nums"
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Icon name="smartphone" size={15} style={{ color: 'var(--gold)' }} />
              <span>ป้องกันหน้าจอดับระหว่างโฟกัส (Wake Lock)</span>
            </div>
            <button
              onClick={() => onUpdateProfile({ keepAwakeEnabled: !state.keepAwakeEnabled })}
              className="btn-subtle"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                background: state.keepAwakeEnabled ? 'var(--chip-gold-bg)' : undefined,
                borderColor: state.keepAwakeEnabled ? 'var(--chip-gold-border)' : undefined,
                color: state.keepAwakeEnabled ? 'var(--chip-gold-text)' : undefined,
              }}
            >
              {state.keepAwakeEnabled ? 'เปิด' : 'ปิด'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Icon name="bell" size={15} style={{ color: 'var(--gold)' }} />
              <span>แจ้งเตือนเมื่อครบเวลา (Notification)</span>
            </div>
            <button
              onClick={onRequestNotifications}
              className="btn-subtle"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                background: state.notificationsEnabled ? 'var(--chip-gold-bg)' : undefined,
                borderColor: state.notificationsEnabled ? 'var(--chip-gold-border)' : undefined,
                color: state.notificationsEnabled ? 'var(--chip-gold-text)' : undefined,
              }}
            >
              {state.notificationsEnabled ? 'เปิดใช้งาน' : 'อนุญาต'}
            </button>
          </div>

          <div className="divider-line" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 10 }}>
            <button id="exportSaveBtn" className="btn-subtle" onClick={onExportSave}>
              <Icon name="download" size={14} />
              <span>สำรองเซฟ JSON</span>
            </button>
            <button id="importSaveBtn" className="btn-subtle" onClick={() => fileInputRef.current?.click()}>
              <Icon name="upload" size={14} />
              <span>กู้คืนเซฟ JSON</span>
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileImport} style={{ display: 'none' }} />
          </div>
        </div>
      </section>

      {/* Recent Focus Sessions */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">ประวัติการโฟกัสล่าสุด</h2>
          <span className="section-meta">15 รอบล่าสุด</span>
        </div>
        <div className="surface-card" style={{ padding: 14 }}>
          {state.recentSessions.length === 0 ? (
            <div style={{ padding: '16px 0', textAlign: 'center' }}>
              <div className="font-display" style={{ fontSize: 20, fontWeight: 700 }}>เรื่องราวของคุณเพิ่งเริ่มต้น</div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>รอบโฟกัสที่ทำสำเร็จจะถูกบันทึกไว้ที่นี่</p>
            </div>
          ) : (
            state.recentSessions.map((s, idx) => {
              const c = getMageClass(s.classId);
              return (
                <div
                  key={s.id}
                  style={{
                    padding: '10px 0',
                    borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    fontSize: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.taskTitle ? `${s.taskTitle} · ` : ''}{s.category} · {s.minutes} นาที
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {c.name} · {s.date}
                    </div>
                  </div>
                  <div className="tabular-nums" style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ color: 'var(--text-gold-accent)', fontWeight: 800 }}>+{s.xp} XP</div>
                    <div style={{ fontSize: 11, color: 'var(--text-crimson-accent)', fontWeight: 700 }}>-{s.damage} HP{s.isCrit ? '!' : ''}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
