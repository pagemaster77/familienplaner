/* Ballonjagd (aus dem Spiele-Test übernommen, dort "Ballon-Pfeil"). Ziehen = steuern, das Männchen schießt von allein. */
(() => {
  const { TAU, clamp, rnd, pick, store, rr, frame, shell, burst, stepParts, stepTexts } = KIT;

  function balloons(box, end) {
    const S = shell(box, 360, 560), c = S.c, W = 360, H = 560, FL = 516, CE = 34, G = 720, keys = {};
    const COLS = ["#ff5d8f", "#ffb02e", "#4dd8ff", "#a78bfa", "#5eead4", "#ff7a59"], R = { 4: 38, 3: 27, 2: 19, 1: 12 }, VB = { 4: -610, 3: -550, 2: -490, 1: -430 };
    const PU = { D: { t: "2x", c: "#5eead4", n: "Doppelpfeil" }, S: { t: "S", c: "#ffd166", n: "Schneller Pfeil" }, Z: { t: "Z", c: "#c4b5fd", n: "Eingefroren" }, O: { t: "O", c: "#4dd8ff", n: "Schutzschild" }, H: { t: "♥", c: "#ff5d8f", n: "Extraleben" } };
    const POOL = "DDDSSZZOOH";
    let st, tx = W / 2, best = +store.get("arc_balloon") || 0;
    const onKey = v => e => { if (e.key === "ArrowLeft" || e.key === "a") keys.l = v; if (e.key === "ArrowRight" || e.key === "d") keys.r = v; if (e.key.startsWith("Arrow")) e.preventDefault(); };
    const kd = onKey(true), ku = onKey(false); addEventListener("keydown", kd); addEventListener("keyup", ku);
    const mk = (size, x, y, dir) => ({ size, x, y, vx: dir * (70 + (4 - size) * 18), vy: 0, col: pick(COLS), r: R[size] });
    function level(n) { const k = n - 1, size = Math.min(4, 3 + Math.floor(k / 3)), cnt = 1 + k % 3; st.balls = []; for (let i = 0; i < cnt; i++) st.balls.push(mk(size, W * (i + 1) / (cnt + 1), 110 + i * 20, i % 2 ? 1 : -1)); st.arrows = []; st.n = n; st.banner = 1.5; st.fireT = 0.5; st.pu = []; }
    function fresh() { st = { mode: "play", score: 0, lives: 3, inv: 0, px: W / 2, dbl: 0, fast: 0, freeze: 0, shield: false, parts: [], txt: [], shake: 0, t: 0 }; tx = W / 2; level(1); }
    function over() { st.mode = "over"; end(st.score, "Runde " + st.n + " · " + st.score + " Punkte"); }
    S.cv.addEventListener("pointerdown", e => { S.cv.setPointerCapture(e.pointerId); tx = S.pos(e).x; });
    S.cv.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "mouse") tx = S.pos(e).x; });
    function split(i) {
      const b = st.balls.splice(i, 1)[0]; burst(st.parts, b.x, b.y, b.col, 14 + b.size * 3, 170); st.score += 10 * b.size; st.txt.push({ x: b.x, y: b.y, t: "+" + 10 * b.size, c: "#fff", life: 0, s: 16 });
      if (b.size > 1) { const a = mk(b.size - 1, b.x - 4, b.y, -1), d = mk(b.size - 1, b.x + 4, b.y, 1); a.col = d.col = b.col; a.vy = d.vy = -320; st.balls.push(a, d); }
      if (Math.random() < 0.12) st.pu.push({ x: b.x, y: b.y, k: POOL[Math.random() * POOL.length | 0] });
    }
    function grab(k) { const p = PU[k]; st.txt.push({ x: st.px, y: FL - 50, t: p.n, c: p.c, life: 0, s: 18 }); if (k === "D") st.dbl = 12; else if (k === "S") st.fast = 12; else if (k === "Z") st.freeze = 4; else if (k === "O") st.shield = true; else if (k === "H") st.lives = Math.min(5, st.lives + 1); }
    function update(dt) {
      if (st.mode === "play") {
        st.t += dt; if (keys.l) tx -= 380 * dt; if (keys.r) tx += 380 * dt; tx = clamp(tx, 20, W - 20); st.px += clamp((tx - st.px) * 14 * dt, -600 * dt, 600 * dt);
        st.inv = Math.max(0, st.inv - dt); st.banner = Math.max(0, st.banner - dt); st.shake = Math.max(0, st.shake - dt); st.dbl = Math.max(0, st.dbl - dt); st.fast = Math.max(0, st.fast - dt); st.freeze = Math.max(0, st.freeze - dt);
        st.fireT -= dt; const maxA = st.dbl > 0 ? 2 : 1;
        if (st.arrows.length < maxA && st.fireT <= 0) { st.arrows.push({ x: st.px, tip: FL, stuck: 0 }); st.fireT = st.fast > 0 ? 0.08 : 0.2; }
        st.arrows.forEach(a => { if (a.tip > CE) { a.tip = Math.max(CE, a.tip - (st.fast > 0 ? 900 : 620) * dt); } else a.stuck += dt; });
        for (const a of st.arrows) { const i = st.balls.findIndex(b => Math.abs(b.x - a.x) <= b.r && b.y + b.r >= a.tip && b.y - b.r <= FL); if (i >= 0) { split(i); a.dead = true; } else if (a.stuck > 0.25) a.dead = true; }
        st.arrows = st.arrows.filter(a => !a.dead);
        if (st.freeze <= 0) st.balls.forEach(b => {
          b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
          if (b.y + b.r > FL) { b.y = FL - b.r; b.vy = VB[b.size]; } if (b.y - b.r < CE) { b.y = CE + b.r; b.vy = Math.abs(b.vy) * 0.4; }
        });
        st.pu.forEach(p => { p.y = Math.min(FL - 10, p.y + 130 * dt); }); st.pu = st.pu.filter(p => { if (Math.abs(p.x - st.px) < 26 && p.y > FL - 40) { grab(p.k); return false; } return true; });
        if (st.inv <= 0) { const i = st.balls.findIndex(b => Math.hypot(b.x - st.px, b.y - (FL - 12)) < b.r + 10); if (i >= 0) { const b = st.balls[i]; b.vx = b.x < st.px ? -Math.abs(b.vx) : Math.abs(b.vx); b.vy = -420; if (st.shield) { st.shield = false; st.inv = 0.8; burst(st.parts, st.px, FL - 12, "#4dd8ff", 20, 200); } else { st.lives--; st.inv = 1.6; st.shake = 0.3; burst(st.parts, st.px, FL - 12, "#ff5d8f", 26, 220); if (st.lives <= 0) over(); } } }
        if (!st.balls.length && st.mode === "play") { st.score += 50 * st.n; st.txt.push({ x: W / 2, y: 260, t: "Geschafft! +" + 50 * st.n, c: "#fff", life: 0, s: 26 }); level(st.n + 1); }
      }
      draw(dt);
    }
    function shade(hex) { const n = parseInt(hex.slice(1), 16), f = 0.62; return `rgb(${(n >> 16) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; }
    function draw(dt) {
      c.save(); if (st.shake > 0) c.translate(rnd(-4, 4), rnd(-4, 4));
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2b3a8f"); g.addColorStop(1, "#ff9e7a"); c.fillStyle = g; c.fillRect(-10, -10, W + 20, H + 20);
      c.fillStyle = "#3a2a5e"; c.fillRect(0, FL, W, H - FL); c.fillStyle = "#5eead4"; c.fillRect(0, FL, W, 4);
      c.fillStyle = "#4b4f7a"; c.fillRect(0, 0, W, CE - 6); c.fillStyle = "#9aa1c9"; for (let x = 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, CE - 6); c.lineTo(x + 8, CE + 2); c.lineTo(x + 16, CE - 6); c.fill(); }
      st.balls.forEach(b => { const gr = c.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, 2, b.x, b.y, b.r * 1.1); gr.addColorStop(0, "#fff"); gr.addColorStop(0.28, b.col); gr.addColorStop(1, shade(b.col)); c.fillStyle = gr; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); if (st.freeze > 0) { c.strokeStyle = "#bfe9ff"; c.lineWidth = 3; c.stroke(); c.fillStyle = "#bfe9ff55"; c.fill(); } });
      c.strokeStyle = "#fff"; c.lineWidth = 2.5; st.arrows.forEach(a => { c.beginPath(); c.moveTo(a.x, FL - 6); c.lineTo(a.x, a.tip + 8); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(a.x, a.tip - 2); c.lineTo(a.x - 5, a.tip + 9); c.lineTo(a.x + 5, a.tip + 9); c.fill(); });
      st.pu.forEach(p => { const q = PU[p.k]; c.shadowColor = q.c; c.shadowBlur = 10; c.fillStyle = q.c; rr(c, p.x - 15, p.y - 9, 30, 18, 9); c.fill(); c.shadowBlur = 0; c.fillStyle = "#0b0f26"; c.font = "700 12px Inter, sans-serif"; c.textAlign = "center"; c.fillText(q.t, p.x, p.y + 4); });
      if (st.mode !== "wait" || true) { if (st.inv <= 0 || Math.floor(st.inv * 12) % 2) { const x = st.px; c.fillStyle = "#7c9cff"; c.beginPath(); c.arc(x, FL - 10, 11, 0, TAU); c.fill(); c.fillStyle = "#ffd9b8"; c.beginPath(); c.arc(x, FL - 26, 8, 0, TAU); c.fill(); c.fillStyle = "#e63946"; c.beginPath(); c.moveTo(x - 10, FL - 29); c.lineTo(x, FL - 46); c.lineTo(x + 10, FL - 29); c.fill(); c.fillStyle = "#111"; c.fillRect(x - 4, FL - 27, 2, 3); c.fillRect(x + 2, FL - 27, 2, 3); }
        if (st.shield) { c.strokeStyle = "#4dd8ff"; c.lineWidth = 2.5; c.beginPath(); c.arc(st.px, FL - 20, 28, 0, TAU); c.stroke(); } }
      stepParts(c, st.parts, dt, 300); stepTexts(c, st.txt, dt);
      const list = []; if (st.dbl > 0) list.push(["D", st.dbl, 12]); if (st.fast > 0) list.push(["S", st.fast, 12]); if (st.freeze > 0) list.push(["Z", st.freeze, 4]); if (st.shield) list.push(["O", 1, 1]);
      list.forEach(([k, v, m], i) => { const x = 8 + i * 40, p = PU[k]; c.fillStyle = "#0b0f26cc"; rr(c, x, 40, 36, 20, 8); c.fill(); c.fillStyle = p.c; rr(c, x + 3, 54, 30 * v / m, 3, 2); c.fill(); c.font = "700 11px Inter, sans-serif"; c.textAlign = "center"; c.fillText(p.t, x + 18, 51); });
      if (st.banner > 0) { c.globalAlpha = Math.min(1, st.banner); c.fillStyle = "#fff"; c.font = "700 30px Space Grotesk, system-ui, sans-serif"; c.textAlign = "center"; c.fillText("Runde " + st.n, W / 2, 300); c.globalAlpha = 1; }
      c.restore();
      S.hud(`Punkte ${st.score}`, `Runde ${st.n} <span style="color:#ff5d8f">${"♥".repeat(Math.max(0, st.lives))}</span>`);
    }
    fresh(); st.mode = "wait"; draw(0);
    S.overlay("Ballon-Pfeil", "Ziehe den Finger nach links und rechts. Du schießt von allein Pfeile nach oben. Jeder Treffer teilt den Ballon, bis alle weg sind. Weiche den Ballons aus!", "Los geht's", fresh);
    const stop = frame(update); return () => { stop(); removeEventListener("keydown", kd); removeEventListener("keyup", ku); };
  }

  /* Spiel in die Spielhalle einhängen: Ende -> kurz warten, dann Ergebnis an die Spielhalle melden (Punkte, Bestenliste) */
  function mount(root, api, fn) {
    let stopper = null, done = false;
    stopper = fn(root, (score, text) => { if (done) return; done = true; setTimeout(() => { if (stopper) stopper(); api.finish(score, text); }, 900); });
    return () => { done = true; if (stopper) stopper(); };
  }

  ARCADE.register({
    id: "ballon", name: "Ballonjagd", color: "linear-gradient(145deg,#ff5d8f,#ffb02e)", icon: "🎈", fmt: v => v + " P.",
    desc: "Ballons mit Pfeilen zerteilen, bis alle weg sind.",
    help() {
      return `<h2>🎈 So geht Ballonjagd</h2>
        <p><b>Ziel:</b> Zerteile alle Ballons mit Pfeilen, ohne einen zu berühren. Du hast <b>3 Leben</b> ♥.</p>
        <h3>Steuerung</h3>
        <p>Ziehe den Finger nach links und rechts, dein Männchen folgt und <b>schießt von allein</b> Pfeile nach oben. Am Computer: ◀ ▶.</p>
        <h3>So funktioniert es</h3>
        <ul><li>Jeder Treffer teilt einen Ballon in zwei kleinere. Die kleinsten platzen.</li>
        <li>Berührst du einen Ballon, verlierst du ein Leben.</li>
        <li>Sind alle Ballons weg, beginnt die nächste Runde mit mehr und kleineren Ballons.</li></ul>
        <h3>Extras</h3>
        <p><b>2x</b> zwei Pfeile gleichzeitig, <b>S</b> schnellerer Pfeil, <b>Z</b> Ballons eingefroren, <b>O</b> Schutzschild, <b>♥</b> Extraleben.</p>
        <h3>Spielpunkte ⭐</h3>
        <p>Dein Ergebnis geteilt durch 50 (abgerundet), höchstens 300 ⭐.</p>`;
    },
    start(root, api) { return mount(root, api, balloons); }
  });
})();
