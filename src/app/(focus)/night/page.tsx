"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { RoadCreature, type Mood } from "@/components/road/Creature";
import { MarenProvider, useMaren } from "@/components/road/Maren";
import { useApp } from "@/components/AppState";
import { api, ApiError } from "@/lib/client/api";
import { chirp, fx, say, setRoadAudio, stopSpeaking, type Who } from "@/lib/client/roadVoice";
import { useMic } from "@/lib/client/useMic";

type Card = { id: string; lesson: string; front: string; back: string; options: string[]; answer: number; due: boolean; place: string; tint: string };
type Best = { best: number; bestCombo: number; most: number; plays: number; light: number };
type Hub = { due: number; deck: number; sprint: Best; total: number; max: number };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const COLOR = { flick: "#FFB45E", mumble: "#8FB8FF", jape: "#FF9A7A", trickle: "#6FE3D0" } as const;

export default function Page() {
  return <MarenProvider className="bottom-[calc(10px+var(--safe-b))] left-2 md:bottom-6 md:left-6"><Night /></MarenProvider>;
}

function Night() {
  const { me } = useApp(); const [mode, setMode] = useState<"hub" | "knocks" | "sprint">("hub"); const [hub, setHub] = useState<Hub | null>(null); const maren = useMaren(); const hello = useRef(false);
  useEffect(() => { if (me) setRoadAudio({ voices: me.user.settings.voices, sfx: me.user.settings.sfx }); }, [me]);
  useEffect(() => { if (mode === "hub") api<Hub>("/api/night").then((h) => { setHub(h); if (h.due && !hello.current) { hello.current = true; void maren.say("revision"); } }).catch(() => {}); }, [mode, maren]);
  useEffect(() => () => stopSpeaking(), []);
  const back = () => { stopSpeaking(); setMode("hub"); };
  return (
    <main className="road relative min-h-dvh overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 bg-[url(/art/agents/map.webp)] bg-[length:230%] bg-[position:30%_88%] opacity-25 md:bg-cover" /><div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#4A255488,#1C0F26_72%)]" />
      {mode === "hub" ? (
        <div className="relative mx-auto max-w-[920px] px-4 pb-10 pt-[calc(10px+var(--safe-t))]">
          <Top href="/agents" />
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-[34px] font-semibold leading-tight md:text-[44px]">The Night Shift</h1>
          <p className="mt-1 max-w-[520px] text-[15px] leading-relaxed text-[#FFE3C4]">Four small creatures keep the road&apos;s lanterns steady after dark. They do it by asking you things.</p>
          {!hub ? null : hub.deck === 0 ? <p className="mt-6 rounded-2xl border border-[var(--border)] bg-black/25 p-5 text-[15px]">Nothing to revise yet. Every lesson you finish leaves four cards here. <Link href="/agents" className="font-bold text-[#FFB08F] underline">Go and watch one</Link>.</p> : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <button onClick={() => { maren.quiet(); setMode("knocks"); }} className="group relative overflow-hidden rounded-[24px] border border-[#8FB8FF55] bg-[linear-gradient(160deg,#3A2A66,#2A1430)] p-5 text-left">
                <span className="flex h-[132px] items-end justify-center">{(["flick", "mumble", "jape"] as Who[]).map((w) => <span key={w} className="-mx-2.5"><RoadCreature who={w} size={128} wander={false} enter={false} /></span>)}</span>
                <span className="mt-3 block font-[family-name:var(--font-display)] text-[24px] font-semibold">Three Knocks</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-[#DCD0F0]">Each card comes back two or three times: tap it, say it, then catch the fib.</span>
                <span className="mt-3 inline-flex rounded-full bg-[#6FE3D0] px-3 py-1 text-[13px] font-bold text-[#12332E]">{hub.due ? `${Math.min(8, hub.due)} of ${hub.due} due now` : "Nothing due, practise anyway"}</span>
              </button>
              <button onClick={() => { maren.quiet(); setMode("sprint"); }} className="relative overflow-hidden rounded-[24px] border border-[#6FE3D055] bg-[linear-gradient(160deg,#1E5254,#2A1430)] p-5 text-left">
                <span className="flex h-[132px] items-end justify-center"><RoadCreature who="trickle" size={148} wander={false} enter={false} /></span>
                <span className="mt-3 block font-[family-name:var(--font-display)] text-[24px] font-semibold">The Sand Run</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-[#CFEDE6]">Two minutes. Answer as many as you can, and keep the streak alive.</span>
                <span className="mt-3 inline-flex rounded-full bg-[#FFC766] px-3 py-1 text-[13px] font-bold text-[#3A2208]">{hub.sprint.plays ? `Your record: ${hub.sprint.best}` : "Set your first record"}</span>
              </button>
            </div>
          )}
        </div>
      ) : mode === "knocks" ? <Knocks onExit={back} onSprint={() => setMode("sprint")} /> : <Sprint onExit={back} />}
    </main>
  );
}

function Top({ href, onClick, children }: { href?: string; onClick?: () => void; children?: React.ReactNode }) {
  const c = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/25 hover:bg-black/40"; const i = <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg>;
  return <div className="flex h-12 items-center gap-3">{href ? <Link href={href} aria-label="Back to the road" className={c}>{i}</Link> : <button onClick={onClick} aria-label="Leave this game" className={c}>{i}</button>}{children}</div>;
}

function Options({ card, picked, onPick, big = false }: { card: Card; picked: number | null; onPick: (i: number) => void; big?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { const i = "1234".indexOf(e.key); if (i >= 0 && e.key && picked === null) onPick(i); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onPick, picked]);
  return (
    <div className="grid gap-2.5 md:grid-cols-2">
      {card.options.map((o, i) => { const right = picked !== null && i === card.answer, wrong = picked === i && i !== card.answer;
        return <motion.button key={o} whileTap={{ scale: 0.97 }} animate={wrong ? { x: [0, -8, 7, -4, 0] } : right ? { scale: [1, 1.04, 1] } : {}} disabled={picked !== null} onClick={() => onPick(i)}
          className={`flex min-h-[58px] items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold leading-snug transition-colors ${big ? "text-[16px]" : "text-[15px]"} ${right ? "border-[#7BE0A0] bg-[#1E5B40]" : wrong ? "border-[#FF7A8A] bg-[#6A2038]" : picked !== null ? "border-transparent bg-white/5 opacity-50" : "border-[#FFE3C433] bg-[#3A2044] hover:border-[#FFC766]"}`}>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-black/30 font-[family-name:var(--font-label)] text-[13px]">{"ABCD"[i]}</span>{o}</motion.button>; })}
    </div>
  );
}

type Knock = { host: "flick" | "mumble" | "jape"; card: Card; fib?: string };
const mix = <T extends { id: string }>(a: T[], last?: string) => { const b = [...a].sort(() => Math.random() - 0.5); if (b.length > 1 && b[0].id === last) b.push(b.shift()!); return b; };

/** Each card knocks two or three times: Flick (tap), Mumble (say it), then Jape for anything that slipped. */
function Knocks({ onExit, onSprint }: { onExit: () => void; onSprint: () => void }) {
  const [q, setQ] = useState<Knock[] | null>(null); const [at, setAt] = useState(0); const [picked, setPicked] = useState<number | null>(null); const [text, setText] = useState(""); const [state, setState] = useState<"ask" | "judging" | "shown">("ask");
  const [mood, setMood] = useState<Mood>("idle"); const [act, setAct] = useState<{ kind: "hop" | "shake" | "leap" | "nod"; key: number }>(); const [caption, setCaption] = useState(""); const [verdict, setVerdict] = useState<{ ok: boolean; text: string } | null>(null); const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ light: number; graded: { cardId: string; rating: number; next: string }[] } | null>(null); const cards = useRef<Card[]>([]); const res = useRef<Record<string, { tap: boolean; q: number; fib?: boolean }>>({}); const lastHost = useRef(""); const alive = useRef(true);
  const mic = useMic((t) => setText((x) => (x ? `${x} ${t}` : t))); const k = q?.[at];
  const move = (kind: "hop" | "shake" | "leap" | "nod") => setAct((a) => ({ kind, key: (a?.key ?? 0) + 1 }));
  useEffect(() => { alive.current = true; void api<{ cards: Card[] }>("/api/night?mode=knocks").then(({ cards: c }) => { cards.current = c; const one = mix(c); const two = mix(c, one.at(-1)?.id); setQ([...one.map((card) => ({ host: "flick" as const, card })), ...two.map((card) => ({ host: "mumble" as const, card }))]); }); return () => { alive.current = false; }; }, []);
  useEffect(() => { if (k && k.host !== lastHost.current) { const first = !lastHost.current; lastHost.current = k.host; chirp(k.host); if (!first) void say(k.host, "start", setCaption); } }, [k]);

  async function next(list = q!) {
    if (!alive.current) return; setPicked(null); setText(""); setVerdict(null); setCaption(""); setMood("idle"); setState("ask"); setErr(null);
    if (at + 1 < list.length) { setAt(at + 1); return; }
    if (k!.host !== "jape") { // anything that slipped gets a third knock
      const slipped = cards.current.filter((c) => !res.current[c.id].tap || res.current[c.id].q < 2);
      if (slipped.length) { const more = mix(slipped).map((card) => ({ host: "jape" as const, card, fib: Math.random() < 0.5 ? card.options.filter((_, i) => i !== card.answer)[Math.floor(Math.random() * 3)] : undefined })); setQ([...list, ...more]); setAt(at + 1); return; }
    }
    fx.bell(); setDone(await api("/api/night", { json: { type: "knocks", results: Object.entries(res.current).map(([cardId, r]) => ({ cardId, ...r })) } }));
  }
  const react = async (ok: boolean, key: string, t: string) => { setVerdict({ ok, text: t }); setState("shown"); setMood(ok ? "happy" : "sad"); move(ok ? "leap" : "shake"); if (ok) fx.grain(4); else fx.puff(); chirp(k!.host, ok ? "good" : "bad"); await wait(250); void say(k!.host, key, setCaption); };
  async function tap(i: number) { if (picked !== null) return; const ok = i === k!.card.answer; setPicked(i); (res.current[k!.card.id] ??= { tap: false, q: 0 }).tap = ok; await react(ok, ok ? "right" : "wrong", ""); await wait(ok ? 1250 : 2300); await next(); }
  async function speak() {
    if (!text.trim() || state !== "ask") return; setState("judging"); move("nod"); chirp("mumble"); setErr(null);
    try { const v = await api<{ score: number; praise: string; back: string }>("/api/night", { json: { type: "say", cardId: k!.card.id, answer: text } }); res.current[k!.card.id].q = v.score; await react(v.score >= 2, v.score >= 2 ? "right" : v.score === 1 ? "close" : "wrong", v.back); }
    catch (e) { setErr(e instanceof ApiError ? e.message : "Try again."); setState("ask"); }
  }
  async function fib(says: boolean) { const isFib = !!k!.fib; const ok = says === isFib; res.current[k!.card.id].fib = ok; await react(ok, ok ? (isFib ? "caught" : "right") : isFib ? "wrong" : "truth", k!.card.back); }

  if (done) { const steady = done.graded.filter((g) => g.rating >= 3).length; return (
    <div className="relative grid min-h-dvh place-items-center px-5"><div className="w-full max-w-[400px] text-center">
      <div className="flex justify-center">{(["flick", "mumble", "jape"] as Who[]).map((w) => <span key={w} className="-mx-2"><RoadCreature who={w} size={118} mood="happy" wander={false} act={{ kind: "leap", key: 1 }} /></span>)}</div>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-[32px] font-semibold">{steady === done.graded.length ? "Every light is steady" : `${steady} of ${done.graded.length} lights steady`}</h1>
      <p className="mt-1 text-[15px] text-[#FFE3C4]">{done.light ? <><b className="text-[#FFD68A]">+{done.light} light</b> added to the places these came from.</> : "No new light this time."} {steady < done.graded.length && "The shaky ones will knock again soon."}</p>
      <button onClick={onSprint} className="btn-cta mt-6 h-12 w-full">Try the Sand Run</button><button onClick={onExit} className="btn-ghost mt-2 h-12 w-full">Done for tonight</button>
    </div></div>); }
  if (!q || !k) return <div className="relative p-4"><Top onClick={onExit} /></div>;
  const c = COLOR[k.host];
  return (
    <div className="relative mx-auto flex min-h-dvh max-w-[680px] flex-col px-4 pb-[calc(18px+var(--safe-b))] pt-[calc(8px+var(--safe-t))]">
      <Top onClick={onExit}><div className="h-2 flex-1 overflow-hidden rounded-full bg-black/40"><motion.i className="block h-full rounded-full" style={{ background: c }} animate={{ width: `${((at + (state === "shown" ? 1 : 0)) / q.length) * 100}%` }} /></div><span className="font-[family-name:var(--font-label)] text-[13px] tabular-nums text-[var(--muted)]">{at + 1}/{q.length}</span></Top>
      <div className="mt-1 flex items-start gap-1 md:justify-center"><div className="h-[190px] w-[190px] shrink-0 md:h-[250px] md:w-[250px]">
        <AnimatePresence mode="wait"><motion.div key={k.host} initial={{ opacity: 0, y: 40, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: -120, rotate: -14 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}><RoadCreature who={k.host} size="100%" mood={mood} act={act} wander={false} enter={false} lean={text ? 0.6 : 0} /></motion.div></AnimatePresence></div>
        <div className="min-w-0 flex-1 pt-6 md:w-[240px] md:flex-none"><AnimatePresence mode="wait">{caption && <motion.p key={caption} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="hand w-fit rounded-2xl rounded-bl-sm bg-[#FFF6E6] px-3.5 py-2 text-[17px] leading-snug text-[#2A1430]">{caption}</motion.p>}</AnimatePresence></div>
      </div>
      <motion.section key={`${at}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
        <p className="text-[13px]" style={{ color: c }}>{k.host === "flick" ? "Flick says: pick one" : k.host === "mumble" ? "Mumble says: tell me in your own words" : "Jape says: true, or a fib?"}</p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-snug md:text-[26px]">{k.card.front}</h2>
        <div className="mt-4">
          {k.host === "flick" && <Options card={k.card} picked={picked} onPick={(i) => void tap(i)} />}
          {k.host === "jape" && <><p className="hand rounded-2xl border-2 border-dashed border-[#FF9A7A88] bg-black/25 px-4 py-4 text-[20px] leading-snug">“{k.fib ?? k.card.options[k.card.answer]}”</p>{state === "ask" && <div className="mt-3 grid grid-cols-2 gap-3"><button onClick={() => void fib(false)} className="h-14 rounded-2xl bg-[#2F8F6B] text-[17px] font-bold">True</button><button onClick={() => void fib(true)} className="h-14 rounded-2xl bg-[#C24A5E] text-[17px] font-bold">Fib!</button></div>}</>}
          {k.host === "mumble" && state !== "shown" && <>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} autoFocus disabled={state !== "ask"} aria-label="Your answer" placeholder={mic.on ? "Listening…" : mic.busy ? "Writing down what you said…" : "Type it, or tap the mic and say it"} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void speak(); } }} className="w-full resize-none rounded-2xl border border-[var(--border)] bg-black/30 px-4 py-3 text-[16px] outline-none placeholder:text-[var(--muted)] focus:border-[#8FB8FF]" />
            <div className="mt-2 flex gap-2">{mic.ok && <button onClick={() => { stopSpeaking(); void mic.toggle(); }} aria-label={mic.on ? "Stop recording" : "Speak your answer"} className={`grid h-12 w-14 place-items-center rounded-[10px] border border-[var(--border)] ${mic.on ? "animate-pulse bg-[#FF5C6C]" : "bg-[#4B2A52]/60"}`}><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button>}<button onClick={() => void speak()} disabled={!text.trim() || state !== "ask"} className="btn-cta h-12 flex-1">{state === "judging" ? "Mumble is reading…" : "That's my answer"}</button></div>
            {state === "ask" && <button onClick={() => { res.current[k.card.id].q = 0; void react(false, "wrong", k.card.back); }} className="mt-1 min-h-11 w-full text-[14px] text-[var(--muted)]">I don&apos;t remember</button>}{err && <p role="alert" className="text-[13px] text-[#FF9FA8]">{err}</p>}</>}
          {state === "shown" && k.host !== "flick" && verdict && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3"><div className={`rounded-2xl border p-4 text-[15px] leading-relaxed ${verdict.ok ? "border-[#7BE0A088] bg-[#1E5B4066]" : "border-[#FF7A8A88] bg-[#6A203866]"}`}>{k.host === "mumble" && text && <p className="mb-2 text-[14px] text-[#E8D2DC]">You said: {text}</p>}{verdict.text}</div><button autoFocus onClick={() => { stopSpeaking(); void next(); }} className="btn-cta mt-3 h-12 w-full">Next</button></motion.div>}
        </div>
      </motion.section>
    </div>
  );
}

type Run = { score: number; right: number; combo: number; record: boolean; first: boolean; previous: number; light: number; near: boolean; best: Best };
const TOTAL = 120;
/** Two minutes on the sand. The combo multiplies, a miss only costs time, and the record is yours to beat. */
function Sprint({ onExit }: { onExit: () => void }) {
  const [cards, setCards] = useState<Card[] | null>(null); const [best, setBest] = useState(0); const [phase, setPhase] = useState<"ready" | "run" | "over">("ready"); const [i, setI] = useState(0); const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(TOTAL); const [score, setScore] = useState(0); const [combo, setCombo] = useState(0); const [run, setRun] = useState<Run | null>(null); const [grains, setGrains] = useState(0); const [mood, setMood] = useState<Mood>("idle"); const [act, setAct] = useState<{ kind: "hop" | "shake" | "leap"; key: number }>();
  const log = useRef<{ cardId: string; ok: boolean; ms: number }[]>([]); const shown = useRef(0); const end = useRef(0); const maren = useMaren(); const over = useRef(false);
  const load = useCallback(() => api<{ cards: Card[]; best: Best }>("/api/night?mode=sprint").then((x) => { setCards(x.cards); setBest(x.best.best); }), []);
  useEffect(() => { void load(); void say("trickle", "ready"); return () => { over.current = true; }; }, [load]);
  const mult = combo >= 10 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;

  const finish = useCallback(async () => {
    if (over.current) return; over.current = true; fx.bell(); setPhase("over"); void say("trickle", "end");
    const r = await api<Run>("/api/night", { json: { type: "sprint", answers: log.current } }); await wait(900); setRun(r); setMood(r.record ? "happy" : "idle"); if (r.record) { fx.open(); setAct({ kind: "leap", key: 99 }); }
    await wait(1500); if (r.record && !r.first) await maren.say("record", `${r.score}, up from ${r.previous}`); else if (r.near) await maren.say("record-near", `${r.previous - r.score} short of ${r.previous}`); else await say("trickle", r.record ? "record" : "norecord");
  }, [maren]);
  const finishRef = useRef(finish); useEffect(() => { finishRef.current = finish; });
  useEffect(() => {
    if (phase !== "run") return; let last = TOTAL, beat = 0; end.current = performance.now() + TOTAL * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, (end.current - performance.now()) / 1000); setLeft(s); const n = Math.ceil(s); beat += 0.1;
      if (n !== last) { last = n; if (n === 60) void say("trickle", "half"); if (n === 30) void say("trickle", "thirty"); if (n <= 10 && n > 0) fx.tick(10 - n); if (n === 30) setMood("cross"); }
      if (n > 10 && beat >= (n <= 30 ? 0.5 : 0.67)) { beat = 0; fx.pulse(); }
      if (s <= 0) { clearInterval(t); void finishRef.current(); }
    }, 100); return () => clearInterval(t);
  }, [phase]);

  const start = () => { over.current = false; log.current = []; setI(0); setScore(0); setCombo(0); setGrains(0); setRun(null); setLeft(TOTAL); setMood("idle"); setPicked(null); setPhase("run"); shown.current = performance.now(); void say("trickle", "go"); };
  const pick = useCallback(async (n: number) => {
    if (picked !== null || !cards || over.current) return; const c = cards[i]; const ok = n === c.answer; const ms = Math.round(performance.now() - shown.current); setPicked(n);
    if (ok) { const k = combo + 1; const m = k >= 10 ? 4 : k >= 6 ? 3 : k >= 3 ? 2 : 1; setCombo(k); setScore((s) => s + 10 * m + (ms < 3000 ? 5 : 0)); setGrains((g) => g + 1); fx.grain(k); if ([3, 6, 10].includes(k)) { fx.spark(); setAct({ kind: "leap", key: Date.now() }); } } else { setCombo(0); fx.puff(); setAct({ kind: "shake", key: Date.now() }); }
    const pause = ok ? 220 : 1200; log.current.push({ cardId: c.id, ok, ms: ms + pause }); await wait(pause); if (over.current) return; setPicked(null); setI((x) => (x + 1) % cards.length); shown.current = performance.now();
  }, [picked, cards, i, combo]);

  if (phase === "ready" || !cards) return (
    <div className="relative grid min-h-dvh grid-rows-[auto_1fr] px-4 pt-[calc(8px+var(--safe-t))]"><Top onClick={onExit} /><div className="mx-auto grid w-full max-w-[400px] content-center pb-16 text-center">
      <div className="mx-auto"><RoadCreature who="trickle" size={230} wander={false} /></div><h1 className="mt-4 font-[family-name:var(--font-display)] text-[34px] font-semibold">The Sand Run</h1>
      <p className="mt-1 text-[15px] leading-relaxed text-[#CFEDE6]">Two minutes. Three right in a row doubles your score, six triples it, ten makes it four times. A miss costs only time.</p>
      <p className="mt-3 text-[15px]">{best ? <>Beat <b className="text-[#FFD68A]">{best}</b></> : "No record yet. This one counts."}</p><button disabled={!cards?.length} onClick={start} className="btn-cta mt-5 h-[52px] text-[17px]">Turn the glass</button></div></div>
  );
  if (phase === "over") return (
    <div className="relative grid min-h-dvh place-items-center px-5"><div className="w-full max-w-[400px] text-center">
      <div className="mx-auto w-[190px]"><RoadCreature who="trickle" size={190} mood={mood} act={act} wander={false} enter={false} /></div>
      {!run ? <p className="hand mt-4 text-[22px]">Counting the grains…</p> : <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        {run.record && <motion.p initial={{ scale: 2.2, rotate: -16, opacity: 0 }} animate={{ scale: 1, rotate: -5, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="mx-auto mt-2 w-fit rounded-xl border-[3px] border-[#FFC766] px-4 py-1 font-[family-name:var(--font-label)] text-[18px] font-bold text-[#FFC766]">New record</motion.p>}
        <p className="mt-2 font-[family-name:var(--font-label)] text-[72px] font-bold leading-none tabular-nums text-[#FFF0C4]">{run.score}</p>
        <div className="mx-auto mt-4 max-w-[320px] space-y-2 text-left text-[13px]">{[["This run", run.score, "#6FE3D0"], ["Best", run.best.best, "#FFC766"]].map(([l, v, c]) => <div key={l as string}><div className="flex justify-between"><span>{l}</span><b>{v}</b></div><div className="h-3 overflow-hidden rounded-full bg-black/40"><motion.i className="block h-full rounded-full" style={{ background: c as string }} initial={{ width: 0 }} animate={{ width: `${(100 * (v as number)) / Math.max(1, run.best.best)}%` }} transition={{ duration: 1.1 }} /></div></div>)}</div>
        <p className="mt-4 text-[15px] text-[#CFEDE6]">{run.right} right, longest streak {run.combo}{run.light ? <>, <b className="text-[#FFD68A]">+{run.light} light</b></> : ""}</p>
        <button onClick={() => { void load().then(start); }} className="btn-cta mt-5 h-12 w-full">{run.near ? "So close. Run it again" : "Run it again"}</button><button onClick={onExit} className="btn-ghost mt-2 h-12 w-full">Back to camp</button></motion.div>}
    </div></div>
  );
  const c = cards[i]; const hot = left <= 10;
  return (
    <div className="relative mx-auto flex min-h-dvh max-w-[720px] flex-col px-4 pb-[calc(18px+var(--safe-b))] pt-[calc(8px+var(--safe-t))]">
      <motion.div className="pointer-events-none fixed inset-0" style={{ boxShadow: `inset 0 0 ${mult === 4 ? 120 : 60}px ${hot ? "#FF5C4C" : "#FFC766"}` }} animate={{ opacity: hot ? [0.3, 0.9, 0.3] : mult === 4 ? 0.65 : mult === 3 ? 0.25 : 0 }} transition={hot ? { duration: 1, repeat: Infinity } : { duration: 0.4 }} />
      <Top onClick={onExit}><div className="h-3 flex-1 overflow-hidden rounded-full bg-black/45"><i className="block h-full rounded-full transition-[width] duration-100" style={{ width: `${(left / TOTAL) * 100}%`, background: hot ? "#FF6B4A" : left <= 30 ? "#FFB45E" : "linear-gradient(90deg,#6FE3D0,#FFC766)" }} /></div><b className={`w-14 text-right font-[family-name:var(--font-label)] text-[20px] tabular-nums ${hot ? "text-[#FF8A6A]" : ""}`}>{Math.floor(Math.ceil(left) / 60)}:{String(Math.ceil(left) % 60).padStart(2, "0")}</b></Top>
      <div className="mt-2 flex h-[150px] items-end justify-between md:h-[190px]">
        <div><p className="text-[13px] text-[var(--muted)]">Score{best ? `, record ${best}` : ""}</p><motion.p key={score} initial={{ scale: 1.25, color: "#FFC766" }} animate={{ scale: 1, color: best && score > best ? "#7BE0A0" : "#FFF1E2" }} className="origin-left font-[family-name:var(--font-label)] text-[54px] font-bold leading-none tabular-nums">{score}</motion.p><p className="mt-1 h-5 text-[14px] text-[#CFEDE6]">{combo > 1 ? `${combo} in a row` : ""}</p></div>
        <Jar grains={grains} mult={mult} /><RoadCreature who="trickle" size={128} mood={mood} act={act} wander={false} enter={false} className="shrink-0" />
      </div>
      <AnimatePresence mode="popLayout"><motion.section key={i} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.14 }} className="mt-5"><h2 className="mb-4 min-h-[60px] font-[family-name:var(--font-display)] text-[22px] font-semibold leading-snug md:text-[27px]">{c.front}</h2><Options big card={c} picked={picked} onPick={pick} /></motion.section></AnimatePresence>
    </div>
  );
}

function Jar({ grains, mult }: { grains: number; mult: number }) {
  const h = Math.min(62, grains * 2.4);
  return (
    <svg viewBox="0 0 90 130" className="h-[140px] w-[96px] shrink-0 overflow-visible" aria-label={`Times ${mult}`} role="img">
      <motion.g animate={{ scale: [0.45, 0.75, 1.05, 1.4][mult - 1] }} style={{ originX: 0.5, originY: 1 }} transition={{ type: "spring", stiffness: 240, damping: 12 }}><motion.path d="M45 4c4 14 18 18 18 32a18 18 0 0 1-36 0c0-11 9-15 9-24 5 3 8 7 8 11 3-6 3-12 1-19z" fill={mult === 4 ? "#FF6B4A" : "#FF9A3D"} animate={{ scaleY: [1, 1.1, 0.95, 1] }} style={{ originX: 0.5, originY: 1 }} transition={{ repeat: Infinity, duration: 0.7 }} /><path d="M45 26c3 6 9 8 9 15a9 9 0 0 1-18 0c0-6 6-8 9-15z" fill="#FFE9A8" /></motion.g>
      <text x="45" y="46" textAnchor="middle" fill="#3A1408" style={{ font: "800 15px var(--font-label)" }}>x{mult}</text>
      <clipPath id="jar"><path d="M20 60h50v6q10 6 10 18v30q0 12-12 12H22q-12 0-12-12V84q0-12 10-18z" /></clipPath><g clipPath="url(#jar)"><motion.rect x="8" width="74" height="70" fill="#FFC766" animate={{ y: 126 - h }} /><motion.circle key={grains} cx="45" r="4" fill="#FFF3C9" initial={{ cy: 58, opacity: grains ? 1 : 0 }} animate={{ cy: 122 - h, opacity: 0 }} transition={{ duration: 0.45 }} /></g><path d="M20 60h50v6q10 6 10 18v30q0 12-12 12H22q-12 0-12-12V84q0-12 10-18z" fill="#ffffff14" stroke="#CFEDE6" strokeWidth="2.5" />
    </svg>
  );
}
