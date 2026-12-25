# GRIMOIRE VEIL — RPG Pomodoro จอมเวทย์

[![Download Android APK](https://img.shields.io/badge/Android%20APK-GrimoireVeil--latest.apk-2ea44f?style=for-the-badge&logo=android&logoColor=white)](https://github.com/paiboonpwork-create/grimoire-veil-pomodoro/releases/download/latest-android-apk/GrimoireVeil-latest.apk)
[![Latest Release](https://img.shields.io/github/v/release/paiboonpwork-create/grimoire-veil-pomodoro?include_prereleases&style=for-the-badge&label=Release)](https://github.com/paiboonpwork-create/grimoire-veil-pomodoro/releases/tag/latest-android-apk)
[![Offline First](https://img.shields.io/badge/Offline--First-100%25%20PWA%20%2B%20Android-6366f1?style=for-the-badge)](#)

เกม **RPG Pomodoro** แฟนตาซีจอมเวทย์สำหรับอ่านหนังสือ ทำงาน และฝึกสมาธิ ทำงานได้แบบ **Offline-First 100%** (PWA + Capacitor 8 Android) มาพร้อมกราฟิก **32-Bit Pixel Art (PixelForge)**, **ฉากเดินทางพร้อมเควสเด้งระหว่างโฟกัส**, เพลง **Lo-Fi / Cafe Jazz MP3 คุณภาพสตูดิโอ 14 เพลง**, เสียง **White Noise & บรรยากาศโฟกัส 40 แบบ**, รองรับ **นำเข้าไฟล์ MP3 ส่วนตัว**, สลับธีม **Light / Dark Mode** และรองรับ **ภาษาไทย / ภาษาอังกฤษ (TH / EN)**

---

## ดาวน์โหลดและติดตั้งบน Android (`.apk`)
1. ดาวน์โหลดไฟล์ล่าสุดโดยตรง: [**GrimoireVeil-latest.apk**](https://github.com/paiboonpwork-create/grimoire-veil-pomodoro/releases/download/latest-android-apk/GrimoireVeil-latest.apk) (หรือดูที่หน้า [Releases](https://github.com/paiboonpwork-create/grimoire-veil-pomodoro/releases/tag/latest-android-apk))
2. เปิดไฟล์ `.apk` บนมือถือ Android (อนุญาต *Install unknown apps* หากระบบถาม) แล้วกดติดตั้งได้ทันที — ไม่ต้องต่ออินเทอร์เน็ตขณะใช้งาน

---

## ฟีเจอร์เด่น

### กราฟิก 32-Bit Pixel Art & ฉากผจญภัยอัตโนมัติ (Living RPG Loop)
- **เอนจิน 32-Bit Pixel Art (100 สไปรต์)** ออกแบบตามแนวทาง [PixelForge (`ervareza/agent-skill-pixel-art`)](https://github.com/ervareza/agent-skill-pixel-art) ด้วย Hue-Shifted Color Ramps, Selective Outlines (`selout`), ท้องฟ้า **4×4 Ordered Bayer Dithering**, พื้น **Seamless 32×32 Terrain Tiles 8 แบบ** และ Scaling แบบ Nearest-Neighbor คมชัดไร้อาการเบลอ
- **ฉากผจญภัยเดียวไหลลื่นอัตโนมัติ (ไม่ต้องกดสลับโหมด)**:
  - **ออกจากหมู่บ้าน → เดินทางผจญภัย**: ตัวละครก้าวออกจากหมู่บ้าน (โรงแรม Inn + บ้านไม้ + ป้ายบอกทาง) เดินสำรวจเส้นทาง Parallax พร้อมพร็อปข้างทาง 12 ชนิด และ **20 เควสพิเศษเด้งขึ้นมาระหว่างโฟกัส**
  - **เจอมอนสเตอร์กลางทาง (สู้จริง มีแพ้มีชนะ + เก็บเวลจริง)**: ปะทะสไลม์เวทย์, ก็อบลิน, โครงกระดูกรูน, อัศวินทมิฬ, ลีช และมังกรลาดตระเวน `48×48` ด้วย Animated VFX 11 แบบ — ชนะได้รับ **XP, เลเวลอัปกลางทาง และ Shards จริง**
  - **แวะหมู่บ้านข้างทาง & พักโรงแรม (Inn Rest)**: มีหลอดเลือดฮีโร่ (Hero HP) หากแวะหมู่บ้านข้างทางหรือพลาดท่าแพ้มอนสเตอร์ ตัวละครจะวาร์ปกลับเมืองไป **พักโรงแรมหมู่บ้าน (`zZZ` + ออร่าฟื้นพลัง)** จนเลือดเต็ม 100% แล้วออกไปตีมอนสเตอร์เก็บเลเวลต่อทันที (และในช่วงพัก Pomodoro Break ก็จะแสดงฉากพักผ่อนในโรงแรมหมู่บ้านเช่นกัน)

### ระบบอาชีพและพัฒนาตัวละคร (20 สาย × 3 ขั้น = 60 ขั้นอาชีพ)
- **20 สายอาชีพจอมเวทย์** (Pyromancer, Chronomancer, Runesmith, Voidweaver, Cryomancer, Stormcaller, Alchemist, Summoner, Bloodmage, Paladin Sage, Illusionist, Necromancer, Astromancer, Druid, Geomancer, Hydromancer, Spellblade, Arcane Bard, Artificer, Dragonmage)
- **ระบบเลื่อนขั้นอาชีพ 3 ระดับ (`Rank I → Rank II Lv.5 → Rank III Lv.10`)**: ปลดล็อกโบนัสถาวรใหม่ พร้อม **เปลี่ยนชุดตัวละคร 32-Bit Sprite จริง** (ชุดขั้น II พร้อมผ้าคลุม/ลูกแก้วเวทย์ และชุดราชันย์ขั้น III พร้อมมงกุฎ/ปีกแสง/ออร่าเคลื่อนไหว)
- **สกิลครบชุด**: Passive ประจำสาย, Active Spell, Mastery Lv.3 และ **Ultimate Spell Lv.5**

### ด่านผจญภัย คลังอุปกรณ์ และระบบ RPG
- **30 ด่านผจญภัย (5 บท) + หอคอยอนันต์ (`∞`)** พร้อมระบบธาตุแพ้ทาง (+20% ดาเมจ), คัมภีร์อสูร (Bestiary) และหีบสมบัติจากบอส
- **คลังศาสตราเวทย์ 54 ชิ้น** (อาวุธ 18 · เกราะ 18 · เครื่องราง 18 — รวม **24 ชิ้นดรอปพิเศษจากฉากเดินทาง** พร้อมโบนัสเซต +10% และกดสวมใส่ทันทีเมื่อค้นพบ)
- **ร้านปรุงยา 12 ชนิด** (รวมโพชั่นเพิ่มอัตราดรอปเดินทาง, ตีบอสแรง, ฟื้นฟู MP เต็ม 100%) และ **พรสวรรค์ (Talent Tree) 10 สาย**

### ระบบเสียงโฟกัส & นำเข้า MP3 ส่วนตัว (ออฟไลน์ 100%)
- **เพลงประกอบ BGM สตูดิโอ 14 เพลง** (Lo-Fi, Cafe Jazz, Bossa Nova, Fantasy Study) เล่นแบบ Hardware-Decoded Crossfade นุ่มลื่นไร้เสียงรบกวน
- **เสียง White Noise & บรรยากาศโฟกัส 40 แบบ** แบ่งหมวดหมู่ชัดเจนในกรอบสวยงาม:
  - Color & Acoustic Noises (12 แบบ: White, Soft White, Brown, Pink, Green, Blue, Violet, Grey, Deep Sub-Brown, Warm Amber ฯลฯ)
  - Brainwaves & Harmonic Focus (6 แบบ: Binaural, Gamma 40Hz, Beta 16Hz, Theta 6Hz, Delta 2Hz, Solfeggio 432Hz)
  - Nature, Rain & Water (12 แบบ: แคมป์ไฟ, ฝนตก, พายุฝน, คลื่นทะเล, ลำธาร, ป่าราตรี, ฝนกระทบเต็นท์/ใบไม้, น้ำตก, พายุหิมะ ฯลฯ)
  - Cozy Places, Vehicles & Rhythm (10 แบบ: ห้องสมุด, คาเฟ่, รถไฟกลางคืน, พัดลม, เครื่องบิน, แอร์, นาฬิกาไม้, ขันธิเบต ฯลฯ)
- **นำเข้าไฟล์เสียง MP3 ส่วนตัว**: เพิ่มไฟล์ `.mp3` / `.m4a` / `.wav` / `.ogg` จากเครื่องเก็บแบบออฟไลน์ใน IndexedDB เพื่อใช้เป็นทั้ง **BGM** หรือ **White Noise** ได้ทันที

### ประสบการณ์ใช้งาน Pomodoro & Android
- **สองภาษาเต็มรูปแบบ (ไทย / English)** สลับได้ทันทีในหน้าตั้งค่า
- **ธีมสว่าง / ธีมมืด (Light & Dark Mode)** ถนอมสายตาทั้งกลางวันและกลางคืน
- **รองรับปุ่ม Back ของ Android** (`@capacitor/app`) และปุ่ม `Esc` สำหรับปิด Modal / ย้อนแท็บ / กดซ้ำเพื่อออกอย่างเป็นธรรมชาติ
- **จับเวลาแม่นยำด้วย Timestamp** แม้พับหน้าจอ พร้อมโหมดพักสั้น/พักยาวฟื้นฟู Mana, ผูกงาน To-Do, แจ้งเตือน/สั่น, ป้องกันหน้าจอดับ, กราฟสถิติ 7 วัน, ปฏิทิน Heatmap 28 วัน และ Export/Import เซฟไฟล์ JSON

---

## พัฒนาและรันบนเครื่อง

```bash
npm install
npm run dev
```

### Build & ซิงก์เข้า Android Studio (Capacitor 8)

```bash
npm run android:sync
npm run android:open
```

ดูรายละเอียดขั้นตอนการ Build Android เพิ่มเติมได้ที่ [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md)

---

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, `vite-plugin-pwa` (Workbox Offline Cache)
- **Mobile**: Capacitor 8 (`@capacitor/app`, `@capacitor/haptics`, `@capacitor/local-notifications`, `@capacitor/status-bar`)
- **Graphics**: 32-Bit Pixel Art Canvas Engine + PixelForge Sprite Pipeline (100 PNG Sprite Sheets)
- **Audio**: HTML5 Streaming BGM Engine + Web Audio API Procedural Ambient Engine + IndexedDB Custom Audio Store
