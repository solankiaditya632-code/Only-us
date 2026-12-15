-- Create a PRIVATE bucket named shared-photos in Supabase Storage first.
-- Object paths must start with the uploader's auth.uid() folder.
create policy "Authenticated users upload own photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'shared-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- For production, prefer a server-side signed URL function that checks couple membership.
-- This basic policy lets authenticated users read only their own folder. Extend it
-- with a membership-checked security-definer function before enabling partner reads.
create policy "Users read own uploaded photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'shared-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users delete own uploaded photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'shared-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);
