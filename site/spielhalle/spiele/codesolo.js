/* Code solo: Code knacken allein. Der Computer denkt sich 4 Farben aus (6 Farben moeglich, Wiederholungen erlaubt).
   Du hast 10 Versuche. Schwarz = Farbe und Platz stimmen, Weiss = Farbe stimmt, Platz falsch.
   Ergebnis = (11 - Versuche) * 10, also 100 beim ersten Versuch bis 10 beim zehnten. Nicht geknackt = kein Ergebnis. */
ARCADE.register({
  id: "codesolo", name: "Code solo", icon: "🔓", color: "linear-gradient(145deg,#3ecf8e,#4f8cff)", fmt: v => v + " P.",
  desc: "Knacke den Farbcode allein in 10 Versuchen.",
  help() {
    const C = ["#e5484d", "#f5a524", "#f2d33c", "#3ecf8e", "#4f8cff", "#a35cf0"];
    const d = c => `<i class="cd-dot" style="background:${C[c]}"></i>`, row = h => `<div class="hx-row">${h}</div>`;
    const pegs = (b, w) => `<span class="cd-pegs">${"<b class=bk>●</b>".repeat(b)}${"<b class=wh>●</b>".repeat(w)}</span>`;
    return `<h2>🔓 So geht Code solo</h2>
      <p><b>Ziel:</b> Knacke den geheimen Farbcode des Computers: <b>4 Felder</b>, <b>6 mögliche Farben</b>. Eine Farbe kann auch mehrmals vorkommen. Du hast <b>10 Versuche</b>.</p>
      <h3>So rätst du</h3>
      <p>Tippe 4 Farben an und drücke <b>Raten</b>. Dann siehst du Punkte neben deinem Versuch:</p>
      ${row(d(0) + d(4) + d(3) + d(5) + `<span class="hx-ar">➜</span>` + pegs(1, 2))}
      <ul><li><b class="bk">●</b> <b>Schwarz</b> = Farbe und Platz stimmen.</li>
      <li><b class="wh">●</b> <b>Weiß</b> = die Farbe gibt es im Code, sie steht aber an einem anderen Platz.</li>
      <li>Kein Punkt = diese Farbe gibt es nicht im Code.</li></ul>
      <p><b>4 schwarze Punkte</b> = geknackt! 🎉</p>
      <h3>Punkte ⭐</h3>
      <ul><li>Je weniger Versuche, desto mehr: <b>1. Versuch 100</b>, <b>2. Versuch 90</b> … <b>10. Versuch 10</b>. Als Spielpunkte gibt es ein Zehntel (1 bis 10 ⭐).</li>
      <li>Schaffst du es nicht, gibt es nichts. Der Code wird dir dann gezeigt.</li></ul>
      <p class="hx-tip">Tipp: Rate zuerst zwei Farben je zweimal (z. B. rot rot gelb gelb) und merke dir, was jeder Punkt aussagt.</p>`;
  },
  start(root, api) {
    const COL = ["#e5484d", "#f5a524", "#f2d33c", "#3ecf8e", "#4f8cff", "#a35cf0"], N = 4, MAX = 10;
    const dot = c => `<i class="cd-dot" style="background:${COL[c]}"></i>`;
    let code, tries, cur, done = false;
    // Auswertung: schwarz = Farbe und Platz richtig, weiss = Farbe richtig, Platz falsch
    const score = (g, c) => {
      let b = 0; const gl = [], cl = [];
      for (let i = 0; i < N; i++) { if (g[i] === c[i]) b++; else { gl.push(g[i]); cl.push(c[i]); } }
      let w = 0; for (const x of gl) { const k = cl.indexOf(x); if (k >= 0) { w++; cl.splice(k, 1); } }
      return { b, w };
    };
    const pegs = (b, w) => `<span class="cd-pegs">${"<b class=bk>●</b>".repeat(b)}${"<b class=wh>●</b>".repeat(w)}</span>`;
    function neu() { code = Array.from({ length: N }, () => Math.random() * 6 | 0); tries = []; cur = []; done = false; draw(); }
    function draw() {
      const left = MAX - tries.length;
      root.innerHTML = `<div class="card cd"><div class="hud"><span>🔓 Versuch <b>${Math.min(MAX, tries.length + 1)}/${MAX}</b></span><span>Möglich: <b>${Math.max(0, (MAX - tries.length)) * 10}</b> P.</span></div>
        <div>${tries.map(t => `<div class="cd-row">${t.g.map(dot).join("")}${pegs(t.b, t.w)}</div>`).join("")}</div>
        <div class="cd-row cd-cur">${[0, 1, 2, 3].map(i => cur[i] != null ? `<button class="cd-slot" data-s="${i}">${dot(cur[i])}</button>` : `<button class="cd-slot e" data-s="${i}"></button>`).join("")}</div>
        <div class="cd-pal">${COL.map((c, i) => `<button data-c="${i}" aria-label="Farbe ${i + 1}" style="background:${c}"></button>`).join("")}</div>
        <div class="btns"><button class="btn" id="cs-go" ${[0, 1, 2, 3].every(k => cur[k] != null) ? "" : "disabled"}>Raten</button></div>
        <div class="sub" style="margin-top:6px"><b class="bk">●</b> Farbe &amp; Platz richtig · <b class="wh">●</b> Farbe richtig, Platz falsch</div></div>`;
      root.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const i = [0, 1, 2, 3].find(k => cur[k] == null); if (i != null) { cur[i] = +b.dataset.c; draw(); } });
      root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { delete cur[+b.dataset.s]; draw(); });
      root.querySelector("#cs-go").onclick = guess;
    }
    function guess() {
      if (done || [0, 1, 2, 3].some(k => cur[k] == null)) return;
      const g = [0, 1, 2, 3].map(k => cur[k]), r = score(g, code); tries.push({ g, b: r.b, w: r.w }); cur = [];
      if (r.b === N) { done = true; const sc = (11 - tries.length) * 10; return api.finish(sc, `Geknackt in ${tries.length} ${tries.length === 1 ? "Versuch" : "Versuchen"}! 🎉 (${sc} P.)`); }
      if (tries.length >= MAX) { done = true; return api.finish(0, "Nicht geknackt. Der Code war: " + code.map(c => ["🟥", "🟧", "🟨", "🟩", "🟦", "🟪"][c]).join(" ")); }
      draw();
    }
    neu();
    return () => { done = true; };
  }
});
