# Class #25: `plaguemage` — Plague Mage (จอมเวทย์โรคระบาด)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Dark moss green, tarnished brass, toxic neon emerald):**
- **Charcoal Moss Dark**: `#111A14`
- **Dark Moss Coat**: `#1E3A2A`
- **Moss Highlight**: `#2F5940`
- **Tarnished Brass**: `#B48A3E`
- **Brass Highlight**: `#E5C67B`
- **Toxic Emerald**: `#22C55E`
- **Venom Core**: `#BBF7D0`
- **Outline Dark**: `#090F0B`

---

## 1. Rank I Hero Sprite Sheet — `Miasma Herbalist` (หมอพิษหมอกดำ)
- **Target Save Path:** `public/sprites/heroes/plaguemage_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#090F0B), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Plague Mage — Rank I "Miasma Herbalist" (หมอพิษหมอกดำ).
VISUAL DESIGN: Dark moss-green apothecary coat with tarnished brass potion belt, hooded collar, carrying a swinging brass smoke lantern leaking wisps of toxic emerald mist.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 hunched scholar-herbalist stance holding brass lantern; F2 lantern sways 1px right; F3 2px emerald mist wisp curls upward; F4 coat hem shifts gently; F5 lantern sways 1px left; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 steady stride right, brass lantern swings gently ahead; F2 emerald smoke trails 2px left; F3 opposite step, potion belt glints brass; F4 coat billows slightly; F5 mid-stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 swings brass lantern back gathering green mist; F2 toxic emerald glow intensifies inside lantern glass; F3 hurls a puff/vial of venom forward; F4 bright green miasma cloud bursts from lantern; F5 toxic droplets sparkle; F6 lowers lantern to neutral.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Plague Doctor` (แพทย์กาฬโรคเวท)
- **Target Save Path:** `public/sprites/heroes/plaguemage_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#090F0B), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Plague Mage — Rank II "Plague Doctor" (แพทย์กาฬโรคเวท).
VISUAL DESIGN: Iconic silver-brass bird-beak plague mask with glowing emerald lenses, wide-brimmed dark leather hat, dark moss trenchcoat, wielding a tall tarnished-brass toxic censer staff.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 eerie composed stance, beak mask faces right, censer staff upright; F2 hanging brass censer swings 1px; F3 emerald lenses glint bright; F4 toxic smoke curls from censer; F5 calm breath; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 stalking stride right, wide brimmed hat steady; F2 censer swings rhythmically trailing green wisps; F3 opposite foot step, coat hem sweeps; F4 brass studs glint; F5 mid-stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises censer staff forward aiming beak mask at target; F2 censer vents bright toxic emerald gas; F3 sweeps staff in wide arc; F4 dense swirling green miasma erupts right; F5 bubbling venom sparks pop; F6 staff plants back to ready pose.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Pestilence Sovereign` (ราชันย์โรคระบาด)
- **Target Save Path:** `public/sprites/heroes/plaguemage_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#090F0B), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Plague Mage — Rank III "Pestilence Sovereign" (ราชันย์โรคระบาด).
VISUAL DESIGN: Grand dark raven-feather mantle over ornate brass-trimmed plague regalia, crowned silver-brass bird-beak mask with blazing emerald eyes, swirling venomous emerald spore aura rising around shoulders.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because sprite palette contains green!) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 imposing sovereign stance, raven feathers rustle subtly; F2 emerald eye-glow flares; F3 venomous aura ring swirls behind shoulders; F4 censer staff pulses neon emerald; F5 spores drift upward 1px; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 ominous gliding stride right; F2 raven-feather mantle billows 2px left; F3 opposite step, glowing emerald spores trail behind; F4 brass staff gleams; F5 smooth stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 spreads arms wide as raven feathers flare; F2 blazing emerald spore halo intensifies around mask; F3 thrusts censer staff forward unleashing pandemic wave; F4 explosive toxic-green spore shockwave blasts right; F5 glowing venom bubbles rise; F6 settles back to sovereign stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `plaguemage_toxic_vial.png` — Toxic Vial (ขวดพิษมรณะ)
- **Target Save Path:** `public/sprites/vfx/plaguemage_toxic_vial.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Toxic Vial (ขวดพิษมรณะ) — Shattering glass-and-brass green potion vial bursting into bubbling toxic emerald splash.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!) background:
F1 spinning green glass vial arcs into center; F2 vial shatters with crisp white-glass shards; F3 bright toxic emerald liquid splashes outward in crown shape; F4 peak bubbling venom puddle & flying green droplets; F5 pale lime-white fumes rise from splash; F6 toxic bubbles pop along edges; F7 green mist wisps curl upward; F8 lingering droplets vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `plaguemage_blight_miasma.png` — Blight Miasma (หมอกพิษกัดกร่อน)
- **Target Save Path:** `public/sprites/vfx/plaguemage_blight_miasma.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Blight Miasma (หมอกพิษกัดกร่อน) — Creeping dark moss-and-emerald toxic fog forming a brief stylized pixel skull silhouette.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!) background:
F1 low dark-green fog creeps along bottom; F2 billowing emerald clouds surge upward; F3 swirling gas coalesces into a crisp glowing toxic skull silhouette; F4 peak blazing lime-green skull eyes & expanding poison ring; F5 skull dissolves into spiraling venom wisps; F6 dense spore dots scatter outward; F7 fading dark-moss clouds thin out; F8 final emerald pixels disappear.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `plaguemage_pandemic_burst.png` — Pandemic Burst (ปะทุโรคระบาด)
- **Target Save Path:** `public/sprites/vfx/plaguemage_pandemic_burst.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Pandemic Burst (ปะทุโรคระบาด) — Massive virulent emerald spore & bio-alchemy chain explosion.
PALETTE: Charcoal Moss Dark (#111A14), Dark Moss Coat (#1E3A2A), Moss Highlight (#2F5940), Tarnished Brass (#B48A3E), Brass Highlight (#E5C67B), Toxic Emerald (#22C55E), Venom Core (#BBF7D0), Outline Dark (#090F0B).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #FF00FF (solid flat neon magenta — REQUIRED because VFX palette is toxic emerald green!) background:
F1 pulsing neon-green spore core condenses at center; F2 glowing brass-green bio-ring expands; F3 explosive radial burst of virulent emerald spores & bubbles; F4 peak blinding lime-white core detonation with dark-moss shockwave; F5 secondary spore clusters pop around perimeter; F6 swirling toxic rings dissipate; F7 floating glowing spores drift up; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

