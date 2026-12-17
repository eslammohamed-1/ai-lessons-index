import { useState } from "react";
import { formatDuration, LAMBDA_LIMITS } from "../../data/official";
import { cn } from "../../utils/cn";
import { LambdaRuler } from "./Diagrams";
import { CodeBox, Slider } from "../ui";

const LAYERS = [
  { id: "cluster", t: "Cluster", d: "مجموعة الأجهزة اللي Kubernetes بيديرها." },
  { id: "node", t: "Node", d: "جهاز داخل المجموعة. في AWS ممكن يكون EC2." },
  { id: "pod", t: "Pod", d: "أصغر وحدة قابلة للنشر في Kubernetes. EKS بيجدولها على الـ Node." },
  { id: "container", t: "Container", d: "بيئة معزولة جواها البرنامج. البود ممكن يضم أكتر من حاوية." },
] as const;

const HANDLER = `def lambda_handler(event, context):
    name = event.get("name", "Student")
    return {"message": f"Hello {name}"}
`;

export function PodStudio() {
  const [layer, setLayer] = useState<(typeof LAYERS)[number]["id"]>("pod");
  const [where, setWhere] = useState<"pod" | "s3">("pod");
  const [alive, setAlive] = useState(true);
  const [replicas, setReplicas] = useState(3);
  const [tempLost, setTempLost] = useState(false);
  const current = LAYERS.find((l) => l.id === layer) ?? LAYERS[2];
  const fileLeft = where === "s3" || (alive && !tempLost);
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {LAYERS.map((l, i) => (
            <div key={l.id} className="flex items-center gap-2">
              <button
                onClick={() => setLayer(l.id)}
                className={cn("rounded-2xl border px-4 py-3 text-right", layer === l.id ? "border-violet-400 bg-violet-50" : "border-slate-200 hover:border-teal-400")}
              >
                <div className="font-mono text-xs" dir="ltr">
                  {l.t}
                </div>
              </button>
              {i < LAYERS.length - 1 && <span className="text-slate-400">←</span>}
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-7">{current.d}</p>
        <p className="mt-2 text-sm leading-7 text-slate-600">EC2 سيرفرات افتراضية. EKS خدمة Kubernetes مُدارة، وفي النسخة القياسية AWS بتدير الـ control plane. الـ Pod كائن Kubernetes، وEKS بيجدولها على الـ Nodes.</p>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-ink">٣ نسخ Backend</h3>
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">النسخ المطلوبة: 3 · الشغالة: {replicas}</span>
        </div>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((n) => (
            <div key={n} className={cn("rounded-2xl border px-3 py-4 text-center text-sm font-bold", n < replicas ? "border-emerald-300 bg-emerald-50" : "border-rose-200 bg-rose-50")}>
              Pod {n + 1}
              <div className="mt-1 text-xs">{n < replicas ? "شغال" : "واقع"}</div>
            </div>
          ))}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            onClick={() => setWhere("pod")}
            className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", where === "pod" ? "border-ink bg-ink text-white" : "")}
          >
            الملف في مساحة البود
          </button>
          <button
            onClick={() => setWhere("s3")}
            className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", where === "s3" ? "border-ink bg-ink text-white" : "")}
          >
            الملف في S3
          </button>
        </div>
        <div className={cn("mb-4 rounded-2xl px-4 py-3 text-sm font-bold", fileLeft ? "bg-emerald-50" : "bg-rose-50")}>
          grades.txt {fileLeft ? "لسه موجود" : "ضاع مع مساحة البود المؤقتة"}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setAlive(false);
              setReplicas(2);
              if (where === "pod") setTempLost(true);
            }}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white"
          >
            أوقع Pod
          </button>
          <button
            onClick={() => {
              setAlive(true);
              setReplicas(3);
            }}
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white"
          >
            الـ Deployment يعوّض
          </button>
          <button
            onClick={() => setTempLost(false)}
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            اكتب الملف من جديد
          </button>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          لو العدد أقل من المطلوب، الـ Deployment يطلع Pods جديدة. ملفات الحاوية المؤقتة تضيع لو الحاوية وقفت، ومجلد emptyDir يتشال مع إزالة البود.
        </p>
      </div>
    </div>
  );
}

