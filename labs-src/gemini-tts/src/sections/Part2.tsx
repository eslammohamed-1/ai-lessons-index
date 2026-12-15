import { useEffect, useState } from "react";
import { Chat, Panel, Pill, Section, Slider, Terminal } from "../components/ui";
import { CodeWalkthrough, type Segment } from "../components/CodeWalkthrough";
import { LiveCodeBuilder, LiveTtsPlayground } from "../components/InteractiveLabs";
import { BATCH_API, DIALOGUE, SINGLE, STREAMING, STREAMING_LIVE_PLAY } from "../data/codes";
import { cn } from "../utils/cn";

/* ─────────────────────────── 06 ─────────────────────────── */
const SINGLE_SEGS: Segment[] = [
  {
    from: 1, to: 4, title: "تجهيز الأدوات والمكتبات",
    qa: [
      { who: "islam", text: <>يا علاء، أول 4 سطور دول فيهم <code>base64</code> و <code>os</code> و <code>dotenv</code>… هي دي مكتبات كلها لازم أنزلها بـ pip؟</> },
      { who: "alaa", text: <>لأ خالص! <code>base64</code> و <code>os</code> دول جايين مع بايثون جاهزين من المصنع: الأول بيفك تغليف الصوت اللي راجع من الإنترنت، والتاني بيخلي الكود يقرأ متغيرات جهازك. اللي نزلناه بس <code>python-dotenv</code> (عشان يقرأ ملف الأسرار .env) ومكتبة جوجل الرسمية الجديدة <code>google-genai</code> — وإوعى تنسى إن فيه مكتبة قديمة اسمها <code>google-generativeai</code> خلاص اتوقفت.</> },
    ],
  },
  {
    from: 6, to: 10, title: "قراءة المفتاح بأمان وفتح الاتصال على v1beta",
    qa: [
      { who: "islam", text: <>طب ليه عملنا <code>if not os.getenv(...)</code>؟ ما لو المفتاح مش موجود الكود هيضرب لوحده لما يكلم جوجل، صح؟</> },
      { who: "alaa", text: <>صح، بس هيضرب برسالة غامضة بعد ما يفتح اتصال. في الهندسة بنحب مبدأ اسمه <b>Fast-Fail</b>: لو نسيت <code>load_dotenv()</code> أو نسيت تحط GEMINI_API_KEY، البرنامج يوقف فوراً في ثانية ويقولك «المفتاح ناقص!». والسطر 10 هو الأهم: كتبنا <code>"api_version": "v1beta"</code> عشان مكتبة بايثون بتكلم v1 افتراضياً، وموديلات الصوت لسه موجودة بس على v1beta.</> },
    ],
  },
  {
    from: 12, to: 27, title: "إرسال النص وتوجيه الأداء والـ speech_config",
    qa: [
      { who: "islam", text: <>ثواني يا علاء! هو ليه ما كتبناش «قول الجملة دي بحماس» جوه <code>text</code> وخلاص؟ وليه <code>speech_config</code> حاطينها جوه قوسين مربعين <code>[...]</code>؟</> },
      { who: "alaa", text: <>سؤالين في الجون! في جيل 3.8 الموديل بيقرأ حقل <code>text</code> حرفياً زي المذيع — لو كتبت جواه «قول بحماس:» هينطقها بصوت عالي! عشان كده جوجل فصلت «إحساس الممثل» جوه <code>annotations → speech_metadata → style</code>. أما القوسين المربعين في <code>speech_config</code> فدي قاعدة الـ API لما يكون عندك متكلم واحد (بتبقى قائمة List جواها اسم الصوت <code>Charon</code>) — وهتشوف في المثال الجاي إنها بتتقلب قاموس لما يبقوا اتنين!</> },
    ],
  },
  {
    from: 29, to: 35, title: "استلام الصوت، فك التغليف، والحفظ",
    qa: [
      { who: "islam", text: <>في السطر 34، ليه كتبنا <code>"wb"</code> بدل <code>"w"</code> العادية بتاعة ملفات النص؟</> },
      { who: "alaa", text: <>لأن <code>"w"</code> معناها ملف نصي (كلام بيتقري)، إنما <code>"wb"</code> معناها <b>Binary Write</b> — يعني اكتب بايتات صوتية خام زي ما هي من غير ما تلعب في السطور أو الترميز! وقبلها في السطر 30 اطمنّا إن الرد مش فاضي عشان لو السيرفر رجّع حاجة فاضية الكود ما يقعش بـ AttributeError، وبعدين فكّينا تغليف الـ Base64 في السطر 33.</> },
    ],
  },
];

