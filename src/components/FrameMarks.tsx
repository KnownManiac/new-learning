"use client";
import { motion } from "motion/react";
import type { Mark } from "@/lib/client/useTutor";

const COL: Record<string, string> = { amber: "#F2B95A", cyan: "#6FD3E8", rose: "#FF7A8A", green: "#9BD27A", violet: "#B9A2F0" };

/** Old Quill's marks drawn over the paused frame. viewBox is 1600x900 (16:9), marks are fractions. */
export function FrameMarks({ marks }: { marks: Mark[] }) {
  const W = 1600, H = 900;
  const draw = { hidden: { pathLength: 0, opacity: 0 }, show: (i: number) => ({ pathLength: 1, opacity: 1, transition: { delay: i * 0.25, duration: 0.6, ease: "easeOut" as const } }) };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        {Object.entries(COL).map(([k, c]) => (
          <marker key={k} id={`head-${k}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>
        ))}
      </defs>
      {marks.map((m, i) => {
        const c = COL[m.color ?? "amber"] ?? COL.amber; const key = m.color ?? "amber";
        const x = m.x * W, y = m.y * H, x2 = (m.x2 ?? m.x) * W, y2 = (m.y2 ?? m.y) * H;
        const common = { stroke: c, strokeWidth: 7, fill: "none", strokeLinecap: "round" as const, filter: "url(#glow)", initial: "hidden", animate: "show", custom: i, variants: draw };
        if (m.kind === "circle") {
          const r = (m.r ?? 0.06) * W;
          // A hand-drawn loop that overshoots its start, like a real marker circle.
          const d = `M ${x + r} ${y} A ${r} ${r * 0.92} 0 1 1 ${x + r * 0.95} ${y - r * 0.3}`;
          return <g key={i}><motion.path d={d} {...common} />{m.text && <Label x={x} y={y - r - 18} text={m.text} c={c} i={i} />}</g>;
        }
        if (m.kind === "arrow") return <g key={i}><motion.path d={`M ${x} ${y} Q ${(x + x2) / 2 + (y2 - y) * 0.15} ${(y + y2) / 2 - (x2 - x) * 0.15} ${x2} ${y2}`} {...common} markerEnd={`url(#head-${key})`} />{m.text && <Label x={x} y={y - 18} text={m.text} c={c} i={i} />}</g>;
        if (m.kind === "box") return <g key={i}><motion.rect x={Math.min(x, x2)} y={Math.min(y, y2)} width={Math.abs(x2 - x)} height={Math.abs(y2 - y)} rx={14} {...common} />{m.text && <Label x={(x + x2) / 2} y={Math.min(y, y2) - 18} text={m.text} c={c} i={i} />}</g>;
        if (m.kind === "underline") return <g key={i}><motion.path d={`M ${x} ${y} Q ${(x + x2) / 2} ${y + 10} ${x2} ${y}`} {...common} />{m.text && <Label x={(x + x2) / 2} y={y + 44} text={m.text} c={c} i={i} />}</g>;
        return <Label key={i} x={x} y={y} text={m.text ?? ""} c={c} i={i} />;
      })}
    </svg>
  );
}

function Label({ x, y, text, c, i }: { x: number; y: number; text: string; c: string; i: number }) {
  return (
    <motion.text x={x} y={y} textAnchor="middle" initial={{ opacity: 0, y: y + 8 }} animate={{ opacity: 1, y }} transition={{ delay: i * 0.25 + 0.4 }}
      style={{ font: "700 40px Kalam, cursive", paintOrder: "stroke" }} fill={c} stroke="#0B1426" strokeWidth={8}>{text}</motion.text>
  );
}
