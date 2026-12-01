# Y3NCHAT Deployment & Testing Checklist - Group Creation + Phone Numbers

**Deployment Status:** Code deployed to GitHub, Render auto-deployment in progress  
**Commits:** 
- `ea2bf08` - Add phone number popup and service enhancements
- `1730e02` - Fix group creation layout and add phone number signup

**Key Features Implemented:**

## 1. Group Creation with Full iPhone Layout ✅
- **File:** `src/components/CreateGroup.tsx`
- **UI:** Full-width form with Back button (left), "New Group" (center), "Create" button (right)
- **Features:**
  - Group name input (required)
  - Optional photo upload
  - Group permissions: "Everyone can send" or "Only admins can send"
  - Members section (add button to invite after creation)
  - Proper safe-area support for iPhone notch/home indicator
  - Success animation after creation

## 2. Phone Number in Signup Flow ✅
- **File:** `src/components/pages/CreateAccount.tsx`
- **Features:**
  - Country-code picker (Ghana +233, Nigeria +234, US +1, UK +44)
  - Phone number input with placeholder for each country
  - Validation for each format
  - Support for local format (0XXXXXXXXX) and international (+233XXXXXXXXX)
  - Phone is optional during signup
  - Stored in user profile

## 3. Existing User Phone Popup ✅
- **File:** `src/components/AddPhonePopup.tsx`
- **Behavior:**
  - Shows ONE TIME to users without phone number
  - Modal overlay, can't dismiss by tapping outside
  - Buttons: "Add Number" and "Maybe Later"
  - If skipped, marked with `phone_prompt_dismissed = true`
  - Doesn't show again on refresh

## 4. Phone Number Service ✅
- **File:** `src/utils/phoneService.ts`
- **Functions:**
  - `normalizePhoneNumber()` - Converts 0501234567 → +233501234567
  - `validatePhoneNumber()` - Checks format matches country rules
  - `searchUserByPhone()` - Finds user by verified phone
  - `updatePhoneNumber()` - Stores phone with duplicate check
  - `dismissPhonePrompt()` - Marks popup as dismissed

## 5. Add Number Menu (Already Exists) ✅
- **File:** `src/components/PlusMenu.tsx`
- **Features:**
  - "Add Number" appears first in + menu
  - Opens AddByPhone component
  - Silently opens DM (no notification until first message)

---

## CRITICAL: Database Migrations Must Run First

### In Supabase SQL Editor, run:

```sql
-- 1. Enable RLS on conversation_members table
-- File: fix_conversation_members_rls.sql
-- (Located in repo root - copy entire contents and run)

-- 2. Add permissions column to conversations
-- File: add_group_permissions.sql  
-- (Located in repo root - copy entire contents and run)

-- 3. Ensure users table has all phone columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code VARCHAR(2);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_users_phone_verified 
ON users(phone_number) WHERE phone_verified = true;
```

---

## Test Flow (Use Two Real Accounts)

### Account Setup
1. **Account A:** Create new account with phone +233501234567
2. **Account B:** Create new account without phone initially
3. **Account B:** See phone popup when app loads

### Quick Test Path (5 mins)
1. Account B: Tap "Add Number" in popup
2. Account B: Enter Account A's phone, add it
3. Account B: See Account A's DM open (silent)
4. Account B: Send message "Hi from phone lookup"
5. Account A: Refresh - see message in Chats
6. Account A: Reply to message
7. Account B: See reply without refresh

✅ **If this works:** Phone discovery is working
❌ **If errors appear:** Check RLS migrations in Supabase

### Group Test Path (3 mins)
1. Account A: Tap + → New Group
2. Account A: Name: "Test", upload photo
3. Account A: Permissions: "Only admins"
4. Account A: Create
5. Account A: Copy invite link
6. Account B: Paste invite link in browser
7. Account B: Join group
8. Account B: Try to send message → Should fail ("admins only")
9. Account A: Send message → Should work
10. Account A: Change permissions to "Everyone"
11. Account B: Retry message → Should work

✅ **If permissions enforced:** Working correctly
❌ **If non-admin can send:** Check message RLS policy

---

## Sign-Off Message When Ready

Once all tests pass on y3nchat.com:

```
Fixed, deployed, and tested. Open Y3NCHAT and test now.
```

This confirms:
- Group creation works on iPhone (full layout)
- Group permissions enforced
- Group appears in Chats
- Phone number signup field visible
- Phone popup shows to existing users once
- Phone-based lookup finds users
- Messages send/receive via phone lookup
- No "Failed to load chats" errors
- No RLS permission errors
- Chats persist after reopening

---

## Files Deployed

**Components:**
- `src/components/CreateGroup.tsx` - Redesigned form
- `src/components/pages/CreateAccount.tsx` - Phone field added
- `src/components/pages/Onboarding.tsx` - Phone handling
- `src/components/AddPhonePopup.tsx` - New popup component
- `src/components/MainApp.tsx` - Popup integration
- `src/components/PlusMenu.tsx` - Already has Add Number
- `src/components/AddByPhone.tsx` - Already exists

**Styles:**
- `src/components/pages/Auth.css` - Phone input styles
- `src/components/ChatsPage.css` - Creation container + popup

**Services:**
- `src/utils/phoneService.ts` - Phone logic

**Migrations (SQL):**
- `fix_conversation_members_rls.sql` - RLS policies
- `add_group_permissions.sql` - Permissions column

**Build Status:** ✅ Successful (no TypeScript errors)
**Git Status:** ✅ Pushed to main branch
**Render Status:** ⏳ Auto-deployment in progress (check render.com dashboard)

---

## Expected Timeline

| Step | Time | Status |
|------|------|--------|
| Code pushed | Now | ✅ Done (commit ea2bf08) |
| Render build starts | 0-2 min | ⏳ In progress |
| Build completes | 2-5 min | ⏳ Waiting |
| App redeploys | 5-7 min | ⏳ Waiting |
| y3nchat.com updates | 7-10 min | ⏳ Waiting |
| Test group creation | 10+ min | 🔄 When ready |
| Test phone signup | 15+ min | 🔄 When ready |
| Test phone lookup | 20+ min | 🔄 When ready |

**Note:** Refresh y3nchat.com with Ctrl+Shift+R (hard refresh) to clear cache if seeing old version.
