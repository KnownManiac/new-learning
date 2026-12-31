"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { RoadCreature, type Mood } from "@/components/road/Creature";
import { GateScene } from "@/components/road/GateScene";
import { LightRing } from "@/components/road/Light";
import { MarenProvider, useMaren } from "@/components/road/Maren";
import { useApp } from "@/components/AppState";
import { api, ApiError } from "@/lib/client/api";
import { chirp, fx, say, sayLive, setRoadAudio, speakClip, stopSpeaking, type Who } from "@/lib/client/roadVoice";
import { useMic } from "@/lib/client/useMic";
import { setMood as setMusicMood } from "@/lib/client/music";
import type { Settings } from "@/lib/types";

type Ring = { value: number; max: number; pct: number; rank: string; rankIndex: number; next: { name: string; need: number } | null };
type Gate = { lesson: { id: string; code: string; title: string }; location: { id: string; name: string; tint: string }; keeper: { id: Who; name: string; title: string }; question: string; status: string; replay: boolean; misses: number; light: number; hint: string | null; mood: number; ring: Ring; settings: Settings };
type Cleared = {
  result: "pass" | "given"; tries: number; replay: boolean; run: number; answer: string; parts: { gate: number; quality: number; bonus: number }; gained: number; before: Ring; after: Ring; world: number; praise: string;
  crossed: number | null; rankUp: boolean; locationDone: boolean; opened: { id: string; name: string } | null; blocked: { name: string; need: number } | null; nextLesson: { id: string; code: string; title: string } | null;
};
type Turn = { result: "near"; misses: number; nudge: string; praise: string } | { result: "miss"; misses: number; hint: string; praise: string } | Cleared;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Page() {
  return <Suspense fallback={null}><MarenProvider className="bottom-3 left-2 md:bottom-6 md:left-6"><GatePage /></MarenProvider></Suspense>;
}

