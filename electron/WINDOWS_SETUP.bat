@echo off
chcp 65001 >nul
title Gaming Lounge POS - Setup
cls

echo ╔═══════════════════════════════════════════════════╗
echo ║         Gaming Lounge POS - Windows Setup        ║
echo ╚═══════════════════════════════════════════════════╝
echo.

:: التحقق من Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js غير مثبت. يرجى تثبيته من: https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js مثبت

:: التحقق من pnpm
pnpm --version >nul 2>&1
if errorlevel 1 (
    echo [INFO] تثبيت pnpm...
    npm install -g pnpm
)
echo [OK] pnpm مثبت

:: تثبيت الاعتماديات
echo.
echo [INFO] تثبيت الاعتماديات...
pnpm install --frozen-lockfile

:: طلب إعدادات قاعدة البيانات
echo.
echo ═══════════════════════════════════════════════════
echo   إعداد قاعدة البيانات PostgreSQL
echo ═══════════════════════════════════════════════════
set /p DB_HOST=Host (اضغط Enter لـ localhost): 
if "%DB_HOST%"=="" set DB_HOST=localhost

set /p DB_PORT=Port (اضغط Enter لـ 5432): 
if "%DB_PORT%"=="" set DB_PORT=5432

set /p DB_NAME=Database Name (اضغط Enter لـ gaming_lounge): 
if "%DB_NAME%"=="" set DB_NAME=gaming_lounge

set /p DB_USER=Username (اضغط Enter لـ postgres): 
if "%DB_USER%"=="" set DB_USER=postgres

set /p DB_PASS=Password: 

set DATABASE_URL=postgresql://%DB_USER%:%DB_PASS%@%DB_HOST%:%DB_PORT%/%DB_NAME%

:: حفظ إعدادات البيئة
echo DATABASE_URL=%DATABASE_URL% > .env.local
echo [OK] تم حفظ الإعدادات في .env.local

:: نقل المخطط إلى قاعدة البيانات
echo.
echo [INFO] إنشاء جداول قاعدة البيانات...
set DATABASE_URL=%DATABASE_URL%
pnpm --filter @workspace/db run push

:: بناء المشروع
echo.
echo [INFO] بناء المشروع...
set PORT=3000
set BASE_PATH=/
pnpm --filter @workspace/gaming-lounge run build

set PORT=5050
pnpm --filter @workspace/api-server run build

:: بناء الـ .exe
echo.
echo [INFO] بناء ملف .exe...
cd electron
npm install
set CSC_IDENTITY_AUTO_DISCOVERY=false
npx electron-builder --win --x64

echo.
echo ╔═══════════════════════════════════════════════════╗
echo ║   تم البناء بنجاح!                               ║
echo ║   الملف جاهز في: electron\dist-electron\         ║
echo ╚═══════════════════════════════════════════════════╝
pause
