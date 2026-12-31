"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";

/** The page behind the share link: /join#<code>. The code sits after the # so it never reaches server logs. */
export default function Join() {
  const [code, setCode] = useState<string | null>(null); const [name, setName] = useState(""); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { setCode(location.hash.slice(1)); void fetch("/api/me").then((r) => { if (r.ok) location.replace("/agents"); }); }, []);
  async function go(e: React.FormEvent) {
    e.preventDefault(); if (busy || !name.trim()) return; setBusy(true); setErr(null);
    const r = await fetch("/api/auth/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, name }) }).catch(() => null);
    if (r?.ok) { location.href = "/agents"; return; }
    setErr(((await r?.json().catch(() => null)) as { error?: string } | null)?.error ?? "That didn't work. Try again."); setBusy(false);
  }
  return (
    <main className="road relative min-h-dvh overflow-hidden">
      <img src="/art/agents/map.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,#1C0F26_82%)]" />
      <form onSubmit={go} className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col justify-end px-5 pb-[calc(36px+var(--safe-b))]">
        <img src="/art/agents/nib/happy.webp" alt="" className="mx-auto -mb-3 w-[190px]" />
        <h1 className="text-center font-[family-name:var(--font-display)] text-[38px] font-semibold leading-tight">The Errand Road</h1>
        <p className="mx-auto mt-2 max-w-[340px] text-center text-[16px] leading-relaxed text-[#FFE3C4]">Learn how AI agents work with short lessons, talking gatekeepers and a coast to light up.</p>
        {code === "" ? <p className="mt-6 rounded-xl bg-black/40 p-4 text-center text-[15px]">You need an invite link to play. Ask whoever told you about this for theirs.</p> : <>
          <label htmlFor="name" className="mt-6 text-[14px] text-[#FFE3C4]">What should we call you?</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" className="mt-1.5 h-[52px] rounded-xl border border-[var(--border)] bg-black/45 px-4 text-[17px] outline-none focus:border-[var(--ring)]" />
          <button disabled={!code || !name.trim() || busy} className="btn-cta mt-3 h-[52px] text-[17px]">{busy ? "Opening the harbour…" : "Play"}</button>
          {err && <p role="alert" className="mt-3 text-center text-[14px] text-[#FF9FA8]">{err}</p>}
          <p className="mt-3 text-center text-[13px] leading-relaxed text-[var(--muted)]">Your progress is saved for this browser. Answers and questions you type or say are sent to AI services to be judged, so leave out anything private.</p></>}
      </form>
    </main>
  );
}
