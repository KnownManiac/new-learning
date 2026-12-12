// Procedural world terrain, drawn once per theme. Coordinates: 1080 x 900.
window.drawWorld = (svg, T) => {
  const { el, rnd, reseed, regions, routePoints, toD } = NL;
  reseed(T.seed ?? 3);
  const defs = el("defs", {}, svg);
  defs.innerHTML = `
    <filter id="wash" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="38"/>
      <feGaussianBlur stdDeviation="${T.washBlur ?? 6}"/>
    </filter>
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${T.roughness ?? 2.5}"/></filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${T.grain ?? 0.07} 0"/></filter>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="${T.dropY ?? 5}" stdDeviation="${T.dropBlur ?? 2}" flood-color="${T.dropColor ?? '#000'}" flood-opacity="${T.dropOpacity ?? 0.25}"/></filter>
    <radialGradient id="vignette" cx="50%" cy="50%" r="75%"><stop offset="60%" stop-color="${T.vig ?? '#000'}" stop-opacity="0"/><stop offset="100%" stop-color="${T.vig ?? '#000'}" stop-opacity="${T.vigOpacity ?? 0.35}"/></radialGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sea[0]}"/><stop offset="1" stop-color="${T.sea[1]}"/></linearGradient>
  `;
  const ink = T.ink, sw = T.sw ?? 1.6;
  const L = (n) => el("g", { class: "layer-" + n, filter: T.layerFilter ?? "" }, svg);
  el("rect", { x: 0, y: 0, width: 1080, height: 900, fill: T.ground }, svg);

  // big colour washes per region
  const washes = L("washes");
  const W = (x, y, rx, ry, c, op = 1) => el("ellipse", { cx: x, cy: y, rx, ry, fill: c, opacity: op * (T.washOpacity ?? 0.55), filter: "url(#wash)" }, washes);
  W(150, 700, 260, 170, T.c.plains); W(380, 520, 210, 150, T.c.mountain); W(210, 300, 230, 180, T.c.forest);
  W(540, 200, 190, 140, T.c.citadel); W(880, 380, 200, 170, T.c.sand); W(910, 130, 190, 120, T.c.dark, 1.2);

  // sea and isles (bottom right)
  const sea = el("path", { d: "M520 900 C560 760 640 700 760 690 C880 680 1000 600 1080 560 L1080 900Z", fill: "url(#sea)", filter: T.seaFilter ?? "url(#rough)", opacity: T.seaOpacity ?? 0.95 }, svg);
  const waves = L("waves");
  for (let i = 0; i < 26; i++) {
    const x = 600 + rnd() * 460, y = 740 + rnd() * 150;
    el("path", { d: `M${x} ${y} q6 -5 12 0 q6 5 12 0`, fill: "none", stroke: T.wave, "stroke-width": sw * 0.9, "stroke-linecap": "round", opacity: 0.8 }, waves);
  }
  const isles = L("isles");
  for (const [x, y, r] of [[700, 610, 44], [800, 700, 30], [905, 640, 36], [640, 760, 22], [990, 760, 26]]) {
    el("path", { d: blob(x, y, r, r * 0.62), fill: T.c.isle, stroke: ink, "stroke-width": sw, filter: T.shapeFilter ?? "" }, isles);
    for (let k = 0; k < 3; k++) palm(isles, x - r * 0.4 + rnd() * r * 0.8, y - 4 + rnd() * 6, 0.8);
  }
  // diffusion mist: dots that thin out
  for (let i = 0; i < 70; i++) {
    const x = 640 + rnd() * 300, y = 560 + rnd() * 180;
    el("circle", { cx: x, cy: y, r: 1 + rnd() * 2.4, fill: T.mist, opacity: 0.35 + rnd() * 0.4 }, isles);
  }

  // vector plains: patchwork fields with arrow signposts
  const plains = L("plains");
  for (let i = 0; i < 16; i++) {
    const x = 30 + rnd() * 260, y = 620 + rnd() * 220, w = 40 + rnd() * 50, h = 22 + rnd() * 26, a = -14 + rnd() * 28;
    el("rect", { x: x, y: y, width: w, height: h, fill: T.fields[i % T.fields.length], stroke: ink, "stroke-width": sw * 0.7, opacity: 0.9, transform: `rotate(${a} ${x} ${y})`, filter: T.shapeFilter ?? "" }, plains);
    for (let k = 1; k < 4; k++) el("line", { x1: x + 4, y1: y + (h * k) / 4, x2: x + w - 4, y2: y + (h * k) / 4, stroke: ink, "stroke-width": 0.5, opacity: 0.35, transform: `rotate(${a} ${x} ${y})` }, plains);
  }
  for (const [x, y, a] of [[90, 760, -30], [240, 820, 20], [60, 650, 60]]) arrowSign(plains, x, y, a);

  // gradient mountains with hatching and contour lines
  const mtn = L("mountains");
  for (let r = 0; r < 4; r++) el("path", { d: blob(380, 560, 190 - r * 38, 80 - r * 15), fill: "none", stroke: T.contour, "stroke-width": sw * 0.7, "stroke-dasharray": "3 4", opacity: 0.6 }, mtn);
  const peaks = [];
  for (let i = 0; i < 11; i++) peaks.push([270 + rnd() * 230, 450 + rnd() * 110, 34 + rnd() * 34]);
  peaks.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => mountain(mtn, x, y, s));

  // neural forest: trees with glowing linked nodes
  const forest = L("forest");
  const trees = [];
  for (let i = 0; i < 60; i++) trees.push([60 + rnd() * 330, 190 + rnd() * 210]);
  trees.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => tree(forest, x, y, 0.75 + rnd() * 0.5));
  const nodes = trees.filter((_, i) => i % 6 === 0);
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 130) el("line", { x1: a[0], y1: a[1] - 18, x2: b[0], y2: b[1] - 18, stroke: T.neuron, "stroke-width": 1.2, opacity: 0.7, class: "synapse" }, forest);
  }));
  nodes.forEach(([x, y]) => el("circle", { cx: x, cy: y - 18, r: 3.6, fill: T.neuron, filter: "url(#glow)", class: "neuron" }, forest));

  // attention citadel: castle on a hill with beams of light
  const cit = L("citadel");
  for (let i = 0; i < 9; i++) {
    const a = (-150 + i * 15) * Math.PI / 180;
    el("path", { d: `M540 170 L${540 + Math.cos(a) * 240} ${170 + Math.sin(a) * 240 + 160} L${540 + Math.cos(a + 0.05) * 240} ${170 + Math.sin(a + 0.05) * 240 + 160}Z`, fill: T.beam, opacity: i % 3 === 1 ? 0.5 : 0.18, class: "beam" }, cit);
  }
  el("path", { d: blob(540, 245, 120, 44), fill: T.c.hill, stroke: ink, "stroke-width": sw, filter: T.shapeFilter ?? "" }, cit);
  castle(cit, 540, 230);

  // reward wastes: dunes, cacti, chests
  const wastes = L("wastes");
  for (let i = 0; i < 12; i++) {
    const x = 760 + rnd() * 240, y = 300 + rnd() * 180;
    el("path", { d: `M${x - 40} ${y} Q${x} ${y - 22} ${x + 40} ${y}`, fill: "none", stroke: T.dune, "stroke-width": sw * 1.1, "stroke-linecap": "round" }, wastes);
  }
  for (let i = 0; i < 7; i++) cactus(wastes, 770 + rnd() * 220, 320 + rnd() * 160);
  chest(wastes, 905, 430); chest(wastes, 800, 455, 0.8); chest(wastes, 960, 350, 0.7);

  // the black box in a storm
  const bb = L("blackbox");
  for (let i = 0; i < 9; i++) el("path", { d: blob(900 + (rnd() - 0.5) * 220, 130 + (rnd() - 0.5) * 90, 50 + rnd() * 40, 24 + rnd() * 16), fill: T.cloud, opacity: 0.85, stroke: T.cloudStroke ?? ink, "stroke-width": sw * 0.8, filter: T.shapeFilter ?? "" }, bb);
  cube(bb, 900, 128, 46);
  for (const [x, y] of [[820, 170], [985, 100]]) el("path", { d: `M${x} ${y} l-8 18 l9 0 l-8 18`, fill: "none", stroke: T.bolt, "stroke-width": 2.4, "stroke-linejoin": "round", filter: "url(#glow)" }, bb);

  // the route
  const pts = routePoints();
  const route = L("route");
  const cut = Math.floor(pts.length * 0.17);
  el("path", { d: toD(pts), fill: "none", stroke: T.pathFuture, "stroke-width": T.pathW ?? 4, "stroke-dasharray": T.pathDash ?? "2 10", "stroke-linecap": "round" }, route);
  el("path", { d: toD(pts.slice(0, cut + 1)), fill: "none", stroke: T.pathDone, "stroke-width": (T.pathW ?? 4) + 1, "stroke-linecap": "round", filter: T.pathGlow ? "url(#glow)" : "" }, route);
  // lesson stops between regions
  pts.forEach((p, i) => {
    if (i % 5 !== 0) return;
    const done = i <= cut;
    el("circle", { cx: p[0], cy: p[1], r: 5, fill: done ? T.pathDone : T.stopFill, stroke: T.stopStroke ?? ink, "stroke-width": 1.4 }, route);
  });
  // region markers + labels
  regions.forEach((r, i) => {
    const g = el("g", { class: "region" + (r.current ? " current" : ""), transform: `translate(${r.x} ${r.y})` }, svg);
    if (r.current) el("circle", { r: 26, fill: "none", stroke: T.pathDone, "stroke-width": 3, class: "pulse" }, g);
    el("circle", { r: 15, fill: r.done ? T.pathDone : r.current ? T.current : T.markerFill, stroke: T.markerStroke ?? ink, "stroke-width": 2.2, filter: "url(#drop)" }, g);
    el("text", { y: 5, "text-anchor": "middle", class: "num", fill: r.done || r.current ? T.markerNumOn : T.markerNum }, g).textContent = r.done ? "✓" : String(i + 1);
    const lab = el("g", { transform: `translate(0 ${r.id === "blackbox" ? -66 : 44})` }, g);
    el("text", { "text-anchor": "middle", class: "label" }, lab).textContent = r.name;
  });
  // the party walks near the current region
  NL.party(el("g", { class: "partylayer" }, svg), 300, 600, { ink: T.charInk ?? ink, sw: 1.4, gap: 20, scale: 0.85 });
  // boss marker at the end of region 2
  const boss = el("g", { transform: "translate(250 420)", class: "bossmark" }, svg);
  el("path", { d: "M-14 10 L0 -16 L14 10Z", fill: T.boss, stroke: ink, "stroke-width": 2 }, boss);
  el("text", { y: 6, "text-anchor": "middle", class: "num", fill: "#fff" }, boss).textContent = "!";
  if (T.overlay !== false) {
    el("rect", { x: 0, y: 0, width: 1080, height: 900, filter: "url(#paper)", opacity: 1 }, svg);
    el("rect", { x: 0, y: 0, width: 1080, height: 900, fill: "url(#vignette)" }, svg);
  }

  // ---- helpers ----
  function blob(cx, cy, rx, ry) {
    let d = "";
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, k = 0.86 + rnd() * 0.24;
      const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
      d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d + "Z";
  }
  function mountain(g, x, y, s) {
    const peak = [x + (rnd() - 0.5) * s * 0.3, y - s * 1.25];
    el("path", { d: `M${x - s} ${y} L${peak[0]} ${peak[1]} L${x + s} ${y}Z`, fill: T.c.rock, stroke: ink, "stroke-width": sw, "stroke-linejoin": "round", filter: T.shapeFilter ?? "" }, g);
    el("path", { d: `M${peak[0]} ${peak[1]} L${x + s} ${y} L${x + s * 0.2} ${y}Z`, fill: T.c.rockShade, opacity: 0.8 }, g);
    el("path", { d: `M${peak[0]} ${peak[1]} l${-s * 0.28} ${s * 0.36} l${s * 0.12} -${s * 0.06} l${s * 0.12} ${s * 0.08} l${s * 0.15} -${s * 0.1}Z`, fill: T.snow, stroke: ink, "stroke-width": sw * 0.6 }, g);
    if (T.hatch) for (let k = 1; k < 5; k++) el("line", { x1: peak[0] + (s * k) / 6, y1: peak[1] + (s * 1.25 * k) / 6, x2: peak[0] + (s * k) / 6 - 6, y2: y - 2, stroke: ink, "stroke-width": 0.6, opacity: 0.5 }, g);
  }
  function tree(g, x, y, s) {
    el("rect", { x: x - 1.5 * s, y: y - 6 * s, width: 3 * s, height: 7 * s, fill: T.trunk, stroke: ink, "stroke-width": sw * 0.6 }, g);
    if (T.treeShape === "round") el("circle", { cx: x, cy: y - 14 * s, r: 10 * s, fill: T.c.tree[Math.floor(rnd() * T.c.tree.length)], stroke: ink, "stroke-width": sw * 0.8, filter: T.shapeFilter ?? "" }, g);
    else el("path", { d: `M${x} ${y - 30 * s} L${x + 11 * s} ${y - 5 * s} L${x - 11 * s} ${y - 5 * s}Z`, fill: T.c.tree[Math.floor(rnd() * T.c.tree.length)], stroke: ink, "stroke-width": sw * 0.8, "stroke-linejoin": "round", filter: T.shapeFilter ?? "" }, g);
  }
  function palm(g, x, y, s) {
    el("path", { d: `M${x} ${y} q2 -10 0 -18`, fill: "none", stroke: T.trunk, "stroke-width": 2.2 * s }, g);
    for (const a of [-60, -20, 20, 60]) el("path", { d: `M${x} ${y - 18 * s} q${a / 5} -6 ${a / 3} 2`, fill: "none", stroke: T.c.tree[0], "stroke-width": 2.4 * s, "stroke-linecap": "round" }, g);
  }
  function arrowSign(g, x, y, a) {
    el("line", { x1: x, y1: y, x2: x, y2: y - 26, stroke: T.trunk, "stroke-width": 2.4 }, g);
    const t = el("g", { transform: `translate(${x} ${y - 26}) rotate(${a})` }, g);
    el("path", { d: "M-2 -5 L18 -5 L26 0 L18 5 L-2 5Z", fill: T.sign, stroke: ink, "stroke-width": 1.2 }, t);
  }
  function castle(g, x, y) {
    const C = (d, f = T.c.stone) => el("path", { d, fill: f, stroke: ink, "stroke-width": sw, "stroke-linejoin": "round", filter: T.shapeFilter ?? "" }, g);
    C(`M${x - 46} ${y} L${x - 46} ${y - 40} L${x + 46} ${y - 40} L${x + 46} ${y}Z`);
    for (const dx of [-46, 34]) { C(`M${x + dx} ${y} L${x + dx} ${y - 62} L${x + dx + 12} ${y - 62} L${x + dx + 12} ${y}Z`); C(`M${x + dx - 3} ${y - 62} L${x + dx + 6} ${y - 78} L${x + dx + 15} ${y - 62}Z`, T.roof); }
    C(`M${x - 13} ${y - 40} L${x - 13} ${y - 86} L${x + 13} ${y - 86} L${x + 13} ${y - 40}Z`);
    C(`M${x - 17} ${y - 86} L${x} ${y - 112} L${x + 17} ${y - 86}Z`, T.roof);
    el("circle", { cx: x, cy: y - 66, r: 7, fill: T.eye, stroke: ink, "stroke-width": 1.4, filter: "url(#glow)" }, g);
    el("circle", { cx: x, cy: y - 66, r: 2.6, fill: ink }, g);
    C(`M${x - 8} ${y} L${x - 8} ${y - 16} Q${x} ${y - 24} ${x + 8} ${y - 16} L${x + 8} ${y}Z`, T.door);
  }
  function cactus(g, x, y) {
    el("path", { d: `M${x} ${y} L${x} ${y - 22} M${x} ${y - 12} q-8 0 -8 -8 M${x} ${y - 16} q7 0 7 -7`, fill: "none", stroke: T.cactus, "stroke-width": 5, "stroke-linecap": "round" }, g);
  }
  function chest(g, x, y, s = 1) {
    const t = el("g", { transform: `translate(${x} ${y}) scale(${s})` }, g);
    el("rect", { x: -12, y: -10, width: 24, height: 14, rx: 2, fill: "#A86B32", stroke: ink, "stroke-width": 1.4 }, t);
    el("path", { d: "M-12 -10 Q0 -22 12 -10Z", fill: "#C98840", stroke: ink, "stroke-width": 1.4 }, t);
    el("rect", { x: -3, y: -12, width: 6, height: 7, fill: "#F2C14E", stroke: ink, "stroke-width": 1 }, t);
    el("circle", { cx: 0, cy: -20, r: 5, fill: "#FFE27A", opacity: 0.8, filter: "url(#glow)" }, t);
  }
  function cube(g, x, y, s) {
    el("path", { d: `M${x} ${y - s} L${x + s} ${y - s / 2} L${x} ${y} L${x - s} ${y - s / 2}Z`, fill: T.cube[0], stroke: T.cubeStroke, "stroke-width": 2 }, g);
    el("path", { d: `M${x - s} ${y - s / 2} L${x} ${y} L${x} ${y + s} L${x - s} ${y + s / 2}Z`, fill: T.cube[1], stroke: T.cubeStroke, "stroke-width": 2 }, g);
    el("path", { d: `M${x + s} ${y - s / 2} L${x} ${y} L${x} ${y + s} L${x + s} ${y + s / 2}Z`, fill: T.cube[2], stroke: T.cubeStroke, "stroke-width": 2 }, g);
    el("text", { x: x, y: y + s * 0.15, "text-anchor": "middle", fill: T.cubeMark, class: "cubemark" }, g).textContent = "?";
  }
};
