import React, { useMemo, useState } from 'react';
import {
  getGambitOption,
  getMasteredClassCount,
  getNeutralNodeRank,
  getNeutralTreeSpentPoints,
  isNeutralNodeUnlocked,
  isNeutralSupportSpell,
  MAX_SUPPORT_SPELLS,
  NEUTRAL_NODE_MAP,
  NEUTRAL_SKILL_TREE,
} from '../data/neutralSkillTreeData';
import { getArmedSpellSlots, getArmedSupportSlots, isNeutralSpellSlot, MAX_ARMED_SPELLS } from '../engine/gameLogic';
import { tx } from '../i18n/translations';
import type {
  AppLanguage,
  GameState,
  NeutralKeystoneId,
  NeutralSkillNodeDef,
  NeutralSpellId,
  NeutralTreeBranch,
  SpellSlot,
} from '../types/game';
import { Icon } from './Icon';

interface NeutralSkillTreeViewProps {
  state: GameState;
  lang: AppLanguage;
  onUpgradeNeutralNode: (nodeId: string) => void;
  onToggleNeutralKeystone: (keystoneId: NeutralKeystoneId) => void;
  onResetNeutralTree: () => void;
  onSelectSpellSlot: (slot: SpellSlot) => void;
  onToggleSupportSlot: (slot: NeutralSpellId) => void;
  onCycleSpellGambit: (slot: SpellSlot) => void;
  timerRunning: boolean;
}

const BRANCH_COLORS: Record<
  NeutralTreeBranch,
  { th: string; en: string; color: string; bg: string; border: string; icon: string }
> = {
  root: {
    th: 'แก่นอีเธอร์',
    en: 'Root',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.55)',
    icon: 'sparkles',
  },
  destruction: {
    th: 'ทำลายล้าง',
    en: 'Destruction',
    color: '#fb923c',
    bg: 'rgba(249, 115, 22, 0.15)',
    border: 'rgba(249, 115, 22, 0.52)',
    icon: 'flame',
  },
  sustain: {
    th: 'พิทักษ์-ฟื้นฟู',
    en: 'Aegis & Sustain',
    color: '#34d399',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.52)',
    icon: 'shield',
  },
  tactician: {
    th: 'กลยุทธ์-โฟกัส',
    en: 'Tactician',
    color: '#a78bfa',
    bg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(167, 139, 250, 0.52)',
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
  keystone: {
    th: 'Apex Keystone',
    en: 'Apex Keystone',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.18)',
    border: 'rgba(251, 191, 36, 0.6)',
    icon: 'crown',
  },
};

const ROW_H = 66;
const ROW_OFFSET = 32;
const GRAPH_ROWS = 11; // rows 0..10 (root + 9 tiers + bridges)
const SVG_H = ROW_OFFSET + (GRAPH_ROWS - 1) * ROW_H + 34;

