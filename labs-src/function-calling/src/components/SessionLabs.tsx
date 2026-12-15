import { useState } from "react";
import { CodeBox, Panel, Pill } from "./ui";
import { cn } from "../utils/cn";

type Choice = "auto" | "any" | "none";
type Tab = "explain" | "python" | "json";

function escPy(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ");
}

export function LiveCodeFactory() {
  const [message, setMessage] = useState("طلبي رقم A-1042 وصل لفين؟");
  const [choice, setChoice] = useState<Choice>("auto");
  const [memory, setMemory] = useState(true);
  const [toolsAgain, setToolsAgain] = useState(true);
  const [safeLoop, setSafeLoop] = useState(true);
  const [tab, setTab] = useState<Tab>("explain");

  const text = escPy(message.trim() || "طلبي رقم A-1042 وصل لفين؟");

  const turn2 = safeLoop
    ? `calls = [s for s in interaction.steps if s.type == "function_call"]
if not calls:
    print(interaction.output_text)
else:
    results = []
    for call in calls:
        result = lookup_order(**call.arguments)
        results.append({
            "type": "function_result",
            "name": call.name,
            "call_id": call.id,
            "result": [{"type": "text", "text": json.dumps(result)}],
        })
    final = client.interactions.create(
        model="gemini-4-hydrogen",
        input=results,
        ${toolsAgain ? "tools=[get_order_status]," : "# tools اتشالت من اللفة التانية"}
        ${memory ? "previous_interaction_id=interaction.id," : "# previous_interaction_id ناقص — الموديل هينسى السؤال"}
    )
    print(final.output_text)`
    : `call = next(s for s in interaction.steps if s.type == "function_call")
result = lookup_order(**call.arguments)
final = client.interactions.create(
    model="gemini-4-hydrogen",
    input=[{
        "type": "function_result",
        "name": call.name,
        "call_id": call.id,
        "result": [{"type": "text", "text": json.dumps(result)}],
    }],
    ${toolsAgain ? "tools=[get_order_status]," : "# tools اتشالت من اللفة التانية"}
    ${memory ? "previous_interaction_id=interaction.id," : "# previous_interaction_id ناقص — الموديل هينسى السؤال"}
)
print(final.output_text)`;

  const python = `import json
from google import genai

client = genai.Client()

get_order_status = {
    "type": "function",
    "name": "get_order_status",
    "description": "Gets the shipping status of a customer order by its id.",
    "parameters": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "Order id, e.g. A-1042"},
        },
        "required": ["order_id"],
    },
}

def lookup_order(order_id):
    orders = {"A-1042": {"status": "shipped", "eta": "2026-11-12"}}
    return orders.get(order_id, {"error": "order not found"})

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="${text}",
    tools=[get_order_status],
    generation_config={"tool_choice": "${choice}"},
)

${turn2}`;

  const json = `{
  "model": "gemini-4-hydrogen",
  "generation_config": { "tool_choice": "${choice}" },
  "input": "${text}",
  "tools": [{
    "type": "function",
    "name": "get_order_status",
    "parameters": {
      "type": "object",
      "required": ["order_id"],
      "properties": { "order_id": { "type": "string" } }
    }
  }],
  "second_turn": {
    "loop": "${safeLoop ? "every function_call" : "next() only"}",
    "tools": ${toolsAgain ? '["get_order_status"]' : "null"},
    "previous_interaction_id": ${memory ? '"interaction.id"' : "null"}
  }
}`;

  const warnings: { tone: string; text: string }[] = [];
  if (choice === "none") {
    warnings.push({
      tone: "border-sky-300 bg-sky-50 text-sky-950",
      text: "tool_choice = none بيقفل المنيو في اللفة دي. سؤال عن طلب هيترد عليه كلام، من غير function_call.",
    });
  }
  if (choice === "any") {
    warnings.push({
      tone: "border-amber-300 bg-amber-50 text-amber-950",
      text: "tool_choice = any بيجبر الموديل ينادي أداة حتى لو العميل بيسلّم. ممكن يخترع order_id.",
    });
  }
  if (!memory) {
    warnings.push({
      tone: "border-rose-300 bg-rose-50 text-rose-950",
      text: "من غير previous_interaction_id الكود مش هيضرب Error، بس الموديل هينسى العميل سأل على إيه.",
    });
  }
  if (!toolsAgain) {
    warnings.push({
      tone: "border-amber-300 bg-amber-50 text-amber-950",
      text: "المنيو بيتبعت مع كل طلب. لو شلته من اللفة التانية، الموديل ممكن يحتاج أداة تانية ومش هيلاقيها.",
    });
  }
  if (!safeLoop) {
    warnings.push({
      tone: "border-rose-300 bg-rose-50 text-rose-950",
      text: "next() من غير default يقع بـ StopIteration لو مفيش function_call، وبيمسك أول نداء بس لو فيه أكتر من واحد.",
    });
  }
  if (warnings.length === 0) {
    warnings.push({
      tone: "border-emerald-300 bg-emerald-50 text-emerald-950",
      text: "الاختيارات دي شكل إنتاج: auto، ذاكرة، المنيو في اللفتين، ولوب على كل function_call.",
    });
  }

  const notes = [
    ["رسالة العميل", "بتتحط في input زي ما هي. الموديل مش بيشوف الداتابيز، بيشوف الكلام ده والمنيو."],
    ["tool_choice", "auto يقرر، any يتجبر ينادي أداة، none يمنع الأدوات في اللفة دي."],
    ["اللفة الآمنة", "بتلم كل function_call. لو مفيش ولا واحد، تطبع output_text وما تقعش."],
    ["previous_interaction_id", "بيربط اللفة التانية بالأولى. من غيره الرد يطلع من غير ذاكرة السؤال."],
    ["tools تاني", "تعريفات الأدوات بتاعة الطلب ده، ومش بتتحفظ لوحدها عند جوجل."],
  ];

  return (
    <Panel title="🏭 مصنع الكود: غيّر الاختيارات وشوف الطلب وهو بيتبني" badge="Python + JSON">
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <div className="space-y-3">
          <label className="block text-xs font-black text-slate-600">
            رسالة العميل
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-ink focus:border-teal-500 focus:outline-none"
            />
          </label>
          <div>
            <div className="mb-1 text-xs font-black text-slate-600">tool_choice</div>
            <div className="flex flex-wrap gap-1.5">
              {(["auto", "any", "none"] as Choice[]).map((c) => (
                <Pill key={c} active={choice === c} onClick={() => setChoice(c)} className="px-3 py-1 font-mono text-xs">
                  {c}
                </Pill>
              ))}
            </div>
          </div>
          {(
            [
              [safeLoop, setSafeLoop, "لوب على كل النداءات"],
              [memory, setMemory, "previous_interaction_id"],
              [toolsAgain, setToolsAgain, "ابعت tools في اللفة التانية"],
            ] as const
          ).map(([on, set, label]) => (
            <button
              key={label}
              onClick={() => set(!on)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-right text-xs font-bold",
                on ? "border-teal-400 bg-teal-50 text-teal-950" : "border-rose-300 bg-rose-50 text-rose-950"
              )}
            >
              <span>{label}</span>
              <span>{on ? "شغّال" : "مقفول"}</span>
            </button>
          ))}
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-2">
            <Pill active={tab === "explain"} onClick={() => setTab("explain")}>الشرح</Pill>
            <Pill active={tab === "python"} onClick={() => setTab("python")}>Python</Pill>
            <Pill active={tab === "json"} onClick={() => setTab("json")}>JSON</Pill>
          </div>
          {tab === "explain" ? (
            <div className="space-y-2">
              {notes.map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-7">
                  <b className="text-ink">{k}. </b>
                  {v}
                </div>
              ))}
            </div>
          ) : (
            <CodeBox
              code={tab === "python" ? python : json}
              filename={tab === "python" ? "factory_function_call.py" : "turn1.json"}
              badge={tab === "python" ? "بيتولد من الاختيارات" : "جسم اللفة الأولى"}
              maxH="28rem"
            />
          )}
          <div className="mt-3 space-y-2">
            {warnings.map((w) => (
              <div key={w.text} className={cn("rounded-xl border px-3 py-2 text-xs font-bold leading-6", w.tone)}>
                {w.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

type WizardKey =
  | "err400"
  | "err401"
  | "err429"
  | "errStop"
  | "errType"
  | "emptyText"
  | "amnesia"
  | "parallel"
  | "badMenu"
  | "badCallId";

const WIZARD: Record<
  WizardKey,
  { title: string; retry: string; why: string; fix: string; jump: string }
> = {
  err400: {
    title: "400 · الطلب نفسه بايظ",
    retry: "متعيدش المحاولة",
    why: "الـ JSON أو الـ Schema مش ماشيين مع العقد: حقل required ناقص، أو نوع parameter غلط، أو tool_choice قيمة مش معروفة.",
    fix: "ارجع للمنيو وراجع type و properties و required. إعادة المحاولة مش هتصلّح عقد بايظ.",
    jump: "#s06",
  },
  err401: {
    title: "401 / 403 · المفتاح",
    retry: "متعيدش المحاولة",
    why: "GEMINI_API_KEY ناقص، أو مكتوب جوه الملف، أو المفتاح متقفل عليه المشروع.",
    fix: "حط المفتاح في متغير البيئة بس، وابدأ العميل بـ genai.Client() من غير ما تكتب المفتاح في الكود.",
    jump: "#s06",
  },
  err429: {
    title: "429 · زحمة (Rate Limit)",
    retry: "أعد بانتظار متزايد",
    why: "اللفتين بتتحسب طلبين. سؤال واحد بياكل من الـ quota مرتين، ولو ناس كتير سألت في نفس اللحظة السيرفر بيرفض.",
    fix: "استنى وحاول تاني بتأخير بيتضاعف. ولو الأداة مش محتاجة، متبعتش tools على سؤال تحية.",
    jump: "#s05",
  },
  errStop: {
    title: "StopIteration · مفيش function_call",
    retry: "متلفّش على نفس السطر",
    why: "next() من غير default بتدور على function_call. العميل قال «صباح الخير» فالموديل رد نص، والقائمة فاضية من النداءات.",
    fix: "اكتب next((...), None) ولو النتيجة None اطبع output_text وخلّص.",
    jump: "#s10",
  },
  errType: {
    title: "TypeError · مفتاح زيادة في arguments",
    retry: "متعيدش نفس الـ arguments",
    why: "النجمتان ** بتفك القاموس كمدخلات للدالة. مفتاح مش موجود في تعريف الدالة بيفجّر TypeError. ده حماية، مش عطل عشوائي.",
    fix: "راجع الـ arguments قبل التنفيذ، ومتبعتش غير المفاتيح اللي الدالة مستنياها.",
    jump: "#s06",
  },
  emptyText: {
    title: "الكود اشتغل و output_text فاضي",
    retry: "دي مش غلطة شبكة",
    why: "في اللفة الأولى الموديل غالباً رجّع function_call ومستنيك تنفّذ. output_text بيفضل فاضي لحد اللفة التانية.",
    fix: "دور في interaction.steps على type == function_call، نفّذ الدالة، وارجع بالنتيجة.",
    jump: "#s04",
  },
  amnesia: {
    title: "الرد جه بس البوت ناسي السؤال",
    retry: "مفيش Error يتطبع",
    why: "previous_interaction_id مش موجود، أو call_id مش هو بتاع النداء. الكود بيكمّل والموديل بيتكلم من غير ذاكرة القعدة.",
    fix: "اربط function_result بـ call.id، وابعت previous_interaction_id=interaction.id.",
    jump: "#s04",
  },
  parallel: {
    title: "اتنفّذت دالة واحدة والباقي اتساب",
    retry: "الطلب نجح نصه",
    why: "next() بتقف عند أول function_call. لو الموديل طلب تلات دوال في نفس الرد، اتنين منهم عمرهم ما وصلوا للمطبخ.",
    fix: "لف على كل الخطوات من النوع ده وارجع function_result لكل call_id.",
    jump: "#s09",
  },
  badMenu: {
    title: "نادى الأداة الغلط",
    retry: "الـ Schema سليم",
    why: "الموديل مش شايف كود الدالة. لو الـ description عام («handles orders») على أكتر من أداة، بيختار بالحظ.",
    fix: "اكتب في الوصف إمتى تتنادى الأداة وإمتى لأ، وخلّي العدد النشط حوالي 10–20.",
    jump: "#s03",
  },
  badCallId: {
    title: "النتيجة اتبعتت على call_id غلط",
    retry: "مفيش Traceback",
    why: "حد حط call.name أو نص ثابت مكان call.id. الموديل مش عارف يربط الطبق بورقة الطلب.",
    fix: "call_id لازم يساوي call.id اللي رجع في اللفة الأولى، مش اسم الدالة.",
    jump: "#s11",
  },
};

export function TroubleshootingWizard() {
  const [kind, setKind] = useState<"error" | "silent">("error");
  const [pick, setPick] = useState<WizardKey>("err429");

  const errorOpts: { k: WizardKey; l: string }[] = [
    { k: "err400", l: "400 · Schema / JSON" },
    { k: "err401", l: "401 / 403 · المفتاح" },
    { k: "err429", l: "429 · زحمة" },
    { k: "errStop", l: "StopIteration" },
    { k: "errType", l: "TypeError · **" },
  ];
  const silentOpts: { k: WizardKey; l: string }[] = [
    { k: "emptyText", l: "output_text فاضي" },
    { k: "amnesia", l: "ناسي السؤال" },
    { k: "parallel", l: "نفّذ أول دالة بس" },
    { k: "badMenu", l: "اختار أداة غلط" },
    { k: "badCallId", l: "call_id مش مظبوط" },
  ];

  const ans = WIZARD[pick];

  return (
    <Panel title="🩺 عيادة التشخيص: إيه اللي قدامك دلوقتي؟" badge="خطوتين وتعرف الحل">
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill
          active={kind === "error"}
          onClick={() => {
            setKind("error");
            setPick("err429");
          }}
        >
          ① الكود وقع برقم أو Exception
        </Pill>
        <Pill
          active={kind === "silent"}
          onClick={() => {
            setKind("silent");
            setPick("amnesia");
          }}
        >
          ② الكود اشتغل بس البوت بايظ
        </Pill>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {(kind === "error" ? errorOpts : silentOpts).map((o) => (
          <button
            key={o.k}
            onClick={() => setPick(o.k)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-sm font-bold transition",
              pick === o.k ? "border-teal-600 bg-teal-50 text-teal-900" : "border-slate-200 bg-white hover:border-teal-400"
            )}
          >
            {o.l}
          </button>
        ))}
      </div>
      <div key={pick} className="fade-up space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-base font-black text-ink">{ans.title}</div>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">{ans.retry}</span>
        </div>
        <p className="text-sm leading-7 text-slate-700">
          <b>السبب: </b>
          {ans.why}
        </p>
        <p className="rounded-xl bg-emerald-50 p-3 text-sm leading-7 text-emerald-900">
          <b>الحل: </b>
          {ans.fix}
        </p>
        <a href={ans.jump} className="inline-block text-xs font-bold text-teal-700 underline">
          ارجع للجزء اللي بيشرح النقطة دي
        </a>
      </div>
    </Panel>
  );
}