function GatePage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const maren = useMaren(); const { refresh } = useApp();
  const [g, setG] = useState<Gate | null>(null); const [err, setErr] = useState<string | null>(null);
  const [phase, setPhase] = useState<"door" | "arrive" | "ask" | "judging" | "reply" | "opening" | "ring">("door");
  const [mood, setMood] = useState<Mood>("idle"); const [act, setAct] = useState<{ kind: "hop" | "shake" | "slump" | "leap" | "nod"; key: number }>();
  const [misses, setMisses] = useState(0); const [slam, setSlam] = useState(0); const [caption, setCaption] = useState(""); const [hint, setHint] = useState<string | null>(null);
  const [text, setText] = useState(""); const [won, setWon] = useState<Cleared | null>(null); const [given, setGiven] = useState<string | null>(null); const [open, setOpen] = useState<0 | 0.12 | 1>(0);
  const box = useRef<HTMLTextAreaElement>(null); const alive = useRef(true); const skip = useRef<(() => void) | null>(null);
  const mic = useMic((t) => setText((x) => (x ? `${x} ${t}` : t)));
  const move = useCallback((kind: "hop" | "shake" | "slump" | "leap" | "nod") => setAct((a) => ({ kind, key: (a?.key ?? 0) + 1 })), []);

  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeaking(); }; }, []);
  const load = useCallback(() => api<Gate>(`/api/gate/${id}`).then((x) => { setG(x); setMisses(x.misses); setHint(x.hint); setRoadAudio({ voices: x.settings.voices, sfx: x.settings.sfx }); }).catch((e) => setErr(e instanceof Error ? e.message : "Something went wrong")), [id]);
  useEffect(() => { void load(); }, [load]);

  // Keep the keeper's feet above the question panel, however tall it gets.
  const main = useRef<HTMLElement>(null); const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = panel.current; if (!el) return; const o = new ResizeObserver(() => { if (innerWidth < 768) main.current?.style.setProperty("--panel", `${el.offsetHeight - 22}px`); else main.current?.style.removeProperty("--panel"); });
    o.observe(el); return () => o.disconnect();
  }, [g]);

  if (err && !g) return <Shell><p className="text-center">{err}</p><Link href="/agents" className="btn-cta mt-4 w-full">Back to the road</Link></Shell>;
  if (!g) return <Shell><p className="hand animate-pulse text-center text-xl">Walking up to the gate…</p></Shell>;
  if (g.status === "locked" || g.status === "open") return <Shell><p className="text-center text-[15px]">{g.keeper.name} only talks to travellers who have seen the lesson.</p><Link href={g.status === "open" ? `/learn/${id}` : "/agents"} className="btn-cta mt-4 w-full">{g.status === "open" ? `Watch ${g.lesson.title}` : "Back to the road"}</Link></Shell>;

  const who = g.keeper.id;
  /** Speak one recorded line with its caption; a tap skips it. */
  const line = async (key: string) => { await Promise.race([say(who, key, setCaption), new Promise<void>((r) => { skip.current = () => { stopSpeaking(); r(); }; })]); };
  const clip = async (k: "q" | "h1" | "h2" | "answer", t: string, dry = false) => { setCaption(t); await Promise.race([speakClip(who, `/audio/agents/gate/${id}-${k}.mp3`, t, dry), new Promise<void>((r) => { skip.current = () => { stopSpeaking(); r(); }; })]); };

  async function knock() {
    fx.thud(); setMusicMood("boss"); await wait(450); if (!alive.current) return;
    setPhase("arrive"); chirp(who, "calm"); await wait(1100); move("hop"); chirp(who, "calm"); await wait(500); if (!alive.current) return;
    await line(g!.replay ? "replay" : "greet"); if (!alive.current) return;
    setPhase("ask"); await clip("q", g!.question); if (alive.current) { setCaption(""); box.current?.focus({ preventScroll: true }); }
  }

  async function answer() {
    const a = text.trim(); if (!a || phase !== "ask") return;
    stopSpeaking(); setErr(null); setPhase("judging"); move("nod"); chirp(who, "calm");
    const [turn] = await Promise.all([api<Turn>(`/api/gate/${id}`, { json: { answer: a } }).catch((e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.")), line("think")]);
    if (!alive.current) return;
    if (typeof turn === "string") { setErr(turn); setCaption(""); setPhase("ask"); return; }
    setPhase("reply");
    if (turn.result === "near") {
      setOpen(0.12); fx.creak(); chirp(who, "calm"); move("hop"); await line("near"); setOpen(0); if (!alive.current) return;
      setHint(turn.nudge); setCaption(turn.nudge); await sayLive(who, turn.nudge); setCaption(""); setPhase("ask"); box.current?.focus({ preventScroll: true }); return;
    }
    if (turn.result === "miss") {
      setMood("cross"); setMisses(turn.misses); setSlam((s) => s + 1); fx.thud(); setTimeout(fx.flameOut, 260); chirp(who, "bad"); move("shake"); await wait(620);
      await line(turn.misses === 1 ? "miss1" : "miss2"); if (!alive.current) return;
      setHint(turn.hint); if (turn.misses === 1) setMood("idle"); await clip(turn.misses === 1 ? "h1" : "h2", turn.hint); setMood("idle"); setCaption(""); setText(""); setPhase("ask"); box.current?.focus({ preventScroll: true }); return;
    }
    setWon(turn);
    if (turn.result === "given") {
      setMood("sad"); move("slump"); fx.flameOut(); chirp(who, "sad"); await wait(700); await line("give"); if (!alive.current) return;
      setGiven(turn.answer); await clip("answer", turn.answer, true); await wait(500);
      setPhase("opening"); setOpen(1); fx.creak(); await wait(1900);
    } else {
      setMood("happy"); setHint(null); move("leap"); chirp(who, "good"); await wait(500); setPhase("opening"); setOpen(1); fx.open(); await line("pass"); await wait(700);
    }
    if (!alive.current) return;
    setCaption(""); setPhase("ring"); setMusicMood(turn.result === "pass" ? "victory" : "home"); fx.fill(turn.before.pct, turn.after.pct); void refresh();
    await wait(1300);
    // Maren says what just happened, then the one thing that matters most next.
    const need = turn.after.next ? `${turn.after.next.need} light to ${turn.after.next.name}` : "Every rank reached";
    const lines: [string, string?][] = [[turn.result === "given" ? "given" : turn.tries === 1 ? "pass-first" : "pass-late", `+${turn.gained} light`]];
    if (turn.locationDone) lines.push(["location-done"]); else if (turn.rankUp) lines.push(["rank-up", `Now ${turn.after.rank}`]);
    else if (turn.run === 3) lines.push(["run-3", `+${turn.parts.bonus} bonus light`]); else if (turn.crossed) lines.push([`meter-${turn.crossed}`, need]); else if (turn.after.next && turn.after.next.need <= 35) lines.push(["near-rank", need]);
    if (turn.opened) lines.push(["next-open", `${turn.opened.name} is open`]);
    for (const [k, n] of lines) { if (!alive.current) return; await maren.say(k, n); }
  }
  const again = () => { maren.quiet(); stopSpeaking(); setWon(null); setGiven(null); setHint(null); setText(""); setMisses(0); setMood("idle"); setOpen(0); setCaption(""); setPhase("door"); setG(null); void load(); };
  const started = phase !== "door"; const flames = 3 - misses;

  return (
    <main ref={main} className="road relative min-h-dvh overflow-hidden" onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("textarea,button,a")) skip.current?.(); }}>
      <div className="pointer-events-none absolute -inset-10 scale-110 bg-cover bg-center opacity-45 blur-2xl" style={{ backgroundImage: `url(/art/agents/gates/${g.location.id}-closed.webp)` }} />
      <header className="absolute inset-x-0 top-[var(--safe-t)] z-30 flex h-14 items-center gap-2 px-2 md:px-5">
        <Link href="/agents" aria-label="Back to the road" className="grid h-11 w-11 place-items-center rounded-full bg-black/25 hover:bg-black/40"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg></Link>
        <div className="min-w-0 flex-1 [text-shadow:0_1px_8px_#000]"><p className="truncate font-[family-name:var(--font-label)] text-[12px] text-[#FFD9C4]">{g.location.name}</p><p className="truncate font-[family-name:var(--font-display)] text-[17px] font-semibold">{g.lesson.title}</p></div>
        <div className="flex gap-1" role="img" aria-label={`${flames} of 3 tries left`}>{[0, 1, 2].map((i) => <Flame key={i} on={i < flames} />)}</div>
        <LightRing pct={won ? won.after.pct : g.ring.pct} value={won ? won.after.value : g.ring.value} tint={g.location.tint} size={46} />
      </header>

      <div className="relative z-10 md:grid md:h-dvh md:grid-cols-[1fr_minmax(380px,460px)] md:items-center md:gap-6 md:pr-10 md:[--panel:24px]">
        <div className="relative pt-6 md:pt-0">
          <GateScene place={g.location.id} tint={g.location.tint} misses={misses} open={open} slam={slam}>
            {started && <div className="absolute bottom-[0.5%] left-1/2 z-10 w-[74%] -translate-x-1/2"><RoadCreature who={who} size="100%" mood={mood} act={act} grow={mood === "cross" ? 1.12 + misses * 0.09 : mood === "sad" ? 0.93 : phase === "opening" ? 1 : 1 + misses * 0.06} lean={text ? 0.5 : 0} /></div>}
            <AnimatePresence>
              {caption && phase !== "ring" && (
                <motion.div key={caption} initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-5 top-[12%] z-20 mx-auto w-fit max-w-[92%] rounded-[18px] border-2 bg-[#FFF6E6] px-4 py-2.5 text-center text-[#2A1430] shadow-[0_14px_40px_#000a] md:max-w-[460px]" style={{ borderColor: g.location.tint }} aria-live="polite">
                  <p className="hand text-[18px] leading-snug md:text-[20px]">{caption}</p>
                  <span className="absolute -bottom-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 bg-[#FFF6E6]" style={{ borderColor: g.location.tint }} />
                </motion.div>
              )}
            </AnimatePresence>
          </GateScene>
        </div>

        <section ref={panel} className="fixed inset-x-0 bottom-0 z-20 bg-[linear-gradient(180deg,transparent,#1C0F26_26px)] px-4 pb-[calc(14px+var(--safe-b))] pt-8 md:static md:rounded-[22px] md:border md:border-[var(--border)] md:bg-[#2A1430]/90 md:p-6 md:shadow-[0_24px_80px_#0009]">
          {phase === "door" ? (
            <div className="text-center md:text-left">
              <p className="font-[family-name:var(--font-display)] text-[22px] font-semibold">The gate is shut</p>
              <p className="mt-1 text-[14px] text-[var(--muted)]">{g.keeper.name}, {g.keeper.title}, asks one question. Answer it in your own words. You get three tries.</p>
              <button onClick={() => void knock()} className="btn-cta mt-4 h-12 w-full text-[16px]">Knock</button>
            </div>
          ) : phase !== "ring" ? (
            <>
              <p className="font-[family-name:var(--font-display)] text-[18px] font-semibold leading-snug md:text-[22px]">{phase === "arrive" ? "…" : g.question}</p>
              {given ? <p className="mt-2 rounded-xl border border-[#FFC766]/40 bg-[#FFC766]/10 p-3 text-[14px] leading-relaxed">{given}</p>
                : hint && phase !== "opening" && <p className="mt-1.5 text-[14px] leading-snug text-[#FFD68A]">Hint: {hint}</p>}
              {!given && phase !== "opening" && (
                <div className="mt-3">
                  <textarea ref={box} value={text} onChange={(e) => setText(e.target.value)} disabled={phase !== "ask"} rows={2} maxLength={1200} aria-label="Your answer" placeholder={mic.on ? "Listening…" : mic.busy ? "Writing down what you said…" : "Say it in your own words"}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void answer(); } }}
                    className="w-full resize-none rounded-xl border border-[var(--border)] bg-black/30 px-3.5 py-2.5 text-[16px] leading-snug outline-none placeholder:text-[var(--muted)] focus:border-[var(--ring)] disabled:opacity-60 md:min-h-[110px]" />
                  <div className="mt-2 flex gap-2">
                    {mic.ok && <button onClick={() => { stopSpeaking(); void mic.toggle(); }} disabled={phase !== "ask" || mic.busy} aria-label={mic.on ? "Stop recording" : "Speak your answer"} className={`grid h-12 w-14 shrink-0 place-items-center rounded-[10px] border border-[var(--border)] ${mic.on ? "animate-pulse bg-[#FF5C6C] text-white" : "bg-[#4B2A52]/60"} disabled:opacity-50`}><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button>}
                    <button onClick={() => void answer()} disabled={phase !== "ask" || !text.trim() || mic.on} className="btn-cta h-12 flex-1 text-[16px]">{phase === "judging" ? `${g.keeper.name} is thinking…` : phase === "reply" ? "…" : "Answer"}</button>
                  </div>
                  {err && <p role="alert" className="mt-2 text-[13px] text-[#FF9FA8]">{err}</p>}
                </div>
              )}
            </>
          ) : null}
        </section>
      </div>

      <AnimatePresence>
        {phase === "ring" && won && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-[radial-gradient(circle_at_50%_30%,#6B2F55ee,#1C0F26f7_62%)] px-5 pb-40 pt-8">
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-[400px] text-center">
              <p className="text-[14px] text-[#FFD9C4]">{g.location.name}</p>
              <div className="mt-3"><LightRing big from={won.before} pct={won.after.pct} value={won.after.value} tint={g.location.tint} size={176} /></div>
              <div className="-mb-2 -mt-9 ml-[54%] w-[120px]"><RoadCreature who={who} size={120} mood={won.result === "given" ? "sad" : "happy"} wander={false} act={{ kind: "leap", key: 1 }} /></div>
              <p className="mt-3 font-[family-name:var(--font-display)] text-[28px] font-semibold">{won.rankUp ? `Rank up: ${won.after.rank}` : won.after.rank}</p>
              <p className="text-[14px] text-[var(--muted)]">{won.after.next ? <><b className="text-[#6FE3D0]">{won.after.next.need} light</b> to {won.after.next.name}</> : "This lantern can't burn brighter"}</p>
              <ul className="mt-4 space-y-1.5 rounded-2xl border border-[var(--border)] bg-black/25 p-4 text-left text-[14px]">
                <Row l={won.result === "given" ? "Answer given away" : won.tries === 1 ? "Opened on the first try" : `Opened on try ${won.tries}`} v={won.parts.gate} />
                {won.result === "pass" && <Row l={won.parts.quality === 30 ? "Clear, complete answer" : "Right answer"} v={won.parts.quality} />}
                {won.parts.bonus > 0 && <Row l={`${won.run} first tries in a row`} v={won.parts.bonus} />}
                {won.replay && <li className="pt-1 text-[13px] text-[var(--muted)]">{won.gained > 0 ? `Your best here went up by ${won.gained}.` : "Your earlier score here was as good or better, so it stands."}</li>}
              </ul>
              {won.blocked && <p className="mt-3 text-[14px] text-[#FFD68A]">{won.blocked.name} opens when this place reaches Ember. You need {won.blocked.need} more light, so replay a dim gate.</p>}
              <div className="mt-5 flex flex-col gap-2">
                {won.nextLesson && <button onClick={() => { stopSpeaking(); router.push(`/learn/${won.nextLesson!.id}`); }} className="btn-cta h-12 text-[16px]">Next: {won.nextLesson.title}</button>}
                <Link href="/agents" className={won.nextLesson ? "btn-ghost h-12" : "btn-cta h-12"}>See it on the map</Link>
                {(won.result === "given" || won.tries > 1) && <button onClick={again} className="btn-ghost h-12">Try this gate again for more light</button>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="road grid min-h-dvh place-items-center px-6"><div className="w-full max-w-[360px]">{children}</div></main>;
}
function Row({ l, v }: { l: string; v: number }) {
  return <li className="flex justify-between gap-3"><span>{l}</span><b className="font-[family-name:var(--font-label)] text-[#FFD68A]">+{v}</b></li>;
}
function Flame({ on }: { on: boolean }) {
  return (
    <span className="relative grid h-7 w-5 place-items-end">
      <AnimatePresence>{on && <motion.svg key="f" viewBox="0 0 20 28" className="h-7 w-5 drop-shadow-[0_0_8px_#FF9A3D]" exit={{ opacity: 0, scaleY: 0.1, y: 8 }} animate={{ scaleY: [1, 1.09, 0.95, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.1 }} style={{ transformOrigin: "50% 100%" }}><path d="M10 1c1 6 8 9 8 17a8 8 0 0 1-16 0c0-5 4-7 4-11 2 1 3 3 3 5 2-3 2-7 1-11z" fill="#FF9A3D" /><path d="M10 13c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#FFE9A8" /></motion.svg>}</AnimatePresence>
      {!on && <span className="mb-1 h-1.5 w-1.5 justify-self-center rounded-full bg-[#7B5A78]" />}
    </span>
  );
}
