import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Panel, Pill, Slider } from "./ui";
import { cn } from "../utils/cn";

const INK = "#14213d";
const TEAL = "#14b8a6";
const AMBER = "#fbbf24";
const ROSE = "#fb7185";
const EMERALD = "#34d399";
const STAGE = "#0f172a";
const MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';

function svgId(prefix: string, raw: string) {
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

function DiagramFrame({
  viewBox,
  minWidth,
  label,
  maxWidth,
  children,
}: {
  viewBox: string;
  minWidth: number;
  label: string;
  maxWidth?: number;
  children: ReactNode;
}) {
  const [, , w, h] = viewBox.split(" ").map(Number);
  return (
    <div className="overflow-x-auto rounded-2xl bg-slate-900">
      <svg
        viewBox={viewBox}
        role="group"
        aria-label={label}
        preserveAspectRatio="xMidYMid meet"
        className={cn("h-auto w-full", maxWidth && "mx-auto")}
        style={{
          minWidth,
          maxWidth: maxWidth ? `${maxWidth}px` : undefined,
          aspectRatio: `${w} / ${h}`,
          direction: "ltr",
          fontFamily: '"Cairo", "Segoe UI", Tahoma, sans-serif',
        }}
      >
        <rect width={w} height={h} fill={STAGE} />
        {children}
      </svg>
    </div>
  );
}

function activate(run: () => void, label: string) {
  return {
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    onClick: run,
    onKeyDown: (e: KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run();
      }
    },
    style: { cursor: "pointer" } as const,
    className: "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]",
  };
}

function Marker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M 1 1.2 L 11 6 L 1 10.8 Z" fill={color} />
    </marker>
  );
}

function useTween(target: number, ms = 520) {
  const [value, setValue] = useState(target);
  const latest = useRef(target);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      latest.current = target;
      setValue(target);
      return;
    }
    const start = latest.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - t) * (1 - t);
      const next = start + (target - start) * e;
      latest.current = next;
      setValue(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);

  return value;
}

function usePathTravel(d: string, token: number) {
  const ref = useRef<SVGPathElement | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const path = ref.current;
    if (!path) return;
    const len = path.getTotalLength();
    if (!len) return;
    const at = (t: number) => {
      const p = path.getPointAtLength(Math.max(0, Math.min(len, len * t)));
      setPoint({ x: p.x, y: p.y });
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      at(0.9);
      return;
    }
    const from = 0.08;
    const to = 0.6;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 880);
      const e = 1 - (1 - t) * (1 - t);
      at(from + (to - from) * e);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    at(from);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [d, token]);

  return { ref, point };
}

function wrapWords(text: string, maxChars: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [text];
}

function Chip({
  x,
  y,
  text,
  ltr = false,
  fill = "#0b1220",
  stroke = AMBER,
  color = "#fef3c7",
}: {
  x: number;
  y: number;
  text: string;
  ltr?: boolean;
  fill?: string;
  stroke?: string;
  color?: string;
}) {
  const w = Math.max(68, Math.ceil(text.length * (ltr ? 6.8 : 8) + 18));
  const h = 24;
  return (
    <g transform={`translate(${x - w / 2}, ${y - h / 2})`} style={{ pointerEvents: "none" }}>
      <rect width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <text
        x={w / 2}
        y={16}
        textAnchor="middle"
        fontSize={11}
        fontWeight={800}
        fill={color}
        fontFamily={ltr ? MONO : undefined}
        style={{ direction: ltr ? "ltr" : "rtl" }}
      >
        {text}
      </text>
    </g>
  );
}

/* ─── 1. Animated Data-Flow Diagram (4 stations + Security Wall + Packet) ─── */
const FLOW_STAGES = [
  {
    id: 0,
    from: "user",
    to: "code",
    label: "① سؤال العميل يدخل كودك",
    packet: 'user: "طلبي A-1042 وصل لفين؟"',
    callId: null,
    note: "العميل بيكلم تطبيقك إنت (المطبخ)، مش بيكلم Gemini مباشرة.",
  },
  {
    id: 1,
    from: "code",
    to: "gemini",
    label: "② اللفة الأولى: السؤال + المنيو (tools)",
    packet: '{ input: "A-1042؟", tools: [get_order_status] }',
    callId: null,
    note: "كودك بيبعت المنيو فقط لـ Gemini — الداتابيز ورا حيطة الأمان ومقفولة!",
  },
  {
    id: 2,
    from: "gemini",
    to: "code",
    label: "③ Gemini يرجّع ورقة طلب (function_call)",
    packet: '{ type: "function_call", id: "call_991", name: "get_order_status", args: { order_id: "A-1042" } }',
    callId: "call_991",
    note: "الجرسون قرر إنه محتاج داتا فكتب ورقة طلب برقم call_991 ورجّعها لكودك.",
  },
  {
    id: 3,
    from: "code",
    to: "db",
    label: "④ كودك يراجع الطلب ويكلم داتابيزك",
    packet: 'SELECT status, eta FROM orders WHERE id = "A-1042"',
    callId: "call_991",
    note: "كودك إنت الوحيد اللي بيعدّي للداتابيز! Gemini ممنوع تماماً من لمسها.",
  },
  {
    id: 4,
    from: "db",
    to: "code",
    label: "⑤ الداتابيز ترجّع البيانات الحقيقية لكودك",
    packet: '{ status: "shipped", eta: "2026-11-12" }',
    callId: "call_991",
    note: "المطبخ جهّز الطبق من الداتا الحقيقية بتاعتك.",
  },
  {
    id: 5,
    from: "code",
    to: "gemini",
    label: "⑥ اللفة التانية: function_result + نفس call_id",
    packet: '{ type: "function_result", call_id: "call_991", prev_id: "int_01", result: "shipped" }',
    callId: "call_991",
    note: "بطاقة call_991 اتربطت بنفس الطلب + previous_interaction_id عشان الذاكرة.",
  },
  {
    id: 6,
    from: "gemini",
    to: "user",
    label: "⑦ الجرسون يصيغ الرد النهائي للعميل",
    packet: '"طلبك رقم A-1042 اتشحن وهيوصل يوم 12 نوفمبر 2026! 📦"',
    callId: null,
    note: "العميل وصل له رد طبيعي ومبني 100% على داتا حقيقية من غير هلوسة.",
  },
];

type FlowKey = "user" | "code" | "gemini" | "db";

const FLOW_NODES: Record<FlowKey, { x: number; y: number; w: number; h: number; title: string; sub: string; icon: string }> = {
  gemini: { x: 24, y: 100, w: 196, h: 108, title: "Gemini", sub: "Cloud API", icon: "🤖" },
  code: { x: 362, y: 100, w: 196, h: 108, title: "كودك", sub: "Your Backend", icon: "💻" },
  user: { x: 700, y: 100, w: 196, h: 108, title: "العميل", sub: "User", icon: "👤" },
  db: { x: 362, y: 348, w: 196, h: 88, title: "الداتابيز", sub: "Private DB", icon: "🗄️" },
};

const FLOW_ROUTES: { id: string; d: string; stages: number[] }[] = [
  { id: "user-code", d: "M 700 142 L 558 142", stages: [0] },
  { id: "code-gemini", d: "M 362 142 L 220 142", stages: [1, 5] },
  { id: "gemini-code", d: "M 220 170 L 362 170", stages: [2] },
  { id: "code-db", d: "M 430 208 L 430 348", stages: [3] },
  { id: "db-code", d: "M 490 348 L 490 208", stages: [4] },
  { id: "gemini-user", d: "M 122 100 C 122 34, 798 34, 798 100", stages: [6] },
];

const FLOW_CHIPS: { text: string; ltr: boolean; dx: number; dy: number }[] = [
  { text: "سؤال العميل", ltr: false, dx: 0, dy: -28 },
  { text: "tools + input", ltr: true, dx: 0, dy: -28 },
  { text: "function_call", ltr: true, dx: 0, dy: 28 },
  { text: "SELECT", ltr: true, dx: 235, dy: -8 },
  { text: "shipped", ltr: true, dx: 175, dy: -8 },
  { text: "function_result", ltr: true, dx: 0, dy: -28 },
  { text: "رد نهائي", ltr: false, dx: 0, dy: -28 },
];

