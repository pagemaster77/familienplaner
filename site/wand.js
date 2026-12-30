/* Wandkalender – nur Ansicht. Zugang über die geheime Adresse (…/wand.html#k=TOKEN).
   Es wird nichts eingetragen oder geändert. Die Daten kommen von der Funktion "wall-data". */
const REC_WEEKS = { weekly: 1, biweekly: 2, triweekly: 3 }; // Wiederholung in Wochen

const VERSION = "2 (4.11.)";
const $w = document.getElementById("wall");
const store = {
  get: k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ohne Speicher: nach Neustart neu koppeln */ } },
  del: k => { try { localStorage.removeItem(k); } catch (e) { /* egal */ } },
};
let TOKEN = (location.hash.match(/k=([0-9a-f]{32})/) || [])[1] || store.get("wallToken");
if (/^[0-9a-f]{32}$/.test(TOKEN)) store.set("wallToken", TOKEN); else TOKEN = "";
const W = { saver: false, shot: null, badge: { todo: 0, shop: 0, chat: 0 }, data: null, ical: [], view: "cal", wo: 0, live: true, touch: Date.now(), stale: false, pair: null };

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const prof = id => (W.data?.profiles || []).find(p => p.id === id);
const colorOf = c => (/^#[0-9a-fA-F]{6}$/.test(c || "") ? c : "#6b7488");
const safePhoto = u => (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u || "") ? u : "");
const safeUrl = u => (/^https:\/\//i.test(u || "") ? u : "");
function avatar(p, small) {
  if (!p) return `<span class="avatar${small ? " s" : ""}" style="background:#999">?</span>`;
  const ph = safePhoto(p.photo);
  const html = `<span class="avatar${small ? " s" : ""}" style="background:${colorOf(p.color)}">${ph ? `<img src="${ph}" alt="">` : esc(p.avatar || "🙂")}</span>`;
  const wrapped = window.crownWrap ? crownWrap(window.moodWrap ? moodWrap(html, p, !small) : html, p, !!small) : html;
  return flameWrapW(wrapped, p, small);
}
/* Flammen (gleiche Regeln wie in der App, Daten kommen von wall-data) */
const FLAME_SYMS = { flame: "🔥", heart: "❤️", poop: "💩" };
function flameInfoW(p) {
  const F = W.data && W.data.flames; if (!F || !F.cfg || !F.cfg.flame_on || !p) return null;
  const s = (F.st || []).find(r => r.profile_id === p.id), bd = x => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(x)), gap = x => Math.round((Date.parse(bd(Date.now())) - Date.parse(bd(x))) / 864e5);
  const f1 = !!(s && s.open_at && gap(s.open_at) <= 1 && s.open_streak >= F.cfg.flame1_days);
  const f2 = !!(s && s.act_at && gap(s.act_at) <= 1 && s.act_streak >= F.cfg.flame2_days);
  const f3 = ((F.wk || {})[p.id] || 0) >= F.cfg.flame3_tasks, n = (f1 ? 1 : 0) + (f2 ? 1 : 0) + (f3 ? 1 : 0);
  if (!n) return null;
  const key = FLAME_SYMS[F.cfg.flame_symbol] ? F.cfg.flame_symbol : "flame";
  return { f1, f2, f3, n, key, sym: FLAME_SYMS[key] };
}
function flameWrapW(html, p, small) {
  const c = flameInfoW(p); if (!c) return html;
  return `<span class="flw${small ? " sm" : ""}${c.n === 3 ? " fx fx-" + c.key : ""}" data-s="${c.sym}">${html}<span class="flr">${[c.f1, c.f2, c.f3].filter(Boolean).map(() => `<i>${c.sym}</i>`).join("")}</span></span>`;
}

