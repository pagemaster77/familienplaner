-- 27.12.: Termine koennen alle 2 oder alle 3 Wochen wiederholt werden.
-- Angewendet als Migration "termine_alle_2_3_wochen".
alter table public.events drop constraint events_recurrence_chk;
alter table public.events add constraint events_recurrence_chk check (recurrence = any (array['none','weekly','biweekly','triweekly','monthly','yearly']));
