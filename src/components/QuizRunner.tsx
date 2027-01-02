"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { api, type Rewards } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";
import { CAST } from "@/lib/cast";
import { Face } from "./TutorPanel";

export type PubQ = { id: string; q: string; options: string[]; concept: string; clip?: [number, number]; lessonId?: string; speaker?: string };
export type SubmitResult = { score: number; total: number; results: { id: string; correct: boolean }[]; rewards: Rewards; passed?: boolean; outro?: string; unlocked?: { id: string; name: string; intro: string } | null; track?: string };
type Check = { correct: boolean; answer: number; explain: string; clip: [number, number] | null; lessonId: string | null };

export function QuizRunner({ kind, scope, questions, header, onDone, revise = true }: {
  kind: "quiz" | "boss" | "placement"; scope: string; questions: PubQ[]; header?: React.ReactNode;
  onDone: (r: SubmitResult) => void; revise?: boolean;
}) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [check, setCheck] = useState<Check | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  // Keep progress across a Revise detour.
  const key = `quiz:${kind}:${scope}`;
  useEffect(() => {
    try { const s = JSON.parse(sessionStorage.getItem(key) ?? "null"); if (s && s.i < questions.length) { setI(s.i); setAnswers(s.answers); } } catch {}
  }, [key, questions.length]);
  useEffect(() => { sessionStorage.setItem(key, JSON.stringify({ i: check ? i + 1 : i, answers })); }, [key, i, answers, check]);
  const q = questions[Math.min(i, questions.length - 1)];
  const last = i === questions.length - 1;

  const doCheck = async () => {
    if (pick === null || busy) return;
    setBusy(true);
    const c = await api<Check>("/api/quiz/check", { json: { kind, scope, qid: q.id, choice: pick } });
    setCheck(c); setAnswers((a) => ({ ...a, [q.id]: pick })); setBusy(false);
    if (c.correct) sfx("correct"); else { sfx("wrong"); setShake((s) => s + 1); }
  };
  const next = async () => {
    if (!last) { setI(i + 1); setPick(null); setCheck(null); return; }
    setBusy(true);
    const r = await api<SubmitResult>("/api/quiz/submit", { json: { kind, scope, answers } });
    sessionStorage.removeItem(key);
    onDone(r);
  };
  const speaker = q.speaker && q.speaker !== "quill" ? CAST[q.speaker as keyof typeof CAST] : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col px-4 pb-[calc(16px+var(--safe-b))] pt-[calc(8px+var(--safe-t))]">
      <div className="flex items-center gap-2">
        <Link href="/ml" aria-label="Leave" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/5"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg></Link>
        <div className="flex flex-1 gap-1.5">
          {questions.map((x, k) => <span key={x.id} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: k < i || (k === i && check) ? "var(--amber)" : "var(--track)" }} />)}
        </div>
        <span className="w-11 text-right font-[family-name:var(--font-label)] text-[13px] text-[var(--muted)]">{i + 1}/{questions.length}</span>
      </div>
      {header}
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="mt-6 flex-1">
          {speaker && (
            <div className="mb-3 flex items-center gap-2"><Face who={q.speaker!} size={32} /><p className="eyebrow" style={{ color: speaker.color }}>{speaker.name} says…</p></div>
          )}
          <h1 className="font-[family-name:var(--font-display)] text-[22px] font-semibold leading-snug md:text-[26px]">{q.q}</h1>
          <motion.div key={shake} animate={shake ? { x: [0, -6, 6, -4, 0] } : {}} transition={{ duration: 0.3 }} className="mt-5 grid gap-2.5" role="radiogroup">
            {q.options.map((o, k) => {
              const right = check && k === check.answer; const wrongPick = check && !check.correct && k === pick;
              return (
                <button key={k} role="radio" aria-checked={pick === k} disabled={!!check} onClick={() => { setPick(k); sfx("tap"); }}
                  className={`flex min-h-14 items-center gap-3 rounded-[12px] border bg-[#0F1B33] px-4 py-3 text-left text-[15px] leading-snug transition
                  ${right ? "border-[var(--done)] bg-[var(--done)]/10" : wrongPick ? "border-[var(--danger)] bg-[var(--danger)]/10" : pick === k ? "border-[var(--amber)]" : "border-[var(--border-soft)] hover:border-[var(--border)]"}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg font-[family-name:var(--font-label)] text-[13px] font-bold ${pick === k && !check ? "bg-[var(--amber)] text-[var(--amber-ink)]" : "bg-[#24365C]"}`}>
                    {right ? "✓" : wrongPick ? "✕" : String.fromCharCode(65 + k)}
                  </span>
                  {o}
                </button>
              );
            })}
          </motion.div>
          {check && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl border border-[var(--border-soft)] bg-[#0F1B33] p-4">
              <p className="eyebrow" style={{ color: check.correct ? "var(--done)" : "var(--danger)" }}>{check.correct ? "Right" : "Not quite"}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-[#D9D2C2]">{check.explain}</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="sticky bottom-0 mt-6 flex gap-2 bg-[var(--bg)] pt-2">
        {!check ? (
          <button onClick={doCheck} disabled={pick === null || busy} className="btn-cta h-12 flex-1">Check</button>
        ) : (
          <>
            {!check.correct && revise && check.clip && check.lessonId && (
              <Link href={`/learn/${check.lessonId}?t0=${check.clip[0]}&t1=${check.clip[1]}&revise=${encodeURIComponent(q.q)}&back=${encodeURIComponent(typeof location !== "undefined" ? location.pathname : "/")}`} className="btn-cta h-12 flex-1">Revise with Quill</Link>
            )}
            <button onClick={next} disabled={busy} className={`${!check.correct && revise && check.clip ? "btn-ghost" : "btn-cta"} h-12 flex-1`}>{last ? "Finish" : "Continue"}</button>
          </>
        )}
      </div>
    </div>
  );
}
