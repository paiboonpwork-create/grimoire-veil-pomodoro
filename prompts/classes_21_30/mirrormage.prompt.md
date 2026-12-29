# Class #23: `mirrormage` — Mirror Mage (จอมเวทย์กระจก)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Polished silver, ice-cyan, iridescent prism white):**
- **Deep Slate Blue**: `#1E293B`
- **Polished Silver**: `#CBD5E1`
- **Mirror White**: `#F8FAFC`
- **Ice Cyan**: `#38BDF8`
- **Cyan Highlight**: `#BAE6FD`
- **Prism Pink Accent**: `#F472B6`
- **Prism Gold Accent**: `#FDE047`
- **Outline Dark**: `#0F172A`

---

## 1. Rank I Hero Sprite Sheet — `Glass Seer` (ผู้ส่องกระจกเวท)
- **Target Save Path:** `public/sprites/heroes/mirrormage_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0F172A), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Mirror Mage — Rank I "Glass Seer" (ผู้ส่องกระจกเวท).
VISUAL DESIGN: Pale silver-blue geometric tunic with crisp white trim, neat silver hair, holding an ornate handheld oval silver mirror angled forward.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 elegant stance holding ornate silver mirror; F2 mirror surface glints ice-cyan; F3 tunic hem shifts 1px; F4 diagonal white sheen crosses mirror; F5 gentle breath down 1px; F6 return to neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 light step right, mirror held steady at chest; F2 cloak flows 1px left; F3 opposite stride; F4 ice-cyan glint on mirror rim; F5 mid-stride rebound; F6 clean loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 tilts handheld mirror toward enemy; F2 bright ice-cyan light condenses in glass; F3 thrusts mirror forward; F4 refracted cyan-white beam flares off mirror face; F5 prism sparkles linger; F6 lowers mirror cleanly.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Mirror Mage` (จอมเวทย์กระจก)
- **Target Save Path:** `public/sprites/heroes/mirrormage_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0F172A), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Mirror Mage — Rank II "Mirror Mage" (จอมเวทย์กระจก).
VISUAL DESIGN: Sleek silver-and-cyan layered coat with faceted crystal shoulder guards, 3 floating hexagonal mirror shards orbiting cleanly around the body.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 poised stance, 3 floating mirror shards hover in triangle; F2 shards orbit 1 step; F3 crystal shoulders glint white; F4 faint prism pink/cyan reflection flashes on shard; F5 shards drift gently; F6 neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 agile stride right; F2 3 mirror shards trail smoothly in formation; F3 opposite foot forward, silver coat sways; F4 ice-cyan sparkle on leading shard; F5 rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 sweeps hands forward aligning all 3 mirror shards in front; F2 shards lock into a glowing triangular prism lens; F3 fires intense refracted light through shards; F4 dazzling cyan-white-pink flash erupts right; F5 shards spin outward; F6 resume orbit.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Prism Sovereign` (จักรพรรดิผลึกสะท้อน)
- **Target Save Path:** `public/sprites/heroes/mirrormage_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0F172A), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Mirror Mage — Rank III "Prism Sovereign" (จักรพรรดิผลึกสะท้อน).
VISUAL DESIGN: Luminous silver-white ceremonial robe with ice-cyan sash, crystal crown, and geometric stained-glass crystal mirror wings behind back reflecting subtle cyan/pink/gold rainbow highlights.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 radiant sovereign stance, geometric crystal wings spread cleanly; F2 prism sheen sweeps across wing facets; F3 ice-cyan core pulses on chest; F4 subtle rainbow pixel glint on wing tips; F5 calm breath; F6 loop.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 graceful gliding stride right; F2 crystal wings fold slightly back and shimmer; F3 opposite stride; F4 faceted cyan-white sparkles trail behind; F5 smooth glide; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 crystal wings flare wide reflecting full prism spectrum; F2 levitates 1px, raising both hands into diamond seal; F3 unleashes twin mirrored light waves forward; F4 blinding silver-cyan-gold prism flash; F5 shimmering mirror shards hover; F6 wings settle serenely.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `mirrormage_prism_bolt.png` — Prism Bolt (ศรผลึกสะท้อน)
- **Target Save Path:** `public/sprites/vfx/mirrormage_prism_bolt.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Prism Bolt (ศรผลึกสะท้อน) — Refracted ice-cyan and iridescent white crystal beam with diamond shards.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 sharp diamond crystal ignites left-center; F2 razor-thin ice-cyan beam shoots right; F3 beam widens with bright white core and subtle pink/gold prism edges; F4 peak crystal lance impact with 4 diamond shards bursting outward; F5 shimmering faceted star flash; F6 beam splits into parallel light streaks; F7 tiny prism triangles scatter; F8 final white glints fade.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `mirrormage_mirror_reflect.png` — Mirror Reflect (กระจกสะท้อนเวท)
- **Target Save Path:** `public/sprites/vfx/mirrormage_mirror_reflect.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Mirror Reflect (กระจกสะท้อนเวท) — Hexagonal crystalline glass barrier flash deflecting energy outward.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 central ice-cyan hexagon outlines appear; F2 3 interlocking crystal panes snap into a curved shield; F3 bright diagonal white mirror sheen sweeps across panes; F4 peak radiant cyan-silver deflection flash with outward bounce arrows/sparks; F5 prism rainbow edge glints on hexagons; F6 glass panes shimmer and separate; F7 crystalline fragments dissolve; F8 faint cyan motes vanish.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `mirrormage_grand_mimic.png` — Grand Mimic (มหามิมิกสะท้อนเวท)
- **Target Save Path:** `public/sprites/vfx/mirrormage_grand_mimic.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Grand Mimic (มหามิมิกสะท้อนเวท) — Prismatic twin-echo mirror wave duplicating an arcane burst in cyan, silver, and rainbow highlights.
PALETTE: Deep Slate Blue (#1E293B), Polished Silver (#CBD5E1), Mirror White (#F8FAFC), Ice Cyan (#38BDF8), Cyan Highlight (#BAE6FD), Prism Pink Accent (#F472B6), Prism Gold Accent (#FDE047), Outline Dark (#0F172A).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 vertical mirror frame cracks open at center; F2 first cyan-white crescent wave surges forward; F3 second mirrored echo wave blooms in iridescent pink-gold right behind it; F4 peak twin-echo shockwave crossing in geometric prism diamond; F5 brilliant white-cyan starburst at center; F6 shattered mirror-glass triangles spin outward; F7 shimmering prism rings fade; F8 lingering star glints disappear.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

