import { useEffect, useRef, useState } from "react";
import { Chat, CodeBox } from "../ui";
import { cn } from "../../utils/cn";

const CODE = `BUCKET = "lessons"
EXPIRES = 3600

def presign_upload(task_id):
    key = f"input/{task_id}.pdf"
    url = s3.generate_presigned_url(
        "put_object",
        Params={"Bucket": BUCKET, "Key": key, "ContentType": "application/pdf"},
        ExpiresIn=EXPIRES,
    )
    save_status(task_id, "queued")
    return url

def handle(message):
    task_id = message["task_id"]
    receipt = message["receipt_handle"]
    if output_exists(task_id):
        save_status(task_id, "done")
        sqs.delete_message(QueueUrl=QUEUE, ReceiptHandle=receipt)
        return
    body = s3.get_object(Bucket=BUCKET, Key=f"input/{task_id}.pdf")["Body"].read()
    text = extract_text(body)
    s3.put_object(Bucket=BUCKET, Key=f"output/{task_id}.txt", Body=text.encode("utf-8"))
    save_status(task_id, "done")
    sqs.delete_message(QueueUrl=QUEUE, ReceiptHandle=receipt)
`;

const SEGMENTS = [
  {
    from: 1,
    to: 2,
    title: "الحاوية والمدة",
    qa: [
      { who: "islam" as const, text: "ليه الساعة متسجلة 3600 مش أسبوع كامل؟ الدوكس قالت إن الرابط يقدر يفضل لحد 7 أيام." },
      {
        who: "alaa" as const,
        text: "الـ 7 أيام سقف بيانات IAM user مع Signature Version 4، مش مدة لازم تستخدمها. الطالب بيرفع دلوقتي، فساعة واحدة تكفيه، ولو الرابط اتسرب النافذة بتفضل صغيرة. الكونسول نفسه بيقف عند 12 ساعة. والرابط يخلص عند أول الميعادين: الرقم اللي كاتبه هنا، أو عمر بيانات التوقيع. لو مضيت ببيانات دور مؤقتة، الرابط يموت معاها حتى لو ExpiresIn لسه فيه وقت. الثابت التاني اسم الحاوية. اسم general purpose ما يتغيرش بعد الإنشاء، فبنثبته في الكود وبنبني المفاتيح تحته.",
      },
    ],
  },
  {
    from: 4,
    to: 5,
    title: "مفتاح المهمة",
    qa: [
      { who: "islam" as const, text: "task_id ده رقم عشوائي وخلاص؟ و input/ دي فولدر؟" },
      {
        who: "alaa" as const,
        text: "task_id هو هوية الدرس، زي lesson-1042. كل رفع ليه مفتاح واحد، ومن المفتاح ده بنعرف الناتج والحالة والأحداث المتكررة. input مش مجلد على قرص. في حاوية general purpose المساحة مسطحة، والبادئة نص في أول المفتاح. الكونسول بس هو اللي يرسمها فولدر. لو كتبت نفس المفتاح تاني، أنت بتكتب فوق نفس الكائن. لو غيّرت حالة حرف، ده مفتاح تاني لأن المفتاح حساس لحالة الحروف، وأقصاه 1,024 بايت. عشان كده المفتاح يتبنى في مكان واحد، وما يتقسمش نصه في الرفع ونصه في الـ Worker.",
      },
    ],
  },
  {
    from: 6,
    to: 10,
    title: "الرابط المؤقت",
    qa: [
      { who: "islam" as const, text: "الطالب هيرفع الملف إزاي من غير ما أديله مفاتيح الحساب؟" },
      {
        who: "alaa" as const,
        text: "الـ Backend هو اللي بيمضي، والطالب بياخد رابط. generate_presigned_url هنا على put_object، يعني الرفع اللي الدوكس بتشرحه: HTTP PUT على الرابط، والملف يروح للمفتاح ده بالظبط. الطالب ما يشوفش مفاتيح AWS، والحاوية تفضل مقفولة بـ Block Public Access. متفتحهاش للعامة عشان رابط دائم. الدوكس اللي بنبني عليها المعمل بتشرح PUT، ومش بتشرح presigned POST، فمتخترعش فورم تانية وتفتكرها نفس الحاجة. الرابط ده للرفع بس، ولمدة الساعة اللي فوق. التنزيل بعدين يبقى برابط تاني على مفتاح الناتج.",
      },
    ],
  },
  {
    from: 11,
    to: 12,
    title: "الحالة في القاعدة",
    qa: [
      { who: "islam" as const, text: "أحفظ الـ PDF في قاعدة البيانات مع الحالة؟ أريح." },
      {
        who: "alaa" as const,
        text: "الملف في S3، والحالة في القاعدة. save_status بتكتب queued: المهمة اتعملت والرابط اتسلم، والرفع لسه ممكن ما يكونش خلّص. بعد كده الحالة تعدي على running و done أو failed. القاعدة صغيرة وسريعة للسؤال «الدرس وصل فين؟». الـ PDF نفسه ممكن يبقى كبير، وحدث Lambda غير المتزامن سقفه 1 ميجابايت، فمتبعتش الملف جوه الرسالة. ابعت رقم المهمة، والـ Worker يقرأ الكائن من المفتاح. لو حطيت البايتات في القاعدة، النسخ والـ backup والحدث بتاع S3 كله هيختلط، ومش هتقدر تفرّق المدخلات عن المخرجات.",
      },
    ],
  },
  {
    from: 14,
    to: 16,
    title: "رسالة الطابور",
    qa: [
      { who: "islam" as const, text: "الرسالة دي نسخة من الملف؟ ولا إيه receipt_handle؟" },
      {
        who: "alaa" as const,
        text: "الرسالة بطاقة شغل: رقم المهمة، وإيصال استلام. الطابور بيفصل الرفع عن المعالجة، فالصفحة تقدر ترد للطالب والطابور يستنى الـ Worker. لما عامل يستلم الرسالة، هي تفضل في الطابور وتختفي عن غيره مدة visibility timeout. الافتراضي 30 ثانية، والحد الأقصى 12 ساعة من أول استلام. لو المعالجة أطول من المهلة وما اتطوّلتش، عامل تاني ممكن يستلم نفس الرسالة. receipt_handle هو اللي تمسك بيه لما تمسح الرسالة بعد النجاح. من غيره الرسالة ترجع تظهر، وده مقصود: لو الـ Worker وقع قبل ما يخلّص، الشغل ما يضعش، بس لازم المعالجة تستحمل إنها تشوف نفس المهمة تاني.",
      },
    ],
  },
  {
    from: 17,
    to: 20,
    title: "تجاهل التكرار",
    qa: [
      { who: "islam" as const, text: "لو الناتج موجود، أطلّعه تاني عشان أحدثه؟" },
      {
        who: "alaa" as const,
        text: "لو الناتج موجود، اتأكد إن الحالة done، امسح الرسالة، واخرج. متكتبش ملف تاني. أحداث S3 والطابور العادي بيتسلّموا مرة على الأقل، ونفس الحدث ممكن يوصل أكتر من مرة، والترتيب مش مضمون. طوابير FIFO ليها معالجة مرة واحدة، وS3 ما يبعتش لها مباشرة. من غير مسح الرسالة في الفرع ده، هترجع بعد المهلة والـ Worker هيسأل نفس السؤال للأبد.",
      },
    ],
  },
  {
    from: 21,
    to: 23,
    title: "مدخلات ومخرجات",
    qa: [
      { who: "islam" as const, text: "أكتب النص جنب الـ PDF في نفس البادئة، عشان ألاقيهم مع بعض." },
      {
        who: "alaa" as const,
        text: "اقرأ من input واكتب في output. البادئتين قرار تصميم، مش شكل فولدر. قاعدة الحدث بتسمع بادئة المدخلات. لو الناتج نزل في نفس البادئة، الكتابة دي حدث جديد، والحدث يرجّع المهمة للطابور، والحلقة تكبر. المفتاح الفريد يقدر يوقف ملف ناتج تاني لنفس الدرس، بس الحدث نفسه هيفضل يتولد طول ما الكتابة بتوقع في المكان المتراقب. افصل المسارين من الأول. الاستخراج نفسه مش شغل S3: S3 بيحفظ البايتات، و extract_text شغلك. الناتج كائن جديد بمفتاح output/{task_id}.txt، والحالة لسه ما اتعلمتش done غير لما الكتابة تنجح.",
      },
    ],
  },
  {
    from: 24,
    to: 25,
    title: "امسح بعد النجاح",
    qa: [
      { who: "islam" as const, text: "أمسح الرسالة أول ما أستلمها، عشان محدش ياخدها؟" },
      {
        who: "alaa" as const,
        text: "امسحها بعد ما الناتج يتكتب والحالة تبقى done. الترتيب ده هو شبكة الأمان. لو مسحتها وأنت لسه بتقرأ الـ PDF والعملية وقعت، الرسالة ضاعت والطالب شايف المهمة معلّقة. لو كتبت الناتج ووقعت قبل المسح، الرسالة ترجع بعد المهلة، والسطور اللي فوق تلاقي الناتج موجود وتخرج بهدوء. الحالة done هي اللي الصفحة بتورها: اكتملت. الفشل ليه حالة تانية، ولو الرسالة فشلت أكتر من الحد، الطابور المصدر يحوّلها لـ dead-letter queue في نفس الحساب ونفس المنطقة، عشان تشوفها بدل ما تعيد المحاولة للأبد. وخد بالك إن الشكل ده تعليمي: قبل ما تشغّله على حساب حقيقي، الصلاحيات تبقى على الحاوية والطابور بس، وتراجع مدة الرابط من صفحة الرابط الموقّع.",
      },
    ],
  },
];

