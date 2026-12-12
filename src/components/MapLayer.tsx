"use client";
import Link from "next/link";
import { animate, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Snapshot } from "@/lib/progress";
import { sfx } from "@/lib/client/sfx";
import { Creature, REGION_COLOR } from "./Creature";

/* Everything that moves on the map: the lit trail behind you, fog over regions not yet reached
 * (it lifts when a region opens), fog creatures waiting by their markers, and your party's token,
 * which walks the road to the next stop when you make progress. Coordinates are % of the map art. */

type Pos = Record<string, [number, number]>;
const ORDER = ["vector", "gradient", "neural", "attention", "diffusion", "reward", "blackbox"];

function curve(a: [number, number], b: [number, number]) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return { c: [mx - dy * 0.18, my + dx * 0.18] as [number, number], d: `M ${a[0]} ${a[1]} Q ${mx - dy * 0.18} ${my + dx * 0.18} ${b[0]} ${b[1]}` };
}
function along(a: [number, number], c: [number, number], b: [number, number], t: number): [number, number] {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

export function MapLayer({ me, pos, compact }: { me: Snapshot; pos: Pos; compact?: boolean }) {
  const status = Object.fromEntries(me.regions.map((r) => [r.id, r.status]));
  const current = me.nextStop?.regionId ?? (me.cleared === 7 ? "blackbox" : "vector");
  const curIdx = ORDER.indexOf(current);
  // What changed since the last visit: newly opened regions get a fog-lifting moment.
  const [prev, setPrev] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    const k = "nl_map_seen"; const old = JSON.parse(localStorage.getItem(k) ?? "null");
    setPrev(old ?? status);
    localStorage.setItem(k, JSON.stringify(status));
    if (old && ORDER.some((id) => old[id] === "locked" && status[id] !== "locked")) setTimeout(() => sfx("victory"), 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.cleared, current]);

  const legs = useMemo(() => ORDER.slice(0, -1).map((id, i) => ({ from: id, to: ORDER[i + 1], ...curve(pos[id], pos[ORDER[i + 1]]) })), [pos]);

  return (
    <>
      {/* the road: walked legs glow, the leg ahead is a faint dotted promise */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <defs><filter id="trail" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.5" /></filter></defs>
        {legs.map((l, i) => {
          const walked = i < curIdx; const next = i === curIdx;
          if (!walked && !next) return null;
          return (
            <g key={l.from}>
              {walked && <motion.path d={l.d} fill="none" stroke="#FFC766" strokeOpacity={0.28} strokeWidth={5} vectorEffect="non-scaling-stroke" filter="url(#trail)"
                initial={{ pathLength: prev?.[l.to] === "locked" ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: 2, delay: 0.4 }} />}
              <motion.path d={l.d} fill="none" stroke={walked ? "#FFE3A3" : "#FFC766"} strokeOpacity={walked ? 0.5 : 0.75} strokeWidth={walked ? 1.5 : 2.5}
                strokeDasharray={walked ? undefined : "2 6"} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                initial={{ pathLength: walked && prev?.[l.to] === "locked" ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: 2, delay: 0.4 }} />
            </g>
          );
        })}
      </svg>

      {/* fog over the regions you haven't reached; it lifts when they open */}
      {ORDER.map((id) => {
        const locked = status[id] === "locked";
        const justOpened = prev && prev[id] === "locked" && !locked;
        if (!locked && !justOpened) return null;
        const [x, y] = pos[id];
        return (
          <motion.div key={`fog-${id}`} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${x}%`, top: `${y}%`, width: compact ? "26%" : "18%", aspectRatio: "1.4", background: "radial-gradient(ellipse, rgba(200,212,235,.55) 0, rgba(150,168,200,.38) 35%, rgba(40,55,85,.25) 55%, transparent 70%)", filter: "blur(10px)" }}
            initial={{ opacity: justOpened ? 1 : 0.95, scale: 1 }}
            animate={justOpened ? { opacity: 0, scale: 1.6 } : { opacity: [0.85, 1, 0.85], x: [-6, 6, -6] }}
            transition={justOpened ? { duration: 2.6, delay: 0.8, ease: "easeOut" } : { duration: 9, repeat: Infinity, ease: "easeInOut" }} />
        );
      })}

      {/* memory dimming: a faint grey haze behind markers whose ideas are fading */}
      {ORDER.map((id) => {
        const m = me.memoryByRegion[id]; if (m === undefined || m >= 0.9) return null;
        const [x, y] = pos[id];
        return <div key={`haze-${id}`} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${x}%`, top: `${y - 2}%`, width: 90, height: 90, background: "#8FA3C8", opacity: Math.min(0.3, (0.9 - m) * 0.6), filter: "blur(16px)" }} />;
      })}

      {/* fog creatures waiting by their region's marker */}
      {Object.entries(me.dueByRegion).map(([id, d]) => {
        const [x, y] = pos[id]; const flip = x > 60 ? -1 : 1;
        const offs: [number, number][] = [[5, -3], [8, 2], [4, 6]];
        return (
          <Link key={`cr-${id}`} href={`/encounter?region=${id}`} aria-label={`${d.count} creature${d.count > 1 ? "s" : ""} waiting in ${me.regions.find((r) => r.id === id)?.name}`} className="absolute z-[15]" style={{ left: `${x}%`, top: `${y}%` }}>
            {d.top.map((k, i) => (
              <motion.span key={i} className="absolute grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${offs[i][0] * flip * (compact ? 1.5 : 1)}vh`, top: `${offs[i][1]}vh` }}
                initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, y: [0, -2, 0] }} transition={{ opacity: { delay: 1 + i * 0.15 }, scale: { delay: 1 + i * 0.15 }, y: { duration: 3, repeat: Infinity, delay: i * 0.4 } }}>
                <Creature kind={k} region={id} size={32} round />
              </motion.span>
            ))}
            {d.count > 3 && <span className="absolute -translate-y-1/2 rounded-full bg-[#13213D] px-1.5 font-[family-name:var(--font-label)] text-[11px] font-bold" style={{ left: `${10 * flip}vh`, top: "-4vh", color: REGION_COLOR[id] }}>+{d.count - 3}</span>}
          </Link>
        );
      })}

      <PartyToken pos={pos} current={current} legs={legs} />
    </>
  );
}

