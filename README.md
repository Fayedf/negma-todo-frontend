# نَجْمة — React ToDo Frontend

واجهة عربية حديثة ومتجاوبة لإدارة المهام، مبنية بـ React + TypeScript + Vite. هذا المشروع **Frontend فقط**؛ لا يحتوي على أي كود Backend.

## المزايا

- إضافة المهام وتعديلها وحذفها وإكمالها أو إعادة فتحها.
- بحث فوري في العنوان والوصف.
- تصفية حسب الحالة والأولوية.
- ترتيب تلقائي: المهام غير المكتملة أولًا، ثم الأقرب موعدًا.
- مؤشرات إنجاز وحالات تحميل وخطأ ورسائل نجاح.
- تصميم RTL متجاوب مع سطح المكتب والموبايل.
- وضع تجريبي يعمل فورًا ويحفظ البيانات في `localStorage`.
- طبقة API مستقلة تمامًا عن مكوّنات الواجهة.

## التشغيل السريع

المتطلبات: Node.js 20 أو أحدث.

```bash
npm install
cp .env.example .env
npm run dev
```

افتح `http://localhost:5173`.

الوضع الافتراضي تجريبي (`VITE_USE_MOCK_API=true`) ولا يحتاج إلى Backend.

## الاتصال بـ Spring Boot

عدّل `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCK_API=false
```

ثم أعد تشغيل خادم Vite. يجب أن ينفّذ Spring Boot العقد الموجود في [docs/API_CONTRACT.md](docs/API_CONTRACT.md)، وأن يسمح بطلبات CORS من `http://localhost:5173` في التطوير.

## أوامر المشروع

```bash
npm run dev        # تشغيل بيئة التطوير
npm run typecheck  # التحقق من TypeScript
npm run build      # إنشاء نسخة الإنتاج داخل dist/
npm run preview    # معاينة نسخة الإنتاج
```

## البنية

```text
src/
├── components/          # مكوّنات العرض والنوافذ والحالات
├── hooks/useTasks.ts    # حالة المهام والبحث والتصفية والعمليات
├── services/
│   ├── httpClient.ts    # عميل HTTP ومعالجة الأخطاء
│   ├── remoteTaskApi.ts # تنفيذ REST الحقيقي
│   ├── localTaskApi.ts  # تنفيذ تجريبي عبر localStorage
│   └── taskApi.ts       # اختيار التنفيذ من متغير البيئة
├── types/task.ts        # الأنواع وعقد الواجهة البرمجية
├── utils/date.ts        # تنسيق المواعيد
├── App.tsx
└── styles.css
```

لإضافة مصادقة مستقبلًا، أضف ترويسة `Authorization` في مكان واحد فقط داخل `src/services/httpClient.ts`.

## ملاحظات الإنتاج

- اضبط `VITE_API_BASE_URL` على رابط HTTPS للباك إند قبل البناء.
- نفّذ `npm run build` وارفع محتويات `dist/` إلى أي استضافة Static.
- عند استخدام React تحت مسار فرعي، اضبط `base` في `vite.config.ts` بما يناسب الاستضافة.
