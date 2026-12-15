import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";

export function Section({
  id,
  num,
  title,
  children,
}: {
  id: string;
  num: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mb-20">
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lg font-black text-amber-300 shadow-lg">
          {num}
        </span>
        <h2 className="text-2xl font-extrabold leading-snug text-ink md:text-3xl">{title}</h2>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Chat({ who, children }: { who: "islam" | "alaa"; children: ReactNode }) {
  const isIslam = who === "islam";
  return (
    <div className="fade-up flex items-start gap-3">
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl shadow",
          isIslam ? "bg-amber-200" : "bg-teal-200"
        )}
      >
        {isIslam ? "🧑‍💻" : "👨‍🏫"}
      </div>
      <div
        className={cn(
          "max-w-[46rem] rounded-2xl rounded-tr-sm border px-4 py-3 leading-8 shadow-sm",
          isIslam ? "border-amber-200 bg-amber-50" : "border-teal-200 bg-teal-50"
        )}
      >
        <div
          className={cn(
            "mb-0.5 text-xs font-bold tracking-wide",
            isIslam ? "text-amber-700" : "text-teal-700"
          )}
        >
          {isIslam ? "Junior · إسلام" : "Senior · علاء"}
        </div>
        <div className="text-[15.5px] text-slate-800">{children}</div>
      </div>
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "warn" | "tip" | "danger";
  title?: string;
  children: ReactNode;
}) {
  const styles = {
    info: "border-sky-300 bg-sky-50 text-sky-950",
    warn: "border-amber-400 bg-amber-50 text-amber-950",
    tip: "border-emerald-300 bg-emerald-50 text-emerald-950",
    danger: "border-rose-300 bg-rose-50 text-rose-950",
  }[tone];
  const icon = { info: "💡", warn: "⚠️", tip: "✅", danger: "🛑" }[tone];
  return (
    <div className={cn("rounded-2xl border-r-4 p-4 leading-8", styles)}>
      {title && (
        <div className="mb-1 font-extrabold">
          {icon} {title}
        </div>
      )}
      <div className="text-[15px]">{children}</div>
    </div>
  );
}

export function Panel({
  title,
  badge,
  children,
  className,
}: {
  title?: string;
  badge?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6", className)}>
      {(title || badge) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-ink">{title}</h3>
          {badge && (
            <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
              {badge}
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

const KW =
  /(#.*$)|(b?f?r?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(import|from|def|return|if|not|raise|with|as|for|in|while|True|False|try|except|continue|break|None|and|or|is|else|elif|async|await)\b|\b(\d+(?:\.\d+)?)\b/g;

export function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  KW.lastIndex = 0;
  let k = 0;
  while ((m = KW.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const cls = m[1]
      ? "text-slate-500 italic"
      : m[2]
      ? "text-emerald-300"
      : m[3]
      ? "text-pink-400"
      : "text-amber-300";
    out.push(
      <span key={k++} className={cls}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) KW.lastIndex++;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
      className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white transition hover:bg-white/20"
    >
      {ok ? "تم النسخ ✓" : "نسخ"}
    </button>
  );
}

export function CodeBox({
  code,
  filename,
  badge,
  highlightLines = [],
  maxH,
  accent = "#fbbf24",
  scrollRef,
  onLineClick,
}: {
  code: string;
  filename: string;
  badge?: string;
  highlightLines?: number[];
  maxH?: string;
  accent?: string;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onLineClick?: (lineNumber: number) => void;
}) {
  const lines = code.split("\n");
  const hl = new Set(highlightLines);
  const dim = hl.size > 0;
  return (
    <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1424] shadow-lg">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#111a30] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-2 font-mono text-sm font-bold text-slate-100">{filename}</span>
          {badge && <span className="ml-2 hidden text-xs text-slate-400 sm:inline">{badge}</span>}
        </div>
        <CopyBtn text={code} />
      </div>
      <div ref={scrollRef} className="overflow-auto py-3" style={{ maxHeight: maxH }}>
        <table className="w-full border-collapse font-mono text-[13px] leading-6">
          <tbody>
            {lines.map((l, i) => {
              const n = i + 1;
              const on = hl.has(n);
              return (
                <tr
                  key={i}
                  data-line={n}
                  onClick={onLineClick ? () => onLineClick(n) : undefined}
                  className={cn(
                    "transition-colors",
                    on && "bg-white/10",
                    onLineClick && "cursor-pointer hover:bg-white/5"
                  )}
                  style={on ? { boxShadow: `inset 3px 0 0 ${accent}` } : undefined}
                >
                  <td className="w-12 select-none px-3 text-right text-xs text-slate-600">
                    {String(n).padStart(2, "0")}
                  </td>
                  <td
                    className={cn(
                      "code-ltr whitespace-pre pr-6 text-slate-200",
                      dim && !on && "opacity-45"
                    )}
                  >
                    {highlight(l)}
                    {l === "" && " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Terminal({ children, title = "terminal" }: { children: string; title?: string }) {
  return (
    <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-800 bg-black shadow">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-1.5">
        <span className="font-mono text-xs text-slate-400">{title}</span>
        <CopyBtn text={children.replace(/^\$ /gm, "")} />
      </div>
      <pre className="code-ltr overflow-x-auto p-4 text-[13px] leading-7 text-emerald-300">
        {children}
      </pre>
    </div>
  );
}

export function Pill({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-bold transition",
        active
          ? "border-ink bg-ink text-white shadow"
          : "border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-700",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  unit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between text-sm font-bold text-slate-700">
        <span>{label}</span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-teal-800" dir="ltr">
          {value.toLocaleString("en-US")} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}
