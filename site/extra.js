/* Version 22: Ladebalken, Info-Symbole, rote Reiter, Sprung aus der Push-Meldung, Flammen,
   Weitergeben-Karte und Admin-Schalter für neue Funktionen.
   Diese Datei wird VOR app.js geladen. Sie benutzt S, q, sb, prof, LOAD, render ... aus app.js erst,
   wenn die Funktionen aufgerufen werden (nicht beim Laden). */

/* ---------- Ladebalken beim Start ---------- */
function viewLoading() {
  return `<div class="loadwrap"><div class="loadlogo"><img src="logo.png" alt="" style="width:120px;height:120px;-webkit-mask-image:radial-gradient(circle,#000 62%,transparent 72%);mask-image:radial-gradient(circle,#000 62%,transparent 72%)"></div><div class="loadbar"><i></i></div><div class="sub">Einen Moment, die App wird geladen …</div></div>`;
}

/* ---------- Info-Symbol (eingekreistes i) mit kurzer Anleitung ---------- */
const INFO = {
  mood: () => `<ul><li>Tippe an, wie es dir heute geht. Alle sehen dann einen Ring um dein Bild.</li><li>„Ich möchte reden“ schickt nur den Eltern eine Meldung.</li><li>Für den Eintrag gibt es 5 ⭐, aber nur einmal pro Tag. Um 0 Uhr geht es von vorne los.</li></ul>`,
  todo: () => `<ul><li>Setze den Haken, wenn die Aufgabe erledigt ist. Ein Admin schaut nach und gibt die Punkte frei.</li><li>Mit ✎ änderst du eine Aufgabe, mit × löschst du sie.</li><li>Nichts bei „Für wen?“ gewählt heißt: Die Aufgabe ist für alle.</li><li>Punkte vergibt ein Admin. Aufgaben, die die Kinder selbst anlegen, haben zuerst 0 Punkte.</li>${S.family && S.family.pass_on ? `<li>🃏 Weitergeben: Ist dir eine Aufgabe zugeteilt, kannst du sie für ${S.family.pass_price} ⭐ an jemand anderen abgeben, entweder an eine bestimmte Person oder offen für alle. Wer sie erledigt, bekommt die Punkte der Aufgabe.</li>` : ""}</ul>`,
  rewards: () => `<ul><li>Wer die Punktezahl erreicht, bekommt die Belohnung.</li><li>Ein Admin hakt sie mit „Übergeben“ ab, wenn sie ausgehändigt wurde.</li></ul>`,
  points: () => `<ul><li>Hier stehen die letzten 10 Einträge.</li><li>Mit × blendest du einen Eintrag aus der Liste aus. Die Punkte bleiben erhalten.</li><li>Die Punkte sinken nur, wenn eine Belohnung übergeben wird, eine Weitergeben-Karte benutzt wird oder ein Admin Punkte abzieht.</li></ul>`,
  shop: () => `<ul><li>Tippe ein, was fehlt, und speichere mit +.</li><li>Beim Einkaufen setzt du den Haken. „Erledigte löschen“ räumt die abgehakten Einträge weg.</li><li>Zutaten aus dem Essensplan setzt du dort mit einem Tipp auf die Liste.</li></ul>`,
  meals: () => `<ul><li>Füge einen Link von Chefkoch (oder einer anderen Rezeptseite) ein. Name, Bild und Zutaten werden übernommen.</li><li>Mit Datum kommt das Gericht in den Essensplan. Ohne Datum ist es nur ein Wunsch.</li><li>Unter „Zutaten“ setzt du alles, was fehlt, auf die Einkaufsliste.</li></ul>`,
  cal: () => `<ul><li>Trage unten einen neuen Termin ein.</li><li>Halte einen eigenen Termin lange gedrückt, dann kannst du ihn ändern oder löschen.</li><li>Nach links und rechts wischen blättert durch die Wochen.</li><li>Eigene Google- oder iCloud-Kalender hängst du unter „Familie“ an.</li></ul>`,
  wish: () => `<ul><li>Trag ein, was du dir wünschst. Mit Link und Preis ist es für die anderen leichter.</li><li>Die anderen sehen deine Wünsche und haken ab, was gekauft ist.</li><li>Du siehst diese Haken nicht, so bleibt es eine Überraschung. 🤫</li></ul>`,
  jobs: () => `<ul><li>Jobs vergeben nur Admins. Hier siehst du die Jobs, die für dich bestimmt sind.</li><li>Die Eltern des Empfängers müssen einen Job erst annehmen.</li><li>Die Punkte bekommt der Empfänger, wenn der Auftraggeber die Erledigung bestätigt.</li></ul>`,
  chat: () => `<ul><li>Antippen öffnet den Raum. „${esc(S.family.name)}“ ist nur für eure Familie.</li><li>„Alle Verbundenen“ lesen auch die verbundenen Familien.</li><li>Neue Nachrichten im Familien-Chat kommen als Meldung aufs Handy.</li></ul>`,
  link: () => `<ul><li>Verbundene Familien sehen gegenseitig ihre Wunschlisten und können „Gekauft“ abhaken.</li><li>Sie schreiben im Chat-Raum „Alle Verbundenen“ miteinander, vergeben Jobs und spielen in der Spielhalle gegeneinander.</li><li>Kalender, Aufgaben, Einkauf und der Familien-Chat bleiben privat.</li></ul>`,
  family: () => `<ul><li>Mit dem Einladungscode kommen neue Mitglieder in eure Familie.</li><li>Admins verwalten Punkte, Belohnungen und Einstellungen unter dem ⚙️ oben rechts.</li>${S.family && S.family.flame_on ? `<li>${flameSym()} Unter deinem Bild erscheinen Flammen: die 1. wenn du ${S.family.flame1_days} Tage hintereinander die App öffnest, die 2. wenn du ${S.family.flame2_days} Tage hintereinander etwas tust (Stimmung, Aufgabe, Chat, Spielen), die 3. wenn du ${S.family.flame3_tasks} Aufgaben pro Woche erledigst. Dann steht dein Bild in Flammen. Verpasst du etwas, geht nur die betroffene Flamme aus.</li>` : ""}</ul>`,
  profile: () => `<ul><li>Hier änderst du Name, Farbe und Profilbild.</li><li>Den Kalender-Link bekommst du bei Google (Kalender-Einstellungen → „Geheime Adresse im iCal-Format“) oder bei iCloud (Kalender teilen → „Öffentlicher Kalender“ → Link kopieren).</li></ul>`,
  display: () => `<ul><li>Für das Tablet oder den Bildschirm in der Küche: öffnet die große Übersicht, die sich von selbst aktualisiert.</li></ul>`,
  backup: () => `<ul><li>Jeden Sonntagmorgen wird automatisch eine Sicherung aller Familien-Daten auf dem Server gespeichert. Die letzten 12 bleiben erhalten.</li><li>Hier kannst du zusätzlich jederzeit eine Datei auf dieses Gerät laden.</li></ul>`,
  admin: () => `<ul><li>Diese Seite sehen nur Admins.</li><li>Unter „Freigeben“ bestätigst du erledigte Aufgaben. Erst dann gibt es die Punkte. Bei einer erreichten Belohnung hakst du mit „Übergeben“ ab, dass sie ausgehändigt wurde.</li><li>Tippe auf eine Punktezahl, um sie zu ändern. Aufgaben, die die anderen anlegen, haben zuerst 0 Punkte.</li><li>Chat-Nachrichten löschst du direkt im Chat mit dem kleinen ×.</li><li>Bei „Flammen, Karte &amp; Meldungen“ schaltest du neue Funktionen für eure Familie ein und aus.</li></ul>`,
};
function info(k) {
  const open = !!(S.infoOpen && S.infoOpen[k]); const t = INFO[k]; const txt = typeof t === "function" ? t() : (t || "");
  return `<button type="button" class="ib${open ? " on" : ""}" data-act="info" data-v="${k}" aria-label="Erklärung ${open ? "schließen" : "zeigen"}" title="Erklärung">i</button>${open ? `<div class="infobox"><b>So geht’s</b>${txt}</div>` : ""}`;
}

