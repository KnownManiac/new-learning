"use client";
import { useEffect, useState } from "react";
import { WORLDS } from "../../content/worlds";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "./AppState";
import { MusicToggle } from "./Music";

export function MasteryRing({ value, size = 40, stroke = 4, label = true }: { value: number; size?: number; stroke?: number; label?: boolean }) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#24365C" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }} transition={{ duration: 0.6 }} />
      </svg>
      {label && <span className="absolute font-[family-name:var(--font-label)] font-semibold" style={{ fontSize: size * 0.28 }}>{Math.round(value * 100)}</span>}
    </span>
  );
}

const Icon = {
  flame: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="var(--streak)" strokeWidth="1.7"><path d="M12 3c1 3 4 4.5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1.5.8 2.5 2 2.5 0-3-1-5 0-7.5z" /></svg>,
  shard: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="var(--shard)" strokeWidth="1.7"><path d="M12 3l6 6-6 12-6-12z M6 9h12" /></svg>,
  fog: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="var(--streak)" strokeWidth="1.7"><path d="M5 20c0-6 2-12 7-12s7 6 7 12l-2-2-2 2-3-2-3 2-2-2z" /><circle cx="10" cy="13" r=".8" fill="var(--streak)" /><circle cx="14" cy="13" r=".8" fill="var(--streak)" /></svg>,
  map: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="var(--text)" strokeWidth="1.7"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" /></svg>,
};

export function Hud() {
  const { me } = useApp();
  const lv = me?.level;
  const pct = lv ? lv.into / lv.need : 0;
  return (
    <>
      {/* phone */}
      <header className="glass fixed inset-x-2 top-[calc(8px+var(--safe-t))] z-30 flex h-12 items-center gap-2.5 !rounded-[14px] px-2 md:hidden">
        <Link href="/you" className="flex min-w-0 items-center gap-2" aria-label="Your profile">
          <img src="/art/cast/you-face.webp" alt="" className="h-8 w-8 rounded-[10px] border border-[var(--amber)] bg-[#1B2B4D] object-cover" />
          <div>
            <p className="font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none">Lv {lv?.level ?? 1}</p>
            <div className="mt-1 h-1.5 w-16 overflow-hidden rounded bg-[var(--track)]"><motion.i className="block h-full rounded bg-[var(--amber)] shadow-[0_0_8px_var(--amber)]" animate={{ width: `${pct * 100}%` }} /></div>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-3 font-[family-name:var(--font-label)] text-[14px] font-semibold">
          <span className="flex items-center gap-1" aria-label={`${me?.streak.count ?? 0} day streak`}>{Icon.flame}{me?.streak.count ?? 0}</span>
          {!!me?.due && <Link href="/encounter" className="flex items-center gap-1 text-[var(--streak)]" aria-label={`${me.due} creatures in the fog`}>{Icon.fog}{me.due}</Link>}
          <MusicToggle className="!h-8 !w-8" />
          <span aria-label={`Mastery ${Math.round((me?.mastery.overall ?? 0) * 100)}%`}><MasteryRing value={me?.mastery.overall ?? 0} size={30} stroke={3} /></span>
        </div>
      </header>

      {/* desktop */}
      <header className="pointer-events-none fixed left-6 top-5 z-30 hidden md:block">
        <div className="pointer-events-auto flex gap-2">
          <Link href="/you" className="glass flex h-14 w-[336px] items-center gap-2.5 !rounded-[14px] pl-1.5 pr-3">
            <img src="/art/cast/you-face.webp" alt="" className="h-11 w-11 rounded-xl border border-[var(--amber)] bg-[#1B2B4D] object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px]"><b className="font-[family-name:var(--font-display)] text-[14px] font-semibold">Level {lv?.level ?? 1}</b> · {lv?.title ?? "Wanderer"}</p>
              <div className="mt-1 h-2 w-[200px] overflow-hidden rounded bg-[var(--track)]"><motion.i className="block h-full rounded bg-[var(--amber)] shadow-[0_0_10px_var(--amber)]" animate={{ width: `${pct * 100}%` }} /></div>
              <p className="mt-0.5 font-[family-name:var(--font-label)] text-[11px] text-[var(--muted)]">{(lv?.into ?? 0).toLocaleString()} / {(lv?.need ?? 200).toLocaleString()} XP</p>
            </div>
          </Link>
          <div className="glass flex h-14 w-[150px] items-center gap-2.5 !rounded-[14px] px-2.5">
            <MasteryRing value={me?.mastery.overall ?? 0} size={40} />
            <div><b className="font-[family-name:var(--font-label)] text-[14px]">{Math.round((me?.mastery.overall ?? 0) * 100)}%</b><p className="text-[10px] text-[var(--muted)]">mastery</p></div>
          </div>
        </div>
        <div className="pointer-events-auto mt-2 flex gap-2">
          <Stat icon={Icon.flame} v={me?.streak.count ?? 0} l="day streak" />
          <Stat icon={Icon.map} v={`${me?.cleared ?? 0} / 7`} l="regions" />
          {!!me?.due && <Link href="/encounter"><Stat icon={Icon.fog} v={me.due} l="in the fog" /></Link>}
        </div>
      </header>
      <TopNav music />
    </>
  );
}