export function S06() {
  return (
    <Section id="s06" num="06" title="أول تطبيق عملي: نحوّل جملة لصوت (كود + حوار حر)">
      <Chat who="islam">كده كل الطلاسم اتفكت! يالا نكتب أول برنامج ياخد جملة عربي ويطلعلنا ملف صوت نسمعه.</Chat>
      <Chat who="alaa">
        خد الملف الكامل ده الأول عشان يبقى قدام عينك، وبعدها هنقطّعه حتة حتة ونتناقش في كل جزئية فيه. <b>دوس على أي حتة أو أي سطر في الكود</b> وهتتلوّن
        سطورها وهتظهر أسئلتك وردودي:
      </Chat>
      <CodeWalkthrough code={SINGLE} filename="single_speaker_tts.py" badge="Python 3 · google-genai >= 2.25.0" segments={SINGLE_SEGS} />
    </Section>
  );
}

/* ─────────────────────────── 07 ─────────────────────────── */
const DIALOGUE_SEGS: Segment[] = [
  {
    from: 8, to: 26, title: "أدوار الحوار + الضحك والوقفة",
    qa: [
      { who: "islam", text: <>بصيت في السطر 20 لقيتك كاتب <code>&lt;pause short&gt;</code> و <code>&lt;laugh&gt;</code> جوه الكلام العربي عادي! هو الموديل مش هينطق كلمة «شورت» دي؟</> },
      { who: "alaa", text: <>لأ مش هينطقها، لأنه مبرمج إن أي حاجة جوه أقواس زاوية <code>&lt;...&gt;</code> دي «أمر صوتي لحظي» ينفذه في اللحظة دي بالظبط! إنما الأسلوب اللي مستمر طول الجملة زي friendly و calm بنحطه بره في <code>style</code>. ولاحظ إننا ضفنا مفتاح جديد اسمه <code>speaker</code> لكل دور عشان نعلّم كل جملة باسم صاحبها.</> },
    ],
  },
  {
    from: 28, to: 44, title: "توصيل الأصوات بالمتكلمين وحفظ الملف",
    qa: [
      { who: "islam", text: <>واخد بالي إن <code>speech_config</code> هنا اتغيرت من قائمة لقاموس جواه <code>speakers</code>… طب ينفع أعمل حوار بين 3 أشخاص؟</> },
      { who: "alaa", text: <>لأ، في الطلب الواحد أقصى عدد مسموح اتنين متكلمين بس، ولازم أسماءهم في <code>speakers</code> (Islam و Alaa) تطابق أسماءهم في <code>turns</code> بالحرف (حتى الكابيتال والسمول). وعشان اخترنا صوتين مختلفين (<code>Puck</code> شبابي و<code>Charon</code> رزين)، ودن المستمع بتفرقهم بسهولة. ولو عاوز شخص تالت بتولّد مشهده لوحده وتدمج الملفات بـ <code>wave</code>.</> },
    ],
  },
];

export function S07() {
  return (
    <Section id="s07" num="07" title="حوار بين اتنين (Multi-Speaker) وإضافة الضحك والوقفة">
      <Chat who="islam">طب لو بعمل حلقة بودكاست أو حوار بيني وبينك في ملف واحد، وإنت عاوز تاخد نفس أو تضحك في نص الجملة من غير ما تنطق كلمة «ضحكة»؟</Chat>
      <Chat who="alaa">
        بسيطة! في TTS 3.8 عندنا قاعدتين للتمثيل: الأسلوب العام للجملة بنحطه في <code>speech_metadata.style</code>، وأي حركة لحظية جوه الكلام
        بنحطها بين قوسين زاوية <code>&lt;...&gt;</code> في مكانها، زي <code>&lt;pause short&gt;</code>، <code>&lt;laugh&gt;</code>، <code>&lt;sigh&gt;</code>، <code>&lt;gasp&gt;</code>،{" "}
        <code>&lt;cough&gt;</code>. جرّب بنفسك في <b>مصنع الكود</b> تحت وشوف الـ Python والـ JSON بيتبنوا قدامك لايف:
      </Chat>
      <LiveCodeBuilder />
      <CodeWalkthrough code={DIALOGUE} filename="dialogue_tts.py" badge="Multi-Speaker · 2 Voices" segments={DIALOGUE_SEGS} />
    </Section>
  );
}

