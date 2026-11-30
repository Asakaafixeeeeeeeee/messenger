# y3nchat.com - Priority 1 & 2 Testing Checklist

## Test Environment
- **Dev Server**: http://localhost:5174
- **Build Status**: ✅ Passes (zero errors)
- **Components**: 3 new creation components integrated

---

## Priority 1: Email Verification UI - Testing

### Visual Layout Test
- [ ] Email verification page displays immediately after signup
- [ ] Input field shows "000000" placeholder
- [ ] "Verify" button appears next to input field
- [ ] "Resend code" button visible below input
- [ ] "Correct email" button visible next to Resend
- [ ] No hidden buttons - all UI visible at once

### Functionality Tests
- [ ] Input field accepts 6-digit codes
- [ ] Input field also accepts 7-8 digit codes
- [ ] Input field rejects non-numeric characters
- [ ] Verify button is disabled until 6+ digits entered
- [ ] Resend code button starts 60-second countdown
  - [ ] Shows "Resend in 60s" initially
  - [ ] Counts down to "Resend in 1s"
  - [ ] Re-enables after countdown completes
  - [ ] Can click Resend button again
- [ ] Clicking Correct email goes back to email entry screen
- [ ] Error messages display for invalid/expired codes

### Integration Tests
- [ ] Send verification code to real email via Resend service
- [ ] Code sent to email matches what user enters
- [ ] Code expires after 24 hours
- [ ] Can request new code and old one becomes invalid
- [ ] Success animation shows after valid verification
- [ ] User profile setup continues after verification

---

## Priority 2: Group/Channel/Community Creation - Testing

### Group Creation Tests
**Navigation**
- [ ] Tools tab → "New Group" button opens CreateGroup page
- [ ] Back arrow returns to Tools page
- [ ] Creating group redirects to Chats list
- [ ] New group appears in Chats list immediately

**Form Validation**
- [ ] Error shows if group name is empty
- [ ] Group name accepts up to 50 characters
- [ ] Can leave photo optional
- [ ] Photo upload works (JPG, PNG, etc.)
- [ ] Photo preview shows after upload
- [ ] Can change/remove photo

**Permissions**
- [ ] "Everyone can send" option selectable
- [ ] "Only admins can send" option selectable
- [ ] Permission choice shows in system message

**Database Integration**
- [ ] Group created in `conversations` table with type='group'
- [ ] Creator added to `conversation_members` with role='admin'
- [ ] System message appears in conversation
- [ ] Group members can see it in list

**UI/UX**
- [ ] Loading state shows during creation
- [ ] Success animation plays before redirect
- [ ] Form fields disabled during submission
- [ ] Error messages shown clearly

### Channel Creation Tests
**Navigation**
- [ ] Tools tab → "New Channel" button opens CreateChannel page
- [ ] Back arrow returns to Tools page
- [ ] Creating channel redirects to Chats list
- [ ] New channel appears in Chats list immediately

**Form Validation**
- [ ] Error shows if channel name is empty
- [ ] Channel name accepts up to 50 characters
- [ ] Description is optional (max 200 chars)
- [ ] Photo upload works
- [ ] Photo preview shows after upload

**Privacy Settings**
- [ ] Public channel toggle default is OFF
- [ ] Private channel toggle works
- [ ] Privacy setting shows in system message

**Database Integration**
- [ ] Channel created in `conversations` table with type='channel'
- [ ] Creator added to `conversation_members` with role='admin'
- [ ] System message shows privacy status
- [ ] Channel members can see it in list

**UI/UX**
- [ ] Loading state shows during creation
- [ ] Success animation plays before redirect
- [ ] Form fields disabled during submission
- [ ] Error messages shown clearly

### Community Creation Tests
**Navigation**
- [ ] Tools tab → "New Community" button opens CreateCommunity page
- [ ] Back arrow returns to Tools page
- [ ] Creating community redirects to Chats list
- [ ] New community appears in Chats list immediately

**Form Validation**
- [ ] Error shows if community name is empty
- [ ] Community name accepts up to 50 characters
- [ ] Description is optional (max 300 chars)
- [ ] Icon upload works
- [ ] Icon preview shows after upload

**Member Settings**
- [ ] "Require approval" toggle default is OFF
- [ ] Toggle works to enable approval requirement
- [ ] Approval requirement shows in system message

**Database Integration**
- [ ] Community created in `conversations` table with type='channel'
- [ ] Creator added to `conversation_members` with role='admin'
- [ ] System message shows approval requirement
- [ ] Community members can see it in list

**UI/UX**
- [ ] Loading state shows during creation
- [ ] Success animation plays before redirect
- [ ] Form fields disabled during submission
- [ ] Error messages shown clearly

---

## Cross-Feature Integration Tests

### Tools Page Navigation
- [ ] Tools page shows three buttons: New Group, New Channel, New Community
- [ ] All three buttons navigate to correct creation pages
- [ ] Back button from each creation page returns to Tools
- [ ] Tab navigation between Chats, Updates, Tools, Calls, Settings works

### Chats List Integration
- [ ] New group appears in Chats list
- [ ] New channel appears in Chats list
- [ ] New community appears in Chats list
- [ ] Can tap to open and see messages
- [ ] Creator name shows in creation message
- [ ] Permissions/settings show in first message

### Mobile Responsiveness
- [ ] Email verification works on mobile viewport
- [ ] Group/channel/community forms responsive on mobile
- [ ] Buttons are touchable (minimum 44px height)
- [ ] Text fields have proper padding and sizing
- [ ] Photo preview scales correctly on mobile

---

## Browser Compatibility
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge

---

## Performance Tests
- [ ] Page loads < 3 seconds
- [ ] Form submission completes in < 2 seconds
- [ ] Photo uploads complete with progress indicator
- [ ] No console errors during testing
- [ ] No memory leaks with repeated creation

---

## Edge Cases & Error Handling
- [ ] Network error during creation shows error message
- [ ] Duplicate group name allowed (no validation)
- [ ] Very long names truncate properly
- [ ] Special characters in names handled correctly
- [ ] Unicode/emoji in names works
- [ ] Rapid double-clicks don't create duplicates
- [ ] Session expires during creation shows error
- [ ] User loses focus during creation handled gracefully

---

## Notes
- All database operations use Supabase
- Photo uploads go to Supabase storage (`chat-media` bucket)
- Existing database schema supports all features
- No migrations needed for Priority 1 & 2

---

## Sign-Off
- [ ] All Priority 1 tests passing
- [ ] All Priority 2 tests passing
- [ ] Ready for Priority 3 & 4 implementation
- [ ] Ready for production deployment
