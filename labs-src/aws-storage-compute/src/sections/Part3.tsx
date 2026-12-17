import { useEffect, useState } from "react";
import { RuntimePicker } from "../components/labs/Compute";
import { FactList, OfficialLinks } from "../components/labs/Facts";
import { IncidentLab } from "../components/labs/Incidents";
import { PlatformStudio } from "../components/labs/Platform";
import { WorkerWalkthrough } from "../components/labs/Walkthrough";
import { Callout, Chat, Panel, Section } from "../components/ui";
import { cn } from "../utils/cn";

export function S09() {
  return (
    <Section id="s09" num="09" title="Pod ولا Lambda؟">
      <Chat who="islam">يعني Lambda أرخص دايماً؟ واختار إيه لو عندي ملف PDF ممسوح ضوئياً محتاج OCR بياخد 40 دقيقة؟</Chat>
      <Chat who="alaa">
        الرخص بيتحدد بنمط الاستخدام. الحمل المتقطع والقليل يبقى Lambda أوفر، والحمل العالي المستمر يتقارن بتكلفته. الدالة العادية سقفها 30 دقيقة، فالـ 40 دقيقة تتعداه. مسار الـ 90 دقيقة على Managed Instances مختلف. الحل العملي في المعمل: Worker جوه Container على ECS Fargate أو Pod على EKS، بيسحب من SQS. AWS Batch لآلاف المهام الضخمة، ومش مكتوب في صفحتها إنها بديل سقف Lambda.
      </Chat>
      <RuntimePicker />
      <FactList tag="batch" />
    </Section>
  );
}

export function S10() {
  return (
    <Section id="s10" num="10" title="مشروعنا: منصة ملفات تعليمية">
      <Chat who="islam">يلا نجمّع كل ده! الطالب هيرفع PDF ويتحول لنص من غير ما الصفحة تعلق. المعمارية هتمشي إزاي؟</Chat>
      <Chat who="alaa">
        الـ Backend يسجّل المهمة بحالة انتظار ويصدر رابط رفع مؤقت. الطالب يرفع الـ PDF على S3 في input. الحدث يروح لطابور SQS، والـ Worker يقرأ الملف، يكتب النص في output، ويحدّث الحالة لـ اكتملت أو فشلت. افصل المسارين من الأول عشان كتابة الناتج ما تولّدش حدث جديد.
      </Chat>
      <PlatformStudio />
      <WorkerWalkthrough />
      <FactList tag="sqs" />
    </Section>
  );
}

const QUIZ = [
  {
    q: "عندك ١٠ آلاف صورة أسئلة. تختار S3 ولا EBS؟",
    opts: ["EBS لأن الصور ملفات", "S3 لأن الوصول لعناصر مستقلة عبر API", "EFS لأن الامتداد صورة", "Lambda لأنها تخزين"],
    a: 1,
    e: "الصور عناصر مستقلة، والوصول ليها عبر API.",
  },
  {
    q: "ثلاثة سيرفرات محتاجين نفس نظام الملفات.",
    opts: ["EBS على سيرفر واحد", "EFS", "فتح Bucket للعامة", "قرص مؤقت جوه Pod"],
    a: 1,
    e: "EFS نظام ملفات مشترك. الكتابة المتزامنة لسه محتاجة تنظيم من التطبيق.",
  },
  {
    q: "تصغير صورة بياخد ثانيتين وبيحصل بعد الرفع.",
    opts: ["Pod شغال طول اليوم", "Lambda", "Glacier Deep Archive", "Multi-Attach"],
    a: 1,
    e: "المهمة قصيرة ومتقطعة. Lambda مناسبة، والتكلفة الفعلية لسه بتتراجع.",
  },
  {
    q: "عملية OCR بتاخد ٤٠ دقيقة. تنفع على دالة Lambda عادية؟",
    opts: ["تنفع، السقف 15 دقيقة", "لأ، سقف الدالة العادي 30 دقيقة", "تنفع لو الملف PDF", "تنفع لو الـ Bucket عام"],
    a: 1,
    e: "سقف الدالة العادي 1,800 ثانية. 40 دقيقة تتعداه. استدعاء Managed Instances غير المتزامن يوصل إلى 90 دقيقة، وده مسار مختلف.",
  },
  {
    q: "Pod اتمسح وكان حافظ ملفات مهمة في مساحة مؤقتة.",
    opts: ["Deployment يرجع نفس الملفات", "البيانات المؤقتة ممكن تضيع", "EBS بيتحذف تلقائيًا", "S3 بيوقف الإصدار"],
    a: 1,
    e: "استخدم تخزينًا دائمًا للملفات المهمة. النسخة البديلة بتعوّض البود، مش ملفه المؤقت.",
  },
  {
    q: "ليه الطالب ينزّل ملف من غير ما الـ Bucket يبقى عام؟",
    opts: ["لأن الامتداد PDF", "الرابط الموقّع يدي وصولًا مؤقتًا", "لأن EFS عام افتراضيًا", "لأن Lifecycle بيفتح الملفات"],
    a: 1,
    e: "الرابط الموقّع يفتح الملف لصاحبه لمدة مؤقتة، والحاوية تفضل مقفولة عن العامة.",
  },
  {
    q: "السيرفر وقف. فين تفضل الملفات لو التخزين مستقل؟",
    opts: ["تضيع مع المعالج", "تفضل في خدمة التخزين", "تتنقل تلقائيًا لـ Glacier", "تتكتب في ذاكرة Lambda"],
    a: 1,
    e: "التخزين بيحتفظ بالبيانات حتى لو السيرفر وقف.",
  },
  {
    q: "الشرطة في grade1/lesson.pdf معناها إيه في S3 العام؟",
    opts: ["مجلد حقيقي على قرص", "شكل بادئة جوه مفتاح واحد", "حاوية جديدة", "نسخة EBS"],
    a: 1,
    e: "المفتاح سلسلة واحدة. الشرطة بتدي شكل المجلدات.",
  },
];

