import { useEffect, useState } from "react";
import { Callout, Chat, CodeBox, Panel, Pill, Section } from "../components/ui";
import { KarimBugHunt } from "../components/FunctionLabs";
import { TroubleshootingWizard } from "../components/SessionLabs";
import { ParallelCallLab } from "../components/FlowAndVisualLabs";
import { ErrorRecoveryLab } from "../components/EngineeringLabs";
import { PY_BAD, PY_GOOD } from "../data/codes";
import { cn } from "../utils/cn";

const BUGS = [
  { n: 1, t: "المفتاح جوه الملف", lines: [7] },
  { n: 2, t: "وصف الأدوات غامض", lines: [12, 22] },
  { n: 3, t: "next من غير default", lines: [49] },
  { n: 4, t: "بيمسك أول نداء بس", lines: [49, 50] },
  { n: 5, t: "المنيو ناقص في اللفة التانية", lines: [59] },
  { n: 6, t: "مفيش ذاكرة للسؤال", lines: [51, 60] },
];

export function S09() {
  return (
    <Section id="s09" num="09" title="عيادة التشخيص: الكود وقع، ولا اشتغل والبوت بايظ؟">
      <Chat who="islam">
        في الشغل الخطأ مش دايماً أحمر. أوقات الكود بيكمّل والعميل بياخد رد غلط، وأوقات بيقع بـ StopIteration وأنا مش فاهم ليه.
      </Chat>
      <Chat who="alaa">
        عشان كده العيادة بخطوتين: يا الكود وقع بحاجة تقدر تقراها، يا الكود «تمام» والبوت هو اللي بايظ. اختار اللي قدامك، وبعدين شوف الأفخاخ التلاتة.
      </Chat>

      <TroubleshootingWizard />

      <Panel title="الـ 3 أفخاخ اللي بيقع فيها كل مبتدئ">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-950">
            <div className="mb-1 font-black">1. افتكرت الموديل نفّذ</div>
            طبعت <code dir="ltr">interaction.output_text</code> بعد اللفة الأولى وطلع فاضي، فافتكرت الموديل عطلان — مع إنه رجّعلك{" "}
            <code dir="ltr">function_call</code> مستنّيك تنفّذه.
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
            <div className="mb-1 font-black">2. لفة تانية من غير ذاكرة</div>
            نسيت <code dir="ltr">previous_interaction_id</code> أو غلطت في <code dir="ltr">call_id</code>. مفيش Error، بس الموديل ناسي العميل سأل على إيه.
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-7 text-sky-950">
            <div className="mb-1 font-black">3. طلب كذا دالة مع بعض</div>
            <code dir="ltr">next()</code> بتمسك أول دالة وتسيب الباقي. لف على كل <code dir="ltr">function_call</code> وارجع نتيجة لكل{" "}
            <code dir="ltr">call_id</code>.
          </div>
        </div>
      </Panel>

      <ParallelCallLab />
      <ErrorRecoveryLab />
    </Section>
  );
}

