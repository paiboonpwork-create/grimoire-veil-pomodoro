import React, { useState } from 'react';
import {
  getClassRankSkillOptions,
  getRankActiveLabel,
  getRankPassiveLabel,
} from '../data/rankSkillsData';
import { getSpellCost } from '../engine/gameLogic';
import { tx } from '../i18n/translations';
import type {
  AppLanguage,
  ClassRank,
  ClassRankChoice,
  GameState,
  MageClass,
  RankSkillPath,
} from '../types/game';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';

interface ClassSkillTreeViewProps {
  cls: MageClass;
  classRank: ClassRank;
  level: number;
  lang: AppLanguage;
  choice?: ClassRankChoice;
  activeNeutralKeystone?: GameState['activeNeutralKeystone'];
  onSelectPath: (rank: 1 | 2 | 3, path: RankSkillPath) => void;
}

const ICON_EMOJI: Record<string, string> = {
  flame: '🔥',
  sun: '☀️',
  clock: '⏳',
  sparkles: '✨',
  hammer: '🔨',
  crown: '👑',
  moon: '🌙',
  snowflake: '❄️',
  zap: '⚡',
  flask: '🧪',
  droplet: '💧',
  shield: '🛡️',
  skull: '💀',
  leaf: '🌿',
  gem: '💎',
  sword: '⚔️',
  music: '🎵',
  cpu: '⚙️',
};

function iconToEmoji(icon?: string, fallback = '✦'): string {
  if (!icon) return fallback;
  return ICON_EMOJI[icon] || fallback;
}

/**
 * MMORPG Square-Icon Class Specialization Skill Tree (Path A | Path B across Rank I, II, III).
 * Features dark obsidian backdrop, framed 50x50 square icon tiles, grayscale locked state,
 * ornate gold active frames, thick straight golden/slate SVG arrows, and a bottom Tooltip Inspector.
 */
