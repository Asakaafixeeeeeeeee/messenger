# Supabase Setup Guide

Complete guide to set up Supabase for the Chat application.

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or sign in
3. Click **"New project"**
4. Fill in the form:
   - **Project name**: `chat-messenger` (or your preference)
   - **Database password**: Create a strong password
   - **Region**: Choose closest to your users
5. Click **"Create new project"**

The project will initialize (2-3 minutes). You'll see a progress indicator.

## Step 2: Get Your API Keys

After the project is created:

1. Go to **Project Settings** (gear icon, bottom left)
2. Click **"API"** in the left sidebar
3. Copy these values:
   - **Project URL** → save as `VITE_SUPABASE_URL`
   - **Anon Public Key** → save as `VITE_SUPABASE_ANON_KEY`

These go in your `.env.local` file and Render environment variables.

## Step 3: Create Storage Buckets

1. Click **"Storage"** in the left sidebar
2. Click **"Create new bucket"** for each:

   **Bucket: `avatars`**
   - Visibility: **Public**
   - File size limit: 5 MB
   - Create

   **Bucket: `chat-attachments`**
   - Visibility: **Private**
   - File size limit: 100 MB
   - Create

   **Bucket: `status-media`**
   - Visibility: **Private**
   - File size limit: 100 MB
   - Create

## Step 4: Run Database Migrations

1. Click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Copy the entire contents of `src/db/migrations.sql`
4. Paste into the SQL editor
5. Click **"Run"** (or Ctrl+Enter)

The tables, RLS policies, and indexes will be created.

## Step 5: Enable Auth

1. Click **"Authentication"** in the left sidebar
2. Click **"Providers"**
3. Find **"Email"** and verify it's **enabled** (should be default)
4. Click **"Settings"** (the gear icon)
5. Under **"Email auth"**:
   - Verify **"Enable email confirmations"** is checked
   - Set **"Email change token expiry"** to 24 (hours)
   - Set **"Email confirmation token expiry"** to 24 (hours)
   - Set **"Link expiry (email recovery)**" to 24 (hours)

## Step 6: Configure Auth Redirect URLs

1. In **Authentication** → **URL Configuration**
2. Under **"Site URL"**:
   - Local: `http://localhost:5173`
   - Production: `https://your-site-name.onrender.com`
3. Under **"Authorized redirect URLs"**, add:
   - `http://localhost:5173`
   - `http://localhost:5173/auth/callback`
   - `https://your-site-name.onrender.com`
   - `https://your-site-name.onrender.com/auth/callback`

## Step 7: Set RLS Policies

The migrations already created RLS policies, but verify they're in place:

1. Click **"Database"** → **"Policies"** in left sidebar
2. You should see policies for each table:
   - `users`
   - `conversations`
   - `conversation_members`
   - `messages`
   - `statuses`
   - etc.

If any are missing, re-run the migrations.sql file.

## Step 8: Create Test Users (Optional)

To test locally, you can create test accounts:

1. Click **"Authentication"** → **"Users"**
2. Click **"Add user"**
3. Enter test email and password
4. User is created with email confirmed

You can now sign in locally with these test accounts.

## Useful Supabase URLs

- **Dashboard**: https://app.supabase.com
- **SQL Editor**: Project → SQL Editor
- **Tables**: Project → Database → Tables
- **Storage**: Project → Storage
- **Authentication**: Project → Authentication → Users

## Monitoring & Maintenance

### Viewing Logs

1. Click **"Logs Explorer"** in left sidebar
2. See API requests, errors, and database queries

### Database Size

1. Click **"Project Settings** → **"Database"**
2. See your current usage

### Backups

1. Click **"Project Settings** → **"Backups"**
2. Create manual backups
3. Automatic backups are taken daily

## Common Issues

### "CORS error when calling API"
- Add your domain to authorized URLs
- Check environment variables are correct
- Verify bucket visibility settings

### "RLS policy violation"
- Policies are working correctly (access denied)
- Ensure user is logged in before making requests
- Check user ID in RLS policies

### "Email verification not working"
- Check email auth is enabled
- Verify SMTP settings in Authentication
- Check "From email" is configured

### Users table not created
- Ensure migrations.sql ran without errors
- Check "SQL Editor" → Recent queries for error message
- Try running migrations again

## Production Best Practices

1. **Secure API Keys**:
   - Never commit `.env.local` to git
   - Use Render environment variables for production
   - Rotate keys periodically

2. **Monitor Usage**:
   - Check database size regularly
   - Monitor storage bucket usage
   - Set up alerts for quota approaching

3. **Backup Strategy**:
   - Enable automatic backups
   - Test restore procedures
   - Create manual backups before major changes

4. **RLS Policies**:
   - Review policies quarterly
   - Test with different user roles
   - Ensure no data leaks in reports/queries

5. **Performance**:
   - Add indexes to frequently queried columns
   - Use proper pagination (limit/offset)
   - Cache static data when possible

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
