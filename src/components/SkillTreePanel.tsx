import React, { useMemo, useState } from 'react';
import { TALENTS } from '../data/gameData';
import { getNeutralTreeSpentPoints, NEUTRAL_SKILL_TREE } from '../data/neutralSkillTreeData';
import { getTotalSpentSkillPoints, isTalentUnlocked } from '../engine/gameLogic';
import { localizeTalent, tx } from '../i18n/translations';
import type {
  AppLanguage,
  ArcaneKeystoneId,
  GameState,
  NeutralKeystoneId,
  SpellSlot,
  TalentBranchId,
  TalentDef,
  TalentId,
} from '../types/game';
import { Icon } from './Icon';
import { NeutralSkillTreeView } from './NeutralSkillTreeView';

interface SkillTreePanelProps {
  state: GameState;
  lang: AppLanguage;
  onUpgradeTalent: (id: TalentId) => void;
  onResetTalents: () => void;
  onToggleArcaneKeystone: (keystoneId: ArcaneKeystoneId) => void;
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
  root: {
    th: 'แก่นอาร์เคน',
    en: 'Root',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(251, 191, 36, 0.52)',
    icon: 'sparkles',
  },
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
  bridge: {
    th: 'ลูกผสมข้ามกิ่ง',
    en: 'Synergy Bridge',
    color: '#f472b6',
    bg: 'rgba(236, 72, 153, 0.15)',
    border: 'rgba(244, 114, 182, 0.52)',
    icon: 'sparkles',
  },
  apex: {
    th: 'Apex Keystone',
    en: 'Apex Keystone',
    color: '#e879f9',
    bg: 'rgba(217, 70, 239, 0.18)',
    border: 'rgba(232, 121, 249, 0.58)',
    icon: 'crown',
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

const COL_X: Record<TalentBranchId, number> = {
  root: 150,
  wrath: 50,
  arcana: 150,
  fortune: 250,
  bridge: 150,
  apex: 150,
  neutral: 150,
};

const BRIDGE_COL_X: Partial<Record<TalentId, number>> = {
  blood_fortune: 50,
  chrono_wrath: 150,
  sage_merchant: 250,
};

export const SkillTreePanel: React.FC<SkillTreePanelProps> = ({
  state,
  lang,
  onUpgradeTalent,
  onResetTalents,
  onToggleArcaneKeystone,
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
          🔥 {tx(lang, `อาร์เคน 28 โหนด (${spentSp - neutralSpent})`, `Arcane Tree 28 (${spentSp - neutralSpent})`)}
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
                  🔥 {tx(lang, 'ผังอาร์เคน 28 โหนด', '28-NODE ARCANE SKILL TREE')}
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
                  '1 แก่นอาร์เคน · 3 สายหลัก (7 ชั้น) · 3 โหนดลูกผสมข้ามกิ่ง · 3 Apex Keystones',
                  '1 Root · 3 Branches (7 Tiers) · 3 Cross-Branch Bridges · 3 Apex Keystones'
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

            {/* Positioned Graph Area with Glowing SVG Connectors (Row 0 Root + Rows 1..7 Branches + Row 8 Bridges) */}
            {(() => {
              const ARCANE_ROW_H = 66;
              const ARCANE_OFFSET = 32;
              const ARCANE_H = ARCANE_OFFSET + 8 * ARCANE_ROW_H + 34;
              const graphNodes = TALENTS.filter((n) => n.branch !== 'neutral' && n.branch !== 'apex');
              const getNodeX = (n: TalentDef) => (n.branch === 'bridge' ? BRIDGE_COL_X[n.id] ?? 150 : COL_X[n.branch]);
              const getNodeY = (n: TalentDef) => ARCANE_OFFSET + n.tier * ARCANE_ROW_H;
              const rootNode = talentById.arcane_focus;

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
                    {/* Root -> Tier 1 visual connector paths */}
                    {rootNode &&
                      (['arcane_power', 'scholar_mind', 'shard_magnet'] as TalentId[]).map((childId) => {
                        const child = talentById[childId];
                        if (!child) return null;
                        const x1 = getNodeX(rootNode);
                        const y1 = getNodeY(rootNode);
                        const x2 = getNodeX(child);
                        const y2 = getNodeY(child);
                        const lit = (state.talents[rootNode.id] || 0) > 0 && (state.talents[child.id] || 0) > 0;
                        const midY = (y1 + y2) / 2;
                        const d = x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
                        return (
                          <path
                            key={`root->${childId}`}
                            d={d}
                            fill="none"
                            stroke={lit ? '#fbbf24' : 'rgba(251, 191, 36, 0.35)'}
                            strokeWidth={lit ? 2.4 : 1.5}
                          />
                        );
                      })}

                    {/* Branch & Cross-Branch Bridge Connectors */}
                    {graphNodes.map((node) =>
                      (node.requires || []).map((reqId) => {
                        const parent = talentById[reqId];
                        if (!parent) return null;
                        const x1 = getNodeX(parent);
                        const y1 = getNodeY(parent);
                        const x2 = getNodeX(node);
                        const y2 = getNodeY(node);
                        const pRank = state.talents[parent.id] || 0;
                        const cRank = state.talents[node.id] || 0;
                        const lit = pRank > 0 && cRank > 0;
                        const avail = pRank > 0 && cRank === 0;
                        const bm = BRANCH_META[node.branch];
                        const strokeColor = lit
                          ? node.branch === 'bridge'
                            ? '#f472b6'
                            : bm.color
                          : avail
                            ? '#fbbf24'
                            : 'rgba(148, 163, 184, 0.25)';
                        const isCross = x1 !== x2;
                        const midY = (y1 + y2) / 2;
                        const d = isCross
                          ? `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`
                          : `M ${x1} ${y1} L ${x2} ${y2}`;
                        return (
                          <path
                            key={`${reqId}->${node.id}`}
                            d={d}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={lit ? 2.6 : avail ? 1.8 : 1.3}
                            strokeDasharray={node.branch === 'bridge' && !lit ? '4 3' : undefined}
                            strokeOpacity={lit ? 0.92 : avail ? 0.65 : 0.45}
                          />
                        );
                      })
                    )}
                  </svg>

                  {/* 25 Graph Card-Nodes (1 Root + 21 Branch + 3 Bridges) */}
                  {graphNodes.map((node) => {
                    const rank = state.talents[node.id] || 0;
                    const unlocked = isTalentUnlocked(node, state);
                    const maxed = rank >= node.maxRank;
                    const canUp = state.skillPoints > 0 && unlocked && !maxed;
                    const isSel = selected.id === node.id;
                    const bm = BRANCH_META[node.branch];
                    const leftPct = (getNodeX(node) / 300) * 100;
                    const topPx = getNodeY(node);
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
                          width: node.branch === 'root' ? '44%' : '30.5%',
                          padding: '5px 4px 4px',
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

          {/* Dedicated 3-Card Apex Keystones Banner (Matches Neutral Keystones Banner) */}
          <div
            className="surface-card surface-card-gold"
            style={{
              padding: '10px 11px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Icon name="crown" size={13} style={{ color: '#e879f9' }} />
                <span style={{ fontSize: 11, fontWeight: 800, color: '#e879f9', letterSpacing: '0.04em' }}>
                  {tx(lang, 'ARCANE APEX KEYSTONES (เปิดได้ครั้งละ 1 อัน)', 'ARCANE APEX KEYSTONES (1 ACTIVE)')}
                </span>
              </div>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 9.5,
                  fontWeight: 800,
                  color: spentSp - neutralSpent >= 12 ? '#34d399' : 'var(--text-muted)',
                }}
              >
                {spentSp - neutralSpent >= 12 ? '✓ 12+ SP' : `${spentSp - neutralSpent}/12 SP`}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
              {TALENTS.filter((n) => n.branch === 'apex').map((ks) => {
                const rank = state.talents[ks.id] || 0;
                const unlocked = isTalentUnlocked(ks, state);
                const isActive = state.activeArcaneKeystone === ks.id;
                const isSel = selected.id === ks.id;
                const ksLoc = localizeTalent(ks, lang);
                return (
                  <button
                    key={ks.id}
                    id={`skillNode_${ks.id}`}
                    onClick={() => setSelectedId(ks.id)}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 11,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 3,
                      background: isActive
                        ? 'rgba(217, 70, 239, 0.22)'
                        : rank > 0
                          ? 'var(--bg-inset)'
                          : 'var(--bg-card)',
                      border: `2px solid ${
                        isSel
                          ? 'var(--gold-bright)'
                          : isActive
                            ? '#e879f9'
                            : rank > 0
                              ? 'rgba(232, 121, 249, 0.55)'
                              : 'var(--border-subtle)'
                      }`,
                      opacity: unlocked ? 1 : 0.52,
                    }}
                  >
                    <span style={{ fontSize: 16, lineHeight: 1 }}>{unlocked ? ks.emoji || '👑' : '🔒'}</span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        color: isActive ? '#e879f9' : 'var(--text-main)',
                        textAlign: 'center',
                        lineHeight: 1.15,
                      }}
                    >
                      {ksLoc.name}
                    </span>
                    <span
                      style={{
                        fontSize: 8.5,
                        fontWeight: 800,
                        color: isActive ? '#34d399' : rank > 0 ? '#d8b4fe' : 'var(--text-muted)',
                      }}
                    >
                      {isActive
                        ? tx(lang, '★ เปิดอยู่', '★ ACTIVE')
                        : rank > 0
                          ? tx(lang, 'ปลดล็อกแล้ว', 'Unlocked')
                          : tx(lang, 'ล็อก (12 SP)', 'Locked')}
                    </span>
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

        {/* Activate / Deactivate Arcane Apex Keystone */}
        {selected.branch === 'apex' && selectedRank >= 1 && (
          <button
            id="toggleArcaneKeystoneBtn"
            disabled={timerRunning}
            onClick={() => onToggleArcaneKeystone(selected.id as ArcaneKeystoneId)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 800,
              background:
                state.activeArcaneKeystone === selected.id
                  ? 'rgba(239, 68, 68, 0.18)'
                  : 'rgba(217, 70, 239, 0.22)',
              border: `1px solid ${
                state.activeArcaneKeystone === selected.id
                  ? 'rgba(239, 68, 68, 0.5)'
                  : 'rgba(232, 121, 249, 0.58)'
              }`,
              color: state.activeArcaneKeystone === selected.id ? '#f87171' : '#e879f9',
              opacity: timerRunning ? 0.5 : 1,
            }}
          >
            {state.activeArcaneKeystone === selected.id
              ? tx(lang, 'ปิดคีย์สโตนอาร์เคนนี้', 'Deactivate Arcane Keystone')
              : tx(lang, '👑 เปิดใช้งานคีย์สโตนอาร์เคนนี้', '👑 Activate Arcane Keystone')}
          </button>
        )}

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