/* ---------- Kalender-Inhalte auswerten (gleiche Logik wie in der App) ---------- */
function parseIcal(text, owner) {
  const lines = text.replace(/\r/g, "").replace(/\n[ \t]/g, "").split("\n");
  const out = []; let ev = null;
  for (const l of lines) {
    if (l === "BEGIN:VEVENT") ev = {};
    else if (l === "END:VEVENT") { if (ev && ev.DTSTART) out.push(ev); ev = null; }
    else if (ev) {
      const i = l.indexOf(":"); if (i < 0) continue;
      const key = l.slice(0, i).split(";")[0]; const val = l.slice(i + 1);
      const allDay = l.slice(0, i).includes("VALUE=DATE") && !l.slice(0, i).includes("DATE-TIME");
      if (key === "DTSTART") { ev.DTSTART = val; ev.allDay = allDay || val.length === 8; }
      else if (key === "DTEND") ev.DTEND = val;
      else if (key === "SUMMARY") ev.SUMMARY = val.replace(/\\,/g, ",").replace(/\\n/g, " ").replace(/\\;/g, ";");
      else if (key === "RRULE") ev.RRULE = val;
    }
  }
  return out.map(e => ({ ...e, owner }));
}
function icalDate(v) {
  const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!m) return null;
  if (m[7]) return new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)));
  return new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
}
function ruleMatches(rule, start, day) {
  const r = Object.fromEntries(rule.split(";").map(x => x.split("=")));
  const s0 = startOfDay(start);
  if (day < s0) return false;
  if (r.UNTIL) { const u = icalDate(r.UNTIL.slice(0, 8)); if (u && day > u) return false; }
  const n = +(r.INTERVAL || 1);
  const diff = Math.round((day - s0) / 864e5);
  const wd = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  switch (r.FREQ) {
    case "DAILY": return diff % n === 0;
    case "WEEKLY": {
      const days = r.BYDAY ? r.BYDAY.split(",").map(x => x.slice(-2)) : [wd[start.getDay()]];
      if (!days.includes(wd[day.getDay()])) return false;
      const monday = d => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
      return Math.round((monday(day) - monday(start)) / 6048e5) % n === 0;
    }
    case "MONTHLY": return day.getDate() === start.getDate() && ((day.getFullYear() - start.getFullYear()) * 12 + day.getMonth() - start.getMonth()) % n === 0;
    case "YEARLY": return day.getDate() === start.getDate() && day.getMonth() === start.getMonth() && (day.getFullYear() - start.getFullYear()) % n === 0;
  }
  return false;
}
function expandIcal(list, from, to) {
  const out = [];
  for (const e of list) {
    const start = icalDate(e.DTSTART); if (!start) continue;
    const end = e.DTEND ? icalDate(e.DTEND) : start;
    const len = end - start;
    const push = d => {
      const s = new Date(d); if (!e.allDay) s.setHours(start.getHours(), start.getMinutes());
      out.push({ title: e.SUMMARY || "(ohne Titel)", start: s, end: new Date(+s + len), allDay: e.allDay, owner: e.owner });
    };
    if (e.RRULE) {
      for (let d = startOfDay(from); d <= to; d.setDate(d.getDate() + 1)) if (ruleMatches(e.RRULE, start, d)) push(new Date(d));
    } else if (end >= from && start <= to) {
      out.push({ title: e.SUMMARY || "(ohne Titel)", start, end, allDay: e.allDay, owner: e.owner });
    }
  }
  return out;
}
function eventsInRange(from, to) {
  const own = [];
  for (const e of W.data?.events || []) {
    const s0 = new Date(e.starts_at); const len = e.ends_at ? new Date(e.ends_at) - s0 : null; const rec = e.recurrence || "none";
    const mk = st => ({ title: e.birth_year && st.getFullYear() > e.birth_year ? `${String(e.title).trim()} (${st.getFullYear() - e.birth_year})` : e.title, start: st, end: len ? new Date(+st + len) : null, owner: e.owner, allDay: !!e.all_day, bd: !!(e.birth_year || (rec === "yearly" && e.all_day)) });
    if (rec === "none") { own.push(mk(s0)); continue; }
    for (let n = 0; n < 1200; n++) {
      let d;
      if (REC_WEEKS[rec]) { d = new Date(s0); d.setDate(d.getDate() + 7 * REC_WEEKS[rec] * n); }
      else {
        const months = rec === "monthly" ? n : 12 * n;
        const y = s0.getFullYear() + Math.floor((s0.getMonth() + months) / 12); const m = (s0.getMonth() + months) % 12;
        d = new Date(y, m, Math.min(s0.getDate(), new Date(y, m + 1, 0).getDate()), s0.getHours(), s0.getMinutes());
      }
      if (d > to) break;
      if ((len ? new Date(+d + len) : d) >= from) own.push(mk(d));
    }
  }
  const ical = expandIcal(W.ical.flatMap(c => parseIcal(c.text, c.owner)), from, to);
  return [...own, ...ical].filter(e => {
    const endEff = e.end && e.end > e.start ? e.end : null;
    return (endEff ? endEff > from : e.start >= from) && e.start <= to;
  }).sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start));
}
function byDay(list) {
  const m = {};
  for (const e of list) {
    const last = startOfDay(e.end && e.end > e.start ? new Date(+e.end - 1) : e.start);
    for (let d = startOfDay(e.start), n = 0; d <= last && n < 31; d.setDate(d.getDate() + 1), n++) (m[dkey(d)] ||= []).push(e);
  }
  return m;
}

/* ---------- Daten holen ---------- */
async function post(body) {
  const r = await fetch(CONFIG.SUPABASE_URL + "/functions/v1/wall-data", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: CONFIG.SUPABASE_ANON_KEY },
    body: JSON.stringify(body),
  });
  if (r.status === 403) throw new Error("invalid");
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "Fehler");
  return j;
}
const call = (what, extra) => post({ token: TOKEN, what, ...(extra || {}) });
/* Die Adresse wurde ungültig gemacht (neue Adresse / ausgeschaltet): neu koppeln */
function lostAccess() { store.del("wallToken"); TOKEN = ""; W.data = null; W.etag = null; W.shotKey = null; W.ical = []; if (location.hash) history.replaceState(null, "", location.pathname); startPairing(); }
/* Profilfotos kommen getrennt und nur bei Aenderung (Schluessel = Person + Foto-Version) */
function attachPhotos() {
  W.pc = W.pc || {}; let need = false;
  (W.data.profiles || []).forEach(p => { if (!p.photo_v) { p.photo = null; return; } const k = p.id + "|" + p.photo_v; if (W.pc[k]) p.photo = W.pc[k]; else need = true; });
  if (!need || W.pcBusy) return;
  W.pcBusy = true;
  call("photos").then(r => { (W.data.profiles || []).forEach(p => { if (p.photo_v && r.photos && r.photos[p.id]) { W.pc[p.id + "|" + p.photo_v] = r.photos[p.id]; p.photo = r.photos[p.id]; } }); W.pcBusy = false; render(); }).catch(() => { W.pcBusy = false; });
}
async function loadCore() {
  if (!TOKEN) return;
  try {
    const r = await call("core", { etag: W.etag || null }); W.stale = false;
    if (r.same && W.data) { W.data.at = new Date().toISOString(); } // nichts Neues: Daten behalten, kaum Datenverbrauch
    else { const old = W.data; W.data = r; W.etag = r.etag || null; attachPhotos(); announce(old, W.data); loadShot(); }
  }
  catch (e) { if (e.message === "invalid") return lostAccess(); W.stale = true; }
  render();
}

/* Kopplung per Code: Display zeigt einen 6-stelligen Code, der Admin gibt ihn in der App ein */
function startPairing() {
  let nonce = store.get("wallNonce");
  if (!/^[0-9a-f]{32}$/.test(nonce)) { nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join(""); store.set("wallNonce", nonce); }
  W.pair = { code: "", msg: "" };
  clearInterval(startPairing.t);
  let first = true;
  const step = async () => {
    try {
      const r = await post({ what: first ? "pair_start" : "pair_poll", nonce }); first = false;
      if (r.status === "ok") { clearInterval(startPairing.t); TOKEN = r.token; store.set("wallToken", TOKEN); store.del("wallNonce"); W.pair = null; init(); return; }
      if (r.status === "expired") first = true; // abgelaufen: nächster Durchgang holt einen neuen Code
      W.pair.code = r.code || W.pair.code; W.pair.msg = "";
    } catch (e) { W.pair.msg = "Keine Verbindung – es wird weiter versucht …"; }
    render();
  };
  step(); startPairing.t = setInterval(step, 3000);
}
async function loadIcal() {
  if (!TOKEN) return;
  try { W.ical = (await call("ical")).ical || []; } catch (e) { if (e.message === "invalid") return lostAccess(); }
  render();
}

