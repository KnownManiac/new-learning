"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { initMusic, musicEnabled, setMood, setMusic, type Mood } from "@/lib/client/music";

function moodFor(p: string): Mood {
  if (p.startsWith("/learn")) return "off"; // the lesson has its own narration
  if (p.startsWith("/boss")) return "boss";
  if (p.startsWith("/gate")) return "encounter"; // the gate itself moves the mood on
  if (p.startsWith("/agents")) return "coast";
  if (p.startsWith("/night")) return "quiz";
  if (p.startsWith("/quiz") || p.startsWith("/placement")) return "quiz";
  if (p.startsWith("/review") || p.startsWith("/encounter")) return "encounter";
  if (p === "/") return "gates";
  return "home";
}

/** Picks the background music for the current screen. */
export function MusicByRoute() {
  const p = usePathname();
  useEffect(() => { initMusic(); }, []);
  useEffect(() => { setMood(moodFor(p)); }, [p]);
  return null;
}

export function MusicToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(musicEnabled()); }, []);
  return (
    <button onClick={() => { setMusic(!on); setOn(!on); }} aria-label={on ? "Mute music" : "Play music"} aria-pressed={on} title={on ? "Mute music" : "Play music"}
      className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-white/5 ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke={on ? "var(--amber)" : "var(--muted)"} strokeWidth="1.8" strokeLinecap="round">
        <path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
        {!on && <path d="M4 4l16 16" stroke="var(--muted)" />}
      </svg>
    </button>
  );
}
