"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import { QuizRunner, type PubQ, type SubmitResult } from "@/components/QuizRunner";
import { api } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";
import { setMood } from "@/lib/client/music";

type Reg = { id: string; name: string; order: number; boss: { name: string; title: string; taunt: string; questions: PubQ[] }; badge: { name: string } };

export default function Page() {
  return <Suspense fallback={null}><BossPage /></Suspense>;
}

function BossPage() {
  const { id } = useParams<{ id: string }>();
  const { celebrate, me } = useApp();
  const [reg, setReg] = useState<Reg | null>(null);
  const [stage, setStage] = useState<"intro" | "fight" | "won" | "lost">("intro");
  const [res, setRes] = useState<SubmitResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { api<{ regions: Reg[] }>("/api/course").then((c) => setReg(c.regions.find((r) => r.id === id) ?? null)); }, [id]);
  if (!reg) return null;
  const status = me?.regions.find((r) => r.id === id)?.status;
  const portrait = (cls = "") => <img src={`/art/bosses/${id}.webp`} alt={reg.boss.name} className={`aspect-square rounded-[20px] object-cover shadow-[0_0_60px_#FF7A8A33] ring-1 ring-[var(--danger)]/40 ${cls}`} />;

  if (stage === "fight") return (
    <QuizRunner key={attempt} kind="boss" scope={id} questions={reg.boss.questions}
      onDone={(r) => { setRes(r); celebrate(r.rewards); setStage(r.passed ? "won" : "lost"); sfx(r.passed ? "victory" : "wrong"); if (r.passed) setMood("victory"); }}
      header={<div className="mt-4 flex items-center gap-3"><img src={`/art/bosses/${id}.webp`} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-[var(--danger)]/50" /><div><p className="eyebrow !text-[var(--danger)]">Checkpoint</p><p className="font-[family-name:var(--font-display)] text-[16px] font-semibold">{reg.boss.name}</p></div><span className="ml-auto text-[12px] text-[var(--muted)]">two right to pass</span></div>} />
  );

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-[#070D1A] px-6 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#2A1C3A_0,transparent_60%)]" />
      <Link href="/ml" aria-label="Back to the map" className="absolute left-3 top-[calc(8px+var(--safe-t))] grid h-11 w-11 place-items-center rounded-full hover:bg-white/5"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg></Link>
      <div className="relative w-full max-w-[460px] text-center">
        {stage === "intro" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {portrait("mx-auto w-[200px] md:w-[280px]")}
            <p className="eyebrow mt-6 !text-[var(--danger)]">Checkpoint · {reg.name}</p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-[30px] font-semibold">{reg.boss.name}</h1>
            <p className="text-[14px] text-[var(--muted)]">{reg.boss.title}</p>
            <p className="hand mt-4 text-[19px] leading-snug text-[#E8DFC9]">“{reg.boss.taunt}”</p>
            <div className="mt-5 flex justify-center gap-2" aria-label="Three questions">{[0, 1, 2].map((k) => <span key={k} className="h-3 w-3 rounded-full bg-[var(--cur)] shadow-[0_0_10px_var(--cur)]" />)}</div>
            {status === "open" || status === "locked" ? (
              <><p className="mt-6 text-[14px] text-[var(--muted)]">Finish the lesson first. Old Quill won't let you face this one unprepared.</p><Link href="/ml" className="btn-ghost mt-3 w-full">Back to the map</Link></>
            ) : (
              <>
                <button onClick={() => { setStage("fight"); sfx("boss"); }} className="btn-cta mt-7 h-12 w-full">{status === "cleared" ? "Face it again" : "Face the guardian"}</button>
                <Link href={`/encounter?mode=boss&region=${id}&next=${encodeURIComponent(`/boss/${id}`)}`} className="btn-ghost mt-2 h-12 w-full">Sharpen up first</Link>
              </>
            )}
          </motion.div>
        )}
        {stage === "won" && res && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div initial={{ filter: "grayscale(0)", y: 0, opacity: 1 }} animate={{ filter: "grayscale(1)", y: 24, opacity: 0.35 }} transition={{ duration: 1.6 }}>{portrait("mx-auto w-[180px]")}</motion.div>
            <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-2 font-[family-name:var(--font-display)] text-[32px] font-semibold">The pass is open</motion.h1>
            <p className="mt-1 font-[family-name:var(--font-label)] text-[14px] text-[var(--amber)]">{res.score}/{res.total} · +{res.rewards.xp} XP · {reg.badge.name} badge</p>
            {res.outro && <p className="hand mt-4 text-[18px] leading-snug text-[#E8DFC9]">“{res.outro}”</p>}
            {res.unlocked ? (
              <div className="glass mt-6 p-4 text-left">
                <p className="eyebrow">Now open</p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-[20px] font-semibold">{res.unlocked.name}</p>
                <p className="hand mt-1 text-[16px] leading-snug text-[#D9D2C2]">“{res.unlocked.intro}”</p>
                <Link href="/ml" className="btn-cta mt-4 w-full">Onward</Link>
              </div>
            ) : <Link href="/journal" className="btn-cta mt-6 w-full">Read your journal</Link>}
          </motion.div>
        )}
        {stage === "lost" && res && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {portrait("mx-auto w-[180px]")}
            <h1 className="mt-5 font-[family-name:var(--font-display)] text-[28px] font-semibold">Not this time</h1>
            <p className="mt-1 font-[family-name:var(--font-label)] text-[14px] text-[var(--muted)]">{res.score}/{res.total} · you need two</p>
            <p className="hand mt-4 text-[18px] leading-snug text-[#E8DFC9]">“It's only fog, traveller. Look at the clips you missed, then come back swinging.”</p>
            <div className="mt-6 flex flex-col gap-2">
              <button onClick={() => { setAttempt((a) => a + 1); setStage("fight"); sfx("boss"); }} className="btn-cta h-12">Try again</button>
              <Link href="/review" className="btn-ghost h-12">Revise weak spots</Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