const QUIZ_KEY = "aws-guide-quiz-v1";

export function S11() {
  const [ans, setAns] = useState<(number | null)[]>(() => {
    try {
      const saved = localStorage.getItem(QUIZ_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as (number | null)[];
        if (Array.isArray(parsed) && parsed.length === QUIZ.length) return parsed;
      }
    } catch {
      /* ignore */
    }
    return QUIZ.map(() => null);
  });
  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_KEY, JSON.stringify(ans));
    } catch {
      /* ignore */
    }
  }, [ans]);
  const score = ans.filter((a, i) => a === QUIZ[i].a).length;
  const done = ans.every((a) => a !== null);
  return (
    <Section id="s11" num="11" title="اختبر نفسك">
      <Chat who="alaa">شخّص الأعطال الأول. بعد كده جاوب من المسار، واقرأ السبب. تمرين التصميم اتسجل فوق من شغل المنصة نفسها.</Chat>
      <IncidentLab />
      <Panel title="الأسئلة" badge={`${score}/${QUIZ.length}`}>
        <div className="space-y-5">
          {QUIZ.map((q, i) => (
            <div key={q.q}>
              <div className="mb-2 font-bold">
                {i + 1}. {q.q}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.opts.map((o, k) => {
                  const show = ans[i] !== null;
                  return (
                    <button
                      key={o}
                      disabled={show}
                      onClick={() => setAns(ans.map((x, j) => (j === i ? k : x)))}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-right text-sm",
                        !show && "hover:border-teal-500",
                        show && k === q.a && "border-emerald-500 bg-emerald-50 font-bold",
                        show && ans[i] === k && k !== q.a && "border-rose-500 bg-rose-50"
                      )}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              {ans[i] !== null && <p className="mt-1 text-sm leading-7 text-slate-600">{q.e}</p>}
            </div>
          ))}
        </div>
        {done && (
          <div className="mt-5 rounded-2xl bg-ink p-4 text-center font-black text-amber-300">
            {score === QUIZ.length ? "الإجابات متماسكة مع مسار الكتاب." : score >= 6 ? "راجع الأحمر في الأقسام اللي قبل." : "ارجع لاختيار التخزين ومسار المنصة."}
            <button onClick={() => setAns(QUIZ.map(() => null))} className="mr-4 rounded-lg bg-white/10 px-3 py-1 text-sm text-white">
              إعادة
            </button>
          </div>
        )}
      </Panel>
    </Section>
  );
}

