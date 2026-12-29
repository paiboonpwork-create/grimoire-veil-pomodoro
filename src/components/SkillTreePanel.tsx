import React, { useMemo, useState } from 'react';
import { TALENTS } from '../data/gameData';
import { getNeutralTreeSpentPoints, NEUTRAL_SKILL_TREE } from '../data/neutralSkillTreeData';
import { getTotalSpentSkillPoints, isTalentUnlocked } from '../engine/gameLogic';
import { localizeTalent, tx } from '../i18n/translations';
import type { AppLanguage, GameState, NeutralKeystoneId, SpellSlot, TalentBranchId, TalentDef, TalentId } from '../types/game';
import { Icon } from './Icon';
import { NeutralSkillTreeView } from './NeutralSkillTreeView';

interface SkillTreePanelProps {
  state: GameState;
  lang: AppLanguage;
  onUpgradeTalent: (id: TalentId) => void;
  onResetTalents: () => void;
  onUpgradeNeutralNode: (nodeId: string) => void;
  onToggleNeutralKeystone: (keystoneId: NeutralKeystoneId) => void;
  onResetNeutralTree: () => void;
  onSelectSpellSlot: (slot: SpellSlot) => void;
  onToggleSupportSlot: (slot: import('../types/game').NeutralSpellId) => void;
  onCycleSpellGambit: (slot: SpellSlot) => void;
  timerRunning: boolean;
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

export const SkillTreePanel: React.FC<SkillTreePanelProps> = ({
  state,
  lang,
  onUpgradeTalent,
  onResetTalents,
  onUpgradeNeutralNode,
  onToggleNeutralKeystone,
  onResetNeutralTree,
  onSelectSpellSlot,
  onToggleSupportSlot,
  onCycleSpellGambit,
  timerRunning,
}) => {
  const [treeMode, setTreeMode] = useState<'neutral' | 'arcane'>('neutral');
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
  const neutralSpent = getNeutralTreeSpentPoints(state);
  const maxTotalSp = useMemo(
    () =>
      TALENTS.filter((t) => t.branch !== 'neutral').reduce((s, t) => s + t.maxRank, 0) +
      NEUTRAL_SKILL_TREE.reduce((s, n) => s + n.maxRank, 0),
    []
  );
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

      {/* Tree Switcher: 32-Node Neutral Magic Tree vs 16-Node Arcane Skill Tree */}
      <div className="segmented-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <button
          id="skillTreeModeNeutral"
          onClick={() => setTreeMode('neutral')}
          className={`segmented-btn ${treeMode === 'neutral' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 6px' }}
        >
          ✦ {tx(lang, `เวทย์กลาง 32 โหนด (${neutralSpent})`, `Neutral Magic 32 (${neutralSpent})`)}
        </button>
        <button
          id="skillTreeModeArcane"
          onClick={() => setTreeMode('arcane')}
          className={`segmented-btn ${treeMode === 'arcane' ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '7px 6px' }}
        >
          🔥 {tx(lang, `อาร์เคน 16 โหนด (${spentSp - neutralSpent})`, `Arcane Tree 16 (${spentSp - neutralSpent})`)}
        </button>
      </div>

      {treeMode === 'neutral' ? (
        <NeutralSkillTreeView
          state={state}
          lang={lang}
          onUpgradeNeutralNode={onUpgradeNeutralNode}
          onToggleNeutralKeystone={onToggleNeutralKeystone}
          onResetNeutralTree={onResetNeutralTree}
          onSelectSpellSlot={onSelectSpellSlot}
          onToggleSupportSlot={onToggleSupportSlot}
          onCycleSpellGambit={onCycleSpellGambit}
          timerRunning={timerRunning}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Arcane Tree Status Strip (Matches Neutral Tree Style) */}
          <div
            className="surface-inset"
            style={{
              padding: '9px 11px',
              borderRadius: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              borderColor: 'rgba(249, 115, 22, 0.36)',
              background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(217, 70, 239, 0.08))',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#fb923c' }}>
                  🔥 {tx(lang, 'ผังอาร์เคน 16 โหนด', '16-NODE ARCANE SKILL TREE')}
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: 'rgba(249, 115, 22, 0.16)',
                    color: '#fdba74',
                    border: '1px solid rgba(249, 115, 22, 0.35)',
                  }}
                >
                  {spentSp - neutralSpent}/{TALENTS.filter((t) => t.branch !== 'neutral').reduce((s, t) => s + t.maxRank, 0)} SP
                </span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                {tx(
                  lang,
                  '3 สายหลัก · 6 สกิลแปลก (★) · 1 คีย์สโตนมิติขั้นสูงสุด',
                  '3 Branches · 6 Exotic Skills (★) · 1 Mythic Paradox Keystone'
                )}
              </div>
            </div>
          </div>

          {/* Unified 3-Column Card-Node Skill Tree Canvas (Matches NeutralSkillTreeView) */}
          <div
            className="surface-card"
            style={{
              padding: '10px 8px 12px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* 3 Branch Column Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 6 }}>
              {COLUMNS.map((bId) => {
                const bm = BRANCH_META[bId];
                const bNodes = getBranchNodes(bId);
                const bSpent = bNodes.reduce((sum, n) => sum + (state.talents[n.id] || 0), 0);
                return (
                  <div
                    key={bId}
                    style={{
                      textAlign: 'center',
                      padding: '4px 3px',
                      borderRadius: 9,
                      background: bm.bg,
                      border: `1px solid ${bm.border}`,
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 800, color: bm.color }}>
                      <Icon name={bm.icon} size={10} />
                      <span>{lang === 'en' ? bm.en : bm.th}</span>
                    </div>
                    <div className="tabular-nums" style={{ fontSize: 8.5, color: 'var(--text-muted)', fontWeight: 700 }}>
                      {bSpent} SP
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Positioned Graph Area with Glowing SVG Connectors (5 Tiers) */}
            {(() => {
              const ARCANE_ROW_H = 68;
              const ARCANE_OFFSET = 32;
              const ARCANE_H = ARCANE_OFFSET + 4 * ARCANE_ROW_H + 34;
              const branchNodes = TALENTS.filter((n) => n.branch !== 'neutral' && n.branch !== 'apex');
              return (
                <div style={{ position: 'relative', width: '100%', height: ARCANE_H }}>
                  <svg
                    viewBox={`0 0 300 ${ARCANE_H}`}
                    preserveAspectRatio="none"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                    }}
                  >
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
                        const y1 = ARCANE_OFFSET + (parent.tier - 1) * ARCANE_ROW_H;
                        const y2 = ARCANE_OFFSET + (child.tier - 1) * ARCANE_ROW_H;
                        const isLit = parentRank > 0 && childRank > 0;
                        const isAvail = parentRank > 0 && childRank === 0;
                        return (
                          <path
                            key={`${parent.id}->${child.id}`}
                            d={`M ${x} ${y1} L ${x} ${y2}`}
                            fill="none"
                            stroke={isLit ? bm.color : isAvail ? '#fbbf24' : 'rgba(148, 163, 184, 0.25)'}
                            strokeWidth={isLit ? 2.6 : isAvail ? 1.8 : 1.3}
                            strokeOpacity={isLit ? 0.92 : isAvail ? 0.65 : 0.45}
                          />
                        );
                      });
                    })}
                  </svg>

                  {/* 15 Branch Card-Nodes */}
                  {branchNodes.map((node) => {
                    const rank = state.talents[node.id] || 0;
                    const unlocked = isTalentUnlocked(node, state);
                    const maxed = rank >= node.maxRank;
                    const canUp = state.skillPoints > 0 && unlocked && !maxed;
                    const isSel = selected.id === node.id;
                    const bm = BRANCH_META[node.branch];
                    const leftPct = (COL_X[node.branch] / 300) * 100;
                    const topPx = ARCANE_OFFSET + (node.tier - 1) * ARCANE_ROW_H;
                    const loc = localizeTalent(node, lang);

                    return (
                      <button
                        key={node.id}
                        id={`skillNode_${node.id}`}
                        onClick={() => setSelectedId(node.id)}
                        style={{
                          position: 'absolute',
                          left: `${leftPct}%`,
                          top: topPx,
                          transform: 'translate(-50%, -50%)',
                          width: '30.5%',
                          padding: '6px 4px 5px',
                          borderRadius: 11,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 2,
                          background: rank > 0 ? bm.bg : unlocked ? 'var(--bg-inset)' : 'var(--bg-card)',
                          border: `${node.isExotic || isSel ? 2 : 1.5}px solid ${
                            isSel
                              ? 'var(--gold-bright)'
                              : rank > 0
                                ? bm.color
                                : canUp
                                  ? bm.border
                                  : 'var(--border-subtle)'
                          }`,
                          boxShadow: isSel
                            ? `0 0 0 2px ${bm.color}44, 0 4px 12px rgba(0,0,0,0.22)`
                            : node.isExotic && rank > 0
                              ? `0 0 10px ${bm.color}55`
                              : undefined,
                          opacity: unlocked ? 1 : 0.5,
                          zIndex: isSel ? 5 : 2,
                        }}
                      >
                        {/* Top Icon + Rank */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          {unlocked ? (
                            node.emoji ? (
                              <span style={{ fontSize: 12, lineHeight: 1 }}>{node.emoji}</span>
                            ) : (
                              <Icon name={node.icon} size={12} style={{ color: rank > 0 ? bm.color : 'var(--text-main)' }} />
                            )
                          ) : (
                            <span style={{ fontSize: 11, lineHeight: 1 }}>🔒</span>
                          )}
                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: 8.5,
                              fontWeight: 900,
                              color: maxed ? '#34d399' : rank > 0 ? bm.color : 'var(--text-muted)',
                            }}
                          >
                            {maxed ? 'MAX' : `${rank}/${node.maxRank}`}
                          </span>
                        </div>

                        {/* Node Name */}
                        <span
                          style={{
                            fontSize: 8.5,
                            fontWeight: isSel || rank > 0 ? 800 : 600,
                            color: isSel
                              ? 'var(--text-gold-accent)'
                              : unlocked
                                ? 'var(--text-main)'
                                : 'var(--text-muted)',
                            maxWidth: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            lineHeight: 1.15,
                          }}
                        >
                          {loc.name}
                        </span>

                        {/* Exotic Star Badge */}
                        {node.isExotic && (
                          <span
                            style={{
                              position: 'absolute',
                              top: -4,
                              left: -3,
                              fontSize: 8.5,
                              lineHeight: 1,
                              padding: '1px 3px',
                              borderRadius: 6,
                              background: '#181425',
                              color: '#fbbf24',
                              border: '1px solid #fbbf24',
                            }}
                          >
                            ★
                          </span>
                        )}

                        {/* Upgradeable Gold Dot */}
                        {canUp && (
                          <span
                            style={{
                              position: 'absolute',
                              top: -3,
                              right: -3,
                              width: 8,
                              height: 8,
                              borderRadius: 999,
                              background: 'var(--gold-bright)',
                              border: '1.5px solid var(--bg-card)',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          {/* Dedicated Mythic Apex Keystone Banner (Matches Neutral Keystones Banner) */}
          {(() => {
            const apexRank = state.talents[apexNode.id] || 0;
            const apexUnlocked = isTalentUnlocked(apexNode, state);
            const apexMaxed = apexRank >= apexNode.maxRank;
            const apexSel = selected.id === apexNode.id;
            const apexLoc = localizeTalent(apexNode, lang);
            return (
              <button
                id={`skillNode_${apexNode.id}`}
                onClick={() => setSelectedId(apexNode.id)}
                className={`surface-card ${apexRank > 0 || apexSel ? 'surface-card-gold' : ''}`}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  textAlign: 'left',
                  borderColor: apexSel ? 'var(--gold-bright)' : BRANCH_META.apex.border,
                  background: apexRank > 0
                    ? 'linear-gradient(135deg, rgba(217, 70, 239, 0.16), rgba(245, 158, 11, 0.1))'
                    : undefined,
                  opacity: apexUnlocked ? 1 : 0.65,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <div
                    className="surface-inset"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: BRANCH_META.apex.bg,
                      borderColor: BRANCH_META.apex.border,
                      color: BRANCH_META.apex.color,
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {apexUnlocked ? apexNode.emoji || '♾️' : '🔒'}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color: '#e879f9', letterSpacing: '0.04em' }}>
                      👑 {tx(lang, 'APEX KEYSTONE มิติ (ขั้น 6)', 'MYTHIC PARADOX KEYSTONE (T6)')}
                    </div>
                    <div className="font-display" style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-main)' }}>
                      {apexLoc.name}
                    </div>
                  </div>
                </div>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 10,
                    fontWeight: 900,
                    padding: '3px 8px',
                    borderRadius: 99,
                    background: apexMaxed ? 'var(--chip-emerald-bg)' : BRANCH_META.apex.bg,
                    color: apexMaxed ? 'var(--chip-emerald-text)' : '#e879f9',
                    border: `1px solid ${apexMaxed ? 'var(--chip-emerald-border)' : BRANCH_META.apex.border}`,
                    flexShrink: 0,
                  }}
                >
                  {apexMaxed ? '★ MAX' : `${apexRank}/${apexNode.maxRank}`}
                </span>
              </button>
            );
          })()}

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
        </div>
      )}
    </section>
  );
};
