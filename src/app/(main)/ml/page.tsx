"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppState";
import { Face } from "@/components/TutorPanel";
import { MapLayer } from "@/components/MapLayer";
import { Creature } from "@/components/Creature";
import { useRouter } from "next/navigation";
import { CAST } from "@/lib/cast";
import { sfx } from "@/lib/client/sfx";
import type { Snapshot } from "@/lib/progress";

// Marker positions as % of the map art (see design/ui-spec.md).
const POS: Record<string, [number, number]> = {
  vector: [19.5, 74.2], gradient: [31.3, 48.9], neural: [16.3, 32.2], attention: [38.4, 21.0],
  diffusion: [58.6, 67.4], reward: [57.3, 39.1], blackbox: [71.6, 19.6],
};
const BLURB: Record<string, string> = {
  vector: "How a machine turns words into arrows, and why the angle between them means something.",
  gradient: "How a model finds the bottom of a valley it can't see, one careful step at a time.",
  neural: "Tiny votes, bends and layers, and how blame flows backwards so a network can learn.",
  attention: "How every word decides which other words to look at. The engine inside every chatbot.",
  diffusion: "How image generators pull a brand new picture out of pure static.",
  reward: "Learning by trying, with no answer key, and how people's preferences become rewards.",
  blackbox: "Everything comes together: what's really happening when a chatbot answers you.",
};
type R = Snapshot["regions"][number];
const mins = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;

