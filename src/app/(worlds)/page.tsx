"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { WORLDS } from "../../../content/worlds";
import { raiseVeil } from "@/components/worlds/Veil";
import { WorldGate } from "@/components/worlds/WorldGate";
import { MusicToggle } from "@/components/Music";
import { api } from "@/lib/client/api";
import { fx, pick, setRoadAudio, speakClip, stopSpeaking } from "@/lib/client/roadVoice";
import type { WorldProgress } from "@/lib/worlds";
import type { Settings } from "@/lib/types";

type Phase = "choose" | "charge" | "strike" | "open";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The Crossing: every world's gate on one terrace. Choose one, and go through it. */
export default function Crossing() {
  const router = useRouter(); const [prog, setProg] = useState<Record<string, WorldProgress>>({}); const [ready, setReady] = useState(false);
  const [i, setI] = useState(0); const [phase, setPhase] = useState<Phase>("choose"); const [line, setLine] = useState<string | null>(null); const [last, setLast] = useState<string | null>(null); const [hint, setHint] = useState(false);
  const row = useRef<HTMLDivElement>(null); const items = useRef<(HTMLDivElement | null)[]>([]); const said = useRef(new Set<string>()); const timers = useRef<ReturnType<typeof setTimeout>[]>([]); const began = useRef(0); const gone = useRef(false); const first = useRef(true); const greeted = useRef(false);
  const stage = useAnimationControls(); const rattle = useAnimationControls(); const [origin, setOrigin] = useState("50% 45%");
  const w = WORLDS[i], p = prog[w.id];

  useEffect(() => {
    // Next keeps this page alive behind the others, so coming back has to start it afresh.
    gone.current = false; greeted.current = false; said.current.clear(); setPhase("choose"); setHint(false); setLine(null); stage.set({ scale: 1, x: 0, y: 0 });
    const was = localStorage.getItem("last_world"); setLast(was); first.current = !localStorage.getItem("crossing_seen"); localStorage.setItem("crossing_seen", "1");
    const at = Math.max(0, WORLDS.findIndex((x) => x.id === was)); setI(at);
    requestAnimationFrame(() => items.current[at]?.scrollIntoView({ inline: "center", block: "nearest" }));
    api<{ worlds: WorldProgress[]; settings: Settings }>("/api/worlds").then((r) => { setProg(Object.fromEntries(r.worlds.map((x) => [x.id, x]))); setRoadAudio({ voices: r.settings.voices, sfx: r.settings.sfx }); setReady(true); }).catch(() => setReady(true));
    for (const x of WORLDS) if (x.href) router.prefetch(x.href);
    return () => { timers.current.forEach(clearTimeout); timers.current = []; stopSpeaking(); };
  }, [router, stage]);

  const say = useCallback(async (key: string) => { if (said.current.has(key)) return; said.current.add(key); const l = pick("quill", key); if (!l) return; setLine(l.text); await speakClip("quill", l.url, l.text); await new Promise((r) => setTimeout(r, 700)); setLine((x) => (x === l.text ? null : x)); }, []);
  // Browsers only allow sound after a tap, so Quill greets you on the first one.
  const greet = useCallback(() => { if (greeted.current) return false; greeted.current = true; void say(first.current ? "cross-first" : "cross-back"); return true; }, [say]);

  const focus = useCallback((k: number, scroll = true) => {
    if (k < 0 || k >= WORLDS.length || phase !== "choose") return; if (scroll) items.current[k]?.scrollIntoView({ inline: "center", block: "nearest", behavior: calm() ? "auto" : "smooth" });
    setI((old) => { if (old !== k) { fx.tick(-6); if (greeted.current) void say(`focus-${WORLDS[k].id}`); } return k; });
  }, [phase, say]);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onScroll = () => { if (settle.current) clearTimeout(settle.current); settle.current = setTimeout(pickCentre, 110); }; // choose once the swipe has settled
  const pickCentre = () => { const el = row.current; if (!el || el.scrollWidth <= el.clientWidth + 4) return; const mid = el.scrollLeft + el.clientWidth / 2; let best = 0, d = 1e9; items.current.forEach((x, k) => { if (!x) return; const m = Math.abs(x.offsetLeft + x.offsetWidth / 2 - mid); if (m < d) { d = m; best = k; } }); if (best !== i) focus(best, false); };

  const arrive = useCallback((ms: number) => { if (gone.current || !w.href) return; gone.current = true; timers.current.forEach(clearTimeout); raiseVeil(w.tint, w.href, ms); fx.worldBell(w.bell); localStorage.setItem("last_world", w.id); setTimeout(() => router.push(w.href!), ms); }, [w, router]);
  const enter = useCallback(() => {
    if (phase !== "choose" || gone.current) return; greeted.current = true; stopSpeaking(); setLine(null);
    if (!w.href) { fx.chain(); void rattle.start({ x: [0, -6, 6, -5, 4, 0], transition: { duration: 0.3 } }); said.current.delete("sealed"); void say("sealed"); return; }
    if (calm()) { arrive(300); return; }
    const box = items.current[i]?.getBoundingClientRect(); if (box) setOrigin(`${box.left + (box.width * (w.door[0] + w.door[2])) / 200}px ${box.top + (box.height * (w.door[1] + w.door[3])) / 200}px`);
    began.current = performance.now(); fx.tick(3); const at = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
    at(150, () => { setPhase("charge"); fx.charge(); void stage.start({ scale: 1.06, transition: { duration: 0.45, ease: "easeIn" } }); });
    at(400, () => setHint(true));
    at(600, () => { setPhase("strike"); fx.strike(); void stage.start({ x: [0, -8, 8, -6, 4, 0], y: [0, 4, -4, 3, 0, 0], transition: { duration: 0.24 } }); });
    at(760, () => { setPhase("open"); fx.rush(w.notes); void stage.start({ scale: [1.06, 1.9, 4.6], transition: { duration: 1.75, times: [0, 0.66, 1], ease: "easeInOut" } }); });
    at(1950, () => arrive(480));
  }, [phase, w, i, stage, rattle, say, arrive]);
  const skip = () => { if (phase !== "choose" && performance.now() - began.current > 150) arrive(200); };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("a")) return; if (phase !== "choose") { skip(); return; } if (e.key === "ArrowRight") focus(i + 1); if (e.key === "ArrowLeft") focus(i - 1); if ((e.key === "Enter" || e.key === " ") && !(e.target as HTMLElement).closest("button")) { e.preventDefault(); enter(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  const going = phase !== "choose"; const n = WORLDS.length;
  return (
    <main className="relative h-dvh min-h-[560px] overflow-hidden bg-[#0E0B1C] text-[#FFF1E2]" onPointerDown={() => (going ? skip() : undefined)}>
      <motion.div animate={stage} className="absolute inset-0" style={{ transformOrigin: origin }}>
        <picture><source media="(min-width: 768px)" srcSet="/art/worlds/bg-landscape.webp" /><img src="/art/worlds/bg-portrait.webp" alt="" className="absolute inset-0 h-full w-full object-cover" /></picture>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0E0B1Ccc,transparent_26%,transparent_62%,#0E0B1Ce6_90%)]" />
        <div ref={row} onScroll={onScroll} className={`absolute inset-x-0 bottom-[30dvh] flex snap-x snap-mandatory items-end gap-4 overflow-x-auto overflow-y-visible py-8 [scrollbar-width:none] md:bottom-[25dvh] md:snap-none md:justify-center md:gap-8 md:overflow-visible md:py-0`} style={{ ["--gw" as string]: "min(76vw, 38dvh)" }}>
          <span className="w-[calc((100vw-var(--gw))/2-16px)] shrink-0 md:hidden" />
          {WORLDS.map((x, k) => { const on = k === i; return (
            <motion.div key={x.id} ref={(el) => { items.current[k] = el; }} animate={going ? (on ? {} : { opacity: 0.12 }) : { scale: on ? 1.06 : 0.94, filter: on ? "brightness(1.08) saturate(1.05)" : "brightness(.5) saturate(.7)", opacity: 1 }} transition={{ duration: 0.35 }}
              className="relative w-[var(--gw)] shrink-0 snap-center md:w-[var(--dw)]" style={{ zIndex: on ? 2 : 1, transformOrigin: "50% 100%", ["--dw" as string]: `min(${n <= 4 ? 27 : n === 5 ? 21 : 17}vw, 43dvh)` }}>
              <motion.div animate={on ? rattle : undefined}>
                <button onPointerEnter={(e) => { if (e.pointerType === "mouse") focus(k, false); }} onFocus={() => focus(k, false)} onClick={(e) => { e.stopPropagation(); if (going) return; if (k !== i) { if (!greet()) void 0; focus(k); return; } enter(); }} aria-label={x.href ? `Enter ${x.name}` : `${x.name}. ${x.line}`} className="block w-full cursor-pointer outline-offset-4">
                  <WorldGate w={x} p={prog[x.id]} focused={on && ready} open={on && x.href ? (phase === "open" ? 1 : 0.12) : 0} charge={on && (phase === "charge" || phase === "strike")} />
                </button>
              </motion.div>
            </motion.div>
          ); })}
          <span className="w-[calc((100vw-var(--gw))/2-16px)] shrink-0 md:hidden" />
        </div>
      </motion.div>

      <AnimatePresence>{phase === "strike" && <motion.div key="flash" className="pointer-events-none absolute inset-0 z-30 bg-[#FFF8E8]" initial={{ opacity: 0.55 }} animate={{ opacity: 0 }} transition={{ duration: 0.16 }} />}</AnimatePresence>

      <motion.div animate={{ opacity: going ? 0 : 1 }} transition={{ duration: 0.15 }} className={going ? "pointer-events-none" : ""}>
        <header className="absolute inset-x-0 top-[calc(18px+var(--safe-t))] z-10 px-[92px] text-center">
          <h1 className="whitespace-nowrap font-[family-name:var(--font-display)] text-[29px] font-semibold leading-none [text-shadow:0_2px_24px_#000] md:text-[52px]">The Crossing</h1>
          <p className="mt-2 text-[16px] text-[#F3D9C8] [text-shadow:0_1px_10px_#000]">Choose a road.</p>
        </header>
        <div className="absolute right-3 top-[calc(14px+var(--safe-t))] z-20 flex items-center gap-1 md:right-6"><MusicToggle className="bg-black/30" /><Link href="/you" aria-label="Your profile" className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-[#F2B95A88]"><img src="/art/cast/you-face.webp" alt="" className="h-full w-full object-cover" /></Link></div>

        <section className="absolute inset-x-0 bottom-[calc(18px+var(--safe-b))] z-10 mx-auto max-w-[440px] px-5 text-center" aria-live="polite">
          <div className="mb-3 flex justify-center gap-2 md:hidden">{WORLDS.map((x, k) => <button key={x.id} onClick={() => focus(k)} aria-label={x.name} className="grid h-6 w-6 place-items-center"><span className="h-2 rounded-full transition-all" style={{ width: k === i ? 22 : 8, background: k === i ? w.tint : "#FFF1E255" }} /></button>)}</div>
          <AnimatePresence mode="wait">
            <motion.div key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              {ready && w.href && (last === w.id || (!last && i === 0)) && <span className="mb-1.5 inline-block rounded-full px-3 py-0.5 text-[13px] font-bold text-[#1B1020]" style={{ background: w.tint }}>{last === w.id ? "Last visited" : "Start here"}</span>}
              <h2 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-tight md:text-[32px]">{w.name}</h2>
              <p className="mt-1 text-[16px] leading-snug text-[#F3D9C8]">{w.line}</p>
              <p className="mt-2 min-h-[20px] font-[family-name:var(--font-label)] text-[14px] font-semibold" style={{ color: w.tint }}>{p?.lines.join(", ") ?? ""}</p>
            </motion.div>
          </AnimatePresence>
          <button onClick={(e) => { e.stopPropagation(); enter(); }} className="mt-3 h-[52px] w-full rounded-xl font-[family-name:var(--font-label)] text-[18px] font-bold transition active:scale-[.98]" style={w.href ? { background: w.tint, color: "#1B1020", boxShadow: `0 0 34px ${w.tint}77` } : { background: "#2A2638", color: "#B9B3C8" }}>{!w.href ? "Sealed" : p?.started ? "Continue" : "Enter"}</button>
        </section>
      </motion.div>

      <AnimatePresence>{line && !going && (
        <motion.div key={line} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-x-4 top-[calc(104px+var(--safe-t))] z-20 mx-auto flex max-w-[420px] items-center gap-3 rounded-2xl border border-[#F2B95A55] bg-[#171128f2] p-2.5 pr-4 shadow-[0_14px_40px_#000a] md:left-8 md:right-auto md:top-auto md:bottom-10">
          <img src="/art/cast/quill-face.webp" alt="" className="h-12 w-12 shrink-0 rounded-full border border-[#F2B95A] object-cover" /><p className="hand text-[17px] leading-snug">{line}</p>
        </motion.div>)}</AnimatePresence>
      {hint && going && <p className="pointer-events-none absolute inset-x-0 bottom-[calc(24px+var(--safe-b))] z-40 text-center text-[14px] text-white/80 [text-shadow:0_1px_6px_#000]">Tap to skip</p>}
    </main>
  );
}
