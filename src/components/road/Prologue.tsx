"use client";
/* eslint-disable @next/next/no-img-element */
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PROLOGUE } from "../../../content/agents/world";
import { fx, speakClip, stopSpeaking } from "@/lib/client/roadVoice";

/** The first evening: Quill hands you an unlit lantern in the harbour. Tap to begin (sound needs one tap), then it plays itself. */
export function Prologue({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(-1); const alive = useRef(true); const skip = useRef<(() => void) | null>(null);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  async function play() {
    fx.spark();
    for (let k = 0; k < PROLOGUE.length; k++) { if (!alive.current) return; setI(k); await Promise.race([speakClip(null, `/audio/agents/prologue/${k + 1}.mp3`, PROLOGUE[k].text), new Promise<void>((r) => { skip.current = () => { stopSpeaking(); r(); }; })]); await new Promise((r) => setTimeout(r, 260)); }
    if (alive.current) onDone();
  }
  const l = PROLOGUE[i];
  return (
    <div className="fixed inset-0 z-[70] overflow-hidden bg-[#1C0F26]" onClick={() => (i >= 0 ? skip.current?.() : undefined)}>
      <motion.img src="/art/agents/map.webp" alt="" className="absolute left-1/2 top-0 h-[260vh] max-w-none -translate-x-1/2" style={{ transformOrigin: "50% 100%" }} initial={{ y: "-61.5%", scale: 1.05 }} animate={{ y: i < 6 ? "-61.5%" : "0%", scale: i < 6 ? 1.25 : 1.02 }} transition={{ duration: i < 6 ? 16 : 6, ease: "easeInOut" }} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#1C0F2688,transparent_30%,#1C0F26f2_78%)]" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[620px] px-5 pb-[calc(28px+var(--safe-b))]">
        {i < 0 ? (
          <div className="text-center"><h1 className="font-[family-name:var(--font-display)] text-[40px] font-semibold leading-tight">The Errand Road</h1><p className="mx-auto mt-2 max-w-[420px] text-[16px] leading-relaxed text-[#FFE3C4]">Learn to raise an AI agent you can trust, one lantern at a time.</p><button onClick={(e) => { e.stopPropagation(); void play(); }} className="btn-cta mt-6 h-[52px] w-full text-[17px]">Begin</button></div>
        ) : l && (
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className={`flex items-end gap-3 ${l.who === "pip" ? "flex-row-reverse" : ""}`}>
            <img src={`/art/cast/${l.who}-face.webp`} alt="" className="h-20 w-20 shrink-0 rounded-full border-2 border-[#FFC766] bg-[#2A1430] object-cover" />
            <div className="flex-1 rounded-2xl bg-[#FFF6E6] px-4 py-3 text-[#2A1430]"><p className="font-[family-name:var(--font-label)] text-[12px] font-bold text-[#A04A5A]">{l.who === "pip" ? "Pip" : "Old Quill"}</p><p className="hand text-[20px] leading-snug">{l.text}</p></div>
          </motion.div>
        )}
        {i >= 0 && <button onClick={(e) => { e.stopPropagation(); alive.current = false; stopSpeaking(); onDone(); }} className="mx-auto mt-4 block min-h-11 px-4 text-[14px] text-[#FFD9C4]">Skip</button>}
      </div>
    </div>
  );
}
