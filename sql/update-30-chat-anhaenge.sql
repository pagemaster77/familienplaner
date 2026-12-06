-- Update 30 (als Migration "chat_anhaenge" eingespielt): Sprachnachrichten, Bilder und Dateien im Chat.
-- Anhaenge liegen im PRIVATEN Speicher "chat-files" (max. 5 MB), Pfad: <familien-id>/<zufall>.<endung>.
-- Lesen darf nur, wer die zugehoerige Nachricht sehen darf (Regel messages_read gilt dabei mit). Nach 7 Tagen werden Anhaenge geloescht (Funktion chat-cleanup).
alter table messages add column if not exists attachment jsonb;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-files', 'chat-files', false, 5242880, array[
  'audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/aac','audio/x-m4a','audio/wav',
  'image/jpeg','image/png','image/webp','image/gif','application/pdf','text/plain','application/zip',
  'application/msword','application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists chat_files_read on storage.objects;
create policy chat_files_read on storage.objects for select to authenticated using (
  bucket_id = 'chat-files' and (
    owner = auth.uid() or owner_id = auth.uid()::text  -- Absender sieht seine eigene Datei (noetig direkt nach dem Hochladen)
    or exists (select 1 from public.messages m where m.attachment->>'path' = storage.objects.name)));
drop policy if exists chat_files_insert on storage.objects;
create policy chat_files_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-files' and (storage.foldername(name))[1] = public.my_family()::text);
drop policy if exists chat_files_delete on storage.objects;
create policy chat_files_delete on storage.objects for delete to authenticated using (
  bucket_id = 'chat-files' and (storage.foldername(name))[1] = public.my_family()::text and public.am_admin());

-- Nachricht darf nur auf Dateien der eigenen Familie zeigen
drop policy if exists messages_insert on messages;
create policy messages_insert on messages for insert with check (
  family_id = my_family() and author = auth.uid() and scope = any (array['family','all'])
  and (attachment is null or (attachment->>'path') like (my_family()::text || '/%')));

-- Aufraeumen: Edge Function chat-cleanup (supabase/functions/chat-cleanup), taeglich 03:30 per pg_cron:
-- select cron.schedule('chat-anhaenge-aufraeumen', '30 3 * * *', $$select net.http_post(url:='https://wpiqwoprnoasuckrdwlr.supabase.co/functions/v1/chat-cleanup', headers:=jsonb_build_object('Content-Type','application/json','x-hook-secret',(select value from public.push_config where key='hook_secret')), body:='{}'::jsonb)$$);
