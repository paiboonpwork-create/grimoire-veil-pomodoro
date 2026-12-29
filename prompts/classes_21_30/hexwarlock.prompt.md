# Class #27: `hexwarlock` — Hex Warlock (จอมเวทย์คำสาป)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Cursed plum purple, charcoal black, eerie neon magenta):**
- **Charcoal Black**: `#120E16`
- **Cursed Plum Dark**: `#2E1038`
- **Plum Robe Base**: `#581C87`
- **Eerie Magenta**: `#D946EF`
- **Magenta Core**: `#F5D0FE`
- **Bone Ivory**: `#E7E5E4`
- **Chain Iron**: `#64748B`
- **Outline Dark**: `#09060D`

---

## 1. Rank I Hero Sprite Sheet — `Hexer` (ผู้สาปแช่ง)
- **Target Save Path:** `public/sprites/heroes/hexwarlock_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#09060D), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Hex Warlock — Rank I "Hexer" (ผู้สาปแช่ง).
VISUAL DESIGN: Tattered dark-plum hooded cloak over charcoal tunic, holding a dangling paper/bone talisman charm glowing eerie magenta.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 shadowy stance, talisman charm dangles from right hand; F2 charm sways 1px right with magenta glow; F3 tattered cloak hem ripples; F4 eerie violet glint under hood; F5 charm sways 1px left; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 creeping stride right; F2 tattered cloak trails 2px left; F3 talisman charm bobs cleanly; F4 opposite foot step; F5 magenta spark flickers; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 holds dangling talisman forward; F2 eerie magenta curse sigil flashes around charm; F3 snaps hand forward cursing target; F4 dark plum-magenta hex wave fires right; F5 purple sparks linger; F6 lowers hand to neutral.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Hex Warlock` (วอร์ล็อกคำสาป)
- **Target Save Path:** `public/sprites/heroes/hexwarlock_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#09060D), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Hex Warlock — Rank II "Hex Warlock" (วอร์ล็อกคำสาป).
VISUAL DESIGN: Dark-plum horned warlock hood with charcoal shoulders, wielding a bone skull-topped staff wrapped in glowing violet-magenta curse chains.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 menacing stance gripping skull staff; F2 curse chains around staff glow magenta; F3 skull eyes flicker bright pink; F4 cloak hems drift 1px; F5 chains settle; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 ominous stride right, skull staff carried forward; F2 glowing purple chains sway smoothly; F3 opposite step, horned hood steady; F4 magenta ember trails; F5 rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 plants skull staff firmly as chains rattle and glow; F2 skull jaw/eyes blaze eerie magenta; F3 thrusts staff tip forward launching spectral chains; F4 violet-magenta hex burst erupts right; F5 dark runes flicker; F6 returns to poised stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Abyss Binder` (ผู้พันธนาการขุมนรก)
- **Target Save Path:** `public/sprites/heroes/hexwarlock_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#09060D), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Hex Warlock — Rank III "Abyss Binder" (ผู้พันธนาการขุมนรก).
VISUAL DESIGN: Grand gothic warlock robes in charcoal black and cursed plum with bone-silver filigree, horned crown-hood, levitating halo of glowing magenta curse-chains and an eerie abyssal eye sigil floating behind the back.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 imposing dark-monarch stance, abyssal eye sigil & chain halo hover behind back; F2 abyssal eye blinks/pulses magenta; F3 chain links orbit 1 step; F4 gothic robe hem billows; F5 violet aura shimmers; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 commanding gliding stride right; F2 chain halo & abyssal eye float smoothly behind shoulders; F3 opposite stride, skull staff gleams; F4 magenta wisps trail; F5 smooth glide; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 abyssal eye behind back opens wide blazing white-magenta; F2 levitating curse chains uncoil forward; F3 warlock sweeps staff unleashing curse detonation; F4 huge magenta-black rune blast erupts right; F5 dark embers whirl; F6 chains recoil into halo.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `hexwarlock_minor_hex.png` — Minor Hex (คำสาปเบื้องต้น)
- **Target Save Path:** `public/sprites/vfx/hexwarlock_minor_hex.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Minor Hex (คำสาปเบื้องต้น) — Eerie violet-magenta geometric curse sigil strike snapping onto target.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 glowing magenta dot ignites at center; F2 triangular cursed plum rune expands rapidly; F3 outer circular hex ring snaps around triangle; F4 peak blazing magenta-white curse strike flash; F5 dark plum smoke wisps curl off sigil; F6 rune fractures into 3 glowing shards; F7 magenta sparks drift downward; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `hexwarlock_curse_frailty.png` — Curse of Frailty (คำสาปอ่อนแรง)
- **Target Save Path:** `public/sprites/vfx/hexwarlock_curse_frailty.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Curse of Frailty (คำสาปอ่อนแรง) — Binding glowing purple-magenta spectral chains criss-crossing and locking tight.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 two glowing purple chain links shoot from opposite corners; F2 chains cross in an X across center; F3 second pair of chains wraps horizontally; F4 peak lock-down flash with bright magenta padlock/rune at center; F5 chains constrict 2px inward pulsing dark plum; F6 spectral links crackle with pink sparks; F7 chains shatter into violet pixels; F8 fade out cleanly.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `hexwarlock_hex_detonation.png` — Hex Detonation (ระเบิดคำสาป)
- **Target Save Path:** `public/sprites/vfx/hexwarlock_hex_detonation.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Hex Detonation (ระเบิดคำสาป) — Shattering magenta-and-black abyssal rune explosion with chain fragments.
PALETTE: Charcoal Black (#120E16), Cursed Plum Dark (#2E1038), Plum Robe Base (#581C87), Eerie Magenta (#D946EF), Magenta Core (#F5D0FE), Bone Ivory (#E7E5E4), Chain Iron (#64748B), Outline Dark (#09060D).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 dense black-plum orb encircled by 4 glowing magenta hex glyphs; F2 glyphs collapse inward toward core; F3 blinding white-magenta detonation blast; F4 peak jagged black-and-magenta explosion ring with flying rune shards; F5 eerie purple shockwave expands to frame edge; F6 broken chain links & runes scatter; F7 dark smoke & pink sparks fade; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

