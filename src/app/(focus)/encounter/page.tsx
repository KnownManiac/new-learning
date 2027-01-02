"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppState";
import { Face } from "@/components/TutorPanel";
import { Creature, CREATURE_NAME, REGION_COLOR } from "@/components/Creature";
import { api, type Rewards } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";
import { setMood } from "@/lib/client/music";

type Card = {
  id: string; front: string; back: string; clip?: [number, number]; lessonId: string; region: string; regionId: string;
  creature: string; pips: number; intervals: Record<string, string>; reps: number; lastReview: string | null; due: boolean;
};
const RATE = [
  { r: 1, label: "Lost it", c: "var(--danger)", icon: "↺" }, { r: 2, label: "Shaky", c: "var(--streak)", icon: "≈" },
  { r: 3, label: "Got it", c: "var(--done)", icon: "✓" }, { r: 4, label: "Instant", c: "var(--shard)", icon: "✦" },
] as const;
const ago = (iso: string | null) => {
  if (!iso) return "Newly formed";
  const d = Math.round((Date.now() - Date.parse(iso)) / 864e5);
  return d <= 0 ? "Last seen today" : d === 1 ? "Last seen yesterday" : `Last seen ${d} days ago`;
};

export default function Page() {
  return <Suspense fallback={null}><Encounter /></Suspense>;
}