export function LambdaStudio() {
  const [name, setName] = useState("Eslam");
  const [warm, setWarm] = useState(false);
  const [booting, setBooting] = useState(false);
  const [ran, setRan] = useState(false);
  const [seconds, setSeconds] = useState(2);
  const max = LAMBDA_LIMITS.timeoutMaxSeconds;
  const managedMax = LAMBDA_LIMITS.managedAsyncMaxSeconds ?? max;
  const missing = name.trim() === "";
  const shown = missing ? "Student" : name.trim();
  const event = missing ? "{}" : JSON.stringify({ name: name.trim() });
  const overStandard = seconds > max;
  const overManaged = seconds > managedMax;
  return (
    <div className="space-y-4">
      <CodeBox code={HANDLER} filename="lambda_function.py" badge="handler" highlightLines={ran ? [2, 3] : [1]} />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-bold">
            name في الحدث
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 font-mono" dir="ltr" />
          </label>
          <div>
            <div className="mb-2 text-sm font-bold">بيئة التنفيذ</div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setWarm(false);
                  setRan(false);
                  setBooting(false);
                }}
                className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", !warm ? "border-ink bg-ink text-white" : "")}
              >
                Cold Start
              </button>
              <button
                onClick={() => {
                  setWarm(true);
                  setBooting(false);
                }}
                className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", warm ? "border-ink bg-ink text-white" : "")}
              >
                بيئة دافئة
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <LambdaRuler seconds={seconds} onPick={setSeconds} />
          <Slider label="مدة المهمة" value={seconds} min={1} max={managedMax} step={1} onChange={setSeconds} unit="ثانية" />
          <p className="mt-1 text-xs text-slate-500">
            سقف الدالة العادي: {formatDuration(max)}. على Managed Instances الاستدعاء غير المتزامن يوصل إلى {formatDuration(managedMax)}. المصدر:{" "}
            {LAMBDA_LIMITS.timeoutUrl ? (
              <a className="font-bold text-teal-700" href={LAMBDA_LIMITS.timeoutUrl} target="_blank" rel="noreferrer">
                {LAMBDA_LIMITS.timeoutSource}
              </a>
            ) : (
              LAMBDA_LIMITS.timeoutSource
            )}
            .
          </p>
        </div>
        {LAMBDA_LIMITS.memoryMinMb && LAMBDA_LIMITS.memoryMaxMb && (
          <p className="mt-3 text-sm leading-7">
            الذاكرة من {LAMBDA_LIMITS.memoryMinMb.toLocaleString("en-US")} إلى {LAMBDA_LIMITS.memoryMaxMb.toLocaleString("en-US")} ميجابايت. عند 1,769 ميجابايت يبقى في الدالة ما يعادل vCPU واحد.
            {LAMBDA_LIMITS.ephemeralMinMb && LAMBDA_LIMITS.ephemeralMaxMb
              ? ` مساحة /tmp تتظبط من ${LAMBDA_LIMITS.ephemeralMinMb.toLocaleString("en-US")} إلى ${LAMBDA_LIMITS.ephemeralMaxMb.toLocaleString("en-US")} ميجابايت.`
              : ""}
          </p>
        )}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <pre className="code-ltr overflow-auto rounded-2xl bg-[#0d1424] p-4 text-sm text-emerald-300" dir="ltr">
            {event}
          </pre>
          <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-7">
            {overManaged && <p className="font-bold text-rose-700">المدة أطول من سقف الاستدعاء غير المتزامن على Managed Instances. المعالجة الأطول تتحفظ كـ checkpoint عبر استدعاءات، وdurable function غير متزامنة ممكن تمتد لسنة.</p>}
            {overStandard && !overManaged && <p className="font-bold text-rose-700">أطول من سقف الدالة العادي (30 دقيقة). على Managed Instances، الاستدعاء غير المتزامن أو من مصدر أحداث — ما عدا Amazon MQ و DocumentDB — يوصل إلى 90 دقيقة.</p>}
            {!overStandard && !warm && !booting && !ran && <p>النداء البارد بينزّل الكود ويجهّز البيئة. الدوكس بتسميه cold start.</p>}
            {!overStandard && !warm && booting && !ran && <p>البيئة بتتجهز. أول تنفيذ بياخد التهيئة دي.</p>}
            {!overStandard && ran && (
              <p>
                النتيجة: <bdi dir="ltr">{`{"message": "Hello ${shown}"}`}</bdi>
              </p>
            )}
            {warm && !overStandard && <p>الطلب على بيئة جاهزة غالبًا أسرع. ده warm start. متعتمدش على ملفات /tmp أو الذاكرة بين الطلبات، حتى لو الكاش فضل موجود طول ما البيئة متجمدة.</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {!warm && (
            <button onClick={() => setBooting(true)} className="rounded-xl border px-4 py-2 text-sm font-bold">
              جهّز البيئة
            </button>
          )}
          <button
            disabled={overStandard || (!warm && !booting)}
            onClick={() => setRan(true)}
            className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-ink disabled:opacity-40"
          >
            نفّذ
          </button>
          <button
            onClick={() => {
              setSeconds(2400);
              setRan(false);
            }}
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            جرّب ٤٠ دقيقة
          </button>
        </div>
      </div>
    </div>
  );
}

