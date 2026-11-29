# Messenger App - Deployment & Setup Guide

## Current Status (Phase 2-3 Complete)

✅ **Completed:**
- Phase 2: Beautiful onboarding screens (Welcome, Create Account, Email Verification, Choose Username, Finish Profile)
- Phase 3 UI: Complete chat layout with:
  - Full-width Chats list (mobile) / Two-panel layout (desktop)
  - Opening DM on tap with full-screen chat detail view
  - Back arrow returning to chat list
  - Updates (Status) tab with My Status section
  - Settings tab with profile, account, privacy options
  - New Chat modal with username search
  - New Group modal with member selection
  - Voice recording UI with timer and preview
  - Status posting form with visibility controls

🔄 **Waiting for Supabase Setup:**
- Real message sending and receiving
- Real-time message updates (Realtime subscriptions)
- Username search among registered users
- Actual group creation and invite links
- Status posting and viewing
- Voice note upload and streaming
- Message persistence

## Quick Setup

### 1. Environment Variables (`.env` or `.env.local`)

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_RENDER_URL=https://messenger-jszs.onrender.com
```

### 2. Local Development

```bash
npm install
npm run dev
# App runs on http://localhost:5173
```

### 3. Build for Production

```bash
npm run build
# Output in `dist/` folder
```

## Supabase Setup (When Ready)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Create a new project
3. Copy the **Project URL** and **Anon Key** (from Settings > API)
4. Add these to your `.env` file

### Step 2: Run Database Migrations
1. Go to Supabase Dashboard > SQL Editor
2. Click **New Query**
3. Copy the entire contents of `supabase_migrations.sql` from this repo
4. Paste into the SQL Editor
5. Click **Run** to execute all migrations

### Step 3: Enable Realtime
1. Go to Supabase Dashboard > Realtime > Database
2. Ensure these tables are enabled for Realtime:
   - `messages`
   - `message_status`
   - `conversation_members`
   - `statuses`

### Step 4: Configure Storage (for Voice Notes & Statuses)
1. Go to Supabase Dashboard > Storage
2. Click **New bucket** and create:
   - `voice-notes` (public)
   - `status-media` (public)
   - `avatars` (public)
3. Set bucket policies to allow authenticated users to upload

### Step 5: Set Up Email (Optional but Recommended)
1. Go to Supabase Dashboard > Authentication > Email
2. Configure email provider for password reset and verification emails

## Render Deployment

### Prerequisites
- GitHub account with this repository pushed
- Render account (free tier available at [render.com](https://render.com))

### Deploy Steps

1. **Connect Repository**
   - Go to [render.com/dashboard](https://render.com/dashboard)
   - Click **New +** > **Web Service**
   - Connect your GitHub account
   - Select this repository

2. **Configure Build**
   - **Build Command:** `npm run build`
   - **Start Command:** `npm run start` (or use the provided start script)
   - **Environment Variables:**
     ```
     VITE_SUPABASE_URL=https://your-project.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     VITE_RENDER_URL=https://your-render-url.onrender.com
     NODE_ENV=production
     ```

3. **Deploy**
   - Click **Create Web Service**
   - Render will build and deploy automatically
   - Your live URL will be `https://messenger-jszs.onrender.com` (or your custom URL)

## Testing

### Two-Account Test Flow

1. **Account 1 - Sign Up**
   - Open the live site
   - Click "Create Account"
   - Email: `test1@example.com`
   - Password: `TestPass123!`
   - Display Name: `Test User 1`
   - Wait for email verification
   - Username: `test1` (lowercase, no special characters)
   - Profile photo: (optional)

2. **Account 2 - New Browser/Device**
   - Open in incognito window or different device
   - Sign Up with:
     - Email: `test2@example.com`
     - Password: `TestPass123!`
     - Display Name: `Test User 2`
     - Username: `test2`

3. **Test Messaging**
   - Account 1: Click "New Chat" > Search "@test2" > Send "Hello"
   - Account 2: Should receive message without refreshing
   - Account 2: Reply "Hi there!"
   - Account 1: Check message received, unread count updated

4. **Test Voice Notes**
   - Account 1: Hold microphone button, record "Testing voice note"
   - Account 2: Tap play button on voice message
   - Verify audio plays clearly

5. **Test Groups**
   - Account 1: New Chat > New Group > Add test2 as member > Name: "Test Group"
   - Account 2: Should see group in Chats list
   - Both: Send messages in group
   - Both: Tap group name to open Group Info

6. **Test Status**
   - Account 1: Updates > Add Status > Type "First status!" > Post
   - Account 2: Updates > Should see Account 1's status
   - Account 2: Tap status > Reply
   - Account 1: Check reply in DM with Account 2

## File Structure

