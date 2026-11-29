# Deployment Guide - Render

This guide walks you through deploying the Chat application to Render.

## Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial Chat application commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chat-messenger.git
git push -u origin main
```

## Step 2: Create Render Static Site

1. Go to [render.com](https://render.com) and sign in
2. Click **"New +"** → **"Static Site"**
3. Connect your GitHub account and select the `chat-messenger` repository
4. Fill in the deployment settings:
   - **Name**: `chat-messenger` (or your preferred name)
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
5. Click **"Create Static Site"**

Render will start building immediately. The build takes 2-3 minutes.

## Step 3: Configure Environment Variables

After the site is created:

1. Go to your site's dashboard
2. Click **"Environment"** in the left sidebar
3. Add these environment variables:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   VITE_RENDER_URL=https://your-site-name.onrender.com
   ```

4. Click **"Deploy"** at the top to redeploy with the new variables

## Step 4: Configure SPA Routing

Render needs to rewrite all routes to index.html for the React app to work:

1. In your site's dashboard, go to **"Redirects/Rewrites"**
2. Click **"Add Rule"**
3. Set:
   - **From**: `/*`
   - **To**: `/index.html`
   - **Status**: `200`
4. Click **"Add Rule"**

## Step 5: Update Supabase Auth Settings

Update your Supabase project to allow the Render URL:

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Authentication** → **URL Configuration**
4. Under **Authorized redirect URLs**, add:
   - `https://your-site-name.onrender.com`
   - `https://your-site-name.onrender.com/auth/callback`
5. Click **"Save"**

## Step 6: Get Your Supabase Credentials

If you haven't already:

1. Go to Supabase Project Settings
2. Find **Project URL** and **Anon Public Key** under **API keys**
3. Copy these values to use in Step 3

## Step 7: Wait for Deployment

The site should be deployed and live! Check the deployment status:

1. Your site URL will be `https://your-site-name.onrender.com`
2. Click the URL to visit your app

## Troubleshooting

### "Cannot GET /"
- Make sure you've configured the SPA routing rewrites (Step 4)
- Redeploy after adding the rewrite rule

### "VITE_SUPABASE_URL is not defined"
- Verify environment variables are set correctly
- Trigger a new deployment for changes to take effect
- Check that variable names match exactly

### Authentication doesn't work
- Verify Supabase auth URL configuration includes your Render URL
- Check that email verification is enabled in Supabase Auth settings
- Ensure cookies are allowed in your browser

### Build fails
- Check the build log in Render dashboard
- Ensure all dependencies are listed in package.json
- Verify TypeScript builds successfully locally: `npm run build`

## Updating Your App

After deploying:

1. Make changes to your code locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push
   ```
3. Render automatically rebuilds and deploys your site

## Custom Domain

To use a custom domain:

1. In your Render site dashboard
2. Go to **Settings** → **Custom Domains**
3. Enter your domain and follow DNS setup instructions

## Performance & Scaling

- Render's static hosting is perfect for the React frontend
- API calls go directly to Supabase, so no server bottleneck
- Real-time features work directly with Supabase Realtime

## Monitoring

Monitor your site in Render dashboard:
- **Overview**: Build status and deployment history
- **Logs**: Build and runtime logs
- **Environment**: Manage variables and secrets
- **Redirects/Rewrites**: SPA routing configuration

## Rollback

If a deployment causes issues:

1. Go to **Deployments** in Render dashboard
2. Find the previous successful deployment
3. Click **"Redeploy"** next to it

This redeployment uses the previous code and settings.
