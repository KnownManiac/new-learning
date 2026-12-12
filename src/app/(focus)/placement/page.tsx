"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import { QuizRunner, type PubQ, type SubmitResult } from "@/components/QuizRunner";
import { Results } from "@/components/Results";
import { api } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";

export default function Placement() {
  const { celebrate } = useApp();
  const [qs, setQs] = useState<PubQ[] | null>(null);
  const [go, setGo] = useState(false);
  const [res, setRes] = useState<SubmitResult | null>(null);
  useEffect(() => { api<{ placement: PubQ[] }>("/api/course").then((c) => setQs(c.placement)); }, []);
  if (!qs) return null;
  if (res) return <Results r={res} title={res.track === "fast" ? "You've walked this road before." : "We start at the beginning."}
    line={res.track === "fast" ? "You know your way around. I've lit the regions you already understand, so jump in wherever you like. The checkpoints still stand, mind." : "Good. Fresh eyes see the most. We'll begin on the Vector Plains."}
    primary={{ href: "/", label: "To the map" }} />;
  if (go) return <QuizRunner kind="placement" scope="placement" questions={qs} revise={false} onDone={(r) => { setRes(r); celebrate(r.rewards); }} header={<p className="eyebrow mt-4">Finding your path</p>} />;
  return (
    <main className="mx-auto flex min-h-dvh max-w-[720px] flex-col items-center justify-center gap-6 px-6 md:flex-row">
      <img src="/art/cast/quill.webp" alt="Old Quill" className="h-[240px] w-auto drop-shadow-[0_0_30px_rgba(242,185,90,.3)]" />
      <div className="glass p-5">
        <p className="eyebrow !text-[var(--amber)]">Old Quill</p>
        <p className="hand mt-1 text-[20px] leading-snug">“Let's see what you already know. Seven questions, no penalties. Get them right and I'll let you skip ahead.”</p>
        <div className="mt-5 flex flex-col gap-2">
          <button onClick={() => { setGo(true); sfx("open"); }} className="btn-cta h-12">Test me</button>
          <a href="/" className="btn-ghost h-12" onClick={async (e) => { e.preventDefault(); location.href = "/"; }}>Start from the beginning</a>
        </div>
      </div>
    </main>
  );
}
