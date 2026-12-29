# Class #21: `inkmage` — Ink Mage (จอมเวทย์หมึก)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Obsidian black, ivory parchment, liquid antique gold):**
- **Obsidian Ink Dark**: `#0D0E15`
- **Ink Robe Base**: `#1E2235`
- **Ink Highlight**: `#3A4163`
- **Ivory Parchment**: `#F4EFE1`
- **Parchment Shade**: `#D4C8AE`
- **Liquid Gold**: `#F5B82E`
- **Gold Highlight**: `#FFF0A6`
- **Outline Dark**: `#0A0B12`

---

## 1. Rank I Hero Sprite Sheet — `Ink Scribe` (อาลักษณ์หมึก)
- **Target Save Path:** `public/sprites/heroes/inkmage_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0B12), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Ink Mage — Rank I "Ink Scribe" (อาลักษณ์หมึก).
VISUAL DESIGN: Simple scholar robe in deep obsidian-navy with ivory parchment sash, neat dark hair, holding a traditional wooden calligraphy brush dipped in glowing gold-black ink.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 neutral scholar stance holding brush upright; F2 gentle exhale chest lowers 1px; F3 brush tip drips 1px gold ink glint; F4 robe hem sways 1px right; F5 inhale chest rises 1px; F6 return to neutral ready pose.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 right foot forward, brush tilted back; F2 passing stride, sash trails 2px left; F3 left foot forward, brush swings gently forward; F4 heel strike, ivory sleeves sway; F5 mid-stride rebound; F6 right foot lifts to loop seamlessly.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 pulls wooden brush back to shoulder; F2 draws a sweeping arc in midair as ink gathers at tip; F3 lunges 1px forward slashing brush right; F4 golden-black ink ribbon flashes from brush tip; F5 calligraphy glyph shimmer lingers; F6 lowers brush cleanly to ready stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Calligrapher` (วิจิตรอักษรเวท)
- **Target Save Path:** `public/sprites/heroes/inkmage_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0B12), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Ink Mage — Rank II "Calligrapher" (วิจิตรอักษรเวท).
VISUAL DESIGN: Upgraded gold-trimmed obsidian mantle with layered ivory collar, wielding a giant ornate ink-tipped calligraphy brush taller than the body, with 2 small floating parchment scrolls orbiting behind shoulders.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 poised master scribe stance, 2 scrolls hover gently; F2 scrolls bob +1px up; F3 giant brush tip shimmers with liquid gold; F4 mantle hem flutters 1px; F5 scrolls drift -1px down; F6 settle to neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 brisk stride right, giant brush carried horizontally; F2 scrolls trail smoothly behind shoulder; F3 opposite foot step, gold mantle trim catches light; F4 mid-stride bounce; F5 brush tip leaves tiny 1px gold dot; F6 clean stride loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises giant brush overhead with both hands; F2 floating scrolls unfurl wide and glow gold; F3 downward diagonal calligraphy sweep; F4 thick black-and-gold ink arc erupts ahead of brush; F5 glowing seal runes pulse; F6 scrolls fold back and stance resets.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Grimoire Author` (ปราชญ์ลิขิตคัมภีร์)
- **Target Save Path:** `public/sprites/heroes/inkmage_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0B12), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Ink Mage — Rank III "Grimoire Author" (ปราชญ์ลิขิตคัมภีร์).
VISUAL DESIGN: Regal grand scribe regalia in obsidian, ivory, and ornate filigree gold, tall scholar crown-circlet, open floating luminous grimoire hovering at right hand, swirling circular halo of liquid gold ink and calligraphy runes behind back.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 majestic levitating-edge stance, open grimoire glows softly; F2 gold ink halo rotates 1 step; F3 grimoire pages flutter 1px; F4 robe trim & halo pulse bright gold; F5 ink droplets orbit smoothly; F6 return to poised neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 graceful gliding stride right, grimoire leads ahead; F2 halo trails luminous gold motes; F3 opposite stride, grand mantle billows 2px; F4 pages flip cleanly mid-step; F5 golden ink ribbon curves behind; F6 seamless stride loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 open grimoire snaps wide and floats higher; F2 swirling gold ink halo flares brightly behind head; F3 extends hand forward writing a grand glowing edict in air; F4 massive black-gold ink shockwave bursts right; F5 luminous kanji-like arcane seals ring out; F6 grimoire settles calmly to side.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `inkmage_calligraphy_slash.png` — Calligraphy Slash (คมพู่กันลิขิต)
- **Target Save Path:** `public/sprites/vfx/inkmage_calligraphy_slash.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Calligraphy Slash (คมพู่กันลิขิต) — Sweeping black-and-gold ink brushstroke slash arc with crisp splatter droplets.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 thin black-gold ink dot ignites top-left; F2 swift diagonal brushstroke sweeps downward-right; F3 bold tapered crescent ink slash widens with gold rim; F4 peak thick brushstroke arc with crisp ink droplets flying outward; F5 bright gold highlight traces the inner edge; F6 ink arc splits into rhythmic wisps; F7 fading droplets drift upward; F8 final 3 gold-black pixels vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `inkmage_ink_redact.png` — Ink Redact (ขีดฆ่าด้วยหมึกเวท)
- **Target Save Path:** `public/sprites/vfx/inkmage_ink_redact.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Ink Redact (ขีดฆ่าด้วยหมึกเวท) — Glowing black-gold rectangular redaction seal bar slamming across the target with arcane runes.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 two gold end-brackets appear left and right; F2 thick obsidian ink bar shoots horizontally across center; F3 bar locks in with crisp 1px gold border; F4 glowing golden arcane redaction glyphs flash along the bar; F5 sharp vertical gold seal stamp slams center; F6 dark ink tendrils crackle off edges; F7 seal bar fractures into horizontal pixels; F8 gold sparks fade out cleanly.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `inkmage_edict_erasure.png` — Edict of Erasure (ประกาศิตลบสูญ)
- **Target Save Path:** `public/sprites/vfx/inkmage_edict_erasure.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Edict of Erasure (ประกาศิตลบสูญ) — Giant luminous calligraphy rune & obsidian-gold ink vortex burst erasing enemy defenses.
PALETTE: Obsidian Ink Dark (#0D0E15), Ink Robe Base (#1E2235), Ink Highlight (#3A4163), Ivory Parchment (#F4EFE1), Parchment Shade (#D4C8AE), Liquid Gold (#F5B82E), Gold Highlight (#FFF0A6), Outline Dark (#0A0B12).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 swirling ink ring condenses at center; F2 giant glowing golden rune sigil inscribes rapidly; F3 obsidian ink ring expands outward around sigil; F4 peak monumental calligraphy burst with 4 radiating brush-strokes; F5 white-gold core flash illuminates the rune; F6 outer ink ring shatters into bold splatters; F7 golden rune lines dissolve cleanly; F8 lingering ink motes disappear.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

