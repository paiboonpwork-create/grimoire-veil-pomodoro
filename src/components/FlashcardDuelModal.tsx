import React, { useEffect, useMemo, useRef, useState } from 'react';
import { applyLeitnerReview } from '../data/flashcardStore';
import {
  formatClock,
  getClassDisplayInfo,
  getClassRank,
  getCurrentEncounter,
  getEquippedItems,
  getGlobalMasteryPassives,
} from '../engine/gameLogic';
import { tRecall } from '../i18n/translations';
import { audioEngine } from '../services/audioEngine';
import { triggerHaptic } from '../services/nativeBridge';
import type { AppLanguage, Flashcard, GameState } from '../types/game';
import { PixelBattleCanvas } from './PixelBattleCanvas';

interface FlashcardDuelModalProps {
  open: boolean;
  lang: AppLanguage;
  state: GameState;
  initialCards: Flashcard[];
  launchedFromBreak: boolean;
  breakRemainingSec: number;
  retreatPromptOpen: boolean;
  onRequestRetreat: () => void;
  onCancelRetreat: () => void;
  onConfirmRetreat: () => void;
  onCardReviewed: (updatedCard: Flashcard) => void;
  onDuelVictory: (summary: {
    totalJobXp: number;
    totalShards: number;
    accuracyPct: number;
    maxCombo: number;
    grantBreakBuff: boolean;
  }) => void;
  onOpenQuickJot: () => void;
  onClose: () => void;
}

interface ShuffledOption {
  text: string;
  origIndex: number;
}

