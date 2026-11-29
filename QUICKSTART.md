# Quick Start Guide

Get the Chat application running locally in 5 minutes.

## Prerequisites

- Node.js 16 or higher
- npm 8 or higher
- A Supabase account
- Git

## Step 1: Clone & Install (1 min)

```bash
cd C:\Users\User\Desktop\messenger
npm install
```

## Step 2: Create Supabase Project (2 min)

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project name and password
4. Click "Create"
5. Wait for initialization

## Step 3: Get Your Credentials (1 min)

In your Supabase project:
1. Go to **Settings** → **API**
2. Copy **Project URL**
3. Copy **Anon Public Key**

## Step 4: Configure Environment (1 min)

1. Open `C:\Users\User\Desktop\messenger\.env.local`
2. Replace values:
   ```
   VITE_SUPABASE_URL=YOUR_PROJECT_URL
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   VITE_RENDER_URL=http://localhost:5173
   ```

## Step 5: Set Up Database

### Run Migrations
1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Open `src/db/migrations.sql`
4. Copy entire contents
5. Paste into SQL editor
6. Click **Run**

### Create Storage Buckets
In Supabase **Storage**:
1. Create `avatars` (Public)
2. Create `chat-attachments` (Private)
3. Create `status-media` (Private)

## Step 6: Start Development Server (< 1 min)

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## First Test

1. Click "Create account"
2. Enter:
   - Display Name: `Test User 1`
   - Username: `testuser1`
   - Email: `test1@example.com`
   - Password: `TestPassword123`
3. Click "Create Account"
4. Check email for verification link (or manually verify in Supabase)
5. Sign in

Repeat steps 1-4 with different credentials to test with two accounts.

## Available Scripts

```bash
npm run dev       # Start dev server (port 5173)
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run linter
npm run type-check # Check TypeScript errors
```

## Project Structure

```
src/
├── components/      # React components
│   ├── App.tsx      # Main app wrapper
│   ├── MainApp.tsx  # Main layout
│   └── pages/       # Page components
├── config/          # Configuration
│   ├── app.ts       # App settings
│   └── supabase.ts  # Supabase client
├── stores/          # Zustand state
├── utils/           # Helper functions
├── types/           # TypeScript definitions
├── styles/          # CSS files
├── db/              # Database migrations
└── hooks/           # Custom React hooks (coming soon)
```

## Common Issues

### "Cannot GET /"
- Dev server not running
- Try refreshing the page

### Environment variables not working
- Restart dev server after editing `.env.local`
- Variable names must start with `VITE_`

### Sign-up shows "Username already taken"
- Username is case-insensitive and must be unique
- Try a different username

### "Project not initialized"
- Supabase is still setting up
- Wait a few minutes and try again

## Next Steps

After local setup:

1. **Read the docs**:
   - `README.md` - Full feature list
   - `PROJECT_SUMMARY.md` - Architecture overview
   - `DEPLOYMENT.md` - Render deployment

2. **Explore the code**:
   - Start with `src/components/App.tsx`
   - Check `src/stores/` for state management
   - Review `src/utils/` for services

3. **Continue development**:
   - Implement chat components
   - Add media upload functionality
   - Build status features

## Useful Links

- Supabase Project: https://app.supabase.com
- React Docs: https://react.dev
- Vite Docs: https://vitejs.dev
- TypeScript: https://www.typescriptlang.org

## Need Help?

1. Check the README.md for feature explanations
2. Review migration file for database schema
3. Look at type definitions in `src/types/`
4. Check service files for existing implementations

---

**You're all set! Happy coding! 🚀**
