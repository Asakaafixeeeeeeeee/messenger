-- ============================================================================
-- MESSENGER APP - STORAGE BUCKETS SETUP
-- ============================================================================
--
-- This file sets up the storage buckets needed for voice notes, avatars,
-- and status media. Run this AFTER the complete database migration.
--
-- MANUAL SETUP (via Supabase Dashboard):
-- ============================================================================
--
-- 1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets
--
-- 2. Click "Create a new bucket" and create these 3 buckets:
--
--    Bucket 1: "voice-notes"
--      - Public: OFF (private)
--      - File size limit: 500 MB (for voice recordings)
--
--    Bucket 2: "avatars"
--      - Public: ON (so profile pictures display)
--      - File size limit: 50 MB
--
--    Bucket 3: "status-media"
--      - Public: OFF (private, only members see status)
--      - File size limit: 1000 MB (for 30-minute videos)
--
-- ============================================================================
-- OPTIONAL: PROGRAMMATIC SETUP (via SQL)
-- ============================================================================
--
-- If Supabase adds SQL support for bucket creation later, these would be:
-- insert into storage.buckets (id, name, public, file_size_limit_bytes) values
--   ('voice-notes', 'voice-notes', false, 524288000), -- 500 MB
--   ('avatars', 'avatars', true, 52428800),           -- 50 MB
--   ('status-media', 'status-media', false, 1073741824); -- 1 GB
--
-- ============================================================================
-- STORAGE RLS POLICIES (SQL)
-- ============================================================================

-- Voice notes: Private storage, users can only access their own files
CREATE POLICY "Users can upload voice notes" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'voice-notes' AND auth.uid()::text = owner);

CREATE POLICY "Users can download voice notes from conversations they're in" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'voice-notes'
    AND EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.media_url LIKE '%voice-notes%' || name || '%'
      AND EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = m.conversation_id
        AND cm.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete their own voice notes" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'voice-notes' AND auth.uid()::text = owner);

-- Avatars: Public read, users can only upload their own
CREATE POLICY "Users can upload their avatar" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = owner
  );

CREATE POLICY "Everyone can view avatars" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can update their avatar" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = owner);

-- Status media: Private storage, only authorized users can access
CREATE POLICY "Users can upload their status media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'status-media' AND auth.uid()::text = owner);

CREATE POLICY "Users can view status media they have access to" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'status-media'
    AND EXISTS (
      SELECT 1 FROM public.statuses s
      WHERE s.media_url LIKE '%status-media%' || name || '%'
      AND (
        s.user_id = auth.uid()
        OR (
          s.visibility = 'everyone'
          AND NOT EXISTS (
            SELECT 1 FROM public.blocked_users
            WHERE (blocked_users.user_id = auth.uid() AND blocked_users.blocked_user_id = s.user_id)
            OR (blocked_users.user_id = s.user_id AND blocked_users.blocked_user_id = auth.uid())
          )
        )
      )
    )
  );

CREATE POLICY "Users can delete their own status media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'status-media' AND auth.uid()::text = owner);

-- ============================================================================
-- NEXT STEPS
-- ============================================================================
-- After creating the 3 storage buckets:
--
-- 1. The app can now upload and access:
--    - Voice notes → voice-notes bucket (private)
--    - Profile pictures → avatars bucket (public)
--    - Status videos → status-media bucket (private)
--
-- 2. File upload endpoints:
--    POST /storage/v1/object/voice-notes/{filename}
--    POST /storage/v1/object/avatars/{user_id}/{filename}
--    POST /storage/v1/object/status-media/{status_id}/{filename}
--
-- 3. Test by uploading a small test file from browser console:
--    const { data, error } = await supabase.storage
--      .from('avatars')
--      .upload('test.txt', new File(['test'], 'test.txt'));
--
-- ============================================================================
