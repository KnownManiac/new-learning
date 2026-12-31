"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RoadCreature } from "@/components/road/Creature";
import { LightRing } from "@/components/road/Light";
import { useMaren } from "@/components/road/Maren";
import { Prologue } from "@/components/road/Prologue";
import { MusicToggle } from "@/components/Music";
import { api } from "@/lib/client/api";
import { fx, setRoadAudio, stopSpeaking } from "@/lib/client/roadVoice";
import { useApp } from "@/components/AppState";
import type { AgentSnapshot } from "@/lib/agents";

type Loc = AgentSnapshot["locations"][number];
const mins = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;

export default function RoadPage() {
  const { me } = useApp(); const maren = useMaren();
  const [w, setW] = useState<AgentSnapshot | null>(null); const [sel, setSel] = useState<string | null>(null); const [prologue, setPrologue] = useState(false);
  const here = useRef<HTMLButtonElement>(null); const greeted = useRef(false);
  useEffect(() => { api<AgentSnapshot>("/api/agents").then((x) => { setW(x); setPrologue(x.prologue); }).catch(() => {}); return () => stopSpeaking(); }, []);
  useEffect(() => { if (me) setRoadAudio({ voices: me.user.settings.voices, sfx: me.user.settings.sfx }); }, [me]);
  const cur = w?.next?.locationId ?? w?.locations.filter((l) => l.built).at(-1)?.id ?? "cottage";
  const loc = w?.locations.find((l) => l.id === (sel ?? cur));

  // Start where you are on the road, and let Maren say hello once a visit, on the first tap (browsers need one before sound).
  useEffect(() => { if (w && !prologue) { const el = here.current; if (el) scrollTo(0, scrollY + el.getBoundingClientRect().top - innerHeight * (innerWidth < 768 ? 0.36 : 0.55)); }; }, [w, prologue]);
  const greet = useCallback(() => {
    if (greeted.current || !w || prologue) return; greeted.current = true;
    const day = new Date().toDateString(); const last = localStorage.getItem("road_day"); localStorage.setItem("road_day", day);
    const at = w.locations.find((l) => l.id === cur); const entered = `road_enter_${cur}`; const need = at?.rank?.next ? `${Math.max(0, Math.ceil(at.rank.next.at * at.light!.max / 100) - at.light!.value)} light to ${at.rank.next.name}` : undefined;
    if (!last) void maren.say("arrive"); else if (!localStorage.getItem(entered)) { localStorage.setItem(entered, "1"); void maren.say(`enter-${cur}`); }
    else if (last !== day) void maren.say("return", w.due ? `${w.due} cards ready to revise` : need); else if (w.next?.action === "gate") void maren.say("gate-ahead");
  }, [w, prologue, cur, maren]);

  if (!w || !loc) return <div className="grid min-h-dvh place-items-center"><p className="hand animate-pulse text-xl text-[var(--muted)]">Waiting for the tide…</p></div>;
  const lit = w.total / w.max;
  const pickLoc = (l: Loc) => {
    setSel(l.id); greeted.current = true;
    if (l.status === "soon" || l.status === "locked") { fx.puff(); void maren.say("locked"); return; }
    fx.spark(); const k = `road_enter_${l.id}`; if (!localStorage.getItem(k)) { localStorage.setItem(k, "1"); void maren.say(`enter-${l.id}`); }
  };
  const pts = w.locations.map((l) => l.pos); const upTo = w.locations.findIndex((l) => l.id === cur);

  return (
    <main onPointerDown={greet} className="relative md:grid md:grid-cols-[minmax(0,1fr)_420px]">
      {prologue && <Prologue onDone={() => { setPrologue(false); void api("/api/agents", { json: { type: "prologue-seen" } }); greeted.current = true; localStorage.setItem("road_day", new Date().toDateString()); localStorage.setItem("road_enter_cottage", "1"); void maren.say("arrive").then(() => maren.say("enter-cottage")); }} />}
      <LightBar w={w} lit={lit} />

      <div className="relative mx-auto w-full max-w-[860px] overflow-hidden md:max-w-none">
        <div className="relative aspect-[2/3] w-full">
          <img src="/art/agents/map.webp" alt="The Errand Road, a coast path from a harbour town up to a lighthouse" className="absolute inset-0 h-full w-full" />
          <Night locations={w.locations} />
          <Trail pts={pts} upTo={upTo} />
          <Lighthouse lit={lit} pos={w.locations.at(-1)!.pos} />
          {w.locations.map((l) => <Marker key={l.id} l={l} here={l.id === cur} selected={l.id === loc.id} refEl={l.id === cur ? here : undefined} onClick={() => pickLoc(l)} />)}
        </div>
        <div className="h-[330px] md:hidden" />
      </div>

      <aside className="pointer-events-none fixed inset-x-0 bottom-[calc(56px+var(--safe-b))] z-30 md:sticky md:inset-auto md:top-0 md:h-dvh md:overflow-y-auto md:border-l md:border-[var(--border-soft)] md:bg-[#1C0F26] md:pt-[84px]">
        <AnimatePresence mode="wait"><motion.div key={loc.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="pointer-events-auto"><PlaceCard l={loc} w={w} /></motion.div></AnimatePresence>
      </aside>
    </main>
  );
}

/** The world's light: one number, one lighthouse, always on screen. */
function LightBar({ w, lit }: { w: AgentSnapshot; lit: number }) {
  return (
    <header className="fixed inset-x-2 top-[calc(8px+var(--safe-t))] z-40 flex h-[58px] items-center gap-3 rounded-2xl border border-[var(--border)] bg-[#2A1430]/90 px-3 shadow-[0_12px_40px_#0008] backdrop-blur-md md:left-5 md:right-auto md:w-[440px]">
      <svg viewBox="0 0 34 40" className="h-10 w-9 shrink-0 overflow-visible" aria-hidden>
        <circle cx="17" cy="9" r={8 + lit * 14} fill="#FFD68A" opacity={0.12 + lit * 0.4} /><path d="M12 14h10l3 24H9z" fill="#FFF1E2" /><path d="M11.4 20h11.3l.7 6H10.6zM10 31h14l.8 6H9.2z" fill="#FF8A72" /><rect x="12" y="5" width="10" height="9" rx="1.5" fill={lit > 0.02 ? "#FFC766" : "#5B3B60"} /><path d="M10.5 5L17 0l6.5 5z" fill="#FF8A72" />
      </svg>
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-1.5"><b className="font-[family-name:var(--font-label)] text-[22px] leading-none tabular-nums text-[#FFD68A]">{w.total}</b><span className="text-[13px] text-[var(--muted)]">light</span><span className="ml-auto truncate text-[13px] font-semibold">{w.title}</span></p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/40"><motion.i className="block h-full rounded-full bg-[linear-gradient(90deg,#FF8A72,#FFC766,#FFF3C9)] shadow-[0_0_12px_#FFC766]" initial={{ width: 0 }} animate={{ width: `${Math.max(1.5, Math.min(100, lit * 100))}%` }} transition={{ duration: 1.2 }} /></div>
      </div>
      <MusicToggle className="!h-9 !w-9 shrink-0" />
    </header>
  );
}

/** Dusk lies over the whole coast; every place you light pushes it back. */
function Night({ locations }: { locations: Loc[] }) {
  return (
    <svg viewBox="0 0 100 150" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs><radialGradient id="hole"><stop offset="0" stopColor="#000" /><stop offset=".45" stopColor="#000" stopOpacity=".85" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A0A2E" stopOpacity=".12" /><stop offset=".16" stopColor="#1A0A2E" stopOpacity=".4" /><stop offset="1" stopColor="#150826" stopOpacity=".56" /></linearGradient>
        <mask id="night"><rect width="100" height="150" fill="#fff" />{locations.map((l) => { const p = l.light?.pct ?? 0; const r = l.status === "open" || l.status === "cleared" ? 11 + p * 0.19 : 0; return r ? <motion.circle key={l.id} cx={l.pos[0]} cy={l.pos[1] * 1.5} fill="url(#hole)" initial={{ r: 0 }} animate={{ r }} transition={{ duration: 1.6, delay: 0.2 }} /> : null; })}</mask></defs>
      <rect width="100" height="150" fill="url(#dusk)" mask="url(#night)" />
      {locations.map((l) => (l.light && l.light.pct > 2 ? <circle key={l.id} cx={l.pos[0]} cy={l.pos[1] * 1.5} r={7 + l.light.pct * 0.12} fill={l.tint} opacity={0.05 + l.light.pct * 0.0016} style={{ mixBlendMode: "screen", filter: "blur(2.4px)" }} /> : null))}
    </svg>
  );
}

function Trail({ pts, upTo }: { pts: [number, number][]; upTo: number }) {
  const seg = useMemo(() => pts.slice(0, -1).map((a, i) => { const b = pts[i + 1]; const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.22, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.1; return `M${a[0]} ${a[1] * 1.5} Q${mx} ${my * 1.5} ${b[0]} ${b[1] * 1.5}`; }), [pts]);
  return (
    <svg viewBox="0 0 100 150" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {seg.map((d, i) => i < upTo
        ? <g key={i}><path d={d} fill="none" stroke="#FFC766" strokeOpacity=".35" strokeWidth="9" vectorEffect="non-scaling-stroke" style={{ filter: "blur(3px)" }} /><motion.path d={d} fill="none" stroke="#FFF0C4" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.3 + i * 0.35 }} /></g>
        : i < 4 ? <path key={i} d={d} fill="none" stroke="#FFE3C4" strokeOpacity=".5" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /> : null)}
    </svg>
  );
}