export function S10() {
  const [bug, setBug] = useState<number | null>(1);
  const [view, setView] = useState<"bad" | "good">("bad");
  const bugLines = bug ? BUGS.find((b) => b.n === bug)!.lines : [];
  const sols = [
    { n: "1", t: "next() واحد ومن غير ذاكرة", v: "مرفوض", pro: "الكود قصير وبيشتغل على جملة التجربة.", con: "بيقع لو العميل سلّم، وبينسى السؤال، وبيتجاهل أي نداء تاني.", c: "border-rose-300 bg-rose-50", b: "bg-rose-600" },
    { n: "2", t: "لو مفيش نداء اطبع النص، وإلا نفّذ أول دالة", v: "للتجربة بس", pro: "بيوقف الـ StopIteration.", con: "لسه بيضيع النداءات المتوازية، وممكن ينسى الذاكرة.", c: "border-amber-300 bg-amber-50", b: "bg-amber-600" },
    { n: "3", t: "لوب + default + call.id + previous_interaction_id", v: "الإنتاج", pro: "سلام من غير كراش، وكل الأوراق بتترجع مربوطة.", con: "أطول بشوية، وده الطبيعي في الشغل.", c: "border-emerald-400 bg-emerald-50", b: "bg-emerald-600" },
  ];

  return (
    <Section id="s10" num="10" title="حكاية برودكشن: اشتغل عندي… ووقع مع أول عميل">
      <Callout tone="warn" title="القصة">
        إسلام جرّب البوت بجملة واحدة: «طلبي رقم A-1042 وصل لفين؟» واشتغل. أول يوم حقيقي، عميل قال «صباح الخير» فالسيرفر وقع بـ StopIteration.
        عميل تاني قال «شوف الطلب والغي لو اتأخر» فاتنفّذت دالة واحدة. واللي سأل عن الطلب خد رد من غير ما البوت يفتكر السؤال.
      </Callout>
      <Chat who="islam">
        بسيطة، هسيب <code dir="ltr">next()</code> زي ما هي. التجربة عدّت!
      </Chat>
      <Chat who="alaa">
        التجربة عدّت لأنك سألت السؤال اللي الموديل هينادي عليه دالة. العميل الحقيقي بيسلّم، وبيطلب حاجتين في جملة، وبيستنى إنك فاكر هو قال إيه.
        دوس على كل غلطة في الكود اللي تحت.
      </Chat>

      <div className="grid gap-4 md:grid-cols-3">
        {sols.map((s) => (
          <div key={s.n} className={cn("flex flex-col rounded-3xl border-2 p-5", s.c)}>
            <div className="mb-2 flex items-center gap-2">
              <span className={cn("flex h-8 w-8 items-center justify-center rounded-full font-black text-white", s.b)}>{s.n}</span>
              <span className={cn("rounded-full px-3 py-0.5 text-xs font-black text-white", s.b)}>{s.v}</span>
            </div>
            <h4 className="mb-3 font-extrabold leading-7">{s.t}</h4>
            <p className="text-sm leading-7 text-emerald-900">{s.pro}</p>
            <p className="text-sm leading-7 text-rose-900">{s.con}</p>
          </div>
        ))}
      </div>

      <Panel title="الكود قبل وبعد">
        <div className="mb-4 flex flex-wrap gap-2">
          <Pill active={view === "bad"} onClick={() => setView("bad")}>قبل — ست غلطات</Pill>
          <Pill active={view === "good"} onClick={() => setView("good")}>بعد — كود الشغل</Pill>
        </div>
        {view === "bad" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {BUGS.map((b) => (
                <button
                  key={b.n}
                  onClick={() => setBug(bug === b.n ? null : b.n)}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-sm font-bold transition",
                    bug === b.n ? "border-rose-500 bg-rose-100 text-rose-900" : "border-slate-300 bg-white hover:border-rose-400"
                  )}
                >
                  ({b.n}) {b.t}
                </button>
              ))}
            </div>
            <CodeBox code={PY_BAD} filename="handle_order_bad.py" badge="قبل الإنتاج" highlightLines={bugLines} accent="#f87171" maxH="26rem" />
          </div>
        ) : (
          <div className="space-y-3">
            <Chat who="alaa">
              المفتاح من البيئة، الوصف بيقول إمتى تتنادى الأداة، ولو مفيش <code dir="ltr">function_call</code> بنطبع النص. لو فيه أكتر من نداء بنرجّع نتيجة لكل{" "}
              <code dir="ltr">call.id</code> ومعاها <code dir="ltr">previous_interaction_id</code>.
            </Chat>
            <CodeBox code={PY_GOOD} filename="handle_order.py" badge="بعد — جاهز للشغل" maxH="26rem" />
          </div>
        )}
      </Panel>

      <Panel title="فين هتشوف Function Calling بكرة؟">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7">
            <div className="mb-1 text-base font-black text-ink">سبّورة</div>
            «عندي كام بنك أسئلة فلسفة؟» الموديل يطلب <code dir="ltr">count_banks(subject="philosophy")</code> ودالتك تعد من الملفات.
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7">
            <div className="mb-1 text-base font-black text-ink">مساعد الحصة</div>
            سؤال عن الدرجة يطلب <code dir="ltr">get_student_grade</code> بعد ما تتأكد إن السائل هو الطالب.
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7">
            <div className="mb-1 text-base font-black text-ink">بيت ذكي</div>
            «حوّل البيت لحفلة» يطلب تلات دوال في نفس اللفة، ولازم تنفّذهم كلهم.
          </div>
        </div>
      </Panel>

      <div className="rounded-3xl bg-gradient-to-br from-ink to-teal-900 p-6 text-white shadow-xl">
        <div className="mb-2 text-sm font-bold text-amber-300">القاعدة الذهبية</div>
        <p className="text-lg leading-9">
          الموديل جرسون معاه منيو. كودك هو المطبخ. لفة أولى ترجّع <b className="text-amber-300">function_call</b>، تراجعها وتنفّذها، ولفة تانية ترجّع{" "}
          <b className="text-amber-300">function_result</b> مربوطة بـ <b className="text-amber-300">call.id</b> و{" "}
          <b className="text-amber-300">previous_interaction_id</b>.
        </p>
      </div>
    </Section>
  );
}

export function S11() {
  return (
    <Section id="s11" num="11" title="بلاغ كريم: الكود شغال والبوت ناسي">
      <Chat who="alaa">
        قبل ما نقفل، كريم من فريق الدعم باعت بلاغ من الإنتاج. مفيش Traceback، والبوت مش فاكر العميل سأل على إيه. دور على الغلطتين.
      </Chat>
      <KarimBugHunt />
    </Section>
  );
}

