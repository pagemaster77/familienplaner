/* Mampfi: ein Labyrinth-Spiel (eigenes Spiel im Stil der alten Punktefresser). Alle Punkte fressen, den Gespenstern ausweichen. */
(() => {
  const { clamp, pick, frame, shell } = KIT;
  const MAZE = [
    "###########",
    "#o...#...o#",
    "#.##.#.##.#",
    "#.........#",
    "#.##.-.##.#",
    "#...#G#...#",
    "#.#.#G#.#.#",
    "#.#.#G#.#.#",
    "#.#.###.#.#",
    "#.........#",
    "#.##.#.##.#",
    "#o...P...o#",
    "###########"
  ];

  const COLS = MAZE[0].length, ROWS = MAZE.length, T = 24, F = 1.35, W = COLS * T, H = ROWS * T; // F: alles wird 1,35-fach vergroessert gezeichnet (kleines Labyrinth = grosse Figuren)
  let HX = 5, HY = 4, PX = 5, PY = 11; // Tür des Geisterhauses und Startfeld, aus dem Labyrinth gelesen
  MAZE.forEach((r, y) => { const d = r.indexOf("-"), p = r.indexOf("P"); if (d >= 0) { HX = d; HY = y; } if (p >= 0) { PX = p; PY = y; } });
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const GCOL = ["#ff5d8f", "#5eead4", "#ffb02e", "#a78bfa"];

  function game(box, end) {
    const pad = `<div class="mpad"><button type="button" data-d="u" aria-label="hoch">▲</button><button type="button" data-d="l" aria-label="links">◀</button><button type="button" data-d="r" aria-label="rechts">▶</button><button type="button" data-d="d" aria-label="runter">▼</button></div>`;
    box.classList.add("mamp");
    const S = shell(box, W * F, H * F, pad), c = S.c;
    const DM = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
    box.querySelectorAll(".mpad button").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); buf = DM[b.dataset.d]; g.bt = g.t; }));
    S.cv.style.touchAction = "none";
    let g, buf = null;
    const wall = (x, y, ghost) => { if (x < 0 || x >= COLS) return false; if (y < 0 || y >= ROWS) return true; const ch = g.map[y][x]; return ch === "#" || (ch === "-" && !ghost); };
    function newMap() { g.map = MAZE.map(r => r.split("")); g.dots = 0; g.map.forEach(r => r.forEach(ch => { if (ch === "." || ch === "o") g.dots++; })); }
    function fresh() { g = { score: 0, lives: 4, level: 1, t: 0, clock: 0, mode: "play", pause: 0, fr: 0, combo: 0, over: false, bonus: false }; newMap(); place(); }
    function addScore(n) { g.score += n; if (!g.bonus && g.score >= 1500) { g.bonus = true; g.lives++; g.pop = { x: PX * T + T / 2, y: PY * T, t: "+1 ♥", life: 1.2 }; } }
    function place() {
      g.p = { x: PX, y: PY, dx: 0, dy: 0, p: 0, nx: PX, ny: PY, mouth: 0, moving: false }; buf = null;
      g.gh = [0, 1, 2, 3].map(i => ({ i, x: HX, y: HY + i, dx: 0, dy: 0, p: 0, nx: HX, ny: HY + i, out: i === 0, wait: i * 4.5, eyes: false, home: false }));
      g.gh[0].y = g.gh[0].ny = HY;
      g.fr = 0; g.combo = 0; g.mode = "ready"; g.pause = 1.5;
    }
    const spd = () => 4.7 + Math.min(g.level - 1, 6) * 0.2;
    function atTile(e, ghost) { // an einer Kachel angekommen: neue Richtung waehlen
      e.x = e.nx; e.y = e.ny; e.p = 0;
    }
    // ---------- Spieler ----------
    function stepPlayer(dt) {
      const p = g.p; let d = spd() * dt;
      while (d > 0) {
        if (!p.moving) {
          const want = buf && !wall(p.x + buf[0], p.y + buf[1], false) ? buf : (p.dx || p.dy) && !wall(p.x + p.dx, p.y + p.dy, false) ? [p.dx, p.dy] : null;
          if (!want) return;
          p.dx = want[0]; p.dy = want[1]; p.nx = p.x + p.dx; p.ny = p.y + p.dy; p.moving = true; p.p = 0;
        }
        // Umkehren mitten auf dem Weg erlaubt
        if (buf && buf[0] === -p.dx && buf[1] === -p.dy && (p.dx || p.dy)) { const ox = p.x, oy = p.y; p.x = p.nx; p.y = p.ny; p.nx = ox; p.ny = oy; p.dx = buf[0]; p.dy = buf[1]; p.p = 1 - p.p; }
        const need = 1 - p.p;
        if (d >= need) { d -= need; p.x = p.nx; p.y = p.ny; p.p = 0; p.moving = false; if (p.x < 0) { p.x = COLS - 1; } else if (p.x >= COLS) { p.x = 0; } eat(); }
        else { p.p += d; d = 0; }
      }
    }
    function eat() {
      const p = g.p, ch = g.map[p.y] && g.map[p.y][p.x];
      if (ch === ".") { g.map[p.y][p.x] = " "; addScore(10); g.dots--; }
      else if (ch === "o") { g.map[p.y][p.x] = " "; addScore(50); g.dots--; g.fr = Math.max(4, 9 - g.level * 0.5); g.combo = 0; g.gh.forEach(h => { if (!h.eyes) { h.dx = -h.dx; h.dy = -h.dy; } }); }
      if (g.dots <= 0) { g.mode = "clear"; g.pause = 1.6; }
    }
    // ---------- Gespenster ----------
    function choose(h) {
      const p = g.p, px = p.x + (p.moving ? p.dx : 0), py = p.y + (p.moving ? p.dy : 0);
      const opts = DIRS.filter(([dx, dy]) => !wall(h.x + dx, h.y + dy, true) && !(dx === -h.dx && dy === -h.dy && (h.dx || h.dy)));
      if (!opts.length) return [-h.dx, -h.dy];
      let tx, ty;
      const CORN = [[COLS - 2, 1], [1, 1], [1, ROWS - 2], [COLS - 2, ROWS - 2]];
      if (h.eyes) { tx = HX; ty = HY; }
      else if (!h.out) { tx = HX; ty = HY; }
      else if (g.fr > 0) return pick(opts);
      else if (g.clock % 24 < Math.max(4, 9 - g.level)) { tx = CORN[h.i][0]; ty = CORN[h.i][1]; } // Rückzug in die Ecke: kurze Verschnaufpause
      else if (h.i === 0) { tx = p.x; ty = p.y; }
      else if (h.i === 1) { tx = px + p.dx * 3; ty = py + p.dy * 3; }
      else if (h.i === 2) { if (Math.random() < 0.5) return pick(opts); tx = p.x; ty = p.y; }
      else { const far = Math.hypot(h.x - p.x, h.y - p.y) > 6; tx = far ? p.x : 1; ty = far ? p.y : ROWS - 2; }
      opts.sort((a, b) => Math.hypot(h.x + a[0] - tx, h.y + a[1] - ty) - Math.hypot(h.x + b[0] - tx, h.y + b[1] - ty));
      return Math.random() < 0.16 ? pick(opts) : opts[0];
    }
    function stepGhost(h, dt) {
      if (!h.out) { h.wait -= dt; if (h.wait <= 0) h.out = true; else { h.bob = (h.bob || 0) + dt; return; } }
      let sp = spd() * (h.eyes ? 1.9 : g.fr > 0 ? 0.5 : 0.72 + Math.min(g.level - 1, 6) * 0.02), d = sp * dt;
      while (d > 0) {
        if (!h.moving) {
          if (h.eyes && h.x === HX && h.y >= HY && h.y <= HY + 1 && h.home) { h.eyes = false; h.home = false; }
          const dir = choose(h); h.dx = dir[0]; h.dy = dir[1]; h.nx = h.x + h.dx; h.ny = h.y + h.dy; h.moving = true; h.p = 0;
          if (h.eyes && h.x === HX && h.y === HY) { h.dx = 0; h.dy = 1; h.nx = HX; h.ny = HY + 1; h.home = true; }
        }
        const need = 1 - h.p;
        if (d >= need) { d -= need; h.x = h.nx; h.y = h.ny; h.p = 0; h.moving = false; if (h.x < 0) h.x = COLS - 1; else if (h.x >= COLS) h.x = 0; }
        else { h.p += d; d = 0; }
      }
    }
    const pos = e => ({ x: (e.x + e.dx * e.p + 0.5) * T, y: (e.y + e.dy * e.p + 0.5) * T });
    function update(dt) {
      dt = Math.min(dt, 0.05); g.t += dt;
      if (g.mode === "play") {
        g.clock += dt; if (buf && g.t - g.bt > 1.6) buf = null; stepPlayer(dt); g.fr = Math.max(0, g.fr - dt);
        g.gh.forEach(h => stepGhost(h, dt));
        const pp = pos(g.p);
        for (const h of g.gh) {
          const hp = pos(h); if (Math.hypot(hp.x - pp.x, hp.y - pp.y) > T * 0.6) continue;
          if (h.eyes) continue;
          if (g.fr > 0) { h.eyes = true; h.home = false; g.combo++; const pts = 100 * Math.pow(2, g.combo); addScore(pts); g.pop = { x: hp.x, y: hp.y, t: pts, life: 0.8 }; }
          else { g.lives--; g.mode = g.lives <= 0 ? "dead" : "lost"; g.pause = 1.3; break; }
        }
      } else {
        g.pause -= dt;
        if (g.pause <= 0) {
          if (g.mode === "ready") g.mode = "play";
          else if (g.mode === "clear") { g.level++; newMap(); place(); }
          else if (g.mode === "lost") { place(); }
          else if (g.mode === "dead" && !g.over) { g.over = true; end(g.score, "Level " + g.level + " · " + g.score + " Punkte"); }
        }
      }
      if (g.pop) { g.pop.life -= dt; if (g.pop.life <= 0) g.pop = null; }
      draw();
    }
    function draw() {
      const k = S.cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); // feste Skalierung, unabhängig vom Zustand der Zeichenfläche
      c.fillStyle = "#0b1020"; c.fillRect(0, 0, W, H);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const ch = g.map[y][x], cx = x * T, cy = y * T;
        if (ch === "#") { c.fillStyle = "#1d3a8a"; c.beginPath(); c.roundRect(cx + 1.5, cy + 1.5, T - 3, T - 3, 6); c.fill(); c.strokeStyle = "#4f7bff"; c.lineWidth = 1.5; c.stroke(); }
        else if (ch === "-") { c.fillStyle = "#ff9fc0"; c.fillRect(cx + 2, cy + T / 2 - 2, T - 4, 4); }
        else if (ch === ".") { c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(cx + T / 2, cy + T / 2, 2.6, 0, 7); c.fill(); }
        else if (ch === "o") { c.fillStyle = "#fff"; c.globalAlpha = 0.6 + 0.4 * Math.sin(g.t * 8); c.beginPath(); c.arc(cx + T / 2, cy + T / 2, 7, 0, 7); c.fill(); c.globalAlpha = 1; }
      }
      // Spieler
      const pp = pos(g.p); const ang = Math.atan2(g.p.dy, g.p.dx || (g.p.dy ? 0 : 1)); const mo = g.p.moving || g.mode !== "play" ? Math.abs(Math.sin(g.t * 14)) * 0.55 : 0.15;
      if (g.mode === "lost" || g.mode === "dead") { const k = clamp(1 - g.pause / 1.3, 0, 1); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(pp.x, pp.y); c.arc(pp.x, pp.y, T * 0.42, -Math.PI / 2 + k * 3, -Math.PI / 2 - k * 3 + Math.PI * 2); c.closePath(); c.fill(); }
      else {
        c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(pp.x, pp.y); c.arc(pp.x, pp.y, T * 0.42, ang + mo, ang - mo + Math.PI * 2); c.closePath(); c.fill();
        c.fillStyle = "#222"; c.beginPath(); c.arc(pp.x + Math.cos(ang - 1.1) * T * 0.2, pp.y + Math.sin(ang - 1.1) * T * 0.2, 2, 0, 7); c.fill();
      }
      // Gespenster
      g.gh.forEach(h => {
        const q = pos(h), r = T * 0.42, bob = h.out ? 0 : Math.sin(g.t * 5 + h.i) * 2; const y = q.y + bob;
        const scared = g.fr > 0 && !h.eyes, blink = scared && g.fr < 2 && Math.floor(g.t * 6) % 2;
        if (!h.eyes) {
          c.fillStyle = scared ? (blink ? "#fff" : "#3b5bff") : GCOL[h.i];
          c.beginPath(); c.arc(q.x, y - 1, r, Math.PI, 0); c.lineTo(q.x + r, y + r); const w = (r * 2) / 4;
          for (let k = 0; k < 4; k++) c.lineTo(q.x + r - w * (k + 0.5), y + r - (k % 2 ? 0 : 4)), c.lineTo(q.x + r - w * (k + 1), y + r);
          c.closePath(); c.fill();
        }
        c.fillStyle = "#fff"; [-1, 1].forEach(s => { c.beginPath(); c.arc(q.x + s * 5, y - 3, 4, 0, 7); c.fill(); });
        c.fillStyle = scared ? "#fff" : "#12203a"; [-1, 1].forEach(s => { c.beginPath(); c.arc(q.x + s * 5 + h.dx * 1.6, y - 3 + h.dy * 1.6, scared ? 1.6 : 2.2, 0, 7); c.fill(); });
        if (scared) { c.fillStyle = "#fff"; c.fillRect(q.x - 5, y + 4, 10, 1.6); }
      });
      if (g.pop) { c.globalAlpha = Math.min(1, g.pop.life * 2); c.fillStyle = "#5eead4"; c.font = "700 14px system-ui"; c.textAlign = "center"; c.fillText(g.pop.t, g.pop.x, g.pop.y - 10 - (0.8 - g.pop.life) * 20); c.globalAlpha = 1; }
      if (g.mode === "clear") { c.fillStyle = "#000a"; c.fillRect(0, H / 2 - 28, W, 56); c.fillStyle = "#ffd23f"; c.font = "800 26px system-ui"; c.textAlign = "center"; c.fillText("Level " + g.level + " geschafft!", W / 2, H / 2 + 9); }
      if (g.mode === "ready") { c.fillStyle = "#ffd23f"; c.font = "800 22px system-ui"; c.textAlign = "center"; c.fillText("Bereit?", W / 2, (HY + 3.4) * T); }
      S.hud(`Punkte ${g.score}`, `Level ${g.level} <span style="color:#ff5d8f">${"♥".repeat(Math.max(0, g.lives))}</span>`);
    }
    // ---------- Steuerung: Wischen oder Pfeiltasten ----------
    let a = null;
    S.cv.addEventListener("pointerdown", e => { S.cv.setPointerCapture(e.pointerId); a = { x: e.clientX, y: e.clientY }; });
    S.cv.addEventListener("pointermove", e => {
      if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return;
      buf = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; g.bt = g.t; a = { x: e.clientX, y: e.clientY };
    });
    const up = () => { a = null; }; S.cv.addEventListener("pointerup", up); S.cv.addEventListener("pointercancel", up);
    const KM = { ArrowRight: [1, 0], d: [1, 0], ArrowLeft: [-1, 0], a: [-1, 0], ArrowDown: [0, 1], s: [0, 1], ArrowUp: [0, -1], w: [0, -1] };
    const kd = e => { if (KM[e.key]) { buf = KM[e.key]; g.bt = g.t; e.preventDefault(); } }; addEventListener("keydown", kd);
    fresh(); g.mode = "wait"; draw();
    S.overlay("Mampfi", "Tippe auf die Pfeiltasten unten oder wische über das Labyrinth, um Mampfi zu steuern. Friss alle Punkte, aber lass dich nicht von den Gespenstern erwischen!", "Los geht's", () => { g.mode = "ready"; g.pause = 1.5; });
    const stop = frame(update);
    return () => { stop(); removeEventListener("keydown", kd); };
  }

  function mount(root, api, fn) {
    let stopper = null, done = false;
    stopper = fn(root, (score, text) => { if (done) return; done = true; setTimeout(() => { if (stopper) stopper(); api.finish(score, text); }, 900); });
    return () => { done = true; if (stopper) stopper(); };
  }

  ARCADE.register({
    id: "mampfer", name: "Mampfi", color: "linear-gradient(145deg,#ffd23f,#ff8a3d)", icon: "🟡", fmt: v => v + " P.",
    desc: "Alle Punkte fressen, Gespenstern ausweichen.",
    help() {
      return `<h2>🟡 So geht Mampfi</h2>
        <p><b>Ziel:</b> Friss alle Punkte im Labyrinth, ohne von einem Gespenst berührt zu werden. Du hast <b>4 Leben</b> ♥, ein weiteres gibt es bei 1500 Punkten.</p>
        <h3>Steuerung</h3>
        <p>Tippe auf die <b>Pfeiltasten</b> unter dem Labyrinth oder wische mit dem Finger in die gewünschte Richtung. Mampfi läuft dann von allein weiter, bis er an eine Wand kommt. Am Computer: Pfeiltasten oder WASD.</p>
        <h3>So funktioniert es</h3>
        <ul><li>Jeder Punkt gibt 10 Punkte.</li>
        <li>Die <b>großen weißen Punkte</b> machen die Gespenster blau: Jetzt kannst du sie fressen (200, 400, 800, 1600 Punkte hintereinander). Gefressene Gespenster laufen als Augen zurück nach Hause.</li>
        <li>Die Gespenster ziehen sich immer mal kurz in ihre Ecken zurück, dann kannst du in Ruhe Punkte sammeln. Mach nach einem Verlust in Ruhe weiter: Vor jedem Start kommt „Bereit?“.</li>
        <li>Sind alle Punkte weg, geht es im nächsten Level etwas schneller weiter.</li></ul>
        <h3>Spielpunkte ⭐</h3>
        <p>Dein Ergebnis geteilt durch 100 (abgerundet), höchstens 300 ⭐.</p>`;
    },
    start(root, api) { return mount(root, api, game); }
  });
})();
