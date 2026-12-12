"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Face } from "@/components/TutorPanel";
import { api } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";

type Report = { title: string; summary: string; mastered: { concept: string; why: string }[]; shaky: { concept: string; why: string; action: string }[]; patterns: string[]; nextSteps: { label: string; href?: string }[]; quillNote: string };
type Entry = { at: string; report: Report };

export default function Journal() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(0);
  useEffect(() => { api<{ entries: Entry[] }>("/api/journal").then((d) => setEntries(d.entries)); }, []);
  const write = async () => {
    setBusy(true); setErr(""); sfx("open");
    try {
      const r = await api<{ report?: Report; error?: string }>("/api/journal", { method: "POST" });
      if (r.report) { setEntries((e) => [{ at: new Date().toISOString(), report: r.report! }, ...(e ?? [])]); setOpen(0); sfx("badge"); } else setErr(r.error ?? "Something went wrong.");
    } catch { setErr("Quill's ink ran dry. Try again in a moment."); }
    setBusy(false);
  };
  const e = entries?.[open];
  return (
    <main className="mx-auto min-h-dvh max-w-[720px] px-4 pb-[calc(88px+var(--safe-b))] pt-[calc(72px+var(--safe-t))] md:pt-[150px]">
      <div className="flex items-end gap-3">
        <div className="flex-1"><p className="eyebrow">Traveller&apos;s journal</p><h1 className="font-[family-name:var(--font-display)] text-[26px] font-semibold">How you&apos;re growing</h1></div>
        <button onClick={write} disabled={busy} className="btn-cta h-11 shrink-0 px-4 text-[14px]">{busy ? "Quill is writing…" : "New entry"}</button>
      </div>
      {err && <p className="mt-3 text-[14px] text-[var(--danger)]">{err}</p>}
      {busy && <div className="glass mt-5 flex items-center gap-3 p-4"><Face who="quill" size={36} /><p className="hand animate-pulse text-[17px]">Reading over your trail and dipping the quill…</p></div>}
      {entries && !e && !busy && (
        <div className="glass mt-5 p-6 text-center">
          <Face who="quill" size={56} />
          <p className="hand mt-3 text-[18px] leading-snug">“A blank page. Walk a little, then ask me to write. I notice more than you'd think.”</p>
        </div>
      )}
      {e && (
        <motion.article key={e.at} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-[18px] border border-[#E8DFC9]/15 bg-[linear-gradient(180deg,#16233F,#0F1B33)] p-5 md:p-7">
          <p className="font-[family-name:var(--font-label)] text-[12px] text-[var(--muted)]">{new Date(e.at).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-[24px] font-semibold leading-tight">{e.report.title}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#D9D2C2]">{e.report.summary}</p>
          {e.report.mastered.length > 0 && (<><p className="eyebrow mt-6 !text-[var(--done)]">Solid ground</p>
            <ul className="mt-2 space-y-2">{e.report.mastered.map((m) => <li key={m.concept} className="rounded-xl bg-[var(--done)]/8 p-3"><b className="text-[15px]">{m.concept}</b><p className="text-[14px] text-[#D9D2C2]">{m.why}</p></li>)}</ul></>)}
          {e.report.shaky.length > 0 && (<><p className="eyebrow mt-6 !text-[var(--streak)]">Still foggy</p>
            <ul className="mt-2 space-y-2">{e.report.shaky.map((m) => <li key={m.concept} className="rounded-xl bg-[var(--streak)]/8 p-3"><b className="text-[15px]">{m.concept}</b><p className="text-[14px] text-[#D9D2C2]">{m.why}</p><p className="mt-1 text-[13px] text-[var(--amber)]">→ {m.action}</p></li>)}</ul></>)}
          {e.report.patterns.length > 0 && (<><p className="eyebrow mt-6">What I noticed</p><ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-[#D9D2C2]">{e.report.patterns.map((p) => <li key={p}>{p}</li>)}</ul></>)}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--amber)]/30 p-4"><Face who="quill" size={40} /><p className="hand text-[17px] leading-snug">“{e.report.quillNote}”</p></div>
          {e.report.nextSteps.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{e.report.nextSteps.map((n) => n.href ? <Link key={n.label} href={n.href === "/map" ? "/" : n.href} className="btn-ghost !min-h-10 text-[13px]">{n.label}</Link> : <span key={n.label} className="rounded-full border border-[var(--border-soft)] px-3 py-2 text-[13px]">{n.label}</span>)}</div>}
        </motion.article>
      )}
      {entries && entries.length > 1 && (
        <><p className="eyebrow mt-8">Earlier entries</p>
          <ul className="mt-2 space-y-1">{entries.map((x, k) => k !== open && <li key={x.at}><button onClick={() => setOpen(k)} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-white/5"><span className="w-20 font-[family-name:var(--font-label)] text-[12px] text-[var(--muted)]">{new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><span className="text-[14px]">{x.report.title}</span></button></li>)}</ul></>
      )}
    </main>
  );
}