export default function MapPage() {
  const { me } = useApp();
  const [sel, setSel] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const current = me?.nextStop?.regionId ?? "vector";
  const region = useMemo(() => me?.regions.find((r) => r.id === (sel ?? current)), [me, sel, current]);

  // Phone: centre the pan strip on the current marker.
  useEffect(() => {
    const el = strip.current; if (!el || !me) return;
    const [x] = POS[current]; el.scrollLeft = (el.scrollWidth * x) / 100 - el.clientWidth / 2;
  }, [me, current]);

  if (!me) return <div className="grid min-h-dvh place-items-center"><p className="hand animate-pulse text-xl text-[var(--muted)]">Lighting the lanterns…</p></div>;

  const markers = (labelAll: boolean) => me.regions.map((r, i) => (
    <Marker key={r.id} r={r} n={i + 1} memory={me.memoryByRegion[r.id]} current={r.id === current} selected={r.id === sel} label={labelAll || r.id === current || r.id === sel}
      onClick={() => { if (r.status === "locked") { sfx("wrong"); setSel(r.id); } else { sfx("tap"); setSel(r.id); } }} />
  ));
  const quillLine = !me.user.placed ? "Before we set off, let me see what you already know. Five minutes, no penalties."
    : me.cleared === 7 ? "Every region cleared. The fog never fully lifts, but you know its shape now."
    : me.due > 0 ? `${me.due === 1 ? "A shape" : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][me.due] ?? me.due} shapes`} in the fog behind us. Best to greet them before they grow.`
    : "The path is lit. Every step forward is a step toward the Black Box.";

  return (
    <main className="relative min-h-dvh pb-[calc(72px+var(--safe-b))] md:pb-0">
      {/* desktop: full-bleed map */}
      <div className="fixed inset-0 hidden overflow-hidden md:block">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: "max(100vw, 150vh)", height: "max(100vh, 66.667vw)" }}>
          <img src="/art/map.webp" alt="Map of the seven regions" className="absolute inset-0 h-full w-full" />
          <MapLayer me={me} pos={POS} />
          {markers(true)}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,transparent_55%,#0B142699)]" />
      </div>

      {/* phone: pannable strip */}
      <div ref={strip} className="relative h-[58svh] overflow-x-auto overflow-y-hidden md:hidden" style={{ scrollbarWidth: "none" }}>
        <div className="relative h-full" style={{ width: "calc(58svh * 1.5)" }}>
          <img src="/art/map.webp" alt="Map of the seven regions" className="absolute inset-0 h-full w-full" />
          <MapLayer me={me} pos={POS} compact />
          {markers(false)}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[58svh] bg-[linear-gradient(90deg,#0B1426_0,transparent_24px,transparent_calc(100%-24px),#0B1426)] md:hidden" />

      {/* cards: phone sheet / desktop rail */}
      <section className="relative z-20 -mt-5 space-y-3 rounded-t-[20px] bg-[#0F1B33] px-4 pb-4 pt-3 md:fixed md:right-6 md:top-[84px] md:mt-0 md:w-[316px] md:space-y-3 md:bg-transparent md:p-0">
        <div className="mx-auto h-1 w-9 rounded bg-[#24365C] md:hidden" />
        <div className="flex items-center gap-2.5 md:hidden">
          <Face who="quill" size={28} />
          <p className="hand text-[16px] leading-snug text-[#E8DFC9]">{quillLine}</p>
        </div>
        {!me.user.placed && (
          <Link href="/placement" className="glass block p-4">
            <p className="eyebrow">Before the journey</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-[18px] font-semibold">Find your path</p>
            <p className="mt-1 text-[14px] text-[#D9D2C2]">Seven quick questions decide whether you start at the beginning or skip ahead.</p>
            <span className="btn-ghost mt-3 w-full">Test me</span>
          </Link>
        )}
        {region && <NextStop r={region} me={me} />}
        <FogCard me={me} />
        <Party />
      </section>

      {/* desktop: Quill's line */}
      <div className="glass fixed bottom-6 left-6 z-20 hidden max-w-[420px] items-center gap-3 p-3 pr-5 md:flex">
        <Face who="quill" size={58} />
        <div><p className="eyebrow !text-[var(--amber)]">Old Quill</p><p className="hand mt-0.5 text-[16px] leading-snug">“{quillLine}”</p></div>
      </div>
    </main>
  );
}

function Marker({ r, n, current, selected, label, onClick, memory }: { r: R; n: number; current: boolean; selected: boolean; label: boolean; onClick: () => void; memory?: number }) {
  const [x, y] = POS[r.id];
  const state = r.status === "cleared" ? "done" : r.status === "locked" ? "locked" : "current";
  const fill = state === "done" ? "var(--done)" : state === "locked" ? "var(--lock)" : "var(--cur)";
  return (
    <button onClick={onClick} aria-label={`${r.name}: ${r.status === "locked" ? "locked" : r.status === "cleared" ? "cleared" : "open"}`}
      className="absolute z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-[70%] place-items-center transition-opacity" style={{ left: `${x}%`, top: `${y}%`, opacity: memory === undefined || memory >= 0.9 ? 1 : Math.max(0.55, 0.55 + (memory - 0.5) * 1.1) }}>
      {current && state !== "done" && (
        <>
          <motion.span className="absolute h-14 w-14 rounded-full bg-[#FFC766]/20" animate={{ scale: [1, 1.5], opacity: [0.5, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} />
          <motion.span className="absolute h-14 w-14 rounded-full bg-[#FFC766]/15" animate={{ scale: [1, 1.9], opacity: [0.4, 0] }} transition={{ repeat: Infinity, duration: 2.4, delay: 0.6 }} />
        </>
      )}
      <svg viewBox="0 0 28 40" className="relative h-10 w-7" style={{ filter: state === "current" ? "drop-shadow(0 0 10px #FFC766)" : undefined, transform: selected ? "scale(1.15)" : undefined }}>
        <path d="M9 4h10v3H9z" fill="#2A2A30" />
        <path d="M6 8h16l-2 18H8z" fill={fill} stroke="#1A1408" strokeWidth="1.5" />
        <path d="M14 26v10" stroke="#1A1408" strokeWidth="2" />
        <text x="14" y="21" textAnchor="middle" style={{ font: "700 11px var(--font-label)" }} fill={state === "locked" ? "#C9D3E6" : "#14203A"}>{state === "done" ? "✓" : n}</text>
      </svg>
      {label && (
        <span className="pointer-events-none absolute top-full mt-0.5 whitespace-nowrap font-[family-name:var(--font-label)] text-[11px] font-semibold uppercase tracking-[.08em] text-[var(--text)] [paint-order:stroke] [-webkit-text-stroke:3px_#0B1426]">
          {r.name}
        </span>
      )}
    </button>
  );
}

function NextStop({ r, me }: { r: R; me: Snapshot }) {
  const router = useRouter();
  const locked = r.status === "locked";
  const href = r.status === "lesson-done" ? `/boss/${r.id}` : `/learn/${r.lessonId}`;
  const verb = locked ? "Locked" : r.status === "cleared" ? "Walk it again" : r.status === "lesson-done" ? `Face ${r.boss.name}` : r.watched > 20 ? "Continue the journey" : "Begin";
  const isNext = me.nextStop?.regionId === r.id;
  return (
    <motion.div key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="glass relative p-4">
      <p className="eyebrow">{isNext ? "Next stop" : r.status === "cleared" ? "Cleared" : locked ? "Ahead" : "Open"} · {r.name}</p>
      <span className="absolute right-4 top-3.5 font-[family-name:var(--font-label)] text-[12px] font-semibold text-[var(--amber)]">{r.status === "cleared" ? "✓" : r.status === "lesson-done" ? "+250" : "+120"}</span>
      <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-tight">{r.status === "lesson-done" ? `Checkpoint: ${r.boss.name}` : r.topic}</h2>
      <p className="mt-1.5 text-[14px] leading-5 text-[#D9D2C2]">{r.status === "lesson-done" ? `${r.boss.title} guards the way on. Three questions; two right opens the pass.` : locked ? "Clear the checkpoint before this one to light the way here." : BLURB[r.id]}</p>
      {!locked && r.status !== "lesson-done" && (
        <div className="mt-2.5 flex gap-3 font-[family-name:var(--font-label)] text-[12px] font-semibold text-[var(--muted)]">
          <span>▶ {r.duration ? mins(r.duration) : "rendering"}</span><span>3 classmate questions</span>
          {r.watched > 20 && r.status !== "cleared" && <span className="text-[var(--amber)]">{Math.round((100 * r.watched) / Math.max(1, r.duration))}% watched</span>}
        </div>
      )}
      {locked || !r.ready ? (
        <button disabled className="btn-cta mt-3 w-full">{locked ? "Locked" : "Video still rendering"}</button>
      ) : (
        <Link href={href} onClick={(e) => {
          sfx("open");
          // Once a day, if the fog has gathered, a few creatures meet you on the path before you go on.
          const today = new Date().toISOString().slice(0, 10);
          if (me.due >= 3 && r.status !== "cleared" && localStorage.getItem("nl_ambush") !== today) { e.preventDefault(); router.push(`/encounter?mode=ambush&region=${r.id}&next=${encodeURIComponent(href)}`); }
        }} className="btn-cta mt-3 w-full">{verb}</Link>
      )}
    </motion.div>
  );
}

function Party() {
  const ids = ["quill", "pip", "lyra", "brom", "kestrel", "barnaby"] as const;
  return (
    <div className="glass p-4">
      <p className="eyebrow">Your party</p>
      <ul className="mt-2 flex gap-3 overflow-x-auto md:grid md:grid-cols-2 md:gap-2" style={{ scrollbarWidth: "none" }}>
        {ids.map((k) => (
          <li key={k} className="flex shrink-0 flex-col items-center gap-1 md:flex-row md:gap-2">
            <Face who={k} size={40} />
            <div className="min-w-0 text-center md:text-left">
              <b className="block truncate text-[12px]">{k === "quill" ? "Quill" : CAST[k].name.split(" ")[0]}</b>
              <span className="hidden truncate text-[11px] text-[var(--muted)] md:block">{CAST[k].role}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FogCard({ me }: { me: Snapshot }) {
  if (!me.deck) return null;
  const regions = Object.keys(me.dueByRegion);
  if (!me.due) {
    const h = me.nextDue ? Math.max(1, Math.round((Date.parse(me.nextDue) - Date.now()) / 36e5)) : null;
    return (
      <div className="glass flex min-h-14 items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--muted)]">
        <span className="flex-1">The path is quiet.{h ? ` Next creature expected ${h < 24 ? `in about ${h} hours` : `in about ${Math.round(h / 24)} days`}.` : ""}</span>
        <Link href="/encounter?mode=scout" className="shrink-0 font-semibold text-[var(--shard)] hover:underline">Scout the fog</Link>
      </div>
    );
  }
  const faces = regions.flatMap((id) => me.dueByRegion[id].top.map((k) => ({ k, id }))).slice(0, 3);
  return (
    <Link href="/encounter" onClick={() => sfx("open")} className="glass flex min-h-[76px] items-center gap-3 p-4">
      <div className="flex shrink-0 -space-x-2">{faces.map((f, i) => <Creature key={i} kind={f.k} region={f.id} size={32} round />)}</div>
      <div className="min-w-0"><p className="eyebrow !text-[var(--streak)]">Fog on the path</p><p className="text-[14px]"><b>{me.due} creature{me.due > 1 ? "s" : ""}</b> across {regions.length} region{regions.length > 1 ? "s" : ""}</p></div>
      <span className="ml-auto font-[family-name:var(--font-label)] text-[12px] font-semibold text-[var(--amber)]">+{me.due * 10} XP</span>
    </Link>
  );
}
