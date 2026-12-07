-- Update 34: Reverse online (jeder am eigenen Handy, mit Einladung).
-- Tabelle reverse_games (Brett als Text aus 64 Zeichen: 0 leer, 1 schwarz, 2 weiss), alle Zuege werden in der Datenbank geprueft.
-- Funktionen: rv_flips, rv_has_move (Hilfen), rv_invite, rv_poll, rv_answer, rv_state, rv_move, rv_forfeit.
-- Punkte: Der Sieger bekommt seine Steine als Ergebnis und Spielpunkte (game 'reverse'), neuer Rekord -> Push (kind 'record').
-- Einladung: Push (kind 'invite', abwaehlbar), Antippen fuehrt in die Spielhalle (tab 'duell').
-- Aufgeben oder Abbruch gibt keine Punkte. Offene Einladungen verfallen nach 3 Minuten, Spiele ohne Zug nach 30 Minuten.
create table if not exists reverse_games (
  id uuid primary key default gen_random_uuid(),
  inviter uuid not null references profiles(id) on delete cascade,
  black uuid not null references profiles(id) on delete cascade,
  white uuid not null references profiles(id) on delete cascade,
  status text not null default 'invite' check (status in ('invite', 'playing', 'done', 'declined', 'cancelled')),
  board text not null default (repeat('0', 27) || '21' || repeat('0', 6) || '12' || repeat('0', 27)),
  turn smallint not null default 1,
  last_move smallint,
  winner uuid references profiles(id) on delete set null,
  msg text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table reverse_games enable row level security;
drop policy if exists reverse_games_read on reverse_games;
create policy reverse_games_read on reverse_games for select using (auth.uid() in (black, white));

create or replace function rv_flips(b text, idx int, p int) returns int[]
language plpgsql immutable as $function$
declare r int := idx / 8; c int := idx % 8; dr int; dc int; y int; x int; tmp int[]; res int[] := '{}'; o text := (3 - p)::text;
begin
  if substr(b, idx + 1, 1) <> '0' then return '{}'; end if;
  for dr in -1..1 loop
    for dc in -1..1 loop
      if dr = 0 and dc = 0 then continue; end if;
      y := r + dr; x := c + dc; tmp := '{}';
      while y between 0 and 7 and x between 0 and 7 and substr(b, y * 8 + x + 1, 1) = o loop
        tmp := tmp || (y * 8 + x); y := y + dr; x := x + dc;
      end loop;
      if coalesce(array_length(tmp, 1), 0) > 0 and y between 0 and 7 and x between 0 and 7 and substr(b, y * 8 + x + 1, 1) = p::text then
        res := res || tmp;
      end if;
    end loop;
  end loop;
  return res;
end $function$;

create or replace function rv_has_move(b text, p int) returns boolean
language plpgsql immutable as $function$
declare i int;
begin
  for i in 0..63 loop
    if substr(b, i + 1, 1) = '0' and coalesce(array_length(rv_flips(b, i, p), 1), 0) > 0 then return true; end if;
  end loop;
  return false;
end $function$;

-- alte Einladungen und liegengebliebene Spiele aufraeumen
create or replace function rv_cleanup() returns void language sql security definer set search_path to 'public' as $function$
  update reverse_games set status = 'cancelled', updated_at = now() where status = 'invite' and created_at < now() - interval '3 minutes';
  update reverse_games set status = 'cancelled', updated_at = now() where status = 'playing' and updated_at < now() - interval '30 minutes';
$function$;

create or replace function rv_invite(p_to uuid, p_inviter_black boolean default true) returns uuid
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); fam uuid := my_family(); g uuid; nm text; ofam uuid; secret text; bl uuid; wh uuid;
begin
  if me is null or fam is null then raise exception 'Nicht angemeldet'; end if;
  if p_to is null or p_to = me then raise exception 'Mitspieler fehlt'; end if;
  select family_id into ofam from profiles where id = p_to and (family_id = fam or family_id in (select linked_families()));
  if ofam is null then raise exception 'Mitspieler nicht gefunden'; end if;
  perform rv_cleanup();
  if exists (select 1 from reverse_games where status in ('invite', 'playing') and (me in (black, white) or p_to in (black, white))) then
    raise exception 'Du oder dein Mitspieler seid gerade schon in einem Reverse-Spiel';
  end if;
  bl := case when p_inviter_black then me else p_to end; wh := case when p_inviter_black then p_to else me end;
  insert into reverse_games(inviter, black, white) values (me, bl, wh) returning id into g;
  begin
    select value into secret from push_config where key = 'hook_secret';
    select name into nm from profiles where id = me;
    perform net.http_post(url := 'https://wpiqwoprnoasuckrdwlr.supabase.co/functions/v1/push-send',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret),
      body := jsonb_build_object('kind', 'invite', 'family_id', ofam, 'actor', me, 'user_ids', to_jsonb(array[p_to]),
        'title', '🎮 ' || coalesce(nm, '?') || ' fordert dich zu Reverse heraus', 'body', 'Tippe hier und nimm in der Spielhalle an. Die Einladung gilt 3 Minuten.', 'tab', 'duell'));
  exception when others then null; end;
  return g;
