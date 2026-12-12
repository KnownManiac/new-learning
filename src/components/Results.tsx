"use client";
import Link from "next/link";
import { motion } from "motion/react";
import type { SubmitResult } from "./QuizRunner";

export function Results({ r, title, line, primary, secondary }: { r: SubmitResult; title: string; line: string; primary: { href: string; label: string }; secondary?: { href?: string; onClick?: () => void; label: string } }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[520px] flex-col items-center justify-center px-6 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-28 w-28 place-items-center rounded-full border-2 border-[var(--amber)] bg-[radial-gradient(circle,#F2B95A33,transparent_70%)]">
        <span className="font-[family-name:var(--font-display)] text-[34px] font-semibold">{r.score}/{r.total}</span>
      </motion.div>
      <h1 className="mt-5 font-[family-name:var(--font-display)] text-[28px] font-semibold">{title}</h1>
      <p className="hand mt-2 text-[18px] leading-snug text-[#E8DFC9]">{line}</p>
      <div className="mt-4 flex gap-4 font-[family-name:var(--font-label)] text-[14px] font-semibold">
        {r.rewards.xp > 0 && <span className="text-[var(--amber)]">+{r.rewards.xp} XP</span>}
        {r.rewards.shards > 0 && <span className="text-[var(--shard)]">+{r.rewards.shards} shards</span>}
      </div>
      <div className="mt-7 flex w-full flex-col gap-2">
        <Link href={primary.href} className="btn-cta h-12">{primary.label}</Link>
        {secondary && (secondary.href ? <Link href={secondary.href} className="btn-ghost h-12">{secondary.label}</Link> : <button onClick={secondary.onClick} className="btn-ghost h-12">{secondary.label}</button>)}
      </div>
    </div>
  );
}
