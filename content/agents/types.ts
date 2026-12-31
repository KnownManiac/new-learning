/* Shapes for the Agent AI world. Content lives in this folder: world.ts (places, keepers, gates),
 * voices.ts (every fixed spoken line), cards.ts (revision cards), tools.ts (current tool picks). */
export interface GateSrc { q: string; rubric: string[]; hint1: string; hint2: string; answer: string }
export interface AgentLessonSrc { id: string; code: string; title: string; subtitle: string; gate: GateSrc; module: string }
export interface KeeperSrc { id: string; name: string; title: string }
export interface LocationSrc {
  id: string; section: number; name: string; topic: string; blurb: string; tint: string; pos: [number, number];
  built: boolean; keeper?: KeeperSrc; lessons: AgentLessonSrc[]; teaches?: string[];
}
export interface AgentCardSrc { id: string; lesson: string; front: string; back: string; options: [string, string, string, string]; answer: number }
/** Fixed spoken lines, pre-recorded to public/audio/agents/<who>/<key>-<n>.mp3 by tools/voices.mjs. */
export type LineBank = Record<string, string[]>;
export interface VoiceSrc { name: string; voice: string; lines: LineBank }
