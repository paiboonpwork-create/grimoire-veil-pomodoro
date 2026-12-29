# Classes 21–30 Production Prompt Index (`grimoire-veil-pomodoro`)

Master art-direction checklist for the **10-Class Mini Expansion** (30 Hero Sprite Sheets + 30 Spell VFX Strips = **60 PNG assets total**).

## Verified Project Asset Specs
| Asset Type | Directory | Final PNG Size | Grid / Cell | Facing & Anchor | Alpha & Palette |
|---|---|---|---|---|---|
| **Hero Sprite Sheets** | `public/sprites/heroes/{classId}_r{1\|2\|3}.png` | `288×144` px | `6×3` (`48×48`/frame) — R0 `idle`, R1 `walk`, R2 `cast` | Facing **RIGHT**, feet bottom-center (`y=45..46`) | Indexed ≤48 colors, binary alpha (0/255), 1px dark outline |
| **Spell VFX Strips** | `public/sprites/vfx/{classId}_{spell}.png` | `512×64` px | `8×1` (`64×64`/frame) — F1–2 charge, F3–6 impact, F7–8 fade | Centered (`32, 32`) | Indexed ≤32–48 colors, binary alpha (0/255), zero soft fringe |

> **Chroma-Key Rule:** Use solid flat **`#00FF00` neon green** for 9 classes, and solid flat **`#FF00FF` neon magenta** for **`plaguemage`** (whose dark moss / toxic emerald palette contains green).

## Master Production Checklist (10 Classes)

| # | Prompt File | Class | Rank I → II → III | Chroma Key | Hero Sheets (3) | Spell VFX Strips (3) | Status |
|---:|---|---|---|---|---|---|---|
| 21 | [`inkmage.prompt.md`](./inkmage.prompt.md) | Ink Mage (จอมเวทย์หมึก) | `Ink Scribe` → `Calligrapher` → `Grimoire Author` | `#00FF00` Green | `inkmage_r1..r3.png` | `inkmage_calligraphy_slash.png`, `inkmage_ink_redact.png`, `inkmage_edict_erasure.png` | [ ] |
| 22 | [`gravimancer.prompt.md`](./gravimancer.prompt.md) | Gravity Mage (จอมเวทย์แรงโน้มถ่วง) | `Weight Adept` → `Gravimancer` → `Singularity Lord` | `#00FF00` Green | `gravimancer_r1..r3.png` | `gravimancer_crush.png`, `gravimancer_demi.png`, `gravimancer_black_hole.png` | [ ] |
| 23 | [`mirrormage.prompt.md`](./mirrormage.prompt.md) | Mirror Mage (จอมเวทย์กระจก) | `Glass Seer` → `Mirror Mage` → `Prism Sovereign` | `#00FF00` Green | `mirrormage_r1..r3.png` | `mirrormage_prism_bolt.png`, `mirrormage_mirror_reflect.png`, `mirrormage_grand_mimic.png` | [ ] |
| 24 | [`fatemage.prompt.md`](./fatemage.prompt.md) | Fate Mage (จอมเวทย์ชะตากรรม) | `Card Reader` → `Fate Weaver` → `Destiny Arbiter` | `#00FF00` Green | `fatemage_r1..r3.png` | `fatemage_tarot_flick.png`, `fatemage_loaded_dice.png`, `fatemage_rewrite_fate.png` | [ ] |
| 25 | [`plaguemage.prompt.md`](./plaguemage.prompt.md) | Plague Mage (จอมเวทย์โรคระบาด) | `Miasma Herbalist` → `Plague Doctor` → `Pestilence Sovereign` | `#FF00FF` Magenta | `plaguemage_r1..r3.png` | `plaguemage_toxic_vial.png`, `plaguemage_blight_miasma.png`, `plaguemage_pandemic_burst.png` | [ ] |
| 26 | [`riftwalker.prompt.md`](./riftwalker.prompt.md) | Space Mage (จอมเวทย์มิติ) | `Portal Initiate` → `Riftwalker` → `Dimension Monarch` | `#00FF00` Green | `riftwalker_r1..r3.png` | `riftwalker_rift_dart.png`, `riftwalker_phase_blink.png`, `riftwalker_spatial_rend.png` | [ ] |
| 27 | [`hexwarlock.prompt.md`](./hexwarlock.prompt.md) | Hex Warlock (จอมเวทย์คำสาป) | `Hexer` → `Hex Warlock` → `Abyss Binder` | `#00FF00` Green | `hexwarlock_r1..r3.png` | `hexwarlock_minor_hex.png`, `hexwarlock_curse_frailty.png`, `hexwarlock_hex_detonation.png` | [ ] |
| 28 | [`shadowarch.prompt.md`](./shadowarch.prompt.md) | Shadow Architect (สถาปนิกเงา) | `Shade Mason` → `Shadow Architect` → `Umbral Citadel` | `#00FF00` Green | `shadowarch_r1..r3.png` | `shadowarch_shade_pillar.png`, `shadowarch_shadow_wall.png`, `shadowarch_obsidian_cage.png` | [ ] |
| 29 | [`empathmage.prompt.md`](./empathmage.prompt.md) | Emotion Mage (จอมเวทย์อารมณ์) | `Mood Weaver` → `Empath Mage` → `Heart Sovereign` | `#00FF00` Green | `empathmage_r1..r3.png` | `empathmage_pulse_feeling.png`, `empathmage_emotional_shift.png`, `empathmage_catharsis.png` | [ ] |
| 30 | [`apocalypse.prompt.md`](./apocalypse.prompt.md) | Apocalypse Sage (Hidden Class) (จอมเวทย์วันสิ้นโลก (อาชีพลับ)) *(Hidden — Ch.X)* | `Omen Seer` → `Doomsday Prophet` → `Apocalypse Sage` | `#00FF00` Green | `apocalypse_r1..r3.png` | `apocalypse_omen_bolt.png`, `apocalypse_seventh_seal.png`, `apocalypse_final_calamity.png` | [ ] |

## Post-Processing Checklist (After Generation)
1. Chroma-key strip (`#00FF00` or `#FF00FF` for `plaguemage`) → hard binary alpha (`0` or `255`), zero color fringe.
2. Slice/align hero sheets to exact `288×144` (`6×3` × `48×48`, consistent foot baseline across all 18 frames) and VFX strips to `512×64` (`8×1` × `64×64`).
3. Quantize to indexed PNG (≤ 48 colors) and verify file sizes stay lightweight for Capacitor Android.
4. Register newly generated VFX filenames in `CUSTOM_SPELL_VFX_KEYS` inside `src/services/pixel32Assets.ts`.
