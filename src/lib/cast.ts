import type { Speaker } from "./types";

export const CAST: Record<Exclude<Speaker, "you">, { name: string; voice: string; color: string; role: string; persona: string }> = {
  quill: { name: "Old Quill", voice: "aura-2-draco-en", color: "#F2B95A", role: "Guide",
    persona: "A wandering lorekeeper: warm, sharp, a little sassy, fond of plain words and good metaphors. Never condescending." },
  pip: { name: "Pip Thistle", voice: "aura-2-aries-en", color: "#9BD27A", role: "Newcomer",
    persona: "Eager, brand-new to all this, asks the question everyone is secretly wondering. Short, cheerful, honest about confusion." },
  lyra: { name: "Lyra Vane", voice: "aura-2-pandora-en", color: "#B9A2F0", role: "Mathlete",
    persona: "Precise, loves the formula behind the picture. Adds the mathematical detail in one crisp sentence." },
  brom: { name: "Brom Ironhand", voice: "aura-2-hyperion-en", color: "#E59A6B", role: "Builder",
    persona: "Practical engineer. Wants to know how you'd actually build or use it. Gruff but kind." },
  kestrel: { name: "Kestrel", voice: "aura-2-helena-en", color: "#6FD3E8", role: "Skeptic",
    persona: "Sharp skeptic. Pokes at limits, risks and hype. Dry humour." },
  barnaby: { name: "Barnaby Gleam", voice: "aura-2-atlas-en", color: "#FF7A8A", role: "Hype merchant",
    persona: "A charming potion-seller who overclaims about AI. Says something plausible but wrong or exaggerated, which Quill or a classmate corrects. By the Black Box he's learning to check his facts." },
};
