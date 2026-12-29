# Class #22: `gravimancer` — Gravity Mage (จอมเวทย์แรงโน้มถ่วง)

## Pipeline Specification (Verified Against Existing `grimoire-veil-pomodoro` Assets)
- **Hero Sheets (`6×3` grid, 18 frames):** `288×144` px (`48×48` per frame), Row 0 = `idle`, Row 1 = `walk`, Row 2 = `cast`, facing **RIGHT**, feet bottom-center aligned.
- **Spell VFX Strips (`8×1` strip, 8 frames):** `512×64` px (`64×64` per frame), centered impact anchor.
- **Color Budget & Alpha:** Indexed PNG, max 32–48 colors, binary alpha (`0` or `255`), crisp 1px dark outlines, zero blurry edges.
- **Color Palette (Deep cosmic indigo, slate silver, glowing ultraviolet):**
- **Deep Indigo Dark**: `#141033`
- **Cosmic Indigo Base**: `#292066`
- **Slate Silver**: `#94A3B8`
- **Silver Highlight**: `#E2E8F0`
- **Ultraviolet Glow**: `#8B5CF6`
- **Violet Core**: `#C4B5FD`
- **Void Black**: `#090714`
- **Outline Dark**: `#0B081C`

---

## 1. Rank I Hero Sprite Sheet — `Weight Adept` (ผู้คุมแรงดึงดูด)
- **Target Save Path:** `public/sprites/heroes/gravimancer_r1.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0B081C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Gravity Mage — Rank I "Weight Adept" (ผู้คุมแรงดึงดูด).
VISUAL DESIGN: Hooded deep-indigo robe with slate-silver belt trim, mysterious shadowed face with glowing violet eyes, a heavy hovering dark stone sphere orbiting right palm.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 grounded stance, hovering stone sphere floats by right hand; F2 sphere bobs +1px up with violet rim; F3 hood and cloak settle 1px; F4 sphere rotates showing silver rune crack; F5 sphere dips -1px; F6 return to neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 heavy deliberate step right; F2 cloak trails 2px left while sphere hovers steadily ahead; F3 opposite foot plants firmly; F4 silver trim catches light; F5 sphere pulses faint ultraviolet; F6 clean loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises palm holding hovering stone sphere higher; F2 ultraviolet rings compress tightly around sphere; F3 thrusts hand forward compressing gravity; F4 sphere flares bright violet-white; F5 downward gravity ripple pulses; F6 sphere returns calmly to palm.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 2. Rank II Hero Sprite Sheet — `Gravimancer` (จอมเวทย์แรงโน้มถ่วง)
- **Target Save Path:** `public/sprites/heroes/gravimancer_r2.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0B081C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Gravity Mage — Rank II "Gravimancer" (จอมเวทย์แรงโน้มถ่วง).
VISUAL DESIGN: Weighted cosmic-indigo mantle with layered slate-silver pauldrons, twin tilted silver gravity rings orbiting forearms, hovering ultraviolet-cracked orb.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 poised stance, twin silver forearm rings tilt gently; F2 rings rotate 1 step; F3 ultraviolet core glows between hands; F4 mantle sways 1px; F5 rings counter-rotate; F6 settle to neutral.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 confident stride right; F2 orbiting silver rings tilt forward with momentum; F3 opposite stride, indigo coat flows back; F4 rings shimmer; F5 mid-stride rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 draws both arms together aligning the twin silver rings; F2 ultraviolet gravity sphere intensifies between rings; F3 snaps arms apart releasing directional pull; F4 concentric violet-silver pressure rings erupt right; F5 energy stabilizes; F6 returns to poised stance.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 3. Rank III Hero Sprite Sheet — `Singularity Lord` (ราชันย์หลุมดำ)
- **Target Save Path:** `public/sprites/heroes/gravimancer_r3.png`
- **Final Processed Dimensions:** `288×144` px (`6 columns × 3 rows`, each frame `48×48` px, bottom-center foot anchor at `y = 45..46` per cell)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

