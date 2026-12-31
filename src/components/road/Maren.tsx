"use client";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { chirp, pick, speakClip } from "@/lib/client/roadVoice";
import { RoadCreature } from "./Creature";

type Say = (trigger: string, note?: string) => Promise<void>;
const Ctx = createContext<{ say: Say; quiet: () => void; speaking: boolean }>({ say: async () => {}, quiet: () => {}, speaking: false });
export const useMaren = () => useContext(Ctx);

/** Maren, the lamplight tern who tells you where you are and what comes next. She flies in, speaks a recorded
 * line, and shows the live number beside it (numbers are never in the recording). */
export function MarenProvider({ children, className = "bottom-[calc(76px+var(--safe-b))] left-3 md:bottom-6 md:left-6" }: { children: React.ReactNode; className?: string }) {
  const [line, setLine] = useState<{ text: string; note?: string; id: number } | null>(null); const n = useRef(0);
  const quiet = useCallback(() => { n.current++; setLine(null); }, []);
  const say = useCallback<Say>(async (trigger, note) => {
    const l = pick("maren", trigger); if (!l) return; const id = ++n.current;
    setLine({ text: l.text, note, id }); chirp("maren"); await new Promise((r) => setTimeout(r, 420)); if (n.current !== id) return;
    await speakClip("maren", l.url, l.text); await new Promise((r) => setTimeout(r, 900));
    if (n.current === id) setLine(null);
  }, []);
  const v = useMemo(() => ({ say, quiet, speaking: !!line }), [say, quiet, line]);
  return (
    <Ctx.Provider value={v}>
      {children}
      <div className={`pointer-events-none fixed z-[55] ${className}`} aria-live="polite">
        <AnimatePresence>
          {line && (
            <motion.div key="maren" initial={{ opacity: 0, x: -90, y: -70, rotate: -14 }} animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }} exit={{ opacity: 0, x: 60, y: -90 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="flex items-end gap-1">
              <RoadCreature who="maren" size={92} wander={false} enter={false} className="-mr-2 shrink-0 drop-shadow-[0_0_22px_#FFC766aa]" />
              <div className="mb-5 max-w-[250px] rounded-2xl rounded-bl-sm border border-[#FFD68A]/50 bg-[#2A1430]/95 px-3.5 py-2.5 shadow-[0_10px_40px_#000a] md:max-w-[320px]">
                <p className="font-[family-name:var(--font-label)] text-[11px] font-bold text-[#FFD68A]">Maren</p>
                <p className="hand text-[16px] leading-snug text-[#FFF3DC]">{line.text}</p>
                {line.note && <p className="mt-1 font-[family-name:var(--font-label)] text-[12px] font-bold text-[#6FE3D0]">{line.note}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
