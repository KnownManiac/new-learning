// Shared bits for the design-direction mockups: the world layout, the party
// of characters, and small SVG helpers. Each direction styles them its own way.
window.NL = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const reseed = (s) => (seed = s);

  const regions = [
    { id: "vector", name: "Vector Plains", x: 150, y: 690, done: true },
    { id: "gradient", name: "Gradient Mountains", x: 380, y: 520, current: true },
    { id: "neural", name: "Neural Forest", x: 210, y: 300 },
    { id: "attention", name: "Attention Citadel", x: 520, y: 190 },
    { id: "diffusion", name: "Diffusion Isles", x: 700, y: 600 },
    { id: "reward", name: "Reward Wastes", x: 860, y: 380 },
    { id: "blackbox", name: "The Black Box", x: 900, y: 140 },
  ];

  // a winding route through every region, as a smooth path
  function routePoints() {
    const pts = [];
    for (let i = 0; i < regions.length - 1; i++) {
      const a = regions[i], b = regions[i + 1];
      const mx = (a.x + b.x) / 2 + (i % 2 ? 70 : -70), my = (a.y + b.y) / 2 + (i % 2 ? -30 : 40);
      for (let t = 0; t < 1; t += 0.05) {
        const u = 1 - t;
        pts.push([u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y]);
      }
    }
    const L = regions[regions.length - 1];
    pts.push([L.x, L.y]);
    return pts;
  }
  const toD = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");

  // ---- characters: feet at (0,0), about 46 units tall ----
  const cast = {
    quill: { name: "Old Quill", role: "The Guide", robe: "#4B5BA6", trim: "#E9C46A", skin: "#F1C9A5", hair: "#EDEDED" },
    pip: { name: "Pip Thistle", role: "The Newcomer", robe: "#6FA35B", trim: "#D9734E", skin: "#F4D2B0", hair: "#8A5A2B" },
    lyra: { name: "Lyra Vane", role: "The Mathlete", robe: "#8C6BC8", trim: "#CFE3F2", skin: "#EAC7A8", hair: "#F3E6B5" },
    brom: { name: "Brom Ironhand", role: "The Builder", robe: "#B5643A", trim: "#7A7F87", skin: "#D9A47F", hair: "#C0612B" },
    kestrel: { name: "Kestrel", role: "The Skeptic", robe: "#3F6B5C", trim: "#2B3A35", skin: "#C99572", hair: "#2B2B2B" },
    you: { name: "You", role: "The Traveller", robe: "#2F6DB5", trim: "#E08A1E", skin: "#E3B48F", hair: "#3B2A20" },
    barnaby: { name: "Barnaby Gleam", role: "The Hype Merchant", robe: "#D6445C", trim: "#F2C14E", skin: "#F0C4A0", hair: "#5A3A22" },
  };

  function character(kind, o = {}) {
    const c = cast[kind];
    const ink = o.ink ?? "#1F2A44", sw = o.sw ?? 1.6, flat = o.flat ?? false;
    const g = el("g", { class: "char char-" + kind });
    const S = (tag, a) => el(tag, { stroke: ink, "stroke-width": sw, "stroke-linejoin": "round", "stroke-linecap": "round", ...a }, g);
    const shade = flat ? {} : {};
    el("ellipse", { cx: 0, cy: 0, rx: 11, ry: 3, fill: "rgba(0,0,0,0.18)" }, g); // shadow
    const tall = kind === "lyra" || kind === "quill" ? 1.08 : kind === "brom" || kind === "pip" ? 0.86 : 1;
    const w = kind === "brom" ? 13 : kind === "pip" ? 11 : 10;
    const top = -30 * tall;
    // legs
    S("path", { d: `M-4 -2 L-4 ${-8 * tall}`, fill: "none" });
    S("path", { d: `M4 -2 L4 ${-8 * tall}`, fill: "none" });
    // body / robe
    S("path", { d: `M${-w} ${-7 * tall} Q${-w - 1} ${top + 4} 0 ${top} Q${w + 1} ${top + 4} ${w} ${-7 * tall} Z`, fill: c.robe, ...shade });
    S("path", { d: `M${-w + 2} ${(-7 * tall + top) / 2} L${w - 2} ${(-7 * tall + top) / 2}`, stroke: c.trim, "stroke-width": sw * 1.6, fill: "none" });
    // head
    const hy = top - 7;
    S("circle", { cx: 0, cy: hy, r: 7.5, fill: c.skin });
    el("circle", { cx: -2.6, cy: hy - 0.5, r: 1.1, fill: ink }, g);
    el("circle", { cx: 2.6, cy: hy - 0.5, r: 1.1, fill: ink }, g);
    if (kind === "quill") {
      S("path", { d: `M-7 ${hy + 2} Q0 ${hy + 16} 7 ${hy + 2} Q0 ${hy + 6} -7 ${hy + 2}Z`, fill: c.hair });
      S("path", { d: `M-11 ${hy - 4} L11 ${hy - 4} L4 ${hy - 26} L-2 ${hy - 6}Z`, fill: c.robe });
      S("path", { d: `M8 ${hy - 6} q8 -10 4 -20`, fill: "none", stroke: c.trim, "stroke-width": sw * 1.4 });
      S("path", { d: `M15 -1 L15 ${hy - 10}`, fill: "none", stroke: "#7A4E2D", "stroke-width": sw * 1.8 });
      el("circle", { cx: 15, cy: hy - 12, r: 3, fill: "#9EE6FF", stroke: ink, "stroke-width": sw * 0.8 }, g);
    } else if (kind === "pip") {
      S("path", { d: `M-7 ${hy - 2} q2 -9 7 -8 q5 -1 7 8 q-3 -4 -7 -3 q-4 -1 -7 3z`, fill: c.hair });
      S("path", { d: `M-8 ${top + 2} L8 ${top + 2}`, stroke: c.trim, "stroke-width": sw * 3, fill: "none" });
      S("rect", { x: -16, y: top + 4, width: 7, height: 12, rx: 2, fill: "#A0703F" });
    } else if (kind === "lyra") {
      S("path", { d: `M-7 ${hy} q-3 14 -2 22 l4 -2 q-2 -10 0 -20z`, fill: c.hair });
      S("path", { d: `M7 ${hy} q3 14 2 22 l-4 -2 q2 -10 0 -20z`, fill: c.hair });
      S("path", { d: `M-7 ${hy - 3} Q0 ${hy - 12} 7 ${hy - 3}`, fill: c.hair });
      S("path", { d: `M-5 ${hy - 6} L0 ${hy - 9} L5 ${hy - 6}`, fill: "none", stroke: c.trim, "stroke-width": sw * 1.3 });
      S("rect", { x: 7, y: top + 8, width: 9, height: 11, rx: 1, fill: "#F4EBD0" });
    } else if (kind === "brom") {
      S("path", { d: `M-8 ${hy + 1} Q-9 ${hy + 16} 0 ${hy + 18} Q9 ${hy + 16} 8 ${hy + 1} Q0 ${hy + 6} -8 ${hy + 1}Z`, fill: c.hair });
      S("path", { d: `M-8 ${hy - 3} Q0 ${hy - 13} 8 ${hy - 3} Z`, fill: c.trim });
      S("path", { d: `M14 -2 L14 ${top + 4}`, fill: "none", stroke: "#6B4A2E", "stroke-width": sw * 2 });
      S("rect", { x: 9, y: top - 1, width: 10, height: 6, rx: 1, fill: c.trim });
    } else if (kind === "kestrel") {
      S("path", { d: `M-10 ${hy + 4} Q-10 ${hy - 13} 0 ${hy - 12} Q10 ${hy - 13} 10 ${hy + 4} Q6 ${hy - 4} 0 ${hy - 5} Q-6 ${hy - 4} -10 ${hy + 4}Z`, fill: c.robe });
      S("path", { d: `M-15 ${top - 2} Q-22 ${top + 12} -15 ${top + 26}`, fill: "none", stroke: "#6B4A2E", "stroke-width": sw * 1.5 });
      S("path", { d: `M-15 ${top - 2} L-15 ${top + 26}`, fill: "none", "stroke-width": sw * 0.6 });
    } else if (kind === "you") {
      S("path", { d: `M-7 ${hy - 1} q1 -9 7 -9 q6 0 7 9 q-3 -5 -7 -5 q-4 0 -7 5z`, fill: c.hair });
      S("path", { d: `M-${w} ${top + 3} q-6 8 -4 18 l5 -2z`, fill: c.trim });
      S("rect", { x: 9, y: top + 2, width: 8, height: 13, rx: 3, fill: "#8A5A2B" });
    } else if (kind === "barnaby") {
      S("rect", { x: -7, y: hy - 19, width: 14, height: 12, fill: "#2A2433" });
      S("path", { d: `M-11 ${hy - 7} L11 ${hy - 7}`, "stroke-width": sw * 2, fill: "none" });
      S("path", { d: `M-7 ${hy - 10} L7 ${hy - 10}`, stroke: c.trim, "stroke-width": sw * 1.5, fill: "none" });
      S("path", { d: `M-4 ${hy + 3} q4 3 8 0`, fill: "none" });
      S("path", { d: `M12 ${top + 10} l0 -5 l4 0 l0 5 q4 3 0 9 l-4 0 q-4 -6 0 -9z`, fill: "#7CF2C8" });
    }
    return g;
  }

  function party(parent, x, y, o = {}) {
    const order = o.order ?? ["quill", "you", "pip", "lyra", "brom", "kestrel", "barnaby"];
    const g = el("g", { transform: `translate(${x} ${y})`, class: "party" }, parent);
    order.forEach((k, i) => {
      const cg = character(k, o);
      const dx = (i - (order.length - 1) / 2) * (o.gap ?? 24), dy = (i % 2) * 6;
      cg.setAttribute("transform", `translate(${dx} ${dy}) scale(${o.scale ?? 1})`);
      cg.style.animationDelay = `${i * 0.13}s`;
      g.appendChild(cg);
    });
    return g;
  }

  function portrait(kind, size = 56, o = {}) {
    const svg = el("svg", { viewBox: "-26 -64 52 66", width: size, height: size });
    svg.appendChild(character(kind, o));
    return svg;
  }

  return { el, rnd, reseed, regions, routePoints, toD, character, party, portrait, cast };
})();
