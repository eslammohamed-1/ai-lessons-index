import { useEffect, useMemo, useRef, useState } from "react";
import { Panel, Pill, Slider } from "./ui";
import { cn } from "../utils/cn";

function getAudioContext(): AudioContext {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new Ctx();
}

/* ───────────── Tone lab: frequency + amplitude + clipping ───────────── */
export function ToneLab() {
  const [freq, setFreq] = useState(220);
  const [amp, setAmp] = useState(0.6);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const W = 640,
    H = 200;
  const cycles = 1.5 + freq / 120;
  const pts = useMemo(() => {
    const raw: string[] = [];
    const clip: string[] = [];
    const N = 400;
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * W;
      const v = Math.sin((i / N) * cycles * Math.PI * 2) * amp;
      const c = Math.max(-1, Math.min(1, v));
      raw.push(`${x.toFixed(1)},${(H / 2 - v * (H / 2 - 14)).toFixed(1)}`);
      clip.push(`${x.toFixed(1)},${(H / 2 - c * (H / 2 - 14)).toFixed(1)}`);
    }
    return { raw: raw.join(" "), clip: clip.join(" ") };
  }, [cycles, amp]);

  const clipping = amp > 1;
  const db = amp <= 0 ? -Infinity : 20 * Math.log10(amp);

  useEffect(() => {
    if (oscRef.current && ctxRef.current)
      oscRef.current.frequency.setTargetAtTime(freq, ctxRef.current.currentTime, 0.01);
  }, [freq]);
  useEffect(() => {
    if (gainRef.current && ctxRef.current)
      gainRef.current.gain.setTargetAtTime(amp, ctxRef.current.currentTime, 0.01);
  }, [amp]);
  useEffect(() => () => stop(), []);

  function stop() {
    try {
      oscRef.current?.stop();
      ctxRef.current?.close();
    } catch {
      /* noop */
    }
    oscRef.current = null;
    ctxRef.current = null;
    setPlaying(false);
  }
  function start() {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    shaper.curve = new Float32Array([-1, 1]); // hard clip at ±1
    const master = ctx.createGain();
    master.gain.value = 0.12;
    osc.frequency.value = freq;
    g.gain.value = amp;
    osc.connect(g).connect(shaper).connect(master).connect(ctx.destination);
    osc.start();
    ctxRef.current = ctx;
    oscRef.current = osc;
    gainRef.current = g;
    setPlaying(true);
  }

  const voice =
    freq < 85
      ? "أغلظ من صوت الراجل العادي"
      : freq <= 155
      ? "في مدى صوت الراجل"
      : freq < 165
      ? "بين الراجل والست"
      : freq <= 255
      ? "في مدى صوت الست"
      : freq < 2000
      ? "رفيع وحاد"
      : "حاد جداً";

  return (
    <Panel title="🎚️ معمل الموجة: التردد والسعة" badge="شغّل الصوت بجد">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        حرّك <b>التردد</b> وهتشوف الموجة بتزحم أكتر (صوت رفيع)، وحرّك <b>السعة</b> وهتشوفها بتطول. عدّي الـ 100% وهتشوف
        قمة الموجة بتتقص بالسكينة = <b className="text-rose-600">Clipping</b>. اضغط تشغيل وسمّع الفرق (قلل صوت السماعة الأول 🙂).
      </p>
      <div className="overflow-hidden rounded-2xl bg-slate-900 p-2" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#334155" strokeDasharray="4 4" />
          <line x1="0" x2={W} y1="14" y2="14" stroke="#7f1d1d" strokeDasharray="2 5" />
          <line x1="0" x2={W} y1={H - 14} y2={H - 14} stroke="#7f1d1d" strokeDasharray="2 5" />
          <text x="6" y="11" fill="#f87171" fontSize="10">0 dBFS ceiling</text>
          {clipping && (
            <polyline
              points={pts.raw}
              fill="none"
              stroke="#f87171"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              opacity="0.7"
            />
          )}
          <polyline
            points={pts.clip}
            fill="none"
            stroke={clipping ? "#fb923c" : "#2dd4bf"}
            strokeWidth="2.5"
          />
        </svg>
      </div>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <Slider label="التردد (Frequency)" value={freq} min={60} max={2000} step={5} onChange={setFreq} unit="Hz" />
          <p className="mt-1 text-xs text-slate-500">🎤 {voice}</p>
        </div>
        <div>
          <Slider
            label="السعة (Amplitude)"
            value={Math.round(amp * 100)}
            min={0}
            max={160}
            onChange={(v) => setAmp(v / 100)}
            unit="%"
          />
          <p className={cn("mt-1 text-xs", clipping ? "font-bold text-rose-600" : "text-slate-500")}>
            {clipping
              ? "🔥 عديت السقف! القمم اتقصت وهتسمع خشخشة."
              : `المستوى ≈ ${isFinite(db) ? db.toFixed(1) : "−∞"} dBFS`}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => (playing ? stop() : start())}
          className={cn(
            "rounded-xl px-5 py-2 font-bold text-white shadow transition",
            playing ? "bg-rose-600 hover:bg-rose-700" : "bg-teal-700 hover:bg-teal-800"
          )}
        >
          {playing ? "⏹ وقّف" : "▶ شغّل النغمة"}
        </button>
        <Pill onClick={() => { setFreq(120); setAmp(0.6); }}>صوت راجل ~120Hz</Pill>
        <Pill onClick={() => { setFreq(210); setAmp(0.6); }}>صوت ست ~210Hz</Pill>
        <Pill onClick={() => { setFreq(1000); setAmp(0.5); }}>1 kHz</Pill>
        <Pill onClick={() => { setFreq(220); setAmp(1.5); }}>Clipping 🔥</Pill>
      </div>
    </Panel>
  );
}

