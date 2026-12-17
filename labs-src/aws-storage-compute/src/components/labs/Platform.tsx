import { useState } from "react";
import { cn } from "../../utils/cn";
import { Chat } from "../ui";
import { PlatformDiagram } from "./Diagrams";

const STEPS = [
  { id: "ask", t: "الطالب يطلب رفع PDF", d: "الصفحة تفضل خفيفة. الرفع نفسه مش هيعدي من جوه الـ Backend." },
  { id: "sign", t: "Backend يصدر رابط رفع مؤقت", d: "الصلاحية مؤقتة، والـ Bucket يفضل مقفول عن العامة." },
  { id: "put", t: "الطالب يرفع على S3", d: "الملف يروح لمسار المدخلات، وله مفتاح مهمة فريد." },
  { id: "event", t: "حدث S3", d: "الحدث ممكن يتكرر. المعالجة تبقى قابلة للتكرار من غير نتيجة زيادة." },
  { id: "queue", t: "SQS ثم Worker", d: "الطابور بيفصل الرفع عن المعالجة. لو المهمة قصيرة، Lambda تكفي بدل الطابور." },
  { id: "out", t: "الناتج يرجع للطالب", d: "النص يتخزن في مسار المخرجات، والحالة تتسجل في قاعدة البيانات." },
] as const;

type Phase = "idle" | "queued" | "running" | "done" | "failed";

const STATUS: Record<Phase, string> = {
  idle: "لسه مفيش مهمة",
  queued: "قيد الانتظار",
  running: "قيد التنفيذ",
  done: "اكتملت",
  failed: "فشلت",
};

