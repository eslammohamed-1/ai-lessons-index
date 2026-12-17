import { useState } from "react";
import { Chat, Panel } from "../ui";
import { cn } from "../../utils/cn";

const CASES = [
  {
    id: "loop",
    islam: "يا علاء، الطالب رفع PDF واحد. الـ Worker فضل شغّال، والنص بيتكتب تاني وتالت، والصفحة مش بتخلص.",
    options: [
      "الطابور بطيء، فنفس الشغل بيتكرر لحد ما يلحق.",
      "الناتج نزل في نفس بادئة المدخلات، فكل كتابة بعتت حدث جديد.",
      "Block Public Access قافل الرفع، فالطالب بيعيد المحاولة.",
      "الرابط الموقّع خلّص بعد ساعة والرفع اتعمله retry لوحده.",
    ],
    answer: 1,
    href: "#s10",
    where: "منصة الملفات",
    alaa: "قاعدة الحدث كانت بتراقب نفس البادئة اللي الـ Worker بيكتب فيها. افصل input/ عن output/، وخلي الحدث يراقب المدخلات بس. البادئة نص في أول المفتاح، مش فولدر بيفصل لوحده. مفتاح المهمة لسه مهم: لو الحدث اتكرر، الـ Worker يلاقي الناتج ويخرج.",
  },
  {
    id: "pod",
    islam: "حفظت ملف grades.txt جوه الـ Pod عشان المعالجة محتاجاه. الـ Pod وقع، والـ Deployment طلّع واحد جديد، بس الملف اختفى!",
    options: [
      "الـ Deployment بيرجّع ملفات البود القديم مع النسخة الجديدة.",
      "الملف كان على مساحة البود المؤقتة، والنسخة الجديدة بتبدأ من غير الملف ده.",
      "إيقاف السيرفر بيمسح قرص EBS، فحصل كده هنا كمان.",
      "S3 فعّل Versioning لوحده ومشى النسخة على delete marker.",
    ],
    answer: 1,
    href: "#s07",
    where: "الـ Pod",
    alaa: "ملفات الـ Container و emptyDir مؤقتة بتضيع مع سقوط الـ Pod. الـ Deployment بيطلّع نسخة جديدة من القالب، والقالب فيه البرنامج مش grades.txt. اللي لازم يعيش يتحط في S3 أو في Persistent Volume. إيقاف سيرفر EC2 ما بيمسحش قرص EBS، فمتخلطش الاتنين.",
  },
  {
    id: "forty",
    islam: "شغّلت OCR لأربعين دقيقة على دالة Lambda عادية. النداء اتقطع قبل ما النص يخلص، مع إن الكتاب كان كاتب ربع ساعة وأنا فاكرني داخل السقف.",
    options: [
      "الذاكرة كانت أقل من 1,769 ميجابايت، فالمعالج وقف.",
      "سقف الدالة العادي 30 دقيقة. الأربعين تتعداه، ومسار الـ 90 دقيقة مختلف.",
      "الحدث كان أكبر من 6 ميجابايت فاترفض في النص.",
      "صفحة AWS Batch بتقول إن أي حاجة بعد 15 دقيقة تتنقل لها.",
    ],
    answer: 1,
    href: "#s08",
    where: "Lambda",
    alaa: "صفحة الحصص الحالية سقفها 1,800 ثانية، يعني 30 دقيقة، والافتراضي 3 ثوانٍ. الكتاب كان على 900 ثانية والرقم اتحدّث. أربعون دقيقة أطول من السقف العادي، فالدالة العادية هتتقطع حتى لو الكود سليم. على Managed Instances، الاستدعاء غير المتزامن ومصادر الأحداث — ما عدا Amazon MQ و DocumentDB — يوصلوا إلى 5,400 ثانية، يعني 90 دقيقة. الأربعين تدخل هناك، ومش على دالة عادية. الأطول من 90 دقيقة يتحفظ تقدمه عبر استدعاءات، وdurable function غير متزامنة ممكن تمتد لسنة. AWS Batch بتشغّل دفعات كبيرة على ECS و EKS، وصفحتها ما بتربطهاش بسقف Lambda. الذاكرة عند 1,769 بتدي ما يعادل vCPU، وده مش سبب القطع. وجسم الحدث غير المتزامن سقفه 1 ميجابايت، فالملف الكبير أصلاً مكانه S3 مش جوه النداء.",
  },
  {
    id: "dupe",
    islam: "الدرس lesson-1042 طلّع ملفين نص. السجل بيقول إن حدث الرفع اتبعت مرتين ورا بعض، والطابور سلّم الرسالة مرتين.",
    options: [
      "S3 بيضمن تسليم الحدث مرة واحدة بالظبط، يبقى فيه باج عندنا.",
      "التسليم مرة على الأقل. نفس المهمة لازم تتكتب مرة واحدة حتى لو الحدث اتكرر.",
      "الرابط الموقّع اتستخدم مرتين، فالطالب رفع نسختين بعمد.",
      "مهلة إخفاء الرسالة 12 ساعة، فالاتنين اشتغلوا مع بعض قانونًا.",
    ],
    answer: 1,
    href: "#s10",
    where: "الطابور والأحداث",
    alaa: "ده سلوك طبيعي: التسليم مرة على الأقل في إشعارات S3 وفي الطابور العادي. الـ Worker يفحص الناتج بمفتاح الدرس، ولو موجود يتأكد إن الحالة done ويمسح الرسالة ويخرج. طوابير FIFO ليها معالجة مرة واحدة، وS3 ما يبعتش لها مباشرة.",
  },
  {
    id: "cors",
    islam: "الـ Backend عمل Presigned URL سليم، بس أول ما المتصفح حاول يرفع الـ PDF بـ PUT، ضرب CORS Error أو 403 Forbidden!",
    options: [
      "الـ Bucket مش Public فالمتصفح مش شايفها.",
      "الـ Bucket ناقصها CORS يسمح بـ PUT من موقعك، أو الـ Content-Type اتغير عن اللي اتوقّع في الرابط.",
      "طابور SQS واقف.",
      "الـ Worker بطيء.",
    ],
    answer: 1,
    href: "#s04",
    where: "S3",
    alaa: "الرابط الموقّع مش محتاج Bucket مفتوحة. المتصفح بيطلب إذن CORS من S3 عشان يعمل PUT من دومين تاني. ولو وقّعت الرابط بـ Content-Type: application/pdf، المتصفح يبعت نفس الهيدر بالظبط.",
  },
  {
    id: "visibility",
    islam: "المعالجة بتاخد دقيقتين، بس شايف في الـ Logs إن فيه Worker تاني بيسحب نفس الرسالة وبيبدأ يعالجها بعد 30 ثانية من الأول!",
    options: [
      "الـ Visibility Timeout الافتراضي 30 ثانية أقصر من زمن المعالجة، فالرسالة ظهرت تاني قبل ما الأول يخلّص.",
      "الـ DLQ بترجّع الرسالة كل 30 ثانية.",
      "S3 بيبعت الحدث كل 30 ثانية لحد ما نرد عليه.",
      "الـ Worker مسح الرسالة بدري.",
    ],
    answer: 0,
    href: "#s10",
    where: "الطابور",
    alaa: "زوّد الـ Visibility Timeout يكون أكبر من أقصى زمن للمعالجة، أو مدّه وقت التشغيل بـ ChangeMessageVisibility. والكود يفضل Idempotent كحماية إضافية.",
  },
  {
    id: "bill",
    islam: "مسحت كل سيرفرات الـ EC2 اللي كنت بجرب عليها، بس الـ Billing Alarm بعتلي إن لسه فيه صرف شغال!",
    options: [
      "الـ Billing Alarm نفسه غالي.",
      "أقراص EBS فضلت موجودة بعد حذف السيرفر، أو فيه Provisioned Concurrency شغالة، أو نسخ Versioning قديمة بتتراكم في S3.",
      "Lambda بتحسب رسوم حتى لو مفيش طلبات.",
      "الـ IAM User ليه اشتراك شهري.",
    ],
    answer: 1,
    href: "#s00",
    where: "تجهيز الحساب",
    alaa: "افتح الفاتورة وشوف الخدمة اللي بتسحب. أشهر ثلاث مقالب: أقراص EBS متسابة لوحدها، أو Provisioned Concurrency منسية شغالة، أو نسخ Versioning قديمة من غير قاعدة Lifecycle تمسحها.",
  },
] as const;

