# Class #30: `apocalypse` — Apocalypse Sage (Hidden Class) (จอมเวทย์วันสิ้นโลก (อาชีพลับ))

> **HIDDEN ENDGAME CLASS:** Unlocked after clearing Chapter X (`THE COSMIC THRONE`). Give R3 an unmistakably boss-tier silhouette while staying strictly within the `48×48` cell bounds.

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Pitch black, molten antique gold, eclipse crimson):**
- **Pitch Void Black**: `#09080D`
- **Charcoal Robe**: `#181520`
- **Eclipse Crimson**: `#DC2626`
- **Crimson Dark**: `#7F1D1D`
- **Molten Gold**: `#F59E0B`
- **Solar Core White**: `#FEF9C3`
- **Ash Gray**: `#52525B`
- **Outline Dark**: `#050408`

---

## 1. Rank I Hero Sprite Sheet — `Omen Seer` (ผู้เห็นลางร้าย)
- **Target Save Path:** `public/sprites/heroes/apocalypse_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#050408), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Apocalypse Sage (Hidden Class) — Rank I "Omen Seer" (ผู้เห็นลางร้าย).
VISUAL DESIGN: Dark hooded prophet robe in pitch black with thin molten-gold trim, glowing crimson eyes beneath hood, holding a floating glowing crimson-and-gold hourglass.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 foreboding prophet stance, crimson hourglass hovers at right hand; F2 glowing red sand falls 1px inside hourglass; F3 black robe hem sways; F4 molten-gold trim glints; F5 hourglass bobs -1px; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 solemn gliding stride right; F2 hooded robe trails 2px left; F3 crimson hourglass glides steadily ahead; F4 opposite step; F5 red ember trails 1px; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises crimson hourglass tilting it toward target; F2 dark-red omen rings condense around glass; F3 snaps hand forward unleashing omen bolt; F4 crimson-black comet streaks right; F5 molten gold sparks fly; F6 hourglass settles back to hand.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Doomsday Prophet` (ผู้พยากรณ์วันสิ้นโลก)
- **Target Save Path:** `public/sprites/heroes/apocalypse_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#050408), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Apocalypse Sage (Hidden Class) — Rank II "Doomsday Prophet" (ผู้พยากรณ์วันสิ้นโลก).
VISUAL DESIGN: Pitch-black prophet mantle with ornate molten-gold runes, wielding a tall eclipse-topped staff (black sun ringed in crimson-gold), with 3 floating cracked dark stone tablets orbiting around the waist.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 ominous stance gripping eclipse staff, 3 cracked stone tablets orbit waist; F2 molten-gold cracks on tablets pulse; F3 eclipse ring atop staff flares crimson; F4 tablets rotate 1 step; F5 cloak sways; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 commanding stride right; F2 cracked stone tablets orbit smoothly around waist; F3 eclipse staff leads with blazing crimson rim; F4 opposite step; F5 golden ash motes trail; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 plants eclipse staff down as stone tablets rise and glow red-gold; F2 eclipse orb atop staff blazes solar-crimson; F3 thrusts staff forward breaking a seal; F4 shattering golden-red apocalyptic wave erupts right; F5 molten embers scatter; F6 tablets lower back to waist orbit.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Apocalypse Sage` (มหาปราชญ์วันสิ้นโลก)
- **Target Save Path:** `public/sprites/heroes/apocalypse_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#050408), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Apocalypse Sage (Hidden Class) — Rank III "Apocalypse Sage" (มหาปราชญ์วันสิ้นโลก).
VISUAL DESIGN: Boss-tier sovereign prophet silhouette in pitch-black ceremonial armor-robes streaked with molten gold veins, towering eclipse staff, blazing solar-eclipse corona ring (black sun with molten-gold & crimson rim) floating behind the head, and floating dark embers.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 transcendent boss-tier levitating stance, blazing solar-eclipse ring hovers behind head; F2 molten-gold corona flickers around black sun; F3 dark crimson embers drift upward 1px; F4 gold robe veins pulse; F5 subtle hover bob; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 majestic levitating glide right; F2 solar-eclipse ring trails blazing crimson-gold embers; F3 pitch-black cape billows dramatically; F4 molten trim gleams; F5 smooth glide; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 levitates higher as solar-eclipse ring behind head expands blazing bright; F2 raises eclipse staff calling down calamity; F3 sweeps staff downward in cataclysmic decree; F4 colossal crimson-gold-black eclipse impact blasts right; F5 molten embers rain across frame; F6 settles majestically to sovereign stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `apocalypse_omen_bolt.png` — Omen Bolt (ศรลางร้าย)
- **Target Save Path:** `public/sprites/vfx/apocalypse_omen_bolt.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Omen Bolt (ศรลางร้าย) — Blazing crimson-black comet with molten-gold core streak.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 dark crimson spark condenses on left; F2 pitch-black comet head with blazing red-gold rim streaks right; F3 jagged molten-gold tail flames behind comet; F4 peak crimson-black impact detonation on right; F5 golden-white cross-flash at impact center; F6 dark ash & red sparks fly outward; F7 glowing embers drift up; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `apocalypse_seventh_seal.png` — Seventh Seal (ผนึกที่เจ็ด)
- **Target Save Path:** `public/sprites/vfx/apocalypse_seventh_seal.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Seventh Seal (ผนึกที่เจ็ด) — Shattering ornate golden-red apocalyptic magic seal breaking into blazing fragments.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 intricate circular golden-crimson apocalyptic seal appears; F2 7 glowing rune points ignite around rim; F3 jagged white-gold stress cracks split across the seal; F4 peak blinding crimson-gold shatter burst as seal breaks open; F5 blazing seal shards fly radially outward; F6 dark eclipse shockwave expands; F7 molten sparks & ash linger; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `apocalypse_final_calamity.png` — Final Calamity (มหาวินาศกาล)
- **Target Save Path:** `public/sprites/vfx/apocalypse_final_calamity.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Final Calamity (มหาวินาศกาล) — Cataclysmic black-sun solar eclipse meteor impact with molten-gold and crimson shockwaves.
PALETTE: Pitch Void Black (#09080D), Charcoal Robe (#181520), Eclipse Crimson (#DC2626), Crimson Dark (#7F1D1D), Molten Gold (#F59E0B), Solar Core White (#FEF9C3), Ash Gray (#52525B), Outline Dark (#050408).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 pitch-black eclipse orb with thin molten-gold corona descends from top; F2 blazing crimson meteor trail tears downward; F3 eclipse orb slams center compressing a bright white-gold ring; F4 peak cataclysmic eruption — black void core ringed by blazing gold and eclipse crimson flames; F5 towering fiery shockwave pillars & flying embers; F6 outer crimson ring fractures; F7 dark smoke & molten gold sparks rise; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