/* ─────────────────────────── 08 ─────────────────────────── */
function StreamSim() {
  const [T, setT] = useState(8);
  const D = 10; // audio seconds
  const [t, setTime] = useState(0);
  const [run, setRun] = useState(false);
  const firstChunk = 0.6;
  const total = T + D;

  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => {
      setTime((x) => {
        if (x >= total) {
          setRun(false);
          return total;
        }
        return x + 0.1;
      });
    }, 50);
    return () => clearInterval(id);
  }, [run, total]);

  const pct = (s: number) => `${Math.min(100, (s / total) * 100)}%`;

  const lane = (name: string, hearAt: number, color: string, note: string, isStream: boolean) => {
    const hearing = t >= hearAt && t < hearAt + D;
    const finished = t >= hearAt + D;
    const progress = Math.max(0, Math.min(D, t - hearAt));
    const chunksArrived = isStream ? Math.min(8, Math.floor((Math.max(0, t - firstChunk) / T) * 8) + (t >= firstChunk ? 1 : 0)) : 0;

    return (
      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <b>{name}</b>
          <div className="flex items-center gap-2">
            {isStream && t > 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800" dir="ltr">
                Chunks: {chunksArrived}/8
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-0.5 font-mono text-xs" dir="ltr">
              TTFA = {hearAt.toFixed(1)}s
            </span>
          </div>
        </div>
        <div className="relative h-10 overflow-hidden rounded-xl bg-slate-100">
          {/* Server generation time indicator */}
          <div
            className="absolute inset-y-0 right-0 bg-slate-300/70"
            style={{ width: pct(Math.min(t, T)) }}
            title="السيرفر بيجهّز الصوت"
          />
          {/* Audio playback bar */}
          <div
            className={cn("absolute inset-y-0 rounded-xl transition-all", color)}
            style={{ right: pct(hearAt), width: pct(progress) }}
          />
          {/* Chunk ticks for streaming */}
          {isStream &&
            Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute inset-y-0 w-px bg-white/40"
                style={{ right: pct(firstChunk + (idx * D) / 8) }}
              />
            ))}
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-800">
            {t === 0
              ? note
              : finished
              ? `✅ خلص سماع الرد عند ${(hearAt + D).toFixed(1)}s`
              : hearing
              ? "🔊 المستخدم بيسمع دلوقتي…"
              : "⏳ المستخدم مستني في صمت…"}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Panel title="⏱️ محاكي TTFA: Time To First Audio" badge="عادي vs Streaming">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        فرض إن الرد صوته <b>{D} ثواني</b>، والسيرفر محتاج <b>{T} ثواني</b> يجهّزه كله. دوس «ابدأ» وشوف الفرق:
        في الـ Streaming أول قطعة (Chunk) بتوصل بعد <b>0.6 ثانية</b> والمستخدم بيبدأ يسمع فوراً وهو لسه السيرفر بيبعت الباقي!
      </p>
      <Slider
        label="وقت تجهيز الرد كله على السيرفر"
        value={T}
        min={3}
        max={14}
        onChange={(v) => {
          setT(v);
          setTime(0);
          setRun(false);
        }}
        unit="ث"
      />
      <div className="mt-4 space-y-3">
        {lane("① طلب عادي (stream=False)", T, "bg-rose-400", "ينتظر الملف كله يجهز", false)}
        {lane("② Streaming (stream=True)", firstChunk, "bg-emerald-500", "يسمع أول قطعة بعد 0.6 ثانية", true)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => {
            setTime(0);
            setRun(true);
          }}
          className="rounded-xl bg-teal-700 px-5 py-2 font-bold text-white hover:bg-teal-800"
        >
          ▶ ابدأ المحاكاة
        </button>
        <button
          onClick={() => {
            setRun(false);
            setTime(0);
          }}
          className="rounded-xl border border-slate-300 px-4 py-2 font-bold"
        >
          ↺ إعادة
        </button>
        <span className="font-mono text-sm text-slate-500" dir="ltr">
          t = {t.toFixed(1)}s / {total.toFixed(1)}s
        </span>
      </div>
    </Panel>
  );
}

