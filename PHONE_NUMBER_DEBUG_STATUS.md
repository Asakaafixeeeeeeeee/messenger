# Phone Number Feature Debug Status

## Problem
The phone number update feature is not saving phone numbers to the database despite multiple implementation attempts.

## Symptoms
- When user enters a phone number in the Add Phone Number dialog and clicks "Add Number", the dialog closes but the number is not saved
- After reload, the button still shows "Add Phone Number" instead of displaying the saved number
- Supabase update queries appear to fail silently with no error returned

## Attempts Made

### 1. Server Endpoint Approach (Using /api/update-profile)
- Implemented POST /api/update-profile endpoint that uses Supabase service role key
- Updated AddPhonePopup to call the server endpoint instead of direct Supabase updates
- Result: Mysterious 406 "Not Acceptable" errors in browser console
- Root Cause: Express middleware routing issues (static middleware and catch-all route interfering with API routes)
- Fixes Applied:
  - Moved static middleware after API route definitions
  - Removed problematic catch-all SPA route
  - Configured static middleware with `fallthrough: true`
  - Used regex and middleware approaches to exclude /api/* from catch-all

### 2. Direct Supabase Updates (Current Approach)
- Reverted to direct Supabase updates using RLS policy "Users can update their own profile"
- Supabase query looks valid: `users.update({phone_number, phone_verified}).eq('id', userId)`
- Result: Updates still fail silently with no error returned

## Potential Root Causes

### 1. RLS Policy Issue
- The RLS policy "Users can update their own profile" with `WITH CHECK (auth.uid() = id)` should allow updates
- Possible column-level RLS restrictions not visible
- Possible issue: RLS policy not properly applied or has syntax error
- Theory: The `.select()` after update was triggering a second RLS check that was failing

### 2. Authentication Issue
- User might not be properly authenticated when making Supabase calls
- Session token might be expired or invalid
- Theory: If not authenticated, Supabase will silently return no rows without error when no RLS match

### 3. Supabase Configuration
- Phone_number column might have constraints (UNIQUE) that are causing issues
- Possible conflict with existing data
- Possible schema mismatch

## Changes Made to Code

### server.js
- Fixed middleware order to ensure API routes match before static files
- Configured static middleware to pass through on 404

### AddPhonePopup.tsx
- Updated to use direct Supabase instead of server endpoint (after trying server first)
- Added detailed console logging for debugging
- Removed `.select()` from update query to avoid secondary RLS check
- Added error handling and user-facing error messages

### userService.ts
- Created updateUserProfile() function for server endpoint approach
- Added detailed error logging

## Next Steps to Resolve

1. **Verify RLS Policy in Supabase Console**
   - Check if "Users can update their own profile" policy exists
   - Verify the USING and WITH CHECK clauses are correct
   - Check for any column-level RLS restrictions on phone_number

2. **Test with Supabase CLI**
   - Run direct queries against the database using authenticated session
   - Verify that updates work when bypassing client-side validation

3. **Check Supabase Logs**
   - Review Supabase audit logs to see if UPDATE queries are being rejected
   - Look for RLS policy violation errors

4. **Column-Level Permissions**
   - Check if there are column-level security policies on phone_number, phone_verified fields
   - Verify columns are not set to read-only

5. **Alternative: Use Service Role Directly in Frontend**
   - Create a client with service role key (not recommended for production but for testing)
   - If this works, the issue is definitely RLS

## Mystery 406 Error
- Persistent 406 "Not Acceptable" error appearing in browser console
- Source still unidentified - appears to be from some resource loading issue
- Not directly related to phone number update (error occurs even without testing feature)
- Suggested origins: Image, stylesheet, or Supabase request with incorrect Accept header

## Status: BLOCKED
Cannot proceed with phone number feature testing until RLS policy issue is resolved.
Recommend reviewing Supabase console RLS policies and running direct database tests.