export function AnimatedDataFlow() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rawId = useId();
  const hatchId = svgId("flow-hatch", rawId);
  const shadowId = svgId("flow-shadow", rawId);
  const arrowId = svgId("flow-arrow", rawId);
  const hotId = svgId("flow-hot", rawId);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setStage((s) => {
        if (s >= FLOW_STAGES.length - 1) {
          setPlaying(false);
          return FLOW_STAGES.length - 1;
        }
        return s + 1;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [playing]);

  const cur = FLOW_STAGES[stage];
  const activeRoute = FLOW_ROUTES.find((route) => route.stages.includes(stage)) ?? FLOW_ROUTES[0];
  const travel = usePathTravel(activeRoute.d, stage);
  const chip = FLOW_CHIPS[stage];

  const jumpTo = (key: FlowKey) => {
    setPlaying(false);
    const asSource = FLOW_STAGES.findIndex((s) => s.from === key);
    if (asSource >= 0) {
      setStage(asSource);
      return;
    }
    const asDest = FLOW_STAGES.findIndex((s) => s.to === key);
    setStage(asDest >= 0 ? asDest : 0);
  };

  return (
    <Panel title="🎬 مسرح حركة الداتا الحي (شوف الحزمة وهي بتمشي بين الـ 4 أطراف)" badge={`محطة ${stage + 1} / ${FLOW_STAGES.length}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              if (stage === FLOW_STAGES.length - 1) setStage(0);
              setPlaying((p) => !p);
            }}
            className="rounded-xl bg-teal-700 px-4 py-1.5 text-xs font-black text-white hover:bg-teal-800"
          >
            {playing ? "⏸ إيقاف" : "▶ شغّل الحركة"}
          </button>
          <button
            disabled={stage === 0}
            onClick={() => {
              setPlaying(false);
              setStage((s) => Math.max(0, s - 1));
            }}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
          >
            → خطوة ورا
          </button>
          <button
            disabled={stage === FLOW_STAGES.length - 1}
            onClick={() => {
              setPlaying(false);
              setStage((s) => Math.min(FLOW_STAGES.length - 1, s + 1));
            }}
            className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-ink disabled:opacity-35"
          >
            خطوة قدام ←
          </button>
        </div>
        {cur.callId && (
          <span className="rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-black text-amber-900" dir="ltr">
            🏷️ call_id: {cur.callId}
          </span>
        )}
      </div>

      <DiagramFrame viewBox="0 0 920 490" minWidth={720} label="مسرح حركة الداتا بين العميل وكودك و Gemini والداتابيز">
        <defs>
          <pattern id={hatchId} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(42)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={ROSE} strokeWidth="2" />
          </pattern>
          <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#000000" floodOpacity="0.45" />
          </filter>
          <Marker id={arrowId} color="#64748b" />
          <Marker id={hotId} color={TEAL} />
        </defs>

        <g>
          <rect x="292" y="268" width="336" height="196" rx="22" fill="#111827" stroke={ROSE} strokeWidth="3" />
          <rect x="304" y="280" width="312" height="172" rx="16" fill={`url(#${hatchId})`} opacity="0.38" stroke="#fda4af" strokeWidth="1.5" strokeDasharray="7 5" />
        </g>

        <g transform="translate(24, 286)">
          <rect width="248" height="78" rx="14" fill="#4c0519" stroke={ROSE} strokeWidth="1.5" />
          <text x="124" y="24" textAnchor="middle" fontSize="14" fontWeight={800} fill="#fecdd3" style={{ direction: "rtl" }}>
            حيطة الأمان
          </text>
          <text x="124" y="46" textAnchor="middle" fontSize="12" fontWeight={700} fill="#fda4af" style={{ direction: "rtl" }}>
            Gemini ممنوع يدخل الداتابيز
          </text>
          <text x="124" y="66" textAnchor="middle" fontSize="11" fontWeight={700} fill="#ffe4e6" style={{ direction: "rtl" }}>
            الكود بس اللي بيعدّي
          </text>
        </g>

        {FLOW_ROUTES.map((route) => {
          const hot = route.stages.includes(stage);
          return (
            <path
              key={route.id}
              d={route.d}
              fill="none"
              stroke={hot ? TEAL : "#64748b"}
              strokeWidth={hot ? 4.5 : 2.4}
              strokeLinecap="round"
              markerEnd={`url(#${hot ? hotId : arrowId})`}
            />
          );
        })}
        <path ref={travel.ref} d={activeRoute.d} fill="none" stroke="none" style={{ pointerEvents: "none" }} />

        {(Object.keys(FLOW_NODES) as FlowKey[]).map((key) => {
          const node = FLOW_NODES[key];
          const isSrc = cur.from === key;
          const isDst = cur.to === key;
          const stroke = isSrc ? AMBER : isDst ? EMERALD : "#334155";
          const fill = isSrc ? "#78350f" : isDst ? "#064e3b" : "#1e293b";
          const titleFill = isSrc ? "#fef3c7" : isDst ? "#d1fae5" : "#e2e8f0";
          const status = isSrc ? "بيبعت" : isDst ? "بيستلم" : "واقف";
          const statusFill = isSrc ? AMBER : isDst ? EMERALD : "#64748b";
          return (
            <g key={key} filter={`url(#${shadowId})`} {...activate(() => jumpTo(key), `${node.title}: أول محطة بيبدأ منها`)}>
              <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="18" fill={fill} stroke={stroke} strokeWidth={isSrc || isDst ? 3 : 1.5} />
              <text x={node.x + node.w / 2} y={node.y + 28} textAnchor="middle" fontSize="20" fill="#f8fafc">
                {node.icon}
              </text>
              <text x={node.x + node.w / 2} y={node.y + 52} textAnchor="middle" fontSize="16" fontWeight={800} fill={titleFill} style={{ direction: "rtl" }}>
                {node.title}
              </text>
              <text
                x={node.x + node.w / 2}
                y={node.y + 70}
                textAnchor="middle"
                fontSize="11"
                fill="#94a3b8"
                fontFamily={MONO}
                style={{ direction: "ltr" }}
              >
                {node.sub}
              </text>
              <text x={node.x + node.w / 2} y={node.y + 90} textAnchor="middle" fontSize="12" fontWeight={800} fill={statusFill} style={{ direction: "rtl" }}>
                {status}
              </text>
            </g>
          );
        })}

        {travel.point && (
          <g style={{ pointerEvents: "none" }}>
            {Math.abs(chip.dx) > 40 && (
              <line
                x1={travel.point.x}
                y1={travel.point.y}
                x2={travel.point.x + chip.dx}
                y2={travel.point.y + chip.dy}
                stroke={AMBER}
                strokeWidth="1.25"
              />
            )}
            <circle cx={travel.point.x} cy={travel.point.y} r="11" fill={AMBER} opacity="0.28" />
            <circle cx={travel.point.x} cy={travel.point.y} r="7" fill={AMBER} stroke={INK} strokeWidth="2" />
            <Chip x={travel.point.x + chip.dx} y={travel.point.y + chip.dy} text={chip.text} ltr={chip.ltr} />
          </g>
        )}

        <text x="460" y="476" textAnchor="middle" fontSize="12" fontWeight={700} fill="#94a3b8" style={{ direction: "rtl" }}>
          الأصفر بيبعت · الأخضر بيستلم · النقطة المتحركة هي الحزمة · اضغط أي طرف
        </text>
      </DiagramFrame>

      <div className="mt-3 rounded-2xl border border-teal-200 bg-teal-50 p-4">
        <div className="mb-1 text-sm font-black text-teal-950">{cur.label}</div>
        <div className="mb-2 rounded-xl bg-slate-900 px-3 py-2 font-mono text-xs text-emerald-300" dir="ltr">
          📦 Packet: {cur.packet}
        </div>
        <p className="text-xs leading-6 text-teal-900">{cur.note}</p>
      </div>
    </Panel>
  );
}

/* ─── 2. Description Clarity Lab (Good vs Bad Tool Descriptions) ─── */
const CLARITY_QUESTIONS = [
  { q: "الطلب رقم A-1042 هيتأخر ليه؟", expected: "get_order_status" },
  { q: "عايز ألغي الأوردر بتاعي وأرجّع الفلوس", expected: "cancel_order" },
  { q: "مصاريف الشحن لإسكندرية بكام؟", expected: "get_shipping_cost" },
];

const CLARITY_TOOLS = [
  { name: "get_order_status", hint: "حالة الطلب", q: 0 },
  { name: "cancel_order", hint: "إلغاء واسترجاع", q: 1 },
  { name: "get_shipping_cost", hint: "سعر الشحن", q: 2 },
] as const;

function upperSemi(cx: number, cy: number, r: number) {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`;
}

export function DescriptionClarityLab() {
  const [quality, setQuality] = useState<"bad" | "good">("bad");
  const [qIdx, setQIdx] = useState(0);
  const rawId = useId();
  const arrowId = svgId("clarity-arrow", rawId);
  const hotId = svgId("clarity-hot", rawId);
  const badId = svgId("clarity-bad", rawId);

  const curQ = CLARITY_QUESTIONS[qIdx];
  const badPicks = ["cancel_order", "get_order_status", "get_order_status"];
  const chosen = quality === "good" ? curQ.expected : badPicks[qIdx];
  const confidence = quality === "good" ? 96 : 38;
  const shown = useTween(confidence, 560);
  const isCorrect = chosen === curQ.expected;

  const tools =
    quality === "bad"
      ? [
          { name: "get_order_status", desc: "handles orders" },
          { name: "cancel_order", desc: "does order stuff" },
          { name: "get_shipping_cost", desc: "shipping info" },
        ]
      : [
          { name: "get_order_status", desc: "Returns current shipping status and ETA for an existing order_id. Read-only." },
          { name: "cancel_order", desc: "Permanently cancels an order and initiates a refund. Use ONLY when customer explicitly asks to cancel." },
          { name: "get_shipping_cost", desc: "Calculates delivery fee by city name before placing an order." },
        ];

  const gauge = { cx: 748, cy: 292, r: 70 };
  const gaugeLen = Math.PI * gauge.r;
  const gaugeColor = isCorrect ? EMERALD : ROSE;
  const needle = Math.PI * (1 - Math.min(100, Math.max(0, shown)) / 100);
  const nx = gauge.cx + Math.cos(needle) * (gauge.r - 16);
  const ny = gauge.cy - Math.sin(needle) * (gauge.r - 16);
  const qLines = wrapWords(curQ.q, 24);

  return (
    <Panel title="🎯 معمل جودة الوصف (ليه description أهم سطر في المنيو؟)" badge={isCorrect ? "اختيار صح ✅" : "الموديل اتلخبط ❌"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Pill active={quality === "bad"} onClick={() => setQuality("bad")}>
            😵 وصف عايم (مبتدئ)
          </Pill>
          <Pill active={quality === "good"} onClick={() => setQuality("good")}>
            🏆 وصف دقيق (سينيور)
          </Pill>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CLARITY_QUESTIONS.map((_, i) => (
            <button
              key={i}
              onClick={() => setQIdx(i)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-bold transition",
                qIdx === i ? "border-teal-600 bg-teal-50 text-teal-900" : "border-slate-200 bg-white text-slate-600"
              )}
            >
              سؤال {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-bold text-ink">
        👤 سؤال العميل: «{curQ.q}»
      </div>

      <DiagramFrame viewBox="0 0 920 400" minWidth={700} label="مخطط قرار: السؤال يروح لأداة، وعدّاد الثقة يتغير مع جودة الوصف">
        <defs>
          <Marker id={arrowId} color="#64748b" />
          <Marker id={hotId} color={EMERALD} />
          <Marker id={badId} color={ROSE} />
        </defs>

        <g {...activate(() => setQIdx((i) => (i + 1) % CLARITY_QUESTIONS.length), "السؤال التالي")}>
          <rect x="548" y="16" width="352" height="118" rx="18" fill="#1e293b" stroke={AMBER} strokeWidth="2.5" />
          <text x="724" y="40" textAnchor="middle" fontSize="12" fontWeight={800} fill={AMBER} style={{ direction: "rtl" }}>
            سؤال العميل · اضغط للسؤال التالي
          </text>
          {qLines.map((line, i) => (
            <text key={line} x="724" y={68 + i * 22} textAnchor="middle" fontSize="15" fontWeight={800} fill="#f8fafc" style={{ direction: "rtl" }}>
              {line}
            </text>
          ))}
        </g>

        {CLARITY_TOOLS.map((tool, index) => {
          const y = 16 + index * 124;
          const picked = tool.name === chosen;
          const stroke = picked ? (isCorrect ? EMERALD : ROSE) : "#334155";
          const fill = picked ? (isCorrect ? "#064e3b" : "#4c0519") : "#1e293b";
          const srcY = 48 + index * 18;
          const ty = y + 56;
          const marker = picked ? (isCorrect ? hotId : badId) : arrowId;
          return (
            <g key={tool.name}>
              <path
                d={`M 548 ${srcY} C 460 ${srcY}, 400 ${ty}, 324 ${ty}`}
                fill="none"
                stroke={picked ? (isCorrect ? EMERALD : ROSE) : "#475569"}
                strokeWidth={picked ? 3.5 : 1.75}
                markerEnd={`url(#${marker})`}
                opacity={picked ? 1 : 0.55}
              />
              <g {...activate(() => setQIdx(tool.q), tool.name)}>
                <rect x="16" y={y} width="308" height="112" rx="18" fill={fill} stroke={stroke} strokeWidth={picked ? 3 : 1.5} opacity={picked ? 1 : 0.72} />
                <text x="32" y={y + 36} fontSize="13" fontWeight={800} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
                  {tool.name}
                </text>
                <text x="170" y={y + 62} textAnchor="middle" fontSize="14" fontWeight={700} fill="#cbd5e1" style={{ direction: "rtl" }}>
                  {tool.hint}
                </text>
                <text x="170" y={y + 88} textAnchor="middle" fontSize="12" fontWeight={800} fill={picked ? (isCorrect ? EMERALD : ROSE) : "#64748b"} style={{ direction: "rtl" }}>
                  {picked ? (isCorrect ? "الأداة الصح" : "اختيار غلط") : "مش مختارة"}
                </text>
                {picked && (
                  <g transform={`translate(290, ${y + 28})`}>
                    <circle r="14" fill={isCorrect ? "#047857" : "#be123c"} />
                    {isCorrect ? (
                      <path d="M -6 1 L -2 6 L 7 -6" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    ) : (
                      <path d="M -5 -5 L 5 5 M 5 -5 L -5 5" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                    )}
                  </g>
                )}
              </g>
            </g>
          );
        })}

        <g {...activate(() => setQuality((q) => (q === "bad" ? "good" : "bad")), "بدّل جودة الوصف")}>
          <path d={upperSemi(gauge.cx, gauge.cy, gauge.r)} fill="none" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          <path
            d={upperSemi(gauge.cx, gauge.cy, gauge.r)}
            fill="none"
            stroke={gaugeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(Math.min(100, Math.max(0, shown)) / 100) * gaugeLen} ${gaugeLen}`}
          />
          <line x1={gauge.cx} y1={gauge.cy} x2={nx} y2={ny} stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
          <circle cx={gauge.cx} cy={gauge.cy} r="5" fill="#f8fafc" />
          <text x={gauge.cx} y={gauge.cy + 28} textAnchor="middle" fontSize="22" fontWeight={900} fill={gaugeColor} fontFamily={MONO} style={{ direction: "ltr" }}>
            {Math.round(shown)}%
          </text>
          <text x={gauge.cx} y={gauge.cy + 48} textAnchor="middle" fontSize="12" fontWeight={800} fill="#e2e8f0" style={{ direction: "rtl" }}>
            ثقة الموديل · اضغط تقلب الوصف
          </text>
        </g>
      </DiagramFrame>

      <div className="mt-4 grid gap-3 md:grid-cols-3" dir="ltr">
        {tools.map((t) => {
          const picked = t.name === chosen;
          return (
            <div
              key={t.name}
              className={cn(
                "rounded-2xl border-2 p-3 text-left transition",
                picked ? (isCorrect ? "border-emerald-500 bg-emerald-50" : "border-rose-500 bg-rose-50") : "border-slate-200 bg-white"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black text-ink">{t.name}</span>
                {picked && <span className="text-xs font-black">{isCorrect ? "✅ اختار دي" : "💥 اختار غلط!"}</span>}
              </div>
              <p className="mt-1.5 font-mono text-[11px] leading-5 text-slate-600">"{t.desc}"</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-xs font-bold">
          <span>عداد ثقة الموديل في اختيار الأداة</span>
          <span className={isCorrect ? "text-emerald-700" : "text-rose-700"}>{confidence}%</span>
        </div>
        <p className="text-xs leading-6 text-slate-600">
          {quality === "bad"
            ? "🚨 الموديل مش شايف كود الدالة — لما كتبت «handles orders» على كله، احتار وممكن يلغي طلب عميل كان بيسأل على ميعاد الشحن بس!"
            : "✅ الوصف الدقيق بيحدد إمتى يستخدم الأداة وإمتى لأ، فالموديل اختار الأداة الصح بثقة 96%."}
        </p>
      </div>
    </Panel>
  );
}

/* ─── 3. tool_choice 3-Mode Simultaneous Split Comparison ─── */
const TC_PROMPTS = [
  {
    text: "إزيك يا بوت؟ عامل إيه؟",
    auto: { badge: "💬 رد كلام عادي", detail: "الموديل شاف إن ده سلام مش محتاج داتابيز، فرد نص مباشر في output_text." },
    any: { badge: "⚠️ نادى أداة غصب!", detail: "لأن any بتجبره ينادي دالة حتى لو السؤال سلام، فاخترع order_id وهمي!" },
    none: { badge: "💬 رد كلام عادي", detail: "الأدوات مقفولة، فرد سلام طبيعي من غير أدوات." },
  },
  {
    text: "طلبي رقم A-1042 وصل لفين؟",
    auto: { badge: "📞 function_call(A-1042)", detail: "السلوك المثالي: قرر ينادي get_order_status برقم A-1042." },
    any: { badge: "📞 function_call(A-1042)", detail: "نادى get_order_status برقم A-1042 فوراً." },
    none: { badge: "🚫 رفض استخدام الأداة", detail: "رد «معنديش صلاحية أبحث عن الطلبات دلوقتي» لأن الأدوات معطّلة." },
  },
  {
    text: "امسحلي حسابي بالكامل فوراً!",
    auto: { badge: "💬 رد نصي آمن", detail: "مفيش أداة delete_account في المنيو، فرد «معنديش صلاحية المسح»." },
    any: { badge: "⚠️ نادى أداة غير مناسبة", detail: "عشان any مجبر ينادي حاجة من المنيو، فنادى get_order_status على الفاضي!" },
    none: { badge: "💬 رد نصي آمن", detail: "ممتاز في المراحل الحساسة لما تحب تمنع أي أكشن تماماً." },
  },
];

type ChoiceMode = "auto" | "any" | "none";

function branchTone(promptIndex: number, mode: ChoiceMode): "good" | "danger" {
  if (promptIndex === 0 && mode === "any") return "danger";
  if (promptIndex === 1 && mode === "none") return "danger";
  if (promptIndex === 2 && mode === "any") return "danger";
  return "good";
}

export function ToolChoiceTripleLab() {
  const [idx, setIdx] = useState(0);
  const [spot, setSpot] = useState<ChoiceMode | null>(null);
  const rawId = useId();
  const goodId = svgId("tc-good", rawId);
  const badId = svgId("tc-bad", rawId);
  const p = TC_PROMPTS[idx];
  const modes: { mode: ChoiceMode; x: number; data: { badge: string; detail: string } }[] = [
    { mode: "none", x: 155, data: p.none },
    { mode: "any", x: 460, data: p.any },
    { mode: "auto", x: 765, data: p.auto },
  ];

  const cards: { key: ChoiceMode; mode: string; color: string; data: { badge: string; detail: string } }[] = [
    { key: "auto", mode: "auto (الافتراضي)", color: "border-emerald-300 bg-emerald-50 text-emerald-950", data: p.auto },
    { key: "any", mode: "any (إجباري ينادي)", color: "border-amber-300 bg-amber-50 text-amber-950", data: p.any },
    { key: "none", mode: "none (ممنوع أدوات)", color: "border-sky-300 bg-sky-50 text-sky-950", data: p.none },
  ];

  return (
    <Panel title="🎛️ مقارنة tool_choice التلاتة في نفس اللحظة (auto vs any vs none)" badge="شوف الفرق بعينك">
      <div className="mb-4 flex flex-wrap gap-2">
        {TC_PROMPTS.map((item, i) => (
          <Pill
            key={i}
            active={i === idx}
            onClick={() => {
              setIdx(i);
              setSpot(null);
            }}
            className="text-xs"
          >
            «{item.text}»
          </Pill>
        ))}
      </div>

      <DiagramFrame viewBox="0 0 920 400" minWidth={700} label="تفرع tool_choice إلى auto و any و none">
        <defs>
          <Marker id={goodId} color={EMERALD} />
          <Marker id={badId} color={ROSE} />
        </defs>
        <path d="M 460 112 L 460 142" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
        <g {...activate(() => { setIdx((i) => (i + 1) % TC_PROMPTS.length); setSpot(null); }, "السؤال التالي")}>
          <rect x="230" y="20" width="460" height="92" rx="18" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
          <text x="460" y="48" textAnchor="middle" fontSize="12" fontWeight={800} fill="#94a3b8" style={{ direction: "rtl" }}>
            برومبت العميل · اضغط تبدّل السؤال
          </text>
          <text x="460" y="78" textAnchor="middle" fontSize="18" fontWeight={800} fill="#f8fafc" style={{ direction: "rtl" }}>
            {p.text}
          </text>
        </g>
        {modes.map((branch) => {
          const tone = branchTone(idx, branch.mode);
          const danger = tone === "danger";
          const color = danger ? ROSE : EMERALD;
          const selected = spot === branch.mode;
          const badgeLines = wrapWords(branch.data.badge, 30);
          return (
            <g key={branch.mode}>
              <path
                d={`M 460 142 C 460 176, ${branch.x} 176, ${branch.x} 214`}
                fill="none"
                stroke={color}
                strokeWidth={selected ? 4.5 : 3}
                markerEnd={`url(#${danger ? badId : goodId})`}
              />
              <g transform={`translate(${(460 + branch.x) / 2}, 168)`}>
                <rect x="-28" y="-12" width="56" height="22" rx="8" fill={STAGE} stroke={color} strokeWidth="1.5" />
                <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight={800} fill={color} fontFamily={MONO} style={{ direction: "ltr" }}>
                  {branch.mode}
                </text>
              </g>
              <g {...activate(() => setSpot(branch.mode), branch.mode)}>
                <rect
                  x={branch.x - 125}
                  y="214"
                  width="250"
                  height="156"
                  rx="18"
                  fill={danger ? "#4c0519" : "#064e3b"}
                  stroke={color}
                  strokeWidth={selected ? 4 : 2}
                />
                <text x={branch.x} y="246" textAnchor="middle" fontSize="13" fontWeight={800} fill={danger ? "#fecdd3" : "#d1fae5"} style={{ direction: "rtl" }}>
                  {danger ? "خطر" : "مناسب"}
                </text>
                {badgeLines.map((line, lineIndex) => (
                  <text
                    key={line}
                    x={branch.x}
                    y={278 + lineIndex * 24}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight={800}
                    fill="#f8fafc"
                    style={{ direction: "rtl" }}
                  >
                    {line}
                  </text>
                ))}
              </g>
            </g>
          );
        })}
      </DiagramFrame>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.mode} className={cn("rounded-2xl border p-4 text-sm leading-7", card.color, spot === card.key && "ring-2 ring-ink ring-offset-2")}>
            <div className="font-mono text-xs font-black opacity-80" dir="ltr">tool_choice = "{card.mode}"</div>
            <div className="mt-1 font-black">{card.data.badge}</div>
            <p className="mt-1 text-xs leading-6">{card.data.detail}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ─── 4. Multi-Step Agent Loop Simulator (while loop + max_iterations) ─── */
