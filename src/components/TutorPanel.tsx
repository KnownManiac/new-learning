"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { TutorItem } from "@/lib/client/useTutor";
import { sfx } from "@/lib/client/sfx";
import { CAST } from "@/lib/cast";

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function Face({ who, size = 32, ring }: { who: string; size?: number; ring?: boolean }) {
  const c = (CAST as Record<string, { color: string; name: string }>)[who]?.color ?? "#8FC7FF";
  return (
    <img src={`/art/cast/${who}-face.webp`} alt="" width={size} height={size}
      className="shrink-0 rounded-[10px] bg-[#1B2B4D] object-cover"
      style={{ width: size, height: size, border: `1.5px solid ${c}`, boxShadow: ring ? `0 0 0 3px ${c}44, 0 0 16px ${c}88` : undefined }} />
  );
}

export function TutorPanel(props: {
  items: TutorItem[]; busy: boolean; speaking: string | null; t: number;
  onAsk: (q: string) => void; onStop: () => void; onClose: () => void; onReplay: (t0: number, t1: number) => void;
  onJump: (lessonId: string, t: number) => void; onPick: (id: number, choice: number) => void;
  recording: boolean; onMic: (down: boolean) => void; micSupported: boolean;
}) {
  const { items, busy, speaking } = props;
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [items]);
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  const send = () => { if (!q.trim() || busy) return; props.onAsk(q.trim()); setQ(""); sfx("tap"); };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-[var(--border-soft)] px-4 py-3">
        <Face who="quill" size={40} ring={speaking === "quill"} />
        <div className="min-w-0 flex-1">
          <p className="font-[family-name:var(--font-display)] text-[17px] font-semibold leading-tight">Ask Old Quill</p>
          <p className="truncate text-[12px] text-[var(--muted)]">
            {speaking ? <Speaking who={speaking} /> : busy ? "Thinking it over…" : `Paused at ${fmt(props.t)} · the party is listening`}
          </p>
        </div>
        <button onClick={props.onClose} aria-label="Close and keep watching" className="btn-ghost !min-h-[36px] !px-3 text-[13px]">Resume ▸</button>
      </header>

      <div ref={list} className="scroll-thin flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {items.length === 0 && <Starter onPick={(s) => props.onAsk(s)} />}
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.div key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <Item it={it} {...props} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="border-t border-[var(--border-soft)] p-3 pb-[calc(12px+var(--safe-b))]">
        <div className="flex items-end gap-2">
          {props.micSupported && (
            <button
              aria-label={props.recording ? "Release to send" : "Hold to talk"}
              onPointerDown={(e) => { e.preventDefault(); props.onMic(true); }} onPointerUp={() => props.onMic(false)} onPointerLeave={() => props.recording && props.onMic(false)}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition ${props.recording ? "scale-110 border-[var(--danger)] bg-[var(--danger)]/20" : "border-[var(--border)] bg-[#24365C]/50"}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke={props.recording ? "#FF7A8A" : "#F3EAD6"} strokeWidth="1.8"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </button>
          )}
          <textarea ref={input} rows={1} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={props.recording ? "Listening…" : "Ask about this moment…"}
            className="min-h-11 flex-1 resize-none rounded-xl border border-[var(--border)] bg-[#0B1426]/70 px-3 py-2.5 text-[15px] leading-snug outline-none placeholder:text-[#6E7FA0] focus:border-[var(--amber)]" />
          {busy ? (
            <button onClick={props.onStop} className="btn-ghost !min-h-11 !px-3" aria-label="Stop">■</button>
          ) : (
            <button onClick={send} disabled={!q.trim()} className="btn-cta !min-h-11 !px-4" aria-label="Send">Ask</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Speaking({ who }: { who: string }) {
  const name = (CAST as Record<string, { name: string }>)[who]?.name ?? who;
  return (
    <span className="inline-flex items-center gap-1.5 text-[var(--amber)]">
      <span className="flex items-end gap-[2px]">{[0, 1, 2].map((i) => <motion.i key={i} className="block w-[3px] rounded bg-current" animate={{ height: [4, 11, 4] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}</span>
      {name} is speaking
    </span>
  );
}

function Starter({ onPick }: { onPick: (s: string) => void }) {
  const ideas = ["Can you explain this part more simply?", "Why does this matter in real AI?", "Show me the maths here"];
  return (
    <div className="glass !rounded-xl p-4">
      <p className="hand text-[17px] leading-snug">“Ah, a question! Good. Ask me anything about what's on the board, out loud or in writing.”</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ideas.map((s) => <button key={s} onClick={() => onPick(s)} className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[13px] text-[var(--text)] hover:bg-[#24365C]/60">{s}</button>)}
      </div>
    </div>
  );
}

function Item({ it, ...p }: { it: TutorItem } & Parameters<typeof TutorPanel>[0]) {
  switch (it.type) {
    case "you":
      return <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#24365C] px-3.5 py-2.5 text-[15px] leading-snug">{it.text}</div>;
    case "quill":
      return (
        <div className="flex gap-2.5">
          <Face who="quill" size={30} />
          <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-[var(--border)] bg-[#13213D] px-3.5 py-2.5 text-[15px] leading-relaxed">
            <p className="eyebrow !text-[var(--amber)]">Old Quill</p>
            <p className="mt-0.5">{it.text}{it.streaming && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[var(--amber)]" />}</p>
          </div>
        </div>
      );
    case "chime": {
      const c = CAST[it.speaker];
      return (
        <div className="flex gap-2.5">
          <Face who={it.speaker} size={30} ring={p.speaking === it.speaker} />
          <div className="max-w-[85%] rounded-2xl rounded-tl-md border bg-[#13213D]/80 px-3.5 py-2" style={{ borderColor: c.color + "66" }}>
            <p className="eyebrow" style={{ color: c.color }}>{c.name} <span className="normal-case tracking-normal text-[var(--muted)]">· {c.role}</span></p>
            <p className="hand mt-0.5 text-[16px] leading-snug">{it.text}</p>
          </div>
        </div>
      );
    }
    case "whiteboard":
      return (
        <div className="ml-10 rounded-xl bg-[#F6F1E4] p-4 text-[#1E2433] shadow-[0_10px_30px_rgba(0,0,0,.4)]">
          <p className="font-[family-name:var(--font-hand)] text-[18px] font-bold text-[#2F6DB5]">{it.title}</p>
          <div className="mt-2 space-y-1.5">
            {it.lines.map((l, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 * i }}>
                {l.kind === "math" ? <p className="rounded-md bg-white/70 px-2 py-1 text-center font-serif text-[17px] italic">{l.content}</p>
                  : l.kind === "code" ? <pre className="overflow-x-auto rounded-md bg-[#1E2433] px-2 py-1.5 font-mono text-[12.5px] text-[#F3EAD6]">{l.content}</pre>
                  : <p className="hand text-[16px] leading-snug">{l.kind === "bullet" ? "• " : ""}{l.content}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      );
    case "marks":
      return <p className="ml-10 text-[12px] text-[var(--muted)]">✎ Quill marked up the frame{it.caption ? `: ${it.caption}` : ""}</p>;
    case "jump":
      return (
        <div className="ml-10 rounded-xl border border-[var(--ring)]/40 bg-[#0F1B33] p-3">
          <p className="eyebrow !text-[var(--ring)]">{it.regionName ?? "Later in the journey"}</p>
          <p className="mt-1 text-[14px] font-semibold">{it.label}</p>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">{it.reason}</p>
          <button disabled={it.ready === false} onClick={() => p.onJump(it.lessonId, it.t)} className="btn-ghost mt-2 !min-h-9 text-[13px]">
            {it.ready === false ? "Not mapped yet" : it.locked ? `Peek ahead · ${fmt(it.t)}` : `Jump there · ${fmt(it.t)}`}
          </button>
        </div>
      );
    case "replay":
      return (
        <button onClick={() => p.onReplay(it.t0, it.t1)} className="ml-10 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[#0F1B33] px-3 py-2 text-left text-[13px] hover:bg-[#17284A]">
          <span className="text-[var(--amber)]">↺</span> Replay {fmt(it.t0)}–{fmt(it.t1)} · {it.label}
        </button>
      );
    case "check":
      return (
        <div className="ml-10 rounded-xl border border-[var(--border)] bg-[#0F1B33] p-3">
          <p className="eyebrow">Quick check</p>
          <p className="mt-1 text-[14px] font-semibold">{it.question}</p>
          <div className="mt-2 grid gap-1.5">
            {it.options.map((o, i) => {
              const picked = it.picked !== undefined; const right = i === it.answer; const mine = it.picked === i;
              return (
                <button key={i} disabled={picked} onClick={() => { p.onPick(it.id, i); sfx(i === it.answer ? "correct" : "wrong"); }}
                  className={`rounded-lg border px-3 py-2 text-left text-[13.5px] transition ${picked && right ? "border-[var(--done)] bg-[var(--done)]/15" : picked && mine ? "border-[var(--danger)] bg-[var(--danger)]/10" : "border-[var(--border-soft)] hover:bg-[#17284A]"}`}>{o}</button>
              );
            })}
          </div>
          {it.picked !== undefined && <p className="mt-2 text-[13px] text-[var(--muted)]">{it.picked === it.answer ? "Spot on. " : "Not quite. "}{it.explain}</p>}
        </div>
      );
    case "status":
      return <p className="ml-10 animate-pulse text-[13px] italic text-[var(--muted)]">{it.text}</p>;
    case "error":
      return <p className="ml-10 text-[13px] text-[var(--danger)]">{it.text}</p>;
  }
}
