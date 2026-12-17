import { useMemo, useState } from "react";
import { STORAGE_CLASS_RULES } from "../../data/official";
import { cn } from "../../utils/cn";
import { LifecycleTimeline } from "./Diagrams";
import { CodeBox, Slider, Terminal } from "../ui";

const SERVICES = [
  { id: "s3", name: "S3", kind: "Object", idea: "عناصر مستقلة بمفاتيح", metaphor: "مخزن طرود", tone: "border-amber-300 bg-amber-50" },
  { id: "ebs", name: "EBS", kind: "Block", idea: "قرص يتعامل معه النظام", metaphor: "هارد ديسك", tone: "border-sky-300 bg-sky-50" },
  { id: "efs", name: "EFS", kind: "File", idea: "ملفات ومجلدات مشتركة", metaphor: "فولدر مشترك", tone: "border-teal-300 bg-teal-50" },
] as const;

type Sid = (typeof SERVICES)[number]["id"] | "access";

const CASES: { id: string; q: string; answer: Sid; why: string }[] = [
  { id: "video", q: "فيديو عايز تحفظه وترجّعه عن طريق API.", answer: "s3", why: "العنصر مستقل، والوصول بالمفتاح عن طريق API." },
  { id: "disk", q: "قرص لنظام تشغيل سيرفر واحد.", answer: "ebs", why: "النظام يركّب القرص كمسار، زي /data." },
  { id: "share", q: "برامج على أجهزة مختلفة محتاجة نفس نظام الملفات.", answer: "efs", why: "EFS نظام ملفات شبكي تقدر أكتر من جهاز توصّله." },
  { id: "photos", q: "١٠ آلاف صورة أسئلة، كل صورة تتنزل لوحدها.", answer: "s3", why: "الصور عناصر مستقلة. الوصول ليها عبر API أنسب من قرص جهاز واحد." },
  { id: "py", q: "برنامج Python على EC2 بيكتب في ملف عادي.", answer: "ebs", why: "الكتابة على مسار القرص المتصل بالسيرفر." },
  { id: "ext", q: "الملف امتداده PDF. الخدمة تتحدد من الامتداد؟", answer: "access", why: "اختيار الخدمة بيتحدد بطريقة الوصول للبيانات." },
];

const OPTIONS: { id: Sid; label: string }[] = [
  { id: "s3", label: "S3" },
  { id: "ebs", label: "EBS" },
  { id: "efs", label: "EFS" },
  { id: "access", label: "طريقة الوصول هي اللي تقرر" },
];

export function StorageTable() {
  const [open, setOpen] = useState<(typeof SERVICES)[number]["id"]>("s3");
  const current = SERVICES.find((s) => s.id === open) ?? SERVICES[0];
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-3 md:grid-cols-3">
        {SERVICES.map((s) => (
          <button
            key={s.id}
            onClick={() => setOpen(s.id)}
            className={cn("rounded-2xl border p-4 text-right", open === s.id ? s.tone : "border-slate-200 hover:border-teal-400")}
          >
            <div className="font-mono text-xs" dir="ltr">
              {s.kind}
            </div>
            <div className="text-2xl font-black text-ink" dir="ltr">
              {s.name}
            </div>
            <div className="mt-1 text-sm">{s.metaphor}</div>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm leading-7">
        <b>{current.metaphor}.</b> {current.idea}.
      </p>
    </div>
  );
}

export function StorageGame() {
  const [picks, setPicks] = useState<Record<string, Sid | undefined>>({});
  const score = CASES.filter((c) => picks[c.id] === c.answer).length;
  const done = CASES.every((c) => picks[c.id]);
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-ink">اختار الخدمة</h3>
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
          {score}/{CASES.length}
        </span>
      </div>
      <div className="space-y-4">
        {CASES.map((c, i) => {
          const picked = picks[c.id];
          return (
            <div key={c.id}>
              <div className="mb-2 font-bold">
                {i + 1}. {c.q}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {OPTIONS.map((o) => {
                  const show = Boolean(picked);
                  const correct = o.id === c.answer;
                  const wrongPick = show && picked === o.id && !correct;
                  return (
                    <button
                      key={o.id}
                      disabled={show}
                      onClick={() => setPicks((prev) => ({ ...prev, [c.id]: o.id }))}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-right text-sm",
                        !show && "hover:border-teal-500",
                        show && correct && "border-emerald-500 bg-emerald-50 font-bold",
                        wrongPick && "border-rose-500 bg-rose-50"
                      )}
                    >
                      <bdi dir="ltr">{o.label}</bdi>
                    </button>
                  );
                })}
              </div>
              {picked && <p className="mt-1 text-sm leading-7 text-slate-600">{c.why}</p>}
            </div>
          );
        })}
      </div>
      {done && (
        <div className="mt-4 rounded-2xl bg-ink p-4 text-center font-black text-amber-300">
          {score === CASES.length ? "الاختيار بقى بطريقة الوصول." : "راجع الأحمر، وبعدين أعد الجولة."}
          <button onClick={() => setPicks({})} className="mr-4 rounded-lg bg-white/10 px-3 py-1 text-sm text-white">
            إعادة
          </button>
        </div>
      )}
    </div>
  );
}

