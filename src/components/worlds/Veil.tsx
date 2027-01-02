"use client";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const EV = "world-veil";
/** Covers the screen in a world's colour while the route changes, then lifts once the new page is there. */
export function raiseVeil(tint: string, to: string, ms = 450) { dispatchEvent(new CustomEvent(EV, { detail: { tint, to, ms } })); }

export function WorldVeil() {
  const path = usePathname(); const [v, setV] = useState<{ tint: string; to: string; ms: number } | null>(null);
  useEffect(() => { const h = (e: Event) => setV((e as CustomEvent).detail); addEventListener(EV, h); return () => removeEventListener(EV, h); }, []);
  useEffect(() => { if (!v) return; const t = setTimeout(() => setV(null), path.startsWith(v.to) ? 260 : 6000); return () => clearTimeout(t); }, [v, path]);
  return <AnimatePresence>{v && <motion.div key="veil" aria-hidden className="pointer-events-none fixed -inset-y-[70vh] inset-x-0 z-[90]" style={{ background: `radial-gradient(circle at 50% 50%, #FFF6DC, ${v.tint} 46%, #1a1024 130%)` }} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: v.ms / 1000, ease: "easeIn" } }} exit={{ opacity: 0, transition: { duration: 0.55 } }} />}</AnimatePresence>;
}