export function RuntimePicker() {
  const [minutes, setMinutes] = useState(2);
  const [steady, setSteady] = useState(false);
  const maxMinutes = LAMBDA_LIMITS.timeoutMaxSeconds / 60;
  const managedMinutes = (LAMBDA_LIMITS.managedAsyncMaxSeconds ?? LAMBDA_LIMITS.timeoutMaxSeconds) / 60;
  let title = "Lambda";
  let why = "المهمة أقصر من سقف الدالة العادي، والطلبات متقطعة. قارن التكلفة الفعلية قبل ما تعتمد الاختيار.";
  if (minutes > managedMinutes) {
    title = "Durable function أو تقسيم المهمة";
    why = "المدة أطول من 90 دقيقة، وسقف الاستدعاء غير المتزامن على Managed Instances بيقف هناك. durable function بتحفظ التقدم عبر استدعاءات، وغير المتزامن منها ممكن يمتد لسنة.";
  } else if (minutes > maxMinutes) {
    title = "أطول من سقف الدالة العادي";
    why = "سقف التنفيذ العادي 30 دقيقة. على Managed Instances الاستدعاء غير المتزامن، أو من مصدر أحداث ما عدا Amazon MQ و DocumentDB، يوصل إلى 90 دقيقة. AWS Batch لأحمال الدفعات الكبيرة، وصفحتها ما بتربطهاش بسقف Lambda.";
  } else if (steady) {
    title = "قارن Pod و Lambda على الحمل الفعلي";
    why = "الحمل المستمر بيتسعّر بالموارد والبنية في الـ Pod، وبالطلبات والمدة في Lambda. Provisioned Concurrency ليها تكلفة حتى في فترات السكون.";
  }
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <Slider label="مدة المهمة" value={minutes} min={1} max={120} onChange={setMinutes} unit="دقيقة" />
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setSteady(false)} className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", !steady ? "border-ink bg-ink text-white" : "")}>
          طلبات قليلة ومتقطعة
        </button>
        <button onClick={() => setSteady(true)} className={cn("rounded-full border px-4 py-1.5 text-sm font-bold", steady ? "border-ink bg-ink text-white" : "")}>
          حمل مستمر
        </button>
      </div>
      <div className="mt-4 rounded-2xl bg-ink p-4 text-white">
        <div className="text-xs text-amber-300">اختيار المعمل</div>
        <div className="text-2xl font-black">{title}</div>
        <p className="mt-2 text-sm leading-7 text-slate-300">{why}</p>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-ink">
              <th className="p-3">المعيار</th>
              <th className="p-3">Pod</th>
              <th className="p-3">Lambda</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="p-3 font-bold">التشغيل</td>
              <td className="p-3">حسب دورة حياة التطبيق</td>
              <td className="p-3">استدعاءات عند الطلب</td>
            </tr>
            <tr>
              <td className="p-3 font-bold">المدة</td>
              <td className="p-3">ممكن يستمر طويلًا</td>
              <td className="p-3">حتى {formatDuration(LAMBDA_LIMITS.timeoutMaxSeconds)}</td>
            </tr>
            <tr>
              <td className="p-3 font-bold">التوسع</td>
              <td className="p-3">تضبط آلياته</td>
              <td className="p-3">تلقائي ضمن الحصص</td>
            </tr>
            <tr>
              <td className="p-3 font-bold">التكلفة</td>
              <td className="p-3">الموارد والبنية</td>
              <td className="p-3">الطلبات ومدة التنفيذ عادة</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