function FrameRateLab() {
  const [r, setR] = useState(24000);
  const [playing, setPlaying] = useState(false);
  const f = r / 24000;
  const txt =
    f === 1
      ? "✅ تمام — السرعة الطبيعية (24,000 لقطة/ثانية زي ما جوجل بعتتها بالظبط)."
      : f < 1
      ? `🐢 الصوت هيشتغل أبطأ ${(1 / f).toFixed(2)}× وتخين كأنه كاسيت بطاريته بتخلص! لأنك بتقول للمشغّل يقرأ 24 ألف لقطة في ثانية ونص بدل ثانية.`
      : `🐿️ الصوت هيشتغل أسرع ${f.toFixed(1)}× ورفيع زي السنجاب! لأنك بتجبر المشغّل يخلّص الـ 24 ألف لقطة في نص ثانية بس.`;

  function playPhraseAtRate() {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    // Create a 24kHz-like short 4-note vocal-formant melody buffer, then play with playbackRate = f
    const sr = ctx.sampleRate;
    const notes = [220, 277.18, 329.63, 293.66];
    const noteDur = 0.28;
    const totalDur = notes.length * noteDur;
    const buf = ctx.createBuffer(1, Math.floor(sr * totalDur), sr);
    const data = buf.getChannelData(0);

    notes.forEach((freq, idx) => {
      const start = Math.floor(idx * noteDur * sr);
      const len = Math.floor(noteDur * sr);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.02) * Math.exp(-t * 3.5);
        // Harmonics give a warmer voice-like timbre so pitch shift is unmistakable
        const wave =
          0.55 * Math.sin(2 * Math.PI * freq * t) +
          0.3 * Math.sin(2 * Math.PI * freq * 2 * t) +
          0.15 * Math.sin(2 * Math.PI * freq * 3 * t);
        data[start + i] = wave * env * 0.25;
      }
    });

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = f; // True 16/24 vs 24/24 vs 48/24 speed & pitch shift!
    src.connect(ctx.destination);
    setPlaying(true);
    src.onended = () => {
      setPlaying(false);
      ctx.close().catch(() => {});
    };
    src.start();
  }

  return (
    <Panel title="🎛️ لو كتبت setframerate غلط؟ (جرّب واسمع الفرق بجد!)" badge="اسمع السنجاب والكاسيت">
      <div className="mb-3 flex flex-wrap items-center gap-2" dir="ltr">
        <code className="rounded bg-slate-900 px-2 py-1 text-sm text-amber-300">wf.setframerate(</code>
        {[16000, 24000, 48000].map((x) => (
          <Pill key={x} active={r === x} onClick={() => setR(x)}>
            {x}
          </Pill>
        ))}
        <code className="rounded bg-slate-900 px-2 py-1 text-sm text-amber-300">)</code>
        <span className="text-xs text-slate-500">· البيانات جاية بـ 24000</span>
      </div>
      <div className="mb-3 flex items-center gap-4">
        <button
          disabled={playing}
          onClick={playPhraseAtRate}
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white shadow hover:bg-teal-800 disabled:opacity-50"
        >
          {playing ? "🔊 شغال..." : `▶ اسمع الصوت على ${r} Hz`}
        </button>
        <div className="flex flex-1 items-end gap-1" dir="ltr">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="w-2 rounded bg-teal-500"
              style={{
                height: 10 + Math.abs(Math.sin(i * 0.7)) * 30,
                animation: `pulseBar ${1.2 / f}s ease-in-out ${i * 0.03}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
      <p className={cn("rounded-xl p-3 text-sm leading-7", f === 1 ? "bg-emerald-50 text-emerald-900" : "bg-orange-50 text-orange-900")}>
        {txt}
      </p>
    </Panel>
  );
}

const STREAM_SEGS: Segment[] = [
  {
    from: 9, to: 29, title: "تفعيل البث واختيار audio/l16",
    qa: [
      { who: "islam", text: <>ليه هنا غيرنا الموديل لـ <code>flash-lite-tts</code>؟ وإيه لزمة نكتب <code>"audio/l16"</code> في <code>mime_type</code> طالما هي الافتراضية؟</> },
      { who: "alaa", text: <>لأنه معمول أصلاً للسرعة العالية وتكلفة أقل — ممتاز جداً للبث المباشر! وبالنسبة لـ <code>audio/l16</code>، آه هي افتراضية لما نحط <code>stream=True</code>، بس السينيور دايماً يحب يكتبها صراحةً قدام عينه عشان لو جه مبرمج بعده ما يتلخبطش ويفكرها راجعة بـ Header.</> },
    ],
  },
  {
    from: 31, to: 38, title: "بناء الـ WAV Header واستقبال القطع",
    qa: [
      { who: "islam", text: <>طب لو كتبت <code>wf.setframerate(16000)</code> بدل 24000 هيحصل إيه؟ ومين اللي بيكتب حجم الملف جوه الـ Header وإحنا لسه بنستقبل القطع؟</> },
      { who: "alaa", text: <>لو كتبت 16000 لبيانات جاية بسرعة 24000، الصوت هيشتغل أبطأ وتخين (جرّب المختبر تحت واسمعه بودانك!). والجميل في <code>with wave.open(...)</code> إنك طول ما انت في اللوب بتكتب قطع الصوت الخام بـ <code>wf.writeframes(chunk)</code>، وأول ما اللوب يخلص وكتلة <code>with</code> تتقفل، بايثون لوحده بيرجع لأول الملف ويكتب الحجم الإجمالي جوه الـ 44-byte Header!</> },
    ],
  },
];

const LIVE_PLAY_SEGS: Segment[] = [
  {
    from: 1, to: 22, title: "تجهيز البث المباشر بصيغة PCM خام",
    qa: [
      { who: "islam", text: <>استنى يا علاء! المثال اللي فات حفظ القطع في ملف <code>streamed_output.wav</code>… طب إزاي أخلّي المستخدم يسمع الصوت على السماعة في نفس اللحظة اللي القطع بتوصل فيها؟</> },
      { who: "alaa", text: <>سؤال في الصميم! عشان تسمّع المستخدم فوراً من غير ما تستنى الملف يتقفل، بنثبّت مكتبة خفيفة اسمها <code>sounddevice</code> (<code>pip install sounddevice</code>)، وبنطلب من Gemini يبعت <code>audio/l16</code> بسرعة 24000 عشان تروح لكارت الصوت مباشرة.</> },
    ],
  },
  {
    from: 24, to: 29, title: "ضخ القطع مباشرة لكارت الصوت (Zero-Wait)",
    qa: [
      { who: "islam", text: <>يعني إيه <code>dtype="int16"</code> في السطر 25؟</> },
      { who: "alaa", text: <>فاكر عمق البت <b>16-bit</b>؟ في البرمجة كل عينة صوتية من Gemini هي رقم صحيح بإشارة حجمه 16 بت (<code>int16</code> = 2 بايت). أول ما اللوب يستلم أول <code>pcm_chunk</code>، سطر <code>speaker.write(pcm_chunk)</code> بيرميه لكارت الصوت فينطقه في أقل من ثانية!</> },
    ],
  },
];

export function S08() {
  const rows = [
    ["audio/wav", "WAV كامل", "24,000 Hz", "الافتراضي في الطلب العادي — جاهز يتحفظ ويشتغل فوراً."],
    ["audio/l16", "PCM خام", "24,000 Hz", "الافتراضي في البث المباشر — لازم wave لو هتحفظه كملف."],
    ["audio/mulaw", "G.711 μ-law", "8,000 Hz", "مكالمات التليفون في أمريكا واليابان."],
    ["audio/alaw", "G.711 A-law", "8,000 Hz", "مكالمات التليفون في أوروبا والشرق الأوسط."],
  ];
  return (
    <Section id="s08" num="08" title="البث المباشر (Streaming): نسمّع المستخدم فوراً">
      <Chat who="islam">تخيل مستخدم سأل المساعد الصوتي بتاعي سؤال، وإجابتنا 4 سطور. لو استنّينا الـ 4 سطور يتجهزوا كلهم في السيرفر ممكن يزهق ويقفل!</Chat>
      <Chat who="alaa">
        بالظبط! السر هنا في مقياس اسمه <b>TTFA (Time To First Audio)</b> — عدّت كام ثانية لحد ما المستخدم يسمع أول كلمة. لما نفعّل{" "}
        <code>stream=True</code>، السيرفر بيبعتلك أول نص ثانية فوراً! بس خلي بالك من أكبر فخ: في الـ Streaming البايتات بتوصل خام بدون
        ورقة التعريف (Header)، فبنستخدم مكتبة <code>wave</code> عشان تبنيها، أو نبعتها مباشرة لكارت الصوت.
      </Chat>
      <StreamSim />
      <CodeWalkthrough code={STREAMING} filename="streaming_tts.py" badge="Streaming · Raw PCM → WAV" segments={STREAM_SEGS} />
      <FrameRateLab />

      <Chat who="islam">طب لو مش عاوز أحفظه ملف، عاوز أسمّعه للمستخدم لايف على السماعة وهو جاي من السيرفر؟</Chat>
      <Chat who="alaa">
        ممتاز! ده الاستخدام الحقيقي للـ Streaming في المساعد الصوتي — بتفتح قناة مباشرة للسماعة بـ <code>sounddevice</code> وكل قطعة توصل ترميها فوراً:
      </Chat>
      <CodeWalkthrough code={STREAMING_LIVE_PLAY} filename="streaming_play_live.py" badge="Live Speaker Playback · sounddevice" segments={LIVE_PLAY_SEGS} />

      <Panel title="🔄 لو عاوز تغيّر صيغة الصوت أو سرعته (response_format)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-right text-slate-500">
                <th className="py-2">mime_type</th><th>الصيغة</th><th>السرعة</th><th>إمتى بتظهرلك؟</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b border-slate-100 align-top">
                  <td className="py-2 font-mono text-xs font-bold text-teal-800" dir="ltr">{r[0]}</td>
                  <td>{r[1]}</td>
                  <td className="font-mono text-xs" dir="ltr">{r[2]}</td>
                  <td className="py-2 leading-7 text-slate-600">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Section>
  );
}

/* ─────────────────────────── 09 ─────────────────────────── */
const VOICES = [
  { n: "Charon", d: "رزين وعميق", c: "bg-indigo-100 text-indigo-900", e: "🎩", freq: 115 },
  { n: "Puck", d: "شبابي حيوي", c: "bg-amber-100 text-amber-900", e: "⚡", freq: 165 },
  { n: "Kore", d: "حازم وواضح", c: "bg-rose-100 text-rose-900", e: "🎯", freq: 210 },
  { n: "Sulafat", d: "دافئ وهادئ", c: "bg-orange-100 text-orange-900", e: "☕", freq: 185 },
  { n: "Achird", d: "ودود وقريب", c: "bg-emerald-100 text-emerald-900", e: "🤝", freq: 145 },
];
const METHODS = [
  { t: "30 صوت استوديو جاهزين", s: "Prebuilt voices", d: "تختارهم بالاسم على طول (Charon, Puck, Kore, Sulafat, Achird…)." },
  { t: "مكتبة الأصوات الكبيرة", s: "Extended Voice Library", d: "أكتر من ألفين صوت جاهز بلهجات مختلفة؛ تدور فيهم بالكود عن طريق client.voices.list()." },
  { t: "تصميم صوت بالوصف", s: "Voice design", d: "توصف الصوت اللي في خيالك بالكلام، فيصنعلك صوت جديد بكود voice_…" },
  { t: "استنساخ صوت", s: "Voice replication", d: "ترفع تسجيل 10–30 ثانية + تسجيل موافقة صريحة من صاحب الصوت. المشروع الواحد بيشيل لحد 200 صوت محفوظين سنة من آخر استخدام (أو مفتاح مؤقت …_voicekey بينتهي بعد 7 أيام)." },
  { t: "تعديل صوت", s: "Voice remixing", d: "تمسك صوت موجود وتقوله: «خليه أهدى شوية» أو «أكبر في السن»." },
];

const PRICES = {
  flash: { in: 1.0, out: 18.0, outBatch: 9.0, inBatch: 0.5, name: "gemini-3.8-flash-tts" },
  lite: { in: 1.0, out: 12.0, outBatch: 6.0, inBatch: 0.5, name: "gemini-3.8-flash-lite-tts" },
};

function CostCalc() {
  const [hours, setHours] = useState(10);
  const [model, setModel] = useState<"flash" | "lite">("lite");
  const [plan, setPlan] = useState<"free" | "std" | "batch">("std");
  const p = PRICES[model];
  const tokens = hours * 3600 * 25;
  // Rough text input estimate: ~150 words/min ≈ 225 tokens/min = 13,500 text tokens/hour
  const textTokens = hours * 13500;
  const inCost = plan === "free" ? 0 : (textTokens / 1e6) * (plan === "batch" ? p.inBatch : p.in);
  const out = plan === "free" ? 0 : (tokens / 1e6) * (plan === "batch" ? p.outBatch : p.out);
  const totalCost = out + inCost;
  const perHour = plan === "free" ? 0 : (90000 / 1e6) * (plan === "batch" ? p.outBatch : p.out);
  const perTen = plan === "free" ? 0 : (250 / 1e6) * (plan === "batch" ? p.outBatch : p.out);
  const usd = (x: number) => "$" + (x < 0.1 ? x.toFixed(4) : x.toFixed(2));

  const presets = [
    { label: "🎙️ بودكاست أسبوعي (2 ساعة/شهر)", h: 2, m: "flash" as const, pl: "std" as const },
    { label: "📰 مدونة 100 مقال/شهر (~12 ساعة)", h: 12, m: "lite" as const, pl: "batch" as const },
    { label: "📱 تطبيق تعليمي 5,000 جملة (~7 ساعات)", h: 7, m: "lite" as const, pl: "batch" as const },
  ];

  return (
    <Panel title="💰 حاسبة التكلفة (إخراج الصوت + تقدير النص)" badge="كل ثانية = 25 توكن">
      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map((pr) => (
          <Pill
            key={pr.label}
            onClick={() => {
              setHours(pr.h);
              setModel(pr.m);
              setPlan(pr.pl);
            }}
            className="text-xs"
          >
            {pr.label}
          </Pill>
        ))}
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 text-sm font-bold">الموديل</div>
          <div className="flex gap-2">
            <Pill active={model === "flash"} onClick={() => setModel("flash")}>Flash</Pill>
            <Pill active={model === "lite"} onClick={() => setModel("lite")}>Flash-Lite</Pill>
          </div>
        </div>
        <div>
          <div className="mb-1 text-sm font-bold">الباقة</div>
          <div className="flex flex-wrap gap-2">
            <Pill active={plan === "free"} onClick={() => setPlan("free")}>مجاني (حتى 31 ديسمبر 2026)*</Pill>
            <Pill active={plan === "std"} onClick={() => setPlan("std")}>Standard (من يناير 2027)</Pill>
            <Pill active={plan === "batch"} onClick={() => setPlan("batch")}>Batch −50%</Pill>
          </div>
        </div>
      </div>
      <Slider label="كمية الصوت المطلوب توليده" value={hours} min={1} max={1000} onChange={setHours} unit="ساعة" />
      <div className="mt-5 grid gap-3 text-center sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-4 text-white">
          <div className="text-xs text-slate-400">التكلفة الإجمالية (صوت + نص)</div>
          <div className="font-mono text-3xl font-black text-amber-300" dir="ltr">
            {plan === "free" ? "FREE" : usd(totalCost)}
          </div>
          {plan !== "free" && (
            <div className="mt-1 font-mono text-[11px] text-slate-400" dir="ltr">
              audio {usd(out)} + text ~{usd(inCost)}
            </div>
          )}
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <div className="text-xs text-slate-500">الساعة الواحدة (90,000 توكن)</div>
          <div className="font-mono text-2xl font-black" dir="ltr">{plan === "free" ? "$0" : usd(perHour)}</div>
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <div className="text-xs text-slate-500">كل 10 ثواني</div>
          <div className="font-mono text-2xl font-black" dir="ltr">{plan === "free" ? "$0" : usd(perTen)}</div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-6 text-slate-500" dir="ltr">
        {p.name}: output ${p.out.toFixed(2)}/1M (batch ${p.outBatch.toFixed(2)}) · text input ${p.in.toFixed(2)}/1M (batch ${p.inBatch.toFixed(2)}) — {tokens.toLocaleString("en-US")} audio tokens
      </p>
      <p className="mt-2 text-xs leading-6 text-slate-500">
        * خد بالك للخصوصية: في الباقة المجانية جوجل ممكن تستخدم الكلام لتحسين خدماتها؛ في الباقة المدفوعة لأ.
      </p>
    </Panel>
  );
}

const BATCH_SEGS: Segment[] = [
  {
    from: 8, to: 27, title: "تجهيز ملف JSONL (كل سطر = طلب)",
    qa: [
      { who: "islam", text: <>إيه ملف <code>.jsonl</code> ده يا علاء؟ مش هو نفسه JSON العادي؟</> },
      { who: "alaa", text: <>قريب منه بس أذكى للبيانات الضخمة! <b>JSON Lines</b> معناه إن كل سطر في الملف هو كائن JSON مستقل بذاته وبينهم سطر جديد <code>\n</code>. كل سطر بنديله <code>key</code> (زي <code>ep01</code>) عشان لما النتائج ترجع نعرف كل صوت بتاع أنهي مقال!</> },
    ],
  },
  {
    from: 29, to: 48, title: "رفع الملف ومتابعة الحالة وتفكيك النتائج",
    qa: [
      { who: "islam", text: <>يعني ببعت الـ 100 مقال مرة واحدة وبوفر 50% من الفاتورة؟ طب بتاخد وقت قد إيه؟</> },
      { who: "alaa", text: <>بالظبط! بتوفر نص السعر بالظبط لأنك مش مستعجل عليها في نفس الثانية — جوجل بتشغّلها في الخلفية وتخلصها غالباً في دقايق (وبحد أقصى 24 ساعة). ولما تخلص بتنزل ملف النتايج وتلف عليه سطر بسطر تفك الـ Base64 وتحفظ كل <code>.wav</code> باسمه.</> },
    ],
  },
];

export function S09() {
  const [selectedVoice, setSelectedVoice] = useState("Charon");

  function playVoiceChime(freq: number, name: string) {
    setSelectedVoice(name);
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.18);
      g.gain.setValueAtTime(0.14, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
      setTimeout(() => ctx.close().catch(() => {}), 450);
    } catch {
      /* noop */
    }
  }

  return (
    <Section id="s09" num="09" title="الأصوات، اللهجة المصرية، والتكلفة الحقيقية بالأرقام">
      <Chat who="islam">حلو أوي! طب عندي كام صوت أختار منهم؟ وهل بيتكلم مصري فعلاً؟ وده هيكلفني كام لو شغلته في مشروع؟</Chat>
      <Chat who="alaa">
        الموديلات دي بتكتشف اللغة لوحدها وبتدعم <b>العربية المصرية والفصحى</b> كويس جداً. وعندك <b>5 طرق</b> تجيب بيهم صوت، وكلهم بيتحطوا
        مكان <code>Charon</code> في الكود. اضغط على أي شخصية صوت تحت عشان تختارها مباشرة في معمل التجربة الحية:
      </Chat>
      <div className="grid gap-3 md:grid-cols-5">
        {VOICES.map((v) => (
          <button
            key={v.n}
            onClick={() => playVoiceChime(v.freq, v.n)}
            className={cn(
              "rounded-2xl p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md",
              v.c,
              selectedVoice === v.n && "ring-2 ring-ink shadow-lg"
            )}
          >
            <div className="text-3xl">{v.e}</div>
            <div className="font-mono text-lg font-black" dir="ltr">{v.n}</div>
            <div className="text-sm font-bold">{v.d}</div>
            <div className="mt-1 text-[11px] opacity-75">
              {selectedVoice === v.n ? "✓ مختار للمعمل" : "اضغط للاختيار"}
            </div>
          </button>
        ))}
      </div>

      <LiveTtsPlayground selectedVoice={selectedVoice} onSelectVoice={setSelectedVoice} />

      <ol className="grid gap-3 md:grid-cols-2">
        {METHODS.map((m, i) => (
          <li key={i} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-black text-amber-300">{i + 1}</span>
            <div>
              <div className="font-extrabold text-ink">{m.t} <span className="font-mono text-xs font-normal text-slate-400" dir="ltr">({m.s})</span></div>
              <div className="text-sm leading-7 text-slate-600">{m.d}</div>
            </div>
          </li>
        ))}
      </ol>
      <CostCalc />

      <Panel title="📋 جدول الأسعار الرسمي (بالدولار لكل مليون توكن)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-right text-slate-500">
                <th className="py-2">الموديل / البند</th><th>مجاني حتى 31 ديسمبر 2026</th><th>Standard (من 1 يناير 2027)</th><th>Batch (−50%)</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs [&_td]:py-2.5" dir="rtl">
              {[
                ["TTS Flash — إدخال نص", "مجاناً*", "$1.00", "$0.50"],
                ["TTS Flash — إخراج صوت", "مجاناً*", "$18.00 ($0.0045 / 10s)", "$9.00 ($0.00225 / 10s)"],
                ["Flash-Lite — إدخال نص", "مجاناً*", "$1.00", "$0.50"],
                ["Flash-Lite — إخراج صوت", "مجاناً*", "$12.00 ($0.0030 / 10s)", "$6.00 ($0.0015 / 10s)"],
              ].map((r) => (
                <tr key={r[0]} className="border-b border-slate-100">
                  <td className="font-sans text-sm font-bold">{r[0]}</td><td className="text-emerald-700">{r[1]}</td><td dir="ltr" className="text-right">{r[2]}</td><td dir="ltr" className="text-right">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">💡 لو بتحوّل ملفات كتير في الخلفية ومش مستعجل عليها في نفس اللحظة، استخدم <b>Batch API</b> ووفّر نص الفاتورة.</p>
      </Panel>

      <Chat who="islam">طب ورّيني كود عملي للـ Batch API ده عشان لو عندي 100 مقال في المدونة أوفر نص التكلفة فعلاً!</Chat>
      <Chat who="alaa">عينيا! الفكرة كلها 4 خطوات بسيطة: تجهّز ملف JSONL، ترفعه، تستنى يخلص، وتنزل النتايج:</Chat>
      <CodeWalkthrough code={BATCH_API} filename="batch_tts.py" badge="Batch API · خصم 50%" segments={BATCH_SEGS} />
      <Terminal title="install note">{`# لو هتشغّل streaming_play_live.py على السماعة مباشرة:
$ pip install sounddevice`}</Terminal>
    </Section>
  );
}
