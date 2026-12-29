import React, { useRef, useState } from 'react';
import { getActivePetBonuses, getEquippedTitleDef, getStudyContractDef, getTodayDailyDungeon } from '../data/expansionData';
import { AMBIENT_SOUNDS, FOCUS_CATEGORIES, NEUTRAL_SPELLS, POTIONS, type AmbientCategoryId } from '../data/gameData';
import {
  getGambitOption,
  getMasteredClassCount,
  getNeutralNodeRank,
  isNeutralSupportSpell,
  MAX_SUPPORT_SPELLS,
} from '../data/neutralSkillTreeData';
import { getRaidPhaseInfo } from '../data/raidEndlessData';
import { getClassRank1Variant, getClassRankSkills, getRankActiveLabel, getRankPassiveLabel } from '../data/rankSkillsData';
import {
  calculateSessionRewards,
  formatClock,
  getActiveBossDamage,
  getArmedSpellSlots,
  getBreakManaRestore,
  getCategoryLabel,
  getClassDisplayInfo,
  getClassRank,
  getCurrentEncounter,
  getEquippedItems,
  getGlobalMasteryPassives,
  getLiveCastManaCost,
  getTierMeta,
  MAX_ARMED_SPELLS,
  xpNeededForLevel,
} from '../engine/gameLogic';
import {
  localizeAmbient,
  localizeArmoryItem,
  localizeEncounter,
  localizeFocusCategory,
  localizePotion,
  tExpansion,
  tRecall,
  tx,
} from '../i18n/translations';
import type { AmbientSoundId } from '../services/audioEngine';
import { formatAudioSize, isCustomAmbientId, type CustomAudioTrack } from '../services/customAudioStore';
import type {
  ActiveJourneyQuest,
  AdventureMode,
  AppLanguage,
  ArmoryItem,
  FocusCategoryId,
  GameState,
  JourneyQuestOutcome,
  PotionId,
  RaidBossId,
  SpellSlot,
  TimerMode,
  TravelPropKind,
} from '../types/game';
import { Icon } from './Icon';
import { PixelBattleCanvas, type RoadsideRewardEvent } from './PixelBattleCanvas';

interface FocusViewProps {
  isVisible?: boolean;
  state: GameState;
  customTracks: CustomAudioTrack[];
  timerMode: TimerMode;
  timerRunning: boolean;
  timerPaused: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  ambientPreviewing: boolean;
  activeJourneyQuest: ActiveJourneyQuest | null;
  latestExpeditionOutcome: JourneyQuestOutcome | null;
  sessionExpeditionCount: number;
  sessionDistanceM: number;
  travelLootEffect: { text: string; color: string; key: number } | null;
  lastHitEffect: { damage: number; isCrit: boolean; key: number } | null;
  onRoadsideReward: (reward: RoadsideRewardEvent) => void;
  onResolveJourneyQuest: (choiceIndex: 0 | 1) => void;
  onDismissLatestOutcome: () => void;
  onEquipDroppedItem: (item: ArmoryItem) => void;
  onSelectMode: (mode: TimerMode) => void;
  onSetFocusMinutes: (mins: number) => void;
  onOpenCustomMinutes: () => void;
  onToggleDemoMode: () => void;
  onSelectSpellSlot: (slot: SpellSlot) => void;
  onToggleSupportSlot: (slot: import('../types/game').NeutralSpellId) => void;
  onCycleSpellGambit: (slot: SpellSlot) => void;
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
  onToggleCombatSfx: () => void;
  onStart: () => void;
  onTogglePause: () => void;
  onAbandon: () => void;
  onSelectAdventureMode?: (mode: AdventureMode, raidBossId?: RaidBossId) => void;
  onCancelDailyDungeon?: () => void;
  onEventPropPassed?: (prop: TravelPropKind) => void;
  showBreakRecallBanner?: boolean;
  recallDueCount?: number;
  onStartBreakQuickRecall?: () => void;
  onOpenQuickJot?: () => void;
  onDismissBreakRecallBanner?: () => void;
}

