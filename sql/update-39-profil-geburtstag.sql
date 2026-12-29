-- 29.12.: Geburtstag im Profil. Angewendet als Migration "profil_geburtstag".
-- profiles: Lesen nur eigene Familie (prof_read), Aendern nur man selbst (prof_update_self). linked_profiles() liefert die Spalte NICHT.
alter table public.profiles add column if not exists birthdate date;
alter table public.profiles add constraint profiles_birthdate_chk check (birthdate is null or (birthdate >= date '1900-01-01' and birthdate <= date '2100-12-31'));
-- Die einmalige Uebernahme der 9 Geburtstage aus dem Kalender steht nicht hier (persoenliche Daten, nicht im oeffentlichen Repo).