/* ---------- Roter Reiter bei Neuem ---------- */
const tabSeenKey = k => "tabseen_" + k;
function tabSeen(k) {
  try { const v = localStorage.getItem(tabSeenKey(k)); if (v) return +v; localStorage.setItem(tabSeenKey(k), String(Date.now())); return Date.now(); }
  catch (_e) { return Date.now(); }
}
/* "Neu"-Markierung innerhalb des Reiters: merkt sich beim Öffnen, seit wann etwas neu ist */
function newOpen(k) {
  let raw = null; try { const v = localStorage.getItem(tabSeenKey(k)); raw = v ? +v : null; } catch (_e) { /* egal */ }
  S.newSince = raw ? { [k]: raw } : {};
}
function isNewItem(k, created) {
  if (!S.newSince || S.newSince[k] == null || !S.family || !S.family.red_tabs_on || isDisplay()) return false;
  return tms(created) > S.newSince[k];
}
function tabMark(k) { try { localStorage.setItem(tabSeenKey(k), String(Date.now())); } catch (_e) { /* egal */ } }
const tms = x => new Date(x).getTime();
function tabNew(k) {
  if (!S.me || !S.family || !S.family.red_tabs_on || isDisplay() || k === "home" || k === "family" || k === "meals" || k === "wish") return false;
  const seen = tabSeen(k), me = S.me.id;
  if (k === "todo") return S.tasks.some(t => !t.done && t.created_by !== me && tms(t.created_at) > seen) || S.tasks.some(t => !t.done && t.passed_at && t.passed_by !== me && whoIds(t).includes(me) && tms(t.passed_at) > seen);
  if (k === "shop") return S.shop.some(i => !i.checked && tms(i.created_at) > seen);
  if (k === "chat") return S.msgs.some(m => m.author !== me && tms(m.created_at) > seen);
  if (k === "cal") return S.events.some(e => !e.meetup_id && e.owner !== me && tms(e.created_at) > seen);
  if (k === "jobs") return S.jobs.some(j => jobNeedsMe(j) && tms(j.updated_at || j.created_at) > seen) || S.meetups.some(m => meetNeedsMe(m) && tms(m.created_at) > seen);
  return false;
}

