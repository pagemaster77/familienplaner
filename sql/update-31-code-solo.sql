-- Update 31: Spielhalle: neues Spiel "Code solo" (Code knacken allein). Ausserdem sind die Spiel-Kennungen
-- der geplanten Spiele (ballon, huehner) schon erlaubt, damit dafuer keine neue Aenderung an der Tabelle noetig ist.
-- Punkte: Ergebnis = (11 - Versuche) * 10, also 10..100; Spielpunkte = Ergebnis / 10 (1..10).
alter table arcade_scores drop constraint arcade_scores_game_check;
alter table arcade_scores add constraint arcade_scores_game_check check (game = any (array['snake','memory','reaktion','flappy','frogger','pong','farben','bonbon','code','breakout','weltraum','codesolo','ballon','huehner']));
create or replace function submit_score(p_game text, p_score integer) returns integer
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); fam uuid := my_family(); pts int;
begin
  if me is null or fam is null then raise exception 'Nicht angemeldet'; end if;
  if exists (select 1 from arcade_scores where profile_id = me and created_at > now() - interval '4 seconds') then raise exception 'Zu schnell – bitte kurz warten'; end if;
  if p_game = 'snake' then
    if p_score is null or p_score < 0 or p_score > 400 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := p_score;
  elsif p_game = 'memory' then
    if p_score is null or p_score < 0 or p_score > 1000 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := p_score / 100;
  elsif p_game = 'reaktion' then
    if p_score is null or p_score < 90 or p_score > 5000 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(10, greatest(0, (600 - p_score) / 50));
  elsif p_game = 'flappy' then
    if p_score is null or p_score < 0 or p_score > 500 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(p_score, 300);
  elsif p_game = 'frogger' then
    if p_score is null or p_score < 0 or p_score > 200 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := p_score * 2;
  elsif p_game = 'pong' then
    if p_score is null or p_score < 0 or p_score > 1000 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(p_score / 2, 300);
  elsif p_game = 'farben' then
    if p_score is null or p_score < 0 or p_score > 100 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(p_score * 2, 200);
  elsif p_game = 'bonbon' then
    if p_score is null or p_score < 0 or p_score > 40000 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(p_score / 100, 300);
  elsif p_game in ('breakout', 'weltraum') then
    if p_score is null or p_score < 0 or p_score > 5000000 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := least(p_score / 50, 300);
  elsif p_game = 'codesolo' then
    if p_score is null or p_score < 10 or p_score > 100 or p_score % 10 <> 0 then raise exception 'Unmoegliches Ergebnis'; end if;
    pts := p_score / 10;
  else raise exception 'Unbekanntes Spiel'; end if;
  insert into arcade_scores(family_id, profile_id, game, score, pts) values (fam, me, p_game, p_score, pts);
  return pts;
end $function$;