/* ───────────── Sampling lab: Nyquist + bit depth + real quantization audio ───────────── */
export function SamplingLab() {
  const [fs, setFs] = useState(24);
  const [bits, setBits] = useState(6);
  const [playingMode, setPlayingMode] = useState<null | "quant" | "clean">(null);
  const f0 = 4;
  const W = 640,
    H = 240;
  const mid = H / 2;
  const A = H / 2 - 22;

  const levels = Math.pow(2, bits);
  const q = (y: number) => (Math.round(((y + 1) / 2) * (levels - 1)) / (levels - 1)) * 2 - 1;
  const aliasing = fs < 2 * f0;
  const n = Math.round(f0 / fs);
  const fAlias = f0 - n * fs;

  const curve = (fn: (t: number) => number) => {
    const out: string[] = [];
    for (let i = 0; i <= 500; i++) {
      const t = i / 500;
      out.push(`${(t * W).toFixed(1)},${(mid - fn(t) * A).toFixed(1)}`);
    }
    return out.join(" ");
  };

  const samples: { x: number; y: number; yq: number }[] = [];
  for (let k = 0; k / fs <= 1 + 1e-9; k++) {
    const t = k / fs;
    const y = Math.sin(2 * Math.PI * f0 * t);
    samples.push({ x: t * W, y, yq: q(y) });
  }
  const recon = samples.map((s) => `${s.x.toFixed(1)},${(mid - s.yq * A).toFixed(1)}`).join(" ");

  function playQuantizedSample(targetBits: number, mode: "quant" | "clean") {
    const ctx = getAudioContext();
    const sr = ctx.sampleRate;
    const dur = 1.25;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    const lvls = Math.pow(2, targetBits);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // Soft decaying musical tone so quantization hiss stands out clearly
      const env = Math.exp(-t * 2.2) * (t < 0.02 ? t / 0.02 : 1);
      const raw =
        (0.65 * Math.sin(2 * Math.PI * 261.6 * t) + 0.35 * Math.sin(2 * Math.PI * 392 * t)) * env;
      const val =
        targetBits >= 16
          ? raw
          : (Math.round(((raw + 1) / 2) * (lvls - 1)) / (lvls - 1)) * 2 - 1;
      ch[i] = val * 0.22;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    setPlayingMode(mode);
    src.onended = () => {
      setPlayingMode(null);
      ctx.close().catch(() => {});
    };
    src.start();
  }

  return (
    <Panel title="📸 معمل اللقطات: Sample Rate و Bit Depth" badge="Nyquist + اسمع الـ Quantization">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        الموجة الأصلية (الخط الأخضر) ترددها <b>4 Hz</b> في ثانية واحدة. النقط هي «اللقطات» اللي الكمبيوتر بياخدها. قلّل عدد
        اللقطات تحت <b>8</b> (ضعف التردد) وشوف الخط البرتقالي المنقط — موجة غلط خالص! وبعدين قلّل عمق البت لـ <b>2 أو 3 بت</b>{" "}
        واضغط <b>«اسمع بدقة المسطرة الحالية»</b> عشان تسمع «الوش» بودانك.
      </p>
      <div className="overflow-hidden rounded-2xl bg-slate-900 p-2" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <line x1="0" x2={W} y1={mid} y2={mid} stroke="#334155" strokeDasharray="4 4" />
          <polyline
            points={curve((t) => Math.sin(2 * Math.PI * f0 * t))}
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            opacity="0.9"
          />
          {aliasing && (
            <polyline
              points={curve((t) => Math.sin(2 * Math.PI * fAlias * t))}
              fill="none"
              stroke="#fb923c"
              strokeWidth="2.5"
              strokeDasharray="7 5"
            />
          )}
          <polyline points={recon} fill="none" stroke="#60a5fa" strokeWidth="1.2" opacity="0.7" />
          {samples.map((s, i) => (
            <g key={i}>
              <line
                x1={s.x}
                x2={s.x}
                y1={mid}
                y2={mid - s.yq * A}
                stroke="#60a5fa"
                strokeWidth="1"
                opacity="0.5"
              />
              <circle cx={s.x} cy={mid - s.yq * A} r={fs > 28 ? 2.2 : 3.6} fill="#93c5fd" />
            </g>
          ))}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold">
        <span className="flex items-center gap-1">
          <i className="inline-block h-1 w-6 rounded bg-emerald-400" /> الموجة الحقيقية
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block h-2.5 w-2.5 rounded-full bg-blue-300" /> لقطات (بعد التقريب)
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block h-1 w-6 rounded bg-orange-400" /> موجة وهمية (Aliasing)
        </span>
      </div>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <Slider label="Sample Rate (لقطات/ثانية)" value={fs} min={2} max={40} onChange={setFs} unit="Hz" />
        <Slider label="Bit Depth (عمق البت)" value={bits} min={1} max={8} onChange={setBits} unit="bit" />
      </div>
      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <div
          className={cn(
            "rounded-xl p-3 leading-7",
            aliasing ? "bg-orange-100 text-orange-900" : "bg-emerald-50 text-emerald-900"
          )}
        >
          {aliasing
            ? `⚠️ ${fs} لقطة أقل من ضعف الـ 4Hz (محتاجين ≥ 8). الكمبيوتر هيشوف موجة ترددها ${Math.abs(fAlias).toFixed(1)}Hz بدل 4Hz!`
            : `✅ ${fs} لقطة ≥ ضعف التردد (8) — الموجة بتترسم صح.`}
        </div>
        <div
          className={cn(
            "rounded-xl p-3 leading-7",
            bits <= 3 ? "bg-orange-100 text-orange-900" : "bg-emerald-50 text-emerald-900"
          )}
        >
          {bits <= 3 ? "⚠️ " : "✅ "}
          {levels.toLocaleString("en-US")} مستوى للمسطرة
          {bits <= 3
            ? " — التقريب كبير جداً، هتسمع «وش» Quantization Noise واضح."
            : " — أنضف بكتير، وGemini بيستخدم 65,536 مستوى (16-bit) فودنك ما بتحسش بأي تقريب."}
        </div>
      </div>

      {/* Real Quantization Audio Comparison */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <button
          disabled={playingMode !== null}
          onClick={() => playQuantizedSample(bits, "quant")}
          className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 shadow transition hover:bg-amber-400 disabled:opacity-50"
        >
          {playingMode === "quant" ? "🔊 شغال..." : `🔊 اسمع بدقة ${bits}-bit (${levels} مستوى)`}
        </button>
        <button
          disabled={playingMode !== null}
          onClick={() => playQuantizedSample(16, "clean")}
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white shadow transition hover:bg-teal-800 disabled:opacity-50"
        >
          {playingMode === "clean" ? "🔊 شغال..." : "✨ اسمع نفس النغمة 16-bit (جودة Gemini)"}
        </button>
        <span className="text-xs text-slate-500">
          جرّب تنزّل السلايدر لـ 2-bit أو 3-bit وقارن الصوتين!
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Pill onClick={() => { setFs(32); setBits(8); }}>A · لقطات كفاية</Pill>
        <Pill onClick={() => { setFs(5); setBits(8); }}>لقطات قليلة (Aliasing)</Pill>
        <Pill onClick={() => { setFs(40); setBits(3); }}>B · مسطرة 8 مستويات (وش واضح)</Pill>
      </div>
    </Panel>
  );
}

/* ───────────── Interactive 44-Byte WAV Header Hex Inspector ───────────── */
function toLittleEndianHex(val: number, bytes: number): string[] {
  const out: string[] = [];
  let v = Math.max(0, Math.floor(val));
  for (let i = 0; i < bytes; i++) {
    out.push((v & 0xff).toString(16).toUpperCase().padStart(2, "0"));
    v = Math.floor(v / 256);
  }
  return out;
}

function toAsciiHex(str: string): string[] {
  return Array.from(str).map((c) => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"));
}

export function WavHeaderLab() {
  const [rate, setRate] = useState(24000);
  const [ch, setCh] = useState(1);
  const [bits, setBits] = useState(16);
  const [sec, setSec] = useState(5);
  const [selected, setSelected] = useState(7); // SampleRate by default

  const blockAlign = ch * (bits / 8);
  const byteRate = rate * blockAlign;
  const dataSize = byteRate * sec;
  const chunkSize = 36 + dataSize;

  const fields = [
    {
      name: "ChunkID",
      offset: "0–3",
      len: 4,
      hex: toAsciiHex("RIFF"),
      val: '"RIFF"',
      color: "bg-amber-200 text-amber-950 border-amber-400",
      simple: "بطاقة التعريف الأولى: بتقول للكمبيوتر «الملف ده من عيلة RIFF».",
      ifWrong: "مشغل الصوت هيرفض يفتح الملف أصلاً وهيقولك الملف تالف!",
    },
    {
      name: "ChunkSize",
      offset: "4–7",
      len: 4,
      hex: toLittleEndianHex(chunkSize, 4),
      val: `${chunkSize.toLocaleString("en-US")} بايت`,
      color: "bg-amber-100 text-amber-900 border-amber-300",
      simple: "حجم الملف كله ناقص أول 8 بايت (= 36 + حجم الصوت). ده اللي wave.open() بتكتبه لما تقفل الملف!",
      ifWrong: "بعض المشغلات هتحسب مدة الملف غلط أو تقف بدري.",
    },
    {
      name: "Format",
      offset: "8–11",
      len: 4,
      hex: toAsciiHex("WAVE"),
      val: '"WAVE"',
      color: "bg-amber-200 text-amber-950 border-amber-400",
      simple: "بتحدد نوع الـ RIFF: إحنا جوه كرتونة صوت WAVE مش فيديو AVI.",
      ifWrong: "الكمبيوتر مش هيعرف إن ده ملف صوت.",
    },
    {
      name: "Subchunk1ID",
      offset: "12–15",
      len: 4,
      hex: toAsciiHex("fmt "),
      val: '"fmt "',
      color: "bg-sky-200 text-sky-950 border-sky-400",
      simple: "بداية فقرة «المواصفات» (Format) — اللي جاي بعديها هيقولنا إعدادات الصوت.",
      ifWrong: "المشغل هيتوه ومش هيلاقي إعدادات التردد والقنوات.",
    },
    {
      name: "Subchunk1Size",
      offset: "16–19",
      len: 4,
      hex: toLittleEndianHex(16, 4),
      val: "16 (PCM)",
      color: "bg-sky-100 text-sky-900 border-sky-300",
      simple: "طول فقرة المواصفات. في الـ PCM الخام دايماً رقمها 16 بايت.",
      ifWrong: "قراءة باقي الـ Header هتترحّل وتبوظ.",
    },
    {
      name: "AudioFormat",
      offset: "20–21",
      len: 2,
      hex: toLittleEndianHex(1, 2),
      val: "1 (Linear PCM)",
      color: "bg-sky-100 text-sky-900 border-sky-300",
      simple: "رقم 1 معناه «صوت خام PCM من غير ضغط». أي رقم تاني يعني فيه نوع ضغط.",
      ifWrong: "المشغل هيحاول يفك ضغط مش موجود ويطلع شوشرة.",
    },
    {
      name: "NumChannels",
      offset: "22–23",
      len: 2,
      hex: toLittleEndianHex(ch, 2),
      val: ch === 1 ? "1 (Mono)" : "2 (Stereo)",
      color: "bg-teal-200 text-teal-950 border-teal-400",
      simple: "عدد القنوات: 1 يعني مايك واحد (Gemini TTS دايماً Mono)، 2 يعني سماعتين.",
      ifWrong: "لو الصوت Mono وكتبت 2، هيشتغل ضعف السرعة ونص المدة!",
    },
    {
      name: "SampleRate",
      offset: "24–27",
      len: 4,
      hex: toLittleEndianHex(rate, 4),
      val: `${rate.toLocaleString("en-US")} Hz`,
      color: "bg-teal-300 text-teal-950 border-teal-500",
      simple: "أشهر خانة! عدد اللقطات في الثانية (Gemini الافتراضي 24,000 Hz).",
      ifWrong: "لو كتبت 16000 بدل 24000 الصوت هيبقى بطيء وتخين، ولو 48000 هيبقى سنجاب!",
    },
    {
      name: "ByteRate",
      offset: "28–31",
      len: 4,
      hex: toLittleEndianHex(byteRate, 4),
      val: `${byteRate.toLocaleString("en-US")} B/s`,
      color: "bg-teal-100 text-teal-900 border-teal-300",
      simple: "كام بايت في الثانية الواحدة = SampleRate × NumChannels × (Bits/8). في Gemini = 48,000.",
      ifWrong: "شريط التقديم والترجيع (Seek Bar) في المشغل هيحسب الثواني غلط.",
    },
    {
      name: "BlockAlign",
      offset: "32–33",
      len: 2,
      hex: toLittleEndianHex(blockAlign, 2),
      val: `${blockAlign} بايت/لقطة`,
      color: "bg-teal-100 text-teal-900 border-teal-300",
      simple: "حجم اللقطة الواحدة لكل القنوات مع بعض (في Gemini: 1 قناة × 2 بايت = 2 بايت).",
      ifWrong: "البايتات هتتلخبط بين العينات ويطلع صوت طقطقة وشوشرة.",
    },
    {
      name: "BitsPerSample",
      offset: "34–35",
      len: 2,
      hex: toLittleEndianHex(bits, 2),
      val: `${bits}-bit`,
      color: "bg-teal-200 text-teal-950 border-teal-400",
      simple: "عمق البت (دقة المسطرة). في Gemini دايماً 16-bit يعني setsampwidth(2).",
      ifWrong: "المشغل هيقرأ كل بايت لوحده بدل كل بايتين — هيطلع «وش» فظيع!",
    },
    {
      name: "Subchunk2ID",
      offset: "36–39",
      len: 4,
      hex: toAsciiHex("data"),
      val: '"data"',
      color: "bg-violet-200 text-violet-950 border-violet-400",
      simple: "علامة البداية الحقيقية: «من بعد الكلمة دي مباشرة هتلاقي أرقام الصوت الخام!»",
      ifWrong: "المشغل مش هيعرف يبدأ تشغيل الصوت منين.",
    },
    {
      name: "Subchunk2Size",
      offset: "40–43",
      len: 4,
      hex: toLittleEndianHex(dataSize, 4),
      val: `${dataSize.toLocaleString("en-US")} بايت`,
      color: "bg-violet-300 text-violet-950 border-violet-500",
      simple: "إجمالي عدد بايتات الصوت الخام = ByteRate × عدد الثواني. ده اللي بيكون مجهول وقت الـ Streaming!",
      ifWrong: "لو ضفت wav1 + wav2 بالزائد، الرقم ده هيفضل بتاع الملف الأول بس فالمشغل يقف عند نصه!",
    },
  ];

  const cur = fields[selected];

  return (
    <Panel title="🔍 تشريح الـ 44 بايت بتوع الـ WAV Header (لايف!)" badge="اضغط على أي خانة">
      <p className="mb-4 text-sm leading-7 text-slate-600">
        فاكر لما علاء قالك الـ WAV عبارة عن «كرتونة عليها ورقة بيانات طولها <b>44 بايت</b>»؟ دي الورقة الحقيقية بايت ببايت!
        غيّر الإعدادات تحت وشوف الأرقام الـ <b>Hex</b> بتتغير لايف، واضغط على أي خانة عشان تفهم دورها وإيه اللي يبوظ لو اتكتبت غلط:
      </p>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-1 text-xs font-bold text-slate-500">Sample Rate</div>
          <div className="flex flex-wrap gap-1.5">
            {[8000, 16000, 24000, 44100].map((r) => (
              <Pill key={r} active={rate === r} onClick={() => setRate(r)} className="px-2.5 py-1 text-xs">
                {r / 1000}k
              </Pill>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-bold text-slate-500">القنوات</div>
          <div className="flex gap-1.5">
            <Pill active={ch === 1} onClick={() => setCh(1)} className="px-3 py-1 text-xs">Mono (1)</Pill>
            <Pill active={ch === 2} onClick={() => setCh(2)} className="px-3 py-1 text-xs">Stereo (2)</Pill>
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-bold text-slate-500">Bit Depth</div>
          <div className="flex gap-1.5">
            <Pill active={bits === 8} onClick={() => setBits(8)} className="px-3 py-1 text-xs">8-bit</Pill>
            <Pill active={bits === 16} onClick={() => setBits(16)} className="px-3 py-1 text-xs">16-bit</Pill>
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-bold text-slate-500">مدة الصوت</div>
          <div className="flex gap-1.5">
            {[1, 5, 10].map((s) => (
              <Pill key={s} active={sec === s} onClick={() => setSec(s)} className="px-3 py-1 text-xs">
                {s} ث
              </Pill>
            ))}
          </div>
        </div>
      </div>

      {/* 44-byte interactive map */}
      <div className="rounded-2xl bg-slate-900 p-4" dir="ltr">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>WAV Header Map (Bytes 0 → 43) · Little-Endian Hex</span>
          <span className="font-mono text-amber-300">Total = 44 Bytes + {dataSize.toLocaleString("en-US")} B PCM</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {fields.map((f, idx) => (
            <button
              key={f.name}
              onClick={() => setSelected(idx)}
              className={cn(
                "rounded-xl border-2 px-2.5 py-2 text-left font-mono text-xs transition",
                f.color,
                selected === idx ? "scale-105 ring-2 ring-white shadow-lg" : "opacity-80 hover:opacity-100"
              )}
            >
              <div className="text-[10px] opacity-75">[{f.offset}] {f.name}</div>
              <div className="font-black tracking-wider">{f.hex.join(" ")}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Explanation card for selected field */}
      <div key={cur.name} className="fade-up mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-ink px-2.5 py-1 font-mono text-xs font-black text-amber-300" dir="ltr">
            Bytes {cur.offset} ({cur.len}B)
          </span>
          <span className="font-mono text-base font-black text-ink" dir="ltr">{cur.name}</span>
          <span className="rounded-full bg-teal-100 px-3 py-0.5 font-mono text-xs font-bold text-teal-800" dir="ltr">
            = {cur.val}
          </span>
          <span className="rounded-full bg-slate-200 px-3 py-0.5 font-mono text-xs text-slate-700" dir="ltr">
            Hex: {cur.hex.join(" ")}
          </span>
        </div>
        <p className="text-sm leading-7 text-slate-700">
          <b>📌 بتعمل إيه؟</b> {cur.simple}
        </p>
        <p className="mt-2 rounded-xl bg-rose-50 p-2.5 text-sm leading-7 text-rose-900">
          <b>💥 لو اتكتبت غلط:</b> {cur.ifWrong}
        </p>
      </div>
    </Panel>
  );
}

/* ───────────── Size calculator ───────────── */
export function SizeCalc() {
  const [rate, setRate] = useState(24000);
  const [bits, setBits] = useState(16);
  const [ch, setCh] = useState(1);
  const [min, setMin] = useState(10);

  const bps = rate * (bits / 8) * ch;
  const kbps = (bps * 8) / 1000;
  const totalMB = (bps * 60 * min) / 1_000_000;
  const opusMB = ((32_000 / 8) * 60 * min) / 1_000_000;
  const mp3MB = ((128_000 / 8) * 60 * min) / 1_000_000;
  const maxMB = Math.max(totalMB, 1);

  const Bar = ({ label, mb, color }: { label: string; mb: number; color: string }) => (
    <div>
      <div className="mb-1 flex justify-between text-sm font-bold">
        <span>{label}</span>
        <span className="font-mono" dir="ltr">{mb.toFixed(2)} MB</span>
      </div>
      <div className="h-4 overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${Math.max(2, (mb / maxMB) * 100)}%` }}
        />
      </div>
    </div>
  );

  return (
    <Panel title="🧮 حاسبة حجم الصوت (Bitrate)" badge="لقطات × بايت × قنوات">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 text-sm font-bold text-slate-700">Sample Rate</div>
          <div className="flex flex-wrap gap-2">
            {[8000, 16000, 24000, 44100, 48000].map((r) => (
              <Pill key={r} active={rate === r} onClick={() => setRate(r)}>
                {(r / 1000).toString()} kHz
              </Pill>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-sm font-bold text-slate-700">Bit Depth</div>
          <div className="flex flex-wrap gap-2">
            {[8, 16, 24].map((b) => (
              <Pill key={b} active={bits === b} onClick={() => setBits(b)}>
                {b}-bit
              </Pill>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-sm font-bold text-slate-700">القنوات</div>
          <div className="flex gap-2">
            <Pill active={ch === 1} onClick={() => setCh(1)}>Mono (1)</Pill>
            <Pill active={ch === 2} onClick={() => setCh(2)}>Stereo (2)</Pill>
          </div>
        </div>
        <Slider label="المدة" value={min} min={1} max={60} onChange={setMin} unit="دقيقة" />
      </div>

      <div className="mt-5 rounded-2xl bg-slate-900 p-4 text-center text-white" dir="ltr">
        <div className="font-mono text-sm text-slate-300">
          {rate.toLocaleString("en-US")} × {bits / 8} byte × {ch} ch =
        </div>
        <div className="font-mono text-2xl font-black text-amber-300">
          {bps.toLocaleString("en-US")} bytes/sec{" "}
          <span className="text-base text-slate-400">({kbps.toFixed(0)} kbps)</span>
        </div>
        <div className="mt-1 text-sm text-slate-400">الدقيقة = {((bps * 60) / 1e6).toFixed(2)} MB</div>
      </div>

      <div className="mt-5 space-y-3">
        <Bar label={`WAV / PCM خام · ${min} دقيقة`} mb={totalMB} color="bg-rose-500" />
        <Bar label="MP3 · 128 kbps" mb={mp3MB} color="bg-amber-500" />
        <Bar label="Opus · 32 kbps" mb={opusMB} color="bg-emerald-500" />
      </div>
      <p className="mt-3 text-sm text-slate-600">
        🎯 Opus أصغر بحوالي <b>{(totalMB / opusMB).toFixed(1)}×</b> من الخام. وكمان لاحظ: Stereo بيضاعف الحجم من غير
        فايدة في الـ TTS لأن المتكلم واحد.
      </p>
    </Panel>
  );
}