function Lighthouse({ lit, pos }: { lit: number; pos: [number, number] }) {
  if (lit < 0.01) return null;
  return (
    <div className="pointer-events-none absolute" style={{ left: `${pos[0]}%`, top: `${pos[1] - 0.6}%` }} aria-hidden>
      <span className="absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#FFF3C9,#FFC76688_30%,transparent_70%)]" style={{ opacity: 0.25 + lit * 0.75, animation: "road-flicker 4s infinite" }} />
      <span className="absolute left-0 top-0 h-[26px] w-[60vw] origin-left -translate-y-1/2 bg-[linear-gradient(90deg,#FFF3C9,transparent)] [clip-path:polygon(0_44%,100%_0,100%_100%,0_56%)]" style={{ opacity: 0.08 + lit * 0.6, transformOrigin: "0 50%", animation: "road-beam 9s ease-in-out infinite alternate" }} />
    </div>
  );
}

function Marker({ l, here, selected, onClick, refEl }: { l: Loc; here: boolean; selected: boolean; onClick: () => void; refEl?: React.Ref<HTMLButtonElement> }) {
  const p = l.light?.pct ?? 0; const open = l.status === "open" || l.status === "cleared"; const rank = l.rank?.index ?? 0;
  return (
    <button ref={refEl} onClick={onClick} aria-label={`${l.name}: ${l.status === "soon" ? "not built yet" : l.status === "locked" ? "locked" : `${p}% lit`}`} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${l.pos[0]}%`, top: `${l.pos[1]}%` }}>
      {rank === 4 && <span className="pointer-events-none absolute bottom-1/2 left-1/2 h-40 w-10 -translate-x-1/2 bg-[linear-gradient(0deg,#FFF3C9cc,transparent)] [clip-path:polygon(40%_100%,60%_100%,100%_0,0_0)]" />}
      {rank >= 3 && Array.from({ length: 6 }, (_, i) => <motion.span key={i} className="pointer-events-none absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-[#FFF0B0] shadow-[0_0_6px_#FFE08A]" animate={{ x: [0, Math.cos(i) * 38, Math.cos(i + 2) * 32, 0], y: [0, Math.sin(i) * 32, Math.sin(i + 2) * 38, 0], opacity: [0, 1, 0.6, 0] }} transition={{ duration: 6 + i, repeat: Infinity }} />)}
      {here && <motion.span className="pointer-events-none absolute left-1/2 top-1/2 -ml-9 -mt-9 h-[72px] w-[72px] rounded-full border-2" style={{ borderColor: l.tint }} animate={{ scale: [0.8, 1.5], opacity: [0.9, 0] }} transition={{ duration: 2, repeat: Infinity }} />}
      <span className="relative grid place-items-center rounded-full transition-transform" style={{ width: open ? 58 : 34, height: open ? 58 : 34, background: open ? "#2A1430e6" : "#1C0F26cc", boxShadow: open ? `0 0 ${10 + p * 0.5}px ${l.tint}` : "none", outline: selected ? "2px solid #FFF1E2" : undefined, outlineOffset: 3 }}>
        {open ? <LightRing pct={p} value={l.light!.value} tint={l.tint} size={54} /> : <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="#D3B4C4" strokeWidth="1.8"><rect x="4.5" y="9" width="11" height="8" rx="2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>}
        {l.due > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#6FE3D0] px-1 font-[family-name:var(--font-label)] text-[11px] font-bold text-[#12332E]" title="Cards to revise">{l.due}</span>}
      </span>
      {(open || selected || l.built) && <span className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${l.id === "workshop" ? "bottom-full mb-1" : "top-full mt-1"} rounded-full bg-[#1C0F26cc] px-2 py-0.5 text-[12px] font-bold`}>{l.name}</span>}
    </button>
  );
}

