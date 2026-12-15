import { useEffect, useMemo, useState } from "react";
import { Callout, Chat, CodeBox, Panel, Pill, Section, Slider, Terminal } from "../components/ui";
import { CodeWalkthrough, type Segment } from "../components/CodeWalkthrough";
import { TroubleshootingWizard, WavConcatSoundLab } from "../components/InteractiveLabs";
import { BAD, GOOD } from "../data/codes";
import { cn } from "../utils/cn";

/* ─────────────────────────── 10 ─────────────────────────── */
const ERRORS = [
  { code: "400", name: "INVALID_ARGUMENT", cause: "إنت باعت حاجة غلط في الطلب: نسيت v1beta، أو لخبطت بين القائمة والقاموس في speech_config، أو كاتب اسم متكلم مش متطابق، أو النص أطول من 8,192 توكن.", retry: false, fix: "ما تعيدش المحاولة؛ راجع شكل الطلب وأسماء المتكلمين في الكود." },
  { code: "401 / 403", name: "PERMISSION_DENIED", cause: "المفتاح ناقص أو غلط، أو رفعته بالغلط على GitHub فجوجل قفلته أوتوماتيك حمايةً ليك.", retry: false, fix: "اعمل مفتاح جديد فوراً، امسح القديم، واحفظه في .env بس." },
  { code: "402", name: "PAYMENT_REQUIRED", cause: "رصيدك المدفوع مسبقاً خلص.", retry: false, fix: "اشحن الرصيد واعمل تنبيه ميزانية عشان الخدمة ما تقفش فجأة." },
  { code: "404", name: "NOT_FOUND", cause: "اسم الموديل مكتوب غلط، أو بتحاول تنادي موديل قديم اتقفل (زي 2.5-preview-tts).", retry: false, fix: "استخدم gemini-3.8-flash-tts أو gemini-3.8-flash-lite-tts." },
  { code: "429", name: "RESOURCE_EXHAUSTED", cause: "بعت طلبات كتير أوي في دقيقة واحدة وعدّيت الحد المسموح (Rate Limit).", retry: true, fix: "استنى شوية وحاول تاني بتأخير متزايد (1 ثانية، 2، 4…) بحد أقصى 4 مرات." },
  { code: "408 / 5xx", name: "TIMEOUT / SERVER", cause: "الطلب أخد وقت طويل ومات، أو فيه زحمة لحظية على سيرفرات جوجل.", retry: true, fix: "قصّر حجم النص اللي بتبعته في المرة الواحدة، وجرّب تاني بعد ثواني." },
];

const TRAPS = [
  { s: "الموديل نطق «قول بحماس:» بصوت عالٍ!", c: "كتبت التوجيه جوه حقل text؛ والموديل بيعامله كنص بيتقري حرفياً.", f: "انقل التوجيه جوه speech_metadata.style واستخدم <...> للضحك والوقفات فقط.", i: "🗣️" },
  { s: "الملف مش راضي يفتح خالص!", c: "نسيت تفك الـ Base64، أو حفظت بايتات الـ Streaming الخام في ملف .wav من غير wave.", f: "اتأكد من b64decode، وفي الـ Streaming استخدم wave.open().", i: "📂" },
  { s: "سمعت «تك!» في الأول أو المدة غلط", c: "Double WAV Header: الملف جاي فيه الـ 44 بايت جاهزين في الطلب العادي، وانت لبّسته 44 بايت كمان بـ wave!", f: "في الطلب العادي اكتب البايتات على الهارد مباشرة بـ open('wb') من غير wave.", i: "💥" },
  { s: "الصوت بطيء وتخين أو سريع زي السنجاب", c: "كتبت Sample Rate غلط في الـ Header: بيانات 24 kHz لو شغلتها على 16 kHz بتتبطّأ، ولو على 48 kHz بتتسرّع للضعف!", f: "ثبّت setframerate(24000) طالما المخرج الافتراضي 24 kHz.", i: "🐢" },
  { s: "الكلام اتقطع قبل آخر المقال", c: "المقال طويل أوي وعدّى حد الـ 16,384 توكن صوتي (~10.9 دقيقة).", f: "قطّع المقال لفقرات عند النقط والفواصل، وادمجهم مع بعض.", i: "✂️" },
  { s: "نطق عربي غلط أو قرأ لينك موقع حرف حرف", c: "كلمات بتتكتب زي بعضها (عَلَم / عِلْم) من غير تشكيل، أو سايب روابط https://… ورموز كود جوه النص.", f: "اكتب لودن المستمع مش لعينه: شكّل الكلمة المحيّرة بس، وبدل الروابط بكلام طبيعي.", i: "🔗" },
  { s: "خطأ لما ضفت متكلم تالت", c: "الحوار المباشر بيشيل اتنين متكلمين بس في الطلب الواحد.", f: "ولّد كل دور أو مشهد لوحده بنفس اسم الصوت، والزقهم في ملف واحد بـ wave.", i: "👥" },
];

