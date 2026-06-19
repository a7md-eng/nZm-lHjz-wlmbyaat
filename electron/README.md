# Gaming Lounge POS — تعبئة ويندوز (.exe)

## المتطلبات الأساسية

1. **Node.js 18+** — [nodejs.org](https://nodejs.org)
2. **pnpm** — `npm install -g pnpm`
3. **PostgreSQL** — يجب أن يعمل على الجهاز المحلي

## خطوات بناء الـ .exe

```bash
# من جذر المشروع (workspace/)
bash electron/build.sh
```

سيُنشئ هذا الأمر تلقائياً:
- `electron/dist-electron/Gaming Lounge POS Setup X.X.X.exe` — مثبّت ويندوز
- `electron/dist-electron/Gaming Lounge POS X.X.X.exe` — نسخة محمولة (بدون تثبيت)

## الإعداد قبل التشغيل

عند تشغيل التطبيق للمرة الأولى، يجب ضبط متغير البيئة:

```
DATABASE_URL=postgresql://user:password@localhost:5432/gaming_lounge
```

أو عبر ملف `.env` بجانب الـ .exe:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gaming_lounge
```

## تشغيل التطبيق بالكامل محلياً (بدون تعبئة)

```bash
# تشغيل API Server
PORT=5050 pnpm --filter @workspace/api-server run dev

# تشغيل الفرونت‌إند (في terminal آخر)
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/gaming-lounge run dev
```

## البنية الداخلية

- **الخادم**: يعمل على `localhost:5050` — يخدم API + الملفات الثابتة
- **Electron**: يفتح نافذة تشير إلى `localhost:5050`
- **قاعدة البيانات**: PostgreSQL خارجية (على نفس الجهاز أو شبكة محلية)
