# عقد REST API المطلوب من Spring Boot

هذا العقد هو الحد الفاصل بين واجهة React والـBackend. الواجهة الحالية تستخدمه حرفيًا عند ضبط `VITE_USE_MOCK_API=false`.

## الإعداد العام

| البند | القيمة |
|---|---|
| Backend الافتراضي | `http://localhost:8080` |
| Base path | `/api/v1` |
| Content-Type | `application/json` |
| ترميز النص | UTF-8 |
| معرّف المهمة | UUID ممثل كنص |
| التاريخ | `YYYY-MM-DD` |
| الوقت | ISO-8601 UTC، مثل `2026-11-13T09:30:00Z` |

في التطوير اسمح بـCORS من:

```text
http://localhost:5173
```

والـmethods التالية: `GET, POST, PUT, PATCH, DELETE, OPTIONS`، والـheaders: `Content-Type, Accept, Authorization`.

## نموذج Task

```json
{
  "id": "7b1189cf-30b0-4f38-9b92-304f28c0bdf8",
  "title": "مراجعة خطة الأسبوع",
  "description": "تحديد أهم ثلاث أولويات.",
  "completed": false,
  "priority": "HIGH",
  "dueDate": "2026-11-15",
  "createdAt": "2026-11-13T09:30:00Z",
  "updatedAt": "2026-11-13T09:30:00Z"
}
```

### القواعد

- `title`: مطلوب، بعد حذف المسافات من الطرفين، من 1 إلى 120 حرفًا.
- `description`: اختياري؛ يرجع كنص فارغ `""` إذا لم يُرسل، وبحد أقصى 500 حرف.
- `priority`: واحدة من `LOW`, `MEDIUM`, `HIGH`.
- `dueDate`: تاريخ أو `null`.
- `completed`: يضبطه الخادم إلى `false` عند الإنشاء.
- `id`, `createdAt`, `updatedAt`: ينشئها الخادم ولا يقبلها في طلبات الكتابة.

## 1. جلب كل المهام

```http
GET /api/v1/tasks
```

### الاستجابة الناجحة — `200 OK`

ترجع مصفوفة مباشرة، بلا غلاف وبلا pagination:

```json
[
  {
    "id": "7b1189cf-30b0-4f38-9b92-304f28c0bdf8",
    "title": "مراجعة خطة الأسبوع",
    "description": "تحديد أهم ثلاث أولويات.",
    "completed": false,
    "priority": "HIGH",
    "dueDate": "2026-11-15",
    "createdAt": "2026-11-13T09:30:00Z",
    "updatedAt": "2026-11-13T09:30:00Z"
  }
]
```

إذا لم توجد مهام، ترجع `[]` مع `200`.

> البحث والتصفية والترتيب تتم في الواجهة حاليًا؛ لذلك يجب أن يرجع هذا المنفذ كل مهام المستخدم.

## 2. إنشاء مهمة

```http
POST /api/v1/tasks
```

### الطلب

```json
{
  "title": "تجهيز عرض المشروع",
  "description": "مراجعة الأرقام وإضافة الخاتمة.",
  "priority": "MEDIUM",
  "dueDate": "2026-11-20"
}
```

### الاستجابة الناجحة — `201 Created`

ترجع كائن `Task` كاملًا كما خزّنه الخادم. يفضّل أيضًا إرسال:

```http
Location: /api/v1/tasks/{newId}
```

## 3. تعديل بيانات مهمة

```http
PUT /api/v1/tasks/{id}
```

الطلب يستبدل الحقول القابلة للتعديل، ولا يغيّر `completed`.

### الطلب

```json
{
  "title": "تجهيز النسخة النهائية للعرض",
  "description": "مراجعة الأرقام والتصميم.",
  "priority": "HIGH",
  "dueDate": null
}
```

### الاستجابة الناجحة — `200 OK`

ترجع كائن `Task` كاملًا بعد التحديث، مع `updatedAt` جديد.

## 4. إكمال مهمة أو إعادة فتحها

```http
PATCH /api/v1/tasks/{id}/status
```

### الطلب

```json
{
  "completed": true
}
```

استخدم `false` لإعادة فتح المهمة.

### الاستجابة الناجحة — `200 OK`

ترجع كائن `Task` كاملًا بعد التحديث.

## 5. حذف مهمة

```http
DELETE /api/v1/tasks/{id}
```

### الاستجابة الناجحة — `204 No Content`

لا يوجد response body.

## استجابات الأخطاء

كل الأخطاء ترجع JSON بالشكل التالي:

```json
{
  "timestamp": "2026-11-13T10:05:12Z",
  "status": 400,
  "error": "Bad Request",
  "message": "بيانات المهمة غير صالحة.",
  "path": "/api/v1/tasks",
  "fieldErrors": {
    "title": "العنوان مطلوب.",
    "priority": "الأولوية غير صالحة."
  }
}
```

`fieldErrors` اختياري ويظهر فقط عند وجود أخطاء validation.

| الحالة | متى تستخدم |
|---|---|
| `400 Bad Request` | JSON غير صالح أو قيمة enum خاطئة |
| `404 Not Found` | المعرّف غير موجود |
| `409 Conflict` | تعارض منطقي إن أضيف لاحقًا |
| `422 Unprocessable Entity` | بديل مقبول لأخطاء التحقق؛ يفضّل الالتزام بـ400 هنا |
| `500 Internal Server Error` | خطأ غير متوقع مع رسالة عامة لا تكشف تفاصيل داخلية |

مثال عدم العثور:

```json
{
  "timestamp": "2026-11-13T10:05:12Z",
  "status": 404,
  "error": "Not Found",
  "message": "المهمة غير موجودة.",
  "path": "/api/v1/tasks/7b1189cf-30b0-4f38-9b92-304f28c0bdf8"
}
```

## DTOs مقترحة في Spring Boot

دون فرض طريقة تنفيذ بعينها، ستحتاج غالبًا إلى:

- `TaskResponse`: كل حقول نموذج `Task`.
- `CreateTaskRequest`: `title`, `description`, `priority`, `dueDate`.
- `UpdateTaskRequest`: نفس حقول الإنشاء.
- `UpdateTaskStatusRequest`: الحقل `completed` فقط.
- `ApiErrorResponse`: حقول استجابة الخطأ الموضحة أعلاه.

استخدم Bean Validation مثل `@NotBlank`, `@Size(max = 120)`, و`@NotNull`، وعالج الأخطاء مركزيًا عبر `@RestControllerAdvice`.

## اختبار توافق سريع

بعد تشغيل Spring Boot على المنفذ 8080:

```bash
curl http://localhost:8080/api/v1/tasks

curl -X POST http://localhost:8080/api/v1/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"مهمة تجريبية","description":"","priority":"MEDIUM","dueDate":null}'
```

بعد ذلك غيّر `VITE_USE_MOCK_API=false` وأعد تشغيل `npm run dev`.