/* ---------- Sprung aus der Push-Meldung: richtiger Reiter, richtige Stelle, kurz blinkend ---------- */
const TAB_KEYS = ["home", "todo", "shop", "meals", "cal", "wish", "jobs", "chat", "family"];
async function goTo(tab, item) {
  if (tab === "duell") { location.href = "spielhalle/"; return; } /* Push "Duell-Einladung": direkt in die Spielhalle */
  if (!TAB_KEYS.includes(tab)) return;
  if (tab !== S.tab || !S.newSince) newOpen(tab);
  S.tab = tab; S.chatRoom = null;
  /* Chat-Push: Die Nachricht verraet, in welchen Chat sie gehoert (nur eigene Familie oder alle verbundenen Familien). Ohne Hinweis: Chat-Liste. */
  if (tab === "chat" && item) {
    const find = () => (S.msgs || []).find(m => String(m.id) === String(item));
    if (!find()) { try { await LOAD.messages(); } catch (_e) { /* egal */ } }
    const m = find(); if (m) S.chatRoom = (m.scope || "family") === "all" ? "all" : "family";
  }
  S.focus = item || null; S.focusTries = 0;
  /* Termin-Push: Der Kalender zeigt nur eine Woche. Darum erst die Woche des Termins aufschlagen, sonst gibt es nichts zum Blinken. */
  if (tab === "cal" && item) {
    try { if (!(S.events || []).some(e => String(e.id) === String(item))) await LOAD.events(); } catch (_e) { /* egal */ }
    const ev = (S.events || []).find(e => String(e.id) === String(item));
    if (ev && ev.starts_at) { const a = startOfDay(new Date()), b = startOfDay(new Date(ev.starts_at)); S.cw = Math.floor(Math.round((b - a) / 864e5) / 7); }
  }
  render(); if (!item) window.scrollTo(0, 0);
}
function applyPending() {
  if (S.pending && S.me && !S.booting) { const p = S.pending; S.pending = null; goTo(p.tab, p.item); }
}
function applyFocus() {
  if (!S.focus) return;
  const el = document.querySelector(`[data-item="${CSS.escape(String(S.focus))}"]`);
  if (!el) { if (++S.focusTries > 4) S.focus = null; return; }
  S.focus = null;
  el.scrollIntoView({ block: "center" });
  if (S.family && S.family.push_blink_on) { el.classList.add("blinkme"); setTimeout(() => el.classList.remove("blinkme"), 10500); }
}

/* ---------- Zurück-Taste: erst zurück zum Home-Reiter ---------- */
let navPushed = false;
window.navSync = () => { if (S.me && S.tab !== "home" && !navPushed) { try { history.pushState({ fp: 1 }, ""); navPushed = true; } catch (_e) { /* egal */ } } };
window.addEventListener("popstate", () => {
  navPushed = false;
  if (!S.me || S.tab === "home") return;
  S.tab = "home"; S.chatRoom = null; S.mtView = null; S.passTask = null; S.focus = null;
  render(); window.scrollTo(0, 0);
});

/* ---------- Flammen ---------- */
const FLAME_SYMS = { flame: "🔥", heart: "❤️", poop: "💩" };
const flameSym = () => FLAME_SYMS[(S.family && S.family.flame_symbol) || "flame"] || "🔥";
function setFlameData() {
  window.FLAME = {
    cfg: S.family,
    st: Object.fromEntries((S.flames || []).map(r => [r.profile_id, r])),
    wk: Object.fromEntries((S.fweek || []).map(r => [r.profile_id, r.n])),
  };
}
const berDay = x => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(x));
const dayGap = x => Math.round((Date.parse(berDay(Date.now())) - Date.parse(berDay(x))) / 864e5);
function flameCount(p) {
  const F = window.FLAME; if (!F || !F.cfg || !F.cfg.flame_on || !p) return null;
  const s = F.st[p.id];
  const f1 = !!(s && s.open_at && dayGap(s.open_at) <= 1 && s.open_streak >= F.cfg.flame1_days);
  const f2 = !!(s && s.act_at && dayGap(s.act_at) <= 1 && s.act_streak >= F.cfg.flame2_days);
  const f3 = (F.wk[p.id] || 0) >= F.cfg.flame3_tasks;
  return { f1, f2, f3, n: (f1 ? 1 : 0) + (f2 ? 1 : 0) + (f3 ? 1 : 0) };
}

/* Uebersicht: was fehlt noch fuer die Flammen? */
function cardFlames() {
  const F = window.FLAME; if (!F || !F.cfg || !F.cfg.flame_on || !S.me) return "";
  const s = F.st[S.me.id], c = F.cfg, sym = flameSym();
  const alive = a => (s && s[a] && dayGap(s[a]) <= 1);
  const o = alive("open_at") ? s.open_streak : 0, a = alive("act_at") ? s.act_streak : 0, w = F.wk[S.me.id] || 0;
  const doneToday = k => s && s[k] && dayGap(s[k]) === 0;
  const row = (ok, text, have, need, hint) => `<div class="flrow${ok ? " ok" : ""}"><span>${ok ? sym : "○"}</span><div><b>${text}</b><small>${ok ? "Geschafft!" : hint}</small></div><em>${Math.min(have, need)}/${need}</em></div>`;
  const left1 = Math.max(0, c.flame1_days - o), left2 = Math.max(0, c.flame2_days - a), left3 = Math.max(0, c.flame3_tasks - w);
  return `<div class="card"><h2>${sym} Deine Flammen</h2>
    ${row(o >= c.flame1_days, "App öffnen", o, c.flame1_days, left1 + " Tag" + (left1 === 1 ? "" : "e") + " noch, jeden Kalendertag einmal öffnen" + (doneToday("open_at") ? " (heute schon ✔)" : ""))}
    ${row(a >= c.flame2_days, "Etwas tun", a, c.flame2_days, left2 + " Tag" + (left2 === 1 ? "" : "e") + " noch: Stimmung, Aufgabe, Chat oder Spiel" + (doneToday("act_at") ? " (heute schon ✔)" : ""))}
    ${row(w >= c.flame3_tasks, "Aufgaben (7 Tage)", w, c.flame3_tasks, left3 + " Aufgabe" + (left3 === 1 ? "" : "n") + " noch diese Woche")}
    <div class="sub" style="margin-top:.4em">Alle drei = dein Bild steht in Flammen. Verpasst du einen Tag, fängt diese Flamme neu an.</div></div>`;
}
window.flameModal = () => {
  if (!S.flameShow) return "";
  const c = cardFlames();
  if (!c) return `<div class="ovl"><div class="card"><h2>Flammen</h2><div class="sub">Die Flammen sind für eure Familie ausgeschaltet.</div><div class="add" style="justify-content:center;margin-top:10px"><button class="btn" data-act="flameClose">Schließen</button></div></div></div>`;
  return `<div class="ovl">${c.slice(0, -6)}<div class="add" style="justify-content:center;margin-top:10px"><button class="btn" data-act="flameClose">Schließen</button></div></div></div>`;
};
window.flameWrap = (html, p, big) => {
  const c = flameCount(p); if (!c || !c.n) return html;
  const key = window.FLAME.cfg.flame_symbol || "flame", sym = FLAME_SYMS[key] || "🔥";
  return `<span class="flw${big ? "" : " sm"}${c.n === 3 ? " fx fx-" + key : ""}" data-s="${sym}">${html}<span class="flr">${[c.f1, c.f2, c.f3].filter(Boolean).map(() => `<i>${sym}</i>`).join("")}</span></span>`;
};
/* Für die Pyramide u. ä.: Anzahl und Symbol der Flammen einer Person */
window.flameInfo = p => {
  const c = flameCount(p); if (!c || !c.n) return { n: 0, sym: "" };
  return { n: c.n, sym: FLAME_SYMS[window.FLAME.cfg.flame_symbol || "flame"] || "🔥" };
};
let flameAt = 0;
async function flameOpen() {
  if (isDisplay() || !S.me) return;
  flameAt = Date.now();
  try { await sb.rpc("flame_open"); await LOAD.flame_state(); render(); } catch (_e) { /* egal */ }
}