### Ready-to-Execute Prompt
```text
32-bit Final Fantasy V Pixel Remaster style RPG character sprite sheet, crisp hand-pixeled chibi proportions (1:1.6 head-to-body ratio matching classic 32-bit JRPG mage heroes), 1px dark outlines (#0B081C), clean 3-tone pixel shading, hard pixel edges, zero anti-aliasing, zero blur, zero pillow shading, max 32-48 indexed colors.

CHARACTER: Gravity Mage — Rank III "Singularity Lord" (ราชันย์หลุมดำ).
VISUAL DESIGN: Royal cosmic-indigo longcoat with silver star-lattice filigree, glowing ultraviolet inner lining, and a miniature glowing violet-black singularity crown floating directly behind the head.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).
FACING: Side-view 3/4 facing RIGHT in every single frame. Consistent head-to-body ratio and foot baseline (feet planted 2px above bottom edge of each cell).

STRICT SPRITE SHEET LAYOUT: Exact 6 columns × 3 rows uniform grid (18 frames total, evenly spaced with zero overlap between cells) on a 100% solid flat #00FF00 (solid flat neon green) background:
- Row 1 (Frames 1-6 — IDLE loop): F1 sovereign stance slightly hovering 1px off ground, singularity crown orbits behind head; F2 accretion ring spins 1 step; F3 coat hems billow subtly; F4 violet-white corona glints; F5 slow bob down 1px; F6 loop.
- Row 2 (Frames 7-12 — WALK RIGHT loop): F1 regal gliding stride right; F2 singularity crown trails faint ultraviolet dust; F3 opposite step, silver coat lapels gleam; F4 accretion ring tilts forward; F5 smooth glide rebound; F6 loop.
- Row 3 (Frames 13-18 — SPELL CAST animation): F1 raises one hand skyward as singularity crown expands behind head; F2 intense violet-black lensing aura surrounds hero; F3 sweeps arm downward commanding collapse; F4 blinding violet-white accretion burst fires right; F5 gravity shockwave lingers; F6 singularity contracts neatly behind head.

NEGATIVE CONSTRAINTS: No grid lines, no cell borders, no text, no labels, no numbers, no ground shadow, no gradients on background, no semi-transparent glow halo or color fringe against the chroma-key background, no cropped hats/weapons/wings at cell edges, no extra limbs or inconsistent character proportions across frames.
```

---

## 4. Spell VFX Strips (3 Strips × 8 Frames = 24 VFX Frames)

### 4.1 `gravimancer_crush.png` — Crush (บดขยี้แรงดึงดูด)
- **Target Save Path:** `public/sprites/vfx/gravimancer_crush.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Crush (บดขยี้แรงดึงดูด) — Downward compressing ultraviolet-purple gravity pressure rings slamming onto the floor.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 wide violet ring forms near top of frame; F2 second ring spawns beneath as both press downward; F3 rings accelerate downward leaving vertical violet speed lines; F4 peak slam compressing rings flat at bottom with silver shock sparks; F5 intense ultraviolet ground ripple widens; F6 rings recoil slightly and crack; F7 fading purple dust arcs; F8 pixels vanish cleanly.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.2 `gravimancer_demi.png` — Demi (เดมิแรงโน้มถ่วง)
- **Target Save Path:** `public/sprites/vfx/gravimancer_demi.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Demi (เดมิแรงโน้มถ่วง) — Imploding pitch-black and ultraviolet gravity sphere pulling inward with crisp lensing rings.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 outer dashed violet circle appears; F2 inward streaks pull rapidly toward center; F3 dense black sphere with bright lavender rim forms; F4 sphere swells with orbiting silver-violet ring; F5 sudden implosion flash (white-violet core); F6 tight dark singularity pulses; F7 thin outer ring collapses inward; F8 final violet spark disappears.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```
### 4.3 `gravimancer_black_hole.png` — Black Hole (หลุมดำเอกฐาน)
- **Target Save Path:** `public/sprites/vfx/gravimancer_black_hole.png`
- **Final Processed Dimensions:** `512×64` px (`8 columns × 1 row`, each frame `64×64` px, centered impact anchor)
- **Chroma-Key Generation Background:** `#00FF00 (solid flat neon green)`

```text
32-bit Final Fantasy V Pixel Remaster style RPG spell VFX sprite strip, crisp hand-pixeled 3-tone shading, bold readable silhouette, 1px dark contrast outline where needed, hard pixel edges, zero blur, zero soft alpha feathering, max 32 indexed colors.

SPELL EFFECT: Black Hole (หลุมดำเอกฐาน) — Swirling cosmic black-hole accretion vortex with bright ultraviolet and silver spiral arms.
PALETTE: Deep Indigo Dark (#141033), Cosmic Indigo Base (#292066), Slate Silver (#94A3B8), Silver Highlight (#E2E8F0), Ultraviolet Glow (#8B5CF6), Violet Core (#C4B5FD), Void Black (#090714), Outline Dark (#0B081C).

STRICT STRIP LAYOUT: Exact 8 columns × 1 row horizontal strip (8 evenly spaced 64×64 square frames, left-to-right animation sequence, centered in each cell) on a 100% solid flat #00FF00 (solid flat neon green) background:
F1 pinpoint void tear opens at center; F2 spiral ultraviolet arms begin spinning clockwise; F3 pitch-black event horizon expands with glowing lavender halo; F4 full swirling accretion disk tilts diagonally across frame; F5 peak luminous white-violet flare at event horizon rim; F6 intense inward vortex streaks crush center; F7 vortex contracts rapidly into dense core; F8 final pinpoint snap vanishes.

NEGATIVE CONSTRAINTS: No grid lines, no boxes, no text, no numbers, no character sprites, no semi-transparent glow fringe or soft airbrush haze against the chroma-key background, no clipped shapes crossing cell boundaries.
```

