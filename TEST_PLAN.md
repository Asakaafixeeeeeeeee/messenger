# Y3NCHAT Comprehensive Test Plan

## Test Environment
- **Live URL**: https://y3nchat.com
- **Browsers**: Safari (iPhone), Chrome (Desktop)
- **Test Accounts**:
  - Account 1: xstakebetting@gmail.com / Yambata5656
  - Account 2: (New account to be created during testing)

## Test Coverage by Feature

### 1. EMAIL VERIFICATION ✅
- [ ] Signup sends 6-digit verification code via Resend
- [ ] Code appears in email body clearly visible
- [ ] Email received within 1 minute
- [ ] "Resend code" button appears on Check Email page
- [ ] Resend button has 60-second cooldown
- [ ] "Change email" button allows correcting typos
- [ ] Invalid codes show clear error message
- [ ] Valid code proceeds to "Choose your username"

### 2. GROUP CREATION
- [ ] New Group button opens modal in Tools tab
- [ ] Can enter group name
- [ ] Can select multiple members
- [ ] Create Group button creates conversation
- [ ] Group appears in Chats tab
- [ ] Creator is set as admin
- [ ] Can access group settings

### 3. CHANNEL CREATION
- [ ] New Channel button opens modal in Tools tab
- [ ] Can enter channel name
- [ ] Create Channel button creates channel
- [ ] Channel appears in Chats tab
- [ ] Admin can post announcements
- [ ] Other users can view posts

### 4. COMMUNITY CREATION
- [ ] New Community button opens modal in Tools tab
- [ ] Can enter community name
- [ ] Create Community button creates community
- [ ] Community appears in navigation
- [ ] Can add groups within community
- [ ] Can share invite link

### 5. STATUS UPLOAD & PLAYBACK
- [ ] Updates tab shows "My Status" section
- [ ] "+" button on My Status opens upload modal
- [ ] Can select photo from device
- [ ] Photo preview shows before upload
- [ ] Can add caption text
- [ ] Upload shows progress indicator
- [ ] Status saves and displays in Updates tab
- [ ] Other users see status under "Recent Updates"
- [ ] Can tap status to view full screen
- [ ] Video playback works (up to 30 min)
- [ ] Can reply to status privately
- [ ] Upload fails gracefully with Retry option

### 6. USER SEARCH
- [ ] Search by display name works
- [ ] Search by username works (with or without @)
- [ ] Search is case-insensitive
- [ ] Results show profile picture
- [ ] Results show display name and @username
- [ ] Tapping result opens chat with user
- [ ] New accounts appear in search results

### 7. PROFILE PHOTO UPLOAD
- [ ] Edit Profile modal opens
- [ ] Can select photo
- [ ] Photo preview displays
- [ ] Save Changes uploads and saves
- [ ] Photo persists after refresh
- [ ] Photo appears in Search results
- [ ] Photo appears in direct message headers

### 8. CHAT WALLPAPER
- [ ] Wallpaper visible behind all messages
- [ ] Design: Pale background with faint doodles
- [ ] Animation is subtle and non-distracting
- [ ] Message bubbles remain readable
- [ ] Respects prefers-reduced-motion setting
- [ ] Message box stays steady while typing
- [ ] Multiple wallpaper options available in Settings
- [ ] Custom photo upload option works

### 9. MESSAGING FEATURES
- [ ] Send text messages
- [ ] Message delivery status shows (sent/delivered/read)
- [ ] Message timestamps display correctly
- [ ] Can send attachments (photos/videos/files)
- [ ] Can record and send voice notes
- [ ] Typing indicators show when others type
- [ ] Read receipts work correctly

### 10. SETTINGS & PROFILE
- [ ] Edit Profile works without RLS errors
- [ ] Display name updates correctly
- [ ] Show notifications toggle works
- [ ] Sound toggle works
- [ ] Delete all chats shows confirmation
- [ ] Sign out works

## Test Execution Steps

### Desktop Browser (Chrome)
1. Open https://y3nchat.com
2. Create new account with valid email
3. Complete email verification
4. Test all features listed above
5. Repeat with second account for multi-user tests

### iPhone Installed App
1. Open from home screen icon
2. Verify no white screen on startup
3. Test safe area layout (header below notch)
4. Test all navigation tabs work
5. Test all creation flows
6. Test messaging with other account

## Expected Results
- All features work without errors
- No RLS permission denied errors
- No white loading screens
- Emails deliver within 1 minute
- File uploads complete successfully
- Cross-account messaging works seamlessly
- UI remains responsive during uploads
- Proper error messages shown on failures

## Notes
- Test on both mobile and desktop layouts
- Test on both browsers and installed app
- Verify TypeScript builds without errors
- Check console for JavaScript errors
- Monitor Supabase logs for RLS issues