const PY = `with open("/data/result.txt", "w") as f:
    f.write("Hello AWS")
`;

export function S3Studio() {
  const [bucket, setBucket] = useState("lessons");
  const [step, setStep] = useState(0);
  const [access, setAccess] = useState<"blocked" | "public" | "signed">("blocked");
  const name = bucket.trim().toLowerCase().replace(/\s+/g, "-") || "MY-BUCKET";
  const key = "grade1/lesson.pdf";
  const cmds = [
    { title: "رفع", text: `aws s3 cp lesson.pdf s3://${name}/${key}`, say: "السطر بيرفع الملف، والمفتاح كامل جوه اسم الحاوية." },
    { title: "عرض", text: `aws s3 ls s3://${name}/grade1/`, say: "السطر بيعرض العناصر تحت البادئة المحددة." },
    { title: "تنزيل", text: `aws s3 cp s3://${name}/${key} .`, say: "السطر بينزل الملف للمجلد الحالي." },
  ];
  const accessCopy = {
    blocked: "الحاويات الجديدة بتطلع و Block Public Access شغّال. الإعداد بيلغي السياسات اللي تفتح الوصول العام، والكائنات تفضل خاصة إلا بمنح صريح.",
    public: "فتح الحاوية للعامة بيحتاج تقفل Block Public Access وتدي صلاحية صريحة. أي شخص يعرف الرابط يقدر يقرأ.",
    signed: "ببيانات IAM user و SigV4 الرابط يوصل لحد 7 أيام. الكونسول من دقيقة لـ 12 ساعة. الرابط ينتهي عند أول الميعادين: المدة المحددة، أو عمر بيانات التوقيع. الرفع الموثق هو HTTP PUT.",
  }[access];
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <label className="block text-sm font-bold">
            اسم الحاوية
            <input
              value={bucket}
              onChange={(e) => setBucket(e.target.value)}
              className="mt-1 block w-56 rounded-xl border px-3 py-2 font-mono text-sm"
              dir="ltr"
            />
          </label>
          <div className="text-xs text-slate-500">اسم general purpose ما يتغيرش بعد الإنشاء. المعمل بيستبدل MY-BUCKET.</div>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <div className="text-xs font-bold text-slate-500">المفتاح سلسلة واحدة</div>
          <div className="mt-2 font-mono text-lg font-black text-ink" dir="ltr">
            s3://{name}/{key}
          </div>
          <div className="mt-3 flex flex-wrap gap-2" dir="ltr">
            {key.split("/").map((part, i, arr) => (
              <span key={part} className="rounded-lg bg-white px-2 py-1 font-mono text-xs">
                {part}
                {i < arr.length - 1 ? " /" : ""}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-7">
            حاويات general purpose مساحتها مسطحة. المفتاح <bdi dir="ltr">grade1/lesson.pdf</bdi> سلسلة واحدة، والبادئة مش مجلد. الكونسول بيرسم الفولدر من البادئة، وعمل فولدر منه بيكتب كائن 0 بايت آخره <bdi dir="ltr">/</bdi>.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {cmds.map((c, i) => (
            <button
              key={c.title}
              onClick={() => setStep(i)}
              className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", step === i ? "border-ink bg-ink text-white" : "hover:border-teal-500")}
            >
              {c.title}
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-3">
          <Terminal title="aws cli">{`$ ${cmds[step].text}`}</Terminal>
          <p className="text-sm leading-7">{cmds[step].say}</p>
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-extrabold text-ink">مين يقدر ينزّل الملف؟</h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["blocked", "عامة مقفولة"],
              ["signed", "رابط موقّع"],
              ["public", "الحاوية عامة"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setAccess(id)}
              className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", access === id ? "border-ink bg-ink text-white" : "hover:border-teal-500")}
            >
              {label}
            </button>
          ))}
        </div>
        <p className={cn("mt-3 rounded-2xl px-4 py-3 text-sm leading-7", access === "public" ? "bg-rose-50" : "bg-emerald-50")}>{accessCopy}</p>
      </div>
    </div>
  );
}

export function MountStudio() {
  const [mode, setMode] = useState<"ebs" | "efs">("ebs");
  const [wrote, setWrote] = useState(false);
  const [deleteDisk, setDeleteDisk] = useState(false);
  const [server, setServer] = useState<"running" | "stopped" | "gone">("running");
  const shared = mode === "efs" && wrote;
  const diskGone = server === "gone" && deleteDisk;
  const fileOnA = wrote && !diskGone;
  return (
    <div className="space-y-4">
      <CodeBox code={PY} filename="write_result.py" badge="على مسار القرص" highlightLines={wrote ? [1, 2] : []} />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-2">
          {(
            [
              ["ebs", "EBS · قرص سيرفر"],
              ["efs", "EFS · ملفات مشتركة"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setMode(id);
                setWrote(false);
                setServer("running");
              }}
              className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", mode === id ? "border-ink bg-ink text-white" : "hover:border-teal-500")}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {(["A", "B"] as const).map((host) => {
            const visible = host === "A" ? fileOnA : shared && !diskGone;
            return (
              <div key={host} className="rounded-2xl border bg-slate-50 p-4">
                <div className="font-black">EC2 {host}</div>
                <div className="mt-2 font-mono text-sm" dir="ltr">
                  {mode === "ebs" ? "/data/result.txt" : "/shared/result.txt"}
                </div>
                <div className={cn("mt-3 rounded-xl px-3 py-2 text-sm font-bold", visible ? "bg-emerald-100 text-emerald-900" : "bg-white text-slate-500")}>
                  {visible ? "Hello AWS" : "الملف مش ظاهر هنا"}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => setWrote(true)} className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white">
            اكتب من السيرفر A
          </button>
          <button
            onClick={() => {
              setWrote(false);
              setServer("running");
            }}
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            امسح التجربة
          </button>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          {mode === "ebs"
            ? "القرص العادي متوصل بجهاز واحد، فالسيرفر B مش شايفه. Multi-Attach لأقراص io1 و io2 و io2a، لحد 16 instance على Nitro في نفس منطقة التوفر. XFS و EXT4 مش للكتابة المتزامنة من أكتر من سيرفر."
            : "EFS بروتوكول NFSv4، وعملاء كتير يركّبوه في نفس الوقت. الاتساق close-to-open. الأقفال استشارية، والقراءة والكتابة ما بتفحصش التعارض قبل التنفيذ."}
        </p>
      </div>
      {mode === "ebs" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 text-lg font-extrabold text-ink">السيرفر وقف. الملف فين؟</h3>
          <label className="mb-3 flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={deleteDisk} onChange={(e) => setDeleteDisk(e.target.checked)} />
            احذف القرص مع حذف السيرفر
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setServer("stopped")} className="rounded-xl border px-4 py-2 text-sm font-bold">
              أوقف السيرفر
            </button>
            <button onClick={() => setServer("gone")} className="rounded-xl border px-4 py-2 text-sm font-bold">
              احذف السيرفر
            </button>
          </div>
          <p className="mt-3 text-sm leading-7">
            {server === "running" && "السيرفر شغال، والملف على القرص لو كتبته."}
            {server === "stopped" && "الإيقاف ما بيمسحش بيانات القرص، والقرص يفضل متوصل. الملف لسه عليه."}
            {server === "gone" && deleteDisk && "DeleteOnTermination شغّال، فالقرص اتمسح مع الـ instance. قرص الجذر المتوصل عند الإطلاق ده افتراضيه."}
            {server === "gone" && !deleteDisk && "القرص اتحفظ. قرص البيانات المتوصل عند الإطلاق من الكونسول ده افتراضيه، ومن CLI الافتراضي الحذف. القرص المحفوظ يكمل عليه رسوم."}
          </p>
        </div>
      )}
    </div>
  );
}

export function LifecycleStudio() {
  const [age, setAge] = useState(10);
  const [ia, setIa] = useState(30);
  const [glacier, setGlacier] = useState(90);
  const [deep, setDeep] = useState(365);
  const klass = useMemo(() => {
    if (age >= deep) return STORAGE_CLASS_RULES.deep;
    if (age >= glacier) return STORAGE_CLASS_RULES.flexible;
    if (age >= ia) return STORAGE_CLASS_RULES.ia;
    return STORAGE_CLASS_RULES.standard;
  }, [age, ia, glacier, deep]);
  const early = [
    ia < STORAGE_CLASS_RULES.ia.minDays ? "نقل Standard-IA قبل 30 يوم يتحاسب على الـ 30 كاملة." : "",
    glacier < STORAGE_CLASS_RULES.flexible.minDays ? "Flexible Retrieval مدته الدنيا 90 يوم." : "",
    deep < STORAGE_CLASS_RULES.deep.minDays ? "Deep Archive مدته الدنيا 180 يوم." : "",
  ].filter(Boolean);
  const ordered = ia <= glacier && glacier <= deep;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <LifecycleTimeline age={age} ia={ia} glacier={glacier} deep={deep} label={klass.name} ordered={ordered} onAge={setAge} />
      <div className="mb-1 mt-4 text-lg font-extrabold text-ink">قاعدة Lifecycle إنت كاتبها</div>
      <p className="mb-4 text-sm leading-7 text-slate-600">
        أيام النقل قرار القاعدة. الحدود الدنيا تحت من جدول فئات S3: Standard-IA ‏30 يوم، Flexible Retrieval ‏90 يوم، Deep Archive ‏180 يوم. Glacier Instant Retrieval فئة مستقلة: وصول بالمللي ثانية وحد أدنى 90 يوم، ومش محتاجة Restore.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Slider label="عمر الفيديو بالأيام" value={age} min={0} max={400} onChange={setAge} unit="يوم" />
        <Slider label="بعد كام يوم لـ Standard-IA" value={ia} min={1} max={120} onChange={setIa} unit="يوم" />
        <Slider label="بعد كام يوم لـ Flexible Retrieval" value={glacier} min={1} max={200} onChange={setGlacier} unit="يوم" />
        <Slider label="بعد كام يوم لـ Deep Archive" value={deep} min={1} max={400} onChange={setDeep} unit="يوم" />
      </div>
      <div className="mt-4 rounded-2xl bg-ink p-4 text-white">
        <div className="text-xs text-amber-300">الفئة الحالية في المحاكاة</div>
        <div className="text-2xl font-black" dir="ltr">
          {klass.name}
        </div>
        <p className="mt-1 text-sm leading-7 text-slate-300">{klass.note}</p>
      </div>
      {ordered ? (
        <p className="mt-3 text-sm leading-7 text-emerald-800">ترتيب القاعدة ماشي من الوصول المتكرر للأرشيف الأبعد.</p>
      ) : (
        <p className="mt-3 text-sm leading-7 text-amber-800">رتّب المدد تصاعديًا: Standard-IA، ثم Flexible Retrieval، ثم Deep Archive.</p>
      )}
      {early.length > 0 && <p className="mt-2 text-sm leading-7 text-amber-800">{early.join(" ")}</p>}
    </div>
  );
}
