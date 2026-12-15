import { useState } from "react";
import { Callout, Chat, Panel, Pill, Section } from "../components/ui";
import { cn } from "../utils/cn";
import { ProjectBlueprint } from "../components/ProjectBlueprint";
import { InfoBox, RoundTripSim, ToolsCostCalc } from "../components/FunctionLabs";
import { AnimatedDataFlow, DescriptionClarityLab, ToolChoiceTripleLab, ToolOverloadRadar } from "../components/FlowAndVisualLabs";
import { BeTheModelGame } from "../components/EngineeringLabs";

const DOC_QUOTES = [
  {
    id: 1,
    en: "Function calling lets you connect Gemini models to external tools and APIs. Instead of generating text responses, the model understands when to call specific functions and provides the necessary parameters to execute real-world actions.",
    ar: "الـ Function Calling بيوصّل الموديل بأدواتك والـ APIs بتاعتك. الموديل بيفهم «إمتى» ينادي دالة، ويدّيك القيم (parameters) اللي تشغّلها بيها.",
    codeRef: "السطر 27–31: tools=[get_order_status]",
    islam: "يعني الموديل بيقدر ينادي دوالي لوحده؟",
    alaa: "اقرأ الجملة اللي بعديها على طول — هي اللي بتحسم الموضوع!",
  },
  {
    id: 2,
    en: "Note: The model doesn't execute the function itself — it returns the function name and arguments, and your application handles execution.",
    ar: "ملحوظة حاسمة: الموديل مش بينفّذ الدالة بنفسه — بيرجّعلك «اسم الدالة» و«الـ arguments» بس، وتطبيقك إنت اللي بينفّذ.",
    codeRef: "السطر 34–35: call = next(...) ثم lookup_order(**call.arguments)",
    islam: "يعني داتا العملاء بتاعتي عمرها ما بتخرج من سيرفري غير في النتيجة اللي أنا بختار أبعتها؟",
    alaa: "بالظبط! الموديل جرسون معاه المنيو؛ المطبخ (الداتابيز والكود) عندك إنت بس.",
  },
  {
    id: 3,
    en: "Function declarations define the interface of your tools (name, description, and JSON Schema for parameters). Clear descriptions help the model decide when and how to call them.",
    ar: "الـ Function Declaration (المنيو) بيحدد واجهة أدواتك: الاسم، والوصف، وـ JSON Schema للـ parameters. الوصف الواضح هو اللي بيخلّي الموديل يختار صح.",
    codeRef: "السطر 8–19: قاموس get_order_status",
    islam: "يعني الـ description مش تعليق للزينة؟",
    alaa: "ده أهم سطر في المنيو كله! الموديل مش شايف كود دالتك — شايف الـ description بس.",
  },
  {
    id: 4,
    en: "Send the function result back as a function_result with the matching call_id and previous_interaction_id to continue the conversation.",
    ar: "ابعت نتيجة الدالة كـ function_result مربوطة بنفس الـ call_id ومعاها previous_interaction_id عشان تكمل نفس المحادثة.",
    codeRef: "السطر 38–48: call_id=call.id و previous_interaction_id=interaction.id",
    islam: "ليه لازم الاتنين مع بعض؟ مش كفاية previous_interaction_id؟",
    alaa: "previous_interaction_id بيقول «إحنا في نفس القعدة»، و call_id بيقول «النتيجة دي بتاعة أنهي طلب بالظبط» — خصوصاً لو طلب دالتين مع بعض.",
  },
  {
    id: 5,
    en: "Pass tools on every request where the model may need them — tools are scoped to each request.",
    ar: "ابعت tools في كل طلب الموديل ممكن يحتاجهم فيه — الأدوات بتاعة الطلب ده بس ومش بتتحفظ لوحدها.",
    codeRef: "السطر 30 و السطر 46: tools=[get_order_status]",
    islam: "حتى في اللفة التانية؟",
    alaa: "أيوه! في اللفة التانية ممكن الموديل يلاقي إن النتيجة محتاجة أداة تانية، أو يتحقق من تعريف الأداة.",
  },
  {
    id: 6,
    en: "Parallel function calling: the model may emit multiple function_call steps in a single response. Execute all of them and return one function_result per call_id.",
    ar: "النداء المتوازي (Parallel): الموديل ممكن يطلب أكتر من دالة في نفس الرد. نفّذهم كلهم ورجّع function_result لكل call_id.",
    codeRef: "مهم في الـ Production: لف على كل function_call في interaction.steps",
    islam: "يعني لو قلتله «شغّل المزيكا ووطي النور» يطلب الاتنين في لفة واحدة؟",
    alaa: "بالظبط، وده بيوفر وقت وفلوس بدل ما يلف لفتين ورا بعض.",
  },
  {
    id: 7,
    en: "Control tool usage with tool_choice: auto (default), any (force a function call), or none (disable function calls for this turn). Keep active set to 10-20 tools maximum.",
    ar: "تحكّم في قرار الموديل بـ tool_choice: يا auto (الافتراضي)، يا any (اجبره ينادي أداة)، يا none (امنع الأدوات في اللفة دي). وخلّي عدد الأدوات من 10 لـ 20 بالكتير.",
    codeRef: "جرّبها بنفسك في محاكي اللفتين وحاسبة التكلفة تحت!",
    islam: "ليه 10–20 بالكتير؟",
    alaa: "أكتر من كده الموديل يحتار ويختار دالة غلط، وكمان المنيو بيتحسب توكنز دخل في كل طلب!",
  },
];

