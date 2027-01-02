/* Every world shown at the entrance (the Crossing), in order. Add a world here and its gate appears.
 * Art: public/art/worlds/<id>-closed.webp and -open.webp (art/gen_worlds.sh, then art/cut_worlds.py).
 * Progress for each world comes from src/lib/worlds.ts. Design: design/worlds-entrance.md. */
export interface WorldSrc {
  id: string; name: string; line: string; tint: string;
  href: string | null; // null: a sealed gate, not built yet
  /** Where the two door leaves meet the frame in the 3:4 painting, in % (left, top, right, bottom). */
  door: [number, number, number, number]; arch: boolean;
  /** The two notes that swell as its doors open, and its bell, in Hz. */
  notes: [number, number]; bell: [number, number];
}
export const WORLDS: WorldSrc[] = [
  { id: "ml", name: "How AI Works", line: "Inside the machine, all the way to the Black Box.", tint: "#F2B95A", href: "/ml", door: [20, 20.5, 82.5, 87.2], arch: true, notes: [146.8, 220], bell: [660, 990] },
  { id: "agents", name: "The Errand Road", line: "Raise a helper. Send it up to keep the light.", tint: "#FF8A72", href: "/agents", door: [25, 16.5, 73.2, 81.7], arch: true, notes: [174.6, 261.6], bell: [880, 1320] },
  { id: "sealed", name: "Not built yet", line: "A new road is being laid.", tint: "#8A8598", href: null, door: [31, 28, 70.2, 85], arch: true, notes: [110, 165], bell: [440, 660] },
];
