"use client";
import { motion } from "motion/react";
import type { Mark } from "@/lib/client/useTutor";

// Tuned for the cream whiteboard the lessons are drawn on.
const COL: Record<string, string> = { amber: "#E8920F", cyan: "#148FB0", rose: "#E0405A", green: "#2F9A45", violet: "#7552D9" };
const SIZE = { s: 30, m: 40, l: 54 } as const;

/** Old Quill's marks, drawn live over the paused frame as he talks. viewBox is 1600x900 (16:9); marks are fractions.
 *  Each mark arrives with its own delay and duration, so strokes and handwriting appear in step with his voice. */
export function FrameMarks({ marks }: { marks: Mark[] }) {
  const W = 1600, H = 900;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="1.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
        {Object.entries(COL).map(([k, c]) => (
          <marker key={k} id={`head-${k}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>
        ))}
      </defs>
      {marks.map((m, idx) => <One key={m.i ?? idx} m={m} W={W} H={H} />)}
    </svg>
  );
}

function One({ m, W, H }: { m: Mark; W: number; H: number }) {
  const c = COL[m.color ?? "amber"] ?? COL.amber; const key = m.color && COL[m.color] ? m.color : "amber";
  const delay = m.delay ?? 0, dur = m.dur ?? 0.7;
  const x = m.x * W, y = m.y * H, x2 = (m.x2 ?? m.x) * W, y2 = (m.y2 ?? m.y) * H;
  const stroke = {
    stroke: c, strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, filter: "url(#glow)",
    initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { delay, duration: dur, ease: "easeInOut" as const }, opacity: { delay, duration: 0.01 } },
  };
  const tag = (tx: number, ty: number, d = delay + dur * 0.8) => m.text ? <Hand x={tx} y={ty} text={m.text} c={c} delay={d} size={SIZE[m.size ?? "s"]} anchor="middle" /> : null;
  switch (m.kind) {
    case "circle": {
      const r = (m.r ?? 0.06) * W;
      // A loop that overshoots its start, like a real marker circle.
      const d = `M ${x + r} ${y} C ${x + r} ${y - r * 0.6} ${x + r * 0.5} ${y - r} ${x} ${y - r} C ${x - r * 0.6} ${y - r} ${x - r} ${y - r * 0.5} ${x - r} ${y} C ${x - r} ${y + r * 0.6} ${x - r * 0.5} ${y + r * 0.95} ${x} ${y + r * 0.95} C ${x + r * 0.6} ${y + r * 0.95} ${x + r * 1.05} ${y + r * 0.5} ${x + r * 1.02} ${y - r * 0.05} L ${x + r * 0.9} ${y - r * 0.42}`;
      return <g><motion.path d={d} {...stroke} />{tag(x, y - r - 16)}</g>;
    }
    case "arrow":
      return <g><motion.path d={`M ${x} ${y} Q ${(x + x2) / 2 + (y2 - y) * 0.15} ${(y + y2) / 2 - (x2 - x) * 0.15} ${x2} ${y2}`} {...stroke} markerEnd={`url(#head-${key})`} />{tag(x, y + (y > y2 ? 40 : -18))}</g>;
    case "box":
      return <g><motion.path d={`M ${x} ${y} L ${x2} ${y + 3} L ${x2 - 2} ${y2} L ${x + 2} ${y2 - 2} Z`} {...stroke} />{tag((x + x2) / 2, Math.min(y, y2) - 16)}</g>;
    case "underline":
      return <g><motion.path d={`M ${x} ${y} Q ${(x + x2) / 2} ${y + 9} ${x2} ${y - 2}`} {...stroke} />{tag((x + x2) / 2, y + 42)}</g>;
    case "highlight":
      return (
        <motion.rect x={Math.min(x, x2)} y={Math.min(y, y2)} width={0} height={Math.abs(y2 - y)} rx={10} fill={c} fillOpacity={0.22}
          initial={{ width: 0 }} animate={{ width: Math.abs(x2 - x) }} transition={{ delay, duration: dur, ease: "easeOut" }} />
      );
    case "write":
      return <Hand x={x} y={y} text={m.text ?? ""} c={c} delay={delay} dur={dur} size={SIZE[m.size ?? "m"]} anchor="start" />;
    default:
      return <Hand x={x} y={y} text={m.text ?? ""} c={c} delay={delay} size={SIZE[m.size ?? "s"]} anchor="middle" />;
  }
}

/** Handwritten text that appears left to right, as if written with a marker. */
function Hand({ x, y, text, c, delay, dur, size, anchor }: { x: number; y: number; text: string; c: string; delay: number; dur?: number; size: number; anchor: "start" | "middle" }) {
  const w = text.length * size * 0.56 + 20; const d = dur ?? Math.min(1.6, 0.3 + text.length * 0.05);
  const left = anchor === "middle" ? x - w / 2 : x - 6;
  const id = `clip-${Math.round(x)}-${Math.round(y)}-${text.length}`;
  return (
    <g>
      <defs><clipPath id={id}><motion.rect x={left} y={y - size * 1.1} height={size * 1.6} initial={{ width: 0 }} animate={{ width: w }} transition={{ delay, duration: d, ease: "linear" }} /></clipPath></defs>
      <text x={x} y={y} textAnchor={anchor} clipPath={`url(#${id})`} style={{ font: `700 ${size}px Kalam, cursive`, paintOrder: "stroke" }} fill={c} stroke="#FBF8F0" strokeWidth={size / 6} strokeLinejoin="round">{text}</text>
    </g>
  );
}
