import Link from "next/link";
import { CHECKED, PICKS } from "../../../../../content/agents/tools";

export default function Picks() {
  return (
    <main className="mx-auto max-w-[1040px] px-4 pb-28 pt-[calc(16px+var(--safe-t))] md:pt-20">
      <Link href="/agents" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[#FFB08F]">Back to the road</Link>
      <h1 className="font-[family-name:var(--font-display)] text-[34px] font-semibold leading-tight md:text-[44px]">Haggle&apos;s tool picks</h1>
      <p className="mt-2 max-w-[600px] text-[15px] leading-relaxed text-[#FFE3C4]">Tools change faster than lessons, so the names live here. Last checked {CHECKED}. Check price and terms on each site before you pay.</p>
      <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {PICKS.map((g) => (
          <section key={g.job}><h2 className="border-b border-[var(--border)] pb-2 font-[family-name:var(--font-display)] text-[22px] font-semibold">{g.job}</h2>
            <ul>{g.picks.map((p) => <li key={p.name} className="border-b border-[var(--border-soft)] py-3"><a href={p.href} target="_blank" rel="noreferrer" className="text-[16px] font-bold text-[#FFB08F] hover:underline">{p.name}</a><p className="text-[15px]">{p.use}</p><p className="mt-0.5 text-[13px] leading-snug text-[var(--muted)]">{p.note}</p></li>)}</ul></section>
        ))}
      </div>
    </main>
  );
}
