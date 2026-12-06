// Raeumt Chat-Anhaenge auf: Dateien aelter als 7 Tage werden geloescht, die Nachricht bleibt mit "Anhang abgelaufen".
// Laeuft taeglich (pg_cron). Aufruf nur mit dem geheimen Schluessel (x-hook-secret).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const DAYS = 7;

Deno.serve(async (req: Request) => {
  try {
    const { data: cfg } = await db.from("push_config").select("value").eq("key", "hook_secret").maybeSingle();
    if (!cfg?.value || req.headers.get("x-hook-secret") !== cfg.value) return new Response("forbidden", { status: 403 });

    const cutoff = Date.now() - DAYS * 864e5;
    const bucket = db.storage.from("chat-files");
    const paths: string[] = [];
    const { data: top } = await bucket.list("", { limit: 1000 });
    for (const f of top ?? []) {
      if (f.id) continue; // Ordner (eine je Familie) haben keine id
      const { data: files } = await bucket.list(f.name, { limit: 1000 });
      for (const o of files ?? []) if (o.id && o.created_at && new Date(o.created_at).getTime() < cutoff) paths.push(`${f.name}/${o.name}`);
    }
    let removed = 0;
    for (let i = 0; i < paths.length; i += 100) {
      const { data } = await bucket.remove(paths.slice(i, i + 100));
      removed += (data ?? []).length;
    }
    // Nachrichten mit abgelaufenem Anhang kennzeichnen (Text bleibt; auto = Text war nur der Platzhalter)
    const { data: ms } = await db.from("messages").select("id,attachment").not("attachment", "is", null).lt("created_at", new Date(cutoff).toISOString()).limit(2000);
    let marked = 0;
    for (const m of ms ?? []) {
      if (m.attachment?.gone) continue;
      await db.from("messages").update({ attachment: { gone: true, kind: m.attachment?.kind ?? "file", name: m.attachment?.name ?? "", auto: !!m.attachment?.auto } }).eq("id", m.id);
      marked++;
    }
    return new Response(JSON.stringify({ ok: true, removed, marked }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 });
  }
});