export function WorkerWalkthrough() {
  const [active, setActive] = useState(0);
  const seg = SEGMENTS[active];
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const row = box.querySelector<HTMLElement>(`tr[data-line="${seg.from}"]`);
    if (row) box.scrollTo({ top: Math.max(0, row.offsetTop - 40), behavior: "smooth" });
  }, [active, seg.from]);

  const lines = Array.from({ length: seg.to - seg.from + 1 }, (_, i) => seg.from + i);

  return (
    <div className="space-y-4">
      <Chat who="islam">وريني الكود اللي بيطبق كل القواعد دي، عشان أشوف الترتيب بعيني.</Chat>
      <Chat who="alaa">
        ده ملف واحد مبسّط: الأول الرابط اللي الطالب يرفع بيه، وبعدين الـ Worker. دوس على السطر أو على عنوان الحتة. كل حتة فيها سبب، مش ترجمة للكود.
      </Chat>
      <div className="flex flex-wrap gap-2">
        {SEGMENTS.map((item, index) => (
          <button
            key={item.title}
            onClick={() => setActive(index)}
            className={cn(
              "rounded-xl border px-3 py-2 text-right text-sm font-bold",
              index === active ? "border-amber-400 bg-amber-100 text-amber-950" : "border-slate-300 bg-white text-slate-600 hover:border-amber-400",
            )}
          >
            <span className="block font-mono text-[11px] opacity-70" dir="ltr">
              {String(item.from).padStart(2, "0")}–{String(item.to).padStart(2, "0")}
            </span>
            {item.title}
          </button>
        ))}
      </div>
      <CodeBox code={CODE} filename="lesson_worker.py" badge="شكل الشغل" highlightLines={lines} maxH="22rem" scrollRef={ref} onLineClick={(line) => {
        const index = SEGMENTS.findIndex((item) => line >= item.from && line <= item.to);
        if (index >= 0) setActive(index);
      }} />
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/70 p-4">
        <div className="text-sm font-extrabold text-slate-500">
          السطور {String(seg.from).padStart(2, "0")}–{String(seg.to).padStart(2, "0")} · {seg.title}
        </div>
        {seg.qa.map((line) => (
          <Chat key={line.text.slice(0, 24)} who={line.who}>
            {line.text}
          </Chat>
        ))}
        <div className="flex justify-between pt-1">
          <button disabled={active === 0} onClick={() => setActive(active - 1)} className="rounded-lg px-3 py-1 text-sm font-bold text-teal-700 disabled:opacity-30">
            → الحتة اللي فاتت
          </button>
          <button
            disabled={active === SEGMENTS.length - 1}
            onClick={() => setActive(active + 1)}
            className="rounded-lg bg-teal-700 px-4 py-1 text-sm font-bold text-white disabled:opacity-30"
          >
            الحتة الجاية ←
          </button>
        </div>
      </div>
    </div>
  );
}