export const ClassSkillTreeView: React.FC<ClassSkillTreeViewProps> = ({
  cls,
  classRank,
  level,
  lang,
  choice,
  activeNeutralKeystone,
  onSelectPath,
}) => {
  const [inspectNode, setInspectNode] = useState<{ rank: 1 | 2 | 3; path: RankSkillPath }>({
    rank: classRank,
    path: (classRank === 3 ? choice?.rank3 : classRank === 2 ? choice?.rank2 : choice?.rank1) || 'a',
  });
  const [sheetOpen, setSheetOpen] = useState(false);

  const rankOpts = getClassRankSkillOptions(cls.id);
  const hasPathB = Boolean(rankOpts.pathB);
  const r1Path: RankSkillPath = hasPathB && choice?.rank1 === 'b' ? 'b' : 'a';
  const r2Path: RankSkillPath = hasPathB && choice?.rank2 === 'b' ? 'b' : 'a';
  const r3Path: RankSkillPath = hasPathB && choice?.rank3 === 'b' ? 'b' : 'a';
  const selectedByRank: Record<1 | 2 | 3, RankSkillPath> = { 1: r1Path, 2: r2Path, 3: r3Path };

  const [evo2, evo3] = cls.evolutions;
  const masteryUnlocked = level >= 3;
  const ultUnlocked = level >= cls.ultimateSpell.unlockLevel;

  const tiers = [
    {
      rank: 1 as const,
      label: 'Rank I',
      unlockHint: 'Lv.1',
      unlocked: true,
      pathA: {
        emoji: iconToEmoji(cls.icon, '🔥'),
        pName: cls.passiveName,
        pDesc: cls.passiveDesc,
        aName: cls.activeSpell.name,
        aDesc: cls.activeSpell.desc,
        mp: getSpellCost(cls, 'basic', level, classRank, activeNeutralKeystone, { rank1: 'a' }),
      },
      pathB: rankOpts.pathB
        ? {
            emoji: iconToEmoji(rankOpts.pathB.rank1Active.icon, '✨'),
            pName: getRankPassiveLabel(rankOpts.pathB.rank1Passive, lang).name,
            pDesc: getRankPassiveLabel(rankOpts.pathB.rank1Passive, lang).desc,
            aName: getRankActiveLabel(rankOpts.pathB.rank1Active, lang).name,
            aDesc: getRankActiveLabel(rankOpts.pathB.rank1Active, lang).desc,
            mp: getSpellCost(cls, 'basic', level, classRank, activeNeutralKeystone, { rank1: 'b' }),
          }
        : null,
    },
    {
      rank: 2 as const,
      label: 'Rank II',
      unlockHint: `Job Lv.${evo2?.unlockLevel || 10}`,
      unlocked: classRank >= 2,
      pathA: {
        emoji: iconToEmoji(rankOpts.pathA.rank2Active.icon, '⚡'),
        pName: getRankPassiveLabel(rankOpts.pathA.rank2Passive, lang).name,
        pDesc: getRankPassiveLabel(rankOpts.pathA.rank2Passive, lang).desc,
        aName: getRankActiveLabel(rankOpts.pathA.rank2Active, lang).name,
        aDesc: getRankActiveLabel(rankOpts.pathA.rank2Active, lang).desc,
        mp: getSpellCost(cls, 'rank2', level, classRank, activeNeutralKeystone, { rank2: 'a' }),
      },
      pathB: rankOpts.pathB
        ? {
            emoji: iconToEmoji(rankOpts.pathB.rank2Active.icon, '🌟'),
            pName: getRankPassiveLabel(rankOpts.pathB.rank2Passive, lang).name,
            pDesc: getRankPassiveLabel(rankOpts.pathB.rank2Passive, lang).desc,
            aName: getRankActiveLabel(rankOpts.pathB.rank2Active, lang).name,
            aDesc: getRankActiveLabel(rankOpts.pathB.rank2Active, lang).desc,
            mp: getSpellCost(cls, 'rank2', level, classRank, activeNeutralKeystone, { rank2: 'b' }),
          }
        : null,
    },
    {
      rank: 3 as const,
      label: 'Rank III',
      unlockHint: `Job Lv.${evo3?.unlockLevel || 25}`,
      unlocked: classRank >= 3,
      pathA: {
        emoji: iconToEmoji(rankOpts.pathA.rank3Active.icon, '👑'),
        pName: getRankPassiveLabel(rankOpts.pathA.rank3Passive, lang).name,
        pDesc: getRankPassiveLabel(rankOpts.pathA.rank3Passive, lang).desc,
        aName: getRankActiveLabel(rankOpts.pathA.rank3Active, lang).name,
        aDesc: getRankActiveLabel(rankOpts.pathA.rank3Active, lang).desc,
        mp: getSpellCost(cls, 'rank3', level, classRank, activeNeutralKeystone, { rank3: 'a' }),
      },
      pathB: rankOpts.pathB
        ? {
            emoji: iconToEmoji(rankOpts.pathB.rank3Active.icon, '💎'),
            pName: getRankPassiveLabel(rankOpts.pathB.rank3Passive, lang).name,
            pDesc: getRankPassiveLabel(rankOpts.pathB.rank3Passive, lang).desc,
            aName: getRankActiveLabel(rankOpts.pathB.rank3Active, lang).name,
            aDesc: getRankActiveLabel(rankOpts.pathB.rank3Active, lang).desc,
            mp: getSpellCost(cls, 'rank3', level, classRank, activeNeutralKeystone, { rank3: 'b' }),
          }
        : null,
    },
  ];

  // Grid geometry for 2-column MMORPG tree (Left = Path A, Right = Path B)
  const COL_X_A = 78;
  const COL_X_B = 222;
  const ROW_Y = [46, 134, 222];
  const BOARD_H = 268;

  const activeTier = tiers.find((t) => t.rank === inspectNode.rank) || tiers[0];
  const inspectedPath: RankSkillPath = inspectNode.path === 'b' && activeTier.pathB ? 'b' : 'a';
  const inspectedData = inspectedPath === 'b' && activeTier.pathB ? activeTier.pathB : activeTier.pathA;
  const inspectedIsEquipped = selectedByRank[activeTier.rank] === inspectedPath;

  const pointsInA = ([1, 2, 3] as const).filter((r) => r <= classRank && selectedByRank[r] === 'a').length;
  const pointsInB = ([1, 2, 3] as const).filter((r) => r <= classRank && selectedByRank[r] === 'b').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="rpg-tree-board">
        {/* Top Class Identity Header */}
        <div className="rpg-tree-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <HeroSprite32Avatar classId={cls.id} rank={classRank} size={38} action="idle" auraColor={cls.accent} />
            <div style={{ minWidth: 0 }}>
              <div className="rpg-tree-title" style={{ fontSize: 14 }}>
                {cls.name}
              </div>
              <div className="rpg-tree-sub">
                {tx(lang, `ปลดล็อก Rank ${classRank}/3 · เส้นทาง: `, `Rank ${classRank}/3 · Build: `)}
                <span style={{ color: '#fde047', fontWeight: 800 }}>
                  {hasPathB ? `I-${r1Path.toUpperCase()} → II-${r2Path.toUpperCase()} → III-${r3Path.toUpperCase()}` : 'Core'}
                </span>
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: 6,
              background: 'rgba(245, 196, 81, 0.14)',
              border: '1px solid rgba(245, 196, 81, 0.45)',
              color: '#fde047',
              whiteSpace: 'nowrap',
            }}
          >
            Rank {classRank === 3 ? 'III' : classRank === 2 ? 'II' : 'I'}
          </span>
        </div>

        {/* Two-Column Header (Path A | Path B) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, marginBottom: 4 }}>
          <div style={{ textAlign: 'center', padding: '0 6px', borderRight: '1px solid rgba(148,163,184,0.16)' }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#f8fafc' }}>
              {rankOpts.meta ? (lang === 'en' ? rankOpts.meta.pathAEn : rankOpts.meta.pathATh) : tx(lang, 'สาย A · สายหลัก', 'Path A · Core')}
            </div>
            <div className="tabular-nums" style={{ fontSize: 9.5, color: '#94a3b8' }}>
              {tx(lang, `ใช้งานสาย A: ${pointsInA}`, `Active in A: ${pointsInA}`)}
            </div>
          </div>
          <div style={{ textAlign: 'center', padding: '0 6px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: hasPathB ? '#f8fafc' : '#64748b' }}>
              {rankOpts.meta ? (lang === 'en' ? rankOpts.meta.pathBEn : rankOpts.meta.pathBTh) : tx(lang, 'สาย B · เร็วๆ นี้', 'Path B · Coming Soon')}
            </div>
            <div className="tabular-nums" style={{ fontSize: 9.5, color: '#94a3b8' }}>
              {hasPathB ? tx(lang, `ใช้งานสาย B: ${pointsInB}`, `Active in B: ${pointsInB}`) : tx(lang, 'กำลังทยอยอัปเดต', 'Next Block')}
            </div>
          </div>
        </div>

        {/* Positioned MMORPG Square-Node Graph with Thick Golden/Slate Arrows */}
        <div style={{ position: 'relative', width: '100%', height: BOARD_H }}>
          {/* Center Column Divider */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 6,
              bottom: 6,
              width: 1,
              background: 'linear-gradient(180deg, rgba(148,163,184,0.18), rgba(148,163,184,0.06))',
              pointerEvents: 'none',
            }}
          />

          <svg
            viewBox={`0 0 300 ${BOARD_H}`}
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <defs>
              <linearGradient id="classGoldArrow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <marker id="classArrowHeadGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#f59e0b" />
              </marker>
              <marker id="classArrowHeadDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#3b4559" />
              </marker>
            </defs>

            {/* Straight Vertical Column Arrows (Rank I -> II -> III) */}
            {[0, 1].map((rowIdx) => {
              const y1 = ROW_Y[rowIdx] + 27;
              const y2 = ROW_Y[rowIdx + 1] - 29;
              const toRank = (rowIdx + 2) as 2 | 3;
              const toUnlocked = classRank >= toRank;
              const litA = toUnlocked && selectedByRank[(rowIdx + 1) as 1 | 2] === 'a' && selectedByRank[toRank] === 'a';
              const litB = hasPathB && toUnlocked && selectedByRank[(rowIdx + 1) as 1 | 2] === 'b' && selectedByRank[toRank] === 'b';
              return (
                <React.Fragment key={rowIdx}>
                  <line
                    x1={COL_X_A}
                    y1={y1}
                    x2={COL_X_A}
                    y2={y2}
                    stroke={litA ? 'url(#classGoldArrow)' : '#334155'}
                    strokeWidth={litA ? 4.5 : 3.2}
                    markerEnd={litA ? 'url(#classArrowHeadGold)' : 'url(#classArrowHeadDim)'}
                    style={litA ? { filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.6))' } : undefined}
                  />
                  {hasPathB && (
                    <line
                      x1={COL_X_B}
                      y1={y1}
                      x2={COL_X_B}
                      y2={y2}
                      stroke={litB ? 'url(#classGoldArrow)' : '#334155'}
                      strokeWidth={litB ? 4.5 : 3.2}
                      markerEnd={litB ? 'url(#classArrowHeadGold)' : 'url(#classArrowHeadDim)'}
                      style={litB ? { filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.6))' } : undefined}
                    />
                  )}
                  {/* Cross-path diagonal golden arrow if player mixed A -> B or B -> A */}
                  {hasPathB && toUnlocked && selectedByRank[(rowIdx + 1) as 1 | 2] !== selectedByRank[toRank] && (
                    <line
                      x1={selectedByRank[(rowIdx + 1) as 1 | 2] === 'a' ? COL_X_A + 22 : COL_X_B - 22}
                      y1={ROW_Y[rowIdx] + 22}
                      x2={selectedByRank[toRank] === 'a' ? COL_X_A + 22 : COL_X_B - 22}
                      y2={ROW_Y[rowIdx + 1] - 24}
                      stroke="url(#classGoldArrow)"
                      strokeWidth={4}
                      markerEnd="url(#classArrowHeadGold)"
                      style={{ filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.6))' }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </svg>

          {/* Render 3 Tiers x 2 Square Framed Icon Nodes */}
          {tiers.map((tier, rowIdx) => {
            const topY = ROW_Y[rowIdx];
            const renderNode = (pathId: RankSkillPath, data: typeof tier.pathA | null, leftPct: number) => {
              const isChosen = selectedByRank[tier.rank] === pathId;
              const isInspected = inspectNode.rank === tier.rank && inspectedPath === pathId;
              const isLocked = !tier.unlocked || !data;
              const stateCls =
                isLocked
                  ? 'is-locked'
                  : isChosen
                    ? 'is-maxed'
                    : 'is-available';
              const artBg =
                pathId === 'a'
                  ? 'radial-gradient(circle at 35% 30%, rgba(167,139,250,0.45), rgba(30,27,75,0.92))'
                  : 'radial-gradient(circle at 35% 30%, rgba(52,211,153,0.45), rgba(6,78,59,0.92))';

              return (
                <div
                  key={`${tier.rank}_${pathId}`}
                  style={{
                    position: 'absolute',
                    left: `${leftPct}%`,
                    top: topY,
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    disabled={!data}
                    onClick={() => {
                      setInspectNode({ rank: tier.rank, path: pathId });
                      setSheetOpen(true);
                    }}
                    className={`rpg-tree-node ${stateCls} ${isInspected && sheetOpen ? 'is-selected' : ''}`}
                    title={data ? `${data.aName} / ${data.pName}` : ''}
                  >
                    <div className="rpg-tree-node-art" style={{ background: artBg }}>
                      <span>{data ? data.emoji : '🔒'}</span>
                    </div>
                    <span className="rpg-tree-corner-tag" style={{ borderColor: isChosen && tier.unlocked ? '#f5c451' : '#334155', color: isChosen && tier.unlocked ? '#fde047' : '#94a3b8' }}>
                      R{tier.rank}
                    </span>
                    <span className="rpg-tree-rank-badge tabular-nums">
                      {!data ? '—' : isChosen && tier.unlocked ? '1/1' : '0/1'}
                    </span>
                  </button>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isChosen && tier.unlocked ? '#fde047' : isLocked ? '#64748b' : '#cbd5e1',
                      maxWidth: 112,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                      marginTop: 2,
                    }}
                  >
                    {data ? data.aName.split('(')[0].trim() : tx(lang, 'เร็วๆ นี้', 'Soon')}
                  </span>
                </div>
              );
            };

            return (
              <React.Fragment key={tier.rank}>
                {renderNode('a', tier.pathA, (COL_X_A / 300) * 100)}
                {renderNode('b', tier.pathB, (COL_X_B / 300) * 100)}
              </React.Fragment>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', fontSize: 10, color: '#94a3b8', marginTop: 4 }}>
          {tx(lang, '👆 แตะที่ไอคอนสกิลเพื่อดูรายละเอียดและสลับสายได้ทันที', '👆 Tap any skill icon to inspect & switch path instantly')}
        </div>
      </div>

      {/* Floating Instant MMORPG Tooltip Sheet (zero scrolling needed) */}
      {sheetOpen && (
        <div className="rpg-skill-sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div
            className="surface-card surface-card-gold rpg-skill-sheet"
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: '13px 14px',
              borderColor: inspectedIsEquipped && activeTier.unlocked ? 'rgba(245, 196, 81, 0.65)' : 'var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span style={{ fontSize: 20 }}>{inspectedData.emoji}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-main)' }}>
                    {activeTier.label} · {inspectedPath === 'b' ? tx(lang, 'สาย B (ทางเลือก)', 'Path B (Alt)') : tx(lang, 'สาย A (หลัก)', 'Path A (Core)')}
                  </div>
                  <div style={{ fontSize: 10.5, color: activeTier.unlocked ? 'var(--text-emerald-accent)' : 'var(--text-muted)', fontWeight: 700 }}>
                    {activeTier.unlocked
                      ? inspectedIsEquipped
                        ? tx(lang, '✦ กำลังใช้งานอยู่', '✦ Currently Active')
                        : tx(lang, 'ปลดล็อกแล้ว · กดเลือกสายนี้ได้เลย', 'Unlocked · Ready to activate')
                      : `🔒 ${tx(lang, 'ปลดล็อกที่ ', 'Unlocks at ')}${activeTier.unlockHint}`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setSheetOpen(false)}
                className="btn-subtle"
                style={{ width: 28, height: 28, padding: 0, fontSize: 13, fontWeight: 800, flexShrink: 0 }}
              >
                ✕
              </button>
            </div>

            <div style={{ fontSize: 11.5, color: 'var(--text-emerald-accent)', lineHeight: 1.45 }}>
              <strong>✦ Passive — {inspectedData.pName}:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{inspectedData.pDesc}</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#c4b5fd', lineHeight: 1.45 }}>
              <strong>⚡ Active ({inspectedData.mp} MP) — {inspectedData.aName}:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{inspectedData.aDesc}</span>
            </div>

            {hasPathB && activeTier.pathB && (
              <button
                type="button"
                onClick={() => {
                  onSelectPath(activeTier.rank, inspectedPath);
                  setSheetOpen(false);
                }}
                className={inspectedIsEquipped ? 'btn-subtle' : 'btn-gold'}
                style={{ width: '100%', padding: '9px 12px', fontSize: 12, fontWeight: 800 }}
              >
                {inspectedIsEquipped
                  ? tx(lang, '✓ กำลังใช้งานสายนี้อยู่', '✓ Currently Active')
                  : tx(lang, `✦ เลือกใช้สาย ${inspectedPath.toUpperCase()} สำหรับ ${activeTier.label}`, `✦ Activate Path ${inspectedPath.toUpperCase()} for ${activeTier.label}`)}
              </button>
            )}

            {/* Shared Core Skills Strip */}
            <div
              style={{
                marginTop: 2,
                paddingTop: 6,
                borderTop: '1px dashed var(--divider-color)',
                fontSize: 10,
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <div>
                <strong style={{ color: masteryUnlocked ? 'var(--text-gold-accent)' : 'var(--text-muted)' }}>
                  Mastery (Lv.3) — {cls.masteryName}:
                </strong>{' '}
                {cls.masteryDesc}
              </div>
              <div>
                <strong style={{ color: ultUnlocked ? 'var(--text-ult-accent)' : 'var(--text-muted)' }}>
                  Ultimate (Lv.{cls.ultimateSpell.unlockLevel} · {getSpellCost(cls, 'ultimate', level, classRank, activeNeutralKeystone)} MP) — {cls.ultimateSpell.name}:
                </strong>{' '}
                {cls.ultimateSpell.desc}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
