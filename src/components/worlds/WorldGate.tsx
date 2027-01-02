"use client";
/* eslint-disable @next/next/no-img-element */
import { motion } from "motion/react";
import { useMemo } from "react";
import type { WorldSrc } from "../../../content/worlds";
import type { WorldProgress } from "@/lib/worlds";

/** One standing gate: painted doors on real hinges, light leaking from the seam, and the player's progress built into it.
 * `open` is 0 (shut), 0.12 (ajar, when chosen) or 1 (swung wide). */
export function WorldGate({ w, p, focused, open, charge }: { w: WorldSrc; p?: WorldProgress; focused: boolean; open: 0 | 0.12 | 1; charge: boolean }) {
  const [l, t, r, b] = w.door, dw = r - l, dh = b - t, cx = (l + r) / 2, cy = (t + b) / 2; const src = `/art/worlds/${w.id}`; const lit = !!w.href; const glow = p?.started ? 2 + (12 * p.pct) / 100 : lit ? 1.5 : 0;
  const motes = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ x: 22 + ((i * 37) % 56), y: 45 + ((i * 29) % 45), dx: ((i * 23) % 40) - 20, dy: -40 - ((i * 17) % 70), d: 5 + (i % 4) * 1.4 })), []);
  const leaf = (s: "L" | "R") => (
    <motion.div className="absolute top-0 h-full w-1/2 overflow-hidden" style={{ [s === "L" ? "left" : "right"]: 0, transformOrigin: s === "L" ? "0% 50%" : "100% 50%" }} initial={false}
      animate={open === 1 ? { rotateY: (s === "L" ? 1 : -1) * 80, opacity: [1, 1, 1, 0] } : { rotateY: (s === "L" ? 1 : -1) * open * 90, opacity: 1 }} transition={open === 1 ? { duration: 1.15, ease: [0.55, 0, 0.2, 1], opacity: { duration: 1.15, times: [0, 0.5, 0.75, 1] } } : { duration: 0.35 }}>
      <img src={`${src}-closed.webp`} alt="" draggable={false} className="absolute max-w-none" style={{ width: `${(200 / dw) * 100}%`, height: `${(100 / dh) * 100}%`, left: `${-((s === "L" ? l : l + dw / 2) / (dw / 2)) * 100}%`, top: `${-(t / dh) * 100}%` }} />
    </motion.div>
  );
  return (
    <div className="relative aspect-[3/4] w-full">
      <div className="absolute inset-0" style={{ maskImage: "linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent), linear-gradient(180deg, transparent, #000 13%, #000 88%, transparent)", maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
        <img src={`${src}-${open === 1 ? "open" : "closed"}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
        {lit && <link rel="preload" as="image" href={`${src}-open.webp`} />}
        <div className="absolute overflow-hidden" style={{ left: `${l}%`, top: `${t}%`, width: `${dw}%`, height: `${dh}%`, perspective: 900, borderRadius: w.arch ? "50% 50% 0 0 / 34% 34% 0 0" : 0, visibility: open ? "visible" : "hidden", background: open === 1 ? undefined : `radial-gradient(ellipse at 50% 55%, #FFF6DC, ${w.tint} 38%, #2A1420 100%)` }}>{leaf("L")}{leaf("R")}</div>
        {glow > 0 && open !== 1 && <motion.span className="pointer-events-none absolute -translate-x-1/2 rounded-full mix-blend-screen" style={{ left: `${cx}%`, top: `${t + dh * 0.1}%`, height: `${dh * 0.88}%`, width: Math.max(1.5, glow * 0.45), background: `linear-gradient(180deg, transparent, ${w.tint} 12%, #FFF6DC 45%, ${w.tint} 90%, transparent)`, boxShadow: `0 0 ${10 + glow * 2}px ${glow * 0.7}px ${w.tint}bb, 0 0 ${40 + glow * 6}px ${glow * 2}px ${w.tint}66` }} animate={charge ? { opacity: 1, scaleX: 4 } : { opacity: [0.55, 1, 0.55], scaleX: 1 }} transition={charge ? { duration: 0.45 } : { duration: 4, repeat: Infinity }} />}
        {lit && <span className="pointer-events-none absolute h-[38%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen" style={{ left: `${cx}%`, top: `${t - 6}%`, background: `radial-gradient(circle, ${w.tint}66, transparent 66%)`, animation: "road-flicker 3.1s infinite" }} />}
        {open === 1 && <motion.span className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: `radial-gradient(circle at ${cx}% ${cy}%, #FFF6DC, ${w.tint}99 26%, transparent 60%)` }} initial={{ opacity: 0 }} animate={{ opacity: 0.95 }} transition={{ duration: 1.1 }} />}
      </div>
      {p?.studs && <svg viewBox="0 0 100 133.3" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>{Array.from({ length: p.studs.of }, (_, i) => { const a = Math.PI * (0.16 + (0.68 * i) / (p.studs!.of - 1)); const on = i < p.studs!.lit; const x = cx - Math.cos(a) * (dw / 2 + 5), y = (t + dh * 0.3) * 1.333 - Math.sin(a) * (dh * 0.3 * 1.333 + 4.5); return <circle key={i} cx={x} cy={y} r={on ? 1.7 : 1.3} fill={on ? "#FFE3A3" : "#1B1A24"} stroke={on ? w.tint : "#6B6678"} strokeWidth=".5" style={on ? { filter: `drop-shadow(0 0 2px ${w.tint})` } : undefined} />; })}</svg>}
      {p && p.pct >= 99.5 && <span className="pointer-events-none absolute bottom-[78%] left-1/2 h-[60%] w-[26%] -translate-x-1/2 [clip-path:polygon(42%_100%,58%_100%,100%_0,0_0)]" style={{ background: `linear-gradient(0deg, ${w.tint}cc, transparent)` }} />}
      {lit && motes.map((m, i) => <span key={i} className="pointer-events-none absolute h-[3px] w-[3px] rounded-full" style={{ left: `${m.x}%`, top: `${m.y}%`, background: w.tint, boxShadow: `0 0 7px ${w.tint}`, ["--dx" as string]: `${m.dx}px`, ["--dy" as string]: `${m.dy}px`, animation: `road-mote ${m.d}s linear ${-i * 0.8}s infinite` }} />)}
      {focused && <motion.span key={`ring-${charge}`} className="pointer-events-none absolute left-1/2 top-1/2 -ml-[38%] -mt-[38%] aspect-square w-[76%] rounded-full border-2" style={{ borderColor: w.tint, boxShadow: `0 0 26px ${w.tint}` }} initial={charge ? { scale: 1.5, opacity: 0 } : { scale: 0.7, opacity: 0.85 }} animate={charge ? { scale: 0.1, opacity: 1 } : { scale: 1.35, opacity: 0 }} transition={{ duration: charge ? 0.45 : 0.9, ease: charge ? "easeIn" : "easeOut" }} />}
    </div>
  );
}
