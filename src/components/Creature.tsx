"use client";
import { motion } from "motion/react";
import { useState } from "react";

export const REGION_COLOR: Record<string, string> = {
  vector: "#6FD3E8", gradient: "#B9C4D9", neural: "#9BD27A", attention: "#B9A2F0", diffusion: "#7FB6FF", reward: "#E59A6B", blackbox: "#FF7A8A",
};
export const CREATURE_NAME: Record<string, string> = { wisp: "Wisp", thornback: "Thornback", hollow: "Hollow", stag: "Lantern Stag", fogmoth: "Fogmoth", shade: "Shade" };

/** A memory creature: one painted portrait per kind, tinted toward the colour of the region it lives in. */
export function Creature({ kind, region, size, glow = 1, breathe = false, round = false }: { kind: string; region: string; size: number; glow?: number; breathe?: boolean; round?: boolean }) {
  const col = REGION_COLOR[region] ?? "#6FD3E8";
  const [ok, setOk] = useState(true);
  const radius = round ? "9999px" : `${Math.round(size / 10)}px`;
  return (
    <motion.div className="relative overflow-hidden" style={{ width: size, height: size, borderRadius: radius, boxShadow: `0 0 ${40 * glow}px ${col}${glow > 1 ? "88" : "55"}`, border: round ? `2px solid ${col}` : undefined, background: "#0B1426" }}
      animate={breathe ? { scale: [1, 1.02, 1] } : undefined} transition={breathe ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : undefined}>
      {ok ? (
        <img src={`/art/creatures/${kind}${size <= 96 ? "-face" : ""}.webp`} alt={CREATURE_NAME[kind] ?? kind} onError={() => setOk(false)} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 55%, ${col}88 0, ${col}22 45%, transparent 70%)`, filter: "blur(2px)" }}>
          <span className="absolute left-[38%] top-[45%] h-[7%] w-[7%] rounded-full bg-[#FFC766] shadow-[0_0_10px_#FFC766]" />
          <span className="absolute left-[55%] top-[45%] h-[7%] w-[7%] rounded-full bg-[#FFC766] shadow-[0_0_10px_#FFC766]" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0" style={{ background: col, mixBlendMode: "color", opacity: 0.3 }} />
    </motion.div>
  );
}
