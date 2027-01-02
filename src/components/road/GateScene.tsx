"use client";
/* eslint-disable @next/next/no-img-element */
import { motion, useAnimationControls } from "motion/react";
import { useEffect, useMemo } from "react";

/** Where the two door leaves sit inside each 3:4 scene, in % (left, top, right, bottom). */
export const DOOR: Record<string, [number, number, number, number]> = {
  cottage: [28, 28, 73.4, 73.6], workshop: [29.5, 29, 75.5, 75.5], market: [29, 31, 71.5, 83], mill: [50, 31, 90.8, 76.5], wells: [32.5, 25, 68.4, 70],
};

/** A real gate: painted doors that swing on their hinges, bolts that slam across on each miss, a lantern
 * that burns lower, and drifting motes. `children` (the keeper) stands on the ground in front of it. */
export function GateScene({ place, tint, misses, open, slam, children }: { place: string; tint: string; misses: number; open: 0 | 0.12 | 1; slam: number; children: React.ReactNode }) {
  const [l, t, r, b] = DOOR[place]; const w = r - l, h = b - t, cx = (l + r) / 2; const arch = place !== "workshop" && place !== "market"; const src = `/art/agents/gates/${place}`;
  const shake = useAnimationControls();
  useEffect(() => { if (slam) void shake.start({ x: [0, -11, 9, -7, 5, -2, 0], y: [0, 4, -3, 2, 0, 0, 0], transition: { duration: 0.55 } }); }, [slam, shake]);
  const motes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: (i * 61) % 100, y: 35 + ((i * 37) % 60), dx: ((i * 29) % 50) - 25, dy: -50 - ((i * 17) % 90), d: 5 + (i % 5) * 1.6, s: 2 + (i % 3) })), []);
  const dark = open === 1 ? 0 : misses === 0 ? 0.08 : misses === 1 ? 0.34 : 0.58;
  const leaf = (side: "L" | "R") => (
    <motion.div className="absolute top-0 h-full w-1/2 overflow-hidden" style={{ [side === "L" ? "left" : "right"]: 0, transformOrigin: side === "L" ? "0% 50%" : "100% 50%", backfaceVisibility: "visible" }}
      initial={false} animate={open === 1 ? { rotateY: (side === "L" ? 1 : -1) * 80, opacity: [1, 1, 1, 0] } : { rotateY: (side === "L" ? 1 : -1) * open * 90, opacity: 1 }} transition={open === 1 ? { duration: 1.9, ease: [0.5, 0, 0.2, 1], opacity: { duration: 1.9, times: [0, 0.5, 0.72, 1] } } : { duration: 0.35 }}>
      <img src={`${src}-closed.webp`} alt="" className="absolute max-w-none" style={{ width: `${(100 / (w / 2)) * 100}%`, height: `${(100 / h) * 100}%`, left: `${-((side === "L" ? l : l + w / 2) / (w / 2)) * 100}%`, top: `${-(t / h) * 100}%` }} />
      <motion.span className="absolute inset-0 bg-black" animate={{ opacity: open * 0.55 }} transition={{ duration: open === 1 ? 1.6 : 0.3 }} />
    </motion.div>
  );
  return (
    <motion.div animate={shake} className="relative mx-auto aspect-[3/4] w-full" style={{ maxWidth: "calc((100dvh - var(--panel, 250px)) * 0.75)" }}>
      <div className="absolute inset-0 overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent), linear-gradient(180deg, transparent, #000 7%, #000 90%, transparent)", maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
        <img src={`${src}-${open === 1 ? "open" : "closed"}.webp`} alt="" className="absolute inset-0 h-full w-full" />
        <link rel="preload" as="image" href={`${src}-open.webp`} />
        {/* the doors */}
        <div className="absolute" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, perspective: 900, borderRadius: arch ? "50% 50% 0 0 / 38% 38% 0 0" : 0, overflow: "hidden", visibility: open ? "visible" : "hidden", background: open === 1 ? undefined : `radial-gradient(ellipse at 50% 60%, #FFF1C9, ${tint} 40%, #1A0D18 100%)` }}>{leaf("L")}{leaf("R")}</div>
        {/* bolts: one more for every miss */}
        <div className="absolute overflow-hidden" style={{ left: `${l - 7}%`, top: `${t}%`, width: `${w + 14}%`, height: `${h}%` }}>
          {[0, 1].map((i) => (
            <motion.div key={i} className="absolute left-0 h-[7.5%] w-full" style={{ top: `${[56, 30][i]}%` }} initial={false} animate={{ x: open !== 1 && misses > i ? "0%" : i ? "115%" : "-115%" }} transition={{ type: "spring", stiffness: 520, damping: 24, delay: 0.05 }}>
              <span className="absolute inset-0 rounded-[5px] border border-black/70 bg-[linear-gradient(180deg,#9A93A4,#4B4757_42%,#1F1D28)] shadow-[0_7px_14px_#000c,inset_0_2px_0_#ffffff44]" />
              {[6, 28, 50, 72, 94].map((x) => <span key={x} className="absolute top-1/2 h-[34%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#D8D2DE,#45414F)]" style={{ left: `${x}%` }} />)}
            </motion.div>
          ))}
        </div>
        {/* light: the lantern gutters as misses add up; the way through floods gold when it opens */}
        <motion.div className="pointer-events-none absolute inset-0 bg-[#0A0418]" animate={{ opacity: dark }} transition={{ duration: 0.8 }} />
        <motion.div className="pointer-events-none absolute top-[21%] h-[46%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen" style={{ left: `${cx}%`, background: `radial-gradient(circle, ${tint}77, ${tint}22 38%, transparent 68%)`, animation: "road-flicker 2.6s infinite" }} animate={{ scale: open === 1 ? 1.7 : [1, 0.68, 0.4][misses] ?? 0.4 }} transition={{ duration: 0.8 }} />
        {misses > 0 && open !== 1 && <motion.div key={slam} className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,transparent_30%,#7A1030)]" initial={{ opacity: 0.85 }} animate={{ opacity: misses > 1 ? [0.85, 0.42, 0.55, 0.42] : 0.16 }} transition={{ duration: 1.5 }} />}
        <motion.div className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: `radial-gradient(ellipse at ${cx}% 58%, #FFE7AE, #FFB86255 30%, transparent 58%)` }} initial={false} animate={{ opacity: open === 1 ? [0, 0.8, 0.38] : 0 }} transition={{ duration: 2 }} />
        {motes.map((m, i) => <span key={i} className="pointer-events-none absolute rounded-full" style={{ left: `${m.x}%`, top: `${m.y}%`, width: m.s, height: m.s, background: open === 1 ? "#FFF0C0" : tint, boxShadow: `0 0 8px ${tint}`, ["--dx" as string]: `${m.dx}px`, ["--dy" as string]: `${m.dy}px`, animation: `road-mote ${open === 1 ? m.d / 2.4 : m.d}s linear ${-i * 0.9}s infinite` }} />)}
      </div>
      {children}
    </motion.div>
  );
}