end $function$;

create or replace function rv_poll() returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); inv jsonb; act jsonb;
begin
  if me is null then return '{}'::jsonb; end if;
  perform rv_cleanup();
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', p.name, 'family', f.name)), '[]'::jsonb) into inv
    from reverse_games g join profiles p on p.id = g.inviter join families f on f.id = p.family_id
    where g.status = 'invite' and g.inviter <> me and me in (g.black, g.white);
  select jsonb_build_object('id', g.id, 'status', g.status, 'mine', g.inviter = me) into act
    from reverse_games g where g.status in ('invite', 'playing') and me in (g.black, g.white) and (g.status = 'playing' or g.inviter = me)
    order by g.created_at desc limit 1;
  return jsonb_build_object('invites', inv, 'active', act);
end $function$;

create or replace function rv_answer(p_game uuid, p_accept boolean) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); g reverse_games%rowtype;
begin
  select * into g from reverse_games where id = p_game for update;
  if not found or me is null or me not in (g.black, g.white) or g.inviter = me then raise exception 'Einladung nicht gefunden'; end if;
  if g.status <> 'invite' then raise exception 'Die Einladung ist abgelaufen'; end if;
  update reverse_games set status = case when p_accept then 'playing' else 'declined' end, updated_at = now() where id = p_game;
end $function$;

create or replace function rv_state(p_game uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); g reverse_games%rowtype; bn text; wn text; bs int; ws int;
begin
  select * into g from reverse_games where id = p_game;
  if not found or me is null or me not in (g.black, g.white) then return null; end if;
  select name into bn from profiles where id = g.black; select name into wn from profiles where id = g.white;
  bs := length(g.board) - length(replace(g.board, '1', '')); ws := length(g.board) - length(replace(g.board, '2', ''));
  return jsonb_build_object('id', g.id, 'status', g.status, 'board', g.board, 'turn', g.turn, 'my_col', case when me = g.black then 1 else 2 end,
    'black_name', bn, 'white_name', wn, 'black_stones', bs, 'white_stones', ws, 'winner', g.winner, 'me', me, 'last_move', g.last_move, 'msg', g.msg, 'inviter', g.inviter);
end $function$;

create or replace function rv_move(p_game uuid, p_idx int) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); g reverse_games%rowtype; col int; fl int[]; nb text; k int; nxt int; turn_new int; msg_new text := null;
        bs int; ws int; win uuid := null; fin boolean := false; wst int; prev int; secret text; nm text; fid uuid; wfam uuid; fam uuid;
