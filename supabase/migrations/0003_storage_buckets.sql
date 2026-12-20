-- ============================================================================
-- 0003_storage_buckets.sql
-- Supabase Storage Buckets and Access Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-media', 'public-media', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('member-documents', 'member-documents', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('archive-files', 'archive-files', FALSE, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public Media: Anyone can read; content managers can upload/delete
CREATE POLICY "public_media_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');

CREATE POLICY "public_media_write" ON storage.objects
  FOR ALL USING (
    bucket_id = 'public-media'
    AND (public.has_permission(auth.uid(), 'content:manage') OR public.has_permission(auth.uid(), 'events:manage'))
  );

-- Avatars: Owner or staff with member permissions
CREATE POLICY "avatars_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'avatars' AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.has_permission(auth.uid(), 'members:read')
    )
  );

CREATE POLICY "avatars_write" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Member Documents: Strictly private to owner or authorized registrar/admin
CREATE POLICY "member_documents_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'member-documents' AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.has_permission(auth.uid(), 'applications:read')
      OR public.has_permission(auth.uid(), 'members:read')
    )
  );

CREATE POLICY "member_documents_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'member-documents'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Archive Files: Controlled by archive officers or active members via signed URLs
CREATE POLICY "archive_files_staff_manage" ON storage.objects
  FOR ALL USING (
    bucket_id = 'archive-files'
    AND public.has_permission(auth.uid(), 'archive:manage')
  );
