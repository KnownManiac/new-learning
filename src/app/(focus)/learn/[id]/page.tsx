"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppState";
import { FrameMarks } from "@/components/FrameMarks";
import { Face, TutorPanel } from "@/components/TutorPanel";
import { CAST } from "@/lib/cast";
import { api, type Rewards } from "@/lib/client/api";
import { sfx } from "@/lib/client/sfx";
import { useTutor, type Mark } from "@/lib/client/useTutor";
import type { ClassmateEvent, Lesson, LessonProgress, Settings } from "@/lib/types";

type LessonResp = { lesson: Lesson; region: { id: string; name: string; order: number; intro: string; topic: string }; status: string; progress: LessonProgress | null; locked: boolean; settings: Settings; world?: "agents" | "ml" };
const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function Page() {
  return <Suspense fallback={<Loading />}><Player /></Suspense>;
}
function Loading() {
  return <div className="grid min-h-dvh place-items-center"><p className="hand animate-pulse text-xl text-[var(--muted)]">Unrolling the scroll…</p></div>;
}

function Player() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const { celebrate, refresh } = useApp();
  const [data, setData] = useState<LessonResp | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [captions, setCaptions] = useState(true);
  const [cue, setCue] = useState<{ text: string; speaker: string } | null>(null);
  const [marks, setMarks] = useState<Mark[] | null>(null);
  const [sheet, setSheet] = useState(false);
  const [ended, setEnded] = useState<null | { completed?: boolean; notYet?: boolean; cardsAdded?: number }>(null);
  const [recording, setRecording] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const played = useRef(0); const lastT = useRef(0); const lastTick = useRef(0);
  const inside = useRef<Record<string, boolean>>({}); const autoSkipped = useRef<Record<string, boolean>>({});
  const loopTo = useRef<number | null>(null);
  const reviseAsked = useRef(false);

  const cues = useRef<{ a: number; b: number; text: string }[]>([]);
  useEffect(() => { api<LessonResp>(`/api/lesson/${id}`).then(setData).catch(() => setData(null)); }, [id]);
  useEffect(() => {
    if (!data?.lesson.captions) return;
    const sec = (s: string) => { const [h, m, r] = s.split(":"); return +h * 3600 + +m * 60 + parseFloat(r); };
    fetch(data.lesson.captions).then((r) => r.text()).then((vtt) => {
      cues.current = vtt.split(/\n\n+/).map((b) => { const m = b.match(/(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)\n([\s\S]+)/); return m ? { a: sec(m[1]), b: sec(m[2]), text: m[3].replace(/\n/g, " ") } : null; }).filter((x): x is { a: number; b: number; text: string } => !!x);
    }).catch(() => {});
  }, [data]);
  useEffect(() => { setMicOk(typeof window !== "undefined" && !!navigator.mediaDevices && typeof MediaRecorder !== "undefined"); }, []);

  const tutor = useTutor({
    lessonId: id, voices: data?.settings.voices ?? true,
    onMarks: setMarks, onRewards: (r: Rewards) => celebrate(r),
  });

  const post = useCallback((body: object) => api<{ rewards?: Rewards; completed?: boolean; notYet?: boolean; cardsAdded?: number }>("/api/progress", { json: { lessonId: id, ...body } }).catch(() => null), [id]);

  // Start position: ?t=, a revise clip, or where you left off.
  useEffect(() => {
    const v = video.current; if (!v || !data) return;
    const t0 = sp.get("t0"), t1 = sp.get("t1"), tq = sp.get("t");
    const start = t0 ? Number(t0) : tq ? Number(tq) : data.progress && data.progress.lastPos < data.lesson.duration - 15 ? data.progress.lastPos : 0;
    if (t1) loopTo.current = Number(t1);
    const go = () => { v.currentTime = start; lastT.current = start; setT(start); if (t0 || tq) void v.play().catch(() => {}); };
    if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
  }, [data, sp]);

  const settings = data?.settings;
  const events = data?.lesson.classmates ?? [];
  const activeEvent: ClassmateEvent | undefined = events.find((e) => t >= e.t0 - 3 && t < e.t1 - 1);

  const onTime = () => {
    const v = video.current; if (!v || !data) return;
    const now = v.currentTime; const dt = now - lastT.current;
    if (!v.paused && dt > 0 && dt < 1.5) played.current += dt;
    lastT.current = now; setT(now);
    // caption cue + speaker
    const line = data.lesson.script.find((s) => now >= s.t0 && now < s.t1);
    const c = cues.current.find((x) => now >= x.a && now < x.b);
    setCue(c ? { text: c.text.replace(/^[A-Z][a-z]+: /, ""), speaker: line?.speaker ?? "quill" } : null);
    // classmate questions
    for (const e of events) {
      const inEv = now >= e.t0 && now < e.t1;
      if (inEv && settings && !settings.classmates && !autoSkipped.current[e.id]) { autoSkipped.current[e.id] = true; v.currentTime = e.t1; void post({ type: "skip", eventId: e.id }); return; }
      if (inEv) inside.current[e.id] = true;
      if (!inEv && inside.current[e.id] && now >= e.t1 && now < e.t1 + 2) { inside.current[e.id] = false; void post({ type: "question-watched", eventId: e.id }).then((r) => r?.rewards && celebrate(r.rewards)); }
      if (now >= e.t0 - 0.4 && now < e.t0 - 0.1 && !v.paused && settings?.classmates) sfx("hand");
    }
    // revise loop
    if (loopTo.current !== null && now >= loopTo.current) {
      v.pause(); loopTo.current = null;
      const q = sp.get("revise");
      if (q && !reviseAsked.current) { reviseAsked.current = true; void askNow(`I got this question wrong in the quiz: "${q}". Can you explain it again, using what's on the board?`); }
    }
    if (Date.now() - lastTick.current > 10000) {
      lastTick.current = Date.now();
      void post({ type: "tick", pos: now, watched: (data.progress?.watchedSec ?? 0) + played.current });
    }
  };

  const skip = (e: ClassmateEvent) => { const v = video.current; if (!v) return; v.currentTime = e.t1; inside.current[e.id] = false; void post({ type: "skip", eventId: e.id }); sfx("tap"); };

  const onEnded = async () => {
    setPlaying(false);
    const v = video.current;
    await post({ type: "tick", pos: v?.duration ?? 0, watched: (data?.progress?.watchedSec ?? 0) + played.current });
    const r = await post({ type: "complete" });
    if (r?.rewards) celebrate(r.rewards);
    setEnded(r ?? { notYet: true });
    void refresh();
  };

  /** The paused frame, plus a copy with a labelled 0.1 grid so Quill can place marks precisely. */
  const capture = (): { frame: string | null; grid: string | null } => {
    const v = video.current; if (!v || !v.videoWidth) return { frame: null, grid: null };
    const c = document.createElement("canvas"); c.width = 1280; c.height = Math.round((1280 * v.videoHeight) / v.videoWidth);
    const g = c.getContext("2d")!;
    g.drawImage(v, 0, 0, c.width, c.height);
    try {
      const frame = c.toDataURL("image/jpeg", 0.85).split(",")[1];
      g.lineWidth = 1; g.font = "bold 15px sans-serif";
      for (let k = 1; k < 10; k++) {
        const x = (k / 10) * c.width, y = (k / 10) * c.height;
        g.strokeStyle = k === 5 ? "rgba(220,40,120,.55)" : "rgba(220,40,120,.3)";
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke();
        g.fillStyle = "rgba(200,20,100,.9)";
        g.fillText(`x${(k / 10).toFixed(1)}`, x + 3, 16); g.fillText(`y${(k / 10).toFixed(1)}`, 3, y - 4);
      }
      return { frame, grid: c.toDataURL("image/jpeg", 0.8).split(",")[1] };
    } catch { return { frame: null, grid: null }; }
  };

  const askNow = useCallback(async (q: string) => {
    const v = video.current; v?.pause(); setSheet(true); sfx("open");
    const shot = capture();
    await tutor.ask(q, v?.currentTime ?? 0, shot.frame, shot.grid);
  }, [tutor]);

  const toggle = () => {
    const v = video.current; if (!v) return;
    if (v.paused) { tutor.stop(); setMarks(null); setSheet(false); void v.play(); } else v.pause();
  };

  const mic = async (down: boolean) => {
    if (down) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const r = new MediaRecorder(stream); const chunks: Blob[] = [];
        r.ondataavailable = (e) => chunks.push(e.data);
        r.onstop = async () => {
          stream.getTracks().forEach((tr) => tr.stop());
          const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
          if (blob.size < 2000) return;
          const res = await fetch("/api/stt", { method: "POST", headers: { "Content-Type": blob.type }, body: blob }).then((x) => x.json()).catch(() => ({ text: "" }));
          if (res.text) void askNow(res.text);
        };
        video.current?.pause(); r.start(); rec.current = r; setRecording(true); sfx("tap");
      } catch { setMicOk(false); }
    } else if (rec.current) { rec.current.stop(); rec.current = null; setRecording(false); }
  };

  // keyboard: space toggles, ←/→ seek
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("textarea,input")) return;
      const v = video.current; if (!v) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      if (e.code === "ArrowLeft") v.currentTime -= 10;
      if (e.code === "ArrowRight") v.currentTime += 10;
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (!data) return <Loading />;
  const L = data.lesson;
  const chapter = [...L.chapters].reverse().find((c) => c.t <= t);
  const panelProps = {
    items: tutor.items, busy: tutor.busy, speaking: tutor.speaking, t,
    onAsk: (q: string) => void askNow(q), onStop: tutor.stop,
    onClose: () => { setSheet(false); toggle(); },
    onReplay: (a: number, b: number) => { const v = video.current; if (!v) return; tutor.stop(); setMarks(null); setSheet(false); v.currentTime = a; loopTo.current = b; void v.play(); },
    onJump: (lid: string, tt: number) => { tutor.stop(); router.push(`/learn/${lid}?t=${Math.max(0, tt - 2)}`); },
    onPick: tutor.pick, recording, onMic: mic, micSupported: micOk,
  };

  return (
    <main className={`${data.world === "agents" ? "road " : ""}min-h-dvh bg-[var(--bg)] md:flex md:h-dvh md:overflow-hidden`}>
      <div className="min-w-0 md:flex-1 md:overflow-y-auto md:px-6 md:pb-8 md:pt-5">
        {/* top bar */}
        <div className="flex h-12 items-center gap-2 px-2 pt-[var(--safe-t)] md:mb-3 md:h-auto md:px-0 md:pt-0">
          <Link href={data.world === "agents" ? "/agents" : "/ml"} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/5" aria-label="Back to the map">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg>
          </Link>
          <div className="min-w-0">
            <p className="eyebrow truncate">{data.region.name}{data.world === "agents" ? "" : ` · lesson ${data.region.order + 1}`}{data.locked ? " · peeking ahead" : ""}</p>
            <h1 className="truncate font-[family-name:var(--font-display)] text-[18px] font-semibold md:text-[22px]">{L.title}</h1>
          </div>
          {sp.get("revise") && <Link href={sp.get("back") ?? `/quiz/${L.id}`} className="btn-ghost ml-auto !min-h-9 shrink-0 text-[13px]">Back to quiz</Link>}
        </div>

        {/* video */}
        <div className="sticky top-0 z-20 md:static md:max-w-[1120px]">
          <div className="relative aspect-video w-full overflow-hidden bg-black md:rounded-[14px] md:border md:border-[var(--border-soft)]">
            <video ref={video} src={L.video} playsInline preload="auto" crossOrigin="anonymous" className="absolute inset-0 h-full w-full"
              onTimeUpdate={onTime} onPlay={() => { setPlaying(true); setEnded(null); }} onPause={() => setPlaying(false)} onEnded={onEnded} onClick={toggle}>
            </video>
            {!playing && !marks && <div className="pointer-events-none absolute inset-0 bg-[#0B1426]/25" />}
            {marks && !playing && <FrameMarks marks={marks} />}
            {/* skip chip */}
            <AnimatePresence>
              {activeEvent && settings?.classmates && playing && (
                <motion.button key={activeEvent.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onClick={() => skip(activeEvent)}
                  className="absolute right-3 top-3 flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[#0F1B33]/90 pl-1 pr-3 text-[13px] font-semibold backdrop-blur md:bottom-auto md:right-4 md:top-4 md:h-11 md:text-[14px]">
                  <Face who={activeEvent.speaker} size={26} />Skip {CAST[activeEvent.speaker as keyof typeof CAST]?.name.split(" ")[0]}&apos;s question ⏭
                </motion.button>
              )}
            </AnimatePresence>
            {/* big play */}
            {!playing && !sheet && !tutor.items.length && (
              <button onClick={toggle} aria-label="Play" className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--amber)] text-[var(--amber-ink)] shadow-[0_0_40px_#F2B95A88]">
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
              </button>
            )}
          </div>
          <Timeline L={L} t={t} onSeek={(x) => { const v = video.current; if (v) v.currentTime = x; }} />
        </div>

        {/* controls */}
        <div className="flex items-center gap-1 px-2 md:max-w-[1120px] md:px-0">
          <Ctl label={playing ? "Pause" : "Play"} onClick={toggle}>{playing ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /> : <path d="M7 4l13 8-13 8z" fill="currentColor" />}</Ctl>
          <Ctl label="Back 10 seconds" onClick={() => { const v = video.current; if (v) v.currentTime -= 10; }}><path d="M11 5L5 12l6 7M19 5l-6 7 6 7" stroke="currentColor" strokeWidth="2" fill="none" /></Ctl>
          <span className="ml-1 font-[family-name:var(--font-label)] text-[13px] tabular-nums text-[var(--muted)]">{fmt(t)} / {fmt(L.duration)}</span>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => { const r = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 0.85 : 1; setRate(r); if (video.current) video.current.playbackRate = r; }} className="h-11 min-w-11 rounded-full px-2 font-[family-name:var(--font-label)] text-[13px] font-semibold hover:bg-white/5">{rate}×</button>
            <Ctl label="Fullscreen" onClick={() => video.current?.parentElement?.requestFullscreen?.()}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" strokeWidth="1.8" fill="none" /></Ctl>
          </div>
        </div>

        {/* phone: ask bar while paused */}
        {!playing && !sheet && (
          <button onClick={() => { setSheet(true); sfx("open"); }} className="glass mx-3 mt-2 flex h-14 w-[calc(100%-24px)] items-center gap-3 px-3 text-left md:hidden">
            <Face who="quill" size={34} /><span className="flex-1 text-[15px] text-[var(--muted)]">Ask Quill about this moment…</span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--amber)] text-[var(--amber-ink)]"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></span>
          </button>
        )}

        {/* end card */}
        {ended && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass mx-3 mt-4 p-5 md:mx-0 md:max-w-[1120px]">
            {ended.completed || ended.notYet === undefined ? (
              <>
                <p className="eyebrow">Lesson complete</p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-semibold">Well walked, traveller.</p>
                <p className="mt-1 text-[14px] text-[#D9D2C2]">{ended.cardsAdded ? `${ended.cardsAdded} memory cards joined your deck. ` : ""}{data.world === "agents" ? "One question stands between you and the next lantern." : "Four quick questions to lock it in, then the checkpoint."}</p>
                <Link href={data.world === "agents" ? `/gate/${L.id}` : `/quiz/${L.id}`} className="btn-cta mt-4 w-full md:w-auto">{data.world === "agents" ? "Walk up to the gate" : "Take the quiz"}</Link>
              </>
            ) : (
              <>
                <p className="eyebrow">Almost there</p>
                <p className="mt-1 text-[15px]">Looks like you skipped ahead. Watch the parts you missed to finish this region.</p>
              </>
            )}
          </motion.div>
        )}

        {/* chapters */}
        <section className="px-4 pb-28 pt-5 md:max-w-[1120px] md:px-0 md:pb-0">
          <p className="eyebrow">Chapters</p>
          <ol className="mt-2 grid gap-1 md:grid-cols-2">
            {L.chapters.map((c, i) => {
              const on = chapter?.t === c.t;
              return (
                <li key={c.t}>
                  <button onClick={() => { const v = video.current; if (v) { v.currentTime = c.t + 0.05; void v.play(); } }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[14px] transition ${on ? "bg-[#24365C]/70 text-[var(--text)]" : "text-[#D9D2C2] hover:bg-white/5"}`}>
                    <span className="w-10 font-[family-name:var(--font-label)] text-[12px] text-[var(--muted)]">{fmt(c.t)}</span>
                    <span className="flex-1">{i + 1}. {c.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {events.length > 0 && (
            <>
              <p className="eyebrow mt-5">Classmate questions</p>
              <ul className="mt-2 grid gap-2 md:grid-cols-3">
                {events.map((e) => (
                  <li key={e.id}>
                    <button onClick={() => { const v = video.current; if (v) { v.currentTime = e.t0; void v.play(); } }} className="flex w-full items-start gap-2.5 rounded-xl border border-[var(--border-soft)] bg-[#0F1B33] p-3 text-left hover:bg-[#13213D]">
                      <Face who={e.speaker} size={30} />
                      <span className="hand text-[15px] leading-snug">{e.question}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* desktop tutor column */}
      <aside className="hidden w-[400px] shrink-0 border-l border-[var(--border-soft)] bg-[#0F1B33] md:block">
        <TutorPanel {...panelProps} onClose={() => toggle()} />
      </aside>

      {/* phone tutor sheet */}
      <AnimatePresence>
        {sheet && (
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-40 h-[calc(100dvh-56.25vw-48px)] rounded-t-[20px] border-t border-[var(--border)] bg-[#0F1B33] md:hidden">
            <TutorPanel {...panelProps} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function Ctl({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button aria-label={label} title={label} onClick={onClick} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/5"><svg viewBox="0 0 24 24" className="h-5 w-5">{children}</svg></button>;
}

function Timeline({ L, t, onSeek }: { L: Lesson; t: number; onSeek: (t: number) => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const seekAt = (clientX: number) => { const r = bar.current!.getBoundingClientRect(); onSeek(Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * L.duration); };
  const D = L.duration || 1;
  return (
    <div ref={bar} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(D)} aria-valuenow={Math.round(t)} tabIndex={0}
      className="relative h-11 cursor-pointer touch-none px-0 md:h-9"
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); setDrag(true); seekAt(e.clientX); }}
      onPointerMove={(e) => drag && seekAt(e.clientX)} onPointerUp={() => setDrag(false)}>
      <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[var(--track)] transition-all ${drag ? "h-2" : "h-1"}`}>
        <div className="h-full bg-[var(--amber)] shadow-[0_0_8px_var(--amber)]" style={{ width: `${(100 * t) / D}%` }} />
      </div>
      {L.chapters.slice(1).map((c) => <span key={c.t} className="absolute top-1/2 h-2 w-[2px] -translate-y-1/2 bg-[var(--bg)]" style={{ left: `${(100 * c.t) / D}%` }} />)}
      {L.classmates.map((e) => (
        <button key={e.id} onPointerDown={(ev) => ev.stopPropagation()} onClick={() => onSeek(e.t0)} aria-label={`${CAST[e.speaker as keyof typeof CAST]?.name}'s question`}
          className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--bg)]" style={{ left: `${(100 * e.t0) / D}%`, background: CAST[e.speaker as keyof typeof CAST]?.color }} />
      ))}
    </div>
  );
}
