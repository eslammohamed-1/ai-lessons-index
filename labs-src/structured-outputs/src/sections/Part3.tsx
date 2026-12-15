import { useEffect, useState } from "react";
import { Chat, Panel, Section } from "../components/ui";
import { HebaBugHunt, TroubleshootingWizard } from "../components/StructuredLabs";
import { cn } from "../utils/cn";

export function S09() {
  return (
    <Section id="s09" num="09" title="عيادة التشخيص">
      <Chat who="islam">السكربت ساعات يقع، وساعات يعدّي داتا شكلها مظبوط وهي غلط.</Chat>
      <Chat who="alaa">اختار العَرَض. في الاتنين السبب غالبًا إن القانون ناقص، أو إن المعنى متساب لكودك وإنت متسئلتش.</Chat>
      <TroubleshootingWizard />
      <Panel title="تلات أفخاخ">
        <div className="grid items-stretch gap-3 md:grid-cols-3 text-sm leading-7">
          <div className="rounded-2xl bg-rose-50 p-4">الخانات مكتوبة في الـ <code>prompt</code> بس. الرد ممكن يتلف بعلامات الكود قبل النص وبعده.</div>
          <div className="rounded-2xl bg-amber-50 p-4"><code>Field(min_length=3)</code> السيرفر يشيلها بهدوء. <code>Pydantic</code> بس اللي هيمسكها على الرد.</div>
          <div className="rounded-2xl bg-sky-50 p-4">الـ <code>schema</code> بست مستويات يرجع <code>400</code>. الحل تفلّطح الفورم، مش تعيد المحاولة.</div>
        </div>
      </Panel>
    </Section>
  );
}

export function S10() {
  return (
    <Section id="s10" num="10" title="فين هتستخدم الفورم بكرة">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border bg-white p-5 text-sm leading-7">
          <h3 className="mb-2 text-lg font-black">سبّورة</h3>
          ورقة أسئلة مصوّرة ترجع سؤال فيه المتن والاختيارات، والإجابة واحدة من «أ» أو «ب» أو «ج» أو «د». التذكرة تدخل بنك الأسئلة لأن القسم من قايمة مقفولة.
        </div>
        <div className="rounded-3xl border bg-white p-5 text-sm leading-7">
          <h3 className="mb-2 text-lg font-black">تدقيق الكتاب</h3>
          كل فقرة ترجع نوع الغلط من قايمة: ترقيم، نحو، إملاء، ومعاها الإصلاح. كودك يتأكد إن السطر موجود فعلًا في الملف.
        </div>
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-ink to-teal-900 p-6 text-white">
        <div className="mb-2 text-sm font-bold text-amber-300">القاعدة الذهبية</div>
        <p className="text-lg leading-9">
          الـ <code className="text-amber-200">prompt</code> بيطلب. <code className="text-amber-200">response_format</code> بيفرض. <code className="text-amber-200">class</code> واحد مصدر للشكل وللتحقق. الشكل مضمون، والمعنى عليك.
        </p>
      </div>
    </Section>
  );
}

export function S11() {
  return (
    <Section id="s11" num="11" title="بلاغ هبة: الداشبورد متلخبطة">
      <Chat who="alaa">
        هبة من الداشبورد: السكربت ساعات يقع وهو بيفك النص، وساعات يعدّي نفس القسم بأكتر من تهجئة. فيه سببين. دور عليهم قبل الحل.
      </Chat>
      <HebaBugHunt />
    </Section>
  );
}

const QUIZ = [
  {
    q: "كتبت في الـ prompt «رجّع JSON بس» ومن غير response_format. إيه اللي ممكن يحصل؟",
    opts: ["الرد JSON سليم كل مرة", "غالبًا JSON، وممكن يتلف أو ينقص حقل", "السيرفر يرجّع 400 فورًا", "الموديل ينفّذ الدالة"],
    a: 1,
    e: "الرجاء مش ضمان. response_format هو اللي بيقفل الشكل.",
  },
  {
    q: "ليه category معمولة Literal مش str؟",
    opts: ["عشان الكود أقصر", "عشان القيمة تبقى واحدة من قايمة مقفولة", "عشان السعر يقل", "عشان تقدر تبقى null"],
    a: 1,
    e: "str يقبّل Shipping وشحن و shipping كأقسام مختلفة.",
  },
  {
    q: "الـ API رجّع JSON مطابق للـ schema. يبقى مش محتاج أتأكد من حاجة؟",
    opts: ["أيوه، خلّص", "لأ، المعنى عليك: urgency ممكن يبقى برا المدى", "بس لو استخدمت OpenAI", "لو حطيت minLength"],
    a: 1,
    e: "الشكل مضمون. القيمة الصادقة والمنطقية سؤال كودك.",
  },
  {
    q: "إمتى Function Calling بدل Structured Outputs؟",
    opts: ["لما عايز JSON", "لما الموديل محتاج يطلب فعل أو داتا من كودك", "لما الفورم صغير", "لما الرد إنجليزي"],
    a: 1,
    e: "Structured Outputs لما الرد نفسه هو الداتا. Function Calling لما فيه فعل عندك.",
  },
  {
    q: "1 <= 9 <= 5 في JavaScript تطلع إيه؟",
    opts: ["false", "true", "Error", "undefined"],
    a: 1,
    e: "بتتقري (1 <= 9) <= 5 يعني true <= 5. في JS اكتبها بشرطين و &&.",
  },
  {
    q: "الفورم عميق والسيرفر رجّع 400. تعمل إيه؟",
    opts: ["أعيد المحاولة", "أفلّطح الفورم وأقصّر الأسامي", "أشيل response_format", "أزوّد الـ temperature"],
    a: 1,
    e: "400 غلط في الطلب. نفس الـ schema هيرجع نفس الرفض.",
  },
];

