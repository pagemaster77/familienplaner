-- 30.12.: Flammen-Serien nach Kalendertagen (Europe/Berlin). Angewendet als Migration "flammen_kalendertage".
create or replace function public.flame_bump(p_profile uuid, p_act boolean)
returns void language plpgsql security definer set search_path to 'public' as $function$
declare fam uuid; st flame_state%rowtype; today date := (now() at time zone 'Europe/Berlin')::date; d int;
begin
  select family_id into fam from profiles where id = p_profile;
  if fam is null then return; end if;
  insert into flame_state(profile_id, family_id) values (p_profile, fam) on conflict (profile_id) do nothing;
  select * into st from flame_state where profile_id = p_profile for update;
  if not p_act then
    d := case when st.open_at is null then null else today - (st.open_at at time zone 'Europe/Berlin')::date end;
    if d is null or d > 1 then st.open_streak := 1; st.open_at := now();
    elsif d = 1 then st.open_streak := st.open_streak + 1; st.open_at := now(); end if;
  else
    d := case when st.act_at is null then null else today - (st.act_at at time zone 'Europe/Berlin')::date end;
    if d is null or d > 1 then st.act_streak := 1; st.act_at := now();
    elsif d = 1 then st.act_streak := st.act_streak + 1; st.act_at := now(); end if;
  end if;
  update flame_state set family_id = fam, open_streak = st.open_streak, open_at = st.open_at,
    act_streak = st.act_streak, act_at = st.act_at where profile_id = p_profile;
end $function$;
