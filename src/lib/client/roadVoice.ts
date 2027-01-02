"use client";
/* Voices and creature sounds for the Errand Road. Fixed lines play from public/audio/agents (recorded with
 * tools/voices.py); only the judge's nudge is synthesised live. Every voice runs through a small WebAudio
 * chain so the mouth can follow its loudness, and so a kettle sounds like a kettle and a well like a well. */
import { VOICES } from "../../../content/agents/voices";
import { duckMusic } from "./music";

export type Who = "nib" | "bellows" | "haggle" | "tally" | "plink" | "maren" | "flick" | "mumble" | "jape" | "trickle" | "quill";
let ctx: AudioContext | null = null;
let voicesOn = true, soundsOn = true;
export function setRoadAudio(o: { voices: boolean; sfx: boolean }) { voicesOn = o.voices; soundsOn = o.sfx; }
function ac() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Loudness of whoever is speaking, 0..1, read every frame by the creature on screen. */
export const speech: { who: Who | null; level: number } = { who: null, level: 0 };

type Playing = { stop: () => void };
let current: Playing | null = null; let token = 0;
export function stopSpeaking() { token++; current?.stop(); current = null; }

function chain(who: Who | null, a: AudioContext, src: AudioNode) {
  const an = a.createAnalyser(); an.fftSize = 512; const out = a.createGain(); out.gain.value = 1.15; out.connect(a.destination);
  let head: AudioNode = src;
  if (who === "bellows") { const f = a.createBiquadFilter(); f.type = "peaking"; f.frequency.value = 900; f.gain.value = 7; f.Q.value = 1.4; head.connect(f); head = f; }
  head.connect(an); an.connect(out);
  if (who === "plink" || who === "maren") {
    const d = a.createDelay(1); d.delayTime.value = who === "plink" ? 0.28 : 0.09; const fb = a.createGain(); fb.gain.value = who === "plink" ? 0.36 : 0.45;
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = who === "plink" ? 1500 : 2600; const wet = a.createGain(); wet.gain.value = who === "plink" ? 0.3 : 0.16;
    an.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(wet).connect(out);
  }
  return an;
}

async function playUrl(url: string, who: Who | null, my: number, dry = false) {
  const a = ac();
  const buf = await fetch(url).then((r) => { if (!r.ok) throw new Error("audio"); return r.arrayBuffer(); }).then((b) => a.decodeAudioData(b));
  if (my !== token) return;
  const s = a.createBufferSource(); s.buffer = buf;
  if (who === "nib") s.playbackRate.value = 1.1; else if (who === "haggle") s.playbackRate.value = 0.95; else if (who === "flick" || who === "jape") s.playbackRate.value = 1.08;
  const an = chain(dry ? null : who, a, s); const data = new Uint8Array(an.fftSize); let raf = 0;
  const read = () => { an.getByteTimeDomainData(data); let sum = 0; for (const v of data) sum += ((v - 128) / 128) ** 2; speech.level = Math.min(1, Math.sqrt(sum / data.length) * 5); raf = requestAnimationFrame(read); };
  await new Promise<void>((res) => {
    const end = () => { cancelAnimationFrame(raf); speech.who = null; speech.level = 0; duckMusic(false); res(); };
    current = { stop: () => { try { s.stop(); } catch {} end(); } };
    s.onended = end; speech.who = who; duckMusic(true); s.start(); read();
  });
}
const reading = (t: string) => new Promise((r) => setTimeout(r, Math.min(5500, 700 + t.length * 42)));

const last: Record<string, number> = {};
/** Pick a recorded line for a trigger, never the same variant twice running. */
export function pick(who: Who, key: string) {
  const lines = VOICES[who].lines[key] ?? []; if (!lines.length) return null;
  const k = `${who}/${key}`; let i = Math.floor(Math.random() * lines.length); if (lines.length > 1 && i === last[k]) i = (i + 1) % lines.length; last[k] = i;
  return { text: lines[i], url: `/audio/agents/${who}/${key}-${i + 1}.mp3` };
}
/** Speak a clip; resolves when it ends (or after reading time when voices are off or blocked). Interrupts whoever is speaking. */
export async function speakClip(who: Who | null, url: string, text: string, dry = false) {
  stopSpeaking(); const my = token;
  if (!voicesOn) return void (await reading(text));
  try { await playUrl(url, who, my, dry); } catch { if (my === token) await reading(text); }
}
export async function say(who: Who, key: string, onText?: (t: string) => void) {
  const l = pick(who, key); if (!l) return; onText?.(l.text); await speakClip(who, l.url, l.text, who === "plink" && key === "give");
}
/** Live speech, for words that depend on the learner's own answer. */
export async function sayLive(who: Who, text: string) {
  stopSpeaking(); const my = token;
  if (!voicesOn) return void (await reading(text));
  try {
    const r = await fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, keeper: who }) }); if (!r.ok) throw new Error("tts");
    const url = URL.createObjectURL(await r.blob()); await playUrl(url, who, my); URL.revokeObjectURL(url);
  } catch { if (my === token) await reading(text); }
}

