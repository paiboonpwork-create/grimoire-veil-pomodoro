import React, { useMemo, useState } from 'react';
import { TALENTS } from '../data/gameData';
import { getTotalSpentSkillPoints, isTalentUnlocked } from '../engine/gameLogic';
import { localizeTalent, tx } from '../i18n/translations';
import type { AppLanguage, GameState, TalentBranchId, TalentDef, TalentId } from '../types/game';
import { Icon } from './Icon';

interface SkillTreePanelProps {
  state: GameState;
  lang: AppLanguage;
  onUpgradeTalent: (id: TalentId) => void;
  onResetTalents: () => void;
}

const BRANCH_META: Record<
  TalentBranchId,
  { th: string; en: string; color: string; bg: string; border: string; icon: string }
> = {
  wrath: {
    th: 'ทำลายล้าง',
    en: 'Wrath',
    color: '#fb923c',
    bg: 'rgba(249, 115, 22, 0.14)',
    border: 'rgba(249, 115, 22, 0.48)',
    icon: 'flame',
  },
  arcana: {
    th: 'ปราชญ์-เวลา',
    en: 'Arcana',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.48)',
    icon: 'sparkles',
  },
  fortune: {
    th: 'โชค-พิสดาร',
    en: 'Fortune',
    color: '#34d399',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.48)',
    icon: 'compass',
  },
  apex: {
    th: 'คีย์สโตนมิติ',
    en: 'Paradox',
    color: '#e879f9',
    bg: 'rgba(217, 70, 239, 0.18)',
    border: 'rgba(232, 121, 249, 0.58)',
    icon: 'infinity',
  },
  neutral: {
    th: 'เวทย์กลาง',
    en: 'Neutral Magic',
    color: '#a5f3fc',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(125, 211, 252, 0.52)',
    icon: 'zap',
  },
};

const COLUMNS: TalentBranchId[] = ['wrath', 'arcana', 'fortune'];

// Normalized coordinates in SVG viewBox (0..300 x 0..428) matching our CSS grid layout
const COL_X: Record<TalentBranchId, number> = {
  wrath: 50,
  arcana: 150,
  fortune: 250,
  apex: 150,
  neutral: 150,
};
const TIER_Y: Record<number, number> = {
  1: 36,
  2: 108,
  3: 180,
  4: 252,
  5: 324,
  6: 400,
};

