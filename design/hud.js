// Same content in every direction; each page styles and places it.
window.buildHUD = (root, o = {}) => {
  const P = o.portrait || {};
  root.insertAdjacentHTML("beforeend", `
  <header class="hud">
    <div class="who">
      <div class="avatar"></div>
      <div>
        <div class="lvl">Level 7 · Journeyman</div>
        <div class="xpbar"><i style="width:64%"></i></div>
        <div class="xptext">1,280 / 2,000 XP</div>
      </div>
    </div>
    <div class="stats">
      <div class="stat streak"><b>🔥 12</b><span>day streak</span></div>
      <div class="stat map"><b>2 / 7</b><span>regions</span></div>
      <div class="stat mastery"><svg viewBox="0 0 36 36" class="ring"><circle cx="18" cy="18" r="15" class="track"/><circle cx="18" cy="18" r="15" class="fill" stroke-dasharray="72 100" pathLength="100"/></svg><div><b>72%</b><span>mastery</span></div></div>
      <div class="stat gems"><b>◆ 340</b><span>shards</span></div>
    </div>
  </header>
  <aside class="panel">
    <section class="card next">
      <div class="eyebrow">Next stop · Gradient Mountains</div>
      <h2>Rolling Downhill</h2>
      <p>How a model finds the bottom of a valley it can't see, one careful step at a time.</p>
      <div class="meta"><span>▶ 6 min</span><span>3 classmate questions</span><span>+120 XP</span></div>
      <button class="play">Continue the journey</button>
    </section>
    <section class="card review">
      <div class="eyebrow">Daily review</div>
      <div class="row"><b>6 cards</b> are fading from memory<span class="pill">+60 XP</span></div>
    </section>
    <section class="card partycard">
      <div class="eyebrow">Your party</div>
      <ul class="partylist"></ul>
    </section>
    <section class="card boss">
      <div class="eyebrow">Checkpoint</div>
      <div class="row"><b>The Ridge Warden</b> guards the pass to Neural Forest</div>
    </section>
  </aside>
  <div class="beat"><div class="speaker"></div><div><b>Old Quill</b><p>“The fog over the mountains is thinner than it looks, traveller. Every step downhill is a step toward an answer.”</p></div></div>
  `);
  const ul = root.querySelector(".partylist");
  for (const k of ["quill", "pip", "lyra", "brom", "kestrel", "barnaby"]) {
    const li = document.createElement("li");
    li.appendChild(NL.portrait(k, 40, P));
    li.insertAdjacentHTML("beforeend", `<div><b>${NL.cast[k].name}</b><span>${NL.cast[k].role}</span></div>`);
    ul.appendChild(li);
  }
  root.querySelector(".avatar").appendChild(NL.portrait("you", 44, P));
  root.querySelector(".speaker").appendChild(NL.portrait("quill", 58, P));
};
