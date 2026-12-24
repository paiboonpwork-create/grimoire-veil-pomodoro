import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { ArmoryView } from './components/ArmoryView';
import { AudioMixerModal } from './components/AudioMixerModal';
import { FocusView } from './components/FocusView';
import { HomeView } from './components/HomeView';
import { Icon } from './components/Icon';
import { JourneyView } from './components/JourneyView';
import { ClassModal, ConfirmModal, CustomMinModal, EvolutionModal, ResultModal } from './components/Modals';
import { ProfileView } from './components/ProfileView';
import { AMBIENT_SOUNDS, BGM_TRACKS, DAILY_QUESTS_DEF, FOCUS_CATEGORIES, POTIONS, TALENTS } from './data/gameData';
import {
  applyXpAndLevelUp,
  calculateSessionRewards,
  createInitialState,
  getAllEncountersFlat,
  getClassDisplayInfo,
  getClassRank,
  getCurrentEncounter,
  getEffectiveMaxMana,
  getMageClass,
  getSpellCost,
  getTodayStr,
  loadGameState,
  parseImportedSave,
  rollBossChestDrop,
  saveGameState,
} from './engine/gameLogic';
import { audioEngine, type AmbientSoundId, type BgmTrackId } from './services/audioEngine';
import {
  acquireWakeLock,
  applyNativeTheme,
  cancelScheduledTimerNotification,
  fireImmediateWebNotification,
  initNativeShell,
  isNativePlatform,
  releaseWakeLock,
  requestNotificationPermission,
  scheduleTimerEndNotification,
  triggerHaptic,
} from './services/nativeBridge';
import type {
  ArmoryItem,
  ChestDropReward,
  ClassEvolutionStage,
  FocusCategoryId,
  GameState,
  MageClass,
  MageClassId,
  PotionId,
  SessionResultSummary,
  SpellSlot,
  TabId,
  TalentId,
  TimerMode,
} from './types/game';

const NAV_TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'home', label: 'หน้าหลัก', icon: 'home' },
  { id: 'focus', label: 'โฟกัส', icon: 'hourglass' },
  { id: 'journey', label: 'ผจญภัย', icon: 'compass' },
  { id: 'armory', label: 'คลังเวทย์', icon: 'backpack' },
  { id: 'profile', label: 'บันทึก', icon: 'user' },
];