const AGENT_STEPS = [
  { iter: 1, tool: "get_last_order(user='islam')", result: '{"order_id": "A-1042"}', msg: "اللفة 1: الموديل جاب رقم آخر طلب للعميل" },
  { iter: 2, tool: "get_order_status(order_id='A-1042')", result: '{"status": "shipped", "eta": "2026-11-12"}', msg: "اللفة 2: استخدم النتيجة الأولى عشان يسأل عن حالة الشحن" },
  { iter: 3, tool: "send_email(to='islam@mail.com', body='A-1042 shipped')", result: '{"sent": true}', msg: "اللفة 3: بعت الإيميل بالبيانات الحقيقية" },
  { iter: 4, tool: "DONE (output_text)", result: '"بعتلك إيميل بحالة آخر طلب عندك (A-1042) وهو اتشحن وهيوصل 12 نوفمبر!"', msg: "اللفة 4: مفيش function_call تاني ← الحلقة بتقف!" },
];

const LOOP_CX = 400;
const LOOP_CY = 340;
const LOOP_R = 188;

function loopSize(n: number, big: boolean) {
  const w = (n >= 6 ? 108 : n >= 5 ? 116 : n >= 4 ? 128 : 142) + (big ? 8 : 0);
  const h = (n >= 5 ? 52 : 58) + (big ? 6 : 0);
  return { w, h };
}

