---
name: Electron Windows Build
description: كيفية بناء .exe لويندوز من بيئة Linux على Replit
---

# بناء .exe لويندوز من Linux

## الطريقة العملية

بناء Windows portable .exe من Linux باستخدام electron-builder:

```bash
cd electron
CSC_IDENTITY_AUTO_DISCOVERY=false WIN_CSC_IDENTITY_AUTO_DISCOVERY=false \
  npx electron-builder --win --x64 --publish never
```

**Why:** توقيع الكود (signtool.exe) يعمل على ويندوز فقط. تعطيل اكتشاف التوقيع يتجاوز هذه الخطوة.

**How to apply:** عند بناء الـ .exe على Replit (Linux)، يجب دائماً تعيين `CSC_IDENTITY_AUTO_DISCOVERY=false`.

## الناتج

- `electron/dist-electron/win-unpacked/` — مجلد قابل للتشغيل مباشرة على ويندوز
- `electron/dist-electron/gaming-lounge-pos-*.nsis.7z` — ملف وسيط للمثبّت

## الأرشفة للتوزيع

`zip` غير متوفر على Replit — استخدم `tar`:

```bash
tar --exclude="*.map" -czf app.tar.gz dist-electron/win-unpacked/
```

## بنية Electron

- `electron/main.js` — يشغّل API server كعملية فرعية ثم يفتح BrowserWindow
- `electron/package.json` — electron-builder config
- `artifacts/api-server/src/app.ts` — يخدم static files عند `SERVE_STATIC=true`
- Build steps: `vite build` frontend → `esbuild` API → `electron-builder --win`
