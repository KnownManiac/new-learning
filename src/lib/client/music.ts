"use client";
/* Generative background music, made live with WebAudio (no audio files):
 * a slow warm pad, a soft bass drone, and a music-box melody wandering over a
 * pentatonic scale, all through a long synthetic reverb. Each mood changes the
 * key, tempo and colour. It never repeats exactly, and fades between moods. */

export type Mood = "home" | "quiz" | "boss" | "encounter" | "victory" | "coast" | "gates" | "off";

type MoodDef = { root: number; scale: number[]; bpm: number; pad: OscillatorType; bell: OscillatorType; density: number; drone: number; gain: number; bright: number };
const MOODS: Record<Exclude<Mood, "off">, MoodDef> = {
  // D major pentatonic, slow and warm: lanterns on a night road
  home: { root: 50, scale: [0, 2, 4, 7, 9], bpm: 54, pad: "sine", bell: "sine", density: 0.55, drone: 0.05, gain: 0.5, bright: 1800 },
  // lighter and a little quicker while thinking through questions
  quiz: { root: 55, scale: [0, 2, 4, 7, 9], bpm: 66, pad: "triangle", bell: "sine", density: 0.4, drone: 0.03, gain: 0.32, bright: 2200 },
  // low minor drone with sparse dark bells for a guardian
  boss: { root: 45, scale: [0, 3, 5, 7, 10], bpm: 48, pad: "sawtooth", bell: "triangle", density: 0.35, drone: 0.09, gain: 0.42, bright: 900 },
  // misty, uneasy: fog creatures on the path
  encounter: { root: 47, scale: [0, 2, 3, 7, 8], bpm: 52, pad: "triangle", bell: "sine", density: 0.45, drone: 0.06, gain: 0.4, bright: 1300 },
  // the sunset coast: open fifths, a slower tide, warmer bells
  coast: { root: 48, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 60, pad: "sine", bell: "triangle", density: 0.5, drone: 0.05, gain: 0.46, bright: 2100 },
  // the Crossing: slow, low and waiting, with bells far off
  gates: { root: 43, scale: [0, 2, 3, 7, 10], bpm: 46, pad: "sawtooth", bell: "sine", density: 0.3, drone: 0.1, gain: 0.44, bright: 1100 },
  victory: { root: 52, scale: [0, 2, 4, 7, 9, 11], bpm: 72, pad: "triangle", bell: "triangle", density: 0.75, drone: 0.04, gain: 0.5, bright: 2600 },
};

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

class Engine {
  ctx: AudioContext; master: GainNode; bus: GainNode; verb: ConvolverNode; filter: BiquadFilterNode;
  mood: Mood = "off"; timer: number | null = null; step = 0; padNodes: { o: OscillatorNode[]; g: GainNode } | null = null;
  drone: { o: OscillatorNode; g: GainNode } | null = null; last = 2;

  constructor() {
    this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    this.master = this.ctx.createGain(); this.master.gain.value = 0;
    this.filter = this.ctx.createBiquadFilter(); this.filter.type = "lowpass"; this.filter.frequency.value = 1800;
    this.bus = this.ctx.createGain(); this.bus.gain.value = 0.7;
    this.verb = this.ctx.createConvolver(); this.verb.buffer = this.impulse(4.5);
    const wet = this.ctx.createGain(); wet.gain.value = 0.55;
    this.bus.connect(this.filter);
    this.filter.connect(this.master);
    this.filter.connect(this.verb).connect(wet).connect(this.master);
    this.master.connect(this.ctx.destination);
  }

  impulse(sec: number) {
    const n = this.ctx.sampleRate * sec; const b = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    return b;
  }

