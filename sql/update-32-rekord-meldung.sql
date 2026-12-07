-- Update 32: Spielhalle: Meldung aufs Handy bei neuem Rekord.
-- submit_score prueft vor dem Speichern, ob das Ergebnis besser ist als der bisherige Bestwert in diesem Spiel
-- (eigene und verbundene Familien). Wenn ja, geht eine Push-Meldung (kind 'record') an alle Familien dieser Gruppe,
-- ausser an die Person selbst. Wer 'record' in den Benachrichtigungen abgewaehlt hat (push_subs.prefs), bekommt nichts.
-- Der erste Eintrag in einem Spiel ist kein Rekord. Funktion: siehe Migration "rekord_meldung" in Supabase.
create or replace function submit_score(p_game text, p_score integer) returns integer
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); fam uuid := my_family(); pts int; prev int; secret text; nm text; gn text; unit text; fid uuid;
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
  -- bisheriger Bestwert in diesem Spiel (eigene und verbundene Familien), vor dem Speichern
  select max(score) into prev from arcade_scores where game = p_game and (family_id = fam or family_id in (select linked_families()));
  insert into arcade_scores(family_id, profile_id, game, score, pts) values (fam, me, p_game, p_score, pts);
  -- neuer Rekord: Meldung an alle Familien dieser Gruppe (nicht an die Person selbst)
  if prev is not null and p_score > prev then
    begin
      select value into secret from push_config where key = 'hook_secret';
      select name into nm from profiles where id = me;
      gn := case p_game when 'snake' then '🐍 Snake' when 'memory' then '🧠 Memory' when 'flappy' then '🐤 Flappy' when 'frogger' then '🐸 Frogger'
        when 'farben' then '🎨 Farbenspiel' when 'bonbon' then '🍬 Bonbon-Match' when 'breakout' then '🧱 Breakout 2' when 'weltraum' then '🚀 Weltraum-Abwehr'
        when 'codesolo' then '🔓 Code solo' when 'ballon' then '🎈 Ballonjagd' when 'huehner' then '🐔 Hühnerjagd' else p_game end;
      unit := case p_game when 'snake' then ' Äpfel' when 'farben' then ' Runden' when 'codesolo' then ' Punkte' else '' end;
      for fid in select fam union select linked_families() loop
        perform net.http_post(
          url := 'https://wpiqwoprnoasuckrdwlr.supabase.co/functions/v1/push-send',
          headers := jsonb_build_object('Content-Type','application/json','x-hook-secret',secret),
          body := jsonb_build_object('kind','record','family_id',fid,'actor',me,'title','🏆 Neuer Rekord: '||gn,
            'body', coalesce(nm,'?')||' hat '||p_score||unit||' geschafft (vorher '||prev||').'));
      end loop;
    exception when others then null; end;
  end if;
  return pts;
end $function$;
