import { useId, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

const STAGE = "#0b1220";
const INK = "#111827";
const TEAL = "#2dd4bf";
const AMBER = "#fbbf24";
const ROSE = "#fb7185";
const MUTED = "#94a3b8";
const LINE = "#334155";

type Phase = "idle" | "queued" | "running" | "done" | "failed";

function press(run: () => void, label: string) {
  return {
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    onClick: run,
    onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        run();
      }
    },
    style: { cursor: "pointer" } as const,
    className: "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]",
  };
}

function Frame({
  viewBox,
  label,
  minWidth,
  children,
}: {
  viewBox: string;
  label: string;
  minWidth: number;
  children: ReactNode;
}) {
  const [, , width, height] = viewBox.split(" ").map(Number);
  return (
    <div className="overflow-x-auto rounded-2xl bg-[#0b1220]">
      <svg
        viewBox={viewBox}
        role="group"
        aria-label={label}
        className="h-auto w-full"
        style={{
          minWidth,
          aspectRatio: `${width} / ${height}`,
          direction: "ltr",
          fontFamily: '"Cairo", "Segoe UI", Tahoma, sans-serif',
        }}
      >
        <rect width={width} height={height} fill={STAGE} />
        {children}
      </svg>
    </div>
  );
}

function Marker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M 1 1.5 L 11 6 L 1 10.5 Z" fill={color} />
    </marker>
  );
}

function localX(event: MouseEvent<SVGRectElement>) {
  const svg = event.currentTarget.ownerSVGElement;
  const matrix = svg?.getScreenCTM();
  if (!svg || !matrix) return null;
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(matrix.inverse()).x;
}

function Station({
  x,
  y,
  w,
  h,
  kicker,
  title,
  sub,
  active,
  done,
  fill,
  onPick,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  kicker: string;
  title: string;
  sub?: string;
  active: boolean;
  done: boolean;
  fill?: string;
  onPick: () => void;
}) {
  return (
    <g {...press(onPick, `${kicker} ${title}`)} opacity={done || active ? 1 : 0.72}>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={fill ?? (active ? "#134e4a" : INK)} stroke={active ? AMBER : done ? TEAL : LINE} strokeWidth={active ? 3 : 1.5} />
      <text x={x + 16} y={y + 24} fill={TEAL} fontSize={12} fontWeight={700}>
        {kicker}
      </text>
      <text x={x + w / 2} y={y + (sub ? 46 : 54)} textAnchor="middle" fill="#f8fafc" fontSize={16} fontWeight={800}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + 68} textAnchor="middle" fill={MUTED} fontSize={12} style={{ direction: "ltr", unicodeBidi: "isolate" }}>
          {sub}
        </text>
      )}
    </g>
  );
}

