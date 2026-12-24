# คู่มือการ Build แอป Android (.apk / .aab) — GRIMOIRE VEIL

โปรเจกต์นี้ถูกออกแบบให้ทำงานแบบ **Offline-First 100%** (รวมฟอนต์ไทย ไอคอน ภาพจอมเวทย์/บอส และระบบเสียงสังเคราะห์ไว้ในชุดแอปทั้งหมด ไม่พึ่ง CDN) และติดตั้ง **Capacitor Android** พร้อมปลั๊กอิน Native (`Haptics`, `LocalNotifications`, `StatusBar`, `App`) เรียบร้อยแล้ว

---

## 1. สิ่งที่ต้องติดตั้งบนเครื่องคอมพิวเตอร์ของคุณ (ครั้งเดียว)
1. **Node.js 20+** (แนะนำ Node 22 หรือ 24)
2. **Android Studio** (รุ่นล่าสุด — จะมาพร้อม Android SDK และ JDK 17/21 ในตัว)

---

## 2. คำสั่งซิงก์โค้ดเว็บเข้าสู่โปรเจกต์ Android
ทุกครั้งที่แก้ไขโค้ด React/CSS/เกมเพลย์ ให้รันคำสั่งนี้ในโฟลเดอร์ `grimoire-veil`:

```bash
npm install
npm run android:sync
```
*(คำสั่งนี้จะรัน `npm run build` เพื่อสร้างไฟล์ใน `dist/` แล้วรัน `npx cap sync android` เพื่ออัปเดตเข้าโฟลเดอร์ `android/`)*

---

## 3. วิธี Build ไฟล์ APK เพื่อนำไปติดตั้งบนมือถือ Android

### วิธี A: ผ่าน Android Studio (แนะนำ — ง่ายที่สุด)
1. รันคำสั่ง:
   ```bash
   npm run android:open
   ```
2. รอให้ Android Studio โหลด Gradle Sync จนเสร็จ
3. ทดสอบลงมือถือจริงผ่านสาย USB (เปิด *USB Debugging*) หรือ Emulator โดยกดปุ่ม **Run (▶)**
4. หากต้องการสร้างไฟล์ `.apk` ไปส่งต่อหรือติดตั้งเอง:
   - ไปที่เมนู **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - ไฟล์ที่ได้จะอยู่ที่ `android/app/build/outputs/apk/debug/app-debug.apk`
5. หากต้องการเผยแพร่ขึ้น Google Play Store:
   - ไปที่เมนู **Build → Generate Signed App Bundle / APK → Android App Bundle (.aab)**

### วิธี B: ผ่าน Command Line (เมื่อมี Android SDK ในเครื่องแล้ว)
```bash
cd android
./gradlew assembleDebug
```
ไฟล์ APK จะถูกสร้างที่ `android/app/build/outputs/apk/debug/app-debug.apk`

---

## 4. หมายเหตุสิทธิ์การใช้งานบน Android (`AndroidManifest.xml`)
- **การแจ้งเตือนเมื่อหมดเวลาโฟกัส (Android 13+)**: แอปจะขอสิทธิ์ `POST_NOTIFICATIONS` ผ่านปุ่มตั้งค่าในแท็บ "บันทึก" หรือเมื่อเริ่มจับเวลาครั้งแรก
- **ความแม่นยำของตัวจับเวลาเมื่อพับจอ**: ตัวจับเวลาคำนวณจาก `endAtMs - Date.now()` และซิงก์ใหม่ทุกครั้งที่สลับกลับมาที่แอป (`appStateChange` / `visibilitychange`) จึงไม่เพี้ยนแม้ Android หยุด background timer
- **การเปลี่ยนไอคอนแอป Android**: สามารถนำไฟล์ `public/icons/icon-512.png` ไปวางผ่าน Android Studio → คลิกขวาที่ `android/app/src/main/res` → **New → Image Asset (Launcher Icons)** เพื่อสร้าง Adaptive Icon ครบทุกความละเอียดได้ในคลิกเดียว