// ---------- synthesized creature and gate sounds ----------
function tone(f: number, at: number, dur: number, type: OscillatorType = "sine", gain = 0.05, to?: number) {
  const a = ac(), t = a.currentTime + at; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(at: number, dur: number, type: BiquadFilterType, freq: number, gain = 0.05, rise = false, q = 0.8) {
  const a = ac(), t = a.currentTime + at, n = Math.ceil(a.sampleRate * dur); const b = a.createBuffer(1, n, a.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = a.createGain();
  g.gain.setValueAtTime(rise ? 0.001 : gain, t); if (rise) g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export type Feel = "calm" | "bad" | "good" | "sad";
const CHIRP: Record<Exclude<Who, "maren" | "quill">, (m: Feel) => void> = {
  nib: (m) => { const n = m === "good" ? 11 : m === "bad" ? 8 : 6; for (let i = 0; i < n; i++) { const t = i * rnd(0.03, 0.06); tone(rnd(1800, 3200), t, 0.09, "triangle", 0.028); noise(t, 0.03, "highpass", 5000, 0.014); } if (m !== "bad") { const [a, b] = m === "sad" ? [800, 520] : [700, 900]; tone(a, n * 0.05, 0.09, "sine", 0.04); tone(b, n * 0.05 + 0.1, 0.12, "sine", 0.04); } else for (let i = 0; i < 4; i++) noise(0.4 + i * 0.09, 0.07, "bandpass", 1400, 0.09); },
  bellows: (m) => { noise(0, m === "bad" ? 0.9 : 0.28, "bandpass", 3200, m === "bad" ? 0.13 : 0.06, true); for (let i = 0; i < (m === "bad" ? 12 : 4); i++) tone(220, 0.25 + i * 0.05, 0.025, "square", 0.035); if (m === "good") tone(900, 0.45, 0.35, "sine", 0.05, 1500); if (m === "sad") tone(700, 0.3, 0.6, "sine", 0.035, 320); },
  haggle: (m) => { const base = m === "bad" ? 74 : m === "sad" ? 84 : 110; for (let i = 0; i < (m === "bad" ? 3 : 2); i++) for (let k = 0; k < 4; k++) tone(base + k * 4, i * 0.26 + k * 0.045, 0.06, "sawtooth", m === "bad" ? 0.085 : 0.055); if (m !== "bad") { tone(2400, 0.56, 0.09, "sine", 0.035); tone(3100, 0.63, 0.12, "sine", 0.035); } },
  tally: (m) => { const s = [520, 585, 660, 780, 880]; const seq = m === "good" ? [...s, 1040, 1170] : m === "bad" ? [440, 415, 370, 330] : m === "sad" ? [660, 585, 520] : s.slice(0, 3); seq.forEach((f, i) => { tone(f, i * 0.075, 0.07, "triangle", 0.055); noise(i * 0.075, 0.018, "bandpass", 2200, 0.05); }); },
  plink: (m) => { const n = m === "good" ? 3 : 1; for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) tone((m === "good" ? 900 : 1200) + i * 200, i * 0.16 + e * 0.28, 0.11, "sine", 0.055 / (e * 1.6 + 1), m === "good" ? 1500 + i * 200 : m === "bad" ? 260 : 600); if (m === "bad") noise(0.1, 0.8, "lowpass", 260, 0.2); },
  flick: (m) => { noise(0, 0.07, "highpass", 3500, 0.06); tone(m === "bad" ? 900 : 1400, 0.06, 0.1, "sine", 0.045, m === "bad" ? 420 : 2000); if (m === "good") tone(2000, 0.15, 0.12, "sine", 0.04, 2600); },
  mumble: (m) => { tone(300, 0, 0.14, "sine", 0.08, 180); for (let i = 0; i < 4; i++) noise(0.12 + i * 0.05, 0.03, "bandpass", 3000, 0.035); if (m === "good") { tone(523, 0.3, 0.3, "sine", 0.04); tone(659, 0.4, 0.4, "sine", 0.04); } },
  jape: (m) => { tone(900, 0, 0.04, "triangle", 0.06); tone(1200, 0.07, 0.04, "triangle", 0.06); if (m !== "sad") [800, 1000, 1250].forEach((f, i) => tone(m === "bad" ? 1250 - i * 220 : f, 0.16 + i * 0.09, 0.09, "sine", 0.045)); },
  trickle: () => { tone(1000, 0, 0.03, "triangle", 0.06); noise(0.02, 0.3, "lowpass", 900, 0.03); },
};
export function chirp(who: Who, m: Feel = "calm") {
  if (!soundsOn) return; try { if (who === "maren" || who === "quill") { tone(880, 0, 0.6, "sine", 0.04); tone(1320, 0.03, 0.6, "sine", 0.025); noise(0, 0.15, "bandpass", 6000, 0.018, true); } else CHIRP[who](m); } catch {}
}
export const fx = {
  thud: () => { if (!soundsOn) return; try { tone(90, 0, 0.35, "sine", 0.35, 38); noise(0, 0.12, "lowpass", 420, 0.3); for (let i = 0; i < 5; i++) tone(rnd(700, 1500), 0.1 + i * 0.06, 0.05, "square", 0.012); } catch {} },
  flameOut: () => { if (!soundsOn) return; try { noise(0, 0.45, "highpass", 2600, 0.055); } catch {} },
  open: () => { if (!soundsOn) return; try { for (let i = 0; i < 9; i++) tone(rnd(110, 190), i * 0.1, 0.12, "sawtooth", 0.018, rnd(80, 130)); noise(0, 1.1, "lowpass", 500, 0.12); [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone(f, 0.5 + i * 0.09, 1.1, "triangle", 0.045)); } catch {} },
  creak: () => { if (!soundsOn) return; try { for (let i = 0; i < 14; i++) tone(rnd(95, 150), i * 0.09, 0.11, "sawtooth", 0.02, rnd(70, 120)); } catch {} },
  fill: (from: number, to: number) => { if (!soundsOn) return; try { tone(300 + from * 6, 0, 1.3, "sine", 0.05, 300 + Math.max(to, from + 1) * 6); } catch {} },
  spark: () => { if (!soundsOn) return; try { [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.3, "sine", 0.03)); } catch {} },
  grain: (combo: number) => { if (!soundsOn) return; try { const f = 520 * Math.pow(2, Math.min(24, combo) / 12); tone(f, 0, 0.18, "triangle", 0.07); tone(f * 1.5, 0.05, 0.2, "sine", 0.04); } catch {} },
  puff: () => { if (!soundsOn) return; try { noise(0, 0.3, "lowpass", 700, 0.14); tone(180, 0, 0.25, "triangle", 0.07, 90); } catch {} },
  tick: (n: number) => { if (!soundsOn) return; try { tone(1000 * Math.pow(2, n / 12), 0, 0.07, "triangle", 0.07); } catch {} },
  pulse: () => { if (!soundsOn) return; try { tone(220, 0, 0.05, "triangle", 0.045); } catch {} },
  chain: () => { if (!soundsOn) return; try { for (let i = 0; i < 9; i++) tone(rnd(900, 2100), i * 0.035, 0.06, "square", 0.018); noise(0, 0.3, "bandpass", 2400, 0.07); tone(85, 0, 0.3, "sine", 0.2, 50); } catch {} },
  charge: () => { if (!soundsOn) return; try { tone(55, 0, 0.5, "sawtooth", 0.09, 110); tone(110, 0, 0.5, "sawtooth", 0.05, 221); noise(0, 0.46, "lowpass", 900, 0.16, true); } catch {} },
  strike: () => { if (!soundsOn) return; try { tone(80, 0, 0.5, "sine", 0.5, 36); tone(160, 0, 0.22, "triangle", 0.16, 60); noise(0, 0.07, "bandpass", 1800, 0.35); noise(0, 0.4, "lowpass", 260, 0.3); } catch {} },
  rush: (n: readonly [number, number]) => { if (!soundsOn) return; try { noise(0, 1.3, "lowpass", 420, 0.3, true); for (const f of n) { tone(f, 0.1, 1.9, "sine", 0.09); tone(f * 2, 0.35, 1.6, "triangle", 0.03); } } catch {} },
  worldBell: (n: readonly [number, number]) => { if (!soundsOn) return; try { tone(n[0], 0, 1, "sine", 0.1); tone(n[1], 0.02, 1, "sine", 0.06); } catch {} },
  bell: () => { if (!soundsOn) return; try { tone(660, 0, 1.2, "sine", 0.09); tone(990, 0, 1.2, "sine", 0.06); } catch {} },
};
