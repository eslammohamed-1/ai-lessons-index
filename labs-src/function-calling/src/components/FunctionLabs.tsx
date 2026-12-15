import { useEffect, useState, type ReactNode } from "react";
import { CodeBox, Panel, Pill, Slider } from "./ui";
import { KARIM_BROKEN } from "../data/codes";
import { cn } from "../utils/cn";

/* ───────────── Reusable Semantic Box (matches PDF badges) ───────────── */
export function InfoBox({
  kind,
  title,
  source,
  children,
}: {
  kind: "python" | "craft" | "security" | "concept" | "network" | "break";
  title: string;
  source?: string;
  children: ReactNode;
}) {
  const cfg = {
    python: { badge: "🐍 تريك بايثون", wrap: "border-amber-300 bg-amber-50/80 text-amber-950", pill: "bg-amber-400 text-amber-950" },
    craft: { badge: "🛠️ صنعة المبرمج", wrap: "border-orange-300 bg-orange-50/80 text-orange-950", pill: "bg-orange-500 text-white" },
    security: { badge: "🔒 أمان", wrap: "border-rose-300 bg-rose-50/80 text-rose-950", pill: "bg-rose-600 text-white" },
    concept: { badge: "🧠 مفهوم برمجة", wrap: "border-violet-300 bg-violet-50/80 text-violet-950", pill: "bg-violet-600 text-white" },
    network: { badge: "🌐 شبكات", wrap: "border-sky-300 bg-sky-50/80 text-sky-950", pill: "bg-sky-600 text-white" },
    break: { badge: "💥 لو شلت السطر ده", wrap: "border-rose-400 bg-rose-50 text-rose-950", pill: "bg-rose-700 text-white" },
  }[kind];

  return (
    <div className={cn("rounded-2xl border p-4 text-sm leading-7", cfg.wrap)}>
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-black", cfg.pill)}>{cfg.badge}</span>
        <span className="font-extrabold">{title}</span>
      </div>
      <div>{children}</div>
      {source && (
        <div className="mt-2 font-mono text-[11px] opacity-70" dir="ltr">
          Source: {source}
        </div>
      )}
    </div>
  );
}

