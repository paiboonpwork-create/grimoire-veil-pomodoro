import React, { useRef, useState } from 'react';
import { getClassRankSkills, getRankActiveLabel, getRankPassiveLabel } from '../data/rankSkillsData';
import {
  formatHoursMinutes,
  getAllEncountersFlat,
  getClassDisplayInfo,
  getDayKeyOffset,
  getMageClass,
  getSpellCost,
  xpNeededForLevel,
} from '../engine/gameLogic';
import { localizeClass, tx } from '../i18n/translations';
import {
  formatAudioDuration,
  formatAudioSize,
  type CustomAudioKind,
  type CustomAudioTrack,
} from '../services/customAudioStore';
import type { AppLanguage, GameState } from '../types/game';
import { AchievementsTitlesPanel } from './ExpansionPanels';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';
import { Icon } from './Icon';

interface ProfileViewProps {
  state: GameState;
  customTracks: CustomAudioTrack[];
  ambientPreviewing: boolean;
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
}

const TH_WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  customTracks,
  ambientPreviewing,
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
}) => {
  const [openMilestone, setOpenMilestone] = useState<string | null>('foundations');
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
        { name: tx(lang, 'ปลดล็อกเวทย์ท่าไม้ตาย & คลาสขั้น II', 'Ultimate & Rank II Promotion'), desc: tx(lang, 'ขึ้นสู่เลเวล 5', 'Reach Level 5'), done: state.level >= 5 },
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
        { name: tx(lang, 'คลังศาสตราอันมั่งคั่ง', 'Grand Armory Collector'), desc: tx(lang, `สะสมอุปกรณ์ครบ 15 ชิ้น (${state.ownedItems.length}/54)`, `Collect 15 Armory items (${state.ownedItems.length}/54)`), done: state.ownedItems.length >= 15 },
        { name: tx(lang, 'เจ้าแห่งศาสตรา 30 ชิ้น', 'Master of 30 Relics'), desc: tx(lang, `สะสมอาวุธ เกราะ และเรลิกครบ 30 ชิ้น (${state.ownedItems.length}/54)`, `Collect 30 Weapons, Armor & Relics (${state.ownedItems.length}/54)`), done: state.ownedItems.length >= 30 },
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

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">{tx(lang, 'SCHOLAR CHRONICLE · สถิติและตั้งค่า', 'SCHOLAR CHRONICLE · STATS & SETTINGS')}</p>
          <h1 className="font-display page-title">{tx(lang, 'บันทึกและตั้งค่า', 'Chronicle & Settings')}</h1>
        </div>
        <button
          id="profileResetBtn"
          onClick={onResetProgress}
          className="btn-subtle"
          title={tx(lang, 'รีเซ็ตข้อมูล', 'Reset progress')}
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
              {tx(lang, 'ปณิธาน / สถานะปัจจุบัน', 'MOTTO / CURRENT STATUS')}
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
            <p className="eyebrow">{tx(lang, 'เส้นทางพัฒนาสายอาชีพ (3 ขั้น)', 'CLASS EVOLUTION TREE (3 RANKS)')}</p>
            <h2 className="font-display" style={{ fontSize: 20, fontWeight: 700, margin: '2px 0 0' }}>
              {lang === 'en' ? classInfo.name : `${classInfo.name} (${classInfo.enName})`}
            </h2>
          </div>
          <button
            id="profileSwitchClassBtn"
            onClick={onOpenClassModal}
            className="btn-outline-gold"
            style={{ padding: '7px 12px', fontSize: 11, borderRadius: 10, flexShrink: 0 }}
          >
            {tx(lang, 'เปลี่ยนสาย (20)', 'Switch (20)')}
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
                  padding: '10px 11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: achieved ? 'var(--selected-row-bg)' : canPromoteNow ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  borderColor: achieved || canPromoteNow ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                }}
              >
                <HeroSprite32Avatar
                  classId={state.classId}
                  rank={evo.rank}
                  size={44}
                  action={achieved || canPromoteNow ? 'idle' : 'idle'}
                  auraColor={achieved || canPromoteNow ? evo.auraColor : undefined}
                />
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
                      {tx(lang, `ขั้น ${evo.rank === 3 ? 'III' : 'II'} · Lv.${evo.unlockLevel}`, `Rank ${evo.rank === 3 ? 'III' : 'II'} · Lv.${evo.unlockLevel}`)}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: achieved || canPromoteNow ? 'var(--text-main)' : 'var(--text-secondary)' }}>
                      {evo.name}
                    </span>
                  </div>
                  {lang !== 'en' && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{evo.enName}</div>}
                  <div style={{ fontSize: 10, fontWeight: 700, color: achieved || canPromoteNow ? 'var(--text-gold-accent)' : 'var(--text-muted)', marginTop: 2 }}>
                    ✦ {evo.bonusText}{' '}
                    {evo.rank === 3
                      ? tx(lang, '· ชุดราชันย์ 32-Bit + มงกุฎ/ปีกแสง', '· 32-Bit Sovereign Regalia + Crown/Wings')
                      : tx(lang, '· เปลี่ยนชุด+ผ้าคลุม 32-Bit', '· 32-Bit Upgraded Robe + Cape')}
                  </div>
                </div>

                <div style={{ flexShrink: 0 }}>
                  {achieved ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 800, color: 'var(--text-emerald-accent)' }}>
                      <Icon name="check-circle-2" size={13} />
                      {classInfo.rank === evo.rank ? tx(lang, 'ปัจจุบัน', 'Current') : tx(lang, 'ผ่านแล้ว', 'Cleared')}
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

        {/* 8 Class Skills (Rank I + Mastery + Ultimate + Rank II Passive/Active + Rank III Passive/Active) */}
        {(() => {
          const rs = getClassRankSkills(cls.id);
          const r2p = getRankPassiveLabel(rs.rank2Passive, lang);
          const r2a = getRankActiveLabel(rs.rank2Active, lang);
          const r3p = getRankPassiveLabel(rs.rank3Passive, lang);
          const r3a = getRankActiveLabel(rs.rank3Active, lang);
          const r2Unlocked = classInfo.rank >= 2;
          const r3Unlocked = classInfo.rank >= 3;
          return (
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
                  3. Mastery — {cls.masteryName} {masteryUnlocked ? tx(lang, '(ปลดล็อกแล้ว)', '(Unlocked)') : tx(lang, '(ล็อก: Lv.3)', '(Locked: Lv.3)')}:
                </strong>
                <p style={{ margin: '2px 0 0', color: masteryUnlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {cls.masteryDesc}
                </p>
              </div>
              <div className="divider-line" style={{ paddingTop: 8 }}>
                <strong style={{ color: ultUnlocked ? 'var(--text-ult-accent)' : 'var(--text-muted)' }}>
                  4. Ultimate — {cls.ultimateSpell.name} ({getSpellCost(cls, 'ultimate', state.level, classInfo.rank)} MP){' '}
                  {ultUnlocked ? tx(lang, '(พร้อมใช้!)', '(Ready!)') : tx(lang, `(ล็อก: Lv.${cls.ultimateSpell.unlockLevel})`, `(Locked: Lv.${cls.ultimateSpell.unlockLevel})`)}:
                </strong>
                <p style={{ margin: '2px 0 0', color: ultUnlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {cls.ultimateSpell.desc}
                </p>
              </div>
              <div className="divider-line" style={{ paddingTop: 8 }}>
                <strong style={{ color: r2Unlocked ? 'var(--text-emerald-accent)' : 'var(--text-muted)' }}>
                  5. Rank II Passive — {r2p.name} {r2Unlocked ? tx(lang, '(ทำงานอยู่)', '(Active)') : tx(lang, '(ล็อก: Rank II · Lv.5)', '(Locked: Rank II · Lv.5)')}:
                </strong>
                <p style={{ margin: '2px 0 0', color: r2Unlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {r2p.desc}
                </p>
              </div>
              <div className="divider-line" style={{ paddingTop: 8 }}>
                <strong style={{ color: r2Unlocked ? '#a78bfa' : 'var(--text-muted)' }}>
                  6. Rank II Active — {r2a.name} ({getSpellCost(cls, 'rank2', state.level, classInfo.rank)} MP){' '}
                  {r2Unlocked ? tx(lang, '(พร้อมใช้!)', '(Ready!)') : tx(lang, '(ล็อก: Rank II · Lv.5)', '(Locked: Rank II · Lv.5)')}:
                </strong>
                <p style={{ margin: '2px 0 0', color: r2Unlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {r2a.desc}
                </p>
              </div>
              <div className="divider-line" style={{ paddingTop: 8 }}>
                <strong style={{ color: r3Unlocked ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                  7. Rank III Passive — {r3p.name} {r3Unlocked ? tx(lang, '(ทำงานอยู่)', '(Active)') : tx(lang, '(ล็อก: Rank III · Lv.10)', '(Locked: Rank III · Lv.10)')}:
                </strong>
                <p style={{ margin: '2px 0 0', color: r3Unlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {r3p.desc}
                </p>
              </div>
              <div className="divider-line" style={{ paddingTop: 8 }}>
                <strong style={{ color: r3Unlocked ? '#f59e0b' : 'var(--text-muted)' }}>
                  8. Rank III Ascended — {r3a.name} ({getSpellCost(cls, 'rank3', state.level, classInfo.rank)} MP){' '}
                  {r3Unlocked ? tx(lang, '(มหาเวทย์พร้อม!)', '(Mythic Ready!)') : tx(lang, '(ล็อก: Rank III · Lv.10)', '(Locked: Rank III · Lv.10)')}:
                </strong>
                <p style={{ margin: '2px 0 0', color: r3Unlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: 11 }}>
                  {r3a.desc}
                </p>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Achievements & Equipable Titles */}
      <AchievementsTitlesPanel
        state={state}
        lang={lang}
        onClaimAchievement={onClaimAchievement}
        onEquipTitle={onEquipTitle}
      />

      {/* Weekly Focus Bar Chart & 28-Day Heatmap */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">{tx(lang, 'สถิติโฟกัส 7 วัน & 28 วัน', '7-Day & 28-Day Focus Stats')}</h2>
          <span className="section-meta tabular-nums">{tx(lang, `7 วัน · ${weeklyTotalMin} นาที`, `7d · ${weeklyTotalMin} min`)}</span>
        </div>

        <div className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
              {tx(lang, 'เวลาโฟกัสรายวัน (นาที)', 'Daily Focus Minutes')}
            </div>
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
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                {tx(lang, 'ปฏิทินความสม่ำเสมอ (28 วันล่าสุด)', 'Consistency Calendar (Last 28 Days)')}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>
                <span>{tx(lang, 'น้อย', 'Less')}</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span key={lvl} className={`heatmap-l${lvl}`} style={{ width: 10, height: 10, borderRadius: 3, display: 'inline-block' }} />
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
      </section>

      {/* Overall Stats */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">{tx(lang, 'สถิติสะสมทั้งหมด', 'All-Time Statistics')}</h2>
          <span className="section-meta">ALL TIME</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div className="surface-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              <Icon name="clock" size={14} style={{ color: 'var(--gold)' }} />
              {tx(lang, 'เวลาโฟกัสรวม', 'Total Focus Time')}
            </div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
              {formatHoursMinutes(state.totalMinutes)}
            </div>
          </div>
          <div className="surface-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              <Icon name="swords" size={14} style={{ color: 'var(--text-crimson-accent)' }} />
              {tx(lang, 'ด่านที่พิชิตแล้ว', 'Stages Cleared')}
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'สตรีคปัจจุบัน', 'Current Streak')}</div>
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: 23, fontWeight: 800 }}>{state.bestStreak}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'สถิติสูงสุด', 'Best Streak')}</div>
            </div>
            <div>
              <div className="tabular-nums" style={{ fontSize: 23, fontWeight: 800 }}>{state.focusDays}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'วันที่โฟกัส', 'Focus Days')}</div>
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '10px 0 0', fontWeight: 500 }}>
            {tx(
              lang,
              `วันนี้: ${focusDayProg} / 10 นาที เพื่อนับเป็น 1 วันโฟกัสต่อเนื่อง`,
              `Today: ${focusDayProg} / 10 min required to extend your daily streak`
            )}
          </p>
        </div>
      </section>

      {/* Milestones Accordion */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">{tx(lang, 'ความสำเร็จและเกียรติยศ', 'Achievements & Honors')}</h2>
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

      {/* Mobile, Language, Theme & Save Backup Settings */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">{tx(lang, 'ตั้งค่าภาษา มือถือ และสำรองข้อมูล', 'Language, App & Backup Settings')}</h2>
          <span className="section-meta">SETTINGS</span>
        </div>

        <div className="surface-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Language Switcher (TH / EN) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 10, borderBottom: '1px solid var(--divider-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
                <Icon name="compass" size={15} style={{ color: 'var(--gold)' }} />
                <span>{tx(lang, 'ภาษาของแอป (Language)', 'App Language (ภาษา)')}</span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                {lang === 'en' ? 'English (EN)' : 'ภาษาไทย (TH)'}
              </span>
            </div>
            <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button
                id="langThaiBtn"
                onClick={() => lang !== 'th' && onUpdateProfile({ language: 'th' })}
                className={`segmented-btn ${lang === 'th' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <span>ภาษาไทย (TH)</span>
              </button>
              <button
                id="langEnglishBtn"
                onClick={() => lang !== 'en' && onUpdateProfile({ language: 'en' })}
                className={`segmented-btn ${lang === 'en' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <span>English (EN)</span>
              </button>
            </div>
          </div>

          {/* Theme Mode Selector (Light Sunlit / Dark Obsidian) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 10, borderBottom: '1px solid var(--divider-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
                <Icon name={state.themeMode === 'dark' ? 'moon' : 'sun'} size={15} style={{ color: 'var(--gold)' }} />
                <span>{tx(lang, 'โหมดสีหน้าจอ (Theme UI)', 'Color Theme (UI Mode)')}</span>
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
                <span>{tx(lang, 'โหมดสว่าง (Sunlit)', 'Light (Sunlit)')}</span>
              </button>
              <button
                id="toggleThemeModeBtn"
                onClick={() => state.themeMode !== 'dark' && onUpdateProfile({ themeMode: 'dark' })}
                className={`segmented-btn ${state.themeMode === 'dark' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Icon name="moon" size={13} />
                <span>{tx(lang, 'โหมดมืด (Dark UI)', 'Dark (Obsidian)')}</span>
              </button>
            </div>
          </div>

          {/* Custom MP3 Audio Library (BGM & White Noise) */}
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-gold)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <Icon name="music" size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-main)' }}>
                    {tx(lang, 'เพิ่มไฟล์เสียง MP3 ส่วนตัว', 'Custom MP3 Audio Library')}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'อัปโหลดเพลง BGM หรือ White Noise เก็บออฟไลน์ในเครื่อง', 'Import your own BGM or White Noise MP3s offline')}
                  </div>
                </div>
              </div>
              {customTracks.length > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '3px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-bg)',
                    border: '1px solid var(--chip-gold-border)',
                    color: 'var(--chip-gold-text)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {customTracks.length} {tx(lang, 'ไฟล์', 'files')} · {formatAudioSize(totalCustomBytes)}
                </span>
              )}
            </div>

            {/* Segmented BGM / White Noise tabs */}
            <div className="segmented-control">
              <button
                id="customAudioTabBgm"
                onClick={() => setAudioTab('bgm')}
                className={`segmented-btn ${audioTab === 'bgm' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
              >
                <Icon name="music" size={12} />
                <span>{tx(lang, `เพลง BGM (${customBgmTracks.length})`, `BGM (${customBgmTracks.length})`)}</span>
              </button>
              <button
                id="customAudioTabAmbient"
                onClick={() => setAudioTab('ambient')}
                className={`segmented-btn ${audioTab === 'ambient' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
              >
                <Icon name="headphones" size={12} />
                <span>{tx(lang, `White Noise (${customAmbientTracks.length})`, `White Noise (${customAmbientTracks.length})`)}</span>
              </button>
            </div>

            {/* Upload Trigger Button */}
            <button
              id={audioTab === 'bgm' ? 'uploadCustomBgmBtn' : 'uploadCustomAmbientBtn'}
              disabled={uploadingAudio}
              onClick={() => (audioTab === 'bgm' ? bgmUploadRef.current?.click() : ambientUploadRef.current?.click())}
              className="btn-gold"
              style={{
                width: '100%',
                padding: '9px 12px',
                fontSize: 12,
                opacity: uploadingAudio ? 0.65 : 1,
              }}
            >
              <Icon name="upload" size={14} />
              <span>
                {uploadingAudio
                  ? tx(lang, 'กำลังนำเข้าไฟล์เสียง...', 'Importing audio files...')
                  : audioTab === 'bgm'
                    ? tx(lang, 'เลือกไฟล์ MP3 เพิ่มเข้าเพลง BGM', 'Add MP3 Files to BGM')
                    : tx(lang, 'เลือกไฟล์ MP3 เพิ่มเข้า White Noise', 'Add MP3 Files to White Noise')}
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

            {/* Uploaded Track List */}
            {activeCustomList.length === 0 ? (
              <div
                style={{
                  padding: '10px 10px',
                  borderRadius: 10,
                  background: 'var(--card-item-bg)',
                  border: '1px dashed var(--border-subtle)',
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                  lineHeight: 1.5,
                }}
              >
                {audioTab === 'bgm'
                  ? tx(
                      lang,
                      'ยังไม่มีเพลง BGM ส่วนตัว · เลือกได้หลายไฟล์พร้อมกัน (.mp3, .m4a, .wav) แล้วจะขึ้นให้เลือกใน Audio Mixer ทันที',
                      'No custom BGM tracks yet · Pick one or more audio files (.mp3, .m4a, .wav) and they appear right in Audio Mixer.'
                    )
                  : tx(
                      lang,
                      'ยังไม่มีเสียง White Noise ส่วนตัว · เพิ่มไฟล์เสียงฝน/คาเฟ่/บรรยากาศ .mp3 เพื่อเล่นวนลูปตอนโฟกัสได้ทันที',
                      'No custom White Noise tracks yet · Import rain, cafe, or focus ambience .mp3 files to loop during focus.'
                    )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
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
                        padding: '8px 9px',
                        borderRadius: 11,
                        background: isPlayingNow
                          ? track.kind === 'bgm'
                            ? 'var(--chip-gold-bg)'
                            : 'var(--chip-sky-bg)'
                          : 'var(--card-item-bg)',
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
                          width: 30,
                          height: 30,
                          borderRadius: 9,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: isPlayingNow
                            ? track.kind === 'bgm'
                              ? 'var(--chip-gold-active-bg)'
                              : 'var(--chip-sky-active-bg)'
                            : 'var(--bg-inset)',
                          color: isPlayingNow
                            ? track.kind === 'bgm'
                              ? 'var(--chip-gold-active-text)'
                              : 'var(--chip-sky-active-text)'
                            : 'var(--text-main)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <Icon name={isPlayingNow ? 'volume-2' : 'play'} size={13} />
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
                              style={{ padding: '4px 7px', fontSize: 11 }}
                            />
                            <button
                              onClick={() => void commitRename(track.id)}
                              className="btn-subtle"
                              style={{ padding: '4px 7px', fontSize: 10, color: 'var(--text-emerald-accent)' }}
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
                                fontSize: 12,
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
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                              MP3{durStr ? ` · ${durStr}` : ''} · {formatAudioSize(track.sizeBytes)}
                              {isPlayingNow ? ` · ${tx(lang, 'กำลังใช้งาน', 'Active')}` : ''}
                            </div>
                          </>
                        )}
                      </div>

                      {!isEditing && (
                        <button
                          onClick={() => void onDeleteCustomAudio(track)}
                          aria-label={tx(lang, 'ลบไฟล์เสียง', 'Delete audio file')}
                          style={{
                            padding: 6,
                            borderRadius: 8,
                            color: 'var(--text-crimson-accent)',
                            background: 'transparent',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                {tx(lang, 'เวลาพักสั้น (นาที)', 'Short Break (min)')}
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
                {tx(lang, 'เวลาพักยาว (นาที)', 'Long Break (min)')}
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

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Icon name="smartphone" size={15} style={{ color: 'var(--gold)' }} />
              <span>{tx(lang, 'เปิดหน้าจอค้างไว้ขณะใช้งาน (Keep Awake)', 'Keep Screen Awake While Active')}</span>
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
              {state.keepAwakeEnabled ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Icon name="sparkles" size={15} style={{ color: 'var(--gold)' }} />
              <span>{tx(lang, 'ลดการสั่นและแสงกะพริบ (Reduce Motion)', 'Reduce Screen Shake & Flash')}</span>
            </div>
            <button
              onClick={() => onUpdateProfile({ reduceMotion: !state.reduceMotion })}
              className="btn-subtle"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                background: state.reduceMotion ? 'var(--chip-gold-bg)' : undefined,
                borderColor: state.reduceMotion ? 'var(--chip-gold-border)' : undefined,
                color: state.reduceMotion ? 'var(--chip-gold-text)' : undefined,
              }}
            >
              {state.reduceMotion ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600 }}>
              <Icon name="bell" size={15} style={{ color: 'var(--gold)' }} />
              <span>{tx(lang, 'แจ้งเตือนเมื่อครบเวลา (Notification)', 'Timer Completion Alerts')}</span>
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
              {state.notificationsEnabled ? tx(lang, 'เปิดใช้งาน', 'Enabled') : tx(lang, 'อนุญาต', 'Allow')}
            </button>
          </div>

          <div className="divider-line" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 10 }}>
            <button id="exportSaveBtn" className="btn-subtle" onClick={onExportSave}>
              <Icon name="download" size={14} />
              <span>{tx(lang, 'สำรองเซฟ JSON', 'Export Save JSON')}</span>
            </button>
            <button id="importSaveBtn" className="btn-subtle" onClick={() => fileInputRef.current?.click()}>
              <Icon name="upload" size={14} />
              <span>{tx(lang, 'กู้คืนเซฟ JSON', 'Import Save JSON')}</span>
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileImport} style={{ display: 'none' }} />
          </div>
        </div>
      </section>

      {/* Recent Focus Sessions */}
      <section>
        <div className="section-header">
          <h2 className="font-display section-title">{tx(lang, 'ประวัติการโฟกัสล่าสุด', 'Recent Focus History')}</h2>
          <span className="section-meta">{tx(lang, '15 รอบล่าสุด', 'LAST 15 SESSIONS')}</span>
        </div>
        <div className="surface-card" style={{ padding: 14 }}>
          {state.recentSessions.length === 0 ? (
            <div style={{ padding: '16px 0', textAlign: 'center' }}>
              <div className="font-display" style={{ fontSize: 20, fontWeight: 700 }}>
                {tx(lang, 'เรื่องราวของคุณเพิ่งเริ่มต้น', 'Your Chronicle Begins')}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                {tx(lang, 'รอบโฟกัสที่ทำสำเร็จจะถูกบันทึกไว้ที่นี่', 'Completed focus sessions will be logged here.')}
              </p>
            </div>
          ) : (
            state.recentSessions.map((s, idx) => {
              const c = localizeClass(getMageClass(s.classId), lang);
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
                      {s.taskTitle ? `${s.taskTitle} · ` : ''}{s.category} · {s.minutes} {tx(lang, 'นาที', 'min')}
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
