import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { ArmoryView } from './components/ArmoryView';
import { AudioMixerModal } from './components/AudioMixerModal';
import { FlashcardDuelModal } from './components/FlashcardDuelModal';
import { FlashcardManagerModal } from './components/FlashcardManagerModal';
import { FocusView } from './components/FocusView';
import { HomeView } from './components/HomeView';
import { Icon } from './components/Icon';
import { JourneyView } from './components/JourneyView';
import { BreakTimeEventModal, ClassModal, ConfirmModal, CustomMinModal, EvolutionModal, ResultModal } from './components/Modals';
import type { RoadsideRewardEvent } from './components/PixelBattleCanvas';
import { ProfileView, type ProfileTab } from './components/ProfileView';
import { QuickJotSheet } from './components/QuickJotSheet';
import {
  getDueCards,
  loadFlashcardStore,
  selectDuelBatch,
  updateCardInStore,
  type FlashcardStoreData,
} from './data/flashcardStore';
import {
  ACHIEVEMENTS_CATALOG,
  DAILY_DUNGEON_TIERS,
  getEnhanceCost,
  getStudyContractDef,
  getTodayDailyDungeon,
  getVillageBonuses,
  getVillageUpgradeCost,
  MAX_ENHANCEMENT_LEVEL,
  PETS_CATALOG,
  pickBreakTimeEvent,
  VILLAGE_BUILDINGS,
} from './data/expansionData';
import { AMBIENT_SOUNDS, ARMORY_ITEMS, BGM_TRACKS, DAILY_QUESTS_DEF, FOCUS_CATEGORIES, NEUTRAL_SPELLS, POTIONS, TALENTS } from './data/gameData';
import {
  getGambitOption,
  getNeutralNodeRank,
  getNeutralTreeSpentPoints,
  getNextGambitRule,
  isNeutralNodeUnlocked,
  isNeutralSupportSpell,
  MAX_SUPPORT_SPELLS,
  NEUTRAL_NODE_MAP,
} from './data/neutralSkillTreeData';
import { getRaidBossDef } from './data/raidEndlessData';
import { getClassRankSkills, getRankActiveLabel } from './data/rankSkillsData';
import {
  applyJobXp,
  applyXpAndLevelUp,
  calculateSessionRewards,
  createInitialState,
  getActiveBossDamage,
  getAllEncountersFlat,
  getArmedSpellSlots,
  getBreakManaRestore,
  getClassDisplayInfo,
  getClassRank,
  getClassUnlockHint,
  getCurrentEncounter,
  getEffectiveMaxMana,
  getEncounterXpModifier,
  getLiveCastManaCost,
  getMageClass,
  getPartyUnlockStatus,
  getTodayStr,
  getTotalSpentSkillPoints,
  isClassUnlocked,
  isNeutralSpellSlot,
  isTalentUnlocked,
  loadGameState,
  MAX_ARMED_SPELLS,
  parseImportedSave,
  rollBossChestDrop,
  saveGameState,
} from './engine/gameLogic';
import {
  getNextQuestIntervalSec,
  pickRandomJourneyQuest,
  resolveJourneyQuestChoice,
} from './engine/expeditionEngine';
import {
  localizeAmbient,
  localizeArmoryItem,
  localizeBgm,
  localizeClass,
  localizeEncounter,
  localizeFocusCategory,
  localizePotion,
  localizeTalent,
  tx,
} from './i18n/translations';
import { audioEngine, type AmbientSoundId, type BgmTrackId } from './services/audioEngine';
import {
  customAudioStore,
  isCustomAmbientId,
  isCustomBgmId,
  type CustomAudioKind,
  type CustomAudioTrack,
} from './services/customAudioStore';
import {
  acquireWakeLock,
  applyNativeTheme,
  cancelScheduledTimerNotification,
  exitNativeApp,
  fireImmediateWebNotification,
  initNativeShell,
  isNativePlatform,
  registerBackButtonHandler,
  releaseWakeLock,
  requestNotificationPermission,
  scheduleTimerEndNotification,
  triggerHaptic,
} from './services/nativeBridge';
import type {
  ActiveJourneyQuest,
  BgmPlayMode,
  AdventureMode,
  AppLanguage,
  ArmoryItem,
  BreakEventChoice,
  BreakEventOutcome,
  BreakTimeEventDef,
  ChestDropReward,
  ClassEvolutionStage,
  DailyDungeonClearSummary,
  DailyDungeonTier,
  Flashcard,
  FocusCategoryId,
  GameState,
  JourneyQuestOutcome,
  MageClass,
  MageClassId,
  PetId,
  PotionId,
  RaidBossId,
  SessionResultSummary,
  SpellSlot,
  StudyContractId,
  TabId,
  TalentId,
  TimerMode,
  TravelPropKind,
  VillageBuildingId,
} from './types/game';

const NAV_TABS: { id: TabId; thLabel: string; enLabel: string; icon: string }[] = [
  { id: 'home', thLabel: 'หน้าหลัก', enLabel: 'Home', icon: 'home' },
  { id: 'focus', thLabel: 'โฟกัส', enLabel: 'Focus', icon: 'hourglass' },
  { id: 'journey', thLabel: 'ผจญภัย', enLabel: 'Journey', icon: 'compass' },
  { id: 'armory', thLabel: 'คลังเวทย์', enLabel: 'Armory', icon: 'backpack' },
  { id: 'profile', thLabel: 'บันทึก', enLabel: 'Settings', icon: 'user' },
];

