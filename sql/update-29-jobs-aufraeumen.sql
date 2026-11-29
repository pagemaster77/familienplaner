-- Update 29 (als Migration "jobs_aufraeumen" eingespielt): abgeschlossene Jobs werden nach 30 Tagen automatisch geloescht.
-- Betroffen nur Status paid (bezahlt), declined (abgelehnt), cancelled (zurueckgezogen). Laufende Jobs bleiben immer.
-- Taeglich um 03:50 (Serverzeit). Punkte hängen am Punktekonto (point_log), nicht am Job; es gibt keine Fremdschluessel auf jobs.
select cron.schedule('jobs-aufraeumen', '50 3 * * *', $$delete from public.jobs where status in ('paid','declined','cancelled') and updated_at < now() - interval '30 days'$$);