/** You and Quill on the road. When progress has been made since your last visit, the token walks there. */
function PartyToken({ pos, current, legs }: { pos: Pos; current: string; legs: { from: string; to: string; c: [number, number] }[] }) {
  const [walking, setWalking] = useState(false);
  const [px, setPx] = useState(pos[current]);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return; started.current = true;
    const k = "nl_party_at"; const from = localStorage.getItem(k);
    localStorage.setItem(k, current);
    const a = ORDER.indexOf(from ?? current), b = ORDER.indexOf(current);
    if (from && a >= 0 && a < b) {
      // walk leg by leg along the road
      setWalking(true); setPx(pos[ORDER[a]]);
      // (no cancel on cleanup: React dev mode runs effects twice, and the walk should still happen once)
      const cancelled = false;
      (async () => {
        await new Promise((r) => setTimeout(r, 900));
        for (let i = a; i < b && !cancelled; i++) {
          const L = legs[i]; const p0 = pos[L.from], p1 = pos[L.to];
          await animate(0, 1, { duration: 2.2, ease: "easeInOut", onUpdate: (t) => setPx(along(p0, L.c, p1, t)) });
          sfx("tap");
        }
        setWalking(false);
      })();
      return;
    }
    setPx(pos[current]);
  }, [current, legs, pos]);
  return (
    <div className="pointer-events-none absolute z-[12] -translate-x-1/2" style={{ left: `${px[0] - 3.2}%`, top: `${px[1] - 1}%`, transform: "translate(-50%, -100%)" }}>
      <motion.div animate={walking ? { y: [0, -5, 0], rotate: [-3, 3, -3] } : { y: [0, -2, 0] }} transition={{ duration: walking ? 0.45 : 3, repeat: Infinity }} className="relative">
        <span className="absolute -inset-3 rounded-full bg-[#FFC766]/25 blur-md" />
        <img src="/art/cast/you-face.webp" alt="You" className="relative h-10 w-10 rounded-full border-2 border-[#FFC766] object-cover shadow-[0_0_16px_#FFC766]" />
        <img src="/art/cast/quill-face.webp" alt="" className="absolute -bottom-1 -right-4 h-6 w-6 rounded-full border border-[#FFC766] object-cover" />
      </motion.div>
    </div>
  );
}
