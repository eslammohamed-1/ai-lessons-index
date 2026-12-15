import { useState } from "react";
import { Callout, Chat, Panel, Pill, Section, Terminal } from "../components/ui";
import { SamplingLab, SizeCalc, ToneLab, WavHeaderLab } from "../components/SoundLabs";
import { cn } from "../utils/cn";

/* ─────────────────────────── 01 ─────────────────────────── */
export function S01() {
  const cards = [
    { n: "1", t: "نفهم الصوت من أول خبطة في الهواء", d: "يعني إيه موجة، تردد، سعة، وليه الكمبيوتر بيضطر يقطّع الصوت لأرقام عشان يحفظه.", to: "s02", c: "from-sky-500 to-indigo-600" },
    { n: "2", t: "نفهم الصيغ والـ 44B Header والـ API", d: "قصة الـ WAV Header بايت ببايت، وإيه هو الـ API Key، وليه الصوت بيرجع متشفّر Base64.", to: "s03", c: "from-teal-500 to-emerald-600" },
    { n: "3", t: "كود Python + مصنع كود + تجربة حية", d: "أكواد مشروحة سطر بسطر بحوار حر، مع تشغيل لايف على السماعة وBatch API وتجربة بـ API Key.", to: "s06", c: "from-amber-500 to-orange-600" },
    { n: "4", t: "المشاكل اللي بتحصل في الحقيقة", d: "عيادة تشخيص فورية، تسميع لفخ wav1+wav2، ومثال كامل لكود «قبل» و«بعد».", to: "s10", c: "from-rose-500 to-pink-600" },
  ];
  return (
    <Section id="s01" num="01" title="قعدة البداية: إحنا رايحين فين النهارده؟">
      <Chat who="islam">
        بص يا علاء، أنا لسه جديد خالص في حوار الصوت ده. طلبوا مني في المشروع أخلي البرنامج يقرأ النص بصوت آدمي عن طريق
        API Key مع موديل TTS زي Gemini. بس بصراحة أنا تايه ومش فاهم يعني إيه <b>Sample Rate</b> ولا <b>PCM</b> ولا <b>WAV Header</b> ولا{" "}
        <b>Base64</b>… حاسس إني بقرأ طلاسم!
      </Chat>
      <Chat who="alaa">
        حقك تماماً يا إسلام، ومحدش بيتولد عارف الكلام ده. النهارده هنمشي واحدة واحدة كأننا قاعدين على مكتب واحد بنشرب
        شاي، ومش هنعدّي كلمة واحدة غير لما تتخيلها في دماغك وتجربها وتسمعها بودانك. ولما نوصل للكود، همسكه معاك حتة حتة وإنت تسألني في كل سطر
        مش مقتنع بيه!
      </Chat>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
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

/* ─────────────────────────── 02 ─────────────────────────── */
const CONCEPTS = [
  {
    k: "التردد", en: "Frequency", unit: "Hz / kHz", icon: "🎸", q: "الصوت تخين ولا رفيع؟",
    body: "التردد ببساطة هو «الموجة بتتهز كام مرة في الثانية الواحدة؟». لو اتهزت 100 مرة في الثانية نقول ترددها 100 هيرتز. تخيل وتر جيتار تخين بيهتز ببطء فيطلع صوت غليظ، ووتر رفيع بيهتز بسرعة جداً فيطلع صوت حاد ورفيع. صوت الراجل الطبيعي في الكلام حوالين 85–155 Hz، والست 165–255 Hz، وودن الإنسان بتسمع من 20 Hz لحد 20,000 Hz (20 kHz).",
    tip: "لما حد يقولك «الصوت طلع رفيع أوي» أو «تخين أوي»، اعرف إن الكلام هنا على التردد (Pitch).",
  },
  {
    k: "السعة", en: "Amplitude", unit: "dB / dBFS", icon: "🎢", q: "الصوت عالي ولا واطي؟",
    body: "السعة هي «ارتفاع الموجة لفوق ولتحت عن خط النص». تخيل مرجيحة: لو زقّيتها بالراحة بتطلع مسافة صغيرة (همس)، ولو زقّيتها جامد بتطلع مسافة كبيرة (صريخ). في الكمبيوتر أقصى سقف مسموح للموجة اسمه 0 dBFS. لو عليّت الصوت فوق السقف ده، قمة الموجة بتتقص بسكينة! والقص ده بيعمل صوت خشخشة مقرفة اسمها Clipping.",
    tip: "دايماً بنخلي الصوت العالي تحت الصفر بحاجة بسيطة (في البودكاست بنستهدف −16 LUFS) عشان الصوت يطلع نضيف.",
  },
  {
    k: "معدل العينات", en: "Sample Rate", unit: "Hz / kHz", icon: "📸", q: "الكاميرا بتلقط كام صورة في الثانية؟",
    body: "الموجة في الطبيعة خط متصل ما بيوقفش. عشان الكمبيوتر يحفظها، بياخد «لقطة» لارتفاع الموجة كل جزء من الثانية ويكتب الرقم ده. عدد اللقطات في الثانية اسمه Sample Rate. تخيل مروحة بتلف بسرعة وانت بتصورها بكاميرا بطيئة: هتشوف الريش كأنه واقف أو بيلف بالعكس! القاعدة الذهبية (نظرية Nyquist): لازم تاخد لقطات تساوي على الأقل ضعف أعلى تردد، وإلا يحصل تشويه اسمه Aliasing.",
    tip: "التليفون الأرضي 8,000 لقطة/ث (مكتوم)، الـ CD بياخد 44,100، وGemini TTS بيشتغل على 24,000 — يغطي لحد 12 kHz وده ممتاز لوضوح الكلام.",
  },
  {
    k: "عمق البت", en: "Bit Depth", unit: "8-bit / 16-bit", icon: "📏", q: "المسطرة اللي بنقيس بيها دقيقة ولا لأ؟",
    body: "لما الكاميرا تاخد لقطة للموجة، لازم نكتب رقم ارتفاعها. تخيل مسطرة مش مدرّجة غير بـ 256 شرطة (8-bit): أي نقطة بين شرطتين هتضطر تقرّبها بالعافية، والتقريب ده بيعمل «وش» خفيف في الخلفية اسمه Quantization Noise. أما مسطرة 16-bit (المستخدمة في Gemini TTS والـ CD) ففيها 65,536 شرطة! دقة عالية جداً لدرجة إن ودنك ما تحسش بأي تقريب.",
    tip: "كل عينة بدقة 16-bit بتاخد 2 بايت في الذاكرة (لأن البايت الواحد = 8 بت).",
  },
  {
    k: "القنوات", en: "Channels", unit: "Mono / Stereo", icon: "🎧", q: "مايك واحد ولا سماعتين؟",
    body: "Mono يعني مسار صوت واحد بس (زي واحد بيتكلم قدام مايك واحد — نفس الصوت بيروح للودنين). Stereo يعني مسارين منفصلين: واحد للودن الشمال وواحد لليمين (عشان تحس إن الجيتار على يمينك والطبل على شمالك في الأغاني).",
    tip: "في الـ TTS الموديل بيطلع شخص بيتكلم، فدايماً Mono (قناة واحدة) — بيوفّر نص حجم الملف ونص استهلاك الباقة!",
  },
  {
    k: "معدل البت", en: "Bitrate", unit: "kbps", icon: "⚖️", q: "بتاكل كام بايت في الثانية؟",
    body: "لو عرفت كام لقطة في الثانية، وكل لقطة بكام بايت، وعندك كام قناة… تضربهم في بعض تعرف حجم الصوت الخام فوراً. في Gemini TTS: 24,000 لقطة × 2 بايت × 1 قناة = 48,000 بايت في الثانية (384 kbps). اضرب في 60 ثانية = 2.88 ميجا في الدقيقة، والـ 10 دقايق = 28.8 ميجا!",
    tip: "الرقم ده كبير جداً على الإنترنت، عشان كده بعد ما نستلم الصوت الخام بنضغطه لـ MP3 أو Opus. جرّب الحاسبة تحت.",
  },
];

export function S02() {
  const [i, setI] = useState(0);
  const c = CONCEPTS[i];
  return (
    <Section id="s02" num="02" title="أساسيات الصوت من الصفر (بتشبيهات حياتية بسيطة)">
      <Chat who="alaa">
        تخيل معايا يا إسلام إنك رميت طوبة في ميّه راكدة. الميّه بتعمل دوائر بتعلى وتوطى، صح؟ الصوت في الحقيقة نفس الكلام بس
        في الهواء! لما بتتكلم، أحبالك الصوتية بتزق جزيئات الهواء قدامها، فالهواء بيتضغط شوية ويرجع يرتاح شوية لحد ما يخبط
        في طبلة ودن اللي قدامك.
      </Chat>
      <Chat who="islam">ماشي، ده في الحقيقة. طب الكمبيوتر ده عبارة عن أصفار وواحايد… إزاي هيمسك الهواء اللي بيتهز ده ويحفظه؟</Chat>
      <Chat who="alaa">
        سؤال عبقري! المايكروفون فيه غشاء رفيع بيهتز مع الهواء ويحوّل الهزة دي لكهربا بتعلى وتوطى. بعد كده الكمبيوتر بياخد
        الكهربا دي ويعمل فيها حاجتين بس عشان يحوّلها لأرقام: بيصوّرها لقطات سريعة، وبيقيس ارتفاع كل لقطة. تعالى ناخد الـ{" "}
        <b>6 مفاهيم</b> الأساسية واحد واحد من غير استعجال:
      </Chat>

      <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
          {CONCEPTS.map((x, n) => (
            <button
              key={x.en}
              onClick={() => setI(n)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-right transition",
                n === i ? "border-ink bg-ink text-white shadow-lg" : "border-slate-200 bg-white hover:border-teal-500"
              )}
            >
              <span className="text-2xl">{x.icon}</span>
              <span>
                <span className="block text-[11px] opacity-60" dir="ltr">0{n + 1} · {x.en}</span>
                <span className="font-extrabold">{x.k}</span>
              </span>
            </button>
          ))}
          <button
            onClick={() => document.getElementById("bitrate-calc")?.scrollIntoView({ behavior: "smooth" })}
            className="hidden rounded-2xl border border-dashed border-slate-300 px-4 py-2 text-sm font-bold text-slate-500 hover:text-teal-700 lg:block"
          >
            ↓ المفهوم السادس: حاسبة الحجم
          </button>
        </div>
        <div key={i} className="fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-3xl">{c.icon}</span>
            <h3 className="text-xl font-black text-ink">{c.k} — {c.q}</h3>
            <span className="rounded-full bg-slate-100 px-3 py-0.5 font-mono text-xs text-slate-600" dir="ltr">{c.en} ({c.unit})</span>
          </div>
          <p className="leading-8 text-slate-700">{c.body}</p>
          <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-[15px] leading-8 text-amber-950">
            <b>الخلاصة العملية:</b> {c.tip}
          </div>
        </div>
      </div>

      <ToneLab />
      <SamplingLab />
      <div id="bitrate-calc">
        <SizeCalc />
      </div>
    </Section>
  );
}

/* ─────────────────────────── 03 ─────────────────────────── */
const FORMATS = [
  { n: "Linear PCM", mime: "audio/l16", comp: "raw", compressed: "لأ، خام 100%", header: "لأ", what: "أرقام الصوت متراصة ورا بعض مباشرة من غير أي كرتونة ولا ورقة بيانات.", when: "في الـ Streaming، أو لما تحب تلزق مقاطع صوت في بعض.", tag: "خام" },
  { n: "WAV", mime: "audio/wav", comp: "raw", compressed: "لأ، خام جوه كرتونة", header: "أيوه (44B)", what: "نفس أرقام الـ PCM بس حطينا في أولها ورقة بيانات طولها 44 بايت (RIFF Header).", when: "المخرج الافتراضي لطلبات Gemini العادية، وممتاز للحفظ والمونتاج.", tag: "خام" },
  { n: "G.711 μ-law / A-law", mime: "audio/mulaw · audio/alaw", comp: "light", compressed: "ضغط خفيف للتليفون", header: "لأ", what: "جودة التليفون الأرضي (8,000 لقطة في الثانية) — μ-law في أمريكا واليابان، وA-law في أوروبا والشرق الأوسط ومصر.", when: "لما تربط البوت بتاعك بسنترال تليفون حقيقي زي Twilio.", tag: "ضغط خفيف" },
  { n: "FLAC", mime: "audio/flac", comp: "lossless", compressed: "مضغوط بلا فقدان", header: "—", what: "زي ما تضغط ملف وورد بـ ZIP: بيصغّر الحجم للنص تقريباً ولما تفكه بيرجع 100% زي الأصل.", when: "الأرشفة الاحترافية اللي ما ينفعش تفقد فيها أي تفصيلة.", tag: "مضغوط" },
  { n: "MP3", mime: "audio/mpeg", comp: "lossy", compressed: "مضغوط (بفقدان)", header: "—", what: "بيشيل الترددات اللي ودن بني آدم ما بتركزش فيها عشان يصغّر الحجم جامد. بيشتغل في كل حتة في العالم.", when: "لما ترفع ملفات بودكاست أو تبعتها لأي مستخدم على أي جهاز.", tag: "مضغوط" },
  { n: "Opus", mime: "audio/ogg (Opus)", comp: "lossy", compressed: "مضغوط (الأذكى للكلام)", header: "—", what: "أحدث وأذكى ضغط للكلام البشري! بيديك صوت نقي جداً في 32 kbps بحجم أصغر 12 مرة من الـ WAV.", when: "رسائل الواتساب وتطبيقات الويب والموبايل عشان توفّر باقة المستخدم.", tag: "مضغوط" },
];

export function S03() {
  const [f, setF] = useState<"all" | "raw" | "comp">("all");
  const list = FORMATS.filter((x) => (f === "all" ? true : f === "raw" ? x.comp === "raw" : x.comp !== "raw"));
  const [mode, setMode] = useState<"unary" | "stream">("unary");

  return (
    <Section id="s03" num="03" title="إيه الفرق بين PCM و WAV و MP3 و Opus؟">
      <Chat who="islam">
        يا سلام، التشبيهات دي فرقت معايا جداً! دلوقتي بقى قولي إيه قصة الامتدادات دي كلها؟ ليه Gemini ساعة يبعت WAV وساعة يبعت
        PCM، وإحنا ليه بنحوّل لـ MP3 أو Opus؟
      </Chat>
      <Chat who="alaa">
        بص يا سيدي، عشان ما تتوهش أبداً، تخيل إن الصوت ده «بضاعة» وإحنا بنحطها جوه «كرتونة». <br />
        <b>الـ Codec (طريقة التغليف):</b> هو البضاعة نفسها محطوطة إزاي؟ أرقام خام زي ما طلعت من المايك، ولا مضغوطة عشان تصغر؟ <br />
        <b>الـ Container (الكرتونة):</b> هي العلبة الخارجية (زي .wav) اللي بتشيل الأرقام ومعاها ورقة بيانات ملزوقة على وشها اسمها{" "}
        <b>Header</b>. الورقة دي بتقول لبرنامج التشغيل: «افتح الأرقام اللي جوه دي بسرعة 24,000 في الثانية، وبنظام 16-bit، وقناة واحدة!»
      </Chat>

      <Panel title="📦 مستكشف الصيغ">
        <div className="mb-4 flex flex-wrap gap-2">
          <Pill active={f === "all"} onClick={() => setF("all")}>الكل</Pill>
          <Pill active={f === "raw"} onClick={() => setF("raw")}>خام (بدون ضغط)</Pill>
          <Pill active={f === "comp"} onClick={() => setF("comp")}>مضغوط</Pill>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((x) => (
            <div key={x.n} className="fade-up rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="text-lg font-black text-ink" dir="ltr">{x.n}</h4>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", x.comp === "raw" ? "bg-sky-100 text-sky-800" : "bg-emerald-100 text-emerald-800")}>{x.tag}</span>
              </div>
              <div className="mb-2 font-mono text-xs text-slate-500" dir="ltr">{x.mime}</div>
              <p className="mb-2 text-sm leading-7 text-slate-700">{x.what}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white p-2"><b>مضغوط؟</b><br />{x.compressed}</div>
                <div className="rounded-lg bg-white p-2"><b>فيه Header؟</b><br />{x.header}</div>
              </div>
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900"><b>إمتى؟</b> {x.when}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Chat who="islam">
        ثواني يا علاء! أنا كل شوية أسمعك بتقول «44 بايت Header»… هو فعلاً في 44 رقم مكتوبين في أول كل ملف WAV؟ طب مكتوب فيهم إيه بالظبط؟
      </Chat>
      <Chat who="alaa">
        تعالى نفتح الكرتونة ونبص على الـ 44 بايت دول بالميكروسكوب! لو فهمت المعمل اللي تحت ده، هتفهم لوحدك ليه الصوت بيبوظ لو غيرت
        الـ Sample Rate، وليه ما ينفعش تلزق ملفين WAV بالزائد:
      </Chat>
      <WavHeaderLab />

      <Panel title="🔬 تشريح الملف: الطلب العادي مقابل البث المباشر">
        <div className="mb-4 flex gap-2">
          <Pill active={mode === "unary"} onClick={() => setMode("unary")}>① الطلب العادي (Unary)</Pill>
          <Pill active={mode === "stream"} onClick={() => setMode("stream")}>② البث المباشر (Streaming)</Pill>
        </div>
        {mode === "unary" ? (
          <div className="fade-up space-y-3" dir="ltr">
            <div className="flex overflow-hidden rounded-xl border-2 border-teal-600 font-mono text-xs">
              <div className="w-28 shrink-0 bg-amber-300 p-3 font-bold text-amber-950">RIFF / WAV Header<br />44 bytes<br />24kHz·16bit·Mono</div>
              <div className="flex-1 bg-teal-50 p-3 text-teal-900">[sample_0: 2B] [sample_1: 2B] [sample_2: 2B] … 48,000 bytes/sec</div>
            </div>
            <p className="text-right text-sm leading-7 text-slate-600" dir="rtl">ملف WAV كامل جاهز يشتغل على طول (<code>audio/wav</code>) — الكرتونة كاملة بالورقة اللي في أولها.</p>
          </div>
        ) : (
          <div className="fade-up space-y-3" dir="ltr">
            <div className="flex gap-2 font-mono text-xs">
              {[1, 2, "N"].map((n) => (
                <div key={n} className="flex-1 rounded-xl border-2 border-dashed border-sky-500 bg-sky-50 p-3 text-sky-900">
                  <b>Chunk #{n} (PCM)</b><br />headerless bytes
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300">wave.open() → بيبني الـ 44B Header ويكتبه في أول الملف عند الإغلاق</div>
            <p className="text-right text-sm leading-7 text-slate-600" dir="rtl">قطع PCM خام من غير ورقة بيانات (<code>audio/l16</code>) عشان ينفع تلزقها ورا بعض. في الآخر دالة <code>wave.open()</code> في بايثون هي اللي بتكتب الـ 44 بايت.</p>
          </div>
        )}
      </Panel>
    </Section>
  );
}

/* ─────────────────────────── 04 ─────────────────────────── */
const STEPS = [
  { t: "النص والتوجيه", en: "text + style", d: "بتبعت النص (حتى 8,192 توكن) ومعاه توجيه الأداء في style وتاجات زي <laugh>.", icon: "✍️" },
  { t: "تظبيط النص", en: "Normalization", d: "الموديل بيفهم الأرقام والرموز والتشكيل ويحوّلها لكلام مقروء.", icon: "🧹" },
  { t: "النبرة والإحساس", en: "Prosody Model", d: "بيقرر هي سؤال؟ زعل؟ هزار؟ — فرح، وقفات، لهجة.", icon: "🎭" },
  { t: "توكنات صوتية", en: "Audio Tokens", d: "بيتوقع توكنات صوتية زي ما ChatGPT بيتوقع الكلمة الجاية: كل ثانية صوت = 25 توكن.", icon: "🧩" },
  { t: "Vocoder", en: "WAV / PCM + SynthID", d: "بيرسم التوكنات كموجة PCM حقيقية ويطبع جواها علامة مائية سرية (SynthID) بتثبت إن الصوت طالع من AI.", icon: "🔊" },
];

const SCENARIOS = [
  { s: "كتاب صوتي أو بودكاست بتمثيل عميق", r: "flash", why: "النسخة الثقيلة: أعلى نقاء صوت وثبات في المقاطع الطويلة، وبتتعامل كويس مع الضحك والتنهيد." },
  { s: "زرار «اقرأ المقال» في موقع", r: "lite", why: "Lite سريع جداً وأوفر في السعر — مناسب لضغط الشغل العالي." },
  { s: "إشعارات تطبيق وتوليد آلاف الملفات", r: "lite", why: "التكلفة والسرعة هنا أهم من التمثيل العميق." },
  { s: "لهجة صعبة وحوار فيه مشاعر", r: "flash", why: "الموديل الكامل أقدر على اللهجات الصعبة والأداء العاطفي." },
  { s: "رد آلي «اضغط 1 للمبيعات»", r: "lite", why: "جمل قصيرة ومتكررة — Lite كفاية وبيوفّر." },
  { s: "مساعد بيتكلم مع المستخدم ويقدر يقاطعه", r: "live", why: "ده شغل الـ Live API (زي gemini-4-live) مش TTS." },
];

export function S04() {
  const [step, setStep] = useState(0);
  const [sc, setSc] = useState(0);
  const cur = SCENARIOS[sc];
  return (
    <Section id="s04" num="04" title="إزاي الذكاء الاصطناعي بيتكلم؟ واختيار موديل Gemini الصح">
      <Chat who="islam">طيب يا علاء، زمان صوت الكمبيوتر كان شبه الروبوت المكسّر… إزاي Gemini بيطلع صوت كأنه بني آدم بجد بيتنفس ويضحك ويتكلم مصري؟</Chat>
      <Chat who="alaa">
        زمان كان الكمبيوتر عنده قاموس متسجّل بصوت مذيع: بيقطّع كلمات ويلزقها جنب بعض — عشان كده كان يطلع مكسّر! النهارده الموديل
        بيقرأ الجملة ويفهم معناها الأول، وبعدها بيتوقع <b>توكنات صوتية</b>. كل ثانية صوت بتطلع على هيئة <b>25 توكن</b>.
        دوس على كل مرحلة تحت وشوف الرحلة:
      </Chat>

      <Panel title="🛤️ رحلة الجملة من الكود للسماعة" badge="مدخل: نص ≤ 8,192 توكن · مخرج: صوت ≤ 16,384 توكن">
        <div className="mb-4 flex flex-wrap items-stretch gap-2">
          {STEPS.map((x, n) => (
            <button
              key={n}
              onClick={() => setStep(n)}
              className={cn(
                "flex min-w-[8rem] flex-1 flex-col items-center rounded-2xl border p-3 transition",
                n === step ? "border-ink bg-ink text-white shadow-lg" : n < step ? "border-teal-300 bg-teal-50" : "border-slate-200 bg-white"
              )}
            >
              <span className="text-2xl">{x.icon}</span>
              <span className="text-xs opacity-60">{n + 1}</span>
              <span className="text-sm font-extrabold">{x.t}</span>
            </button>
          ))}
        </div>
        <div key={step} className="fade-up rounded-2xl bg-slate-50 p-4 leading-8">
          <div className="font-mono text-xs text-teal-700" dir="ltr">{STEPS[step].en}</div>
          {STEPS[step].d}
        </div>
      </Panel>

      <Callout tone="info" title="إمتى تستخدم موديلات TTS وإمتى تروح للـ Live API؟">
        <b>TTS (درسنا النهارده):</b> لما يكون معاك نص جاهز وعاوز الموديل يقرأه حرفياً (مقال، كتاب صوتي، بودكاست، رد آلي).{" "}
        <br />
        <b>Live API (زي gemini-4-live):</b> لما تبني «مساعد شخصي» بيتكلم مع المستخدم رايح جاي في مكالمة والمستخدم ممكن يقاطعه.
      </Callout>
      <Callout tone="warn" title="الـ TTS «بقّ بس»">
        بياخد نص فقط ويطلّع صوت فقط. ما ينفعش تبعتله صورة، وما تطلبش منه «دوّر في جوجل ولخّصلي». لو عاوز تلخّص مقال وبعدين
        تقرأه: خلّي موديل نصي (زي gemini-3.8-flash) يلخّصه الأول، وخد الملخص ابعته لموديل الـ TTS.
      </Callout>

      <Panel title="⚖️ أختار flash ولا flash-lite؟ — اختار الموقف">
        <div className="grid gap-4 md:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col gap-2">
            {SCENARIOS.map((x, n) => (
              <button
                key={n}
                onClick={() => setSc(n)}
                className={cn("rounded-xl border px-4 py-2.5 text-right text-sm font-bold transition", n === sc ? "border-teal-600 bg-teal-50 text-teal-900" : "border-slate-200 bg-white hover:border-teal-400")}
              >
                {x.s}
              </button>
            ))}
          </div>
          <div key={sc} className="fade-up flex flex-col justify-between rounded-2xl bg-slate-900 p-5 text-white">
            <div>
              <div className="mb-1 text-xs text-slate-400">التوصية</div>
              <div className="mb-3 break-all font-mono text-xl font-black text-amber-300" dir="ltr">
                {cur.r === "flash" ? "gemini-3.8-flash-tts" : cur.r === "lite" ? "gemini-3.8-flash-lite-tts" : "Live API"}
              </div>
              <p className="leading-8 text-slate-200">{cur.why}</p>
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4"><b className="font-mono" dir="ltr">flash-tts</b><br />النسخة الثقيلة · 130 لغة (فيها المصرية والفصحى) · حد الإدخال 8,192 توكن</div>
          <div className="rounded-2xl border border-slate-200 p-4"><b className="font-mono" dir="ltr">flash-lite-tts</b><br />النسخة السريعة الخفيفة · 101 لغة (فيها المصرية والفصحى) · حد الإدخال 8,192 توكن</div>
        </div>
        <p className="mt-3 text-sm text-slate-600">⏱️ أقصى مدة في الطلب الواحد: 16,384 توكن ÷ 25 توكن/ثانية ≈ <b>10.9 دقيقة</b> لكل نداء.</p>
      </Panel>

      <Callout tone="danger" title="إوعى تقع في فخ الفيديوهات القديمة! (تحديث ديسمبر 2026)">
        لو فتحت يوتيوب ولقيت حد كاتب <code dir="ltr">gemini-2.5-flash-preview-tts</code> أو <code dir="ltr">gemini-3.1-flash-tts-preview</code> اعرف إن دي موديلات
        قديمة وبتتقفل رسمياً يوم <b>18 ديسمبر 2026</b>. جيل 3.8 هو البديل الرسمي، وبيتميز إننا لازم نفعّل <code>v1beta</code>، ولازم نحط
        وصف الأسلوب في <code>speech_metadata</code> بعيد عن النص، وإن الطلب العادي بقى بيرجّع WAV كامل جاهز للتشغيل.
      </Callout>
    </Section>
  );
}

/* ─────────────────────────── 05 ─────────────────────────── */
function Base64Lab() {
  const [txt, setTxt] = useState("أهلاً يا إسلام");
  const bytes = new TextEncoder().encode(txt);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  const b64 = btoa(bin);
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join(" ");
  const hasQuote = bytes.includes(0x22);
  return (
    <Panel title="🔐 معمل Base64: شوف الصوت وهو بيتشفّر" badge="Encode / Decode">
      <input
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        className="mb-3 w-full rounded-xl border border-slate-300 px-4 py-2 text-lg focus:border-teal-600 focus:outline-none"
        placeholder="اكتب أي كلام…"
      />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-slate-900 p-3">
          <div className="mb-1 text-xs text-slate-400">① البايتات الخام (hex) — {bytes.length} بايت</div>
          <div className="break-all font-mono text-sm text-amber-300" dir="ltr">{hex || "—"}</div>
        </div>
        <div className="rounded-xl bg-slate-900 p-3">
          <div className="mb-1 text-xs text-slate-400">② بعد Base64 — حروف وأرقام آمنة</div>
          <div className="break-all font-mono text-sm text-emerald-300" dir="ltr">{b64 || "—"}</div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {hasQuote
          ? "⚠️ في بايت = 0x22 (علامة التنصيص \")! لو دخل JSON خام هيبوظ الرسالة."
          : "الصوت الحقيقي بايتات عشوائية — فرصة إن بايت منهم يطلع شبه علامة التنصيص \" كبيرة جداً، فبنحوّلها لحروف آمنة."}{" "}
        الحجم بيزيد حوالي ⅓ ({bytes.length} ← {b64.length} حرف). وفي بايثون: <code dir="ltr">base64.b64decode(...)</code> بيرجّعها بايتات.
      </p>
    </Panel>
  );
}

const BASICS = [
  { i: "🍽️", t: "إيه هو الـ API والـ API Key؟", d: "تخيل إن سيرفرات جوجل هي «المطبخ»، والبرنامج بتاعك هو «الزبون». الـ API هو الجرسون اللي بياخد طلبك يوديه المطبخ ويجيبلك الأكلة جاهزة. والـ API Key هو «كارت الفيزا والبطاقة الشخصية» بتاعتك مع الجرسون؛ لو حد سرقه منك هيطلب على حسابك ويخلّص رصيدك! عشان كده بنخبّيه في ملف سري اسمه .env بعيد عن الكود." },
  { i: "🧪", t: "ليه بنكتب api_version='v1beta'؟", d: "جوجل عندها خطين إنتاج: خط مستقر قديم (v1)، وخط حديث فيه المميزات الجديدة زي الصوت (v1beta). مكتبة بايثون بتكلم v1 لوحدها، فلو ما قولتلهاش «اتصل بـ v1beta» السيرفر هيرد عليك إن الميزة دي مش موجودة!" },
  { i: "📮", t: "ليه الصوت راجع في JSON متشفّر Base64؟", d: "الجرسون (الإنترنت/HTTP) متعود ينقل «نصوص مكتوبة» بصيغة JSON زي {\"audio\": \"...\"}. بس ملف الصوت بايتات ثنائية عشوائية، لو رميناها جوه JSON ممكن يكون فيها بايت شبه علامة التنصيص \" فتبوظ الرسالة كلها! الحل: Base64 بيحوّل البايتات لحروف وأرقام إنجليزية آمنة تماماً، ولما توصل بايثون يفكها بدالة b64decode." },
];

export function S05() {
  return (
    <Section id="s05" num="05" title="قبل الكود: يعني إيه API Key و JSON و Base64 و v1beta؟">
      <Chat who="islam">
        استنى يا علاء قبل ما نفتح المحرر! أنا بسمع الكلمات دي كتير بس مش متأكد فاهمها صح: يعني إيه API أصلاً؟ وإيه الـ API Key؟ وليه
        بنكتب v1beta؟
      </Chat>
      <Chat who="alaa">أحلى حاجة إنك بتسأل وما بتعديش! تعالى نترجم الكلمات دي بالبلدي في دقيقة واحدة:</Chat>
      <div className="grid gap-4 md:grid-cols-3">
        {BASICS.map((b, n) => (
          <div key={n} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-2 text-3xl">{b.i}</div>
            <h3 className="mb-2 font-extrabold text-ink">{n + 1}. {b.t}</h3>
            <p className="text-sm leading-7 text-slate-600">{b.d}</p>
          </div>
        ))}
      </div>
      <Base64Lab />
      <Panel title="🛠️ 4. تجهيز جهازك في خطوتين">
        <ol className="mb-4 list-decimal space-y-2 pr-5 leading-8 text-slate-700">
          <li>افتح موقع <b>Google AI Studio</b> واعمل API Key.</li>
          <li>اعمل ملف اسمه <code>.env</code> جنب الكود واكتب جواه <code dir="ltr">GEMINI_API_KEY=مفتاحك_هنا</code> وضيف <code>.env</code> جوه <code>.gitignore</code> عشان ما يترفعش على GitHub. وبعدين ثبّت المكتبة:</li>
        </ol>
        <Terminal>{`$ pip install -U "google-genai>=2.25.0" python-dotenv`}</Terminal>
      </Panel>
    </Section>
  );
}
