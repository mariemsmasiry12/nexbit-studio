# NexBit Studio (Post Studio + Video Studio)
## تشغيل (Windows — PowerShell)
تثبيت Node 18+ من nodejs.org، وبعدين:
```
npm install
copy .env.example .env
npm start
```
افتحي http://127.0.0.1:3000 . لو هتشاركي مع الفريق على شبكة: اضبطي `TEAM_KEY` و `HOST=0.0.0.0` في `.env`، وحطي نفس المفتاح في خانة "مفتاح الفريق" في Post Studio.

## الحفظ الدائم (Milestone 1)
`/api/state` = مزامنة Post Studio. `/api/projects` = مشاريع الفيديو (نسخ + تاريخ). البيانات في `data/` (متضافة لـ .gitignore). اقري AUDIT.md و ARCHITECTURE.md و TEST_REPORT.md.

## (قديم) تشغيل
```
npm install
cp .env.example .env   # املي المفاتيح اللي محتاجاها
npm start              # http://localhost:3000  (Chrome/Edge حديث)
```
الزرار العائم تحت-شمال بيبدّل بين Post Studio (الأصلي بدون تغيير) و Video Studio.
## المفاتيح
| الخدمة | المتغير | الاستخدام | ملاحظات |
|---|---|---|---|
| Anthropic | ANTHROPIC_API_KEY | وضع B: تقسيم المحتوى لمشاهد | بتتحاسب بالاستخدام |
| Azure AI Speech | AZURE_SPEECH_KEY / REGION | صوت قابل للتنزيل: `ar-EG-SalmaNeural` / `ar-EG-ShakirNeural` (مصري)، `ar-SA-*` (فصحى)، `en-US/GB-*` | فيه free tier محدود؛ راجعي الأسعار الحالية |
| Avatar | AVATAR_PROVIDER / AVATAR_API_KEY | وضع C | **مفيش مزوّد متضمّن**. ضيفي adapter في `avatarAdapters` (create/status) بعد مراجعة docs وترخيص المزوّد |
بدون مفاتيح: وضع A شغال كامل، والمعاينة بصوت المتصفح، والـ MP4 بيطلع بدون تعليق صوتي.
## المعمارية
الهيكل الكامل وتوزيع المسؤوليات في `docs/STRUCTURE.md`. باختصار: `server.js` (نقطة دخول) → `server/` (config / routes / services / stores / middleware) · `public/index.html` (هيكل فقط) + `public/css` + `public/js/post-studio/*` (Post Studio الأصلي متقسّم على أقسامه) · `public/js/video-studio.js` (المشروع JSON، الريندر على canvas، المعاينة، تصدير WebCodecs + mp4-muxer). مفاتيح الخدمات على السيرفر بس: /api/tts, /api/ai/scenes, /api/avatar/*.
تشغيل الاختبارات: `npm test`.
## الحدود
- التصدير MP4 جوه المتصفح (WebCodecs): محتاج Chrome/Edge، ومحمّل mp4-muxer من CDN. فيديوهات طويلة جدًا ممكن تحتاج رينردر سيرفر (Remotion/FFmpeg).
- مقاطع الأفاتار الجاهزة لسه مش بتتركّب جوه الـ MP4 (التخطيط بس).
- مفيش صور مرفوعة/خلفيات لكل مشهد، ومفيش رسوم بيانية حرة غير flow/compare/code/quiz.

## M2 — الصور والطبقات والتحكم في النص وأنواع الفيديو
- `public/js/layers.js` (جديد، بيتحمّل قبل studio-ui.js): طبقات صور متعددة + نصوص حرة في Post Studio. سحب/تكبير بالماوس، أسهم للتحريك، Delete للحذف، لزق (Ctrl+V) وسحب وإفلات. تحكم في مكان وحجم ومحاذاة (العنوان الصغير/العنوان/النص/الكود/كل الكلام).
- الصور بتتخزن في IndexedDB (مش localStorage) وبتتشارك مع Video Studio. النسخة الاحتياطية JSON بتشمل الصور. صور السلايدات القديمة بتتنقل تلقائيًا لطبقات.
- Video Studio: أنواع Reels/Shorts/TikTok، Story، Feed 4:5، مربع 1:1 + يوتيوب 16:9 (مع مناطق الواجهة الآمنة). طبقات صور ونصوص لكل مشهد (مع وقت ظهور/اختفاء)، تحكم في مكان وحجم العنوان والمحتوى والترجمة، هوية Post Studio (ثيم، لون تمييز، خط، خلفية، لوجو، شارة، حساب، سوشيال، N، رقم المشهد)، تراجع/إعادة (Ctrl+Z/Y).
- حدود معروفة: الصور مش بتتزامن على سيرفر الفريق في Post Studio؛ في Video Studio بتتحفظ مع المشروع لو الحجم أقل من ~5MB. الظل اتشال من الصور لأن html2canvas مش بيرسمه صح.


## التشغيل المحلي مع PostgreSQL

1. افتحي Docker Desktop.
2. شغلي القاعدة: `docker start nexbit-postgres`
3. شغلي المشروع: `node server.js`
4. الدخول من: http://127.0.0.1:3000

بعد تنزيل المشروع على جهاز جديد: أنشئي قاعدة PostgreSQL، واعملي `.env` من `.env.example`، وبعدين:

```
npm ci
npx prisma migrate deploy
npx prisma generate
node scripts/create-admin.js
```