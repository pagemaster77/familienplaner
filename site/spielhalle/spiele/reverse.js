/* Reverse (Othello): zu zweit an einem Handy oder gegen das Handy (3 Stufen, Computergegner aus dem Spiele-Test uebernommen).
   Zu zweit an einem Handy: Schwarz und Weiss legen abwechselnd Steine.
   Ein Stein muss mindestens einen Stein des Gegners einklemmen (waagerecht, senkrecht oder schraeg), die dann umgedreht werden.
   Wer nicht legen kann, setzt aus. Ist das Brett voll oder kann keiner mehr legen, gewinnt, wer mehr Steine hat.
   Wertung nur gegen das Handy: Bei einem Sieg zaehlen die eigenen Steine (33..64) als Ergebnis und Spielpunkte.
   Zu zweit an einem Handy gibt es keine Wertung, das Handy weiss nicht, wer von beiden spielt. */
ARCADE.register({
  id: "reverse", name: "Reverse", icon: "⚫", color: "linear-gradient(145deg,#2a3a5c,#3ecf8e)", fmt: v => v + " Steine",
  desc: "Zu zweit an einem Handy oder gegen das Handy.",
  help() {
    return `<h2>⚫⚪ So geht Reverse</h2>
      <p>Du kannst <b>zu zweit an einem Handy</b> spielen (einer Schwarz, einer Weiß) oder <b>gegen das Handy</b> in drei Stufen (Leicht, Mittel, Schwer). Dann bist du Schwarz und fängst an. Danach seid ihr abwechselnd dran.</p>
      <h3>So legst du</h3>
      <ul><li>Tippe auf ein Feld mit einem <b>Punkt</b>. Dort darfst du legen.</li>
      <li>Dein Stein muss mindestens einen Stein des Gegners <b>einklemmen</b>: auf einer geraden oder schrägen Linie liegt dein Stein, dazwischen nur Steine des Gegners und am Ende wieder ein Stein von dir.</li>
      <li>Alle eingeklemmten Steine <b>drehen sich um</b> und gehören dir.</li>
      <li>Kannst du nicht legen, setzt du aus und der andere ist nochmal dran.</li></ul>
      <h3>Ende</h3>
      <p>Das Spiel endet, wenn das Brett voll ist oder keiner mehr legen kann. <b>Wer mehr Steine hat, gewinnt.</b></p>
      <h3>Punkte ⭐</h3>
      <p>Nur <b>gegen das Handy</b>: Gewinnst du, zählen deine Steine als Ergebnis (33 bis 64) und als Spielpunkte. Zu zweit an einem Handy gibt es keine Punkte.</p>
      <p class="hx-tip">Tipp: Die vier Ecken sind sehr stark, denn sie können nie wieder umgedreht werden.</p>`;
  },
  start(root, api) {
    const N = 8, DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    let b, turn, over, last, msg, mode = "p2", depth = 3, timer = 0, fin = false, dead = false;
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

    // ---- Computergegner (Weiss), Bewertung mit Eckenwerten und Beweglichkeit ----
    const WR = [[100, -20, 10, 5], [-20, -50, -2, -2], [10, -2, -1, -1], [5, -2, -1, -1]], WT = [];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) WT.push(WR[r < 4 ? r : 7 - r][k < 4 ? k : 7 - k]);
    const flat = () => b.flat().map(v => (v === 1 ? 1 : v === -1 ? 2 : 0)); // 1 = Mensch (Schwarz), 2 = Handy (Weiss)
    function fAt(bd, i, p) { if (bd[i]) return []; const r = i >> 3, k = i & 7, out = []; for (const [dr, dk] of DIRS) { let y = r + dr, x = k + dk; const tmp = []; while (y >= 0 && y < 8 && x >= 0 && x < 8 && bd[y * 8 + x] === 3 - p) { tmp.push(y * 8 + x); y += dr; x += dk; } if (tmp.length && y >= 0 && y < 8 && x >= 0 && x < 8 && bd[y * 8 + x] === p) out.push(...tmp); } return out; }
    function leg(bd, p) { const m = []; for (let i = 0; i < 64; i++) { const f = fAt(bd, i, p); if (f.length) m.push([i, f]); } return m; }
    function ev(bd) { let s = 0; for (let i = 0; i < 64; i++) { if (bd[i] === 2) s += WT[i]; else if (bd[i] === 1) s -= WT[i]; } return s + 6 * (leg(bd, 2).length - leg(bd, 1).length); }
    function mm(bd, p, d, al, be) {
      const ms = leg(bd, p);
      if (!ms.length) { const o = leg(bd, 3 - p); if (!o.length) { let s = 0; bd.forEach(x => { if (x === 2) s++; else if (x === 1) s--; }); return s * 1000; } return mm(bd, 3 - p, d, al, be); }
      if (d === 0) return ev(bd);
      let best = p === 2 ? -1e9 : 1e9;
      for (const [i, f] of ms) { const nb = bd.slice(); nb[i] = p; f.forEach(k => { nb[k] = p; }); const v = mm(nb, 3 - p, d - 1, al, be); if (p === 2) { best = Math.max(best, v); al = Math.max(al, v); } else { best = Math.min(best, v); be = Math.min(be, v); } if (be <= al) break; }
      return best;
    }
    function aiPick() {
      const bd = flat(), ms = leg(bd, 2); if (!ms.length) return null;
      if (depth === 1) { let best = -1, pk = ms[0]; ms.forEach(m => { const s = m[1].length + ([0, 7, 56, 63].includes(m[0]) ? 8 : 0) + Math.random() * 3; if (s > best) { best = s; pk = m; } }); return pk[0]; }
      let best = -1e9, pk = ms[0]; ms.sort(() => Math.random() - 0.5).forEach(m => { const nb = bd.slice(); nb[m[0]] = 2; m[1].forEach(k => { nb[k] = 2; }); const v = mm(nb, 1, depth - 1, -1e9, 1e9); if (v > best) { best = v; pk = m; } });
      return pk[0];
    }
    const aiTurn = () => { clearTimeout(timer); if (mode === "p2" || over || turn !== -1) return; timer = setTimeout(() => { if (over || turn !== -1) return; const i = aiPick(); if (i != null) play(i >> 3, i & 7, true); }, 550); };
    function menu() {
      clearTimeout(timer);
      root.innerHTML = `<div class="card rv rvmenu"><h2>⚫⚪ Reverse</h2><div class="sub">Wie möchtest du spielen?</div>
        <button class="btn" data-m="p2">👥 Zu zweit an einem Handy <span class="sub">(ohne Wertung)</span></button>
        <div class="sub" style="margin-top:12px">Gegen das Handy (du bist Schwarz). Bei einem Sieg zählen deine Steine als Punkte:</div>
        <button class="btn ghost" data-m="d1">🙂 Leicht</button><button class="btn ghost" data-m="d3">🤔 Mittel</button><button class="btn ghost" data-m="d5">😈 Schwer</button></div>`;
      root.querySelectorAll("[data-m]").forEach(x => x.onclick = () => { const m = x.dataset.m; mode = m === "p2" ? "p2" : "ai"; depth = m === "p2" ? 3 : +m.slice(1); neu(); });
    }
    function neu() {
      b = Array.from({ length: N }, () => Array(N).fill(0));
      b[3][3] = -1; b[4][4] = -1; b[3][4] = 1; b[4][3] = 1; // 1 = Schwarz, -1 = Weiss
      turn = 1; over = false; last = null; msg = ""; clearTimeout(timer); fin = false; draw();
    }
    const nm = p => (p === 1 ? "⚫ Schwarz" : "⚪ Weiß") + (mode !== "p2" && p === -1 ? " (Handy)" : "");
    function draw() {
      const mv = over ? [] : moves(b, turn), ok = new Set(mv.map(m => m[0] + "," + m[1]));
      const bl = count(1), wh = count(-1);
      root.innerHTML = `<div class="card rv"><div class="hud"><span class="${turn === 1 && !over ? "on" : ""}">⚫ Schwarz <b>${bl}</b></span><span class="${turn === -1 && !over ? "on" : ""}">⚪ Weiß <b>${wh}</b></span></div>
        <div class="sub rvm">${over ? (bl === wh ? "🤝 Unentschieden" : "🏆 " + (bl > wh ? "Schwarz" : "Weiß") + " gewinnt!") + ` (${bl} : ${wh})` : msg || nm(turn) + " ist dran"}</div>
        <div class="rvb">${b.map((row, r) => row.map((v, c) => `<button class="rvc${last && last[0] === r && last[1] === c ? " lst" : ""}" data-r="${r}" data-c="${c}" aria-label="Feld ${r + 1}/${c + 1}">${v ? `<i class="rvs ${v === 1 ? "k" : "w"}"></i>` : ok.has(r + "," + c) ? `<i class="rvh"></i>` : ""}</button>`).join("")).join("")}</div>
        <div class="btns"><button class="btn ghost" id="rv-new">${over ? "Nochmal" : "Neu starten"}</button><button class="btn ghost" id="rv-menu">Spielart wählen</button></div></div>`;
      root.querySelectorAll(".rvc").forEach(x => x.onclick = () => play(+x.dataset.r, +x.dataset.c));
      root.querySelector("#rv-new").onclick = neu; root.querySelector("#rv-menu").onclick = menu;
    }
    function play(r, c, byAi) {
      if (over || (!byAi && mode !== "p2" && turn !== 1)) return; const f = flips(b, r, c, turn);
      if (!f.length) { msg = "Dort geht es nicht – tippe auf einen Punkt."; return draw(); }
      b[r][c] = turn; f.forEach(([y, x]) => (b[y][x] = turn)); last = [r, c]; msg = "";
      const next = -turn;
      if (moves(b, next).length) turn = next;
      else if (moves(b, turn).length) msg = `${nm(next)} muss aussetzen – ${nm(turn)} ist nochmal dran.`;
      else over = true;
      draw(); aiTurn();
      if (over && mode !== "p2" && !fin) { // Wertung gegen das Handy: Sieg = eigene Steine als Punkte
        fin = true; const bl = count(1), wh = count(-1), lv = depth === 1 ? "Leicht" : depth === 3 ? "Mittel" : "Schwer";
        setTimeout(() => { if (!dead) api.finish(bl > wh ? bl : 0, bl > wh ? `Gewonnen! ${bl} : ${wh} (${lv})` : bl === wh ? `Unentschieden ${bl} : ${wh} (${lv})` : `Das Handy gewinnt ${wh} : ${bl} (${lv})`); }, 1400);
      }
    }
    menu();
    return () => { dead = true; over = true; clearTimeout(timer); };
  }
});
