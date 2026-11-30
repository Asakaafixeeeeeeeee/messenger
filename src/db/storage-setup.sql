-- This script creates the necessary storage buckets
-- Run this in Supabase SQL Editor

-- Create the chat-media bucket if it doesn't exist
-- Note: In Supabase, buckets are managed through the UI or API
-- This is documentation for manual bucket creation

-- If you need to create the bucket via API or SQL, here's the approach:
-- 1. Go to Supabase Dashboard
-- 2. Navigate to Storage
-- 3. Create a new bucket named "chat-media"
-- 4. Set it to Public (allow public file access)
-- 5. Add policy to allow authenticated users to upload

-- For now, verify the bucket exists and is properly configured:
-- - Bucket name: chat-media
-- - Public: Yes (allow public access)
-- - File upload: Allowed for authenticated users

-- You can also create multiple buckets for different purposes:
-- - profile_photos (for user avatars)
-- - group_photos (for group avatars)
-- - chat-media (for all media attachments and statuses)