/* ---------- Ansichten ---------- */
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]; // nach getDay()
function weekStart() {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + W.wo * 7);
  return d;
}
/* Live-Ansicht: heute steht in der Mitte (3 Tage zurück, 3 Tage voraus). Wischen/Pfeile: jeweils 7 Tage weiter oder zurueck (ohne Luecke). */
function rangeStart() {
  const d = startOfDay(new Date()); d.setDate(d.getDate() - 3 + W.wo * 7); return d; // Blaettern immer in 7-Tage-Schritten ab der Live-Ansicht: keine Tage gehen verloren
}
/* Töne der Wandanzeige (selbst erzeugt, leise). An/Aus im Menü; nachts stumm. */
const SND = { ctx: null, gain: 8, on: () => store.get("wallSnd") !== "0" };
function beep(kind) {
  if (!SND.on() || W.night || (W.data && nightActive())) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = SND.ctx = SND.ctx || new AC(); if (c.state === "suspended") c.resume();
    const t = c.currentTime;
    const tone = (f0, f1, at, dur, vol, type = "sine") => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(Math.min(0.95, vol * SND.gain), t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      o.connect(g); g.connect(c.destination); o.start(t + at); o.stop(t + at + dur + 0.02);
    };
    if (kind === "tick") tone(1400, 900, 0, 0.06, 0.07);
    else if (kind === "next") { tone(500, 1100, 0, 0.18, 0.06, "triangle"); }
    else if (kind === "prev") { tone(1100, 500, 0, 0.18, 0.06, "triangle"); }
    else if (kind === "today") { tone(700, 700, 0, 0.08, 0.06); tone(990, 990, 0.09, 0.12, 0.06); }
    else if (kind === "msg") { tone(880, 880, 0, 0.12, 0.08); tone(1320, 1320, 0.13, 0.22, 0.08); }                  // Chat: heller Zweiklang
    else if (kind === "ding") { tone(660, 660, 0, 0.45, 0.09); tone(523, 523, 0.5, 0.7, 0.09); }                      // Termin: Ding-Dong
    else if (kind === "blubb") { tone(300, 650, 0, 0.14, 0.09); }                                                     // neu auf Liste: Blubb
    else if (kind === "coin") { tone(1175, 1175, 0, 0.07, 0.07, "square"); tone(1568, 1568, 0.07, 0.3, 0.07, "square"); } // Punkte: Muenze
  } catch (e) { /* Ton ist nur Zugabe */ }
}

/* Klingeltöne bei Neuem (nur wenn schon Daten da waren): Chat > Punkte > neu auf Liste. Mehrere nacheinander. */
function announce(old, cur) {
  if (!old || !cur) return;
  const ids = (a, f = () => true) => new Set((a || []).filter(f).map(x => x.id));
  const oldMsg = ids(old.messages), oldSh = ids(old.shopping), oldTk = ids(old.tasks), oldAp = ids(old.tasks, t => t.approved);
  const q = [];
  const wasHelp = new Set((old.profiles || []).filter(p => moodOf(p) === "help").map(p => p.id));
  if ((cur.profiles || []).some(p => moodOf(p) === "help" && !wasHelp.has(p.id))) q.push("ding");
  const cnt = (a, o, f = () => true) => (a || []).filter(x => !o.has(x.id) && f(x)).length;
  const bump = (v, n) => { if (n > 0 && W.view !== v) W.badge[v] += n; };
  bump("chat", cnt(cur.messages, oldMsg)); bump("shop", cnt(cur.shopping, oldSh)); bump("todo", cnt(cur.tasks, oldTk, t => !t.done));
  if ((cur.messages || []).some(m => !oldMsg.has(m.id))) q.push("msg");
  if ((cur.tasks || []).some(t => t.approved && oldTk.has(t.id) && !oldAp.has(t.id))) q.push("coin");
  if ((cur.shopping || []).some(x => !oldSh.has(x.id)) || (cur.tasks || []).some(t => !oldTk.has(t.id) && !t.done)) q.push("blubb");
  q.forEach((k, i) => setTimeout(() => beep(k), i * 700));
}
/* Termin-Erinnerung: bis 10 Minuten vorher einmal "Ding-Dong" (nur Termine mit Uhrzeit) */
const dinged = new Set();
function checkSoonEvents() {
  if (!W.data) return;
  const now = new Date(), to = new Date(+now + 10 * 60000);
  for (const e of eventsInRange(now, to)) {
    if (e.allDay || e.start < now || e.start > to) continue;
    const k = e.title + "|" + +e.start; if (dinged.has(k)) continue;
    dinged.add(k); beep("ding"); break;
  }
}
setInterval(checkSoonEvents, 30000);

/* Bild des Tages: wird nur geholt, wenn es neu oder geaendert ist. Es erscheint klein im Eck oben links im Kalender;
   Antippen zeigt es 3 Minuten gross (nochmal tippen schliesst es). Der Kalender bleibt sonst immer vorne. */
const SAVER_MS = 180000;
async function loadShot() {
  const d = W.data && W.data.daily;
  if (!d || !d.has_photo) { W.shot = null; return; }
  const key = d.id + "|" + d.updated_at;
  if (W.shotKey === key) return; // schon geholt (auch wenn es kein gueltiges Bild war): nicht alle 30 s neu laden
  try { const r = await call("daily_photo"); W.shotKey = key; W.shot = r.data && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.data) ? { key, src: r.data } : null; } catch (e) { /* naechster Versuch in 30 s */ }
}
const wantSaver = () => !!(W.data && W.shot && !nightActive() && (W.saverUntil || 0) > Date.now() && !(W.data.profiles || []).some(p => moodOf(p) === "help"));

