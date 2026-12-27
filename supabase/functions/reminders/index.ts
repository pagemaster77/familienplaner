// Termin-Erinnerungen per Push: am Vortag um 18 Uhr, 1 Stunde vorher, bei ganztägigen Terminen ab 7:30 Uhr am Tag selbst.
// Läuft alle 5 Minuten (pg_cron). Aufruf nur mit dem geheimen Schlüssel (x-hook-secret).
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TZ = "Europe/Berlin";

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
function parts(d: Date) { const o: Record<string, number> = {}; for (const p of fmt.formatToParts(d)) if (p.type !== "literal") o[p.type] = +p.value; return o; }
function zoned(y: number, m: number, d: number, h: number, mi: number) { // deutsche Uhrzeit -> Zeitpunkt
  const want = Date.UTC(y, m - 1, d, h, mi); let t = want;
  for (let i = 0; i < 2; i++) { const p = parts(new Date(t)); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return new Date(t);
}
const dayKey = (p: Record<string, number>) => p.year * 10000 + p.month * 100 + p.day;
const WEEKS: Record<string, number> = { weekly: 1, biweekly: 2, triweekly: 3 };
const pad = (n: number) => String(n).padStart(2, "0");

// Vorkommen eines (evtl. wiederholten) Termins im Zeitfenster
function occurrences(e: any, from: Date, to: Date): Date[] {
  const s = new Date(e.starts_at); const rec = e.recurrence || "none";
  if (rec === "none") return s >= from && s <= to ? [s] : [];
  const b = parts(s); const out: Date[] = [];
  for (let n = 0; n < 1500; n++) {
    let y = b.year, m = b.month, d = b.day;
    if (WEEKS[rec]) { const t = new Date(Date.UTC(b.year, b.month - 1, b.day + 7 * WEEKS[rec] * n)); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); }
    else {
      const tm = (b.month - 1) + (rec === "monthly" ? n : 12 * n); y = b.year + Math.floor(tm / 12); m = (tm % 12) + 1;
      d = Math.min(b.day, new Date(Date.UTC(y, m, 0)).getUTCDate());
    }
    const occ = zoned(y, m, d, b.hour, b.minute);
    if (occ > to) break;
    if (occ >= from) out.push(occ);
  }
  return out;
}

Deno.serve(async (req: Request) => {
  try {
    const { data: cfg } = await db.from("push_config").select("value").eq("key", "hook_secret").maybeSingle();
    if (!cfg?.value || req.headers.get("x-hook-secret") !== cfg.value) return new Response("forbidden", { status: 403 });

    const now = new Date(); const np = parts(now); const today = dayKey(np);
    const tomorrowP = parts(new Date(zoned(np.year, np.month, np.day, 12, 0).getTime() + 864e5)); const tomorrow = dayKey(tomorrowP);
    const nowMin = np.hour * 60 + np.minute;
    await db.from("reminder_log").delete().lt("sent_at", new Date(now.getTime() - 7 * 864e5).toISOString());

    const { data: events } = await db.from("events").select("id,family_id,title,starts_at,recurrence,all_day,birth_year,created_at,owner").limit(2000);
    const from = new Date(now.getTime() - 3600e3), to = new Date(now.getTime() + 3 * 864e5);
    const cand: { event_id: string; occ: string; kind: string; family_id: string; title: string; body: string; owner: string | null }[] = [];
    for (const e of events ?? []) {
      for (const occ of occurrences(e, from, to)) {
        const op = parts(occ); const ok = dayKey(op); const age = e.birth_year ? op.year - e.birth_year : null;
        const name = age !== null && age > 0 ? `${e.title.trim()} (${age})` : e.title.trim();
        const at = `${pad(op.hour)}:${pad(op.minute)}`; const createdAgo = now.getTime() - new Date(e.created_at).getTime();
        if (e.all_day) {
          if (ok === today && nowMin >= 7 * 60 + 30) cand.push({ event_id: e.id, occ: occ.toISOString(), kind: "day", family_id: e.family_id, title: "📅 Heute", body: name, owner: e.owner ?? null });
        } else {
          const until = occ.getTime() - now.getTime();
          if (until > 0 && until <= 3600e3 && occ.getTime() - new Date(e.created_at).getTime() > 3600e3)
            cand.push({ event_id: e.id, occ: occ.toISOString(), kind: "pre1h", family_id: e.family_id, title: "⏰ In 1 Stunde", body: `${name} – ${at} Uhr`, owner: e.owner ?? null });
          if (ok === tomorrow && np.hour >= 18 && createdAgo > 6 * 3600e3)
            cand.push({ event_id: e.id, occ: occ.toISOString(), kind: "eve", family_id: e.family_id, title: "📅 Morgen", body: `${name} – ${at} Uhr`, owner: e.owner ?? null });
        }
      }
    }
    let sent = 0;
    if (cand.length) {
      // nur neue Erinnerungen (Protokoll verhindert Doppelmeldungen)
      const { data: fresh } = await db.from("reminder_log").upsert(cand.map(c => ({ event_id: c.event_id, occ: c.occ, kind: c.kind })), { onConflict: "event_id,occ,kind", ignoreDuplicates: true }).select();
      const isFresh = new Set((fresh ?? []).map((r: any) => `${r.event_id}|${new Date(r.occ).getTime()}|${r.kind}`));
      // Gleicher Termin mehrfach (z. B. aus einem Treffen: jede Zusage legt einen eigenen Eintrag an) -> nur EINE Meldung je Familie.
      // Gehören alle Einträge einer Person (owner), geht die Meldung nur an diese Personen, sonst an die ganze Familie.
      const groups = new Map<string, { c: typeof cand[0]; owners: Set<string>; anyShared: boolean }>();
      for (const c of cand) {
        if (!isFresh.has(`${c.event_id}|${new Date(c.occ).getTime()}|${c.kind}`)) continue;
        const key = `${c.family_id}|${c.kind}|${new Date(c.occ).getTime()}|${c.body}`;
        const gr = groups.get(key) ?? { c, owners: new Set<string>(), anyShared: false };
        if (c.owner) gr.owners.add(c.owner); else gr.anyShared = true;
        groups.set(key, gr);
      }
      for (const { c, owners, anyShared } of groups.values()) {
        const payload: any = { kind: "event", family_id: c.family_id, actor: null, title: c.title, body: c.body };
        if (!anyShared && owners.size) payload.user_ids = [...owners];
        await fetch(`${URL_}/functions/v1/push-send`, { method: "POST", headers: { "Content-Type": "application/json", "x-hook-secret": cfg.value }, body: JSON.stringify(payload) });
        sent++;
      }
    }
    return new Response(JSON.stringify({ ok: true, candidates: cand.length, sent }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 });
  }
});
