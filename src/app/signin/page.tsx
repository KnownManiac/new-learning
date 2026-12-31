"use client";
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
          if (r.ok) location.href = "/";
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
    <main className="relative min-h-dvh overflow-hidden">
      <img src="/art/map.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1426]/40 via-[#0B1426]/60 to-[#0B1426]" />
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col items-center justify-end gap-6 px-6 pb-[calc(48px+var(--safe-b))] text-center sm:justify-center sm:pb-0">
        <img src="/art/cast/quill.webp" alt="Old Quill" className="h-48 w-auto drop-shadow-[0_0_30px_rgba(242,185,90,.35)] sm:h-60" />
        <div className="glass w-full px-6 py-7">
          <p className="eyebrow">A quest in seven regions</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-[30px] leading-tight font-semibold">How AI Works, Visually</h1>
          <p className="hand mt-3 text-[17px] leading-snug text-[#E8DFC9]">“A storm hides how the machines think. Walk with me, traveller, and we’ll find out what’s inside.”</p>
          <div className="mt-6 flex min-h-[44px] justify-center" ref={btn} />
          {!clientId && <p className="mt-2 text-sm text-[var(--muted)]">{local ? "Google sign-in is not configured." : "Open the invite link you were sent to play."}</p>}
          {local && <button onClick={dev} className="btn-ghost mt-4 w-full text-[13px]">Local test sign-in</button>}
          {err && <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{err}</p>}
        </div>
      </div>
    </main>
  );
}
