import { useEffect, useRef, useState } from "react";
import { Chat, CodeBox } from "./ui";
import { cn } from "../utils/cn";

export type QA = { who: "islam" | "alaa"; text: React.ReactNode };
export type Segment = {
  from: number;
  to: number;
  title: string;
  qa: QA[];
};

const pad = (n: number) => String(n).padStart(2, "0");

export function CodeWalkthrough({
  code,
  filename,
  badge,
  segments,
}: {
  code: string;
  filename: string;
  badge?: string;
  segments: Segment[];
}) {
  const [active, setActive] = useState(0);
  const seg = segments[active];
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const row = box.querySelector<HTMLElement>(`tr[data-line="${seg.from}"]`);
    if (row) box.scrollTo({ top: Math.max(0, row.offsetTop - 40), behavior: "smooth" });
  }, [active, seg.from]);

  const handleLineClick = (lineNum: number) => {
    const idx = segments.findIndex((s) => lineNum >= s.from && lineNum <= s.to);
    if (idx !== -1) setActive(idx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" && active < segments.length - 1) {
      e.preventDefault();
      setActive((a) => a + 1);
    } else if (e.key === "ArrowRight" && active > 0) {
      e.preventDefault();
      setActive((a) => a - 1);
    }
  };

  const lines = Array.from({ length: seg.to - seg.from + 1 }, (_, i) => seg.from + i);

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="space-y-4 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {segments.map((s, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "rounded-xl border px-3 py-2 text-right text-sm font-bold transition",
                i === active
                  ? "border-amber-400 bg-amber-100 text-amber-900 shadow"
                  : "border-slate-300 bg-white text-slate-600 hover:border-amber-400"
              )}
            >
              <span className="block font-mono text-[11px] opacity-70" dir="ltr">
                {pad(s.from)}–{pad(s.to)}
              </span>
              {s.title}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          💡 اضغط على أي سطر في الكود أو استخدم أسهم الكيبورد (→ ←)
        </span>
      </div>

      <CodeBox
        code={code}
        filename={filename}
        badge={badge}
        highlightLines={lines}
        maxH="22rem"
        scrollRef={ref}
        onLineClick={handleLineClick}
      />

      <div key={active} className="space-y-3 rounded-3xl border border-slate-200 bg-white/70 p-4">
        <div className="flex items-center justify-between gap-2 text-sm font-extrabold text-slate-500">
          <span>
            السطور {pad(seg.from)}–{pad(seg.to)} · {seg.title}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs">
            {active + 1} / {segments.length}
          </span>
        </div>
        {seg.qa.map((m, i) => (
          <Chat key={i} who={m.who}>
            {m.text}
          </Chat>
        ))}
        <div className="flex justify-between pt-1">
          <button
            disabled={active === 0}
            onClick={() => setActive(active - 1)}
            className="rounded-lg px-3 py-1 text-sm font-bold text-teal-700 disabled:opacity-30"
          >
            → الحتة اللي فاتت
          </button>
          <button
            disabled={active === segments.length - 1}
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
