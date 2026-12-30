import React, { useEffect, useRef, useState } from 'react';
import {
  formatHoursMinutes,
  getAllEncountersFlat,
  getClassDisplayInfo,
  getDayKeyOffset,
  getMageClass,
  xpNeededForLevel,
} from '../engine/gameLogic';
import { localizeClass, tx } from '../i18n/translations';
import {
  formatAudioDuration,
  formatAudioSize,
  type CustomAudioKind,
  type CustomAudioTrack,
} from '../services/customAudioStore';
import type { AppLanguage, ArcaneKeystoneId, GameState, NeutralSpellId, SpellSlot, TalentId } from '../types/game';
import { AchievementsTitlesPanel } from './ExpansionPanels';
import { ClassSkillTreeView } from './ClassSkillTreeView';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';
import { Icon } from './Icon';
import { SkillTreePanel } from './SkillTreePanel';

export type ProfileTab = 'class' | 'skills' | 'stats' | 'settings';

interface ProfileViewProps {
  state: GameState;
  customTracks: CustomAudioTrack[];
  ambientPreviewing: boolean;
  requestedTab?: { tab: ProfileTab; key: number } | null;
  onUpdateProfile: (patch: Partial<GameState>) => void;
  onOpenClassModal: () => void;
  onPromoteClass: () => void;
  onClaimAchievement: (achId: string) => void;
  onEquipTitle: (achId: string | null) => void;
  onRequestNotifications: () => void;
  onAddCustomAudio: (kind: CustomAudioKind, files: FileList) => Promise<void>;
  onRenameCustomAudio: (id: string, name: string) => Promise<void>;
  onDeleteCustomAudio: (track: CustomAudioTrack) => Promise<void>;
  onPlayCustomAudio: (track: CustomAudioTrack) => void;
  onExportSave: () => void;
  onImportSave: (jsonText: string) => void;
  onResetProgress: () => void;
  onUpgradeTalent: (id: TalentId) => void;
  onResetTalents: () => void;
  onToggleArcaneKeystone: (keystoneId: ArcaneKeystoneId) => void;
  onSelectArcaneSpec: (
    fork: 'tempo' | 'goal',
    specId: 'sprint_caster' | 'deep_focus' | 'recall_scholar' | 'boss_executioner'
  ) => void;
  onUpgradeNeutralNode: (nodeId: string) => void;
  onToggleNeutralKeystone: (keystoneId: 'overload' | 'blood_pact' | 'polymath') => void;
  onResetNeutralTree: () => void;
  onSelectSpellSlot: (slot: SpellSlot) => void;
  onToggleSupportSlot: (slot: NeutralSpellId) => void;
  onCycleSpellGambit: (slot: SpellSlot) => void;
  timerRunning: boolean;
}