  note(midi: number, at: number, dur: number, type: OscillatorType, gain: number) {
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(); const o2 = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.value = hz(midi);
    o2.type = "sine"; o2.frequency.value = hz(midi + 12) * 1.003; // a faint octave shimmer, like a music box tine
    const g2 = this.ctx.createGain(); g2.gain.value = 0.25;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2).connect(g); g.connect(this.bus);
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }

  setPad(def: MoodDef, chordRoot: number) {
    const t = this.ctx.currentTime;
    const old = this.padNodes;
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, 1.2); setTimeout(() => old.o.forEach((o) => o.stop()), 6000); }
    const g = this.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.045, t, 1.5);
    const notes = [chordRoot, chordRoot + def.scale[2], chordRoot + 7, chordRoot + 12 + def.scale[1]];
    const o = notes.map((m, i) => { const x = this.ctx.createOscillator(); x.type = def.pad; x.frequency.value = hz(m); x.detune.value = (i - 1.5) * 5; x.connect(g); x.start(); return x; });
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = def.pad === "sine" ? 3000 : 700;
    g.connect(lp).connect(this.bus);
    this.padNodes = { o, g };
  }

  setDrone(def: MoodDef) {
    const t = this.ctx.currentTime;
    if (this.drone) { const d = this.drone; d.g.gain.setTargetAtTime(0, t, 1); setTimeout(() => d.o.stop(), 5000); }
    const o = this.ctx.createOscillator(); o.type = "sine"; o.frequency.value = hz(def.root - 12);
    const g = this.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(def.drone, t, 2);
    o.connect(g).connect(this.bus); o.start();
    this.drone = { o, g };
  }

  play(mood: Mood) {
    if (mood === this.mood) return;
    this.mood = mood;
    const t = this.ctx.currentTime;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (mood === "off") { this.master.gain.setTargetAtTime(0, t, 0.6); return; }
    void this.ctx.resume();
    const def = MOODS[mood];
    this.master.gain.setTargetAtTime(def.gain, t, 1.2);
    this.filter.frequency.setTargetAtTime(def.bright, t, 1);
    this.setDrone(def);
    const chords = [0, 5, 3, 4].map((d) => def.root + (def.scale[d % def.scale.length] ?? 0));
    this.setPad(def, chords[0]);
    const beat = 60 / def.bpm; this.step = 0;
    this.timer = window.setInterval(() => {
      const s = this.step++;
      if (s % 16 === 0) this.setPad(def, chords[(s / 16) % chords.length] - (s % 32 === 16 ? 0 : 0));
      // a gentle random walk over the scale, two octaves up
      if (Math.random() < def.density * (s % 2 === 0 ? 1 : 0.45)) {
        this.last = Math.max(0, Math.min(def.scale.length * 2 - 1, this.last + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
        const deg = this.last % def.scale.length, oct = Math.floor(this.last / def.scale.length);
        this.note(def.root + 24 + 12 * oct + def.scale[deg], 0, beat * (2 + Math.random() * 3), def.bell, 0.05);
        if (Math.random() < 0.18) this.note(def.root + 12 + def.scale[(deg + 2) % def.scale.length], beat / 2, beat * 4, def.bell, 0.03);
      }
    }, beat * 1000 / 2);
  }

  duck(on: boolean) { this.bus.gain.setTargetAtTime(on ? 0.18 : 0.7, this.ctx.currentTime, 0.4); }
}

let engine: Engine | null = null;
let want: Mood = "off";
let enabled = true;
let unlocked = false;

function key() { return "nl_music"; }
export function musicEnabled() { if (typeof window === "undefined") return false; return localStorage.getItem(key()) !== "off"; }

function apply() {
  if (!unlocked || typeof window === "undefined") return;
  if (!engine) { try { engine = new Engine(); } catch { return; } }
  engine.play(enabled ? want : "off");
}

/** Browsers only allow audio after a tap; start on the first one. */
export function initMusic() {
  if (typeof window === "undefined") return;
  enabled = musicEnabled();
  const go = () => { unlocked = true; apply(); window.removeEventListener("pointerdown", go); window.removeEventListener("keydown", go); };
  window.addEventListener("pointerdown", go); window.addEventListener("keydown", go);
}
export function setMood(m: Mood) { want = m; apply(); }
export function setMusic(on: boolean) { enabled = on; localStorage.setItem(key(), on ? "on" : "off"); if (on) unlocked = true; apply(); }
export function duckMusic(on: boolean) { engine?.duck(on); }