export const FocusView: React.FC<FocusViewProps> = ({
  isVisible = true,
  state,
  customTracks,
  timerMode,
  timerRunning,
  timerPaused,
  remainingSeconds,
  totalSeconds,
  ambientPreviewing,
  activeJourneyQuest,
  latestExpeditionOutcome,
  sessionExpeditionCount,
  sessionDistanceM,
  travelLootEffect,
  lastHitEffect,
  onRoadsideReward,
  onResolveJourneyQuest,
  onDismissLatestOutcome,
  onEquipDroppedItem,
  onSelectMode,
  onSetFocusMinutes,
  onOpenCustomMinutes,
  onToggleDemoMode,
  onSelectSpellSlot,
  onToggleSupportSlot,
  onCycleSpellGambit,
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
  onToggleCombatSfx,
  onStart,
  onTogglePause,
  onAbandon,
  onSelectAdventureMode,
  onCancelDailyDungeon,
  onEventPropPassed,
  showBreakRecallBanner = false,
  recallDueCount = 0,
  onStartBreakQuickRecall,
  onOpenQuickJot,
  onDismissBreakRecallBanner,
}) => {
  const customAmbientTracks = customTracks.filter((t) => t.kind === 'ambient');
  const initialSoundCat: AmbientCategoryId | 'custom' = isCustomAmbientId(state.ambientSound)
    ? 'custom'
    : AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound)?.category || 'noise';
  const [soundCat, setSoundCat] = useState<AmbientCategoryId | 'custom'>(initialSoundCat);
  const [openDrawer, setOpenDrawer] = useState<'spells' | 'potions' | 'focus' | 'audio' | null>(null);
  const toggleDrawer = (id: 'spells' | 'potions' | 'focus' | 'audio') =>
    setOpenDrawer((prev) => (prev === id ? null : id));

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const classInfo = getClassDisplayInfo(state);
  const cls = classInfo.cls;
  const petBonus = getActivePetBonuses(state);
  const equippedTitle = getEquippedTitleDef(state);
  const enc = getCurrentEncounter(state);
  const encLoc = localizeEncounter(enc, lang);
  const tierMeta = getTierMeta(enc.tier, lang);
  const classRankChoice = state.rankSkillChoices?.[cls.id];
  const rank1B = getClassRank1Variant(cls.id, classRankChoice);
  const basicActiveLoc = rank1B
    ? getRankActiveLabel(rank1B.active, lang)
    : { name: cls.activeSpell.name, desc: cls.activeSpell.desc };
  const basicCost = getLiveCastManaCost(cls, 'basic', state.level, classInfo.rank, state.activeNeutralKeystone, classRankChoice);
  const rankSkills = getClassRankSkills(cls.id, classRankChoice);
  const rank2ActiveLoc = getRankActiveLabel(rankSkills.rank2Active, lang);
  const rank3ActiveLoc = getRankActiveLabel(rankSkills.rank3Active, lang);
  const rank2PassiveLoc = getRankPassiveLabel(rankSkills.rank2Passive, lang);
  const rank3PassiveLoc = getRankPassiveLabel(rankSkills.rank3Passive, lang);
  const rank2Cost = getLiveCastManaCost(cls, 'rank2', state.level, classInfo.rank, state.activeNeutralKeystone, classRankChoice);
  const ultCost = getLiveCastManaCost(cls, 'ultimate', state.level, classInfo.rank, state.activeNeutralKeystone, classRankChoice);
  const rank3Cost = getLiveCastManaCost(cls, 'rank3', state.level, classInfo.rank, state.activeNeutralKeystone, classRankChoice);
  const rank2Unlocked = classInfo.rank >= 2;
  const ultUnlocked = state.level >= cls.ultimateSpell.unlockLevel;
  const rank3Unlocked = classInfo.rank >= 3;

  const spellDrawerRef = useRef<HTMLElement | null>(null);
  const armedSlots = getArmedSpellSlots(state);
  const totalArmedCost = armedSlots.reduce(
    (sum, s) => sum + getLiveCastManaCost(cls, s, state.level, classInfo.rank, state.activeNeutralKeystone, classRankChoice),
    0
  );
  const slotsFull = armedSlots.length >= MAX_ARMED_SPELLS;
  const isSlotArmed = (s: SpellSlot) => armedSlots.includes(s);
  const canAddSlot = (_cost: number) => !slotsFull;
  const canCastBasic = isSlotArmed('basic') || canAddSlot(basicCost);
  const canCastRank2 = rank2Unlocked && (isSlotArmed('rank2') || canAddSlot(rank2Cost));
  const canCastUlt = ultUnlocked && (isSlotArmed('ultimate') || canAddSlot(ultCost));
  const canCastRank3 = rank3Unlocked && (isSlotArmed('rank3') || canAddSlot(rank3Cost));

  const preview = calculateSessionRewards(
    state,
    state.focusMinutes,
    state.focusCategory,
    armedSlots,
    state.armedPotionId,
    false
  );

  const presets = [10, 25, 45, 60];
  const elapsedPct = totalSeconds > 0 ? Math.min(100, ((totalSeconds - remainingSeconds) / totalSeconds) * 100) : 0;
  const isBreak = timerMode !== 'focus';
  const openTasks = state.tasks.filter((t) => !t.done);
  const activeTask = openTasks.find((t) => t.id === state.activeTaskId) || null;
  const cycleDotIndex = state.pomodoroCycleCount % 4;
  const weaknessLabel = getCategoryLabel(enc.weaknessCategory, lang);

  // Compact summaries shown on collapsed drawer headers
  const armedSpellLabel =
    armedSlots.length === 0
      ? null
      : armedSlots.length === 1
        ? (() => {
            const s = armedSlots[0];
            if (s === 'rank3') return `👑 ${rank3ActiveLoc.name}`;
            if (s === 'ultimate') return `✦ ${cls.ultimateSpell.name}`;
            if (s === 'rank2') return `✦ ${rank2ActiveLoc.name}`;
            if (s === 'basic') return `✦ ${basicActiveLoc.name}`;
            const ns = NEUTRAL_SPELLS.find((n) => n.id === s);
            return ns ? `⚡ ${lang === 'en' ? ns.enName : ns.thName}` : null;
          })()
        : tx(lang, `✦ ${armedSlots.length}/${MAX_ARMED_SPELLS} สกิล (${totalArmedCost} MP)`, `✦ ${armedSlots.length}/${MAX_ARMED_SPELLS} Spells (${totalArmedCost} MP)`);
  const totalPotionCount = POTIONS.reduce((sum, p) => sum + (state.potions[p.id] || 0), 0);
  const armedPotionDef = state.armedPotionId ? POTIONS.find((p) => p.id === state.armedPotionId) : null;
  const armedPotionLabel = armedPotionDef ? localizePotion(armedPotionDef, lang).name : null;
  const selectedCategoryDef = FOCUS_CATEGORIES.find((c) => c.id === state.focusCategory);
  const selectedCategoryLabel = selectedCategoryDef
    ? localizeFocusCategory(selectedCategoryDef.id, selectedCategoryDef.label, selectedCategoryDef.en, lang)
    : tx(lang, 'โฟกัส', 'Focus');
  const activeCustomAmb = customAmbientTracks.find((t) => t.id === state.ambientSound);
  const activeRawAmb = AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound && s.id !== 'off');
  const activeSoundShortLabel = activeCustomAmb
    ? activeCustomAmb.name
    : activeRawAmb
      ? localizeAmbient(activeRawAmb, lang).shortLabel
      : tx(lang, 'ปิดเสียง', 'Off');

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <p className="eyebrow">
            {isBreak ? tx(lang, 'พักฟื้นพลังจิตและมานา', 'RESTORE SPIRIT & MANA') : 'ARCANE FOCUS ARENA'}
          </p>
          <h1 className="font-display page-title">
            {isBreak ? tx(lang, 'พักผ่อนเติมพลัง', 'Rest & Recharge') : tx(lang, 'ลานฝึกสมาธิเวทมนตร์', 'Arcane Focus Arena')}
          </h1>
        </div>

        {/* Pomodoro 4-Cycle Dots */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.06em' }}>
            {tx(lang, `รอบที่ ${cycleDotIndex}/4`, `Cycle ${cycleDotIndex}/4`)}
          </span>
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
          {tx(lang, `โฟกัส (${state.focusMinutes}m)`, `Focus (${state.focusMinutes}m)`)}
        </button>
        <button
          id="modeShortBreakBtn"
          disabled={timerRunning}
          onClick={() => onSelectMode('shortBreak')}
          className={`segmented-btn ${timerMode === 'shortBreak' ? 'active' : ''}`}
        >
          {tx(lang, `พักสั้น (${state.shortBreakMinutes}m)`, `Short (${state.shortBreakMinutes}m)`)}
        </button>
        <button
          id="modeLongBreakBtn"
          disabled={timerRunning}
          onClick={() => onSelectMode('longBreak')}
          className={`segmented-btn ${timerMode === 'longBreak' ? 'active' : ''}`}
        >
          {tx(lang, `พักยาว (${state.longBreakMinutes}m)`, `Long (${state.longBreakMinutes}m)`)}
        </button>
      </div>

      {/* Main Pixel Battle Arena & Timer Card */}
      <section className="surface-card" style={{ padding: '12px 13px', textAlign: 'center' }}>
        {/* Top badges row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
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
            {state.demoFastMode
              ? tx(lang, 'ทดสอบเร็ว 10 วิ: เปิด', '10s Demo: ON')
              : tx(lang, 'โหมดทดสอบ 10 วิ', '10s Demo Mode')}
          </button>
        </div>

        {/* Armed Daily Dungeon Banner */}
        {state.armedDailyDungeonTier && !isBreak && (
          <div
            style={{
              marginBottom: 10,
              padding: '7px 10px',
              borderRadius: 12,
              background: 'rgba(168, 85, 247, 0.16)',
              border: '1px solid rgba(168, 85, 247, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 11,
              fontWeight: 700,
              color: '#c084fc',
              textAlign: 'left',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div>
                🏰 {lang === 'en' ? getTodayDailyDungeon().enName : getTodayDailyDungeon().thName} (
                {state.armedDailyDungeonTier.toUpperCase()})
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-gold-accent)', marginTop: 1 }}>
                ⚡ {lang === 'en' ? getTodayDailyDungeon().modifierEn : getTodayDailyDungeon().modifierTh}
              </div>
            </div>
            {onCancelDailyDungeon && !timerRunning && (
              <button
                onClick={onCancelDailyDungeon}
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '4px 8px',
                  borderRadius: 999,
                  flexShrink: 0,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {tx(lang, 'กลับเนื้อเรื่อง', 'Campaign')}
              </button>
            )}
          </div>
        )}

        {/* Active Raid Boss or Endless Tower Mode Banner */}
        {!isBreak && (enc.isRaid || enc.isEndless) && (() => {
          const activeDmg = getActiveBossDamage(state);
          const raidPhase = enc.isRaid && enc.raidBossId ? getRaidPhaseInfo(activeDmg, enc.maxHp, enc.raidBossId, lang) : null;
          const accentColor = enc.isRaid ? raidPhase?.color || '#f43f5e' : '#38bdf8';
          return (
            <div
              style={{
                marginBottom: 8,
                padding: '7px 10px',
                borderRadius: 12,
                background: enc.isRaid ? 'rgba(244, 63, 94, 0.14)' : 'rgba(56, 189, 248, 0.14)',
                border: `1px solid ${accentColor}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                textAlign: 'left',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: accentColor, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span>
                    {enc.isRaid
                      ? tx(lang, `🔥 โหมดเรดบอส · ${raidPhase?.label || ''}`, `🔥 WORLD RAID · ${raidPhase?.label || ''}`)
                      : tx(lang, `∞ หอคอยอนันต์ · ชั้น ${enc.endlessFloor}`, `∞ ENDLESS TOWER · FLOOR ${enc.endlessFloor}`)}
                  </span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {lang === 'en' ? enc.chapterEn : enc.chapterName} · {lang === 'en' ? enc.name : enc.thName}
                </div>
              </div>
              {onSelectAdventureMode && !timerRunning && (
                <button
                  onClick={() => onSelectAdventureMode('campaign')}
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '4px 8px',
                    borderRadius: 999,
                    flexShrink: 0,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {tx(lang, 'กลับเนื้อเรื่อง', 'Campaign')}
                </button>
              )}
            </div>
          );
        })()}

        {/* Unified 32-Bit Living RPG Adventure Canvas (Village Inn <-> Road Travel <-> Campaign / Raid / Endless Tower!) */}
        <PixelBattleCanvas
          isVisible={isVisible}
          mageClass={cls}
          classRank={classInfo.rank}
          rankSkillChoice={classRankChoice}
          heroLevel={state.level}
          heroJobLevel={classInfo.jobLevel}
          masteryHpBonus={getGlobalMasteryPassives(state).hpMpBonus}
          partyAllies={(state.partyAllyIds || []).slice(0, 2).map((cid) => ({
            classId: cid,
            rank: getClassRank(state, cid),
          }))}
          heroMana={state.mana}
          heroMaxMana={state.maxMana}
          equippedGearCount={getEquippedItems(state).length}
          heroAttackPower={Math.max(14, preview.damage)}
          encounter={enc}
          heroName={state.heroName}
          equippedTitleLabel={
            equippedTitle ? (lang === 'en' ? equippedTitle.enBadgeTitle : equippedTitle.thBadgeTitle) : null
          }
          activePetId={state.activePetId}
          petHealPerWin={petBonus.healPerWin}
          villageLevels={state.villageLevels}
          ambientEnabled={state.ambientEnabled}
          ambientSound={state.ambientSound}
          armedDailyDungeonTier={state.armedDailyDungeonTier}
          currentBossDamage={getActiveBossDamage(state)}
          timerRunning={timerRunning}
          timerPaused={timerPaused}
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          isBreak={isBreak}
          armedSpellSlot={state.armedSpellSlot}
          armedSpellSlots={armedSlots}
          armedSupportSlots={state.armedSupportSlots}
          spellGambits={state.spellGambits}
          neutralTreeRanks={state.neutralTreeRanks}
          activeNeutralKeystone={state.activeNeutralKeystone}
          masteredClassCount={getMasteredClassCount(state)}
          themeMode={state.themeMode}
          reduceMotion={Boolean(state.reduceMotion)}
          lang={lang}
          activeQuestProp={isBreak ? null : activeJourneyQuest?.quest.propKind || null}
          travelLootEffect={travelLootEffect}
          sessionDistanceM={sessionDistanceM}
          lastHitEffect={lastHitEffect}
          onRoadsideReward={onRoadsideReward}
          onEventPropPassed={onEventPropPassed}
          bgmEnabled={state.bgmEnabled}
          combatSfxEnabled={state.combatSfxEnabled}
          onToggleBgm={onToggleBgm}
          onToggleCombatSfx={onToggleCombatSfx}
        />

        {/* Split Dual Level Gauge: Left = Character Level (→ center) | Right = Job Level (← center) */}
        {(() => {
          const charXpNeeded = Math.max(1, xpNeededForLevel(state.level));
          const charPct = Math.min(100, Math.round((state.xp / charXpNeeded) * 100));
          const jobPct = classInfo.mastered
            ? 100
            : Math.min(100, Math.round((classInfo.jobXp / Math.max(1, classInfo.jobXpNeeded)) * 100));
          const subInfo = state.subClassId ? getClassDisplayInfo(state, state.subClassId) : null;
          const activeContract = getStudyContractDef(state.activeStudyContractId);
          const centerLit = charPct >= 95 || jobPct >= 95;
          return (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                padding: '7px 10px',
                borderRadius: 11,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Split Labels: Left = Character Level, Right = Job Level */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                {/* Left: Character Level */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0, flex: 1 }}>
                  <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 800 }}>
                    <span style={{ color: 'var(--text-gold-accent)' }}>
                      {tExpansion(lang, 'charLevelLabel')} {state.level}
                    </span>
                    <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>
                      {charPct}%
                    </span>
                  </div>
                  <span className="tabular-nums" style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>
                    {state.xp}/{charXpNeeded} XP
                  </span>
                </div>

                {/* Right: Job Level */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: 0, flex: 1, textAlign: 'right' }}>
                  <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, fontSize: 10.5, fontWeight: 800, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>
                      {jobPct}%
                    </span>
                    <span style={{ color: classInfo.auraColor }}>
                      {tExpansion(lang, 'jobLevelLabel')} {classInfo.jobLevel} ({classInfo.rankLabel}
                      {classInfo.mastered ? ' ★' : ''})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, flexWrap: 'wrap' }}>
                    {subInfo && (
                      <span
                        style={{
                          fontSize: 8.5,
                          fontWeight: 700,
                          padding: '0 4px',
                          borderRadius: 999,
                          background: 'rgba(168, 85, 247, 0.16)',
                          color: '#c084fc',
                        }}
                      >
                        +{lang === 'en' ? subInfo.enName : subInfo.name}
                      </span>
                    )}
                    <span className="tabular-nums" style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>
                      {classInfo.mastered ? tExpansion(lang, 'masteredBadge') : `${classInfo.jobXp}/${classInfo.jobXpNeeded} ABP`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dual Converging Gauge Track (Left → Center ← Right) */}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  height: 8,
                  width: '100%',
                }}
              >
                {/* Left Half: Character XP (fills Left → Right toward center) */}
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    background: 'var(--bg-inset)',
                    borderRadius: '999px 0 0 999px',
                    overflow: 'hidden',
                    display: 'flex',
                    justifyContent: 'flex-start',
                    border: '1px solid var(--border-subtle)',
                    borderRight: 'none',
                  }}
                >
                  <div
                    style={{
                      width: `${charPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #b45309 0%, #f59e0b 65%, #fde047 100%)',
                      boxShadow: charPct > 0 ? '0 0 8px rgba(245, 158, 11, 0.55)' : undefined,
                      transition: 'width 0.35s ease',
                    }}
                  />
                </div>

                {/* Center Convergence Gem (100% meeting point) */}
                <div
                  aria-hidden="true"
                  style={{
                    width: 8,
                    height: 8,
                    flexShrink: 0,
                    margin: '0 -2px',
                    zIndex: 2,
                    transform: 'rotate(45deg)',
                    borderRadius: 2,
                    background: centerLit ? '#fef08a' : 'var(--bg-surface)',
                    border: `1.5px solid ${centerLit ? '#f59e0b' : 'var(--chip-gold-border)'}`,
                    boxShadow: centerLit ? '0 0 10px rgba(253, 224, 71, 0.85)' : '0 0 4px rgba(0, 0, 0, 0.3)',
                  }}
                />

                {/* Right Half: Job ABP (fills Right → Left toward center) */}
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    background: 'var(--bg-inset)',
                    borderRadius: '0 999px 999px 0',
                    overflow: 'hidden',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    border: '1px solid var(--border-subtle)',
                    borderLeft: 'none',
                  }}
                >
                  <div
                    style={{
                      width: `${jobPct}%`,
                      height: '100%',
                      background: `linear-gradient(270deg, ${classInfo.auraColor}99 0%, ${classInfo.auraColor} 70%, #ffffffdd 100%)`,
                      boxShadow: jobPct > 0 ? `0 0 8px ${classInfo.auraColor}88` : undefined,
                      transition: 'width 0.35s ease',
                    }}
                  />
                </div>
              </div>
              {(state.nextSessionBuff || activeContract) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 1 }}>
                  {state.nextSessionBuff && (
                    <span
                      style={{
                        fontSize: 9.5,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 999,
                        background: 'var(--chip-gold-bg)',
                        color: 'var(--chip-gold-text)',
                      }}
                    >
                      ✨ {tExpansion(lang, 'nextBuffBadge')}: {lang === 'en' ? state.nextSessionBuff.enLabel : state.nextSessionBuff.thLabel}
                    </span>
                  )}
                  {activeContract && (
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: 9.5,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 999,
                        background: `${activeContract.accent}20`,
                        color: activeContract.accent,
                      }}
                    >
                      📜 {lang === 'en' ? activeContract.enTitle : activeContract.thTitle} ({state.studyContractProgress || 0}/{activeContract.targetSessions})
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {isBreak && showBreakRecallBanner && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.16), rgba(56, 189, 248, 0.12))',
              border: '1.5px solid rgba(168, 85, 247, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--text-primary)' }}>
                ⚔️ {tRecall(lang, 'breakBannerTitle')}
              </div>
              {onDismissBreakRecallBanner && (
                <button
                  onClick={onDismissBreakRecallBanner}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                    padding: '2px 5px',
                  }}
                  aria-label={tRecall(lang, 'dismissBtn')}
                >
                  ✕
                </button>
              )}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {tRecall(lang, 'breakBannerDesc')} ({tRecall(lang, 'dueCardsBadge')}: {recallDueCount})
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                className="btn-primary"
                onClick={onStartBreakQuickRecall}
                style={{ padding: '8px 10px', borderRadius: 10, fontSize: 11.5, fontWeight: 800 }}
              >
                ⚔️ {tRecall(lang, 'quickRecallBtn')}
              </button>
              <button
                className="btn-subtle"
                onClick={onOpenQuickJot}
                style={{ padding: '8px 10px', borderRadius: 10, fontSize: 11.5, fontWeight: 800 }}
              >
                ✍️ {tRecall(lang, 'quickJotBtn')}
              </button>
            </div>
          </div>
        )}

        {!isBreak ? (
          <>
            {/* Fixed-height Expedition Status Strip (zero vertical layout shift!) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                height: 20,
                marginBottom: 6,
                fontSize: 10.5,
                fontWeight: 700,
                color: 'var(--text-secondary)',
                opacity: timerRunning ? 1 : 0.72,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Icon name="footprints" size={12} style={{ color: 'var(--text-emerald-accent)' }} />
                <span className="tabular-nums">{tx(lang, `เดินทางแล้ว ${sessionDistanceM}m`, `Traveled ${sessionDistanceM}m`)}</span>
              </span>
              <span>·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Icon name="compass" size={12} style={{ color: 'var(--text-gold-accent)' }} />
                <span>{tx(lang, `เควสระหว่างทาง ${sessionExpeditionCount}`, `Quests ${sessionExpeditionCount}`)}</span>
              </span>
            </div>
          </>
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
                {timerMode === 'shortBreak'
                  ? tx(
                      lang,
                      `พักสายตาสั้น · ฟื้นฟู +${getBreakManaRestore(state.maxMana, 'shortBreak')} MP`,
                      `Short Break · Restores +${getBreakManaRestore(state.maxMana, 'shortBreak')} MP`
                    )
                  : tx(
                      lang,
                      `พักยาวประจำรอบ · ฟื้นฟู +${getBreakManaRestore(state.maxMana, 'longBreak')} MP`,
                      `Long Break · Restores +${getBreakManaRestore(state.maxMana, 'longBreak')} MP`
                    )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {tx(
                  lang,
                  'ลุกยืดเส้น ดื่มน้ำ และพักสายตาจากหน้าจอ เมื่อครบเวลาจะได้ Mana กลับไปร่ายเวทย์ต่อ',
                  'Stretch, hydrate, and rest your eyes. Completing your break restores Mana for spells.'
                )}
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
              gap: 5,
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 6,
              fontSize: 10.5,
              fontWeight: 700,
              background: preview.weaknessHit ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
              border: `1px solid ${preview.weaknessHit ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
              color: preview.weaknessHit ? 'var(--chip-emerald-text)' : 'var(--text-secondary)',
            }}
          >
            <Icon name="swords" size={11} />
            <span>
              {preview.weaknessHit
                ? tx(lang, `จุดอ่อนทำงาน! "${weaknessLabel}" (+20% DMG)`, `Weakness Active! "${weaknessLabel}" (+20% DMG)`)
                : tx(lang, `จุดอ่อน: "${weaknessLabel}" (+20% DMG)`, `Weakness: "${weaknessLabel}" (+20% DMG)`)}
            </span>
          </div>
        )}

        {/* Timer Digits */}
        <div
          id="timerClockText"
          className="font-display tabular-nums"
          style={{
            fontSize: 48,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '0.04em',
            color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-main)',
            margin: '2px 0',
          }}
        >
          {formatClock(remainingSeconds)}
        </div>
        <p style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', fontWeight: 700, margin: '3px 0 0' }}>
          {timerRunning
            ? timerPaused
              ? tx(lang, 'หยุดเวลาชั่วคราว', 'PAUSED')
              : isBreak
                ? tx(lang, 'กำลังฟื้นฟูมานา...', 'RESTORING MANA...')
                : tx(lang, 'กำลังต่อสู้ด้วยพลังสมาธิ!', 'CHANNELING FOCUS SPELL!')
            : isBreak
              ? tx(lang, 'พร้อมเริ่มช่วงพักผ่อน', 'READY FOR BREAK')
              : tx(lang, 'พร้อมเริ่มรอบโฟกัส', 'READY TO FOCUS')}
        </p>

        {/* Active Progress Bar or Focus Duration Presets */}
        {timerRunning ? (
          <div className="progress-track" style={{ marginTop: 10 }}>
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
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 10 }}>
            {presets.map((m) => (
              <button
                key={m}
                onClick={() => onSetFocusMinutes(m)}
                style={{
                  padding: '6px 11px',
                  borderRadius: 10,
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: state.focusMinutes === m ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  color: state.focusMinutes === m ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                  border: `1px solid ${state.focusMinutes === m ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                }}
              >
                {tx(lang, `${m} นาที`, `${m}m`)}
              </button>
            ))}
            <button
              id="openCustomMinBtn"
              onClick={onOpenCustomMinutes}
              style={{
                padding: '6px 11px',
                borderRadius: 10,
                fontSize: 11.5,
                fontWeight: 700,
                background: !presets.includes(state.focusMinutes) ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                color: !presets.includes(state.focusMinutes) ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                border: `1px solid ${!presets.includes(state.focusMinutes) ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
              }}
            >
              {!presets.includes(state.focusMinutes) ? tx(lang, `${state.focusMinutes} นาที`, `${state.focusMinutes}m`) : tx(lang, 'กำหนดเอง', 'Custom')}
            </button>
          </div>
        ) : null}

        {/* Primary Focus Action Controls — Immediately Accessible Without Scrolling! */}
        <div style={{ marginTop: 12 }}>
          {timerRunning ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button id="pauseTimerBtn" className="btn-outline-gold" onClick={onTogglePause} style={{ padding: '10px 12px' }}>
                <Icon name={timerPaused ? 'play' : 'pause'} size={15} />
                <span>{timerPaused ? tx(lang, 'เดินเวลาต่อ', 'Resume') : tx(lang, 'พักชั่วคราว', 'Pause')}</span>
              </button>
              <button id="abandonTimerBtn" className="btn-danger" onClick={onAbandon} style={{ padding: '10px 12px' }}>
                <Icon name="square" size={14} />
                <span>{tx(lang, 'หยุดรอบนี้', 'Abandon')}</span>
              </button>
            </div>
          ) : (
            <button
              id="beginFocusBtn"
              className={!isBreak && armedSlots.length === 0 ? 'btn-outline-gold' : 'btn-gold'}
              onClick={() => {
                if (!isBreak && armedSlots.length === 0) {
                  setOpenDrawer('spells');
                  window.setTimeout(() => {
                    spellDrawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 40);
                }
                onStart();
              }}
              style={{ padding: '11px 16px' }}
            >
              <Icon name={isBreak ? 'coffee' : armedSlots.length === 0 ? 'wand-2' : 'play'} size={15} />
              <span>
                {isBreak
                  ? tx(lang, 'เริ่มเวลาพัก · เติมมานา', 'Start Break · Restore Mana')
                  : armedSlots.length === 0
                    ? tx(lang, 'เลือกเวทย์อย่างน้อย 1 เวทย์ก่อนเริ่มโฟกัส', 'Select ≥1 Spell to Begin Focus')
                    : tx(lang, 'เริ่มโฟกัสและต่อสู้!', 'Begin Focus Battle!')}
              </span>
            </button>
          )}
        </div>

        {/* Compact Single-Line Reward Preview */}
        {!isBreak && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <p className="tabular-nums" style={{ fontSize: 11.5, margin: 0, color: 'var(--text-secondary)', fontWeight: 600 }}>
              <span style={{ color: 'var(--text-gold-accent)', fontWeight: 800 }}>+{preview.xp} XP</span> ·{' '}
              <span style={{ color: 'var(--text-crimson-accent)', fontWeight: 800 }}>
                {preview.damage} DMG{preview.isCrit ? ' (CRIT!)' : preview.critChance > 0 ? ` (${preview.critChance}%)` : ''}
              </span>{' '}
              · <span style={{ color: 'var(--text-sky-accent)', fontWeight: 800 }}>+{preview.shards} Shards</span>
            </p>
            <p style={{ fontSize: 10.5, color: 'var(--text-muted)', margin: 0 }}>
              {tx(lang, 'เป้าหมาย', 'Target')} ({tierMeta.label}): {encLoc.name}
            </p>
          </div>
        )}
      </section>

      {/* Collapsible 1: Attack Spells Loadout (เวทย์โจมตี · เลือกได้สูงสุด 3 สกิล · บังคับอย่างน้อย 1 สกิล) */}
      {!isBreak && (
        <section
          ref={spellDrawerRef}
          className="surface-card"
          style={{
            padding: openDrawer === 'spells' ? '11px 13px 13px' : '10px 13px',
            borderColor:
              armedSlots.length === 0
                ? 'var(--border-gold)'
                : armedSlots.includes('rank3')
                  ? '#f59e0b'
                  : armedSlots.includes('ultimate')
                    ? 'var(--border-gold)'
                    : 'var(--chip-sky-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          <button
            type="button"
            id="toggleSpellsDrawerBtn"
            aria-expanded={openDrawer === 'spells'}
            onClick={() => toggleDrawer('spells')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              background: 'transparent',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, color: 'var(--sky)', minWidth: 0 }}>
              <Icon name="wand-2" size={15} style={{ flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap' }}>{tx(lang, 'เวทย์โจมตี', 'Attack Spells')}</span>
              {armedSpellLabel ? (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-sky-bg)',
                    color: 'var(--chip-sky-text)',
                    border: '1px solid var(--chip-sky-border)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 140,
                  }}
                >
                  {armedSpellLabel}
                </span>
              ) : (
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-bg)',
                    color: 'var(--chip-gold-text)',
                    border: '1px solid var(--chip-gold-border)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tx(lang, '⚠️ บังคับเลือก ≥1', '⚠️ Required ≥1')}
                </span>
              )}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 700 }}>
                <strong style={{ color: 'var(--sky)' }}>{state.mana}</strong>/{state.maxMana} MP
              </span>
              <Icon
                name={openDrawer === 'spells' ? 'chevron-up' : 'chevron-down'}
                size={15}
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          </button>

          {openDrawer === 'spells' && (
            <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 2 }}>
              {/* Multi-Spell Combo Summary Strip */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '6px 9px',
                  borderRadius: 9,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: 10.5,
                }}
              >
                <span style={{ color: 'var(--text-secondary)', fontWeight: 700 }}>
                  {tx(
                    lang,
                    `ชุดร่ายเวทย์ (${armedSlots.length}/${MAX_ARMED_SPELLS}) · ใช้ ${totalArmedCost} MP${armedSlots.length >= 2 ? ` · คอมโบ +${armedSlots.length === 2 ? 6 : 12}% DMG!` : ''}`,
                    `Spell Loadout (${armedSlots.length}/${MAX_ARMED_SPELLS}) · ${totalArmedCost} MP${armedSlots.length >= 2 ? ` · Combo +${armedSlots.length === 2 ? 6 : 12}% DMG!` : ''}`
                  )}
                </span>
                {armedSlots.length > 0 && !timerRunning && (
                  <button
                    type="button"
                    onClick={() => onSelectSpellSlot('none')}
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {tx(lang, 'ล้างทั้งหมด', 'Clear')}
                  </button>
                )}
              </div>

              {/* Active Rank II / Rank III Passive Strip (when promoted!) */}
              {(rank2Unlocked || rank3Unlocked) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {rank2Unlocked && (
                    <div
                      style={{
                        fontSize: 10,
                        padding: '5px 9px',
                        borderRadius: 8,
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.25)',
                        color: 'var(--text-emerald-accent)',
                      }}
                    >
                      <strong>✦ Rank II Passive · {rank2PassiveLoc.name}:</strong> {rank2PassiveLoc.desc}
                    </div>
                  )}
                  {rank3Unlocked && (
                    <div
                      style={{
                        fontSize: 10,
                        padding: '5px 9px',
                        borderRadius: 8,
                        background: 'rgba(245, 158, 11, 0.11)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        color: 'var(--text-gold-accent)',
                      }}
                    >
                      <strong>👑 Rank III Passive · {rank3PassiveLoc.name}:</strong> {rank3PassiveLoc.desc}
                    </div>
                  )}
                </div>
              )}

              {/* Spell 1: Basic Active Spell */}
              <div
                className="surface-inset"
                style={{
                  padding: '8px 10px',
                  background: isSlotArmed('basic') ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
                  borderColor: isSlotArmed('basic') ? 'var(--chip-sky-border)' : 'var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sky-accent)' }}>{basicActiveLoc.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{basicActiveLoc.desc}</div>
                </div>
                <button
                  id="toggleActiveSpellBtn"
                  disabled={timerRunning || !canCastBasic}
                  onClick={() => onSelectSpellSlot('basic')}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isSlotArmed('basic')
                      ? 'var(--chip-sky-active-bg)'
                      : canCastBasic
                        ? 'var(--chip-sky-bg)'
                        : 'var(--chip-muted-bg)',
                    color: isSlotArmed('basic')
                      ? 'var(--chip-sky-active-text)'
                      : canCastBasic
                        ? 'var(--chip-sky-text)'
                        : 'var(--text-muted)',
                  }}
                >
                  {isSlotArmed('basic') ? tx(lang, '✦ เตรียมแล้ว', '✦ Armed') : `${basicCost} MP`}
                </button>
              </div>

              {/* Spell 2: Rank II Active Spell */}
              <div
                className="surface-inset"
                style={{
                  padding: '8px 10px',
                  background: isSlotArmed('rank2') ? 'rgba(139, 92, 246, 0.16)' : 'var(--bg-inset)',
                  borderColor: isSlotArmed('rank2') ? 'rgba(167, 139, 250, 0.6)' : 'var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: rank2Unlocked ? '#a78bfa' : 'var(--text-muted)' }}>
                      {rank2ActiveLoc.name}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: rank2Unlocked ? 'rgba(139, 92, 246, 0.18)' : 'var(--chip-muted-bg)',
                        color: rank2Unlocked ? '#c4b5fd' : 'var(--text-muted)',
                      }}
                    >
                      RANK II
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{rank2ActiveLoc.desc}</div>
                </div>
                <button
                  id="toggleRank2SpellBtn"
                  disabled={timerRunning || !canCastRank2}
                  onClick={() => onSelectSpellSlot('rank2')}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isSlotArmed('rank2')
                      ? '#7c3aed'
                      : canCastRank2
                        ? 'rgba(139, 92, 246, 0.2)'
                        : 'var(--chip-muted-bg)',
                    color: isSlotArmed('rank2')
                      ? '#ffffff'
                      : canCastRank2
                        ? '#c4b5fd'
                        : 'var(--text-muted)',
                  }}
                >
                  {!rank2Unlocked
                    ? 'Rank II'
                    : isSlotArmed('rank2')
                      ? tx(lang, '✦ พร้อมร่าย', '✦ Armed')
                      : `${rank2Cost} MP`}
                </button>
              </div>

              {/* Spell 3: Ultimate */}
              <div
                className="surface-inset"
                style={{
                  padding: '8px 10px',
                  background: isSlotArmed('ultimate') ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                  borderColor: isSlotArmed('ultimate') ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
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
                  disabled={timerRunning || !canCastUlt}
                  onClick={() => onSelectSpellSlot('ultimate')}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isSlotArmed('ultimate')
                      ? 'var(--chip-gold-active-bg)'
                      : canCastUlt
                        ? 'var(--chip-gold-bg)'
                        : 'var(--chip-muted-bg)',
                    color: isSlotArmed('ultimate')
                      ? 'var(--chip-gold-active-text)'
                      : canCastUlt
                        ? 'var(--chip-gold-text)'
                        : 'var(--text-muted)',
                  }}
                >
                  {!ultUnlocked
                    ? `Lv.${cls.ultimateSpell.unlockLevel}`
                    : isSlotArmed('ultimate')
                      ? tx(lang, '✦ ไม้ตายพร้อม', '✦ Ult Ready')
                      : `${ultCost} MP`}
                </button>
              </div>

              {/* Spell 4: Rank III Ascended Mythic Spell */}
              <div
                className="surface-inset"
                style={{
                  padding: '8px 10px',
                  background: isSlotArmed('rank3') ? 'rgba(245, 158, 11, 0.18)' : 'var(--bg-inset)',
                  borderColor: isSlotArmed('rank3') ? '#f59e0b' : 'var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: rank3Unlocked ? '#f59e0b' : 'var(--text-muted)' }}>
                      👑 {rank3ActiveLoc.name}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: rank3Unlocked ? 'rgba(245, 158, 11, 0.2)' : 'var(--chip-muted-bg)',
                        color: rank3Unlocked ? '#fbbf24' : 'var(--text-muted)',
                      }}
                    >
                      RANK III · ASCENDED
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{rank3ActiveLoc.desc}</div>
                </div>
                <button
                  id="toggleRank3SpellBtn"
                  disabled={timerRunning || !canCastRank3}
                  onClick={() => onSelectSpellSlot('rank3')}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 9,
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isSlotArmed('rank3')
                      ? 'linear-gradient(135deg, #f59e0b, #ea580c)'
                      : canCastRank3
                        ? 'rgba(245, 158, 11, 0.2)'
                        : 'var(--chip-muted-bg)',
                    color: isSlotArmed('rank3')
                      ? '#ffffff'
                      : canCastRank3
                        ? '#fbbf24'
                        : 'var(--text-muted)',
                  }}
                >
                  {!rank3Unlocked
                    ? 'Rank III'
                    : isSlotArmed('rank3')
                      ? tx(lang, '👑 มหาเวทย์พร้อม', '👑 Mythic Ready')
                      : `${rank3Cost} MP`}
                </button>
              </div>

              {/* Armed Spells Gambit Trigger Strip (1-tap per-spell Auto-Cast rule!) */}
              {(armedSlots.length > 0 || (state.armedSupportSlots || []).length > 0) && (
                <div
                  className="surface-inset"
                  style={{
                    marginTop: 4,
                    padding: '8px 9px',
                    borderColor: 'var(--border-gold)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-gold-accent)', letterSpacing: '0.03em' }}>
                    🎯 {tx(lang, 'เงื่อนไขร่ายอัตโนมัติ (แตะเพื่อสลับกฎ AI รายสกิล)', 'Auto-Cast Gambits (Tap to cycle trigger rule)')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {Array.from(new Set<SpellSlot>([...armedSlots, ...(state.armedSupportSlots || [])])).map((sl) => {
                      const opt = getGambitOption(state.spellGambits?.[sl]);
                      const ns = NEUTRAL_SPELLS.find((n) => n.id === sl);
                      const label = ns
                        ? lang === 'en'
                          ? ns.enName
                          : ns.thName
                        : sl === 'basic'
                          ? basicActiveLoc.name.split('(')[0].trim()
                          : sl === 'ultimate'
                            ? cls.ultimateSpell.name.split('(')[0].trim()
                            : sl.toUpperCase();
                      return (
                        <button
                          key={sl}
                          disabled={timerRunning}
                          onClick={() => onCycleSpellGambit(sl)}
                          title={lang === 'en' ? opt.enHint : opt.thHint}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 8,
                            fontSize: 9.5,
                            fontWeight: 800,
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-gold)',
                            color: 'var(--text-main)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            opacity: timerRunning ? 0.55 : 1,
                          }}
                        >
                          <span style={{ maxWidth: 96, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {label}
                          </span>
                          <span style={{ color: 'var(--text-gold-accent)' }}>
                            {opt.emoji} {lang === 'en' ? opt.enLabel : opt.thLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dedicated Auto-Support / Gambit Slots (2 Slots — separate from 3 Attack Slots!) */}
              <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#34d399', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 5 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Icon name="shield" size={12} />
                    <span>{tx(lang, 'ช่องสนับสนุนอัตโนมัติ (ไม่กินช่องโจมตี)', 'Auto-Support Slots (Separate from Attack)')}</span>
                  </span>
                  <span className="tabular-nums" style={{ fontSize: 10, color: '#6ee7b7' }}>
                    {(state.armedSupportSlots || []).length}/{MAX_SUPPORT_SPELLS}
                  </span>
                </div>
                {(() => {
                  const supportCandidates = NEUTRAL_SPELLS.filter(
                    (ns) => isNeutralSupportSpell(ns.id) && getNeutralNodeRank(state, ns.id) >= 1
                  );
                  if (supportCandidates.length === 0) {
                    return (
                      <div className="surface-inset" style={{ padding: '7px 10px', fontSize: 10, color: 'var(--text-muted)' }}>
                        {tx(
                          lang,
                          'ปลดล็อกสกิลสายพิทักษ์/กลยุทธ์ในผังเวทย์กลาง 32 โหนด (แท็บคลังแสง → สกิลทรี) เพื่อติดตั้งฮีล/โล่/บัฟอัตโนมัติฟรี 2 ช่อง!',
                          'Unlock Sustain/Tactician spells in the 32-Node Neutral Tree (Armory → Skills) to equip 2 free Auto-Support slots!'
                        )}
                      </div>
                    );
                  }
                  return supportCandidates.map((ns) => {
                    const armedSup = (state.armedSupportSlots || []).includes(ns.id);
                    const gambit = getGambitOption(state.spellGambits?.[ns.id]);
                    return (
                      <div
                        key={ns.id}
                        className="surface-inset"
                        style={{
                          padding: '8px 10px',
                          background: armedSup ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-inset)',
                          borderColor: armedSup ? 'rgba(52, 211, 153, 0.65)' : 'var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: ns.accent }}>
                              {ns.emoji} {lang === 'en' ? ns.enName : ns.thName}
                            </span>
                            <span style={{ fontSize: 9, fontWeight: 800, color: '#7dd3fc' }}>{ns.manaCost} MP</span>
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                            {lang === 'en' ? ns.enEffect : ns.thEffect}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                          {armedSup && (
                            <button
                              disabled={timerRunning}
                              onClick={() => onCycleSpellGambit(ns.id)}
                              style={{
                                padding: '5px 7px',
                                borderRadius: 8,
                                fontSize: 9.5,
                                fontWeight: 800,
                                background: 'var(--bg-card)',
                                border: '1px solid var(--border-gold)',
                                color: 'var(--text-gold-accent)',
                              }}
                            >
                              {gambit.emoji}
                            </button>
                          )}
                          <button
                            id={`toggleSupport_${ns.id}`}
                            disabled={timerRunning}
                            onClick={() => onToggleSupportSlot(ns.id)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 9,
                              fontSize: 10.5,
                              fontWeight: 700,
                              background: armedSup ? '#059669' : 'rgba(16, 185, 129, 0.18)',
                              color: armedSup ? '#ffffff' : '#6ee7b7',
                            }}
                          >
                            {armedSup ? tx(lang, '✓ สนับสนุน', '✓ Active') : tx(lang, '+ ใส่ช่อง', '+ Equip')}
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Universal Neutral Magic Attack Spells (Unlocked via Skill Tree) */}
              <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#38bdf8', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Icon name="zap" size={12} />
                  <span>{tx(lang, 'เวทย์กลางสายโจมตี (ช่องโจมตี 3 ช่อง · ทุกอาชีพใช้ได้)', 'Neutral Attack Magic (3 Attack Slots · All Classes)')}</span>
                </div>
                {NEUTRAL_SPELLS.filter(
                  (ns, idx) => !isNeutralSupportSpell(ns.id) && (getNeutralNodeRank(state, ns.id) >= 1 || idx < 4)
                ).map((ns) => {
                  const rank = getNeutralNodeRank(state, ns.id);
                  const unlocked = rank >= 1;
                  const armed = isSlotArmed(ns.id);
                  const liveNsCost = getLiveCastManaCost(cls, ns.id, state.level, classInfo.rank, state.activeNeutralKeystone);
                  const canCast =
                    unlocked &&
                    (armed || canAddSlot(state.activeNeutralKeystone === 'blood_pact' ? 0 : liveNsCost));
                  return (
                    <div
                      key={ns.id}
                      className="surface-inset"
                      style={{
                        padding: '8px 10px',
                        background: armed ? 'rgba(56, 189, 248, 0.16)' : 'var(--bg-inset)',
                        borderColor: armed ? 'rgba(125, 211, 252, 0.65)' : 'var(--border-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        opacity: unlocked ? 1 : 0.72,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: unlocked ? ns.accent : 'var(--text-muted)' }}>
                            {ns.emoji} {lang === 'en' ? ns.enName : ns.thName}
                          </span>
                          <span
                            style={{
                              fontSize: 9,
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: 99,
                              background: unlocked ? 'rgba(56, 189, 248, 0.18)' : 'var(--chip-muted-bg)',
                              color: unlocked ? '#7dd3fc' : 'var(--text-muted)',
                            }}
                          >
                            {unlocked ? `${ns.manaCost} MP` : tx(lang, 'Skill Tree', 'Skill Tree')}
                          </span>
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                          {lang === 'en' ? ns.enEffect : ns.thEffect}
                        </div>
                      </div>
                      <button
                        id={`toggleSpell_${ns.id}`}
                        disabled={timerRunning || !canCast}
                        onClick={() => onSelectSpellSlot(ns.id)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: 9,
                          fontSize: 11,
                          fontWeight: 700,
                          flexShrink: 0,
                          background: armed
                            ? '#0284c7'
                            : canCast
                              ? 'rgba(56, 189, 248, 0.18)'
                              : 'var(--chip-muted-bg)',
                          color: armed
                            ? '#ffffff'
                            : canCast
                              ? '#7dd3fc'
                              : 'var(--text-muted)',
                        }}
                      >
                        {!unlocked
                          ? tx(lang, 'ล็อก', 'Locked')
                          : armed
                            ? tx(lang, '⚡ เตรียมแล้ว', '⚡ Armed')
                            : `${liveNsCost} MP`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Collapsible 2: Potions Pouch (น้ำยาบัฟในกระเป๋า) */}
      {!isBreak && (
        <section
          className="surface-card"
          style={{
            padding: openDrawer === 'potions' ? '11px 13px 13px' : '10px 13px',
            borderColor: armedPotionLabel ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          <button
            type="button"
            id="togglePotionsDrawerBtn"
            aria-expanded={openDrawer === 'potions'}
            onClick={() => toggleDrawer('potions')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              background: 'transparent',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, color: 'var(--text-gold-accent)', minWidth: 0 }}>
              <Icon name="flask-conical" size={15} style={{ flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap' }}>{tx(lang, 'น้ำยาบัฟในกระเป๋า', 'Potions Pouch')}</span>
              {armedPotionLabel && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-gold-bg)',
                    color: 'var(--chip-gold-text)',
                    border: '1px solid var(--chip-gold-border)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 125,
                  }}
                >
                  ✦ {armedPotionLabel}
                </span>
              )}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 700 }}>
                {tx(lang, `มี ${totalPotionCount} ขวด`, `${totalPotionCount} owned`)}
              </span>
              <Icon
                name={openDrawer === 'potions' ? 'chevron-up' : 'chevron-down'}
                size={15}
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          </button>

          {openDrawer === 'potions' && (
            <div className="tab-enter" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6, paddingTop: 2 }}>
              {POTIONS.map((pot) => {
                const count = state.potions[pot.id] || 0;
                const armed = state.armedPotionId === pot.id;
                const potLoc = localizePotion(pot, lang);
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
                        {potLoc.name}
                      </div>
                      <div style={{ fontSize: 10, color: armed ? 'var(--text-gold-accent)' : 'var(--text-muted)', fontWeight: 600 }}>
                        {armed ? tx(lang, '✦ พร้อมใช้รอบนี้', '✦ Armed') : tx(lang, `มี ${count} ขวด`, `${count} owned`)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Collapsible 3: Focus Category & Linked Task (หมวดโฟกัส & งานที่ทำ) */}
      {!isBreak && (
        <section
          className="surface-card"
          style={{
            padding: openDrawer === 'focus' ? '11px 13px 13px' : '10px 13px',
            borderColor: preview.weaknessHit ? 'var(--chip-emerald-border)' : 'var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          <button
            type="button"
            id="toggleFocusCatDrawerBtn"
            aria-expanded={openDrawer === 'focus'}
            onClick={() => toggleDrawer('focus')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              background: 'transparent',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, color: 'var(--text-main)', minWidth: 0 }}>
              <Icon name="list-todo" size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap' }}>{tx(lang, 'โฟกัส & งาน', 'Focus & Task')}</span>
              {activeTask && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 96,
                  }}
                >
                  · {activeTask.title}
                </span>
              )}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: preview.weaknessHit ? 'var(--chip-emerald-bg)' : 'var(--chip-gold-bg)',
                  color: preview.weaknessHit ? 'var(--chip-emerald-text)' : 'var(--chip-gold-text)',
                  border: `1px solid ${preview.weaknessHit ? 'var(--chip-emerald-border)' : 'var(--chip-gold-border)'}`,
                }}
              >
                {selectedCategoryLabel}
                {preview.weaknessHit ? ' +20%' : ''}
              </span>
              <Icon
                name={openDrawer === 'focus' ? 'chevron-up' : 'chevron-down'}
                size={15}
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          </button>

          {openDrawer === 'focus' && (
            <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 2 }}>
              {openTasks.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)', flexShrink: 0 }}>
                    {tx(lang, 'งานที่ทำ', 'Active Task')}
                  </span>
                  <select
                    disabled={timerRunning}
                    value={activeTask ? activeTask.id : ''}
                    onChange={(e) => onSelectTask(e.target.value || null)}
                    className="text-input"
                    style={{ width: 'auto', maxWidth: '70%', padding: '6px 10px', fontSize: 12 }}
                  >
                    <option value="">{tx(lang, 'ไม่ระบุงาน', 'No linked task')}</option>
                    {openTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.completedPomodoros}/{t.targetPomodoros})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <p className="eyebrow" style={{ color: 'var(--text-muted)', marginBottom: 7 }}>
                  {tx(lang, 'จะโฟกัสเรื่องอะไร?', 'FOCUS CATEGORY')}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {FOCUS_CATEGORIES.map((cat) => {
                    const selected = state.focusCategory === cat.id;
                    const isWeakness = enc.weaknessCategory === cat.id;
                    const label = localizeFocusCategory(cat.id, cat.label, cat.en, lang);
                    return (
                      <button
                        key={cat.id}
                        disabled={timerRunning}
                        onClick={() => onSelectCategory(cat.id)}
                        style={{
                          padding: '7px 11px',
                          borderRadius: 10,
                          fontSize: 11.5,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: selected ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                          color: selected ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                          border: `1px solid ${selected ? 'var(--chip-gold-border)' : isWeakness ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span>{label}</span>
                        {isWeakness && <span style={{ fontSize: 9, color: 'var(--text-emerald-accent)', fontWeight: 800 }}>+20%</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Collapsible 4: Ambient Sound & RPG BGM Quick Studio (เสียงบรรยากาศ & BGM) */}
      <section
        className="surface-card"
        style={{
          padding: openDrawer === 'audio' ? '11px 13px 13px' : '10px 13px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          overflow: 'hidden',
        }}
      >
        {/* Top Row: Collapsible Title + Single-line Quick Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <button
            type="button"
            id="toggleAudioDrawerBtn"
            aria-expanded={openDrawer === 'audio'}
            onClick={() => toggleDrawer('audio')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 12,
              fontWeight: 700,
              minWidth: 0,
              flex: 1,
              background: 'transparent',
              padding: 0,
              textAlign: 'left',
              color: 'var(--text-main)',
            }}
          >
            <Icon name="headphones" size={15} style={{ color: 'var(--text-sky-accent)', flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap' }}>{tx(lang, 'เสียงบรรยากาศ', 'Soundscape')}</span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              · {activeSoundShortLabel}
            </span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <button
              id="focusToggleAmbientBtn"
              onClick={onToggleAmbientEnabled}
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: 10.5,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                background: state.ambientEnabled ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
                border: `1px solid ${state.ambientEnabled ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                color: state.ambientEnabled ? 'var(--chip-sky-text)' : 'var(--text-muted)',
              }}
            >
              {state.ambientEnabled ? tx(lang, 'เปิดอยู่', 'ON') : tx(lang, 'ปิดเสียง', 'OFF')}
            </button>
            <button
              id="focusOpenMixerBtn"
              onClick={onOpenAudioMixer}
              className="btn-subtle"
              style={{ padding: '3px 8px', fontSize: 10.5, color: 'var(--text-gold-accent)', whiteSpace: 'nowrap' }}
            >
              <Icon name="sliders" size={11} />
              <span>{tx(lang, 'มิกซ์', 'Mixer')}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('audio')}
              aria-label={tx(lang, 'ย่อ/ขยายแผงเสียง', 'Toggle soundscape panel')}
              style={{ background: 'transparent', padding: 2, color: 'var(--text-muted)', display: 'inline-flex' }}
            >
              <Icon name={openDrawer === 'audio' ? 'chevron-up' : 'chevron-down'} size={15} />
            </button>
          </div>
        </div>

        {openDrawer === 'audio' && (
          <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {/* Distinct Segmented Category Header Bar */}
            {(() => {
              const catTabs: { id: AmbientCategoryId | 'custom'; label: string; count: number; icon: string }[] = [
                { id: 'noise', label: 'Noise', count: 12, icon: 'radio' },
                { id: 'brainwave', label: tx(lang, 'คลื่นสมอง', 'Waves'), count: 6, icon: 'brain' },
                { id: 'nature', label: tx(lang, 'ธรรมชาติ', 'Nature'), count: 12, icon: 'trees' },
                { id: 'places', label: tx(lang, 'สถานที่', 'Places'), count: 10, icon: 'coffee' },
              ];
              if (customAmbientTracks.length > 0) {
                catTabs.push({
                  id: 'custom',
                  label: tx(lang, 'ส่วนตัว', 'Custom'),
                  count: customAmbientTracks.length,
                  icon: 'music',
                });
              }
              const effectiveCat: AmbientCategoryId | 'custom' =
                soundCat === 'custom' && customAmbientTracks.length === 0 ? 'noise' : soundCat;
              return (
                <>
                  <div
                    role="tablist"
                    aria-label={tx(lang, 'หมวดหมู่เสียงบรรยากาศ', 'Ambient sound categories')}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${catTabs.length}, minmax(0, 1fr))`,
                      gap: 4,
                      padding: 4,
                      borderRadius: 13,
                      background: 'var(--bg-inset)',
                      border: '1px solid var(--border-gold)',
                    }}
                  >
                    {catTabs.map((cat) => {
                      const active = effectiveCat === cat.id;
                      return (
                        <button
                          key={cat.id}
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSoundCat(cat.id)}
                          style={{
                            minWidth: 0,
                            padding: '6px 2px',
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
                            <span style={{ fontSize: 9.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {cat.label}
                            </span>
                          </div>
                          <span style={{ fontSize: 8.5, fontWeight: 700, opacity: active ? 0.92 : 0.72, lineHeight: 1 }}>
                            {tx(lang, `${cat.count} เสียง`, `${cat.count} tracks`)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Framed Inner Audio Tray */}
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
                    {(() => {
                      const customActive = customAmbientTracks.find((t) => t.id === state.ambientSound);
                      if (customActive) {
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
                              <Icon name="headphones" size={12} style={{ color: 'var(--text-sky-accent)', flexShrink: 0 }} />
                              <span style={{ fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                                {customActive.name}:
                              </span>
                              <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {tx(lang, 'ไฟล์ MP3 ส่วนตัว', 'Custom MP3 Loop')} · {formatAudioSize(customActive.sizeBytes)}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      const rawDef = AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound && s.id !== 'off');
                      if (!rawDef) return null;
                      const currentDef = localizeAmbient(rawDef, lang);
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
                      {effectiveCat === 'custom'
                        ? customAmbientTracks.map((track) => {
                            const selected = state.ambientSound === track.id;
                            const isActive = selected && state.ambientEnabled;
                            return (
                              <button
                                key={track.id}
                                onClick={() => onChangeAmbient(track.id as AmbientSoundId)}
                                style={{
                                  minWidth: 0,
                                  width: '100%',
                                  padding: '8px 6px',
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
                                title={track.name}
                              >
                                <Icon
                                  name="headphones"
                                  size={14}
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
                                  {track.name}
                                </span>
                              </button>
                            );
                          })
                        : AMBIENT_SOUNDS.filter((s) => s.id !== 'off' && s.category === effectiveCat).map((rawSound) => {
                            const sound = localizeAmbient(rawSound, lang);
                            const selected = state.ambientSound === sound.id;
                            const isActive = selected && state.ambientEnabled;
                            return (
                              <button
                                key={sound.id}
                                onClick={() => onChangeAmbient(sound.id)}
                                style={{
                                  minWidth: 0,
                                  width: '100%',
                                  padding: '8px 6px',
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
                                  size={14}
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
                </>
              );
            })()}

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
                <span>
                  {timerRunning
                    ? tx(lang, 'กำลังเล่น', 'Playing')
                    : ambientPreviewing
                      ? tx(lang, 'หยุดฟัง', 'Stop')
                      : tx(lang, 'ลองฟัง', 'Preview')}
                </span>
              </button>

              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(state.ambientVolume * 100)}
                  onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                  className="gold-slider"
                  aria-label={tx(lang, 'ระดับเสียงบรรยากาศ', 'Ambient volume')}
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
                title={tx(lang, 'เปิด/ปิดเพลงประกอบ RPG', 'Toggle RPG BGM')}
              >
                <Icon name={state.bgmEnabled ? 'music' : 'volume-x'} size={12} />
                <span>BGM</span>
              </button>

              <button
                onClick={onToggleCombatSfx}
                className="btn-subtle"
                style={{
                  padding: '6px 9px',
                  fontSize: 11,
                  background: state.combatSfxEnabled ? 'var(--chip-sky-bg)' : undefined,
                  borderColor: state.combatSfxEnabled ? 'var(--chip-sky-border)' : undefined,
                  color: state.combatSfxEnabled ? 'var(--chip-sky-text)' : 'var(--text-muted)',
                  flexShrink: 0,
                }}
                title={tx(lang, 'เปิด/ปิดเสียงเอฟเฟคตอนโจมตี', 'Toggle combat attack SFX')}
              >
                <Icon name={state.combatSfxEnabled ? 'swords' : 'volume-x'} size={12} />
                <span>{tx(lang, 'โจมตี', 'ATK')}</span>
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
                title={tx(lang, 'เปิด/ปิดเสียงแจ้งเตือนและเลเวลอัป', 'Toggle UI/alert sound effects')}
              >
                <Icon name={state.sfxEnabled ? 'volume-2' : 'volume-x'} size={13} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Zero-Layout-Shift Floating Overlay for Mid-Focus Journey Quest & Loot Outcome */}
      {!isBreak && (activeJourneyQuest || latestExpeditionOutcome) && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
            width: 'min(calc(100vw - 24px), 416px)',
            zIndex: 45,
            pointerEvents: 'none',
          }}
        >
          {activeJourneyQuest && (
            <div
              id="activeJourneyQuestCard"
              className="tab-enter"
              style={{
                pointerEvents: 'auto',
                padding: '12px 12px',
                borderRadius: 16,
                textAlign: 'left',
                background: 'var(--bg-surface)',
                border: '1.5px solid var(--chip-gold-border)',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(217, 119, 6, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                maxHeight: 'calc(100dvh - 160px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))',
                overflowY: 'auto',
                overscrollBehavior: 'contain',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 9,
                      background: 'var(--chip-gold-bg)',
                      border: '1px solid var(--chip-gold-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: activeJourneyQuest.quest.accent,
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={activeJourneyQuest.quest.icon} size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.09em', color: 'var(--chip-gold-text)' }}>
                      ✦ {tx(lang, 'เควสระหว่างเดินทาง!', 'JOURNEY QUEST!')}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.2 }}>
                      {lang === 'en' ? activeJourneyQuest.quest.enTitle : activeJourneyQuest.quest.thTitle}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'var(--chip-emerald-bg)',
                    color: 'var(--text-emerald-accent)',
                    border: '1px solid var(--chip-emerald-border)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {tx(lang, 'เวลานับต่อ', 'Timer Live')}
                </span>
              </div>

              <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                {lang === 'en' ? activeJourneyQuest.quest.enDesc : activeJourneyQuest.quest.thDesc}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                {activeJourneyQuest.quest.choices.map((ch, idx) => {
                  const cantAfford = Boolean(ch.shardCost && state.shards < ch.shardCost);
                  const isBold = idx === 0;
                  return (
                    <button
                      key={ch.id}
                      id={`journeyQuestChoice${idx}`}
                      disabled={cantAfford}
                      onClick={() => onResolveJourneyQuest(idx as 0 | 1)}
                      style={{
                        padding: '8px 9px',
                        borderRadius: 11,
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                        opacity: cantAfford ? 0.5 : 1,
                        background: isBold ? 'var(--chip-gold-active-bg)' : 'var(--bg-inset)',
                        border: `1px solid ${isBold ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                        color: isBold ? 'var(--chip-gold-active-text)' : 'var(--text-main)',
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 800, lineHeight: 1.25 }}>
                        {lang === 'en' ? ch.enLabel : ch.thLabel}
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 600,
                          opacity: isBold ? 0.92 : 0.78,
                          color: isBold ? 'var(--chip-gold-active-text)' : 'var(--text-secondary)',
                          lineHeight: 1.3,
                        }}
                      >
                        {lang === 'en' ? ch.enHint : ch.thHint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!activeJourneyQuest && latestExpeditionOutcome && (
            <div
              className="tab-enter"
              style={{
                pointerEvents: 'auto',
                padding: '9px 11px',
                borderRadius: 14,
                textAlign: 'left',
                background: 'var(--bg-surface)',
                border: `1.5px solid ${latestExpeditionOutcome.droppedItem ? 'var(--chip-gold-border)' : 'var(--chip-emerald-border)'}`,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: latestExpeditionOutcome.droppedItem ? 'var(--chip-gold-text)' : 'var(--chip-emerald-text)',
                  }}
                >
                  🧭 {latestExpeditionOutcome.questTitle}
                  {latestExpeditionOutcome.autoResolved ? ` (${tx(lang, 'รับอัตโนมัติ', 'Auto')})` : ''}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-main)', marginTop: 2, lineHeight: 1.35, fontWeight: 600 }}>
                  {latestExpeditionOutcome.summary}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                {latestExpeditionOutcome.droppedItem &&
                  state.equippedSlots[latestExpeditionOutcome.droppedItem.slot] !== latestExpeditionOutcome.droppedItem.id && (
                    <button
                      onClick={() => onEquipDroppedItem(latestExpeditionOutcome.droppedItem!)}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 8,
                        fontSize: 10.5,
                        fontWeight: 800,
                        background: 'var(--chip-gold-active-bg)',
                        color: 'var(--chip-gold-active-text)',
                        whiteSpace: 'nowrap',
                      }}
                      title={localizeArmoryItem(latestExpeditionOutcome.droppedItem, lang).name}
                    >
                      {tx(lang, 'สวมใส่เลย', 'Equip')}
                    </button>
                  )}
                <button
                  onClick={onDismissLatestOutcome}
                  aria-label={tx(lang, 'ปิด', 'Dismiss')}
                  style={{ padding: 4, color: 'var(--text-muted)', background: 'transparent' }}
                >
                  <Icon name="x" size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
