import { useState } from "react";
import { cn } from "../../utils/cn";

const PARTS = [
  {
    id: "compute",
    title: "Compute",
    ar: "تنفيذ",
    step: "تحويل PDF لنص",
    detail: "السيرفر بيستخدم المعالج والذاكرة عشان يشتغل على الملف.",
    tone: "bg-orange-50 border-orange-200 text-orange-900",
  },
  {
    id: "storage",
    title: "Storage",
    ar: "احتفاظ",
    step: "حفظ الناتج",
    detail: "الملف يفضل موجود في خدمة تخزين حتى لو السيرفر وقف.",
    tone: "bg-amber-50 border-amber-200 text-amber-950",
  },
  {
    id: "network",
    title: "Network",
    ar: "نقل",
    step: "إرسال الناتج للطالب",
    detail: "البيانات بتتنقل من مكان التنفيذ لمكان التسليم.",
    tone: "bg-sky-50 border-sky-200 text-sky-950",
  },
] as const;

export function CloudClassifier() {
  const [active, setActive] = useState<(typeof PARTS)[number]["id"]>("compute");
  const current = PARTS.find((p) => p.id === active) ?? PARTS[0];
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold text-ink">حوّل PDF قدام الطالب</h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">دوس على الخطوة</span>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-500">
        <span className="rounded-xl bg-slate-100 px-3 py-2 text-ink">المستخدم</span>
        <span aria-hidden="true">←</span>
        <span className="rounded-xl bg-orange-100 px-3 py-2 text-orange-900">السيرفر</span>
        <span aria-hidden="true">←</span>
        <span className="rounded-xl bg-amber-100 px-3 py-2 text-amber-900">التخزين</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {PARTS.map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p.id)}
            className={cn(
              "rounded-2xl border p-4 text-right transition",
              active === p.id ? p.tone : "border-slate-200 bg-slate-50 hover:border-teal-400"
            )}
          >
            <div className="font-mono text-xs font-bold" dir="ltr">
              {p.title}
            </div>
            <div className="mt-1 text-lg font-black">{p.ar}</div>
            <div className="mt-1 text-sm">{p.step}</div>
          </button>
        ))}
      </div>
      <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-7">{current.detail}</p>
    </div>
  );
}

const ROAD = [
  { href: "#s02", n: "١", t: "السحابة", d: "موارد عند الطلب، والسيرفر غير التخزين.", c: "from-orange-500 to-amber-500" },
  { href: "#s03", n: "٢", t: "التخزين", d: "ثلاث خدمات، والاختيار بطريقة الوصول.", c: "from-amber-500 to-yellow-500" },
  { href: "#s07", n: "٣", t: "تشغيل الكود", d: "تشغيل طويل، أو دالة عند الطلب.", c: "from-teal-500 to-emerald-500" },
  { href: "#s10", n: "٤", t: "تطبيق كامل", d: "رفع مؤقت، طابور، وحالة المهمة.", c: "from-sky-500 to-indigo-500" },
];

export function PathMap() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {ROAD.map((c) => (
        <a
          key={c.n}
          href={c.href}
          className="group relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl"
        >
          <div className={cn("absolute -left-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 transition group-hover:scale-150", c.c)} />
          <div className={cn("relative mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-lg font-black text-white", c.c)}>
            {c.n}
          </div>
          <h3 className="relative mb-1 text-lg font-extrabold text-ink">{c.t}</h3>
          <p className="relative text-sm leading-7 text-slate-600">{c.d}</p>
        </a>
      ))}
    </div>
  );
}
