---
description: Reusable 8-step Character Creation Pipeline for adding new Mage Classes to Grimoire Veil (Pomodoro RPG) — from Blueprint & Dual-Path Kits through Portraits, 32-bit Sprites, Spell VFX, Studio Combat SFX, Codebase Integration, and QA.
---

# Grimoire Veil — 8-Step Mage Class Creation Pipeline

Use this workflow whenever adding one or more new Mage Classes (standard, Dual-Mastery hidden, or Endgame unlock) to **Grimoire Veil (`grimoire-veil-pomodoro`)**.

> **Golden Rule**: Always **PAUSE FOR USER APPROVAL after STEP 2** before generating any images/audio or modifying game code.

---

## Architecture Reference (Current 30+ Class Baseline)
- **Portraits**: `src/assets/images/class_{classId}.jpg` (hand-inked watercolor JRPG portraits)
- **Hero Sprite Sheets**: `public/sprites/heroes/{classId}_r{1|2|3}.png` (`288×144`, `6 cols × 3 rows`, `48×48/frame`, facing right, bottom-center aligned, binary alpha, ≤ 48 colors)
- **Spell VFX Strips**: `public/sprites/vfx/{vfxKey}.png` (`8 cols × 1 row`, `512×64` or `384×48` transparent PNG, sliced dynamically by `width / 8`)
- **Combat SFX**: `public/audio/sfx/sfx_{family}_{cast|impact}.mp3` (44.1 kHz, 128 kbps MP3, trimmed leading silence, `0.50–1.20s`, `loudnorm -15 LUFS / -1.0 dBTP`)
- **Core Code Files**:
  - `src/types/game.ts` (`MageClassId`, `GameState` safe optional/migrated fields)
  - `src/data/gameData.ts` (`MAGE_CLASSES` definitions, accents, passive/active/ultimate, Rank II/III evolutions)
  - `src/data/rankSkillsData.ts` (Path A Rank II & III passives + actives)
  - `src/data/rankSkillVariantsData.ts` (Path B Rank I, II & III passives + actives + `RankPathMeta`)
  - `src/data/combatSkillsData.ts` (Pet/Enemy combat cross-references if any)
  - `src/data/expansionData.ts` (Class-exclusive `requiredClasses` Break-Time Event choices)
  - `src/engine/gameLogic.ts` (`isClassUnlocked`, unlock requirement helper, safe save migration for `jobProgress` & `rankSkillChoices`)
  - `src/components/pixelSprites64.ts` (`MAGE_PALETTES` non-clashing robe/trim/magic hex palette)
  - `src/services/pixel32Assets.ts` (`CUSTOM_HERO_SPRITE_CLASSES`, `CUSTOM_SPELL_VFX_KEYS`, `resolveCustomSpellVfxKey`)
  - `src/components/spellChoreography32.ts` (Choreography kind, motion, impactFrame, screen-shake)
  - `src/services/combatSfxEngine.ts` (`CombatSfxFamily`, `COMBAT_SFX_PROFILES`, `resolveCombatSfxFamily`, `resolveProjectileSfxFamily`, `STUDIO_SFX_FILES`)
  - `src/components/ClassSkillTreeView.tsx` & `src/components/Modals.tsx` (Locked silhouette + Dual-Mastery / Endgame unlock display)
  - `src/i18n/translations.ts` (Full TH/EN class, skill, and unlock text)

---

## STEP 1 — Blueprint & Rank I–III Silhouette Spec *(PAUSE AFTER STEP 2)*
1. Inspect `src/data/gameData.ts` and `src/components/pixelSprites64.ts` to guarantee **non-clashing Hex palettes** (`accent`, `robe`, `robeDark`, `robeLight`, `trim`, `magic`, `magicCore`).
2. Define **Unlock Condition** (`always`, `dual_mastery`, `recall_milestone`, or `chapter_clear`).
3. Define **Rank I → Rank II (Job Lv.10) → Rank III (Job Lv.25)** EN/TH titles and **3 distinct silhouettes** (no palette-swaps: each rank must upgrade headgear/halo, robe mantle/cape, and weapon/floating sigil).

## STEP 2 — Dual-Path Skill Kit (Path A & Path B), Gambit AI & Break-Time Hooks *(PAUSE FOR APPROVAL)*
1. Author complete **Rank I–III Path A** (`gameData.ts` + `rankSkillsData.ts`) AND **Path B** (`rankSkillVariantsData.ts`) passives + actives + **Lv.3 Mastery Bonus** (`masteryName` / `masteryDesc`).
2. Enforce **Boss CC Resistance Cap** on any control/delay/debuff mechanic (e.g., max 1-turn delay / capped vulnerability / diminishing CC on Bosses & Raid Bosses).
3. Tag every castable skill with its recommended **Gambit AI** rule (`smart | opener | boss_only | hp_low | mp_low | execute`) and mark `armedSupportSlots` compatibility where applicable.
4. Design **1–2 class-exclusive `requiredClasses` Break-Time Event choices** per new class in `src/data/expansionData.ts`.
5. **STOP and present the complete STEP 1 & STEP 2 Blueprint to the user for approval** before generating any art/audio or editing source files.

