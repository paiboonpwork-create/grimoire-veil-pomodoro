import React, { useState } from 'react';
import { MAGE_CLASSES } from '../data/gameData';
import {
  getClassRankSkillOptions,
  getClassRankSkills,
  getRankActiveLabel,
  getRankPassiveLabel,
} from '../data/rankSkillsData';
import { getTierMeta } from '../engine/gameLogic';
import { localizeClass, localizeEncounter, tExpansion, tx } from '../i18n/translations';
import type {
  AppLanguage,
  BreakEventChoice,
  BreakEventOutcome,
  BreakTimeEventDef,
  ClassEvolutionStage,
  ClassRankChoice,
  GameState,
  MageClass,
  MageClassId,
  RankSkillPath,
  SessionResultSummary,
  TimerMode,
} from '../types/game';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';
import { Icon } from './Icon';

interface ClassModalProps {
  open: boolean;
  allowClose: boolean;
  lang: AppLanguage;
  initialHeroName: string;
  initialClassId: MageClassId;
  rankSkillChoices?: Partial<Record<MageClassId, ClassRankChoice>>;
  apocalypseUnlocked?: boolean;
  isClassLocked?: (classId: MageClassId) => boolean;
  getUnlockHint?: (classId: MageClassId) => string | null;
  testMode?: boolean;
  onUnlockApocalypseTest?: () => void;
  onSelectRankSkillPath?: (classId: MageClassId, rank: 2 | 3, path: RankSkillPath) => void;
  onClose: () => void;
  onConfirm: (classId: MageClassId, heroName?: string) => void;
}

type ClassFilterId = 'all' | 'damage' | 'xp' | 'shards' | 'utility';

const CLASS_FILTER_GROUPS: Record<Exclude<ClassFilterId, 'all'>, MageClassId[]> = {
  damage: [
    'pyromancer',
    'voidweaver',
    'stormcaller',
    'bloodmage',
    'geomancer',
    'spellblade',
    'dragonmage',
    'gravimancer',
    'plaguemage',
    'apocalypse',
    'lawmage',
    'weathercaller',
    'godshard',
  ],
  xp: ['chronomancer', 'cryomancer', 'paladin_sage', 'astromancer', 'druid', 'arcanebard', 'inkmage', 'riftwalker', 'memorymage', 'weathercaller'],
  shards: ['runesmith', 'alchemist', 'illusionist', 'necromancer', 'artificer', 'fatemage', 'lawmage'],
  utility: [
    'summoner',
    'hydromancer',
    'astromancer',
    'druid',
    'arcanebard',
    'mirrormage',
    'hexwarlock',
    'shadowarch',
    'empathmage',
    'lawmage',
    'memorymage',
    'godshard',
  ],
};

