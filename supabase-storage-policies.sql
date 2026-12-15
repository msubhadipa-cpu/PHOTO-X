-- Photo X: private Supabase Storage policies for Firebase Auth users.
-- First enable Supabase Dashboard -> Authentication -> Third-Party Auth -> Firebase
-- and set Firebase project ID to: photo-x-153ae
--
-- Firebase ID tokens do not include a "role" claim by default, so this policy
-- targets the anon Postgres role but ONLY accepts verified JWTs from this exact
-- Firebase project and only permits access to the user's own UID folder.
-- Do not make the bucket public. Do not use the service_role key in the browser.

drop policy if exists "Photo X Firebase users read own files" on storage.objects;
drop policy if exists "Photo X Firebase users upload own files" on storage.objects;
drop policy if exists "Photo X Firebase users update own files" on storage.objects;
drop policy if exists "Photo X Firebase users delete own files" on storage.objects;

create policy "Photo X Firebase users read own files"
on storage.objects for select to anon
using (
  bucket_id = 'photo-x-media'
  and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  and (select auth.jwt()->>'iss') = 'https://securetoken.google.com/photo-x-153ae'
  and (select auth.jwt()->>'aud') = 'photo-x-153ae'
);

create policy "Photo X Firebase users upload own files"
on storage.objects for insert to anon
with check (
  bucket_id = 'photo-x-media'
  and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  and (select auth.jwt()->>'iss') = 'https://securetoken.google.com/photo-x-153ae'
  and (select auth.jwt()->>'aud') = 'photo-x-153ae'
);

create policy "Photo X Firebase users update own files"
on storage.objects for update to anon
using (
  bucket_id = 'photo-x-media'
  and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  and (select auth.jwt()->>'iss') = 'https://securetoken.google.com/photo-x-153ae'
  and (select auth.jwt()->>'aud') = 'photo-x-153ae'
)
with check (
  bucket_id = 'photo-x-media'
  and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  and (select auth.jwt()->>'iss') = 'https://securetoken.google.com/photo-x-153ae'
  and (select auth.jwt()->>'aud') = 'photo-x-153ae'
);

create policy "Photo X Firebase users delete own files"
on storage.objects for delete to anon
using (
  bucket_id = 'photo-x-media'
  and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  and (select auth.jwt()->>'iss') = 'https://securetoken.google.com/photo-x-153ae'
  and (select auth.jwt()->>'aud') = 'photo-x-153ae'
);
