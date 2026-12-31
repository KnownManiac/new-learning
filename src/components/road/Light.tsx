"use client";
import { animate } from "motion/react";
import { useEffect, useState } from "react";

const MARKS = [40, 60, 80, 95];
/** The one ring everyone watches: how lit a place is, with its rank marks. Counts up from `from` when given. */
export function LightRing({ pct, value, from, tint, size = 84, big = false }: { pct: number; value: number; from?: { pct: number; value: number }; tint: string; size?: number; big?: boolean }) {
  const [v, setV] = useState({ p: from?.pct ?? pct, n: from?.value ?? value });
  const fp = from?.pct, fn = from?.value;
  useEffect(() => {
    if (fp === undefined || fn === undefined) { setV({ p: pct, n: value }); return; }
    const c = animate(0, 1, { duration: 1.5, delay: 0.35, ease: "easeOut", onUpdate: (k) => setV({ p: fp + (pct - fp) * k, n: fn + (value - fn) * k }) });
    return () => c.stop();
  }, [pct, value, fp, fn]);
  const w = size * 0.1, r = (size - w * 1.6) / 2, C = 2 * Math.PI * r, m = size / 2;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${Math.round(value)} light, ${Math.round(pct)} percent lit`}>
      <span className="absolute rounded-full" style={{ inset: size * 0.14, background: `radial-gradient(circle, ${tint}, transparent 72%)`, opacity: 0.08 + (v.p / 100) * 0.55 }} />
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <circle cx={m} cy={m} r={r} fill="none" stroke="rgba(255,255,255,.13)" strokeWidth={w} />
        <circle cx={m} cy={m} r={r} fill="none" stroke={tint} strokeWidth={w} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0.004, v.p / 100))} style={{ filter: `drop-shadow(0 0 ${2 + v.p / 9}px ${tint})` }} />
        {MARKS.map((k) => { const a = (k / 100) * 2 * Math.PI; return <circle key={k} cx={m + Math.cos(a) * r} cy={m + Math.sin(a) * r} r={size * 0.017 + 0.6} fill={v.p >= k ? "#2A1430" : "rgba(255,255,255,.55)"} />; })}
      </svg>
      <span className="absolute text-center font-[family-name:var(--font-label)] font-bold leading-none tabular-nums" style={{ fontSize: size * 0.27 }}>{Math.round(v.n)}{big && <span className="mt-1 block text-[11px] font-medium opacity-70">light</span>}</span>
    </span>
  );
}