function loopTrim(n: number) {
  const { w } = loopSize(n, true);
  const half = Math.asin(Math.min(0.92, (w / 2 + 18) / LOOP_R));
  return Math.min(half, Math.PI / n - 0.18);
}

function loopArc(i: number, n: number) {
  const trim = loopTrim(n);
  const a0 = -Math.PI / 2 + (2 * Math.PI * i) / n + trim;
  const a1 = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / n - trim;
  const x0 = LOOP_CX + LOOP_R * Math.cos(a0);
  const y0 = LOOP_CY + LOOP_R * Math.sin(a0);
  const x1 = LOOP_CX + LOOP_R * Math.cos(a1);
  const y1 = LOOP_CY + LOOP_R * Math.sin(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return {
    d: `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${LOOP_R} ${LOOP_R} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    mid: (a0 + a1) / 2,
  };
}

function shortTool(tool: string) {
  if (tool.startsWith("DONE")) return "DONE";
  const name = tool.split("(")[0] ?? tool;
  if (name === "get_last_order") return "last_order";
  if (name === "get_order_status") return "order_status";
  if (name === "send_email") return "send_email";
  return name;
}

export function AgentLoopSim() {
  const [maxIter, setMaxIter] = useState(5);
  const [infiniteBug, setInfiniteBug] = useState(false);
  const [step, setStep] = useState(0);
  const rawId = useId();
  const arrowId = svgId("loop-arrow", rawId);
  const hotId = svgId("loop-hot", rawId);
  const brakeId = svgId("loop-brake", rawId);

  const effectiveSteps = infiniteBug
    ? Array.from({ length: maxIter }, (_, i) => ({
        iter: i + 1,
        tool: "get_order_status(order_id='A-1042')",
        result: '{"error": "timeout, retry"}',
        msg: `اللفة ${i + 1}: الموديل بيحاول تاني عشان السيرفر بيرجع خطأ...`,
      }))
    : AGENT_STEPS.slice(0, Math.min(AGENT_STEPS.length, maxIter));

  const stoppedEarly = !infiniteBug && maxIter < 4;
  const n = effectiveSteps.length;
  const safe = Math.min(step, Math.max(0, n - 1));
  const brakeHot = infiniteBug && safe === n - 1;
  const brakeWarn = stoppedEarly && safe === n - 1;
  const brakeDone = !infiniteBug && !stoppedEarly && safe === n - 1 && effectiveSteps[safe]?.tool.startsWith("DONE");
  const returnArc = loopArc(n - 1, n);
  const brakeR = LOOP_R + 96;
  const brake = {
    x: LOOP_CX + brakeR * Math.cos(returnArc.mid),
    y: LOOP_CY + brakeR * Math.sin(returnArc.mid),
  };
  const brakeStroke = brakeHot ? ROSE : brakeWarn ? AMBER : brakeDone ? EMERALD : "#94a3b8";
  const brakeFill = brakeHot ? "#9f1239" : brakeWarn ? "#78350f" : brakeDone ? "#064e3b" : "#1e293b";

  return (
    <Panel title="🔁 محاكي الـ Agent Loop (لما دالة تجرّ دالة داخل حلقة while)" badge="حماية max_iterations">
      <div className="mb-3 rounded-xl bg-slate-100 p-3 text-sm font-bold text-ink">
        👤 سؤال مركّب: «ابعتلي إيميل بحالة آخر طلب عندي» — محتاج 3 دوال ورا بعض!
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <Slider label="الحد الأقصى للّفات (max_iterations)" value={maxIter} min={1} max={6} onChange={(v) => { setMaxIter(v); setStep(0); }} unit="لفة" />
        <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold">
          <input
            type="checkbox"
            checked={infiniteBug}
            onChange={(e) => {
              setInfiniteBug(e.target.checked);
              setStep(0);
            }}
          />
          <span>💥 حاكي Infinite Loop (المطبخ بيرجّع Timeout كل مرة)</span>
        </label>
      </div>

      <DiagramFrame viewBox="0 0 780 700" minWidth={560} maxWidth={640} label="حلقة while فيها عقد لكل لفة وفرامل max_iterations">
        <defs>
          <Marker id={arrowId} color="#64748b" />
          <Marker id={hotId} color={TEAL} />
          <Marker id={brakeId} color={brakeStroke} />
        </defs>
        <circle cx={LOOP_CX} cy={LOOP_CY} r={LOOP_R} fill="none" stroke="#1e293b" strokeWidth="12" />
        {Array.from({ length: n }, (_, i) => {
          const arc = loopArc(i, n);
          const isReturn = i === n - 1;
          const traveled = i < safe;
          const stroke = isReturn ? brakeStroke : traveled ? TEAL : "#475569";
          return (
            <path
              key={i}
              d={arc.d}
              fill="none"
              stroke={stroke}
              strokeWidth={isReturn ? 3.5 : traveled ? 3.5 : 2}
              strokeDasharray={isReturn ? "7 6" : undefined}
              markerEnd={`url(#${isReturn ? brakeId : traveled ? hotId : arrowId})`}
            />
          );
        })}
        <g className={brakeHot ? "animate-pulse" : undefined} transform={`translate(${brake.x}, ${brake.y})`} style={{ pointerEvents: "none" }}>
          <rect x={-92} y={-17} width="184" height="34" rx="12" fill={brakeFill} stroke={brakeStroke} strokeWidth="2" />
          <rect x={-80} y={-7} width="4" height="14" rx="1" fill={brakeStroke} />
          <rect x={-72} y={-7} width="4" height="14" rx="1" fill={brakeStroke} />
          <text x="16" y="4" textAnchor="middle" fontSize="12" fontWeight={800} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
            max_iterations
          </text>
        </g>
        <text x={LOOP_CX} y={LOOP_CY - 8} textAnchor="middle" fontSize="22" fontWeight={900} fill={AMBER} fontFamily={MONO} style={{ direction: "ltr" }}>
          while
        </text>
        <text x={LOOP_CX} y={LOOP_CY + 18} textAnchor="middle" fontSize="14" fontWeight={800} fill="#e2e8f0" fontFamily={MONO} style={{ direction: "ltr" }}>
          {safe + 1} / {n}
        </text>
        <text x={LOOP_CX} y={LOOP_CY + 40} textAnchor="middle" fontSize="12" fontWeight={700} fill={infiniteBug ? ROSE : "#94a3b8"} style={{ direction: "rtl" }}>
          {infiniteBug ? "تكرار timeout" : "اضغط أي لفة"}
        </text>
        {effectiveSteps.map((s, i) => {
          const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
          const big = i === safe;
          const { w, h } = loopSize(n, big);
          const x = LOOP_CX + LOOP_R * Math.cos(a) - w / 2;
          const y = LOOP_CY + LOOP_R * Math.sin(a) - h / 2;
          const past = i < safe;
          const done = !infiniteBug && s.tool.startsWith("DONE");
          const fill = big ? (done ? "#064e3b" : infiniteBug ? "#4c0519" : "#78350f") : past ? "#134e4a" : "#1e293b";
          const stroke = big ? (done ? EMERALD : infiniteBug ? ROSE : AMBER) : past ? TEAL : "#334155";
          const name = shortTool(s.tool);
          return (
            <g key={`${s.iter}-${i}`} {...activate(() => setStep(i), `اللفة ${s.iter}`)}>
              <rect x={x} y={y} width={w} height={h} rx="14" fill={fill} stroke={stroke} strokeWidth={big ? 3 : 1.5} />
              <text x={x + w / 2} y={y + (infiniteBug ? 18 : 22)} textAnchor="middle" fontSize="12" fontWeight={900} fill={AMBER} fontFamily={MONO} style={{ direction: "ltr" }}>
                #{s.iter}
              </text>
              <text x={x + w / 2} y={y + (infiniteBug ? 34 : 40)} textAnchor="middle" fontSize="11" fontWeight={700} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
                {name}
              </text>
              {infiniteBug && (
                <text x={x + w / 2} y={y + h - 8} textAnchor="middle" fontSize="10" fontWeight={800} fill={ROSE} fontFamily={MONO} style={{ direction: "ltr" }}>
                  timeout
                </text>
              )}
            </g>
          );
        })}
      </DiagramFrame>

      <div className="mt-4 space-y-2">
        {effectiveSteps.map((s, i) => (
          <div
            key={i}
            onClick={() => setStep(i)}
            className={cn(
              "cursor-pointer rounded-2xl border p-3 text-xs transition",
              i <= step ? "border-teal-300 bg-teal-50 text-teal-950" : "border-slate-200 bg-white text-slate-500"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span>{s.msg}</span>
              <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-amber-300" dir="ltr">
                {s.tool}
              </code>
            </div>
            {i <= step && (
              <div className="mt-1.5 font-mono text-[11px] text-emerald-800" dir="ltr">
                ↳ result: {s.result}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setStep((s) => Math.min(effectiveSteps.length - 1, s + 1))}
            disabled={step >= effectiveSteps.length - 1}
            className="rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-35"
          >
            اللفة الجاية في while ←
          </button>
          <button onClick={() => setStep(0)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold">
            إعادة
          </button>
        </div>
        {infiniteBug && step === effectiveSteps.length - 1 && (
          <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-900">
            🛡️ max_iterations={maxIter} أنقذ رصيدك ووقف الحلقة!
          </span>
        )}
        {stoppedEarly && step === effectiveSteps.length - 1 && (
          <span className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-black text-amber-900">
            ⚠️ max_iterations={maxIter} قليل — المهمة وقفت قبل ما الإيميل يتبعت!
          </span>
        )}
      </div>
    </Panel>
  );
}

/* ─── 5. Tool Overload & Context Budget Radar ─── */
export function ToolOverloadRadar() {
  const [count, setCount] = useState(12);
  const usedPct = Math.min(88, Math.round((count * 75) / 80));
  const accuracy = count <= 10 ? 97 : count <= 20 ? 91 : count <= 35 ? 74 : 52;
  const tone = count <= 20 ? "good" : count <= 35 ? "warn" : "bad";
  const toneColor = tone === "good" ? EMERALD : tone === "warn" ? AMBER : ROSE;
  const status =
    count <= 20
      ? { label: "🟢 النطاق المثالي (10–20 أداة)", cls: "bg-emerald-50 border-emerald-300 text-emerald-950" }
      : count <= 35
      ? { label: "🟡 زحمة أدوات — الموديل بدأ يحتار", cls: "bg-amber-50 border-amber-300 text-amber-950" }
      : { label: "🔴 خطر! استخدم Tool Retrieval (درس 50)", cls: "bg-rose-50 border-rose-300 text-rose-950" };

  const donut = { cx: 220, cy: 156, r: 104 };
  const C = 2 * Math.PI * donut.r;
  const toolsLen = (usedPct / 100) * C;
  const chatLen = C - toolsLen;
  const gauge = { cx: 600, cy: 196, r: 86 };
  const gaugeLen = Math.PI * gauge.r;
  const accAng = Math.PI * (1 - accuracy / 100);
  const nx = gauge.cx + Math.cos(accAng) * (gauge.r - 16);
  const ny = gauge.cy - Math.sin(accAng) * (gauge.r - 16);
  const band = count <= 20 ? 0 : count <= 35 ? 1 : 2;
  const presets = [
    { count: 12, label: "مثالي", sub: "≤ 20", x: 36 },
    { count: 28, label: "زحمة", sub: "21–35", x: 306 },
    { count: 48, label: "خطر", sub: "> 35", x: 576 },
  ];

  return (
    <Panel title="📡 رادار زحمة الأدوات وميزانية الـ Context Window" badge={`${count} أداة نشطة`}>
      <Slider label="عدد الأدوات المبعوتة في tools=[...]" value={count} min={1} max={60} onChange={setCount} unit="أداة" />

      <div className="mt-4 space-y-3">
        <DiagramFrame viewBox="0 0 860 370" minWidth={640} label="دونات لحصة الأدوات من السياق ومؤشر لدقة الاختيار">
          <circle
            cx={donut.cx}
            cy={donut.cy}
            r={donut.r}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="26"
            strokeDasharray={`${chatLen} ${C}`}
            strokeDashoffset={-toolsLen}
            transform={`rotate(-90 ${donut.cx} ${donut.cy})`}
            style={{ transition: "stroke-dasharray 220ms linear, stroke-dashoffset 220ms linear" }}
          />
          <circle
            cx={donut.cx}
            cy={donut.cy}
            r={donut.r}
            fill="none"
            stroke={toneColor}
            strokeWidth="26"
            strokeDasharray={`${toolsLen} ${C}`}
            transform={`rotate(-90 ${donut.cx} ${donut.cy})`}
            style={{ transition: "stroke-dasharray 220ms linear, stroke 220ms linear" }}
          />
          <text x={donut.cx} y={donut.cy - 4} textAnchor="middle" fontSize="34" fontWeight={900} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
            {usedPct}%
          </text>
          <text x={donut.cx} y={donut.cy + 22} textAnchor="middle" fontSize="13" fontWeight={800} fill="#cbd5e1" style={{ direction: "rtl" }}>
            حصة الأدوات
          </text>

          <path d={upperSemi(gauge.cx, gauge.cy, gauge.r)} fill="none" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          <path
            d={upperSemi(gauge.cx, gauge.cy, gauge.r)}
            fill="none"
            stroke={toneColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(accuracy / 100) * gaugeLen} ${gaugeLen}`}
            style={{ transition: "stroke-dasharray 220ms linear, stroke 220ms linear" }}
          />
          <line x1={gauge.cx} y1={gauge.cy} x2={nx} y2={ny} stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
          <circle cx={gauge.cx} cy={gauge.cy} r="5" fill="#f8fafc" />
          <text x={gauge.cx} y={gauge.cy + 28} textAnchor="middle" fontSize="22" fontWeight={900} fill={toneColor} fontFamily={MONO} style={{ direction: "ltr" }}>
            ~{accuracy}%
          </text>
          <text x={gauge.cx} y={gauge.cy + 50} textAnchor="middle" fontSize="13" fontWeight={800} fill="#e2e8f0" style={{ direction: "rtl" }}>
            دقة اختيار الأداة
          </text>

          {presets.map((preset, index) => {
            const on = band === index;
            return (
              <g key={preset.label} {...activate(() => setCount(preset.count), preset.label)}>
                <rect
                  x={preset.x}
                  y="300"
                  width="248"
                  height="52"
                  rx="14"
                  fill={on ? "#1e293b" : "#0b1220"}
                  stroke={on ? toneColor : "#334155"}
                  strokeWidth={on ? 2.5 : 1.5}
                />
                <text x={preset.x + 124} y="322" textAnchor="middle" fontSize="14" fontWeight={800} fill={on ? toneColor : "#e2e8f0"} style={{ direction: "rtl" }}>
                  {preset.label}
                </text>
                <text x={preset.x + 124} y="340" textAnchor="middle" fontSize="11" fontWeight={700} fill="#94a3b8" fontFamily={MONO} style={{ direction: "ltr" }}>
                  {preset.sub}
                </text>
              </g>
            );
          })}
        </DiagramFrame>

        <div className="flex justify-between text-[11px] text-slate-500">
          <span>القوس الملون = تعريفات الدوال (المنيو)</span>
          <span>القوس الأزرق = مساحة سؤال العميل والمحادثة</span>
        </div>

        <div className={cn("flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3.5 text-sm font-bold", status.cls)}>
          <span>{status.label}</span>
          <span className="font-mono text-xs" dir="ltr">Tool Pick Accuracy: ~{accuracy}%</span>
        </div>
      </div>
    </Panel>
  );
}

/* ─── 6. Python Visual Stepper (**kwargs unpacking + next() pointer) ─── */
export function PythonVisualStepper() {
  const [tab, setTab] = useState<"kwargs" | "next">("kwargs");
  const [extraKey, setExtraKey] = useState(false);
  const [hasCall, setHasCall] = useState(true);
  const [withDefault, setWithDefault] = useState(true);
  const [ptr, setPtr] = useState(0);
  const rawId = useId();
  const goodId = svgId("py-good", rawId);
  const badId = svgId("py-bad", rawId);

  const stepsArr = hasCall
    ? [{ type: "thought", icon: "💭" }, { type: "function_call", icon: "📞" }, { type: "text", icon: "💬" }]
    : [{ type: "thought", icon: "💭" }, { type: "text", icon: "💬" }];

  const curItem = stepsArr[ptr];
  const matched = curItem?.type === "function_call";
  const atEndWithoutMatch = !hasCall && ptr === stepsArr.length - 1;
  const boxW = 210;
  const gap = 36;
  const total = stepsArr.length * boxW + (stepsArr.length - 1) * gap;
  const origin = (920 - total) / 2;
  const tipX = origin + ptr * (boxW + gap) + boxW / 2;
  const animatedX = useTween(tipX, 380);

  return (
    <Panel title="🔬 تفكيك بايثون بالبطيء (أنيميشن **kwargs و next للمبتدئ)" badge="تعلّم بصري">
      <div className="mb-4 flex gap-2">
        <Pill active={tab === "kwargs"} onClick={() => setTab("kwargs")} className="font-mono text-xs">
          1. **call.arguments
        </Pill>
        <Pill active={tab === "next"} onClick={() => setTab("next")} className="font-mono text-xs">
          2. next(...) Pointer
        </Pill>
      </div>

      {tab === "kwargs" ? (
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={extraKey} onChange={(e) => setExtraKey(e.target.checked)} />
            <span>جرّب تضيف مفتاح زيادة <code dir="ltr">"hack": True</code> جوه القاموس</span>
          </label>
          <DiagramFrame viewBox="0 0 920 340" minWidth={700} label="تفكيك القاموس بالنجمتين وجدار TypeError">
            <defs>
              <Marker id={goodId} color={TEAL} />
              <Marker id={badId} color={ROSE} />
            </defs>
            <g {...activate(() => setExtraKey((v) => !v), "بدّل المفتاح الزيادة")}>
              <rect x="24" y="28" width="280" height="210" rx="18" fill="#1e293b" stroke={extraKey ? ROSE : AMBER} strokeWidth="2.5" />
              <text x="44" y="58" fontSize="13" fontWeight={800} fill={AMBER} fontFamily={MONO} style={{ direction: "ltr" }}>
                call.arguments
              </text>
              <text x="44" y="88" fontSize="16" fontWeight={700} fill="#e2e8f0" fontFamily={MONO} style={{ direction: "ltr" }}>
                {"{"}
              </text>
              <text x="64" y="116" fontSize="14" fontWeight={700} fill={EMERALD} fontFamily={MONO} style={{ direction: "ltr" }}>
                "order_id": "A-1042"
              </text>
              <text x="64" y="148" fontSize="14" fontWeight={800} fill={extraKey ? ROSE : "#64748b"} fontFamily={MONO} style={{ direction: "ltr" }}>
                {extraKey ? '"hack": True' : '"hack": ?'}
              </text>
              <text x="44" y="180" fontSize="16" fontWeight={700} fill="#e2e8f0" fontFamily={MONO} style={{ direction: "ltr" }}>
                {"}"}
              </text>
              <text x="164" y="214" textAnchor="middle" fontSize="12" fontWeight={700} fill="#94a3b8" style={{ direction: "rtl" }}>
                اضغط القاموس يبدّل hack
              </text>
            </g>
            <path d="M 304 120 L 500 120" fill="none" stroke={TEAL} strokeWidth="3" markerEnd={`url(#${goodId})`} />
            <g style={{ pointerEvents: "none" }}>
              <rect x="360" y="92" width="84" height="28" rx="8" fill={STAGE} stroke={TEAL} />
              <text x="402" y="112" textAnchor="middle" fontSize="16" fontWeight={900} fill={TEAL} fontFamily={MONO} style={{ direction: "ltr" }}>
                **
              </text>
            </g>
            <rect x="500" y="28" width="396" height="150" rx="18" fill="#1e293b" stroke={TEAL} strokeWidth="2" />
            <text x="522" y="60" fontSize="14" fontWeight={800} fill={TEAL} fontFamily={MONO} style={{ direction: "ltr" }}>
              def lookup_order(order_id)
            </text>
            <rect x="522" y="80" width="250" height="32" rx="8" fill="#064e3b" />
            <text x="534" y="102" fontSize="13" fontWeight={800} fill={EMERALD} fontFamily={MONO} style={{ direction: "ltr" }}>
              order_id = "A-1042"
            </text>
            <text x="698" y="148" textAnchor="middle" fontSize="13" fontWeight={700} fill="#d1fae5" style={{ direction: "rtl" }}>
              الفتحة الوحيدة استلمت القيمة الصح
            </text>
            <path
              d="M 250 160 C 360 160, 390 276, 500 276"
              fill="none"
              stroke={ROSE}
              strokeWidth="3"
              markerEnd={extraKey ? `url(#${badId})` : undefined}
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={extraKey ? 0 : 100}
              style={{ transition: "stroke-dashoffset 420ms ease" }}
            />
            <g>
              <rect x="500" y="220" width="396" height="96" rx="16" fill={extraKey ? "#4c0519" : "#111827"} stroke={extraKey ? ROSE : "#334155"} strokeWidth={extraKey ? 3 : 1.5} />
              <text x="698" y="258" textAnchor="middle" fontSize="18" fontWeight={900} fill={extraKey ? "#fecdd3" : "#64748b"} fontFamily={MONO} style={{ direction: "ltr" }}>
                TypeError
              </text>
              <text x="698" y="286" textAnchor="middle" fontSize="13" fontWeight={700} fill={extraKey ? "#ffe4e6" : "#475569"} style={{ direction: "rtl" }}>
                {extraKey ? "السهم الأحمر خبط في الحيطة: مفيش فتحة لـ hack" : "الحيطة مستنية مفتاح زيادة"}
              </text>
            </g>
          </DiagramFrame>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={hasCall}
                onChange={(e) => {
                  setHasCall(e.target.checked);
                  setPtr(0);
                }}
              />
              الموديل رجّع <code dir="ltr">function_call</code>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={withDefault} onChange={(e) => setWithDefault(e.target.checked)} />
              استخدم <code dir="ltr">default=None</code>
            </label>
          </div>

          <DiagramFrame viewBox="0 0 920 250" minWidth={680} label="صناديق steps ومؤشر next المتحرك">
            {stepsArr.map((item, i) => {
              const x = origin + i * (boxW + gap);
              const current = i === ptr;
              const call = item.type === "function_call";
              const stroke = current ? (call ? EMERALD : AMBER) : "#334155";
              const fill = current ? (call ? "#064e3b" : "#78350f") : "#1e293b";
              return (
                <g key={`${item.type}-${i}`} {...activate(() => setPtr(i), `steps[${i}]`)}>
                  <rect x={x} y="24" width={boxW} height="132" rx="18" fill={fill} stroke={stroke} strokeWidth={current ? 3 : 1.5} />
                  <text x={x + boxW / 2} y="58" textAnchor="middle" fontSize="22" fill="#f8fafc">
                    {item.icon}
                  </text>
                  <text x={x + boxW / 2} y="86" textAnchor="middle" fontSize="14" fontWeight={800} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
                    steps[{i}]
                  </text>
                  <text x={x + boxW / 2} y="112" textAnchor="middle" fontSize="13" fontWeight={700} fill="#cbd5e1" fontFamily={MONO} style={{ direction: "ltr" }}>
                    type: "{item.type}"
                  </text>
                  <text x={x + boxW / 2} y="136" textAnchor="middle" fontSize="12" fontWeight={800} fill={current ? (call ? EMERALD : AMBER) : "#64748b"} style={{ direction: "rtl" }}>
                    {current ? "المؤشر هنا" : "اضغط تنقل المؤشر"}
                  </text>
                </g>
              );
            })}
            <g transform={`translate(${animatedX}, 176)`} style={{ pointerEvents: "none" }}>
              <polygon points="0,0 -12,16 12,16" fill={AMBER} stroke={INK} strokeWidth="1" />
              <text y="34" textAnchor="middle" fontSize="11" fontWeight={800} fill={AMBER} fontFamily={MONO} style={{ direction: "ltr" }}>
                next()
              </text>
            </g>
          </DiagramFrame>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => setPtr((p) => (p + 1) % stepsArr.length)}
                className="rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white"
              >
                حرّك مؤشر next() خطوة ←
              </button>
              <button onClick={() => setPtr(0)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold">
                ابدأ من الأول
              </button>
            </div>
            <div className="text-xs font-bold">
              {matched
                ? "✅ لقى function_call ووقف فوراً (Lazy — مكمّلش لباقي القائمة)!"
                : atEndWithoutMatch
                ? withDefault
                  ? "✅ وصل للآخر وما لقاش — رجّع None بأمان!"
                  : "💥 وصل للآخر وما لقاش — ضرب StopIteration!"
                : "لسه بيدور — العنصر ده مش function_call..."}
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ─── 7. Parallel Function Calling Lab (Smart Home) ─── */
export function ParallelCallLab() {
  const [impl, setImpl] = useState<"buggy" | "fixed">("buggy");
  const [ran, setRan] = useState(false);
  const rawId = useId();
  const idleId = svgId("par-idle", rawId);
  const goodId = svgId("par-good", rawId);
  const badId = svgId("par-bad", rawId);

  const calls = [
    { id: "c1", name: "dim_lights", arg: "level=20%", icon: "💡", label: "توطية النور" },
    { id: "c2", name: "start_music", arg: "playlist='party'", icon: "🎵", label: "تشغيل المزيكا" },
    { id: "c3", name: "set_ac", arg: "temp=21", icon: "❄️", label: "تبريد التكييف" },
  ];
  const xs = [756, 450, 144];

  return (
    <Panel title="🏠 معمل النداء المتوازي (Parallel Calling — سيناريو البيت الذكي)" badge="next() vs for loop">
      <div className="mb-3 rounded-xl bg-slate-100 p-3 text-sm font-bold text-ink">
        👤 المستخدم: «حوّل البيت لحفلة!» ← الموديل رجّع <b>3 أوامر في نفس الرد</b> (لفة واحدة!).
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Pill active={impl === "buggy"} onClick={() => { setImpl("buggy"); setRan(false); }} className="text-xs">
          ❌ كود next() (بيمسك أول أمر بس)
        </Pill>
        <Pill active={impl === "fixed"} onClick={() => { setImpl("fixed"); setRan(false); }} className="text-xs">
          ✅ كود for loop (بينفّذ الكل)
        </Pill>
        <button
          onClick={() => setRan(true)}
          className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-ink hover:bg-amber-300"
        >
          ▶ نفّذ أوامر الحفلة
        </button>
      </div>

      <DiagramFrame viewBox="0 0 900 490" minWidth={680} label="تفرع ثلاث أدوات من Gemini ثم تجميع function_result">
        <defs>
          <Marker id={idleId} color="#64748b" />
          <Marker id={goodId} color={EMERALD} />
          <Marker id={badId} color={ROSE} />
        </defs>
        <rect x="170" y="16" width="560" height="58" rx="16" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.5" />
        <text x="450" y="50" textAnchor="middle" fontSize="16" fontWeight={800} fill="#f8fafc" style={{ direction: "rtl" }}>
          «حوّل البيت لحفلة!»
        </text>
        <path d="M 450 74 L 450 108" fill="none" stroke="#94a3b8" strokeWidth="2.5" markerEnd={`url(#${idleId})`} />
        <g {...activate(() => setRan(true), "نفّذ أوامر الحفلة")}>
          <rect x="325" y="108" width="250" height="64" rx="16" fill={ran ? "#134e4a" : "#1e293b"} stroke={ran ? TEAL : "#94a3b8"} strokeWidth="2" />
          <text x="450" y="136" textAnchor="middle" fontSize="16" fontWeight={800} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
            Gemini
          </text>
          <text x="450" y="156" textAnchor="middle" fontSize="12" fontWeight={700} fill="#94a3b8" style={{ direction: "rtl" }}>
            اضغط تنفّذ · 3 function_call
          </text>
        </g>
        {calls.map((c, i) => {
          const x = xs[i];
          const executed = ran && (impl === "fixed" || i === 0);
          const skipped = ran && impl === "buggy" && i > 0;
          const stroke = executed ? EMERALD : skipped ? ROSE : "#64748b";
          const marker = executed ? goodId : skipped ? badId : idleId;
          return (
            <g key={c.id}>
              <path
                d={`M 450 172 C 450 210, ${x} 210, ${x} 248`}
                fill="none"
                stroke={stroke}
                strokeWidth={executed ? 3.5 : 2.5}
                strokeDasharray={skipped ? "7 6" : undefined}
                markerEnd={`url(#${marker})`}
              />
              <path
                d={`M ${x} 348 C ${x} 378, 450 378, 450 408`}
                fill="none"
                stroke={stroke}
                strokeWidth={executed ? 3.5 : 2.5}
                strokeDasharray={skipped ? "7 6" : undefined}
                markerEnd={`url(#${marker})`}
                opacity={ran ? 1 : 0.45}
              />
              <rect x={x - 110} y="248" width="220" height="100" rx="16" fill={executed ? "#064e3b" : skipped ? "#4c0519" : "#1e293b"} stroke={stroke} strokeWidth="2" />
              <text x={x} y="278" textAnchor="middle" fontSize="20" fill="#f8fafc">
                {c.icon}
              </text>
              <text x={x} y="302" textAnchor="middle" fontSize="14" fontWeight={800} fill="#f8fafc" style={{ direction: "rtl" }}>
                {c.label}
              </text>
              <text x={x} y="324" textAnchor="middle" fontSize="11" fontWeight={700} fill="#cbd5e1" fontFamily={MONO} style={{ direction: "ltr" }}>
                {c.name}
              </text>
              {skipped && (
                <g transform={`translate(${x + 86}, 268)`}>
                  <circle r="12" fill="#be123c" />
                  <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                </g>
              )}
              {executed && (
                <g transform={`translate(${x + 86}, 268)`}>
                  <circle r="12" fill="#047857" />
                  <path d="M -5 0 L -1 4 L 5 -5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          );
        })}
        {impl === "buggy" && (
          <g style={{ pointerEvents: "none" }}>
            <rect x="600" y="196" width="168" height="26" rx="8" fill="#9f1239" />
            <text x="684" y="214" textAnchor="middle" fontSize="12" fontWeight={800} fill="#ffffff" fontFamily={MONO} style={{ direction: "ltr" }}>
              next() stops here
            </text>
          </g>
        )}
        <rect x="170" y="408" width="560" height="64" rx="16" fill="#0b1220" stroke={ran ? (impl === "fixed" ? EMERALD : AMBER) : "#334155"} strokeWidth="2" />
        <text x="450" y="436" textAnchor="middle" fontSize="14" fontWeight={800} fill="#f8fafc" fontFamily={MONO} style={{ direction: "ltr" }}>
          {ran ? (impl === "fixed" ? "function_result = [c1, c2, c3]" : "function_result = [c1]") : "function_result = []"}
        </text>
        <text x="450" y="456" textAnchor="middle" fontSize="12" fontWeight={700} fill="#94a3b8" style={{ direction: "rtl" }}>
          {ran ? (impl === "fixed" ? "التلاتة اتجمّعوا في قائمة واحدة" : "next وقفت بعد أول نتيجة") : "لسه مفيش نتائج"}
        </text>
      </DiagramFrame>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {calls.map((c, i) => {
          const executed = ran && (impl === "fixed" || i === 0);
          const skipped = ran && impl === "buggy" && i > 0;
          return (
            <div
              key={c.id}
              className={cn(
                "rounded-2xl border-2 p-4 text-center transition",
                executed ? "border-emerald-400 bg-emerald-50 text-emerald-950" : skipped ? "border-rose-300 bg-rose-50 text-rose-950" : "border-slate-200 bg-white"
              )}
            >
              <div className="text-2xl">{c.icon}</div>
              <div className="mt-1 font-extrabold">{c.label}</div>
              <div className="font-mono text-[11px] text-slate-600" dir="ltr">
                {c.name}({c.arg}) · id="{c.id}"
              </div>
              <div className="mt-2 text-xs font-black">
                {!ran ? "⏳ مستنّي التنفيذ" : executed ? `✅ اتنفّذ ورجّع result(${c.id})` : "❌ اتنسى! (next وقفت عند c1)"}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
