/* Reverse (Othello): zu zweit an einem Handy oder gegen das Handy (3 Stufen, Computergegner aus dem Spiele-Test uebernommen).
   Zu zweit an einem Handy: Schwarz und Weiss legen abwechselnd Steine.
   Ein Stein muss mindestens einen Stein des Gegners einklemmen (waagerecht, senkrecht oder schraeg), die dann umgedreht werden.
   Wer nicht legen kann, setzt aus. Ist das Brett voll oder kann keiner mehr legen, gewinnt, wer mehr Steine hat.
   Wertung nur gegen das Handy: Bei einem Sieg zaehlen die eigenen Steine (33..64) als Ergebnis und Spielpunkte.
   Zu zweit: vorher Mitspieler und Farbe waehlen, der Sieger bekommt seine Steine als Punkte (reverse_win). Als Gast keine Wertung. */
ARCADE.register({
  id: "reverse", name: "Reverse", icon: "⚫", color: "linear-gradient(145deg,#2a3a5c,#3ecf8e)", fmt: v => v + " Steine",
  desc: "Online gegen eine Person oder gegen das Handy.",
  help() {
    return `<h2>⚫⚪ So geht Reverse</h2>
      <p>Du kannst <b>online gegen eine Person</b> spielen (jeder an seinem Handy, du lädst sie ein und sie nimmt in der Spielhalle an), <b>zu zweit an einem Handy</b> (ohne Wertung) oder <b>gegen das Handy</b> in drei Stufen. Schwarz fängt an, danach seid ihr abwechselnd dran.</p>
      <h3>So legst du</h3>
      <ul><li>Tippe auf ein Feld mit einem <b>Punkt</b>. Dort darfst du legen.</li>
      <li>Dein Stein muss mindestens einen Stein des Gegners <b>einklemmen</b>: auf einer geraden oder schrägen Linie liegt dein Stein, dazwischen nur Steine des Gegners und am Ende wieder ein Stein von dir.</li>
      <li>Alle eingeklemmten Steine <b>drehen sich um</b> und gehören dir.</li>
      <li>Kannst du nicht legen, setzt du aus und der andere ist nochmal dran.</li></ul>
      <h3>Ende</h3>
      <p>Das Spiel endet, wenn das Brett voll ist oder keiner mehr legen kann. <b>Wer mehr Steine hat, gewinnt.</b></p>
      <h3>Punkte ⭐</h3>
      <p>Wer gewinnt, bekommt seine <b>Steine</b> als Ergebnis und als Spielpunkte, gegen das Handy genauso wie online. Online wählst du vorher den Mitspieler und deine Farbe, dann steht auf dem Brett, wer Schwarz und wer Weiß ist. Zu zweit an einem Handy gibt es keine Wertung.</p>
      <p class="hx-tip">Tipp: Die vier Ecken sind sehr stark, denn sie können nie wieder umgedreht werden.</p>`;
  },
  start(root, api) {
    const sb = api.sb, me = api.me, esc = api.esc;
    const N = 8, DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    let b, turn, over, last, msg, mode = "p2", depth = 3, timer = 0, fin = false, dead = false, myCol = 1, note = "";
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
      clearTimeout(timer); clearInterval(poll); onl = null;
      root.innerHTML = `<div class="card rv rvmenu"><h2>⚫⚪ Reverse</h2><div class="sub">Wie möchtest du spielen?</div>
        <button class="btn" data-m="on">🌐 Online gegen eine Person (Einladung)</button>
        <button class="btn ghost" data-m="p2">👥 Zu zweit an einem Handy (ohne Wertung)</button>
        <div class="sub" style="margin-top:12px">Gegen das Handy (du bist Schwarz). Bei einem Sieg zählen deine Steine als Punkte:</div>
        <button class="btn ghost" data-m="d1">🙂 Leicht</button><button class="btn ghost" data-m="d3">🤔 Mittel</button><button class="btn ghost" data-m="d5">😈 Schwer</button></div>`;
      root.querySelectorAll("[data-m]").forEach(x => x.onclick = () => { const m = x.dataset.m; if (m === "on") return pickOnline(); if (m === "p2") { mode = "p2"; neu(); return; } mode = "ai"; myCol = 1; depth = +m.slice(1); neu(); });
    }
    // ---- Online: jeder an seinem Handy, mit Einladung. Alle Zuege prueft die Datenbank. ----
    let people = null, poll = 0, onl = null, wantCol = 1;
    const rpcErr = r => r.error ? r.error.message : null;
    async function pickOnline() {
      clearTimeout(timer); clearInterval(poll);
      root.innerHTML = `<div class="card rv rvmenu"><h2>🌐 Online spielen</h2><div class="sub">Wen möchtest du einladen? Er oder sie bekommt eine Nachricht und muss in der Spielhalle annehmen. Der Sieger bekommt seine Steine als Punkte ⭐.</div>
        <div class="sub" style="margin-top:10px">Ich spiele:</div>
        <div class="seg"><button data-c="1" class="${wantCol === 1 ? "on" : ""}">⚫ Schwarz</button><button data-c="2" class="${wantCol === 2 ? "on" : ""}">⚪ Weiß</button></div>
        <div class="sub" style="margin-top:12px">Mitspieler:</div><div id="rv-list"><div class="sub">Lade …</div></div>
        <button class="btn ghost" id="rv-back">← Zurück</button></div>`;
      root.querySelectorAll("[data-c]").forEach(x => x.onclick = () => { wantCol = +x.dataset.c; pickOnline(); });
      root.querySelector("#rv-back").onclick = menu;
      if (!people) {
        try {
          const [m, l] = await Promise.all([sb.from("profiles").select("id,name"), sb.rpc("linked_profiles")]);
          const all = [...(m.data || []).map(x => ({ id: x.id, name: x.name, fam: "" })), ...(l.data || []).map(x => ({ id: x.id, name: x.name, fam: x.family_name }))];
          people = all.filter((x, i) => x.id !== me.id && all.findIndex(y => y.id === x.id) === i);
        } catch (_e) { people = []; }
      }
      if (dead) return; const box = root.querySelector("#rv-list"); if (!box) return;
      box.innerHTML = people.length ? people.map(x => `<button class="btn ghost" data-p="${esc(x.id)}">${esc(x.name)}${x.fam ? ` <span class="sub">(${esc(x.fam)})</span>` : ""}</button>`).join("") : `<div class="sub">Keine anderen Personen gefunden.</div>`;
      box.querySelectorAll("[data-p]").forEach(x => x.onclick = () => invite(x.dataset.p));
    }
    async function invite(pid) {
      const q = people.find(y => y.id === pid);
      const r = await sb.rpc("rv_invite", { p_to: pid, p_inviter_black: wantCol === 1 });
      if (dead) return;
      if (r.error) { root.querySelector("#rv-list").insertAdjacentHTML("beforebegin", `<div class="err">${esc(r.error.message)}</div>`); return; }
      waitFor(r.data, q ? q.name : "dem Mitspieler");
    }
    function waitFor(gid, name) {
      clearInterval(poll);
      root.innerHTML = `<div class="card rv rvmenu"><h2>⏳ Warte auf ${esc(name)}</h2><div class="sub">Die Einladung wurde geschickt und gilt 3 Minuten. Sobald ${esc(name)} in der Spielhalle annimmt, geht es los.</div><button class="btn ghost" id="rv-x">Einladung zurückziehen</button></div>`;
      root.querySelector("#rv-x").onclick = async () => { clearInterval(poll); await sb.rpc("rv_forfeit", { p_game: gid }); menu(); };
      poll = setInterval(async () => {
        const r = await sb.rpc("rv_state", { p_game: gid }); if (dead || !r.data) return; const st = r.data;
        if (st.status === "playing") { clearInterval(poll); online(gid, st); }
        else if (st.status !== "invite") { clearInterval(poll); root.innerHTML = `<div class="card rv rvmenu"><h2>${st.status === "declined" ? "😕 Abgelehnt" : "⌛ Keine Antwort"}</h2><div class="sub">${st.status === "declined" ? esc(name) + " hat die Einladung abgelehnt." : "Die Einladung ist abgelaufen."}</div><button class="btn" id="rv-ok">Zurück</button></div>`; root.querySelector("#rv-ok").onclick = menu; }
      }, 1500);
    }
    // Spiel laeuft (oder ist zu Ende): Stand alle 1,5 Sekunden holen, eigener Zug geht sofort an die Datenbank
    function online(gid, st0) {
      clearInterval(poll); let st = st0, busy = false, err = "";
      const colOf = c => c === 1 ? "⚫" : "⚪";
      const draw2 = () => {
        const bd = st.board, my = st.my_col, mine = st.status === "playing" && st.turn === my, ok = new Set();
        if (mine) for (let i = 0; i < 64; i++) if (bd[i] === "0" && fAt(bd.split("").map(Number), i, my).length) ok.add(i);
        const nmS = c => esc(c === 1 ? st.black_name : st.white_name) + (c === my ? " (du)" : "");
        let head;
        if (st.status === "done") { const w = st.black_stones === st.white_stones ? 0 : st.black_stones > st.white_stones ? 1 : 2; const win = st.msg === "aufgegeben" ? (st.winner === st.me ? my : 3 - my) : w;
          head = !win ? "🤝 Unentschieden" : `🏆 ${nmS(win)} gewinnt${st.msg === "aufgegeben" ? " (aufgegeben)" : ""}!` + (st.msg === "aufgegeben" ? "" : ` · +${Math.max(st.black_stones, st.white_stones)} ⭐`); }
        else if (st.status === "cancelled") head = "Das Spiel wurde beendet.";
        else head = st.msg ? esc(st.msg) + " – " + nmS(st.turn) + " ist dran" : mine ? "👉 Du bist dran" : "⏳ " + nmS(st.turn) + " ist dran";
        root.innerHTML = `<div class="card rv"><div class="hud"><span class="${st.turn === 1 && st.status === "playing" ? "on" : ""}">⚫ ${esc(st.black_name)}${my === 1 ? " (du)" : ""} <b>${st.black_stones}</b></span><span class="${st.turn === 2 && st.status === "playing" ? "on" : ""}">⚪ ${esc(st.white_name)}${my === 2 ? " (du)" : ""} <b>${st.white_stones}</b></span></div>
          <div class="sub rvm">${head}${err ? ` <span class="err">${esc(err)}</span>` : ""}</div>
          <div class="rvb">${Array.from({ length: 64 }, (_, i) => { const v = bd[i]; return `<button class="rvc${st.last_move === i ? " lst" : ""}" data-i="${i}">${v !== "0" ? `<i class="rvs ${v === "1" ? "k" : "w"}"></i>` : ok.has(i) ? `<i class="rvh"></i>` : ""}</button>`; }).join("")}</div>
          <div class="btns">${st.status === "playing" ? `<button class="btn ghost" id="rv-ff">🏳️ Aufgeben</button>` : `<button class="btn" id="rv-menu">Zurück</button>`}</div></div>`;
        root.querySelectorAll(".rvc").forEach(x => x.onclick = () => go(+x.dataset.i));
        const ff = root.querySelector("#rv-ff"); if (ff) ff.onclick = async () => { if (ff.dataset.s !== "1") { ff.dataset.s = "1"; ff.textContent = "Wirklich aufgeben? Nochmal tippen"; return; } clearInterval(poll); await sb.rpc("rv_forfeit", { p_game: gid }); refresh(); };
        const mn = root.querySelector("#rv-menu"); if (mn) mn.onclick = menu;
        if (st.status !== "playing") clearInterval(poll);
      };
      async function go(i) {
        if (busy || st.status !== "playing" || st.turn !== st.my_col) return; busy = true; err = "";
        const r = await sb.rpc("rv_move", { p_game: gid, p_idx: i }); busy = false; if (dead) return;
        if (r.error) err = r.error.message; else if (r.data) st = r.data; draw2();
      }
      async function refresh() { if (busy) return; const r = await sb.rpc("rv_state", { p_game: gid }); if (dead || busy || !r.data) return; const n = r.data; if (n.board !== st.board || n.status !== st.status || n.turn !== st.turn || n.msg !== st.msg) { st = n; err = ""; draw2(); } }
      draw2(); poll = setInterval(refresh, 1500);
    }
    function neu() {
      b = Array.from({ length: N }, () => Array(N).fill(0));
      b[3][3] = -1; b[4][4] = -1; b[3][4] = 1; b[4][3] = 1; // 1 = Schwarz, -1 = Weiss
      turn = 1; over = false; last = null; msg = ""; clearTimeout(timer); fin = false; note = ""; draw();
    }
    // Namen der Spieler: gegen das Handy du (Schwarz) und "Handy"; zu zweit mit Mitspieler beide Namen, als Gast nur Farben
    const who = p => mode === "p2" ? (p === 1 ? "Schwarz" : "Weiß") : p === 1 ? me.name : "Handy";
    const nm = p => (p === 1 ? "⚫ " : "⚪ ") + esc(who(p));
    function draw() {
      const mv = over ? [] : moves(b, turn), ok = new Set(mv.map(m => m[0] + "," + m[1]));
      const bl = count(1), wh = count(-1);
      root.innerHTML = `<div class="card rv"><div class="hud"><span class="${turn === 1 && !over ? "on" : ""}">⚫ ${esc(who(1))} <b>${bl}</b></span><span class="${turn === -1 && !over ? "on" : ""}">⚪ ${esc(who(-1))} <b>${wh}</b></span></div>
        <div class="sub rvm">${over ? (bl === wh ? "🤝 Unentschieden" : "🏆 " + esc(who(bl > wh ? 1 : -1)) + " gewinnt!") + ` (${bl} : ${wh})` + esc(note) : msg || nm(turn) + " ist dran"}</div>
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
    if (api.opts && api.opts.join) { sb.rpc("rv_state", { p_game: api.opts.join }).then(r => { if (dead) return; if (r.data && r.data.status === "playing") online(api.opts.join, r.data); else menu(); }); } else menu();
    return () => { dead = true; over = true; clearTimeout(timer); clearInterval(poll); };
  }
});
