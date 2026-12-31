"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window { google?: { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } } }
}

export default function SignIn() {
  const btn = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [local, setLocal] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    setLocal(["localhost", "127.0.0.1"].includes(location.hostname));
    if (!clientId) return;
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp: { credential: string }) => {
          const r = await fetch("/api/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential: resp.credential }) });
          if (r.ok) location.href = "/agents";
          else setErr(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "Sign-in failed.");
        },
      });
      if (btn.current) window.google?.accounts.id.renderButton(btn.current, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width: 280 });
    };
    document.head.appendChild(s);
  }, [clientId]);

  const dev = async () => {
    const r = await fetch("/api/auth/dev", { method: "POST" });
    if (r.ok) location.href = "/"; else setErr("Local sign-in is turned off.");
  };

  return (
    <main className="road relative min-h-dvh overflow-hidden">
      <img src="/art/agents/map.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,#1C0F26_82%)]" />
      <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col justify-end px-5 pb-[calc(36px+var(--safe-b))] text-center">
        <img src="/art/agents/nib/happy.webp" alt="" className="mx-auto -mb-3 w-[190px]" />
        <h1 className="font-[family-name:var(--font-display)] text-[38px] font-semibold leading-tight">Learn how AI works</h1>
        <p className="mx-auto mt-2 max-w-[350px] text-[16px] leading-relaxed text-[#FFE3C4]">Short lessons, talking gatekeepers and a coast to light up. Turn your sound on.</p>
        <div className="mt-7 flex min-h-[44px] justify-center" ref={btn} />
        {!clientId && <p className="text-[15px] text-[var(--muted)]">{local ? "Google sign-in is not configured." : "Open the invite link you were sent to play."}</p>}
        {local && <button onClick={dev} className="btn-ghost mt-4 h-12 w-full">Local test sign-in</button>}
        {err && <p role="alert" className="mt-3 text-[14px] text-[#FF9FA8]">{err}</p>}
        <p className="mt-5 text-[13px] leading-relaxed text-[var(--muted)]">We keep your name, email, photo link and progress. What you type or say is sent to AI services to be judged, so leave out anything private.</p>
      </div>
    </main>
  );
}
