# Class #28: `shadowarch` — Shadow Architect (สถาปนิกเงา)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Matte obsidian, cool slate gray, pale silver edge-light):**
- **Matte Obsidian**: `#0F1117`
- **Obsidian Mid**: `#1E2430`
- **Cool Slate Gray**: `#475569`
- **Slate Highlight**: `#64748B`
- **Pale Silver Edge**: `#CBD5E1`
- **Edge-Light White**: `#F1F5F9`
- **Shadow Violet Hint**: `#4C1D95`
- **Outline Dark**: `#07080C`

---

## 1. Rank I Hero Sprite Sheet — `Shade Mason` (ช่างก่อเงา)
- **Target Save Path:** `public/sprites/heroes/shadowarch_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#07080C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Shadow Architect — Rank I "Shade Mason" (ช่างก่อเงา).
VISUAL DESIGN: Structured cool-slate dark tunic with sharp geometric lapel lines and pale silver edge-light, wielding a heavy geometric obsidian shadow mallet/compass staff.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 sturdy architectural stance, mallet-staff grounded; F2 pale silver edge-light glints along staff; F3 subtle chest breath 1px; F4 shadow dust wisps 1px at base; F5 calm settle; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 solid steady stride right, geometric tunic crisp; F2 mallet-staff swings forward; F3 opposite foot plants firmly; F4 silver trim catches light; F5 mid-stride; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 lifts obsidian mallet-staff overhead; F2 pale silver blueprint lines trace in front; F3 slams staff downward summoning shadow stone; F4 sharp obsidian-silver shockwave erupts right; F5 shadow dust settles; F6 returns to grounded stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Shadow Architect` (สถาปนิกเงา)
- **Target Save Path:** `public/sprites/heroes/shadowarch_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#07080C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Shadow Architect — Rank II "Shadow Architect" (สถาปนิกเงา).
VISUAL DESIGN: Sharp geometric matte-obsidian trenchcoat with crisp pale-silver edge-lighting, two floating angular obsidian monolith pillars hovering symmetrically behind shoulders.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 composed architect stance, 2 obsidian monolith pillars hover steadily; F2 pillars bob +1px with silver rim gleam; F3 trenchcoat lapels stay sharp; F4 faint blueprint glint between pillars; F5 pillars dip -1px; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 purposeful stride right; F2 floating monolith pillars glide smoothly in formation; F3 opposite foot step, dark coat trails cleanly; F4 pale silver edge-light flashes; F5 rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises hand as both obsidian monoliths tilt forward; F2 crisp silver geometric grid lines connect pillars; F3 snaps hand down commanding monoliths; F4 angular obsidian barrier/pillar burst erupts right; F5 silver dust sparkles; F6 pillars return to vertical hover.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Umbral Citadel` (ผู้สร้างป้อมปราการทมิฬ)
- **Target Save Path:** `public/sprites/heroes/shadowarch_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#07080C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Shadow Architect — Rank III "Umbral Citadel" (ผู้สร้างป้อมปราการทมิฬ).
VISUAL DESIGN: Imposing dark armored-mage silhouette in matte obsidian plates and slate cloak with luminous pale-silver edge-light, crowned visor/helm accents, and a miniature gothic shadow archway rising behind the back.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 towering fortress stance, miniature gothic shadow archway looms behind shoulders; F2 pale silver light traces gothic arch ribs; F3 subtle shadow mist drifts at base; F4 armor edge-light glints; F5 steady breath; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 heavy commanding stride right; F2 gothic archway glides eerily behind back; F3 opposite armored step; F4 slate cloak billows cleanly; F5 silver edge gleam; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 gothic shadow archway flares with pale-silver blueprint runes; F2 architect raises both arms commanding fortress geometry; F3 slams downward locking an obsidian cage; F4 jagged silver-rimmed shadow spires burst right; F5 dark rubble motes hover; F6 returns to imposing stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `shadowarch_shade_pillar.png` — Shade Pillar (เสาเงาพิทักษ์)
- **Target Save Path:** `public/sprites/vfx/shadowarch_shade_pillar.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Shade Pillar (เสาเงาพิทักษ์) — Rising angular matte-obsidian shadow obelisk erupting from the floor with pale silver edge-light.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 sharp horizontal silver blueprint crack glows at bottom; F2 angular obsidian tip punches upward; F3 tall faceted shadow obelisk erupts to full height; F4 peak silver edge-light flash along obelisk ridges with dark debris chips; F5 protective silver geometric ring pulses around base; F6 pillar cracks cleanly along geometric lines; F7 angular shadow blocks sink/dissolve; F8 silver dust vanishes.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `shadowarch_shadow_wall.png` — Shadow Wall (กำแพงเงาพิทักษ์)
- **Target Save Path:** `public/sprites/vfx/shadowarch_shadow_wall.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Shadow Wall (กำแพงเงาพิทักษ์) — Interlocking dark obsidian fortress wall barrier with crisp pale-silver glowing seams.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 3 vertical silver blueprint guide lines appear; F2 heavy obsidian slabs slam down interlocking seamlessly; F3 crisp silver mortar lines ignite across the dark battlement wall; F4 peak solid fortress shield flash with silver diamond crest at center; F5 dark shadow mist curls along top crenellations; F6 wall gleams steadily; F7 slabs retract cleanly downward; F8 silver sparks fade.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `shadowarch_obsidian_cage.png` — Obsidian Cage (กรงออบซิเดียน)
- **Target Save Path:** `public/sprites/vfx/shadowarch_obsidian_cage.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Obsidian Cage (กรงออบซิเดียน) — Jagged obsidian shadow spears erupting inward to impale and cage the target.
PALETTE: Matte Obsidian (#0F1117), Obsidian Mid (#1E2430), Cool Slate Gray (#475569), Slate Highlight (#64748B), Pale Silver Edge (#CBD5E1), Edge-Light White (#F1F5F9), Shadow Violet Hint (#4C1D95), Outline Dark (#07080C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 dark geometric polygon locks onto ground; F2 6 jagged obsidian spears erupt diagonally from bottom and sides; F3 spears crisscross forming a tight spiked shadow cage; F4 peak pale-silver impact flash slamming the cage shut; F5 heavy obsidian shadows darken cage bars; F6 silver tension cracks glow along spears; F7 spears shatter into sharp slate triangles; F8 clean vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

