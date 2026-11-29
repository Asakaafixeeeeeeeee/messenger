# 🚀 Render Deployment - Quick Start (5 Minutes)

## Step 1: Create Render Account
1. Go to **https://render.com**
2. Click **"Get started"** (top right)
3. Sign up with GitHub or Email
4. Create account

## Step 2: Connect GitHub Repository
1. Click **New +** button (top right)
2. Select **Static Site**
3. Click **Connect a repository**
4. Authorize Render to access GitHub
5. Select your `messenger` repository

## Step 3: Configure Site Settings
Fill in the form:

| Field | Value |
|-------|-------|
| **Name** | `chat-messenger` (or your choice) |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `dist` |

## Step 4: Configure SPA Routing
After site is created:
1. Go to **Settings** tab
2. Under **Redirects/Rewrites**, add:
   ```
   Source: /*
   Destination: /index.html
   ```
3. Click **Save**

## Step 5: Set Environment Variables
1. Go to **Environment** tab
2. Add these variables:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Click **Save**

## Step 6: Deploy
1. Click **Deploy** button (or it auto-deploys)
2. Watch the build log
3. Once complete, you'll get a live URL like:
   ```
   https://chat-messenger-xxxxx.onrender.com
   ```

## Done! 🎉
Your app is now live on Render!

---

## Troubleshooting

**Build fails?**
- Check npm modules are correct
- Verify VITE_SUPABASE_* variables are set
- Check src/db/migrations.sql was run in Supabase

**App shows blank page?**
- Verify SPA routing is configured (/* → /index.html)
- Check browser console for errors
- Verify Supabase credentials are correct

**Can't connect to Supabase?**
- Confirm environment variables are set
- Check Supabase project is active
- Verify CORS is enabled in Supabase

---

## Full Details
See: **[DEPLOYMENT.md](DEPLOYMENT.md)** for complete guide