const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

function RetrySim() {
  const [code, setCode] = useState(429);
  const codes = [400, 401, 403, 404, 408, 429, 500, 502, 503, 504];
  const retry = RETRYABLE.has(code);
  const delays = [0, 1, 2, 3].map((a) => 2 ** a);
  return (
    <Panel title="🔁 محاكي إعادة المحاولة: أحاول تاني ولا أقف؟" badge="RETRYABLE_CODES">
      <div className="mb-4 flex flex-wrap gap-2" dir="ltr">
        {codes.map((c) => (
          <Pill key={c} active={c === code} onClick={() => setCode(c)} className="font-mono">{c}</Pill>
        ))}
      </div>
      <div className={cn("rounded-2xl p-4", retry ? "bg-emerald-50" : "bg-rose-50")}>
        <div className={cn("mb-2 text-lg font-black", retry ? "text-emerald-800" : "text-rose-800")}>
          {retry ? `✅ ${code} مؤقت — حاول تاني` : `🛑 ${code} غلطة منّا — وقّف فوراً`}
        </div>
        {retry ? (
          <div className="flex flex-wrap items-center gap-2" dir="ltr">
            {delays.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="rounded-lg bg-white px-3 py-1.5 font-mono text-xs shadow">try {i + 1}</span>
                {i < delays.length && <span className="font-mono text-xs text-emerald-700">wait {d}s + jitter(0–0.5)</span>}
                <span>→</span>
              </div>
            ))}
            <span className="rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs text-amber-300">raise (آخر محاولة)</span>
          </div>
        ) : (
          <p className="leading-7 text-rose-900">
            الكود ده مش في <code dir="ltr">RETRYABLE_CODES</code>. لو لفّيت عليه بـ <code dir="ltr">while True</code> هتفضل تجرب لأبد الآبدين — لازم تصلّح الطلب أو المفتاح الأول.
          </p>
        )}
      </div>
    </Panel>
  );
}

