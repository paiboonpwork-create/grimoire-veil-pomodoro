import React, { useState } from 'react';
import { CHAPTERS } from '../data/gameData';
import {
  getAllEncountersFlat,
  getCategoryLabel,
  getCurrentEncounter,
  getEncounterImage,
  getEndlessEncounter,
  getTierMeta,
  isStoryCompleted,
} from '../engine/gameLogic';
import type { GameState } from '../types/game';
import { Icon } from './Icon';

interface JourneyViewProps {
  state: GameState;
  onSelectChapter: (chapterId: number) => void;
  onGoFocus: () => void;
}

export const JourneyView: React.FC<JourneyViewProps> = ({
  state,
  onSelectChapter,
  onGoFocus,
}) => {
  const [viewMode, setViewMode] = useState<'campaign' | 'bestiary'>('campaign');

  const currentEnc = getCurrentEncounter(state);
  const allFlat = getAllEncountersFlat();
  const endlessUnlocked = isStoryCompleted(state);
  const viewingEndless = state.selectedChapterId === 99;

  const viewChapter = CHAPTERS.find((c) => c.id === state.selectedChapterId) || CHAPTERS[0];
  const firstInChapIdx = viewingEndless
    ? allFlat.length
    : allFlat.findIndex((e) => e.chapterId === viewChapter.id);

  const featuredEnc = viewingEndless
    ? getEndlessEncounter(state.endlessFloor || 1)
    : currentEnc.chapterId === viewChapter.id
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

  const tierMeta = getTierMeta(featuredEnc.tier);
  const isFeaturedDefeated = !viewingEndless && state.defeatedBossIds.includes(featuredEnc.id);
  const isFeaturedLocked = viewingEndless ? !endlessUnlocked : featuredEnc.flatIndex > state.currentEncounterIndex;
  const currentDmg = isFeaturedDefeated
    ? featuredEnc.maxHp
    : (!viewingEndless && featuredEnc.flatIndex === state.currentEncounterIndex) || (viewingEndless && endlessUnlocked)
      ? state.currentBossDamage
      : 0;
  const hpRemaining = Math.max(0, featuredEnc.maxHp - currentDmg);
  const hpPct = Math.min(100, Math.round((currentDmg / featuredEnc.maxHp) * 100));

  const discoveredCount = allFlat.filter(
    (e) => e.flatIndex <= state.currentEncounterIndex || state.defeatedBossIds.includes(e.id) || endlessUnlocked
  ).length;

  return (
    <div className="tab-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header>
        <p className="eyebrow">5 บทผจญภัย · คัมภีร์อสูร & หอคอยอนันต์</p>
        <h1 className="font-display page-title">แผนที่ผจญภัย</h1>
      </header>

      {/* Campaign vs Bestiary Switcher */}
      <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <button
          id="journeyTabCampaign"
          onClick={() => setViewMode('campaign')}
          className={`segmented-btn ${viewMode === 'campaign' ? 'active' : ''}`}
        >
          เส้นทางผจญภัย (30 ด่าน)
        </button>
        <button
          id="journeyTabBestiary"
          onClick={() => setViewMode('bestiary')}
          className={`segmented-btn ${viewMode === 'bestiary' ? 'active' : ''}`}
        >
          คัมภีร์อสูร ({discoveredCount}/{allFlat.length})
        </button>
      </div>

      {viewMode === 'bestiary' ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="surface-card surface-card-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-gold-accent)' }}>GRIMOIRE BESTIARY · คัมภีร์อสูร</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                บันทึกข้อมูลจุดอ่อน ตำนาน และจำนวนครั้งที่ปราบมอนสเตอร์ทุกตน
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-gold-accent)', paddingLeft: 8 }}>
              {state.defeatedBossIds.length}/{allFlat.length}
            </div>
          </div>

          {allFlat.map((enc) => {
            const defeated = state.defeatedBossIds.includes(enc.id);
            const seen = enc.flatIndex <= state.currentEncounterIndex || defeated || endlessUnlocked;
            const kills = state.bestiaryKills[enc.id] || (defeated ? 1 : 0);
            const tMeta = getTierMeta(enc.tier);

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
                    alt={seen ? enc.name : 'Unknown'}
                    className="boss-blend"
                    style={{
                      width: '92%',
                      height: '92%',
                      objectFit: 'contain',
                      filter: seen ? enc.chapterTint : 'brightness(0.14)',
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`tier-badge ${tMeta.colorClass}`} style={{ padding: '1px 7px', fontSize: 9 }}>
                      บท {enc.chapterRoman} · {tMeta.label}
                    </span>
                    <span className="tabular-nums" style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {enc.maxHp} HP
                    </span>
                  </div>
                  <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: 'var(--text-main)' }}>
                    {seen ? enc.thName : '??? (ยังไม่ค้นพบ)'}
                  </div>
                  {seen ? (
                    <>
                      <div style={{ fontSize: 10, color: 'var(--text-emerald-accent)', fontWeight: 700, marginTop: 2 }}>
                        แพ้ทาง: โหมด &quot;{getCategoryLabel(enc.weaknessCategory)}&quot; (+20% ดาเมจ)
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                        {enc.lore}
                      </div>
                    </>
                  ) : (
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      พิชิตด่านก่อนหน้าเพื่อเปิดเผยข้อมูลอสูรตนนี้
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
                      ปราบ {kills}
                    </span>
                  ) : seen ? (
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-gold-accent)' }}>กำลังสู้</span>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
                <span>บทที่ {viewChapter.roman} · {viewChapter.name}</span>
                <span>ด่าน {featuredEnc.indexInChapter} / {viewChapter.encounters.length}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                {viewChapter.encounters.map((e, i) => {
                  const fIdx = firstInChapIdx + i;
                  const done = state.defeatedBossIds.includes(e.id);
                  const cur = fIdx === state.currentEncounterIndex && !done && !endlessUnlocked;
                  const tMeta = getTierMeta(e.tier);
                  const shortLbl = e.tier === 'monster' ? 'มอน' : e.tier === 'elite' ? 'ชั้นสูง' : e.tier === 'miniboss' ? 'มินิ' : 'บอส';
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
                  หอคอยอนันต์ · ชั้นที่ {state.endlessFloor}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>พิชิตแล้ว</div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                  {state.endlessClearedCount} ชั้น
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
                alt={featuredEnc.name}
                className="boss-blend animate-float"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: isFeaturedLocked ? 'grayscale(1) opacity(0.45)' : featuredEnc.chapterTint,
                }}
              />
            </div>

            <h2 className="font-display" style={{ fontSize: 27, fontWeight: 700, margin: '10px 0 0', lineHeight: 1.15 }}>
              {featuredEnc.thName}
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '3px 0 0', fontWeight: 600 }}>{featuredEnc.name}</p>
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
              <span>แพ้ทางโหมด: {getCategoryLabel(featuredEnc.weaknessCategory)} (+20% ดาเมจ)</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '10px 0 0', maxWidth: 360, lineHeight: 1.6 }}>
              {featuredEnc.lore}
            </p>
          </section>

          {/* HP Progress Card */}
          <section className="surface-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
              <span>ความคืบหน้าการต่อสู้</span>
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
                ? 'พิชิตด่านนี้สำเร็จแล้ว!'
                : isFeaturedLocked
                  ? viewingEndless
                    ? 'ปลดล็อกหอคอยอนันต์เมื่อพิชิตบทที่ V (มังกรดารา) สำเร็จ'
                    : 'ปลดล็อกเมื่อปราบด่านก่อนหน้าสำเร็จ'
                  : `เหลือพลังชีวิต ${hpRemaining} HP · สะสมดาเมจจากการโฟกัส`}
            </p>
          </section>

          <button id="journeyFocusBtn" className="btn-gold" onClick={onGoFocus}>
            <Icon name="swords" size={16} />
            <span>ไปที่ลานโฟกัสเพื่อต่อสู้</span>
          </button>

          {/* Full Chapter Stage List */}
          {!viewingEndless && (
            <section className="surface-card" style={{ padding: 16 }}>
              <p className="eyebrow" style={{ color: 'var(--text-muted)', marginBottom: 10 }}>
                เส้นทางประจำบทที่ {viewChapter.roman} ({viewChapter.encounters.length} ด่าน)
              </p>
              {viewChapter.encounters.map((e, i) => {
                const fIdx = firstInChapIdx + i;
                const defeated = state.defeatedBossIds.includes(e.id);
                const isCur = fIdx === state.currentEncounterIndex && !defeated && !endlessUnlocked;
                const locked = fIdx > state.currentEncounterIndex && !endlessUnlocked;
                const tMeta = getTierMeta(e.tier);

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
                          · แพ้ {getCategoryLabel(e.weaknessCategory)}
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
                        {i + 1}. {e.thName}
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
                      {defeated ? 'พิชิตแล้ว' : isCur ? 'กำลังสู้' : 'ล็อก'}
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
