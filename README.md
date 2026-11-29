# Messenger - A Modern Real-Time Messaging App

A beautiful, mobile-first messaging application built with React, TypeScript, Supabase, and Vite. Supports direct messages, group chats, voice notes, status updates, and more.

## ✨ Features

### Account & Security
- 📧 Email-based signup with password
- ✉️ Email verification
- 🔐 Secure password reset
- 👤 Unique username system (@username)
- 🖼️ Profile photos and "About" section
- 🔒 Row-level security on all data

### Messaging
- 💬 Real-time direct messages
- 👥 Group chats with invite links
- 🎤 Voice notes with playback
- 📸 Photo & video sharing
- 💬 Message replies and reactions
- ✅ Read receipts and delivery status

### Status Updates
- 📱 Snapchat-style status updates
- 🎥 Video support (up to 30 minutes)
- 👁️ View counts and viewer lists
- 🔒 Privacy controls (everyone or contacts only)
- ⏰ Auto-expires after 24 hours
- 💬 Direct replies to statuses

### User Experience
- 📱 Fully responsive mobile design
- 🖥️ Desktop two-panel layout
- 🌙 Dark mode support
- ⌨️ Smart keyboard handling
- 🎯 Smooth animations
- ♿ Accessibility features

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm 8+
- A Supabase account (free tier available)
## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm 8+
- A Supabase account (free tier available)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd messenger

# Install dependencies
npm install

# Create .env file with Supabase credentials
echo "VITE_SUPABASE_URL=your_supabase_url" > .env
echo "VITE_SUPABASE_ANON_KEY=your_anon_key" >> .env

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 🏗️ Architecture

```
messenger/
├── src/
│   ├── components/
│   │   ├── MainApp.tsx           # Main chat interface
│   │   ├── pages/                # Auth pages (Signup, SignIn, Onboarding)
│   │   └── App.tsx               # Main router
│   ├── services/
│   │   └── MessagingService.ts   # Supabase API client
│   ├── stores/
│   │   └── authStore.ts          # Auth state (Zustand)
│   ├── config/
│   │   └── supabase.ts           # Supabase initialization
│   └── types/                    # TypeScript definitions
├── server.js                      # Production server
├── supabase_migrations.sql        # Database schema
└── DEPLOYMENT_GUIDE.md            # Setup & deployment docs
```

## 🎨 UI Components

- **Chats Tab**: Conversation list with real-time updates
- **Chat Detail**: Full-screen message view with input
- **Updates Tab**: Status posts with privacy controls
- **Settings Tab**: Profile management and preferences
- **Modals**: New chat, new group, status creation

## 🔧 Development

```bash
# Development with hot reload
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Production build
npm run build

# Preview production build
npm run preview

# Run production server locally
npm run start
```

## 📦 Deployment to Render

1. Push code to GitHub
2. Connect repository to Render
3. Set build command: `npm install && npm run build`
4. Set start command: `npm run start`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RENDER_URL` (your Render app URL)

See `DEPLOYMENT_GUIDE.md` for detailed setup instructions.

## 🗄️ Database Setup

Run migrations from `supabase_migrations.sql` in the Supabase SQL Editor.

The app uses these tables:
- `users` - User profiles and preferences
- `conversations` - Direct messages and groups
- `conversation_members` - Chat participants
- `messages` - Message content and metadata
- `message_status` - Read/delivery status
- `statuses` - User status posts
- `status_views` - Who viewed each status
- `blocked_users` - Blocked accounts
- `group_invites` - Group invite links

## 🔐 Security Features

- **Row Level Security (RLS)**: Data access controlled by policies
- **Email Verification**: Required for account activation
- **Secure Passwords**: Minimum length and complexity requirements
- **Username Uniqueness**: Case-insensitive, database-enforced
- **Private Storage**: User media files are access-controlled
- **Blocked Users**: Can block and unblock users

## 📱 Mobile Optimization

- Touch-friendly UI with large tap targets
- Prevents iOS automatic zoom on input focus
- Respects keyboard safe areas
- Smooth scrolling and animations
- Fast messaging even on slow networks
- Voice recording with microphone permissions

## 🧪 Testing

### Manual Testing Checklist

- [ ] Sign up with new email
- [ ] Verify email and set username
- [ ] Edit profile photo and About
- [ ] Sign in with existing account
- [ ] Create direct message conversation
- [ ] Send text messages (verify real-time)
- [ ] Send voice note (record and play)
- [ ] Create group chat
- [ ] Generate and share invite link
- [ ] Join group via link
- [ ] Post status (text, photo, video)
- [ ] View status and reply
- [ ] Block/unblock user
- [ ] Update notification settings
- [ ] Sign out

## 🐛 Troubleshooting

**"Supabase credentials not configured"**
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`

**Messages not syncing**
- Ensure Realtime is enabled in Supabase
- Check RLS policies allow access
- Verify both users are conversation members

**Voice notes not uploading**
- Check `voice-notes` bucket exists in Storage
- Allow microphone permission in browser
- Verify file size within plan limits

**Group invites broken**
- Run `supabase_migrations.sql` to create tables
- Ensure admin role is set on group creator

## 📚 API Reference

See `src/services/MessagingService.ts` for full API documentation.

## 🤝 Contributing

Contributions are welcome! Please create a feature branch and submit a pull request.

## 📄 License

MIT - See LICENSE file for details

## 📞 Support

For help:
- Check `DEPLOYMENT_GUIDE.md`
- Review code comments
- Check Supabase documentation
- Open an issue on GitHub

## 🗺️ Roadmap

- [ ] End-to-end encryption
- [ ] Video calls
- [ ] Message search
- [ ] Typing indicators
- [ ] User presence
- [ ] Scheduled messages
- [ ] Message translation
- [ ] Admin controls and moderation

---

**Version:** 1.0.0  
**Last Updated:** November 29, 2024  
**Status:** Ready for deployment
