-- Update 28 (als Migration "gekauft_nur_admins" eingespielt): Wer etwas gekauft hat, sehen nur Admins (und jeder seinen eigenen Haken).
-- Alle anderen sehen ueber wish_marked_ids() nur, DASS ein Wunsch schon gekauft ist (ohne Namen).
drop policy if exists marks_read on wish_marks;
create policy marks_read on wish_marks for select using (
  exists (select 1 from wishes w where w.id = wish_marks.wish_id and w.owner <> auth.uid()
          and (w.family_id = my_family() or w.family_id in (select linked_families())))
  and (am_admin() or by_profile = auth.uid())
);
create or replace function wish_marked_ids() returns setof uuid language sql stable security definer set search_path = public as $$
  select m.wish_id from wish_marks m join wishes w on w.id = m.wish_id
  where w.owner <> auth.uid() and (w.family_id = my_family() or w.family_id in (select linked_families()));
$$;
revoke all on function wish_marked_ids() from public, anon;
grant execute on function wish_marked_ids() to authenticated;

-- Zusaetzlich (Migration "wunschliste_link_ohne_kaeufername"): public_wishlist(p_token) liefert 'bought_by' immer null,
-- sonst wuerden Besucher der geteilten Link-Seite die Kaeufernamen sehen. Sonst unveraendert zu update-23.