/* ---------- Weitergeben-Karte ---------- */
const canPass = t => !!(S.family && S.family.pass_on && !isDisplay() && !t.done && whoIds(t).includes(S.me.id));
const passBtn = t => (canPass(t) ? `<button class="x pass" data-act="passOpen" data-id="${t.id}" title="Weitergeben-Karte benutzen" aria-label="Weitergeben-Karte">🃏</button>` : "");
function passModal() {
  if (!S.passTask || !S.me || !S.family) return "";
  const t = S.tasks.find(x => x.id === S.passTask); if (!t) return "";
  const price = S.family.pass_price, bal = ptsOf(S.me), ok = bal >= price;
  const others = S.profiles.filter(p => p.id !== S.me.id);
  const pick = (v, label, on) => `<button type="button" class="pchip${on ? " on" : ""}" data-act="passPick" data-v="${v}">${label}</button>`;
  return `<div class="ovl"><div class="card passm">
    <div class="ucard"><span class="u-c">🃏</span><span class="u-w">Weitergeben</span><span class="u-p">${price} ⭐</span></div>
    <h2 style="text-align:center">${esc(t.title)}</h2>
    <div class="sub" style="text-align:center">Wer die Aufgabe erledigt, bekommt ${t.points ? t.points + " ⭐" : "keine Punkte"} dafür. Du hast ${bal} ⭐.</div>
    <div class="chips" style="justify-content:center">${pick("open", "🙋 Offen für alle", !S.passTo)}${others.map(p => pick(p.id, esc(p.name), S.passTo === p.id)).join("")}</div>
    <div class="sub" style="text-align:center">${S.passTo ? `${esc(prof(S.passTo)?.name || "?")} muss die Aufgabe übernehmen.` : "Alle anderen sehen die Aufgabe, wer will, erledigt sie."}</div>
    ${ok ? "" : `<div class="err" style="text-align:center">Dafür fehlen dir noch ${price - bal} ⭐.</div>`}
    <div class="add" style="justify-content:center;margin-top:10px"><button class="btn" data-act="passGo" ${ok ? "" : "disabled"}>Karte einsetzen (−${price} ⭐)</button><button class="btn ghost" data-act="passClose">Abbrechen</button></div>
  </div></div>`;
}

/* ---------- Admin: Farbwelt ---------- */
const THEMES = [
  ["standard", "Standard", "Blau und Orange", ["#4a90e2", "#f0a24a", "#10141c"]],
  ["spinne", "Spinnenheld", "Rot und Blau", ["#ff3050", "#5b8cff", "#0c1022"]],
  ["eisen", "Eisenheld", "Rot und Gold", ["#e23a3f", "#f5c02e", "#140d0b"]],
  ["gold", "Gold", "Gold und Champagner", ["#f0c040", "#ffe9a8", "#0e0c07"]],
  ["bronze", "Bronze", "Bronze und Kupfer", ["#d98a3d", "#f0b98a", "#130c07"]],
  ["ozean", "Ozean", "Blau und Hellblau", ["#3b8bff", "#7cc4ff", "#0a1226"]],
];
function applyTheme() {
  const t = (S.me && S.me.theme) || (S.family && S.family.theme) || "standard";
  document.documentElement.dataset.theme = THEMES.some(x => x[0] === t) ? t : "standard";
}
function cardTheme() {
  const cur = (S.me && S.me.theme) || (S.family && S.family.theme) || "standard";
  return `<div class="card"><h2>🎨 Meine Farbwelt</h2>
    <div class="sub" style="margin-bottom:10px">Gilt nur für dich, jeder in der Familie kann seine eigene wählen. Alle Farbwelten sind dunkel.</div>
    <div class="themes">${THEMES.map(([k, n, d, c]) => `<button type="button" class="${cur === k ? "on" : ""}" data-act="setTheme" data-v="${k}" aria-pressed="${cur === k}">
      <span class="sw">${c.map(x => `<i style="background:${x}"></i>`).join("")}</span><b>${n}</b><small>${d}</small></button>`).join("")}</div></div>`;
}