function PlaceCard({ l, w }: { l: Loc; w: AgentSnapshot }) {
  const next = l.lessons.find((x) => x.status !== "cleared") ?? null; const dim = l.lessons.filter((x) => x.gate && x.light < 80).sort((a, b) => a.light - b.light)[0];
  const [all, setAll] = useState(false);
  if (l.status === "soon") return (
    <div className="mx-2 rounded-[22px] border border-[var(--border)] bg-[#2A1430]/95 p-5 shadow-[0_18px_60px_#000a] md:mx-5">
      <p className="text-[13px] text-[var(--muted)]">Section {l.section}: {l.topic}</p><h2 className="font-[family-name:var(--font-display)] text-[24px] font-semibold">{l.name}</h2><p className="hand mt-1 text-[17px] text-[#FFE3C4]">{l.blurb}</p>
      <p className="mt-3 rounded-xl bg-black/25 px-3 py-2.5 text-[14px] text-[var(--muted)]">This stretch of road isn&apos;t built yet.</p>
    </div>
  );
  const pct = l.light!.pct; const r = l.rank!; const need = r.next ? Math.max(0, Math.ceil((r.next.at * l.light!.max) / 100) - l.light!.value) : 0;
  return (
    <div className="mx-2 rounded-[22px] border bg-[#2A1430] p-4 shadow-[0_18px_60px_#000a] md:mx-5 md:p-5" style={{ borderColor: `${l.tint}66` }}>
      <div className="flex items-center gap-3">
        <LightRing pct={pct} value={l.light!.value} tint={l.tint} size={72} />
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-display)] text-[20px] font-semibold leading-tight">{l.name}</h2>
          <p className="truncate text-[13px] text-[var(--muted)]">{l.topic}</p>
          <p className="mt-1 text-[14px]"><b style={{ color: l.tint }}>{r.name}</b>{r.next ? <span className="text-[#FFE3C4]">, {need} light to {r.next.name}</span> : ", as bright as it gets"}</p>
        </div>
        {l.keeper && <div className="-mr-2 -mt-2 w-[72px] shrink-0"><RoadCreature who={l.keeper.id as "nib"} size={78} wander={false} enter={false} mood={r.index === 4 ? "happy" : "idle"} /></div>}
      </div>
      <ol className={`mt-3 space-y-1 ${all ? "" : "max-md:hidden"}`}>
        {l.lessons.map((x) => { const lock = x.status === "locked"; const href = x.status === "lesson-done" ? `/gate/${x.id}` : x.status === "cleared" ? `/gate/${x.id}` : `/learn/${x.id}`;
          const row = <><Lamp v={x.light} tint={l.tint} lock={lock} /><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{x.title}</b><span className="text-[12px] text-[var(--muted)]">{lock ? "Opens after the gate before it" : x.status === "cleared" ? (x.light < 80 ? "Replay the gate for more light" : "Gate open") : x.status === "lesson-done" ? "Gate waiting" : x.ready ? mins(x.duration) : "Video on its way"}</span></span><b className="font-[family-name:var(--font-label)] text-[14px] tabular-nums" style={{ color: x.light ? "#FFD68A" : "#7B5A78" }}>{x.light}<span className="text-[11px] font-medium text-[#A98BA0]">/100</span></b></>;
          return <li key={x.id} className="flex items-center">{lock || (!x.ready && x.status === "open") ? <div className="flex min-h-[52px] flex-1 items-center gap-3 px-2 opacity-55">{row}</div> : <Link href={href} className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 rounded-xl px-2 hover:bg-white/5">{row}</Link>}{x.status === "cleared" && x.ready && <Link href={`/learn/${x.id}`} aria-label={`Watch ${x.title} again`} className="grid h-11 w-11 place-items-center rounded-full text-[var(--muted)] hover:bg-white/5"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg></Link>}</li>; })}
      </ol>
      <div className="mt-3 flex gap-2">
        {l.status === "locked" ? <p className="flex-1 rounded-xl bg-black/25 px-3 py-2.5 text-[14px] text-[var(--muted)]">Open every gate in the place before this, and light it to Ember.</p>
          : next ? next.status === "lesson-done" ? <Link href={`/gate/${next.id}`} className="btn-cta h-12 min-w-0 flex-1 text-[15px]">Face {l.keeper?.name} at the gate</Link>
            : next.ready ? <Link href={`/learn/${next.id}`} className="btn-cta h-12 min-w-0 flex-1 text-[15px]"><span className="truncate">{next.watched > 15 ? "Keep watching" : "Watch"}: {next.title}</span></Link> : <span className="btn-cta h-12 flex-1 opacity-60 grayscale">Video on its way</span>
          : dim ? <Link href={`/gate/${dim.id}`} className="btn-cta h-12 min-w-0 flex-1 text-[15px]"><span className="truncate">Brighten: {dim.title}</span></Link> : <span className="grid h-12 flex-1 place-items-center rounded-xl bg-black/25 text-[14px] text-[#FFD68A]">Every lantern here is burning bright</span>}
        <button onClick={() => setAll(!all)} aria-expanded={all} className="btn-ghost h-12 md:!hidden">{all ? "Less" : `${l.lessons.length} lessons`}</button>
      </div>
      <div className={`mt-2 gap-2 ${all ? "grid grid-cols-2" : "hidden md:grid md:grid-cols-2"}`}>
        <Link href="/night" className="btn-ghost h-12 !px-2 text-[14px]">Revise{w.due ? ` (${w.due})` : ""}</Link>
        <Link href="/agents/picks" className="btn-ghost h-12 !px-2 text-[14px]">Tool picks</Link>
      </div>
    </div>
  );
}

function Lamp({ v, tint, lock }: { v: number; tint: string; lock: boolean }) {
  return <svg viewBox="0 0 24 30" className="h-8 w-6 shrink-0 overflow-visible" aria-hidden>{v > 0 && <circle cx="12" cy="16" r={7 + v * 0.07} fill={tint} opacity={0.12 + v * 0.0035} />}<path d="M8 6h8l2 4v13H6V10z" fill={v ? tint : "#3A2140"} fillOpacity={v ? 0.35 + v * 0.0065 : 1} stroke={lock ? "#6B4B70" : "#FFE3C4"} strokeWidth="1.6" /><path d="M9 6a3 3 0 0 1 6 0M8 26h8" stroke={lock ? "#6B4B70" : "#FFE3C4"} strokeWidth="1.6" fill="none" /></svg>;
}