function getDurationForMode(state: GameState, mode: TimerMode): number {
  if (state.demoFastMode) return mode === 'focus' ? 10 : 5;
  if (mode === 'shortBreak') return state.shortBreakMinutes * 60;
  if (mode === 'longBreak') return state.longBreakMinutes * 60;
  return state.focusMinutes * 60;
}

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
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
  const [evolutionPopup, setEvolutionPopup] = useState<{
    cls: MageClass;
    fromName: string;
    evolution: ClassEvolutionStage;
  } | null>(null);
  const [lastHitEffect, setLastHitEffect] = useState<{ damage: number; isCrit: boolean; key: number } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    body: string;
    onConfirm: () => void;
  }>({ open: false, title: '', body: '', onConfirm: () => {} });
  const [toast, setToast] = useState<{ msg: string; icon: string; key: number } | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const showToast = useCallback((msg: string, icon = 'sparkles') => {
    setToast({ msg, icon, key: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2700);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist state & sync CSS theme + native status bar + audio settings
  useEffect(() => {
    saveGameState(state);
    const cls = getMageClass(state.classId);
    document.documentElement.style.setProperty('--class-accent', cls.accent);
    document.documentElement.setAttribute('data-theme', state.themeMode || 'light');
    void applyNativeTheme(state.themeMode || 'light');
    document.title = 'GRIMOIRE VEIL — RPG Pomodoro จอมเวทย์';
    audioEngine.setVolume(state.ambientVolume);
    audioEngine.setBgmVolume(state.bgmVolume);
    audioEngine.setSfxEnabled(state.sfxEnabled);
  }, [state]);

  // Unlock Web Audio and auto-start gentle RPG BGM on first user gesture
  useEffect(() => {
    const startIfEnabled = () => {
      audioEngine.unlockAudio();
      const s = stateRef.current;
      if (s.bgmEnabled && s.bgmTrack !== 'off' && !audioEngine.isBgmPlaying()) {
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

  const completeCurrentTimer = useCallback(() => {
    const cur = stateRef.current;
    const active = cur.activeTimer;
    if (!active || !active.running) return;

    audioEngine.stopAmbient();
    setAmbientPreviewing(false);
    void releaseWakeLock();
    void cancelScheduledTimerNotification();

    const mode = active.mode;
    const next: GameState = {
      ...cur,
      activeTimer: null,
      armedSpellSlot: 'none',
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
      const manaRestore = mode === 'longBreak' ? 40 : 20;
      next.mana = Math.min(next.maxMana, next.mana + manaRestore);
      audioEngine.playBreakChime();
      void triggerHaptic('success');
      fireImmediateWebNotification('พักผ่อนครบเวลาแล้ว!', `ฟื้นฟู Mana +${manaRestore} MP พร้อมลุยรอบโฟกัสถัดไป`);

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

    // Focus Session Complete!
    const mins = active.focusMinutesSnapshot || cur.focusMinutes;
    const rewards = calculateSessionRewards(
      cur,
      mins,
      cur.focusCategory,
      active.armedSpellSlot,
      active.armedPotionId,
      true
    );
    const encounter = getCurrentEncounter(cur);

    next.totalMinutes += mins;
    next.totalSessions += 1;
    next.todayMinutes += mins;
    next.todaySessions += 1;
    if (active.armedSpellSlot !== 'none') {
      next.spellsCastToday += 1;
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
    let defeatedEnc = null;
    let chestDrop: ChestDropReward | null = null;
    next.currentBossDamage += rewards.damage;

    if (next.currentBossDamage >= encounter.maxHp) {
      defeatedEnc = encounter;
      next.bestiaryKills[encounter.id] = (next.bestiaryKills[encounter.id] || 0) + 1;
      next.shards += encounter.rewardShards;
      rewards.xp += encounter.rewardXp;
      rewards.shards += encounter.rewardShards;

      chestDrop = rollBossChestDrop(encounter);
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

      if (encounter.isEndless) {
        next.endlessFloor += 1;
        next.endlessClearedCount += 1;
        next.currentBossDamage = 0;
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

    const { leveledUp, levelsGained } = applyXpAndLevelUp(next, rewards.xp);

    const catObj = FOCUS_CATEGORIES.find((c) => c.id === cur.focusCategory) || FOCUS_CATEGORIES[0];
    next.recentSessions.unshift({
      id: Date.now(),
      date: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      dayKey: today,
      category: catObj.label,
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

    setLastHitEffect({ damage: rewards.damage, isCrit: rewards.isCrit, key: Date.now() });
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

    fireImmediateWebNotification(
      defeatedEnc ? `พิชิต ${defeatedEnc.thName} สำเร็จ!` : `โฟกัสครบ ${mins} นาทีแล้ว!`,
      `+${rewards.xp} XP · -${rewards.damage} HP · +${rewards.shards} Shards`
    );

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
    });
  }, []);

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
    if (cur.activeTimer?.running) return;

    const total = getDurationForMode(cur, mode);
    const endAtMs = Date.now() + total * 1000;

    let nextMana = cur.mana;
    let spellSlot: SpellSlot = mode === 'focus' ? cur.armedSpellSlot : 'none';
    let potionId = mode === 'focus' ? cur.armedPotionId : null;
    const nextPotions = { ...cur.potions };

    if (mode === 'focus' && spellSlot !== 'none') {
      const cls = getMageClass(cur.classId);
      const cost = getSpellCost(cls, spellSlot, cur.level, getClassRank(cur));
      if (nextMana >= cost) {
        nextMana -= cost;
        audioEngine.playSpellCast();
      } else {
        spellSlot = 'none';
      }
    }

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
      setAmbientPreviewing(false);
      if (cur.ambientEnabled && cur.ambientSound !== 'off') {
        audioEngine.startAmbient(cur.ambientSound);
      } else {
        audioEngine.stopAmbient();
      }
      if (cur.keepAwakeEnabled) void acquireWakeLock();
      if (cur.notificationsEnabled) {
        void scheduleTimerEndNotification(
          'GRIMOIRE VEIL — โฟกัสสำเร็จ!',
          `ครบ ${cur.focusMinutes} นาทีแล้ว กลับมารับ XP และโจมตีศัตรู`,
          endAtMs
        );
      }
    } else {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      if (cur.notificationsEnabled) {
        void scheduleTimerEndNotification(
          'GRIMOIRE VEIL — พักผ่อนครบเวลาแล้ว',
          'ฟื้นฟู Mana เรียบร้อย พร้อมเริ่มรอบโฟกัสถัดไป',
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
      void releaseWakeLock();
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
          'GRIMOIRE VEIL — ครบเวลาแล้ว!',
          active.mode === 'focus' ? 'กลับมารับรางวัลและโจมตีศัตรู' : 'หมดเวลาพักแล้ว พร้อมลุยต่อ',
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
      title: timerMode === 'focus' ? 'ยกเลิกรอบโฟกัสนี้?' : 'ข้ามเวลาพักนี้?',
      body:
        timerMode === 'focus'
          ? 'หากหยุดก่อนครบเวลา คุณจะไม่ได้รับ XP หรือดาเมจต่อศัตรูในรอบนี้'
          : 'หากข้ามเวลาพัก คุณจะไม่ได้รับโบนัสฟื้นฟู Mana จากรอบพักนี้',
      onConfirm: () => {
        audioEngine.stopAmbient();
        setAmbientPreviewing(false);
        void releaseWakeLock();
        void cancelScheduledTimerNotification();
        setState((prev) => {
          const next = { ...prev, activeTimer: null, armedSpellSlot: 'none' as SpellSlot, armedPotionId: null };
          setRemainingSeconds(getDurationForMode(next, timerMode));
          return next;
        });
        showToast(timerMode === 'focus' ? 'ยกเลิกรอบโฟกัสแล้ว' : 'ข้ามเวลาพักแล้ว', 'alert-circle');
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
      showToast(next.demoFastMode ? 'เปิดโหมดทดสอบเร็ว (10 วิ = จบโฟกัส)' : 'กลับสู่เวลาโฟกัสจริง', 'zap');
      return next;
    });
  };

  const handleSelectSpellSlot = (slot: SpellSlot) => {
    if (timerRunning) return;
    const cls = getMageClass(state.classId);
    if (slot === 'ultimate' && state.level < cls.ultimateSpell.unlockLevel) {
      showToast(`ปลดล็อกท่าไม้ตายที่เลเวล ${cls.ultimateSpell.unlockLevel}`, 'lock');
      return;
    }
    if (slot !== 'none') {
      const cost = getSpellCost(cls, slot, state.level, getClassRank(state));
      if (state.mana < cost) {
        showToast('Mana ไม่พอสำหรับการร่ายเวทย์นี้', 'alert-circle');
        return;
      }
    }
    setState((prev) => ({ ...prev, armedSpellSlot: slot }));
    void triggerHaptic('light');
    if (slot === 'basic') showToast(`เตรียมร่าย ${cls.activeSpell.name} แล้ว!`, 'wand-2');
    else if (slot === 'ultimate') showToast(`เตรียมปลดปล่อยท่าไม้ตาย ${cls.ultimateSpell.name}!`, 'flame');
    else showToast('ยกเลิกการเตรียมเวทย์', 'wand-2');
  };

  const handleToggleArmPotion = (id: PotionId) => {
    if (timerRunning) return;
    if ((state.potions[id] || 0) <= 0) return;
    const pot = POTIONS.find((p) => p.id === id);
    const nextId = state.armedPotionId === id ? null : id;
    setState((prev) => ({ ...prev, armedPotionId: nextId }));
    void triggerHaptic('light');
    if (pot) {
      showToast(nextId ? `เตรียมใช้ ${pot.thName} ในรอบนี้` : `เก็บ ${pot.thName} กลับกระเป๋า`, 'flask-conical');
    }
  };

  const handleDrinkInstantPotion = (id: PotionId) => {
    if ((state.potions[id] || 0) <= 0) return;
    if (id === 'mana_wellspring') {
      if (state.mana >= state.maxMana) {
        showToast('Mana เต็มอยู่แล้ว!', 'droplets');
        return;
      }
      audioEngine.playPotion();
      void triggerHaptic('medium');
      setState((prev) => ({
        ...prev,
        mana: Math.min(prev.maxMana, prev.mana + 50),
        potions: { ...prev.potions, [id]: Math.max(0, (prev.potions[id] || 0) - 1) },
      }));
      showToast('ดื่มน้ำทิพย์ฟื้นมานา +50 MP!', 'droplets');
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
    showToast(`รับรางวัล +${q.xp} XP และ +${shardGain} Shards!`, 'award');
  };

  const handleEquipItem = (item: ArmoryItem) => {
    setState((prev) => ({
      ...prev,
      equippedSlots: { ...prev.equippedSlots, [item.slot]: item.id },
    }));
    void triggerHaptic('light');
    showToast(`สวมใส่ ${item.thName} แล้ว`, 'shield');
  };

  const handleBuyItem = (item: ArmoryItem) => {
    if (!item.cost || state.shards < item.cost || state.ownedItems.includes(item.id)) return;
    setState((prev) => ({
      ...prev,
      shards: prev.shards - (item.cost || 0),
      ownedItems: [...prev.ownedItems, item.id],
      equippedSlots: { ...prev.equippedSlots, [item.slot]: item.id },
    }));
    audioEngine.playChime();
    void triggerHaptic('success');
    showToast(`ปลดล็อกและสวมใส่ ${item.thName} แล้ว!`, 'sparkles');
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
    showToast(`ซื้อ ${pot.thName} +1 ขวดแล้ว`, 'flask-conical');
  };

  const handleUpgradeTalent = (id: TalentId) => {
    const def = TALENTS.find((t) => t.id === id);
    if (!def || state.skillPoints <= 0) return;
    const curRank = state.talents[id] || 0;
    if (curRank >= def.maxRank) return;

    setState((prev) => {
      const nextTalents = { ...prev.talents, [id]: curRank + 1 };
      const next: GameState = {
        ...prev,
        skillPoints: prev.skillPoints - 1,
        talents: nextTalents,
      };
      next.maxMana = getEffectiveMaxMana(next);
      if (id === 'mana_reservoir') next.mana = Math.min(next.maxMana, next.mana + 15);
      return next;
    });
    audioEngine.playLevelUp();
    void triggerHaptic('medium');
    showToast(`อัปเกรด ${def.thName} เป็น Lv.${curRank + 1}!`, 'sparkles');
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
    showToast('เพิ่มภารกิจงานแล้ว', 'list-todo');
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
    showToast('ดาวน์โหลดไฟล์สำรองเซฟเรียบร้อย', 'download');
  };

  const handleImportSave = (jsonText: string) => {
    const parsed = parseImportedSave(jsonText);
    if (!parsed) {
      showToast('ไฟล์เซฟไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', 'alert-circle');
      return;
    }
    audioEngine.stopAmbient();
    setAmbientPreviewing(false);
    setState({ ...parsed, activeTimer: null });
    setTimerMode('focus');
    setRemainingSeconds(getDurationForMode(parsed, 'focus'));
    showToast('กู้คืนข้อมูลจอมเวทย์สำเร็จ!', 'check-circle-2');
  };

  const handleResetProgress = () => {
    setConfirmState({
      open: true,
      title: 'รีเซ็ตความคืบหน้าทั้งหมด?',
      body: 'เลเวล, XP, มอนสเตอร์/บอสที่พิชิต, วัตถุเวทย์ และสถิติทั้งหมดจะถูกล้างเพื่อเริ่มต้นใหม่',
      onConfirm: () => {
        audioEngine.stopAmbient();
        setAmbientPreviewing(false);
        void releaseWakeLock();
        void cancelScheduledTimerNotification();
        const fresh = createInitialState();
        setState(fresh);
        setTimerMode('focus');
        setRemainingSeconds(getDurationForMode(fresh, 'focus'));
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
      showToast('เปิดเพลงประกอบ RPG คลอเบาๆ แล้ว', 'music');
    } else {
      audioEngine.stopBgm();
      showToast('ปิดเพลงประกอบ RPG แล้ว', 'volume-x');
    }
    void triggerHaptic('light');
  };

  const handleSelectBgmTrack = (track: BgmTrackId) => {
    const enabled = track !== 'off';
    setState((prev) => ({ ...prev, bgmTrack: track, bgmEnabled: enabled }));
    if (enabled) {
      audioEngine.startBgm(track);
      const info = BGM_TRACKS.find((t) => t.id === track);
      if (info) showToast(`กำลังเล่น: ${info.label}`, 'music');
    } else {
      audioEngine.stopBgm();
    }
    void triggerHaptic('light');
  };

  const handleToggleAmbientEnabled = () => {
    const nextEnabled = !state.ambientEnabled;
    const sound = state.ambientSound === 'off' ? 'campfire' : state.ambientSound;
    setState((prev) => ({ ...prev, ambientEnabled: nextEnabled, ambientSound: sound }));
    if (!nextEnabled) {
      audioEngine.stopAmbient();
      setAmbientPreviewing(false);
      showToast('ปิดเสียงบรรยากาศโหมดโฟกัสแล้ว', 'volume-x');
    } else {
      if (timerRunning && !timerPaused && timerMode === 'focus') {
        audioEngine.startAmbient(sound);
      }
      showToast('เปิดเสียงบรรยากาศโหมดโฟกัสแล้ว', 'headphones');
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

  const handlePromoteClass = () => {
    const info = getClassDisplayInfo(state);
    if (!info.canEvolve || !info.nextEvo) {
      if (info.nextEvo) {
        showToast(`ต้องการเลเวล ${info.nextEvo.unlockLevel} เพื่อเลื่อนขั้นเป็น ${info.nextEvo.name}`, 'lock');
      } else {
        showToast('สายอาชีพนี้พัฒนาถึงขั้นสูงสุดแล้ว!', 'crown');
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
      };
      next.maxMana = getEffectiveMaxMana(next);
      next.mana = Math.min(next.maxMana, next.mana + 30);
      return next;
    });

    audioEngine.playLevelUp();
    void triggerHaptic('success');
    setEvolutionPopup({ cls, fromName, evolution: nextEvo });
  };

  const nextBreakSuggestion: TimerMode = state.pomodoroCycleCount > 0 && state.pomodoroCycleCount % 4 === 0 ? 'longBreak' : 'shortBreak';
  const currentBgmInfo = BGM_TRACKS.find((t) => t.id === state.bgmTrack);
  const currentAmbientInfo = AMBIENT_SOUNDS.find((s) => s.id === state.ambientSound);
  const canEvolveNow = getClassDisplayInfo(state).canEvolve;

  return (
    <div className="app-shell">
      <main className="app-container">
        {/* Bright Global RPG Music & Pomodoro Soundscape Bar */}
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
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              minWidth: 0,
              flex: 1,
              textAlign: 'left',
              fontSize: 11,
              fontWeight: 700,
              color: state.bgmEnabled ? 'var(--text-gold-accent)' : 'var(--text-muted)',
            }}
          >
            <Icon name={state.bgmEnabled ? 'music' : 'volume-x'} size={14} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {state.bgmEnabled
                ? `BGM: ${currentBgmInfo?.label.split(' (')[0] || 'RPG'}`
                : 'เพลง RPG: ปิดอยู่'}
            </span>
          </button>

          <button
            id="globalNextBgmBtn"
            onClick={() => {
              const tracks = BGM_TRACKS.filter((t) => t.id !== 'off');
              const curIdx = tracks.findIndex((t) => t.id === state.bgmTrack);
              const nextTrack = tracks[(curIdx + 1) % tracks.length];
              if (nextTrack) handleSelectBgmTrack(nextTrack.id);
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
            title="เปลี่ยนบทเพลง RPG ถัดไป (12 เพลง)"
          >
            <span>เปลี่ยนเพลง</span>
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
              background: state.ambientEnabled ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
              border: `1px solid ${state.ambientEnabled ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
              color: state.ambientEnabled ? 'var(--chip-sky-text)' : 'var(--text-secondary)',
            }}
          >
            <Icon name="sliders" size={12} />
            <span>
              {state.ambientEnabled && currentAmbientInfo ? currentAmbientInfo.shortLabel : 'ปรับเสียง'}
            </span>
          </button>
        </div>

        {activeTab === 'home' && (
          <HomeView
            state={state}
            timerRunning={timerRunning}
            onNavigate={setActiveTab}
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

        {activeTab === 'focus' && (
          <FocusView
            state={state}
            timerMode={timerMode}
            timerRunning={timerRunning}
            timerPaused={timerPaused}
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            ambientPreviewing={ambientPreviewing}
            lastHitEffect={lastHitEffect}
            onSelectMode={handleSelectMode}
            onSetFocusMinutes={handleSetFocusMinutes}
            onOpenCustomMinutes={() => setCustomMinOpen(true)}
            onToggleDemoMode={handleToggleDemoMode}
            onSelectSpellSlot={handleSelectSpellSlot}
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
            onStart={() => startTimerForMode(timerMode)}
            onTogglePause={handleTogglePause}
            onAbandon={handleAbandon}
          />
        )}

        {activeTab === 'journey' && (
          <JourneyView
            state={state}
            onSelectChapter={(chId) => setState((prev) => ({ ...prev, selectedChapterId: chId }))}
            onGoFocus={() => setActiveTab('focus')}
          />
        )}

        {activeTab === 'armory' && (
          <ArmoryView
            state={state}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onBuyPotion={handleBuyPotion}
            onDrinkInstantPotion={handleDrinkInstantPotion}
            onUpgradeTalent={handleUpgradeTalent}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            state={state}
            onUpdateProfile={(patch) => {
              setState((prev) => ({ ...prev, ...patch }));
              if (patch.themeMode === 'dark') {
                showToast('เปลี่ยนเป็นโหมดมืด (Obsidian Dark UI) แล้ว', 'moon');
              } else if (patch.themeMode === 'light') {
                showToast('เปลี่ยนเป็นโหมดสว่าง (Sunlit Academy) แล้ว', 'sun');
              } else {
                showToast('บันทึกการตั้งค่าแล้ว', 'check');
              }
            }}
            onOpenClassModal={() => {
              setClassModalAllowClose(true);
              setClassModalOpen(true);
            }}
            onPromoteClass={handlePromoteClass}
            onRequestNotifications={async () => {
              const ok = await requestNotificationPermission();
              setState((prev) => ({ ...prev, notificationsEnabled: ok }));
              showToast(ok ? 'เปิดรับการแจ้งเตือนเรียบร้อย' : 'ไม่ได้รับสิทธิ์แจ้งเตือนจากอุปกรณ์', 'bell');
            }}
            onExportSave={handleExportSave}
            onImportSave={handleImportSave}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav" aria-label="เมนูหลัก">
        <div className="bottom-nav-inner">
          {NAV_TABS.map((t) => {
            const active = activeTab === t.id;
            const showDot =
              (t.id === 'focus' && timerRunning) ||
              (t.id === 'armory' && state.skillPoints > 0) ||
              (t.id === 'profile' && canEvolveNow);
            return (
              <button
                key={t.id}
                id={`nav-${t.id}`}
                onClick={() => {
                  setActiveTab(t.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`nav-item ${active ? 'active' : ''}`}
              >
                {showDot && <span className="nav-dot" />}
                <Icon name={t.icon} size={20} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <AudioMixerModal
        open={audioMixerOpen}
        state={state}
        ambientPreviewing={ambientPreviewing}
        timerRunning={timerRunning}
        onClose={() => setAudioMixerOpen(false)}
        onToggleBgm={handleToggleBgm}
        onSelectBgmTrack={handleSelectBgmTrack}
        onChangeBgmVolume={(vol) => setState((prev) => ({ ...prev, bgmVolume: vol }))}
        onToggleAmbientEnabled={handleToggleAmbientEnabled}
        onSelectAmbient={handleSelectAmbient}
        onToggleAmbientPreview={handleToggleAmbientPreview}
        onChangeAmbientVolume={(vol) => setState((prev) => ({ ...prev, ambientVolume: vol }))}
        onToggleSfx={() => setState((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))}
      />

      <ClassModal
        open={classModalOpen}
        allowClose={classModalAllowClose}
        initialHeroName={state.heroName}
        initialClassId={state.classId}
        onClose={() => setClassModalOpen(false)}
        onConfirm={(classId: MageClassId, heroName?: string) => {
          setState((prev) => {
            const tried = prev.classesTried?.includes(classId)
              ? prev.classesTried
              : [...(prev.classesTried || []), classId];
            const next: GameState = {
              ...prev,
              classId,
              classesTried: tried,
              heroName: heroName || prev.heroName,
              armedSpellSlot: 'none',
              onboarded: true,
            };
            next.maxMana = getEffectiveMaxMana(next);
            next.mana = Math.min(next.mana, next.maxMana);
            return next;
          });
          setClassModalOpen(false);
          const previewInfo = getClassDisplayInfo({ ...state, classId });
          showToast(`เลือกสาย ${previewInfo.name} (${previewInfo.enName}) แล้ว!`, 'sparkles');
        }}
      />

      <EvolutionModal info={evolutionPopup} onClose={() => setEvolutionPopup(null)} />

      <ResultModal
        summary={resultSummary}
        currentMana={state.mana}
        maxMana={state.maxMana}
        nextBreakSuggestion={nextBreakSuggestion}
        shortBreakMins={state.shortBreakMinutes}
        longBreakMins={state.longBreakMinutes}
        onClose={() => setResultSummary(null)}
        onStartSuggestedBreak={(mode) => {
          setResultSummary(null);
          setActiveTab('focus');
          startTimerForMode(mode);
        }}
      />

      <CustomMinModal
        open={customMinOpen}
        currentMinutes={state.focusMinutes}
        onCancel={() => setCustomMinOpen(false)}
        onSave={(mins) => {
          setCustomMinOpen(false);
          handleSetFocusMinutes(mins);
        }}
      />

      <ConfirmModal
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
