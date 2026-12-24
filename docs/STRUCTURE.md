# هيكل الكود (Clean / SOLID)

```
server.js                      نقطة الدخول (سطرين بس)
server/
  config/env.js                قراءة .env مرة واحدة → config مجمّد (مفيش حد تاني بيلمس process.env)
  app.js                       Composition root: بيوصّل config → stores → services → routes
  bootstrap.js                 رسايل التشخيص + listen (بعيد عن app عشان الاختبار)
  middleware/                  auth (TEAM_KEY) · errors (JSON 404 + معالج أخطاء واحد)
  routes/                      HTTP بس: config · media (tts/ai/avatar) · state · projects
  services/                    القواعد: projectService · stateService · ttsService · sceneService · avatarService
    avatarAdapters.js          سجل مزوّدي الأفاتار (فاضي لحد ما تضيفي واحد)
  stores/                      التخزين: projectStore · stateStore (ملفات JSON)
  utils/                       http (HttpError, asyncHandler) · jsonFile (كتابة atomic)
test/api.test.js               10 اختبارات (npm test) بدون أي مكتبة إضافية
public/
  index.html                   الهيكل فقط (36KB بدل 265KB)
  css/post-studio.css
  js/assets/                   logo.js · background.js (صور base64 الكبيرة)
  js/post-studio/              state · render · history · editor · settings · brand-kit
                               backup · calendar · review · replies · team-sync · main
  js/layers.js · studio-ui.js · video-studio.js   (زي ما هم — كل واحد IIFE مستقل)
```

## SOLID في السيرفر
| المبدأ | فين |
|---|---|
| **S** مسؤولية واحدة | route = HTTP بس · service = قواعد · store = تخزين · config = بيئة |
| **O** مفتوح للإضافة | مزوّد أفاتار جديد = ملف adapter واحد في `avatarAdapters.js` من غير تعديل أي كود تاني |
| **L** استبدال | أي store بنفس الواجهة (`list/get/create/save/remove/revisions/revision`) يشتغل مكان الملفات (SQLite/Postgres) |
| **I** واجهات صغيرة | كل route بياخد الخدمات اللي محتاجها بس، مش كائن كبير |
| **D** الاعتماد على تجريد | الخدمات بتاخد `fetch` والـ stores بالحقن، فالاختبارات بتستخدم نسخ وهمية بدل الشبكة |

## إضافة مزوّد أفاتار
```js
// server/services/avatarAdapters.js
module.exports = { heygen: { async create(body, key){...}, async status(id, key){...} } };
```
وبعدين `AVATAR_PROVIDER=heygen` و `AVATAR_API_KEY=...` في `.env`.

## قاعدة مهمة في الفرونت: ترتيب التحميل
ملفات `js/post-studio/*.js` سكربتات عادية (مش modules) وبتتحمّل بالترتيب اللي في `index.html`، وبتشارك نفس الـ scope العام.
- **ممنوع** أي سطر على مستوى الملف (top-level) يجدول شغل async (`.then` / `setTimeout` / `fetch`) خارج `main.js`، لأن المتصفح ممكن يشغّل الـ promise بين ملفين قبل ما الملف التالي يعرّف دواله.
- تعريفات الدوال والثوابت عادي في أي ملف، بس ما تناديهاش top-level من ملف أبكر من الملف اللي عرّفها.
- أي كود بدء يتحط في `main.js`.