function HerdViz() {
  const [seed, setSeed] = useState(1);
  const clients = 18;
  const data = useMemo(() => {
    void seed;
    return Array.from({ length: clients }, () => {
      let t = 0;
      return [0, 1, 2, 3].map((a) => {
        t += 2 ** a + Math.random() * 0.5;
        return t;
      });
    });
  }, [seed]);
  const W = 640, rowH = 11, H = clients * rowH + 24, max = 16;
  const x = (t: number) => (t / max) * (W - 20) + 10;
  return (
    <Panel title="🐘 ليه Jitter + Backoff؟ (Thundering Herd)">
      <p className="mb-3 text-sm leading-7 text-slate-600">
        لو 18 مستخدم خدوا 429 في نفس اللحظة: الأحمر (استنّى ثانيتين ثابتة) هيهجموا كلهم في نفس الثانية تاني. الأخضر (ضاعف الوقت + كسر عشوائي) بيتوزعوا على
        الزمن والسيرفر بيلحق يتنفس.
      </p>
      <div className="overflow-hidden rounded-2xl bg-slate-900 p-2" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H * 2 + 30}`} className="w-full">
          <text x="10" y="12" fill="#fca5a5" fontSize="11">Fixed 2s — الكل بيرجع مع بعض</text>
          {Array.from({ length: clients }).map((_, r) =>
            [2, 4, 6, 8].map((t, k) => <circle key={`${r}-${k}`} cx={x(t)} cy={22 + r * rowH} r="3" fill="#f87171" opacity="0.8" />)
          )}
          <text x="10" y={H + 22} fill="#6ee7b7" fontSize="11">Exponential Backoff + Jitter — موزّعين</text>
          {data.map((row, r) => row.map((t, k) => <circle key={`${r}-${k}`} cx={x(t)} cy={H + 32 + r * rowH} r="3" fill="#34d399" opacity="0.85" />))}
        </svg>
      </div>
      <button onClick={() => setSeed((s) => s + 1)} className="mt-3 rounded-xl border border-slate-300 px-4 py-1.5 text-sm font-bold hover:border-teal-600">🎲 اعمل عشوائية جديدة</button>
    </Panel>
  );
}

export function S10() {
  const [open, setOpen] = useState<number | null>(0);
  const [eopen, setEopen] = useState<number | null>(4);
  return (
    <Section id="s10" num="10" title="دليل المشاكل والأعطال: أخطاء الـ API وفخاخ الصوت الصامتة">
      <Chat who="islam">ده أهم فصل بالنسبالي — لما يطلع خطأ أو الصوت يبوظ، أعرف السبب منين؟</Chat>
      <Chat who="alaa">المشاكل نوعين: نوع الـ API هيرد عليك بكود رقمي يقولك إيه اللي باظ، ونوع تاني خبيث: الكود هيعدّي فيه عادي بس لما تشغّل الملف هتلاقي الصوت بايظ! ابدأ بـ <b>عيادة التشخيص السريع</b> تحت عشان توصل للحل في ثانيتين:</Chat>

      <TroubleshootingWizard />

      <Panel title="أولاً: لو السيرفر رد عليك بكود خطأ (HTTP Errors)">
        <div className="space-y-2">
          {ERRORS.map((e, i) => (
            <div key={e.code} className="overflow-hidden rounded-2xl border border-slate-200">
              <button onClick={() => setEopen(eopen === i ? null : i)} className="flex w-full items-center gap-3 bg-slate-50 px-4 py-3 text-right hover:bg-slate-100">
                <span className="w-24 shrink-0 rounded-lg bg-ink px-2 py-1 text-center font-mono text-sm font-black text-amber-300" dir="ltr">{e.code}</span>
                <span className="flex-1 font-mono text-sm font-bold text-slate-700" dir="ltr">{e.name}</span>
                <span className={cn("rounded-full px-3 py-0.5 text-xs font-bold", e.retry ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
                  {e.retry ? "نحاول تاني ✓" : "لأ — صلّح الأول"}
                </span>
              </button>
              {eopen === i && (
                <div className="fade-up grid gap-3 p-4 text-sm leading-7 md:grid-cols-2">
                  <div><b className="text-slate-500">معناه إيه؟</b><br />{e.cause}</div>
                  <div><b className="text-slate-500">تعمل إيه فوراً؟</b><br />{e.fix}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Panel>

      <RetrySim />
      <HerdViz />

      <Panel title="ثانياً: الفخاخ الخبيثة — الكود نجح بس الصوت طلع بايظ!" badge="اختار اللي بتسمعه">
        <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
          <div className="flex flex-col gap-2">
            {TRAPS.map((t, i) => (
              <button key={i} onClick={() => setOpen(i)} className={cn("flex items-center gap-2 rounded-xl border px-3 py-2.5 text-right text-sm font-bold transition", open === i ? "border-rose-500 bg-rose-50 text-rose-900" : "border-slate-200 bg-white hover:border-rose-300")}>
                <span className="text-xl">{t.i}</span>{t.s}
              </button>
            ))}
          </div>
          {open !== null && (
            <div key={open} className="fade-up space-y-3 self-start rounded-2xl bg-slate-50 p-5">
              <div className="text-sm font-bold text-slate-500">اللي بتسمعه في السماعة</div>
              <div className="text-lg font-black text-rose-800">{TRAPS[open].i} {TRAPS[open].s}</div>
              <div className="rounded-xl bg-white p-3 leading-8"><b>🕵️ إيه اللي حصل من ورا ضهرك؟</b><br />{TRAPS[open].c}</div>
              <div className="rounded-xl bg-emerald-50 p-3 leading-8 text-emerald-900"><b>🔧 إزاي تصلحه في ثانية؟</b><br />{TRAPS[open].f}</div>
            </div>
          )}
        </div>
      </Panel>
    </Section>
  );
}

/* ─────────────────────────── 11 ─────────────────────────── */
const BUGS = [
  { n: 1, t: "مفتاح مكشوف + نسيان v1beta", lines: [4] },
  { n: 2, t: "حلقة لا نهائية while True", lines: [7, 8, 18, 19, 20] },
  { n: 3, t: "موديل قديم بيتقفل 18 ديسمبر", lines: [10] },
  { n: 4, t: "توجيه جوه النص + لينكات خام", lines: [5, 13] },
  { n: 5, t: "Header تاني وبسرعة 16000 غلط", lines: [22, 23, 24] },
];

const DEFAULT_SAMPLE =
  "النهارده هنتكلم عن الصوت. الموجة بتتحول لأرقام! تخيل إنك بتصوّر مروحة بتلف؟ كل لقطة بتتحفظ بدقة ستاشر بت. لو عاوز التفاصيل زور https://example.com/audio-guide دلوقتي 🚀. وبعدين نضغط الملف لـ Opus عشان الباقة.";

function ChunkLab() {
  const [userText, setUserText] = useState(DEFAULT_SAMPLE);
  const [max, setMax] = useState(90);
  const [mode, setMode] = useState<"naive" | "smart">("smart");

  const urlCount = (userText.match(/https?:\/\/\S+/g) || []).length;
  const norm = userText
    .replace(/https?:\/\/\S+/g, "الرابط في المرفق")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

  const words = norm ? norm.split(/\s+/).length : 0;
  const estSec = Math.round((words / 145) * 60);
  const estAudioTokens = estSec * 25;

  const naive: { piece: string; bad: boolean }[] = [];
  for (let i = 0; i < norm.length; i += max) {
    const piece = norm.slice(i, i + max);
    const cutInWord = i + max < norm.length && norm[i + max - 1] !== " " && norm[i + max] !== " ";
    naive.push({ piece, bad: cutInWord });
  }

  const sentences = norm ? norm.split(/(?<=[.!؟?])\s+/) : [];
  const smart: string[] = [];
  let cur = "";
  let err: string | null = null;
  for (const s of sentences) {
    if (s.length > max) {
      err = `جملة طولها ${s.length} حرف أكبر من الحد ${max} → ValueError("Sentence exceeds safe chunk length.")`;
      break;
    }
    if (cur && cur.length + s.length + 1 > max) {
      smart.push(cur);
      cur = s;
    } else cur = `${cur} ${s}`.trim();
  }
  if (cur && !err) smart.push(cur);

  return (
    <Panel title="✂️ معمل التقطيع والتنضيف: جرّب على مقالك بنفسك!" badge="اكتب أو الزق أي نص">
      <div className="mb-2 flex items-center justify-between">
        <label className="text-xs font-bold text-slate-500">اكتب أو الزق أي مقال عربي (جرب تضيف لينك https:// أو إيموجي):</label>
        <button
          onClick={() => setUserText(DEFAULT_SAMPLE)}
          className="text-xs font-bold text-teal-700 hover:underline"
        >
          ↺ رجّع المثال الأصلي
        </button>
      </div>
      <textarea
        value={userText}
        onChange={(e) => setUserText(e.target.value)}
        rows={3}
        className="mb-3 w-full rounded-xl border border-slate-300 p-3 text-sm leading-7 focus:border-teal-600 focus:outline-none"
      />

      {/* Live text stats */}
      <div className="mb-4 grid gap-2 text-center text-xs sm:grid-cols-4">
        <div className="rounded-xl bg-slate-100 p-2.5">
          <div className="text-slate-500">عدد الكلمات</div>
          <div className="font-mono text-sm font-black text-ink">{words}</div>
        </div>
        <div className="rounded-xl bg-slate-100 p-2.5">
          <div className="text-slate-500">المدة المتوقعة</div>
          <div className={cn("font-mono text-sm font-black", estSec > 600 ? "text-rose-600" : "text-teal-700")}>
            ~{estSec} ثانية
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 p-2.5">
          <div className="text-slate-500">توكنات الصوت (~25/ث)</div>
          <div className="font-mono text-sm font-black text-ink">{estAudioTokens.toLocaleString("en-US")}</div>
        </div>
        <div className="rounded-xl bg-slate-100 p-2.5">
          <div className="text-slate-500">روابط اتنضفت</div>
          <div className="font-mono text-sm font-black text-emerald-700">{urlCount} رابط</div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Pill active={mode === "naive"} onClick={() => setMode("naive")}>❌ text[i:i+N] بالحروف</Pill>
        <Pill active={mode === "smart"} onClick={() => setMode("smart")}>✅ بالجمل + تنضيف اللينكات والإيموجي</Pill>
      </div>
      <Slider label="max_chars (للتجربة صغّرناه من 900)" value={max} min={30} max={300} onChange={setMax} />
      <div className="mt-4 space-y-2">
        {mode === "naive"
          ? naive.map((c, i) => (
              <div key={i} className={cn("rounded-xl border p-3 leading-8", c.bad ? "border-rose-300 bg-rose-50" : "border-slate-200 bg-white")}>
                <span className="ml-2 font-mono text-xs text-slate-400">#{i + 1}</span>
                {c.piece}
                {c.bad && <span className="mr-2 rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">✂️ كلمة اتقطعت نصين!</span>}
              </div>
            ))
          : err
          ? <div className="rounded-xl bg-rose-50 p-4 font-mono text-sm text-rose-800" dir="ltr">{err}</div>
          : smart.map((c, i) => (
              <div key={i} className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 leading-8">
                <span className="ml-2 font-mono text-xs text-emerald-600">#{i + 1} · {c.length} حرف</span>
                {c}
              </div>
            ))}
      </div>
      {mode === "smart" && !err && (
        <p className="mt-3 text-sm text-emerald-800">
          ✅ اتقسم لـ <b>{smart.length}</b> قطعة نظيفة، كل قطعة بتخلص عند نقطة أو علامة تعجب/استفهام، واللينكات والإيموجي اتنضفوا!
        </p>
      )}
    </Panel>
  );
}

const GOOD_SEGS: Segment[] = [
  {
    from: 6, to: 26, title: "تنضيف النص وتقطيع المقال عند الجمل",
    qa: [
      { who: "islam", text: <>إيه السطر الغريب اللي في <code dir="ltr">re.split(r"(?&lt;=[.!؟])\s+", text)</code> ده يا علاء؟ شكله يخوّف!</> },
      { who: "alaa", text: <>ده Regex بسيط خالص معناه: «اقطع فقط بعد ما تلاقي نقطة أو علامة تعجب أو استفهام ووراها مسافة» — عشان ما يقصّش كلمة من نصها أبداً! واللي فوقيه <code>normalize_for_speech</code> بيشيل أي لينك https://… ويبدله بكلمة «الرابط في المرفق» عشان الموديل ما يقرأش اللينك حرف حرف. ولو جملة واحدة طلعت أطول من 900 حرف بنرفع خطأ واضح بدل ما تتقطع غلط.</> },
    ],
  },
  {
    from: 28, to: 48, title: "إعادة المحاولة الذكية (Backoff + Jitter)",
    qa: [
      { who: "islam", text: <>ليه عملنا <code>delay = (2 ** attempt) + random.uniform(0.0, 0.5)</code>؟ ما كنا نستنى ثانيتين ثابتين وخلاص!</> },
      { who: "alaa", text: <>فكّر فيها بعين سينيور: لو السيرفر رجّع 429 (زحمة) لـ 500 مستخدم في نفس اللحظة، وكلهم استنّوا ثانيتين بالظبط… كلهم هيهجموا تاني في نفس الثانية والسيرفر هيقع تاني (دي اسمها <b>Thundering Herd</b>)! فبنضاعف وقت الانتظار (1، 2، 4 ثواني) ونضيف كسر عشوائي نص ثانية عشان نخفف الزحمة، وبنوقف لو الخطأ من عندنا (400 أو 403) لأنها مش في <code>RETRYABLE_CODES</code>.</> },
    ],
  },
  {
    from: 50, to: 66, title: "دمج الملفات في الرام بـ BytesIO + نفس طبيعي",
    qa: [
      { who: "islam", text: <>إيه <code>io.BytesIO(wav_bytes)</code> دي؟ وإيه الصفرين اللي في <code>b"\x00\x00"</code>؟</> },
      { who: "alaa", text: <>كل قطعة راجعة من <code>synthesize_chunk</code> هي ملف WAV كامل بأوله 44 بايت ورقة تعريف. لو حفظناهم على الهارد وبعدين قريناهم هنبطّأ السيرفر، فـ <code>io.BytesIO</code> بيخدع بايثون ويخليه يعامل البايتات اللي في الرام كأنها ملف مفتوح! بناخد منه الصوت الصافي بـ <code>readframes()</code> من غير الـ Header، ونلزق بين كل فقرة والتانية بايتات أصفار (<code>\x00\x00</code> = سكون تام لمدة 0.35 ثانية) عشان المتكلم ياخد نفسه، وفي الآخر نكتب ملف واحد سليم!</> },
    ],
  },
];

export function S11() {
  const [bug, setBug] = useState<number | null>(null);
  const [view, setView] = useState<"bad" | "good">("bad");
  const bugLines = bug ? BUGS.find((b) => b.n === bug)!.lines : [];
  const sols = [
    { n: 1, t: "قص بالحروف + while True + دمج wav1 + wav2", pro: "تخلص في 10 سطور.", con: "لفّ لأبد، كلمات مقسومة نصين، وصوت مكسور.", v: "مرفوض", c: "border-rose-300 bg-rose-50", b: "bg-rose-600" },
    { n: 2, t: "بعت المقال كله في طلب واحد من غير قص", pro: "نبرة متصلة من الأول للآخر.", con: "هيقع Timeout أو يتقطع بعد ~10.9 دقيقة.", v: "للنصوص القصيرة بس", c: "border-amber-300 bg-amber-50", b: "bg-amber-600" },
    { n: 3, t: "تنضيف + قص بالجمل + Retry ذكي + دمج PCM صافي", pro: "أمان، ما يقصّش كلمة، يحترم السيرفر، ويطلع ملف سليم.", con: "كود أطول شوية (~66 سطر) بس ده الصح في الشغل الحقيقي.", v: "الأفضل للإنتاج", c: "border-emerald-400 bg-emerald-50", b: "bg-emerald-600" },
  ];
  return (
    <Section id="s11" num="11" title="حكاية برودكشن حقيقية: «اشتغل عندي… ووقع مع أول مقال!»">
      <Callout tone="warn" title="القصة">
        إسلام خلّص الكود ورفعه على السيرفر عشان يحوّل مقالات المدونة لصوت. في التجربة على جملتين كان شغال زي الفل. أول ما نزل مقال حقيقي (1,800 كلمة
        وفيه لينك) ودخل 15 مستخدم في نفس الدقيقة، الدنيا ولعت: الموديل قرأ اللينك حرف حرف، الصوت طلع بطيء وفيه «تكة» في الأول، نص المستخدمين شافوا
        Crash بسبب زحمة 429، وفوق ده كله المفتاح كان مكتوب جوه الكود!
      </Callout>
      <Chat who="islam">
        بسيطة يا علاء! هحط <code dir="ltr">while True</code> تحاول تاني لو حصل أي خطأ، وهقطع المقال كل 1000 حرف بـ <code dir="ltr">text[i:i+1000]</code>، والزق الملفات في بعض بالزائد{" "}
        <code dir="ltr">wav1 + wav2</code>!
      </Chat>
      <Chat who="alaa">
        امسك نفسك يا بطل! الحل السريع ده هيجيب كوارث أكبر. فكّر معايا في 3 أسئلة: <br />
        ① لو المفتاح اتقفل (403) أو الكود غلط (400)، الـ <code>while True</code> بتاعتك هتقعد تجرّب لأبد ومش هتوقف غير لما السيرفر يقع! <br />
        ② لو الحرف رقم 1000 جه في نص كلمة «البرمجة»، الموديل هينطق «البر» في ملف و«مجة» في ملف تاني؟ <br />
        ③ لما تلزق ملفين WAV بالزائد، ورقة البيانات اللي في أول الملف التاني (44 بايت) بتتحشر في نص الصوت! فالمشغّل يقراها كصوت عشوائي ويعمل «تك!»، وغالباً يقف بعد الجزء الأول. اسمع الفرق بودانك تحت:
      </Chat>

      <WavConcatSoundLab />

      <div>
        <h3 className="mb-3 text-lg font-extrabold">نقارن 3 حلول بعين سينيور</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {sols.map((s) => (
            <div key={s.n} className={cn("flex flex-col rounded-3xl border-2 p-5", s.c)}>
              <div className="mb-2 flex items-center gap-2">
                <span className={cn("flex h-8 w-8 items-center justify-center rounded-full font-black text-white", s.b)}>{s.n}</span>
                <span className={cn("rounded-full px-3 py-0.5 text-xs font-black text-white", s.b)}>{s.v}</span>
              </div>
              <h4 className="mb-3 font-extrabold leading-7">{s.t}</h4>
              <p className="text-sm leading-7 text-emerald-900">👍 {s.pro}</p>
              <p className="text-sm leading-7 text-rose-900">👎 {s.con}</p>
            </div>
          ))}
        </div>
      </div>

      <Panel title="🔍 الكود «قبل» و«بعد»">
        <div className="mb-4 flex gap-2">
          <Pill active={view === "bad"} onClick={() => setView("bad")}>❌ قبل — 5 أخطاء في نفس الوقت</Pill>
          <Pill active={view === "good"} onClick={() => setView("good")}>✅ بعد — كود سينيور</Pill>
        </div>
        {view === "bad" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {BUGS.map((b) => (
                <button
                  key={b.n}
                  onMouseEnter={() => setBug(b.n)}
                  onClick={() => setBug(bug === b.n ? null : b.n)}
                  className={cn("rounded-xl border px-3 py-1.5 text-sm font-bold transition", bug === b.n ? "border-rose-500 bg-rose-100 text-rose-900" : "border-slate-300 bg-white hover:border-rose-400")}
                >
                  <span className="ml-1 text-rose-600">({b.n})</span> {b.t}
                </button>
              ))}
            </div>
            <CodeBox code={BAD} filename="tts_bad.py" badge="BEFORE — كود التجربة الخطير" highlightLines={bugLines} accent="#f87171" maxH="26rem" />
            <p className="text-sm text-slate-500">دوس على أي خطأ وشوف سطوره في الكود.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Chat who="alaa">يالا نفصّص كود الـ Production حتة حتة بحوار حر:</Chat>
            <CodeWalkthrough code={GOOD} filename="tts_production.py" badge="AFTER — Chunking + Retry + Clean WAV" segments={GOOD_SEGS} />
          </div>
        )}
      </Panel>

      <ChunkLab />

      <Panel title="🎁 آخر لمسة قبل الرفع: ضغط الملف للويب بـ FFmpeg">
        <p className="mb-3 text-sm leading-7 text-slate-600">احتفظ بالملف الخام <code dir="ltr">article.wav</code> عندك لو حبيت تعدّل عليه، واضغط نسخة خفيفة للناس تسمعها على الموبايل والويب من غير ما تخلّص باقتها:</p>
        <Terminal title="ffmpeg">{`# 1) Opus 32 kbps — smallest & cleanest for web / mobile
$ ffmpeg -i article.wav -c:a libopus -b:a 32k article.ogg

# 2) MP3 128 kbps — universal compatibility everywhere
$ ffmpeg -i article.wav -c:a libmp3lame -b:a 128k article.mp3`}</Terminal>
      </Panel>

      <div className="rounded-3xl bg-gradient-to-br from-ink to-indigo-900 p-6 text-white shadow-xl">
        <div className="mb-2 text-sm font-bold text-amber-300">⭐ القاعدة الذهبية (بعين سينيور)</div>
        <p className="text-lg leading-9">
          الشطارة في برمجة الصوت مش إنك تنادي الـ API — الشطارة إنك <b className="text-amber-300">تحترم ورقة الـ Header</b>، <b className="text-amber-300">تقطع الكلام على مقاس الودن</b> مش عداد الحروف، وتعرف
          <b className="text-amber-300"> إمتى تحاول تاني وإمتى تقف فوراً</b>. ولو بتحوّل مئات المقالات في الخلفية من غير استعجال، ابعتها لـ <b>Batch API</b> ووفّر نص الفاتورة!
        </p>
      </div>
    </Section>
  );
}

/* ─────────────────────────── Quiz (Persisted in localStorage) ─────────────────────────── */
const QUIZ = [
  { q: "عشان نسجّل صوت بتردد أقصاه 12 kHz من غير Aliasing، أقل Sample Rate مناسب هو؟", o: ["12 kHz", "24 kHz", "8 kHz", "6 kHz"], a: 1, e: "Nyquist: لازم ضعف أعلى تردد → 24 kHz." },
  { q: "كام بايت في الثانية بياخد صوت Gemini TTS الافتراضي؟", o: ["24,000", "48,000", "96,000", "384,000"], a: 1, e: "24,000 × 2 بايت × قناة واحدة = 48,000 بايت/ث." },
  { q: "اللي ينفع تحطه جوه حقل text عشان الموديل «يضحك» في مكان معيّن؟", o: ["قول بحماس:", "(ضحكة)", "<laugh>", "style=laugh"], a: 2, e: "الحركات اللحظية بين أقواس زاوية <...>، والأسلوب المستمر في speech_metadata.style." },
  { q: "ليه بنستخدم wave في الـ Streaming؟", o: ["عشان نضغط الصوت", "عشان القطع جاية PCM خام من غير Header", "عشان نزود السرعة", "عشان نفك Base64"], a: 1, e: "audio/l16 خام — wave بيكتب الـ 44B Header." },
  { q: "جالك 429 من السيرفر. تعمل إيه؟", o: ["أوقف فوراً", "أعيد المحاولة بتأخير متزايد + jitter", "أغيّر المفتاح", "أبعت نفس الطلب 100 مرة"], a: 1, e: "429 مؤقتة وموجودة في RETRYABLE_CODES." },
  { q: "إزاي تدمج 3 ملفات WAV راجعة من الـ API؟", o: ["wav1 + wav2 + wav3", "readframes من كل واحد وتكتبهم تحت Header واحد", "تفتحهم في Notepad", "تبعتهم تاني للـ API"], a: 1, e: "الـ + بيحشر 44B Header في نص الصوت وبيعمل «تك!»." },
];

const QUIZ_KEY = "gemini_tts_quiz_v1";

export function Quiz() {
  const [ans, setAns] = useState<(number | null)[]>(() => {
    try {
      const saved = localStorage.getItem(QUIZ_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as (number | null)[];
        if (Array.isArray(parsed) && parsed.length === QUIZ.length) return parsed;
      }
    } catch {
      /* noop */
    }
    return QUIZ.map(() => null);
  });

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_KEY, JSON.stringify(ans));
    } catch {
      /* noop */
    }
  }, [ans]);

  const score = ans.filter((a, i) => a === QUIZ[i].a).length;
  const done = ans.every((a) => a !== null);

  return (
    <Panel title="🏁 اختبر نفسك (إجاباتك بتتحفظ تلقائياً)" badge={`${score}/${QUIZ.length}`} className="mb-20">
      <div className="space-y-5">
        {QUIZ.map((q, i) => (
          <div key={i}>
            <div className="mb-2 font-bold">{i + 1}. {q.q}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.o.map((o, k) => {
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
                      show && k === q.a && "border-emerald-500 bg-emerald-50 font-bold",
                      show && picked && k !== q.a && "border-rose-500 bg-rose-50"
                    )}
                  >
                    <span dir="auto">{o}</span>
                  </button>
                );
              })}
            </div>
            {ans[i] !== null && <p className="mt-1 text-sm text-slate-600">💬 {q.e}</p>}
          </div>
        ))}
      </div>
      {done && (
        <div className="mt-5 rounded-2xl bg-ink p-4 text-center text-lg font-black text-amber-300">
          {score === QUIZ.length ? "🏆 ممتاز يا سينيور! خلصت الجلسة بنتيجة كاملة." : score >= 4 ? "👏 حلو أوي — راجع النقط اللي غلطت فيها." : "📚 ارجع للأقسام وجرّب المعامل تاني."}
          <button onClick={() => setAns(QUIZ.map(() => null))} className="mr-4 rounded-lg bg-white/10 px-3 py-1 text-sm text-white">إعادة</button>
        </div>
      )}
    </Panel>
  );
}

/* ─────────────────────────── 12 ─────────────────────────── */
const SOURCES = [
  { t: "دليل تحويل النص إلى صوت (Gemini API TTS Guide)", u: "https://aistudio.google.com/docs/speech-generation" },
  { t: "بطاقة موديل gemini-3.8-flash-tts والأسعار واللغات", u: "https://aistudio.google.com/docs/models/gemini-3.8-flash-tts" },
  { t: "بطاقة موديل gemini-3.8-flash-lite-tts والأسعار واللغات", u: "https://aistudio.google.com/docs/models/gemini-3.8-flash-lite-tts" },
  { t: "جدول إيقاف الموديلات القديمة (Deprecations)", u: "https://aistudio.google.com/docs/deprecations" },
  { t: "دليل استكشاف الأخطاء وإعادة المحاولة (Troubleshooting)", u: "https://ai.google.dev/gemini-api/docs/troubleshooting" },
  { t: "تجربة الأصوات مباشرة في المتصفح (Google AI Studio TTS Playground)", u: "https://aistudio.google.com/generate-speech" },
];

export function S12() {
  return (
    <Section id="s12" num="12" title="المصادر الرسمية والروابط المرجعية">
      <p className="text-slate-600">كل أسماء الموديلات والأكواد والأسعار وتواريخ الإيقاف في الدليل ده متراجعة من التوثيق الرسمي يوم 14 ديسمبر 2026:</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {SOURCES.map((s) => (
          <li key={s.u}>
            <a href={s.u} target="_blank" rel="noreferrer" className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow">
              <div className="mb-1 font-bold text-ink">🔗 {s.t}</div>
              <div className="break-all font-mono text-xs text-teal-700" dir="ltr">{s.u}</div>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