/** The map of the world you're in, or were in last. */
function useMapHref() {
  const p = usePathname(); const [href, setHref] = useState("/ml");
  useEffect(() => {
    const here = WORLDS.find((w) => w.href && p.startsWith(w.href)); if (here) localStorage.setItem("last_world", here.id);
    setHref((here ?? WORLDS.find((w) => w.id === localStorage.getItem("last_world")))?.href ?? "/ml");
  }, [p]);
  return href;
}

export function TopNav({ music = false }: { music?: boolean }) {
  const map = useMapHref();
  return (
    <nav className="glass fixed right-6 top-5 z-30 hidden h-10 items-center gap-1 !rounded-full px-1.5 md:flex" aria-label="Main">
      <TopLink href="/" label="Worlds" />
      <TopLink href={map} label="Map" />
      <TopLink href="/journal" label="Journal" />
      <TopLink href="/you" label="You" />
      {music && <MusicToggle />}
    </nav>
  );
}

function Stat({ icon, v, l }: { icon: React.ReactNode; v: React.ReactNode; l: string }) {
  return <div className="glass flex h-8 items-center gap-1.5 !rounded-[12px] px-2.5">{icon}<b className="font-[family-name:var(--font-label)] text-[14px]">{v}</b><span className="text-[10px] text-[var(--muted)]">{l}</span></div>;
}
function TopLink({ href, label }: { href: string; label: string }) {
  const p = usePathname(); const on = p === href;
  return <Link href={href} className={`rounded-full px-3.5 py-1.5 font-[family-name:var(--font-label)] text-[13px] font-semibold transition ${on ? "bg-[var(--amber)] text-[var(--amber-ink)]" : "text-[var(--text)] hover:bg-white/5"}`}>{label}</Link>;
}

export function TabBar() {
  const p = usePathname(); const { me } = useApp(); const map = useMapHref();
  const tabs = [
    { href: "/", label: "Worlds", d: "M4 21V11a8 8 0 0 1 16 0v10 M8 21V11.5a4 4 0 0 1 8 0V21 M12 7.5V21 M2 21h20" },
    { href: map, label: "Map", d: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14", badge: map === "/ml" ? me?.due : undefined },
    { href: "/journal", label: "Journal", d: "M6 3h11a1 1 0 0 1 1 1v16l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z M9 8h6 M9 12h4" },
    { href: "/you", label: "You", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6" },
  ];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border-soft)] bg-[var(--bg2)] pb-[var(--safe-b)] backdrop-blur-md md:hidden">
      {tabs.map((t) => {
        const on = p === t.href || (t.href !== "/" && p.startsWith(t.href));
        return (
          <Link key={t.href} href={t.href} className="relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5" aria-current={on ? "page" : undefined}>
            {on && <motion.span layoutId="tabdot" className="absolute top-1 h-1 w-1 rounded-full bg-[var(--amber)]" />}
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={on ? "var(--amber)" : "var(--muted)"} strokeWidth="1.6" strokeLinejoin="round"><path d={t.d} /></svg>
            <span className="font-[family-name:var(--font-label)] text-[11px]" style={{ color: on ? "var(--amber)" : "var(--muted)" }}>{t.label}</span>
            {!!t.badge && <span className="absolute right-[calc(50%-20px)] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--streak)] px-1 text-[10px] font-bold text-[#1A1408]">{t.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  const big = toasts.filter((t) => t.kind === "level" || t.kind === "badge");
  const small = toasts.filter((t) => !(t.kind === "level" || t.kind === "badge"));
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-[calc(68px+var(--safe-t))] z-[60] flex flex-col items-center gap-2 md:top-6" aria-live="polite">
        <AnimatePresence>
          {small.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[#13213D] px-4 font-[family-name:var(--font-label)] text-[14px] font-bold text-[var(--amber)] shadow-[0_8px_30px_#0008]">
              {t.title}{t.body && <span className="text-[12px] font-medium text-[var(--shard)]">{t.body}</span>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {big.length > 0 && (
          <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-[#070D1A]/70 backdrop-blur-[2px]" aria-live="polite">
            <div className="flex flex-col items-center gap-3">
              <AnimatePresence>
                {big.slice(0, 2).map((t) => (
                  <motion.div key={t.id} initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                    className="w-[280px] rounded-[18px] border border-[var(--amber)]/40 bg-[#13213D] p-5 text-center shadow-[0_20px_60px_#000a,0_0_40px_#F2B95A22]">
                    <motion.div initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}
                      className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-[var(--amber)] bg-[radial-gradient(circle,#F2B95A33,transparent_70%)] text-4xl text-[var(--amber)]">{t.kind === "level" ? "✦" : "❖"}</motion.div>
                    <p className="eyebrow mt-3">{t.kind === "level" ? "Level up" : "Badge earned"}</p>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-semibold">{t.title}</p>
                    {t.body && <p className="mt-1 text-[13px] text-[var(--muted)]">{t.body}</p>}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
