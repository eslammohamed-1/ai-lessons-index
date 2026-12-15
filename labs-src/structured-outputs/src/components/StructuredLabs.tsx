import { useEffect, useState } from "react";
import { Chat, CodeBox, Panel, Pill } from "./ui";
import { HEBA_BROKEN, HEBA_FIXED } from "../data/codes";
import { cn } from "../utils/cn";

type NodeId = "mail" | "code" | "form" | "gemini" | "parse" | "meaning" | "archive";

const NODES: {
  id: NodeId;
  step: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  en: string;
  build: string;
  ban: string;
}[] = [
  {
    id: "mail",
    step: 1,
    x: 48,
    y: 168,
    w: 196,
    h: 76,
    title: "الإيميل",
    en: "free text",
    build: "نص خام من العميل. ممكن يبقى طويل، وممكن فيه جملة تحاول تغيّر التعليمات.",
    ban: "مش استمارة. متاخدش منه خانات جاهزة من غير ما تعدّي على الفورم.",
  },
  {
    id: "code",
    step: 2,
    x: 340,
    y: 78,
    w: 250,
    h: 70,
    title: "كودك",
    en: "the request",
    build: "يبعت الإيميل ومعاه response_format: نوع النص، و MIME، والـ schema.",
    ban: "متكتفيش بجملة «رجّع JSON» في الـ prompt. ده رجاء مش قانون.",
  },
  {
    id: "form",
    step: 3,
    x: 340,
    y: 172,
    w: 250,
    h: 70,
    title: "الفورم",
    en: "class Ticket",
    build: "class واحد. منه الـ schema اللي بيروح للموديل، ومنه التحقق اللي بيمسك الرد.",
    ban: "متكتبش الـ schema بإيدك في حتة والتحقق في حتة تانية.",
  },
  {
    id: "gemini",
    step: 4,
    x: 708,
    y: 150,
    w: 204,
    h: 76,
    title: "Gemini",
    en: "constrained",
    build: "السيرفر بيقفل أي توكن يخرّج الرد برّه الخانات. الشكل مستحيل يطلع مش JSON.",
    ban: "مش بيضمن إن الاسم صادق أو إن الاستعجال منطقي.",
  },
  {
    id: "parse",
    step: 5,
    x: 340,
    y: 268,
    w: 250,
    h: 70,
    title: "Pydantic",
    en: "validate_json",
    build: "model_validate_json يحوّل النص لـ object ويتأكد من الأنواع والقائمة المقفولة.",
    ban: "output_text نص حتى لو شكله JSON. متشتغلش عليه من غير التحويل.",
  },
  {
    id: "meaning",
    step: 6,
    x: 328,
    y: 400,
    w: 150,
    h: 74,
    title: "المعنى",
    en: "your if",
    build: "سؤال كودك: الاستعجال بين 1 و 5؟ الرقم موجود فعلًا؟",
    ban: "الـ schema مش بيسأل السؤال ده. لو شلت السطر، urgency=9 يعدّي.",
  },
  {
    id: "archive",
    step: 7,
    x: 498,
    y: 400,
    w: 140,
    h: 74,
    title: "الأرشيف",
    en: "dashboard",
    build: "التذكرة تدخل الداشبورد بعد الشكل والمعنى.",
    ban: "متخزّنش رد لسه نص، ولا قسم مكتوب «شحن» و«Shipping» كأنهم تلاتة.",
  },
];

const EDGES: { id: string; d: string; step: number; tone: "ok" | "stop" }[] = [
  { id: "in", d: "M244 206 C 290 206, 310 113, 340 113", step: 2, tone: "ok" },
  { id: "schema", d: "M465 148 V172", step: 3, tone: "ok" },
  { id: "send", d: "M590 113 C 640 113, 660 188, 708 188", step: 4, tone: "ok" },
  { id: "back", d: "M708 210 C 660 250, 620 290, 590 303", step: 5, tone: "ok" },
  { id: "check", d: "M430 338 C 410 370, 400 390, 398 400", step: 6, tone: "ok" },
  { id: "store", d: "M478 437 H498", step: 7, tone: "ok" },
  { id: "wall", d: "M810 226 C 900 320, 760 470, 668 450", step: 7, tone: "stop" },
];

const TRAIL: NodeId[] = ["mail", "code", "gemini", "parse", "meaning", "archive"];
const LAST = 7;

function center(id: NodeId) {
  const node = NODES.find((item) => item.id === id)!;
  return { x: node.x + node.w / 2, y: node.y + node.h / 2 };
}

