"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import { MasteryRing } from "@/components/Shell";
import { BADGES } from "@/lib/game";
import { api } from "@/lib/client/api";
import { setSfx } from "@/lib/client/sfx";

type Course = { regions: { id: string; name: string; badge: { id: string; name: string; desc: string } }[]; concepts: Record<string, { name: string; region: string }> };

export default function You() {
  const { me, setSettings } = useApp();
  const [course, setCourse] = useState<Course | null>(null);
  useEffect(() => { api<Course>("/api/course").then(setCourse); }, []);
  if (!me || !course) return null;
  const s = me.user.settings;
  const earned = new Set(me.badges.map((b) => b.id));
  const allBadges = [...course.regions.map((r) => ({ id: r.badge.id, name: r.badge.name, desc: r.badge.desc })), ...Object.entries(BADGES).map(([id, b]) => ({ id, name: b.name, desc: b.desc }))].filter((b, i, a) => a.findIndex((x) => x.id === b.id) === i);
  const regionMastery = course.regions.map((r) => {
    const ids = Object.entries(course.concepts).filter(([, c]) => c.region === r.id).map(([id]) => id);
    return { ...r, v: ids.reduce((a, id) => a + (me.mastery.byConcept[id]?.score ?? 0), 0) / Math.max(1, ids.length) };
  });
  const toggle = (k: keyof typeof s, label: string, desc: string) => (
    <label key={k} className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
      <div className="flex-1"><p className="text-[15px]">{label}</p><p className="text-[12px] text-[var(--muted)]">{desc}</p></div>
      <input type="checkbox" checked={s[k]} onChange={(e) => { void setSettings({ [k]: e.target.checked }); if (k === "sfx") setSfx(e.target.checked); }}
        className="peer sr-only" />
      <span className="relative h-7 w-12 rounded-full bg-[var(--track)] transition peer-checked:bg-[var(--amber)] after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
    </label>
  );
  return (
    <main className="mx-auto min-h-dvh max-w-[880px] px-4 pb-[calc(88px+var(--safe-b))] pt-[calc(72px+var(--safe-t))] md:pt-[150px]">
      <div className="flex items-center gap-4">
        <img src={me.user.picture || "/art/cast/you-face.webp"} alt="" className="h-16 w-16 rounded-2xl border border-[var(--amber)] object-cover" referrerPolicy="no-referrer" />
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-semibold">{me.user.name}</h1>
          <p className="text-[14px] text-[var(--muted)]">Level {me.level.level} {me.level.title} · {me.xp.toLocaleString()} XP · {me.user.track === "fast" ? "fast track" : "from the beginning"}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {[["Day streak", me.streak.count, `best ${me.streak.best}`], ["Regions cleared", `${me.cleared}/7`, ""], ["Cards in deck", me.deck, `${me.due} due`], ["Shards", me.shards, ""]].map(([l, v, sub]) => (
          <div key={l as string} className="glass p-3"><p className="eyebrow">{l}</p><p className="mt-1 font-[family-name:var(--font-display)] text-[24px] font-semibold">{v}</p>{sub && <p className="text-[12px] text-[var(--muted)]">{sub}</p>}</div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="glass p-4">
          <p className="eyebrow">Mastery by region</p>
          <ul className="mt-3 space-y-2.5">
            {regionMastery.map((r) => (
              <li key={r.id} className="flex items-center gap-3"><MasteryRing value={r.v} size={34} stroke={3} /><span className="flex-1 text-[14px]">{r.name}</span><span className="font-[family-name:var(--font-label)] text-[13px] text-[var(--muted)]">{Math.round(r.v * 100)}%</span></li>
            ))}
          </ul>
        </section>
        <section className="glass p-4">
          <p className="eyebrow">Badges · {earned.size}/{allBadges.length}</p>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {allBadges.map((b) => (
              <li key={b.id} title={b.desc} className={`rounded-xl border p-2 text-center ${earned.has(b.id) ? "border-[var(--amber)]/60 bg-[var(--amber)]/8" : "border-[var(--border-soft)] opacity-45"}`}>
                <p className="text-xl">{earned.has(b.id) ? "❖" : "◇"}</p><p className="text-[11px] font-semibold leading-tight">{b.name}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="glass mt-4 divide-y divide-[var(--border-soft)] px-4 py-1">
        {toggle("classmates", "Classmate questions", "Pip, Lyra and the others ask questions in the videos and chime in when you ask Quill.")}
        {toggle("voices", "Voices", "Everyone speaks out loud. Off means captions only.")}
        {toggle("sfx", "Sound effects", "Chimes for answers, XP and level-ups.")}
      </section>
      <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/signin"; }} className="btn-ghost mt-4 h-12 w-full">Sign out</button>
    </main>
  );
}