export const ClassModal: React.FC<ClassModalProps> = ({
  open,
  allowClose,
  lang,
  initialHeroName,
  initialClassId,
  rankSkillChoices,
  apocalypseUnlocked = false,
  isClassLocked,
  getUnlockHint,
  testMode = false,
  onUnlockApocalypseTest,
  onSelectRankSkillPath,
  onClose,
  onConfirm,
}) => {
  const [selectedId, setSelectedId] = useState<MageClassId>(initialClassId);
  const [heroName, setHeroName] = useState(initialHeroName);
  const [filter, setFilter] = useState<ClassFilterId>('all');
  const [detailTab, setDetailTab] = useState<'base' | 'ranks'>('base');
  const [previewPaths, setPreviewPaths] = useState<Partial<Record<MageClassId, ClassRankChoice>>>({});

  if (!open) return null;

  const visibleClasses =
    filter === 'all' ? MAGE_CLASSES : MAGE_CLASSES.filter((c) => CLASS_FILTER_GROUPS[filter].includes(c.id));

  const checkLocked = (cid: MageClassId) =>
    isClassLocked ? isClassLocked(cid) : cid === 'apocalypse' && !apocalypseUnlocked;

  const selectedRaw = MAGE_CLASSES.find((c) => c.id === selectedId) || MAGE_CLASSES[0];
  const sel = localizeClass(selectedRaw, lang);
  const isSelLocked = checkLocked(sel.id);
  const selUnlockHint = getUnlockHint ? getUnlockHint(sel.id) : null;
  const [evo2, evo3] = sel.evolutions;
  const selChoice: ClassRankChoice = {
    ...(rankSkillChoices?.[sel.id] || {}),
    ...(previewPaths[sel.id] || {}),
  };
  const rankOpts = getClassRankSkillOptions(sel.id);
  const hasPathB = Boolean(rankOpts.pathB);
  const rs = getClassRankSkills(sel.id, selChoice);
  const r2p = getRankPassiveLabel(rs.rank2Passive, lang);
  const r2a = getRankActiveLabel(rs.rank2Active, lang);
  const r3p = getRankPassiveLabel(rs.rank3Passive, lang);
  const r3a = getRankActiveLabel(rs.rank3Active, lang);
  const handlePickModalPath = (rank: 2 | 3, path: RankSkillPath) => {
    setPreviewPaths((prev) => ({
      ...prev,
      [sel.id]: {
        ...(prev[sel.id] || {}),
        ...(rank === 2 ? { rank2: path } : { rank3: path }),
      },
    }));
    onSelectRankSkillPath?.(sel.id, rank, path);
  };

  return (
    <div className="modal-backdrop">
      <div className="surface-card surface-card-gold modal-panel">
        {/* Compact Header */}
        <div style={{ padding: '13px 14px 10px', borderBottom: '1px solid var(--divider-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <p className="eyebrow" style={{ margin: 0 }}>
                {tx(lang, `ARCANE ACADEMY · ${MAGE_CLASSES.length} สายจอมเวทย์`, `ARCANE ACADEMY · ${MAGE_CLASSES.length} MAGE CLASSES`)}
              </p>
              <h2 className="font-display" style={{ fontSize: 21, fontWeight: 700, margin: '2px 0 0' }}>
                {tx(lang, 'เลือกเส้นทางจอมเวทย์', 'Choose Your Mage Path')}
              </h2>
            </div>
            {allowClose && (
              <button onClick={onClose} aria-label={tx(lang, 'ปิด', 'Close')} className="btn-subtle" style={{ padding: 6 }}>
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          {!allowClose && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <label
                htmlFor="onboardingNameInput"
                className="eyebrow"
                style={{ margin: 0, color: 'var(--text-secondary)', whiteSpace: 'nowrap', flexShrink: 0 }}
              >
                {tx(lang, 'ชื่อจอมเวทย์', 'NAME')}
              </label>
              <input
                id="onboardingNameInput"
                type="text"
                maxLength={24}
                value={heroName}
                onChange={(e) => setHeroName(e.target.value)}
                placeholder={tx(lang, 'เช่น Dexter, นักปราชญ์แห่งหอคอย', 'e.g. Dexter, Tower Archmage')}
                className="text-input"
                style={{ padding: '6px 10px', fontSize: 12.5 }}
              />
            </div>
          )}

          {/* Compact Playstyle Filter Pills */}
          <div style={{ display: 'flex', gap: 5, overflowX: 'auto', marginTop: 8, paddingBottom: 2 }}>
            {(
              [
                { id: 'all', label: tx(lang, `ทั้งหมด (${MAGE_CLASSES.length})`, `All (${MAGE_CLASSES.length})`) },
                { id: 'damage', label: tx(lang, '⚔️ ตีแรง/คริ', '⚔️ Burst') },
                { id: 'xp', label: tx(lang, '📘 อัปเวล XP', '📘 Fast XP') },
                { id: 'shards', label: tx(lang, '💎 ฟาร์ม Shards', '💎 Shards') },
                { id: 'utility', label: tx(lang, '💧 MP/สมดุล', '💧 Utility') },
              ] as { id: ClassFilterId; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    fontSize: 10,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    background: active ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                    border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    color: active ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 4-Column Portrait Roster Grid */}
        <div style={{ padding: '10px 12px', overflowY: 'auto', flex: '1 1 auto', minHeight: 150 }}>
          <div className="class-roster-grid">
            {visibleClasses.map((rawCls) => {
              const c = localizeClass(rawCls, lang);
              const selected = c.id === selectedId;
              const isLocked = checkLocked(c.id);
              const shortName = isLocked
                ? tx(lang, '??? อาชีพลับ', '??? Hidden')
                : lang === 'en'
                  ? c.enName
                  : c.name.replace(/^จอมเวทย์/, '').replace(/^นัก/, '').trim() || c.name;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  style={{
                    position: 'relative',
                    padding: '6px 4px 5px',
                    borderRadius: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    background: selected ? 'var(--selected-row-bg)' : 'var(--card-item-bg)',
                    border: selected ? `2px solid ${c.accent}` : '1px solid var(--border-subtle)',
                    boxShadow: selected ? `0 0 12px ${c.accent}44` : 'none',
                    opacity: isLocked ? 0.78 : 1,
                    transition: 'transform 0.12s ease, border-color 0.12s ease',
                    transform: selected ? 'scale(1.03)' : 'scale(1)',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: 46,
                      height: 46,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: `1.5px solid ${selected ? c.accent : 'var(--border-subtle)'}`,
                    }}
                  >
                    <img
                      src={c.image}
                      alt={c.name}
                      style={{
                        width: 46,
                        height: 46,
                        objectFit: 'cover',
                        display: 'block',
                        filter: isLocked ? 'brightness(0.14) contrast(1.5)' : 'none',
                      }}
                    />
                    {isLocked && (
                      <span
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          background: 'rgba(0,0,0,0.28)',
                        }}
                      >
                        🔒
                      </span>
                    )}
                    {selected && !isLocked && (
                      <span
                        style={{
                          position: 'absolute',
                          top: -4,
                          right: -4,
                          width: 16,
                          height: 16,
                          borderRadius: 999,
                          background: c.accent,
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 5px rgba(0,0,0,0.35)',
                        }}
                      >
                        <Icon name="check" size={10} />
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      width: '100%',
                      fontSize: 9.5,
                      fontWeight: selected ? 800 : 600,
                      color: selected ? 'var(--text-main)' : 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                      lineHeight: 1.2,
                    }}
                  >
                    {shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Selected Class Spotlight Detail Card */}
        <div
          style={{
            padding: '10px 13px',
            borderTop: '1px solid var(--divider-color)',
            background: 'var(--bg-inset)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {/* Spotlight Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={sel.image}
              alt={sel.name}
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                objectFit: 'cover',
                flexShrink: 0,
                border: `2px solid ${sel.accent}`,
                filter: isSelLocked ? 'brightness(0.15) contrast(1.5)' : 'none',
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="font-display" style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                  {sel.name}
                </span>
                {lang !== 'en' && (
                  <span
                    style={{
                      fontSize: 9.5,
                      padding: '1px 7px',
                      borderRadius: 999,
                      fontWeight: 700,
                      background: sel.badgeBg,
                      color: 'var(--text-main)',
                      border: `1px solid ${sel.accent}55`,
                    }}
                  >
                    {sel.enName}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-gold-accent)', marginTop: 1 }}>
                {sel.roleTag}
              </div>
            </div>
          </div>

          {isSelLocked && (
            <div
              style={{
                padding: '7px 10px',
                borderRadius: 9,
                background: 'rgba(127, 29, 29, 0.22)',
                border: '1px solid rgba(248, 113, 113, 0.45)',
                color: '#fecaca',
                fontSize: 10.5,
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              🔒{' '}
              {getUnlockHint?.(sel.id) ||
                tx(
                  lang,
                  'ปลดล็อก: เคลียร์บทที่ X (THE COSMIC THRONE)',
                  'Unlock: Clear Chapter X (THE COSMIC THRONE)',
                )}
            </div>
          )}

          {/* 2-Tab Detail Switcher */}
          <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr', padding: 2 }}>
            <button
              type="button"
              onClick={() => setDetailTab('base')}
              className={`segmented-btn ${detailTab === 'base' ? 'active' : ''}`}
              style={{ fontSize: 10, padding: '5px 6px' }}
            >
              {tx(lang, '✦ สกิลพื้นฐาน (Lv.1–10)', '✦ Core Skills (Lv.1–10)')}
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('ranks')}
              className={`segmented-btn ${detailTab === 'ranks' ? 'active' : ''}`}
              style={{ fontSize: 10, padding: '5px 6px' }}
            >
              {tx(lang, '👑 ขั้นพัฒนา (Rank II & III)', '👑 Evolution (Rank II & III)')}
            </button>
          </div>

          {/* Spotlight Body (Fixed compact height, scrollable if needed) */}
          <div
            style={{
              maxHeight: 112,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              fontSize: 10.5,
              lineHeight: 1.4,
              padding: '6px 8px',
              borderRadius: 10,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {detailTab === 'base' ? (
              <>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Passive:</strong> {sel.passiveDesc}
                </div>
                <div style={{ color: 'var(--text-sky-accent)' }}>
                  <strong>Active ({sel.activeSpell.manaCost} MP):</strong> {sel.activeSpell.name} — {sel.activeSpell.desc}
                </div>
                <div style={{ color: 'var(--text-emerald-accent)' }}>
                  <strong>{sel.masteryName}:</strong> {sel.masteryDesc}
                </div>
                <div style={{ color: 'var(--text-ult-accent)' }}>
                  <strong>Ultimate Lv.{sel.ultimateSpell.unlockLevel} ({sel.ultimateSpell.manaCost} MP):</strong>{' '}
                  {sel.ultimateSpell.name} — {sel.ultimateSpell.desc}
                </div>
              </>
            ) : (
              <>
                <div style={{ color: '#a78bfa' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                    <strong>Rank II (Lv.{evo2.unlockLevel}) · {evo2.name}</strong>
                    {hasPathB && rankOpts.meta && (
                      <div style={{ display: 'flex', gap: 3 }}>
                        {(['a', 'b'] as const).map((p) => {
                          const active = (selChoice.rank2 || 'a') === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => handlePickModalPath(2, p)}
                              style={{
                                padding: '1px 6px',
                                borderRadius: 999,
                                fontSize: 9,
                                fontWeight: 800,
                                background: active ? 'rgba(167,139,250,0.22)' : 'transparent',
                                border: `1px solid ${active ? '#a78bfa' : 'var(--border-subtle)'}`,
                                color: active ? '#c4b5fd' : 'var(--text-secondary)',
                              }}
                            >
                              {p === 'a' ? tx(lang, 'สาย A', 'Path A') : tx(lang, 'สาย B', 'Path B')}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 10, marginTop: 1 }}>
                    {evo2.bonusText}
                    <br />• Passive: {r2p.name} · Active: {r2a.name} ({rs.rank2Active.manaCost} MP)
                  </div>
                </div>
                <div style={{ color: 'var(--text-gold-accent)', marginTop: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                    <strong>Rank III (Lv.{evo3.unlockLevel}) · {evo3.name}</strong>
                    {hasPathB && rankOpts.meta && (
                      <div style={{ display: 'flex', gap: 3 }}>
                        {(['a', 'b'] as const).map((p) => {
                          const active = (selChoice.rank3 || 'a') === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => handlePickModalPath(3, p)}
                              style={{
                                padding: '1px 6px',
                                borderRadius: 999,
                                fontSize: 9,
                                fontWeight: 800,
                                background: active ? 'var(--chip-gold-bg)' : 'transparent',
                                border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                                color: active ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                              }}
                            >
                              {p === 'a' ? tx(lang, 'สาย A', 'Path A') : tx(lang, 'สาย B', 'Path B')}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 10, marginTop: 1 }}>
                    {evo3.bonusText}
                    <br />• Passive: {r3p.name} · Ascended: {r3a.name} ({rs.rank3Active.manaCost} MP)
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer Confirm CTA */}
        <div style={{ padding: '10px 14px 12px', borderTop: '1px solid var(--divider-color)', background: 'var(--modal-footer-bg)' }}>
          {isSelLocked ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#fca5a5',
                  textAlign: 'center',
                  padding: '7px 10px',
                  borderRadius: 10,
                  background: 'rgba(127, 29, 29, 0.25)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                }}
              >
                🔒 {selUnlockHint || tx(lang, 'อาชีพลับ: เคลียร์บทที่ 10 (THE COSMIC THRONE) เพื่อปลดล็อก', 'Hidden Class: Clear Chapter X (THE COSMIC THRONE) to unlock')}
              </div>
              {testMode && onUnlockApocalypseTest && (
                <button
                  type="button"
                  className="btn-subtle"
                  onClick={onUnlockApocalypseTest}
                  style={{ width: '100%', padding: '8px 12px', fontSize: 11.5, fontWeight: 700 }}
                >
                  🧪 {tx(lang, 'ปลดล็อกอาชีพลับ (โหมดทดสอบ 10 วิ)', 'Unlock Hidden Class (10s Test Mode)')}
                </button>
              )}
            </div>
          ) : (
            <button
              id="confirmClassBtn"
              className="btn-gold"
              onClick={() => onConfirm(selectedId, !allowClose ? heroName.trim() : undefined)}
            >
              <Icon name="sparkles" size={16} />
              <span>
                {allowClose
                  ? tx(lang, `เปลี่ยนเป็น ${sel.name}`, `Switch to ${sel.enName}`)
                  : tx(lang, `เริ่มการเดินทาง (${sel.name})`, `Begin as ${sel.enName}`)}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface EvolutionModalProps {
  lang: AppLanguage;
  info: {
    cls: MageClass;
    fromName: string;
    evolution: ClassEvolutionStage;
  } | null;
  currentChoice?: ClassRankChoice;
  onSelectRankSkillPath?: (classId: MageClassId, rank: 2 | 3, path: RankSkillPath) => void;
  onClose: () => void;
}

export const EvolutionModal: React.FC<EvolutionModalProps> = ({
  lang,
  info,
  currentChoice,
  onSelectRankSkillPath,
  onClose,
}) => {
  const [selectedPath, setSelectedPath] = useState<RankSkillPath | null>(null);
  if (!info) return null;
  const { cls, fromName, evolution } = info;
  const rankNum: 2 | 3 = evolution.rank === 3 ? 3 : 2;
  const rankOpts = getClassRankSkillOptions(cls.id);
  const hasPathB = Boolean(rankOpts.pathB);
  const defaultPath: RankSkillPath = (rankNum === 3 ? currentChoice?.rank3 : currentChoice?.rank2) || 'a';
  const activePath: RankSkillPath = hasPathB ? selectedPath ?? defaultPath : 'a';

  const getPathSkills = (p: RankSkillPath) => {
    const set = p === 'b' && rankOpts.pathB ? rankOpts.pathB : rankOpts.pathA;
    const passive = rankNum === 3 ? set.rank3Passive : set.rank2Passive;
    const active = rankNum === 3 ? set.rank3Active : set.rank2Active;
    return {
      passive: getRankPassiveLabel(passive, lang),
      active: getRankActiveLabel(active, lang),
      manaCost: active.manaCost,
    };
  };

  const pathAInfo = getPathSkills('a');
  const pathBInfo = hasPathB ? getPathSkills('b') : null;

  const handleConfirm = () => {
    if (hasPathB && onSelectRankSkillPath) {
      onSelectRankSkillPath(cls.id, rankNum, activePath);
    }
    setSelectedPath(null);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div
        className="surface-card surface-card-gold"
        style={{
          width: '100%',
          maxWidth: hasPathB ? 460 : 390,
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: 20,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            margin: '0 auto 10px',
            display: 'flex',
            justifyContent: 'center',
            filter: `drop-shadow(0 0 12px ${evolution.auraColor}66)`,
          }}
        >
          <HeroSprite32Avatar classId={cls.id} rank={evolution.rank} size={72} action="cast" auraColor={evolution.auraColor} />
        </div>

        <p className="eyebrow" style={{ color: 'var(--text-gold-accent)' }}>
          CLASS ADVANCEMENT · {evolution.titleBadge}
        </p>

        <h3 className="font-display" style={{ fontSize: 25, fontWeight: 700, margin: '4px 0 0' }}>
          {evolution.name}
        </h3>
        {lang !== 'en' && (
          <div style={{ fontSize: 12, fontWeight: 700, color: evolution.auraColor, marginTop: 2 }}>
            {evolution.enName}
          </div>
        )}

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '8px 0 0', lineHeight: 1.45 }}>
          {tx(lang, 'เลื่อนขั้นจาก ', 'Promoted from ')}
          <strong>{fromName}</strong>
          {tx(
            lang,
            ' สำเร็จแล้ว! พลังเวทย์ประจำสายอาชีพของคุณถูกปลุกตื่นขึ้นสู่ระดับใหม่',
            '! Your arcane class mastery has awakened to a higher tier.'
          )}
        </p>

        <div
          className="surface-inset"
          style={{
            marginTop: 12,
            padding: '9px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            textAlign: 'left',
            borderColor: 'var(--chip-gold-border)',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
            👑 {tx(lang, 'โบนัสเลื่อนขั้น:', 'Promotion Bonus:')}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-main)' }}>
            ✦ {evolution.bonusText}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600 }}>
            ✦{' '}
            {evolution.rank === 3
              ? tx(
                  lang,
                  'ชุดราชันย์ 32-Bit + ท่าปล่อยมหาเวทย์เฉพาะสาย + ฟื้นฟู +30 MP',
                  '32-Bit Sovereign Regalia + Unique Mythic Cast Animation + 30 MP Restored'
                )
              : tx(
                  lang,
                  'ชุดเกราะ 32-Bit ขั้น 2 + ท่าปล่อยเวทย์เฉพาะสาย + ฟื้นฟู +30 MP',
                  '32-Bit Rank II Regalia + Unique Rank II Cast Animation + 30 MP Restored'
                )}
          </div>
        </div>

        {hasPathB && pathBInfo && rankOpts.meta ? (
          <div style={{ marginTop: 12, textAlign: 'left' }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-main)', marginBottom: 7, textAlign: 'center' }}>
              ⚔️{' '}
              {tx(
                lang,
                `เลือกสายสกิล Rank ${rankNum === 3 ? 'III' : 'II'} (สลับสายภายหลังได้)`,
                `Choose Rank ${rankNum === 3 ? 'III' : 'II'} Specialization (Switchable Anytime)`
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              {(
                [
                  {
                    id: 'a' as const,
                    title: lang === 'en' ? rankOpts.meta.pathAEn : rankOpts.meta.pathATh,
                    skills: pathAInfo,
                    accent: '#a78bfa',
                  },
                  {
                    id: 'b' as const,
                    title: lang === 'en' ? rankOpts.meta.pathBEn : rankOpts.meta.pathBTh,
                    skills: pathBInfo,
                    accent: '#34d399',
                  },
                ]
              ).map((card) => {
                const chosen = activePath === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedPath(card.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 10px',
                      borderRadius: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      background: chosen ? `${card.accent}1f` : 'var(--bg-surface)',
                      border: `2px solid ${chosen ? card.accent : 'var(--border-subtle)'}`,
                      boxShadow: chosen ? `0 0 12px ${card.accent}33` : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: card.accent }}>{card.title}</span>
                      {chosen && (
                        <span
                          style={{
                            fontSize: 9,
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: card.accent,
                            color: '#0b1020',
                          }}
                        >
                          {tx(lang, 'เลือกแล้ว', 'Selected')}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-emerald-accent)', lineHeight: 1.35 }}>
                      <strong>✦ Passive:</strong> {card.skills.passive.name}
                      <div style={{ color: 'var(--text-secondary)', fontSize: 10, marginTop: 1 }}>
                        {card.skills.passive.desc}
                      </div>
                    </div>
                    <div style={{ fontSize: 10.5, color: '#c4b5fd', lineHeight: 1.35, marginTop: 2 }}>
                      <strong>⚡ Active ({card.skills.manaCost} MP):</strong> {card.skills.active.name}
                      <div style={{ color: 'var(--text-secondary)', fontSize: 10, marginTop: 1 }}>
                        {card.skills.active.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            className="surface-inset"
            style={{
              marginTop: 10,
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--text-emerald-accent)', lineHeight: 1.4 }}>
              <strong>✦ {tx(lang, 'สกิลติดตัวใหม่ (Passive):', 'New Passive:')}</strong> {pathAInfo.passive.name} —{' '}
              {pathAInfo.passive.desc}
            </div>
            <div style={{ fontSize: 11, color: '#a78bfa', lineHeight: 1.4 }}>
              <strong>⚡ {tx(lang, 'สกิลกดใช้ใหม่ (Active):', 'New Active Spell:')}</strong> {pathAInfo.active.name} (
              {pathAInfo.manaCost} MP) — {pathAInfo.active.desc}
            </div>
          </div>
        )}

        <button id="closeEvolutionModalBtn" className="btn-gold" style={{ marginTop: 14 }} onClick={handleConfirm}>
          <Icon name="crown" size={16} />
          <span>
            {hasPathB
              ? tx(
                  lang,
                  `ยืนยันเลือก${activePath === 'b' ? 'สาย B' : 'สาย A'} และลุยต่อ!`,
                  `Confirm Path ${activePath.toUpperCase()} & Continue!`
                )
              : tx(lang, 'รับพลังขั้นใหม่และลุยต่อ!', 'Embrace New Power!')}
          </span>
        </button>
      </div>
    </div>
  );
};

interface ResultModalProps {
  lang: AppLanguage;
  summary: SessionResultSummary | null;
  currentMana: number;
  maxMana: number;
  nextBreakSuggestion: TimerMode;
  shortBreakMins: number;
  longBreakMins: number;
  onClose: () => void;
  onStartSuggestedBreak: (mode: TimerMode) => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  lang,
  summary,
  currentMana,
  maxMana,
  nextBreakSuggestion,
  shortBreakMins,
  longBreakMins,
  onClose,
  onStartSuggestedBreak,
}) => {
  if (!summary) return null;

  const isBreak = summary.mode !== 'focus';
  const tierInfo = summary.defeatedEnc ? getTierMeta(summary.defeatedEnc.tier, lang) : null;
  const defeatedName = summary.defeatedEnc ? localizeEncounter(summary.defeatedEnc, lang).name : '';

  return (
    <div className="modal-backdrop">
      <div className="surface-card surface-card-gold" style={{ width: '100%', maxWidth: 400, padding: 22, textAlign: 'center' }}>
        <div
          style={{
            margin: '0 auto 12px',
            width: 56,
            height: 56,
            borderRadius: 16,
            background: isBreak ? 'var(--chip-emerald-bg)' : 'var(--chip-gold-bg)',
            border: `1.5px solid ${isBreak ? 'var(--chip-emerald-border)' : 'var(--chip-gold-border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-gold-accent)',
          }}
        >
          <Icon name={isBreak ? 'coffee' : summary.defeatedEnc ? 'crown' : 'flame'} size={28} />
        </div>

        <p className="eyebrow" style={{ color: isBreak ? 'var(--text-emerald-accent)' : 'var(--text-gold-accent)' }}>
          {isBreak
            ? tx(lang, 'พักผ่อนสำเร็จ · ฟื้นฟูมานา', 'BREAK COMPLETE · MANA RESTORED')
            : summary.defeatedEnc
              ? tx(lang, `พิชิต${tierInfo?.label}สำเร็จ!`, `${tierInfo?.label} VANQUISHED!`)
              : summary.leveledUp
                ? tx(lang, `LEVEL UP! · ขึ้นสู่เลเวล ${summary.newLevel}`, `LEVEL UP! · REACHED LV.${summary.newLevel}`)
                : tx(lang, 'โฟกัสสำเร็จ! · สมาธิสัมฤทธิ์ผล', 'FOCUS COMPLETE!')}
        </p>

        <h3 className="font-display" style={{ fontSize: 26, fontWeight: 700, margin: '6px 0 0' }}>
          {isBreak
            ? tx(lang, 'พลังจิตและมานาฟื้นฟูแล้ว!', 'Spirit & Mana Restored!')
            : summary.defeatedEnc
              ? tx(lang, `พิชิต ${defeatedName}!`, `Defeated ${defeatedName}!`)
              : summary.leveledUp
                ? tx(lang, `เลื่อนขั้นเป็นเลเวล ${summary.newLevel}!`, `Promoted to Level ${summary.newLevel}!`)
                : tx(lang, `โฟกัสครบ ${summary.mins} นาทีแล้ว`, `Completed ${summary.mins} Minutes!`)}
        </h3>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '8px 0 0', lineHeight: 1.55 }}>
          {isBreak
            ? tx(
                lang,
                `ฟื้นฟู Mana +${summary.breakManaRestored || 20} MP (ปัจจุบัน ${currentMana}/${maxMana} MP) พร้อมลุยรอบโฟกัสถัดไป`,
                `Restored +${summary.breakManaRestored || 20} MP (Now ${currentMana}/${maxMana} MP). Ready for your next round!`
              )
            : summary.defeatedEnc
              ? tx(
                  lang,
                  `คุณปราบ ${summary.defeatedEnc.name} สำเร็จ รับโบนัส +${summary.defeatedEnc.rewardXp} XP และ +${summary.defeatedEnc.rewardShards} Shards!`,
                  `You vanquished ${summary.defeatedEnc.name} for +${summary.defeatedEnc.rewardXp} bonus XP & +${summary.defeatedEnc.rewardShards} Shards!`
                )
              : tx(
                  lang,
                  `ฟื้นฟู Mana +${summary.rewards?.manaGain || 35} MP (ปัจจุบัน ${currentMana}/${maxMana} MP)`,
                  `Restored +${summary.rewards?.manaGain || 35} MP (Now ${currentMana}/${maxMana} MP)`
                )}
        </p>

        {(summary.skillPointsGained ?? 0) > 0 && (
          <div
            style={{
              marginTop: 10,
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--chip-gold-bg)',
              border: '1px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✦ {tx(lang, `ได้รับ +${summary.skillPointsGained} Skill Point สำหรับอัปเกรดสกิลทรี!`, `Earned +${summary.skillPointsGained} Skill Point for the Talent Tree!`)}
          </div>
        )}

        {(summary.jobXpGained ?? 0) > 0 && (
          <div
            style={{
              marginTop: 8,
              padding: '8px 12px',
              borderRadius: 10,
              background: 'rgba(139, 92, 246, 0.14)',
              border: '1px solid rgba(167, 139, 250, 0.4)',
              color: 'var(--text-primary)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ★ +{summary.jobXpGained} Job XP (ABP)
            {summary.jobLeveledUp && summary.newJobLevel
              ? ` · ${tx(lang, `อาชีพอัปเป็น Job Lv.${summary.newJobLevel}!`, `Job Level Up → Job Lv.${summary.newJobLevel}!`)}`
              : ''}
            {summary.jobMasteredNow ? ` · ${tExpansion(lang, 'masteredBadge')}` : ''}
            {(summary.spilloverJobXp ?? 0) > 0
              ? ` (${tx(lang, `ปาร์ตี้/รอง +${summary.spilloverJobXp}`, `Sub/Party +${summary.spilloverJobXp}`)})`
              : ''}
          </div>
        )}

        {summary.contractCompletedTitle && (
          <div
            style={{
              marginTop: 8,
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--chip-emerald-bg)',
              border: '1px solid var(--chip-emerald-border)',
              color: 'var(--chip-emerald-text)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            📜 {tx(lang, `สำเร็จสัญญา "${summary.contractCompletedTitle}" (+${summary.contractBonusJobXp || 0} ABP · การันตีเหตุการณ์ Rare!)`, `Contract "${summary.contractCompletedTitle}" complete (+${summary.contractBonusJobXp || 0} ABP · Rare Event Guaranteed!)`)}
          </div>
        )}

        {summary.chestDrop && (
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 11,
              background: 'var(--chip-gold-bg)',
              border: '1.5px solid var(--chip-gold-border)',
              color: 'var(--chip-gold-text)',
              fontSize: 12,
              textAlign: 'left',
            }}
          >
            <div style={{ fontWeight: 800 }}>🎁 {tx(lang, 'ดรอปพิเศษ:', 'Bonus Drop:')} {summary.chestDrop.title}!</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>{summary.chestDrop.desc}</div>
          </div>
        )}

        {summary.completedTaskTitle && (
          <div
            style={{
              marginTop: 10,
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--chip-emerald-bg)',
              border: '1px solid var(--chip-emerald-border)',
              color: 'var(--chip-emerald-text)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✓ {tx(lang, `ทำภารกิจ "${summary.completedTaskTitle}" ครบเป้าหมาย! (+15 XP, +5 Shards)`, `Completed task "${summary.completedTaskTitle}"! (+15 XP, +5 Shards)`)}
          </div>
        )}

        {!isBreak && summary.expeditionOutcomes && summary.expeditionOutcomes.length > 0 && (
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 11,
              background: 'var(--chip-emerald-bg)',
              border: '1px solid var(--chip-emerald-border)',
              color: 'var(--chip-emerald-text)',
              fontSize: 11,
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>🧭 {tx(lang, `บันทึกการเดินทาง (${summary.expeditionOutcomes.length} เควส)`, `Journey Log (${summary.expeditionOutcomes.length} Quests)`)}</span>
              {(summary.expeditionDistanceGained || 0) > 0 && (
                <span className="tabular-nums" style={{ fontSize: 10 }}>+{summary.expeditionDistanceGained}m</span>
              )}
            </div>
            {summary.expeditionOutcomes.map((out) => (
              <div key={out.uid} style={{ fontSize: 10.5, color: 'var(--text-main)', lineHeight: 1.4 }}>
                • <b>{out.questTitle}</b>: {out.summary}
              </div>
            ))}
          </div>
        )}

        {!isBreak && summary.dailyDungeonClear && (
          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(168, 85, 247, 0.16)',
              border: '1px solid rgba(168, 85, 247, 0.45)',
              color: '#e9d5ff',
              fontSize: 11.5,
              textAlign: 'left',
            }}
          >
            <div style={{ fontWeight: 800, color: '#c084fc' }}>
              🏰 {tx(lang, 'พิชิต Daily Dungeon สำเร็จ!', 'Daily Dungeon Cleared!')} (
              {summary.dailyDungeonClear.tier.toUpperCase()})
            </div>
            <div style={{ marginTop: 3, color: 'var(--text-main)' }}>
              {lang === 'en' ? summary.dailyDungeonClear.dungeonEnName : summary.dailyDungeonClear.dungeonThName} ·{' '}
              <b>+{summary.dailyDungeonClear.bonusShards} Shards</b> ·{' '}
              <b>+{summary.dailyDungeonClear.bonusRuneStones} 🪨</b>
            </div>
            {summary.dailyDungeonClear.droppedItem && (
              <div style={{ marginTop: 3, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                🎁 {tx(lang, 'ดรอปอุปกรณ์พิเศษ:', 'Exclusive Drop:')}{' '}
                {lang === 'en' ? summary.dailyDungeonClear.droppedItem.name : summary.dailyDungeonClear.droppedItem.thName}
              </div>
            )}
          </div>
        )}

        {!isBreak && (summary.runeStonesGained || 0) > 0 && !summary.dailyDungeonClear && (
          <div style={{ marginTop: 10, fontSize: 11.5, fontWeight: 800, color: '#fb923c' }}>
            🪨 {tx(lang, `ได้รับหินรูนตีบวก +${summary.runeStonesGained} ก้อน`, `Earned +${summary.runeStonesGained} Rune Stones`)}
          </div>
        )}

        {!isBreak && summary.rewards && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '15px 0' }}>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'XP ที่ได้รับ', 'XP Earned')}</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-gold-accent)', marginTop: 3 }}>
                  +{summary.rewards.xp}
                </div>
              </div>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tx(lang, 'ดาเมจที่ทำ', 'Damage Dealt')}</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-crimson-accent)', marginTop: 3 }}>
                  -{summary.rewards.damage}{summary.rewards.isCrit ? '!' : ''}
                </div>
              </div>
              <div className="surface-inset" style={{ padding: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>Veil Shards</div>
                <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-sky-accent)', marginTop: 3 }}>
                  +{summary.rewards.shards}
                </div>
              </div>
            </div>

            {summary.rewards.notes.length > 0 && (
              <div
                className="surface-inset"
                style={{ padding: '10px 12px', textAlign: 'left', marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 3 }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)', marginBottom: 2 }}>
                  {tx(lang, 'สกิลและโบนัสที่ทำงาน:', 'Active Skills & Bonuses:')}
                </div>
                {summary.rewards.notes.map((n, idx) => (
                  <div key={idx} style={{ fontSize: 11, color: 'var(--text-secondary)' }}>• {n}</div>
                ))}
              </div>
            )}
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
          {!isBreak && (
            <button
              className="btn-outline-gold"
              onClick={() => onStartSuggestedBreak(nextBreakSuggestion)}
            >
              <Icon name="coffee" size={15} />
              <span>
                {nextBreakSuggestion === 'longBreak'
                  ? tx(lang, `ครบ 4 รอบแล้ว! เริ่มพักยาว (${longBreakMins} นาที)`, `4 Cycles Done! Start Long Break (${longBreakMins}m)`)
                  : tx(lang, `เริ่มพักสั้น (${shortBreakMins} นาที · +20 MP)`, `Start Short Break (${shortBreakMins}m · +20 MP)`)}
              </span>
            </button>
          )}
          <button id="closeResultBtn" className="btn-gold" onClick={onClose}>
            {isBreak ? tx(lang, 'กลับสู่ลานโฟกัส', 'Return to Focus Arena') : tx(lang, 'รับรางวัลและไปต่อ', 'Claim Rewards & Continue')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface CustomMinModalProps {
  lang: AppLanguage;
  open: boolean;
  currentMinutes: number;
  onCancel: () => void;
  onSave: (mins: number) => void;
}

export const CustomMinModal: React.FC<CustomMinModalProps> = ({ lang, open, currentMinutes, onCancel, onSave }) => {
  const [val, setVal] = useState(String(currentMinutes));
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="surface-card" style={{ width: '100%', maxWidth: 340, padding: 20 }}>
        <h3 className="font-display" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>
          {tx(lang, 'กำหนดเวลาโฟกัส', 'Custom Focus Duration')}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 12px' }}>
          {tx(lang, 'ใส่จำนวนนาทีที่ต้องการ (5 – 120 นาที)', 'Enter desired duration (5 – 120 minutes)')}
        </p>
        <input
          type="number"
          min={5}
          max={120}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="text-input tabular-nums"
          style={{ textAlign: 'center', fontSize: 20, fontWeight: 700 }}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
          <button className="btn-subtle" onClick={onCancel}>{tx(lang, 'ยกเลิก', 'Cancel')}</button>
          <button
            className="btn-gold"
            style={{ padding: '10px 14px', fontSize: 13 }}
            onClick={() => onSave(Math.max(5, Math.min(120, Number(val) || 25)))}
          >
            {tx(lang, 'ตกลง', 'Save')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  lang: AppLanguage;
  open: boolean;
  title: string;
  body: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ lang, open, title, body, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div className="surface-card" style={{ width: '100%', maxWidth: 360, padding: 20 }}>
        <h3 className="font-display" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{title}</h3>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '8px 0 18px', lineHeight: 1.55 }}>{body}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn-subtle" onClick={onCancel}>{tx(lang, 'ยกเลิก', 'Cancel')}</button>
          <button className="btn-danger" style={{ padding: '10px 14px', borderRadius: 11 }} onClick={onConfirm}>
            {tx(lang, 'ยืนยัน', 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface BreakTimeEventModalProps {
  lang: AppLanguage;
  event: BreakTimeEventDef | null;
  outcome: BreakEventOutcome | null;
  state: GameState;
  onSelectChoice: (choice: BreakEventChoice) => void;
  onClose: () => void;
}

export const BreakTimeEventModal: React.FC<BreakTimeEventModalProps> = ({
  lang,
  event,
  outcome,
  state,
  onSelectChoice,
  onClose,
}) => {
  if (!event) return null;
  const activeClasses = new Set<MageClassId>([state.classId]);
  if (state.subClassId) activeClasses.add(state.subClassId);

  return (
    <div className="modal-backdrop">
      <div
        className="surface-card"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 20,
          border: `1.5px solid ${event.accent}66`,
          boxShadow: `0 18px 46px rgba(0, 0, 0, 0.45)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: '3px 8px',
              borderRadius: 999,
              background: `${event.accent}22`,
              color: event.accent,
              border: `1px solid ${event.accent}55`,
            }}
          >
            {event.rarity === 'rare' ? tExpansion(lang, 'rareEventTag') : tExpansion(lang, 'breakEventTag')}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
            💎 {state.shards} · 💧 {state.mana}/{state.maxMana}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: `${event.accent}22`,
              border: `1px solid ${event.accent}66`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: event.accent,
              flexShrink: 0,
            }}
          >
            <Icon name={event.icon} size={22} />
          </div>
          <div>
            <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
              {lang === 'en' ? event.enTitle : event.thTitle}
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '4px 0 0', lineHeight: 1.5 }}>
              {lang === 'en' ? event.enDesc : event.thDesc}
            </p>
          </div>
        </div>

        {outcome ? (
          <div style={{ marginTop: 16 }}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: `${event.accent}18`,
                border: `1px solid ${event.accent}55`,
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>{outcome.choiceLabel}</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                ✨ {outcome.summary}
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', marginTop: 14, padding: '11px 16px', borderRadius: 12 }}
              onClick={onClose}
            >
              {tExpansion(lang, 'eventOutcomeContinue')}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
            {event.choices.map((ch) => {
              const requiresClass = Boolean(ch.requiredClasses && ch.requiredClasses.length > 0);
              const classMatched = !requiresClass || ch.requiredClasses!.some((cid) => activeClasses.has(cid));
              const canAfford = !ch.shardCost || state.shards >= ch.shardCost;
              const disabled = !classMatched || !canAfford;

              return (
                <button
                  key={ch.id}
                  disabled={disabled}
                  onClick={() => onSelectChoice(ch)}
                  style={{
                    textAlign: 'left',
                    padding: '11px 13px',
                    borderRadius: 12,
                    border: requiresClass && classMatched
                      ? `1.5px solid ${event.accent}`
                      : '1px solid var(--border-subtle)',
                    background: disabled
                      ? 'var(--bg-subtle)'
                      : requiresClass && classMatched
                        ? `${event.accent}1c`
                        : 'var(--bg-surface)',
                    opacity: disabled ? 0.52 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 800 }}>
                      {lang === 'en' ? ch.enLabel : ch.thLabel}
                    </span>
                    {requiresClass && classMatched && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: 999,
                          background: event.accent,
                          color: '#0b0914',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tExpansion(lang, 'classBonusBadge')}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>
                    {!classMatched
                      ? tExpansion(lang, 'classLockedHint')
                      : !canAfford
                        ? `${tExpansion(lang, 'notEnoughShards')} (${ch.shardCost} Shards)`
                        : lang === 'en'
                          ? ch.enHint
                          : ch.thHint}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
