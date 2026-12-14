-- Update 35: Song des Tages auch per Spotify-Link (Tages-Chef).
-- Neue Spalte daily_posts.sp = "track/<22 Zeichen>" (auch album, playlist, episode, show, artist moeglich). post_daily bekommt p_sp (optional, alte Aufrufe gehen weiter).
alter table daily_posts add column if not exists sp text;
drop function if exists post_daily(text, text);
create or replace function post_daily(p_photo text, p_yt text, p_sp text default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare
  me profiles; ord uuid[]; d date := (now() at time zone 'Europe/Berlin')::date;
  n int; chef uuid; pid uuid; yt text := nullif(trim(coalesce(p_yt,'')),''); sp text := nullif(trim(coalesce(p_sp,'')),''); was boolean; pts int := 5;
begin
  select * into me from profiles where id = auth.uid();
  if not found then raise exception 'nicht angemeldet'; end if;
  ord := family_chef_order(me.family_id);
  n := coalesce(array_length(ord,1),0);
  if n = 0 then raise exception 'Kein Tages-Chef eingerichtet'; end if;
  chef := ord[1 + (((d - date '2026-11-15') % n) + n) % n];
  if chef is distinct from me.id then raise exception 'Heute ist jemand anderes Tages-Chef'; end if;
  if yt is not null and yt !~ '^[A-Za-z0-9_-]{11}$' then raise exception 'Ungültiger YouTube-Link'; end if;
  if sp is not null and sp !~ '^(track|album|playlist|episode|show|artist)/[A-Za-z0-9]{22}$' then raise exception 'Ungültiger Spotify-Link'; end if;
  if p_photo is not null then
    if left(p_photo,11) <> 'data:image/' or position(';base64,' in left(p_photo,40)) = 0
       or substr(p_photo, position(',' in p_photo)+1) !~ '^[A-Za-z0-9+/=]+$' or length(p_photo) > 1500000 then
      raise exception 'Ungültiges Bild';
    end if;
  end if;
  if p_photo is null and yt is null and sp is null then raise exception 'Bitte Bild oder Link angeben'; end if;

  insert into daily_posts (family_id, day, author, yt_id, sp, has_photo)
    values (me.family_id, d, me.id, yt, sp, p_photo is not null)
  on conflict (family_id, day) do update
    set yt_id = coalesce(excluded.yt_id, daily_posts.yt_id),
        sp = coalesce(excluded.sp, daily_posts.sp),
        has_photo = daily_posts.has_photo or excluded.has_photo,
        updated_at = now()
  returning id, rewarded into pid, was;

  if p_photo is not null then
    insert into daily_photos (post_id, family_id, data) values (pid, me.family_id, p_photo)
    on conflict (post_id) do update set data = excluded.data;
  end if;

  if not was then
    insert into point_log (family_id, profile_id, points, kind, reason, created_by)
      values (me.family_id, me.id, pts, 'manual', 'Tages-Chef: Bild/Song eingestellt', me.id);
    update daily_posts set rewarded = true where id = pid;
  end if;
  return jsonb_build_object('ok', true, 'points', case when not was then pts else 0 end);
end $function$;
revoke execute on function post_daily(text, text, text) from public, anon;
grant execute on function post_daily(text, text, text) to authenticated;