export function ProjectBlueprint() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    if (!playing) return;
    if (step >= LAST) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((current) => Math.min(LAST, current + 1)), 1000);
    return () => clearTimeout(timer);
  }, [playing, step]);

  useEffect(() => {
    const revealed = [...NODES].reverse().find((node) => node.step <= step);
    if (revealed) setSelected(revealed.id);
  }, [step]);

  useEffect(() => {
    if (step < LAST) return;
    const timer = setInterval(() => setHop((value) => (value + 1) % TRAIL.length), 850);
    return () => clearInterval(timer);
  }, [step]);

  const active = NODES.find((node) => node.id === selected);
  const packet = step >= LAST ? center(TRAIL[hop]) : null;

  function focus(id: NodeId) {
    const node = NODES.find((item) => item.id === id)!;
    setPlaying(false);
    setStep((current) => Math.max(current, node.step));
    setSelected(id);
  }

  return (
    <Panel title="مخطط المشروع قبل أول سطر" badge={step === 0 ? "ورقة فاضية" : `خطوة ${step} / ${LAST}`}>
      <p className="mb-4 text-sm leading-7 text-slate-600">
        المطلوب: إيميل العميل يتحول لتذكرة بخانات ثابتة. الموديل يملأ الاستمارة، وكودك يسأل لو الكلام منطقي قبل الأرشيف.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          onClick={() => {
            if (step >= LAST) setStep(0);
            setPlaying((value) => !value);
          }}
          className="rounded-xl bg-teal-700 px-4 py-1.5 text-xs font-black text-white hover:bg-teal-800"
        >
          {playing ? "إيقاف الرسم" : step === 0 ? "ابدأ الرسم" : step >= LAST ? "ارسم من الأول" : "كمّل الرسم"}
        </button>
        <button
          disabled={step === 0}
          onClick={() => {
            setPlaying(false);
            setStep((current) => Math.max(0, current - 1));
          }}
          className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
        >
          خطوة ورا
        </button>
        <button
          disabled={step >= LAST}
          onClick={() => {
            setPlaying(false);
            setStep((current) => Math.min(LAST, current + 1));
          }}
          className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-ink disabled:opacity-35"
        >
          خطوة قدام
        </button>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-[#0b1220]">
        <svg viewBox="0 0 960 520" className="h-auto min-w-[680px] w-full" role="img" aria-label="مخطط تحويل الإيميل لتذكرة">
          <defs>
            <pattern id="so-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#1e293b" />
            </pattern>
            <marker id="so-ok" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0 0 L7 3 L0 6 Z" fill="#2dd4bf" />
            </marker>
          </defs>
          <rect width="960" height="520" fill="url(#so-dots)" />
          <Zone x={24} y={36} w={268} h={456} title="عند العميل" on={step >= 1} />
          <Zone x={308} y={36} w={344} h={456} title="عندك" on={step >= 2} />
          <Zone x={684} y={36} w={252} h={250} title="عند Gemini" on={step >= 4} />
          {step >= 7 && (
            <g>
              <line x1="668" y1="360" x2="668" y2="480" stroke="#fb7185" strokeWidth="3" strokeDasharray="6 5" />
              <text x="668" y="352" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">برّه الخانات</text>
            </g>
          )}
          {EDGES.map((edge) => {
            const shown = step >= edge.step;
            const stopped = edge.tone === "stop";
            return (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke={stopped ? "#fb7185" : "#2dd4bf"}
                strokeWidth={stopped ? 2.5 : 3}
                pathLength={100}
                strokeDasharray={stopped ? "6 5" : "100"}
                markerEnd={!stopped && shown ? "url(#so-ok)" : undefined}
                opacity={shown ? 1 : 0}
                style={{
                  strokeDashoffset: shown || stopped ? 0 : 100,
                  transition: "stroke-dashoffset 0.7s ease, opacity 0.3s ease",
                }}
              />
            );
          })}
          {step >= 7 && (
            <g>
              <circle cx="690" cy="420" r="14" fill="#3f1219" stroke="#fb7185" strokeWidth="2" />
              <text x="690" y="425" textAnchor="middle" fill="#fecdd3" fontSize="16" fontWeight="800">✕</text>
            </g>
          )}
          {NODES.map((node) => {
            const shown = step >= node.step;
            const on = selected === node.id;
            return (
              <g
                key={node.id}
                onClick={() => focus(node.id)}
                className={shown ? "cursor-pointer" : "pointer-events-none"}
                opacity={shown ? 1 : 0}
                style={{ transition: "opacity 0.35s ease" }}
              >
                <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="16" fill={on ? "#134e4a" : "#111827"} stroke={on ? "#fbbf24" : "#334155"} strokeWidth={on ? 3 : 1.5} />
                <text x={node.x + node.w / 2} y={node.y + 32} textAnchor="middle" fill="#f8fafc" fontSize="16" fontWeight="800">{node.title}</text>
                <text x={node.x + node.w / 2} y={node.y + 52} textAnchor="middle" fill="#94a3b8" fontSize="12" style={{ direction: "ltr", unicodeBidi: "isolate" }}>{node.en}</text>
              </g>
            );
          })}
          {packet && (
            <g style={{ transform: `translate(${packet.x}px, ${packet.y}px)`, transition: "transform 0.7s ease" }}>
              <circle r="8" fill="#fbbf24" />
            </g>
          )}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {NODES.map((node) => (
          <button key={node.id} onClick={() => focus(node.id)} className={cn("rounded-full border px-3 py-1 text-xs font-bold", selected === node.id ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-slate-700")}>
            {node.step}. {node.title}
          </button>
        ))}
      </div>
      {active ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-7 text-teal-950">
            <div className="mb-1 font-black">هتبنيه</div>
            {active.build}
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-950">
            <div className="mb-1 font-black">مش مضمون من الصندوق ده</div>
            {active.ban}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm font-bold text-slate-500">دوس «ابدأ الرسم» والاستمارة هتترسم خطوة خطوة.</p>
      )}
    </Panel>
  );
}

function Zone({ x, y, w, h, title, on }: { x: number; y: number; w: number; h: number; title: string; on: boolean }) {
  return (
    <g opacity={on ? 1 : 0.35}>
      <rect x={x} y={y} width={w} height={h} rx="22" fill="#0f172a" stroke={on ? "#155e75" : "#1e293b"} />
      <text x={x + w / 2} y={y + 26} textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="800">{title}</text>
    </g>
  );
}

const ROUNDS = [
  { msg: "طلبي A-1042 متأخر أسبوع ومحدش بيرد", category: "shipping", urgency: 4, order: "A-1042" },
  { msg: "لو موصلش بكرة عايزة فلوسي ترجع", category: "refund", urgency: 5, order: "" },
  { msg: "صباح الخير، أخباركم إيه؟", category: "other", urgency: 1, order: "" },
];

export function ClerkGame() {
  const [round, setRound] = useState(0);
  const [category, setCategory] = useState("shipping");
  const [urgency, setUrgency] = useState(3);
  const [checked, setChecked] = useState(false);
  const cur = ROUNDS[round];
  const win = checked && category === cur.category && urgency === cur.urgency;

  return (
    <Panel title="أنت الموظف: املأ الاستمارة" badge={`جواب ${round + 1} / ${ROUNDS.length}`}>
      <div className="mb-3 flex gap-2">
        {ROUNDS.map((_, i) => (
          <Pill key={i} active={i === round} onClick={() => { setRound(i); setChecked(false); }}>جواب {i + 1}</Pill>
        ))}
      </div>
      <div className="mb-3 rounded-2xl bg-slate-900 p-4 text-sm text-white">العميلة كتبت: «{cur.msg}»</div>
      <div className="mb-3 flex flex-wrap gap-2">
        {["shipping", "refund", "product", "other"].map((item) => (
          <Pill key={item} active={category === item} onClick={() => { setCategory(item); setChecked(false); }} className="font-mono text-xs">{item}</Pill>
        ))}
      </div>
      <label className="mb-3 block text-xs font-bold text-slate-600">
        الاستعجال: {urgency}
        <input type="range" min={1} max={5} value={urgency} onChange={(e) => { setUrgency(Number(e.target.value)); setChecked(false); }} className="mt-1 w-full" />
      </label>
      <button onClick={() => setChecked(true)} className="rounded-xl bg-ink px-4 py-2 text-xs font-black text-amber-300">سلّم الاستمارة</button>
      {checked && (
        <p className={cn("mt-3 rounded-xl p-3 text-sm leading-7", win ? "bg-emerald-50 text-emerald-950" : "bg-rose-50 text-rose-950")}>
          {win
            ? `تمام. القسم ${cur.category} والاستعجال ${cur.urgency}. رقم الطلب ${cur.order || "فاضي، وده null مش تخمين"}.`
            : `الاستمارة لسه مش على مقاس الجواب. القسم الصح ${cur.category} والاستعجال ${cur.urgency}.`}
        </p>
      )}
    </Panel>
  );
}

const QUOTES = [
  { en: "You can configure Gemini models to generate responses that adhere to a provided JSON Schema.", ar: "الموديل يلتزم بشكل إنت بتديهوله. مش بيحاول. الكلمة adhere يعني يمشي عليه.", line: "response_format={...}", islam: "وأقول للـ API ده إزاي؟", alaa: "response_format قاموس فيه type و mime_type و schema. السيرفر هو اللي بيمنع التوكن اللي يخرّج الشكل." },
  { en: "Set mime_type to application/json.", ar: "الرد نوعه نص، وبطاقة النوع application/json. تلات خانات: type و mime_type و schema.", line: '"mime_type": "application/json"', islam: "يعني النوع نص، بس النص ده JSON؟", alaa: "أيوه. type: text عشان الرد نص، و mime_type: application/json عشان النص ده JSON مش كلام حر." },
  { en: "The schema should be provided in the schema field.", ar: "الفورم يتحط في خانة schema. Pydantic يطلّعه من الـ class، متكتبهوش بإيدك.", line: "Ticket.model_json_schema()", islam: "يعني أكتب الـ schema ده بإيدي؟ شكله طويل.", alaa: "لأ. اكتب class Ticket وخلي Pydantic يطلّع الـ schema. ده مصدر واحد للحقيقة." },
  { en: "description: A longer and more detailed description of a property.", ar: "وصف الخانة هو اللي الموديل شايفه، زي description بتاع الدالة في درس 01.", line: 'Field(description="Customer full name")', islam: "الوصف ده للمبرمج ولا للموديل؟", alaa: "للموديل. هو مش شايف دماغك، شايف الوصف. زي description بتاع الدالة في درس 01." },
  { en: "enum: Lists a specific set of possible strings for classification tasks.", ar: "قايمة مقفولة. في بايثون تبقى Literal، والموديل مش هيقدر يكتب غيرها.", line: 'Literal["shipping", "refund", "product", "other"]', islam: "لو كتب Shipping بحرف كبير؟", alaa: "مش من القايمة. Literal بتتكتب بالحرف، و Pydantic يوقع ValidationError." },
  { en: 'To allow a property to be null, include "null" in the type array.', ar: "لو الخانة ممكن تبقى فاضية، قول كده صراحة: str | None.", line: "order_id: str | None", islam: "لو الإيميل من غير رقم طلب؟", alaa: "الخانة تفضل إجبارية بس تقبل null. متخمّنش رقم. str | None بتطلع anyOf: string و null." },
  { en: "While output is syntactically correct JSON, always validate values in your application.", ar: "الشكل سليم. القيم عليك إنت. عشان كده فيه if بعد التحويل.", line: "if not 1 <= ticket.urgency <= 5", islam: "يبقى لو الرد مطابق للـ schema أخزّنه على طول؟", alaa: "لأ. دي أهم جملة. JSON سليم كشكل، والقيم عليك. urgency رقم مش معناه إنه بين 1 و 5." },
];

export function DocExplorer() {
  const [i, setI] = useState(0);
  const q = QUOTES[i];
  return (
    <Panel title="جمل الدوكس الرسمية" badge={`جملة ${i + 1} من ${QUOTES.length}`}>
      <div className="mb-4 flex flex-wrap gap-2">
        {QUOTES.map((_, n) => (
          <Pill key={n} active={n === i} onClick={() => setI(n)} className="px-3 py-1 text-xs">جملة {n + 1}</Pill>
        ))}
      </div>
      <div className="rounded-2xl bg-slate-900 p-4 text-sm leading-7 text-slate-100" dir="ltr">{q.en}</div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-teal-50 p-4 text-sm leading-7 text-teal-950">{q.ar}</div>
        <div className="rounded-2xl bg-amber-50 p-4 font-mono text-xs text-amber-950" dir="ltr">{q.line}</div>
      </div>
      <div className="mt-3 space-y-3">
        <Chat who="islam">{q.islam}</Chat>
        <Chat who="alaa">{q.alaa}</Chat>
      </div>
    </Panel>
  );
}

export function EnumLockLab() {
  const samples = ["shipping", "Shipping", "شحن"];
  const [pick, setPick] = useState(samples[0]);
  const ok = pick === "shipping";
  return (
    <Panel title="القايمة المقفولة" badge="Literal">
      <div className="mb-3 flex flex-wrap gap-2">
        {samples.map((item) => (
          <Pill key={item} active={pick === item} onClick={() => setPick(item)}>{item}</Pill>
        ))}
      </div>
      <p className={cn("rounded-xl p-3 text-sm leading-7", ok ? "bg-emerald-50 text-emerald-950" : "bg-rose-50 text-rose-950")}>
        {ok ? "القسم عدّى. الداشبورد هيشوف قسم واحد اسمه shipping." : `«${pick}» مش من القايمة. من غير Literal هتتسجل كقسم تاني، والداشبورد تتلخبط.`}
      </p>
    </Panel>
  );
}

const JOURNEY = [
  { t: "الإيميل يوصل نص حر", d: "منى كتبت جواب. مفيش خانات، ومفيش قسم جاهز." },
  { t: "كودك يبعته مع الفورم", d: "response_format فيه type و mime_type و schema من class Ticket." },
  { t: "السيرفر يقفل التوكنز", d: "بعد category مسموح بس أول حروف shipping أو refund أو product أو other." },
  { t: "الرد يرجع نص JSON", d: "interaction.output_text شكله سليم، ولسه string." },
  { t: "Pydantic يحوّل ويتأكد", d: "model_validate_json يعمل object، أو يقع ValidationError." },
  { t: "كودك يسأل عن المعنى", d: "لو الاستعجال برا 1 و 5، ارفع ValueError قبل الأرشيف." },
];

export function EmailJourney() {
  const [step, setStep] = useState(0);
  const cur = JOURNEY[step];
  return (
    <Panel title="رحلة إيميل منى" badge={`${step + 1} / ${JOURNEY.length}`}>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {JOURNEY.map((item, i) => (
          <button key={item.t} onClick={() => setStep(i)} className={cn("rounded-xl border px-3 py-2 text-right text-xs font-bold", i === step ? "border-ink bg-ink text-white" : "border-slate-200 bg-white")}>
            {i + 1}. {item.t}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-slate-900 p-4 text-sm leading-7 text-slate-100">{cur.d}</div>
    </Panel>
  );
}

export function MeaningGate() {
  const [urgency, setUrgency] = useState(9);
  const [check, setCheck] = useState(true);
  const stored = check ? urgency >= 1 && urgency <= 5 : true;
  return (
    <Panel title="البوابة: الشكل عدّى، والمعنى؟" badge={stored ? "اتخزنت" : "اتوقفت"}>
      <label className="mb-3 block text-xs font-bold">
        urgency = {urgency}
        <input type="range" min={0} max={9} value={urgency} onChange={(e) => setUrgency(Number(e.target.value))} className="mt-1 w-full" />
      </label>
      <button onClick={() => setCheck((v) => !v)} className={cn("rounded-xl border px-3 py-2 text-xs font-bold", check ? "border-teal-400 bg-teal-50" : "border-rose-300 bg-rose-50")}>
        {check ? "سطر المدى شغّال" : "سطر المدى متشال"}
      </button>
      <p className="mt-3 text-sm leading-7">
        {!check && "سطر المدى متشال. الرقم يعدّي حتى لو 9، ومن غير Error."}
        {check && stored && "الرقم جوّه المدى. التذكرة تدخل الأرشيف."}
        {check && !stored && <><code>ValueError</code>: الاستعجال برا المدى. الداتا الغلط متدخلش الداشبورد.</>}
      </p>
    </Panel>
  );
}

export function SchemaSizeLab() {
  const [depth, setDepth] = useState(2);
  const rejected = depth >= 6;
  return (
    <Panel title="حجم الفورم" badge={rejected ? "400" : "مقبول"}>
      <label className="block text-xs font-bold">
        عمق التداخل: {depth}
        <input type="range" min={1} max={8} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="mt-1 w-full" />
      </label>
      <p className={cn("mt-3 rounded-xl p-3 text-sm leading-7", rejected ? "bg-rose-50 text-rose-950" : "bg-emerald-50 text-emerald-950")}>
        {rejected
          ? <><code>400 INVALID_ARGUMENT</code>. الآلة اللي بتقفل التوكنز كبرت. فلّطح الفورم وقصّر الأسامي. متعملش <code>retry</code> على نفس الطلب.</>
          : "الفورم لسه في حدود السيرفر. كل ما التداخل يزيد، الآلة تقرب من الرفض."}
      </p>
    </Panel>
  );
}

export function LiveCodeFactory() {
  const [formatOn, setFormatOn] = useState(true);
  const [closed, setClosed] = useState(true);
  const [gate, setGate] = useState(true);
  const category = closed ? 'Literal["shipping", "refund", "product", "other"]' : "str";
  const code = `class Ticket(BaseModel):
    customer: str
    category: ${category}
    urgency: int

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input=email,
    ${formatOn ? `response_format={
        "type": "text",
        "mime_type": "application/json",
        "schema": Ticket.model_json_schema(),
    },` : "# مفيش response_format: رجاء مش قانون"}
)
ticket = Ticket.model_validate_json(interaction.output_text)
${gate ? `if not 1 <= ticket.urgency <= 5:
    raise ValueError("urgency برا المدى")` : "# المدى متساب: urgency=9 يعدّي"}
print(ticket.category)`;
  return (
    <Panel title="مصنع الكود" badge="Python">
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill active={formatOn} onClick={() => setFormatOn((v) => !v)}>response_format</Pill>
        <Pill active={closed} onClick={() => setClosed((v) => !v)}>{closed ? "Literal" : "str"}</Pill>
        <Pill active={gate} onClick={() => setGate((v) => !v)}>سطر المدى</Pill>
      </div>
      <CodeBox code={code} filename="ticket_factory.py" maxH="22rem" />
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {!formatOn && "من غير response_format الرد غالبًا JSON، وممكن يتلف في ```."}
        {formatOn && !closed && " الفورم موجود، بس القسم مفتوح لأي كلمة."}
        {formatOn && closed && !gate && " الشكل مقفول، والمعنى لسه من غير حارس."}
        {formatOn && closed && gate && " ده شكل الطلب اللي في الدرس."}
      </p>
    </Panel>
  );
}

export function UrgencyCompare() {
  const [u, setU] = useState(9);
  const py = 1 <= u && u <= 5;
  const js = Number(1 <= u) <= 5;
  return (
    <Panel title="فخ 1 <= u <= 5" badge={`u = ${u}`}>
      <input type="range" min={0} max={9} value={u} onChange={(e) => setU(Number(e.target.value))} className="mb-3 w-full" />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-900 p-4 font-mono text-sm text-emerald-300" dir="ltr">
          Python 1 &lt;= u &lt;= 5 → {String(py)}
          <div className="mt-2 text-amber-300">not ... → {String(!py)}</div>
        </div>
        <div className="rounded-2xl bg-slate-900 p-4 font-mono text-sm text-rose-300" dir="ltr">
          JS 1 &lt;= u &lt;= 5 → {String(js)}
          <div className="mt-2 text-emerald-300">1 &lt;= u && u &lt;= 5 → {String(py)}</div>
        </div>
      </div>
    </Panel>
  );
}

const WIZARD = [
  { k: "fences", l: "الرد ملفوف بعلامات الكود", why: "الموديل اتطلب منه يرجّع شكل البيانات بالكلام، والفورم نفسه مش موجود في الطلب.", fix: "حط نوع النص، وبطاقة JSON، وخانة الشكل." },
  { k: "names", l: "تلات تهجئات لنفس القسم", why: "خانة القسم نص مفتوح، فالحروف الكبيرة والعربية والصغيرة تتسجل كأقسام مختلفة.", fix: "اقفل القسم على أربع قيم بالحرف." },
  { k: "nine", l: "استعجال 9 اتخزن", why: "الشكل رقم صحيح، والمعنى محدش سأله.", fix: "لو الرقم برا 1 و 5 أوقف الحفظ برسالة واضحة." },
  { k: "len", l: "حد الطول متطبقش", why: "السيرفر يشيل حد الطول الأدنى والأقصى من غير ما يرجع خطأ.", fix: "اتأكد من الطول في كودك، متستناش السيرفر." },
  { k: "big", l: "الفورم اترفض", why: "الفورم عميق أوي والآلة رفضته بكود 400.", fix: "فلّطح الفورم. متعِدش نفس الطلب." },
];

export function TroubleshootingWizard() {
  const [pick, setPick] = useState(WIZARD[0]);
  return (
    <Panel title="عيادة التشخيص" badge="اختار العَرَض">
      <div className="mb-3 flex flex-wrap gap-2">
        {WIZARD.map((item) => (
          <Pill key={item.k} active={pick.k === item.k} onClick={() => setPick(item)} className="text-xs">{item.l}</Pill>
        ))}
      </div>
      <div className="space-y-2 text-sm leading-7">
        <p className="rounded-xl bg-slate-50 p-3"><b>السبب. </b>{pick.why}</p>
        <p className="rounded-xl bg-emerald-50 p-3 text-emerald-950"><b>الحل. </b>{pick.fix}</p>
      </div>
    </Panel>
  );
}

const DROPS = [
  { id: "pydantic", t: "شيل import pydantic", hit: "NameError على class Ticket(BaseModel). الاسم BaseModel مش معروف." },
  { id: "base", t: "شيل (BaseModel)", hit: "القالب فاضي: مفيش schema ومفيش validation. Shipping و«شحن» يعدّوا." },
  { id: "parens", t: "شيل قوس الإيميل", hit: "السطر التاني يبقى أمر لوحده. IndentationError." },
  { id: "plus", t: "شيل + email", hit: "الموديل يستلم «استخرج التذكرة» من غير الإيميل، ويملأ الفورم من الهوا." },
  { id: "format", t: "شيل response_format", hit: "رجعنا للرجاء. JSON غالبًا، وممكن يتلف في ```." },
  { id: "parse", t: "شيل model_validate_json", hit: "هتشتغل على نص. أول ticket.urgency يقع AttributeError." },
  { id: "gate", t: "شيل سطر المدى", hit: "urgency=9 يتسجل من غير Error. الشكل رقم، والمعنى محدش سأله." },
];

export function RemoveLineLab() {
  const [id, setId] = useState(DROPS[0].id);
  const cur = DROPS.find((item) => item.id === id)!;
  return (
    <Panel title="لو شلت السطر ده" badge="جرّب الكسر">
      <div className="mb-3 flex flex-wrap gap-2">
        {DROPS.map((item) => (
          <Pill key={item.id} active={id === item.id} onClick={() => setId(item.id)} className="text-xs">{item.t}</Pill>
        ))}
      </div>
      <div className="space-y-3">
        <Chat who="islam">لو السطر ده مش موجود، الكود هيقع ولا هيعدّي غلط؟</Chat>
        <Chat who="alaa">{cur.hit}</Chat>
      </div>
    </Panel>
  );
}

const SCHEMA_PREVIEW = `{
  "title": "Ticket",
  "type": "object",
  "properties": {
    "customer": { "type": "string", "description": "Customer full name" },
    "order_id": {
      "anyOf": [{ "type": "string" }, { "type": "null" }],
      "description": "Order id if mentioned, else null"
    },
    "category": { "enum": ["shipping", "refund", "product", "other"] },
    "urgency": { "type": "integer", "description": "1 = low ... 5 = very urgent" },
    "summary": { "type": "string", "description": "One short sentence" }
  },
  "required": ["customer", "order_id", "category", "urgency", "summary"]
}`;

export function SchemaPeek() {
  const [open, setOpen] = useState(false);
  return (
    <Panel title="شوف الـ schema قبل ما تبعته" badge="من غير API">
      <Chat who="alaa">
        قبل أي طلب اطبع اللي هيتبعت: <code dir="ltr">print(json.dumps(Ticket.model_json_schema(), indent=2, ensure_ascii=False))</code>.
        هتلاقي title و description و enum و anyOf و required. لو حاجة مش زي ما متخيل، هتعرف قبل ما تدفع توكن.
      </Chat>
      <button onClick={() => setOpen((v) => !v)} className="mt-3 rounded-xl bg-ink px-4 py-2 text-xs font-black text-amber-300">
        {open ? "اخفي القاموس" : "اطبع schema التذكرة"}
      </button>
      {open && <div className="mt-3"><CodeBox code={SCHEMA_PREVIEW} filename="Ticket.model_json_schema()" maxH="18rem" /></div>}
    </Panel>
  );
}

export function ValidationReadLab() {
  const [step, setStep] = useState(0);
  const parts = [
    { t: "اسم الخانة", d: "category" },
    { t: "القيمة اللي جت", d: "Shipping" },
    { t: "المطلوب", d: "shipping أو refund أو product أو other" },
  ];
  return (
    <Panel title="اقرأ ValidationError من الآخر للأول" badge="Shipping">
      <Chat who="islam">السيرفر رجّع Shipping. أنا شايفها قسم شحن، ليه وقع؟</Chat>
      <Chat who="alaa">
        اقرأ اسم الخانة الأول، وبعدين القيمة، وبعدين المطلوب. ومتلفهاش في <code dir="ltr">except: pass</code> أبدًا.
      </Chat>
      <div className="mt-3 flex flex-wrap gap-2">
        {parts.map((part, i) => (
          <Pill key={part.t} active={step === i} onClick={() => setStep(i)}>{i + 1}. {part.t}</Pill>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        <p className="text-sm font-bold text-ink">{parts[step].t}</p>
        <p className="rounded-xl bg-rose-50 p-3 font-mono text-sm text-rose-950" dir="ltr">{parts[step].d}</p>
        <p className="rounded-xl bg-slate-900 p-3 font-mono text-xs text-rose-200" dir="ltr">Input should be 'shipping', 'refund', 'product' or 'other'</p>
      </div>
    </Panel>
  );
}

const BRIDGES = [
  {
    id: "class",
    t: "class و new",
    py: `class Ticket:
    def __init__(self, category):
        self.category = category

t = Ticket("shipping")
print(t.category, type(t).__name__)
# shipping Ticket`,
    js: `class Ticket {
  constructor(category) {
    this.category = category;
  }
}
const t = new Ticket("shipping");
console.log(t.category, t.constructor.name);
// shipping Ticket`,
    note: "في JavaScript لازم new عشان تعمل object. this مقابل self، و constructor مقابل __init__. مع Pydantic مش بتكتب __init__، BaseModel بيكتبه من الخانات. المقابل في JS هو Zod.",
  },
  {
    id: "json",
    t: "نص JSON",
    py: `import json
t = json.loads('{"urgency": 4, "order_id": null}')
print(t["urgency"] + 1, t["order_id"])
# 5 None`,
    js: `const t = JSON.parse('{"urgency": 4, "order_id": null}');
console.log(t.urgency + 1, t.order_id);
// 5 null`,
    note: "null في JSON يبقى None في بايثون و null في JavaScript. الاتنين بيحوّلوا النص وخلاص، ومش بيتأكدوا من الشكل. التأكد من Pydantic أو Zod.",
  },
  {
    id: "throw",
    t: "raise و throw",
    py: `try:
    raise ValueError("urgency برا المدى")
except ValueError as e:
    print(type(e).__name__, e)
# ValueError urgency برا المدى`,
    js: `try {
  throw new Error("urgency برا المدى");
} catch (e) {
  console.log(e.name, e.message);
}
// Error urgency برا المدى`,
    note: "raise مقابل throw، و except ValueError as e مقابل catch (e). بايثون تمسك نوع معيّن. JavaScript تمسك أي حاجة وإنت تفحص e.name.",
  },
  {
    id: "null",
    t: "None و null",
    py: `order_id = None
print(order_id is None, order_id == False)
# True False`,
    js: `const orderId = null;
console.log(orderId === null, orderId == false, undefined == null);
// true false true`,
    note: "بايثون عندها None بس، وتسأل بـ is None. JavaScript عندها null (فاضي بقصد) و undefined (محدش حط حاجة). == بيعتبرهم واحد، فاستخدم ===.",
  },
];

export function JsBridges() {
  const [id, setId] = useState(BRIDGES[0].id);
  const cur = BRIDGES.find((item) => item.id === id)!;
  return (
    <Panel title="جسور JavaScript" badge="نفس الفكرة، صياغة تانية">
      <div className="mb-3 flex flex-wrap gap-2">
        {BRIDGES.map((item) => (
          <Pill key={item.id} active={id === item.id} onClick={() => setId(item.id)}>{item.t}</Pill>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <CodeBox code={cur.py} filename="bridge.py" maxH="16rem" />
        <CodeBox code={cur.js} filename="bridge.mjs" maxH="16rem" />
      </div>
      <div className="mt-3">
        <Chat who="alaa">{cur.note}</Chat>
      </div>
    </Panel>
  );
}

const HEBA_BUGS = [
  { n: 1, t: "الفورم مش موجود", lines: [14, 17] },
  { n: 2, t: "القسم نص مفتوح", lines: [11] },
];

export function HebaBugHunt() {
  const [found, setFound] = useState<number[]>([]);
  const [show, setShow] = useState(false);
  const lines = HEBA_BUGS.filter((b) => found.includes(b.n)).flatMap((b) => b.lines);
  return (
    <Panel title="بلاغ هبة: الداشبورد متلخبطة" badge={`${found.length}/2`}>
      <p className="mb-3 text-sm leading-7">فيه عرضين: السكربت يقع أحيانًا وهو بيفك النص، وأحيانًا يعدّي نفس القسم بأكتر من تهجئة.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {HEBA_BUGS.map((bug) => (
          <button key={bug.n} onClick={() => setFound((prev) => (prev.includes(bug.n) ? prev : [...prev, bug.n]))} className={cn("rounded-xl border px-3 py-1.5 text-xs font-bold", found.includes(bug.n) ? "border-rose-400 bg-rose-50" : "border-slate-300 bg-white")}>
            ({bug.n}) {bug.t}
          </button>
        ))}
        <button onClick={() => setShow((v) => !v)} className="rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-amber-300">{show ? "الكود المكسور" : "ورّيني الإصلاح"}</button>
      </div>
      <CodeBox code={show ? HEBA_FIXED : HEBA_BROKEN} filename={show ? "ticket_fixed.py" : "ticket_broken.py"} highlightLines={show ? [] : lines} accent="#f87171" maxH="24rem" />
      {found.length === 2 && (
        <div className="mt-4 space-y-3">
          <Chat who="islam">
            لقيتهم. الأولى إن الفورم مش موجود في الطلب، فالرد مجرد رجاء وساعات بيتلف قبل ما الكود يفكه. والتانية إن القسم نص مفتوح فبيقبل أي كلمة. والتأكد لازم يحصل بالقالب، مش بفك النص لوحده.
          </Chat>
          <Chat who="alaa">
            عشرة على عشرة. الأولى من جملة تكوين الفورم، والتانية من جملة القايمة المقفولة. القالب كان مكتوب في الكود بس محدش بيستخدمه. ده أخطر نوع: شكله آمن وهو مش آمن.
          </Chat>
        </div>
      )}
    </Panel>
  );
}

export function CheatSheetModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-3xl bg-white p-6">
        <div className="no-print mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">ملخص Structured Outputs</h2>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white">اطبع</button>
            <button onClick={onClose} className="rounded-xl border px-3 py-1.5 text-xs font-bold">اقفل</button>
          </div>
        </div>
        <ol className="list-decimal space-y-2 pr-5 text-sm leading-7">
          <li>الـ prompt رجاء. response_format قانون السيرفر.</li>
          <li>class واحد مصدر للـ schema وللتحقق.</li>
          <li>Literal قايمة مقفولة. str | None خانة تقبل null.</li>
          <li>output_text نص لحد model_validate_json.</li>
          <li>الشكل مضمون. المعنى، زي مدى الاستعجال، عليك إنت.</li>
          <li>minLength بيتشال بهدوء. schema عميق يرجع 400 ومتعملش عليه retry.</li>
          <li>في JavaScript اكتب 1 &lt;= u && u &lt;= 5، مش السلسلة بتاعة بايثون.</li>
        </ol>
      </div>
    </div>
  );
}
