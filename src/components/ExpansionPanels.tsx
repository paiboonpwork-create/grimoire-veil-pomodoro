import React, { useEffect, useRef, useState } from 'react';
import { PET_COMBAT_SKILLS } from '../data/combatSkillsData';
import {
  ACHIEVEMENTS_CATALOG,
  DAILY_DUNGEON_TIERS,
  getPetLevel,
  getTodayDailyDungeon,
  getVillageUpgradeCost,
  PETS_CATALOG,
  STUDY_CONTRACTS,
  VILLAGE_BUILDINGS,
} from '../data/expansionData';
import { ARMORY_ITEMS, MAGE_CLASSES } from '../data/gameData';
import {
  getActiveJobProgress,
  getClassDisplayInfo,
  getClassRank,
  getGlobalMasteryPassives,
  getPartyUnlockStatus,
  getTodayStr,
  getClassUnlockHint,
  isClassUnlocked,
  jobXpNeededForLevel,
} from '../engine/gameLogic';
import { localizeArmoryItem, localizeClass, tExpansion, tx } from '../i18n/translations';
import {
  getEnemySpriteSheet,
  getPetSpriteSheet,
  getVillageSprite,
  type Pixel32EnemySpriteId,
  type VillagePropKind,
} from '../services/pixel32Assets';
import type {
  AppLanguage,
  DailyDungeonTier,
  GameState,
  MageClassId,
  PetId,
  StudyContractId,
  VillageBuildingId,
} from '../types/game';
import { HeroSprite32Avatar } from './HeroSprite32Avatar';
import { Icon } from './Icon';