function goCal(dir) { // dir: -1 / +1 = Woche zurück / vor, 0 = heute (Live-Ansicht)
  if (dir === 0) { W.live = true; W.wo = 0; return; }
  W.wo += dir; W.live = W.wo === 0;
}
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7);
}
function chip(e, p) {
  const c = colorOf(p?.color);
  const multi = e.end && e.end > e.start && dkey(new Date(+e.end - 1)) > dkey(e.start);
  const til = multi ? ` <small>bis ${new Date(+e.end - 1).getDate()}.${new Date(+e.end - 1).getMonth() + 1}.</small>` : "";
  return `<div class="chip" style="--c:${c};--bg-c:${c}22">${e.allDay ? "" : `<b>${fmtTime(e.start)}</b>`}${esc(e.title)}${til}</div>`;
}
/* Wetter (Gladbeck) von open-meteo.com: ohne Schluessel, alle 2 Stunden neu. W.wx[datum] = {c: Wettercode, hi, lo, r: Regen-%} */
const WX_ICON = c => c === 0 ? "☀️" : c <= 2 ? "🌤️" : c === 3 ? "☁️" : c <= 48 ? "🌫️" : c <= 57 ? "🌦️" : c <= 67 ? "🌧️" : c <= 77 ? "🌨️" : c <= 82 ? "🌧️" : c <= 86 ? "🌨️" : "⛈️";
async function loadWeather() {
  try {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=51.57&longitude=6.98&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&past_days=7&forecast_days=14");
    const j = await r.json(), d = j.daily, wx = {};
    (d.time || []).forEach((t, i) => { wx[t] = { c: d.weather_code[i], hi: Math.round(d.temperature_2m_max[i]), lo: Math.round(d.temperature_2m_min[i]), r: d.precipitation_probability_max[i] }; });
    W.wx = wx; if (W.data) render();
  } catch (e) { /* ohne Wetter geht es auch */ }
}
loadWeather(); setInterval(loadWeather, 2 * 3600 * 1000);
/* Geburtstage der naechsten 14 Tage als schmale Leiste ueber dem Kalender */
/* Countdown bis zum Geburtstag unter dem Namen (die Wandanzeige bekommt nur Monat und Tag, nie das Geburtsjahr) */
function bdCount(p) {
  if (!p.bd || !/^\d\d-\d\d$/.test(p.bd)) return "";
  const m = +p.bd.slice(0, 2) - 1, dd = +p.bd.slice(3), t = new Date(); t.setHours(0, 0, 0, 0);
  let n = new Date(t.getFullYear(), m, dd); if (n < t) n = new Date(t.getFullYear() + 1, m, dd);
  const days = Math.round((n - t) / 864e5);
  return `<small class="bdc${days <= 7 ? " near" : ""}${days === 0 ? " now" : ""}">${days === 0 ? "🎂 Heute!" : days === 1 ? "🎂 morgen" : "🎂 noch " + days + " Tage"}</small>`;
}
function bdBar() {
  const t0 = startOfDay(new Date()), t1 = new Date(+t0 + 14 * 864e5);
  const l = eventsInRange(t0, t1).filter(e => e.bd).sort((a, b) => a.start - b.start).slice(0, 3);
  if (!l.length) return "";
  const part = e => { const n = Math.round((startOfDay(e.start) - t0) / 864e5); return `<b>${esc(e.title)}</b> ${n === 0 ? "heute 🎉" : n === 1 ? "morgen" : "in " + n + " Tagen"}`; };
  return `<div class="bdbar">🎂 ${l.map(part).join(" &nbsp;·&nbsp; ")}</div>`;
}
function viewCal() {
  const mon = rangeStart();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(mon); d.setDate(d.getDate() + i); return d; });
  const end = new Date(days[6]); end.setHours(23, 59, 59, 999);
  const map = byDay(eventsInRange(mon, end));
  const people = [...(W.data.profiles || [])];
  const known = new Set(people.map(p => p.id));
  const hasShared = Object.values(map).some(l => l.some(e => !known.has(e.owner)));
  const rows = hasShared ? [...people, { id: null, name: "Alle", color: "#6b7488", avatar: "👪" }] : people;
  const todayK = dkey(new Date());
  let html = bdBar() + `<div class="grid" style="grid-template-columns:minmax(7em,13%) repeat(7,minmax(0,1fr));grid-template-rows:auto repeat(${Math.max(rows.length, 1)},minmax(0,1fr))">`;
  html += `<div class="corner">${W.shot ? `<button class="pod" data-shot="1" aria-label="Bild des Tages groß anzeigen"><img src="${W.shot.src}" alt=""><span class="podc">👑 ${esc(((W.data.profiles || []).find(p => p.id === W.data.chef) || {}).name || "Bild des Tages")}</span></button>` : ""}</div>`;
  days.forEach(d => {
    const k = dkey(d); const we = d.getDay() === 0 || d.getDay() === 6; const di = window.dayInfo ? dayInfo(d) : {};
    html += `<div class="dayh${k === todayK ? " today" : ""}${k < todayK ? " past" : ""}${we ? " we" : ""}${di.holiday ? " hol" : di.ferien ? " fer" : ""}"><span class="wd">${DAYS[d.getDay()]}</span><b class="dn">${d.getDate()}</b><small>${d.toLocaleDateString("de-DE", { month: "short" })}</small>${di.holiday ? `<small class="hn">${esc(di.holiday)}</small>` : ""}${(() => { const w = W.wx && W.wx[k]; return w ? `<small class="wx">${WX_ICON(w.c)} ${w.hi}°<i>/${w.lo}°</i>${w.r >= 40 ? ` <i>💧${w.r}%</i>` : ""}</small>` : ""; })()}</div>`;
  });
  for (const p of rows) {
    html += `<div class="person" data-pid="${p.id}">${avatar(p)}<div class="pnw"><span class="pn">${esc(p.name)}</span>${bdCount(p)}</div></div>`;
    for (const d of days) {
      const list = (map[dkey(d)] || []).filter(e => (p.id ? e.owner === p.id : !known.has(e.owner)));
      const shown = list.slice(0, 6);
      const k = dkey(d); const we = d.getDay() === 0 || d.getDay() === 6; const di = window.dayInfo ? dayInfo(d) : {};
      html += `<div class="cell${k === todayK ? " today" : ""}${k < todayK ? " past" : ""}${we ? " we" : ""}${di.holiday ? " hol" : di.ferien ? " fer" : ""}">${shown.map(e => chip(e, p)).join("")}${list.length > 6 ? `<div class="more">+${list.length - 6} weitere</div>` : ""}</div>`;
    }
  }
  if (days.some(d => dkey(d) === todayK)) html += `<div class="todaybox"></div>`; // dicker Rahmen um den heutigen Tag (Lage: placeTodayBox)
  return html + `</div>`;
}
function viewTodo() {
  const people = W.data.profiles; const tasks = W.data.tasks;
  const col = (title, p, list) => `<div class="card"><h2>${p ? avatar(p, true) : "👪"} ${esc(title)}${p ? ` <span class="pts">⭐ ${p.points}</span>` : ""}</h2>
    ${list.length ? list.map(t => `<div class="row"><span class="grow${t.done ? " done" : ""}">${esc(t.title)}</span>${t.done && !t.approved ? `<span class="pts">⏳</span>` : t.points ? `<span class="pts">+${t.points}</span>` : ""}</div>`).join("") : `<span class="muted">Nichts offen 🎉</span>`}</div>`;
  const known = new Set(people.map(p => p.id));
  // Eine Aufgabe kann mehreren Mitgliedern gehören (assignees); ältere Einträge nutzen assigned_to.
  const ids = t => (t.assignees && t.assignees.length ? t.assignees : t.assigned_to ? [t.assigned_to] : []);
  const shared = tasks.filter(t => !ids(t).some(id => known.has(id)));
  const cols = people.map(p => col(p.name, p, tasks.filter(t => ids(t).includes(p.id))));
  if (shared.length || !people.length) cols.push(col("Für alle", null, shared));
  return `<div class="cards">${cols.join("")}</div>`;
}
function viewShop() {
  const items = W.data.shopping;
  const open = items.filter(i => !i.checked), done = items.filter(i => i.checked);
  const li = i => `<div class="item${i.checked ? " done" : ""}">${i.checked ? "✔" : "☐"} ${esc(i.title)}${i.amount ? ` <span class="muted">· ${esc(i.amount)}</span>` : ""}</div>`;
  return `<div class="card" style="flex:1;min-height:0"><h2>🛒 Einkaufsliste <span class="muted">${open.length} offen</span></h2>
    <div class="cols">${open.length ? open.map(li).join("") : `<span class="muted">Alles erledigt 🎉</span>`}${done.map(li).join("")}</div></div>`;
}
function viewMeals() {
  const base = startOfDay(new Date());
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() + i); return d; });
  const wd = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const cards = days.map((d, i) => {
    const k = dkey(d); const m = W.data.meals.filter(x => x.plan_date === k);
    const body = m.length ? m.map(x => { const u = safeUrl(x.image_url);
      return `${u ? `<div class="img" style="background-image:url('${esc(u)}')"></div>` : ""}<div class="t">${esc(x.title)}</div>`; }).join("") : `<div class="empty">–</div>`;
    return `<div class="meal${i === 0 ? " today" : ""}"><div class="d">${wd[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.</div>${body}</div>`;
  }).join("");
  const wishes = W.data.meals.filter(x => !x.plan_date);
  return `<div class="meals">${cards}</div>${wishes.length ? `<div class="muted" style="margin-top:.5em">Wünsche: ${wishes.map(x => esc(x.title)).join(" · ")}</div>` : ""}`;
}
function viewChat() {
  const ms = W.data.messages.slice(-10);
  return `<div class="chat">${ms.length ? ms.map(m => { const p = prof(m.author); const d = new Date(m.created_at);
    return `<div class="msg">${avatar(p)}<div class="bubble"><small>${esc(p?.name || "?")} · ${d.getDate()}.${d.getMonth() + 1}. ${fmtTime(d)}</small>${esc(m.body)}</div></div>`; }).join("") : `<span class="muted">Noch keine Nachrichten.</span>`}</div>`;
}