/* Farbwelt der Wandanzeige (getrennt von der App; Standard = die bisherige helle Wand) */
function wallThemes() {
  const cur = (S.family && S.family.wall_theme) || "standard";
  const list = THEMES.map(t => t[0] === "standard" ? ["standard", "Standard", "Hell, wie bisher", ["#2b6cb0", "#2e9d5b", "#eef2f8"]] : t);
  return `<h3 class="sh" style="margin-top:14px">🎨 Farbwelt der Wandanzeige</h3>
    <div class="sub" style="margin-bottom:10px">Gilt nur für das Display, nicht für die App.</div>
    <div class="themes">${list.map(([k, n, d, c]) => `<button type="button" class="${cur === k ? "on" : ""}" data-act="setWallTheme" data-v="${k}" aria-pressed="${cur === k}">
      <span class="sw">${c.map(x => `<i style="background:${x}"></i>`).join("")}</span><b>${n}</b><small>${d}</small></button>`).join("")}</div>
    ${wallColorPick("btn", "Farbe der Tasten", S.family.wall_btn_color)}
    ${wallColorPick("today", "Farbe des heutigen Tages", S.family.wall_today_color)}`;
}

const WALL_SWATCHES = ["#ff2d4d", "#ff8a1f", "#ffc61a", "#22c55e", "#14b8a6", "#22b8ff", "#2f6bff", "#8b5cf6", "#ff4fa3", "#ffffff"];
const hslHex = (h, sat = 90, l = 50) => { sat /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12, a = sat * Math.min(l, 1 - l); const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
function wallColorPick(key, label, col, dflt) {
  const cur = col || "";
  return `<div class="wcp"><div class="wcl"><b>${label}</b><small>${cur ? "eigene Farbe" : "Vorgabe der Farbwelt"}</small></div>
    <div class="wcs">${WALL_SWATCHES.map(c => `<button type="button" class="${cur === c ? "on" : ""}" style="background:${c}" data-act="setWallColor" data-k="${key}" data-v="${c}" aria-label="${c}"></button>`).join("")}</div>
    <input type="range" class="wcr" min="0" max="359" value="${cur ? Math.round(hexHue(cur)) : 200}" data-wallhue="${key}" aria-label="${label}: Farbverlauf">
    <button type="button" class="btn small ghost" data-act="setWallColor" data-k="${key}" data-v="" ${cur ? "" : "disabled"}>Zurücksetzen</button></div>`;
}
function hexHue(hex) { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; }

/* ---------- Admin: Schalter für neue Funktionen ---------- */
function cardSettings() {
  const f = S.family, chk = (n, label) => `<label class="srow"><input type="checkbox" name="${n}" ${f[n] ? "checked" : ""}><span>${label}</span></label>`;
  const num = (n, label, min, max) => `<label class="srow"><span>${label}</span><input class="pt" type="number" name="${n}" min="${min}" max="${max}" value="${f[n]}"></label>`;
  return `<div class="card"><h2>🔥 Flammen, Karte &amp; Meldungen</h2>
    <form data-form="famset">
      <h3 class="sh">Flammen unter dem Profilbild</h3>
      ${chk("flame_on", "Flammen anzeigen")}
      <label class="srow"><span>Symbol</span><select name="flame_symbol">${[["flame", "🔥 Flamme"], ["heart", "❤️ Herz"], ["poop", "💩 Haufen"]].map(([v, l]) => `<option value="${v}" ${f.flame_symbol === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${num("flame1_days", "1. Flamme: App öffnen, Tage hintereinander", 1, 30)}
      ${num("flame2_days", "2. Flamme: etwas tun (Stimmung, Aufgabe, Chat, Spielen), Tage hintereinander", 1, 30)}
      ${num("flame3_tasks", "3. Flamme (Bild in Flammen): erledigte Aufgaben pro Woche", 1, 50)}
      <h3 class="sh">🃏 Weitergeben-Karte</h3>
      ${chk("pass_on", "Karte einschalten")}
      ${num("pass_price", "Preis in Punkten", 0, 1000)}
      <h3 class="sh">Meldungen</h3>
      ${chk("red_tabs_on", "Reiter leuchtet rot, wenn es Neues gibt")}
      ${chk("push_blink_on", "Nach Antippen einer Push-Meldung blinkt der Eintrag")}
      <button class="btn block" style="margin-top:10px">Speichern</button>
    </form>
    <div class="sub" style="margin-top:6px">Gezählt wird in gleitenden 24 Stunden, nicht ab 0 Uhr. Eine Flamme geht aus, wenn man mehr als 48 Stunden nichts getan hat.</div></div>`;
}

/* ---------- Aktionen und Formulare (werden von app.js mit ACT/FORMS zusammen benutzt) ---------- */
const EXTRA_ACT = {
  async setTheme(d) {
    if (!THEMES.some(x => x[0] === d.v)) return;
    const was = S.me.theme; S.me = { ...S.me, theme: d.v }; applyTheme(); render();
    const rows = await sb.from("profiles").update({ theme: d.v }).eq("id", S.me.id).select();
    if (rows.error || !(rows.data || []).length) { S.me = { ...S.me, theme: was }; applyTheme(); render(); toast("Hat nicht geklappt"); }
    else toast("Farbwelt geändert 🎨");
  },
  async setWallTheme(d) {
    if (!THEMES.some(x => x[0] === d.v)) return;
    const was = S.family.wall_theme; S.family = { ...S.family, wall_theme: d.v }; render();
    const rows = await sb.from("families").update({ wall_theme: d.v }).eq("id", S.family.id).select();
    if (rows.error || !(rows.data || []).length) { S.family = { ...S.family, wall_theme: was }; render(); toast(rows.error ? "Hat nicht geklappt" : "Nur Admins dürfen das ändern"); }
    else toast("Wand-Farbwelt geändert 📺 (das Display zieht in ca. 30 Sekunden nach)");
  },
  async setWallColor(d) {
    const col = { btn: "wall_btn_color", today: "wall_today_color" }[d.k]; if (!col) return;
    const v = d.v === "" ? null : d.v; if (v !== null && !/^#[0-9a-f]{6}$/.test(v)) return;
    const was = S.family[col]; S.family = { ...S.family, [col]: v }; render();
    const rows = await sb.from("families").update({ [col]: v }).eq("id", S.family.id).select();
    if (rows.error || !(rows.data || []).length) { S.family = { ...S.family, [col]: was }; render(); toast(rows.error ? "Hat nicht geklappt" : "Nur Admins dürfen das ändern"); }
    else toast("Wand-Farbe geändert 📺");
  },
  info(d) { S.infoOpen[d.v] = !S.infoOpen[d.v]; render(); },
  passOpen(d) { S.passTask = d.id; S.passTo = null; render(); },
  flameOpen() { S.flameShow = true; render(); },
  flameClose() { S.flameShow = false; render(); },
  passClose() { S.passTask = null; S.passTo = null; render(); },
  passPick(d) { S.passTo = d.v === "open" ? null : d.v; render(); },
  async passGo() {
    const id = S.passTask; if (!id) return;
    const to = S.passTo || null, name = to ? (prof(to) || {}).name : null;
    await q(sb.rpc("pass_task", { p_task: id, p_to: to })); // bei einem Fehler zeigt q() die Meldung
    S.passTask = null; S.passTo = null;
    await Promise.all([LOAD.tasks(), LOAD.point_log()]); render();
    toast(name ? `🃏 Weitergegeben an ${name}` : "🃏 Die Aufgabe ist jetzt für alle anderen offen");
  },
};
const EXTRA_FORMS = {
  async famset(f) {
    const n = (k, a, b, d) => { const v = parseInt(f.get(k), 10); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    const patch = {
      flame_on: f.has("flame_on"), flame_symbol: ["flame", "heart", "poop"].includes(f.get("flame_symbol")) ? f.get("flame_symbol") : "flame",
      flame1_days: n("flame1_days", 1, 30, 3), flame2_days: n("flame2_days", 1, 30, 3), flame3_tasks: n("flame3_tasks", 1, 50, 3),
      pass_on: f.has("pass_on"), pass_price: n("pass_price", 0, 1000, 10),
      red_tabs_on: f.has("red_tabs_on"), push_blink_on: f.has("push_blink_on"),
    };
    const rows = await q(sb.from("families").update(patch).eq("id", S.family.id).select());
    if (!rows.length) return toast("Nur Admins dürfen das ändern");
    S.family = { ...S.family, ...patch }; setFlameData(); toast("Gespeichert ✔"); render();
  },
};


/* Regenbogen-Schieber der Wand-Farben: beim Loslassen speichern */
document.addEventListener("change", e => {
  const t = e.target, k = t && t.dataset && t.dataset.wallhue; if (!k) return;
  EXTRA_ACT.setWallColor({ k, v: hslHex(+t.value) });
});

/* Wischen zwischen den Reitern: links = naechster Reiter, rechts = vorheriger.
   Nicht, wenn man in Kalender-Woche, waagerecht scrollbaren Listen, Eingabefeldern, Reglern, Spielen oder Fenstern wischt. */
(() => {
  let st = null;
  const blocked = t => {
    for (let el = t; el && el !== document.body; el = el.parentElement) {
      if (el.matches && el.matches(".calweek,input,textarea,select,canvas,video,[data-noswipe],.tabs")) return true;
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" && !el.matches(".top-wrap")) return true;
      if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 2) return true;
    }
    return false;
  };
  document.addEventListener("touchstart", e => {
    st = null;
    if (e.touches.length !== 1 || !S.me || isDisplay() || !["home", "todo", "shop", "meals", "cal", "wish", "jobs", "chat", "family"].includes(S.tab)) return;
    const x = e.touches[0].clientX; if (x < 28 || x > window.innerWidth - 28) return; /* Rand: Zurueck-Wischen des Handys */
    if (blocked(e.target)) return;
    st = { x, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (!st) return; const t = e.changedTouches[0], dx = t.clientX - st.x, dy = t.clientY - st.y, dt = Date.now() - st.t; st = null;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2 || dt > 700) return;
    if (window.getSelection && String(getSelection()).length) return;
    const keys = TABS.map(x => x[0]), i = keys.indexOf(S.tab), n = i + (dx < 0 ? 1 : -1);
    if (i < 0 || n < 0 || n >= keys.length) return;
    ACT.tab({ v: keys[n] });
  }, { passive: true });
})();

/* ---------- Chat: Sprachnachrichten, Bilder, Dateien ----------
   Dateien liegen im privaten Speicher "chat-files" (max. 5 MB), Pfad <familien-id>/<zufall>.<endung>.
   Lesen darf nur, wer die Nachricht sehen darf. Nach 7 Tagen loescht die Funktion chat-cleanup die Datei (die Nachricht bleibt). */
const ATT = { url: {}, rec: null, sending: false, audio: null, playing: null, busy: false };
const ATT_MAX = 5 * 1024 * 1024, ATT_REC_MAX = 60;
const ATT_MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf", txt: "text/plain", zip: "application/zip", doc: "application/msword", xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation" };
const attIcon = k => (k === "audio" ? "🎤" : k === "image" ? "📷" : "📎");
const attFmt = n => (n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
const attTime = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function attUrl(path) { const e = ATT.url[path]; return e && e.url && Date.now() - e.t < 50 * 60e3 ? e.url : null; }
function attHtml(m) {
  const a = m.attachment; if (!a) return "";
  if (a.gone) return `<div class="att gone">${attIcon(a.kind)} ${a.name ? esc(a.name) + " · " : ""}Anhang abgelaufen</div>`;
  if (a.kind === "audio") {
    const on = ATT.playing === a.path, pct = on && ATT.audio && ATT.audio.duration ? ATT.audio.currentTime / ATT.audio.duration * 100 : 0;
    return `<div class="att aud"><button type="button" class="play" data-act="playAtt" data-path="${esc(a.path)}" aria-label="${on ? "Anhalten" : "Abspielen"}">${on ? "⏸" : "▶"}</button><span class="bar"><i data-bar="${esc(a.path)}" style="width:${pct}%"></i></span><small>${attTime(a.dur || 0)}</small></div>`;
  }
  if (a.kind === "image") {
    const u = attUrl(a.path);
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="attimg" src="${esc(u)}" alt="${esc(a.name || "Bild")}"></a>` : `<div class="att">📷 Bild wird geladen …</div>`;
  }
  return `<button type="button" class="att file" data-act="openAtt" data-path="${esc(a.path)}" data-name="${esc(a.name || "Datei")}">📎 <span><b>${esc(a.name || "Datei")}</b><small>${attFmt(a.size || 0)}</small></span></button>`;
}
function chatComposer(room) {
  if (ATT.rec) return `<div class="add chatbar recbar" id="recbar"><span class="rdot"></span><b id="rect">${attTime((Date.now() - ATT.rec.t0) / 1000)}</b><span class="rhint">Aufnahme läuft · höchstens 1 Minute</span><button type="button" class="ibtn" data-act="recCancel" aria-label="Aufnahme verwerfen">✕</button><button type="button" class="btn" data-act="recSend">➤ Senden</button></div>`;
  if (ATT.sending) return `<div class="add chatbar"><span class="rhint">⏳ Wird gesendet …</span></div>`;
  return `<form class="add chatbar" data-form="msg"><button type="button" class="ibtn" data-act="attPick" aria-label="Bild oder Datei senden">📎</button>
    <input id="mi" name="body" placeholder="${room === "all" ? "An alle verbundenen Familien …" : "Nachricht schreiben …"}" autocomplete="off" required>
    <button type="button" class="ibtn" data-act="recStart" aria-label="Sprachnachricht aufnehmen">🎤</button><button class="btn">Senden</button></form>`;
}
/* Bild-URLs (zeitlich begrenzt) fuer die sichtbaren Bilder holen */
async function attPrefetch() {
  if (ATT.busy || !S.me || S.tab !== "chat") return;
  const now = Date.now(), need = [...new Set((S.msgs || []).filter(m => m.attachment && !m.attachment.gone && m.attachment.kind === "image").map(m => m.attachment.path))]
    .filter(p => { const e = ATT.url[p]; return !attUrl(p) && !(e && e.fail && now - e.t < 60e3); });
  if (!need.length) return;
  ATT.busy = true;
  try { const r = await sb.storage.from("chat-files").createSignedUrls(need, 3600); (r.data || []).forEach(x => { ATT.url[x.path] = { url: x.signedUrl || null, t: now, fail: !x.signedUrl }; }); } catch (_e) { /* unten markiert */ }
  need.forEach(p => { if (!ATT.url[p] || (!ATT.url[p].url && !ATT.url[p].fail)) ATT.url[p] = { url: null, t: now, fail: true }; });
  ATT.busy = false; render();
}
async function attImage(f, max = 1600) {
  let src = null, w = 0, h = 0;
  try { src = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch (_e) { /* naechster Versuch */ }
  if (!src) try { src = await createImageBitmap(f); } catch (_e) { /* naechster Versuch */ }
  if (!src) try { // aelterer Weg ueber ein Bild-Element
    const u = URL.createObjectURL(f); const im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; });
    src = im; URL.revokeObjectURL(u);
  } catch (_e) { return null; }
  w = src.width || src.naturalWidth; h = src.height || src.naturalHeight;
  if (!w || !h) return null;
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return await new Promise(r => c.toBlob(r, "image/jpeg", 0.82));
}
async function attSend(blob, name, mime, kind, dur) {
  if (!blob || blob.size > ATT_MAX) return toast("Die Datei ist zu groß (höchstens 5 MB)");
  ATT.sending = true; render();
  try {
    const ext = kind === "audio" ? (mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm") : kind === "image" && mime === "image/jpeg" ? "jpg" : (name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const path = `${S.me.family_id}/${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from("chat-files").upload(path, blob, { contentType: mime, upsert: false });
    if (up.error) throw up.error;
    const body = kind === "audio" ? "🎤 Sprachnachricht" : kind === "image" ? "📷 Bild" : "📎 " + name;
    const ins = await sb.from("messages").insert({ family_id: S.me.family_id, author: S.me.id, body, scope: S.chatRoom === "all" && S.lprof.length ? "all" : "family", attachment: { path, name, mime, size: blob.size, kind, dur: dur || 0, auto: true } });
    if (ins.error) { try { await sb.storage.from("chat-files").remove([path]); } catch (_e) { /* egal */ } throw ins.error; }
    if (LOAD.messages) await LOAD.messages();
  } catch (e) { toast("Senden hat nicht geklappt: " + (e.message || e)); }
  ATT.sending = false; render();
}
async function attFile(f) {
  try { await attFile2(f); } catch (e) { ATT.sending = false; toast("Anhang: " + (e && e.message || e)); render(); }
}
async function attFile2(f) {
  toast("Datei erhalten: " + (f.name || "Foto") + " (" + Math.round(f.size / 1024) + " KB)");
  const ext = (f.name.split(".").pop() || "").toLowerCase();
  if (f.type.startsWith("image/") && f.type !== "image/gif") {
    const b = await attImage(f); if (!b) return toast("Dieses Bild kann nicht gelesen werden");
    return attSend(b, (f.name || "Bild").replace(/\.\w+$/, "") + ".jpg", "image/jpeg", "image", 0);
  }
  const mime = Object.values(ATT_MIME).includes(f.type) ? f.type : ATT_MIME[ext];
  if (!mime) return toast("Dieser Dateityp wird nicht unterstützt");
  return attSend(f, f.name, mime, mime.startsWith("image/") ? "image" : "file", 0);
}
// Das Auswahlfeld liegt fest ausserhalb der Oberflaeche: beim Zurueckkommen von der Kamera zeichnet die App neu,
// ein Feld mitten im Bildschirm waere dann weg und das Foto ginge verloren.
function attInput() {
  let i = document.getElementById("attIn");
  if (!i) {
    i = document.createElement("input"); i.type = "file"; i.id = "attIn"; i.hidden = true;
    i.accept = "image/*,application/pdf,.doc,.docx,.xls,.xlsx,.pptx,.txt,.zip";
    i.addEventListener("change", () => { const f = i.files && i.files[0]; if (!f) return; attFile(f).finally(() => { try { i.value = ""; } catch (_e) { /* egal */ } }); });
    document.body.appendChild(i);
  }
  return i;
}
document.addEventListener("visibilitychange", () => { if (document.hidden && ATT.rec) { ATT.rec.send = false; try { ATT.rec.mr.stop(); } catch (_e) { /* egal */ } } });
Object.assign(EXTRA_ACT, {
  attPick() { attInput().click(); },
  async recStart() {
    if (ATT.rec) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast("Aufnehmen geht auf diesem Gerät nicht");
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (_e) { return toast("Bitte erlaube dem Browser das Mikrofon"); }
    const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(t => MediaRecorder.isTypeSupported(t)) || "";
    const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const rec = { mr, chunks: [], t0: Date.now(), send: false, mime: (mr.mimeType || type || "audio/webm").split(";")[0] };
    mr.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop()); clearInterval(rec.iv);
      const dur = (Date.now() - rec.t0) / 1000; if (ATT.rec === rec) ATT.rec = null;
      if (rec.send && dur < 0.7) { toast("Zu kurz – halte die Aufnahme etwas länger"); render(); }
      else if (rec.send && rec.chunks.length) attSend(new Blob(rec.chunks, { type: rec.mime }), "Sprachnachricht", rec.mime, "audio", Math.round(dur));
      else render();
    };
    rec.iv = setInterval(() => {
      const el = document.getElementById("rect");
      if (!el) { rec.send = false; try { mr.stop(); } catch (_e) { /* egal */ } return; } /* Chat verlassen: Aufnahme verwerfen */
      const sec = (Date.now() - rec.t0) / 1000; el.textContent = attTime(sec);
      if (sec >= ATT_REC_MAX) { rec.send = true; try { mr.stop(); } catch (_e) { /* egal */ } }
    }, 250);
    ATT.rec = rec; mr.start(); render();
  },
  recSend() { const r = ATT.rec; if (!r) return; r.send = true; try { r.mr.stop(); } catch (_e) { /* egal */ } },
  recCancel() { const r = ATT.rec; if (!r) return; r.send = false; try { r.mr.stop(); } catch (_e) { /* egal */ } },
  async playAtt(d) {
    const p = d.path;
    if (ATT.playing === p && ATT.audio) { ATT.audio.pause(); return; }
    if (ATT.audio) ATT.audio.pause();
    let url = attUrl(p);
    if (!url) {
      const r = await sb.storage.from("chat-files").createSignedUrl(p, 3600);
      if (r.error || !r.data) return toast("Abspielen hat nicht geklappt");
      ATT.url[p] = { url: r.data.signedUrl, t: Date.now() }; url = r.data.signedUrl;
    }
    const au = new Audio(url); ATT.audio = au; ATT.playing = p;
    au.ontimeupdate = () => { const i = document.querySelector(`[data-bar="${CSS.escape(p)}"]`); if (i && au.duration) i.style.width = au.currentTime / au.duration * 100 + "%"; };
    au.onended = au.onpause = () => { if (ATT.audio === au) { ATT.playing = null; render(); } };
    au.play().catch(() => { ATT.playing = null; toast("Abspielen hat nicht geklappt"); render(); }); render();
  },
  async openAtt(d) {
    const r = await sb.storage.from("chat-files").createSignedUrl(d.path, 300, { download: d.name || true });
    if (r.error || !r.data) return toast("Öffnen hat nicht geklappt");
    const a = document.createElement("a"); a.href = r.data.signedUrl; a.rel = "noopener"; a.download = d.name || ""; document.body.appendChild(a); a.click(); a.remove();
  },
});