const QUIZ_KEY = "so-guide-quiz-v1";

export function Quiz() {
  const [ans, setAns] = useState<(number | null)[]>(() => {
    try {
      const saved = localStorage.getItem(QUIZ_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as (number | null)[];
        if (Array.isArray(parsed) && parsed.length === QUIZ.length) return parsed;
      }
    } catch {
      /* ignore */
    }
    return QUIZ.map(() => null);
  });
  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_KEY, JSON.stringify(ans));
    } catch {
      /* ignore */
    }
  }, [ans]);
  const score = ans.filter((a, i) => a === QUIZ[i].a).length;
  const done = ans.every((a) => a !== null);
  return (
    <Panel title="اختبر نفسك" badge={`${score}/${QUIZ.length}`} className="mb-20">
      <div className="space-y-5">
        {QUIZ.map((q, i) => (
          <div key={q.q}>
            <div className="mb-2 font-bold">{i + 1}. {q.q}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.opts.map((o, k) => {
                const show = ans[i] !== null;
                return (
                  <button key={o} disabled={show} onClick={() => setAns(ans.map((x, j) => (j === i ? k : x)))} className={cn("rounded-xl border px-3 py-2 text-right text-sm", !show && "hover:border-teal-500", show && k === q.a && "border-emerald-500 bg-emerald-50 font-bold", show && ans[i] === k && k !== q.a && "border-rose-500 bg-rose-50")}>
                    {o}
                  </button>
                );
              })}
            </div>
            {ans[i] !== null && <p className="mt-1 text-sm text-slate-600">{q.e}</p>}
          </div>
        ))}
      </div>
      {done && (
        <div className="mt-5 rounded-2xl bg-ink p-4 text-center font-black text-amber-300">
          {score === QUIZ.length ? "خلّصت من غير غلطة." : score >= 4 ? "كويس. راجع الأحمر." : "ارجع للعيادة وجرّب تاني."}
          <button onClick={() => setAns(QUIZ.map(() => null))} className="mr-4 rounded-lg bg-white/10 px-3 py-1 text-sm text-white">إعادة</button>
        </div>
      )}
    </Panel>
  );
}

const GLOSSARY = [
  ["Structured Outputs", "الرد يمشي على JSON Schema إنت تبعته في response_format."],
  ["JSON Schema", "وصف الأنواع والخانات الإجبارية والقوايم المقفولة."],
  ["Pydantic / BaseModel", "class في بايثون يطلّع schema ويتحقق من الرد."],
  ["Zod", "المقابل في JavaScript: validator من الـ schema."],
  ["type hint", "توضيح النوع. Pydantic هو اللي بيفرضه."],
  ["Literal / enum", "قايمة مقفولة من القيم المسموحة."],
  ["constrained decoding", "السيرفر بيقفل أي توكن يخرّج الـ schema."],
  ["ValidationError", "غلطة Pydantic لما الداتا متطابقش القالب."],
  ["MIME type", "بطاقة نوع الداتا. هنا application/json."],
  ["400 INVALID_ARGUMENT", "الطلب مرفوض، غالبًا الفورم كبير. صلّحه ومتعملش retry."],
];

const DOCS = [
  ["Gemini Structured Outputs", "https://ai.google.dev/gemini-api/docs/structured-output"],
  ["Gemini Interactions overview", "https://ai.google.dev/gemini-api/docs/interactions"],
  ["Pydantic JSON Schema", "https://docs.pydantic.dev/latest/concepts/json_schema/"],
  ["Pydantic Models", "https://docs.pydantic.dev/latest/concepts/models/"],
  ["OpenAI Structured Outputs", "https://developers.openai.com/api/docs/guides/structured-outputs"],
  ["OpenRouter Structured Outputs", "https://openrouter.ai/docs/guides/features/structured-outputs"],
];

export function S12() {
  const [query, setQuery] = useState("");
  const filtered = GLOSSARY.filter(([term, ar]) => term.toLowerCase().includes(query.toLowerCase()) || ar.includes(query));
  return (
    <Section id="s12" num="12" title="القاموس والمصادر">
      <Panel title="الدروس اللي حوالي الدرس ده">
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-2xl bg-slate-50 p-3"><b>درس 01</b><p>Function Calling: نفس الـ schema، بس لمدخلات دالة.</p></div>
          <div className="rounded-2xl bg-slate-50 p-3"><b>درس 03</b><p>Thinking: الجاي في السلسلة.</p></div>
          <div className="rounded-2xl bg-slate-50 p-3"><b>درس 05</b><p>Streaming: قطع JSON تبقى valid partial JSON.</p></div>
        </div>
      </Panel>
      <Panel title="القاموس">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث: Literal أو 400" className="mb-3 w-full rounded-xl border px-3 py-2 text-sm" />
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map(([term, ar]) => (
            <div key={term} className="rounded-2xl border p-3 text-sm leading-7">
              <div className="font-mono font-black text-teal-800" dir="ltr">{term}</div>
              {ar}
            </div>
          ))}
        </div>
      </Panel>
      <ul className="grid gap-3 md:grid-cols-2">
        {DOCS.map(([t, u]) => (
          <li key={u}>
            <a href={u} target="_blank" rel="noreferrer" className="block rounded-2xl border bg-white p-4 hover:border-teal-500">
              <div className="font-bold">{t}</div>
              <div className="mt-1 break-all font-mono text-xs text-teal-700" dir="ltr">{u}</div>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