function Encounter() {
  const sp = useSearchParams(); const router = useRouter();
  const { celebrate, refresh, me } = useApp();
  const mode = sp.get("mode") ?? "due"; const region = sp.get("region"); const next = sp.get("next");
  const focus = !!me?.user.settings.focusMode;
  const [queue, setQueue] = useState<Card[] | null>(null);
  const [total, setTotal] = useState(0);
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<"intro" | "fight" | "end">(mode === "ambush" ? "intro" : "fight");
  const [shown, setShown] = useState(false);
  const [canReveal, setCanReveal] = useState(false);
  const [exit, setExit] = useState<number | null>(null);
  const [tally, setTally] = useState({ xp: 0, held: 0, again: 0 });
  const circled = useRef<Set<string>>(new Set());
  const ratings = useRef<number[]>([]);

  useEffect(() => {
    const qs = new URLSearchParams(); if (mode !== "due") qs.set("mode", mode); if (region) qs.set("region", region);
    api<{ cards: Card[]; total: number }>(`/api/review?${qs}`).then((d) => { setQueue(d.cards); setTotal(d.total); if (!d.cards.length) setStage("end"); });
  }, [mode, region]);
  useEffect(() => { if (mode === "ambush") localStorage.setItem("nl_ambush", new Date().toISOString().slice(0, 10)); }, [mode]);

  const c = queue?.[i];
  // The think beat: reveal unlocks after 3 seconds.
  useEffect(() => {
    if (stage !== "fight" || !c) return;
    setCanReveal(false); const t = setTimeout(() => setCanReveal(true), focus ? 0 : 3000); return () => clearTimeout(t);
  }, [stage, c, focus]);

  const reveal = useCallback((force = false) => { if (!c || shown || (!canReveal && !force)) return; setShown(true); sfx("flip"); }, [c, shown, canReveal]);

  const rate = useCallback(async (r: number) => {
    if (!c || !shown || exit !== null || !queue) return;
    setExit(r); ratings.current.push(r);
    sfx(r >= 3 ? "correct" : "tap"); if (r === 4) setTimeout(() => sfx("xp"), 180);
    if (r >= 3 && "vibrate" in navigator) navigator.vibrate?.(10);
    const res = await api<{ rewards: Rewards }>("/api/review", { json: { cardId: c.id, rating: r, scout: mode === "scout" || !c.due } });
    celebrate(res.rewards, { quiet: true });
    setTally((t) => ({ xp: t.xp + res.rewards.xp, held: t.held + (r >= 2 ? 1 : 0), again: t.again + (r === 1 ? 1 : 0) }));
    let q = queue;
    // "It circles back": a forgotten card returns once at the end of this run.
    if (r === 1 && !circled.current.has(c.id)) { circled.current.add(c.id); q = [...queue, { ...c, reps: c.reps + 1 }]; setQueue(q); }
    setTimeout(() => {
      setExit(null); setShown(false);
      if (i + 1 >= q.length) { setStage("end"); void refresh(); if (mode !== "due" || new Set(q.map((x) => x.id)).size >= total) { sfx("victory"); setMood("victory"); } }
      else setI(i + 1);
    }, 450);
  }, [c, shown, exit, queue, i, mode, celebrate, refresh, total]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (stage !== "fight") return;
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); reveal(); }
      if (["1", "2", "3", "4"].includes(e.key)) void rate(Number(e.key));
      if (e.code === "Escape") router.push("/ml");
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [stage, reveal, rate, router]);

  if (!queue) return <main className="grid min-h-dvh place-items-center bg-[#070D1A]"><p className="hand animate-pulse text-xl text-[var(--muted)]">Something stirs in the fog…</p></main>;
  const col = c ? REGION_COLOR[c.regionId] ?? "#6FD3E8" : "#6FD3E8";
  const leave = next ?? "/ml";

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#070D1A]">
      <div className="pointer-events-none absolute inset-0 transition-colors duration-700" style={{ background: `radial-gradient(circle at 50% 28%, ${col}1f 0, transparent 60%)` }} />
      <Mist />
      {/* header */}
      <div className="relative z-10 mx-auto flex h-14 max-w-[880px] items-center gap-3 px-2 pt-[var(--safe-t)]">
        <Link href={leave} aria-label="Leave" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/5"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg></Link>
        {stage === "fight" && (
          <>
            <span className="text-[16px]" style={{ filter: "drop-shadow(0 0 6px #F2B95A)" }}>🔥</span>
            <div className="flex h-1.5 w-[120px] gap-[2px] overflow-hidden rounded-full">
              {queue.map((_, k) => <span key={k} className="h-full flex-1 transition-colors duration-500" style={{ background: k < i + (exit !== null ? 1 : 0) ? "var(--amber)" : "var(--track)", boxShadow: k < i ? "0 0 6px var(--amber)" : undefined }} />)}
            </div>
            <span className="font-[family-name:var(--font-label)] text-[12px] text-[var(--muted)]">{i + 1} / {queue.length}</span>
          </>
        )}
      </div>

      {stage === "intro" && <Intro cards={queue} onGo={() => { setStage("fight"); sfx("boss"); }} onSkip={() => router.push(leave)} />}

      {stage === "fight" && c && (
        <div className="relative z-10 mx-auto flex max-w-[880px] flex-col gap-5 px-4 pb-[calc(200px+var(--safe-b))] md:min-h-[78vh] md:flex-row md:items-center md:gap-10 md:pb-10">
          {/* creature */}
          {!focus && (
            <div className="flex flex-col items-center md:w-[320px] md:shrink-0">
              <AnimatePresence mode="wait">
                <motion.div key={c.id + i} initial={{ opacity: 0, y: 16, filter: "blur(8px)" }} animate={exit === null ? { opacity: 1, y: 0, filter: "blur(0px)", x: 0, scale: 1 } : exit === 1 ? { opacity: 0.25, x: -60, filter: "blur(4px)" } : exit === 2 ? { opacity: 0.5, y: 12, scale: 0.96 } : { opacity: 0, scale: 1.08, y: -30, filter: "blur(6px)" }}
                  transition={{ duration: exit === null ? 0.32 : 0.42 }} className="relative">
                  <Creature kind={c.creature} region={c.regionId} size={typeof window !== "undefined" && innerWidth >= 1024 ? 280 : 200} glow={shown ? 1.25 : 1} breathe />
                  {exit !== null && exit >= 3 && <Motes color={col} />}
                </motion.div>
              </AnimatePresence>
              <p className="mt-3 text-center font-[family-name:var(--font-display)] text-[20px] font-semibold">{c.due ? "" : "Echo of a "}{CREATURE_NAME[c.creature]} <span className="text-[var(--muted)]">of the</span> {c.region}</p>
              <div className="mt-1 flex gap-1" aria-label={`Toughness ${c.pips} of 3`}>{[1, 2, 3].map((p) => <span key={p} className="text-[13px]" style={{ opacity: p <= c.pips ? 1 : 0.2, filter: p <= c.pips ? "drop-shadow(0 0 4px #F2B95A)" : undefined }}>🔥</span>)}</div>
              <p className="mt-1 text-[12px] text-[var(--muted)]">{ago(c.lastReview)}</p>
            </div>
          )}
          {/* question */}
          <div className="flex-1">
            <motion.div layout transition={{ type: "spring", stiffness: 320, damping: 32 }} className="rounded-[14px] border border-[var(--border-soft)] bg-[#0F1B33] p-4 md:p-5">
              <p className="eyebrow">{focus ? c.region : "It asks"}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-snug">{c.front}</p>
              {!shown ? <p className="hand mt-3 text-[17px] text-[#D9D2C2]">Say it to yourself first.</p> : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="my-3 h-px bg-[var(--border)]" />
                  <p className="eyebrow">The answer</p>
                  <p className="mt-1 text-[16px] leading-6 text-[#E8DFC9]">{c.back}</p>
                  {c.clip && <Link href={`/learn/${c.lessonId}?t0=${c.clip[0]}&t1=${c.clip[1]}`} className="mt-2 inline-block text-[13px] text-[var(--shard)] hover:underline">Rewatch this moment</Link>}
                </motion.div>
              )}
            </motion.div>
            {/* dock */}
            <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#070D1A] via-[#070D1A] to-transparent px-4 pb-[calc(16px+var(--safe-b))] pt-6 md:static md:bg-none md:px-0 md:pt-5">
              {!shown ? (
                <div className="mx-auto flex max-w-[560px] flex-col items-center gap-1">
                  <button onClick={() => reveal()} disabled={!canReveal} className="btn-cta relative h-14 w-full overflow-hidden disabled:!opacity-100">
                    {!canReveal && <motion.span className="absolute inset-y-0 left-0 bg-white/25" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 3, ease: "linear" }} />}
                    <span className="relative">{canReveal ? "Reveal" : "Think…"}</span>
                  </button>
                  <button onClick={() => reveal(true)} className="h-11 text-[14px] text-[var(--muted)] hover:text-[var(--text)]">I don&apos;t know</button>
                </div>
              ) : (
                <div className="mx-auto max-w-[560px]">
                  <p className="mb-2 text-center text-[12px] text-[var(--muted)]">How did that go?</p>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                    {RATE.map((b) => (
                      <button key={b.r} onClick={() => void rate(b.r)} disabled={exit !== null} className="relative flex h-[60px] flex-col items-center justify-center rounded-xl border bg-[#0F1B33] transition hover:bg-[#13213D] md:h-14" style={{ borderColor: b.c }}>
                        <span className="font-[family-name:var(--font-label)] text-[15px] font-bold" style={{ color: b.c }}>{b.icon} {focus ? ["Again", "Hard", "Good", "Easy"][b.r - 1] : b.label}</span>
                        <span className="text-[11px] text-[var(--muted)]">{b.r === 1 ? "back soon" : c.intervals[b.r]}</span>
                        <span className="absolute right-2 top-1.5 hidden rounded bg-white/5 px-1 text-[10px] text-[var(--muted)] md:block">{b.r}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === "end" && (
        <End tally={tally} faced={ratings.current.length} remaining={mode === "due" ? Math.max(0, total - new Set(queue.map((q) => q.id)).size) : 0} nextDue={me?.nextDue ?? null}
          allEasy={ratings.current.length >= 5 && ratings.current.every((r) => r === 4)} mode={mode} next={next} region={region} empty={!queue.length} />
      )}
    </main>
  );
}

function Intro({ cards, onGo, onSkip }: { cards: Card[]; onGo: () => void; onSkip: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 mx-auto flex min-h-[80dvh] max-w-[460px] flex-col items-center justify-center px-6 text-center">
      <div className="flex -space-x-2">{cards.map((c, k) => <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * k }}><Creature kind={c.creature} region={c.regionId} size={72} round /></motion.div>)}</div>
      <h1 className="mt-6 font-[family-name:var(--font-display)] text-[28px] font-semibold">Something is on the path</h1>
      <div className="mt-3 flex items-start gap-3 text-left"><Face who="quill" size={36} /><p className="hand text-[18px] leading-snug text-[#E8DFC9]">“{cards.length === 1 ? "An old friend wants" : `${cards.length === 2 ? "Two" : "Three"} old friends want`} a word before we go on. A minute, no more.”</p></div>
      <button onClick={onGo} className="btn-cta mt-7 h-12 w-full">Raise the lantern</button>
      <button onClick={onSkip} className="mt-2 h-11 text-[14px] text-[var(--muted)] hover:text-[var(--text)]">Slip past</button>
    </motion.div>
  );
}

