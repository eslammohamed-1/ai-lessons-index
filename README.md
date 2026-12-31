# فهرس دروس AI APIs

صفحة عربية (RTL) بتفهرس سلسلة دروس **AI APIs** (Gemini أولًا): كل درس بلينك الـ PDF على Google Drive، وشرح قصير، سطر الاستخدام، والخاصية الجديدة فيه.

- الصفحة: https://eslammohamed-1.github.io/ai-lessons-index/
- الريبو: https://github.com/eslammohamed-1/ai-lessons-index
- ملفات الـ PDF والكود على مجلد
  [AI Docs Lessons](https://drive.google.com/drive/folders/1uS2jNgqRksbuaqIR3dFjLEmVBUM6YXuP)
  (مفتوح لأي حد معه اللينك).
- إعداد **إسلام محمد**.

المحتوى: 104 درس مرقّم (01–104) + 6 دروس استثنائية (WebMCP، ومساعد الحصة اللايف في Moodle، وفلاتر الأمان في توليد الصور، وRuntime Hook، وAWS، وهندسة مراقبة أنظمة الـ AI).

التصميم ثابت (HTML/CSS/JS من غير خطوة Build)، بنفس ستايل موقع [رحلة المبتدئ](https://eslammohamed-1.github.io/rihlat-al-mubtadi/). الخط Cairo، والألوان في `assets/style.css`.

## إضافة درس جديد (الروتين)

مفيش ملف بيانات منفصل. الروتين بيعدّل `index.html` مباشرة، وبيحافظ على شكل الكارت الحالي. البحث في `assets/app.js` بيلقط أي `.card` جديد لوحده، من غير تعديل في الـ JS.

### درس مرقّم (63، 64، …)

1. حط كارت جديد جوّه `#g-advanced > .cards`، **قبل** الكومنت:

   `<!-- ROUTINE: insert the next numbered lesson card here (l63, l64, …) just above this comment. Then bump the counts documented in README.md. -->`

   يعني: آخر درس مرقّم دلوقتي هو `l62`، وبعده الكومنت، وبعد الكومنت قفلة `</div>` بتاعة `.cards`.

2. حدّث الأرقام في الأماكن دي (بدّل 62→63 و 64→65، وهكذا):

   - هيرو الإحصائيات في `<header class="hero">`:
     - `<b>62</b><span>درس مرقّم<br>01–62</span>`
     - `<b>64</b><span>الإجمالي</span>`
   - لينك القسم في شريط التنقّل `.toc`:
     - `41–62 · الـ Realtime والوكلاء المتقدمة`
   - عنوان المجموعة: `<section class="group" id="g-advanced">` فيه `<p>الدروس 41–62</p>`
   - سطر المحتوى فوق في README.

3. لو السلسلة عدّت مجموعة جديدة (مثلًا 71–81)، اعمل `<section class="group" id="...">` جديدة **قبل** `#g-special`، وانقل كومنت الروتين لآخر `.cards` فيها، وحدّث الـ `.toc`. متضيفش الدروس المرقّمة جوّه `#g-special`.

### النسخة المفصّلة (من درس 66)

من 9 ديسمبر 2026 كل درس ليه **نسخة مفصّلة** (حوار علاء وإسلام + الدوكس ← الكود، `NN-slug-detailed.pdf`). ضيف لينكها في `.actions` بتاعة الكارت كزرار تالت:

`<a class="btn btn-pdf btn-detailed" href="DETAILED_PDF_DRIVE_LINK" target="_blank" rel="noopener noreferrer">النسخة المفصّلة (حوار علاء وإسلام)</a>`

### شكل كارت الدرس المرقّم

حافظ على نفس العناصر والكلاسات (الستايل معتمد عليها):

```html
<article class="card" id="l63" data-search="63 Title slug كلمات للبحث">
  <div class="card-top">
    <span class="num" aria-hidden="true">63</span>
    <div class="head">
      <h3><a class="title-link" href="PDF_DRIVE_LINK" target="_blank" rel="noopener noreferrer">63 · Title</a></h3>
      <p class="slug">slug</p>
    </div>
  </div>
  <dl>
    <div><dt>الدرس بيشرح إيه</dt><dd>…</dd></div>
    <div><dt>تستخدمه إزاي</dt><dd><code dir="ltr">…</code></dd></div>
    <div><dt>الجديد فيه</dt><dd>…</dd></div>
  </dl>
  <div class="actions">
    <a class="btn btn-pdf" href="PDF_DRIVE_LINK" target="_blank" rel="noopener noreferrer">الـ PDF على Drive</a>
    <a class="btn btn-code" href="CODE_DRIVE_LINK" target="_blank" rel="noopener noreferrer">ملف الكود</a>
  </div>
</article>
```

- `id` يكون `lNN` (رقمين على الأقل: `l01` … `l63`).
- `data-search` فيه الرقم والعنوان والـ slug وجمل البحث.
- لو مفيش ملف كود تشغيلي، استخدم زرار `ملف الكود` بنفس الكلاس `btn btn-code` بس بنص «مصدر الدرس» ولينك ملف المصدر (زي الدروس 36 و 41 و 49 و 51)، واذكر ده في التذييل لو لزم.

### درس استثنائي

ضيّفه جوّه `#g-special > .cards` (بعد آخر كارت استثنائي). استخدم `class="card special"` و `id="special-…"` و `span.num.special-badge` بنص «استثنائي». زوّد عدّاد «دروس استثنائية» والإجمالي في الهيرو، من غير ما تعدّل نطاق 41–62.

### بعد التعديل

`git add index.html README.md && git commit && git push` على `main`. GitHub Pages بيتبني من جذر `main`. مفيش خطوة Build.
