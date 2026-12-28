import React, { useState } from 'react';
import { CHAPTERS } from '../data/gameData';
import {
  ENDLESS_REALM_META,
  ENDLESS_TOWER_ROSTER,
  getEndlessRealmForFloor,
  getRaidPhaseInfo,
  RAID_BOSSES,
} from '../data/raidEndlessData';
import {
  getAllEncountersFlat,
  getCategoryLabel,
  getCurrentEncounter,
  getEncounterImage,
  getEncounterXpModifier,
  getEndlessEncounter,
  getTierMeta,
  isStoryCompleted,
} from '../engine/gameLogic';
import { localizeChapterName, localizeEncounter, tx } from '../i18n/translations';
import type {
  AdventureMode,
  AppLanguage,
  DailyDungeonTier,
  GameState,
  RaidBossId,
  StudyContractId,
  VillageBuildingId,
} from '../types/game';
import { DailyDungeonCard, StudyContractsPanel, VillageBuilderPanel } from './ExpansionPanels';
import { Icon } from './Icon';
import { tRecall } from '../i18n/translations';

interface JourneyViewProps {
  state: GameState;
  onSelectChapter: (chapterId: number) => void;
  onSelectAdventureMode: (mode: AdventureMode, raidBossId?: RaidBossId, jumpToFocus?: boolean) => void;
  onGoFocus: () => void;
  onArmDailyDungeon: (tier: DailyDungeonTier) => void;
  onCancelDailyDungeon: () => void;
  onUpgradeVillage: (id: VillageBuildingId) => void;
  onClaimGardenPotions: () => void;
  onSelectStudyContract: (contractId: StudyContractId | null) => void;
  recallDueCount: number;
  recallTotalCount: number;
  onStartRecallDuel: (limit: number, deckId?: string | null) => void;
  onOpenRecallManager: () => void;
}

