"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { VoiceQueue } from "./voice";
import type { Rewards } from "./api";

export type Mark = { kind: "circle" | "arrow" | "box" | "underline" | "label"; x: number; y: number; x2?: number; y2?: number; r?: number; text?: string; color?: string };
export type Classmate = "pip" | "lyra" | "brom" | "kestrel" | "barnaby";
export type TutorItem =
  | { id: number; type: "you"; text: string; t: number }
  | { id: number; type: "quill"; text: string; streaming: boolean }
  | { id: number; type: "chime"; speaker: Classmate; text: string }
  | { id: number; type: "whiteboard"; title: string; lines: { kind: "text" | "math" | "bullet" | "code"; content: string }[] }
  | { id: number; type: "marks"; marks: Mark[]; caption?: string }
  | { id: number; type: "jump"; lessonId: string; t: number; label: string; reason: string; regionName?: string; locked?: boolean; ready?: boolean }
  | { id: number; type: "replay"; t0: number; t1: number; label: string }
  | { id: number; type: "check"; question: string; options: string[]; answer: number; explain: string; picked?: number }
  | { id: number; type: "status"; text: string }
  | { id: number; type: "error"; text: string };

type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export function useTutor(opts: { lessonId: string; voices: boolean; onMarks: (m: Mark[] | null) => void; onRewards: (r: Rewards) => void }) {
  const [items, setItems] = useState<TutorItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const idRef = useRef(1);
  const voice = useRef<VoiceQueue | null>(null);
  const abort = useRef<AbortController | null>(null);
  const history = useRef<{ role: "user" | "assistant"; text: string }[]>([]);
  const optsRef = useRef(opts);
  useEffect(() => { optsRef.current = opts; });

  useEffect(() => {
    const v = new VoiceQueue(opts.voices);
    v.onSpeaking = (s) => setSpeaking(s);
    voice.current = v;
    return () => v.stop();
  }, [opts.voices]);

  const push = (it: DistOmit<TutorItem, "id">) => { const id = idRef.current++; setItems((x) => [...x, { ...it, id } as TutorItem]); return id; };
  const patch = (id: number, f: (it: TutorItem) => TutorItem) => setItems((x) => x.map((it) => (it.id === id ? f(it) : it)));

  const stop = useCallback(() => { abort.current?.abort(); voice.current?.stop(); setBusy(false); }, []);

  const ask = useCallback(async (question: string, t: number, frame: string | null) => {
    if (!question.trim()) return;
    stop();
    const ac = new AbortController(); abort.current = ac;
    setBusy(true);
    push({ type: "you", text: question, t });
    let quillId: number | null = null;
    let answer = "";
    let statusId: number | null = null;
    const clearStatus = () => { if (statusId !== null) { const s = statusId; setItems((x) => x.filter((i) => i.id !== s)); statusId = null; } };
    try {
      const r = await fetch("/api/tutor", {
        method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: optsRef.current.lessonId, t, question, frame, history: history.current }),
      });
      if (!r.ok || !r.body) throw new Error(String(r.status));
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i: number;
        while ((i = buf.indexOf("\n\n")) >= 0) {
          const line = buf.slice(0, i).replace(/^data: /, ""); buf = buf.slice(i + 2);
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.type === "text") {
            clearStatus();
            answer += ev.delta;
            if (quillId === null) quillId = push({ type: "quill", text: ev.delta, streaming: true });
            else { const q = quillId; patch(q, (it) => (it.type === "quill" ? { ...it, text: it.text + ev.delta } : it)); }
            voice.current?.feed(ev.delta, "quill");
          } else if (ev.type === "status") {
            if (statusId === null) statusId = push({ type: "status", text: ev.text });
          } else if (ev.type === "tool") {
            clearStatus();
            const n = ev.name, inp = ev.input;
            if (n === "draw_on_frame") { push({ type: "marks", marks: inp.marks, caption: inp.caption }); optsRef.current.onMarks(inp.marks); }
            else if (n === "whiteboard") push({ type: "whiteboard", title: inp.title, lines: inp.lines });
            else if (n === "classmate_chime") {
              // A chime splits Quill's message so the chat reads in order.
              if (quillId !== null) { const q = quillId; patch(q, (it) => (it.type === "quill" ? { ...it, streaming: false } : it)); quillId = null; }
              voice.current?.flush("quill");
              push({ type: "chime", speaker: inp.speaker, text: inp.text });
              voice.current?.say(inp.text, inp.speaker);
            }
            else if (n === "offer_jump") push({ type: "jump", ...inp });
            else if (n === "replay_clip") push({ type: "replay", ...inp });
            else if (n === "quick_check") push({ type: "check", ...inp });
          } else if (ev.type === "error") {
            clearStatus(); push({ type: "error", text: ev.message });
          } else if (ev.type === "rewards") {
            optsRef.current.onRewards(ev.rewards);
          }
        }
      }
      voice.current?.flush("quill");
      if (quillId !== null) { const q = quillId; patch(q, (it) => (it.type === "quill" ? { ...it, streaming: false } : it)); }
      history.current.push({ role: "user", text: question }, { role: "assistant", text: answer || "(showed something on the board)" });
    } catch (e) {
      clearStatus();
      if (!(e instanceof DOMException && e.name === "AbortError")) push({ type: "error", text: "Old Quill lost his train of thought. Try again?" });
    } finally {
      setBusy(false);
    }
  }, [stop]);

  const pick = useCallback((id: number, choice: number) => patch(id, (it) => (it.type === "check" && it.picked === undefined ? { ...it, picked: choice } : it)), []);
  const reset = useCallback(() => { stop(); setItems([]); history.current = []; optsRef.current.onMarks(null); }, [stop]);

  return { items, busy, speaking, ask, stop, pick, reset };
}
