"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Hold a short spoken answer: start(), then stop() resolves with the transcript (Deepgram, via /api/stt). */
export function useMic(onText: (t: string) => void) {
  const [on, setOn] = useState(false); const [busy, setBusy] = useState(false); const [ok, setOk] = useState(false);
  const rec = useRef<MediaRecorder | null>(null); const cb = useRef(onText); useEffect(() => { cb.current = onText; });
  useEffect(() => { setOk(!!navigator.mediaDevices && typeof MediaRecorder !== "undefined"); return () => { rec.current?.stream.getTracks().forEach((t) => t.stop()); }; }, []);
  const toggle = useCallback(async () => {
    if (rec.current?.state === "recording") { rec.current.stop(); return; }
    let stream: MediaStream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setOk(false); return; }
    const r = new MediaRecorder(stream); const parts: Blob[] = []; rec.current = r;
    r.ondataavailable = (e) => parts.push(e.data);
    r.onstop = async () => {
      setOn(false); stream.getTracks().forEach((t) => t.stop()); setBusy(true);
      const blob = new Blob(parts, { type: r.mimeType || "audio/webm" });
      const j = await fetch("/api/stt", { method: "POST", headers: { "Content-Type": blob.type }, body: blob }).then((x) => x.json()).catch(() => ({ text: "" }));
      setBusy(false); if (j.text) cb.current(j.text);
    };
    r.start(); setOn(true);
  }, []);
  return { on, busy, ok, toggle };
}