const QUIZ = [
  {
    q: "لو العميل سأل «طلبي رقم A-1042 وصل لفين؟»، إيه اللي بيرجعلك في اللفة الأولى؟",
    opts: [
      "الرد النهائي جاهز في output_text لأن الموديل دخل الداتابيز",
      "خطوة function_call فيها الاسم والـ arguments و id، و output_text فاضي",
      "كود بايثون يتنفّذ بـ eval()",
      "باسورد الداتابيز عشان الموديل يكمّل لوحده",
    ],
    ans: 1,
    why: "الموديل مش بينفّذ الدالة. بيرجّع طلب نداء، وكودك هو اللي يشتغل.",
  },
  {
    q: "ليه بنبعت previous_interaction_id و call_id الاتنين؟",
    opts: [
      "واحد احتياطي لو التاني ضاع",
      "الأول بيكمل المحادثة، والتاني يربط النتيجة بالنداء الصح",
      "عشان السعر يقل للنص",
      "عشان الموديل يقدر يكتب في الداتابيز",
    ],
    ans: 1,
    why: "من غير previous_interaction_id ينسى السؤال. من غير call_id مش يعرف النتيجة بتاعة أنهي دالة، وخصوصاً لو فيه نداءات متوازية.",
  },
  {
    q: "العميل قال «صباح الخير» وكتبت next() من غير default. إيه اللي يحصل؟",
    opts: [
      "ترجع None لوحدها",
      "تقع بـ StopIteration لأن مفيش function_call",
      "الموديل يتجبر ينادي دالة",
      "السيرفر يرد 429",
    ],
    ans: 1,
    why: "الحل: next((...), None) ولو النتيجة None اطبع output_text.",
  },
  {
    q: "إيه الفرق الأشهر بين Gemini و OpenAI في arguments؟",
    opts: [
      "في Gemini dict جاهز، وفي OpenAI و OpenRouter نص JSON محتاج json.loads()",
      "في OpenAI مش محتاج ترجع call_id",
      "في Gemini الموديل هو اللي بينفّذ الدالة",
      "مفيش فرق، الاتنين بيرجعوا نص",
    ],
    ans: 0,
    why: "لو نسيت json.loads() هتبعت نص لدالة مستنية قاموس.",
  },
  {
    q: "tool_choice = none يعني إيه؟",
    opts: [
      "الموديل يختار أداة عشوائية",
      "الأدوات مقفولة في اللفة دي والرد يبقى نص",
      "الموديل ينفّذ الدالة على سيرفر جوجل",
      "previous_interaction_id يتمسح",
    ],
    ans: 1,
    why: "none مفيدة لما تحب تمنع أي أكشن في لفة حساسة. any بالعكس بتجبر النداء.",
  },
  {
    q: "ليه بنخلّي الأدوات النشطة حوالي 10–20؟",
    opts: [
      "الـ SDK بيرفض أكتر من 20",
      "الموديل يحتار، وتعريف كل أداة بيتاكل من توكنز الدخل في كل طلب",
      "عشان call_id يبقى أقصر",
      "القاعدة دي للـ Free Tier بس",
    ],
    ans: 1,
    why: "المنيو جزء من الطلب. كل ما زاد، الاختيار يضعف والفاتورة تزيد.",
  },
];

const QUIZ_KEY = "fc-guide-quiz-v2";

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

  const score = ans.filter((a, i) => a === QUIZ[i].ans).length;
  const done = ans.every((a) => a !== null);

  return (
    <Panel title="اختبر نفسك" badge={`${score}/${QUIZ.length}`} className="mb-20">
      <div className="space-y-5">
        {QUIZ.map((q, i) => (
          <div key={i}>
            <div className="mb-2 font-bold">
              {i + 1}. {q.q}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.opts.map((o, k) => {
                const picked = ans[i] === k;
                const show = ans[i] !== null;
                return (
                  <button
                    key={k}
                    disabled={show}
                    onClick={() => setAns(ans.map((x, j) => (j === i ? k : x)))}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-right text-sm transition",
                      !show && "border-slate-200 hover:border-teal-500",
                      show && k === q.ans && "border-emerald-500 bg-emerald-50 font-bold",
                      show && picked && k !== q.ans && "border-rose-500 bg-rose-50"
                    )}
                  >
                    <span dir="auto">{o}</span>
                  </button>
                );
              })}
            </div>
            {ans[i] !== null && <p className="mt-1 text-sm text-slate-600">{q.why}</p>}
          </div>
        ))}
      </div>
      {done && (
        <div className="mt-5 rounded-2xl bg-ink p-4 text-center text-lg font-black text-amber-300">
          {score === QUIZ.length
            ? "خلّصت الجلسة من غير غلطة."
            : score >= 4
              ? "كويس. راجع النقط اللي اتعلّمت بالأحمر."
              : "ارجع للمعامل وجرّب العيادة تاني."}
          <button onClick={() => setAns(QUIZ.map(() => null))} className="mr-4 rounded-lg bg-white/10 px-3 py-1 text-sm text-white">
            إعادة
          </button>
        </div>
      )}
    </Panel>
  );
}