export function IncidentLab() {
  const [picked, setPicked] = useState<(number | null)[]>(() => CASES.map(() => null));
  const solved = picked.filter((choice, index) => choice === CASES[index].answer).length;
  return (
    <Panel title="شخّص العطل" badge={`${solved}/${CASES.length}`}>
      <Chat who="alaa">
        سبعة أعطال من نفس منصة الدروس. اقرأ اللي إسلام شايفه، واختار السبب. بعد الإجابة هقولك إيه اللي حصل، وإيه اللي نعدّله.
      </Chat>
      <div className="mt-4 space-y-6">
        {CASES.map((item, index) => {
          const choice = picked[index];
          const show = choice !== null;
          return (
            <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
              <Chat who="islam">{item.islam}</Chat>
              <div className="mt-3 grid gap-2">
                {item.options.map((option, optionIndex) => {
                  const selected = choice === optionIndex;
                  const correct = optionIndex === item.answer;
                  return (
                    <button
                      key={option}
                      disabled={show}
                      onClick={() => setPicked(picked.map((value, place) => (place === index ? optionIndex : value)))}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-right text-sm leading-7",
                        !show && "hover:border-teal-500",
                        show && correct && "border-emerald-500 bg-emerald-50 font-bold",
                        show && selected && !correct && "border-rose-500 bg-rose-50",
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {show && (
                <div className="mt-3 space-y-3">
                  <Chat who="alaa">{item.alaa}</Chat>
                  <a href={item.href} className="inline-block text-sm font-bold text-teal-700">
                    افتح قسم {item.where}
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
