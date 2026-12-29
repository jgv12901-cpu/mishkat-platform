# منصة مشكاة — الكود

هذا المستودع يحتوي **كود** منصة مشكاة التعليمية فقط. محتوى الدروس والأسئلة الحقيقي غير موجود هنا؛ الموجود هنا نموذجان صغيران في `samples/content/` للتوضيح.

## البنية

```
base/worker_bundle.js     كود الخادم والواجهة (Cloudflare Worker) — لا يحتوي أي محتوى
build.mjs                 يبني dist/worker.mjs من الكود + المحتوى + الإضافات
content/lessons/*.json    دروس (غير موجودة في هذا المستودع)
content/quizzes/*.json    بنوك أسئلة (غير موجودة في هذا المستودع)
samples/content/          نماذج صغيرة تشرح شكل الملفات
src/extras/*.js           إضافات الخادم (مساعد، ملفات، ألعاب، مذكرات، مسودات أسئلة)
src/batches/*.js          بيانات إضافية (ألعاب، مكتبة)
public/                   ملفات الواجهة الثابتة (app.js، style.css، الأصوات)
```

## البناء

```bash
npm install            # اختياري — build لا يحتاج حزم خارجية
node build.mjs         # ينتج dist/worker.mjs
node --check dist/worker.mjs
```

`build.mjs` يقرأ كل ملفات JSON من `content/lessons` و`content/quizzes`، ويدمجها مع `samples/content`، ثم يحقنها في الحزمة. لو `content/` غير موجودة تُبنى المنصة بالنماذج فقط.

## شكل الدرس

```json
{
  "id": "g7-math-fractions",
  "order": 1070,
  "grade": "g7",
  "subject": "math",
  "title": "الكسور",
  "kicker": "رياضيات · أول متوسط",
  "intro": "مقدمة قصيرة",
  "sections": [
    { "heading": "عنوان", "body": "شرح", "examples": [{ "text": "مثال", "note": "توضيح" }] }
  ],
  "tip": "خلاصة سريعة",
  "quizId": "g7-math-fractions-q"
}
```

## شكل بنك الأسئلة

```json
{
  "id": "g7-math-fractions-q",
  "order": 1070,
  "grade": "g7",
  "subject": "math",
  "title": "الكسور — تدريب",
  "kicker": "رياضيات · أول متوسط",
  "intro": "وصف قصير",
  "questions": [
    { "q": "نص السؤال", "options": ["أ", "ب", "ج", "د"], "correct": 0, "why": "التعليل" }
  ]
}
```

شروط أي سؤال: أربعة اختيارات مختلفة، إجابة واحدة صحيحة (`correct` من 0 إلى 3)، وتعليل `why` إجباري.

## القواعد

1. الواجهة عربية فقط، والشرح بالعامية المصرية البسيطة.
2. كل سؤال أصلي — لا نسخ من كتب أو ملازم.
3. لا أسرار في الكود: مفاتيح النشر وقاعدة البيانات ليست هنا.
4. **النشر على المنصة مسؤولية صاحبها فقط**؛ المساهمون يرسلون Pull Request ولا ينشرون.