/* ───────────── 1. Flagship 2-Round Function Calling Simulator ───────────── */
export function RoundTripSim() {
  const [promptType, setPromptType] = useState<"A-1042" | "Z-999" | "hello">("A-1042");
  const [stateMode, setStateMode] = useState<"stateful" | "stateless" | "forgot">("stateful");
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= 5) {
          setAuto(false);
          return 5;
        }
        return s + 1;
      });
    }, 1700);
    return () => clearInterval(id);
  }, [auto]);

  const userMsg =
    promptType === "A-1042"
      ? "طلبي رقم A-1042 وصل لفين؟"
      : promptType === "Z-999"
      ? "طلبي رقم Z-999 وصل لفين؟"
      : "إزيك يا بوت؟ عامل إيه؟";

  const willCall = promptType !== "hello";
  const orderId = promptType === "A-1042" ? "A-1042" : promptType === "Z-999" ? "Z-999" : "UNKNOWN";
  const dbRes = orderId === "A-1042" ? { status: "shipped", eta: "2026-11-12" } : { error: "order not found" };

  const finalReply = !willCall
    ? "أهلاً بيك! أنا تمام الحمد لله، أقدر أساعدك تتابع أي طلب النهارده؟"
    : stateMode === "forgot"
    ? "أهلاً! ممكن تقولي رقم الطلب؟ 🤷 (الموديل نسي السؤال لأنك نسيت previous_interaction_id!)"
    : orderId === "A-1042"
    ? "طلبك رقم A-1042 اتشحن بالفعل وهيوصل يوم 12 نوفمبر 2026! 📦"
    : "دورت على الطلب رقم Z-999 بس مش موجود في النظام — ممكن تتأكد من الرقم؟";

  const steps = [
    {
      short: "اللفة الأولى",
      title: "① كودك يبعت السؤال + المنيو (tools=[get_order_status])",
      desc: "كودك بيبعت طلب HTTP POST لسيرفر Gemini-4-Hydrogen ومعاه سؤال العميل ووصف الدوال (المنيو فقط، مش الكود الداخلي).",
      dir: "Client → Gemini",
      label: "HTTP POST /v1beta/interactions (Round 1)",
      alert: null as string | null,
      json: {
        model: "gemini-4-hydrogen",
        input: userMsg,
        tools: [{ type: "function", name: "get_order_status", parameters: { required: ["order_id"] } }],
      },
    },
    {
      short: "قرار الموديل",
      title: willCall ? "② الموديل يقرر: «محتاج داتا» ويرجّع function_call" : "② الموديل يرد كلام مباشر بدون function_call",
      desc: willCall
        ? "الجرسون (الموديل) قرأ الـ description بتاع الدالة وفهم إنه محتاج رقم الطلب، فرجّع خطوة function_call فيها name و arguments و id."
        : "السلام مش محتاج داتابيز، فالموديل رد نص عادي في output_text على طول.",
      dir: "Gemini → Client",
      label: "Response (interaction.steps)",
      alert: !willCall ? "⚠️ خلي بالك: لو كودك فيه next(...) من غير default (None)، هيضرب StopIteration هنا!" : null,
      json: willCall
        ? {
            id: "int_01J9XYZ",
            output_text: "",
            steps: [{ type: "function_call", id: "call_991", name: "get_order_status", arguments: { order_id: orderId } }],
          }
        : { id: "int_01J9XYZ", output_text: finalReply, steps: [{ type: "text", text: finalReply }] },
    },
    {
      short: "مسك الطلب",
      title: willCall ? "③ كودك يمسك الطلب بـ next(...) ويراجعه (Validate)" : "③ كودك يتأكد إن مفيش function_call",
      desc: willCall
        ? "سطر next(...) بيجيب أول function_call. قبل التنفيذ، السينيور بيتأكد إن name واحد من دوالك وإن order_id بالشكل الصح وإن العميل صاحب الطلب."
        : "باستخدام next((...), None) كودك يلاقي None فيطبع interaction.output_text وتنتهي الرحلة.",
      dir: "Inside Your Code",
      label: "Python: next() + Security Validation",
      alert: null,
      json: willCall
        ? { call_id: "call_991", name: "get_order_status", validated_args: { order_id: orderId }, status: "SAFE ✅" }
        : { call: null, action: "print(interaction.output_text)" },
    },
    {
      short: "المطبخ ينفّذ",
      title: willCall ? "④ المطبخ (كودك) يشغّل lookup_order(**call.arguments)" : "④ المطبخ ما اشتغلش",
      desc: willCall
        ? "النجمتين ** بيفكوا القاموس لـ order_id=.... دالتك بتلمس الداتابيز بتاعتك إنت وترجّع قاموس النتيجة باستخدام .get() عشان ما تقعش بـ KeyError."
        : "لا حاجة للمس الداتابيز لأن الرد تم في اللفة الأولى.",
      dir: "Your Code ↔ Database",
      label: `lookup_order(order_id="${orderId}")`,
      alert: null,
      json: willCall ? { executed: `lookup_order(order_id="${orderId}")`, result: dbRes } : { skipped: true },
    },
    {
      short: "اللفة التانية",
      title: willCall ? "⑤ كودك يبعت اللفة التانية بـ function_result + call_id + tools" : "⑤ لا توجد لفة تانية",
      desc: willCall
        ? stateMode === "stateful"
          ? "اللفة التانية مربوطة بـ call_id (رقم ورقة الطلب) + previous_interaction_id (الذاكرة) + tools تاني (لأنها بتاعة الطلب ده بس)."
          : stateMode === "stateless"
          ? "وضع Stateless (store=False): إنت اللي شايل التاريخ، فتبعت user_input + function_call + function_result كلهم في input."
          : "إنت نسيت previous_interaction_id! السيرفر هيستلم النتيجة بس مش فاكر العميل سأل على إيه!"
        : "الرحلة انتهت من اللفة الأولى.",
      dir: "Client → Gemini",
      label: "HTTP POST /v1beta/interactions (Round 2)",
      alert: willCall && stateMode === "forgot" ? "🐛 خطأ صامت بدون Exception! الموديل نسي سؤال العميل تماماً." : null,
      json: willCall
        ? {
            model: "gemini-4-hydrogen",
            ...(stateMode === "stateless" ? { store: false } : {}),
            input: [
              ...(stateMode === "stateless"
                ? [
                    { type: "user_input", text: userMsg },
                    { type: "function_call", id: "call_991", name: "get_order_status" },
                  ]
                : []),
              {
                type: "function_result",
                name: "get_order_status",
                call_id: "call_991",
                result: [{ type: "text", text: JSON.stringify(dbRes) }],
              },
            ],
            tools: ["get_order_status"],
            ...(stateMode === "stateful" ? { previous_interaction_id: "int_01J9XYZ" } : {}),
          }
        : { skipped: true },
    },
    {
      short: "الرد النهائي",
      title: "⑥ الجرسون يرجع للزبون بالرد النهائي (final.output_text)",
      desc: "الموديل قرأ الـ JSON اللي رجع من المطبخ وصاغه بكلام عربي لطيف ومقنع مبني على داتا حقيقية.",
      dir: "Gemini → Customer",
      label: "print(final.output_text)",
      alert: willCall && stateMode === "forgot" ? "ده بالظبط اللي حصل في بلاغ كريم، في قسم 11." : null,
      json: { final_output_text: finalReply },
    },
  ];

  const cur = steps[step];

  return (
    <Panel title="🚀 محاكي رحلة اللفتين التفاعلي (كودك ↔ الموديل ↔ المطبخ)" badge="6 خطوات لايف">
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <label className="text-xs font-bold text-slate-500">
          ① رسالة العميل
          <select
            value={promptType}
            onChange={(e) => {
              setAuto(false);
              setStep(0);
              setPromptType(e.target.value as "A-1042" | "Z-999" | "hello");
            }}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-ink"
          >
            <option value="A-1042">«طلبي رقم A-1042 وصل لفين؟» (موجود)</option>
            <option value="Z-999">«طلبي رقم Z-999 وصل لفين؟» (مش موجود)</option>
            <option value="hello">«إزيك يا بوت؟» (سؤال عادي)</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-500">
          ② الذاكرة في اللفة التانية
          <select
            value={stateMode}
            onChange={(e) => {
              setAuto(false);
              setStep(0);
              setStateMode(e.target.value as "stateful" | "stateless" | "forgot");
            }}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-ink"
          >
            <option value="stateful">Stateful (previous_interaction_id)</option>
            <option value="stateless">Stateless (store=False)</option>
            <option value="forgot">❌ نسيت previous_interaction_id!</option>
          </select>
        </label>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => {
              setAuto(false);
              setStep(i);
            }}
            className={cn(
              "rounded-xl border px-2.5 py-2 text-right text-xs font-bold transition",
              i === step
                ? "border-ink bg-ink text-white shadow"
                : i < step
                ? "border-teal-300 bg-teal-50 text-teal-900"
                : "border-slate-200 bg-white text-slate-600"
            )}
          >
            <span className="block font-mono text-[10px] opacity-70">0{i + 1}</span>
            {s.short}
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-2xl bg-slate-900 p-4 text-white lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-3">
          <div className="text-xs font-bold text-amber-300">الخطوة {step + 1} من 6</div>
          <h4 className="text-lg font-black">{cur.title}</h4>
          <p className="text-sm leading-7 text-slate-300">{cur.desc}</p>
          {cur.alert && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/20 p-3 text-xs leading-6 text-rose-200">
              {cur.alert}
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              disabled={step === 0}
              onClick={() => {
                setAuto(false);
                setStep((s) => Math.max(0, s - 1));
              }}
              className="rounded-xl border border-white/20 px-3.5 py-1.5 text-xs font-bold hover:bg-white/10 disabled:opacity-30"
            >
              → اللي فاتت
            </button>
            <button
              disabled={step === 5}
              onClick={() => {
                setAuto(false);
                setStep((s) => Math.min(5, s + 1));
              }}
              className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-ink hover:bg-amber-300 disabled:opacity-30"
            >
              الخطوة الجاية ←
            </button>
            <button
              onClick={() => {
                setStep(0);
                setAuto(true);
              }}
              className="rounded-xl bg-teal-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
            >
              ▶ شغّل تلقائي
            </button>
          </div>
        </div>
        <div className="flex flex-col rounded-2xl border border-white/10 bg-[#0a101f] p-3" dir="ltr">
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5 text-xs">
            <span className="font-mono font-bold text-teal-300">{cur.label}</span>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">{cur.dir}</span>
          </div>
          <pre className="code-ltr max-h-64 overflow-auto text-xs leading-6 text-emerald-300">
            {JSON.stringify(cur.json, null, 2)}
          </pre>
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── 2. Tools Token & Cost Calculator ───────────── */
export function ToolsCostCalc() {
  const [tools, setTools] = useState(5);
  const [rounds, setRounds] = useState(2);
  const [reqs, setReqs] = useState(10000);

  const menuTokensPerQ = tools * 65 * rounds;
  const totalIn = (menuTokensPerQ + 120 * rounds) * reqs;
  const totalOut = 180 * reqs;
  const cost = (totalIn / 1e6) * 1.5 + (totalOut / 1e6) * 7.5;

  return (
    <Panel title="💰 حاسبة تكلفة المنيو واللفتين (gemini-4-hydrogen)" badge="Paid: $1.50 دخل · $7.50 خرج">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        الدوكس بتقول: <b>المنيو مش ببلاش!</b> وصف كل دالة بيتحسب توكنز دخل في <b>كل طلب</b> (ولفتين = طلبين). وكمان
        كل توكن الموديل بيعالجه (حتى توكنز التفكير Thinking) بيتحسب.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <Slider label="عدد الدوال في tools" value={tools} min={1} max={50} onChange={setTools} unit="دالة" />
        <Slider label="عدد اللفات لكل سؤال" value={rounds} min={1} max={4} onChange={setRounds} unit="لفة" />
        <Slider label="أسئلة العملاء شهرياً" value={reqs} min={1000} max={100000} step={1000} onChange={setReqs} unit="سؤال" />
      </div>
      {tools > 20 && (
        <div className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm font-bold text-rose-900">
          ⚠️ عدّيت 20 أداة! الدوكس الرسمية بتحذّر: «Keep active set to 10-20 tools maximum». كل ما تزيد، الموديل يحتار أكتر ويختار غلط — استخدم Tool Retrieval (درس 50).
        </div>
      )}
      <div className="mt-4 grid gap-3 text-center sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-4 text-white">
          <div className="text-xs text-slate-400">Paid Tier شهرياً (تقريبي)</div>
          <div className="font-mono text-2xl font-black text-amber-300" dir="ltr">${cost.toFixed(2)}</div>
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <div className="text-xs text-slate-500">توكنز المنيو لكل سؤال</div>
          <div className="font-mono text-xl font-black text-ink" dir="ltr">{menuTokensPerQ.toLocaleString("en-US")} tok</div>
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <div className="text-xs text-slate-500">Free Tier</div>
          <div className="font-mono text-xl font-black text-emerald-700" dir="ltr">FREE ($0)</div>
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── 3. All 5 Python <-> JavaScript Bridges ───────────── */
const BRIDGES = [
  {
    k: "القاموس ↔ Object",
    py: `order = {"status": "shipped", "eta": "2026-11-12"}\nprint(order["status"], len(order))\nprint("eta" in order)`,
    pyOut: "shipped 2 | True",
    js: `const order = { status: "shipped", eta: "2026-11-12" };\nconsole.log(order.status, Object.keys(order).length);\nconsole.log("eta" in order);`,
    jsOut: "shipped 2 | true",
    diffs: [
      'في Python مفاتيح القاموس نصوص بتنصيص وتوصلها بـ order["status"]. استخدام order.status يقع بـ AttributeError! في JS الاتنين شغالين.',
      "العدد: len(order) ↔ Object.keys(order).length. والسؤال «المفتاح موجود؟»: in في الاتنين.",
      "لاحظ في كودنا: call.name بنقطة عشان call هو object من الـ SDK، أما call.arguments فقاموس عادي.",
    ],
    src: "MDN: Object initializer",
  },
  {
    k: ".get(k, d) ↔ ??",
    py: `orders = {"A-1042": "shipped"}\nprint(orders.get("Z-9", "not found"))\nprint(orders.get("Z-9"))`,
    pyOut: "not found | None",
    js: `const orders = { "A-1042": "shipped" };\nconsole.log(orders["Z-9"] ?? "not found");\nconsole.log(orders["Z-9"]);`,
    jsOut: "not found | undefined",
    diffs: [
      'مفتاح مش موجود: Python بالأقواس orders["Z-9"] بتقع بـ KeyError، وJS بترجّع undefined بسكات (وده أخطر: الغلط بيعدّي).',
      ".get(k, بديل) ↔ obj[k] ?? بديل. الـ ?? (nullish coalescing) بتاخد البديل بس لو القيمة null أو undefined.",
      "None في Python ↔ null / undefined في JS.",
    ],
    src: "MDN: Nullish coalescing (??)",
  },
  {
    k: "next(...) ↔ .find(...)",
    py: `steps = [{"type": "thought"}, {"type": "function_call", "id": "c1"}]\ncall = next(s for s in steps if s["type"] == "function_call")\nprint(call["id"])\nprint(next((s for s in steps if s["type"] == "x"), None))`,
    pyOut: "c1 | None",
    js: `const steps = [{ type: "thought" }, { type: "function_call", id: "c1" }];\nconst call = steps.find((s) => s.type === "function_call");\nconsole.log(call.id);\nconsole.log(steps.find((s) => s.type === "x"));`,
    jsOut: "c1 | undefined",
    diffs: [
      "next(generator) ↔ array.find(دالة). والدوكس نفسها كاتبة السطر ده بالشكلين في تاب Python وتاب JavaScript.",
      "لو مفيش تطابق: next من غير default بتقع بـ StopIteration، وfind بترجّع undefined. في Python اكتب next((...), None).",
      "(s) => ... في JS اسمها arrow function، والمقارنة === مش ==.",
    ],
    src: "MDN: Array.prototype.find()",
  },
  {
    k: "**kwargs ↔ Destructuring",
    py: `def lookup(order_id, lang="ar"):\n    return order_id + "/" + lang\nargs = {"order_id": "A-1042"}\nprint(lookup(**args))`,
    pyOut: "A-1042/ar",
    js: `function lookup({ order_id, lang = "ar" }) {\n  return order_id + "/" + lang;\n}\nconst args = { order_id: "A-1042" };\nconsole.log(lookup(args));`,
    jsOut: "A-1042/ar",
    diffs: [
      "JS مفيهاش keyword arguments. البديل: تبعت Object واحد والدالة تفكّه بالـ destructuring { order_id }.",
      'القيمة الافتراضية: lang="ar" ↔ lang = "ar" (نفس الفكرة).',
      "فرق بيعضّ: مفتاح زيادة في Python مع ** = TypeError؛ في JS بيتجاهله بسكات!",
    ],
    src: "MDN: Destructuring",
  },
  {
    k: "json.dumps ↔ JSON.stringify",
    py: `import json\nprint(json.dumps({"status": "shipped", "eta": None}))\nprint(json.dumps({"msg": "اتشحن"}))`,
    pyOut: '{"status": "shipped", "eta": null} | {"msg": "\\u0627\\u062a\\u0634\\u062d\\u0646"}',
    js: `console.log(JSON.stringify({ status: "shipped", eta: null }));\nconsole.log(JSON.stringify({ msg: "اتشحن" }));`,
    jsOut: '{"status":"shipped","eta":null} | {"msg":"اتشحن"}',
    diffs: [
      "json.dumps بتحط مسافة بعد : و , ؛ JSON.stringify لأ. الاتنين JSON صح، بس لو بتقارن نصوص هتتفاجئ.",
      "العربي: Python افتراضياً بتكتبه \\u0627... (ensure_ascii=True)؛ JS بتسيبه زي ما هو. لو عايز العربي يتقري: json.dumps(x, ensure_ascii=False).",
      "None ↔ null: الاتنين بيطلعوا null في JSON.",
    ],
    src: "MDN: JSON.stringify()",
  },
];

export function JsBridgeLab() {
  const [idx, setIdx] = useState(0);
  const b = BRIDGES[idx];
  return (
    <Panel title="🌉 جسور JavaScript (كل 5 مقارنات Python 🐍 ↔ JS 🟨 من الدرس)" badge="نفس الفكرة بصياغة مختلفة">
      <div className="mb-4 flex flex-wrap gap-2">
        {BRIDGES.map((item, i) => (
          <Pill key={item.k} active={i === idx} onClick={() => setIdx(i)} className="font-mono text-xs">
            <span dir="ltr">{item.k}</span>
          </Pill>
        ))}
      </div>
      <div key={idx} className="fade-up space-y-3">
        <div className="grid gap-3 md:grid-cols-2" dir="ltr">
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            <div className="border-b border-white/10 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-emerald-300">🐍 Python</div>
            <pre className="code-ltr overflow-auto p-3 text-xs leading-6 text-slate-100">{b.py}</pre>
            <div className="border-t border-white/10 bg-black/40 px-3 py-1.5 font-mono text-[11px] text-amber-300">
              ▶ {b.pyOut}
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            <div className="border-b border-white/10 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-amber-300">🟨 JavaScript</div>
            <pre className="code-ltr overflow-auto p-3 text-xs leading-6 text-slate-100">{b.js}</pre>
            <div className="border-t border-white/10 bg-black/40 px-3 py-1.5 font-mono text-[11px] text-emerald-300">
              ▶ {b.jsOut}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
          <div className="mb-1 font-black">الفرق بالظبط:</div>
          <ul className="list-disc space-y-1 pr-5">
            {b.diffs.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
          <div className="mt-2 font-mono text-[11px] opacity-70" dir="ltr">Source: {b.src}</div>
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── 4. Mini Interactive Python Terminal (Without API Key!) ───────────── */
export function MiniPythonLab() {
  const [orderKey, setOrderKey] = useState("Z-9");
  const [threshold, setThreshold] = useState(5);
  const [useDefault, setUseDefault] = useState(false);
  const [extraArg, setExtraArg] = useState(false);
  const [ensureAscii, setEnsureAscii] = useState(true);

  const orders: Record<string, string> = { "A-1042": "shipped" };
  const hasOrder = Object.prototype.hasOwnProperty.call(orders, orderKey);
  const foundNext = [1, 2, 3].find((x) => x > threshold);

  return (
    <Panel title="🧪 جرّب النهارده بإيدك (من غير API Key!)" badge="تطبيق حي لتريكات Python">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        ده التمرين العملي اللي في آخر الدرس — جرّب بإيدك وشوف إمتى بايثون بترمي <code>KeyError</code> أو <code>StopIteration</code> أو <code>TypeError</code> وإزاي بنصلّحهم:
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {/* 1. dict.get */}
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="font-bold text-ink">① <code dir="ltr">orders[k]</code> vs <code dir="ltr">orders.get(k, default)</code></div>
          <div className="flex gap-2">
            <Pill active={orderKey === "A-1042"} onClick={() => setOrderKey("A-1042")} className="px-3 py-1 font-mono text-xs">A-1042</Pill>
            <Pill active={orderKey === "Z-9"} onClick={() => setOrderKey("Z-9")} className="px-3 py-1 font-mono text-xs">Z-9 (مش موجود)</Pill>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs leading-6" dir="ltr">
            <div className="text-slate-400">&gt;&gt;&gt; orders["{orderKey}"]</div>
            <div className={hasOrder ? "text-emerald-300" : "text-rose-400"}>
              {hasOrder ? `'${orders[orderKey]}'` : `KeyError: '${orderKey}' 💥`}
            </div>
            <div className="mt-2 text-slate-400">&gt;&gt;&gt; orders.get("{orderKey}", "مش موجود")</div>
            <div className="text-emerald-300">{hasOrder ? `'${orders[orderKey]}'` : "'مش موجود' ✅"}</div>
          </div>
        </div>

        {/* 2. next() */}
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="font-bold text-ink">② <code dir="ltr">next(...)</code> و <code dir="ltr">StopIteration</code></div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill active={threshold === 2} onClick={() => setThreshold(2)} className="px-3 py-1 font-mono text-xs">x &gt; 2</Pill>
            <Pill active={threshold === 5} onClick={() => setThreshold(5)} className="px-3 py-1 font-mono text-xs">x &gt; 5</Pill>
            <label className="flex items-center gap-1.5 text-xs font-bold">
              <input type="checkbox" checked={useDefault} onChange={(e) => setUseDefault(e.target.checked)} />
              <span dir="ltr">default=None</span>
            </label>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs leading-6" dir="ltr">
            <div className="text-slate-400">
              &gt;&gt;&gt; {useDefault ? `next((x for x in [1,2,3] if x > ${threshold}), None)` : `next(x for x in [1,2,3] if x > ${threshold})`}
            </div>
            <div className={foundNext !== undefined || useDefault ? "text-emerald-300" : "text-rose-400"}>
              {foundNext !== undefined ? `${foundNext} ✅` : useDefault ? "None ✅ (محمي!)" : "StopIteration 💥 (مفيش ولا عنصر)"}
            </div>
          </div>
        </div>

        {/* 3. **kwargs */}
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="font-bold text-ink">③ <code dir="ltr">**call.arguments</code> ومفتاح زيادة</div>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={extraArg} onChange={(e) => setExtraArg(e.target.checked)} />
            تخيّل الموديل رجّع مفتاح زيادة <code dir="ltr">"hack": True</code>
          </label>
          <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs leading-6" dir="ltr">
            <div className="text-slate-400">
              &gt;&gt;&gt; lookup_order(**{extraArg ? '{"order_id":"A-1042","hack":True}' : '{"order_id":"A-1042"}'})
            </div>
            <div className={extraArg ? "text-rose-400" : "text-emerald-300"}>
              {extraArg
                ? "TypeError: lookup_order() got an unexpected keyword argument 'hack' 🛡️ (أمان!)"
                : '{"status": "shipped", "eta": "2026-11-12"} ✅'}
            </div>
          </div>
        </div>

        {/* 4. json.dumps Arabic */}
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="font-bold text-ink">④ <code dir="ltr">json.dumps</code> مع الكلام العربي</div>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={ensureAscii} onChange={(e) => setEnsureAscii(e.target.checked)} />
            <span dir="ltr">ensure_ascii={ensureAscii ? "True (الافتراضي)" : "False (عربي مقروء)"}</span>
          </label>
          <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs leading-6" dir="ltr">
            <div className="text-slate-400">
              &gt;&gt;&gt; json.dumps({"{"}"msg": "اتشحن"{"}"}{ensureAscii ? "" : ", ensure_ascii=False"})
            </div>
            <div className="text-amber-300">
              {ensureAscii ? '{"msg": "\\u0627\\u062a\\u0634\\u062d\\u0646"}' : '{"msg": "اتشحن"}'}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── 5. Karim's Interactive Bug Hunt (32-line exact code) ───────────── */
export function KarimBugHunt() {
  const [found, setFound] = useState<string[]>([]);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const highlightLines: number[] = [];
  if (found.includes("call_id")) highlightLines.push(27);
  if (found.includes("prev_id")) highlightLines.push(30, 31);

  const onLineClick = (n: number) => {
    if (n === 27) {
      if (!found.includes("call_id")) setFound([...found, "call_id"]);
      setFeedback({
        ok: true,
        msg: '🎯 برافو! لقيت الغلط الأول (سطر 27): مكتوب "call_id": call.name بدل call.id، فالنتيجة مش مربوطة بأي طلب!',
      });
    } else if (n === 30 || n === 31) {
      if (!found.includes("prev_id")) setFound([...found, "prev_id"]);
      setFeedback({
        ok: true,
        msg: "🎯 برافو! لقيت الغلط التاني (سطر 30–31): اللفة التانية مفيهاش previous_interaction_id=interaction.id خالص، فالموديل مش فاكر السؤال!",
      });
    } else {
      setFeedback({
        ok: false,
        msg: `السطر ${n} سليم! ركّز في اللفة التانية (السطور 22–31) وفكّر إزاي الموديل يربط النتيجة بالطلب وبالمحادثة.`,
      });
    }
  };

  const solved = found.length === 2;

  return (
    <Panel title="🐛 تمرين كريم: صلح الكود ده (البوت ناسي العميل!)" badge={`اكتشفت ${found.length}/2`}>
      <div className="mb-4 rounded-2xl border-r-4 border-amber-400 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
        <b>📣 بلاغ من كريم (فريق الـ support):</b> «البوت بيطلب <code>get_order_status</code> صح، ودالتنا بترجّع الحالة صح (طبعتها بنفسي).
        بس الرد اللي بيوصل للعميل: <i>«أهلاً! ممكن تقولي رقم الطلب؟»</i> كأنه أول مرة يشوفه. ومفيش ولا exception.»
        <div className="mt-1 font-bold">🎯 المهمة: فيه سببين بيخلّوا ده يحصل — اضغط على السطرين في الكود تحت قبل ما تبص على الحل!</div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={() => setHint((h) => !h)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold hover:border-amber-500">
          💡 تلميح واحد
        </button>
        <button
          onClick={() => {
            setFound(["call_id", "prev_id"]);
            setFeedback({ ok: true, msg: "🔑 تم إظهار الغلطتين والـ Diff الكامل تحت." });
          }}
          className="rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
        >
          🔑 اظهر الحل والـ Diff
        </button>
      </div>

      {hint && (
        <div className="mb-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">
          💡 <b>تلميح:</b> الموديل في اللفة التانية يعرف منين إن الـ JSON ده رد على سؤال العميل ده بالذات؟ بص على سطر <b>27</b> وسطر <b>30</b>.
        </div>
      )}

      <CodeBox
        code={KARIM_BROKEN}
        filename="broken_bot.py"
        badge="اضغط على السطر اللي فيه الغلط"
        highlightLines={highlightLines}
        accent="#34d399"
        maxH="22rem"
        onLineClick={onLineClick}
      />

      {feedback && (
        <div className={cn("fade-up mt-3 rounded-2xl p-3.5 text-sm leading-7", feedback.ok ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950")}>
          {feedback.msg}
        </div>
      )}

      {solved && (
        <div className="fade-up mt-4 space-y-3">
          <div className="rounded-2xl bg-slate-900 p-4 font-mono text-xs leading-6 text-slate-200" dir="ltr">
            <div className="mb-2 text-amber-300">🔑 Diff · python (الأحمر اتشال، والأخضر اتضاف)</div>
            <div className="text-slate-400">        "name": call.name,</div>
            <div className="bg-rose-500/20 px-2 text-rose-300">-       "call_id": call.name,</div>
            <div className="bg-emerald-500/20 px-2 text-emerald-300">+       "call_id": call.id,</div>
            <div className="text-slate-400">        "result": [{"{"}"type": "text", "text": json.dumps(result){"}"}],</div>
            <div className="text-slate-400">    {"}"}],</div>
            <div className="text-slate-400">    tools=[get_order_status],</div>
            <div className="bg-emerald-500/20 px-2 text-emerald-300">+   previous_interaction_id=interaction.id,</div>
            <div className="text-slate-400">)</div>
          </div>
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-7 text-teal-950">
            <b>👨‍🏫 علاء · سينيور:</b> 10 على 10! والاتنين من جمل الدوكس اللي قريناها: <code>call_id = fc_step.id</code>،
            و <code>previous_interaction_id</code> هو اللي «continue the conversation». ولاحظ: <b>مفيش error في الحالتين</b>؛
            الكود شغال والنتيجة غلط — ده أخطر نوع bugs!
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ───────────── 6. Printable Cheat Sheet Modal ───────────── */
export function CheatSheetModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-black text-ink">⚡ الخلاصة في 30 ثانية (Function Calling Cheat Sheet)</h2>
            <p className="text-xs text-slate-500">درس 01 · كل القواعد الذهبية وجسور Python/JS في صفحة واحدة</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
              🖨️ اطبع / احفظ PDF
            </button>
            <button onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold hover:bg-slate-100">
              ✕ إغلاق
            </button>
          </div>
        </div>
        <div className="grid gap-4 text-sm leading-7 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">1. القواعد الذهبية الخمسة</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li>الموديل <b>جرسون</b> يطلب من المنيو، وكودك هو <b>المطبخ</b> (<code>doesn't execute the function itself</code>).</li>
              <li>الـ <code>declaration</code> (اسم + وصف + JSON Schema) هو كل اللي الموديل شايفه.</li>
              <li><b>أخطر سطر:</b> الرد الأولاني <code>function_call</code> مش جواب (<code>output_text</code> فاضي).</li>
              <li>رجّع <code>function_result</code> بنفس <code>call.id</code> + <code>previous_interaction_id</code> + <code>tools</code> تاني.</li>
              <li>OpenAI / OpenRouter: نفس الرحلة، بس الـ <code>arguments</code> نص JSON محتاج <code>json.loads()</code>.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">2. الأمان، التكلفة، وجسر JS</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li><b>أمان:</b> Validate للـ <code>arguments</code> + مبدأ Least Privilege + المفتاح في السيرفر (Node) مش المتصفح.</li>
              <li><b>التكلفة:</b> <code>gemini-4-hydrogen</code> Free ببلاش، Paid = $1.50/1M دخل و $7.50/1M خرج. خلّي الأدوات 10–20 بالكتير.</li>
              <li><b>Python ↔ JS:</b> <code>.get()</code> ↔ <code>??</code> · <code>next()</code> ↔ <code>.find()</code> · <code>**kwargs</code> ↔ destructuring · <code>json.dumps</code> ↔ <code>JSON.stringify</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