export const JourneyView: React.FC<JourneyViewProps> = ({
  state,
  onSelectChapter,
  onSelectAdventureMode,
  onGoFocus: _onGoFocus,
  onArmDailyDungeon,
  onCancelDailyDungeon,
  onUpgradeVillage,
  onClaimGardenPotions,
  onSelectStudyContract,
  recallDueCount,
  recallTotalCount,
  onStartRecallDuel,
  onOpenRecallManager,
}) => {
  const [viewMode, setViewMode] = useState<'daily_village' | 'campaign' | 'raid_tower' | 'bestiary'>(
    state.adventureMode === 'raid' || state.adventureMode === 'endless' ? 'raid_tower' : 'daily_village'
  );

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const currentEnc = getCurrentEncounter(state);
  const allFlat = getAllEncountersFlat();
  const endlessUnlocked = true; // Endless Tower is playable anytime alongside Campaign!
  const storyCompleted = isStoryCompleted(state);
  const viewingEndless = state.selectedChapterId === 99;

  const viewChapter = CHAPTERS.find((c) => c.id === state.selectedChapterId) || CHAPTERS[0];
  const firstInChapIdx = viewingEndless
    ? allFlat.length
    : allFlat.findIndex((e) => e.chapterId === viewChapter.id);

  const featuredEnc = viewingEndless
    ? getEndlessEncounter(state.endlessFloor || 1)
    : !currentEnc.isRaid && !currentEnc.isEndless && currentEnc.chapterId === viewChapter.id
      ? currentEnc
      : {
          ...viewChapter.encounters[0],
          chapterId: viewChapter.id,
          chapterRoman: viewChapter.roman,
          chapterName: viewChapter.name,
          chapterEn: viewChapter.enName,
          chapterTint: viewChapter.tint,
          indexInChapter: 1,
          totalInChapter: viewChapter.encounters.length,
          flatIndex: firstInChapIdx,
        };

  const featuredLoc = localizeEncounter(featuredEnc, lang);
  const tierMeta = getTierMeta(featuredEnc.tier, lang);
  const isFeaturedDefeated = !viewingEndless && state.defeatedBossIds.includes(featuredEnc.id);
  const isFeaturedLocked = viewingEndless ? false : featuredEnc.flatIndex > state.currentEncounterIndex && !storyCompleted;
  const currentDmg = isFeaturedDefeated
    ? featuredEnc.maxHp
    : viewingEndless
      ? state.endlessBossDamage || 0
      : featuredEnc.flatIndex === state.currentEncounterIndex
        ? state.currentBossDamage
        : 0;
  const hpRemaining = Math.max(0, featuredEnc.maxHp - currentDmg);
  const hpPct = Math.min(100, Math.round((currentDmg / featuredEnc.maxHp) * 100));

  const endlessEnc = getEndlessEncounter(state.endlessFloor || 1);
  const endlessDmg = state.endlessBossDamage || 0;
  const endlessPct = Math.min(100, Math.round((endlessDmg / endlessEnc.maxHp) * 100));
  const endlessRealm = ENDLESS_REALM_META[getEndlessRealmForFloor(state.endlessFloor || 1)];

  const discoveredCount = allFlat.filter(
    (e) => e.flatIndex <= state.currentEncounterIndex || state.defeatedBossIds.includes(e.id) || storyCompleted
  ).length;

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header>
        <p className="eyebrow">
          {tx(lang, 'WORLD RAID · หอคอยอนันต์ · 10 บท (60 ด่าน) & หมู่บ้าน', 'WORLD RAID · ENDLESS TOWER · 10 CHAPTERS (60 STAGES)')}
        </p>
        <h1 className="font-display page-title">{tx(lang, 'แผนที่ผจญภัย', 'Adventure Map')}</h1>
      </header>

      {/* 4-Tab Switcher: Daily/Town · Raid & Tower · Campaign · Bestiary */}
      <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <button
          id="journeyTabDailyVillage"
          onClick={() => setViewMode('daily_village')}
          className={`segmented-btn ${viewMode === 'daily_village' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, '🏰 ดัน/เมือง', '🏰 Daily')}
        </button>
        <button
          id="journeyTabRaidTower"
          onClick={() => setViewMode('raid_tower')}
          className={`segmented-btn ${viewMode === 'raid_tower' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, '🔥 เรด/หอคอย', '🔥 Raid/∞')}
        </button>
        <button
          id="journeyTabCampaign"
          onClick={() => setViewMode('campaign')}
          className={`segmented-btn ${viewMode === 'campaign' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, '🗺️ เนื้อเรื่อง', '🗺️ Story')}
        </button>
        <button
          id="journeyTabBestiary"
          onClick={() => setViewMode('bestiary')}
          className={`segmented-btn ${viewMode === 'bestiary' ? 'active' : ''}`}
          style={{ fontSize: 10.5, padding: '7px 3px' }}
        >
          {tx(lang, `📖 อสูร`, `📖 Lore`)}
        </button>
      </div>

      {/* Global Active Special Mode Strip: 1-tap instant return to Story Campaign from ANY sub-tab! */}
      {(state.adventureMode !== 'campaign' || state.armedDailyDungeonTier !== null) && (
        <div
          className="surface-card"
          style={{
            padding: '8px 11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            borderColor: state.armedDailyDungeonTier
              ? 'rgba(168, 85, 247, 0.5)'
              : state.adventureMode === 'raid'
                ? 'rgba(244, 63, 94, 0.5)'
                : 'rgba(56, 189, 248, 0.5)',
            background: state.armedDailyDungeonTier
              ? 'rgba(168, 85, 247, 0.1)'
              : state.adventureMode === 'raid'
                ? 'rgba(244, 63, 94, 0.1)'
                : 'rgba(56, 189, 248, 0.1)',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-main)', minWidth: 0 }}>
            {state.armedDailyDungeonTier
              ? tx(
                  lang,
                  `🏰 โหมดปัจจุบัน: ดันเจี้ยนรายวัน (${state.armedDailyDungeonTier.toUpperCase()})`,
                  `🏰 Active: Daily Dungeon (${state.armedDailyDungeonTier.toUpperCase()})`
                )
              : state.adventureMode === 'raid'
                ? tx(lang, '🔥 โหมดปัจจุบัน: World Raid Boss', '🔥 Active: World Raid Boss')
                : tx(lang, `∞ โหมดปัจจุบัน: หอคอยอนันต์ (ชั้น ${state.endlessFloor})`, `∞ Active: Endless Tower (F${state.endlessFloor})`)}
          </div>
          <button
            id="journeyQuickBackToStoryBtn"
            onClick={() => {
              onSelectAdventureMode('campaign');
              setViewMode('campaign');
            }}
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              padding: '5px 10px',
              borderRadius: 999,
              flexShrink: 0,
              background: 'var(--chip-gold-active-bg)',
              color: 'var(--chip-gold-active-text)',
              border: '1px solid var(--chip-gold-border)',
            }}
          >
            {tx(lang, '← กลับโหมดเนื้อเรื่อง', '← Back to Story')}
          </button>
        </div>
      )}

      {viewMode === 'daily_village' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Grimoire Recall (Active Recall Battle Mode) Entry Card */}
          <section
            className="surface-card"
            style={{
              padding: 14,
              border: '1.5px solid rgba(168, 85, 247, 0.5)',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(56, 189, 248, 0.08))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="swords" size={18} style={{ color: '#c084fc' }} />
                <h3 className="font-display" style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                  {tRecall(lang, 'title')}
                </h3>
              </div>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: '2px 9px',
                  borderRadius: 999,
                  background: recallDueCount > 0 ? 'var(--chip-gold-bg)' : 'var(--bg-subtle)',
                  color: recallDueCount > 0 ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {tRecall(lang, 'dueCardsBadge')}: {recallDueCount} · {tRecall(lang, 'totalCardsLabel')}: {recallTotalCount}
              </span>
            </div>
            <p style={{ margin: '5px 0 11px', fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {tRecall(lang, 'subtitle')}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                className="btn-primary"
                disabled={recallTotalCount === 0}
                onClick={() => onStartRecallDuel(10, null)}
                style={{
                  padding: '9px 12px',
                  borderRadius: 11,
                  fontSize: 12,
                  fontWeight: 800,
                  opacity: recallTotalCount === 0 ? 0.45 : 1,
                }}
              >
                ⚔️ {tRecall(lang, 'freeDuelBtn')}
              </button>
              <button
                className="btn-subtle"
                onClick={onOpenRecallManager}
                style={{
                  padding: '9px 12px',
                  borderRadius: 11,
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                📚 {tRecall(lang, 'manageDecksBtn')}
              </button>
            </div>
          </section>

          <DailyDungeonCard
            state={state}
            lang={lang}
            onArmDailyDungeon={onArmDailyDungeon}
            onCancelDailyDungeon={onCancelDailyDungeon}
          />
          <StudyContractsPanel
            state={state}
            lang={lang}
            onSelectStudyContract={onSelectStudyContract}
          />
          <VillageBuilderPanel
            state={state}
            lang={lang}
            onUpgradeBuilding={onUpgradeVillage}
            onClaimGardenPotions={onClaimGardenPotions}
          />
        </div>
      ) : viewMode === 'raid_tower' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Active Mode Quick Status Banner */}
          <div
            className="surface-card"
            style={{
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              borderColor:
                state.adventureMode === 'raid'
                  ? 'rgba(244, 63, 94, 0.45)'
                  : state.adventureMode === 'endless'
                    ? 'rgba(56, 189, 248, 0.45)'
                    : 'var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-main)' }}>
              {state.adventureMode === 'raid'
                ? tx(lang, '🔥 โหมดปัจจุบัน: World Raid Boss', '🔥 Active Mode: World Raid Boss')
                : state.adventureMode === 'endless'
                  ? tx(lang, `∞ โหมดปัจจุบัน: หอคอยอนันต์ (ชั้น ${state.endlessFloor})`, `∞ Active Mode: Endless Tower (F${state.endlessFloor})`)
                  : tx(lang, '🗺️ โหมดปัจจุบัน: เนื้อเรื่องหลัก (Campaign)', '🗺️ Active Mode: Main Campaign')}
            </div>
            {state.adventureMode !== 'campaign' && (
              <button
                onClick={() => onSelectAdventureMode('campaign')}
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {tx(lang, 'กลับเนื้อเรื่อง', 'Back to Story')}
              </button>
            )}
          </div>

          {/* ENDLESS ASCENSION TOWER CARD */}
          <section
            className="surface-card surface-card-gold"
            style={{
              padding: 15,
              display: 'flex',
              flexDirection: 'column',
              gap: 11,
              borderColor: state.adventureMode === 'endless' ? '#38bdf8' : 'var(--border-gold)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <p className="eyebrow" style={{ color: endlessRealm.accent }}>
                  ∞ ENDLESS ASCENSION TOWER · {lang === 'en' ? endlessRealm.enName : endlessRealm.thName}
                </p>
                <h2 className="font-display" style={{ fontSize: 21, fontWeight: 700, margin: '2px 0 0', color: 'var(--text-main)' }}>
                  {tx(lang, `หอคอยอนันต์ · ชั้นที่ ${state.endlessFloor}`, `Endless Tower · Floor ${state.endlessFloor}`)}
                </h2>
                <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '3px 0 0', lineHeight: 1.45 }}>
                  {lang === 'en' ? endlessRealm.descEn : endlessRealm.descTh}
                </p>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>{tx(lang, 'พิชิตแล้ว', 'Cleared')}</div>
                <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800, color: '#38bdf8' }}>
                  {state.endlessClearedCount}F
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 16,
                  background: 'radial-gradient(circle at center, #1b285c 0%, #090d24 100%)',
                  border: `1.5px solid ${endlessRealm.accent}`,
                  overflow: 'hidden',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={getEncounterImage(endlessEnc)}
                  alt={endlessEnc.name}
                  className="boss-blend"
                  style={{ width: '96%', height: '96%', objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className={`tier-badge ${getTierMeta(endlessEnc.tier, lang).colorClass}`} style={{ padding: '1px 7px', fontSize: 9 }}>
                    {getTierMeta(endlessEnc.tier, lang).label}
                  </span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-emerald-accent)' }}>
                    {tx(lang, 'แพ้ทาง:', 'Weak:')} {getCategoryLabel(endlessEnc.weaknessCategory, lang)}
                  </span>
                </div>
                <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: 'var(--text-main)' }}>
                  {lang === 'en' ? endlessEnc.name : endlessEnc.thName}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-gold-accent)', fontWeight: 700, marginTop: 2 }}>
                  +{endlessEnc.rewardXp} XP · +{endlessEnc.rewardShards}✦
                  {(state.endlessFloor || 1) % 5 === 0
                    ? tx(lang, ' · 🪨 โบนัสบอสชั้น 5!', ' · 🪨 5F Milestone Runes!')
                    : ''}
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
                <span className="tabular-nums">{endlessDmg} / {endlessEnc.maxHp} DMG</span>
                <span className="tabular-nums">{endlessPct}%</span>
              </div>
              <div className="progress-track" style={{ height: 8 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${endlessPct}%`, background: `linear-gradient(90deg, #38bdf8, ${endlessRealm.accent})` }}
                />
              </div>
            </div>

            <button
              id="enterEndlessTowerBtn"
              className="btn-gold"
              onClick={() => onSelectAdventureMode('endless', undefined, true)}
              style={{
                background: state.adventureMode === 'endless'
                  ? 'linear-gradient(135deg, #0284c7, #6366f1)'
                  : undefined,
                color: state.adventureMode === 'endless' ? '#ffffff' : undefined,
              }}
            >
              <Icon name="infinity" size={16} />
              <span>
                {state.adventureMode === 'endless'
                  ? tx(lang, `กำลังลุยหอคอยชั้น ${state.endlessFloor} — ไปลานโฟกัส!`, `Active: Tower F${state.endlessFloor} — Go Focus!`)
                  : tx(lang, `เข้าสู่หอคอยอนันต์ (ชั้น ${state.endlessFloor})`, `Enter Endless Tower (Floor ${state.endlessFloor})`)}
              </span>
            </button>
          </section>

          {/* WORLD RAID BOSSES SECTION (5 COLOSSAL RAIDS) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 2px 0' }}>
            <div>
              <p className="eyebrow" style={{ color: '#f43f5e' }}>WORLD RAID ARENAS · 5 ANCIENT TITANS</p>
              <h2 className="font-display" style={{ fontSize: 20, fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                {tx(lang, 'เรดบอสบรรพกาล (Multi-Phase Raid)', 'Ancient World Raids')}
              </h2>
            </div>
            <span
              className="tabular-nums"
              style={{
                fontSize: 11,
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(244, 63, 94, 0.35)',
                color: '#fb7185',
              }}
            >
              {tx(lang, `ปราบ ${state.totalRaidsCleared || 0} ครั้ง`, `${state.totalRaidsCleared || 0} Clears`)}
            </span>
          </div>

          {RAID_BOSSES.map((raid) => {
            const raidDmg = state.raidBossDamage?.[raid.id] || 0;
            const raidPct = Math.min(100, Math.round((raidDmg / raid.maxHp) * 100));
            const clears = state.raidBossClears?.[raid.id] || 0;
            const isSelected = state.adventureMode === 'raid' && state.activeRaidBossId === raid.id;
            const phaseInfo = getRaidPhaseInfo(raidDmg, raid.maxHp, raid.id, lang);

            return (
              <section
                key={raid.id}
                className="surface-card"
                style={{
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  borderColor: isSelected ? raid.accent : 'var(--border-subtle)',
                  boxShadow: isSelected ? `0 0 0 1px ${raid.accent}55` : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 16,
                      background: 'radial-gradient(circle at center, #251533 0%, #0d0714 100%)',
                      border: `1.5px solid ${raid.accent}`,
                      overflow: 'hidden',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={getEncounterImage({ id: raid.id, spriteId: raid.id, tier: 'boss', artKind: raid.artKind })}
                      alt={raid.name}
                      className="boss-blend"
                      style={{ width: '98%', height: '98%', objectFit: 'contain' }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 9,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: `${raid.accent}22`,
                          color: raid.accent,
                          border: `1px solid ${raid.accent}55`,
                        }}
                      >
                        {phaseInfo.label}
                      </span>
                      <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                        Lv.{raid.recommendedLevel}+
                      </span>
                      {clears > 0 && (
                        <span style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--text-emerald-accent)' }}>
                          · 🏆 x{clears}
                        </span>
                      )}
                    </div>
                    <div className="font-display" style={{ fontSize: 18, fontWeight: 700, marginTop: 2, color: 'var(--text-main)' }}>
                      {lang === 'en' ? raid.name : raid.thName}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 1 }}>
                      🗺️ {lang === 'en' ? raid.arenaEnName : raid.arenaThName} ·{' '}
                      <span style={{ color: 'var(--text-emerald-accent)', fontWeight: 700 }}>
                        {tx(lang, 'แพ้', 'Weak:')} {getCategoryLabel(raid.weaknessCategory, lang)}
                      </span>
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
                  {phaseInfo.callout}
                </p>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontWeight: 700, marginBottom: 4 }}>
                    <span className="tabular-nums" style={{ color: 'var(--text-main)' }}>
                      {raidDmg} / {raid.maxHp} HP ({raidPct}%)
                    </span>
                    <span style={{ color: 'var(--text-gold-accent)' }}>
                      +{raid.rewardXp} XP · +{raid.rewardShards}✦ · +{raid.bonusRunes}🪨
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 8 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${raidPct}%`,
                        background: `linear-gradient(90deg, ${raid.accent}, #f43f5e)`,
                      }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => onSelectAdventureMode('raid', raid.id, true)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    background: isSelected ? `linear-gradient(135deg, ${raid.accent}, #e11d48)` : 'var(--bg-inset)',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                    border: `1px solid ${isSelected ? raid.accent : 'var(--border-subtle)'}`,
                  }}
                >
                  <Icon name="flame" size={14} />
                  <span>
                    {isSelected
                      ? tx(lang, 'กำลังล่าเรดบอสนี้ — ไปลานโฟกัส!', 'Active Raid — Enter Focus Arena!')
                      : tx(lang, 'เลือกท้าดวลเรดบอสนี้', 'Challenge This Raid Boss')}
                  </span>
                </button>
              </section>
            );
          })}
        </div>
      ) : viewMode === 'bestiary' ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="surface-card surface-card-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                {tx(lang, 'GRIMOIRE BESTIARY · คัมภีร์อสูร 42 ตน', 'GRIMOIRE BESTIARY · 42 CREATURES')}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                {tx(lang, 'บันทึกอสูรเนื้อเรื่อง 30 ตน + หอคอยอนันต์ 7 ตน + เรดบอสยักษ์ 5 ตน', '30 Story Foes + 7 Endless Tower Guardians + 5 World Raid Titans.')}
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-gold-accent)', paddingLeft: 8 }}>
              {state.defeatedBossIds.length + (state.totalRaidsCleared || 0)}
            </div>
          </div>

          {/* Raid & Endless Tower Exclusive Creatures Showcase */}
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#f43f5e', marginTop: 4 }}>
            🔥 {tx(lang, 'เรดบอส & อสูรหอคอยอนันต์ (12 ตนพิเศษ)', 'WORLD RAID & ENDLESS TOWER CREATURES (12)')}
          </div>
          {[
            ...RAID_BOSSES.map((r) => ({
              id: r.id,
              spriteId: r.id,
              tier: 'boss' as const,
              artKind: r.artKind,
              name: r.name,
              thName: r.thName,
              maxHp: r.maxHp,
              weaknessCategory: r.weaknessCategory,
              lore: lang === 'en' ? r.enLore : r.thLore,
              badge: lang === 'en' ? 'WORLD RAID' : 'เรดบอส',
              kills: state.raidBossClears?.[r.id] || state.bestiaryKills[r.id] || 0,
            })),
            ...ENDLESS_TOWER_ROSTER.map((m) => ({
              id: m.spriteId,
              spriteId: m.spriteId,
              tier: m.tier,
              artKind: m.artKind,
              name: m.name,
              thName: m.thName,
              maxHp: 0,
              weaknessCategory: m.weaknessCategory,
              lore: lang === 'en' ? m.enLore : m.thLore,
              badge: lang === 'en' ? 'ENDLESS ∞' : 'หอคอย ∞',
              kills: state.bestiaryKills[m.spriteId] || 0,
            })),
          ].map((entry) => {
            const tMeta = getTierMeta(entry.tier, lang);
            return (
              <div
                key={entry.id}
                className="surface-card"
                style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 14,
                    background: 'radial-gradient(circle at center, #251538 0%, #10081c 100%)',
                    border: '1px solid var(--border-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={getEncounterImage({ id: entry.id, spriteId: entry.spriteId, tier: entry.tier, artKind: entry.artKind })}
                    alt={entry.name}
                    className="boss-blend"
                    style={{ width: '94%', height: '94%', objectFit: 'contain' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`tier-badge ${tMeta.colorClass}`} style={{ padding: '1px 7px', fontSize: 9 }}>
                      {entry.badge} · {tMeta.label}
                    </span>
                    <span className="tabular-nums" style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {entry.maxHp > 0 ? `${entry.maxHp} HP` : tx(lang, 'ปรับตามชั้น', 'Scales/Floor')}
                    </span>
                  </div>
                  <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: 'var(--text-main)' }}>
                    {lang === 'en' ? entry.name : entry.thName}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-emerald-accent)', fontWeight: 700, marginTop: 2 }}>
                    {tx(lang, `แพ้ทาง: "${getCategoryLabel(entry.weaknessCategory, lang)}" (+20% ดาเมจ)`, `Weakness: "${getCategoryLabel(entry.weaknessCategory, lang)}" (+20% DMG)`)}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                    {entry.lore}
                  </div>
                </div>
                {entry.kills > 0 && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '4px 8px',
                      borderRadius: 999,
                      background: 'var(--chip-emerald-bg)',
                      color: 'var(--chip-emerald-text)',
                      flexShrink: 0,
                    }}
                  >
                    {tx(lang, `ปราบ ${entry.kills}`, `Slain ${entry.kills}`)}
                  </span>
                )}
              </div>
            );
          })}

          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--text-gold-accent)', marginTop: 6 }}>
            🗺️ {tx(lang, `อสูรเนื้อเรื่องหลัก 10 บท (${discoveredCount}/${allFlat.length})`, `MAIN CAMPAIGN CREATURES · 10 CH (${discoveredCount}/${allFlat.length})`)}
          </div>

          {allFlat.map((enc) => {
            const defeated = state.defeatedBossIds.includes(enc.id);
            const seen = enc.flatIndex <= state.currentEncounterIndex || defeated || storyCompleted;
            const kills = state.bestiaryKills[enc.id] || (defeated ? 1 : 0);
            const tMeta = getTierMeta(enc.tier, lang);
            const encLoc = localizeEncounter(enc, lang);

            return (
              <div
                key={enc.id}
                className="surface-card"
                style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 12, opacity: seen ? 1 : 0.72 }}
              >
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 14,
                    background: 'radial-gradient(circle at center, #252a3d 0%, #141724 100%)',
                    border: '1px solid var(--border-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={getEncounterImage(enc)}
                    alt={seen ? encLoc.name : 'Unknown'}
                    className="boss-blend"
                    style={{
                      width: '92%',
                      height: '92%',
                      objectFit: 'contain',
                      filter: seen ? (enc.isEndless ? enc.chapterTint : undefined) : 'brightness(0.14)',
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`tier-badge ${tMeta.colorClass}`} style={{ padding: '1px 7px', fontSize: 9 }}>
                      {tx(lang, `บท ${enc.chapterRoman}`, `Ch. ${enc.chapterRoman}`)} · {tMeta.label}
                    </span>
                    <span className="tabular-nums" style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {enc.maxHp} HP
                    </span>
                  </div>
                  <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: 'var(--text-main)' }}>
                    {seen ? encLoc.name : tx(lang, '??? (ยังไม่ค้นพบ)', '??? (Undiscovered)')}
                  </div>
                  {seen ? (
                    <>
                      <div style={{ fontSize: 10, color: 'var(--text-emerald-accent)', fontWeight: 700, marginTop: 2 }}>
                        {tx(
                          lang,
                          `แพ้ทาง: โหมด "${getCategoryLabel(enc.weaknessCategory, lang)}" (+20% ดาเมจ)`,
                          `Weakness: "${getCategoryLabel(enc.weaknessCategory, lang)}" (+20% DMG)`
                        )}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                        {encLoc.lore}
                      </div>
                    </>
                  ) : (
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {tx(lang, 'พิชิตด่านก่อนหน้าเพื่อเปิดเผยข้อมูลอสูรตนนี้', 'Defeat earlier stages to reveal this creature.')}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  {kills > 0 ? (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '4px 8px',
                        borderRadius: 999,
                        background: 'var(--chip-emerald-bg)',
                        color: 'var(--chip-emerald-text)',
                      }}
                    >
                      {tx(lang, `ปราบ ${kills}`, `Slain ${kills}`)}
                    </span>
                  ) : seen ? (
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-gold-accent)' }}>
                      {tx(lang, 'กำลังสู้', 'Active')}
                    </span>
                  ) : (
                    <Icon name="lock" size={14} style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <>
          {/* Chapter Tabs (I - V + Endless) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
            {CHAPTERS.map((ch) => {
              const chFirstIdx = allFlat.findIndex((e) => e.chapterId === ch.id);
              const unlocked = state.currentEncounterIndex >= chFirstIdx || endlessUnlocked;
              const active = !viewingEndless && ch.id === viewChapter.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => onSelectChapter(ch.id)}
                  style={{
                    padding: '8px 2px',
                    borderRadius: 11,
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: active ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                    color: active ? 'var(--chip-gold-text)' : unlocked ? 'var(--text-secondary)' : 'var(--text-muted)',
                    border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <Icon name={unlocked ? 'compass' : 'lock'} size={11} />
                  <span>{ch.roman}</span>
                </button>
              );
            })}

            <button
              onClick={() => onSelectChapter(99)}
              style={{
                padding: '8px 2px',
                borderRadius: 11,
                fontSize: 11,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                background: viewingEndless ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                color: viewingEndless ? 'var(--chip-gold-text)' : endlessUnlocked ? 'var(--text-secondary)' : 'var(--text-muted)',
                border: `1px solid ${viewingEndless ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
              }}
            >
              <Icon name={endlessUnlocked ? 'infinity' : 'lock'} size={11} />
              <span>∞</span>
            </button>
          </div>

          {/* 6-Stage Dungeon Stepper */}
          {!viewingEndless ? (
            <section className="surface-card" style={{ padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                <span>
                  {tx(lang, `บทที่ ${viewChapter.roman}`, `CHAPTER ${viewChapter.roman}`)} · {localizeChapterName(viewChapter, lang)}
                </span>
                <span>
                  {tx(lang, `ด่าน ${featuredEnc.indexInChapter} / ${viewChapter.encounters.length}`, `STAGE ${featuredEnc.indexInChapter} / ${viewChapter.encounters.length}`)}
                </span>
              </div>
              {(() => {
                const xpMod = getEncounterXpModifier(state.level, { chapterId: viewChapter.id });
                const ratePct = Math.round(xpMod.multiplier * 100);
                const badgeColor =
                  xpMod.status === 'underleveled'
                    ? 'var(--text-gold-accent)'
                    : xpMod.status === 'overleveled'
                      ? 'var(--text-muted)'
                      : 'var(--text-emerald-accent)';
                const badgeBg =
                  xpMod.status === 'underleveled'
                    ? 'var(--chip-gold-bg)'
                    : xpMod.status === 'overleveled'
                      ? 'var(--card-item-bg)'
                      : 'var(--chip-emerald-bg)';
                const badgeText =
                  xpMod.status === 'underleveled'
                    ? tx(lang, `🔥 โบนัสท้าทาย XP ${ratePct}%`, `🔥 Challenge Bonus XP ${ratePct}%`)
                    : xpMod.status === 'overleveled'
                      ? tx(lang, `⚖️ ด่านต่ำกว่าเลเวล · XP ${ratePct}%`, `⚖️ Overleveled · XP ${ratePct}%`)
                      : tx(lang, `✦ เหมาะสม · XP 100%`, `✦ Optimal · XP 100%`);
                return (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: 'var(--card-item-bg)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {tx(lang, `เลเวลแนะนำ Lv.${xpMod.range.min}–${xpMod.range.max}`, `Rec. Lv.${xpMod.range.min}–${xpMod.range.max}`)}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: badgeBg,
                        border: '1px solid var(--border-subtle)',
                        color: badgeColor,
                      }}
                    >
                      {badgeText}
                    </span>
                  </div>
                );
              })()}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                {viewChapter.encounters.map((e, i) => {
                  const fIdx = firstInChapIdx + i;
                  const done = state.defeatedBossIds.includes(e.id);
                  const cur = fIdx === state.currentEncounterIndex && !done && !endlessUnlocked;
                  const tMeta = getTierMeta(e.tier, lang);
                  const shortLbl =
                    lang === 'en'
                      ? e.tier === 'monster'
                        ? 'Foe'
                        : e.tier === 'elite'
                          ? 'Elite'
                          : e.tier === 'miniboss'
                            ? 'Mini'
                            : 'Boss'
                      : e.tier === 'monster'
                        ? 'มอน'
                        : e.tier === 'elite'
                          ? 'ชั้นสูง'
                          : e.tier === 'miniboss'
                            ? 'มินิ'
                            : 'บอส';
                  return (
                    <div
                      key={e.id}
                      style={{
                        borderRadius: 10,
                        padding: '6px 2px',
                        textAlign: 'center',
                        background: done ? 'var(--chip-emerald-bg)' : cur ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                        border: `1px solid ${done ? 'var(--chip-emerald-border)' : cur ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                        color: done ? 'var(--chip-emerald-text)' : cur ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <Icon name={done ? 'check' : tMeta.icon} size={13} />
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, marginTop: 3 }}>{shortLbl}</div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="surface-card surface-card-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p className="eyebrow">ENDLESS ASCENSION TOWER</p>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                  {tx(lang, `หอคอยอนันต์ · ชั้นที่ ${state.endlessFloor}`, `Endless Tower · Floor ${state.endlessFloor}`)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'พิชิตแล้ว', 'Cleared')}</div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                  {tx(lang, `${state.endlessClearedCount} ชั้น`, `${state.endlessClearedCount}F`)}
                </div>
              </div>
            </section>
          )}

          {/* Featured Enemy Visual in Framed Obsidian Portrait Orb */}
          <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <span className={`tier-badge ${tierMeta.colorClass}`} style={{ marginBottom: 10 }}>
              <Icon name={tierMeta.icon} size={12} />
              {tierMeta.label} · {featuredEnc.subtitle}
            </span>

            <div className="enemy-stage-orb">
              <img
                src={getEncounterImage(featuredEnc)}
                alt={featuredLoc.name}
                className="boss-blend animate-float"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: isFeaturedLocked ? 'grayscale(1) opacity(0.45)' : featuredEnc.isEndless ? featuredEnc.chapterTint : undefined,
                }}
              />
            </div>

            <h2 className="font-display" style={{ fontSize: 27, fontWeight: 700, margin: '10px 0 0', lineHeight: 1.15 }}>
              {featuredLoc.name}
            </h2>
            {lang !== 'en' && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0', fontWeight: 600 }}>{featuredEnc.name}</p>
            )}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginTop: 8,
                padding: '4px 12px',
                borderRadius: 999,
                background: 'var(--chip-emerald-bg)',
                border: '1px solid var(--chip-emerald-border)',
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--chip-emerald-text)',
              }}
            >
              <Icon name="swords" size={12} />
              <span>
                {tx(
                  lang,
                  `แพ้ทางโหมด: ${getCategoryLabel(featuredEnc.weaknessCategory, lang)} (+20% ดาเมจ)`,
                  `Weakness: ${getCategoryLabel(featuredEnc.weaknessCategory, lang)} (+20% Damage)`
                )}
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '10px 0 0', maxWidth: 360, lineHeight: 1.6 }}>
              {featuredLoc.lore}
            </p>
          </section>

          {/* HP Progress Card */}
          <section className="surface-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
              <span>{tx(lang, 'ความคืบหน้าการต่อสู้', 'Battle Progress')}</span>
              <span style={{ color: 'var(--text-gold-accent)' }}>
                +{featuredEnc.rewardXp} XP · +{featuredEnc.rewardShards} Shards
              </span>
            </div>
            <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
              {currentDmg} / {featuredEnc.maxHp} Damage
            </div>
            <div className="progress-track" style={{ height: 9, marginTop: 8 }}>
              <div
                className="progress-fill"
                style={{ width: `${hpPct}%`, background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }}
              />
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '8px 0 0', fontWeight: 500 }}>
              {isFeaturedDefeated
                ? tx(lang, 'พิชิตด่านนี้สำเร็จแล้ว!', 'Stage cleared!')
                : isFeaturedLocked
                  ? viewingEndless
                    ? tx(lang, 'ปลดล็อกหอคอยอนันต์เมื่อพิชิตบทที่ V (มังกรดารา) สำเร็จ', 'Unlock Endless Tower by defeating Chapter V (Astral Wyrm).')
                    : tx(lang, 'ปลดล็อกเมื่อปราบด่านก่อนหน้าสำเร็จ', 'Unlocks after defeating the previous stage.')
                  : tx(lang, `เหลือพลังชีวิต ${hpRemaining} HP · สะสมดาเมจจากการโฟกัส`, `${hpRemaining} HP remaining · Deal damage by completing focus sessions.`)}
            </p>
          </section>

          <button
            id="journeyFocusBtn"
            className="btn-gold"
            onClick={() => onSelectAdventureMode(viewingEndless ? 'endless' : 'campaign', undefined, true)}
          >
            <Icon name="swords" size={16} />
            <span>
              {viewingEndless
                ? tx(lang, `เข้าสู่หอคอยอนันต์ (ชั้น ${state.endlessFloor})`, `Enter Endless Tower (Floor ${state.endlessFloor})`)
                : tx(lang, 'ไปที่ลานโฟกัสเพื่อต่อสู้', 'Enter Focus Arena to Battle')}
            </span>
          </button>

          {/* Full Chapter Stage List */}
          {!viewingEndless && (
            <section className="surface-card" style={{ padding: 16 }}>
              <p className="eyebrow" style={{ color: 'var(--text-muted)', marginBottom: 10 }}>
                {tx(lang, `เส้นทางประจำบทที่ ${viewChapter.roman} (${viewChapter.encounters.length} ด่าน)`, `CHAPTER ${viewChapter.roman} PATH (${viewChapter.encounters.length} STAGES)`)}
              </p>
              {viewChapter.encounters.map((e, i) => {
                const fIdx = firstInChapIdx + i;
                const defeated = state.defeatedBossIds.includes(e.id);
                const isCur = fIdx === state.currentEncounterIndex && !defeated && !endlessUnlocked;
                const locked = fIdx > state.currentEncounterIndex && !endlessUnlocked;
                const tMeta = getTierMeta(e.tier, lang);
                const eLoc = localizeEncounter(e, lang);

                return (
                  <div
                    key={e.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '11px 0',
                      borderTop: i > 0 ? '1px solid var(--divider-color)' : 'none',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className={`tier-badge ${tMeta.colorClass}`} style={{ padding: '1px 7px', fontSize: 9 }}>
                          {tMeta.label}
                        </span>
                        <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                          {e.maxHp} HP
                        </span>
                        <span style={{ fontSize: 10, color: 'var(--text-emerald-accent)', fontWeight: 700 }}>
                          · {tx(lang, 'แพ้', 'Weak:')} {getCategoryLabel(e.weaknessCategory, lang)}
                        </span>
                      </div>
                      <div
                        className="font-display"
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          marginTop: 3,
                          color: locked ? 'var(--text-muted)' : 'var(--text-main)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {i + 1}. {eLoc.name}
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 999,
                        flexShrink: 0,
                        background: defeated ? 'var(--chip-emerald-bg)' : isCur ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                        color: defeated ? 'var(--chip-emerald-text)' : isCur ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                      }}
                    >
                      {defeated ? tx(lang, 'พิชิตแล้ว', 'Cleared') : isCur ? tx(lang, 'กำลังสู้', 'Active') : tx(lang, 'ล็อก', 'Locked')}
                    </span>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}
    </div>
  );
};