export function PlatformStudio() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [idempotent, setIdempotent] = useState(true);
  const [outputs, setOutputs] = useState(0);
  const [dupes, setDupes] = useState(0);
  const [inputPrefix, setInputPrefix] = useState("files");
  const [outputPrefix, setOutputPrefix] = useState("files");
  const [heldDuplicate, setHeldDuplicate] = useState(false);
  const norm = (p: string) => p.trim().replace(/^\/+|\/+$/g, "");
  const loop = norm(inputPrefix) !== "" && norm(inputPrefix) === norm(outputPrefix);
  const taskId = "lesson-1042";
  const split = norm(inputPrefix) !== "" && norm(outputPrefix) !== "" && !loop;
  const ignoredDuplicate = heldDuplicate && idempotent && outputs === 1;
  const singleOutput = heldDuplicate && outputs === 1;

  function reset() {
    setStep(0);
    setPhase("idle");
    setOutputs(0);
    setDupes(0);
    setHeldDuplicate(false);
  }

  function advance(next: number) {
    setStep(next);
    if (next <= 2) setPhase("idle");
    if (next === 3 || next === 4) setPhase("queued");
    if (next === 5) {
      setPhase("done");
      setOutputs((count) => (count === 0 ? 1 : count));
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <PlatformDiagram
          step={step}
          phase={phase}
          loop={loop}
          dupes={dupes}
          onPick={(index, nextPhase) => {
            if (nextPhase === "running") {
              setStep(4);
              setPhase("running");
              return;
            }
            if (nextPhase === "done") {
              setStep(5);
              setPhase("done");
              setOutputs((count) => (count === 0 ? 1 : count));
              return;
            }
            advance(index);
          }}
        />
        <p className="mt-3 text-sm leading-7 text-slate-600">{STEPS[step]?.d}</p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-ink">حالة المهمة</h3>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{STATUS[phase]}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-sm font-bold">
            مسار المدخلات
            <input value={inputPrefix} onChange={(e) => setInputPrefix(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 font-mono" dir="ltr" />
          </label>
          <label className="text-sm font-bold">
            مسار المخرجات
            <input value={outputPrefix} onChange={(e) => setOutputPrefix(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 font-mono" dir="ltr" />
          </label>
        </div>
        <div className="mt-3 font-mono text-sm" dir="ltr">
          s3://lessons/{norm(inputPrefix) || "input"}/{taskId}.pdf
          <br />
          s3://lessons/{norm(outputPrefix) || "output"}/{taskId}.txt
        </div>
        <p className={cn("mt-3 rounded-2xl px-4 py-3 text-sm leading-7", loop ? "bg-rose-50" : "bg-emerald-50")}>
          {loop
            ? "المسارين زي بعض. حدث المخرجات ممكن يشغّل المعالجة من جديد، والحلقة تكبر."
            : "المدخلات منفصلة عن المخرجات. نتيجة المعالجة مش هتعيد تشغيل نفس القاعدة."}
        </p>
        <label className="mt-3 flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={idempotent} onChange={(e) => setIdempotent(e.target.checked)} />
          المعالجة بمفتاح المهمة {taskId} تتجاهل التكرار
        </label>
        <div className="mt-3 text-sm leading-7">
          الأحداث المتكررة: {dupes} · ملفات الناتج: {outputs}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => {
              setPhase("running");
              setStep(4);
            }}
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white"
          >
            Worker يشتغل
          </button>
          <button
            onClick={() => {
              setPhase("done");
              setOutputs((n) => (n === 0 ? 1 : n));
              setStep(5);
            }}
            className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-ink"
          >
            خلّص المهمة
          </button>
          <button
            onClick={() => {
              setDupes((n) => n + 1);
              if (outputs < 1) return;
              if (idempotent) setHeldDuplicate(true);
              else {
                setHeldDuplicate(false);
                setOutputs((n) => n + 1);
              }
            }}
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            كرّر حدث S3
          </button>
          <button onClick={() => setPhase("failed")} className="rounded-xl border border-rose-300 px-4 py-2 text-sm font-bold text-rose-700">
            وقّع فشل
          </button>
          <button
            onClick={() => setPhase("queued")}
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            أعد المحاولة من الطابور
          </button>
          <button onClick={reset} className="rounded-xl border px-4 py-2 text-sm font-bold">
            ابدأ من جديد
          </button>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          الملفات في S3. حالة الانتظار والتنفيذ والاكتمال والفشل في قاعدة البيانات. الطابور يدي إعادة المحاولة من غير ما الصفحة تعلق.
        </p>
      </div>
      <DesignProof split={split} ignoredDuplicate={ignoredDuplicate} singleOutput={singleOutput} />
    </div>
  );
}

function DesignProof({ split, ignoredDuplicate, singleOutput }: { split: boolean; ignoredDuplicate: boolean; singleOutput: boolean }) {
  const checks = [
    {
      ok: split,
      title: "مسار المدخلات غير مسار المخرجات",
      wait: "المسارين لسه زي بعض. غيّر المخرجات لحاجة زي output. البادئة نص في المفتاح، وقاعدة الحدث بتسمع النص ده. لو الناتج نزل في نفس البادئة، كل كتابة بتولّد حدث جديد والحلقة تكبر. المفتاح الفريد يوقف ملف زيادة لنفس الدرس، والفصل بين المسارين يوقف الحدث نفسه.",
      done: "المدخلات والمخرجات اتفصلوا. حدث كتابة الناتج مش هيعدي على قاعدة المدخلات. سيبه كده، ومتجمعهمش في بادئة واحدة عشان الكونسول يوريك فولدر واحد.",
    },
    {
      ok: ignoredDuplicate,
      title: "مفتاح lesson-1042 تجاهل التكرار",
      wait: "خلّص المهمة الأول، وسيب علامة تجاهل التكرار شغالة، وبعدين اضغط «كرّر حدث S3». الحدث بيتسلّم مرة على الأقل، ونفس الكائن ممكن يتبعت أكتر من مرة. الـ Worker لازم يلاقي الناتج بنفس المفتاح ويخرج، مش يبدأ استخراج تاني.",
      done: "الحدث اتكرر والمفتاح مسك نفس الدرس. المعالجة شافت الناتج وخرجت. لو شلت العلامة، التكرار الجاي هيزود ملف. سيبها شغالة.",
    },
    {
      ok: singleOutput,
      title: "حدث زيادة ما زوّدش ملفات الناتج",
      wait: "عداد الملفات لسه مش قدام تكرار. بعد ما المهمة تخلص، كرّر الحدث وراقب الرقم. المطلوب ملف ناتج واحد حتى لو الأحداث اتنين. لو الرقم زاد، العلامة اللي فوق كانت مقفولة والمعالجة كتبت نسخة تانية.",
      done: "الأحداث المتكررة موجودة، وملف الناتج واحد. ده معنى idempotent في الطابور العادي وفي إشعارات S3: التسليم مرة على الأقل، والنتيجة ما تتكررش.",
    },
  ];
  const score = checks.filter((item) => item.ok).length;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold text-ink">علاء بيراجع التصميم من الشغل ده</h3>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          {score}/3
        </span>
      </div>
      <Chat who="islam">إزاي أعرف إني صممت المنصة صح؟ أعلّم الخانات بإيدي؟</Chat>
      <div className="mt-3">
        <Chat who="alaa">
          لأ. التلات شروط بيتسجلوا من اللي بتعمله فوق: تفصل المسارين، تخلّص المهمة، وتكرر حدث S3 والمفتاح يمسك التكرار. العلامة اللي تتعلم بإيدك ما بتثبتش إن الـ Worker هيتصرف كده.
        </Chat>
      </div>
      <div className="mt-4 space-y-3">
        {checks.map((item) => (
          <div key={item.title} className={cn("rounded-2xl px-4 py-3 text-sm leading-7", item.ok ? "bg-emerald-50" : "bg-amber-50")}>
            <div className="font-extrabold text-ink">{item.ok ? "اتسجل" : "لسه"} · {item.title}</div>
            <p className="mt-1">{item.ok ? item.done : item.wait}</p>
          </div>
        ))}
      </div>
      {score === 3 && (
        <div className="mt-3">
          <Chat who="alaa">
            التلاتة اتسجلوا. خلّي الملف في S3 والحالة في القاعدة: انتظار، تنفيذ، اكتمال، أو فشل. الحاوية تفضل مقفولة، والرفع والتنزيل بروابط مؤقتة. لو المعالجة وقعت قبل مسح الرسالة، الطابور يرجّعها بعد مهلة الإخفاء، والزرار «أعد المحاولة من الطابور» هو نفس الفكرة. جرّب «وقّع فشل» وبعدين أعِد المحاولة، عشان تشوف الحالة بترجع من غير ما الصفحة تعلق.
          </Chat>
        </div>
      )}
    </div>
  );
}
