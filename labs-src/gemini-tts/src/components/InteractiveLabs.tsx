import { useRef, useState } from "react";
import { CodeBox, Panel, Pill } from "./ui";
import { cn } from "../utils/cn";

const ALL_VOICES = [
  { n: "Charon", d: "رزين وعميق" },
  { n: "Puck", d: "شبابي وحيوي" },
  { n: "Kore", d: "حازم وواضح" },
  { n: "Sulafat", d: "دافئ وهادئ" },
  { n: "Achird", d: "ودود وقريب" },
];

type Part = { kind: "say" | "act"; v: string };
function parseTags(s: string): Part[] {
  const parts: Part[] = [];
  const re = /<([^<>]+)>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push({ kind: "say", v: s.slice(last, m.index) });
    parts.push({ kind: "act", v: m[1] });
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push({ kind: "say", v: s.slice(last) });
  return parts.filter((p) => p.v.trim() !== "");
}

/* ───────────── 1. Unified Live Code & JSON Builder (S07) ───────────── */
export function LiveCodeBuilder() {
  const [speakersCount, setSpeakersCount] = useState<1 | 2 | 3>(2);
  const [text1, setText1] = useState("يا علاء، الصوت الخام فعلاً بياخد تلاتة ميجا في الدقيقة؟");
  const [style1, setStyle1] = useState("curious and upbeat, casual Egyptian Arabic");
  const [voice1, setVoice1] = useState("Puck");
  const [text2, setText2] = useState("أيوه بالظبط! <pause short> ولو ما ضغطتوش <laugh> الباقة هتخلص.");
  const [style2, setStyle2] = useState("calm, friendly senior mentor tone");
  const [voice2, setVoice2] = useState("Charon");
  const [name2InTurns, setName2InTurns] = useState("Alaa");
  const [name2InCfg, setName2InCfg] = useState("Alaa");
  const [tab, setTab] = useState<"explain" | "python" | "json">("explain");

  const ref2 = useRef<HTMLTextAreaElement>(null);
  const tags = ["pause short", "laugh", "sigh", "gasp", "cough"];
  const icon: Record<string, string> = {
    "pause short": "⏸️",
    laugh: "😄",
    sigh: "😮‍💨",
    gasp: "😲",
    cough: "🤧",
  };

  const insertTag = (t: string) => {
    const tag = `<${t}>`;
    if (speakersCount === 1) {
      setText1((prev) => `${prev} ${tag}`);
      return;
    }
    const el = ref2.current;
    if (!el) return setText2((prev) => `${prev} ${tag}`);
    const a = el.selectionStart ?? text2.length;
    const b = el.selectionEnd ?? text2.length;
    setText2(text2.slice(0, a) + tag + text2.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + tag.length, a + tag.length);
    });
  };

  const nameMismatch = speakersCount === 2 && name2InTurns.trim() !== name2InCfg.trim();
  const tooMany = speakersCount === 3;
  const isValid = !nameMismatch && !tooMany;

  const escPy = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ");

  const pythonCode =
    speakersCount === 1
      ? `import base64
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

interaction = client.interactions.create(
    model="gemini-3.8-flash-tts",
    input=[{
        "type": "user_input",
        "content": [{
            "type": "text",
            "text": "${escPy(text1)}",
            "annotations": [{
                "type": "speech_metadata",
                "style": "${escPy(style1)}",
            }],
        }],
    }],
    response_format={"type": "audio"},
    generation_config={"speech_config": [{"voice": "${voice1}"}]},
)

with open("output.wav", "wb") as f:
    f.write(base64.b64decode(interaction.output_audio.data))`
      : `import base64
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

turns = [
    {
        "type": "text",
        "text": "${escPy(text1)}",
        "annotations": [{
            "type": "speech_metadata",
            "speaker": "Islam",
            "style": "${escPy(style1)}",
        }],
    },
    {
        "type": "text",
        "text": "${escPy(text2)}",
        "annotations": [{
            "type": "speech_metadata",
            "speaker": "${escPy(name2InTurns)}",
            "style": "${escPy(style2)}",
        }],
    },
]

interaction = client.interactions.create(
    model="gemini-3.8-flash-tts",
    input=[{"type": "user_input", "content": turns}],
    response_format={"type": "audio"},
    generation_config={
        "speech_config": {
            "speakers": [
                {"speaker": "Islam", "voice": "${voice1}"},
                {"speaker": "${escPy(name2InCfg)}", "voice": "${voice2}"},
            ]
        }
    },
)

with open("dialogue.wav", "wb") as f:
    f.write(base64.b64decode(interaction.output_audio.data))`;

  const jsonPayload = JSON.stringify(
    {
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "user_input",
          content:
            speakersCount === 1
              ? [
                  {
                    type: "text",
                    text: text1,
                    annotations: [{ type: "speech_metadata", style: style1 }],
                  },
                ]
              : [
                  {
                    type: "text",
                    text: text1,
                    annotations: [{ type: "speech_metadata", speaker: "Islam", style: style1 }],
                  },
                  {
                    type: "text",
                    text: text2,
                    annotations: [{ type: "speech_metadata", speaker: name2InTurns, style: style2 }],
                  },
                ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config:
          speakersCount === 1
            ? [{ voice: voice1 }]
            : {
                speakers: [
                  { speaker: "Islam", voice: voice1 },
                  { speaker: name2InCfg, voice: voice2 },
                ],
              },
      },
    },
    null,
    2
  );

  const previewText = speakersCount === 1 ? text1 : text2;
  const parts = parseTags(previewText);

  return (
    <Panel title="🛠️ مصنع الكود والـ JSON التفاعلي (متكلم واحد / حوار + أوامر صوتية)" badge="يولّد الكود لايف">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        جرّب بنفسك كمبتدئ: بدّل بين <b>متكلم واحد</b> و<b>اتنين</b> و<b>3 متكلمين</b>، ضيف تاجات زي{" "}
        <code dir="ltr">&lt;laugh&gt;</code> أو غيّر اسم المتكلم التاني لحرف سمول (<code>alaa</code> بدل <code>Alaa</code>)،
        وشوف الكود الـ Python والـ JSON وهل الـ API هيقبله ولا هيرجع <b>400</b>!
      </p>

      {/* Speaker count selector */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-slate-700">عدد المتكلمين:</span>
        {([1, 2, 3] as const).map((c) => (
          <Pill key={c} active={speakersCount === c} onClick={() => setSpeakersCount(c)}>
            {c === 1 ? "1 متكلم (قائمة List)" : c === 2 ? "2 متكلمين (قاموس Dict)" : "3 متكلمين (فخ!)"}
          </Pill>
        ))}
      </div>

      {/* Validation status banner */}
      <div
        className={cn(
          "mb-4 rounded-2xl border p-3.5 text-sm leading-7 font-bold",
          isValid
            ? "border-emerald-300 bg-emerald-50 text-emerald-900"
            : "border-rose-300 bg-rose-50 text-rose-900"
        )}
      >
        {tooMany
          ? "🛑 400 INVALID_ARGUMENT — أقصى عدد متكلمين في الطلب الواحد اتنين بس! الحل: ولّد كل مشهد لوحده والزقهم بـ wave."
          : nameMismatch
          ? `🛑 400 INVALID_ARGUMENT — الاسم في turns هو "${name2InTurns}" لكن في speakers مكتوب "${name2InCfg}"! لازم يطابقوه بالحرف (حتى الكابيتال والسمول).`
          : speakersCount === 1
          ? "✅ الطلب سليم — لاحظ إن speech_config بقت قائمة [ {\"voice\": ...} ] عشان متكلم واحد."
          : "✅ الطلب سليم — لاحظ إن speech_config اتقلبت قاموس { \"speakers\": [...] } عشان متكلمين اتنين."}
      </div>

      {/* Tag inserter */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500">أضف أمر لحظي في النص:</span>
        {tags.map((t) => (
          <Pill key={t} onClick={() => insertTag(t)} className="px-3 py-1 font-mono text-xs">
            <span dir="ltr">
              {icon[t]} &lt;{t}&gt;
            </span>
          </Pill>
        ))}
      </div>

      {/* Inputs */}
      <div className={cn("mb-4 grid gap-4", speakersCount >= 2 ? "md:grid-cols-2" : "")}>
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-ink">🧑‍💻 المتكلم الأول (Islam)</span>
            <select
              value={voice1}
              onChange={(e) => setVoice1(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1 font-mono text-xs font-bold"
              dir="ltr"
            >
              {ALL_VOICES.map((v) => (
                <option key={v.n} value={v.n}>
                  {v.n} ({v.d})
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={text1}
            onChange={(e) => setText1(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-slate-300 p-2.5 text-sm leading-7 focus:border-teal-600 focus:outline-none"
          />
          <input
            value={style1}
            onChange={(e) => setStyle1(e.target.value)}
            dir="ltr"
            placeholder="style (مثال: warm and friendly)"
            className="w-full rounded-xl border border-slate-300 px-3 py-1.5 font-mono text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>

        {speakersCount >= 2 && (
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-ink">👨‍🏫 المتكلم التاني</span>
              <select
                value={voice2}
                onChange={(e) => setVoice2(e.target.value)}
                className="rounded-lg border border-slate-300 px-2 py-1 font-mono text-xs font-bold"
                dir="ltr"
              >
                {ALL_VOICES.map((v) => (
                  <option key={v.n} value={v.n}>
                    {v.n} ({v.d})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="font-bold">
                الاسم في turns
                <input
                  value={name2InTurns}
                  onChange={(e) => setName2InTurns(e.target.value)}
                  dir="ltr"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 font-mono"
                />
              </label>
              <label className="font-bold">
                الاسم في speakers
                <input
                  value={name2InCfg}
                  onChange={(e) => setName2InCfg(e.target.value)}
                  dir="ltr"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 font-mono"
                />
              </label>
            </div>
            <textarea
              ref={ref2}
              value={text2}
              onChange={(e) => setText2(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm leading-7 focus:border-teal-600 focus:outline-none"
            />
            <input
              value={style2}
              onChange={(e) => setStyle2(e.target.value)}
              dir="ltr"
              placeholder="style"
              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 font-mono text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Output tabs */}
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill active={tab === "explain"} onClick={() => setTab("explain")}>🎭 إزاي الموديل هيفهم النص؟</Pill>
        <Pill active={tab === "python"} onClick={() => setTab("python")}>🐍 كود Python جاهز</Pill>
        <Pill active={tab === "json"} onClick={() => setTab("json")}>📦 الـ JSON اللي بيتبعت للـ API</Pill>
      </div>

      {tab === "explain" && (
        <div className="fade-up rounded-2xl bg-slate-50 p-4">
          <div className="mb-2 text-xs font-bold text-slate-500">
            ترتيب تنفيذ {speakersCount === 1 ? "الجملة" : "رد المتكلم التاني"} جوه الموديل:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800" dir="ltr">
              🎚️ style: {(speakersCount === 1 ? style1 : style2) || "—"}
            </span>
            {parts.map((p, i) =>
              p.kind === "say" ? (
                <span key={i} className="rounded-xl bg-teal-100 px-3 py-1.5 text-sm text-teal-900">
                  🗣️ ينطق: «{p.v.trim()}»
                </span>
              ) : (
                <span key={i} className="rounded-xl bg-amber-200 px-3 py-1.5 text-sm font-bold text-amber-900" dir="ltr">
                  {icon[p.v] ?? "✨"} [{p.v}] ← ينفّذه كحركة، مش بينطقه
                </span>
              )
            )}
          </div>
        </div>
      )}

      {tab === "python" && (
        <div className="fade-up">
          <CodeBox
            code={pythonCode}
            filename={speakersCount === 1 ? "my_single_tts.py" : "my_dialogue_tts.py"}
            badge="مولّد لايف من اختياراتك"
            maxH="20rem"
          />
        </div>
      )}

      {tab === "json" && (
        <div className="fade-up">
          <CodeBox code={jsonPayload} filename="request_payload.json" badge="HTTP POST /v1beta/interactions" maxH="20rem" />
        </div>
      )}
    </Panel>
  );
}

/* ───────────── 2. BYOK Live Gemini TTS Playground (S09) ───────────── */
export function LiveTtsPlayground({
  selectedVoice,
  onSelectVoice,
}: {
  selectedVoice: string;
  onSelectVoice: (v: string) => void;
}) {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState<"gemini-3.8-flash-tts" | "gemini-3.8-flash-lite-tts">("gemini-3.8-flash-tts");
  const [text, setText] = useState("أهلاً يا إسلام! <pause short> ده أول صوت حي يطلع من Gemini TTS مباشرة في المتصفح.");
  const [style, setStyle] = useState("warm, friendly Egyptian Arabic mentor");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    audioUrl: string;
    b64Preview: string;
    bytesLen: number;
    estSec: number;
    reqJson: string;
  } | null>(null);

  const presets = [
    { label: "تحية مصرية", t: "أهلاً بيك في جلسة الصوت! <pause short> النهارده هنفهم كل حاجة ببساطة.", s: "warm and welcoming, Egyptian Arabic" },
    { label: "ضحكة ووقفة", t: "لو نسيت تضغط ملف الـ WAV <pause short> باقة الإنترنت هتقولك <laugh> سلام عليكم!", s: "playful, cheerful Egyptian mentor" },
    { label: "خبر رسمي فصحى", t: "أهلاً بكم في نشرة التقنية اليومية. نستعرض معكم أحدث تطورات الذكاء الاصطناعي الصوتي.", s: "clear, authoritative news anchor in Modern Standard Arabic" },
  ];

  async function runLive() {
    if (!apiKey.trim()) {
      setError("حط الـ GEMINI_API_KEY بتاعك الأول عشان نقدر نكلم سيرفر جوجل مباشرة.");
      return;
    }
    setLoading(true);
    setError(null);

    const payload = {
      model,
      input: [
        {
          type: "user_input",
          content: [
            {
              type: "text",
              text,
              annotations: [{ type: "speech_metadata", style }],
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: { speech_config: [{ voice: selectedVoice }] },
    };

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(apiKey.trim())}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json().catch(() => ({}))) as {
        error?: { message?: string; code?: number };
        output_audio?: { data?: string };
        outputs?: Array<{ type?: string; data?: string }>;
      };

      if (!res.ok) {
        const msg = data.error?.message || `HTTP ${res.status}`;
        const hint =
          res.status === 400
            ? "راجع شكل الطلب أو النص (400 INVALID_ARGUMENT)."
            : res.status === 401 || res.status === 403
            ? "المفتاح غلط أو مش متفعّل على الحساب (401/403)."
            : res.status === 429
            ? "عدّيت حد الطلبات في الدقيقة (429) — استنى ثواني وجرّب تاني."
            : "حصل خطأ من السيرفر، جرّب تاني بعد لحظات.";
        throw new Error(`${hint} (${msg})`);
      }

      const b64 =
        data.output_audio?.data ||
        data.outputs?.find((o) => o.type === "audio" && o.data)?.data;

      if (!b64) {
        throw new Error("السيرفر رد بنجاح بس ما رجّعش بيانات صوت (output_audio فاضي).");
      }

      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const blob = new Blob([bytes], { type: "audio/wav" });
      const audioUrl = URL.createObjectURL(blob);

      setResult({
        audioUrl,
        b64Preview: b64.slice(0, 140) + (b64.length > 140 ? `... (+${b64.length.toLocaleString("en-US")} حرف)` : ""),
        bytesLen: bytes.length,
        estSec: Math.max(0, (bytes.length - 44) / 48000),
        reqJson: JSON.stringify(payload, null, 2),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "حصل خطأ غير متوقع في الاتصال.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Panel title="🎙️ معمل التجربة الحية (BYOK — جرّب بـ API Key بتاعك)" badge="اختياري · من المتصفح مباشرة">
      <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm leading-7 text-emerald-900">
        <b>🔒 أمان مفتاحك:</b> المفتاح بيتحفظ في الذاكرة المؤقتة لصفحة المتصفح فقط (بيتمسح أول ما تقفل الصفحة)، وبيتبعت مباشرة
        لسيرفر جوجل الرسمي <code dir="ltr">generativelanguage.googleapis.com/v1beta/interactions</code> من غير أي سيرفر وسيط.
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-sm font-bold md:col-span-1">
          GEMINI_API_KEY
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIzaSy..."
            dir="ltr"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
        </label>
        <label className="text-sm font-bold">
          الموديل
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as "gemini-3.8-flash-tts" | "gemini-3.8-flash-lite-tts")}
            dir="ltr"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
          >
            <option value="gemini-3.8-flash-tts">gemini-3.8-flash-tts</option>
            <option value="gemini-3.8-flash-lite-tts">gemini-3.8-flash-lite-tts</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          الصوت (Voice)
          <select
            value={selectedVoice}
            onChange={(e) => onSelectVoice(e.target.value)}
            dir="ltr"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
          >
            {ALL_VOICES.map((v) => (
              <option key={v.n} value={v.n}>
                {v.n} — {v.d}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((p) => (
          <Pill
            key={p.label}
            onClick={() => {
              setText(p.t);
              setStyle(p.s);
            }}
            className="text-xs"
          >
            ✨ {p.label}
          </Pill>
        ))}
      </div>

      <div className="mt-3 space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-slate-300 p-3 text-sm leading-7 focus:border-teal-600 focus:outline-none"
          placeholder="اكتب الجملة اللي عاوز تسمعها..."
        />
        <input
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          dir="ltr"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-600 focus:outline-none"
          placeholder="speech_metadata.style"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          disabled={loading}
          onClick={runLive}
          className="rounded-xl bg-teal-700 px-6 py-2.5 font-bold text-white shadow transition hover:bg-teal-800 disabled:opacity-50"
        >
          {loading ? "⏳ جاري توليد الصوت من Gemini..." : "▶ ولّد واسمع الصوت لايف"}
        </button>
        {result && (
          <a
            href={result.audioUrl}
            download={`gemini_${selectedVoice.toLowerCase()}.wav`}
            className="rounded-xl border border-teal-600 px-4 py-2 text-sm font-bold text-teal-800 hover:bg-teal-50"
          >
            ⬇️ تحميل ملف WAV
          </a>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 p-3.5 text-sm leading-7 text-rose-900">
          ⚠️ {error}
        </div>
      )}

      {result && (
        <div className="fade-up mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <audio controls src={result.audioUrl} className="w-full" />
          <div className="grid gap-2 text-center text-xs sm:grid-cols-3">
            <div className="rounded-xl bg-white p-2.5">
              <div className="text-slate-500">حجم الملف بعد فك Base64</div>
              <div className="font-mono text-sm font-black text-ink" dir="ltr">
                {(result.bytesLen / 1024).toFixed(1)} KB
              </div>
            </div>
            <div className="rounded-xl bg-white p-2.5">
              <div className="text-slate-500">المدة التقريبية (48KB/s)</div>
              <div className="font-mono text-sm font-black text-ink" dir="ltr">
                {result.estSec.toFixed(1)} sec
              </div>
            </div>
            <div className="rounded-xl bg-white p-2.5">
              <div className="text-slate-500">الصيغة</div>
              <div className="font-mono text-sm font-black text-teal-700" dir="ltr">
                WAV (44B Header + PCM)
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300" dir="ltr">
            <div className="mb-1 text-slate-400">Base64 Response Preview:</div>
            <div className="break-all">{result.b64Preview}</div>
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ───────────── 3. Real Audio Demo of wav1 + wav2 Click vs Clean Merge (S11) ───────────── */
export function WavConcatSoundLab() {
  const [playing, setPlaying] = useState<null | "bad" | "good">(null);

  function playDemo(mode: "bad" | "good") {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const sr = ctx.sampleRate;
    const seg1 = 0.55;
    const gap = mode === "bad" ? 0.035 : 0.35; // 44B header glitch vs 0.35s clean silence
    const seg2 = 0.55;
    const total = Math.floor((seg1 + gap + seg2) * sr);
    const buf = ctx.createBuffer(1, total, sr);
    const data = buf.getChannelData(0);

    const n1 = Math.floor(seg1 * sr);
    const ng = Math.floor(gap * sr);

    // Segment 1: warm chord
    for (let i = 0; i < n1; i++) {
      const t = i / sr;
      const env = Math.min(1, t / 0.03) * Math.min(1, (seg1 - t) / 0.04);
      data[i] = (0.6 * Math.sin(2 * Math.PI * 220 * t) + 0.4 * Math.sin(2 * Math.PI * 330 * t)) * env * 0.22;
    }

    // Gap: either harsh header pop ("تك!") or pure zeros (\x00\x00)
    if (mode === "bad") {
      for (let i = 0; i < ng; i++) {
        // Simulate raw ASCII/header bytes interpreted as abrupt PCM spikes
        data[n1 + i] = (i % 2 === 0 ? 1 : -1) * 0.65 * Math.exp(-i / (ng * 0.35));
      }
    } else {
      for (let i = 0; i < ng; i++) {
        data[n1 + i] = 0;
      }
    }

    // Segment 2: second phrase
    for (let i = 0; i < total - n1 - ng; i++) {
      const t = i / sr;
      const env = Math.min(1, t / 0.03) * Math.min(1, (seg2 - t) / 0.05);
      data[n1 + ng + i] =
        (0.6 * Math.sin(2 * Math.PI * 261.6 * t) + 0.4 * Math.sin(2 * Math.PI * 392 * t)) * env * 0.22;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    setPlaying(mode);
    src.onended = () => {
      setPlaying(null);
      ctx.close().catch(() => {});
    };
    src.start();
  }

  return (
    <Panel title="🧱 اسمع بنفسك: ليه wav1 + wav2 بيعمل «تك!»؟" badge="تجربة صوتية حقيقية">
      <div className="mb-3 space-y-2" dir="ltr">
        <div className="flex overflow-hidden rounded-xl text-center font-mono text-xs">
          <div className="w-20 bg-amber-300 p-2.5 font-bold text-amber-950">Header 44B</div>
          <div className="flex-1 bg-teal-100 p-2.5 text-teal-900">audio data #1</div>
          <div className="w-24 animate-pulse bg-rose-500 p-2.5 font-bold text-white">Header 44B 💥 تك!</div>
          <div className="flex-1 bg-teal-100 p-2.5 text-teal-900">audio data #2</div>
        </div>
        <div className="flex overflow-hidden rounded-xl text-center font-mono text-xs">
          <div className="w-20 bg-amber-300 p-2.5 font-bold text-amber-950">Header 44B</div>
          <div className="flex-1 bg-emerald-100 p-2.5 text-emerald-900">PCM #1</div>
          <div className="w-24 bg-slate-800 p-2.5 font-bold text-slate-200">\x00\x00 (0.35s)</div>
          <div className="flex-1 bg-emerald-100 p-2.5 text-emerald-900">PCM #2</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          disabled={playing !== null}
          onClick={() => playDemo("bad")}
          className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-rose-700 disabled:opacity-50"
        >
          {playing === "bad" ? "🔊 شغال..." : "❌ اسمع الدمج الغلط (wav1 + wav2)"}
        </button>
        <button
          disabled={playing !== null}
          onClick={() => playDemo("good")}
          className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow hover:bg-emerald-800 disabled:opacity-50"
        >
          {playing === "good" ? "🔊 شغال..." : "✅ اسمع الدمج النضيف (+ 0.35s سكون)"}
        </button>
      </div>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        السر: لما بتقرأ البايتات الصافية بـ <code>readframes()</code> وتفصل بينهم بـ <code>b"\x00\x00"</code> (سكون تام)،
        المتكلم بياخد نفسه بنعومة من غير أي طقطقة.
      </p>
    </Panel>
  );
}

/* ───────────── 4. Interactive Troubleshooting Wizard (S10) ───────────── */
type WizardKey =
  | "err400"
  | "err401"
  | "err404"
  | "err429"
  | "err5xx"
  | "trapPrompt"
  | "trapNoOpen"
  | "trapSpeed"
  | "trapClick"
  | "trapCut";

const WIZARD_ANSWERS: Record<
  WizardKey,
  { title: string; why: string; fix: string; retry: string; jump: string }
> = {
  err400: {
    title: "400 INVALID_ARGUMENT — غلطة في شكل الطلب",
    why: "نسيت api_version='v1beta'، أو لخبطت بين List و Dict في speech_config، أو أسماء المتكلمين في turns مش مطابقة لـ speakers بالحرف.",
    fix: "ما تعيدش المحاولة! راجع v1beta، واتأكد من مطابقة الكابيتال والسمول في أسماء المتكلمين، وتأكد إن النص ≤ 8,192 توكن.",
    retry: "🛑 ما تعيدش المحاولة — صلّح الكود الأول",
    jump: "#s07",
  },
  err401: {
    title: "401 / 403 PERMISSION_DENIED — مشكلة في المفتاح",
    why: "المفتاح ناقص من .env، أو نسيت load_dotenv()، أو اترفع بالغلط على GitHub فجوجل قفلته حمايةً ليك.",
    fix: "اعمل مفتاح جديد من Google AI Studio، حطه في .env بس، وضيف .env جوه .gitignore.",
    retry: "🛑 ما تعيدش المحاولة — غيّر المفتاح الأول",
    jump: "#s05",
  },
  err404: {
    title: "404 NOT_FOUND — اسم موديل غلط أو قديم",
    why: "كتبت اسم موديل فيه غلطة إملائية، أو استخدمت موديل قديم اتقفل زي gemini-2.5-flash-preview-tts.",
    fix: "استخدم الموديلات المعتمدة: gemini-3.8-flash-tts أو gemini-3.8-flash-lite-tts.",
    retry: "🛑 ما تعيدش المحاولة — حدّث اسم الموديل",
    jump: "#s04",
  },
  err429: {
    title: "429 RESOURCE_EXHAUSTED — زحمة طلبات (Rate Limit)",
    why: "بعت طلبات كتير في دقيقة واحدة وعدّيت الحد المسموح.",
    fix: "طبّق Exponential Backoff + Jitter (استنى 1، 2، 4 ثواني + كسر عشوائي) بحد أقصى 4 محاولات، أو استخدم Batch API لو عندك ملفات كتير.",
    retry: "✅ مؤقت — أعد المحاولة بتأخير متزايد",
    jump: "#s11",
  },
  err5xx: {
    title: "408 / 5xx — السيرفر مشغول أو الطلب طويل",
    why: "المقال طويل أوي فالطلب أخد وقت ومات (Timeout)، أو زحمة لحظية على سيرفرات جوجل.",
    fix: "قطّع المقال لجمل ≤ 900 حرف، وأعد المحاولة بتأخير متزايد + Jitter.",
    retry: "✅ مؤقت — قصّر النص وحاول تاني",
    jump: "#s11",
  },
  trapPrompt: {
    title: "الموديل قرأ تعليماتك بصوت عالٍ!",
    why: "كتبت التوجيه زي «قول بحماس:» جوه حقل text نفسه.",
    fix: "انقل التوجيه جوه annotations → speech_metadata → style، وسيب text للكلام اللي هيتنطق بس (مع <laugh> و <pause short>).",
    retry: "🔧 تعديل في الكود",
    jump: "#s07",
  },
  trapNoOpen: {
    title: "ملف الصوت مش راضي يفتح أصلاً",
    why: "نسيت base64.b64decode()، أو حفظت قطع Streaming الخام (audio/l16) مباشرة في .wav من غير wave.open().",
    fix: "اتأكد من فك Base64، وفي الـ Streaming لازم wave.open() عشان يكتب الـ 44B Header.",
    retry: "🔧 تعديل في الكود",
    jump: "#s08",
  },
  trapSpeed: {
    title: "الصوت بطيء وتخين أو سريع زي السنجاب",
    why: "كتبت setframerate(16000) أو 48000 لبيانات جاية بسرعة 24000 Hz.",
    fix: "ثبّت wf.setframerate(24000) و wf.setnchannels(1) و wf.setsampwidth(2).",
    retry: "🔧 تعديل في الـ Header",
    jump: "#s08",
  },
  trapClick: {
    title: "سمعت «تك!» في الأول أو في نص الملف",
    why: "يا إما Double WAV Header في الطلب العادي، يا إما دمجت ملفين WAV بالزائد (wav1 + wav2).",
    fix: "في الطلب العادي احفظ بـ open('wb') مباشرة. وللدمج اقرأ البايتات الصافية بـ readframes() تحت Header واحد.",
    retry: "🔧 تعديل طريقة الحفظ/الدمج",
    jump: "#s11",
  },
  trapCut: {
    title: "الكلام اتقطع قبل آخر المقال",
    why: "عدّيت حد الـ 16,384 توكن صوتي (~10.9 دقيقة) في الطلب الواحد.",
    fix: "استخدم chunk_by_sentence() لتقطيع المقال عند النقط والفواصل، وادمج المقاطع بـ BytesIO + wave.",
    retry: "🔧 تقطيع المقال لجمل",
    jump: "#s11",
  },
};

export function TroubleshootingWizard() {
  const [kind, setKind] = useState<"error" | "audio">("error");
  const [pick, setPick] = useState<WizardKey>("err429");

  const errorOpts: { k: WizardKey; l: string }[] = [
    { k: "err400", l: "400 · INVALID_ARGUMENT" },
    { k: "err401", l: "401 / 403 · المفتاح" },
    { k: "err404", l: "404 · NOT_FOUND" },
    { k: "err429", l: "429 · زحمة (Rate Limit)" },
    { k: "err5xx", l: "408 / 5xx · Timeout" },
  ];
  const audioOpts: { k: WizardKey; l: string }[] = [
    { k: "trapPrompt", l: "نطق التوجيه بصوت عالٍ" },
    { k: "trapNoOpen", l: "الملف مش بيفتح" },
    { k: "trapSpeed", l: "الصوت بطيء أو سنجاب" },
    { k: "trapClick", l: "فيه «تك!» أو طقطقة" },
    { k: "trapCut", l: "اتقطع قبل آخر المقال" },
  ];

  const ans = WIZARD_ANSWERS[pick];

  return (
    <Panel title="🩺 عيادة التشخيص السريع: إيه المشكلة اللي قدامك دلوقتي؟" badge="خطوتين وتعرف الحل">
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill
          active={kind === "error"}
          onClick={() => {
            setKind("error");
            setPick("err429");
          }}
        >
          ① الكود ضرب Error برقم
        </Pill>
        <Pill
          active={kind === "audio"}
          onClick={() => {
            setKind("audio");
            setPick("trapSpeed");
          }}
        >
          ② الكود اشتغل بس الصوت بايظ
        </Pill>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(kind === "error" ? errorOpts : audioOpts).map((o) => (
          <button
            key={o.k}
            onClick={() => setPick(o.k)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-sm font-bold transition",
              pick === o.k
                ? "border-teal-600 bg-teal-50 text-teal-900 shadow-sm"
                : "border-slate-200 bg-white hover:border-teal-400"
            )}
          >
            {o.l}
          </button>
        ))}
      </div>

      <div key={pick} className="fade-up space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-base font-black text-ink">{ans.title}</div>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
            {ans.retry}
          </span>
        </div>
        <p className="text-sm leading-7 text-slate-700">
          <b>🕵️ السبب:</b> {ans.why}
        </p>
        <p className="rounded-xl bg-emerald-50 p-3 text-sm leading-7 text-emerald-900">
          <b>🔧 الحل الفوري:</b> {ans.fix}
        </p>
        <a href={ans.jump} className="inline-block text-xs font-bold text-teal-700 underline">
          ← ارجع للدرس اللي بيشرح النقطة دي بالتفصيل
        </a>
      </div>
    </Panel>
  );
}

/* ───────────── 5. Printable One-Page Cheat Sheet Modal ───────────── */
export function CheatSheetModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-black text-ink">📄 الملخص السريع للطباعة (Gemini TTS Cheat Sheet)</h2>
            <p className="text-xs text-slate-500">كل الأرقام والقواعد الذهبية في صفحة واحدة — تقدر تطبعها أو تحفظها PDF</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
            >
              🖨️ اطبع / احفظ PDF
            </button>
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold hover:bg-slate-100"
            >
              ✕ إغلاق
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-sm leading-7">
          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">1. أرقام Gemini TTS الأساسية</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li><b>Sample Rate:</b> 24,000 Hz (يغطي لحد 12 kHz بنظرية Nyquist)</li>
              <li><b>Bit Depth:</b> 16-bit (2 بايت لكل عينة · 65,536 مستوى)</li>
              <li><b>Channels:</b> Mono (قناة واحدة) ← 48,000 بايت/ثانية = 2.88 MB/دقيقة</li>
              <li><b>التوكنات:</b> 25 توكن صوتي/ثانية · حد الإدخال 8,192 · حد الإخراج 16,384 (~10.9 دقيقة)</li>
              <li><b>الـ API Version:</b> لازم <code dir="ltr">http_options=&#123;"api_version": "v1beta"&#125;</code></li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">2. الموديلات والأسعار (ديسمبر 2026)</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li><code dir="ltr">gemini-3.8-flash-tts</code>: أعلى جودة وتمثيل · 130 لغة · $18/1M صوت ($9 Batch)</li>
              <li><code dir="ltr">gemini-3.8-flash-lite-tts</code>: أسرع وأوفر · 101 لغة · $12/1M صوت ($6 Batch)</li>
              <li><b>الموديلات القديمة (2.5 / 3.1):</b> بتتقفل 18 ديسمبر 2026 — ما تستخدمهاش</li>
              <li><b>التشغيل المباشر:</b> Streaming بيرجع <code>audio/l16</code> بدون Header (استخدم <code>wave</code> أو <code>sounddevice</code>)</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">3. قواعد التوجيه والمتكلمين</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li>الأسلوب العام في <code>speech_metadata.style</code> — <b>أبداً</b> مش جوه <code>text</code></li>
              <li>الحركات اللحظية جوه النص: <code dir="ltr">&lt;pause short&gt; &lt;laugh&gt; &lt;sigh&gt; &lt;gasp&gt; &lt;cough&gt;</code></li>
              <li>متكلم واحد ← <code>speech_config: [{"{"}"voice": "Charon"{"}"}]</code> (List)</li>
              <li>اتنين متكلمين (الحد الأقصى) ← <code>speech_config: {"{"}"speakers": [...]{"}"}</code> (Dict) ومطابقة الأسماء بالحرف</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-2 font-black text-ink">4. قائمة مراجعة الإنتاج (Production Checklist)</h3>
            <ul className="list-disc space-y-1 pr-5">
              <li>المفتاح في <code>.env</code> فقط + Fast-Fail عند التشغيل</li>
              <li>نضّف اللينكات والرموز وقطّع عند الجمل (<code>≤ 900</code> حرف)</li>
              <li>أعد المحاولة فقط على <code>&#123;408, 429, 500, 502, 503, 504&#125;</code> مع Backoff + Jitter</li>
              <li>للدمج: <code>readframes()</code> + سكون <code>b"\x00\x00"</code> (0.35s) — ممنوع <code>wav1 + wav2</code></li>
              <li>اضغط للويب بـ FFmpeg إلى <b>Opus 32kbps</b> (أصغر 12×) أو <b>MP3 128kbps</b></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
