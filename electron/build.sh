#!/usr/bin/env bash
# ======================================================
# Gaming Lounge POS — Windows .exe Build Script
# ======================================================
# يجب تشغيل هذا الملف من جذر المشروع:
#   cd /path/to/workspace && bash electron/build.sh
# ======================================================
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ELECTRON_DIR="$ROOT/electron"

echo "📦 [1/4] بناء الفرونت‌إند (React + Vite)..."
cd "$ROOT"
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/gaming-lounge run build
echo "✅ الفرونت‌إند جاهز في artifacts/gaming-lounge/dist/public/"

echo ""
echo "⚙️  [2/4] بناء الـ API Server (esbuild)..."
PORT=5050 pnpm --filter @workspace/api-server run build
echo "✅ الخادم جاهز في artifacts/api-server/dist/"

echo ""
echo "🖥️  [3/4] تثبيت اعتماديات Electron..."
cd "$ELECTRON_DIR"
npm install --legacy-peer-deps
echo "✅ الاعتماديات مثبتة"

echo ""
echo "🏗️  [4/4] بناء ملف الـ .exe لويندوز..."
npx electron-builder --win --x64
echo ""
echo "🎉 تم البناء بنجاح!"
echo "📁 الملفات جاهزة في: electron/dist-electron/"
echo "   - Gaming Lounge POS Setup X.X.X.exe  (مثبّت)"
echo "   - Gaming Lounge POS X.X.X.exe        (محمول بدون تثبيت)"
