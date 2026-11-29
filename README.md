# Chat - Real-Time Messaging Application

A modern, mobile-first messaging application built with React, TypeScript, and Supabase.

## Features

### Core Messaging
- 🔐 Secure authentication with email verification
- 💬 Real-time messaging
- 👥 Direct and group conversations
- 📎 Media attachments (images, videos, documents, voice notes)
- ⭐ Message reactions and quotes
- 🔔 Typing indicators and delivery status
- 📌 Pin and archive conversations
- 🔇 Mute notifications

### Statuses & Updates
- 📱 24-hour status posts (text, images, videos)
- 👀 View tracking
- 💬 Status replies via direct messages
- 🔒 Privacy controls (share with all, exclude, or specific users)

### Profiles & Privacy
- 👤 Customizable user profiles
- 🔐 Privacy settings for avatar, about, and last seen
- 🚫 Block users
- 🎨 Light/dark theme support
- 📱 PWA installable app

### Technical
- ✅ Row-level security (RLS) with Supabase
- 🌐 Real-time updates via Supabase Realtime
- 📱 Mobile-first responsive design
- 🎨 Accessible UI components
- 🚀 Built with Vite for fast development

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm
- Supabase account
- Render account (for deployment)

### 1. Create Supabase Project
1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Note your Project URL and Anon Key

### 2. Set Up Database
1. In Supabase Studio, go to SQL Editor
2. Create a new query and copy the contents of `src/db/migrations.sql`
3. Run the migration
4. Create storage buckets:
   - `avatars` (public)
   - `chat-attachments` (private)
   - `status-media` (private)

### 3. Configure Authentication
1. In Supabase Auth settings, add your Render URL to allowed redirects:
   - `https://your-app.onrender.com/auth/callback`
   - `https://your-app.onrender.com`
2. Enable email authentication (default)

### 4. Local Development

```bash
# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local

# Update .env.local with your Supabase credentials
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_RENDER_URL=http://localhost:5173

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## Development

```bash
# Build
npm run build

# Preview build
npm run preview

# Type checking
npm run type-check
```

## Project Structure

```
src/
├── components/      # React components
│   ├── pages/      # Page components (Auth, Chat, etc)
│   └── common/     # Reusable components
├── config/         # Configuration files
├── db/            # Database migrations
├── hooks/         # Custom React hooks
├── pages/         # Page layouts
├── stores/        # Zustand state management
├── styles/        # Global and component styles
├── types/         # TypeScript type definitions
└── utils/         # Helper functions
```

## Deployment on Render

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Create Render Static Site
1. Go to [Render](https://render.com)
2. Click "New" → "Static Site"
3. Connect your GitHub repository
4. Set build command: `npm run build`
5. Set publish directory: `dist`
6. Click "Deploy"

### 3. Configure Environment Variables
In Render dashboard:
1. Go to your site → Environment
2. Add variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RENDER_URL` = your Render URL

### 4. Configure Rewrites (for SPA routing)
In Render dashboard:
1. Go to Redirects/Rewrites
2. Add rewrite: `/*` → `/index.html` (200)

### 5. Update Supabase Auth
1. Go to Supabase Project Settings → Auth
2. Add your Render URL to allowed redirects:
   - `https://your-app.onrender.com`
   - `https://your-app.onrender.com/auth/callback`

## Testing Checklist

- [ ] Register two accounts with email verification
- [ ] Sign in with both accounts
- [ ] Search for and add contact by username (with or without @)
- [ ] Send text message between accounts
- [ ] Send image/video attachment
- [ ] Send voice note
- [ ] React to message with emoji
- [ ] Quote reply to message
- [ ] Delete message
- [ ] Archive conversation
- [ ] Pin conversation
- [ ] Mute conversation
- [ ] Post status (text, image, video)
- [ ] View status from other account
- [ ] Reply to status
- [ ] View who viewed status
- [ ] Delete status
- [ ] Edit profile
- [ ] Change theme
- [ ] Block user
- [ ] Test on iPhone Safari (mobile keyboard, notch, home indicator)
- [ ] Test on Android Chrome
- [ ] Test install as PWA
- [ ] Test offline and reconnect

## Configuration

### App Name
Change the app name in `src/config/app.ts`:
```typescript
export const APP_CONFIG = {
  APP_NAME: 'YourAppName',
  // ...
}
```

### Styling
Customize theme colors in `src/styles/globals.css`:
```css
:root {
  --primary: #14b8a6;
  --accent: #06b6d4;
  /* ... */
}
```

## Security Considerations

- All data access is controlled by Supabase RLS policies
- User email addresses are private
- Messages and media are only visible to conversation members
- Statuses respect visibility settings
- Blocked users cannot access each other's content
- All sensitive data is validated server-side

## Support

For issues or questions, refer to:
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
