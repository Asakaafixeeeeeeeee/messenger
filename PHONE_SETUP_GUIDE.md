# Setup Guide: Phone Number Discovery & Storage Fixes

## Step 1: Apply Database Migrations to Supabase

Go to your Supabase project SQL Editor and run these queries in order:

### Query 1: Add Phone Number Columns to Users Table

```sql
-- Add phone number support to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;

-- Create unique index for verified phone numbers
-- (allows multiple unverified numbers, but only one verified per number)
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_verified_idx 
ON users(phone_number) 
WHERE phone_verified = TRUE;

-- Create index for phone lookups
CREATE INDEX IF NOT EXISTS users_phone_number_idx ON users(phone_number);

-- Add column to track if user dismissed the "add phone" prompt
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;
```

## Step 2: Create Storage Bucket

Go to your Supabase project:

1. Navigate to **Storage** in the left sidebar
2. Click **New bucket**
3. Name it: `chat-media`
4. Set it to **Public** (allow public file access)
5. Click **Create bucket**

This bucket will store:
- User profile photos
- Group photos
- Status photos/videos
- Chat attachments

## Step 3: Verify Database Permissions

The users table should already allow searches by authenticated users. Verify by running:

```sql
-- This should return rows if permissions are correct
SELECT * FROM users WHERE phone_number IS NOT NULL LIMIT 1;
```

If you get a "permission denied" error, run:

```sql
GRANT SELECT ON users TO authenticated;
GRANT SELECT ON users TO anon;
```

## Step 4: Deploy to Render

1. Push the latest code to GitHub:
   ```bash
   git push origin main
   ```

2. Render will automatically detect the new commit and redeploy

3. Wait 2-5 minutes for the deployment to complete

4. Visit https://y3nchat.com to test

## Testing Checklist

After deployment, test these features:

### Phone Number Registration
- [ ] Create an account with email and password
- [ ] At username step, skip to profile photo (or add it)
- [ ] Verify phone number is added during signup
- [ ] Test Ghana format: `0XX XXX XXXX` and `+233XX XXX XXXX`
- [ ] Complete signup and reach Chats page

### Phone Number Discovery
- [ ] Go to + menu → "Add Number"
- [ ] Search for someone's phone number
- [ ] Verify correct user is found
- [ ] Open DM with that user
- [ ] Send a message and verify it arrives

### Group Creation
- [ ] Go to + menu → "New Group"
- [ ] Enter group name
- [ ] Try to upload a group photo (should work if storage is configured)
- [ ] If storage fails, should allow continuing without photo
- [ ] Set posting permissions
- [ ] Create group and verify it appears in Chats
- [ ] Copy invite link and test joining from another account

### Status Uploads
- [ ] Go to Updates tab
- [ ] Click + button
- [ ] Upload a photo or video
- [ ] Add caption
- [ ] Post and verify it appears in Recent Updates
- [ ] Test viewing from another account

### Existing Account Prompt
- [ ] If you have an existing account, reload the page
- [ ] Should see one-time popup: "Add your phone number"
- [ ] Can click "Add Number" or "Maybe Later"
- [ ] Later can add phone in Settings → Account

## Troubleshooting

### "Bucket not found" error
- Verify the `chat-media` bucket was created in Supabase
- Check bucket is set to Public
- Restart the Render deployment

### Phone number search not working
- Run the ALTER TABLE and CREATE INDEX queries above
- Verify at least one user has a verified phone number
- Check browser console for errors

### App not loading after deployment
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Try private/incognito window
- Check Render deploy logs for build errors

## Notes

- Phone numbers are stored in international format (e.g., +233XXXXXXXXXX for Ghana)
- The local format (0XXXXXXXXXX for Ghana) is normalized automatically
- Phone numbers must be verified before appearing in search results
- Each verified phone can only be linked to one account
- Users can add phone numbers later in Settings