const VIEWS = [["cal", "📅", "Kalender", viewCal], ["todo", "✅", "To-Do", viewTodo], ["shop", "🛒", "Einkauf", viewShop], ["meals", "🍽️", "Essen", viewMeals], ["chat", "💬", "Chat", viewChat]];

/* Nachtmodus: zwischen NIGHT_FROM und NIGHT_TO Uhr wird der Bildschirm dunkel, sobald 60 s niemand getippt hat. Antippen weckt ihn. */
const NIGHT_FROM = 22, NIGHT_TO = 6, NIGHT_IDLE = 60000;
const isNight = (d = new Date()) => d.getHours() >= NIGHT_FROM || d.getHours() < NIGHT_TO;
const nightActive = () => !!W.data && isNight() && Date.now() - W.touch > NIGHT_IDLE;

/* Belohnung erreicht -> Fanfare + Konfetti (einmal pro Belohnung); nachts still */
function checkRewards() {
  if (!W.data || !Array.isArray(W.data.rewards) || !window.celebrate) return;
  const pr = id => (W.data.profiles || []).find(p => p.id === id);
  const reached = W.data.rewards.filter(r => !r.claimed && pr(r.profile_id) && (pr(r.profile_id).points || 0) >= r.points);
  const ids = reached.map(r => r.id); let seen = null;
  try { seen = JSON.parse(store.get("rwSeen") || "null"); } catch (e) { /* egal */ }
  const keep = list => store.set("rwSeen", JSON.stringify(list));
  if (!Array.isArray(seen)) return keep(ids); // erster Start: nichts feiern
  const fresh = reached.filter(r => !seen.includes(r.id));
  keep(seen.filter(id => ids.includes(id)).concat(fresh.map(r => r.id)));
  if (fresh.length && !nightActive()) celebrate(fresh.map(r => `${pr(r.profile_id).name}: „${r.title}“`));
}

