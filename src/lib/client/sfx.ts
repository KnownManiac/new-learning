"use client";
/* Small synthesized sound effects (no audio files): soft chimes and plucks
 * that fit the calm night theme. Respect the sfx setting via setSfx(). */
let ctx: AudioContext | null = null;
let enabled = true;
export function setSfx(on: boolean) { enabled = on; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", gain = 0.08) {
  const a = ac(); const t = a.currentTime + at;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}

const SOUNDS = {
  tap: () => tone(880, 0, 0.08, "triangle", 0.03),
  correct: () => { tone(660, 0, 0.25); tone(990, 0.09, 0.35); },
  wrong: () => { tone(220, 0, 0.22, "triangle", 0.06); tone(196, 0.1, 0.3, "triangle", 0.05); },
  xp: () => { tone(1320, 0, 0.12, "sine", 0.04); tone(1760, 0.06, 0.18, "sine", 0.035); },
  levelUp: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.5, "sine", 0.07)); },
  badge: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.6, "triangle", 0.05)); },
  hand: () => { tone(740, 0, 0.12, "sine", 0.04); tone(1110, 0.08, 0.16, "sine", 0.035); },
  open: () => { tone(392, 0, 0.18, "sine", 0.04); tone(587, 0.06, 0.25, "sine", 0.035); },
  flip: () => tone(520, 0, 0.09, "triangle", 0.035),
  boss: () => { tone(110, 0, 0.9, "sawtooth", 0.035); tone(164.8, 0.15, 0.8, "triangle", 0.04); },
  victory: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.7, "triangle", 0.06)); },
} as const;

export function sfx(name: keyof typeof SOUNDS) {
  if (!enabled || typeof window === "undefined") return;
  try { SOUNDS[name](); } catch {}
}