export function PlatformDiagram({
  step,
  phase,
  loop,
  dupes,
  onPick,
}: {
  step: number;
  phase: Phase;
  loop: boolean;
  dupes: number;
  onPick: (index: number, phase?: Phase) => void;
}) {
  const marker = `platform-arrow-${useId().replace(/:/g, "")}`;
  const lit = (index: number) => step >= index;
  const workerFill = phase === "failed" ? "#3f1219" : phase === "done" ? "#064e3b" : phase === "running" ? "#134e4a" : INK;
  return (
    <Frame viewBox="0 0 960 440" minWidth={720} label="مسار منصة الملفات: طالب، رابط، مدخلات، حدث، طابور، معالجة، مخرجات، حالة">
      <defs>
        <Marker id={marker} color={TEAL} />
      </defs>
      <path d="M246 71 H310" fill="none" stroke={lit(1) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M520 71 H584" fill="none" stroke={lit(2) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M699 114 V168" fill="none" stroke={lit(3) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M584 210 H520" fill="none" stroke={lit(4) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M310 210 H246" fill="none" stroke={lit(4) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M141 252 V300" fill="none" stroke={lit(5) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      <path d="M286 343 H360" fill="none" stroke={lit(5) ? TEAL : LINE} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
      {loop && (
        <g>
          <path d="M161 386 V418 H920 V210 H814" fill="none" stroke={ROSE} strokeWidth={2.5} strokeDasharray="7 6" markerEnd={`url(#${marker})`} />
          <text x={900} y={408} textAnchor="end" fill="#fecdd3" fontSize={12} fontWeight={700}>
            نفس البادئة تعيد الحدث
          </text>
        </g>
      )}
      {dupes > 0 && (
        <g>
          <circle cx={732} cy={141} r={12} fill="#3f1219" stroke={ROSE} strokeWidth={2} />
          <text x={732} y={145} textAnchor="middle" fill="#fecdd3" fontSize={11} fontWeight={800}>
            {dupes > 9 ? "9+" : dupes}
          </text>
        </g>
      )}
      <Station x={36} y={28} w={210} h={86} kicker="01" title="الطالب" sub="يطلب الرفع" active={step === 0} done={lit(0)} onPick={() => onPick(0, "idle")} />
      <Station x={310} y={28} w={210} h={86} kicker="02" title="الرابط المؤقت" sub="Backend" active={step === 1} done={lit(1)} onPick={() => onPick(1, "idle")} />
      <Station x={584} y={28} w={230} h={86} kicker="03" title="المدخلات" sub="S3 input" active={step === 2} done={lit(2)} onPick={() => onPick(2, "idle")} />
      <Station x={584} y={168} w={230} h={84} kicker="04" title="حدث الرفع" sub="at-least-once" active={step === 3} done={lit(3)} onPick={() => onPick(3, "queued")} />
      <Station x={310} y={168} w={210} h={84} kicker="05" title="الطابور" sub="SQS" active={step === 4 && phase !== "running"} done={lit(4)} onPick={() => onPick(4, "queued")} />
      <Station
        x={36}
        y={168}
        w={210}
        h={84}
        kicker="06"
        title="المعالجة"
        sub="Worker"
        active={step === 4 && phase === "running"}
        done={lit(4)}
        fill={step >= 4 ? workerFill : undefined}
        onPick={() => onPick(4, "running")}
      />
      <Station x={36} y={300} w={250} h={86} kicker="07" title="المخرجات" sub="S3 output" active={step === 5} done={lit(5)} onPick={() => onPick(5, "done")} />
      <Station x={360} y={300} w={280} h={86} kicker="08" title="الحالة للطالب" sub="queued · running · done · failed" active={step === 5} done={lit(5)} onPick={() => onPick(5, "done")} />
    </Frame>
  );
}

const RULER_X = 48;
const RULER_W = 784;
const RULER_MAX = 5400;
const RULER_STANDARD = 1800;

function rulerX(seconds: number) {
  const clamped = Math.min(RULER_MAX, Math.max(0, seconds));
  return RULER_X + (clamped / RULER_MAX) * RULER_W;
}

export function LambdaRuler({ seconds, onPick }: { seconds: number; onPick: (seconds: number) => void }) {
  const clip = `lambda-ruler-${useId().replace(/:/g, "")}`;
  const markerX = rulerX(seconds);
  const overStandard = seconds > RULER_STANDARD;
  const duration = seconds % 60 === 0 ? `${seconds / 60} دقيقة` : `${seconds.toLocaleString("en-US")} ث`;
  function pickFromBar(event: MouseEvent<SVGRectElement>) {
    const x = localX(event);
    if (x === null) return;
    const ratio = Math.min(1, Math.max(0, (x - RULER_X) / RULER_W));
    onPick(Math.max(1, Math.round(ratio * RULER_MAX)));
  }
  return (
    <Frame viewBox="0 0 880 188" minWidth={640} label="مسطرة مدة Lambda: 30 دقيقة للدالة العادية و90 دقيقة للاستدعاء غير المتزامن على Managed Instances">
      <defs>
        <clipPath id={clip}>
          <rect x={RULER_X} y={78} width={RULER_W} height={28} rx={14} />
        </clipPath>
      </defs>
      <text x={RULER_X} y={36} fill="#e2e8f0" fontSize={14} fontWeight={800}>
        سقف المدة
      </text>
      <text x={RULER_X + RULER_W} y={36} textAnchor="end" fill={overStandard ? AMBER : TEAL} fontSize={13} fontWeight={700}>
        {duration} · {overStandard ? "بره السقف العادي" : "جوه السقف العادي"}
      </text>
      <g clipPath={`url(#${clip})`}>
        <rect x={RULER_X} y={78} width={rulerX(RULER_STANDARD) - RULER_X} height={28} fill="#115e59" />
        <rect x={rulerX(RULER_STANDARD)} y={78} width={rulerX(RULER_MAX) - rulerX(RULER_STANDARD)} height={28} fill="#9a3412" />
      </g>
      <rect x={RULER_X} y={78} width={RULER_W} height={28} fill="transparent" style={{ cursor: "pointer" }} onClick={pickFromBar} />
      <text x={(RULER_X + rulerX(RULER_STANDARD)) / 2} y={97} textAnchor="middle" fill="#ccfbf1" fontSize={12} fontWeight={700}>
        عادي
      </text>
      <text x={(rulerX(RULER_STANDARD) + RULER_X + RULER_W) / 2} y={97} textAnchor="middle" fill="#ffedd5" fontSize={12} fontWeight={700}>
        Managed Instances
      </text>
      {[
        { sec: 0, label: "0" },
        { sec: 1800, label: "30 د" },
        { sec: 5400, label: "90 د" },
      ].map((tick) => (
        <g key={tick.sec} {...press(() => onPick(Math.max(1, tick.sec)), tick.label)}>
          <line x1={rulerX(tick.sec)} y1={74} x2={rulerX(tick.sec)} y2={112} stroke="#64748b" strokeWidth={1.5} />
          <text x={rulerX(tick.sec)} y={132} textAnchor="middle" fill={MUTED} fontSize={12} fontWeight={700}>
            {tick.label}
          </text>
        </g>
      ))}
      <g {...press(() => onPick(2400), "جرّب 40 دقيقة")}>
        <line x1={rulerX(2400)} y1={70} x2={rulerX(2400)} y2={116} stroke={AMBER} strokeWidth={2} />
        <rect x={rulerX(2400) - 28} y={140} width={56} height={22} rx={11} fill="#422006" stroke={AMBER} />
        <text x={rulerX(2400)} y={155} textAnchor="middle" fill="#fde68a" fontSize={11} fontWeight={800}>
          40 د
        </text>
      </g>
      <line x1={markerX} y1={62} x2={markerX} y2={118} stroke="#f8fafc" strokeWidth={2} />
      <circle cx={markerX} cy={92} r={7} fill={AMBER} stroke="#f8fafc" strokeWidth={2} />
    </Frame>
  );
}

const LIFE_X = 48;
const LIFE_W = 784;
const LIFE_SPAN = 400;

function lifeX(day: number) {
  const clamped = Math.min(LIFE_SPAN, Math.max(0, day));
  return LIFE_X + (clamped / LIFE_SPAN) * LIFE_W;
}

const LIFE_BANDS = [
  { fill: "#115e59", label: "Standard" },
  { fill: "#075985", label: "Standard-IA" },
  { fill: "#9a3412", label: "Flexible" },
  { fill: "#4c1d95", label: "Deep" },
] as const;

export function LifecycleTimeline({
  age,
  ia,
  glacier,
  deep,
  label,
  ordered,
  onAge,
}: {
  age: number;
  ia: number;
  glacier: number;
  deep: number;
  label: string;
  ordered: boolean;
  onAge: (day: number) => void;
}) {
  const clip = `life-track-${useId().replace(/:/g, "")}`;
  const cursor = lifeX(age);
  const cuts = ordered ? [0, ia, glacier, deep, LIFE_SPAN] : [0, LIFE_SPAN];
  function pickFromBar(event: MouseEvent<SVGRectElement>) {
    const x = localX(event);
    if (x === null) return;
    const ratio = Math.min(1, Math.max(0, (x - LIFE_X) / LIFE_W));
    onAge(Math.round(ratio * LIFE_SPAN));
  }
  return (
    <Frame viewBox="0 0 880 228" minWidth={640} label="عمر الكائن على قاعدة Lifecycle، وفئة Glacier Instant Retrieval في حارة مستقلة">
      <defs>
        <clipPath id={clip}>
          <rect x={LIFE_X} y={72} width={LIFE_W} height={32} rx={16} />
        </clipPath>
      </defs>
      <text x={LIFE_X} y={28} fill="#e2e8f0" fontSize={14} fontWeight={800}>
        عمر الكائن على القاعدة
      </text>
      <text x={LIFE_X + LIFE_W} y={28} textAnchor="end" fill="#fef3c7" fontSize={12} fontWeight={700} style={{ direction: "ltr", unicodeBidi: "isolate" }}>
        {age} يوم · {label}
      </text>
      <g clipPath={`url(#${clip})`}>
        {cuts.slice(0, -1).map((start, index) => {
          const end = cuts[index + 1] ?? LIFE_SPAN;
          const x = lifeX(start);
          const width = Math.max(0, lifeX(end) - x);
          const band = ordered ? LIFE_BANDS[index] : undefined;
          return (
            <g key={`${start}-${end}`}>
              <rect x={x} y={72} width={width} height={32} fill={band?.fill ?? "#3f1219"} />
              {band && width > 88 && (
                <text x={x + width / 2} y={93} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight={700} style={{ direction: "ltr", unicodeBidi: "isolate" }}>
                  {band.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <rect x={LIFE_X} y={72} width={LIFE_W} height={32} fill="transparent" style={{ cursor: "pointer" }} onClick={pickFromBar} />
      {[
        { day: 30, name: "IA" },
        { day: 90, name: "Flexible" },
        { day: 180, name: "Deep" },
      ].map((tick) => (
        <g key={tick.day}>
          <line x1={lifeX(tick.day)} y1={66} x2={lifeX(tick.day)} y2={110} stroke={AMBER} strokeWidth={1.5} />
          <text x={lifeX(tick.day)} y={126} textAnchor="middle" fill="#fde68a" fontSize={11} fontWeight={700}>
            {tick.day}
          </text>
        </g>
      ))}
      <line x1={cursor} y1={58} x2={cursor} y2={112} stroke="#f8fafc" strokeWidth={2} />
      <circle cx={cursor} cy={88} r={7} fill={AMBER} stroke="#f8fafc" strokeWidth={2} />
      <text x={LIFE_X} y={148} fill={MUTED} fontSize={11}>
        العلامات ٣٠ و ٩٠ و ١٨٠ هي الحدود الدنيا من جدول الفئات
      </text>
      <rect x={LIFE_X} y={164} width={LIFE_W} height={46} rx={14} fill="#1e1b4b" stroke="#a78bfa" />
      <text x={LIFE_X + 16} y={184} fill="#ddd6fe" fontSize={13} fontWeight={800} style={{ direction: "ltr", unicodeBidi: "isolate" }}>
        Glacier Instant Retrieval
      </text>
      <text x={LIFE_X + 16} y={202} fill="#c4b5fd" fontSize={12}>
        حارة مستقلة: مللي ثانية، حد أدنى ٩٠ يوم، من غير Restore
      </text>
    </Frame>
  );
}
