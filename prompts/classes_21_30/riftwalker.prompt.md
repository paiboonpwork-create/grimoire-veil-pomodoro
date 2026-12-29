# Class #26: `riftwalker` — Space Mage (จอมเวทย์มิติ)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Midnight blue, electric cyan, starlight white):**
- **Deep Space Navy**: `#0B1120`
- **Midnight Blue**: `#172554`
- **Azure Trim**: `#2563EB`
- **Electric Cyan**: `#06B6D4`
- **Cyan Neon**: `#67E8F9`
- **Starlight White**: `#F8FAFC`
- **Silver Buckle**: `#94A3B8`
- **Outline Dark**: `#070B14`

---

## 1. Rank I Hero Sprite Sheet — `Portal Initiate` (ศิษย์ประตูมิติ)
- **Target Save Path:** `public/sprites/heroes/riftwalker_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#070B14), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Space Mage — Rank I "Portal Initiate" (ศิษย์ประตูมิติ).
VISUAL DESIGN: Sleek midnight-blue traveler cloak with cyan trim, agile boots, and a single glowing electric-cyan dimensional gauntlet on the right arm.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 alert agile stance, cyan gauntlet glows gently; F2 cloak hem sways 1px; F3 tiny cyan starlight spark orbits gauntlet; F4 subtle knee flex; F5 gauntlet pulse dims 1 tone; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 nimble lean-forward stride right; F2 traveler cloak streams 2px behind; F3 opposite foot step, cyan gauntlet gleams; F4 quick light bounce; F5 mid-stride; F6 seamless loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 pulls glowing cyan gauntlet back; F2 tiny vertical portal slit opens in front of fist; F3 punches/flicks hand forward through slit; F4 electric-cyan dart streaks out right; F5 portal slit snaps shut with white spark; F6 agile ready stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Riftwalker` (ผู้ก้าวข้ามมิติ)
- **Target Save Path:** `public/sprites/heroes/riftwalker_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#070B14), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Space Mage — Rank II "Riftwalker" (ผู้ก้าวข้ามมิติ).
VISUAL DESIGN: Fitted midnight-blue dimensional coat with a floating starry cyan scarf streaming midair, holding a sleek silver-cyan rift staff with a small glowing portal tear hovering beside it.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 poised dimensional stance, starry scarf floats gently; F2 small portal tear pulses beside staff; F3 scarf waves 1px up; F4 cyan starlight specks shimmer; F5 scarf settles 1px down; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 swift gliding stride right; F2 floating scarf streams dramatically behind; F3 portal tear glides smoothly alongside staff; F4 opposite step; F5 bright cyan edge glint; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 body flickers 1px with cyan phase-afterimage; F2 portal tear beside staff widens sharply; F3 sweeps staff forward slicing space; F4 jagged electric-cyan rift wave bursts right; F5 starlight sparks scatter; F6 solidifies cleanly in stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Dimension Monarch` (ราชาห้วงมิติ)
- **Target Save Path:** `public/sprites/heroes/riftwalker_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#070B14), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Space Mage — Rank III "Dimension Monarch" (ราชาห้วงมิติ).
VISUAL DESIGN: Regal starry azure-and-white monarch mantle with midnight-blue inner sky, silver circlet, and a dramatic jagged glowing electric-cyan dimensional rift floating open behind the shoulders.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 transcendent stance hovering 1px, jagged dimensional rift crackles behind shoulders; F2 starlight specks inside rift twinkle; F3 azure-white mantle billows; F4 electric-cyan rim flares; F5 gentle float bob; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 effortless spatial glide right; F2 open dimensional rift trails starlight motes; F3 opposite stride, mantle sweeps cleanly; F4 cyan-white edges shimmer; F5 smooth rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 jagged rift behind shoulders splits wider into blazing starlight; F2 monarch extends staff & hand forward; F3 tears reality diagonally with blazing cyan arc; F4 massive white-cyan dimensional rend slashes right; F5 starlight shards glitter; F6 rift settles cleanly behind shoulders.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `riftwalker_rift_dart.png` — Rift Dart (ศรรอยแยกมิติ)
- **Target Save Path:** `public/sprites/vfx/riftwalker_rift_dart.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Rift Dart (ศรรอยแยกมิติ) — Electric-cyan teleporting blade darts emerging from tiny portal slits.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 3 tiny vertical cyan portal slits open on left; F2 razor-sharp white-cyan energy darts shoot out right; F3 darts streak across frame with crisp blue speed trails; F4 peak triple-impact cyan star bursts on right; F5 electric-cyan diamond sparks pop; F6 portal slits snap shut; F7 fine starlight trails fade; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `riftwalker_phase_blink.png` — Phase Blink (วาร์ปหลบเฟส)
- **Target Save Path:** `public/sprites/vfx/riftwalker_phase_blink.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Phase Blink (วาร์ปหลบเฟส) — Crisp cyan-and-white afterimage warp flash with horizontal spatial rings.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 bright vertical cyan warp line snaps at center; F2 twin horizontal cyan portal rings expand top and bottom; F3 luminous white-cyan afterimage diamond flashes; F4 peak spatial blink burst with crisp starlight cross; F5 rings contract inward rapidly; F6 shimmering cyan pixel scanlines linger; F7 starlight dust scatters; F8 vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `riftwalker_spatial_rend.png` — Spatial Rend (ฉีกกระชากมิติ)
- **Target Save Path:** `public/sprites/vfx/riftwalker_spatial_rend.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Spatial Rend (ฉีกกระชากมิติ) — Dramatic diagonal reality-tearing slash revealing starry midnight space inside the crack.
PALETTE: Deep Space Navy (#0B1120), Midnight Blue (#172554), Azure Trim (#2563EB), Electric Cyan (#06B6D4), Cyan Neon (#67E8F9), Starlight White (#F8FAFC), Silver Buckle (#94A3B8), Outline Dark (#070B14).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 thin blazing white-cyan diagonal line cuts corner-to-corner; F2 slash widens into a jagged dimensional tear; F3 starry deep-navy void appears inside the glowing cyan crack; F4 peak monumental reality-rend flash with jagged lightning edges; F5 crisp cyan-white shockwaves radiate perpendicular to cut; F6 tear zips shut from both ends; F7 bright starlight sparks drift; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

