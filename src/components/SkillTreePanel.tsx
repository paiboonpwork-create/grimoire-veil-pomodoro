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
  onSelectArcaneSpec: (
    fork: 'tempo' | 'goal',
    specId: 'sprint_caster' | 'deep_focus' | 'recall_scholar' | 'boss_executioner'
  ) => void;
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
  onSelectArcaneSpec,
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
  const [sheetOpen, setSheetOpen] = useState(false);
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

          {/* Unified MMORPG Dark Obsidian Board with Integrated 3-Branch Headers */}
          {(() => {
            const ARCANE_ROW_H = 66;
            const ARCANE_OFFSET = 32;
            const ARCANE_H = ARCANE_OFFSET + 8 * ARCANE_ROW_H + 34;
            const graphNodes = TALENTS.filter((n) => n.branch !== 'neutral' && n.branch !== 'apex');
            const getNodeX = (n: TalentDef) => (n.branch === 'bridge' ? BRIDGE_COL_X[n.id] ?? 150 : COL_X[n.branch]);
            const getNodeY = (n: TalentDef) => ARCANE_OFFSET + n.tier * ARCANE_ROW_H;
            const rootNode = talentById.arcane_focus;

            return (
              <div className="rpg-tree-board" style={{ padding: '12px 6px 14px' }}>
                <div className="rpg-tree-header" style={{ marginBottom: 8, paddingBottom: 8 }}>
                  <div className="rpg-tree-title" style={{ fontSize: 15 }}>
                    {tx(lang, 'ผังอาร์เคน (Arcane Mastery)', 'Arcane Mastery Tree')}
                  </div>
                  <div className="rpg-tree-sub tabular-nums">
                    {tx(lang, `แต้มคงเหลือ: ${state.skillPoints} · ใช้ไปแล้ว: ${spentSp - neutralSpent} · แตะไอคอนเพื่อดูและอัพสกิล`, `Points Available: ${state.skillPoints} · Points spent: ${spentSp - neutralSpent} · Tap icon to inspect`)}
                  </div>
                </div>

                {/* Integrated 3 Branch Column Headers inside Board */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 0,
                    marginBottom: 6,
                    paddingBottom: 8,
                    borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
                  }}
                >
                  {COLUMNS.map((bId, idx) => {
                    const bm = BRANCH_META[bId];
                    const bNodes = getBranchNodes(bId);
                    const bSpent = bNodes.reduce((sum, n) => sum + (state.talents[n.id] || 0), 0);
                    return (
                      <div
                        key={bId}
                        style={{
                          textAlign: 'center',
                          padding: '2px 4px',
                          borderRight: idx < 2 ? '1px solid rgba(148, 163, 184, 0.14)' : undefined,
                        }}
                      >
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10.5, fontWeight: 800, color: bm.color }}>
                          <Icon name={bm.icon} size={10} />
                          <span>{lang === 'en' ? bm.en : bm.th}</span>
                        </div>
                        <div className="tabular-nums" style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700, marginTop: 1 }}>
                          {bSpent} SP
                        </div>
                      </div>
                    );
                  })}
                </div>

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
                    <defs>
                      <linearGradient id="arcaneGoldArrow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fde047" />
                        <stop offset="100%" stopColor="#f59e0b" />
                      </linearGradient>
                      <marker id="arcaneArrowGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#f59e0b" />
                      </marker>
                      <marker id="arcaneArrowDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="#3b4559" />
                      </marker>
                    </defs>

                    {/* Root -> Tier 1 visual connector arrows */}
                    {rootNode &&
                      (['arcane_power', 'scholar_mind', 'shard_magnet'] as TalentId[]).map((childId) => {
                        const child = talentById[childId];
                        if (!child) return null;
                        const x1 = getNodeX(rootNode);
                        const y1 = getNodeY(rootNode) + 24;
                        const x2 = getNodeX(child);
                        const y2 = getNodeY(child) - 27;
                        const lit = (state.talents[rootNode.id] || 0) > 0 && (state.talents[child.id] || 0) > 0;
                        const midY = (y1 + y2) / 2;
                        const d = x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
                        return (
                          <path
                            key={`root->${childId}`}
                            d={d}
                            fill="none"
                            stroke={lit ? 'url(#arcaneGoldArrow)' : '#334155'}
                            strokeWidth={lit ? 4.2 : 3}
                            strokeLinejoin="round"
                            markerEnd={lit ? 'url(#arcaneArrowGold)' : 'url(#arcaneArrowDim)'}
                            style={lit ? { filter: 'drop-shadow(0 0 3px rgba(245,158,11,0.55))' } : undefined}
                          />
                        );
                      })}

                    {/* Branch & Cross-Branch Bridge Arrows */}
                    {graphNodes.map((node) =>
                      (node.requires || []).map((reqId) => {
                        const parent = talentById[reqId];
                        if (!parent) return null;
                        const x1 = getNodeX(parent);
                        const y1 = getNodeY(parent) + 24;
                        const x2 = getNodeX(node);
                        const y2 = getNodeY(node) - 27;
                        const pRank = state.talents[parent.id] || 0;
                        const cRank = state.talents[node.id] || 0;
                        const lit = pRank > 0 && cRank > 0;
                        const isCross = x1 !== x2;
                        const midY = (y1 + y2) / 2;
                        const d = isCross
                          ? `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`
                          : `M ${x1} ${y1} L ${x2} ${y2}`;
                        return (
                          <path
                            key={`${reqId}->${node.id}`}
                            d={d}
                            fill="none"
                            stroke={lit ? 'url(#arcaneGoldArrow)' : '#334155'}
                            strokeWidth={lit ? 4.2 : 3}
                            strokeLinejoin="round"
                            markerEnd={lit ? 'url(#arcaneArrowGold)' : 'url(#arcaneArrowDim)'}
                            style={lit ? { filter: 'drop-shadow(0 0 3px rgba(245,158,11,0.55))' } : undefined}
                          />
                        );
                      })
                    )}
                  </svg>

                  {/* 25 Graph Square Framed Icon Nodes (1 Root + 21 Branch + 3 Bridges) */}
                  {graphNodes.map((node) => {
                    const rank = state.talents[node.id] || 0;
                    const unlocked = isTalentUnlocked(node, state);
                    const maxed = rank >= node.maxRank;
                    const canUp = state.skillPoints > 0 && unlocked && !maxed;
                    const isSel = selected.id === node.id && sheetOpen;
                    const bm = BRANCH_META[node.branch];
                    const leftPct = (getNodeX(node) / 300) * 100;
                    const topPx = getNodeY(node);
                    const loc = localizeTalent(node, lang);
                    const stateCls = !unlocked
                      ? 'is-locked'
                      : maxed
                        ? 'is-maxed'
                        : rank > 0
                          ? 'is-partial'
                          : 'is-available';

                    return (
                      <button
                        key={node.id}
                        id={`skillNode_${node.id}`}
                        onClick={() => {
                          setSelectedId(node.id);
                          setSheetOpen(true);
                        }}
                        title={loc.name}
                        className={`rpg-tree-node ${stateCls} ${isSel ? 'is-selected' : ''}`}
                          style={{
                            position: 'absolute',
                            left: `${leftPct}%`,
                            top: topPx,
                            transform: 'translate(-50%, -50%)',
                            width: 46,
                            height: 46,
                            zIndex: isSel ? 6 : 2,
                          }}
                        >
                          <div
                            className="rpg-tree-node-art"
                            style={{
                              background: `radial-gradient(circle at 35% 30%, ${bm.color}55, #0b101c 92%)`,
                              fontSize: 20,
                            }}
                          >
                            {node.emoji ? (
                              <span>{node.emoji}</span>
                            ) : (
                              <Icon name={node.icon} size={20} style={{ color: '#f8fafc' }} />
                            )}
                          </div>

                          <span className="rpg-tree-rank-badge tabular-nums">
                            {rank}/{node.maxRank}
                          </span>

                          {node.isExotic && <span className="rpg-tree-corner-tag">★</span>}

                          {canUp && (
                            <span
                              style={{
                                position: 'absolute',
                                top: -4,
                                right: -4,
                                width: 8,
                                height: 8,
                                borderRadius: 999,
                                background: '#fde047',
                                border: '1.5px solid #070b13',
                                boxShadow: '0 0 6px #fbbf24',
                                zIndex: 4,
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {/* Pomodoro Specialization Forks (2 Mutually Exclusive Pairs · Free Swap) */}
          {(() => {
            const arcaneSpent = spentSp - neutralSpent;
            const tempoUnlocked = state.demoFastMode || arcaneSpent >= 5;
            const goalUnlocked = state.demoFastMode || arcaneSpent >= 10;
            const tempoChoices = [
              {
                id: 'sprint_caster' as const,
                emoji: '⚡',
                thName: 'จอมเวทย์สปรินต์',
                enName: 'Sprint Caster',
                thDesc: 'รอบสั้น ≤25 นาที: +22% ดาเมจ · +10% คริ',
                enDesc: '≤25m sprints: +22% DMG · +10% Crit',
                accent: '#f97316',
              },
              {
                id: 'deep_focus' as const,
                emoji: '⏳',
                thName: 'มหาปราชญ์สมาธิลึก',
                enName: 'Deep Focus Archmage',
                thDesc: 'รอบยาว ≥45 นาที: +25% XP · +20% Job XP · +15 MP',
                enDesc: '≥45m deep focus: +25% XP · +20% Job XP · +15 MP',
                accent: '#38bdf8',
              },
            ];
            const goalChoices = [
              {
                id: 'recall_scholar' as const,
                emoji: '📖',
                thName: 'ปราชญ์ทบทวนความทรงจำ',
                enName: 'Recall Scholar',
                thDesc: 'Grimoire Recall & Study +30% · +12% XP ถาวร',
                enDesc: '+30% Recall & Study bonus · +12% XP',
                accent: '#a855f7',
              },
              {
                id: 'boss_executioner' as const,
                emoji: '⚔️',
                thName: 'เพชฌฆาตล่าบอส',
                enName: 'Boss Executioner',
                thDesc: 'ตีมินิบอส/บอส/เรด +25% · +20% Shards บอส',
                enDesc: '+25% Boss/Raid DMG · +20% Boss Shards',
                accent: '#ef4444',
              },
            ];
            return (
              <div
                className="surface-card"
                style={{
                  padding: '10px 11px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#38bdf8', letterSpacing: '0.03em' }}>
                    {tx(lang, '🎯 สายเฉพาะทาง Pomodoro (เลือกได้ 1 ข้าง/คู่ · สลับฟรี)', '🎯 POMODORO SPECIALIZATIONS (FREE SWAP)')}
                  </span>
                  <span className="tabular-nums" style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                    {arcaneSpent} SP
                  </span>
                </div>

                {/* Fork 1: Focus Tempo (5+ SP) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    <span>{tx(lang, 'ทางแยกที่ 1 · จังหวะเวลาโฟกัส', 'Fork I · Focus Tempo')}</span>
                    <span style={{ color: tempoUnlocked ? '#34d399' : 'var(--text-muted)' }}>
                      {tempoUnlocked ? tx(lang, '✓ ปลดล็อกแล้ว', '✓ Unlocked') : `${arcaneSpent}/5 SP`}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {tempoChoices.map((opt) => {
                      const active = state.arcaneTempoSpec === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!tempoUnlocked || timerRunning}
                          onClick={() => onSelectArcaneSpec('tempo', opt.id)}
                          style={{
                            textAlign: 'left',
                            padding: '7px 8px',
                            borderRadius: 10,
                            opacity: tempoUnlocked ? 1 : 0.5,
                            background: active ? `${opt.accent}24` : 'var(--bg-inset)',
                            border: `1.5px solid ${active ? opt.accent : 'var(--border-subtle)'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                            <span style={{ fontSize: 10.5, fontWeight: 800, color: active ? opt.accent : 'var(--text-main)' }}>
                              {opt.emoji} {lang === 'en' ? opt.enName : opt.thName}
                            </span>
                            {active && <span style={{ fontSize: 8.5, fontWeight: 900, color: opt.accent }}>ON</span>}
                          </div>
                          <span style={{ fontSize: 9.2, color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                            {lang === 'en' ? opt.enDesc : opt.thDesc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fork 2: Playstyle Goal (10+ SP) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    <span>{tx(lang, 'ทางแยกที่ 2 · เป้าหมายการผจญภัย', 'Fork II · Adventure Goal')}</span>
                    <span style={{ color: goalUnlocked ? '#34d399' : 'var(--text-muted)' }}>
                      {goalUnlocked ? tx(lang, '✓ ปลดล็อกแล้ว', '✓ Unlocked') : `${arcaneSpent}/10 SP`}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {goalChoices.map((opt) => {
                      const active = state.arcaneGoalSpec === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!goalUnlocked || timerRunning}
                          onClick={() => onSelectArcaneSpec('goal', opt.id)}
                          style={{
                            textAlign: 'left',
                            padding: '7px 8px',
                            borderRadius: 10,
                            opacity: goalUnlocked ? 1 : 0.5,
                            background: active ? `${opt.accent}24` : 'var(--bg-inset)',
                            border: `1.5px solid ${active ? opt.accent : 'var(--border-subtle)'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                            <span style={{ fontSize: 10.5, fontWeight: 800, color: active ? opt.accent : 'var(--text-main)' }}>
                              {opt.emoji} {lang === 'en' ? opt.enName : opt.thName}
                            </span>
                            {active && <span style={{ fontSize: 8.5, fontWeight: 900, color: opt.accent }}>ON</span>}
                          </div>
                          <span style={{ fontSize: 9.2, color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                            {lang === 'en' ? opt.enDesc : opt.thDesc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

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
                const isSel = selected.id === ks.id && sheetOpen;
                const ksLoc = localizeTalent(ks, lang);
                return (
                  <button
                    key={ks.id}
                    id={`skillNode_${ks.id}`}
                    onClick={() => {
                      setSelectedId(ks.id);
                      setSheetOpen(true);
                    }}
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

          {/* Floating Instant Selected Node Inspector & Upgrade Action Sheet */}
          {sheetOpen && (
            <div className="rpg-skill-sheet-backdrop" onClick={() => setSheetOpen(false)}>
              <div
                className={`surface-card rpg-skill-sheet ${selectedRank > 0 || selectedCanUp ? 'surface-card-gold' : ''}`}
                onClick={(e) => e.stopPropagation()}
                style={{
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                  borderColor: selectedBranch.border,
                  position: 'relative',
                }}
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSheetOpen(false)}
                  className="btn-subtle"
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 26,
                    height: 26,
                    padding: 0,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  ✕
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, paddingRight: 30 }}>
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
        </div>
      )}
    </section>
  );
};