function getDurationForMode(state: GameState, mode: TimerMode): number {
  if (state.demoFastMode) return mode === 'focus' ? 10 : 5;
  if (mode === 'shortBreak') return state.shortBreakMinutes * 60;
  if (mode === 'longBreak') return state.longBreakMinutes * 60;
  return state.focusMinutes * 60;
}

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [customTracks, setCustomTracks] = useState<CustomAudioTrack[]>(() => customAudioStore.getAllTracks());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [requestedProfileTab, setRequestedProfileTab] = useState<{ tab: ProfileTab; key: number } | null>(null);
  const [timerMode, setTimerMode] = useState<TimerMode>(() => state.activeTimer?.mode || 'focus');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    const t = state.activeTimer;
    if (t?.running) {
      if (t.paused) return t.remainingOnPause;
      if (t.endAtMs) return Math.max(0, Math.ceil((t.endAtMs - Date.now()) / 1000));
    }
    return getDurationForMode(state, 'focus');
  });

  const [classModalOpen, setClassModalOpen] = useState<boolean>(() => !state.onboarded);
  const [classModalAllowClose, setClassModalAllowClose] = useState<boolean>(() => state.onboarded);
  const [customMinOpen, setCustomMinOpen] = useState(false);
  const [audioMixerOpen, setAudioMixerOpen] = useState(false);
  const [ambientPreviewing, setAmbientPreviewing] = useState(false);
  const [resultSummary, setResultSummary] = useState<SessionResultSummary | null>(null);
  const [pendingBreakEvent, setPendingBreakEvent] = useState<BreakTimeEventDef | null>(null);
  const [breakEventOutcome, setBreakEventOutcome] = useState<BreakEventOutcome | null>(null);
  const [flashcardStore, setFlashcardStore] = useState<FlashcardStoreData>(() => loadFlashcardStore());
  const [recallManagerOpen, setRecallManagerOpen] = useState(false);
  const [quickJotOpen, setQuickJotOpen] = useState(false);
  const [duelOpen, setDuelOpen] = useState(false);
  const [duelCards, setDuelCards] = useState<Flashcard[]>([]);
  const [duelFromBreak, setDuelFromBreak] = useState(false);
  const [duelRetreatOpen, setDuelRetreatOpen] = useState(false);
  const [breakRecallDismissed, setBreakRecallDismissed] = useState(false);
  const [evolutionPopup, setEvolutionPopup] = useState<{
    cls: MageClass;
    fromName: string;
    evolution: ClassEvolutionStage;
  } | null>(null);
  const [lastHitEffect, setLastHitEffect] = useState<{ damage: number; isCrit: boolean; key: number } | null>(null);
  const [activeJourneyQuest, setActiveJourneyQuest] = useState<ActiveJourneyQuest | null>(null);
  const [latestExpeditionOutcome, setLatestExpeditionOutcome] = useState<JourneyQuestOutcome | null>(null);
  const [sessionExpeditionOutcomes, setSessionExpeditionOutcomes] = useState<JourneyQuestOutcome[]>([]);
  const [sessionDistanceM, setSessionDistanceM] = useState<number>(0);
  const [travelLootEffect, setTravelLootEffect] = useState<{ text: string; color: string; key: number } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    body: string;
    onConfirm: () => void;
  }>({ open: false, title: '', body: '', onConfirm: () => {} });
  const [toast, setToast] = useState<{ msg: string; icon: string; key: number } | null>(null);

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const stateRef = useRef(state);
  stateRef.current = state;

  const activeQuestRef = useRef<ActiveJourneyQuest | null>(null);
  activeQuestRef.current = activeJourneyQuest;
  const sessionOutcomesRef = useRef<JourneyQuestOutcome[]>([]);
  sessionOutcomesRef.current = sessionExpeditionOutcomes;
  const sessionBossStateRef = useRef<{
    status: 'none' | 'won' | 'lost';
    defeatedEncounter: ReturnType<typeof getCurrentEncounter> | null;
    chestDrop: ChestDropReward | null;
    totalBossDamageDone: number;
  }>({ status: 'none', defeatedEncounter: null, chestDrop: null, totalBossDamageDone: 0 });
  const sessionDistanceRef = useRef<number>(0);
  sessionDistanceRef.current = sessionDistanceM;
  const nextQuestCountdownRef = useRef<number>(0);
  const recentQuestIdsRef = useRef<string[]>([]);

  const tabHistoryRef = useRef<TabId[]>([]);
  const lastBackPressMsRef = useRef<number>(0);

  const navigateToTab = useCallback((nextTab: TabId) => {
    setActiveTab((prev) => {
      if (prev !== nextTab) {
        tabHistoryRef.current = [...tabHistoryRef.current.slice(-19), prev];
      }
      return nextTab;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback((msg: string, icon = 'sparkles') => {
    setToast({ msg, icon, key: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2700);
    return () => clearTimeout(t);
  }, [toast]);

  // Native Android Hardware/Gesture Back Button + Escape key handler
  const handleBackActionRef = useRef<() => void>(() => {});
  handleBackActionRef.current = () => {
    const curLang: AppLanguage = stateRef.current.language === 'en' ? 'en' : 'th';

    if (confirmState.open) {
      setConfirmState((p) => ({ ...p, open: false }));
      return;
    }
    if (customMinOpen) {
      setCustomMinOpen(false);
      return;
    }
    if (audioMixerOpen) {
      setAudioMixerOpen(false);
      return;
    }
    if (quickJotOpen) {
      setQuickJotOpen(false);
      return;
    }
    if (duelOpen) {
      setDuelRetreatOpen((prev) => !prev);
      return;
    }
    if (recallManagerOpen) {
      setRecallManagerOpen(false);
      return;
    }
    if (evolutionPopup) {
      setEvolutionPopup(null);
      return;
    }
    if (resultSummary) {
      setResultSummary(null);
      return;
    }
    if (classModalOpen) {
      if (classModalAllowClose) {
        setClassModalOpen(false);
      }
      return;
    }
    if (tabHistoryRef.current.length > 0) {
      const prevTab = tabHistoryRef.current.pop()!;
      setActiveTab(prevTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void triggerHaptic('light');
      return;
    }
    if (activeTab !== 'home') {
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void triggerHaptic('light');
      return;
    }

    // On Home tab with no modals open: double-back within 2.2s exits native Android app
    const now = Date.now();
    if (now - lastBackPressMsRef.current < 2200) {
      void exitNativeApp();
    } else {
      lastBackPressMsRef.current = now;
      showToast(
        tx(curLang, 'กดย้อนกลับอีกครั้งเพื่อออกจากแอป', 'Press Back again to exit'),
        'alert-circle'
      );
    }
  };

  useEffect(() => {
    const unregisterNative = registerBackButtonHandler(() => handleBackActionRef.current());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleBackActionRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unregisterNative();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Persist state & sync CSS theme + language + native status bar + audio settings
  useEffect(() => {
    saveGameState(state);
    const cls = getMageClass(state.classId);
    const curLang: AppLanguage = state.language === 'en' ? 'en' : 'th';
    document.documentElement.style.setProperty('--class-accent', cls.accent);
    document.documentElement.setAttribute('data-theme', state.themeMode || 'light');
    document.documentElement.lang = curLang;
    void applyNativeTheme(state.themeMode || 'light');
    document.title = tx(curLang, 'GRIMOIRE VEIL — RPG Pomodoro จอมเวทย์', 'GRIMOIRE VEIL — Mage RPG Pomodoro');
    audioEngine.setVolume(state.ambientVolume);
    audioEngine.setBgmVolume(state.bgmVolume);
    audioEngine.setBgmLoopSingle((state.bgmPlayMode ?? 'shuffle') === 'single');
    audioEngine.setSfxEnabled(state.sfxEnabled);
    audioEngine.setCombatSfxEnabled(state.combatSfxEnabled);
  }, [state]);

  const recentShuffleBgmRef = useRef<BgmTrackId[]>([]);

  const pickNextBgmTrack = useCallback(
    (currentTrack: BgmTrackId, mode: BgmPlayMode, tracksList: CustomAudioTrack[]): BgmTrackId | null => {
      const allIds: BgmTrackId[] = [
        ...tracksList.filter((t) => t.kind === 'bgm').map((t) => t.id as BgmTrackId),
        ...BGM_TRACKS.filter((t) => t.id !== 'off').map((t) => t.id),
      ];
      if (allIds.length === 0) return null;
      if (allIds.length === 1) return allIds[0];

      if (mode === 'shuffle') {
        const recent = recentShuffleBgmRef.current;
        const avoidCount = Math.min(6, Math.max(1, allIds.length - 2));
        const avoidSet = new Set<BgmTrackId>([currentTrack, ...recent.slice(-avoidCount)]);
        let pool = allIds.filter((id) => !avoidSet.has(id));
        if (pool.length === 0) {
          pool = allIds.filter((id) => id !== currentTrack);
        }
        const picked = pool[Math.floor(Math.random() * pool.length)] ?? allIds[0];
        recentShuffleBgmRef.current = [...recent.slice(-8), picked];
        return picked;
      }

      // Sequential (or manual Next while in single mode)
      const curIdx = allIds.findIndex((id) => id === currentTrack);
      return allIds[(curIdx + 1) % allIds.length];
    },
    []
  );

  // Auto-advance to next BGM track when current song finishes (Shuffle or Sequential)
  useEffect(() => {
    audioEngine.setOnBgmTrackEnded(() => {
      const s = stateRef.current;
      if (!s.bgmEnabled || s.bgmTrack === 'off') return;
      const mode: BgmPlayMode = s.bgmPlayMode ?? 'shuffle';
      if (mode === 'single') return;
      const nextId = pickNextBgmTrack(s.bgmTrack, mode, customTracks);
      if (!nextId) return;
      setState((prev) => (prev.bgmEnabled ? { ...prev, bgmTrack: nextId } : prev));
      audioEngine.startBgm(nextId);
    });
    return () => {
      audioEngine.setOnBgmTrackEnded(null);
    };
  }, [customTracks, pickNextBgmTrack]);

  // Unlock Web Audio and auto-start gentle RPG BGM on first user gesture
  useEffect(() => {
    const startIfEnabled = () => {
      audioEngine.unlockAudio();
      const s = stateRef.current;
      if (s.bgmEnabled && s.bgmTrack !== 'off' && !audioEngine.isBgmPlaying()) {
        const mode: BgmPlayMode = s.bgmPlayMode ?? 'shuffle';
        audioEngine.setBgmLoopSingle(mode === 'single');
        audioEngine.startBgm(s.bgmTrack);
      }
    };
    window.addEventListener('pointerdown', startIfEnabled, { once: true });
    window.addEventListener('keydown', startIfEnabled, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startIfEnabled);
      window.removeEventListener('keydown', startIfEnabled);
    };
  }, []);

  // Initialize native Android status bar for active theme
  useEffect(() => {
    void initNativeShell(stateRef.current.themeMode || 'light');
  }, []);

  // Hydrate offline custom MP3 library from IndexedDB on startup
  useEffect(() => {
    const unsub = customAudioStore.subscribe(() => {
      setCustomTracks(customAudioStore.getAllTracks());
    });
    void customAudioStore.hydrateAll().then((tracks) => {
      setCustomTracks(tracks);
      const cur = stateRef.current;
      let patch: Partial<GameState> | null = null;
      if (isCustomBgmId(cur.bgmTrack) && !tracks.some((t) => t.id === cur.bgmTrack)) {
        patch = { ...(patch || {}), bgmTrack: 'sanctum' };
      }
      if (isCustomAmbientId(cur.ambientSound) && !tracks.some((t) => t.id === cur.ambientSound)) {
        patch = { ...(patch || {}), ambientSound: 'campfire' };
      }
      if (patch) {
        setState((prev) => ({ ...prev, ...patch }));
      } else if (
        cur.bgmEnabled &&
        isCustomBgmId(cur.bgmTrack) &&
        tracks.some((t) => t.id === cur.bgmTrack) &&
        !audioEngine.isBgmPlaying()
      ) {
        audioEngine.startBgm(cur.bgmTrack);
      }
    });
    return unsub;
  }, []);

  const handleResolveJourneyQuest = useCallback(
    (choiceIndex: 0 | 1, autoResolved = false) => {
      const activeQ = activeQuestRef.current;
      if (!activeQ) return;

      const cur = stateRef.current;
      const curLang: AppLanguage = cur.language === 'en' ? 'en' : 'th';
      const outcome = resolveJourneyQuestChoice(cur, activeQ, choiceIndex, curLang, autoResolved);

      activeQuestRef.current = null;
      setActiveJourneyQuest(null);
      const totalFocusSec = cur.activeTimer?.totalSeconds || cur.focusMinutes * 60;
      nextQuestCountdownRef.current = getNextQuestIntervalSec(cur, totalFocusSec);

      setSessionExpeditionOutcomes((prev) => [...prev, outcome]);
      setLatestExpeditionOutcome(outcome);

      setState((prev) => {
        const next: GameState = {
          ...prev,
          shards: Math.max(0, prev.shards - outcome.shardCost + outcome.bonusShards),
          mana: Math.min(prev.maxMana, prev.mana + outcome.bonusMana),
          expeditionsCompleted: (prev.expeditionsCompleted || 0) + 1,
          ownedItems: [...prev.ownedItems],
          potions: { ...prev.potions },
        };
        if (outcome.droppedItem && !next.ownedItems.includes(outcome.droppedItem.id)) {
          next.ownedItems.push(outcome.droppedItem.id);
        }
        if (outcome.droppedPotionId) {
          next.potions[outcome.droppedPotionId] = (next.potions[outcome.droppedPotionId] || 0) + 1;
        }
        if (outcome.bonusXp > 0) {
          applyXpAndLevelUp(next, outcome.bonusXp);
        }
        return next;
      });

      if (outcome.droppedItem) {
        const loc = localizeArmoryItem(outcome.droppedItem, curLang);
        setTravelLootEffect({ text: `NEW ${outcome.droppedItem.rarity}!`, color: '#fde047', key: Date.now() });
        audioEngine.playLevelUp();
        void triggerHaptic('success');
        showToast(
          tx(curLang, `🎁 ค้นพบอุปกรณ์ใหม่: ${loc.name}!`, `🎁 New Gear Discovered: ${loc.name}!`),
          outcome.droppedItem.icon
        );
      } else {
        setTravelLootEffect({
          text: outcome.droppedPotionId ? '+POTION!' : outcome.bonusDamage > 0 ? `+${outcome.bonusDamage} DMG` : `+${outcome.bonusShards} SHARDS`,
          color: '#34d399',
          key: Date.now(),
        });
        if (!autoResolved) {
          audioEngine.playSpellCast();
          void triggerHaptic('light');
        }
        showToast(`🧭 ${outcome.questTitle}: ${outcome.summary}`, outcome.icon);
      }
    },
    [showToast]
  );

  const handleRoadsideReward = useCallback(
    (reward: RoadsideRewardEvent) => {
      const curLang: AppLanguage = stateRef.current.language === 'en' ? 'en' : 'th';

      if (reward.kind === 'boss_hero_defeated') {
        sessionBossStateRef.current.status = 'lost';
        audioEngine.playHit(false);
        void triggerHaptic('heavy');
        showToast(
          tx(
            curLang,
            `💀 พลาดท่าให้ ${reward.monsterNameTh}! เกิดใหม่ที่หมู่บ้านแล้ว — รอแก้มือรอบโฟกัสถัดไป`,
            `💀 Defeated by ${reward.monsterNameEn}! Respawned at Village — retry next session`
          ),
          'skull'
        );
        return;
      }

      if (reward.kind === 'spell_cast_mana') {
        const cost = Math.max(0, reward.manaCost || 0);
        if (cost > 0) {
          setState((prev) => ({
            ...prev,
            mana: Math.max(0, prev.mana - cost),
            spellsCastToday: prev.spellsCastToday + 1,
          }));
        }
        return;
      }

      if (reward.kind === 'travel_mana_regen') {
        const gain = Math.max(0, reward.manaGain || 0);
        if (gain > 0) {
          setState((prev) => ({
            ...prev,
            mana: Math.min(prev.maxMana, prev.mana + gain),
          }));
        }
        return;
      }

      if (reward.kind === 'magic_fountain') {
        const gain = Math.max(0, reward.manaGain || 0);
        if (gain > 0) {
          setState((prev) => ({
            ...prev,
            mana: Math.min(prev.maxMana, prev.mana + gain),
          }));
          audioEngine.playSpellCast();
        }
        return;
      }

      if (reward.kind === 'roadside_loot') {
        let leveledUpTo: number | null = null;
        setState((prev) => {
          const beforeLvl = prev.level;
          const next: GameState = {
            ...prev,
            shards: prev.shards + (reward.shards || 0),
            runeStones: (prev.runeStones || 0) + (reward.runeStones || 0),
            mana: Math.min(prev.maxMana, prev.mana + (reward.manaGain || 0)),
          };
          if (reward.xp > 0) applyXpAndLevelUp(next, reward.xp);
          if (next.level > beforeLvl) leveledUpTo = next.level;
          return next;
        });
        audioEngine.playPotion();
        if (leveledUpTo !== null) {
          audioEngine.playLevelUp();
          showToast(
            tx(curLang, `🎉 เลเวลอัปกลางทาง! ถึง Lv.${leveledUpTo} แล้ว!`, `🎉 Level Up! Reached Lv.${leveledUpTo}!`),
            'sparkles'
          );
        }
        return;
      }

      if (reward.kind === 'boss_hit') {
        if (sessionBossStateRef.current.status !== 'none') return;
        const hitDmg = Math.max(1, reward.bossChipDmg || 0);
        let defeatedNow: ReturnType<typeof getCurrentEncounter> | null = null;
        let chestDropNow: ChestDropReward | null = null;
        let leveledUpTo: number | null = null;
        let runesAwardedNow = 1;
        let bossXpAwardedNow = 0;

        setState((prev) => {
          if (sessionBossStateRef.current.status !== 'none') return prev;
          const enc = getCurrentEncounter(prev);
          const beforeLvl = prev.level;
          const prevDamage = getActiveBossDamage(prev);
          const nextDamage = prevDamage + hitDmg;
          sessionBossStateRef.current.totalBossDamageDone += hitDmg;

          if (nextDamage >= enc.maxHp) {
            // Mid-Session Stage / Tower / Raid Boss Victory!
            const bonusRunes = enc.isRaid
              ? enc.raidBonusRunes || 3
              : enc.isEndless && (enc.endlessFloor || 1) % 5 === 0
                ? 3
                : 1;
            runesAwardedNow = bonusRunes;

            const next: GameState = {
              ...prev,
              defeatedBossIds: [...prev.defeatedBossIds],
              bestiaryKills: { ...(prev.bestiaryKills || {}) },
              raidBossDamage: { ...(prev.raidBossDamage || {}) },
              raidBossClears: { ...(prev.raidBossClears || {}) },
              potions: { ...prev.potions },
              shards: prev.shards + enc.rewardShards,
              runeStones: (prev.runeStones || 0) + bonusRunes,
            };
            const killKey = enc.spriteId || enc.id;
            next.bestiaryKills[killKey] = (next.bestiaryKills[killKey] || 0) + 1;

            const drop = rollBossChestDrop(enc, curLang);
            if (drop) {
              next.totalChestsOpened += 1;
              if (drop.bonusShards) next.shards += drop.bonusShards;
              if (drop.potionId) next.potions[drop.potionId] = (next.potions[drop.potionId] || 0) + 1;
            }

            if (enc.isRaid && enc.raidBossId) {
              next.raidBossDamage[enc.raidBossId] = 0;
              next.raidBossClears[enc.raidBossId] = (next.raidBossClears[enc.raidBossId] || 0) + 1;
              next.totalRaidsCleared = (next.totalRaidsCleared || 0) + 1;
            } else if (enc.isEndless) {
              next.endlessFloor = (next.endlessFloor || 1) + 1;
              next.endlessClearedCount = (next.endlessClearedCount || 0) + 1;
              next.endlessBossDamage = 0;
            } else {
              if (!next.defeatedBossIds.includes(enc.id)) {
                next.defeatedBossIds.push(enc.id);
              }
              const totalEnc = getAllEncountersFlat().length;
              if (next.currentEncounterIndex < totalEnc - 1) {
                next.currentEncounterIndex += 1;
                next.currentBossDamage = 0;
                const nextEnc = getCurrentEncounter(next);
                next.selectedChapterId = nextEnc.chapterId;
              } else {
                next.currentBossDamage = 0;
                next.selectedChapterId = 99;
              }
            }

            const bossXpMod = getEncounterXpModifier(beforeLvl, enc).multiplier;
            bossXpAwardedNow = Math.max(8, Math.round(enc.rewardXp * bossXpMod));
            applyXpAndLevelUp(next, bossXpAwardedNow);
            if (next.level > beforeLvl) leveledUpTo = next.level;

            defeatedNow = enc;
            chestDropNow = drop;
            sessionBossStateRef.current.status = 'won';
            sessionBossStateRef.current.defeatedEncounter = enc;
            sessionBossStateRef.current.chestDrop = drop;
            return next;
          }

          if (enc.isRaid && enc.raidBossId) {
            return {
              ...prev,
              raidBossDamage: {
                ...(prev.raidBossDamage || {}),
                [enc.raidBossId]: nextDamage,
              },
            };
          }
          if (enc.isEndless) {
            return {
              ...prev,
              endlessBossDamage: nextDamage,
            };
          }
          return {
            ...prev,
            currentBossDamage: nextDamage,
          };
        });

        if (defeatedNow) {
          const dEnc = defeatedNow as ReturnType<typeof getCurrentEncounter>;
          const dName = localizeEncounter(dEnc, curLang).name;
          audioEngine.playBossDefeat();
          void triggerHaptic('success');
          showToast(
            tx(
              curLang,
              `🏆 พิชิต ${dName} สำเร็จ! +${bossXpAwardedNow || dEnc.rewardXp} XP +${dEnc.rewardShards}✦ +${runesAwardedNow}🪨`,
              `🏆 Defeated ${dName}! +${bossXpAwardedNow || dEnc.rewardXp} XP +${dEnc.rewardShards}✦ +${runesAwardedNow}🪨`
            ),
            'crown'
          );
          void chestDropNow;
        } else if (leveledUpTo !== null) {
          audioEngine.playLevelUp();
        }
        return;
      }

      if (!reward.won) return;
      // Roadside skirmish: awards XP, Shards, RuneStones & Pet XP — NEVER chips Stage Boss HP while traveling!
      let leveledUpTo: number | null = null;
      setState((prev) => {
        const beforeLvl = prev.level;
        const nextPetXp = { ...(prev.petXp || {}) };
        if (prev.activePetId) {
          nextPetXp[prev.activePetId] = (nextPetXp[prev.activePetId] || 0) + 6;
        }
        const next: GameState = {
          ...prev,
          shards: prev.shards + reward.shards,
          runeStones: (prev.runeStones || 0) + (reward.runeStones || 0),
          mana: Math.min(prev.maxMana, prev.mana + (reward.manaGain || 0)),
          roadsideKills: (prev.roadsideKills || 0) + 1,
          petXp: nextPetXp,
        };
        if (reward.xp > 0) {
          applyXpAndLevelUp(next, reward.xp);
          applyJobXp(next, Math.max(4, Math.round(reward.xp * 0.5)), true);
        }
        if (next.level > beforeLvl) {
          leveledUpTo = next.level;
        }
        return next;
      });
      if (leveledUpTo !== null) {
        audioEngine.playLevelUp();
        void triggerHaptic('success');
        showToast(
          tx(curLang, `🎉 เลเวลอัปกลางทาง! ถึง Lv.${leveledUpTo} แล้ว!`, `🎉 Roadside Level Up! Reached Lv.${leveledUpTo}!`),
          'sparkles'
        );
      }
    },
    [showToast]
  );

  const completeCurrentTimer = useCallback(() => {
    const cur = stateRef.current;
    const curLang: AppLanguage = cur.language === 'en' ? 'en' : 'th';
    const active = cur.activeTimer;
    if (!active || !active.running) return;

    audioEngine.stopAmbient();
    setAmbientPreviewing(false);
    void cancelScheduledTimerNotification();

    const mode = active.mode;
    const next: GameState = {
      ...cur,
      activeTimer: null,
      armedSpellSlot: 'none',
      armedSpellSlots: [],
      armedPotionId: null,
      dailyHistory: { ...cur.dailyHistory },
      tasks: cur.tasks.map((t) => ({ ...t })),
      potions: { ...cur.potions },
      defeatedBossIds: [...cur.defeatedBossIds],
      bestiaryKills: { ...cur.bestiaryKills },
      ownedItems: [...cur.ownedItems],
      recentSessions: [...cur.recentSessions],
    };

    if (mode !== 'focus') {
      const manaRestore = getBreakManaRestore(next.maxMana, mode);
      next.mana = Math.min(next.maxMana, next.mana + manaRestore);
      audioEngine.playBreakChime();
      void triggerHaptic('success');
      fireImmediateWebNotification(
        tx(curLang, 'พักผ่อนครบเวลาแล้ว!', 'Break Complete!'),
        tx(curLang, `ฟื้นฟู Mana +${manaRestore} MP พร้อมลุยรอบโฟกัสถัดไป`, `Restored +${manaRestore} MP. Ready for your next focus round!`)
      );

      setState(next);
      setTimerMode('focus');
      setRemainingSeconds(getDurationForMode(next, 'focus'));
      setResultSummary({
        mode,
        mins: mode === 'longBreak' ? next.longBreakMinutes : next.shortBreakMinutes,
        breakManaRestored: manaRestore,
      });
      return;
    }

    // Auto-resolve any pending untouched Journey Quest so hands-free studiers still claim loot!
    const allOutcomes: JourneyQuestOutcome[] = [...sessionOutcomesRef.current];
    if (activeQuestRef.current) {
      const autoOut = resolveJourneyQuestChoice(next, activeQuestRef.current, 1, curLang, true);
      allOutcomes.push(autoOut);
      next.shards = Math.max(0, next.shards - autoOut.shardCost + autoOut.bonusShards);
      next.mana = Math.min(next.maxMana, next.mana + autoOut.bonusMana);
      next.expeditionsCompleted = (next.expeditionsCompleted || 0) + 1;
      if (autoOut.droppedItem && !next.ownedItems.includes(autoOut.droppedItem.id)) {
        next.ownedItems.push(autoOut.droppedItem.id);
      }
      if (autoOut.droppedPotionId) {
        next.potions[autoOut.droppedPotionId] = (next.potions[autoOut.droppedPotionId] || 0) + 1;
      }
      if (autoOut.bonusXp > 0) {
        applyXpAndLevelUp(next, autoOut.bonusXp);
      }
      activeQuestRef.current = null;
      setActiveJourneyQuest(null);
    }

    const expeditionDistanceGained = Math.max(sessionDistanceRef.current, (active.focusMinutesSnapshot || cur.focusMinutes) * 25);
    next.expeditionDistanceM = (next.expeditionDistanceM || 0) + expeditionDistanceGained;
    const expeditionBonusDamage = allOutcomes.reduce((sum, o) => sum + (o.bonusDamage || 0), 0);

    setSessionExpeditionOutcomes([]);
    setLatestExpeditionOutcome(null);
    setSessionDistanceM(0);
    sessionOutcomesRef.current = [];
    sessionDistanceRef.current = 0;

    // Focus Session Complete!
    const mins = active.focusMinutesSnapshot || cur.focusMinutes;
    const activeArmedSlots: SpellSlot[] =
      active.armedSpellSlots && active.armedSpellSlots.length > 0
        ? active.armedSpellSlots
        : active.armedSpellSlot !== 'none'
          ? [active.armedSpellSlot]
          : [];
    const rewards = calculateSessionRewards(
      next,
      mins,
      cur.focusCategory,
      activeArmedSlots,
      active.armedPotionId,
      true
    );
    if (expeditionBonusDamage > 0) {
      rewards.damage += expeditionBonusDamage;
      rewards.notes.push(
        tx(
          curLang,
          `🧭 เควสระหว่างเดินทาง (${allOutcomes.length} เควส): +${expeditionBonusDamage} ดาเมจเสริม`,
          `🧭 Journey Quests (${allOutcomes.length}): +${expeditionBonusDamage} Bonus Damage`
        )
      );
    }
    const encounter = getCurrentEncounter(cur);

    next.totalMinutes += mins;
    next.totalSessions += 1;
    next.todayMinutes += mins;
    next.todaySessions += 1;
    if (activeArmedSlots.length > 0) {
      next.spellsCastToday += activeArmedSlots.length;
    }
    next.pomodoroCycleCount += 1;
    next.shards += rewards.shards;
    next.mana = Math.min(next.maxMana, next.mana + rewards.manaGain);

    const today = getTodayStr();
    if (next.todayMinutes >= 10 && next.lastFocusDayDate !== today) {
      next.focusDays += 1;
      next.streak += 1;
      if (next.streak > next.bestStreak) next.bestStreak = next.streak;
      next.lastFocusDayDate = today;
    }

    // Daily History
    const prevDay = next.dailyHistory[today] || { minutes: 0, sessions: 0, xp: 0, damage: 0 };
    next.dailyHistory[today] = {
      minutes: prevDay.minutes + mins,
      sessions: prevDay.sessions + 1,
      xp: prevDay.xp + rewards.xp,
      damage: prevDay.damage + rewards.damage,
    };

    // Linked To-Do Task progress
    let completedTaskTitle: string | null = null;
    let taskTitleForLog: string | undefined;
    if (active.linkedTaskId) {
      const targetTask = next.tasks.find((t) => t.id === active.linkedTaskId);
      if (targetTask && !targetTask.done) {
        taskTitleForLog = targetTask.title;
        targetTask.completedPomodoros += 1;
        if (targetTask.completedPomodoros >= targetTask.targetPomodoros) {
          targetTask.done = true;
          completedTaskTitle = targetTask.title;
          rewards.xp += 15;
          rewards.shards += 5;
          next.shards += 5;
          next.activeTaskId = next.tasks.find((t) => !t.done)?.id || null;
        }
      }
    }

    // Combat Damage, Bestiary Kill Tracking & Treasure Chest Drops
    const bossSession = sessionBossStateRef.current;
    let defeatedEnc: ReturnType<typeof getCurrentEncounter> | null = null;
    let chestDrop: ChestDropReward | null = null;
    let triggerEndFinisher = false;

    if (bossSession.status === 'won') {
      // Already defeated the Stage Boss live during this focus session!
      defeatedEnc = bossSession.defeatedEncounter;
      chestDrop = bossSession.chestDrop;
      rewards.damage = Math.max(rewards.damage, bossSession.totalBossDamageDone);
      rewards.notes.push(
        tx(
          curLang,
          '🏆 ปราบบอสประจำด่านกลางรอบสำเร็จ และเดินกลับหมู่บ้านแล้ว!',
          '🏆 Defeated the Stage Boss live mid-session and returned to village!'
        )
      );
    } else if (bossSession.status === 'lost') {
      // Hero was knocked out by the boss mid-session -> respawned at village, NO free boss damage at end!
      rewards.damage = bossSession.totalBossDamageDone;
      rewards.notes.push(
        tx(
          curLang,
          '💀 พ่ายแพ้ต่อบอสกลางรอบ (เกิดใหม่ที่หมู่บ้านแล้ว · กดโฟกัสรอบถัดไปเพื่อท้าดวลแก้มือ!)',
          '💀 Knocked out by the Stage Boss (respawned at Village · start next focus session to rematch!)'
        )
      );
    } else {
      // Still actively fighting or reached finish line -> apply remaining finisher damage to active Campaign / Tower / Raid Boss
      const finisherDmg = Math.max(
        Math.round(rewards.damage * 0.25),
        rewards.damage - bossSession.totalBossDamageDone
      );
      next.raidBossDamage = { ...(next.raidBossDamage || {}) };
      next.raidBossClears = { ...(next.raidBossClears || {}) };

      const prevModeDmg = getActiveBossDamage(next);
      const nextModeDmg = prevModeDmg + finisherDmg;
      if (encounter.isRaid && encounter.raidBossId) {
        next.raidBossDamage[encounter.raidBossId] = nextModeDmg;
      } else if (encounter.isEndless) {
        next.endlessBossDamage = nextModeDmg;
      } else {
        next.currentBossDamage = nextModeDmg;
      }
      triggerEndFinisher = true;

      if (nextModeDmg >= encounter.maxHp) {
        defeatedEnc = encounter;
        const killKey = encounter.spriteId || encounter.id;
        next.bestiaryKills[killKey] = (next.bestiaryKills[killKey] || 0) + 1;
        const endBossXpMod = getEncounterXpModifier(next.level, encounter).multiplier;
        next.shards += encounter.rewardShards;
        rewards.xp += Math.max(8, Math.round(encounter.rewardXp * endBossXpMod));
        rewards.shards += encounter.rewardShards;

        const bonusRunes = encounter.isRaid
          ? encounter.raidBonusRunes || 3
          : encounter.isEndless && (encounter.endlessFloor || 1) % 5 === 0
            ? 3
            : 0;
        if (bonusRunes > 0) {
          next.runeStones = (next.runeStones || 0) + bonusRunes;
          rewards.notes.push(
            tx(
              curLang,
              `🪨 รางวัลพิเศษปราบบอส: +${bonusRunes} หินรูน!`,
              `🪨 Boss Milestone Bounty: +${bonusRunes} Rune Stones!`
            )
          );
        }

        chestDrop = rollBossChestDrop(encounter, curLang);
        if (chestDrop) {
          next.totalChestsOpened += 1;
          if (chestDrop.bonusShards) {
            next.shards += chestDrop.bonusShards;
            rewards.shards += chestDrop.bonusShards;
          }
          if (chestDrop.potionId) {
            next.potions[chestDrop.potionId] = (next.potions[chestDrop.potionId] || 0) + 1;
          }
        }

        if (encounter.isRaid && encounter.raidBossId) {
          next.raidBossDamage[encounter.raidBossId] = 0;
          next.raidBossClears[encounter.raidBossId] = (next.raidBossClears[encounter.raidBossId] || 0) + 1;
          next.totalRaidsCleared = (next.totalRaidsCleared || 0) + 1;
        } else if (encounter.isEndless) {
          next.endlessFloor = (next.endlessFloor || 1) + 1;
          next.endlessClearedCount = (next.endlessClearedCount || 0) + 1;
          next.endlessBossDamage = 0;
        } else {
          if (!next.defeatedBossIds.includes(encounter.id)) {
            next.defeatedBossIds.push(encounter.id);
          }
          const totalEnc = getAllEncountersFlat().length;
          if (next.currentEncounterIndex < totalEnc - 1) {
            next.currentEncounterIndex += 1;
            next.currentBossDamage = 0;
            const nextEnc = getCurrentEncounter(next);
            next.selectedChapterId = nextEnc.chapterId;
          } else {
            next.currentBossDamage = 0;
            next.selectedChapterId = 99;
          }
        }
      }
    }

    sessionBossStateRef.current = { status: 'none', defeatedEncounter: null, chestDrop: null, totalBossDamageDone: 0 };

    const { leveledUp, levelsGained } = applyXpAndLevelUp(next, rewards.xp);

    const catObj = FOCUS_CATEGORIES.find((c) => c.id === cur.focusCategory) || FOCUS_CATEGORIES[0];
    next.recentSessions.unshift({
      id: Date.now(),
      date: new Date().toLocaleTimeString(curLang === 'en' ? 'en-US' : 'th-TH', { hour: '2-digit', minute: '2-digit' }),
      dayKey: today,
      category: localizeFocusCategory(catObj.id, catObj.label, catObj.en, curLang),
      taskTitle: taskTitleForLog,
      minutes: mins,
      xp: rewards.xp,
      damage: rewards.damage,
      shards: rewards.shards,
      classId: cur.classId,
      isCrit: rewards.isCrit,
      weaknessHit: rewards.weaknessHit,
    });
    if (next.recentSessions.length > 15) next.recentSessions.pop();

    if (triggerEndFinisher) {
      setLastHitEffect({ damage: rewards.damage, isCrit: rewards.isCrit, key: Date.now() });
    }
    if (defeatedEnc) {
      audioEngine.playBossDefeat();
      void triggerHaptic('success');
    } else if (leveledUp) {
      audioEngine.playLevelUp();
      void triggerHaptic('success');
    } else {
      audioEngine.playHit(rewards.isCrit);
      setTimeout(() => audioEngine.playChime(), 160);
      void triggerHaptic(rewards.isCrit ? 'heavy' : 'medium');
    }

    const defeatedName = defeatedEnc ? localizeEncounter(defeatedEnc, curLang).name : '';
    fireImmediateWebNotification(
      defeatedEnc
        ? tx(curLang, `พิชิต ${defeatedName} สำเร็จ!`, `Defeated ${defeatedName}!`)
        : tx(curLang, `โฟกัสครบ ${mins} นาทีแล้ว!`, `${mins}-Min Focus Complete!`),
      `+${rewards.xp} XP · -${rewards.damage} HP · +${rewards.shards} Shards`
    );

    // Award Pet Companion XP + Rune Stones from focus session
    const nextPetXp = { ...(next.petXp || {}) };
    if (next.activePetId) {
      nextPetXp[next.activePetId] = (nextPetXp[next.activePetId] || 0) + Math.max(8, Math.round(mins * 1.4));
    }
    next.petXp = nextPetXp;
    let runeStonesGained = defeatedEnc ? 2 : 1;
    if (active.armedPotionId === 'runic_fortune_scroll') {
      runeStonesGained += 2;
      rewards.notes.push(
        tx(curLang, '📜 คัมภีร์เรียกหินรูนตีบวก: การันตี +2 หินรูน!', '📜 Runic Fortune Scroll: Guaranteed +2 Rune Stones!')
      );
    }
    if (rewards.bonusRuneChance && rewards.bonusRuneChance > 0 && Math.random() < rewards.bonusRuneChance) {
      runeStonesGained += 1;
      rewards.notes.push(
        tx(lang, '🪨 สกิลสายอาชีพทำงาน: ค้นพบหินรูนเสริม +1 ก้อน!', '🪨 Class Skill Bonus: Discovered +1 Extra Rune Stone!')
      );
    }

    // Resolve Armed Daily Dungeon Mission if active!
    let dailyDungeonClear: DailyDungeonClearSummary | null = null;
    if (next.armedDailyDungeonTier) {
      const ddTier = next.armedDailyDungeonTier;
      const dd = getTodayDailyDungeon();
      const tMeta = DAILY_DUNGEON_TIERS[ddTier];
      const firstToday = next.dailyDungeonClearedDate !== today;
      const bonusShards = firstToday ? tMeta.shards : Math.round(tMeta.shards * 0.5);
      const bonusRunes = firstToday ? tMeta.runeStones : Math.max(1, Math.round(tMeta.runeStones * 0.5));
      next.shards += bonusShards;
      runeStonesGained += bonusRunes;
      next.dailyDungeonsCleared = (next.dailyDungeonsCleared || 0) + 1;
      next.dailyDungeonClearedDate = today;
      next.armedDailyDungeonTier = null;

      let droppedItem: ArmoryItem | null = null;
      if (Math.random() <= tMeta.gearDropChance) {
        const unownedFeatured = dd.featuredDropIds
          .map((id) => ARMORY_ITEMS.find((it) => it.id === id))
          .filter((it): it is ArmoryItem => it !== undefined && !next.ownedItems.includes(it.id));
        const unownedAnyDaily = ARMORY_ITEMS.filter(
          (it) => it.source === 'daily_dungeon' && !next.ownedItems.includes(it.id)
        );
        const dropPool = unownedFeatured.length > 0 ? unownedFeatured : unownedAnyDaily;
        if (dropPool.length > 0) {
          droppedItem = dropPool[Math.floor(Math.random() * dropPool.length)];
          next.ownedItems.push(droppedItem.id);
        }
      }

      dailyDungeonClear = {
        dungeonThName: dd.thName,
        dungeonEnName: dd.enName,
        tier: ddTier,
        bonusShards,
        bonusRuneStones: bonusRunes,
        droppedItem,
      };
    }

    next.runeStones = (next.runeStones || 0) + runeStonesGained;

    // Award Job XP (ABP) to active class + 25% spillover to Sub-Class & Party Allies
    const buffJobBonus = next.nextSessionBuff?.jobXpBonus || 0;
    const rawJobXp = cur.demoFastMode
      ? Math.max(95, Math.round(rewards.xp * 1.4))
      : Math.max(18, Math.round(rewards.xp * 0.65));
    let totalJobXpGained = Math.round(rawJobXp * (1 + buffJobBonus));
    next.nextSessionBuff = null;

    // Progress Active Study Contract if matching focus category (or accelerated in 10s Test Mode)
    let contractCompletedTitle: string | null = null;
    let contractBonusJobXp = 0;
    const activeContract = getStudyContractDef(next.activeStudyContractId);
    if (activeContract && (activeContract.categoryId === cur.focusCategory || cur.demoFastMode)) {
      next.studyContractProgress = (next.studyContractProgress || 0) + 1;
      if (next.studyContractProgress >= activeContract.targetSessions) {
        contractBonusJobXp = activeContract.rewardJobXp;
        totalJobXpGained += contractBonusJobXp;
        next.shards += activeContract.rewardShards;
        next.studyContractsCompleted = (next.studyContractsCompleted || 0) + 1;
        next.studyContractProgress = 0;
        next.guaranteedRareBreakEvent = true;
        contractCompletedTitle = curLang === 'en' ? activeContract.enTitle : activeContract.thTitle;
        rewards.notes.push(
          tx(
            curLang,
            `📜 สำเร็จสัญญา [${activeContract.thTitle}]: +${activeContract.rewardJobXp} Job XP, +${activeContract.rewardShards} Shards & การันตีเหตุการณ์ Rare!`,
            `📜 Contract Completed [${activeContract.enTitle}]: +${activeContract.rewardJobXp} Job XP, +${activeContract.rewardShards} Shards & Guaranteed Rare Event!`
          )
        );
      }
    }

    const jobResult = applyJobXp(next, totalJobXpGained, true);
    next.maxMana = getEffectiveMaxMana(next);
    next.mana = Math.min(next.mana, next.maxMana);

    setState(next);
    setRemainingSeconds(getDurationForMode(next, 'focus'));
    setResultSummary({
      mode: 'focus',
      mins,
      rewards,
      leveledUp,
      newLevel: next.level,
      skillPointsGained: levelsGained,
      defeatedEnc,
      chestDrop,
      completedTaskTitle,
      expeditionOutcomes: allOutcomes,
      expeditionDistanceGained,
      runeStonesGained,
      dailyDungeonClear,
      jobXpGained: totalJobXpGained,
      jobLeveledUp: jobResult.jobLeveledUp,
      newJobLevel: jobResult.newJobLevel,
      newJobRank: jobResult.newJobRank,
      jobMasteredNow: jobResult.jobMasteredNow,
      spilloverJobXp: jobResult.spilloverAmount,
      contractCompletedTitle,
      contractBonusJobXp,
    });
  }, []);

  // Live Journey Expedition Ticker (distance traveled + periodic mid-focus quest pop-ups)
  useEffect(() => {
    const id = window.setInterval(() => {
      const cur = stateRef.current;
      const active = cur.activeTimer;
      if (!active || !active.running || active.paused || active.mode !== 'focus') return;

      const stepMeters = cur.demoFastMode ? 18 : 2;
      setSessionDistanceM((prev) => prev + stepMeters);

      if (activeQuestRef.current) {
        if (Date.now() >= activeQuestRef.current.expiresAtMs) {
          handleResolveJourneyQuest(1, true);
        }
        return;
      }

      if (nextQuestCountdownRef.current <= 0) {
        nextQuestCountdownRef.current = getNextQuestIntervalSec(cur, active.totalSeconds);
      }
      nextQuestCountdownRef.current -= 1;

      if (nextQuestCountdownRef.current <= 0) {
        const spawned = pickRandomJourneyQuest(recentQuestIdsRef.current);
        recentQuestIdsRef.current = [...recentQuestIdsRef.current.slice(-3), spawned.quest.id];
        setActiveJourneyQuest(spawned);
        audioEngine.playSpellCast();
        void triggerHaptic('light');
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [handleResolveJourneyQuest]);

  // Background-safe timestamp ticker + Resume sync
  useEffect(() => {
    const syncTimer = () => {
      const active = stateRef.current.activeTimer;
      if (!active || !active.running) return;
      if (active.paused) {
        setRemainingSeconds(active.remainingOnPause);
        return;
      }
      if (!active.endAtMs) return;
      const left = Math.max(0, Math.ceil((active.endAtMs - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left <= 0) {
        completeCurrentTimer();
      }
    };

    syncTimer();
    const interval = setInterval(syncTimer, 500);
    const onVis = () => {
      if (document.visibilityState === 'visible') syncTimer();
    };
    document.addEventListener('visibilitychange', onVis);

    let capHandle: { remove: () => Promise<void> } | null = null;
    if (isNativePlatform()) {
      void CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) syncTimer();
      }).then((h) => {
        capHandle = h;
      });
    }

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
      if (capHandle) void capHandle.remove();
    };
  }, [completeCurrentTimer]);

  // Keep Screen Awake sync (Native Android FLAG_KEEP_SCREEN_ON + Web Screen Wake Lock)
  useEffect(() => {
    const syncKeepAwake = () => {
      if (stateRef.current.keepAwakeEnabled && document.visibilityState === 'visible') {
        void acquireWakeLock();
      } else {
        void releaseWakeLock();
      }
    };

    syncKeepAwake();
    const onVis = () => syncKeepAwake();
    document.addEventListener('visibilitychange', onVis);

    let capHandle: { remove: () => Promise<void> } | null = null;
    if (isNativePlatform()) {
      void CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive && stateRef.current.keepAwakeEnabled) {
          void acquireWakeLock();
        }
      }).then((h) => {
        capHandle = h;
      });
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (capHandle) void capHandle.remove();
    };
  }, [state.keepAwakeEnabled]);

  const timerRunning = !!state.activeTimer?.running;
  const timerPaused = !!state.activeTimer?.paused;
  const totalSeconds = state.activeTimer?.running
    ? state.activeTimer.totalSeconds
    : getDurationForMode(state, timerMode);

  const handleSelectMode = (mode: TimerMode) => {
    if (timerRunning) return;
    setTimerMode(mode);
    setRemainingSeconds(getDurationForMode(state, mode));
  };

  const startTimerForMode = (mode: TimerMode) => {
    const cur = stateRef.current;
    const curLang: AppLanguage = cur.language === 'en' ? 'en' : 'th';
    if (cur.activeTimer?.running) return;

    const total = getDurationForMode(cur, mode);
    const endAtMs = Date.now() + total * 1000;

    let nextMana = cur.mana;
    let armedSlots: SpellSlot[] = mode === 'focus' ? getArmedSpellSlots(cur) : [];
    if (mode === 'focus' && armedSlots.length === 0) {
      void triggerHaptic('light');
      showToast(
        tx(
          curLang,
          'กรุณาเลือกเวทย์โจมตีอย่างน้อย 1 เวทย์ก่อนเริ่มโฟกัส!',
          'Please select at least 1 attack spell before starting Focus!'
        ),
        'wand-2'
      );
      return;
    }
    let potionId = mode === 'focus' ? cur.armedPotionId : null;
    const nextPotions = { ...cur.potions };

    if (mode === 'focus' && armedSlots.length > 0) {
      // MP is now deducted live per cast during combat by Hero AI (no upfront lump deduction!)
      audioEngine.playSpellCast();
    }
    const spellSlot: SpellSlot = armedSlots[0] || 'none';

    if (mode === 'focus' && potionId) {
      if ((nextPotions[potionId] || 0) > 0) {
        nextPotions[potionId] -= 1;
        audioEngine.playPotion();
      } else {
        potionId = null;
      }
    }

    const nextState: GameState = {
      ...cur,
      mana: nextMana,
      potions: nextPotions,
      activeTimer: {
        running: true,
        paused: false,
        mode,
        totalSeconds: total,
        endAtMs,
        remainingOnPause: total,
        armedSpellSlot: spellSlot,
        armedSpellSlots: armedSlots,
        armedPotionId: potionId,
        linkedTaskId: mode === 'focus' ? cur.activeTaskId : null,
        focusMinutesSnapshot: cur.focusMinutes,
      },
    };

    setTimerMode(mode);
    setRemainingSeconds(total);
    setState(nextState);
    void triggerHaptic('medium');

    if (mode === 'focus') {
      sessionBossStateRef.current = { status: 'none', defeatedEncounter: null, chestDrop: null, totalBossDamageDone: 0 };
      setAmbientPreviewing(false);
      setActiveJourneyQuest(null);
      setLatestExpeditionOutcome(null);
      setSessionExpeditionOutcomes([]);
      setSessionDistanceM(0);
      activeQuestRef.current = null;
      sessionOutcomesRef.current = [];
      sessionDistanceRef.current = 0;
      nextQuestCountdownRef.current = getNextQuestIntervalSec(nextState, total);

      if (cur.ambientEnabled && cur.ambientSound !== 'off') {
        audioEngine.startAmbient(cur.ambientSound);
      } else {
        audioEngine.stopAmbient();
      }
      if (cur.keepAwakeEnabled) void acquireWakeLock();
      if (cur.notificationsEnabled) {
        void scheduleTimerEndNotification(
          tx(curLang, 'GRIMOIRE VEIL — โฟกัสสำเร็จ!', 'GRIMOIRE VEIL — Focus Complete!'),
          tx(curLang, `ครบ ${cur.focusMinutes} นาทีแล้ว กลับมารับ XP และโจมตีศัตรู`, `${cur.focusMinutes} minutes complete! Return to claim XP and strike the enemy.`),
          endAtMs
        );
      }
    } else {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      if (cur.notificationsEnabled) {
        void scheduleTimerEndNotification(
          tx(curLang, 'GRIMOIRE VEIL — พักผ่อนครบเวลาแล้ว', 'GRIMOIRE VEIL — Break Complete'),
          tx(curLang, 'ฟื้นฟู Mana เรียบร้อย พร้อมเริ่มรอบโฟกัสถัดไป', 'Mana restored! Ready for your next focus session.'),
          endAtMs
        );
      }
    }
  };

  const handleTogglePause = () => {
    const active = state.activeTimer;
    if (!active || !active.running) return;

    if (!active.paused) {
      const rem = active.endAtMs ? Math.max(1, Math.ceil((active.endAtMs - Date.now()) / 1000)) : remainingSeconds;
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      void cancelScheduledTimerNotification();
      setRemainingSeconds(rem);
      setState((prev) => ({
        ...prev,
        activeTimer: prev.activeTimer ? { ...prev.activeTimer, paused: true, endAtMs: null, remainingOnPause: rem } : null,
      }));
    } else {
      const newEndAt = Date.now() + active.remainingOnPause * 1000;
      if (active.mode === 'focus') {
        if (state.ambientEnabled && state.ambientSound !== 'off') {
          audioEngine.startAmbient(state.ambientSound);
        }
        if (state.keepAwakeEnabled) void acquireWakeLock();
      }
      if (state.notificationsEnabled) {
        void scheduleTimerEndNotification(
          tx(lang, 'GRIMOIRE VEIL — ครบเวลาแล้ว!', 'GRIMOIRE VEIL — Time Up!'),
          active.mode === 'focus'
            ? tx(lang, 'กลับมารับรางวัลและโจมตีศัตรู', 'Return to claim rewards and strike the enemy')
            : tx(lang, 'หมดเวลาพักแล้ว พร้อมลุยต่อ', 'Break over! Ready for your next round'),
          newEndAt
        );
      }
      setState((prev) => ({
        ...prev,
        activeTimer: prev.activeTimer ? { ...prev.activeTimer, paused: false, endAtMs: newEndAt } : null,
      }));
    }
    void triggerHaptic('light');
  };

  const handleAbandon = () => {
    setConfirmState({
      open: true,
      title:
        timerMode === 'focus'
          ? tx(lang, 'ยกเลิกรอบโฟกัสนี้?', 'Abandon this focus session?')
          : tx(lang, 'ข้ามเวลาพักนี้?', 'Skip this break?'),
      body:
        timerMode === 'focus'
          ? tx(lang, 'หากหยุดก่อนครบเวลา คุณจะไม่ได้รับ XP หรือดาเมจต่อศัตรูในรอบนี้', 'Stopping early means you will not earn XP or deal enemy damage for this session.')
          : tx(lang, 'หากข้ามเวลาพัก คุณจะไม่ได้รับโบนัสฟื้นฟู Mana จากรอบพักนี้', 'Skipping this break forfeits the bonus Mana recovery.'),
      onConfirm: () => {
        audioEngine.stopAmbient();
        setAmbientPreviewing(false);
        setActiveJourneyQuest(null);
        setLatestExpeditionOutcome(null);
        setSessionExpeditionOutcomes([]);
        setSessionDistanceM(0);
        activeQuestRef.current = null;
        sessionOutcomesRef.current = [];
        sessionDistanceRef.current = 0;
        void cancelScheduledTimerNotification();
        setState((prev) => {
          const next = {
            ...prev,
            activeTimer: null,
            armedSpellSlot: 'none' as SpellSlot,
            armedSpellSlots: [] as SpellSlot[],
            armedPotionId: null,
          };
          setRemainingSeconds(getDurationForMode(next, timerMode));
          return next;
        });
        showToast(
          timerMode === 'focus' ? tx(lang, 'ยกเลิกรอบโฟกัสแล้ว', 'Focus session abandoned') : tx(lang, 'ข้ามเวลาพักแล้ว', 'Break skipped'),
          'alert-circle'
        );
      },
    });
  };

  const handleSetFocusMinutes = (mins: number) => {
    if (timerRunning) return;
    setState((prev) => {
      const next = { ...prev, focusMinutes: mins };
      if (timerMode === 'focus') setRemainingSeconds(getDurationForMode(next, 'focus'));
      return next;
    });
  };

  const handleToggleDemoMode = () => {
    if (timerRunning) return;
    setState((prev) => {
      const next = { ...prev, demoFastMode: !prev.demoFastMode };
      setRemainingSeconds(getDurationForMode(next, timerMode));
      showToast(
        next.demoFastMode
          ? tx(lang, 'เปิดโหมดทดสอบเร็ว (10 วิ = จบโฟกัส)', 'Fast Demo Mode ON (10s focus)')
          : tx(lang, 'กลับสู่เวลาโฟกัสจริง', 'Returned to real focus duration'),
        'zap'
      );
      return next;
    });
  };

  const handleSelectSpellSlot = (slot: SpellSlot) => {
    if (timerRunning) return;
    if (slot === 'none') {
      setState((prev) => ({ ...prev, armedSpellSlot: 'none', armedSpellSlots: [] }));
      void triggerHaptic('light');
      showToast(tx(lang, 'ยกเลิกการเตรียมเวทย์ทั้งหมดแล้ว', 'All spells disarmed'), 'wand-2');
      return;
    }

    const currentSlots = getArmedSpellSlots(state);
    if (currentSlots.includes(slot)) {
      const nextSlots = currentSlots.filter((s) => s !== slot);
      setState((prev) => ({
        ...prev,
        armedSpellSlots: nextSlots,
        armedSpellSlot: nextSlots[0] || 'none',
      }));
      void triggerHaptic('light');
      showToast(tx(lang, `ถอดสกิลออกจากชุดร่ายแล้ว (เหลือ ${nextSlots.length}/${MAX_ARMED_SPELLS})`, `Removed spell (${nextSlots.length}/${MAX_ARMED_SPELLS} armed)`), 'wand-2');
      return;
    }

    if (currentSlots.length >= MAX_ARMED_SPELLS) {
      showToast(
        tx(lang, `เตรียมสกิลได้สูงสุด ${MAX_ARMED_SPELLS} สกิลต่อรอบ (แตะสกิลที่เลือกไว้เพื่อถอดออก)`, `Max ${MAX_ARMED_SPELLS} spells per round (tap an armed spell to remove)`),
        'alert-circle'
      );
      return;
    }

    const rawCls = getMageClass(state.classId);
    const cls = localizeClass(rawCls, lang);
    const curRank = getClassRank(state);
    const rankChoice = state.rankSkillChoices?.[rawCls.id];
    const rankSkills = getClassRankSkills(rawCls.id, rankChoice);
    if (slot === 'ultimate' && state.level < cls.ultimateSpell.unlockLevel) {
      showToast(tx(lang, `ปลดล็อกท่าไม้ตายที่เลเวล ${cls.ultimateSpell.unlockLevel}`, `Ultimate unlocks at Lv.${cls.ultimateSpell.unlockLevel}`), 'lock');
      return;
    }
    if (slot === 'rank2' && curRank < 2) {
      showToast(tx(lang, 'ปลดล็อกเมื่อเลื่อนขั้นเป็น Rank II (Lv.10)', 'Unlocks upon Rank II Promotion (Lv.10)'), 'lock');
      return;
    }
    if (slot === 'rank3' && curRank < 3) {
      showToast(tx(lang, 'ปลดล็อกเมื่อเลื่อนขั้นเป็น Rank III (Lv.25)', 'Unlocks upon Rank III Ascension (Lv.25)'), 'lock');
      return;
    }
    if (isNeutralSpellSlot(slot) && getNeutralNodeRank(state, slot) < 1) {
      showToast(
        tx(lang, 'ปลดล็อกเวทย์มนตร์กลางนี้ในผัง Skill Tree (แท็บคลังแสง) ก่อน', 'Unlock this Neutral Magic spell in the Skill Tree (Armory tab) first'),
        'lock'
      );
      return;
    }

    const candidateSlots = [...currentSlots, slot];
    const perCastCost = getLiveCastManaCost(rawCls, slot, state.level, curRank, state.activeNeutralKeystone, rankChoice);
    const bloodPactBypass = isNeutralSpellSlot(slot) && state.activeNeutralKeystone === 'blood_pact';
    const lowManaHint =
      !bloodPactBypass && state.mana < perCastCost
        ? tx(lang, ' (มานาจะค่อย ๆ ฟื้นระหว่างเดินทาง)', ' (Mana regens during travel)')
        : '';

    setState((prev) => ({
      ...prev,
      armedSpellSlots: candidateSlots,
      armedSpellSlot: candidateSlots[0] || 'none',
    }));
    void triggerHaptic('light');
    if (slot === 'basic') showToast(tx(lang, `เพิ่ม ${cls.activeSpell.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})${lowManaHint}`, `Armed ${cls.activeSpell.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})${lowManaHint}`), 'wand-2');
    else if (slot === 'rank2') {
      const lbl = getRankActiveLabel(rankSkills.rank2Active, lang);
      showToast(tx(lang, `เพิ่ม Rank II: ${lbl.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`, `Armed Rank II: ${lbl.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`), 'sparkles');
    } else if (slot === 'ultimate') {
      showToast(tx(lang, `เพิ่มท่าไม้ตาย: ${cls.ultimateSpell.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`, `Armed Ultimate: ${cls.ultimateSpell.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`), 'flame');
    } else if (slot === 'rank3') {
      const lbl = getRankActiveLabel(rankSkills.rank3Active, lang);
      showToast(tx(lang, `เพิ่มมหาเวทย์: ${lbl.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`, `Armed Ascended: ${lbl.name} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`), 'crown');
    } else if (isNeutralSpellSlot(slot)) {
      const ns = NEUTRAL_SPELLS.find((n) => n.id === slot);
      const nsName = ns ? (lang === 'en' ? ns.enName : ns.thName) : slot;
      showToast(tx(lang, `เพิ่มเวทย์กลาง: ${nsName} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`, `Armed Neutral Magic: ${nsName} (${candidateSlots.length}/${MAX_ARMED_SPELLS})`), 'zap');
    }
  };

  const handleToggleSupportSlot = (slot: import('./types/game').NeutralSpellId) => {
    if (timerRunning) return;
    if (!isNeutralSupportSpell(slot)) return;
    if (getNeutralNodeRank(state, slot) < 1) {
      showToast(
        tx(lang, 'ปลดล็อกสกิลสนับสนุนนี้ในผังเวทย์กลางก่อน', 'Unlock this Support skill in the Neutral Magic Tree first'),
        'lock'
      );
      return;
    }
    const current = state.armedSupportSlots || [];
    const exists = current.includes(slot);
    if (exists) {
      const next = current.filter((s) => s !== slot);
      setState((prev) => ({ ...prev, armedSupportSlots: next }));
      void triggerHaptic('light');
      const ns = NEUTRAL_SPELLS.find((n) => n.id === slot);
      const nsName = ns ? (lang === 'en' ? ns.enName : ns.thName) : slot;
      showToast(tx(lang, `ถอดสกิลสนับสนุน: ${nsName}`, `Removed Support: ${nsName}`), 'shield');
      return;
    }
    if (current.length >= MAX_SUPPORT_SPELLS) {
      showToast(
        tx(lang, `ใส่สกิลสนับสนุนอัตโนมัติได้สูงสุด ${MAX_SUPPORT_SPELLS} ช่อง (แตะอันเดิมเพื่อถอดก่อน)`, `Max ${MAX_SUPPORT_SPELLS} Auto-Support slots (tap one to remove first)`),
        'alert-circle'
      );
      return;
    }
    const next = [...current, slot];
    setState((prev) => ({ ...prev, armedSupportSlots: next }));
    void triggerHaptic('light');
    const ns = NEUTRAL_SPELLS.find((n) => n.id === slot);
    const nsName = ns ? (lang === 'en' ? ns.enName : ns.thName) : slot;
    showToast(
      tx(lang, `ติดตั้งสกิลสนับสนุน: ${nsName} (${next.length}/${MAX_SUPPORT_SPELLS})`, `Armed Auto-Support: ${nsName} (${next.length}/${MAX_SUPPORT_SPELLS})`),
      'shield'
    );
  };

  const handleCycleSpellGambit = (slot: SpellSlot) => {
    if (timerRunning || slot === 'none') return;
    const curRule = state.spellGambits?.[slot] || 'smart';
    const nextRule = getNextGambitRule(curRule);
    setState((prev) => ({
      ...prev,
      spellGambits: { ...(prev.spellGambits || {}), [slot]: nextRule },
    }));
    void triggerHaptic('light');
    const opt = getGambitOption(nextRule);
    showToast(
      tx(lang, `ตั้งเงื่อนไขร่าย: ${opt.emoji} ${opt.thLabel}`, `Gambit Trigger: ${opt.emoji} ${opt.enLabel}`),
      'sparkles'
    );
  };

  const handleToggleArmPotion = (id: PotionId) => {
    if (timerRunning) return;
    if ((state.potions[id] || 0) <= 0) return;
    const pot = POTIONS.find((p) => p.id === id);
    const nextId = state.armedPotionId === id ? null : id;
    setState((prev) => ({ ...prev, armedPotionId: nextId }));
    void triggerHaptic('light');
    if (pot) {
      const potName = localizePotion(pot, lang).name;
      showToast(
        nextId
          ? tx(lang, `เตรียมใช้ ${potName} ในรอบนี้`, `Equipped ${potName} for this round`)
          : tx(lang, `เก็บ ${potName} กลับกระเป๋า`, `Returned ${potName} to pouch`),
        'flask-conical'
      );
    }
  };

  const handleDrinkInstantPotion = (id: PotionId) => {
    if ((state.potions[id] || 0) <= 0) return;
    if (id === 'mana_wellspring' || id === 'immortal_mana_nectar' || id === 'mana_crystal_surge') {
      if (state.mana >= state.maxMana) {
        showToast(tx(lang, 'Mana เต็มอยู่แล้ว!', 'Mana is already full!'), 'droplets');
        return;
      }
      audioEngine.playPotion();
      void triggerHaptic('medium');
      const isFull = id === 'mana_crystal_surge';
      const restoreAmt = id === 'immortal_mana_nectar' ? 75 : 50;
      setState((prev) => ({
        ...prev,
        mana: isFull ? prev.maxMana : Math.min(prev.maxMana, prev.mana + restoreAmt),
        potions: { ...prev.potions, [id]: Math.max(0, (prev.potions[id] || 0) - 1) },
      }));
      showToast(
        isFull
          ? tx(lang, 'ใช้ผลึกมานา ฟื้นฟู Mana เต็ม 100% แล้ว!', 'Used Astral Mana Crystal (100% Full MP)!')
          : id === 'immortal_mana_nectar'
            ? tx(lang, 'ดื่มน้ำทิพย์มานาอมตะ +75 MP!', 'Drank Immortal Mana Nectar (+75 MP)!')
            : tx(lang, 'ดื่มน้ำทิพย์ฟื้นมานา +50 MP!', 'Drank Mana Wellspring (+50 MP)!'),
        isFull ? 'gem' : 'droplets'
      );
    }
  };

  const handleClaimQuest = (questId: string) => {
    const q = DAILY_QUESTS_DEF.find((x) => x.id === questId);
    if (!q || state.claimedQuests[questId]) return;
    const cls = getMageClass(state.classId);
    const shardGain = cls.id === 'runesmith' ? Math.round(q.shards * 1.4) : q.shards;

    setState((prev) => {
      const next = {
        ...prev,
        claimedQuests: { ...prev.claimedQuests, [questId]: true },
        shards: prev.shards + shardGain,
        ownedItems: [...prev.ownedItems],
      };
      applyXpAndLevelUp(next, q.xp);
      return next;
    });
    audioEngine.playChime();
    void triggerHaptic('success');
    showToast(tx(lang, `รับรางวัล +${q.xp} XP และ +${shardGain} Shards!`, `Claimed +${q.xp} XP & +${shardGain} Shards!`), 'award');
  };

  const handleEnhanceItem = (item: ArmoryItem) => {
    const curPlus = state.itemEnhancements?.[item.id] || 0;
    if (curPlus >= MAX_ENHANCEMENT_LEVEL) return;
    const forgeDiscount = getVillageBonuses(state.villageLevels).forgeDiscount;
    const cost = getEnhanceCost(curPlus, forgeDiscount);
    if (state.shards < cost.shards || (state.runeStones || 0) < cost.runeStones) return;

    const nextPlus = curPlus + 1;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - cost.shards,
      runeStones: Math.max(0, (prev.runeStones || 0) - cost.runeStones),
      itemEnhancements: { ...(prev.itemEnhancements || {}), [item.id]: nextPlus },
    }));
    audioEngine.playSpellCast();
    void triggerHaptic(nextPlus >= 5 ? 'success' : 'medium');
    showToast(
      tx(lang, `⚒️ ตีบวก ${localizeArmoryItem(item, lang).name} เป็น +${nextPlus} สำเร็จ!`, `⚒️ Enhanced ${localizeArmoryItem(item, lang).name} to +${nextPlus}!`),
      'sparkles'
    );
  };

  const handleUnlockOrEquipPet = (petId: PetId) => {
    const pet = PETS_CATALOG.find((p) => p.id === petId);
    if (!pet) return;
    const owned = state.ownedPets || ['arcane_owl'];
    if (owned.includes(petId)) {
      setState((prev) => ({ ...prev, activePetId: petId }));
      audioEngine.playChime();
      void triggerHaptic('light');
      showToast(
        tx(lang, `🐾 พา ${pet.thName} ออกเดินทางคู่ใจแล้ว!`, `🐾 ${pet.enName} is now accompanying you!`),
        'heart'
      );
      return;
    }
    if (state.shards < pet.cost) return;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - pet.cost,
      ownedPets: [...(prev.ownedPets || ['arcane_owl']), petId],
      activePetId: petId,
    }));
    audioEngine.playLevelUp();
    void triggerHaptic('success');
    showToast(
      tx(lang, `🐾 ฟักสัตว์เลี้ยงใหม่: ${pet.thName} สำเร็จ!`, `🐾 Unlocked New Familiar: ${pet.enName}!`),
      'sparkles'
    );
  };

  const handleUpgradeVillage = (buildingId: VillageBuildingId) => {
    const def = VILLAGE_BUILDINGS.find((b) => b.id === buildingId);
    if (!def) return;
    const curLv = state.villageLevels?.[buildingId] || 0;
    if (curLv >= def.maxLevel) return;
    const cost = getVillageUpgradeCost(def, curLv);
    if (state.shards < cost) return;

    const nextLv = curLv + 1;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - cost,
      villageLevels: { ...(prev.villageLevels || { inn: 1, library: 0, forge: 0, garden: 0 }), [buildingId]: nextLv },
    }));
    audioEngine.playLevelUp();
    void triggerHaptic('success');
    showToast(
      tx(lang, `🏡 อัปเกรด ${def.thName} เป็น Lv.${nextLv} แล้ว!`, `🏡 Upgraded ${def.enName} to Lv.${nextLv}!`),
      'home'
    );
  };

  const handleClaimGardenPotions = () => {
    const gardenLv = state.villageLevels?.garden || 0;
    const today = getTodayStr();
    if (gardenLv < 1 || state.lastGardenClaimDate === today) return;
    const count = Math.min(3, 1 + Math.floor(gardenLv / 2));
    const pool: PotionId[] = ['elixir_xp', 'draught_dmg', 'gilded_tincture', 'mana_wellspring', 'lucky_wayfarer_brew'];
    const gained: PotionId[] = [];
    for (let i = 0; i < count; i++) {
      gained.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    setState((prev) => {
      const nextPotions = { ...prev.potions };
      for (const pid of gained) nextPotions[pid] = (nextPotions[pid] || 0) + 1;
      return { ...prev, potions: nextPotions, lastGardenClaimDate: today };
    });
    audioEngine.playPotion();
    void triggerHaptic('success');
    showToast(
      tx(lang, `🧪 เก็บโพชั่นฟรีจากสวนสมุนไพร +${count} ขวด!`, `🧪 Harvested +${count} free potions from Herb Garden!`),
      'flask-conical'
    );
  };

  const handleArmDailyDungeon = (tier: DailyDungeonTier) => {
    const dd = getTodayDailyDungeon();
    setState((prev) => ({ ...prev, armedDailyDungeonTier: tier }));
    audioEngine.playSpellCast();
    void triggerHaptic('medium');
    showToast(
      tx(lang, `🏰 เตรียมลง ${dd.thName} (${tier.toUpperCase()})! เริ่มโฟกัสได้เลย`, `🏰 Armed ${dd.enName} (${tier.toUpperCase()})! Start focusing!`),
      'swords'
    );
    navigateToTab('focus');
  };

  const handleCancelDailyDungeon = () => {
    setState((prev) => ({ ...prev, armedDailyDungeonTier: null }));
    showToast(tx(lang, 'ยกเลิกโหมด Daily Dungeon แล้ว', 'Canceled armed Daily Dungeon'), 'x');
  };

  const handleClaimAchievement = (achId: string) => {
    const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === achId);
    if (!ach || (state.claimedAchievements || []).includes(achId)) return;
    if (ach.getProgress(state) < ach.target) return;
    setState((prev) => ({
      ...prev,
      shards: prev.shards + ach.rewardShards,
      runeStones: (prev.runeStones || 0) + ach.rewardRuneStones,
      claimedAchievements: [...(prev.claimedAchievements || []), achId],
      equippedTitleId: prev.equippedTitleId || achId,
    }));
    audioEngine.playLevelUp();
    void triggerHaptic('success');
    showToast(
      tx(
        lang,
        `🏆 ปลดล็อกฉายา「${ach.thBadgeTitle}」+${ach.rewardShards}✦ +${ach.rewardRuneStones}🪨!`,
        `🏆 Unlocked Title「${ach.enBadgeTitle}」+${ach.rewardShards}✦ +${ach.rewardRuneStones}🪨!`
      ),
      'award'
    );
  };

  const handleEquipTitle = (achId: string | null) => {
    setState((prev) => ({ ...prev, equippedTitleId: achId }));
    void triggerHaptic('light');
    if (!achId) {
      showToast(tx(lang, 'ถอดฉายาออกแล้ว', 'Unequipped title'), 'check');
      return;
    }
    const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === achId);
    if (ach) {
      showToast(
        tx(lang, `🏆 สวมใส่ฉายา「${ach.thBadgeTitle}」แล้ว!`, `🏆 Equipped Title「${ach.enBadgeTitle}」!`),
        'crown'
      );
    }
  };

  const handleEquipItem = (item: ArmoryItem) => {
    setState((prev) => {
      const next: GameState = {
        ...prev,
        equippedSlots: { ...prev.equippedSlots, [item.slot]: item.id },
      };
      const newMaxMana = getEffectiveMaxMana(next);
      const manaDiff = Math.max(0, newMaxMana - prev.maxMana);
      return {
        ...next,
        maxMana: newMaxMana,
        mana: Math.min(newMaxMana, prev.mana + manaDiff),
      };
    });
    void triggerHaptic('light');
    const name = localizeArmoryItem(item, lang).name;
    showToast(tx(lang, `สวมใส่ ${name} แล้ว`, `Equipped ${name}`), 'shield');
  };

  const handleBuyItem = (item: ArmoryItem) => {
    if (!item.cost || state.ownedItems.includes(item.id)) return;
    if (item.unlockType === 'level' && state.level < Number(item.unlockValue || 1)) {
      showToast(
        tx(lang, `ปลดล็อกให้ซื้อได้เมื่อถึงเลเวล ${item.unlockValue}`, `Unlocks for purchase at Lv.${item.unlockValue}`),
        'lock'
      );
      return;
    }
    if (state.shards < item.cost) return;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - (item.cost || 0),
      ownedItems: [...prev.ownedItems, item.id],
      equippedSlots: { ...prev.equippedSlots, [item.slot]: item.id },
    }));
    audioEngine.playChime();
    void triggerHaptic('success');
    const name = localizeArmoryItem(item, lang).name;
    showToast(tx(lang, `ปลดล็อกและสวมใส่ ${name} แล้ว!`, `Unlocked & equipped ${name}!`), 'sparkles');
  };

  const handleBuyPotion = (id: PotionId) => {
    const pot = POTIONS.find((p) => p.id === id);
    if (!pot || state.shards < pot.cost) return;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - pot.cost,
      potions: { ...prev.potions, [id]: (prev.potions[id] || 0) + 1 },
    }));
    audioEngine.playPotion();
    void triggerHaptic('light');
    const potName = localizePotion(pot, lang).name;
    showToast(tx(lang, `ซื้อ ${potName} +1 ขวดแล้ว`, `Bought ${potName} x1`), 'flask-conical');
  };

  const handleUpgradeTalent = (id: TalentId) => {
    const def = TALENTS.find((t) => t.id === id);
    if (!def || state.skillPoints <= 0) return;
    if (!isTalentUnlocked(def, state)) {
      showToast(tx(lang, 'ต้องอัปเกรดสกิลขั้นก่อนหน้าในสายนี้ก่อน', 'Unlock the parent skill in this branch first'), 'lock');
      return;
    }
    const curRank = state.talents[id] || 0;
    if (curRank >= def.maxRank) return;

    setState((prev) => {
      const nextTalents = { ...prev.talents, [id]: curRank + 1 };
      const nextArcKs =
        def.branch === 'apex' && !prev.activeArcaneKeystone
          ? (id as import('./types/game').ArcaneKeystoneId)
          : prev.activeArcaneKeystone || null;
      const next: GameState = {
        ...prev,
        skillPoints: prev.skillPoints - 1,
        talents: nextTalents,
        activeArcaneKeystone: nextArcKs,
      };
      next.maxMana = getEffectiveMaxMana(next);
      if (id === 'mana_reservoir') next.mana = Math.min(next.maxMana, next.mana + 15);
      return next;
    });
    audioEngine.playLevelUp();
    void triggerHaptic('medium');
    const talName = localizeTalent(def, lang).name;
    showToast(tx(lang, `อัปเกรด ${talName} เป็น Lv.${curRank + 1}!`, `Upgraded ${talName} to Lv.${curRank + 1}!`), 'sparkles');
  };

  const handleToggleArcaneKeystone = (keystoneId: import('./types/game').ArcaneKeystoneId) => {
    if (timerRunning) {
      showToast(tx(lang, 'สลับคีย์สโตนได้เฉพาะตอนไม่ได้ต่อสู้/จับเวลา', 'Keystones can only be toggled outside combat'), 'lock');
      return;
    }
    if ((state.talents[keystoneId] || 0) < 1) return;
    const nextKs = state.activeArcaneKeystone === keystoneId ? null : keystoneId;
    setState((prev) => ({
      ...prev,
      activeArcaneKeystone: nextKs,
    }));
    audioEngine.playPotion();
    void triggerHaptic('light');
    const def = TALENTS.find((t) => t.id === keystoneId);
    const nm = def ? localizeTalent(def, lang).name : keystoneId;
    showToast(
      nextKs
        ? tx(lang, `เปิดใช้งานคีย์สโตนอาร์เคน: ${nm}`, `Activated Arcane Keystone: ${nm}`)
        : tx(lang, `ปิดใช้งานคีย์สโตนอาร์เคน: ${nm}`, `Deactivated Arcane Keystone: ${nm}`),
      'crown'
    );
  };

  const handleSelectArcaneSpec = (
    fork: 'tempo' | 'goal',
    specId: 'sprint_caster' | 'deep_focus' | 'recall_scholar' | 'boss_executioner'
  ) => {
    if (timerRunning) {
      showToast(tx(lang, 'สลับสายเฉพาะทางได้เฉพาะตอนไม่ได้จับเวลา', 'Specializations can only be switched outside combat'), 'lock');
      return;
    }
    const arcaneSpent = getTotalSpentSkillPoints(state) - getNeutralTreeSpentPoints(state);
    const reqSp = fork === 'tempo' ? 5 : 10;
    if (!state.demoFastMode && arcaneSpent < reqSp) {
      showToast(tx(lang, `ต้องใช้แต้มอาร์เคนอย่างน้อย ${reqSp} SP`, `Requires ${reqSp}+ Arcane SP`), 'lock');
      return;
    }
    setState((prev) => {
      if (fork === 'tempo') {
        const val = specId as 'sprint_caster' | 'deep_focus';
        return { ...prev, arcaneTempoSpec: prev.arcaneTempoSpec === val ? null : val };
      }
      const val = specId as 'recall_scholar' | 'boss_executioner';
      return { ...prev, arcaneGoalSpec: prev.arcaneGoalSpec === val ? null : val };
    });
    audioEngine.playPotion();
    void triggerHaptic('light');
  };

  const handleResetTalents = () => {
    const spent = getTotalSpentSkillPoints(state);
    if (spent <= 0) return;
    setState((prev) => {
      const refund = getTotalSpentSkillPoints(prev);
      const resetTalents = { ...prev.talents };
      (Object.keys(resetTalents) as TalentId[]).forEach((k) => {
        resetTalents[k] = 0;
      });
      const nextArmed = getArmedSpellSlots(prev).filter((s) => !isNeutralSpellSlot(s));
      const next: GameState = {
        ...prev,
        skillPoints: prev.skillPoints + refund,
        talents: resetTalents,
        neutralTreeRanks: {},
        activeNeutralKeystone: null,
        activeArcaneKeystone: null,
        armedSupportSlots: [],
        armedSpellSlots: nextArmed,
        armedSpellSlot: nextArmed[0] || 'none',
      };
      next.maxMana = getEffectiveMaxMana(next);
      next.mana = Math.min(next.maxMana, next.mana);
      return next;
    });
    audioEngine.playPotion();
    void triggerHaptic('light');
    showToast(
      tx(lang, `รีเซ็ตสกิลทรีสำเร็จ! คืน +${spent} SP ฟรี`, `Skill Tree reset! Refunded +${spent} SP`),
      'rotate-ccw'
    );
  };

  const handleUpgradeNeutralNode = (nodeId: string) => {
    const def = NEUTRAL_NODE_MAP[nodeId];
    if (!def || state.skillPoints <= 0) return;
    if (!isNeutralNodeUnlocked(def, state)) {
      showToast(
        tx(lang, 'ยังไม่ผ่านเงื่อนไขปลดล็อกโหนดนี้ในผังเวทย์กลาง', 'Prerequisites not met for this Neutral Magic node'),
        'lock'
      );
      return;
    }
    const curRank = getNeutralNodeRank(state, nodeId);
    if (curRank >= def.maxRank) return;

    setState((prev) => {
      const nextRanks = { ...(prev.neutralTreeRanks || {}), [nodeId]: curRank + 1 };
      const nextKeystone =
        def.type === 'keystone' && !prev.activeNeutralKeystone
          ? (nodeId as GameState['activeNeutralKeystone'])
          : prev.activeNeutralKeystone || null;
      const next: GameState = {
        ...prev,
        skillPoints: prev.skillPoints - 1,
        neutralTreeRanks: nextRanks,
        activeNeutralKeystone: nextKeystone,
      };
      next.maxMana = getEffectiveMaxMana(next);
      if (nodeId === 'aether_spark') next.mana = Math.min(next.maxMana, next.mana + 10);
      return next;
    });
    audioEngine.playLevelUp();
    void triggerHaptic('medium');
    const nm = lang === 'en' ? def.enName : def.thName;
    showToast(
      tx(lang, `ปลดล็อก/อัปเกรด ${nm} (Lv.${curRank + 1}/${def.maxRank})!`, `Upgraded ${nm} (Lv.${curRank + 1}/${def.maxRank})!`),
      'sparkles'
    );
  };

  const handleToggleNeutralKeystone = (keystoneId: 'overload' | 'blood_pact' | 'polymath') => {
    if (timerRunning) {
      showToast(tx(lang, 'สลับคีย์สโตนได้เฉพาะตอนไม่ได้ต่อสู้/จับเวลา', 'Keystones can only be toggled outside combat'), 'lock');
      return;
    }
    if (getNeutralNodeRank(state, keystoneId) < 1) return;
    const nextKs = state.activeNeutralKeystone === keystoneId ? null : keystoneId;
    setState((prev) => ({
      ...prev,
      activeNeutralKeystone: nextKs,
    }));
    audioEngine.playPotion();
    void triggerHaptic('light');
    const def = NEUTRAL_NODE_MAP[keystoneId];
    const nm = def ? (lang === 'en' ? def.enName : def.thName) : keystoneId;
    showToast(
      nextKs
        ? tx(lang, `เปิดใช้งานคีย์สโตน: ${nm}`, `Activated Keystone: ${nm}`)
        : tx(lang, `ปิดใช้งานคีย์สโตน: ${nm}`, `Deactivated Keystone: ${nm}`),
      'crown'
    );
  };

  const handleResetNeutralTree = () => {
    const spent = getNeutralTreeSpentPoints(state);
    if (spent <= 0) return;
    const respecCost = state.demoFastMode ? 0 : 25;
    if (state.shards < respecCost) {
      showToast(
        tx(lang, `ต้องใช้ ${respecCost} Shards เพื่อรีเซ็ตผังเวทย์กลาง`, `Need ${respecCost} Shards to respec Neutral Tree`),
        'alert-circle'
      );
      return;
    }
    setState((prev) => {
      const refund = getNeutralTreeSpentPoints(prev);
      const nextArmed = getArmedSpellSlots(prev).filter((s) => !isNeutralSpellSlot(s));
      const next: GameState = {
        ...prev,
        shards: Math.max(0, prev.shards - respecCost),
        skillPoints: prev.skillPoints + refund,
        neutralTreeRanks: {},
        activeNeutralKeystone: null,
        armedSupportSlots: [],
        armedSpellSlots: nextArmed,
        armedSpellSlot: nextArmed[0] || 'none',
      };
      next.maxMana = getEffectiveMaxMana(next);
      next.mana = Math.min(next.maxMana, next.mana);
      return next;
    });
    audioEngine.playPotion();
    void triggerHaptic('light');
    showToast(
      respecCost === 0
        ? tx(lang, `รีเซ็ตผังเวทย์กลางฟรี (โหมดทดสอบ)! คืน +${spent} SP`, `Neutral Tree respec free (Test Mode)! +${spent} SP`)
        : tx(lang, `รีเซ็ตผังเวทย์กลางสำเร็จ (-${respecCost}✦)! คืน +${spent} SP`, `Neutral Tree respec (-${respecCost}✦)! Refunded +${spent} SP`),
      'rotate-ccw'
    );
  };

  const handleAddTask = (title: string, categoryId: FocusCategoryId, targetPomodoros: number) => {
    const id = `task_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      tasks: [
        { id, title, categoryId, targetPomodoros, completedPomodoros: 0, done: false, createdAt: getTodayStr() },
        ...prev.tasks,
      ],
      activeTaskId: id,
    }));
    showToast(tx(lang, 'เพิ่มภารกิจงานแล้ว', 'Quest task added'), 'list-todo');
  };

  const handleToggleTaskDone = (taskId: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nowDone = !target.done;
      const nextTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, done: nowDone } : t));
      const nextActiveId =
        prev.activeTaskId === taskId && nowDone ? nextTasks.find((t) => !t.done)?.id || null : prev.activeTaskId;
      return { ...prev, tasks: nextTasks, activeTaskId: nextActiveId };
    });
    void triggerHaptic('light');
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      activeTaskId: prev.activeTaskId === taskId ? null : prev.activeTaskId,
    }));
  };

  const handleExportSave = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grimoire-veil-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(tx(lang, 'ดาวน์โหลดไฟล์สำรองเซฟเรียบร้อย', 'Backup JSON downloaded'), 'download');
  };

  const handleImportSave = (jsonText: string) => {
    const parsed = parseImportedSave(jsonText);
    if (!parsed) {
      showToast(tx(lang, 'ไฟล์เซฟไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', 'Invalid backup file. Please try again.'), 'alert-circle');
      return;
    }
    audioEngine.stopAmbient();
    setAmbientPreviewing(false);
    setState({ ...parsed, activeTimer: null });
    setTimerMode('focus');
    setRemainingSeconds(getDurationForMode(parsed, 'focus'));
    showToast(tx(parsed.language || lang, 'กู้คืนข้อมูลจอมเวทย์สำเร็จ!', 'Mage save restored successfully!'), 'check-circle-2');
  };

  const handleResetProgress = () => {
    setConfirmState({
      open: true,
      title: tx(lang, 'รีเซ็ตความคืบหน้าทั้งหมด?', 'Reset all progress?'),
      body: tx(
        lang,
        'เลเวล, XP, มอนสเตอร์/บอสที่พิชิต, วัตถุเวทย์ และสถิติทั้งหมดจะถูกล้างเพื่อเริ่มต้นใหม่',
        'Levels, XP, defeated bosses, armory items, and all focus stats will be cleared to start fresh.'
      ),
      onConfirm: () => {
        audioEngine.stopAmbient();
        setAmbientPreviewing(false);
        void releaseWakeLock();
        void cancelScheduledTimerNotification();
        const fresh = { ...createInitialState(), language: stateRef.current.language };
        setState(fresh);
        setTimerMode('focus');
        setRemainingSeconds(getDurationForMode(fresh, 'focus'));
        tabHistoryRef.current = [];
        setActiveTab('home');
        setClassModalAllowClose(false);
        setClassModalOpen(true);
      },
    });
  };

  const handleToggleBgm = () => {
    const nextEnabled = !state.bgmEnabled;
    const track = state.bgmTrack === 'off' ? 'sanctum' : state.bgmTrack;
    setState((prev) => ({ ...prev, bgmEnabled: nextEnabled, bgmTrack: track }));
    if (nextEnabled) {
      audioEngine.startBgm(track);
      showToast(tx(lang, 'เปิดเพลงประกอบ RPG คลอเบาๆ แล้ว', 'Background music turned ON'), 'music');
    } else {
      audioEngine.stopBgm();
      showToast(tx(lang, 'ปิดเพลงประกอบ RPG แล้ว', 'Background music turned OFF'), 'volume-x');
    }
    void triggerHaptic('light');
  };

  const handleSelectBgmTrack = (track: BgmTrackId) => {
    const enabled = track !== 'off';
    setState((prev) => ({ ...prev, bgmTrack: track, bgmEnabled: enabled }));
    if (enabled) {
      audioEngine.startBgm(track);
      const customInfo = customTracks.find((t) => t.id === track);
      if (customInfo) {
        showToast(tx(lang, `กำลังเล่น: ${customInfo.name}`, `Now Playing: ${customInfo.name}`), 'music');
      } else {
        const rawInfo = BGM_TRACKS.find((t) => t.id === track);
        if (rawInfo) {
          const info = localizeBgm(rawInfo, lang);
          showToast(tx(lang, `กำลังเล่น: ${info.label}`, `Now Playing: ${info.label}`), 'music');
        }
      }
    } else {
      audioEngine.stopBgm();
    }
    void triggerHaptic('light');
  };

  const handleChangeBgmPlayMode = (mode: BgmPlayMode) => {
    setState((prev) => ({ ...prev, bgmPlayMode: mode }));
    audioEngine.setBgmLoopSingle(mode === 'single');
    const modeLabel =
      mode === 'shuffle'
        ? tx(lang, 'โหมด BGM: สุ่มเพลง (Shuffle)', 'BGM Mode: Shuffle')
        : mode === 'sequential'
          ? tx(lang, 'โหมด BGM: ไล่ตามเพลง (เรียงลำดับ)', 'BGM Mode: Play In Order')
          : tx(lang, 'โหมด BGM: วนเพลงเดียว (Repeat 1)', 'BGM Mode: Repeat Single Track');
    showToast(modeLabel, mode === 'shuffle' ? 'shuffle' : mode === 'sequential' ? 'list-music' : 'repeat-1');
    void triggerHaptic('light');
  };

  const handleToggleAmbientEnabled = () => {
    const nextEnabled = !state.ambientEnabled;
    const sound = state.ambientSound === 'off' ? 'campfire' : state.ambientSound;
    setState((prev) => ({ ...prev, ambientEnabled: nextEnabled, ambientSound: sound }));
    if (!nextEnabled) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      showToast(tx(lang, 'ปิดเสียงบรรยากาศโหมดโฟกัสแล้ว', 'Focus ambient sound OFF'), 'volume-x');
    } else {
      if (timerRunning && !timerPaused && timerMode === 'focus') {
        audioEngine.startAmbient(sound);
      }
      showToast(tx(lang, 'เปิดเสียงบรรยากาศโหมดโฟกัสแล้ว', 'Focus ambient sound ON'), 'headphones');
    }
    void triggerHaptic('light');
  };

  const handleSelectAmbient = (sound: AmbientSoundId) => {
    const enabled = sound !== 'off';
    setState((prev) => ({ ...prev, ambientSound: sound, ambientEnabled: enabled }));
    if (!enabled) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
    } else if ((timerRunning && !timerPaused && timerMode === 'focus') || ambientPreviewing) {
      audioEngine.startAmbient(sound);
    }
    void triggerHaptic('light');
  };

  const handleToggleAmbientPreview = () => {
    if (timerRunning) return;
    if (ambientPreviewing) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
    } else {
      const sound = state.ambientSound === 'off' ? 'campfire' : state.ambientSound;
      if (!state.ambientEnabled || state.ambientSound === 'off') {
        setState((prev) => ({ ...prev, ambientEnabled: true, ambientSound: sound }));
      }
      audioEngine.startAmbient(sound);
      setAmbientPreviewing(true);
    }
    void triggerHaptic('light');
  };

  const handleAddCustomAudio = async (kind: CustomAudioKind, files: FileList) => {
    const res = await customAudioStore.addFiles(kind, files);
    if (res.added.length > 0) {
      const first = res.added[0];
      if (kind === 'bgm') {
        showToast(
          tx(
            lang,
            res.added.length === 1
              ? `เพิ่มเพลง BGM "${first.name}" เรียบร้อย`
              : `เพิ่มเพลง BGM ส่วนตัว ${res.added.length} ไฟล์เรียบร้อย`,
            res.added.length === 1
              ? `Added custom BGM "${first.name}"`
              : `Added ${res.added.length} custom BGM tracks`
          ),
          'music'
        );
      } else {
        showToast(
          tx(
            lang,
            res.added.length === 1
              ? `เพิ่ม White Noise "${first.name}" เรียบร้อย`
              : `เพิ่มเสียง White Noise ส่วนตัว ${res.added.length} ไฟล์เรียบร้อย`,
            res.added.length === 1
              ? `Added custom White Noise "${first.name}"`
              : `Added ${res.added.length} custom White Noise tracks`
          ),
          'headphones'
        );
      }
      void triggerHaptic('success');
    } else if (res.rejected.length > 0) {
      const firstErr = res.rejected[0];
      const msg =
        firstErr.reason === 'too_large'
          ? tx(lang, 'ไฟล์มีขนาดใหญ่เกิน 40 MB', 'File exceeds the 40 MB limit')
          : firstErr.reason === 'invalid_type'
            ? tx(lang, 'รองรับเฉพาะไฟล์เสียง (.mp3, .m4a, .wav, .ogg)', 'Please select audio files (.mp3, .m4a, .wav, .ogg)')
            : tx(lang, 'ไม่สามารถบันทึกไฟล์ลงพื้นที่เครื่องได้', 'Could not save audio file to device storage');
      showToast(msg, 'alert-circle');
    }
  };

  const handleRenameCustomAudio = async (id: string, name: string) => {
    const ok = await customAudioStore.renameTrack(id, name);
    if (ok) {
      showToast(tx(lang, 'เปลี่ยนชื่อไฟล์เสียงแล้ว', 'Track renamed'), 'check');
    }
  };

  const handleDeleteCustomAudio = async (track: CustomAudioTrack) => {
    if (track.kind === 'bgm' && state.bgmTrack === track.id) {
      audioEngine.stopBgm();
      setState((prev) => ({ ...prev, bgmTrack: 'sanctum', bgmEnabled: false }));
    }
    if (track.kind === 'ambient' && state.ambientSound === track.id) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      setState((prev) => ({ ...prev, ambientSound: 'campfire' }));
    }
    await customAudioStore.deleteTrack(track.id);
    showToast(tx(lang, `ลบ "${track.name}" แล้ว`, `Deleted "${track.name}"`), 'trash');
    void triggerHaptic('light');
  };

  const handlePlayCustomAudio = (track: CustomAudioTrack) => {
    if (track.kind === 'bgm') {
      const bgmId = track.id as BgmTrackId;
      if (state.bgmEnabled && state.bgmTrack === bgmId) {
        handleToggleBgm();
      } else {
        handleSelectBgmTrack(bgmId);
      }
      return;
    }

    const ambId = track.id as AmbientSoundId;
    if (!timerRunning && ambientPreviewing && state.ambientSound === ambId) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      showToast(tx(lang, `หยุดลองฟัง: ${track.name}`, `Stopped preview: ${track.name}`), 'volume-x');
      void triggerHaptic('light');
      return;
    }
    setState((prev) => ({ ...prev, ambientSound: ambId, ambientEnabled: true }));
    audioEngine.startAmbient(ambId);
    if (!timerRunning) {
      setAmbientPreviewing(true);
    }
    showToast(tx(lang, `กำลังเล่น White Noise: ${track.name}`, `Playing White Noise: ${track.name}`), 'headphones');
    void triggerHaptic('light');
  };

  const handleSelectAdventureMode = (
    mode: AdventureMode,
    raidBossId?: RaidBossId,
    jumpToFocus = false
  ) => {
    if (timerRunning) {
      showToast(
        tx(lang, 'กรุณาจบรอบโฟกัสก่อนเปลี่ยนโหมดการต่อสู้', 'Finish your active focus session before switching battle modes'),
        'clock'
      );
      return;
    }
    setState((prev) => ({
      ...prev,
      adventureMode: mode,
      armedDailyDungeonTier: null,
      activeRaidBossId: raidBossId || prev.activeRaidBossId || 'raid_abyssal_kraken',
      selectedChapterId: mode === 'endless' ? 99 : prev.selectedChapterId === 99 ? 1 : prev.selectedChapterId,
    }));
    if (mode === 'raid') {
      const def = getRaidBossDef(raidBossId || state.activeRaidBossId || 'raid_abyssal_kraken');
      showToast(
        tx(lang, `🔥 เข้าสู่สมรภูมิเรด: ${def.thName}!`, `🔥 Entering World Raid: ${def.name}!`),
        'flame'
      );
    } else if (mode === 'endless') {
      showToast(
        tx(lang, `∞ เข้าสู่หอคอยอนันต์ ชั้น ${state.endlessFloor || 1}!`, `∞ Entering Endless Tower Floor ${state.endlessFloor || 1}!`),
        'infinity'
      );
    } else {
      showToast(tx(lang, '🗺️ กลับสู่โหมดเนื้อเรื่องหลักแล้ว', '🗺️ Switched back to Main Campaign'), 'compass');
    }
    void triggerHaptic('light');
    if (jumpToFocus) {
      navigateToTab('focus');
    }
  };

  const handlePromoteClass = () => {
    const info = getClassDisplayInfo(state);
    if (!info.canEvolve || !info.nextEvo) {
      if (info.nextEvo) {
        showToast(
          tx(lang, `ต้องการเลเวล ${info.nextEvo.unlockLevel} เพื่อเลื่อนขั้นเป็น ${info.nextEvo.name}`, `Reach Lv.${info.nextEvo.unlockLevel} to promote to ${info.nextEvo.enName}`),
          'lock'
        );
      } else {
        showToast(tx(lang, 'สายอาชีพนี้พัฒนาถึงขั้นสูงสุดแล้ว!', 'This class has reached its highest rank!'), 'crown');
      }
      return;
    }
    const nextEvo = info.nextEvo;
    const fromName = info.name;
    const cls = info.cls;

    setState((prev) => {
      const next: GameState = {
        ...prev,
        classRanks: {
          ...(prev.classRanks || {}),
          [prev.classId]: nextEvo.rank,
        },
        jobProgress: {
          ...prev.jobProgress,
          [prev.classId]: {
            ...(prev.jobProgress?.[prev.classId] || { jobLevel: prev.level, jobXp: 0, rank: 1, mastered: false }),
            rank: nextEvo.rank,
            mastered: nextEvo.rank === 3 || Boolean(prev.jobProgress?.[prev.classId]?.mastered),
          },
        },
      };
      next.maxMana = getEffectiveMaxMana(next);
      next.mana = Math.min(next.maxMana, next.mana + 30);
      return next;
    });

    audioEngine.playLevelUp();
    void triggerHaptic('success');
    setEvolutionPopup({ cls, fromName, evolution: nextEvo });
  };

  const handleEventPropPassed = useCallback((prop: TravelPropKind) => {
    setState((prev) => {
      const existing = prev.recentEventProps || [];
      const nextProps = [...existing.filter((p) => p !== prop), prop].slice(-6);
      return { ...prev, recentEventProps: nextProps };
    });
  }, []);

  const handleSwitchMainJob = useCallback(
    (classId: MageClassId, heroName?: string) => {
      setState((prev) => {
        const tried = prev.classesTried?.includes(classId)
          ? prev.classesTried
          : [...(prev.classesTried || []), classId];
        const next: GameState = {
          ...prev,
          classId,
          subClassId: prev.subClassId === classId ? null : prev.subClassId,
          partyAllyIds: (prev.partyAllyIds || []).filter((id) => id !== classId),
          classesTried: tried,
          heroName: heroName || prev.heroName,
          armedSpellSlot: 'none',
          armedSpellSlots: [],
          onboarded: true,
        };
        next.maxMana = getEffectiveMaxMana(next);
        next.mana = Math.min(next.mana, next.maxMana);
        return next;
      });
      const previewInfo = getClassDisplayInfo({ ...stateRef.current, classId });
      showToast(
        tx(lang, `เปลี่ยนอาชีพหลักเป็น ${previewInfo.name} แล้ว!`, `Switched Main Job to ${previewInfo.enName}!`),
        'sparkles'
      );
    },
    [lang, showToast]
  );

  const handleSetSubClass = useCallback(
    (classId: MageClassId | null) => {
      const cur = stateRef.current;
      const unlock = getPartyUnlockStatus(cur);
      if (classId !== null) {
        if (!unlock.subClassUnlocked) {
          showToast(
            tx(lang, 'ต้องมีอาชีพใดก็ได้ถึง Rank II (Job Lv.10) ก่อน', 'Reach Rank II (Job Lv.10) on any class first.'),
            'lock'
          );
          return;
        }
        if (classId === cur.classId) {
          showToast(
            tx(lang, 'ไม่สามารถใช้อาชีพเดียวกับอาชีพหลักเป็นอาชีพรองได้', 'Sub-Class must differ from Main Job.'),
            'shield'
          );
          return;
        }
        if (getClassRank(cur, classId) < 2) {
          showToast(
            tx(lang, 'อาชีพรองต้องมีระดับ Rank II (Job Lv.10) ขึ้นไป', 'Sub-Class must be Rank II (Job Lv.10) or higher.'),
            'lock'
          );
          return;
        }
      }
      setState((prev) => ({ ...prev, subClassId: classId }));
      if (classId) {
        const info = getClassDisplayInfo(cur, classId);
        showToast(tx(lang, `ตั้งอาชีพรอง: ${info.name}`, `Equipped Sub-Class: ${info.enName}`), 'sparkles');
      } else {
        showToast(tx(lang, 'ถอดอาชีพรองแล้ว', 'Unequipped Sub-Class'), 'sparkles');
      }
    },
    [lang, showToast]
  );

  const handleTogglePartyAlly = useCallback(
    (classId: MageClassId) => {
      const cur = stateRef.current;
      const unlock = getPartyUnlockStatus(cur);
      const currentAllies = cur.partyAllyIds || [];
      if (currentAllies.includes(classId)) {
        setState((prev) => ({
          ...prev,
          partyAllyIds: (prev.partyAllyIds || []).filter((id) => id !== classId),
        }));
        const info = getClassDisplayInfo(cur, classId);
        showToast(tx(lang, `นำ ${info.name} ออกจากปาร์ตี้แล้ว`, `Removed ${info.enName} from Party`), 'users');
        return;
      }
      if (classId === cur.classId) {
        showToast(tx(lang, 'อาชีพหลักอยู่ในทีมอยู่แล้ว', 'Main Job is already leading the party.'), 'shield');
        return;
      }
      if (unlock.maxPartyAllies <= 0) {
        showToast(
          tx(lang, 'ปลดล็อกช่องปาร์ตี้เมื่อผ่านบทที่ 3 หรือมี 2 อาชีพ Rank II', 'Unlock Ally Slot 1 by clearing Ch.3 or reaching Rank II on 2 jobs.'),
          'lock'
        );
        return;
      }
      const nextAllies = [...currentAllies];
      if (nextAllies.length >= unlock.maxPartyAllies) {
        nextAllies[nextAllies.length - 1] = classId;
      } else {
        nextAllies.push(classId);
      }
      setState((prev) => ({ ...prev, partyAllyIds: nextAllies.slice(0, 2) }));
      const info = getClassDisplayInfo(cur, classId);
      showToast(tx(lang, `เพิ่ม ${info.name} เข้าร่วมปาร์ตี้แล้ว!`, `${info.enName} joined your Party!`), 'sparkles');
    },
    [lang, showToast]
  );

  const handleSelectStudyContract = useCallback(
    (contractId: StudyContractId | null) => {
      setState((prev) => ({
        ...prev,
        activeStudyContractId: contractId,
        studyContractProgress: 0,
      }));
      const def = getStudyContractDef(contractId);
      if (def) {
        showToast(
          tx(lang, `📜 รับสัญญา: ${def.thTitle}`, `📜 Contract Accepted: ${def.enTitle}`),
          'book-open'
        );
      } else {
        showToast(tx(lang, 'ยกเลิกสัญญาการเรียนรู้แล้ว', 'Cleared active Study Contract'), 'book-open');
      }
    },
    [lang, showToast]
  );

  const handleResolveBreakEventChoice = useCallback(
    (choice: BreakEventChoice) => {
      const ev = pendingBreakEvent;
      if (!ev) return;
      const cur = stateRef.current;
      const curLang: AppLanguage = cur.language === 'en' ? 'en' : 'th';
      if (choice.shardCost && cur.shards < choice.shardCost) {
        showToast(tx(curLang, 'Shards ไม่พอสำหรับตัวเลือกนี้', 'Not enough Shards for this choice.'), 'gem');
        return;
      }

      let shardsDelta = -(choice.shardCost || 0) + (choice.grantShards || 0);
      if (choice.gambleShardsRange) {
        const [minS, maxS] = choice.gambleShardsRange;
        const rolled = minS + Math.floor(Math.random() * (maxS - minS + 1));
        shardsDelta += rolled;
      }
      const jobXpGained = choice.grantJobXp || 0;
      const xpGained = choice.grantXp || 0;
      const runeStonesGained = choice.grantRuneStones || 0;
      const manaRestored = choice.restoreMpPct ? Math.round(cur.maxMana * choice.restoreMpPct) : 0;

      setState((prev) => {
        const next: GameState = {
          ...prev,
          shards: Math.max(0, prev.shards + shardsDelta),
          runeStones: (prev.runeStones || 0) + runeStonesGained,
          mana: Math.min(prev.maxMana, prev.mana + manaRestored),
          nextSessionBuff: choice.nextBuff ? choice.nextBuff : prev.nextSessionBuff,
          guaranteedRareBreakEvent: false,
        };
        if (xpGained > 0) applyXpAndLevelUp(next, xpGained);
        if (jobXpGained > 0) applyJobXp(next, jobXpGained, true);
        next.maxMana = getEffectiveMaxMana(next);
        next.mana = Math.min(next.mana, next.maxMana);
        return next;
      });

      const parts: string[] = [];
      if (jobXpGained > 0) parts.push(`+${jobXpGained} Job XP`);
      if (xpGained > 0) parts.push(`+${xpGained} XP`);
      if (shardsDelta !== 0) parts.push(`${shardsDelta > 0 ? '+' : ''}${shardsDelta} Shards`);
      if (manaRestored > 0) parts.push(`+${manaRestored} MP`);
      if (runeStonesGained > 0) parts.push(`+${runeStonesGained} ${tx(curLang, 'หินรูน', 'Runes')}`);
      if (choice.nextBuff) {
        parts.push(curLang === 'en' ? choice.nextBuff.enLabel : choice.nextBuff.thLabel);
      }

      setBreakEventOutcome({
        eventId: ev.id,
        title: curLang === 'en' ? ev.enTitle : ev.thTitle,
        choiceLabel: curLang === 'en' ? choice.enLabel : choice.thLabel,
        summary: parts.length > 0 ? parts.join(' · ') : tx(curLang, 'พักผ่อนอย่างสงบ', 'Rested peacefully'),
        icon: ev.icon,
        accent: ev.accent,
        jobXpGained,
        xpGained,
        shardsDelta,
        manaRestored,
        runeStonesGained,
        nextBuffLabel: choice.nextBuff ? (curLang === 'en' ? choice.nextBuff.enLabel : choice.nextBuff.thLabel) : null,
      });
      audioEngine.playChime();
      void triggerHaptic('medium');
    },
    [pendingBreakEvent, showToast]
  );

  const recallDueCount = getDueCards(flashcardStore.cards).length;
  const recallTotalCount = flashcardStore.cards.length;

  const handleStartRecallDuel = useCallback(
    (limit: number, deckId?: string | null, fromBreak = false) => {
      const batch = selectDuelBatch(flashcardStore.cards, limit, deckId);
      if (batch.length === 0) {
        showToast(
          tx(lang, 'ยังไม่มีการ์ดในสำรับ กรุณาเพิ่มหรือนำเข้าการ์ดก่อน', 'No cards available. Import or jot a card first.'),
          'book-open'
        );
        setRecallManagerOpen(true);
        return;
      }
      setDuelCards(batch);
      setDuelFromBreak(fromBreak);
      setDuelRetreatOpen(false);
      setDuelOpen(true);
    },
    [flashcardStore.cards, lang, showToast]
  );

  const handleRecallCardReviewed = useCallback((updatedCard: Flashcard) => {
    setFlashcardStore((prev) => updateCardInStore(prev, updatedCard));
  }, []);

  const handleRecallDuelVictory = useCallback(
    (summary: {
      totalJobXp: number;
      totalShards: number;
      accuracyPct: number;
      maxCombo: number;
      grantBreakBuff: boolean;
    }) => {
      setState((prev) => {
        const next: GameState = {
          ...prev,
          shards: prev.shards + summary.totalShards,
          nextSessionBuff: summary.grantBreakBuff
            ? {
                ...(prev.nextSessionBuff || {}),
                jobXpBonus: Number(((prev.nextSessionBuff?.jobXpBonus || 0) + 0.1).toFixed(2)),
                thLabel: prev.nextSessionBuff
                  ? `${prev.nextSessionBuff.thLabel} + 10% Job XP`
                  : '+10% Job XP จากคัมภีร์ดวลเวท',
                enLabel: prev.nextSessionBuff
                  ? `${prev.nextSessionBuff.enLabel} + 10% Job XP`
                  : '+10% Job XP from Grimoire Recall',
              }
            : prev.nextSessionBuff,
        };
        applyJobXp(next, summary.totalJobXp, true);
        next.maxMana = getEffectiveMaxMana(next);
        next.mana = Math.min(next.mana, next.maxMana);
        return next;
      });
      if (summary.grantBreakBuff) {
        setBreakRecallDismissed(true);
      }
    },
    []
  );

  const nextBreakSuggestion: TimerMode = state.pomodoroCycleCount > 0 && state.pomodoroCycleCount % 4 === 0 ? 'longBreak' : 'shortBreak';
  const customBgmActive = customTracks.find((t) => t.kind === 'bgm' && t.id === state.bgmTrack);
  const rawBgmInfo = BGM_TRACKS.find((t) => t.id === state.bgmTrack);
  const currentBgmInfo = rawBgmInfo ? localizeBgm(rawBgmInfo, lang) : undefined;
  const currentBgmDisplayLabel = customBgmActive
    ? customBgmActive.name
    : currentBgmInfo?.label.split(' (')[0] || 'RPG';

  const customAmbientActive = customTracks.find((t) => t.kind === 'ambient' && t.id === state.ambientSound);
  const rawAmbientInfo = AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound);
  const currentAmbientInfo = rawAmbientInfo ? localizeAmbient(rawAmbientInfo, lang) : undefined;
  const currentAmbientDisplayLabel = customAmbientActive
    ? customAmbientActive.name
    : currentAmbientInfo?.shortLabel;

  const totalBgmCount = BGM_TRACKS.filter((t) => t.id !== 'off').length + customTracks.filter((t) => t.kind === 'bgm').length;
  const canEvolveNow = getClassDisplayInfo(state).canEvolve;

  return (
    <div className="app-shell">
      <main className="app-container">
        {/* Global RPG Music & Pomodoro Soundscape Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '7px 11px',
            borderRadius: 14,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
          }}
        >
          <button
            id="globalBgmToggleBtn"
            onClick={handleToggleBgm}
            aria-label={tx(lang, 'เปิด/ปิดเสียงเพลง BGM', 'Toggle BGM')}
            title={tx(lang, 'แตะเพื่อเปิด/ปิดเสียงเพลง BGM', 'Tap to toggle BGM ON/OFF')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              minWidth: 0,
              flex: 1,
              textAlign: 'left',
              padding: '4px 9px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: state.bgmEnabled ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
              border: `1px solid ${state.bgmEnabled ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
              color: state.bgmEnabled ? 'var(--chip-gold-text)' : 'var(--text-muted)',
            }}
          >
            <Icon name={state.bgmEnabled ? 'music' : 'volume-x'} size={13} style={{ flexShrink: 0 }} />
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                padding: '1px 5px',
                borderRadius: 999,
                flexShrink: 0,
                background: state.bgmEnabled ? 'rgba(217, 119, 6, 0.2)' : 'rgba(148, 163, 184, 0.18)',
                color: state.bgmEnabled ? 'var(--text-gold-accent)' : 'var(--text-muted)',
              }}
            >
              {state.bgmEnabled ? tx(lang, 'BGM เปิด', 'BGM ON') : tx(lang, 'BGM ปิด', 'BGM OFF')}
            </span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {state.bgmEnabled ? currentBgmDisplayLabel : tx(lang, 'แตะเพื่อเปิดเพลง', 'Tap to play')}
            </span>
          </button>

          <button
            id="globalBgmModeBtn"
            onClick={() => {
              const cur: BgmPlayMode = state.bgmPlayMode ?? 'shuffle';
              const next: BgmPlayMode = cur === 'shuffle' ? 'sequential' : cur === 'sequential' ? 'single' : 'shuffle';
              handleChangeBgmPlayMode(next);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px 7px',
              borderRadius: 999,
              fontSize: 10,
              fontWeight: 700,
              flexShrink: 0,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-gold-accent)',
            }}
            title={
              (state.bgmPlayMode ?? 'shuffle') === 'shuffle'
                ? tx(lang, 'โหมด: สุ่มเพลง (แตะเพื่อเปลี่ยน)', 'Mode: Shuffle (tap to cycle)')
                : (state.bgmPlayMode ?? 'shuffle') === 'sequential'
                  ? tx(lang, 'โหมด: ไล่ตามเพลง (แตะเพื่อเปลี่ยน)', 'Mode: Sequential (tap to cycle)')
                  : tx(lang, 'โหมด: วนเพลงเดียว (แตะเพื่อเปลี่ยน)', 'Mode: Repeat 1 (tap to cycle)')
            }
            aria-label={tx(lang, 'สลับโหมดเล่นเพลง BGM', 'Cycle BGM play mode')}
          >
            <Icon
              name={
                (state.bgmPlayMode ?? 'shuffle') === 'shuffle'
                  ? 'shuffle'
                  : (state.bgmPlayMode ?? 'shuffle') === 'sequential'
                    ? 'list-music'
                    : 'repeat-1'
              }
              size={12}
            />
          </button>

          <button
            id="globalNextBgmBtn"
            onClick={() => {
              const mode: BgmPlayMode = state.bgmPlayMode ?? 'shuffle';
              const nextId = pickNextBgmTrack(state.bgmTrack, mode, customTracks);
              if (nextId) handleSelectBgmTrack(nextId);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: '4px 8px',
              borderRadius: 999,
              fontSize: 10,
              fontWeight: 700,
              flexShrink: 0,
              background: 'var(--chip-gold-bg)',
              border: '1px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
            }}
            title={tx(lang, `เปลี่ยนบทเพลงถัดไป (${totalBgmCount} เพลง)`, `Next BGM track (${totalBgmCount} tracks)`)}
          >
            <span>{tx(lang, 'เปลี่ยนเพลง', 'Next')}</span>
            <Icon name="chevron-right" size={12} />
          </button>

          <button
            id="openAudioMixerBtn"
            onClick={() => setAudioMixerOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0,
              maxWidth: 112,
              background: state.ambientEnabled ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
              border: `1px solid ${state.ambientEnabled ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
              color: state.ambientEnabled ? 'var(--chip-sky-text)' : 'var(--text-secondary)',
            }}
          >
            <Icon name="sliders" size={12} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {state.ambientEnabled && currentAmbientDisplayLabel
                ? currentAmbientDisplayLabel
                : tx(lang, 'ปรับเสียง', 'Mixer')}
            </span>
          </button>
        </div>

        {activeTab === 'home' && (
          <HomeView
            state={state}
            timerRunning={timerRunning}
            onNavigate={navigateToTab}
            onOpenSkillTrees={() => {
              setRequestedProfileTab({ tab: 'skills', key: Date.now() });
              navigateToTab('profile');
            }}
            onOpenClassModal={() => {
              setClassModalAllowClose(true);
              setClassModalOpen(true);
            }}
            onPromoteClass={handlePromoteClass}
            onClaimQuest={handleClaimQuest}
            onAddTask={handleAddTask}
            onSelectTask={(taskId) => setState((prev) => ({ ...prev, activeTaskId: taskId }))}
            onToggleTaskDone={handleToggleTaskDone}
            onDeleteTask={handleDeleteTask}
          />
        )}

        <div style={{ display: activeTab === 'focus' ? 'block' : 'none' }} aria-hidden={activeTab !== 'focus'}>
          <FocusView
            isVisible={activeTab === 'focus'}
            state={state}
            customTracks={customTracks}
            timerMode={timerMode}
            timerRunning={timerRunning}
            timerPaused={timerPaused}
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            ambientPreviewing={ambientPreviewing}
            activeJourneyQuest={activeJourneyQuest}
            latestExpeditionOutcome={latestExpeditionOutcome}
            sessionExpeditionCount={sessionExpeditionOutcomes.length}
            sessionDistanceM={sessionDistanceM}
            travelLootEffect={travelLootEffect}
            lastHitEffect={lastHitEffect}
            onRoadsideReward={handleRoadsideReward}
            onResolveJourneyQuest={(choiceIdx) => handleResolveJourneyQuest(choiceIdx, false)}
            onDismissLatestOutcome={() => setLatestExpeditionOutcome(null)}
            onEquipDroppedItem={handleEquipItem}
            onSelectMode={handleSelectMode}
            onSetFocusMinutes={handleSetFocusMinutes}
            onOpenCustomMinutes={() => setCustomMinOpen(true)}
            onToggleDemoMode={handleToggleDemoMode}
            onSelectSpellSlot={handleSelectSpellSlot}
            onToggleSupportSlot={handleToggleSupportSlot}
            onCycleSpellGambit={handleCycleSpellGambit}
            onToggleArmPotion={handleToggleArmPotion}
            onDrinkInstantPotion={handleDrinkInstantPotion}
            onSelectCategory={(cat) => setState((prev) => ({ ...prev, focusCategory: cat }))}
            onSelectTask={(taskId) => setState((prev) => ({ ...prev, activeTaskId: taskId }))}
            onToggleAmbientEnabled={handleToggleAmbientEnabled}
            onChangeAmbient={handleSelectAmbient}
            onToggleAmbientPreview={handleToggleAmbientPreview}
            onChangeVolume={(vol) => setState((prev) => ({ ...prev, ambientVolume: vol }))}
            onToggleBgm={handleToggleBgm}
            onOpenAudioMixer={() => setAudioMixerOpen(true)}
            onToggleSfx={() => setState((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))}
            onToggleCombatSfx={() => setState((prev) => ({ ...prev, combatSfxEnabled: !prev.combatSfxEnabled }))}
            onStart={() => startTimerForMode(timerMode)}
            onTogglePause={handleTogglePause}
            onAbandon={handleAbandon}
            onSelectAdventureMode={handleSelectAdventureMode}
            onCancelDailyDungeon={handleCancelDailyDungeon}
            onEventPropPassed={handleEventPropPassed}
            showBreakRecallBanner={!breakRecallDismissed}
            recallDueCount={recallDueCount}
            onStartBreakQuickRecall={() => handleStartRecallDuel(5, null, true)}
            onOpenQuickJot={() => setQuickJotOpen(true)}
            onDismissBreakRecallBanner={() => setBreakRecallDismissed(true)}
          />
        </div>

        {activeTab === 'journey' && (
          <JourneyView
            state={state}
            onSelectChapter={(chId) =>
              setState((prev) => ({
                ...prev,
                selectedChapterId: chId,
                ...(timerRunning
                  ? {}
                  : chId === 99
                    ? { adventureMode: 'endless' as AdventureMode, armedDailyDungeonTier: null }
                    : { adventureMode: 'campaign' as AdventureMode, armedDailyDungeonTier: null }),
              }))
            }
            onSelectAdventureMode={handleSelectAdventureMode}
            onGoFocus={() => navigateToTab('focus')}
            onArmDailyDungeon={handleArmDailyDungeon}
            onCancelDailyDungeon={handleCancelDailyDungeon}
            onUpgradeVillage={handleUpgradeVillage}
            onClaimGardenPotions={handleClaimGardenPotions}
            onSelectStudyContract={handleSelectStudyContract}
            recallDueCount={recallDueCount}
            recallTotalCount={recallTotalCount}
            onStartRecallDuel={(limit, deckId) => handleStartRecallDuel(limit, deckId, false)}
            onOpenRecallManager={() => setRecallManagerOpen(true)}
          />
        )}

        {activeTab === 'armory' && (
          <ArmoryView
            state={state}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onEnhanceItem={handleEnhanceItem}
            onUnlockOrEquipPet={handleUnlockOrEquipPet}
            onBuyPotion={handleBuyPotion}
            onDrinkInstantPotion={handleDrinkInstantPotion}
            onSwitchMainJob={handleSwitchMainJob}
            onSetSubClass={handleSetSubClass}
            onTogglePartyAlly={handleTogglePartyAlly}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            state={state}
            customTracks={customTracks}
            ambientPreviewing={ambientPreviewing}
            requestedTab={requestedProfileTab}
            onUpdateProfile={(patch) => {
              const nextLang: AppLanguage = patch.language || lang;
              setState((prev) => ({ ...prev, ...patch }));
              if (patch.language === 'en') {
                showToast('Switched to English (EN)', 'sparkles');
              } else if (patch.language === 'th') {
                showToast('เปลี่ยนเป็นภาษาไทย (TH) แล้ว', 'sparkles');
              } else if (patch.themeMode === 'dark') {
                showToast(tx(nextLang, 'เปลี่ยนเป็นโหมดมืด (Obsidian Dark UI) แล้ว', 'Switched to Dark Mode (Obsidian)'), 'moon');
              } else if (patch.themeMode === 'light') {
                showToast(tx(nextLang, 'เปลี่ยนเป็นโหมดสว่าง (Sunlit Academy) แล้ว', 'Switched to Light Mode (Sunlit)'), 'sun');
              } else if (typeof patch.keepAwakeEnabled === 'boolean') {
                showToast(
                  patch.keepAwakeEnabled
                    ? tx(nextLang, 'เปิดโหมดเปิดหน้าจอค้างไว้แล้ว (จอจะไม่ดับขณะเปิดแอพ)', 'Keep Screen Awake ON (screen stays on while active)')
                    : tx(nextLang, 'ปิดโหมดเปิดหน้าจอค้างไว้แล้ว', 'Keep Screen Awake OFF'),
                  'smartphone'
                );
              } else {
                showToast(tx(nextLang, 'บันทึกการตั้งค่าแล้ว', 'Settings saved'), 'check');
              }
            }}
            onOpenClassModal={() => {
              setClassModalAllowClose(true);
              setClassModalOpen(true);
            }}
            onPromoteClass={handlePromoteClass}
            onClaimAchievement={handleClaimAchievement}
            onEquipTitle={handleEquipTitle}
            onRequestNotifications={async () => {
              const ok = await requestNotificationPermission();
              setState((prev) => ({ ...prev, notificationsEnabled: ok }));
              showToast(
                ok
                  ? tx(lang, 'เปิดรับการแจ้งเตือนเรียบร้อย', 'Notifications enabled')
                  : tx(lang, 'ไม่ได้รับสิทธิ์แจ้งเตือนจากอุปกรณ์', 'Notification permission denied'),
                'bell'
              );
            }}
            onAddCustomAudio={handleAddCustomAudio}
            onRenameCustomAudio={handleRenameCustomAudio}
            onDeleteCustomAudio={handleDeleteCustomAudio}
            onPlayCustomAudio={handlePlayCustomAudio}
            onExportSave={handleExportSave}
            onImportSave={handleImportSave}
            onResetProgress={handleResetProgress}
            onUpgradeTalent={handleUpgradeTalent}
            onResetTalents={handleResetTalents}
            onToggleArcaneKeystone={handleToggleArcaneKeystone}
            onSelectArcaneSpec={handleSelectArcaneSpec}
            onUpgradeNeutralNode={handleUpgradeNeutralNode}
            onToggleNeutralKeystone={handleToggleNeutralKeystone}
            onResetNeutralTree={handleResetNeutralTree}
            onSelectSpellSlot={handleSelectSpellSlot}
            onToggleSupportSlot={handleToggleSupportSlot}
            onCycleSpellGambit={handleCycleSpellGambit}
            timerRunning={timerRunning}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav" aria-label={tx(lang, 'เมนูหลัก', 'Main navigation')}>
        <div className="bottom-nav-inner">
          {NAV_TABS.map((t) => {
            const active = activeTab === t.id;
            const showDot =
              (t.id === 'focus' && timerRunning) ||
              (t.id === 'profile' && (canEvolveNow || state.skillPoints > 0));
            return (
              <button
                key={t.id}
                id={`nav-${t.id}`}
                onClick={() => navigateToTab(t.id)}
                className={`nav-item ${active ? 'active' : ''}`}
              >
                {showDot && <span className="nav-dot" />}
                <Icon name={t.icon} size={20} />
                <span>{lang === 'en' ? t.enLabel : t.thLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <AudioMixerModal
        open={audioMixerOpen}
        state={state}
        customTracks={customTracks}
        ambientPreviewing={ambientPreviewing}
        timerRunning={timerRunning}
        onClose={() => setAudioMixerOpen(false)}
        onToggleBgm={handleToggleBgm}
        onSelectBgmTrack={handleSelectBgmTrack}
        onChangeBgmVolume={(vol) => setState((prev) => ({ ...prev, bgmVolume: vol }))}
        onChangeBgmPlayMode={handleChangeBgmPlayMode}
        onToggleAmbientEnabled={handleToggleAmbientEnabled}
        onSelectAmbient={handleSelectAmbient}
        onToggleAmbientPreview={handleToggleAmbientPreview}
        onChangeAmbientVolume={(vol) => setState((prev) => ({ ...prev, ambientVolume: vol }))}
        onToggleSfx={() => setState((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))}
        onToggleCombatSfx={() => setState((prev) => ({ ...prev, combatSfxEnabled: !prev.combatSfxEnabled }))}
        onAddCustomAudio={handleAddCustomAudio}
      />

      <ClassModal
        open={classModalOpen}
        allowClose={classModalAllowClose}
        lang={lang}
        initialHeroName={state.heroName}
        initialClassId={state.classId}
        rankSkillChoices={state.rankSkillChoices}
        apocalypseUnlocked={isClassUnlocked(state, 'apocalypse')}
        isClassLocked={(cid) => !isClassUnlocked(state, cid)}
        getUnlockHint={(cid) => getClassUnlockHint(state, cid, lang)}
        testMode={Boolean(state.demoFastMode)}
        onSelectRankSkillPath={(classId, rank, path) => {
          setState((prev) => ({
            ...prev,
            rankSkillChoices: {
              ...(prev.rankSkillChoices || {}),
              [classId]: {
                ...(prev.rankSkillChoices?.[classId] || {}),
                ...(rank === 2 ? { rank2: path } : { rank3: path }),
              },
            },
          }));
          showToast(
            tx(
              lang,
              `✦ สลับสายสกิล Rank ${rank === 3 ? 'III' : 'II'} เป็นสาย ${path.toUpperCase()} แล้ว`,
              `✦ Switched Rank ${rank === 3 ? 'III' : 'II'} to Path ${path.toUpperCase()}`
            ),
            'sparkles'
          );
        }}
        onUnlockApocalypseTest={() => {
          setState((prev) => ({ ...prev, apocalypseUnlocked: true }));
          showToast(
            tx(lang, '☄️ ปลดล็อกอาชีพลับ จอมเวทย์วันสิ้นโลก แล้ว!', '☄️ Unlocked Hidden Class: Apocalypse Sage!'),
            'sparkles'
          );
        }}
        onClose={() => setClassModalOpen(false)}
        onConfirm={(classId: MageClassId, heroName?: string) => {
          handleSwitchMainJob(classId, heroName);
          setClassModalOpen(false);
        }}
      />

      <EvolutionModal
        lang={lang}
        info={evolutionPopup}
        currentChoice={evolutionPopup ? state.rankSkillChoices?.[evolutionPopup.cls.id] : undefined}
        onSelectRankSkillPath={(classId, rank, path) => {
          setState((prev) => ({
            ...prev,
            rankSkillChoices: {
              ...(prev.rankSkillChoices || {}),
              [classId]: {
                ...(prev.rankSkillChoices?.[classId] || {}),
                ...(rank === 2 ? { rank2: path } : { rank3: path }),
              },
            },
          }));
          showToast(
            tx(
              lang,
              `👑 เลือกสกิล Rank ${rank === 3 ? 'III' : 'II'} สาย ${path.toUpperCase()} เรียบร้อย!`,
              `👑 Selected Rank ${rank === 3 ? 'III' : 'II'} Path ${path.toUpperCase()}!`
            ),
            'crown'
          );
        }}
        onClose={() => setEvolutionPopup(null)}
      />

      <ResultModal
        lang={lang}
        summary={resultSummary}
        currentMana={state.mana}
        maxMana={state.maxMana}
        nextBreakSuggestion={nextBreakSuggestion}
        shortBreakMins={state.shortBreakMinutes}
        longBreakMins={state.longBreakMinutes}
        onClose={() => setResultSummary(null)}
        onStartSuggestedBreak={(mode) => {
          const wasFocus = resultSummary?.mode === 'focus';
          setResultSummary(null);
          navigateToTab('focus');
          setBreakRecallDismissed(false);
          startTimerForMode(mode);
          if (wasFocus) {
            const ev = pickBreakTimeEvent(stateRef.current, Boolean(stateRef.current.guaranteedRareBreakEvent));
            setBreakEventOutcome(null);
            setPendingBreakEvent(ev);
          }
        }}
      />

      <BreakTimeEventModal
        lang={lang}
        event={pendingBreakEvent}
        outcome={breakEventOutcome}
        state={state}
        onSelectChoice={handleResolveBreakEventChoice}
        onClose={() => {
          setPendingBreakEvent(null);
          setBreakEventOutcome(null);
        }}
      />

      <FlashcardManagerModal
        open={recallManagerOpen}
        lang={lang}
        store={flashcardStore}
        onStoreChange={setFlashcardStore}
        onStartDeckDuel={(deckId) => handleStartRecallDuel(10, deckId, false)}
        onClose={() => setRecallManagerOpen(false)}
      />

      <FlashcardDuelModal
        open={duelOpen}
        lang={lang}
        state={state}
        initialCards={duelCards}
        launchedFromBreak={duelFromBreak}
        breakRemainingSec={timerMode !== 'focus' ? remainingSeconds : 0}
        retreatPromptOpen={duelRetreatOpen}
        onRequestRetreat={() => setDuelRetreatOpen(true)}
        onCancelRetreat={() => setDuelRetreatOpen(false)}
        onConfirmRetreat={() => {
          setDuelRetreatOpen(false);
          setDuelOpen(false);
        }}
        onCardReviewed={handleRecallCardReviewed}
        onDuelVictory={handleRecallDuelVictory}
        onOpenQuickJot={() => setQuickJotOpen(true)}
        onClose={() => {
          setDuelRetreatOpen(false);
          setDuelOpen(false);
        }}
      />

      <QuickJotSheet
        open={quickJotOpen}
        lang={lang}
        store={flashcardStore}
        onStoreChange={setFlashcardStore}
        onSaved={() =>
          showToast(
            tx(lang, '✍️ บันทึกการ์ดลงคัมภีร์เรียบร้อยแล้ว!', '✍️ Saved card to Grimoire deck!'),
            'sparkles'
          )
        }
        onClose={() => setQuickJotOpen(false)}
      />

      <CustomMinModal
        lang={lang}
        open={customMinOpen}
        currentMinutes={state.focusMinutes}
        onCancel={() => setCustomMinOpen(false)}
        onSave={(mins) => {
          setCustomMinOpen(false);
          handleSetFocusMinutes(mins);
        }}
      />

      <ConfirmModal
        lang={lang}
        open={confirmState.open}
        title={confirmState.title}
        body={confirmState.body}
        onCancel={() => setConfirmState((p) => ({ ...p, open: false }))}
        onConfirm={() => {
          const fn = confirmState.onConfirm;
          setConfirmState((p) => ({ ...p, open: false }));
          fn();
        }}
      />

      {/* Toast */}
      {toast && (
        <div key={toast.key} className="toast-container">
          <div className="toast-pill">
            <Icon name={toast.icon} size={14} style={{ color: '#fbbf24' }} />
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
