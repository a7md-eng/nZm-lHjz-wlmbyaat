# Gaming Lounge POS & Reservation System

نظام نقاط بيع وحجز احترافي لصالات الألعاب ومراكز الإيسبورت.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — تشغيل الـ API (البورت 5000/8080)
- `pnpm --filter @workspace/gaming-lounge run dev` — تشغيل الفرونت‌إند
- `pnpm run typecheck` — فحص الأنواع
- `pnpm run build` — بناء المشروع
- `pnpm --filter @workspace/api-spec run codegen` — إعادة توليد الـ hooks من OpenAPI
- `pnpm --filter @workspace/db run push` — دفع تغييرات الـ schema إلى قاعدة البيانات
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- State: TanStack React Query

## Where things live

- `lib/api-spec/openapi.yaml` — مصدر الحقيقة لجميع API contracts
- `lib/db/src/schema/` — Drizzle schema (devices, sessions, reservations, products, customers, settings, pricing_rules)
- `lib/api-client-react/src/generated/` — hooks مولّدة (لا تعدّلها يدوياً)
- `artifacts/api-server/src/routes/` — Express routes
- `artifacts/gaming-lounge/src/pages/` — صفحات React
- `artifacts/gaming-lounge/src/components/` — مكونات قابلة لإعادة الاستخدام

## Architecture decisions

- OpenAPI-first: كل endpoint يُعرَّف في `openapi.yaml` أولاً، ثم codegen يولّد hooks وZod schemas
- الـ pricing engine يحسب: `(hourlyPrice + additionalPlayerPrice × (players-1)) × durationMinutes / 60`
- الإعدادات تُحفظ في جدول واحد (row واحد) في `settings` table
- device status يُحسب dynamically من حالة session الحالية وليس مخزَّناً
- الـ frontend يدعم عربي (RTL) وإنجليزي (LTR) مع حفظ التفضيل في localStorage

## Product

- **لوحة التحكم الرئيسية**: Resource Scheduler يعرض الأجهزة كصفوف مع ألوان الحالة
- **إدارة الجلسات**: 4 أنواع (بالساعة، وقت محدد، مفتوحة، سعر ثابت) + تمديد + تحريك + دفع
- **الحجوزات**: حجوزات مستقبلية مع تنبيه التعارضات (برتقالي)
- **الأجهزة**: إدارة كاملة مع إيقاف مؤقت وإعادة ترتيب
- **المنتجات (POS)**: مخزون مع تنبيه نقص المخزون
- **العملاء**: سجل العملاء مع التاريخ
- **الإحصائيات**: إيرادات يومية/شهرية/سنوية وإحصائيات لكل جهاز
- **الإعدادات**: العملة (افتراضي: ليرة سورية)، اللغة، الثيم، الإشعارات، خيارات التمديد

## User preferences

- الردود تكون **بالعربية دائماً**

## Gotchas

- عند تغيير `openapi.yaml` يجب تشغيل `codegen` قبل أي تعديل على الفرونت‌إند
- الـ `settings` table دائماً يحتوي على row واحد (تُنشأ تلقائياً عند أول طلب)
- مسار الـ proxy: `/api/*` يذهب إلى `api-server`، `/` يذهب إلى `gaming-lounge`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