## STEP 3 — Hand-Inked Watercolor Portraits
- Generate `src/assets/images/class_{classId}.jpg` (1:1 square, JPEG optimized ~50–70 KB) matching the hand-inked watercolor JRPG portrait style of the existing 30 portraits (warm parchment-tinted watercolor wash, delicate sepia/ink linework, expressive bust/three-quarter pose, class-iconic relic/prop, no text/watermarks).

## STEP 4 — 32-bit Hero Sprite Sheets
- Generate 3 evolution sheets per class: `public/sprites/heroes/{classId}_r1.png`, `{classId}_r2.png`, `{classId}_r3.png`.
- Strict spec: **`288×144`** (`6 cols × 3 rows`, `48×48/frame`), facing right, feet aligned bottom-center on pixel baseline, crisp binary alpha (0 or 255), indexed palette ≤ 48 colors.
  - Row 0: Idle / Ready stance (6 frames)
  - Row 1: Walk / Travel cycle (6 frames)
  - Row 2: Cast / Attack animation (6 frames)

## STEP 5 — Path A & Path B Spell VFX Strips
- Generate up to 6 crisp 32-bit pixel VFX strips per class (`public/sprites/vfx/{classId}_{slot}.png`, `8 cols × 1 row`, transparent PNG) covering Path A & Path B Rank I–III signature spells.
- Register keys in `src/services/pixel32Assets.ts` (`CUSTOM_SPELL_VFX_KEYS`, `resolveCustomSpellVfxKey`) and wire choreography, impact frames, and screen-shake in `src/components/spellChoreography32.ts`.

## STEP 6 — Studio Combat SFX (`sfx-skill` → `combatSfxEngine.ts`)
- Design signature sound families (`{family}_cast`, `{family}_impact`) using `sfx-skill` (or user-approved studio AI SFX if preferred for realism).
- Generate the interactive **HTML Audition Page** for user review & approval.
- Export **trimmed & normalized MP3s** (`44.1 kHz`, `128 kbps`, leading silence trimmed, `loudnorm -15 LUFS / -1.0 dBTP`, `0.50–1.20s`) into `public/audio/sfx/`.
- Register in `CombatSfxFamily` & `STUDIO_SFX_FILES` inside `src/services/combatSfxEngine.ts` and verify alignment with the **4-tier volume hierarchy** (Hero Skills 100% > Hero Basic 58%/62% > Pet Signature 54% > Companions 32–38%) + **5-layer anti-overlap choke lanes** + impact-frame sync.

## STEP 7 — Full Codebase Integration & Save Migration
- Wire cleanly across all modules with **100% backward-compatible save migration** (`jobProgress[classId]` & `rankSkillChoices[classId]` safely defaulted for existing `localStorage` saves):
  1. `src/types/game.ts`
  2. `src/data/gameData.ts`
  3. `src/data/rankSkillsData.ts` & `src/data/rankSkillVariantsData.ts`
  4. `src/data/combatSkillsData.ts`
  5. `src/data/expansionData.ts`
  6. `src/engine/gameLogic.ts` (`isClassUnlocked` + unlock progress helper)
  7. `src/components/pixelSprites64.ts` & `src/services/pixel32Assets.ts`
  8. `src/components/spellChoreography32.ts` & `src/services/combatSfxEngine.ts`
  9. `src/components/ClassSkillTreeView.tsx` & `src/components/Modals.tsx` (locked silhouette + unlock requirement progress)
  10. `src/i18n/translations.ts` (complete TH/EN strings)

## STEP 8 — QA & Verification
1. Run `npm run lint` (`oxlint`) and `npm run build` (`tsc -b && vite build`) — **zero errors**.
2. Run `npm run android:sync` to verify Capacitor asset bundling.
3. Verify every new class in **10-second Test Mode** (`demoFastMode`):
   - Locked silhouette & unlock condition display + unlock trigger
   - Path A & Path B toggling across Rank I–III
   - R1–R3 hero sprites, portraits, VFX strips, and SFX impact-frame sync
   - Gambit AI rule triggers (`smart`, `opener`, `boss_only`, `hp_low`, `mp_low`, `execute`)
   - Backward-compatible loading of an existing pre-update save.
