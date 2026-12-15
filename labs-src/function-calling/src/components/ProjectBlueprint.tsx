import { useEffect, useState } from "react";
import { Panel } from "./ui";
import { cn } from "../utils/cn";

type NodeId = "chat" | "api" | "menu" | "gemini" | "guard" | "fn" | "db";

type NodeSpec = {
  id: NodeId;
  step: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  en: string;
  build: string;
  ban: string;
};

const NODES: NodeSpec[] = [
  {
    id: "chat",
    step: 1,
    x: 48,
    y: 168,
    w: 196,
    h: 76,
    title: "الشات",
    en: "Chat UI",
    build: "صندوق يكتب فيه العميل سؤاله، ويستلم جملة عادية في الآخر.",
    ban: "مفتاح Gemini مايتحطش هنا. الفرونت مش بيشوف الداتابيز ولا بينفّذ دوال.",
  },
  {
    id: "api",
    step: 2,
    x: 340,
    y: 78,
    w: 250,
    h: 70,
    title: "الأوركسترا",
    en: "Your API",
    build: "الدالة اللي بتستقبل السؤال، تبعت اللفة الأولى، تستنى النتيجة، وتبعت اللفة التانية.",
    ban: "متطبعش output_text بعد اللفة الأولى وتفتكر إن الموديل خلّص.",
  },
  {
    id: "gemini",
    step: 3,
    x: 708,
    y: 150,
    w: 204,
    h: 76,
    title: "Gemini",
    en: "model",
    build: "نداء واحد لـ interactions.create. الموديل يقرر: يرد كلام، ولا يكتب function_call.",
    ban: "ممنوع تديله باسورد الداتابيز أو تخليه يشغّل الدالة. هو بيطلب، مش بينفّذ.",
  },
  {
    id: "menu",
    step: 4,
    x: 340,
    y: 172,
    w: 250,
    h: 70,
    title: "المنيو",
    en: "tools",
    build: "JSON فيه اسم الدالة ووصفها و parameters. ده العقد اللي الموديل شايفه.",
    ban: "كود lookup_order مش بيتحط جوه المنيو. الموديل مش بيقرا جسم الدالة.",
  },
  {
    id: "guard",
    step: 5,
    x: 340,
    y: 268,
    w: 250,
    h: 70,
    title: "المراجعة",
    en: "validate",
    build: "تتأكد إن اسم الدالة من المنيو، وإن call_id هو اللي رجع، وإن المدخلات متوقعة.",
    ban: "متبعتش arguments لـ eval، ومتنفّذش نداء اسمه مش في القائمة.",
  },
  {
    id: "fn",
    step: 6,
    x: 328,
    y: 400,
    w: 140,
    h: 74,
    title: "الدالة",
    en: "handler",
    build: "lookup_order على سيرفرك. تقرأ وترجّع قاموس، وكودك هو اللي بيناديها.",
    ban: "الموديل مالوش سطر يوصل للدالة دي غير ورقة الطلب.",
  },
  {
    id: "db",
    step: 7,
    x: 488,
    y: 400,
    w: 140,
    h: 74,
    title: "الداتابيز",
    en: "orders",
    build: "جدول الطلبات. الدالة بس هي اللي بتقراه، وبعد مراجعة إن العميل صاحب الطلب.",
    ban: "مفيش سهم من Gemini للجدول. الحيطة دي جزء من الخطة مش زينة.",
  },
];

const EDGES: { id: string; d: string; step: number; tone: "ok" | "stop" }[] = [
  { id: "q", d: "M244 206 C 290 206, 310 113, 340 113", step: 2, tone: "ok" },
  { id: "turn1", d: "M590 113 C 640 113, 660 188, 708 188", step: 3, tone: "ok" },
  { id: "menu", d: "M465 148 V172", step: 4, tone: "ok" },
  { id: "call", d: "M708 210 C 660 250, 620 290, 590 303", step: 5, tone: "ok" },
  { id: "run", d: "M430 338 C 410 370, 400 390, 398 400", step: 6, tone: "ok" },
  { id: "read", d: "M468 437 H488", step: 7, tone: "ok" },
  { id: "wall", d: "M810 226 C 900 320, 760 470, 668 450", step: 7, tone: "stop" },
  { id: "back", d: "M328 450 C 250 470, 200 300, 244 240", step: 8, tone: "ok" },
];

const TRAIL: NodeId[] = ["chat", "api", "gemini", "guard", "fn", "db", "fn", "api", "chat"];
const LAST = 8;

function center(id: NodeId) {
  const n = NODES.find((item) => item.id === id)!;
  return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
}

