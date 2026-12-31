"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { speech, type Who } from "@/lib/client/roadVoice";

export type Mood = "idle" | "cross" | "sad" | "happy";
const FRAMES = ["idle", "talk", "blink", "cross", "sad", "happy"] as const;

/** A living creature: six painted frames driven every animation frame by breath, blinks, the loudness of its
 * own voice, and a few physical moves. `act` retriggers a one-off move (hop, shake, slump, leap) when its key changes. */
export function RoadCreature({ who, mood = "idle", size = 280, grow = 1, act, lean = 0, wander = true, enter = true, className = "" }: {
  who: Who; mood?: Mood; size?: number | string; grow?: number; act?: { kind: "hop" | "shake" | "slump" | "leap" | "nod"; key: number }; lean?: number; wander?: boolean; enter?: boolean; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null); const body = useRef<HTMLDivElement>(null); const shadow = useRef<HTMLDivElement>(null);
  const live = useRef({ mood, grow, act, lean, wander }); live.current = { mood, grow, act, lean, wander };
  useEffect(() => {
    const imgs = [...(body.current?.querySelectorAll("img") ?? [])] as HTMLImageElement[];
    const flies = who === "maren" || who === "flick"; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0; const t0 = performance.now(); let blinkAt = 1.5, g = 1, x = enter && !calm ? -150 : 0, tx = 0, nextWalk = 5, ln = 0, lvl = 0, lastAct = live.current.act?.key ?? 0, actAt = -9, kind = "hop", prev = t0, face = 1;
    const loop = (now: number) => {
      const L = live.current; const t = (now - t0) / 1000, dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      if (L.act && L.act.key !== lastAct) { lastAct = L.act.key; actAt = t; kind = L.act.kind; }
      const talking = speech.who === who; lvl += ((talking ? speech.level : 0) - lvl) * 0.45;
      // which painting to show
      let f: (typeof FRAMES)[number] = L.mood;
      if (who === "maren") f = talking ? (lvl > 0.22 ? "sad" : "cross") : L.mood === "happy" ? "happy" : (["idle", "talk", "blink", "talk"] as const)[Math.floor(t * 5) % 4];
      else if (L.mood === "idle") { if (talking && lvl > 0.2) f = "talk"; else if (t > blinkAt) { f = "blink"; if (t > blinkAt + 0.13) blinkAt = t + 1.8 + Math.random() * 3.5; } }
      for (const im of imgs) im.style.opacity = im.dataset.f === f ? "1" : "0";
      // walking about: a few steps to one side now and then, hopping as it goes
      if (L.wander && L.mood === "idle" && !talking && t > nextWalk) { tx = (Math.random() - 0.5) * 90; nextWalk = t + 5 + Math.random() * 5; }
      if (L.mood !== "idle" || talking) tx *= 0.98;
      const d = tx - x; const moving = Math.abs(d) > 2; x += Math.sign(d) * Math.min(Math.abs(d), (Math.abs(d) > 100 ? 190 : 62) * dt); if (moving) face += ((d > 0 ? 1 : -1) * 0.05 - (face - 1)) * 0.1;
      const step = moving ? Math.abs(Math.sin(t * 9)) : 0;
      g += (L.grow - g) * 0.07; ln += (L.lean - ln) * 0.08;
      const breath = Math.sin(t * (L.mood === "cross" ? 4.4 : L.mood === "sad" ? 1.3 : 2.1)); const amp = L.mood === "cross" ? 0.026 : 0.017;
      let sx = 1 - breath * amp * 0.7, sy = 1 + breath * amp, y = -step * 11, r = Math.sin(t * 0.9) * 0.9 + (moving ? Math.sin(t * 9) * 2.6 : 0) + ln * 5, ox = 0;
      if (flies) { y += Math.sin(t * 2.4) * 9 - 6; r += Math.cos(t * 1.7) * 2.5; ox += Math.sin(t * 1.2) * 7; }
      if (talking) { sy += lvl * 0.05; sx -= lvl * 0.022; r += Math.sin(t * 6.5) * lvl * 2.4; y -= lvl * 4; }
      const a = t - actAt;
      if (a >= 0 && a < 1.4) {
        if (kind === "hop") { const k = Math.max(0, 1 - a / 0.55); if (k) { y -= Math.sin((1 - k) * Math.PI) * 46; sy += Math.cos((1 - k) * Math.PI * 2) * -0.07; sx += Math.cos((1 - k) * Math.PI * 2) * 0.05; } }
        if (kind === "shake") { const k = Math.exp(-a * 2.6); ox += Math.sin(a * 52) * 15 * k; r += Math.sin(a * 41) * 5 * k; sy += 0.09 * k; }
        if (kind === "slump") { const k = Math.min(1, a / 0.5) * (1 - Math.max(0, a - 0.9) * 2); sy -= 0.1 * k; sx += 0.05 * k; y += 5 * k; }
        if (kind === "leap") { const b = a % 0.47; if (a < 1.4) { y -= Math.sin((b / 0.47) * Math.PI) * 74 * (1 - a / 1.7); r += Math.sin(a * 13) * 9 * (1 - a / 1.4); } }
        if (kind === "nod") { r += Math.sin(a * 10) * 5 * Math.exp(-a * 3); y += Math.abs(Math.sin(a * 10)) * 6 * Math.exp(-a * 3); }
      }
      if (body.current) body.current.style.transform = calm ? `scale(${g})` : `translate3d(${x + ox}px, ${y}px, 0) rotate(${r}deg) scale(${g * sx * (0.98 + face * 0.02)}, ${g * sy})`;
      if (shadow.current) { const s = g * Math.max(0.55, 1 + y / 220); shadow.current.style.transform = `translate(calc(-50% + ${calm ? 0 : x + ox}px), 0) scale(${s})`; shadow.current.style.opacity = String(0.5 * s); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [who, enter]);
  return (
    <div ref={box} className={`pointer-events-none relative select-none ${className}`} style={{ width: size, aspectRatio: "1" }} aria-hidden>
      {who !== "maren" && <div ref={shadow} className="absolute bottom-[2%] left-1/2 h-[9%] w-[62%] rounded-[50%] bg-black/70 blur-md" />}
      <div ref={body} className="absolute inset-0 will-change-transform" style={{ transformOrigin: "50% 94%" }}>
        {FRAMES.map((f) => <img key={f} data-f={f} src={`/art/agents/${who}/${f}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ opacity: f === "idle" ? 1 : 0 }} />)}
      </div>
    </div>
  );
}