const TH_WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  customTracks,
  ambientPreviewing,
  requestedTab = null,
  onUpdateProfile,
  onOpenClassModal,
  onPromoteClass,
  onClaimAchievement,
  onEquipTitle,
  onRequestNotifications,
  onAddCustomAudio,
  onRenameCustomAudio,
  onDeleteCustomAudio,
  onPlayCustomAudio,
  onExportSave,
  onImportSave,
  onResetProgress,
  onUpgradeTalent,
  onResetTalents,
  onToggleArcaneKeystone,
  onSelectArcaneSpec,
  onUpgradeNeutralNode,
  onToggleNeutralKeystone,
  onResetNeutralTree,
  onSelectSpellSlot,
  onToggleSupportSlot,
  onCycleSpellGambit,
  timerRunning,
}) => {
  const [profileTab, setProfileTab] = useState<ProfileTab>(requestedTab?.tab || 'class');
  const [showClassSkills, setShowClassSkills] = useState(false);

  useEffect(() => {
    if (requestedTab?.tab) {
      setProfileTab(requestedTab.tab);
    }
  }, [requestedTab]);
  const [openMilestone, setOpenMilestone] = useState<string | null>(null);
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [audioTab, setAudioTab] = useState<CustomAudioKind>('bgm');
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [editingTrackName, setEditingTrackName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgmUploadRef = useRef<HTMLInputElement | null>(null);
  const ambientUploadRef = useRef<HTMLInputElement | null>(null);

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const customBgmTracks = customTracks.filter((t) => t.kind === 'bgm');
  const customAmbientTracks = customTracks.filter((t) => t.kind === 'ambient');
  const activeCustomList = audioTab === 'bgm' ? customBgmTracks : customAmbientTracks;
  const totalCustomBytes = customTracks.reduce((sum, t) => sum + (t.sizeBytes || 0), 0);

  const handleCustomFilePick = async (kind: CustomAudioKind, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingAudio(true);
    try {
      await onAddCustomAudio(kind, files);
    } finally {
      setUploadingAudio(false);
      e.target.value = '';
    }
  };

  const commitRename = async (id: string) => {
    const trimmed = editingTrackName.trim();
    if (trimmed) {
      await onRenameCustomAudio(id, trimmed);
    }
    setEditingTrackId(null);
    setEditingTrackName('');
  };

  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const neededXp = xpNeededForLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const focusDayProg = Math.min(10, state.todayMinutes);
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
      label: (lang === 'en' ? EN_WEEKDAYS : TH_WEEKDAYS)[d.getDay()],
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

  const triedCount = state.classesTried?.length || 1;

  const milestones = [
    {
      id: 'foundations',
      title: tx(lang, 'ปฐมบทนักปราชญ์ (Foundations)', 'Scholar Foundations'),
      items: [
        { name: tx(lang, 'ก้าวแรกแห่งสมาธิ', 'First Spark of Focus'), desc: tx(lang, 'โฟกัสสำเร็จครั้งแรก', 'Complete your first focus session'), done: state.totalSessions >= 1 },
        { name: tx(lang, 'ผู้สะสมปัญญา', 'Keeper of Wisdom'), desc: tx(lang, 'สะสมเวลาโฟกัสรวมครบ 60 นาที', 'Accumulate 60 total focus minutes'), done: state.totalMinutes >= 60 },
        { name: tx(lang, 'ปลดล็อกสกิลขั้นสูง', 'Arcane Mastery'), desc: tx(lang, 'ขึ้นสู่เลเวล 3', 'Reach Level 3'), done: state.level >= 3 },
        { name: tx(lang, 'ปลดล็อกเวทย์ท่าไม้ตาย & คลาสขั้น II', 'Ultimate & Rank II Promotion'), desc: tx(lang, 'ขึ้นสู่เลเวล 10', 'Reach Level 10'), done: state.level >= 10 },
        { name: tx(lang, 'จอมเวทย์จุติ · คลาสขั้น III', 'Ascended Archmage · Rank III'), desc: tx(lang, 'ขึ้นสู่เลเวล 25', 'Reach Level 25'), done: state.level >= 25 },
      ],
    },
    {
      id: 'ch12',
      title: tx(lang, 'บทที่ I – II · หอคอยและเตาหลอม', 'Chapters I – II · Awakening & Tempering'),
      items: [
        { name: tx(lang, 'นักล่าอสูรหมึก', 'Ink Imp Hunter'), desc: tx(lang, 'ปราบ Sloth Ink Imp', 'Defeat Sloth Ink Imp'), done: state.defeatedBossIds.includes('c1_m1') },
        { name: tx(lang, 'ผู้พิชิตบทที่ I', 'Chapter I Conqueror'), desc: tx(lang, 'ปราบบอส Warden of Stagnation', 'Defeat Warden of Stagnation'), done: state.defeatedBossIds.includes('c1_boss') },
        { name: tx(lang, 'เจ้าแห่งกาลเวลา', 'Clockwork Vanquisher'), desc: tx(lang, 'ปราบบอส Clockwork Specter (บทที่ II)', 'Defeat Clockwork Specter (Chapter II)'), done: state.defeatedBossIds.includes('c2_boss') },
      ],
    },
    {
      id: 'ch345',
      title: tx(lang, 'บทที่ III – V & หอคอยอนันต์', 'Chapters III – V & Endless Tower'),
      items: [
        { name: tx(lang, 'ผู้พิชิตราชันย์ม่านหมอก', 'Veil Sovereign Slayer'), desc: tx(lang, 'ปราบบอสบทที่ III', 'Defeat Chapter III Boss'), done: state.defeatedBossIds.includes('c3_boss') },
        { name: tx(lang, 'ผู้ทำลายคราสอนันต์', 'Eclipse Breaker'), desc: tx(lang, 'ปราบบอสบทที่ IV', 'Defeat Chapter IV Boss'), done: state.defeatedBossIds.includes('c4_boss') },
        { name: tx(lang, 'ผู้ปราบมังกรดารา', 'Astral Dragonslayer'), desc: tx(lang, 'ปราบ Aurelion (บอสบทที่ V)', 'Slay Aurelion (Chapter V Boss)'), done: state.defeatedBossIds.includes('c5_boss') },
        { name: tx(lang, 'ผู้ไต่หอคอยอนันต์', 'Endless Climber'), desc: tx(lang, 'พิชิตหอคอย Endless อย่างน้อย 1 ชั้น', 'Clear at least 1 Endless Tower floor'), done: state.endlessClearedCount >= 1 },
      ],
    },
    {
      id: 'collector',
      title: tx(lang, 'นักสะสมแห่งสถาบันเวทมนตร์', 'Arcane Academy Collector'),
      items: [
        { name: tx(lang, 'นักทดลองศาสตร์เวทย์', 'Arcane Experimenter'), desc: tx(lang, `ลองเปลี่ยนสายอาชีพอย่างน้อย 3 สาย (${triedCount}/20)`, `Try at least 3 mage classes (${triedCount}/20)`), done: triedCount >= 3 },
        { name: tx(lang, 'ปรมาจารย์ 10 สายเวทย์', 'Master of 10 Paths'), desc: tx(lang, `ลองฝึกฝนสายอาชีพครบ 10 สาย (${triedCount}/20)`, `Try 10 different mage classes (${triedCount}/20)`), done: triedCount >= 10 },
        { name: tx(lang, 'มหาปราชญ์ครบ 20 สาย', 'Grandmaster of All 20 Paths'), desc: tx(lang, `เชี่ยวชาญครบทั้ง 20 สายจอมเวทย์ (${triedCount}/20)`, `Try all 20 mage classes (${triedCount}/20)`), done: triedCount >= 20 },
        { name: tx(lang, 'นักล่าหีบสมบัติ', 'Treasure Seeker'), desc: tx(lang, 'เปิดหีบสมบัติบอสอย่างน้อย 3 หีบ', 'Open at least 3 boss treasure chests'), done: (state.totalChestsOpened || 0) >= 3 },
        { name: tx(lang, 'นักผจญภัยบนเส้นทางเวทย์', 'Trail Wayfarer'), desc: tx(lang, `ทำเควสระหว่างเดินทางครบ 5 เควส (${state.expeditionsCompleted || 0}/5)`, `Complete 5 mid-focus Journey Quests (${state.expeditionsCompleted || 0}/5)`), done: (state.expeditionsCompleted || 0) >= 5 },
        { name: tx(lang, 'ยอดนักเดินทางแห่งม่านหมอก', 'Veteran Wayfarer'), desc: tx(lang, `ทำเควสระหว่างเดินทางครบ 15 เควส (${state.expeditionsCompleted || 0}/15)`, `Complete 15 mid-focus Journey Quests (${state.expeditionsCompleted || 0}/15)`), done: (state.expeditionsCompleted || 0) >= 15 },
        { name: tx(lang, 'นักเดินทางพันเมตร', 'Thousand-Meter Mage'), desc: tx(lang, `เดินทางสะสมครบ 1,000 เมตร (${state.expeditionDistanceM || 0}m)`, `Travel 1,000 total meters (${state.expeditionDistanceM || 0}m)`), done: (state.expeditionDistanceM || 0) >= 1000 },
        { name: tx(lang, 'คลังศาสตราอันมั่งคั่ง', 'Grand Armory Collector'), desc: tx(lang, `สะสมอุปกรณ์ครบ 15 ชิ้น (${state.ownedItems.length} ชิ้น)`, `Collect 15 Armory items (${state.ownedItems.length} owned)`), done: state.ownedItems.length >= 15 },
        { name: tx(lang, 'เจ้าแห่งศาสตรา 30 ชิ้น', 'Master of 30 Relics'), desc: tx(lang, `สะสมอาวุธ เกราะ และเรลิกครบ 30 ชิ้น (${state.ownedItems.length} ชิ้น)`, `Collect 30 Weapons, Armor & Relics (${state.ownedItems.length} owned)`), done: state.ownedItems.length >= 30 },
        { name: tx(lang, 'คัมภีร์อสูรครึ่งเล่ม', 'Half-Filled Bestiary'), desc: tx(lang, 'ปราบมอนสเตอร์ครบ 15 ชนิด', 'Defeat 15 unique creatures'), done: state.defeatedBossIds.length >= 15 },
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

  const visibleSessions = showAllSessions ? state.recentSessions : state.recentSessions.slice(0, 4);

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Compact Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <p className="eyebrow">{tx(lang, 'SCHOLAR CHRONICLE', 'SCHOLAR CHRONICLE')}</p>
          <h1 className="font-display page-title">{tx(lang, 'บันทึกและตั้งค่า', 'Chronicle & Settings')}</h1>
        </div>
        <button
          id="profileResetBtn"
          onClick={onResetProgress}
          className="btn-subtle"
          title={tx(lang, 'รีเซ็ตข้อมูล', 'Reset progress')}
          style={{ padding: 8, color: 'var(--text-crimson-accent)' }}
        >
          <Icon name="rotate-ccw" size={15} />
        </button>
      </header>

      {/* Clean 4-Tab Sub-Navigation (Class | Skills | Stats | Settings) */}
      <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <button
          id="profileTabClass"
          onClick={() => setProfileTab('class')}
          className={`segmented-btn ${profileTab === 'class' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
        >
          <Icon name="sparkles" size={12} />
          <span>{tx(lang, 'สายอาชีพ', 'Class')}</span>
        </button>
        <button
          id="profileTabSkills"
          onClick={() => setProfileTab('skills')}
          className={`segmented-btn ${profileTab === 'skills' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
        >
          <Icon name="wand-2" size={12} />
          <span>{tx(lang, 'สกิลทรี', 'Skills')}</span>
          {state.skillPoints > 0 && (
            <span
              className="tabular-nums"
              style={{
                padding: '0 4px',
                borderRadius: 999,
                background: 'var(--chip-gold-active-bg)',
                color: 'var(--chip-gold-active-text)',
                fontSize: 9,
                fontWeight: 900,
              }}
            >
              {state.skillPoints}
            </span>
          )}
        </button>
        <button
          id="profileTabStats"
          onClick={() => setProfileTab('stats')}
          className={`segmented-btn ${profileTab === 'stats' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
        >
          <Icon name="trophy" size={12} />
          <span>{tx(lang, 'สถิติ', 'Stats')}</span>
        </button>
        <button
          id="profileTabSettings"
          onClick={() => setProfileTab('settings')}
          className={`segmented-btn ${profileTab === 'settings' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
        >
          <Icon name="sliders" size={12} />
          <span>{tx(lang, 'ตั้งค่า', 'Settings')}</span>
        </button>
      </div>

      {/* ================================================================
          TAB 1: CLASS & PROFILE
         ================================================================ */}
      {profileTab === 'class' && (
        <>
          {/* Compact Hero Identity Card */}
          <section className="surface-card surface-card-gold" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <img
                src={cls.image}
                alt={classInfo.name}
                style={{ width: 54, height: 54, borderRadius: 13, objectFit: 'cover', border: `2px solid ${classInfo.rank > 1 ? classInfo.auraColor : 'var(--border-gold)'}` }}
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
                    fontSize: 21,
                    fontWeight: 700,
                    width: '100%',
                    outline: 'none',
                    paddingBottom: 1,
                    color: 'var(--text-main)',
                  }}
                />
                <div style={{ fontSize: 11.5, marginTop: 3, fontWeight: 700, color: classInfo.auraColor }}>
                  {classInfo.name} · {classInfo.rankLabel} · Lv.{state.level}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="profileStatusInput" className="eyebrow" style={{ display: 'block', marginBottom: 4, color: 'var(--text-muted)' }}>
                {tx(lang, 'ปณิธาน / สถานะปัจจุบัน', 'MOTTO / STATUS')}
              </label>
              <input
                id="profileStatusInput"
                type="text"
                maxLength={60}
                defaultValue={state.statusText}
                onBlur={(e) => onUpdateProfile({ statusText: e.target.value.trim() })}
                className="text-input"
                style={{ padding: '7px 10px', fontSize: 12 }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-gold-accent)', fontWeight: 700 }}>LEVEL {String(state.level).padStart(2, '0')}</span>
                <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{state.xp} / {neededXp} XP</span>
              </div>
              <div className="progress-track" style={{ height: 6 }}>
                <div className="progress-fill" style={{ width: `${xpPct}%`, background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }} />
              </div>
            </div>
          </section>

          {/* Class Evolution Tree (3 Tiers) + Collapsible 8 Class Skills */}
          <section className="surface-card" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <p className="eyebrow">{tx(lang, 'เส้นทางเลื่อนขั้น (3 ขั้น)', 'CLASS EVOLUTION (3 RANKS)')}</p>
                <h2 className="font-display" style={{ fontSize: 18, fontWeight: 700, margin: '1px 0 0' }}>
                  {lang === 'en' ? classInfo.name : `${classInfo.name} (${classInfo.enName})`}
                </h2>
              </div>
              <button
                id="profileSwitchClassBtn"
                onClick={onOpenClassModal}
                className="btn-outline-gold"
                style={{ padding: '6px 10px', fontSize: 11, borderRadius: 9, flexShrink: 0 }}
              >
                {tx(lang, 'เปลี่ยนสาย (20)', 'Switch (20)')}
              </button>
            </div>

            {/* 3-Tier Evolution Ladder */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {/* Tier 1 (Base) */}
              <div
                className="surface-inset"
                style={{
                  padding: '8px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 9,
                  borderColor: classInfo.rank === 1 ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 99, background: 'var(--chip-emerald-bg)', color: 'var(--chip-emerald-text)' }}>
                      {tx(lang, 'ขั้น I · Lv.1', 'Rank I · Lv.1')}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{cls.name}</span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                    {lang === 'en' ? cls.roleTag : `${cls.enName} · ${cls.roleTag}`}
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-emerald-accent)', flexShrink: 0 }}>
                  {classInfo.rank === 1 ? tx(lang, 'ปัจจุบัน', 'Current') : tx(lang, 'ผ่านแล้ว', 'Cleared')}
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
                      padding: '8px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 9,
                      background: achieved ? 'var(--selected-row-bg)' : canPromoteNow ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                      borderColor: achieved || canPromoteNow ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <HeroSprite32Avatar
                      classId={state.classId}
                      rank={evo.rank}
                      size={40}
                      action="idle"
                      auraColor={achieved || canPromoteNow ? evo.auraColor : undefined}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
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
                          {tx(lang, `ขั้น ${evo.rank === 3 ? 'III' : 'II'} · Lv.${evo.unlockLevel}`, `Rank ${evo.rank === 3 ? 'III' : 'II'} · Lv.${evo.unlockLevel}`)}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: achieved || canPromoteNow ? 'var(--text-main)' : 'var(--text-secondary)' }}>
                          {evo.name}
                        </span>
                      </div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: achieved || canPromoteNow ? 'var(--text-gold-accent)' : 'var(--text-muted)', marginTop: 2 }}>
                        ✦ {evo.bonusText}
                      </div>
                    </div>

                    <div style={{ flexShrink: 0 }}>
                      {achieved ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 800, color: 'var(--text-emerald-accent)' }}>
                          <Icon name="check-circle-2" size={12} />
                          {classInfo.rank === evo.rank ? tx(lang, 'ปัจจุบัน', 'Current') : tx(lang, 'ผ่านแล้ว', 'Cleared')}
                        </span>
                      ) : canPromoteNow ? (
                        <button
                          id="profilePromoteClassBtn"
                          onClick={onPromoteClass}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 8,
                            background: 'var(--chip-gold-active-bg)',
                            color: 'var(--chip-gold-active-text)',
                            fontSize: 10.5,
                            fontWeight: 800,
                          }}
                        >
                          {tx(lang, 'เลื่อนขั้น!', 'Promote!')}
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

            {/* Collapsible 8 Class Skills Drawer */}
            <button
              onClick={() => setShowClassSkills((v) => !v)}
              className="btn-subtle"
              style={{ width: '100%', justifyContent: 'space-between', padding: '8px 11px', fontSize: 11.5 }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                <Icon name="book-open" size={13} />
                {tx(lang, '🌳 ผังสกิลสายอาชีพ (Rank I–III · เลือกสาย A/B)', '🌳 Class Skill Tree (Rank I–III · Path A/B)')}
              </span>
              <Icon name={showClassSkills ? 'chevron-up' : 'chevron-down'} size={14} />
            </button>

            {showClassSkills && (
              <ClassSkillTreeView
                cls={cls}
                classRank={classInfo.rank}
                level={state.level}
                lang={lang}
                choice={state.rankSkillChoices?.[cls.id]}
                activeNeutralKeystone={state.activeNeutralKeystone}
                onSelectPath={(rank, path) => {
                  const prev = state.rankSkillChoices || {};
                  const cur = prev[cls.id] || {};
                  onUpdateProfile({
                    rankSkillChoices: {
                      ...prev,
                      [cls.id]: {
                        ...cur,
                        ...(rank === 1 ? { rank1: path } : rank === 2 ? { rank2: path } : { rank3: path }),
                      },
                    },
                  });
                }}
              />
            )}
          </section>
        </>
      )}

      {/* ================================================================
          TAB 2: SKILL TREES HUB (CLASS A/B + NEUTRAL 32-NODE + ARCANE 28-NODE)
         ================================================================ */}
      {profileTab === 'skills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <section className="surface-card surface-card-gold" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <Icon name="book-open" size={15} style={{ color: 'var(--text-gold-accent)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                    {tx(lang, `ผังสกิลสายอาชีพ · ${classInfo.name}`, `Class Skill Tree · ${classInfo.name}`)}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'เลือกสลับสกิลสาย A / สาย B ของ Rank I–III ได้ฟรีทุกเมื่อ', 'Switch freely between Path A & Path B across Rank I–III')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenClassModal}
                className="btn-subtle"
                style={{ padding: '4px 9px', fontSize: 10, flexShrink: 0 }}
              >
                {tx(lang, 'เปลี่ยนอาชีพ', 'Switch')}
              </button>
            </div>
            <ClassSkillTreeView
              cls={cls}
              classRank={classInfo.rank}
              level={state.level}
              lang={lang}
              choice={state.rankSkillChoices?.[cls.id]}
              activeNeutralKeystone={state.activeNeutralKeystone}
              onSelectPath={(rank, path) => {
                const prev = state.rankSkillChoices || {};
                const cur = prev[cls.id] || {};
                onUpdateProfile({
                  rankSkillChoices: {
                    ...prev,
                    [cls.id]: {
                      ...cur,
                      ...(rank === 1 ? { rank1: path } : rank === 2 ? { rank2: path } : { rank3: path }),
                    },
                  },
                });
              }}
            />
          </section>

          <SkillTreePanel
            state={state}
            lang={lang}
            onUpgradeTalent={onUpgradeTalent}
            onResetTalents={onResetTalents}
            onToggleArcaneKeystone={onToggleArcaneKeystone}
            onSelectArcaneSpec={onSelectArcaneSpec}
            onUpgradeNeutralNode={onUpgradeNeutralNode}
            onToggleNeutralKeystone={onToggleNeutralKeystone}
            onResetNeutralTree={onResetNeutralTree}
            onSelectSpellSlot={onSelectSpellSlot}
            onToggleSupportSlot={onToggleSupportSlot}
            onCycleSpellGambit={onCycleSpellGambit}
            timerRunning={timerRunning}
          />
        </div>
      )}

      {/* ================================================================
          TAB 2: STATS, HONORS & HISTORY
         ================================================================ */}
      {profileTab === 'stats' && (
        <>
          {/* Compact 4-Metric All-Time Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="surface-card" style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                <Icon name="clock" size={13} style={{ color: 'var(--gold)' }} />
                {tx(lang, 'โฟกัสรวม', 'Total Focus')}
              </div>
              <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 800, marginTop: 3 }}>
                {formatHoursMinutes(state.totalMinutes)}
              </div>
            </div>
            <div className="surface-card" style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                <Icon name="swords" size={13} style={{ color: 'var(--text-crimson-accent)' }} />
                {tx(lang, 'ด่านที่พิชิต', 'Stages')}
              </div>
              <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 800, marginTop: 3 }}>
                {state.defeatedBossIds.length}{' '}
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>/ {totalStoryStages}</span>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: '10px 12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center', paddingBottom: 8, borderBottom: '1px solid var(--divider-color)' }}>
              <div>
                <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800 }}>{state.streak}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'สตรีค', 'Streak')}</div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800 }}>{state.bestStreak}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'สูงสุด', 'Best')}</div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800 }}>{state.focusDays}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'วันที่โฟกัส', 'Days')}</div>
              </div>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '8px 0 0', textAlign: 'center' }}>
              {tx(lang, `วันนี้: ${focusDayProg}/10 นาที เพื่อนับเป็นวันโฟกัสต่อเนื่อง`, `Today: ${focusDayProg}/10 min to keep your streak`)}
            </p>
          </div>

          {/* Weekly Chart & 28-Day Heatmap */}
          <div className="surface-card" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {tx(lang, 'โฟกัส 7 วันล่าสุด (นาที)', 'Last 7 Days (min)')}
                </span>
                <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                  {weeklyTotalMin} {tx(lang, 'น.', 'm')}
                </span>
              </div>
              <div className="bar-chart">
                {weeklyDays.map((day) => {
                  const heightPct = day.minutes > 0 ? Math.max(12, Math.round((day.minutes / maxWeeklyMin) * 100)) : 6;
                  return (
                    <div key={day.key} className="bar-col">
                      <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 700, color: day.minutes > 0 ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                        {day.minutes > 0 ? day.minutes : ''}
                      </span>
                      <div className="bar-fill" style={{ height: `${heightPct}%`, opacity: day.minutes > 0 ? 1 : 0.25 }} />
                      <span style={{ fontSize: 10, fontWeight: day.isToday ? 800 : 600, color: day.isToday ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="divider-line" style={{ paddingTop: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {tx(lang, 'ปฏิทิน 28 วันล่าสุด', '28-Day Consistency')}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 9, color: 'var(--text-muted)' }}>
                  <span>{tx(lang, 'น้อย', 'Less')}</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span key={lvl} className={`heatmap-l${lvl}`} style={{ width: 9, height: 9, borderRadius: 2.5, display: 'inline-block' }} />
                  ))}
                  <span>{tx(lang, 'มาก', 'More')}</span>
                </div>
              </div>
              <div className="heatmap-grid">
                {heatmapDays.map((cell) => (
                  <div
                    key={cell.key}
                    className={`heatmap-cell heatmap-l${cell.level}`}
                    title={`${cell.key}: ${cell.mins} ${tx(lang, 'นาที', 'min')}`}
                  >
                    {cell.dayNum}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Achievements & Equipable Titles */}
          <AchievementsTitlesPanel
            state={state}
            lang={lang}
            onClaimAchievement={onClaimAchievement}
            onEquipTitle={onEquipTitle}
          />

          {/* Milestones Accordion (collapsed by default) */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div className="section-header" style={{ marginBottom: 2 }}>
              <h2 className="font-display section-title">{tx(lang, 'เส้นทางเกียรติยศ', 'Milestones')}</h2>
              <span className="section-meta">PROGRESS</span>
            </div>
            {milestones.map((g) => {
              const doneCnt = g.items.filter((x) => x.done).length;
              const isOpen = openMilestone === g.id;
              return (
                <div key={g.id} className="surface-card" style={{ overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenMilestone(isOpen ? null : g.id)}
                    style={{
                      width: '100%',
                      padding: '11px 13px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 700 }}>{g.title}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                      <span className="tabular-nums">{doneCnt}/{g.items.length}</span>
                      <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={14} />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="divider-line" style={{ padding: '10px 13px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {g.items.map((it) => (
                        <div key={it.name} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <div
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 7,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: it.done ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
                              color: it.done ? 'var(--text-emerald-accent)' : 'var(--text-muted)',
                              flexShrink: 0,
                            }}
                          >
                            <Icon name={it.done ? 'check' : 'lock'} size={12} />
                          </div>
                          <div>
                            <div style={{ fontSize: 11.5, fontWeight: 700, color: it.done ? 'var(--text-main)' : 'var(--text-muted)' }}>{it.name}</div>
                            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{it.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Compact Recent Focus Sessions */}
          <section>
            <div className="section-header" style={{ marginBottom: 6 }}>
              <h2 className="font-display section-title">{tx(lang, 'ประวัติโฟกัสล่าสุด', 'Recent Sessions')}</h2>
              {state.recentSessions.length > 4 && (
                <button
                  onClick={() => setShowAllSessions((v) => !v)}
                  style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}
                >
                  {showAllSessions ? tx(lang, 'ย่อลง', 'Less') : tx(lang, `ดูทั้งหมด (${state.recentSessions.length})`, `All (${state.recentSessions.length})`)}
                </button>
              )}
            </div>
            <div className="surface-card" style={{ padding: '4px 12px' }}>
              {state.recentSessions.length === 0 ? (
                <div style={{ padding: '14px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                  {tx(lang, 'รอบโฟกัสที่ทำสำเร็จจะถูกบันทึกไว้ที่นี่', 'Completed focus sessions will be logged here.')}
                </div>
              ) : (
                visibleSessions.map((s, idx) => {
                  const c = localizeClass(getMageClass(s.classId), lang);
                  return (
                    <div
                      key={s.id}
                      style={{
                        padding: '8px 0',
                        borderTop: idx > 0 ? '1px solid var(--divider-color)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: 11.5,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.taskTitle ? `${s.taskTitle} · ` : ''}{s.category} · {s.minutes} {tx(lang, 'น.', 'm')}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 1 }}>
                          {c.name} · {s.date}
                        </div>
                      </div>
                      <div className="tabular-nums" style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ color: 'var(--text-gold-accent)', fontWeight: 800 }}>+{s.xp} XP</div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-crimson-accent)', fontWeight: 700 }}>-{s.damage} HP{s.isCrit ? '!' : ''}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </>
      )}

      {/* ================================================================
          TAB 3: SETTINGS (Grouped Clean Cards)
         ================================================================ */}
      {profileTab === 'settings' && (
        <>
          {/* Group 1: Language & Theme */}
          <section className="surface-card" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700 }}>
                  <Icon name="compass" size={14} style={{ color: 'var(--gold)' }} />
                  <span>{tx(lang, 'ภาษาของแอป (Language)', 'App Language (ภาษา)')}</span>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                  {lang === 'en' ? 'English' : 'ภาษาไทย'}
                </span>
              </div>
              <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <button
                  id="langThaiBtn"
                  onClick={() => lang !== 'th' && onUpdateProfile({ language: 'th' })}
                  className={`segmented-btn ${lang === 'th' ? 'active' : ''}`}
                  style={{ fontSize: 11.5 }}
                >
                  ภาษาไทย (TH)
                </button>
                <button
                  id="langEnglishBtn"
                  onClick={() => lang !== 'en' && onUpdateProfile({ language: 'en' })}
                  className={`segmented-btn ${lang === 'en' ? 'active' : ''}`}
                  style={{ fontSize: 11.5 }}
                >
                  English (EN)
                </button>
              </div>
            </div>

            <div className="divider-line" style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700 }}>
                  <Icon name={state.themeMode === 'dark' ? 'moon' : 'sun'} size={14} style={{ color: 'var(--gold)' }} />
                  <span>{tx(lang, 'โหมดสีหน้าจอ (Theme)', 'Color Theme')}</span>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                  {state.themeMode === 'dark' ? 'Dark · Obsidian' : 'Light · Sunlit'}
                </span>
              </div>
              <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <button
                  id="themeLightBtn"
                  onClick={() => state.themeMode !== 'light' && onUpdateProfile({ themeMode: 'light' })}
                  className={`segmented-btn ${state.themeMode === 'light' ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 11.5 }}
                >
                  <Icon name="sun" size={12} />
                  <span>{tx(lang, 'สว่าง (Sunlit)', 'Light')}</span>
                </button>
                <button
                  id="toggleThemeModeBtn"
                  onClick={() => state.themeMode !== 'dark' && onUpdateProfile({ themeMode: 'dark' })}
                  className={`segmented-btn ${state.themeMode === 'dark' ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 11.5 }}
                >
                  <Icon name="moon" size={12} />
                  <span>{tx(lang, 'มืด (Obsidian)', 'Dark')}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Group 2: Focus Timers & Device Behavior */}
          <section className="surface-card" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
              <div>
                <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  {tx(lang, 'พักสั้น (นาที)', 'Short Break (min)')}
                </label>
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
                <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  {tx(lang, 'พักยาว (นาที)', 'Long Break (min)')}
                </label>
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

            <div className="divider-line" style={{ paddingTop: 9, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600 }}>
                <Icon name="smartphone" size={14} style={{ color: 'var(--gold)' }} />
                <span>{tx(lang, 'เปิดหน้าจอค้างไว้ (Keep Awake)', 'Keep Screen Awake')}</span>
              </div>
              <button
                onClick={() => onUpdateProfile({ keepAwakeEnabled: !state.keepAwakeEnabled })}
                className="btn-subtle"
                style={{
                  padding: '4px 10px',
                  fontSize: 11,
                  background: state.keepAwakeEnabled ? 'var(--chip-gold-bg)' : undefined,
                  borderColor: state.keepAwakeEnabled ? 'var(--chip-gold-border)' : undefined,
                  color: state.keepAwakeEnabled ? 'var(--chip-gold-text)' : undefined,
                }}
              >
                {state.keepAwakeEnabled ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600 }}>
                <Icon name="sparkles" size={14} style={{ color: 'var(--gold)' }} />
                <span>{tx(lang, 'ลดการสั่นและแสงกะพริบ', 'Reduce Motion & Flash')}</span>
              </div>
              <button
                onClick={() => onUpdateProfile({ reduceMotion: !state.reduceMotion })}
                className="btn-subtle"
                style={{
                  padding: '4px 10px',
                  fontSize: 11,
                  background: state.reduceMotion ? 'var(--chip-gold-bg)' : undefined,
                  borderColor: state.reduceMotion ? 'var(--chip-gold-border)' : undefined,
                  color: state.reduceMotion ? 'var(--chip-gold-text)' : undefined,
                }}
              >
                {state.reduceMotion ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600 }}>
                <Icon name="bell" size={14} style={{ color: 'var(--gold)' }} />
                <span>{tx(lang, 'แจ้งเตือนเมื่อครบเวลา', 'Timer Alerts')}</span>
              </div>
              <button
                onClick={onRequestNotifications}
                className="btn-subtle"
                style={{
                  padding: '4px 10px',
                  fontSize: 11,
                  background: state.notificationsEnabled ? 'var(--chip-gold-bg)' : undefined,
                  borderColor: state.notificationsEnabled ? 'var(--chip-gold-border)' : undefined,
                  color: state.notificationsEnabled ? 'var(--chip-gold-text)' : undefined,
                }}
              >
                {state.notificationsEnabled ? tx(lang, 'เปิดใช้งาน', 'Enabled') : tx(lang, 'อนุญาต', 'Allow')}
              </button>
            </div>
          </section>

          {/* Group 3: Custom MP3 Audio Library (BGM & White Noise) */}
          <section
            className="surface-card"
            style={{
              padding: 13,
              borderColor: 'var(--border-gold)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <Icon name="music" size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-main)' }}>
                    {tx(lang, 'ไฟล์เสียง MP3 ส่วนตัว', 'Custom MP3 Library')}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'นำเข้า BGM หรือ White Noise เก็บออฟไลน์ในเครื่อง', 'Import offline BGM or White Noise MP3s')}
                  </div>
                </div>
              </div>
              {customTracks.length > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-bg)',
                    border: '1px solid var(--chip-gold-border)',
                    color: 'var(--chip-gold-text)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {customTracks.length} · {formatAudioSize(totalCustomBytes)}
                </span>
              )}
            </div>

            <div className="segmented-control">
              <button
                id="customAudioTabBgm"
                onClick={() => setAudioTab('bgm')}
                className={`segmented-btn ${audioTab === 'bgm' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
              >
                <Icon name="music" size={12} />
                <span>{tx(lang, `BGM (${customBgmTracks.length})`, `BGM (${customBgmTracks.length})`)}</span>
              </button>
              <button
                id="customAudioTabAmbient"
                onClick={() => setAudioTab('ambient')}
                className={`segmented-btn ${audioTab === 'ambient' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
              >
                <Icon name="headphones" size={12} />
                <span>{tx(lang, `Noise (${customAmbientTracks.length})`, `Noise (${customAmbientTracks.length})`)}</span>
              </button>
            </div>

            <button
              id={audioTab === 'bgm' ? 'uploadCustomBgmBtn' : 'uploadCustomAmbientBtn'}
              disabled={uploadingAudio}
              onClick={() => (audioTab === 'bgm' ? bgmUploadRef.current?.click() : ambientUploadRef.current?.click())}
              className="btn-gold"
              style={{ width: '100%', padding: '8px 12px', fontSize: 11.5, opacity: uploadingAudio ? 0.65 : 1 }}
            >
              <Icon name="upload" size={14} />
              <span>
                {uploadingAudio
                  ? tx(lang, 'กำลังนำเข้าไฟล์เสียง...', 'Importing...')
                  : audioTab === 'bgm'
                    ? tx(lang, 'เพิ่มไฟล์ MP3 เข้าเพลง BGM', 'Add MP3 to BGM')
                    : tx(lang, 'เพิ่มไฟล์ MP3 เข้า White Noise', 'Add MP3 to White Noise')}
              </span>
            </button>
            <input
              ref={bgmUploadRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
              multiple
              onChange={(e) => void handleCustomFilePick('bgm', e)}
              style={{ display: 'none' }}
            />
            <input
              ref={ambientUploadRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
              multiple
              onChange={(e) => void handleCustomFilePick('ambient', e)}
              style={{ display: 'none' }}
            />

            {activeCustomList.length === 0 ? (
              <div
                style={{
                  padding: '9px 10px',
                  borderRadius: 10,
                  background: 'var(--bg-inset)',
                  border: '1px dashed var(--border-subtle)',
                  fontSize: 10.5,
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                }}
              >
                {audioTab === 'bgm'
                  ? tx(lang, 'ยังไม่มีเพลง BGM ส่วนตัว (.mp3, .m4a, .wav)', 'No custom BGM tracks yet (.mp3, .m4a, .wav)')
                  : tx(lang, 'ยังไม่มีเสียง White Noise ส่วนตัว (.mp3)', 'No custom White Noise tracks yet (.mp3)')}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 200, overflowY: 'auto' }}>
                {activeCustomList.map((track) => {
                  const isPlayingNow =
                    track.kind === 'bgm'
                      ? state.bgmEnabled && state.bgmTrack === track.id
                      : state.ambientSound === track.id && (ambientPreviewing || state.ambientEnabled);
                  const isEditing = editingTrackId === track.id;
                  const durStr = formatAudioDuration(track.durationSec);
                  return (
                    <div
                      key={track.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '7px 8px',
                        borderRadius: 10,
                        background: isPlayingNow
                          ? track.kind === 'bgm'
                            ? 'var(--chip-gold-bg)'
                            : 'var(--chip-sky-bg)'
                          : 'var(--bg-inset)',
                        border: `1px solid ${
                          isPlayingNow
                            ? track.kind === 'bgm'
                              ? 'var(--chip-gold-border)'
                              : 'var(--chip-sky-border)'
                            : 'var(--border-subtle)'
                        }`,
                      }}
                    >
                      <button
                        onClick={() => onPlayCustomAudio(track)}
                        aria-label={tx(lang, 'เล่นเสียงนี้', 'Play track')}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: isPlayingNow
                            ? track.kind === 'bgm'
                              ? 'var(--chip-gold-active-bg)'
                              : 'var(--chip-sky-active-bg)'
                            : 'var(--bg-card)',
                          color: isPlayingNow
                            ? track.kind === 'bgm'
                              ? 'var(--chip-gold-active-text)'
                              : 'var(--chip-sky-active-text)'
                            : 'var(--text-main)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <Icon name={isPlayingNow ? 'volume-2' : 'play'} size={12} />
                      </button>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <input
                              type="text"
                              value={editingTrackName}
                              maxLength={64}
                              autoFocus
                              onChange={(e) => setEditingTrackName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void commitRename(track.id);
                                if (e.key === 'Escape') {
                                  setEditingTrackId(null);
                                  setEditingTrackName('');
                                }
                              }}
                              className="text-input"
                              style={{ padding: '3px 6px', fontSize: 11 }}
                            />
                            <button
                              onClick={() => void commitRename(track.id)}
                              className="btn-subtle"
                              style={{ padding: '3px 6px', fontSize: 10, color: 'var(--text-emerald-accent)' }}
                            >
                              <Icon name="check" size={12} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div
                              onClick={() => {
                                setEditingTrackId(track.id);
                                setEditingTrackName(track.name);
                              }}
                              title={tx(lang, 'แตะเพื่อเปลี่ยนชื่อ', 'Tap to rename')}
                              style={{
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: 'var(--text-main)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                cursor: 'pointer',
                              }}
                            >
                              {track.name}
                            </div>
                            <div style={{ fontSize: 9.5, color: 'var(--text-muted)' }}>
                              MP3{durStr ? ` · ${durStr}` : ''} · {formatAudioSize(track.sizeBytes)}
                            </div>
                          </>
                        )}
                      </div>

                      {!isEditing && (
                        <button
                          onClick={() => void onDeleteCustomAudio(track)}
                          aria-label={tx(lang, 'ลบไฟล์เสียง', 'Delete audio file')}
                          style={{ padding: 5, borderRadius: 7, color: 'var(--text-crimson-accent)', background: 'transparent', flexShrink: 0 }}
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Group 4: Save Backup / Import */}
          <section className="surface-card" style={{ padding: 13 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)' }}>
              {tx(lang, 'สำรองและกู้คืนข้อมูลเซฟ (JSON)', 'Save Data Backup (JSON)')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button id="exportSaveBtn" className="btn-subtle" onClick={onExportSave}>
                <Icon name="download" size={14} />
                <span>{tx(lang, 'ส่งออก JSON', 'Export Save')}</span>
              </button>
              <button id="importSaveBtn" className="btn-subtle" onClick={() => fileInputRef.current?.click()}>
                <Icon name="upload" size={14} />
                <span>{tx(lang, 'นำเข้า JSON', 'Import Save')}</span>
              </button>
              <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileImport} style={{ display: 'none' }} />
            </div>
          </section>
        </>
      )}
    </div>
  );
};