function render() {
  { const t = (W.data && W.data.family && W.data.family.theme) || "standard"; if (t === "standard") delete document.documentElement.dataset.wt; else document.documentElement.dataset.wt = t; }
  { // frei gewaehlte Farben (Tasten, heutiger Tag); ohne Wert gilt die Farbwelt
    const f = (W.data && W.data.family) || {}, root = document.documentElement, ok = c => typeof c === "string" && /^#[0-9a-f]{6}$/.test(c);
    const txt = c => (0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16)) > 160 ? "#10131c" : "#fff";
    if (ok(f.btn)) { root.dataset.bc = "1"; root.style.setProperty("--btn-c", f.btn); root.style.setProperty("--btn-t", txt(f.btn)); } else { delete root.dataset.bc; root.style.removeProperty("--btn-c"); root.style.removeProperty("--btn-t"); }
    if (ok(f.today)) { root.style.setProperty("--green", f.today); root.style.setProperty("--green-glow", f.today + "66"); root.style.setProperty("--today-text", txt(f.today)); } else { ["--green", "--green-glow", "--today-text"].forEach(n => root.style.removeProperty(n)); }
  }
  window.CHEF_ID = (W.data && W.data.chef) || null;
  if (W.data && TOKEN && !nightActive() && wantSaver()) {
    W.saver = true; W.night = false;
    const now = new Date(), cf = (W.data.profiles || []).find(p => p.id === W.data.chef);
    $w.innerHTML = `<div class="saver"><img src="${W.shot.src}" alt=""><div class="scap">👑 Bild des Tages${cf ? " von " + esc(cf.name) : ""}</div><div class="sclock">${fmtTime(now)}</div><div class="shint">Tippen zum Schließen</div></div>`;
    return;
  }
  W.saver = false;
  if (W.data && TOKEN && nightActive()) {
    W.night = true;
    const now = new Date();
    $w.innerHTML = `<div class="nightscr"><b>${fmtTime(now)}</b><span>${now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</span></div>`;
    return;
  }
  W.night = false;
  if (!TOKEN) {
    const c = W.pair?.code || "";
    $w.innerHTML = `<div class="center pair"><div><div class="muted">Wandkalender koppeln</div>
      <div class="code">${c ? esc(c.slice(0, 3) + " " + c.slice(3)) : "…"}</div>
      <p>In der Familien-App öffnen: <b>Familie → Wandanzeige</b><br>und diesen Code eingeben.</p>
      <p class="muted">${esc(W.pair?.msg || "Der Code ist 15 Minuten gültig und erneuert sich selbst.")}</p></div></div>`;
    return;
  }
  if (!W.data) { $w.innerHTML = `<div class="center">Lade …</div>`; return; }
  const now = new Date();
  const mon = rangeStart(); const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
  const kwOf = new Date(+mon + 3 * 864e5); // Kalenderwoche der mittleren Spalte
  const range = `KW ${isoWeek(kwOf)} · ${mon.getDate()}.${mon.getMonth() + 1}. – ${sun.getDate()}.${sun.getMonth() + 1}.${sun.getFullYear()}${W.live ? "" : " · nicht heute"}`;
  const cur = VIEWS.find(v => v[0] === W.view) || VIEWS[0];
  if (W.badge[W.view]) W.badge[W.view] = 0;
  const nav = W.view === "cal" ? `<button class="btn nav" data-go="prev">‹</button><button class="btn nav" data-go="today">Heute</button><button class="btn nav" data-go="next">›</button>` : "";
  $w.innerHTML = `<div class="head">
      <div class="title">${esc(W.data.family?.name || "Familie")}</div>
      ${W.view === "cal" ? `<div class="range">${range}</div>` : ""}${nav}
      ${(W.data.profiles || []).filter(p => moodOf(p) === "help").map(p => `<span class="helpbar">🆘 ${esc(p.name)} möchte reden</span>`).join("")}
      ${W.stale ? `<span class="stale">keine Verbindung</span>` : ""}
      <div class="grow"></div>
      <div class="buttons">${VIEWS.map(v => `<button class="btn${v[0] === W.view ? " on" : ""}${W.badge[v[0]] > 0 ? " blink" : ""}" data-view="${v[0]}">${v[1]}<span class="lbl">${v[2]}</span>${W.badge[v[0]] > 0 ? `<i class="bdg">${W.badge[v[0]]}</i>` : ""}</button>`).join("")}</div>
      <div class="clock"><b>${fmtTime(now)}</b><span>${now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</span></div>
    </div><div class="view">${cur[3]()}</div><div class="foot">Stand ${W.data.at ? fmtTime(new Date(W.data.at)) : ""} Uhr${(() => { const cf = (W.data.profiles || []).find(p => p.id === W.data.chef); return cf ? `<span style="margin-left:1.2em">👑 Tages-Chef heute: <b>${esc(cf.name)}</b></span>` : ""; })()}<span class="grow"></span><button class="btn fsb" data-fs>${document.fullscreenElement ? "Vollbild beenden" : "Vollbild"}</button></div>${pfModal()}`;
  placeTodayBox();
  checkRewards();
}


