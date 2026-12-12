"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import { api, type Rewards } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";

type Card = { id: string; front: string; back: string; concept: string; clip?: [number, number]; lessonId: string; region: string; intervals: Record<string, string>; reps: number };
const BTN = [
  { r: 1, label: "Again", c: "var(--danger)" }, { r: 2, label: "Hard", c: "var(--streak)" },
  { r: 3, label: "Good", c: "var(--done)" }, { r: 4, label: "Easy", c: "var(--shard)" },
] as const;

export default function Review() {
  const { celebrate, refresh } = useApp();
  const [cards, setCards] = useState<Card[] | null>(null);
  const [deck, setDeck] = useState(0);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(0);
  const [xp, setXp] = useState(0);
  const load = useCallback((practice = false) => api<{ cards: Card[]; deck: number }>(`/api/review${practice ? "?practice=1" : ""}`).then((d) => { setCards(d.cards); setDeck(d.deck); setI(0); setFlip(false); }), []);
  useEffect(() => { void load(); }, [load]);
  const c = cards?.[i];

  const rate = useCallback(async (r: number) => {
    if (!c || !flip) return;
    sfx(r >= 3 ? "correct" : "tap");
    const res = await api<{ rewards: Rewards }>("/api/review", { json: { cardId: c.id, rating: r } });
    setXp((x) => x + res.rewards.xp); celebrate(res.rewards, { quiet: true });
    setDone((d) => d + 1); setFlip(false); setI((k) => k + 1);
    if (i + 1 >= (cards?.length ?? 0)) void refresh();
  }, [c, flip, celebrate, i, cards, refresh]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "Space") { e.preventDefault(); if (!flip) { setFlip(true); sfx("flip"); } }
      if (["1", "2", "3", "4"].includes(e.key)) void rate(Number(e.key));
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [flip, rate]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-4 pb-[calc(88px+var(--safe-b))] pt-[calc(72px+var(--safe-t))] md:pt-[150px]">
      <p className="eyebrow">Daily review</p>
      <h1 className="font-[family-name:var(--font-display)] text-[26px] font-semibold">Keep the lanterns lit</h1>
      {cards === null ? null : !c ? (
        <div className="glass mt-6 p-6 text-center">
          <p className="text-4xl">✦</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-[20px] font-semibold">{done ? `${done} cards reviewed` : deck ? "Nothing is fading right now" : "Your deck is empty"}</p>
          <p className="hand mt-2 text-[17px] text-[#E8DFC9]">{done ? `+${xp} XP. Your memory thanks you, even if it won't say so.` : deck ? "Come back tomorrow, or practise your weakest cards now." : "Finish a lesson and its key ideas join your deck."}</p>
          <div className="mt-5 flex flex-col gap-2">
            {deck > 0 && <button onClick={() => void load(true)} className="btn-ghost h-12">Practise weak cards</button>}
            <Link href="/" className="btn-cta h-12">Back to the map</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center gap-2 font-[family-name:var(--font-label)] text-[12px] text-[var(--muted)]">
            <span>{i + 1} of {cards.length}</span><span>·</span><span>{c.region}</span>
            <div className="ml-auto h-1.5 w-24 overflow-hidden rounded bg-[var(--track)]"><i className="block h-full bg-[var(--amber)]" style={{ width: `${(100 * i) / cards.length}%` }} /></div>
          </div>
          <div className="mt-3 [perspective:1200px]">
            <AnimatePresence mode="wait">
              <motion.button key={c.id + String(flip)} onClick={() => { if (!flip) { setFlip(true); sfx("flip"); } }}
                initial={{ rotateY: flip ? -90 : 0, opacity: flip ? 1 : 0, y: flip ? 0 : 12 }} animate={{ rotateY: 0, opacity: 1, y: 0 }} exit={{ rotateY: flip ? 0 : 90, opacity: flip ? 0 : 1 }} transition={{ duration: 0.22 }}
                className={`flex min-h-[300px] w-full flex-col justify-center rounded-[18px] border p-6 text-left ${flip ? "border-[var(--amber)]/50 bg-[#13213D]" : "border-[var(--border)] bg-[#0F1B33]"}`}>
                <p className="eyebrow">{flip ? "Answer" : "Recall"}</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-snug">{c.front}</p>
                {flip ? <p className="mt-4 text-[16px] leading-relaxed text-[#D9D2C2]">{c.back}</p> : <p className="mt-6 text-[13px] text-[var(--muted)]">Tap to reveal · space</p>}
              </motion.button>
            </AnimatePresence>
          </div>
          {flip && (
            <>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {BTN.map((b) => (
                  <button key={b.r} onClick={() => void rate(b.r)} className="flex h-16 flex-col items-center justify-center rounded-xl border bg-[#0F1B33] transition hover:bg-[#13213D]" style={{ borderColor: b.c }}>
                    <span className="font-[family-name:var(--font-label)] text-[14px] font-bold" style={{ color: b.c }}>{b.label}</span>
                    <span className="text-[11px] text-[var(--muted)]">{c.intervals[b.r] ?? ""}</span>
                  </button>
                ))}
              </div>
              {c.clip && <Link href={`/learn/${c.lessonId}?t0=${c.clip[0]}&t1=${c.clip[1]}`} className="mt-3 text-center text-[13px] text-[var(--shard)] underline-offset-4 hover:underline">Rewatch this moment</Link>}
            </>
          )}
        </>
      )}
    </main>
  );
}