function shuffleOptions(choices: string[]): ShuffledOption[] {
  const arr: ShuffledOption[] = choices.map((text, origIndex) => ({ text, origIndex }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const FlashcardDuelModal: React.FC<FlashcardDuelModalProps> = ({
  open,
  lang,
  state,
  initialCards,
  launchedFromBreak,
  breakRemainingSec,
  retreatPromptOpen,
  onRequestRetreat,
  onCancelRetreat,
  onConfirmRetreat,
  onCardReviewed,
  onDuelVictory,
  onOpenQuickJot,
  onClose,
}) => {
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [totalGoal, setTotalGoal] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [earnedJobXp, setEarnedJobXp] = useState(0);
  const [earnedShards, setEarnedShards] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [victory, setVictory] = useState(false);
  const [heroStrike, setHeroStrike] = useState<{ isCrit: boolean; key: number } | null>(null);
  const [enemyStrike, setEnemyStrike] = useState<{ key: number } | null>(null);
  const [turnSeed, setTurnSeed] = useState(0);
  const autoTimerRef = useRef<number | null>(null);
  const victoryFiredRef = useRef(false);

  // Initialize duel batch whenever modal opens
  useEffect(() => {
    if (open) {
      setQueue([...initialCards]);
      setTotalGoal(initialCards.length);
      setClearedCount(0);
      setCombo(0);
      setMaxCombo(0);
      setAttempts(0);
      setCorrectAttempts(0);
      setEarnedJobXp(0);
      setEarnedShards(0);
      setRevealed(false);
      setSelectedOptIdx(null);
      setAnswerState('idle');
      setVictory(false);
      setHeroStrike(null);
      setEnemyStrike(null);
      setTurnSeed((s) => s + 1);
      victoryFiredRef.current = false;
    }
    return () => {
      if (autoTimerRef.current) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [open, initialCards]);

  const currentCard = queue[0] || null;
  const isMcq = Boolean(currentCard?.choices && currentCard.choices.length === 4 && typeof currentCard.correctIndex === 'number');

  const shuffledOpts = useMemo(() => {
    if (!isMcq || !currentCard?.choices) return [];
    return shuffleOptions(currentCard.choices);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, turnSeed, isMcq]);

  const useCompactGrid = useMemo(() => {
    if (!isMcq || shuffledOpts.length !== 4) return false;
    return shuffledOpts.every((o) => o.text.trim().length <= 18);
  }, [isMcq, shuffledOpts]);

  const advanceToNext = (wasCorrect: boolean, card: Flashcard, nextEarnedJobXp: number, nextEarnedShards: number, nextAttempts: number, nextCorrect: number, nextMaxCombo: number) => {
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setQueue((prev) => {
      const rest = prev.slice(1);
      if (!wasCorrect) {
        // Re-queue 2-3 slots later in the same duel until answered correctly
        const insertAt = Math.min(rest.length, rest.length >= 2 ? 2 + (rest.length >= 3 ? 1 : 0) : rest.length);
        const updated = [...rest];
        updated.splice(insertAt, 0, card);
        return updated;
      }
      if (rest.length === 0 && !victoryFiredRef.current) {
        victoryFiredRef.current = true;
        setVictory(true);
        const accuracyPct = nextAttempts > 0 ? Math.round((nextCorrect / nextAttempts) * 100) : 100;
        const clearBonusJobXp = launchedFromBreak ? 25 : 40;
        const clearBonusShards = launchedFromBreak ? 10 : 18;
        const finalJobXp = nextEarnedJobXp + clearBonusJobXp;
        const finalShards = nextEarnedShards + clearBonusShards;
        setEarnedJobXp(finalJobXp);
        setEarnedShards(finalShards);
        audioEngine.playBossDefeat();
        void triggerHaptic('success');
        onDuelVictory({
          totalJobXp: finalJobXp,
          totalShards: finalShards,
          accuracyPct,
          maxCombo: nextMaxCombo,
          grantBreakBuff: launchedFromBreak,
        });
      }
      return rest;
    });
    setRevealed(false);
    setSelectedOptIdx(null);
    setAnswerState('idle');
    setTurnSeed((s) => s + 1);
  };

  const handleResolveAnswer = (isCorrect: boolean, pickedOrigIdx?: number) => {
    if (!currentCard || answerState !== 'idle') return;
    if (typeof pickedOrigIdx === 'number') setSelectedOptIdx(pickedOrigIdx);

    const updatedCard = applyLeitnerReview(currentCard, isCorrect);
    onCardReviewed(updatedCard);

    const nextAttempts = attempts + 1;
    const nextCorrect = correctAttempts + (isCorrect ? 1 : 0);
    setAttempts(nextAttempts);
    setCorrectAttempts(nextCorrect);

    if (isCorrect) {
      const nextCombo = combo + 1;
      const nextMax = Math.max(maxCombo, nextCombo);
      const isCrit = nextCombo >= 3;
      const gainAbp = isCrit ? 18 : 12;
      const gainShards = isCrit ? 5 : 3;
      const nextAbp = earnedJobXp + gainAbp;
      const nextShards = earnedShards + gainShards;

      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setClearedCount((c) => Math.min(totalGoal, c + 1));
      setEarnedJobXp(nextAbp);
      setEarnedShards(nextShards);
      setAnswerState('correct');
      setHeroStrike({ isCrit, key: Date.now() });
      audioEngine.playHit(isCrit);
      void triggerHaptic(isCrit ? 'heavy' : 'medium');

      if (!isMcq) {
        // Standard flashcard advances smoothly right after showing hit
        autoTimerRef.current = window.setTimeout(() => {
          advanceToNext(true, updatedCard, nextAbp, nextShards, nextAttempts, nextCorrect, nextMax);
        }, 650);
      } else if (autoAdvance) {
        autoTimerRef.current = window.setTimeout(() => {
          advanceToNext(true, updatedCard, nextAbp, nextShards, nextAttempts, nextCorrect, nextMax);
        }, 1500);
      }
    } else {
      setCombo(0);
      setAnswerState('wrong');
      setEnemyStrike({ key: Date.now() });
      audioEngine.playHit(false);
      void triggerHaptic('light');

      if (!isMcq) {
        autoTimerRef.current = window.setTimeout(() => {
          advanceToNext(false, updatedCard, earnedJobXp, earnedShards, nextAttempts, nextCorrect, maxCombo);
        }, 700);
      }
    }
  };

  if (!open) return null;

  const classInfo = getClassDisplayInfo(state);
  const enc = getCurrentEncounter(state);
  const remainingCards = Math.max(0, totalGoal - clearedCount);
  const accuracyPct = attempts > 0 ? Math.round((correctAttempts / attempts) * 100) : 100;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        height: '100dvh',
        zIndex: 100,
        background: 'linear-gradient(180deg, #0b0916 0%, #130f26 100%)',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 'calc(8px + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))',
        paddingLeft: 12,
        paddingRight: 12,
        gap: 8,
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* ZONE 1: Top Status Bar (~8%) */}
      <div
        style={{
          flex: '0 0 auto',
          minHeight: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <button
          onClick={victory ? onClose : onRequestRetreat}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(255,255,255,0.06)',
            color: '#e2e8f0',
            fontSize: 15,
            fontWeight: 800,
            cursor: 'pointer',
          }}
          aria-label="Retreat"
        >
          ✕
        </button>

        <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            {Math.min(totalGoal, clearedCount + (victory ? 0 : 1))}/{totalGoal}
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: 999,
              background: combo >= 3 ? 'rgba(251, 191, 36, 0.24)' : 'rgba(249, 115, 22, 0.16)',
              color: combo >= 3 ? '#fde047' : '#fdba74',
              border: combo >= 3 ? '1px solid rgba(250, 204, 21, 0.55)' : '1px solid rgba(249, 115, 22, 0.35)',
            }}
          >
            🔥 x{combo}
          </span>
        </div>

        {launchedFromBreak && breakRemainingSec > 0 ? (
          <span
            className="tabular-nums"
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: '4px 9px',
              borderRadius: 999,
              background: 'rgba(56, 189, 248, 0.18)',
              color: '#7dd3fc',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              whiteSpace: 'nowrap',
            }}
          >
            ☕ {tRecall(lang, 'breakTimerPill')} {formatClock(breakRemainingSec)}
          </span>
        ) : (
          <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 800, color: '#fbbf24' }}>
            ★ +{earnedJobXp} ABP
          </span>
        )}
      </div>

      {/* ZONE 2: Battle Stage (~28%) */}
      <div style={{ flex: '0 0 28%', minHeight: 148, maxHeight: 225, width: '100%' }}>
        <PixelBattleCanvas
          isVisible={open}
          mageClass={classInfo.cls}
          classRank={classInfo.rank}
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
          heroAttackPower={50}
          encounter={enc}
          heroName={state.heroName}
          activePetId={state.activePetId}
          villageLevels={state.villageLevels}
          ambientEnabled={state.ambientEnabled}
          ambientSound={state.ambientSound}
          currentBossDamage={0}
          timerRunning={false}
          timerPaused={false}
          isBreak={false}
          armedSpellSlot="basic"
          themeMode="dark"
          reduceMotion={Boolean(state.reduceMotion)}
          lang={lang}
          lastHitEffect={null}
          duelMode={{
            remainingCards,
            totalCards: Math.max(1, totalGoal),
            heroStrike,
            enemyStrike,
          }}
        />
      </div>

      {victory ? (
        /* VICTORY SCREEN (fills Zones 3 + 4 cleanly) */
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
            padding: 18,
            borderRadius: 16,
            background: 'rgba(24, 19, 44, 0.92)',
            border: '1.5px solid rgba(251, 191, 36, 0.5)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 34 }}>🏆</div>
          <h2 className="font-display" style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#fef08a' }}>
            {tRecall(lang, 'victoryTitle')}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, width: '100%', maxWidth: 380 }}>
            <div style={{ padding: 10, borderRadius: 12, background: 'rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700 }}>{tRecall(lang, 'accuracyLabel')}</div>
              <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 900, color: '#34d399', marginTop: 2 }}>{accuracyPct}%</div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: 'rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700 }}>{tRecall(lang, 'maxComboLabel')}</div>
              <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 900, color: '#fb923c', marginTop: 2 }}>🔥 x{maxCombo}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: 'rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700 }}>{tRecall(lang, 'rewardsLabel')}</div>
              <div className="tabular-nums" style={{ fontSize: 13, fontWeight: 900, color: '#fbbf24', marginTop: 4 }}>
                +{earnedJobXp} ABP · +{earnedShards}✦
              </div>
            </div>
          </div>

          {launchedFromBreak && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                background: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                color: '#6ee7b7',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {tRecall(lang, 'breakBuffAwarded')}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 380, marginTop: 4 }}>
            <button
              onClick={onOpenQuickJot}
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                border: '1px solid rgba(168, 85, 247, 0.55)',
                background: 'rgba(168, 85, 247, 0.18)',
                color: '#e9d5ff',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ✍️ {tRecall(lang, 'quickJotBtn')}
            </button>
            <button
              className="btn-primary"
              onClick={onClose}
              style={{ padding: '12px 14px', borderRadius: 12, fontSize: 13, fontWeight: 800 }}
            >
              {tRecall(lang, 'returnBtn')}
            </button>
          </div>
        </div>
      ) : currentCard ? (
        <>
          {/* ZONE 3: Question Box (~24%, internal scroll for long Thai legal/study text) */}
          <div
            onClick={() => {
              if (!isMcq && !revealed) setRevealed(true);
            }}
            style={{
              flex: '0 0 24%',
              minHeight: 112,
              overflowY: 'auto',
              padding: '12px 14px',
              borderRadius: 14,
              background: 'linear-gradient(180deg, rgba(28, 22, 50, 0.96), rgba(18, 14, 34, 0.98))',
              border: revealed && !isMcq
                ? '1.5px solid rgba(251, 191, 36, 0.65)'
                : '1.5px solid rgba(168, 85, 247, 0.45)',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              cursor: !isMcq && !revealed ? 'pointer' : 'default',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.05em', color: '#c084fc', textTransform: 'uppercase' }}>
                {revealed && !isMcq ? tRecall(lang, 'answerHeader') : tRecall(lang, 'questionHeader')} · {tRecall(lang, 'boxLabel')} {currentCard.box}
              </span>
              {answerState === 'correct' && combo >= 3 && (
                <span style={{ fontSize: 10, fontWeight: 900, color: '#fde047' }}>{tRecall(lang, 'critHitBadge')}</span>
              )}
            </div>

            <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.58, color: '#f8fafc', whiteSpace: 'pre-wrap' }}>
              {currentCard.front}
            </div>

            {!isMcq && revealed && (
              <div
                style={{
                  marginTop: 6,
                  paddingTop: 8,
                  borderTop: '1px dashed rgba(251, 191, 36, 0.35)',
                  fontSize: 14,
                  fontWeight: 600,
                  lineHeight: 1.55,
                  color: '#fef08a',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {currentCard.back}
              </div>
            )}

            {!isMcq && !revealed && (
              <div style={{ marginTop: 'auto', fontSize: 11, color: '#94a3b8', fontWeight: 700, textAlign: 'center' }}>
                👆 {tRecall(lang, 'tapToReveal')}
              </div>
            )}
          </div>

          {/* ZONE 4: Thumb Answer Zone (~40%) */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              overflowY: 'auto',
            }}
          >
            {isMcq ? (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: useCompactGrid ? '1fr 1fr' : '1fr',
                    gap: 8,
                  }}
                >
                  {shuffledOpts.map((opt, idx) => {
                    const isTrue = opt.origIndex === currentCard.correctIndex;
                    const isPicked = selectedOptIdx === opt.origIndex;
                    let bg = 'rgba(30, 25, 54, 0.92)';
                    let border = '1.5px solid rgba(148, 163, 184, 0.25)';
                    let color = '#f1f5f9';

                    if (answerState !== 'idle') {
                      if (isTrue) {
                        bg = 'rgba(16, 185, 129, 0.24)';
                        border = '1.5px solid #34d399';
                        color = '#ecfdf5';
                      } else if (isPicked && !isTrue) {
                        bg = 'rgba(239, 68, 68, 0.25)';
                        border = '1.5px solid #f87171';
                        color = '#fef2f2';
                      } else {
                        bg = 'rgba(15, 23, 42, 0.5)';
                        color = '#94a3b8';
                      }
                    }

                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={`${currentCard.id}_${opt.origIndex}`}
                        disabled={answerState !== 'idle'}
                        onClick={() => handleResolveAnswer(isTrue, opt.origIndex)}
                        style={{
                          textAlign: 'left',
                          padding: useCompactGrid ? '12px 12px' : '11px 13px',
                          borderRadius: 12,
                          background: bg,
                          border,
                          color,
                          fontSize: 13.5,
                          fontWeight: 700,
                          lineHeight: 1.45,
                          cursor: answerState === 'idle' ? 'pointer' : 'default',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 9,
                        }}
                      >
                        <span
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 7,
                            background: 'rgba(255,255,255,0.1)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11,
                            fontWeight: 900,
                            flexShrink: 0,
                          }}
                        >
                          {letter}
                        </span>
                        <span style={{ flex: 1 }}>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation & Next Button after MCQ tap */}
                {answerState !== 'idle' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 'auto' }}>
                    {currentCard.explanation && (
                      <div
                        style={{
                          padding: '8px 11px',
                          borderRadius: 10,
                          background: answerState === 'correct' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                          border: `1px solid ${answerState === 'correct' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(248, 113, 113, 0.4)'}`,
                          fontSize: 12,
                          lineHeight: 1.45,
                          color: '#e2e8f0',
                        }}
                      >
                        <strong>{tRecall(lang, 'explanationLabel')}:</strong> {currentCard.explanation}
                      </div>
                    )}
                    {answerState === 'wrong' && (
                      <div style={{ fontSize: 11, color: '#fca5a5', fontWeight: 700 }}>
                        {tRecall(lang, 'requeuedHint')}
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#cbd5e1', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={autoAdvance}
                          onChange={(e) => setAutoAdvance(e.target.checked)}
                        />
                        {tRecall(lang, 'autoAdvanceLabel')}
                      </label>
                      <button
                        className="btn-primary"
                        onClick={() =>
                          advanceToNext(
                            answerState === 'correct',
                            applyLeitnerReview(currentCard, answerState === 'correct'),
                            earnedJobXp,
                            earnedShards,
                            attempts,
                            correctAttempts,
                            maxCombo
                          )
                        }
                        style={{ padding: '10px 18px', borderRadius: 12, fontSize: 13.5, fontWeight: 800 }}
                      >
                        {tRecall(lang, 'nextCardBtn')}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : !revealed ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <button
                  className="btn-primary"
                  onClick={() => setRevealed(true)}
                  style={{ width: '100%', padding: '16px 18px', borderRadius: 14, fontSize: 15, fontWeight: 800 }}
                >
                  📖 {tRecall(lang, 'tapToReveal')}
                </button>
              </div>
            ) : (
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center' }}>
                <button
                  disabled={answerState !== 'idle'}
                  onClick={() => handleResolveAnswer(false)}
                  style={{
                    height: 76,
                    borderRadius: 14,
                    border: '1.5px solid rgba(248, 113, 113, 0.55)',
                    background: 'rgba(239, 68, 68, 0.18)',
                    color: '#fecaca',
                    fontSize: 15,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {tRecall(lang, 'needsReviewBtn')}
                </button>
                <button
                  disabled={answerState !== 'idle'}
                  onClick={() => handleResolveAnswer(true)}
                  style={{
                    height: 76,
                    borderRadius: 14,
                    border: '1.5px solid rgba(52, 211, 153, 0.65)',
                    background: 'rgba(16, 185, 129, 0.24)',
                    color: '#d1fae5',
                    fontSize: 15,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {tRecall(lang, 'rememberedBtn')}
                </button>
              </div>
            )}
          </div>
        </>
      ) : null}

      {/* Retreat Confirmation Dialog (triggered by ✕ or Android Hardware Back) */}
      {retreatPromptOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(5, 4, 12, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div className="surface-card" style={{ width: '100%', maxWidth: 340, padding: 18 }}>
            <h3 className="font-display" style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
              {tRecall(lang, 'retreatTitle')}
            </h3>
            <p style={{ margin: '8px 0 16px', fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {tRecall(lang, 'retreatBody')}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button className="btn-subtle" onClick={onCancelRetreat} style={{ padding: '10px 12px', borderRadius: 11 }}>
                {tRecall(lang, 'continueDuel')}
              </button>
              <button className="btn-danger" onClick={onConfirmRetreat} style={{ padding: '10px 12px', borderRadius: 11 }}>
                {tRecall(lang, 'retreatConfirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