const GLOSSARY = [
  ["Cloud", "موارد حوسبة وتخزين وشبكة عند الطلب، من غير ما تشتري الجهاز وتحطه في المكتب."],
  ["Compute", "تنفيذ العمليات بالمعالج والذاكرة."],
  ["Storage", "الاحتفاظ بالبيانات، مستقل عن حياة السيرفر."],
  ["Network", "نقل البيانات بين الأطراف."],
  ["S3 / Object", "عناصر مستقلة جوه Bucket، كل واحد له Key."],
  ["Bucket", "حاوية بيانات S3. اسمها فريد."],
  ["Key", "عنوان العنصر جوه الحاوية. في general purpose البادئة مش مجلد، والمفتاح حساس لحالة الحروف وأقصاه 1,024 بايت."],
  ["EBS / Block", "قرص يركّبه نظام EC2، غالبًا لجهاز واحد."],
  ["EFS / File", "نظام ملفات NFSv4. أقفاله استشارية، والاتساق close-to-open."],
  ["Lifecycle", "قواعد تنقل العناصر أو تحذفها حسب عمرها."],
  ["Versioning", "الاحتفاظ بنسخ الكائن. جزء من النسخ الاحتياطي، مش الأرشفة وحدها."],
  ["EC2", "أجهزة افتراضية. السيرفر اللي بينفّذ."],
  ["EKS", "Kubernetes مُدار على AWS."],
  ["Pod", "أصغر وحدة قابلة للنشر في Kubernetes. مجموعة حاويات بشبكة وتخزين مشتركين، وEKS بيجدولها."],
  ["Deployment", "يحافظ على عدد نسخ البود المطلوب."],
  ["Lambda", "تشغيل دالة عند طلب أو حدث. إنت تحدد الكود والذاكرة والصلاحيات."],
  ["Cold start", "تهيئة بيئة تنفيذ جديدة قبل النداء."],
  ["SQS", "طابور يفصل الرفع عن المعالجة، ويسمح بإعادة المحاولة."],
  ["Presigned URL", "رابط مؤقت وموقّع للرفع أو التنزيل، من غير فتح الحاوية ومن غير ما الطالب يشوف مفاتيح."],
  ["CORS", "إذن المتصفح يكلّم S3 مباشرة من موقعك. لازم يسمح بـ PUT وبنفس الـ Content-Type اللي في الرابط."],
  ["IAM", "مين يعمل إيه: User للشخص، Role تصريح مؤقت للكود، Policy ورقة الصلاحيات."],
  ["Region / AZ", "منطقة جغرافية، وجواها مراكز بيانات منفصلة. لو واحد وقع، التاني يفضل شغال."],
  ["Idempotent", "نفس المهمة لو وصلت مرتين، النتيجة ما تتكررش."],
  ["Visibility Timeout", "مدة إخفاء رسالة SQS أثناء المعالجة. الافتراضي 30 ثانية، والأقصى 12 ساعة."],
  ["DLQ", "طابور للرسائل اللي فشلت بعد عدد محاولات، في نفس الحساب ونفس المنطقة."],
];

const STUDY = [
  ["الحساب والأمان", "#s00"],
  ["S3", "#s04"],
  ["IAM", "#s04"],
  ["EC2 و EBS", "#s05"],
  ["Containers و Pods", "#s07"],
  ["Lambda", "#s08"],
  ["SQS وتصميم التطبيق", "#s10"],
];

export function S12() {
  const [query, setQuery] = useState("");
  const filtered = GLOSSARY.filter(([term, ar]) => term.toLowerCase().includes(query.toLowerCase()) || ar.includes(query));
  return (
    <Section id="s12" num="12" title="القاموس وخريطة المذاكرة">
      <Panel title="ترتيب المذاكرة">
        <div className="flex flex-wrap gap-2">
          {STUDY.map(([label, href], i) => (
            <a key={label} href={href} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold">
              {i + 1}. {label}
            </a>
          ))}
        </div>
      </Panel>
      <Panel title="القاموس">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث: Bucket أو Pod أو Lambda"
          className="mb-3 w-full rounded-xl border px-3 py-2 text-sm"
        />
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map(([term, ar]) => (
            <div key={term} className="rounded-2xl border p-3 text-sm leading-7">
              <div className="font-mono font-black text-teal-800" dir="ltr">
                {term}
              </div>
              {ar}
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="مراجع المتابعة">
        <OfficialLinks />
      </Panel>
      <Callout tone="info" title="حد المعمل">
        الأمثلة تعليمية، ومش متشغلة على حساب AWS فعلي. راجع الأسعار والحصص الرسمية قبل إنشاء الموارد.
      </Callout>
    </Section>
  );
}
