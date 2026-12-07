/* Reverse (Othello) fuer 2 Spieler an einem Handy: Schwarz und Weiss legen abwechselnd Steine.
   Ein Stein muss mindestens einen Stein des Gegners einklemmen (waagerecht, senkrecht oder schraeg), die dann umgedreht werden.
   Wer nicht legen kann, setzt aus. Ist das Brett voll oder kann keiner mehr legen, gewinnt, wer mehr Steine hat.
   Keine Wertung und keine Spielpunkte: das Handy weiss nicht, wer von beiden spielt. */
ARCADE.register({
  id: "reverse", name: "Reverse", icon: "⚫", color: "linear-gradient(145deg,#2a3a5c,#3ecf8e)", noscore: true,
  desc: "Zu zweit an einem Handy: Schwarz gegen Weiß.",
  help() {
    return `<h2>⚫⚪ So geht Reverse</h2>
      <p><b>Zu zweit an einem Handy.</b> Einer spielt Schwarz, der andere Weiß. Schwarz fängt an, danach seid ihr abwechselnd dran.</p>
      <h3>So legst du</h3>
      <ul><li>Tippe auf ein Feld mit einem <b>Punkt</b>. Dort darfst du legen.</li>
      <li>Dein Stein muss mindestens einen Stein des Gegners <b>einklemmen</b>: auf einer geraden oder schrägen Linie liegt dein Stein, dazwischen nur Steine des Gegners und am Ende wieder ein Stein von dir.</li>
      <li>Alle eingeklemmten Steine <b>drehen sich um</b> und gehören dir.</li>
      <li>Kannst du nicht legen, setzt du aus und der andere ist nochmal dran.</li></ul>
      <h3>Ende</h3>
      <p>Das Spiel endet, wenn das Brett voll ist oder keiner mehr legen kann. <b>Wer mehr Steine hat, gewinnt.</b></p>
      <p class="hx-tip">Tipp: Die vier Ecken sind sehr stark, denn sie können nie wieder umgedreht werden.</p>`;
  },
  start(root) {
    const N = 8, DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    let b, turn, over, last, msg;
    const inb = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
    // Welche Steine wuerden umgedreht, wenn "p" auf (r,c) legt?
    const flips = (bd, r, c, p) => {
      if (bd[r][c]) return [];
      const out = [];
      for (const [dr, dc] of DIRS) {
        const line = []; let rr = r + dr, cc = c + dc;
        while (inb(rr, cc) && bd[rr][cc] === -p) { line.push([rr, cc]); rr += dr; cc += dc; }
        if (line.length && inb(rr, cc) && bd[rr][cc] === p) out.push(...line);
      }
      return out;
    };
    const moves = (bd, p) => { const m = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!bd[r][c] && flips(bd, r, c, p).length) m.push([r, c]); return m; };
    const count = p => b.flat().filter(x => x === p).length;
    function neu() {
      b = Array.from({ length: N }, () => Array(N).fill(0));
      b[3][3] = -1; b[4][4] = -1; b[3][4] = 1; b[4][3] = 1; // 1 = Schwarz, -1 = Weiss
      turn = 1; over = false; last = null; msg = ""; draw();
    }
    const nm = p => (p === 1 ? "⚫ Schwarz" : "⚪ Weiß");
    function draw() {
      const mv = over ? [] : moves(b, turn), ok = new Set(mv.map(m => m[0] + "," + m[1]));
      const bl = count(1), wh = count(-1);
      root.innerHTML = `<div class="card rv"><div class="hud"><span class="${turn === 1 && !over ? "on" : ""}">⚫ Schwarz <b>${bl}</b></span><span class="${turn === -1 && !over ? "on" : ""}">⚪ Weiß <b>${wh}</b></span></div>
        <div class="sub rvm">${over ? (bl === wh ? "🤝 Unentschieden" : "🏆 " + (bl > wh ? "Schwarz" : "Weiß") + " gewinnt!") + ` (${bl} : ${wh})` : msg || nm(turn) + " ist dran"}</div>
        <div class="rvb">${b.map((row, r) => row.map((v, c) => `<button class="rvc${last && last[0] === r && last[1] === c ? " lst" : ""}" data-r="${r}" data-c="${c}" aria-label="Feld ${r + 1}/${c + 1}">${v ? `<i class="rvs ${v === 1 ? "k" : "w"}"></i>` : ok.has(r + "," + c) ? `<i class="rvh"></i>` : ""}</button>`).join("")).join("")}</div>
        <div class="btns"><button class="btn ghost" id="rv-new">${over ? "Nochmal" : "Neu starten"}</button></div></div>`;
      root.querySelectorAll(".rvc").forEach(x => x.onclick = () => play(+x.dataset.r, +x.dataset.c));
      root.querySelector("#rv-new").onclick = neu;
    }
    function play(r, c) {
      if (over) return; const f = flips(b, r, c, turn);
      if (!f.length) { msg = "Dort geht es nicht – tippe auf einen Punkt."; return draw(); }
      b[r][c] = turn; f.forEach(([y, x]) => (b[y][x] = turn)); last = [r, c]; msg = "";
      const next = -turn;
      if (moves(b, next).length) turn = next;
      else if (moves(b, turn).length) msg = `${nm(next)} muss aussetzen – ${nm(turn)} ist nochmal dran.`;
      else over = true;
      draw();
    }
    neu();
    return () => { over = true; };
  }
});