export const SkillTreePanel: React.FC<SkillTreePanelProps> = ({
  state,
  lang,
  onUpgradeTalent,
  onResetTalents,
}) => {
  const [selectedId, setSelectedId] = useState<TalentId>('arcane_power');
  const [confirmReset, setConfirmReset] = useState(false);

  const talentById = useMemo(() => {
    const map = {} as Record<TalentId, TalentDef>;
    TALENTS.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, []);

  const spentSp = getTotalSpentSkillPoints(state);
  const maxTotalSp = useMemo(() => TALENTS.reduce((s, t) => s + t.maxRank, 0), []);
  const selected = talentById[selectedId] || TALENTS[0];
  const selectedLoc = localizeTalent(selected, lang);
  const selectedRank = state.talents[selected.id] || 0;
  const selectedUnlocked = isTalentUnlocked(selected, state);
  const selectedMaxed = selectedRank >= selected.maxRank;
  const selectedCanUp = state.skillPoints > 0 && selectedUnlocked && !selectedMaxed;
  const selectedBranch = BRANCH_META[selected.branch];

  const apexNode = TALENTS.find((t) => t.branch === 'apex')!;

  const getBranchNodes = (branch: TalentBranchId) =>
    TALENTS.filter((t) => t.branch === branch).sort((a, b) => a.tier - b.tier);

  const getPrereqHint = (def: TalentDef): string | null => {
    if (isTalentUnlocked(def, state)) return null;
    if (def.branch === 'apex') {
      return tx(
        lang,
        `ปลดล็อกเมื่ออัปสกิลขั้น 5 อย่างน้อย 1 สาย หรือใช้แต้มรวม ${def.minTotalSp || 10} SP (${spentSp}/${def.minTotalSp || 10})`,
        `Unlock any Tier 5 skill OR spend ${def.minTotalSp || 10} total SP (${spentSp}/${def.minTotalSp || 10})`
      );
    }
    const parent = def.requires?.[0] ? talentById[def.requires[0]] : null;
    if (!parent) return null;
    const pLoc = localizeTalent(parent, lang);
    return tx(lang, `ต้องอัป "${pLoc.name}" อย่างน้อย Lv.1 ก่อน`, `Requires "${pLoc.name}" Lv.1 first`);
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Top SP Header + Free Respec */}
      <div
        className="surface-card surface-card-gold"
        style={{
          padding: '11px 13px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 800, letterSpacing: '0.06em' }}>
              ARCANE SKILL TREE
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                padding: '1px 6px',
                borderRadius: 999,
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              {spentSp}/{maxTotalSp} SP
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            {tx(
              lang,
              'แตะโหนดเพื่อดูรายละเอียด · อัปตามสายเพื่อปลดล็อก 6 สกิลแปลก & คีย์สโตนมิติ',
              'Tap any node to inspect · Climb branches to unlock 6 Exotic Skills & Mythic Apex'
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
          <div
            className="tabular-nums"
            style={{
              fontSize: 19,
              fontWeight: 900,
              color: state.skillPoints > 0 ? 'var(--text-gold-accent)' : 'var(--text-muted)',
              lineHeight: 1,
            }}
          >
            {state.skillPoints} SP
          </div>
          {spentSp > 0 && (
            <button
              id="resetSkillTreeBtn"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3500);
                } else {
                  setConfirmReset(false);
                  onResetTalents();
                }
              }}
              style={{
                padding: '3px 7px',
                borderRadius: 7,
                fontSize: 9.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                background: confirmReset ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-inset)',
                border: `1px solid ${confirmReset ? 'rgba(239, 68, 68, 0.55)' : 'var(--border-subtle)'}`,
                color: confirmReset ? '#f87171' : 'var(--text-muted)',
              }}
            >
              <Icon name="rotate-ccw" size={10} />
              <span>
                {confirmReset
                  ? tx(lang, 'แตะอีกครั้งเพื่อคืน SP', 'Confirm Reset?')
                  : tx(lang, 'รีเซ็ตฟรี', 'Respec')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Visual Interactive Skill Tree Canvas */}
      <div
        className="surface-card"
        style={{
          padding: '12px 10px 14px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Branch Column Headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 8 }}>
          {COLUMNS.map((bId) => {
            const bm = BRANCH_META[bId];
            const bNodes = getBranchNodes(bId);
            const bSpent = bNodes.reduce((sum, n) => sum + (state.talents[n.id] || 0), 0);
            return (
              <div
                key={bId}
                style={{
                  textAlign: 'center',
                  padding: '5px 4px',
                  borderRadius: 10,
                  background: bm.bg,
                  border: `1px solid ${bm.border}`,
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 800, color: bm.color }}>
                  <Icon name={bm.icon} size={11} />
                  <span>{lang === 'en' ? bm.en : bm.th}</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {bSpent} SP
                </div>
              </div>
            );
          })}
        </div>

        {/* Graph Area (SVG Connectors + Positioned Node Grid) */}
        <div style={{ position: 'relative', width: '100%', height: 438 }}>
          {/* SVG Connecting Lines */}
          <svg
            viewBox="0 0 300 438"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            {/* Vertical edges within each of the 3 branches */}
            {COLUMNS.map((bId) => {
              const bm = BRANCH_META[bId];
              const nodes = getBranchNodes(bId);
              return nodes.slice(1).map((child) => {
                const parentId = child.requires?.[0];
                const parent = parentId ? talentById[parentId] : null;
                if (!parent) return null;
                const parentRank = state.talents[parent.id] || 0;
                const childRank = state.talents[child.id] || 0;
                const x = COL_X[bId];
                const y1 = TIER_Y[parent.tier] + 22;
                const y2 = TIER_Y[child.tier] - 22;
                const isLit = childRank > 0;
                const isAvail = parentRank > 0;
                return (
                  <g key={`${parent.id}->${child.id}`}>
                    <line
                      x1={x}
                      y1={y1}
                      x2={x}
                      y2={y2}
                      stroke={isLit ? bm.color : isAvail ? bm.border : 'var(--border-subtle)'}
                      strokeWidth={isLit ? 3.5 : isAvail ? 2.2 : 1.5}
                      strokeDasharray={isAvail ? undefined : '4 4'}
                      strokeLinecap="round"
                    />
                  </g>
                );
              });
            })}

            {/* 3 Curved Convergence Lines from Tier 5 -> Tier 6 Apex Keystone */}
            {(['chaos_dice', 'night_owl_curse', 'mimic_whisper'] as TalentId[]).map((reqId) => {
              const parent = talentById[reqId];
              if (!parent) return null;
              const x1 = COL_X[parent.branch];
              const y1 = TIER_Y[5] + 22;
              const x2 = COL_X.apex;
              const y2 = TIER_Y[6] - 26;
              const midY = (y1 + y2) / 2;
              const apexRank = state.talents.reality_glitch || 0;
              const parentRank = state.talents[reqId] || 0;
              const isLit = apexRank > 0 && parentRank > 0;
              const isAvail = parentRank > 0 || isTalentUnlocked(apexNode, state);
              return (
                <path
                  key={`apex-${reqId}`}
                  d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                  fill="none"
                  stroke={isLit ? '#e879f9' : isAvail ? 'rgba(232, 121, 249, 0.45)' : 'var(--border-subtle)'}
                  strokeWidth={isLit ? 3.2 : isAvail ? 2 : 1.4}
                  strokeDasharray={isAvail ? undefined : '4 4'}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Interactive Skill Nodes (3 main branches + Apex) */}
          {TALENTS.filter((n) => n.branch !== 'neutral').map((node) => {
            const rank = state.talents[node.id] || 0;
            const unlocked = isTalentUnlocked(node, state);
            const maxed = rank >= node.maxRank;
            const canUp = state.skillPoints > 0 && unlocked && !maxed;
            const isSel = selected.id === node.id;
            const bm = BRANCH_META[node.branch];
            const isApex = node.branch === 'apex';
            const leftPct = (COL_X[node.branch] / 300) * 100;
            const topPx = TIER_Y[node.tier];
            const nodeSize = isApex ? 56 : 48;
            const loc = localizeTalent(node, lang);

            return (
              <div
                key={node.id}
                style={{
                  position: 'absolute',
                  left: `${leftPct}%`,
                  top: topPx,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: isApex ? 140 : 94,
                  zIndex: isSel ? 4 : 2,
                }}
              >
                <button
                  id={`skillNode_${node.id}`}
                  onClick={() => setSelectedId(node.id)}
                  aria-label={loc.name}
                  style={{
                    width: nodeSize,
                    height: nodeSize,
                    borderRadius: isApex ? 18 : node.isExotic ? 15 : 999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    background:
                      rank > 0
                        ? bm.bg
                        : unlocked
                          ? 'var(--bg-inset)'
                          : 'var(--bg-card)',
                    border: `2px solid ${
                      isSel
                        ? 'var(--gold-bright)'
                        : rank > 0
                          ? bm.color
                          : canUp
                            ? bm.border
                            : 'var(--border-subtle)'
                    }`,
                    color: rank > 0 ? bm.color : unlocked ? 'var(--text-main)' : 'var(--text-muted)',
                    opacity: unlocked ? 1 : 0.48,
                    boxShadow: isSel
                      ? `0 0 0 3px ${bm.color}33, 0 0 16px ${bm.color}55`
                      : rank > 0
                        ? `0 0 12px ${bm.color}33`
                        : undefined,
                    transition: 'transform 140ms ease, box-shadow 140ms ease',
                    transform: isSel ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  <Icon name={unlocked ? node.icon : 'lock'} size={isApex ? 22 : 18} />

                  {/* Exotic Star Dot */}
                  {node.isExotic && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -5,
                        left: -5,
                        fontSize: 10,
                        lineHeight: 1,
                        background: 'var(--bg-card)',
                        borderRadius: 999,
                        padding: 2,
                        border: `1px solid ${bm.border}`,
                      }}
                    >
                      {node.emoji || '✨'}
                    </span>
                  )}

                  {/* Upgradeable green/gold pulse dot */}
                  {canUp && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -3,
                        right: -3,
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        background: 'var(--gold-bright)',
                        border: '2px solid var(--bg-card)',
                      }}
                    />
                  )}

                  {/* Rank Badge */}
                  <span
                    className="tabular-nums"
                    style={{
                      position: 'absolute',
                      bottom: -7,
                      right: '50%',
                      transform: 'translateX(50%)',
                      fontSize: 8.5,
                      fontWeight: 900,
                      padding: '0 5px',
                      borderRadius: 999,
                      whiteSpace: 'nowrap',
                      background: maxed
                        ? 'var(--chip-emerald-bg)'
                        : rank > 0
                          ? '#181425'
                          : 'var(--bg-inset)',
                      color: maxed
                        ? 'var(--chip-emerald-text)'
                        : rank > 0
                          ? bm.color
                          : 'var(--text-muted)',
                      border: `1px solid ${maxed ? 'var(--chip-emerald-border)' : rank > 0 ? bm.color : 'var(--border-subtle)'}`,
                    }}
                  >
                    {maxed ? 'MAX' : `${rank}/${node.maxRank}`}
                  </span>
                </button>

                {/* Compact Node Label */}
                <span
                  style={{
                    marginTop: 7,
                    fontSize: 9.5,
                    fontWeight: isSel || rank > 0 ? 800 : 600,
                    color: isSel ? 'var(--text-gold-accent)' : unlocked ? 'var(--text-secondary)' : 'var(--text-muted)',
                    textAlign: 'center',
                    maxWidth: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    lineHeight: 1.15,
                  }}
                >
                  {loc.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Universal Neutral Magic Attack Spells Strip (Usable by ALL 20 Classes) */}
      <div
        className="surface-card"
        style={{
          padding: '11px 12px',
          borderColor: BRANCH_META.neutral.border,
          background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08), rgba(168, 85, 247, 0.06))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 9 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="zap" size={13} style={{ color: BRANCH_META.neutral.color }} />
            <span style={{ fontSize: 11, fontWeight: 800, color: BRANCH_META.neutral.color, letterSpacing: '0.04em' }}>
              {tx(lang, '✦ เวทย์มนตร์กลาง (ทุกอาชีพใช้ได้)', '✦ NEUTRAL MAGIC (ALL CLASSES)')}
            </span>
          </div>
          <span
            className="tabular-nums"
            style={{
              fontSize: 9.5,
              fontWeight: 800,
              padding: '1px 6px',
              borderRadius: 999,
              background: BRANCH_META.neutral.bg,
              border: `1px solid ${BRANCH_META.neutral.border}`,
              color: BRANCH_META.neutral.color,
            }}
          >
            {getBranchNodes('neutral').reduce((s, n) => s + (state.talents[n.id] || 0), 0)} SP
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 7 }}>
          {getBranchNodes('neutral').map((node) => {
            const rank = state.talents[node.id] || 0;
            const unlocked = isTalentUnlocked(node, state);
            const maxed = rank >= node.maxRank;
            const canUp = state.skillPoints > 0 && unlocked && !maxed;
            const isSel = selected.id === node.id;
            const bm = BRANCH_META.neutral;
            const loc = localizeTalent(node, lang);
            return (
              <button
                key={node.id}
                id={`skillNode_${node.id}`}
                onClick={() => setSelectedId(node.id)}
                style={{
                  padding: '8px 6px',
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  position: 'relative',
                  background: rank > 0 ? bm.bg : unlocked ? 'var(--bg-inset)' : 'var(--bg-card)',
                  border: `2px solid ${
                    isSel
                      ? 'var(--gold-bright)'
                      : rank > 0
                        ? bm.color
                        : canUp
                          ? bm.border
                          : 'var(--border-subtle)'
                  }`,
                  color: rank > 0 ? bm.color : unlocked ? 'var(--text-main)' : 'var(--text-muted)',
                  opacity: unlocked ? 1 : 0.52,
                  boxShadow: isSel ? `0 0 0 2px ${bm.color}33` : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 9, fontWeight: 800, opacity: 0.75 }}>T{node.tier}</span>
                  <Icon name={unlocked ? node.icon : 'lock'} size={14} />
                  <span className="tabular-nums" style={{ fontSize: 9.5, fontWeight: 900 }}>
                    {maxed ? 'MAX' : `${rank}/${node.maxRank}`}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: isSel || rank > 0 ? 800 : 600,
                    color: isSel ? 'var(--text-gold-accent)' : unlocked ? 'var(--text-main)' : 'var(--text-muted)',
                    textAlign: 'center',
                    lineHeight: 1.15,
                  }}
                >
                  {loc.name}
                </span>
                {canUp && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -3,
                      right: -3,
                      width: 9,
                      height: 9,
                      borderRadius: 999,
                      background: 'var(--gold-bright)',
                      border: '2px solid var(--bg-card)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspector & Upgrade Action Card */}
      <div
        className={`surface-card ${selectedRank > 0 || selectedCanUp ? 'surface-card-gold' : ''}`}
        style={{
          padding: 13,
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          borderColor: selectedBranch.border,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div
            className="surface-inset"
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: selectedBranch.bg,
              borderColor: selectedBranch.border,
              color: selectedBranch.color,
              flexShrink: 0,
            }}
          >
            <Icon name={selected.icon} size={20} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: 999,
                  background: selectedBranch.bg,
                  color: selectedBranch.color,
                  border: `1px solid ${selectedBranch.border}`,
                }}
              >
                {lang === 'en' ? selectedBranch.en : selectedBranch.th} · T{selected.tier}
              </span>
              {selected.isExotic && (
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: 'rgba(217, 70, 239, 0.16)',
                    border: '1px solid rgba(232, 121, 249, 0.45)',
                    color: '#e879f9',
                  }}
                >
                  {selected.emoji} {tx(lang, 'สกิลแปลก', 'Exotic')}
                </span>
              )}
              <span className="tabular-nums" style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                Lv.{selectedRank}/{selected.maxRank}
              </span>
            </div>
            <div className="font-display" style={{ fontSize: 18, fontWeight: 700, marginTop: 2, lineHeight: 1.15 }}>
              {selectedLoc.name}
            </div>
          </div>

          <button
            id="upgradeSelectedSkillBtn"
            disabled={!selectedCanUp}
            onClick={() => onUpgradeTalent(selected.id)}
            style={{
              padding: '8px 13px',
              borderRadius: 10,
              background: selectedMaxed
                ? 'var(--chip-emerald-bg)'
                : selectedCanUp
                  ? 'var(--chip-gold-active-bg)'
                  : 'var(--chip-muted-bg)',
              color: selectedMaxed
                ? 'var(--chip-emerald-text)'
                : selectedCanUp
                  ? 'var(--chip-gold-active-text)'
                  : 'var(--text-muted)',
              fontSize: 11.5,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {selectedMaxed
              ? '★ MAX'
              : !selectedUnlocked
                ? tx(lang, 'ล็อกอยู่', 'Locked')
                : tx(lang, 'อัป (1 SP)', 'Up (1 SP)')}
          </button>
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
          {selectedLoc.desc}
        </p>

        {/* Rank pips */}
        <div style={{ display: 'flex', gap: 4 }}>
          {Array.from({ length: selected.maxRank }).map((_, idx) => (
            <span
              key={idx}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 99,
                background: idx < selectedRank ? selectedBranch.color : 'var(--track-bg)',
              }}
            />
          ))}
        </div>

        {/* Unlock requirement hint if locked */}
        {!selectedUnlocked && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              color: '#fbbf24',
              background: 'var(--bg-inset)',
              padding: '6px 9px',
              borderRadius: 9,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Icon name="lock" size={12} />
            <span>{getPrereqHint(selected)}</span>
          </div>
        )}
      </div>
    </section>
  );
};
