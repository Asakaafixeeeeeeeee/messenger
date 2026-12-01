# Manual Supabase Setup for Y3NCHAT

## Critical: Create Storage Bucket

The app needs a storage bucket called `chat-media` to store group photos, user avatars, and status media.

### Steps:

1. **Go to Supabase Dashboard**
   - URL: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets

2. **Create New Bucket**
   - Click "Create a new bucket"
   - Name: `chat-media`
   - Toggle **Public** ON (required for files to be accessible)
   - Click "Create bucket"

3. **Add Upload Policy**
   - Click on the `chat-media` bucket
   - Go to the **Policies** tab
   - Click "New Policy"
   - Select template: **Allow Authenticated INSERT**
   - Or manually create:
     - Action: INSERT
     - Allowed for: Authenticated users
     - Save

4. **Verify**
   - You should now see the bucket listed in Storage
   - The app can upload group photos and status media

---

## Optional: Add Phone Number Support to Database

If the `users` table is missing these columns, run this SQL:

```sql
-- Add phone number fields to users table
ALTER TABLE users
ADD COLUMN phone_number TEXT UNIQUE,
ADD COLUMN phone_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN country_code TEXT,
ADD COLUMN phone_added_at TIMESTAMPTZ,
ADD COLUMN phone_prompt_dismissed BOOLEAN DEFAULT FALSE,
ADD COLUMN phone_prompt_dismissed_at TIMESTAMPTZ;

-- Index for fast phone number lookups
CREATE INDEX idx_phone_verified ON users(phone_number) 
WHERE phone_verified = TRUE;
```

Run this in Supabase SQL Editor:
1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/new
2. Paste the SQL above
3. Click "Run"

---

## Verify RLS Policies

Make sure these RLS policies are enabled on the `users` table:

1. **Users can view their own profile** - SELECT with `auth.uid() = id`
2. **Users can search other users** - SELECT with `auth.uid() IS NOT NULL`
3. **Users can update their own profile** - UPDATE with `auth.uid() = id`

Check in: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/auth/policies

---

## Troubleshooting

**"Bucket not found" error:**
- Storage bucket `chat-media` hasn't been created yet
- Create it following the steps above

**Can't find users by username:**
- RLS policies on `users` table need "Users can search other users" policy
- Verify it's enabled and uses `auth.uid() IS NOT NULL`

**Can't upload group photos:**
- Check that `chat-media` bucket policy allows authenticated INSERT
- Verify bucket is set to Public

---

## Ready to Test

Once the storage bucket is created, you can test:
- ✅ Group creation with photos
- ✅ Status uploads (photos/videos)
- ✅ User avatar uploads
- ✅ All file attachments in messages
