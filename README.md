# Gaming Lounge POS & Reservation System

نظام نقاط بيع وحجز احترافي لصالات الألعاب ومراكز الإيسبورت — مبني بـ React + Vite + Express + PostgreSQL.

---

## المزايا

- **لوحة تحكم** Resource Scheduler تعرض حالة الأجهزة في الوقت الفعلي
- **جلسات** بـ 4 أنواع: بالساعة، وقت محدد، مفتوحة، سعر ثابت
- **حجوزات** مستقبلية مع كشف التعارضات
- **إشعارات صوتية وبصرية** عند اقتراب نهاية الجلسة (10/5/1 دقائق)
- **إدارة أجهزة** مع إيقاف مؤقت وإعادة ترتيب
- **مخزون POS** مع تنبيه نقص المخزون
- **إحصائيات** إيرادات يومية/شهرية/سنوية
- **دعم عربي (RTL) وإنجليزي (LTR)**
- **ثيم داكن/فاتح** قابل للتبديل من الإعدادات
- **حزمة ويندوز** قابلة للبناء كـ .exe باستخدام Electron

---

## المتطلبات

- **Node.js** v20+
- **pnpm** v9+  
- **PostgreSQL** v15+

---

## التثبيت والتشغيل

### 1. نسخ المشروع

```bash
git clone https://github.com/YOUR_USERNAME/gaming-lounge-pos.git
cd gaming-lounge-pos
```

### 2. تثبيت الاعتماديات

```bash
pnpm install
```

### 3. إعداد قاعدة البيانات

أنشئ ملف `.env` في جذر المشروع:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/gaming_lounge
SESSION_SECRET=your-secret-key-here
```

ثم ادفع مخطط قاعدة البيانات:

```bash
pnpm --filter @workspace/db run push
```

### 4. تشغيل التطبيق (وضع التطوير)

في ترمينالين منفصلين:

```bash
# ترمينال 1 — خادم API
pnpm --filter @workspace/api-server run dev

# ترمينال 2 — واجهة المستخدم
pnpm --filter @workspace/gaming-lounge run dev
```

افتح المتصفح على: `http://localhost:PORT`

---

## بنية المشروع

```
gaming-lounge-pos/
├── artifacts/
│   ├── api-server/          # Express 5 API server
│   │   └── src/
│   │       ├── routes/      # API endpoints
│   │       └── app.ts
│   └── gaming-lounge/       # React + Vite frontend
│       └── src/
│           ├── pages/       # صفحات التطبيق
│           └── components/  # مكونات قابلة لإعادة الاستخدام
├── lib/
│   ├── api-spec/            # OpenAPI spec (مصدر الحقيقة)
│   │   └── openapi.yaml
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM schema & migrations
│       └── src/schema/
├── electron/                # Electron packaging للـ .exe
│   ├── main.js
│   └── package.json
└── pnpm-workspace.yaml
```

---

## Stack التقني

| الطبقة | التقنية |
|--------|---------|
| Frontend | React 19, Vite, Tailwind CSS, shadcn/ui |
| Backend | Express 5, Node.js 24 |
| Database | PostgreSQL + Drizzle ORM |
| API | OpenAPI 3.0 → Orval codegen |
| Validation | Zod v4 |
| State | TanStack React Query |
| Desktop | Electron 35 |

---

## الأوامر الشائعة

```bash
# إعادة توليد API hooks من OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# فحص الأنواع
pnpm run typecheck

# بناء كامل
pnpm run build

# بناء ملف .exe لويندوز
cd electron
npm install
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --win --x64
```

---

## متغيرات البيئة المطلوبة

| المتغير | الوصف |
|---------|-------|
| `DATABASE_URL` | رابط اتصال PostgreSQL |
| `SESSION_SECRET` | مفتاح سري لجلسات المستخدم |
| `PORT` | منفذ الخادم (يُحدد تلقائياً) |

---

## الترخيص

MIT License