/* ---------- Profil-Fenster (Tipp auf einen Namen): Flammen, Spielwoche, Sternzeichen, Horoskop, Spruch ---------- */
const ZOD = [["01-20", "Wassermann", "♒", "aquarius"], ["02-19", "Fische", "♓", "pisces"], ["03-21", "Widder", "♈", "aries"], ["04-20", "Stier", "♉", "taurus"], ["05-21", "Zwillinge", "♊", "gemini"], ["06-22", "Krebs", "♋", "cancer"], ["07-23", "Löwe", "♌", "leo"], ["08-23", "Jungfrau", "♍", "virgo"], ["09-23", "Waage", "♎", "libra"], ["10-23", "Skorpion", "♏", "scorpio"], ["11-22", "Schütze", "♐", "sagittarius"], ["12-22", "Steinbock", "♑", "capricorn"]];
const zodOf = bd => { if (!bd || !/^\d\d-\d\d$/.test(bd)) return null; let z = ZOD[ZOD.length - 1]; for (const x of ZOD) if (bd >= x[0]) z = x; return z; };
const GAME_NAMES = { ballon: "🎈 Ballonjagd", bonbon: "🍬 Bonbon-Match", breakout: "🧱 Breakout 2", codesolo: "🔓 Code solo", farben: "🎨 Farbenspiel", flappy: "🐤 Flappy", frogger: "🐸 Frogger", huehner: "🐔 Hühnerjagd", mampfer: "🟡 Mampfi", memory: "🧠 Memory", reverse: "⚫ Reverse", snake: "🐍 Snake", weltraum: "🚀 Weltraum-Abwehr" };
function pfFlames(p) {
  const F = W.data && W.data.flames; if (!F || !F.cfg || !F.cfg.flame_on) return "";
  const c = F.cfg, s = (F.st || []).find(r => r.profile_id === p.id), sym = ({ flame: "🔥", heart: "❤️", poop: "💩" })[c.flame_symbol] || "🔥";
  const bd = x => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(x)), gap = x => Math.round((Date.parse(bd(Date.now())) - Date.parse(bd(x))) / 864e5);
  const alive = k => !!(s && s[k] && gap(s[k]) <= 1), o = alive("open_at") ? s.open_streak : 0, a = alive("act_at") ? s.act_streak : 0, w = (F.wk || {})[p.id] || 0;
  const row = (t, have, need, hint) => { const ok = have >= need; return `<div class="pfrow${ok ? " ok" : ""}"><span>${ok ? sym : "○"}</span><div><b>${t}</b><small>${ok ? "Geschafft!" : hint}</small></div><em>${Math.min(have, need)}/${need}</em></div>`; };
  const l1 = Math.max(0, c.flame1_days - o), l2 = Math.max(0, c.flame2_days - a), l3 = Math.max(0, c.flame3_tasks - w);
  return `<div class="pfbox"><h3>${sym} Flammen</h3>${row("App öffnen", o, c.flame1_days, `noch ${l1} Tag${l1 === 1 ? "" : "e"}`)}${row("Etwas tun", a, c.flame2_days, `noch ${l2} Tag${l2 === 1 ? "" : "e"}: Stimmung, Aufgabe, Chat oder Spiel`)}${row("Aufgaben (7 Tage)", w, c.flame3_tasks, `noch ${l3} Aufgabe${l3 === 1 ? "" : "n"} diese Woche`)}</div>`;
}
function pfModal() {
  const f = W.pf; if (!f) return "";
  const p = (W.data.profiles || []).find(x => x.id === f.id); if (!p) return "";
  const z = zodOf(p.bd), i = f.info;
  const g = i && i.games, top = g ? Object.entries(g.per).sort((a, b) => b[1] - a[1]).slice(0, 3) : [];
  const games = !i ? `<div class="pfmuted">Lade …</div>` : !g || !g.total ? `<div class="pfmuted">Diese Woche noch nicht gespielt.</div>` : `<div class="pfbig"><b>${g.total}</b> Spiel${g.total === 1 ? "" : "e"} · <b>${g.pts}</b> ⭐</div><div class="pfmuted">${top.map(([k, n]) => `${esc(GAME_NAMES[k] || k)} (${n}×)`).join(" · ")}</div>`;
  const horo = !z ? `<div class="pfmuted">Sternzeichen und Horoskop erscheinen, sobald ${esc(p.name)} den Geburtstag im Profil einträgt.</div>`
    : !i ? `<div class="pfmuted">Lade …</div>` : i.horo ? `<p class="pftext">${esc(i.horo.text)}</p>${i.horo.lang === "en" ? `<div class="pfmuted">(Übersetzung gerade nicht möglich, Text auf Englisch)</div>` : ""}` : `<div class="pfmuted">Das Horoskop ist gerade nicht erreichbar.</div>`;
  const q = i && i.quote ? `<p class="pftext">„${esc(i.quote.text)}“</p>${i.quote.author ? `<div class="pfmuted">– ${esc(i.quote.author)}</div>` : ""}` : `<div class="pfmuted">${i ? "Der Spruch des Tages ist gerade nicht erreichbar." : "Lade …"}</div>`;
  return `<div class="pfovl" data-pfclose="1"><div class="pfcard"><button class="pfx" data-pfclose="1" aria-label="Schließen">✕</button>
    <div class="pfhead">${avatar(p)}<div><div class="pfname">${esc(p.name)}</div>${z ? `<div class="pfsign">${z[2]} ${z[1]}</div>` : ""}</div></div>
    <div class="pfgrid"><div>${pfFlames(p)}<div class="pfbox"><h3>🎮 Spielwoche</h3>${games}</div></div>
    <div>${z ? `<div class="pfbox"><h3>${z[2]} Tageshoroskop ${z[1]}</h3>${horo}</div>` : `<div class="pfbox"><h3>🔮 Horoskop</h3>${horo}</div>`}<div class="pfbox"><h3>💬 Spruch des Tages</h3>${q}</div></div></div></div></div>`;
}
async function pfOpen(id) {
  const p = (W.data.profiles || []).find(x => x.id === id); if (!p) return;
  W.pf = { id, info: null }; render();
  const z = zodOf(p.bd);
  try { const r = await call("profile_info", { pid: id, sign: z ? z[3] : null }); if (W.pf && W.pf.id === id) { W.pf.info = r; render(); } }
  catch (e) { if (W.pf && W.pf.id === id) { W.pf.info = { games: null, quote: null, horo: null }; render(); } }
}
document.addEventListener("click", e => {
  const t = e.target; if (!t.closest) return;
  if (W.pf) { const c = t.closest("[data-pfclose]"); if (c && (c === t || c.classList.contains("pfx"))) { W.pf = null; render(); } return; }
  const pe = t.closest(".person[data-pid]"); if (pe && !W.night && !W.saver) pfOpen(pe.dataset.pid);
});

/* Versteckt: 5x schnell auf die Uhr tippen -> Gipfelstürmer-Pyramide */
const pyrTap = pyrTrigger(() => showPyramid((W.data?.profiles || []).map(p => ({ name: p.name, color: colorOf(p.color), avatar: p.avatar, photo: safePhoto(p.photo), points: p.points, ...(c => (c ? { flameN: c.n, flameSym: c.sym } : {}))(flameInfoW(p)) }))));
document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".clock")) pyrTap(); });
/* Verstecktes Menü: 1x auf den Familiennamen oben links tippen -> Seite neu laden / Kiosk beenden / Rechner neu starten.
   "Kiosk beenden" und "Neustart" erledigt ein kleines Hilfsprogramm auf dem Pi (nur lokal erreichbar, Port 8765). */