```
messenger/
├── src/
│   ├── components/
│   │   ├── MainApp.tsx           # Main chat interface (Chats, Updates, Settings)
│   │   ├── MainApp.css           # Styling for all 3 tabs
│   │   ├── pages/
│   │   │   ├── Onboarding.tsx    # Signup flow router
│   │   │   ├── SignUp.tsx        # Account creation
│   │   │   ├── SignIn.tsx        # Login
│   │   │   └── Auth.css          # Onboarding styling
│   │   └── App.tsx               # Main router
│   ├── services/
│   │   └── MessagingService.ts   # Supabase API methods (ready to use)
│   ├── stores/
│   │   └── authStore.ts          # Auth state management
│   ├── config/
│   │   ├── supabase.ts           # Supabase client setup
│   │   └── app.ts                # App configuration
│   └── types/
│       ├── user.ts               # User type definitions
│       └── message.ts            # Message type definitions
├── supabase_migrations.sql       # Database schema (run in Supabase SQL Editor)
├── DEPLOYMENT_GUIDE.md           # This file
└── package.json
```

## Key Features Implemented

### Chats Tab
- ✅ Full-width conversation list (mobile)
- ✅ Tap to open full-screen DM
- ✅ Back arrow returns to list
- ✅ Show person's photo, name, last message, time, unread count
- ✅ Search bar for filtering conversations
- ✅ New Chat modal to start DMs
- ✅ New Group modal to create groups
- ⏳ Real messages (waiting for Supabase)
- ⏳ Group creation and Group Info (waiting for Supabase)
- ⏳ Invite link copying and sharing (waiting for Supabase)

### Message Features
- ✅ Message input box with attachments, emoji, send button
- ✅ Microphone button for voice recording
- ✅ Recording UI with timer
- ✅ Voice message playback button
- ✅ Demo messages in development
- ⏳ Real message sending (Supabase)
- ⏳ Real-time message delivery (Realtime subscriptions)
- ⏳ Message read receipts (waiting for Supabase)

### Updates Tab (Status)
- ✅ My Status section with add button
- ✅ Status posting form with visibility controls
- ✅ Status creation modal
- ✅ Show posted statuses
- ⏳ 30-minute video support (waiting for large file storage)
- ⏳ 24-hour expiration and cleanup (waiting for Supabase)
- ⏳ View counts and viewer list (waiting for Supabase)
- ⏳ Status replies (waiting for Supabase)

### Settings Tab
- ✅ Profile section showing avatar, name, username
- ✅ Edit profile option
- ✅ Change password option
- ✅ Copy username option
- ✅ Blocked accounts and notifications sections
- ✅ Sign Out button (fully functional)

### Account & Security
- ✅ Sign Up with email and password
- ✅ Email verification flow
- ✅ Separate "Choose Username" screen (case-insensitive, unique)
- ✅ Optional profile photo and About during onboarding
- ✅ Sign In with email and password
- ✅ Forgot password link
- ✅ Remember onboarding progress (return to unfinished step)

## Troubleshooting

### "Supabase credentials not configured"
- This is a demo warning - the app runs in demo mode with mock data
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` to enable real data

### Messages not syncing between accounts
- Ensure Supabase Realtime is enabled (Settings > Realtime > Database)
- Check that both accounts are in the same `conversation_members` table row
- Verify RLS policies are correct

### Voice notes not uploading
- Confirm `voice-notes` bucket exists in Supabase Storage
- Check microphone permissions in browser
- Ensure upload file size is within plan limits

### Group invites not working
- Verify `group_invites` table exists after running migrations
- Check that group admin role is set correctly
- Ensure non-members can't access group messages (RLS policy)

## Next Phases

### Phase 4: Voice Notes (Full Implementation)
- Clear audio recording with microphone permission handling
- Upload to Supabase Storage
- Download and play on receiving device
- Cross-device testing (iPhone → Android, etc.)

### Phase 5: Groups & Invite Links
- Full group creation and member management
- Invite link generation and reset
- Admin controls for group settings
- Member add/remove and role assignment

### Phase 6: Status with Long Videos
- Text, photo, and single video (up to 30 minutes)
- Upload progress and resume interrupted uploads
- Seek/pause through long videos
- 24-hour expiration and storage cleanup
- Viewer tracking and status replies

## Production Checklist

- [ ] Supabase project created and migrations run
- [ ] Environment variables set in Render
- [ ] Email verification configured
- [ ] Storage buckets created (voice-notes, status-media, avatars)
- [ ] Realtime enabled for messaging tables
- [ ] RLS policies reviewed and enabled
- [ ] Custom domain configured (if desired)
- [ ] SSL/TLS certificate generated
- [ ] Backup and disaster recovery plan in place
- [ ] Monitoring and error tracking set up
- [ ] Rate limiting configured for API calls
- [ ] Database backups automated

## Support

For issues or questions, check:
1. This deployment guide
2. `src/services/MessagingService.ts` for available API methods
3. `supabase_migrations.sql` for database schema
4. Render logs: Dashboard > Web Service > Logs
5. Supabase SQL Editor for database errors

---

**Last Updated:** November 29, 2024
**Current Version:** 1.0.0
**Status:** Ready for Supabase Integration