begin
  select * into g from reverse_games where id = p_game for update;
  if not found or me is null or me not in (g.black, g.white) then raise exception 'Spiel nicht gefunden'; end if;
  if g.status <> 'playing' then raise exception 'Das Spiel läuft nicht mehr'; end if;
  col := case when me = g.black then 1 else 2 end;
  if g.turn <> col then raise exception 'Du bist nicht dran'; end if;
  if p_idx is null or p_idx < 0 or p_idx > 63 then raise exception 'Ungültiges Feld'; end if;
  fl := rv_flips(g.board, p_idx, col);
  if coalesce(array_length(fl, 1), 0) = 0 then raise exception 'Dort geht es nicht'; end if;
  nb := g.board; nb := overlay(nb placing col::text from p_idx + 1 for 1);
  foreach k in array fl loop nb := overlay(nb placing col::text from k + 1 for 1); end loop;
  nxt := 3 - col;
  if rv_has_move(nb, nxt) then turn_new := nxt;
  elsif rv_has_move(nb, col) then turn_new := col; select name into nm from profiles where id = case when nxt = 1 then g.black else g.white end; msg_new := coalesce(nm, '?') || ' muss aussetzen';
  else fin := true; turn_new := col; end if;
  bs := length(nb) - length(replace(nb, '1', '')); ws := length(nb) - length(replace(nb, '2', ''));
  if fin then
    win := case when bs > ws then g.black when ws > bs then g.white else null end;
    update reverse_games set board = nb, turn = turn_new, last_move = p_idx, status = 'done', winner = win, msg = null, updated_at = now() where id = p_game;
    if win is not null then
      wst := greatest(bs, ws); fam := my_family();
      select family_id into wfam from profiles where id = win;
      select max(score) into prev from arcade_scores where game = 'reverse' and (family_id = fam or family_id in (select linked_families()));
      insert into arcade_scores(family_id, profile_id, game, score, pts) values (wfam, win, 'reverse', wst, wst);
      if prev is not null and wst > prev then
        begin
          select value into secret from push_config where key = 'hook_secret'; select name into nm from profiles where id = win;
          for fid in select fam union select linked_families() loop
            perform net.http_post(url := 'https://wpiqwoprnoasuckrdwlr.supabase.co/functions/v1/push-send',
              headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret),
              body := jsonb_build_object('kind', 'record', 'family_id', fid, 'actor', win, 'title', '🏆 Neuer Rekord: ⚫ Reverse',
                'body', coalesce(nm, '?') || ' hat mit ' || wst || ' Steinen gewonnen (vorher ' || prev || ').'));
          end loop;
        exception when others then null; end;
      end if;
    end if;
  else
    update reverse_games set board = nb, turn = turn_new, last_move = p_idx, msg = msg_new, updated_at = now() where id = p_game;
  end if;
  return rv_state(p_game);
end $function$;

create or replace function rv_forfeit(p_game uuid) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); g reverse_games%rowtype;
begin
  select * into g from reverse_games where id = p_game for update;
  if not found or me is null or me not in (g.black, g.white) then return; end if;
  if g.status = 'invite' then update reverse_games set status = 'cancelled', updated_at = now() where id = p_game;
  elsif g.status = 'playing' then update reverse_games set status = 'done', winner = case when me = g.black then g.white else g.black end, msg = 'aufgegeben', updated_at = now() where id = p_game; end if;
end $function$;

revoke execute on function rv_cleanup() from public, anon, authenticated;
revoke execute on function rv_invite(uuid, boolean), rv_poll(), rv_answer(uuid, boolean), rv_state(uuid), rv_move(uuid, int), rv_forfeit(uuid) from public, anon;
grant execute on function rv_invite(uuid, boolean), rv_poll(), rv_answer(uuid, boolean), rv_state(uuid), rv_move(uuid, int), rv_forfeit(uuid) to authenticated;
-- die alte, nicht mehr gebrauchte Funktion reverse_win (Reverse zu zweit an einem Handy mit Wertung) wird entfernt
drop function if exists reverse_win(uuid, boolean, integer);
