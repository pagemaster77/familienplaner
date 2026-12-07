/* Hühnerjagd (aus dem Spiele-Test übernommen). Tippen = schießen, 60 Sekunden. Alle Figuren sind selbst gezeichnet. */
(() => {
  const { TAU, clamp, rnd, pick, store, rr, frame, shell, burst, stepParts, stepTexts } = KIT;

  function huhn(box, end) {
    const tools = `<button class="big" id="rl" type="button">Nachladen</button>`;
    const S = shell(box, 360, 480, tools), c = S.c, W = 360, H = 480;
    let st, best = +store.get("arc_huhn") || 0, aim = { x: W / 2, y: H / 2, show: false, flash: 0 };
    const hills = [{ y: 330, s: 0.5, col: "#3b7d5a" }, { y: 380, s: 0.75, col: "#2f9d62" }, { y: 440, s: 1.0, col: "#257a4a" }];
    function fresh() { st = { mode: "play", t: 60, score: 0, ammo: 8, rel: 0, ch: [], parts: [], txt: [], sp: 0.4, clock: 0, msg: "", msgT: 0 }; }
    function over() { st.mode = "over"; end(st.score, st.score + " Punkte"); }
    function spawn() { const run = Math.random() < 0.4, dir = Math.random() < 0.5 ? 1 : -1; let o;
      if (run) { const h = pick(hills); o = { run: true, s: h.s, y: h.y - 6 * h.s, dir }; } else { const s = rnd(0.45, 1.15); o = { run: false, s, y: rnd(60, 270), dir, amp: rnd(6, 22) }; }
      o.x = dir > 0 ? -50 : W + 50; o.v = rnd(70, 170) * (0.6 + o.s * 0.5) * (run ? 0.8 : 1); o.ph = rnd(0, 6); o.y0 = o.y; o.dead = false; o.rot = 0; o.vy = 0; st.ch.push(o); }
    const pts = s => s < 0.6 ? 25 : s < 0.9 ? 15 : 10;
    function reload() { if (st.mode !== "play" || st.rel > 0 || st.ammo === 8) return; st.rel = 0.9; }
    box.querySelector("#rl").onclick = reload;
    const kd = e => { if (e.key === "r" || e.key === "R" || e.key === " ") { reload(); e.preventDefault(); } }; addEventListener("keydown", kd);
    S.cv.style.cursor = "none";
    S.cv.addEventListener("pointermove", e => { const p = S.pos(e); aim.x = p.x; aim.y = p.y; aim.show = e.pointerType === "mouse"; });
    S.cv.addEventListener("pointerdown", e => {
      if (st.mode !== "play") return; const p = S.pos(e); aim.x = p.x; aim.y = p.y; aim.flash = 0.25;
      if (st.rel > 0) return; if (st.ammo <= 0) { st.msg = "Nachladen!"; st.msgT = 0.8; return; }
      st.ammo--;
      const order = st.ch.filter(o => !o.dead).sort((a, b) => b.s - a.s);
      for (const o of order) { if (Math.abs(p.x - o.x) <= 26 * o.s + 8 && Math.abs(p.y - (o.y - 8 * o.s)) <= 22 * o.s + 8) { o.dead = true; o.vy = -80; const sc = pts(o.s); st.score += sc; st.txt.push({ x: o.x, y: o.y - 20 * o.s, t: "+" + sc, c: "#fff", life: 0, s: 22 }); burst(st.parts, o.x, o.y - 8, "#f5e6c8", 12, 150); return; } }
      burst(st.parts, p.x, p.y, "#e8e0c8", 6, 70);
    });
    function chicken(o, t) {
      c.save(); c.translate(o.x, o.y); c.rotate(o.rot); c.scale(o.dir * o.s, o.s);
      const flap = o.dead ? 0.8 : o.run ? Math.sin(t * 18 + o.ph) * 0.25 : Math.sin(t * 16 + o.ph) * 0.9;
      if (o.run && !o.dead) { c.strokeStyle = "#e0a63a"; c.lineWidth = 3; const l = Math.sin(t * 18 + o.ph) * 8; c.beginPath(); c.moveTo(-4, 8); c.lineTo(-4 + l, 22); c.moveTo(6, 8); c.lineTo(6 - l, 22); c.stroke(); }
      c.fillStyle = "#1f6f6a"; for (let i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(-24, -8 + i * 6, 12, 4, i * 0.4, 0, TAU); c.fill(); }
      c.fillStyle = "#7a3f1d"; c.beginPath(); c.ellipse(0, -4, 24, 17, 0, 0, TAU); c.fill();
      c.fillStyle = "#a45a2b"; c.beginPath(); c.ellipse(4, 2, 16, 9, 0, 0, TAU); c.fill();
      c.fillStyle = "#7a3f1d"; c.beginPath(); c.ellipse(16, -14, 9, 10, -0.3, 0, TAU); c.fill();
      c.fillStyle = "#e63946"; [0, 1, 2].forEach(i => { c.beginPath(); c.arc(11 + i * 4, -24 + (i === 1 ? -2 : 0), 3.2, 0, TAU); c.fill(); });
      c.beginPath(); c.arc(25, -8, 3, 0, TAU); c.fill();
      c.fillStyle = "#ffb703"; c.beginPath(); c.moveTo(23, -16); c.lineTo(33, -13); c.lineTo(23, -10); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(19, -16, 3, 0, TAU); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(20, -16, 1.5, 0, TAU); c.fill();
      c.save(); c.translate(-2, -8); c.rotate(-flap); c.fillStyle = "#5a2c12"; c.beginPath(); c.ellipse(-4, -6, 18, 8, -0.2, 0, TAU); c.fill(); c.restore();
      c.restore();
    }
    function update(dt, t) {
      t /= 1000;
      if (st.mode === "play") {
        st.clock += dt; st.t -= dt; st.msgT = Math.max(0, st.msgT - dt); aim.flash = Math.max(0, aim.flash - dt);
        if (st.rel > 0) { st.rel -= dt; if (st.rel <= 0) { st.rel = 0; st.ammo = 8; } }
        st.sp -= dt; if (st.sp <= 0 && st.ch.filter(o => !o.dead).length < 8) { spawn(); st.sp = rnd(0.35, 0.9); }
        st.ch.forEach(o => { if (o.dead) { o.vy += 700 * dt; o.y += o.vy * dt; o.rot += o.dir * 7 * dt; o.x += o.dir * 20 * dt; } else { o.x += o.dir * o.v * dt; if (!o.run) o.y = o.y0 + Math.sin(st.clock * 3 + o.ph) * o.amp; } });
        st.ch = st.ch.filter(o => o.dead ? o.y < H + 80 : o.x > -80 && o.x < W + 80);
        if (st.t <= 0) { st.t = 0; over(); }
      }
      draw(dt, t);
    }
    function draw(dt, t) {
      const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, "#5aa9ff"); g.addColorStop(1, "#ffe1b8"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = "#fff6c9"; c.beginPath(); c.arc(290, 70, 28, 0, TAU); c.fill();
      c.fillStyle = "#7d8fb8"; c.beginPath(); c.moveTo(0, 330); c.lineTo(60, 240); c.lineTo(120, 300); c.lineTo(200, 220); c.lineTo(280, 305); c.lineTo(340, 250); c.lineTo(360, 280); c.lineTo(360, 340); c.lineTo(0, 340); c.fill();
      const items = st.ch.map(o => ({ s: o.s, o })); let hi = 0;
      hills.forEach((h, i) => { c.fillStyle = h.col; c.beginPath(); c.moveTo(0, h.y + 10); for (let x = 0; x <= W; x += 20) c.lineTo(x, h.y - 6 * h.s + Math.sin(x * 0.03 + i) * 8 * h.s + 8); c.lineTo(W, H); c.lineTo(0, H); c.fill();
        items.filter(it => (i === hills.length - 1 || it.s <= h.s + 0.001) && it.s > (i ? hills[i - 1].s + 0.001 : 0)).sort((a, b) => a.s - b.s).forEach(it => chicken(it.o, t)); });
      stepParts(c, st.parts, dt, 200); stepTexts(c, st.txt, dt);
      for (let i = 0; i < 8; i++) { c.fillStyle = i < st.ammo ? "#ffd166" : "#ffffff33"; rr(c, 12 + i * 14, H - 30, 8, 18, 3); c.fill(); }
      if (st.rel > 0) { c.fillStyle = "#ffffff55"; rr(c, 12, H - 40, 106, 5, 3); c.fill(); c.fillStyle = "#ffd166"; rr(c, 12, H - 40, 106 * (1 - st.rel / 0.9), 5, 3); c.fill(); }
      if (st.msgT > 0 || (st.ammo === 0 && st.rel === 0 && st.mode === "play")) { c.fillStyle = "#fff"; c.font = "700 22px Space Grotesk, system-ui, sans-serif"; c.textAlign = "center"; c.fillText("Nachladen!", W / 2, H - 60); }
      if (aim.show || aim.flash > 0) { c.strokeStyle = aim.flash > 0 ? "#ff5d8f" : "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(aim.x, aim.y, 14, 0, TAU); c.moveTo(aim.x - 20, aim.y); c.lineTo(aim.x - 6, aim.y); c.moveTo(aim.x + 6, aim.y); c.lineTo(aim.x + 20, aim.y); c.moveTo(aim.x, aim.y - 20); c.lineTo(aim.x, aim.y - 6); c.moveTo(aim.x, aim.y + 6); c.lineTo(aim.x, aim.y + 20); c.stroke(); }
      S.hud(`Zeit ${Math.ceil(st.t)}`, `Punkte ${st.score}`);
    }
    fresh(); st.mode = "wait"; draw(0, 0);
    S.overlay("Hühnerjagd", "Tippe die Hühner an. Kleine, weit entfernte zählen mehr. Du hast 8 Schuss, dann auf Nachladen tippen.", "Los geht's", fresh);
    const stop = frame(update); return () => { stop(); removeEventListener("keydown", kd); };
  }

  /* Spiel in die Spielhalle einhängen: Ende -> kurz warten, dann Ergebnis an die Spielhalle melden (Punkte, Bestenliste) */
  function mount(root, api, fn) {
    let stopper = null, done = false;
    stopper = fn(root, (score, text) => { if (done) return; done = true; setTimeout(() => { if (stopper) stopper(); api.finish(score, text); }, 900); });
    return () => { done = true; if (stopper) stopper(); };
  }

  ARCADE.register({
    id: "huehner", name: "Hühnerjagd", color: "linear-gradient(145deg,#ffb02e,#3b7d5a)", icon: "🐔", fmt: v => v + " P.",
    desc: "60 Sekunden lang Hühner abschießen.",
    help() {
      return `<h2>🐔 So geht Hühnerjagd</h2>
        <p><b>Ziel:</b> Triff in <b>60 Sekunden</b> so viele Hühner wie möglich.</p>
        <h3>So wird gespielt</h3>
        <ul><li>Tippe auf ein Huhn, um zu schießen.</li>
        <li>Kleine Hühner weit hinten bringen <b>25 Punkte</b>, große vorne nur <b>10</b>.</li>
        <li>Du hast <b>8 Schuss</b>. Danach tippe auf <b>Nachladen</b>, das dauert einen Moment.</li></ul>
        <h3>Spielpunkte ⭐</h3>
        <p>Dein Ergebnis geteilt durch 10 (abgerundet), höchstens 200 ⭐.</p>`;
    },
    start(root, api) { return mount(root, api, huhn); }
  });
})();