function End({ tally, faced, remaining, nextDue, allEasy, mode, next, region, empty }: { tally: { xp: number; held: number; again: number }; faced: number; remaining: number; nextDue: string | null; allEasy: boolean; mode: string; next: string | null; region: string | null; empty: boolean }) {
  const clear = remaining === 0;
  const when = nextDue ? (() => { const h = Math.round((Date.parse(nextDue) - Date.now()) / 36e5); return h <= 1 ? "within the hour" : h < 24 ? `in about ${h} hours` : `in about ${Math.round(h / 24)} days`; })() : null;
  const cta = next ? { href: next, label: next.startsWith("/boss") ? "Face the guardian" : "Continue the journey" } : { href: "/ml", label: "Back to the map" };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 mx-auto flex min-h-[80dvh] max-w-[460px] flex-col items-center justify-center px-6 text-center">
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: [0.8, 1.08, 1] }} transition={{ duration: 0.8 }} className="grid h-24 w-24 place-items-center rounded-full border-2 border-[var(--amber)] bg-[radial-gradient(circle,#F2B95A44,transparent_70%)] text-5xl" style={{ boxShadow: "0 0 50px #F2B95A55" }}>🔥</motion.div>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-[28px] font-semibold">{empty ? "The path is quiet" : clear ? "The path is clear" : `${faced} faced, ${remaining} wait deeper in the fog`}</h1>
      {!empty && <p className="mt-2 font-[family-name:var(--font-label)] text-[14px] text-[var(--muted)]"><span className="text-[var(--amber)]">+{tally.xp} XP</span> · {tally.held} held{tally.again ? ` · ${tally.again} circling back soon` : ""}</p>}
      {when && <p className="mt-1 text-[13px] text-[var(--muted)]">Next creature expected {when}.</p>}
      {allEasy && <p className="hand mt-4 text-[17px] text-[#E8DFC9]">“All instant? If any of those took a second, ‘Got it’ keeps them coming back at the right time.”</p>}
      {empty && <p className="hand mt-3 text-[17px] text-[#E8DFC9]">“Nothing stirs. Your lanterns are bright. Scout the fog if you want to test the weakest ones.”</p>}
      <div className="mt-7 flex w-full flex-col gap-2">
        <Link href={cta.href} className="btn-cta h-12">{cta.label}</Link>
        {!clear && !empty && <Link href={`/encounter${region ? `?region=${region}` : ""}`} className="btn-ghost h-12">Keep going</Link>}
        {empty && mode !== "scout" && <Link href="/encounter?mode=scout" className="btn-ghost h-12">Scout the fog</Link>}
      </div>
    </motion.div>
  );
}

function Mist() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60 motion-reduce:hidden">
      {[0, 1, 2].map((k) => (
        <motion.div key={k} className="absolute h-[60vh] w-[120vw] rounded-full bg-[#8FA3C8]/10 blur-3xl" style={{ top: `${20 + k * 25}%`, left: "-10vw" }}
          animate={{ x: ["-8vw", "8vw", "-8vw"] }} transition={{ duration: 24 + k * 7, repeat: Infinity, ease: "easeInOut" }} />
      ))}
    </div>
  );
}

function Motes({ color }: { color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 8 }).map((_, k) => (
        <motion.span key={k} className="absolute h-2 w-2 rounded-full" style={{ left: `${20 + k * 8}%`, top: "55%", background: "#FFD58A", boxShadow: `0 0 10px ${color}` }}
          initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: -60 - (k % 3) * 20, x: (k - 4) * 6 }} transition={{ duration: 0.9, delay: k * 0.03 }} />
      ))}
    </div>
  );
}
