# Class #29: `empathmage` — Emotion Mage (จอมเวทย์อารมณ์)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Ivory white base with tri-color accents: wrath crimson, serenity azure, warm gold):**
- **Ivory White Base**: `#F8FAFC`
- **Warm Pearl Shade**: `#CBD5E1`
- **Deep Plum Shadow**: `#332940`
- **Wrath Crimson**: `#EF4444`
- **Serenity Azure**: `#3B82F6`
- **Warm Gold**: `#F59E0B`
- **Gold Highlight**: `#FEF08A`
- **Outline Dark**: `#1A1526`

---

## 1. Rank I Hero Sprite Sheet — `Mood Weaver` (ผู้ทออารมณ์)
- **Target Save Path:** `public/sprites/heroes/empathmage_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#1A1526), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Emotion Mage — Rank I "Mood Weaver" (ผู้ทออารมณ์).
VISUAL DESIGN: Theatrical ivory-white mage robe with subtle crimson, azure, and gold ribbon trims, holding a single stylized white porcelain theater mask in right hand.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 expressive theatrical stance holding porcelain mask; F2 mask tilts 1px catching warm gold glint; F3 tri-color waist ribbons sway; F4 gentle breath; F5 calm poise; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 graceful theatrical stride right; F2 ivory robe & tri-color ribbons trail 2px left; F3 opposite foot step, porcelain mask held cleanly; F4 gold trim glints; F5 rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises porcelain mask briefly before face; F2 glowing crimson-blue-gold aura outlines mask; F3 sweeps arm outward releasing emotional pulse; F4 bright tri-tone shockwave bursts right; F5 warm sparkles linger; F6 lowers mask gracefully.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Empath Mage` (จอมเวทย์อารมณ์)
- **Target Save Path:** `public/sprites/heroes/empathmage_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#1A1526), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Emotion Mage — Rank II "Empath Mage" (จอมเวทย์อารมณ์).
VISUAL DESIGN: Layered ivory-and-gold theatrical coat with flowing crimson/azure inner lining, and dual floating porcelain masks (wrath-red & serenity-blue) orbiting cleanly beside the shoulders.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 balanced stance, red & blue floating masks orbit shoulders; F2 masks bob gently opposite each other; F3 warm gold brooch glows on chest; F4 coat hems flutter 1px; F5 masks swap vertical height; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 fluid stride right; F2 dual red/blue masks glide smoothly beside shoulders; F3 opposite step, ivory coat flows; F4 gold trim gleams; F5 smooth stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 draws red & blue masks forward in front of hands; F2 both masks spin together flashing golden harmony; F3 pushes palms forward releasing dual wave; F4 radiant crimson-azure-gold burst shoots right; F5 glowing petals/sparks drift; F6 masks resume orbit.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Heart Sovereign` (ราชันย์แห่งจิตวิญญาณ)
- **Target Save Path:** `public/sprites/heroes/empathmage_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#1A1526), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Emotion Mage — Rank III "Heart Sovereign" (ราชันย์แห่งจิตวิญญาณ).
VISUAL DESIGN: Transcendent gilded ivory-white ceremonial vestment with ornate gold mantle, delicate porcelain halo-crown, and a luminous tri-color emotional aura ring (wrath crimson / serenity azure / warm gold) glowing behind the back.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 serene transcendent stance, tri-color aura ring rotates behind back; F2 crimson/azure/gold segments cycle 1 step; F3 gilded robe hems float gently; F4 bright golden heartlight pulses at chest; F5 gentle hover bob; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 graceful floating stride right; F2 tri-color halo trails tiny red, blue, and gold motes; F3 opposite step, gilded ivory mantle flows; F4 ring sparkles; F5 smooth glide; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 spreads arms open as tri-color aura ring expands behind back; F2 crimson, azure, and gold beams converge at palms; F3 releases radiant catharsis wave forward; F4 blinding tri-color harmony nova erupts right; F5 healing golden sparkles rain; F6 aura ring settles calmly.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `empathmage_pulse_feeling.png` — Pulse of Feeling (ชีพจรแห่งอารมณ์)
- **Target Save Path:** `public/sprites/vfx/empathmage_pulse_feeling.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Pulse of Feeling (ชีพจรแห่งอารมณ์) — Crisp tri-tone crimson, azure, and gold heartwave shock ripple.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 warm golden core dot ignites at center; F2 inner crimson heartwave ring expands; F3 outer azure ripple follows cleanly behind; F4 peak radiant tri-color shockwave pulse with white-gold sparkles; F5 dual rings widen gracefully; F6 colorful crescent wisps break apart; F7 tiny red, blue, and gold dots drift; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `empathmage_emotional_shift.png` — Emotional Shift (แปรผันอารมณ์)
- **Target Save Path:** `public/sprites/vfx/empathmage_emotional_shift.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Emotional Shift (แปรผันอารมณ์) — Orbiting red wrath & blue serenity porcelain masks colliding in a golden burst.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 red mask enters top-left and blue mask enters bottom-right; F2 masks spiral rapidly around center leaving crimson & azure trails; F3 masks converge into a bright warm-gold flash; F4 peak harmonic burst radiating 6 alternating red/blue/gold rays; F5 luminous golden ring expands; F6 mask silhouettes dissolve into shining pixels; F7 tri-color sparkles twinkle; F8 vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `empathmage_catharsis.png` — Catharsis (ปลดปล่อยจิตวิญญาณ)
- **Target Save Path:** `public/sprites/vfx/empathmage_catharsis.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Catharsis (ปลดปล่อยจิตวิญญาณ) — Radiant crimson-azure-gold transcendent harmony nova.
PALETTE: Ivory White Base (#F8FAFC), Warm Pearl Shade (#CBD5E1), Deep Plum Shadow (#332940), Wrath Crimson (#EF4444), Serenity Azure (#3B82F6), Warm Gold (#F59E0B), Gold Highlight (#FEF08A), Outline Dark (#1A1526).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 3 colored orbs (red, blue, gold) orbit tight at center; F2 orbs merge into a blazing ivory-white star; F3 monumental tri-color lotus/starburst expands outward; F4 peak dazzling red-blue-gold nova filling frame with crisp pixel rays; F5 golden healing ring pulses softly over nova; F6 colorful arcs fragment into floating light petals; F7 gentle warm sparkles drift upward; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

