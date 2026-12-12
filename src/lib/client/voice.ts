"use client";
/* Speaks text through /api/tts, sentence by sentence, so the voice can start
 * while the tutor's answer is still streaming. One queue at a time. */
type Speaker = "quill" | "pip" | "lyra" | "brom" | "kestrel" | "barnaby";

export class VoiceQueue {
  private queue: Promise<void> = Promise.resolve();
  private audio: HTMLAudioElement | null = null;
  private stopped = false;
  private buffer = "";
  onSpeaking?: (speaker: Speaker | null) => void;
  constructor(public enabled = true) {}

  /** Feed streamed text; complete sentences are queued for speech. */
  feed(delta: string, speaker: Speaker = "quill") {
    this.buffer += delta;
    const re = /[^.!?…]+[.!?…]+["')\]]?\s+/g;
    let m: RegExpExecArray | null; let last = 0;
    while ((m = re.exec(this.buffer))) { this.say(m[0].trim(), speaker); last = re.lastIndex; }
    this.buffer = this.buffer.slice(last);
  }
  flush(speaker: Speaker = "quill") { if (this.buffer.trim()) this.say(this.buffer.trim(), speaker); this.buffer = ""; }

  say(text: string, speaker: Speaker = "quill") {
    if (!this.enabled || !text) return;
    this.stopped = false;
    // Fetch now (in parallel), play in order.
    const audioUrl = fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, speaker }) })
      .then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null);
    this.queue = this.queue.then(async () => {
      const url = await audioUrl;
      if (!url || this.stopped) return;
      await new Promise<void>((res) => {
        const a = new Audio(url); this.audio = a;
        this.onSpeaking?.(speaker);
        a.onended = a.onerror = () => { URL.revokeObjectURL(url); res(); };
        a.play().catch(() => res());
      });
      this.onSpeaking?.(null);
    });
    return this.queue;
  }
  done() { return this.queue; }
  stop() {
    this.stopped = true; this.buffer = "";
    if (this.audio) { this.audio.pause(); this.audio = null; }
    this.queue = Promise.resolve();
    this.onSpeaking?.(null);
  }
}
