# مصمم السيرة الذاتية (Royal CV Designer)

تطبيق ويب تقدمي (PWA) متكامل لتصميم وتصدير السيرة الذاتية باللغة العربية بصيغتي PDF و PNG، مع حزمة جاهزة لبناء تطبيق أندرويد APK.

## التشغيل المحلي
```bash
npm install
npm run dev
```

## بناء نسخة الإنتاج والنشر على Vercel أو Netlify أو GitHub Pages
```bash
npm run build
```
سيتم توليد الملفات الجاهزة داخل مجلد `dist/`.

## النشر على GitHub Pages (تلقائي)
1. أنشئ مستودعاً جديداً على GitHub وارفع **كل محتويات هذا المجلد** (بما فيها مجلد `.github`) إلى الفرع `main`.
2. من المستودع: **Settings ← Pages ← Build and deployment ← Source** واختر **GitHub Actions**.
3. بعد الرفع يعمل الـ workflow تلقائياً (تبويب **Actions**) ثم يظهر الرابط:
   `https://<اسم-المستخدم>.github.io/<اسم-المستودع>/`
4. افتح الرابط من الجوال ثم اختر «تثبيت التطبيق» ليعمل كتطبيق مستقل.

> يتم ضبط مسار القاعدة (`VITE_BASE_PATH`) تلقائياً من اسم المستودع، ولا حاجة لتعديل أي ملف.

## الاختبارات
```bash
npm test
npm run lint
```

## بناء ملف APK للأندرويد
1. من **Settings ← Actions ← General ← Workflow permissions** اختر **Read and write permissions** ثم Save.
2. يعمل الـ workflow `build-apk.yml` تلقائياً مع كل رفع، أو من **Actions ← Build Android APK ← Run workflow**.
3. بعد النجاح: **Releases** (العمود الأيمن في الصفحة الرئيسية) ثم نزّل `RoyalCV.apk` (نسخة Release موقّعة) مباشرة من الهاتف وثبّته. وإن لم تُثبَّت فجرّب `RoyalCV-debug.apk` من الصفحة نفسها.
4. إن كانت نسخة قديمة مثبتة فاحذفها قبل التثبيت.

> ملاحظة: المجلد المخفي `.github` لا يُرفع بالسحب والإفلات؛ أنشئ الملفين يدوياً: **Add file ← Create new file** باسم `.github/workflows/deploy.yml` ثم `.github/workflows/build-apk.yml`.