const HELPER = "http://127.0.0.1:8765/cmd";
async function helperCmd(cmd) {
  const r = await fetch(HELPER, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ cmd }) });
  if (!r.ok) throw new Error("helper");
}
function openMenu() {
  if (document.querySelector(".wmenu")) return;
  const el = document.createElement("div"); el.className = "wmenu";
  el.innerHTML = `<div class="wbox"><h3>Menü</h3><div class="wmsg"></div>
    <button class="btn" data-m="snd">${SND.on() ? "🔊 Töne: an (tippen = aus)" : "🔇 Töne: aus (tippen = an)"}</button>
    <button class="btn" data-m="reload">🔄 Seite neu laden</button>
    <button class="btn" data-m="exit">🖥️ Kiosk beenden</button>
    <button class="btn" data-m="reboot">⏻ Rechner neu starten</button>
    <button class="btn ghost" data-m="close">Abbrechen</button></div>`;
  document.body.appendChild(el);
  const msg = t => { el.querySelector(".wmsg").textContent = t; };
  const close = () => { clearTimeout(tm); el.remove(); };
  const tm = setTimeout(close, 20000);
  let armed = false;
  el.addEventListener("click", async e => {
    W.touch = Date.now();
    const m = e.target.closest("[data-m]")?.dataset.m;
    if (!m) { if (e.target === el) close(); return; }
    if (m === "close") return close();
    if (m === "reload") return location.reload();
    if (m === "snd") { store.set("wallSnd", SND.on() ? "0" : "1"); e.target.textContent = SND.on() ? "🔊 Töne: an (tippen = aus)" : "🔇 Töne: aus (tippen = an)"; beep("tick"); return; }
    if (m === "reboot" && !armed) { armed = true; e.target.textContent = "⏻ Wirklich neu starten? Nochmal tippen"; return; }
    try { msg(m === "exit" ? "Kiosk wird beendet …" : "Neustart …"); await helperCmd(m); }
    catch (err) { msg("Hilfsprogramm auf dem Pi nicht erreichbar."); }
  });
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".head .title")) openMenu(); });
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".btn,.head .title"); if (b && !b.dataset.go && !b.closest(".wmenu") && !b.matches("[data-m]")) beep("tick"); }, true);

/* Vollbild: blendet Fenstertitel und Pi-Taskleiste aus. Einschalten und Beenden per Antippen (unten rechts).
   Nach einem Neustart genügt ein beliebiges Antippen, dann geht es wieder ins Vollbild (der Browser erlaubt es nur nach einer Berührung). */
const inFs = () => !!document.fullscreenElement;
async function fsOn() { store.set("wallFs", "1"); try { await document.documentElement.requestFullscreen({ navigationUI: "hide" }); } catch (e) { /* nicht möglich */ } }
async function fsOff() { store.set("wallFs", "0"); try { if (inFs()) await document.exitFullscreen(); } catch (e) { /* egal */ } render(); }
document.addEventListener("fullscreenchange", () => { if (!inFs()) store.set("wallFs", "0"); render(); });
document.addEventListener("click", e => {
  if (e.target.closest && e.target.closest("[data-fs]")) return;
  if (store.get("wallFs") === "1" && !inFs()) fsOn();
}, true);

function placeTodayBox() {
  const box = document.querySelector(".todaybox"), h = document.querySelector(".dayh.today"), g = document.querySelector(".grid");
  if (!box || !h || !g) return;
  box.style.left = h.offsetLeft - 1 + "px"; box.style.top = "0px"; box.style.width = h.offsetWidth + 2 + "px"; box.style.height = g.clientHeight + "px";
}
window.addEventListener("resize", placeTodayBox);

/* Nur Umschalten der Ansicht (kein Eintragen). Nach 90 s ohne Berührung zurück zur Live-Ansicht. */
document.addEventListener("click", e => {
  W.touch = Date.now();
  if (e.target.closest("[data-fs]")) { inFs() ? fsOff() : fsOn(); return; }
  const v = e.target.closest("[data-view]"), g = e.target.closest("[data-go]");
  if (v) { W.view = v.dataset.view; render(); }
  if (g) { const d = g.dataset.go === "today" ? 0 : g.dataset.go === "next" ? 1 : -1; beep(d === 0 ? "today" : d > 0 ? "next" : "prev"); goCal(d); render(); }
});
/* Wischen im Kalender: nach links = nächste Woche, nach rechts = vorherige Woche.
   Pointer-Events: funktionieren mit Touch, Stift und Maus – auch bei Touch-Monitoren, die sich wie eine Maus melden. */
let swp = null;
document.addEventListener("pointerdown", e => { const wasNight = W.night || W.saver; W.touch = Date.now(); if (wasNight) { if (W.saver) W.saverUntil = 0; W.swallow = Date.now(); render(); return; } swp = W.view === "cal" && (e.isPrimary !== false) ? { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY } : null; }, true);
document.addEventListener("pointermove", e => { if (swp) { swp.lx = e.clientX; swp.ly = e.clientY; } }, true);
const swipeEnd = e => {
  if (!swp) return;
  const x = e.type === "pointercancel" ? swp.lx : e.clientX, y = e.type === "pointercancel" ? swp.ly : e.clientY;
  const dx = x - swp.x, dy = y - swp.y; swp = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) { W.touch = Date.now(); beep(dx < 0 ? "next" : "prev"); goCal(dx < 0 ? 1 : -1); render(); }
};
document.addEventListener("pointerup", swipeEnd, true);
document.addEventListener("pointercancel", swipeEnd, true);
document.addEventListener("click", e => { const pod = e.target.closest && e.target.closest("[data-shot]"); if (pod && W.shot && Date.now() - (W.swallow || 0) >= 500) { W.saverUntil = Date.now() + SAVER_MS; beep("tick"); render(); return; } });
document.addEventListener("click", e => { if (Date.now() - (W.swallow || 0) < 500) { e.stopPropagation(); e.preventDefault(); } }, true);
setInterval(() => { if (W.data && wantSaver() !== W.saver) render(); }, 3000);
/* Nach 90 s ohne Berührung zurück zur Live-Ansicht (Kalender, heute in der Mitte) */
setInterval(() => {
  if (W.data && (W.view !== "cal" || !W.live) && Date.now() - W.touch > 90000) { W.view = "cal"; W.wo = 0; W.live = true; render(); }
}, 3000);
setInterval(render, 30000);

function init() {
  loadCore().then(loadIcal);
  clearInterval(init.a); clearInterval(init.b);
  init.a = setInterval(loadCore, 15000);
  init.b = setInterval(loadIcal, 10 * 60 * 1000);
}
if (TOKEN) init(); else startPairing();
render();

/* Bildschirm anlassen */
async function keepAwake() { try { await navigator.wakeLock?.request("screen"); } catch (e) { /* nicht überall möglich */ } }
keepAwake();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") keepAwake(); });