export function ProjectBlueprint() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    if (!playing) return;
    if (step >= LAST) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((current) => Math.min(LAST, current + 1)), 1000);
    return () => clearTimeout(timer);
  }, [playing, step]);

  useEffect(() => {
    const revealed = [...NODES].reverse().find((node) => node.step <= step);
    if (revealed) setSelected(revealed.id);
  }, [step]);

  useEffect(() => {
    if (step < LAST) return;
    const timer = setInterval(() => setHop((value) => (value + 1) % TRAIL.length), 850);
    return () => clearInterval(timer);
  }, [step]);

  const active = NODES.find((node) => node.id === selected);
  const packet = step >= LAST ? center(TRAIL[hop]) : null;

  function focus(id: NodeId) {
    const node = NODES.find((item) => item.id === id)!;
    setPlaying(false);
    setStep((current) => Math.max(current, node.step));
    setSelected(id);
  }

  return (
    <Panel title="مخطط المشروع قبل أول سطر" badge={step === 0 ? "ورقة فاضية" : `خطوة ${step} / ${LAST}`}>
      <p className="mb-4 text-sm leading-7 text-slate-600">
        المطلوب: بوت يرد على «طلبي وصل لفين؟» من غير ما Gemini يشوف الداتابيز. المخطط ده هيكل النظام، مش كود.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          onClick={() => {
            if (step >= LAST) setStep(0);
            setPlaying((value) => !value);
          }}
          className="rounded-xl bg-teal-700 px-4 py-1.5 text-xs font-black text-white hover:bg-teal-800"
        >
          {playing ? "إيقاف الرسم" : step === 0 ? "ابدأ الرسم" : step >= LAST ? "ارسم من الأول" : "كمّل الرسم"}
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setStep((current) => Math.max(0, current - 1));
          }}
          disabled={step === 0}
          className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
        >
          خطوة ورا
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setStep((current) => Math.min(LAST, current + 1));
          }}
          disabled={step >= LAST}
          className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-ink disabled:opacity-35"
        >
          خطوة قدام
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-[#0b1220]">
        <svg viewBox="0 0 960 540" className="h-auto min-w-[680px] w-full" role="img" aria-label="مخطط هيكل مشروع بوت الطلبات">
          <defs>
            <pattern id="bp-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#1e293b" />
            </pattern>
            <marker id="bp-ok" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0 0 L7 3 L0 6 Z" fill="#2dd4bf" />
            </marker>
            <filter id="bp-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="960" height="540" fill="url(#bp-dots)" />

          <Zone x={24} y={36} w={268} h={476} title="عند العميل" on={step >= 1} />
          <Zone x={308} y={36} w={344} h={476} title="عندك على السيرفر" on={step >= 2} />
          <Zone x={684} y={36} w={252} h={250} title="عند Gemini" on={step >= 3} />

          {step >= 7 && (
            <g>
              <line x1="668" y1="370" x2="668" y2="500" stroke="#fb7185" strokeWidth="3" strokeDasharray="6 5" />
              <text x="668" y="362" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">حيطة</text>
            </g>
          )}

          {step >= 3 && (
            <text x="810" y="330" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">
              ممنوع يدخل المطبخ
            </text>
          )}
          {step >= 8 && (
            <text x="175" y="360" textAnchor="middle" fill="#99f6e4" fontSize="12" fontWeight="700">
              الرد للعميل
            </text>
          )}

          {EDGES.map((edge) => {
            const shown = step >= edge.step;
            const stopped = edge.tone === "stop";
            return (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke={stopped ? "#fb7185" : "#2dd4bf"}
                strokeWidth={stopped ? 2.5 : 3}
                pathLength={100}
                strokeDasharray={stopped ? "6 5" : "100"}
                markerEnd={!stopped && shown ? "url(#bp-ok)" : undefined}
                opacity={shown ? 1 : 0}
                style={{
                  strokeDashoffset: shown && !stopped ? 0 : stopped ? 0 : 100,
                  transition: "stroke-dashoffset 0.7s ease, opacity 0.3s ease",
                }}
              />
            );
          })}

          {step >= 7 && (
            <g>
              <circle cx="690" cy="430" r="14" fill="#3f1219" stroke="#fb7185" strokeWidth="2" />
              <text x="690" y="435" textAnchor="middle" fill="#fecdd3" fontSize="16" fontWeight="800">✕</text>
            </g>
          )}

          {NODES.map((node) => {
            const shown = step >= node.step;
            const on = selected === node.id;
            return (
              <g
                key={node.id}
                onClick={() => focus(node.id)}
                className={shown ? "cursor-pointer" : "pointer-events-none"}
                opacity={shown ? 1 : 0}
                style={{ transition: "opacity 0.35s ease" }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="16"
                  fill={on ? "#134e4a" : "#111827"}
                  stroke={on ? "#fbbf24" : "#334155"}
                  strokeWidth={on ? 3 : 1.5}
                />
                <text x={node.x + node.w / 2} y={node.y + 32} textAnchor="middle" fill="#f8fafc" fontSize="16" fontWeight="800">
                  {node.title}
                </text>
                <text
                  x={node.x + node.w / 2}
                  y={node.y + 52}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="12"
                  style={{ direction: "ltr", unicodeBidi: "isolate" }}
                >
                  {node.en}
                </text>
              </g>
            );
          })}

          {packet && (
            <g filter="url(#bp-glow)" style={{ transform: `translate(${packet.x}px, ${packet.y}px)`, transition: "transform 0.7s ease" }}>
              <circle r="8" fill="#fbbf24" />
              <circle r="3" fill="#0f172a" />
            </g>
          )}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {NODES.map((node) => (
          <button
            key={node.id}
            onClick={() => focus(node.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-bold",
              selected === node.id ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-slate-700"
            )}
          >
            {node.step}. {node.title}
          </button>
        ))}
      </div>

      {active ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-7 text-teal-950">
            <div className="mb-1 font-black">هتبنيه</div>
            {active.build}
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-950">
            <div className="mb-1 font-black">مش جزء من الصندوق ده</div>
            {active.ban}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm font-bold text-slate-500">دوس «ابدأ الرسم» والهيكل هيظهر صندوق صندوق.</p>
      )}
    </Panel>
  );
}

function Zone({ x, y, w, h, title, on }: { x: number; y: number; w: number; h: number; title: string; on: boolean }) {
  return (
    <g opacity={on ? 1 : 0.35}>
      <rect x={x} y={y} width={w} height={h} rx="22" fill="#0f172a" stroke={on ? "#155e75" : "#1e293b"} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + 26} textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="800">
        {title}
      </text>
    </g>
  );
}
