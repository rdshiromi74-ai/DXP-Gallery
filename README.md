# DXP — Liquid Glass Gallery App

**Owner:** Ashen Fernando  
**App Name:** DXP  
**Platform:** Android (APK via Capacitor) & Mobile Web / PWA

## Features Included
- **iOS Liquid Glass UI**: Deep obsidian/plum ambient background, pastel pink glowing orbs, frosted `backdrop-filter` glass cards, specular pointer/touch highlights, and spring-animated floating pill navigation bar with detached search orb.
- **Loading Splash Screen**: Animated DXP glass orb with progress ring and glow bar.
- **All Photo & Video Formats**: Import images & videos directly from your phone or PC, stored locally in IndexedDB.
- **Video Player**: Custom frosted glass scrubber pill, speed control (`0.5x`, `1x`, `1.5x`, `2x`), play/pause, mute/unmute, fullscreen.
- **DXP Studio Photo Editor**: Presets (*Original, Liquid Rose, Pastel Glow, Obsidian, Golden, Mono Glass*), Brightness, Contrast, Saturation, Warmth, Hue Shift, Blur, Rotate 90°, Flip H/V.
  - **Save Copy** (creates a new edited copy alongside original)
  - **Overwrite** (updates the original photo in-place)
  - **Download / Export** PNG
- **Date & Year Timeline**: Automatic Date & Year categorization with glowing progress rings and stacked gradient liquid glass cards.
- **People (Auto Face Detection)**: Uses native `FaceDetector` API on Android Chrome/WebView with a smart canvas fallback to detect faces and automatically build renameable person collections.
- **Glass Physics Controls**: Live Blur Intensity and Pastel Glow sliders in Settings.

## Run Locally
```bash
npm install
npm run dev
```

## Build Android APK

### Option 1 — Cloud Build (No Android Studio needed!)
This repo includes [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml).
1. Push this folder (`c:\DX`) to a GitHub repository.
2. Open the **Actions** tab → run **Build DXP Android APK**.
3. Download **`DXP-Gallery-APK`** (`app-debug.apk`) and install it on your Android phone.

### Option 2 — Local Build (Requires JDK 17/21 + Android Studio)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Then in Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