const ROADMAP = [
  { n: "1", t: "نفهم الفكرة قبل أي سطر", d: "المطعم: الجرسون والمنيو والمطبخ، وليه الموديل ممنوع يلمس الداتابيز.", to: "s02", c: "from-amber-500 to-orange-600" },
  { n: "2", t: "الدوكس واللفتين", d: "سبع جمل من التوثيق، ودايجرام يوريك الحزمة وهي ماشية بين العميل وكودك وGemini.", to: "s03", c: "from-teal-500 to-emerald-600" },
  { n: "3", t: "كود Python ومصنع الكود", d: "الكود متشرّح حتة حتة، ومصنع يبني الطلب من الاختيارات قدامك.", to: "s06", c: "from-sky-500 to-indigo-600" },
  { n: "4", t: "العيادة وحكاية البرودكشن", d: "تشخيص في خطوتين، وكود قبل وبعد من أول يوم الشغل الحقيقي.", to: "s09", c: "from-rose-500 to-pink-600" },
];

export function S01() {
  return (
    <Section id="s01" num="01" title="لو طلبوا منك تبني المشروع: ارسم الهيكل الأول">
      <Chat who="islam">
        المدير بعت التاسك: «اعمل بوت خدمة عملاء. العميل يسأل طلبه وصل لفين، والرد ييجي من Gemini. ومتديهوش الداتابيز.»
        أفتح ملف وأكتب <code dir="ltr">interactions.create</code> على طول؟
      </Chat>
      <Chat who="alaa">
        لأ. قبل أي سطر ارسم هيكل المشروع: مين بيملك الشات، ومين بيملك الداتابيز، والسهم اللي ممنوع يترسم.
        دوس «ابدأ الرسم»، وبعدين دوس على كل صندوق.
      </Chat>
      <ProjectBlueprint />
      <div className="grid gap-4 sm:grid-cols-2">
        {ROADMAP.map((c) => (
          <a
            key={c.n}
            href={`#${c.to}`}
            className="group relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className={cn("absolute -left-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 transition group-hover:scale-150", c.c)} />
            <div className={cn("mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-lg font-black text-white", c.c)}>{c.n}</div>
            <h3 className="mb-1 text-lg font-extrabold text-ink">{c.t}</h3>
            <p className="text-sm leading-7 text-slate-600">{c.d}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}

const ROOMS = [
  { id: "guest", x: 36, title: "الزبون", sub: "المستخدم", body: "بيكلم الجرسون بس. مش بيبعت باسورد الداتابيز، ومش داخل المطبخ." },
  { id: "waiter", x: 268, title: "الجرسون", sub: "Gemini", body: "معاه المنيو (tools). بيكتب ورقة طلب function_call فيها الاسم والقيم، ومش بينفّذ." },
  { id: "kitchen", x: 500, title: "المطبخ", sub: "كودك", body: "الدالة الحقيقية والداتابيز ورا الحيطة. هو الوحيد اللي بينفّذ ويرجّع function_result." },
] as const;

function RestaurantDiagram() {
  const [room, setRoom] = useState<(typeof ROOMS)[number]["id"]>("waiter");
  const active = ROOMS.find((r) => r.id === room)!;
  return (
    <Panel title="خريطة المطعم: دوس على الطرف" badge="SVG">
      <svg viewBox="0 0 760 220" className="h-auto w-full" role="img" aria-label="خريطة المطعم">
        <rect x="8" y="16" width="744" height="188" rx="24" fill="#0f172a" />
        <line x1="480" y1="40" x2="480" y2="186" stroke="#fb7185" strokeWidth="4" strokeDasharray="7 6" />
        <text x="480" y="36" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">حيطة الأمان</text>
        <path d="M236 104 H268" stroke="#2dd4bf" strokeWidth="3" markerEnd="url(#fc-room-arrow)" />
        <path d="M468 104 H500" stroke="#fbbf24" strokeWidth="3" markerEnd="url(#fc-room-arrow-amber)" />
        <defs>
          <marker id="fc-room-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0 0 L6 3 L0 6 Z" fill="#2dd4bf" />
          </marker>
          <marker id="fc-room-arrow-amber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0 0 L6 3 L0 6 Z" fill="#fbbf24" />
          </marker>
        </defs>
        {ROOMS.map((r) => {
          const on = r.id === room;
          return (
            <g key={r.id} onClick={() => setRoom(r.id)} className="cursor-pointer">
              <rect
                x={r.x}
                y="70"
                width="200"
                height="88"
                rx="18"
                fill={on ? "#134e4a" : "#111827"}
                stroke={on ? "#fbbf24" : "#334155"}
                strokeWidth={on ? 3 : 1.5}
              />
              <text x={r.x + 100} y="108" textAnchor="middle" fill="#f8fafc" fontSize="18" fontWeight="800">{r.title}</text>
              <text x={r.x + 100} y="132" textAnchor="middle" fill="#94a3b8" fontSize="13">{r.sub}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-2">
        {ROOMS.map((r) => (
          <Pill key={r.id} active={room === r.id} onClick={() => setRoom(r.id)}>{r.title}</Pill>
        ))}
      </div>
      <p className="mt-3 text-sm leading-7 text-slate-700">{active.body}</p>
    </Panel>
  );
}

export function S02() {
  const [mode, setMode] = useState<"without" | "with">("with");
  return (
      <Section id="s02" num="02" title="الحكاية قبل أي سطر كود — المطعم: الجرسون والمنيو والمطبخ">
        <Chat who="islam">
          أنا بعمل بوت خدمة عملاء لمتجر إلكتروني. العميل يسأله: «طلبي رقم A-1042 وصل لفين؟». لو سألت الموديل على طول،
          يا إما يقول «معرفش»، يا إما يألف تاريخ شحن من دماغه! أعمل إيه؟ أديله باسورد الداتابيز؟
        </Chat>
        <Chat who="alaa">
          لأ طبعاً! عمرك ما تدّي الموديل باسورد داتابيز. تخيّل <b>مطعم</b>: الزبون (المستخدم) بيكلم <b>الجرسون</b> (الموديل).
          الجرسون في إيده <b>منيو</b> (وصف الدوال — <code dir="ltr">tools</code>)، وممنوع يدخل <b>المطبخ</b> (كودك والداتابيز بتاعتك).
          لما الزبون يطلب «كشري وسط»، الجرسون مش بيطبخه؛ بيكتب ورقة طلب (<code dir="ltr">function_call</code>) ويدّيها للمطبخ.
          المطبخ يطبخ ويطلّع الطبق (<code dir="ltr">function_result</code>)، والجرسون يقدّمه للزبون بكلام لطيف!
        </Chat>

        <RestaurantDiagram />
        <Panel title="🍽️ قارن بنفسك: من غير Function Calling vs مع Function Calling" badge="فكرة الدرس في 10 ثواني">
          <div className="mb-4 flex gap-2">
            <Pill active={mode === "without"} onClick={() => setMode("without")}>
              ❌ من غير Function Calling
            </Pill>
            <Pill active={mode === "with"} onClick={() => setMode("with")}>
              ✅ مع Function Calling
            </Pill>
          </div>

          {mode === "without" ? (
            <div className="fade-up space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-950">
              <div><b>👤 العميل:</b> طلبي رقم A-1042 وصل لفين؟</div>
              <div><b>🤖 الموديل (معزول عن داتابيزك):</b> «عذراً، لا أملك صلاحية الوصول لقاعدة بيانات الطلبات» (أو الأسوأ: يهلوس ويقولك «هيوصل بكرة» وهو مش عارف!).</div>
              <div className="rounded-xl bg-white/80 p-3 text-xs font-bold">
                المشكلة: الموديل متدرّب على معلومات قديمة ومش شايف الداتابيز الخاصة بتاعتك.
              </div>
            </div>
          ) : (
            <div className="fade-up grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7">
                <div className="mb-1 font-black text-amber-900">1. المنيو (عند الموديل)</div>
                <p>ورقة وصف فيها اسم الدالة <code dir="ltr">get_order_status</code> ووصفها وبتاخد <code dir="ltr">order_id</code>. <b>مش الكود نفسه!</b></p>
              </div>
              <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-7">
                <div className="mb-1 font-black text-teal-900">2. المطبخ (عندك إنت)</div>
                <p>دالتك <code dir="ltr">lookup_order</code> اللي بتقرا من داتابيزك وترجّع <code dir="ltr">{`{"status":"shipped"}`}</code>. الموديل مش بيلمسها أبداً.</p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-7">
                <div className="mb-1 font-black text-sky-900">3. الجرسون يرد للعميل</div>
                <p>الموديل ياخد النتيجة ويصيغها: «طلبك رقم A-1042 اتشحن وهيوصل يوم 12 نوفمبر 2026!»</p>
              </div>
            </div>
          )}
        </Panel>

        <Callout tone="tip" title="الجملة اللي لازم تحفرها في دماغك">
          الـ <b>Function Calling</b> مش معناه إن الموديل بيشغّل كودك. معناه إن الموديل <b>بيقترح</b> تنادي أنهي دالة وبأنهي قيم،
          وكودك إنت اللي بيراجع، وينفّذ، ويرجّع النتيجة.
        </Callout>
        <BeTheModelGame />
      </Section>
  );
}

export function S03() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const q = DOC_QUOTES[quoteIdx];
  return (
      <Section id="s03" num="03" title="اقرأ الدوكس الرسمية جملة جملة — ومش هتتوه في أي SDK تاني">
        <Chat who="alaa">
          قبل ما نكتب سطر كود واحد، فيه عادة سينيور هتفرق معاك طول حياتك: <b>اقرأ الـ 7 جمل الأساسية من دوكس Google الرسمية</b>
          وترجم كل جملة لسطر كود. اختار أي جملة تحت وشوف بتتحول لإيه في الكود:
        </Chat>

        <Panel title="📖 مستكشف جمل الدوكس الرسمية (7 قواعد ذهبية)" badge={`جملة ${quoteIdx + 1} من ${DOC_QUOTES.length}`}>
          <div className="mb-4 flex flex-wrap gap-2">
            {DOC_QUOTES.map((item, i) => (
              <Pill key={item.id} active={i === quoteIdx} onClick={() => setQuoteIdx(i)} className="px-3 py-1 text-xs">
                جملة {item.id}
              </Pill>
            ))}
          </div>

          <div key={quoteIdx} className="fade-up space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-white" dir="ltr">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Google AI Studio · Function Calling Docs
              </div>
              <p className="font-mono text-sm leading-7 text-slate-100">"{q.en}"</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-7 text-teal-950">
                <div className="mb-1 font-black">🗣️ الترجمة بالمصري</div>
                {q.ar}
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
                <div className="mb-1 font-black">💻 مكانها في الكود</div>
                <code className="font-mono text-xs" dir="ltr">{q.codeRef}</code>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <Chat who="islam">{q.islam}</Chat>
              <Chat who="alaa">{q.alaa}</Chat>
            </div>
          </div>
        </Panel>
        <DescriptionClarityLab />
        <ToolChoiceTripleLab />
      </Section>
  );
}

export function S04() {
  return (
      <Section id="s04" num="04" title="رحلة سؤال العميل — ليه بتاخد «لفتين» مش لفة واحدة؟">
        <Chat who="islam">
          ثانية واحدة يا علاء، هو أنا ببعت لـ Gemini مرتين عشان سؤال واحد؟ مش ده بطيء؟
        </Chat>
        <Chat who="alaa">
          لأ ده هو التصميم المقصود! في <b>اللفة الأولى</b> الموديل بيفهم السؤال ويطلب البيانات. في النص <b>كودك</b> يجيب البيانات من الداتابيز.
          وفي <b>اللفة التانية</b> الموديل ياخد البيانات ويصيغ الرد البشري. جرّب المحاكي: غيّر رسالة العميل،
          وجرّب تنسى <code dir="ltr">previous_interaction_id</code> وشوف الكارثة الصامتة. مقارنة <code dir="ltr">tool_choice</code> فاتت في قسم الدوكس.
        </Chat>

        <AnimatedDataFlow />
        <RoundTripSim />
      </Section>
  );
}

export function S05() {
  return (
      <Section id="s05" num="05" title="إمتى تستخدم Function Calling — وإمتى متستخدموش + التكلفة">
        <Chat who="islam">
          طب هو أنا أستخدم Function Calling في كل حاجة ولا فيه حالات تانية أحسن؟
        </Chat>
        <Chat who="alaa">
          السينيور مش بيستخدم شاكوش لكل مسمار! بص على الجدول ده عشان تفرّق بين <b>Function Calling</b> و <b>Structured Outputs</b> و <b>RAG / Web Search</b>:
        </Chat>

        <Panel title="🧭 إمتى تستخدم إيه؟ (مقارنة القرار الهندسي)">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 bg-slate-50 text-ink">
                  <th className="p-3 font-black">الحالة</th>
                  <th className="p-3 font-black">الحل الصح</th>
                  <th className="p-3 font-black">ليه؟</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 leading-7">
                <tr>
                  <td className="p-3 font-bold">داتا حية خاصة بيك أو أكشن (داتابيز، حجز، إلغاء طلب)</td>
                  <td className="p-3"><span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-900">Function Calling ✅</span></td>
                  <td className="p-3">الموديل يطلب الدالة وكودك ينفّذ على الداتا الحقيقية بصلاحياتك.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">عايز رد الموديل يطلع JSON بشكل ثابت بس من غير استدعاء دالة</td>
                  <td className="p-3"><span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-black text-sky-900">Structured Outputs (درس 02)</span></td>
                  <td className="p-3">لفة واحدة بس، أسرع وأرخص، ومفيش مطبخ محتاج يتنفّذ.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">عايز معلومات عامة من الإنترنت (أخبار، أسعار اليوم)</td>
                  <td className="p-3"><span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-black text-violet-900">Web Search (درس 08)</span></td>
                  <td className="p-3">أداة <code dir="ltr">google_search</code> جاهزة ومش محتاج تكتب دالة سيرش بنفسك.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">ملخص مقال أو ترجمة أو كتابة نص</td>
                  <td className="p-3"><span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-black text-slate-800">Prompt عادي</span></td>
                  <td className="p-3">مفيش أدوات لازمة — إضافة <code dir="ltr">tools</code> هتزود توكنز وتكلفة على الفاضي.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <InfoBox kind="craft" title="تسعير gemini-4-hydrogen وحجم المنيو" source="aistudio.google.com/docs/models/gemini-4-hydrogen">
          <ul className="list-disc space-y-1 pr-5">
            <li><b>Free Tier:</b> ببلاش ($0) بحدود استخدام يومية — ممتاز للتجربة والتعلم.</li>
            <li><b>Paid Tier:</b> <span dir="ltr" className="font-mono font-bold">$1.50</span> لكل مليون توكن دخل (Input) و <span dir="ltr" className="font-mono font-bold">$7.50</span> لكل مليون توكن خرج (Output).</li>
            <li><b>انتبه لـ 3 حاجات في الفاتورة:</b> (1) تعريف كل دالة في <code dir="ltr">tools</code> بيتحسب توكنز دخل في <b>كل طلب</b>. (2) اللفتين = طلبين (ضعف الـ rate limit quota). (3) توكنز التفكير (Thinking tokens) بتتحسب بسعر الـ Output.</li>
          </ul>
        </InfoBox>

        <ToolsCostCalc />
        <ToolOverloadRadar />
      </Section>
  );
}
