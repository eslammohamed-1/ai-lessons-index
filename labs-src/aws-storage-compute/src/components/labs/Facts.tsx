import { BOOK_REFS, DOC_FACTS, DOC_LINKS } from "../../data/official";
import { DOC_VOICE } from "../../data/voice";
import { Chat } from "../ui";

export function FactList({ tag }: { tag: string }) {
  const facts = tag === "all" ? DOC_FACTS : DOC_FACTS.filter((f) => f.tags.includes(tag));
  if (!facts.length) return null;
  return (
    <div className="space-y-3">
      {facts.map((fact) => {
        const voice = DOC_VOICE[fact.id];
        return (
          <div key={fact.id} className="space-y-3">
            <Chat who="islam">{voice?.ask ?? fact.title}</Chat>
            <Chat who="alaa">
              <p>{voice?.say ?? fact.value}</p>
              {fact.url ? (
                <a href={fact.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-teal-800">
                  {fact.source}
                </a>
              ) : (
                <div className="mt-2 text-xs font-bold text-teal-800">{fact.source}</div>
              )}
            </Chat>
          </div>
        );
      })}
    </div>
  );
}

export function OfficialLinks() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {BOOK_REFS.map((ref) => {
        const link = DOC_LINKS.find((d) => d.id === ref.id);
        if (link) {
          return (
            <a key={ref.id} href={link.url} target="_blank" rel="noreferrer" className="block rounded-2xl border bg-white p-4 hover:border-teal-500">
              <div className="font-bold">{link.title}</div>
              <div className="mt-1 break-all font-mono text-xs text-teal-700" dir="ltr">
                {link.url}
              </div>
            </a>
          );
        }
        return (
          <div key={ref.id} className="rounded-2xl border bg-white p-4">
            <div className="font-bold">{ref.title}</div>
            <div className="mt-1 text-xs text-slate-500">مرجع مذكور في الكتاب</div>
          </div>
        );
      })}
      {DOC_LINKS.filter((d) => !BOOK_REFS.some((b) => b.id === d.id)).map((link) => (
        <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="block rounded-2xl border border-sky-200 bg-sky-50 p-4 hover:border-teal-500">
          <div className="text-xs font-bold text-sky-800">إضافة من الدوكيومنتيشن</div>
          <div className="font-bold">{link.title}</div>
          <div className="mt-1 break-all font-mono text-xs text-teal-700" dir="ltr">
            {link.url}
          </div>
        </a>
      ))}
    </div>
  );
}

const CHEAT = [
  "السحابة موارد حوسبة وتخزين وشبكة عند الطلب. السيرفر ينفّذ، والتخزين يحتفظ بالبيانات حتى لو السيرفر وقف.",
  "Compute تنفيذ. Storage احتفاظ. Network نقل بين الأطراف.",
  "S3 عناصر بمفاتيح. EBS قرص لجهاز. EFS ملفات مشتركة. الاختيار بطريقة الوصول.",
  "الشرطة في مفتاح S3 شكل مجلد، والمفتاح نفسه سلسلة واحدة داخل الحاوية.",
  "الحاويات الجديدة بتطلع و Block Public Access شغّال. رابط SigV4 ببيانات IAM user يوصل لحد 7 أيام، والكونسول لحد 12 ساعة.",
  "إيقاف EC2 يسيب قرص EBS متوصل. الحذف يتبع DeleteOnTermination: الجذر عند الإطلاق يتمسح، وقرص البيانات من الكونسول يتحفظ ومن CLI يتمسح. أقفال EFS استشارية.",
  "Standard-IA ‏30 يوم. Glacier Instant Retrieval وصول فوري وحد أدنى 90 يوم. Flexible Retrieval و Deep Archive محتاجين Restore، والحد الأدنى 90 و 180 يوم. Lifecycle تحذف، ومش نسخة احتياطية.",
  "Cluster ثم Node ثم Pod ثم Container. الـ Pod أصغر وحدة Kubernetes قابلة للنشر، وEKS بيجدولها. EC2 سيرفرات افتراضية، وEKS Kubernetes مُدار.",
  "ملفات الحاوية المؤقتة تضيع لو الحاوية وقفت. emptyDir يتشال مع إزالة البود. الـ Deployment يطلع Pods جديدة لو العدد أقل من المطلوب.",
  "Lambda تشغّل الدالة عند الطلب. متعتمدش على ملفات محلية أو ذاكرة بين الطلبات. سقف الدالة العادي 30 دقيقة، والاستدعاء غير المتزامن على Managed Instances يوصل إلى 90 دقيقة.",
  "Lambda اقتصادية غالبًا مع طلبات قليلة ومتقطعة. الحمل المستمر يتقارن بالتكلفة الفعلية.",
  "منصة الملفات: رابط رفع مؤقت، ثم S3، ثم طابور لو المعالجة طويلة، ثم Worker. المهمة لها مفتاح فريد، والمدخلات منفصلة عن المخرجات.",
];

export function CheatSheetModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-3xl bg-white p-6">
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-black">ملخص Storage & Compute</h2>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white">
              اطبع
            </button>
            <button onClick={onClose} className="rounded-xl border px-3 py-1.5 text-xs font-bold">
              اقفل
            </button>
          </div>
        </div>
        <ol className="list-decimal space-y-2 pr-5 text-sm leading-7">
          {CHEAT.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="mt-4 text-xs leading-6 text-slate-500">
          الأمثلة تعليمية. راجع الأسعار والحصص الرسمية قبل إنشاء موارد على حساب AWS.
        </p>
      </div>
    </div>
  );
}