export const NeutralSkillTreeView: React.FC<NeutralSkillTreeViewProps> = ({
  state,
  lang,
  onUpgradeNeutralNode,
  onToggleNeutralKeystone,
  onResetNeutralTree,
  onSelectSpellSlot,
  onToggleSupportSlot,
  onCycleSpellGambit,
  timerRunning,
}) => {
  const [selectedId, setSelectedId] = useState<string>('aether_spark');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmRespec, setConfirmRespec] = useState(false);

  const spentNeutral = getNeutralTreeSpentPoints(state);
  const maxNeutralSp = useMemo(() => NEUTRAL_SKILL_TREE.reduce((s, n) => s + n.maxRank, 0), []);
  const armedSlots = getArmedSpellSlots(state);
  const supportSlots = getArmedSupportSlots(state);
  const masteredCount = getMasteredClassCount(state);

  const graphNodes = useMemo(
    () => NEUTRAL_SKILL_TREE.filter((n) => n.branch !== 'keystone'),
    []
  );
  const keystoneNodes = useMemo(
    () => NEUTRAL_SKILL_TREE.filter((n) => n.branch === 'keystone'),
    []
  );

  const selected: NeutralSkillNodeDef = NEUTRAL_NODE_MAP[selectedId] || NEUTRAL_SKILL_TREE[0];
  const selRank = getNeutralNodeRank(state, selected.id);
  const selUnlocked = isNeutralNodeUnlocked(selected, state);
  const selMaxed = selRank >= selected.maxRank;
  const selCanUp = state.skillPoints > 0 && selUnlocked && !selMaxed;
  const selBranch = BRANCH_COLORS[selected.branch];
  const selIsActiveSpell = selected.type === 'active' && isNeutralSpellSlot(selected.id as SpellSlot);
  const selIsSupportSpell = selIsActiveSpell && isNeutralSupportSpell(selected.id);
  const selIsArmed = selIsActiveSpell && armedSlots.includes(selected.id as SpellSlot);
  const selIsSupportArmed = selIsSupportSpell && supportSlots.includes(selected.id as NeutralSpellId);
  const selGambit = getGambitOption(state.spellGambits?.[selected.id as SpellSlot]);
  const selIsKeystone = selected.type === 'keystone';
  const selKeystoneActive = selIsKeystone && state.activeNeutralKeystone === selected.id;

  const respecFee = state.demoFastMode ? 0 : 25;

  const getPrereqText = (node: NeutralSkillNodeDef): string | null => {
    if (isNeutralNodeUnlocked(node, state)) return null;
    if (node.minNeutralPoints && spentNeutral < node.minNeutralPoints) {
      return tx(
        lang,
        `ต้องใช้แต้มในผังเวทย์กลางอย่างน้อย ${node.minNeutralPoints} แต้ม (ปัจจุบัน ${spentNeutral}/${node.minNeutralPoints})`,
        `Requires ${node.minNeutralPoints}+ points in Neutral Tree (${spentNeutral}/${node.minNeutralPoints})`
      );
    }
    const missing = node.requires
      .filter((rid) => getNeutralNodeRank(state, rid) < 1)
      .map((rid) => {
        const ref = NEUTRAL_NODE_MAP[rid];
        return ref ? (lang === 'en' ? ref.enName : ref.thName) : rid;
      });
    if (missing.length === 0) return null;
    return tx(lang, `ต้องปลดล็อกก่อน: ${missing.join(' + ')}`, `Requires: ${missing.join(' + ')}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Neutral Tree Status & Respec Strip */}
      <div
        className="surface-inset"
        style={{
          padding: '9px 11px',
          borderRadius: 13,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          borderColor: 'rgba(56, 189, 248, 0.38)',
          background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.1), rgba(139, 92, 246, 0.08))',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#38bdf8' }}>
              ✦ {tx(lang, 'ผังเวทย์กลาง 32 โหนด', '32-NODE NEUTRAL MAGIC TREE')}
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                padding: '1px 6px',
                borderRadius: 999,
                background: 'rgba(56, 189, 248, 0.16)',
                color: '#7dd3fc',
                border: '1px solid rgba(56, 189, 248, 0.35)',
              }}
            >
              {spentNeutral}/{maxNeutralSp} SP
            </span>
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
            {tx(
              lang,
              '3 กิ่งหลัก · 9 สกิลว้าว · 3 โหนดลูกผสมข้ามกิ่ง · 3 Apex Keystones (ทุกอาชีพใช้ได้)',
              '3 Branches · 9 Signature Spells · 3 Bridges · 3 Apex Keystones (All 30 Classes)'
            )}
          </div>
        </div>

        {spentNeutral > 0 && (
          <button
            id="respecNeutralTreeBtn"
            onClick={() => {
              if (!confirmRespec) {
                setConfirmRespec(true);
                setTimeout(() => setConfirmRespec(false), 3500);
              } else {
                setConfirmRespec(false);
                onResetNeutralTree();
              }
            }}
            style={{
              padding: '5px 8px',
              borderRadius: 8,
              fontSize: 9.5,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
              background: confirmRespec ? 'rgba(239, 68, 68, 0.22)' : 'var(--bg-card)',
              border: `1px solid ${confirmRespec ? 'rgba(239, 68, 68, 0.55)' : 'var(--border-subtle)'}`,
              color: confirmRespec ? '#f87171' : 'var(--text-main)',
            }}
          >
            <Icon name="rotate-ccw" size={10} />
            <span>
              {confirmRespec
                ? tx(lang, 'ยืนยันรีเซ็ต?', 'Confirm?')
                : respecFee === 0
                  ? tx(lang, 'รีเซ็ตฟรี', 'Free Respec')
                  : tx(lang, `รีเซ็ต (${respecFee}✦)`, `Respec (${respecFee}✦)`)}
            </span>
          </button>
        )}
      </div>

      {/* Unified MMORPG Dark Obsidian Board with Integrated 3-Branch Headers */}
      <div className="rpg-tree-board" style={{ padding: '12px 6px 14px' }}>
        <div className="rpg-tree-header" style={{ marginBottom: 8, paddingBottom: 8 }}>
          <div className="rpg-tree-title" style={{ fontSize: 15 }}>
            {tx(lang, 'ผังเวทย์กลาง (Neutral Magic)', 'Neutral Magic Tree')}
          </div>
          <div className="rpg-tree-sub tabular-nums">
            {tx(lang, `แต้มคงเหลือ: ${state.skillPoints} · ใช้ไปแล้ว: ${spentNeutral} · แตะไอคอนเพื่อดูและอัพสกิล`, `Points Available: ${state.skillPoints} · Points spent: ${spentNeutral} · Tap icon to inspect`)}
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
          {(['destruction', 'sustain', 'tactician'] as NeutralTreeBranch[]).map((bId, idx) => {
            const bm = BRANCH_COLORS[bId];
            const bSpent = NEUTRAL_SKILL_TREE.filter((n) => n.branch === bId).reduce(
              (s, n) => s + getNeutralNodeRank(state, n.id),
              0
            );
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

        <div style={{ position: 'relative', width: '100%', height: SVG_H }}>
          <svg
            viewBox={`0 0 300 ${SVG_H}`}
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
              <linearGradient id="neutralGoldArrow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <marker id="neutralArrowGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#f59e0b" />
              </marker>
              <marker id="neutralArrowDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#3b4559" />
              </marker>
            </defs>
            {graphNodes.map((node) =>
              node.requires.map((reqId) => {
                const parent = NEUTRAL_NODE_MAP[reqId];
                if (!parent) return null;
                const x1 = 50 + parent.gridPos.col * 100;
                const y1 = ROW_OFFSET + parent.gridPos.row * ROW_H;
                const x2 = 50 + node.gridPos.col * 100;
                const y2 = ROW_OFFSET + node.gridPos.row * ROW_H;
                const pRank = getNeutralNodeRank(state, parent.id);
                const cRank = getNeutralNodeRank(state, node.id);
                const lit = pRank > 0 && cRank > 0;
                const isCross = Math.abs(x1 - x2) > 1;
                const startY = y1 + 24;
                const endY = y2 - 27;
                const midY = (startY + endY) / 2;
                const d = isCross
                  ? `M ${x1} ${startY} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${endY}`
                  : `M ${x1} ${startY} L ${x2} ${endY}`;

                return (
                  <path
                    key={`${reqId}->${node.id}`}
                    d={d}
                    fill="none"
                    stroke={lit ? 'url(#neutralGoldArrow)' : isCross ? '#475569' : '#334155'}
                    strokeWidth={lit ? 4.2 : isCross ? 2.6 : 3}
                    strokeDasharray={isCross && !lit ? '5 3' : undefined}
                    strokeLinejoin="round"
                    markerEnd={lit ? 'url(#neutralArrowGold)' : 'url(#neutralArrowDim)'}
                    style={lit ? { filter: 'drop-shadow(0 0 3px rgba(245,158,11,0.55))' } : undefined}
                  />
                );
              })
            )}
          </svg>

          {/* Render All Graph Nodes as Crisp Square Framed Icons */}
          {graphNodes.map((node) => {
            const rank = getNeutralNodeRank(state, node.id);
            const unlocked = isNeutralNodeUnlocked(node, state);
            const maxed = rank >= node.maxRank;
            const canUp = state.skillPoints > 0 && unlocked && !maxed;
            const isSel = selected.id === node.id && sheetOpen;
            const bm = BRANCH_COLORS[node.branch];
            const isArmed = node.type === 'active' && armedSlots.includes(node.id as SpellSlot);

            const leftPct = ((50 + node.gridPos.col * 100) / 300) * 100;
            const topPx = ROW_OFFSET + node.gridPos.row * ROW_H;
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
                id={`neutralNode_${node.id}`}
                onClick={() => {
                  setSelectedId(node.id);
                  setSheetOpen(true);
                }}
                title={lang === 'en' ? node.enName : node.thName}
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
                    <span>{node.emoji}</span>
                  </div>

                  <span className="rpg-tree-rank-badge tabular-nums">
                    {rank}/{node.maxRank}
                  </span>

                  {node.isSignature && <span className="rpg-tree-corner-tag">★</span>}
                  {isArmed && (
                    <span
                      title={tx(lang, 'ติดตั้งในช่องเวทย์อยู่', 'Equipped in Spell Loadout')}
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -5,
                        fontSize: 7.5,
                        fontWeight: 900,
                        padding: '1px 4px',
                        borderRadius: 4,
                        background: '#059669',
                        color: '#ffffff',
                        border: '1px solid #070b13',
                        zIndex: 4,
                      }}
                    >
                      EQ
                    </span>
                  )}
                  {!isArmed && canUp && (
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

      {/* Dedicated Apex Keystones Selector Banner (12+ Neutral Points) */}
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
            <Icon name="crown" size={13} style={{ color: '#fbbf24' }} />
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fbbf24', letterSpacing: '0.04em' }}>
              {tx(lang, 'APEX KEYSTONES (เปิดได้ครั้งละ 1 อัน)', 'APEX KEYSTONES (1 ACTIVE AT A TIME)')}
            </span>
          </div>
          <span
            className="tabular-nums"
            style={{
              fontSize: 9.5,
              fontWeight: 800,
              color: spentNeutral >= 12 ? '#34d399' : 'var(--text-muted)',
            }}
          >
            {spentNeutral >= 12 ? '✓ 12+ SP' : `${spentNeutral}/12 SP`}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
          {keystoneNodes.map((ks) => {
            const rank = getNeutralNodeRank(state, ks.id);
            const unlocked = isNeutralNodeUnlocked(ks, state);
            const isActive = state.activeNeutralKeystone === ks.id;
            const isSel = selected.id === ks.id && sheetOpen;
            return (
              <button
                key={ks.id}
                id={`neutralKeystone_${ks.id}`}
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
                  position: 'relative',
                  background: isActive
                    ? 'rgba(245, 158, 11, 0.22)'
                    : rank > 0
                      ? 'var(--bg-inset)'
                      : 'var(--bg-card)',
                  border: `2px solid ${
                    isSel
                      ? 'var(--gold-bright)'
                      : isActive
                        ? '#fbbf24'
                        : rank > 0
                          ? ks.accent
                          : 'var(--border-subtle)'
                  }`,
                  opacity: unlocked ? 1 : 0.52,
                }}
              >
                <span style={{ fontSize: 16, lineHeight: 1 }}>{unlocked ? ks.emoji : '🔒'}</span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: isActive ? '#fbbf24' : 'var(--text-main)',
                    textAlign: 'center',
                    lineHeight: 1.15,
                  }}
                >
                  {lang === 'en' ? ks.enName : ks.thName}
                </span>
                <span
                  style={{
                    fontSize: 8.5,
                    fontWeight: 800,
                    color: isActive ? '#34d399' : rank > 0 ? '#7dd3fc' : 'var(--text-muted)',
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

      {/* Floating Instant Selected Node Detail Sheet (zero scrolling needed) */}
      {sheetOpen && (
        <div className="rpg-skill-sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div
            className={`surface-card rpg-skill-sheet ${selRank > 0 || selCanUp ? 'surface-card-gold' : ''}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              borderColor: selBranch.border,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 30 }}>
          <div
            className="surface-inset"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 21,
              background: selBranch.bg,
              borderColor: selBranch.border,
              flexShrink: 0,
            }}
          >
            {selected.emoji}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: 8.5,
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: 999,
                  background: selBranch.bg,
                  color: selBranch.color,
                  border: `1px solid ${selBranch.border}`,
                }}
              >
                {lang === 'en' ? selBranch.en : selBranch.th}
              </span>
              {selected.isSignature && (
                <span
                  style={{
                    fontSize: 8.5,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: 'rgba(251, 191, 36, 0.18)',
                    border: '1px solid rgba(251, 191, 36, 0.5)',
                    color: '#fbbf24',
                  }}
                >
                  ★ {tx(lang, 'สกิลว้าว', 'Signature')}
                </span>
              )}
              {typeof selected.mpCost === 'number' && (
                <span style={{ fontSize: 9.5, fontWeight: 800, color: '#38bdf8' }}>
                  {selected.mpCost} MP
                </span>
              )}
              {typeof selected.cooldown === 'number' && selected.cooldown > 0 && (
                <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                  · {selected.cooldown}t CD
                </span>
              )}
              <span className="tabular-nums" style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
                · Lv.{selRank}/{selected.maxRank}
              </span>
            </div>
            <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2, lineHeight: 1.15 }}>
              {lang === 'en' ? selected.enName : selected.thName}
            </div>
          </div>
        </div>

        <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.48 }}>
          {lang === 'en' ? selected.enDesc : selected.thDesc}
          {selected.id === 'polymath' && (
            <span style={{ display: 'block', marginTop: 4, color: '#fbbf24', fontWeight: 700 }}>
              {tx(
                lang,
                `✦ อาชีพ Rank III ปัจจุบัน: ${masteredCount} อาชีพ (+${Math.min(40, masteredCount * 4)}% ดาเมจเวทย์กลาง)`,
                `✦ Current Mastered (Rank III) Classes: ${masteredCount} (+${Math.min(40, masteredCount * 4)}% Neutral DMG)`
              )}
            </span>
          )}
        </p>

        {/* Action Row: Upgrade + Equip Active Spell / Toggle Keystone */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
          <button
            id="upgradeNeutralNodeBtn"
            disabled={!selCanUp}
            onClick={() => onUpgradeNeutralNode(selected.id)}
            style={{
              flex: 1,
              minWidth: 120,
              padding: '8px 12px',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 800,
              background: selMaxed
                ? 'var(--chip-emerald-bg)'
                : selCanUp
                  ? 'var(--chip-gold-active-bg)'
                  : 'var(--chip-muted-bg)',
              color: selMaxed
                ? 'var(--chip-emerald-text)'
                : selCanUp
                  ? 'var(--chip-gold-active-text)'
                  : 'var(--text-muted)',
            }}
          >
            {selMaxed
              ? '★ MAX'
              : !selUnlocked
                ? tx(lang, '🔒 ล็อกอยู่', '🔒 Locked')
                : tx(lang, `อัปเกรด (1 SP)`, `Upgrade (1 SP)`)}
          </button>

          {selIsActiveSpell && selRank >= 1 && (
            <>
              {selIsSupportSpell ? (
                <button
                  id="equipNeutralSupportBtn"
                  disabled={timerRunning}
                  onClick={() => onToggleSupportSlot(selected.id as NeutralSpellId)}
                  style={{
                    flex: 1,
                    minWidth: 130,
                    padding: '8px 10px',
                    borderRadius: 10,
                    fontSize: 10.5,
                    fontWeight: 800,
                    background: selIsSupportArmed ? 'rgba(16, 185, 129, 0.22)' : 'rgba(52, 211, 153, 0.14)',
                    border: `1px solid ${selIsSupportArmed ? 'rgba(52, 211, 153, 0.65)' : 'rgba(52, 211, 153, 0.42)'}`,
                    color: '#34d399',
                    opacity: timerRunning ? 0.5 : 1,
                  }}
                >
                  {selIsSupportArmed
                    ? tx(lang, `✓ ช่องสนับสนุน (${supportSlots.length}/${MAX_SUPPORT_SPELLS})`, `✓ Auto-Support (${supportSlots.length}/${MAX_SUPPORT_SPELLS})`)
                    : tx(lang, `🛡️ ใส่ช่องสนับสนุน (${supportSlots.length}/${MAX_SUPPORT_SPELLS})`, `🛡️ Equip Support (${supportSlots.length}/${MAX_SUPPORT_SPELLS})`)}
                </button>
              ) : (
                <button
                  id="equipNeutralSpellBtn"
                  disabled={timerRunning}
                  onClick={() => onSelectSpellSlot(selected.id as SpellSlot)}
                  style={{
                    flex: 1,
                    minWidth: 120,
                    padding: '8px 10px',
                    borderRadius: 10,
                    fontSize: 10.5,
                    fontWeight: 800,
                    background: selIsArmed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.18)',
                    border: `1px solid ${selIsArmed ? 'rgba(52, 211, 153, 0.55)' : 'rgba(56, 189, 248, 0.55)'}`,
                    color: selIsArmed ? '#34d399' : '#38bdf8',
                    opacity: timerRunning ? 0.5 : 1,
                  }}
                >
                  {selIsArmed
                    ? tx(lang, `✓ ช่องโจมตี (${armedSlots.length}/${MAX_ARMED_SPELLS})`, `✓ Equipped (${armedSlots.length}/${MAX_ARMED_SPELLS})`)
                    : tx(lang, `⚡ ใส่ช่องโจมตี (${armedSlots.length}/${MAX_ARMED_SPELLS})`, `⚡ Equip Attack (${armedSlots.length}/${MAX_ARMED_SPELLS})`)}
                </button>
              )}

              <button
                id="cycleNeutralGambitBtn"
                disabled={timerRunning}
                onClick={() => onCycleSpellGambit(selected.id as SpellSlot)}
                title={lang === 'en' ? selGambit.enHint : selGambit.thHint}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: 9,
                  fontSize: 10.5,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border-gold)',
                  color: 'var(--text-gold-accent)',
                  opacity: timerRunning ? 0.5 : 1,
                }}
              >
                <span>
                  {tx(lang, 'เงื่อนไขร่ายอัตโนมัติ:', 'Auto-Cast Gambit:')} {selGambit.emoji}{' '}
                  {lang === 'en' ? selGambit.enLabel : selGambit.thLabel}
                </span>
                <span style={{ fontSize: 9.5, color: 'var(--text-muted)' }}>
                  {tx(lang, 'แตะเพื่อเปลี่ยน ↻', 'Tap to cycle ↻')}
                </span>
              </button>
            </>
          )}

          {selIsKeystone && selRank >= 1 && (
            <button
              id="toggleNeutralKeystoneBtn"
              disabled={timerRunning}
              onClick={() => onToggleNeutralKeystone(selected.id as NeutralKeystoneId)}
              style={{
                flex: 1,
                minWidth: 130,
                padding: '8px 12px',
                borderRadius: 10,
                fontSize: 11,
                fontWeight: 800,
                background: selKeystoneActive ? 'rgba(239, 68, 68, 0.18)' : 'rgba(245, 158, 11, 0.22)',
                border: `1px solid ${selKeystoneActive ? 'rgba(239, 68, 68, 0.5)' : 'rgba(251, 191, 36, 0.58)'}`,
                color: selKeystoneActive ? '#f87171' : '#fbbf24',
                opacity: timerRunning ? 0.5 : 1,
              }}
            >
              {selKeystoneActive
                ? tx(lang, 'ปิดคีย์สโตนนี้', 'Deactivate Keystone')
                : tx(lang, '👑 เปิดใช้งานคีย์สโตน', '👑 Activate Keystone')}
            </button>
          )}
        </div>

        {/* Locked Prerequisite Hint */}
        {!selUnlocked && getPrereqText(selected) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 10.5,
              fontWeight: 700,
              color: '#fbbf24',
              background: 'var(--bg-inset)',
              padding: '6px 9px',
              borderRadius: 9,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Icon name="lock" size={11} />
            <span>{getPrereqText(selected)}</span>
          </div>
        )}
          </div>
        </div>
      )}
    </div>
  );
};
