/* Spielhalle: eigene Seite (getrennt von der App). Nutzt dieselbe Anmeldung wie die App.
   Spiele melden sich mit ARCADE.register({...}) an (siehe spiele/*.js).
   Spielpunkte sind unabhängig von den Aufgaben-Punkten. */
const ARCADE = (() => {
  const sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  const games = [], $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let me = null, stopGame = null, S = { tab: null, range: 7, view: "punkte" };
  // Online-Anzeige: curGame = Spiel, das ich gerade spiele (null = nur in der Spielhalle). Ping alle 20 Sek., "online" = Ping jünger als 60 Sek.
  let curGame = null, onlineTimer = 0, L = { last: [], online: [] };
  const ping = () => { if (me && !document.hidden) sb.rpc("arcade_ping", { p_game: curGame }).then(() => {}, () => {}); };
  const ago = t => { const m = Math.floor((Date.now() - new Date(t)) / 60000);
    return m < 1 ? "gerade eben" : m < 60 ? `vor ${m} Min` : m < 1440 ? `vor ${Math.floor(m / 60)} Std` : `vor ${Math.floor(m / 1440)} Tg`; };
  const gname = id => { const g = games.find(x => x.id === id); return g ? `${g.icon} ${g.name}` : id; };
  // Zeichnet "Jetzt online" und die Zeile "zuletzt gespielt" unter jedem Spiel neu (ohne die ganze Seite neu zu laden)
  function paintLive() {
    const o = (L.online || []).filter(x => x.profile_id !== me.id), last = L.last || [];
    const box = $("#online");
    if (box) {
      const newest = last.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      box.innerHTML = `<h2>🟢 Jetzt online</h2>` + (o.length
        ? `<div class="onl">${o.map(x => `<span class="who${x.game ? " play" : ""}"><i></i><b>${esc(x.name)}</b> <span class="sub">${x.game ? "spielt " + esc(gname(x.game)) : "in der Spielhalle"}</span></span>`).join("")}</div>`
        : `<div class="sub">Gerade ist sonst niemand in der Spielhalle.</div>`)
        + (newest ? `<div class="sub lastp">🕒 Zuletzt gespielt: <b>${esc(newest.name)}</b> – ${esc(gname(newest.game))}, ${ago(newest.created_at)}</div>` : "");
    }
    games.forEach(g => {
      const e = document.querySelector(`[data-gs="${g.id}"]`); if (!e) return;
      if (g.noscore) { e.innerHTML = `<span>2 Spieler · ohne Wertung</span>`; return; }
      const now = o.filter(x => x.game === g.id), l = last.find(x => x.game === g.id);
      e.innerHTML = (now.length ? `<span class="live">🟢 ${esc(now.map(x => x.name).join(", "))} spielt</span>` : "")
        + (l ? `<span>Zuletzt: ${esc(l.name)}<br>${ago(l.created_at)}</span>` : `<span>Noch nie gespielt</span>`);
    });
  }
  async function loadLive() {
    const [a, b] = await Promise.all([sb.rpc("arcade_online"), sb.rpc("arcade_last")]);
    L = { online: a.data || [], last: b.data || [] };
    if ($("#online")) paintLive();
  }
  const fmt = (g, v) => g.fmt ? g.fmt(v) : g.lower ? v + " ms" : g.id === "snake" ? v + " 🍎" : v + " P.";
  const medal = i => ["🥇", "🥈", "🥉"][i] || i + 1;
  // Einheitliche Tabelle: Rang, Name (mit Familie), Wert. Top 10 (oder max), die eigene Zeile bleibt immer sichtbar.
  const hsTable = (head, rows, max = 10) => {
    if (!rows.length) return `<div class="empty">Noch kein Ergebnis</div>`;
    const mi = rows.findIndex(x => x.id === me.id), row = (x, i) => `<tr class="${x.id === me.id ? "me" : ""}"><td class="rk">${medal(i)}</td><td class="nm">${esc(x.name)}${x.sub ? ` <span class="sub">${esc(x.sub)}</span>` : ""}</td><td class="vl">${esc(x.val)}</td></tr>`;
    const top = rows.slice(0, 3), rest = rows.slice(3, max);
    return `<table class="hs"><thead><tr><th>#</th><th>Name</th><th>${esc(head)}</th></tr></thead><tbody>${top.map(row).join("")}</tbody></table>`
      + (rest.length ? `<details class="more"><summary>Plätze 4–${3 + rest.length} anzeigen</summary><table class="hs"><tbody>${rest.map((x, i) => row(x, i + 3)).join("")}</tbody></table></details>` : "")
      + (mi >= max ? `<table class="hs"><tbody><tr class="gap"><td colspan="3">⋯</td></tr>${row(rows[mi], mi)}</tbody></table>` : "");
  };

  // Ende der Wochen-Challenge: nächster Montag 00:00 (Datenbank zählt Kalenderwochen ab Montag 0 Uhr, Berlin)
  const weekEnd = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return d; };
  const left = () => { let s = Math.max(0, Math.floor((weekEnd() - Date.now()) / 1000)); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); s %= 60;
    return d > 0 ? `${d} Tg ${h} Std ${m} Min` : `${h} Std ${m} Min ${s} Sek`; };
  let tick = 0;
  // Siegertreppchen: Platz 2 links, 1 Mitte, 3 rechts. items: [{name, sub, val}]
  const podium = items => {
    if (!items.length) return "";
    const o = [1, 0, 2].filter(i => items[i]), hh = [0, 118, 84, 62];
    return `<div class="podium">${o.map(i => `<div class="pod p${i + 1}"><div class="who">${i === 0 ? '<span class="crown">👑</span>' : ""}<b>${esc(items[i].name)}</b><span class="sub">${esc(items[i].sub || "")}</span><span class="pv">${esc(items[i].val)}</span></div><div class="step" style="--h:${hh[i + 1]}px">${["🥇", "🥈", "🥉"][i]}</div></div>`).join("")}</div>`;
  };
  // Reverse-Einladungen: in der Spielhalle alle 4 Sekunden nachsehen
  let rvTimer = 0;
  async function rvPoll() {
    const bar = $("#rvbar"); if (!bar) { clearInterval(rvTimer); return; }
    const { data } = await sb.rpc("rv_poll"); if (!data || !$("#rvbar")) return;
    const inv = data.invites || [], act = data.active;
    let h = inv.map(x => `<div class="card rvinv">🎮 <b>${esc(x.name)}</b> <span class="sub">(${esc(x.family)})</span> fordert dich zu Reverse heraus.<div class="btns"><button class="btn" data-a="${x.id}">Annehmen</button><button class="btn ghost" data-d="${x.id}">Ablehnen</button></div></div>`).join("");
    if (!inv.length && act && act.status === "playing") h = `<div class="card rvinv">⚫⚪ Dein Reverse-Spiel läuft noch.<div class="btns"><button class="btn" data-j="${act.id}">Weiterspielen</button></div></div>`;
    if (bar.dataset.h === h) return; bar.dataset.h = h; bar.innerHTML = h;
    bar.querySelectorAll("[data-a]").forEach(x => x.onclick = async () => { const r = await sb.rpc("rv_answer", { p_game: x.dataset.a, p_accept: true }); if (r.error) { bar.innerHTML = `<div class="err">${esc(r.error.message)}</div>`; return; } clearInterval(rvTimer); play("reverse", { join: x.dataset.a }); });
    bar.querySelectorAll("[data-d]").forEach(x => x.onclick = async () => { await sb.rpc("rv_answer", { p_game: x.dataset.d, p_accept: false }); bar.dataset.h = ""; rvPoll(); });
    bar.querySelectorAll("[data-j]").forEach(x => x.onclick = () => { clearInterval(rvTimer); play("reverse", { join: x.dataset.j }); });
  }
  async function lobby() {
    document.documentElement.classList.remove("ingame");
    if (stopGame) { stopGame(); stopGame = null; }
    curGame = null; ping();
    const days = S.range || null, gid = null; // (Spielauswahl per Chips entfaellt: Uebersicht "Spiele" zeigt alle Spiele auf einmal)
    const [mine, fam, ppl, brd, lw] = await Promise.all([sb.rpc("arcade_me"), sb.rpc("arcade_battle", { p_days: days }), sb.rpc("arcade_people", { p_days: days }),
      gid ? sb.rpc("arcade_board", { p_game: gid, p_days: days }) : Promise.resolve({ data: null }), sb.rpc("arcade_last_week")]);
    const boards = S.view === "spiele" ? await Promise.all(games.filter(x => !x.noscore).map(x => sb.rpc("arcade_board", { p_game: x.id, p_days: days }))) : [];
    const champ = (() => { const L = lw.data || [], fm = L.filter(x => x.kind === "family"), pp = L.filter(x => x.kind === "person");
      if (!fm.length) return ""; const d0 = new Date(fm[0].week_from + "T12:00:00"), d1 = new Date(d0.getTime() + 6 * 864e5), df = d => d.getDate() + "." + (d.getMonth() + 1) + ".";
      return `<div class="card champ"><h2>👑 Wochensieger</h2><div class="sub">Letzte Woche (${df(d0)}–${df(d1)})</div><div class="throne"><div class="crw">👑</div><b>${esc(fm[0].name)}</b><span>${fm[0].pts} ⭐ · Familie auf dem Thron</span></div>
        ${fm.slice(1).map(x => `<div class="row"><span class="rank">${x.place === 2 ? "🥈" : "🥉"}</span><div class="grow">${esc(x.name)}</div><span class="val">${x.pts} ⭐</span></div>`).join("")}
        ${pp.length ? `<div class="sub" style="margin:8px 0 4px"><b>🧑 Beste Einzelpersonen</b></div>` + pp.map(x => `<div class="row"><span class="rank">${["🥇", "🥈", "🥉"][x.place - 1]}</span><div class="grow">${esc(x.name)} <span class="sub">(${esc(x.family_name)})</span></div><span class="val">${x.pts} ⭐</span></div>`).join("") : ""}</div>`; })();
    const m = (mine.data && mine.data[0]) || { total: 0, week: 0 };
    const f = fam.data || [], fmax = Math.max(1, ...f.map(x => Number(x.pts)));
    const g = gid && games.find(x => x.id === gid);
    const people = g ? (brd.data || []).map(r => ({ id: r.profile_id, name: r.name, family_name: r.family_name, val: fmt(g, r.best), plays: r.plays })) : (ppl.data || []).map(r => ({ id: r.profile_id, name: r.name, family_name: r.family_name, val: r.pts + " ⭐", plays: r.plays }));
    const mineIdx = people.findIndex(x => x.id === me.id);
    clearInterval(tick);
    const fitems = f.map(x => ({ name: x.family_name, sub: x.players + " Spieler", val: x.pts + " ⭐" })), pitems = people.map(x => ({ name: x.name, sub: x.family_name, val: x.val }));
    $("#arc").innerHTML = `<div class="top"><button class="back" id="home">← App</button><h1>🎮 Spielhalle</h1><span></span></div>
      <div id="rvbar"></div>
      <div class="pts"><span>Hallo <b>${esc(me.name)}</b></span><span>⭐ <b>${m.total}</b> gesamt · <b>${m.week}</b> diese Woche${mineIdx >= 0 ? ` · Platz <b>${mineIdx + 1}</b>` : ""}</span></div>
      <div class="card online" id="online"><h2>🟢 Jetzt online</h2><div class="sub">Lädt …</div></div>
      <div class="card" id="rank"><h2>🏆 Bestenliste</h2>
        <div class="seg"><button data-v="punkte" class="${S.view === "punkte" ? "on" : ""}">⭐ Punkte</button><button data-v="spiele" class="${S.view === "spiele" ? "on" : ""}">🎮 Spiele</button></div>
        <div class="seg s2"><button data-r="7" class="${S.range === 7 ? "on" : ""}">Diese Woche</button><button data-r="0" class="${S.range === 0 ? "on" : ""}">Allzeit</button></div>
        ${S.view === "punkte" ? `${S.range === 7 ? `<div class="chal">🏁 <b>Wochen-Challenge</b><span>endet in <b id="cd">${left()}</b></span></div>` : ""}
          <h3>👪 Familien</h3>${hsTable("Punkte", fitems.map(x => ({ id: "f:" + x.name, name: x.name, sub: x.sub, val: x.val })))}
          <h3>🧑 Einzelpersonen</h3>${hsTable("Punkte", pitems.map((x, i) => ({ id: people[i].id, name: x.name, sub: x.sub, val: x.val })))}`
        : `<div class="sub" style="margin:10px 0 4px">${S.range === 7 ? "Die Besten dieser Woche" : "Die Rekorde aller Zeiten"} in jedem Spiel. Antippen zeigt die Liste.</div>
          ${games.filter(x => !x.noscore).map((x, i) => { const rows = ((boards[i] && boards[i].data) || []).map(r => ({ id: r.profile_id, name: r.name, sub: r.family_name, val: fmt(x, r.best) })), t = rows[0];
            return `<details class="gm"><summary><span class="gi">${x.icon}</span><span class="gn">${esc(x.name)}${t ? `<span class="gt">🥇 ${esc(t.name)} · <b>${esc(t.val)}</b></span>` : `<span class="gt">noch kein Ergebnis</span>`}</span></summary>${hsTable(x.lower ? "Beste Zeit" : "Bestwert", rows)}</details>`; }).join("")}`}
        <div class="sub" style="margin-top:8px">Es zählen die eigene und die verbundenen Familien.</div></div>
      ${champ}
      <div class="card" id="spiele"><h2>Spiele</h2><div class="apps">${games.map(x => `<button class="app" data-g="${x.id}"><span class="icn" style="background:${x.color || "linear-gradient(145deg,#4f8cff,#7a5cff)"}">${x.icon}</span><b>${esc(x.name)}</b><span class="gs" data-gs="${x.id}"></span></button>`).join("")}</div></div>
      <nav class="nav"><button id="n-app">🏠<span>App</span></button><button id="n-rank">🏆<span>Bestenliste</span></button><button id="n-play">🎮<span>Spiele</span></button></nav>`;
    clearInterval(rvTimer); rvPoll(); rvTimer = setInterval(() => { if (!document.hidden) rvPoll(); }, 4000);
    clearInterval(onlineTimer); loadLive(); onlineTimer = setInterval(() => { if (!document.hidden) loadLive(); }, 15000);
    if ($("#cd")) tick = setInterval(() => { const e = $("#cd"); if (e) e.textContent = left(); else clearInterval(tick); }, 1000);
    $("#home").onclick = $("#n-app").onclick = () => (location.href = "../");
    $("#n-rank").onclick = () => $("#rank").scrollIntoView({ behavior: "smooth" });
    $("#n-play").onclick = () => $("#spiele").scrollIntoView({ behavior: "smooth" });
    document.querySelectorAll("[data-g]").forEach(x => (x.onclick = () => play(x.dataset.g)));
    document.querySelectorAll("[data-v]").forEach(x => (x.onclick = () => { S.view = x.dataset.v; S.range = S.view === "spiele" ? 0 : 7; lobby(); }));
    document.querySelectorAll("[data-r]").forEach(x => (x.onclick = () => { S.range = +x.dataset.r; lobby(); }));
  }

  function play(id, opts) {
    const g = games.find(x => x.id === id);
    clearInterval(rvTimer); clearInterval(onlineTimer); curGame = id; ping(); document.documentElement.classList.toggle("ingame", ["snake", "flappy", "frogger", "breakout", "weltraum", "ballon", "huehner", "mampfer"].includes(id));
    $("#arc").innerHTML = `<div class="top"><button class="back" id="back">← Spielhalle</button><h1>${g.icon} ${esc(g.name)}</h1>${g.help ? `<button class="hbtn" id="hp" aria-label="Anleitung" title="Anleitung">ⓘ</button>` : "<span></span>"}</div><div id="stage"></div>`;
    $("#back").onclick = lobby;
    const showHelp = () => {
      const o = document.createElement("div"); o.className = "hlp";
      o.innerHTML = `<div class="hlpbox">${g.help()}<div class="btns"><button class="btn" id="hp-x">Verstanden</button></div></div>`;
      document.body.appendChild(o); o.querySelector(".hlpbox").scrollTop = 0;
      const close = () => { o.remove(); try { localStorage.setItem("arcade_help_" + g.id, "1"); } catch (_e) { /* egal */ } };
      o.querySelector("#hp-x").onclick = close; o.addEventListener("click", e => { if (e.target === o) close(); });
    };
    if (g.help) { $("#hp").onclick = showHelp; try { if (!localStorage.getItem("arcade_help_" + g.id)) setTimeout(showHelp, 400); } catch (_e) { /* egal */ } }
    const run = () => {
      if (stopGame) stopGame();
      let done = false;
      stopGame = g.start($("#stage"), {
        sb, me, esc, opts: opts || {}, leaderboard() { S.tab = g.id; lobby(); },
        async finish(score, text) {
          if (done) return; done = true; // nur ein Ergebnis pro Runde (kein doppeltes Absenden)
          let msg = "", pts = null;
          if (score > 0 || g.lower) {
            let { data, error } = await sb.rpc("submit_score", { p_game: g.id, p_score: score });
            // Sperre "Zu schnell" (4 Sek. zwischen zwei Ergebnissen): kurz warten und nochmal versuchen, statt den Fehler zu zeigen
            if (error && /zu schnell/i.test(error.message || "")) { await new Promise(r => setTimeout(r, 4300)); ({ data, error } = await sb.rpc("submit_score", { p_game: g.id, p_score: score })); }
            if (error) msg = `<div class="err">${esc(error.message)}</div>`; else pts = data;
          }
          $("#stage").innerHTML = `<div class="card result"><div class="big">${g.icon}</div><h2>${esc(text || fmt(g, score))}</h2>
            ${pts !== null ? `<div>+<b style="color:var(--gold)">${pts}</b> Spielpunkte ⭐</div>` : ""}${msg}
            <div class="btns"><button class="btn" id="again">Nochmal</button><button class="btn ghost" id="lb">Bestenliste</button></div></div>`;
          $("#again").onclick = run; $("#lb").onclick = () => { S.tab = g.id; lobby(); };
        }
      });
    };
    run();
  }

  return {
    register(g) { games.push(g); },
    async boot() {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { $("#arc").innerHTML = `<div class="card"><h2>🎮 Spielhalle</h2><p>Bitte melde dich zuerst in der Familien-App an.</p><a class="btn" href="../" style="display:inline-block">Zur App</a></div>`; return; }
      const { data } = await sb.from("profiles").select("id,name,family_id").eq("id", session.user.id).maybeSingle();
      if (!data) { $("#arc").innerHTML = `<div class="card"><p>Dein Profil wurde nicht gefunden.</p><a class="btn" href="../">Zur App</a></div>`; return; }
      me = data;
      setInterval(ping, 20000);
      document.addEventListener("visibilitychange", () => { if (document.hidden) sb.rpc("arcade_leave").then(() => {}, () => {}); else ping(); });
      addEventListener("pagehide", () => { sb.rpc("arcade_leave").then(() => {}, () => {}); });
      lobby();
    }
  };
})();
