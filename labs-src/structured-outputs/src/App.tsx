import { useEffect, useState, type ReactNode } from "react";
import { S01, S02, S03, S04, S05 } from "./sections/Part1";
import { S06, S07, S08 } from "./sections/Part2";
import { Quiz, S09, S10, S11, S12 } from "./sections/Part3";
import { CheatSheetModal } from "./components/StructuredLabs";
import { cn } from "./utils/cn";

const TOC = [
  ["s01", "01", "سيناريو المشروع: من إيميل لتذكرة"],
  ["s02", "02", "الحكاية: JSON تقريبًا"],
  ["s03", "03", "الدوكس جملة جملة"],
  ["s04", "04", "رحلة الإيميل"],
  ["s05", "05", "إمتى + حدود الفورم"],
  ["s06", "06", "كود Python + المصنع"],
  ["s07", "07", "JavaScript و Zod"],
  ["s08", "08", "OpenAI و OpenRouter"],
  ["s09", "09", "عيادة التشخيص"],
  ["s10", "10", "حكايات من الشغل"],
  ["s11", "11", "بلاغ هبة"],
  ["s12", "12", "القاموس والمصادر"],
] as const;

const VISITED_KEY = "so-guide-visited-v1";
const THEME_KEY = "so-guide-theme";

function HeroCard({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 font-extrabold leading-7">{children ?? value}</div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("s01");
  const [progress, setProgress] = useState(0);
  const [menu, setMenu] = useState(false);
  const [cheatOpen, setCheatOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });
  const [visited, setVisited] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(VISITED_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ["s01"];
    } catch {
      return ["s01"];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  useEffect(() => {
    setVisited((prev) => {
      if (prev.includes(active)) return prev;
      const next = [...prev, active];
      try {
        localStorage.setItem(VISITED_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [active]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const denom = Math.max(1, h.scrollHeight - h.clientHeight);
      setProgress((h.scrollTop / denom) * 100);
      let cur = "s01";
      for (const [id] of TOC) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 160) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen">
      <div className="no-print fixed inset-x-0 top-0 z-50 h-1.5 bg-slate-200/60">
        <div className="h-full bg-gradient-to-l from-amber-400 to-teal-500" style={{ width: `${progress}%` }} />
      </div>

      <header className="no-print relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-24 opacity-40">
          <svg viewBox="0 0 1200 120" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 78 C 80 28, 160 118, 240 78 S 400 28, 480 78 S 640 128, 720 78 S 880 28, 960 78 S 1120 128, 1200 78" fill="none" stroke="#2dd4bf" strokeWidth="3" />
            <path d="M0 94 C 60 58, 120 118, 180 94 S 300 58, 360 94 S 480 128, 540 94 S 660 58, 720 94 S 840 128, 900 94 S 1020 58, 1080 94 S 1160 118, 1200 94" fill="none" stroke="#fbbf24" strokeWidth="2" />
          </svg>
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-14 md:py-20">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-amber-300">
              سلسلة جلسات إسلام وعلاء · الشرح التفاعلي بالحوار الحر
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCheatOpen(true)} className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20">
                ملخص الطباعة
              </button>
              <button onClick={() => setDark((d) => !d)} className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20">
                {dark ? "الوضع النهاري" : "الوضع الليلي"}
              </button>
            </div>
          </div>
          <h1 className="mb-4 text-4xl font-black leading-tight md:text-6xl">
            من إيميل العميل إلى
            <br />
            <span className="bg-gradient-to-l from-amber-300 to-teal-300 bg-clip-text text-transparent" dir="ltr">Structured Outputs</span>
          </h1>
          <p className="mb-8 max-w-3xl text-lg leading-9 text-slate-300">
            الرد يطلع على مقاس الفورم كل مرة. الشكل مضمون من السيرفر،{" "}
            <b className="text-white">والمعنى عليك إنت</b>.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <HeroCard label="أسلوب الشرح" value="حوار حر · إسلام وعلاء" />
            <HeroCard label="المستوى">
              بعد درس <bdi dir="ltr" className="font-mono">Function Calling</bdi>
            </HeroCard>
            <HeroCard label="الموديل">
              <bdi dir="ltr" className="font-mono">gemini-4-hydrogen</bdi>
            </HeroCard>
            <HeroCard label="تاريخ التوثيق">
              <span className="inline-flex items-baseline gap-1.5" dir="ltr">
                <span>10</span>
                <span>ديسمبر</span>
                <span>2026</span>
              </span>
            </HeroCard>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#s01" className="rounded-xl bg-amber-400 px-6 py-3 font-black text-ink shadow-lg transition hover:bg-amber-300">ابدأ الجلسة</a>
            <a href="#s06" className="rounded-xl border border-white/20 px-6 py-3 font-bold transition hover:bg-white/10">اقفز للكود</a>
            <button onClick={() => setCheatOpen(true)} className="rounded-xl border border-amber-300/40 px-5 py-3 font-bold text-amber-200 transition hover:bg-white/10">الملخص السريع</button>
          </div>
        </div>
      </header>

      <div className="no-print sticky top-1.5 z-40 border-b border-slate-200 bg-[#f6f3ec]/95 px-4 py-2 backdrop-blur lg:hidden">
        <button onClick={() => setMenu(!menu)} className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-sm">
          <span>{TOC.find((t) => t[0] === active)?.[2]}</span>
          <span>{menu ? "▲" : "▼"}</span>
        </button>
        {menu && (
          <div className="mt-2 max-h-80 overflow-auto rounded-xl bg-white p-2 shadow-lg">
            {TOC.map(([id, n, t]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className={cn("flex items-center justify-between rounded-lg px-3 py-2 text-sm", active === id ? "bg-ink text-white" : "hover:bg-slate-100")}>
                <span><b className="ml-2 font-mono text-amber-500">{n}</b>{t}</span>
                {visited.includes(id) && <span className="text-xs text-emerald-500">✓</span>}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto flex max-w-6xl gap-8 px-5 py-12">
        <main className="min-w-0 flex-1">
          <S01 /><S02 /><S03 /><S04 /><S05 /><S06 /><S07 /><S08 /><S09 /><S10 /><S11 /><Quiz /><S12 />
        </main>
        <aside className="no-print hidden w-64 shrink-0 lg:block">
          <nav className="sticky top-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between px-2">
              <span className="text-sm font-black text-ink">محتويات الجلسة</span>
              <span className="font-mono text-xs text-teal-700">{visited.length}/{TOC.length}</span>
            </div>
            <ul className="space-y-0.5">
              {TOC.map(([id, n, t]) => (
                <li key={id}>
                  <a href={`#${id}`} className={cn("flex items-start gap-2 rounded-xl px-2 py-1.5 text-[13px] font-bold leading-6", active === id ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100")}>
                    <span className={cn("font-mono", active === id ? "text-amber-300" : "text-amber-600")}>{n}</span>
                    <span className="flex-1">{t}</span>
                    {visited.includes(id) && active !== id && <span className="text-xs text-emerald-500">✓</span>}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-500">قراءتك: <b className="text-teal-700">{Math.round(progress)}%</b></div>
              <button onClick={() => setCheatOpen(true)} className="w-full rounded-xl bg-ink px-3 py-2 text-xs font-bold text-amber-300">افتح ملخص الطباعة</button>
              <button onClick={() => setDark((d) => !d)} className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold">{dark ? "الوضع النهاري" : "الوضع الليلي"}</button>
            </div>
          </nav>
        </aside>
      </div>
      <footer className="no-print bg-ink py-8 text-center text-sm text-slate-400">من إيميل العميل إلى Structured Outputs · جلسات إسلام وعلاء · ديسمبر 2026</footer>
      <CheatSheetModal open={cheatOpen} onClose={() => setCheatOpen(false)} />
    </div>
  );
}