/** Crisp animated 32-bit Pet Companion preview canvas */
export const PetSprite32Preview: React.FC<{ petId: PetId; size?: number; accent?: string }> = ({
  petId,
  size = 48,
  accent,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let tick = 0;
    const loop = () => {
      tick += 1;
      const sheet = getPetSpriteSheet(petId);
      ctx.clearRect(0, 0, 64, 64);
      ctx.imageSmoothingEnabled = false;
      if (sheet && sheet.naturalWidth > 0 && sheet.naturalHeight > 0) {
        const fw = Math.floor(sheet.naturalWidth / 4);
        const fh = sheet.naturalHeight;
        if (fw > 0 && fh > 0) {
          const f = Math.floor(tick / 10) % 4;
          ctx.drawImage(sheet, f * fw, 0, fw, fh, 4, 4, 56, 56);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [petId]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        background: accent
          ? `radial-gradient(circle at 50% 60%, ${accent}38 0%, rgba(16, 14, 28, 0.9) 80%)`
          : 'rgba(18, 16, 30, 0.9)',
        border: `1.5px solid ${accent || 'var(--border-subtle)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <canvas ref={ref} width={64} height={64} style={{ width: size, height: size, imageRendering: 'pixelated', display: 'block' }} />
    </div>
  );
};

/** Crisp 32-bit static Village Building sprite preview */
const VillageSpritePreview: React.FC<{ kind: VillagePropKind; size?: number }> = ({ kind, size = 48 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const draw = () => {
      const img = getVillageSprite(kind);
      ctx.clearRect(0, 0, 48, 48);
      ctx.imageSmoothingEnabled = false;
      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, 48, 48);
      } else {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [kind]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 11,
        background: 'rgba(18, 16, 30, 0.88)',
        border: '1px solid var(--border-gold)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <canvas ref={ref} width={48} height={48} style={{ width: size, height: size, imageRendering: 'pixelated', display: 'block' }} />
    </div>
  );
};

/** Crisp animated 32-bit Daily Dungeon Boss preview */
const BossSprite32Preview: React.FC<{ spriteId: Pixel32EnemySpriteId; size?: number; accent: string }> = ({
  spriteId,
  size = 58,
  accent,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let tick = 0;
    const loop = () => {
      tick += 1;
      const sheet = getEnemySpriteSheet(spriteId);
      ctx.clearRect(0, 0, 64, 64);
      ctx.imageSmoothingEnabled = false;
      if (sheet && sheet.naturalWidth > 0 && sheet.naturalHeight > 0) {
        // Enemy sheets are 6 columns x 3 rows (288x144 -> 48x48, 384x192 -> 64x64)
        const fw = Math.floor(sheet.naturalWidth / 6);
        const fh = Math.floor(sheet.naturalHeight / 3);
        if (fw > 0 && fh > 0) {
          const f = Math.floor(tick / 10) % 6;
          ctx.drawImage(sheet, f * fw, 0, fw, fh, 4, 4, 56, 56);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [spriteId]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        background: `radial-gradient(circle at 50% 60%, ${accent}40 0%, rgba(15, 12, 26, 0.94) 80%)`,
        border: `1.5px solid ${accent}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <canvas ref={ref} width={64} height={64} style={{ width: size, height: size, imageRendering: 'pixelated', display: 'block' }} />
    </div>
  );
};

// =========================================================================
// 1. PETS COMPANION PANEL (Used inside ArmoryView)
// =========================================================================
interface PetsPanelProps {
  state: GameState;
  lang: AppLanguage;
  onUnlockOrEquipPet: (petId: PetId) => void;
}

export const PetsPanel: React.FC<PetsPanelProps> = ({ state, lang, onUnlockOrEquipPet }) => {
  const owned = state.ownedPets || ['arcane_owl'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      <div
        className="surface-inset"
        style={{
          padding: '10px 12px',
          fontSize: 11,
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
        }}
      >
        🐾{' '}
        {tx(
          lang,
          'สัตว์เลี้ยงคู่ใจ 32-Bit จะเดิน/บินเคียงข้างจอมเวทย์บนฉากเดินทาง ช่วยยิงเวทย์เสริม ฟื้น HP และอัปเลเวลอัตโนมัติทุกครั้งที่โฟกัสหรือชนะมอน!',
          '32-Bit Arcane Familiars travel beside your Mage, fire support bolts, heal HP after skirmishes, and level up automatically as you focus!'
        )}
      </div>

      {PETS_CATALOG.map((pet) => {
        const isOwned = owned.includes(pet.id);
        const isActive = state.activePetId === pet.id;
        const { level, curXp, nextXp } = getPetLevel(state.petXp?.[pet.id] || 0);
        const xpPct = Math.min(100, Math.round((curXp / Math.max(1, nextXp)) * 100));
        const canAfford = state.shards >= pet.cost;

        return (
          <div
            key={pet.id}
            className="surface-card"
            style={{
              padding: '10px 11px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              borderColor: isActive ? pet.accent : 'var(--border-subtle)',
              background: isActive ? 'var(--selected-row-bg)' : 'var(--bg-surface)',
            }}
          >
            <PetSprite32Preview petId={pet.id} size={50} accent={pet.accent} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--text-main)' }}>
                  {lang === 'en' ? pet.enName : pet.thName}
                </span>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 99,
                    background: `${pet.accent}22`,
                    color: pet.accent,
                  }}
                >
                  {isOwned ? `Lv.${level}` : pet.rarity}
                </span>
              </div>
              <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.35 }}>
                {lang === 'en' ? pet.enSkill : pet.thSkill}
              </div>
              {(() => {
                const cSkill = PET_COMBAT_SKILLS[pet.id];
                return cSkill ? (
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 10,
                      lineHeight: 1.3,
                      padding: '3px 7px',
                      borderRadius: 7,
                      background: `${cSkill.color}18`,
                      border: `1px solid ${cSkill.color}40`,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <strong style={{ color: cSkill.color }}>
                      ✦ {lang === 'en' ? cSkill.enName : cSkill.thName}:
                    </strong>{' '}
                    {lang === 'en' ? cSkill.enDesc : cSkill.thDesc}
                  </div>
                ) : null;
              })()}
              {isOwned && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5 }}>
                  <div className="progress-track" style={{ height: 4, flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${xpPct}%`, background: pet.accent }} />
                  </div>
                  <span className="tabular-nums" style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>
                    {level >= 10 ? 'MAX' : `${curXp}/${nextXp} XP`}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => onUnlockOrEquipPet(pet.id)}
              disabled={!isOwned && !canAfford}
              style={{
                padding: '7px 11px',
                borderRadius: 10,
                fontSize: 10.5,
                fontWeight: 800,
                flexShrink: 0,
                background: isActive
                  ? 'var(--chip-emerald-bg)'
                  : isOwned
                    ? 'var(--chip-gold-active-bg)'
                    : canAfford
                      ? 'var(--chip-gold-bg)'
                      : 'var(--chip-muted-bg)',
                color: isActive
                  ? 'var(--chip-emerald-text)'
                  : isOwned
                    ? 'var(--chip-gold-active-text)'
                    : canAfford
                      ? 'var(--chip-gold-text)'
                      : 'var(--text-muted)',
                border: `1px solid ${isActive ? 'var(--chip-emerald-border)' : 'var(--border-subtle)'}`,
              }}
            >
              {isActive
                ? tx(lang, 'กำลังพาออกลุย', 'Active')
                : isOwned
                  ? tx(lang, 'เลือกใช้', 'Equip')
                  : `✦ ${pet.cost}`}
            </button>
          </div>
        );
      })}
    </div>
  );
};

// =========================================================================
// 2. DAILY DUNGEON CARD (Used inside JourneyView)
// =========================================================================
interface DailyDungeonCardProps {
  state: GameState;
  lang: AppLanguage;
  onArmDailyDungeon: (tier: DailyDungeonTier) => void;
  onCancelDailyDungeon: () => void;
}

export const DailyDungeonCard: React.FC<DailyDungeonCardProps> = ({
  state,
  lang,
  onArmDailyDungeon,
  onCancelDailyDungeon,
}) => {
  const [selectedTier, setSelectedTier] = useState<DailyDungeonTier>(state.armedDailyDungeonTier || 'heroic');
  const dungeon = getTodayDailyDungeon();
  const today = getTodayStr();
  const alreadyClearedToday = state.dailyDungeonClearedDate === today;
  const tierMeta = DAILY_DUNGEON_TIERS[selectedTier];
  const isArmed = state.armedDailyDungeonTier !== null;

  const featuredItems = dungeon.featuredDropIds
    .map((id) => ARMORY_ITEMS.find((it) => it.id === id))
    .filter((it): it is NonNullable<typeof it> => Boolean(it));

  return (
    <section
      className="surface-card"
      style={{
        padding: 13,
        border: `1.5px solid ${dungeon.accent}88`,
        background: 'var(--bg-surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
        <BossSprite32Preview spriteId={dungeon.bossSpriteId} size={62} accent={dungeon.accent} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <span className="eyebrow" style={{ color: dungeon.accent }}>
              🏰 {tx(lang, 'DAILY DUNGEON · ภารกิจพิเศษประจำวัน', 'DAILY DUNGEON · SPECIAL MISSION')}
            </span>
            {alreadyClearedToday && (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: 'var(--chip-emerald-bg)',
                  color: 'var(--chip-emerald-text)',
                }}
              >
                ✓ {tx(lang, 'พิชิตแล้ววันนี้', 'Cleared Today')}
              </span>
            )}
          </div>
          <h3 style={{ fontSize: 15, fontWeight: 800, margin: '3px 0 0', color: 'var(--text-main)' }}>
            {lang === 'en' ? dungeon.enName : dungeon.thName}
          </h3>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '3px 0 0', lineHeight: 1.4 }}>
            {lang === 'en' ? dungeon.enDesc : dungeon.thDesc}
          </p>
          <div
            style={{
              marginTop: 5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 10,
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: 99,
              background: `${dungeon.accent}1e`,
              border: `1px solid ${dungeon.accent}55`,
              color: dungeon.accent,
            }}
          >
            ⚡ {lang === 'en' ? dungeon.modifierEn : dungeon.modifierTh}
          </div>
        </div>
      </div>

      {/* Tier selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10 }}>
        {(['normal', 'heroic', 'mythic'] as DailyDungeonTier[]).map((t) => {
          const m = DAILY_DUNGEON_TIERS[t];
          const active = selectedTier === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTier(t)}
              style={{
                padding: '7px 6px',
                borderRadius: 10,
                textAlign: 'center',
                background: active ? `${m.accent}22` : 'var(--bg-inset)',
                border: `1.5px solid ${active ? m.accent : 'var(--border-subtle)'}`,
              }}
            >
              <div style={{ fontSize: 10.5, fontWeight: 800, color: active ? m.accent : 'var(--text-main)' }}>
                {lang === 'en' ? m.enLabel : m.thLabel}
              </div>
              <div className="tabular-nums" style={{ fontSize: 9.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                +{m.shards}✦ · +{m.runeStones}🪨
              </div>
            </button>
          );
        })}
      </div>

      {/* Featured drops */}
      {featuredItems.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 9 }}>
          {featuredItems.map((it) => {
            const loc = localizeArmoryItem(it, lang);
            const owned = state.ownedItems.includes(it.id);
            return (
              <span
                key={it.id}
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: owned ? 'var(--chip-emerald-bg)' : 'var(--bg-inset)',
                  color: owned ? 'var(--chip-emerald-text)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {owned ? '✓ ' : '🎁 '}
                {loc.name}
              </span>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
        <button
          id="armDailyDungeonBtn"
          onClick={() => onArmDailyDungeon(selectedTier)}
          className="btn-gold"
          style={{ flex: 1, padding: '10px 12px', fontSize: 11.5 }}
        >
          <Icon name="swords" size={14} />
          <span>
            {isArmed && state.armedDailyDungeonTier === selectedTier
              ? tx(lang, `กำลังเตรียมลุย (${tierMeta.thLabel}) · ไปหน้าโฟกัส`, `Armed (${tierMeta.enLabel}) · Go Focus`)
              : alreadyClearedToday
                ? tx(lang, `ลงซ้ำระดับ ${tierMeta.thLabel} (+หินรูน)`, `Replay ${tierMeta.enLabel} (+Runes)`)
                : tx(lang, `เข้าท้าทายระดับ ${tierMeta.thLabel} เลย!`, `Enter ${tierMeta.enLabel} Daily Dungeon!`)}
          </span>
        </button>
        {isArmed && (
          <button
            onClick={onCancelDailyDungeon}
            className="btn-subtle"
            style={{ padding: '9px 11px', fontSize: 11, flexShrink: 0 }}
          >
            {tx(lang, 'กลับเนื้อเรื่อง', 'Story')}
          </button>
        )}
      </div>
    </section>
  );
};

// =========================================================================
// 3. VILLAGE BUILDER PANEL (Used inside JourneyView)
// =========================================================================
interface VillageBuilderPanelProps {
  state: GameState;
  lang: AppLanguage;
  onUpgradeBuilding: (id: VillageBuildingId) => void;
  onClaimGardenPotions: () => void;
}

export const VillageBuilderPanel: React.FC<VillageBuilderPanelProps> = ({
  state,
  lang,
  onUpgradeBuilding,
  onClaimGardenPotions,
}) => {
  const levels = state.villageLevels || { inn: 1, library: 0, forge: 0, garden: 0 };
  const today = getTodayStr();
  const canClaimGarden = (levels.garden || 0) >= 1 && state.lastGardenClaimDate !== today;

  return (
    <section className="surface-card" style={{ padding: 13 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
        <div>
          <p className="eyebrow">🏡 {tx(lang, 'หมู่บ้านจอมเวทย์ · VILLAGE BUILDER', 'MAGE VILLAGE · TOWN UPGRADES')}</p>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '2px 0 0' }}>
            {tx(
              lang,
              'อัปเกรดอาคารเพื่อรับบัฟถาวร และเห็นหมู่บ้านในฉาก 32-Bit เติบโตขึ้นจริง!',
              'Upgrade town buildings for permanent buffs and watch your 32-bit village grow!'
            )}
          </p>
        </div>
        <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)', flexShrink: 0 }}>
          ✦ {state.shards}
        </span>
      </div>

      {canClaimGarden && (
        <button
          id="claimGardenPotionsBtn"
          onClick={onClaimGardenPotions}
          className="btn-gold"
          style={{ width: '100%', padding: '8px 12px', fontSize: 11.5, marginBottom: 10 }}
        >
          <Icon name="flask-conical" size={14} />
          <span>
            {tx(
              lang,
              `เก็บโพชั่นฟรีประจำวันจากสวนสมุนไพร (+${Math.min(3, 1 + Math.floor((levels.garden || 1) / 2))} ขวด)`,
              `Harvest Daily Free Potions (+${Math.min(3, 1 + Math.floor((levels.garden || 1) / 2))} bottles)`
            )}
          </span>
        </button>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {VILLAGE_BUILDINGS.map((b) => {
          const curLv = levels[b.id] || 0;
          const isMax = curLv >= b.maxLevel;
          const cost = getVillageUpgradeCost(b, curLv);
          const canAfford = state.shards >= cost;
          const spriteKey: VillagePropKind = b.id === 'inn' && curLv < 3 ? 'village_inn' : b.spriteKey;

          return (
            <div
              key={b.id}
              className="surface-inset"
              style={{
                padding: '9px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <VillageSpritePreview kind={spriteKey} size={46} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-main)' }}>
                    {lang === 'en' ? b.enName : b.thName}
                  </span>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: 99,
                      background: `${b.accent}22`,
                      color: b.accent,
                    }}
                  >
                    Lv.{curLv}/{b.maxLevel}
                  </span>
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.35 }}>
                  {lang === 'en' ? b.enDesc : b.thDesc}
                </div>
              </div>
              <button
                disabled={isMax || !canAfford}
                onClick={() => onUpgradeBuilding(b.id)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 9,
                  fontSize: 10.5,
                  fontWeight: 800,
                  flexShrink: 0,
                  background: isMax
                    ? 'var(--chip-emerald-bg)'
                    : canAfford
                      ? 'var(--chip-gold-active-bg)'
                      : 'var(--chip-muted-bg)',
                  color: isMax
                    ? 'var(--chip-emerald-text)'
                    : canAfford
                      ? 'var(--chip-gold-active-text)'
                      : 'var(--text-muted)',
                }}
              >
                {isMax ? 'MAX' : curLv === 0 ? tx(lang, `สร้าง ✦${cost}`, `Build ✦${cost}`) : `✦${cost}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// =========================================================================
// 4. ACHIEVEMENTS & EQUIPABLE TITLES PANEL (Used inside ProfileView)
// =========================================================================
interface AchievementsTitlesPanelProps {
  state: GameState;
  lang: AppLanguage;
  onClaimAchievement: (achId: string) => void;
  onEquipTitle: (achId: string | null) => void;
}

export const AchievementsTitlesPanel: React.FC<AchievementsTitlesPanelProps> = ({
  state,
  lang,
  onClaimAchievement,
  onEquipTitle,
}) => {
  const claimed = state.claimedAchievements || [];
  const claimedCount = claimed.length;

  return (
    <section className="surface-card" style={{ padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <p className="eyebrow">🏆 {tx(lang, 'ความสำเร็จ & ฉายาจอมเวทย์', 'ACHIEVEMENTS & TITLES')}</p>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '2px 0 0' }}>
            {tx(
              lang,
              'ทำภารกิจรับ Shards + หินรูน และสวมใส่ฉายาพร้อมโบนัสถาวร!',
              'Claim Shards + Rune Stones and equip Titles with permanent bonuses!'
            )}
          </p>
        </div>
        <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-gold-accent)' }}>
          {claimedCount}/{ACHIEVEMENTS_CATALOG.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const prog = ach.getProgress(state);
          const done = prog >= ach.target;
          const isClaimed = claimed.includes(ach.id);
          const isEquipped = state.equippedTitleId === ach.id;
          const pct = Math.min(100, Math.round((prog / ach.target) * 100));

          return (
            <div
              key={ach.id}
              className="surface-inset"
              style={{
                padding: '9px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                borderColor: isEquipped ? ach.accent : done && !isClaimed ? 'var(--chip-gold-border)' : 'var(--border-subtle)',
                background: isEquipped ? 'var(--selected-row-bg)' : 'var(--bg-inset)',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: `${ach.accent}22`,
                  color: ach.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name={ach.icon} size={17} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-main)' }}>
                    {lang === 'en' ? ach.enTitle : ach.thTitle}
                  </span>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: 99,
                      background: 'rgba(168, 85, 247, 0.16)',
                      color: '#c084fc',
                    }}
                  >
                    「{lang === 'en' ? ach.enBadgeTitle : ach.thBadgeTitle}」
                  </span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {lang === 'en' ? ach.enDesc : ach.thDesc} ·{' '}
                  <strong style={{ color: 'var(--text-emerald-accent)' }}>
                    {lang === 'en' ? ach.titleBonusTextEn : ach.titleBonusTextTh}
                  </strong>
                </div>
                {!isClaimed && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <div className="progress-track" style={{ height: 4, flex: 1 }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: ach.accent }} />
                    </div>
                    <span className="tabular-nums" style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>
                      {Math.min(prog, ach.target)}/{ach.target}
                    </span>
                  </div>
                )}
              </div>

              {isClaimed ? (
                <button
                  onClick={() => onEquipTitle(isEquipped ? null : ach.id)}
                  style={{
                    padding: '6px 9px',
                    borderRadius: 9,
                    fontSize: 10,
                    fontWeight: 800,
                    flexShrink: 0,
                    background: isEquipped ? 'var(--chip-emerald-bg)' : 'var(--chip-gold-bg)',
                    color: isEquipped ? 'var(--chip-emerald-text)' : 'var(--chip-gold-text)',
                  }}
                >
                  {isEquipped ? tx(lang, 'กำลังใส่', 'Equipped') : tx(lang, 'ใส่ฉายา', 'Equip')}
                </button>
              ) : done ? (
                <button
                  onClick={() => onClaimAchievement(ach.id)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 9,
                    fontSize: 10,
                    fontWeight: 800,
                    flexShrink: 0,
                    background: 'var(--chip-gold-active-bg)',
                    color: 'var(--chip-gold-active-text)',
                  }}
                >
                  {tx(lang, `รับ ✦${ach.rewardShards}`, `Claim ✦${ach.rewardShards}`)}
                </button>
              ) : (
                <span className="tabular-nums" style={{ fontSize: 9.5, color: 'var(--text-muted)', fontWeight: 700, flexShrink: 0 }}>
                  +{ach.rewardShards}✦ +{ach.rewardRuneStones}🪨
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

// =========================================================================
// 5. STUDY CONTRACTS PANEL (JourneyView)
// =========================================================================
interface StudyContractsPanelProps {
  state: GameState;
  lang: AppLanguage;
  onSelectStudyContract: (contractId: StudyContractId | null) => void;
}

export const StudyContractsPanel: React.FC<StudyContractsPanelProps> = ({
  state,
  lang,
  onSelectStudyContract,
}) => {
  const activeId = state.activeStudyContractId;
  const completedCount = state.studyContractsCompleted || 0;

  return (
    <section className="surface-card" style={{ padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="book-open" size={16} style={{ color: '#a855f7' }} />
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>
            {tExpansion(lang, 'contractsTitle')}
          </h3>
        </div>
        <span
          className="tabular-nums"
          style={{
            fontSize: 10,
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: 999,
            background: 'rgba(168, 85, 247, 0.14)',
            color: '#c084fc',
          }}
        >
          {tExpansion(lang, 'contractCompletedCount')}: {completedCount}
        </span>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '5px 0 10px', lineHeight: 1.45 }}>
        {tExpansion(lang, 'contractsSubtitle')}
      </p>

      {state.guaranteedRareBreakEvent && (
        <div
          style={{
            marginBottom: 10,
            padding: '6px 10px',
            borderRadius: 9,
            background: 'var(--chip-gold-bg)',
            border: '1px solid var(--chip-gold-border)',
            color: 'var(--chip-gold-text)',
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {tExpansion(lang, 'rareGuaranteedBadge')}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8 }}>
        {STUDY_CONTRACTS.map((c) => {
          const isActive = activeId === c.id;
          const prog = isActive ? Math.min(state.studyContractProgress || 0, c.targetSessions) : 0;
          const pct = Math.round((prog / Math.max(1, c.targetSessions)) * 100);
          return (
            <div
              key={c.id}
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                border: isActive ? `1.5px solid ${c.accent}` : '1px solid var(--border-subtle)',
                background: isActive ? `${c.accent}14` : 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Icon name={c.icon} size={14} style={{ color: c.accent }} />
                  <span style={{ fontSize: 12.5, fontWeight: 800 }}>
                    {lang === 'en' ? c.enTitle : c.thTitle}
                  </span>
                  {isActive && (
                    <span
                      style={{
                        fontSize: 9.5,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 999,
                        background: c.accent,
                        color: '#0b0914',
                      }}
                    >
                      {tExpansion(lang, 'contractActiveBadge')}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                  {lang === 'en' ? c.enDesc : c.thDesc}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5 }}>
                  <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 800, color: c.accent }}>
                    ★ +{c.rewardJobXp} ABP · 💎 +{c.rewardShards}
                  </span>
                  {isActive && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                      <div className="progress-track" style={{ height: 5, flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: c.accent }} />
                      </div>
                      <span className="tabular-nums" style={{ fontSize: 10, fontWeight: 800 }}>
                        {prog}/{c.targetSessions}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => onSelectStudyContract(isActive ? null : c.id)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 9,
                  fontSize: 10.5,
                  fontWeight: 800,
                  flexShrink: 0,
                  border: '1px solid var(--border-subtle)',
                  background: isActive ? 'var(--bg-surface)' : 'var(--chip-gold-active-bg)',
                  color: isActive ? 'var(--text-secondary)' : 'var(--chip-gold-active-text)',
                }}
              >
                {isActive
                  ? tExpansion(lang, 'clearSlotBtn')
                  : activeId
                    ? tExpansion(lang, 'contractSwitchBtn')
                    : tExpansion(lang, 'contractSelectBtn')}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// =========================================================================
// 6. FFV JOB MASTERY, SUB-CLASS & 3-HERO PARTY PANEL (ArmoryView)
// =========================================================================
interface JobPartyPanelProps {
  state: GameState;
  lang: AppLanguage;
  onSwitchMainJob: (classId: MageClassId) => void;
  onSetSubClass: (classId: MageClassId | null) => void;
  onTogglePartyAlly: (classId: MageClassId) => void;
}

export const JobPartyPanel: React.FC<JobPartyPanelProps> = ({
  state,
  lang,
  onSwitchMainJob,
  onSetSubClass,
  onTogglePartyAlly,
}) => {
  const unlock = getPartyUnlockStatus(state);
  const mastery = getGlobalMasteryPassives(state);
  const subInfo = state.subClassId ? getClassDisplayInfo(state, state.subClassId) : null;
  const partyAllies = state.partyAllyIds || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Global Mastery Passives Banner */}
      <section className="surface-card" style={{ padding: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ fontSize: 13.5, fontWeight: 800 }}>
            🌟 {tExpansion(lang, 'masteryPassivesTitle')} ({mastery.count}/20)
          </div>
          <span
            className="tabular-nums"
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: 999,
              background: 'var(--chip-gold-bg)',
              color: 'var(--chip-gold-text)',
            }}
          >
            +{Math.round(mastery.dmgBonus * 100)}% DMG · +{Math.round(mastery.xpBonus * 100)}% XP · +{Math.round(mastery.shardBonus * 100)}% ✦
          </span>
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '4px 0 0', lineHeight: 1.45 }}>
          {tExpansion(lang, 'masteryPassivesDesc')}
        </p>
      </section>

      {/* Sub-Class & 3-Hero Party Formation Summary */}
      <section className="surface-card" style={{ padding: 14 }}>
        <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 4 }}>
          ⚔️ {tExpansion(lang, 'subClassSlotTitle')}
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '0 0 8px' }}>
          {unlock.subClassUnlocked ? tExpansion(lang, 'subClassSlotDesc') : `🔒 ${tExpansion(lang, 'subClassLockedHint')}`}
        </p>
        {unlock.subClassUnlocked && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 12,
            }}
          >
            {subInfo ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HeroSprite32Avatar classId={subInfo.cls.id} rank={subInfo.rank} size={34} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800 }}>{subInfo.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      Job Lv.{subInfo.jobLevel} · {subInfo.rankLabel}
                    </div>
                  </div>
                </div>
                <button className="btn-subtle" style={{ fontSize: 10.5, padding: '5px 9px' }} onClick={() => onSetSubClass(null)}>
                  {tExpansion(lang, 'clearSlotBtn')}
                </button>
              </>
            ) : (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tExpansion(lang, 'noneEquipped')}</span>
            )}
          </div>
        )}

        <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 4 }}>
          🛡️ {tExpansion(lang, 'partySlotsTitle')} ({1 + partyAllies.length}/{1 + unlock.maxPartyAllies})
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '0 0 8px' }}>
          {tExpansion(lang, 'partySlotsDesc')}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 10 }}>
          {!unlock.partySlot1Unlocked && <div>🔒 {tExpansion(lang, 'partySlot1Locked')}</div>}
          {!unlock.partySlot2Unlocked && <div>🔒 {tExpansion(lang, 'partySlot2Locked')}</div>}
        </div>
      </section>

      {/* All 30 Mage Jobs Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))', gap: 9 }}>
        {MAGE_CLASSES.map((rawCls) => {
          const loc = localizeClass(rawCls, lang);
          const unlocked = isClassUnlocked(state, rawCls.id);
          const jp = getActiveJobProgress(state, rawCls.id);
          const rank = getClassRank(state, rawCls.id);
          const needed = jobXpNeededForLevel(jp.jobLevel);
          const pct = Math.min(100, Math.round((jp.jobXp / Math.max(1, needed)) * 100));
          const isMain = state.classId === rawCls.id;
          const isSub = state.subClassId === rawCls.id;
          const isAlly = partyAllies.includes(rawCls.id);
          const canBeSub = unlocked && unlock.subClassUnlocked && !isMain && rank >= 2;
          const canBeAlly = unlocked && unlock.maxPartyAllies > 0 && !isMain;

          return (
            <div
              key={rawCls.id}
              className="surface-card"
              style={{
                padding: 10,
                opacity: unlocked ? 1 : 0.72,
                border: isMain
                  ? `1.5px solid ${rawCls.accent}`
                  : isSub || isAlly
                    ? '1.5px solid rgba(168, 85, 247, 0.55)'
                    : '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ position: 'relative', filter: unlocked ? 'none' : 'brightness(0.15) contrast(1.6)' }}>
                  <HeroSprite32Avatar classId={rawCls.id} rank={rank} size={36} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {unlocked ? (lang === 'en' ? loc.enName : loc.name) : tx(lang, '🔒 ??? อาชีพลับ', '🔒 ??? Hidden')}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 700 }}>
                    {unlocked
                      ? `Job Lv.${jp.jobLevel} · R${rank}${jp.mastered ? ' ★' : ''}`
                      : tx(lang, '🔒 อาชีพลับที่ยังล็อก', '🔒 Locked Hidden Class')}
                  </div>
                </div>
              </div>

              <div className="progress-track" style={{ height: 4 }}>
                <div className="progress-fill" style={{ width: `${unlocked ? (jp.mastered ? 100 : pct) : 0}%`, background: rawCls.accent }} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {!unlocked ? (
                  <span
                    style={{
                      fontSize: 9.5,
                      fontWeight: 700,
                      padding: '4px 7px',
                      borderRadius: 7,
                      background: 'rgba(127, 29, 29, 0.22)',
                      border: '1px solid rgba(248, 113, 113, 0.35)',
                      color: '#fecaca',
                      lineHeight: 1.35,
                    }}
                  >
                    🔒 {getClassUnlockHint(state, rawCls.id, lang) || tx(lang, 'ผ่านบทที่ X (THE COSMIC THRONE)', 'Clear Chapter X')}
                  </span>
                ) : isMain ? (
                  <span
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: 7,
                      background: rawCls.accent,
                      color: '#0b0914',
                    }}
                  >
                    ★ {tExpansion(lang, 'activeLeaderBadge')}
                  </span>
                ) : (
                  <button
                    onClick={() => onSwitchMainJob(rawCls.id)}
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: 7,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {tExpansion(lang, 'setActiveJobBtn')}
                  </button>
                )}

                {canBeSub && (
                  <button
                    onClick={() => onSetSubClass(isSub ? null : rawCls.id)}
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: 7,
                      border: '1px solid rgba(168, 85, 247, 0.45)',
                      background: isSub ? 'rgba(168, 85, 247, 0.25)' : 'transparent',
                      color: isSub ? '#e9d5ff' : 'var(--text-secondary)',
                    }}
                  >
                    {isSub ? `✓ ${tExpansion(lang, 'subClassBadge')}` : tExpansion(lang, 'setSubClassBtn')}
                  </button>
                )}

                {canBeAlly && (
                  <button
                    onClick={() => onTogglePartyAlly(rawCls.id)}
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: 7,
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      background: isAlly ? 'rgba(56, 189, 248, 0.22)' : 'transparent',
                      color: isAlly ? '#7dd3fc' : 'var(--text-secondary)',
                    }}
                  >
                    {isAlly ? tExpansion(lang, 'removePartyAllyBtn') : tExpansion(lang, 'addPartyAllyBtn')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