const GLOSSARY = [
  { term: "Function Calling (Tool Calling)", ar: "الموديل يطلب من كودك ينادي دالة بقيم محددة بدل ما يألف الإجابة." },
  { term: "Function Declaration (المنيو)", ar: "الاسم والوصف و JSON Schema. ده كل اللي الموديل شايفه." },
  { term: "JSON Schema", ar: "عقد بيوصف نوع الحقول وإيه المطلوب." },
  { term: "function_call", ar: "خطوة في اللفة الأولى فيها id و name و arguments." },
  { term: "function_result", ar: "النتيجة اللي كودك بيرجعها في اللفة التانية مربوطة بـ call_id." },
  { term: "previous_interaction_id", ar: "معرّف اللفة الأولى، بيدّي الموديل ذاكرة السؤال." },
  { term: "Parallel Function Calling", ar: "أكتر من دالة في نفس الرد. لازم نتيجة لكل call_id." },
  { term: "tool_choice", ar: "auto يقرر، any يتجبر ينادي، none يمنع الأدوات في اللفة دي." },
  { term: "Least Privilege", ar: "أقل صلاحية للدالة، ومراجعة للـ arguments قبل التنفيذ." },
  { term: "Stateless (store=False)", ar: "جوجل مش بتحفظ القعدة، وإنت اللي تبعت التاريخ كامل." },
];

const OFFICIAL_DOCS = [
  { title: "Gemini Function Calling Guide", url: "https://aistudio.google.com/docs/function-calling" },
  { title: "Tool Combination Guide", url: "https://aistudio.google.com/docs/tool-combination" },
  { title: "Interactions API Overview", url: "https://aistudio.google.com/docs/interactions-overview" },
  { title: "OpenAI Function Calling (Responses API)", url: "https://developers.openai.com/api/docs/guides/function-calling" },
  { title: "OpenRouter Tool Calling", url: "https://openrouter.ai/docs/guides/features/tool-calling" },
  { title: "What's New in Gemini 4 Hydrogen", url: "https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen" },
  { title: "Gemini 4 Hydrogen Model & Pricing", url: "https://aistudio.google.com/docs/models/gemini-4-hydrogen" },
  { title: "Gemini API Key Setup", url: "https://aistudio.google.com/docs/api-key" },
  { title: "Gemini API Versions Reference", url: "https://aistudio.google.com/api-reference/api-versions" },
];

export function S12() {
  const [query, setQuery] = useState("");
  const filtered = GLOSSARY.filter(
    (g) => g.term.toLowerCase().includes(query.trim().toLowerCase()) || g.ar.includes(query.trim())
  );

  return (
    <Section id="s12" num="12" title="القاموس والمصادر الرسمية">
      <Panel title="الدروس الجاية في السلسلة">
        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["درس 02", "Structured Outputs", "JSON ثابت من غير استدعاء دالة"],
            ["درس 08", "Web Search", "أداة google_search للمعلومات العامة"],
            ["درس 14", "Conversation State", "الذاكرة و Stateless بعمق"],
            ["درس 20", "Rate Limits", "لفتين لكل سؤال على الـ quota"],
            ["درس 50", "Tool Retrieval", "أكتر من 50 أداة وتخلّي 10–20 نشطة"],
          ].map(([num, name, desc]) => (
            <div key={num} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-black text-teal-700">{num}</div>
              <div className="font-mono text-xs font-extrabold text-ink" dir="ltr">{name}</div>
              <div className="mt-1 text-xs leading-6 text-slate-600">{desc}</div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="قاموس الدرس" badge="قابل للبحث">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث: call_id أو Stateless"
          className="mb-4 w-full rounded-xl border border-slate-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none"
        />
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((g) => (
            <div key={g.term} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-7">
              <div className="font-mono font-black text-teal-800" dir="ltr">{g.term}</div>
              <div className="text-slate-700">{g.ar}</div>
            </div>
          ))}
        </div>
      </Panel>

      <p className="text-slate-600">الأسماء والأكواد والأسعار في الدرس متراجعة من التوثيق الرسمي يوم 10 ديسمبر 2026:</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {OFFICIAL_DOCS.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow"
            >
              <div className="mb-1 font-bold text-ink">{s.title}</div>
              <div className="break-all font-mono text-xs text-teal-700" dir="ltr">{s.url}</div>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
