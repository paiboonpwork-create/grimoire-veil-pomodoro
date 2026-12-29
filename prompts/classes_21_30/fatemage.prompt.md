# Class #24: `fatemage` — Fate Mage (จอมเวทย์ชะตากรรม)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Royal crimson, antique gold, midnight navy):**
- **Midnight Navy Dark**: `#0F172A`
- **Navy Coat Base**: `#1E2952`
- **Royal Crimson**: `#DC2626`
- **Crimson Shade**: `#991B1B`
- **Antique Gold**: `#F59E0B`
- **Gold Highlight**: `#FEF08A`
- **Card Ivory**: `#FFFBEB`
- **Outline Dark**: `#0A0C18`

---

## 1. Rank I Hero Sprite Sheet — `Card Reader` (ผู้เปิดไพ่ชะตา)
- **Target Save Path:** `public/sprites/heroes/fatemage_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0C18), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Fate Mage — Rank I "Card Reader" (ผู้เปิดไพ่ชะตา).
VISUAL DESIGN: Stylish wide-brimmed gambler mage hat in midnight navy with gold band, jaunty royal crimson capelet, holding a single glowing gold-edged tarot card between fingers.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 cocky stylish stance tilting hat brim slightly; F2 single glowing tarot card flips 1px in hand; F3 crimson capelet sways; F4 gold card rim sparkles; F5 calm breath; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 jaunty stride right, capelet bounces; F2 tarot card held ready; F3 opposite step, hat feather/ribbon trails; F4 gold trim catches light; F5 mid-stride; F6 clean loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 tips hat slightly and draws card back; F2 card ignites with bright golden glow; F3 flicks wrist sharply forward; F4 golden arc streaks from hand releasing card; F5 star sparkle flashes; F6 returns to stylish ready stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Fate Weaver` (ผู้ทอเส้นชะตา)
- **Target Save Path:** `public/sprites/heroes/fatemage_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0C18), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Fate Mage — Rank II "Fate Weaver" (ผู้ทอเส้นชะตา).
VISUAL DESIGN: Gold-embroidered crimson-and-navy fortune cloak, sleek hat with golden crescent pin, an orbiting arc of 3 glowing tarot cards and 2 golden dice floating beside body.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 poised fortune-teller stance, arc of 3 cards & dice hover; F2 cards shift smoothly along arc; F3 golden dice tumble 1 step; F4 crimson cloak hems flutter; F5 gold glint crosses cards; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 smooth confident stride right; F2 orbiting tarot cards stream behind shoulder; F3 opposite foot step, golden dice bob; F4 cloak trim shines; F5 rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 fans all 3 tarot cards wide in front of chest; F2 golden dice spin rapidly flashing bright yellow; F3 snaps fingers launching cards and dice forward; F4 blazing gold-crimson luck burst erupts; F5 star sparkles shower; F6 cards reform arc.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Destiny Arbiter` (ตุลาการโชคชะตา)
- **Target Save Path:** `public/sprites/heroes/fatemage_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0A0C18), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Fate Mage — Rank III "Destiny Arbiter" (ตุลาการโชคชะตา).
VISUAL DESIGN: Regal royal-crimson and midnight-navy oracle attire with intricate antique-gold trim, crowned hat/circlet, and a grand spinning golden Wheel of Fortune halo behind the back.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 majestic oracle stance, golden Wheel of Fortune halo turns behind back; F2 wheel spokes rotate 1 step; F3 crimson-gold mantle billows; F4 golden star glints at wheel rim; F5 subtle hover pulse; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 regal gliding stride right; F2 Wheel of Fortune rotates steadily behind shoulders; F3 opposite step, gold embroidery gleams; F4 floating tarot card glints at hand; F5 smooth stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises both hands as Wheel of Fortune spins rapidly behind back; F2 radiant gold-crimson spokes lock into jackpot alignment; F3 thrusts hand forward decreeing fate; F4 blinding golden fortune blast erupts right; F5 golden sparkles rain down; F6 wheel slows to steady orbit.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `fatemage_tarot_flick.png` — Tarot Flick (สะบัดไพ่ทาโรต์)
- **Target Save Path:** `public/sprites/vfx/fatemage_tarot_flick.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Tarot Flick (สะบัดไพ่ทาโรต์) — Fan of 3–4 glowing ivory-and-gold tarot cards slicing forward with crimson trails.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 single golden spark flashes left; F2 3 tarot cards fan out diagonally flying right; F3 cards spin rapidly with bright crimson-gold motion arcs; F4 peak fan impact as all cards strike in a radiant gold cross-flash; F5 crimson and gold 4-point stars pop; F6 cards dissolve into glowing paper embers; F7 golden sparks drift; F8 pixels vanish cleanly.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `fatemage_loaded_dice.png` — Loaded Dice (ลูกเต๋านำโชค)
- **Target Save Path:** `public/sprites/vfx/fatemage_loaded_dice.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Loaded Dice (ลูกเต๋านำโชค) — Tumbling pair of gleaming golden crit dice bursting with lucky starlight.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 two golden 3D pixel dice enter tumbling from left; F2 dice spin mid-air with bright yellow trails; F3 dice collide at center with crisp impact ring; F4 peak jackpot double-six gleam with bold white-gold starburst; F5 crimson-gold shock ring expands; F6 lucky 4-point stars radiate outward; F7 dice fade into sparkling gold dust; F8 final glints disappear.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `fatemage_rewrite_fate.png` — Rewrite Fate (ลิขิตชะตาใหม่)
- **Target Save Path:** `public/sprites/vfx/fatemage_rewrite_fate.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Rewrite Fate (ลิขิตชะตาใหม่) — Radiant golden Wheel of Fortune mandala blast with royal crimson rays.
PALETTE: Midnight Navy Dark (#0F172A), Navy Coat Base (#1E2952), Royal Crimson (#DC2626), Crimson Shade (#991B1B), Antique Gold (#F59E0B), Gold Highlight (#FEF08A), Card Ivory (#FFFBEB), Outline Dark (#0A0C18).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 concentric golden wheel rim materializes at center; F2 8 ornate spokes lock in spinning clockwise; F3 crimson aura flares behind wheel; F4 peak monumental golden-white jackpot detonation radiating beams; F5 tarot silhouettes & stars burst along perimeter; F6 wheel rim fractures into bright gold arcs; F7 warm crimson-gold sparkles rain down; F8 lingering motes vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

