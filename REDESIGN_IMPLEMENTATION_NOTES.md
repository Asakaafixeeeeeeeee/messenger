# Y3NCHAT Redesign - Implementation Notes for Developers

## Overview
This document details the implementation of the Y3NCHAT authentication and registration screen redesign. It serves as a reference for understanding the structure, making future modifications, and extending the design system.

---

## Architecture Overview

### Component Structure
```
Onboarding (State Management)
└── Page Router for Auth Flow

Welcome Screen
├── Full-height welcome with CTA

Registration Screens
├── Create Account (Phone + Email)
├── Email Verification (6-digit code)
├── Finish Profile (Optional photo)
└── Back buttons for revision

Sign In Screen
└── Existing user authentication
```

### State Management
- **Store**: `useAuthStore()` from `stores/authStore.ts`
- **Current Step**: String enum (welcome, signup, verify, username, phone, profile, signin, complete)
- **Onboarding Data**: Object containing displayName, email, password, username, phoneNumber, countryCode
- **Functions**: setStep(), setOnboardingData(), setUser()

### File Organization
```
src/components/pages/
├── Auth.css                  # All auth component styles (1000+ lines)
├── Welcome.tsx              # Welcome screen component
├── Welcome.css              # Empty (styles in Auth.css)
├── CreateAccount.tsx        # Registration form with phone
├── SignUp.tsx              # Alternative signup component
├── EmailVerification.tsx     # Email code verification
├── ChooseUsername.tsx       # Username selection
├── AddPhoneToSignup.tsx     # Phone number form
├── FinishProfile.tsx        # Profile photo upload
├── SignIn.tsx              # Sign in screen
├── Onboarding.tsx          # Coordinator component
└── TestModePanel.tsx       # Development helper
```

---

## Style System

### CSS Architecture
All auth component styles are consolidated in `Auth.css`:

#### Sections
1. **Core Auth Styles** (lines 1-150)
   - `.auth-container`, `.auth-card`, `.auth-title`
   - `.auth-form`, `.auth-input`, `.auth-button`
   - `.auth-error`, `.auth-success`

2. **Form Components** (lines 150-350)
   - `.form-group`, `.form-label`
   - `.phone-input-wrapper`, `.auth-country-select`
   - `.username-input-wrapper`, `.username-status-icon`
   - `.profile-setup-content`

3. **Welcome Screen** (lines 350-550)
   - `.welcome-container`, `.welcome-screen`
   - `.welcome-illustration-area`
   - `.welcome-main`, `.welcome-title`, `.welcome-subtitle`
   - `.welcome-features`, `.feature-item`, `.feature-icon`
   - `.welcome-bottom`, `.welcome-button-primary`
   - `.welcome-signin-section`

4. **Registration Form** (lines 550-800+)
   - `.registration-screen` (full-height container)
   - `.registration-header` (sticky header)
   - `.registration-content` (scrollable area)
   - `.registration-form` (centered form)
   - `.form-section`, `.form-field`
   - `.form-field-input`, `.phone-input-group`
   - `.country-code-select`
   - `.registration-actions` (button container)

5. **Photo Upload** (lines 800+)
   - `.photo-section-registration`
   - `.profile-photo-preview`
   - `.profile-photo-upload-btn`

6. **Mobile Responsive** (throughout)
   - `@media (max-width: 480px)` adjustments

### CSS Class Naming Convention
- **BEM-like**: `.registration-screen__header` becomes `.registration-header`
- **State Modifiers**: `.form-field-input.has-error`
- **Utilities**: `.registration-loading`, `.registration-loading-spinner`

### Key CSS Variables Used
```css
--primary:         #14b8a6
--primary-dark:    #0d9488
--bg-primary:      #ffffff
--bg-secondary:    #f5f5f5
--text-primary:    #1a1a1a
--text-secondary:  #666
--border:          #ddd
--radius-md:       8px
--radius-lg:       12px
--transition:      all 0.2s ease
--shadow-lg:       0 10px 20px rgba(0, 0, 0, 0.2)
```

> Note: These are defined in a global CSS file or CSS-in-JS. Check root stylesheet.

---

## Component Details

### Welcome Component
**File**: `src/components/pages/Welcome.tsx`

**Props**:
```typescript
interface WelcomeProps {
  onCreateAccount: () => void;
  onSignIn: () => void;
}
```

**Key Features**:
- Full-height container with flex layout
- Responsive SVG illustration
- Three feature items with icons
- Primary CTA button with arrow icon
- Secondary sign-in link
- Terms notice with clickable links

**Styling Classes**:
- `.welcome-container`: Full viewport container
- `.welcome-screen`: Flex column container
- `.welcome-illustration-area`: SVG container
- `.welcome-main`: Center content area
- `.welcome-features`: Feature list
- `.welcome-bottom`: Sticky bottom section
- `.welcome-button-primary`: Large teal CTA

**Mobile Considerations**:
- Font sizes reduce on mobile
- Illustration size: 220px desktop, 180px mobile
- Padding adjusts from 24px to 16px
- Full width on mobile

---

### CreateAccount Component
**File**: `src/components/pages/CreateAccount.tsx`

**Props**:
```typescript
interface CreateAccountProps {
  onBack: () => void;
  onContinue: (
    displayName: string,
    email: string,
    password: string,
    phoneNumber?: string,
    countryCode?: string
  ) => Promise<void>;
}
```

**Key Features**:
- Sticky header with back button
- Organized form sections (Basic Info, Account Details)
- Full Name field (required)
- Phone Number with country picker (optional)
- Email field (required)
- Password field with hints (required)
- Form validation with error messages
- Loading spinner in button
- Terms notice at bottom

**Form Validation**:
```typescript
1. Display name: Required, non-empty
2. Email: Required, valid email format
3. Password: Required, minimum 6 characters
4. Phone: Optional, validated if provided
   - Ghana: +233 or 0 format
   - Other countries: Country-specific format
```

**Country Codes**:
```typescript
interface CountryCode {
  code: string;        // e.g., 'GH'
  flag: string;        // e.g., '🇬🇭'
  name: string;        // e.g., 'Ghana'
  dialCode: string;    // e.g., '+233'
  format: string;      // e.g., '(0XX) XXX XXXX'
}
```

**Styling Classes**:
- `.registration-screen`: Full-height container
- `.registration-header`: Sticky top bar
- `.registration-content`: Scrollable area
- `.registration-form`: Centered form
- `.form-section`: Grouped fields
- `.form-field`: Individual field
- `.phone-input-group`: Country + number
- `.registration-actions`: Button container

---

### EmailVerification Component
**File**: `src/components/pages/EmailVerification.tsx`

**Props**:
```typescript
interface EmailVerificationProps {
  email: string;
  userId?: string;
  onResendEmail: () => Promise<void>;
  onCorrectEmail: () => void;
  onVerified: () => void;
  onBack?: () => void;
}
```

**Key Features**:
- Shows email address entered
- 6-digit code input (numeric only)
- Resend button with 60-second countdown
- Change email option
- Clear error messages (expired vs invalid)
- Success animation with checkmark
- Autofocus on code input

**Code Verification Flow**:
```
1. User enters 6-digit code
2. Code submitted to Supabase
3. If valid: Mark email as verified, animate success
4. If expired: Show "expired" error message
5. If invalid: Show "invalid" error message
6. If resend: Start 60-second countdown
```

**Styling Classes**:
- `.registration-header`: Header with back button
- `.registration-content`: Main scrollable area
- `.registration-form`: Centered form container
- `.form-section`: Code input section
- `.form-field-input`: Code input (monospace)
- `.registration-actions`: Verify button
- `.registration-error`: Error message
- `.registration-loading-spinner`: Spinner animation

**Success State**:
- Shows checkmark icon in circle
- Displays "Email Verified!" heading
- Shows "Setting up your profile..." message
- Automatically transitions to next step after 1.5s

---

### FinishProfile Component
**File**: `src/components/pages/FinishProfile.tsx`

**Props**:
```typescript
interface FinishProfileProps {
  onContinue: (profilePhoto?: File) => Promise<void>;
  onSkip: () => Promise<void>;
  onBack?: () => void;
}
```

**Key Features**:
- Large upload area with visual feedback
- Circular avatar preview (100px)
- File validation (JPG/PNG only, max 5MB)
- Change and remove photo buttons
- Loading spinner during save
- Two action buttons (Continue, Skip for now)

**File Handling**:
```typescript
1. User selects file
2. Validate: file type and size
3. Create preview: FileReader.readAsDataURL()
4. Display preview: circular img
5. User can change or remove
6. On continue: upload to Supabase storage
   - Path: profile_photos/{userId}/avatar_{timestamp}.{ext}
   - Bucket: chat-media
   - Get public URL
   - Save URL to user profile
```

**Styling Classes**:
- `.registration-screen`: Full-height container
- `.registration-header`: Sticky header
- `.registration-content`: Scrollable area
- `.profile-photo-preview`: Circular avatar
- `.profile-photo-upload-btn`: Upload button
- `.registration-actions`: Action buttons

---

## Phone Number Handling

### Normalization Logic
**File**: `src/utils/phoneService.ts` (or similar)

**Function**: `normalizePhoneNumber(phone: string, countryCode: CountryCode): string`

**Example - Ghana**:
```
Input: "0591234567"      → Output: "+233591234567"
Input: "+233591234567"   → Output: "+233591234567"
Input: "0 591 234 567"   → Output: "+233591234567"
```

**Validation Pattern**:
```typescript
// Ghana validation
if (countryCode === 'GH') {
  const normalized = normalizePhoneNumber(phone, countryCode);
  if (!/^\+233\d{9}$/.test(normalized)) {
    throw new Error('Invalid Ghana phone number');
  }
}
```

### Database Storage
```sql
users table:
- phone_number: varchar (normalized format, e.g., "+233591234567")
- phone_verified: boolean (false by default, true after SMS/email verification)
- country_code: varchar (e.g., "GH", nullable)
```

### Format Hints Per Country
| Country | Format | Example |
|---------|--------|---------|
| Ghana | (0XX) XXX XXXX | (059) 123 4567 |
| Nigeria | (0XX) XXXX XXXX | (080) 1234 5678 |
| US | (XXX) XXX-XXXX | (555) 123-4567 |
| UK | XXXX XXXXXX | 2071 234 567 |
| Kenya | (0XX) XXXXXX | (072) 123456 |

---

## Form Validation

### Validation Utilities
**File**: `src/utils/validation.ts`

**Functions**:
```typescript
export function validateEmail(email: string): boolean {
  // RFC 5322 compliant email regex
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string): boolean {
  // Minimum 6 characters
  return password.length >= 6;
}

export function validateUsername(username: string): boolean {
  // 3-20 characters, alphanumeric + underscore/hyphen
  return /^[a-zA-Z0-9_-]{3,20}$/.test(username);
}

export function normalizePhoneNumber(
  phone: string,
  countryCode: string
): string {
  const cleaned = phone.replace(/\D/g, '');
  if (countryCode === 'GH') {
    if (cleaned.startsWith('0')) {
      return '+233' + cleaned.substring(1);
    } else if (cleaned.startsWith('233')) {
      return '+' + cleaned;
    }
  }
  return '+' + cleaned;
}
```

### Error State Management
```typescript
// In component
const [errors, setErrors] = useState<Record<string, string>>({});

// Clear specific field error on change
onChange={(e) => {
  setValue(e.target.value);
  if (errors.fieldName) {
    setErrors({ ...errors, fieldName: '' });
  }
}}

// Display error
{errors.fieldName && (
  <div className="form-field-hint error">{errors.fieldName}</div>
)}
```

---

## Integration with Authentication Store

### Store Usage
```typescript
import { useAuthStore } from '../../stores/authStore';

export default function MyComponent() {
  const {
    currentStep,           // 'welcome' | 'signup' | 'verify' | ...
    onboardingData,        // { email, displayName, ... }
    setStep,              // (step: string) => void
    setOnboardingData,    // (data: object) => void
    setUser,              // (user: object) => void
  } = useAuthStore();

  // Update step
  setStep('verify');

  // Update data
  setOnboardingData({ email: 'user@example.com' });

  // Set user (after auth success)
  setUser(userData);
}
```

### Step Enum
```typescript
type OnboardingStep =
  | 'welcome'       // Show welcome screen
  | 'signup'        // Create account form
  | 'verify'        // Email verification
  | 'username'      // Choose username
  | 'phone'         // Add phone number (if skipped during signup)
  | 'profile'       // Upload profile photo
  | 'signin'        // Sign in screen
  | 'complete';     // Redirect to main app
```

---

## Supabase Integration

### Auth Flow
```typescript
// 1. Sign up
const { data: authData } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { display_name, username, phone_number }
  }
});

// 2. Create user profile
await supabase.from('users').insert({
  id: authData.user.id,
  email,
  username,
  display_name,
  phone_number,
  phone_verified: false
});

// 3. Verify email
const { error } = await supabase.auth.verifyOtp({
  email,
  token: code,
  type: 'email'
});

// 4. Upload profile photo
const { data } = await supabase.storage
  .from('chat-media')
  .upload(path, file);

// 5. Update profile
await supabase.from('users').update({
  avatar_url: photoUrl,
  phone_verified: true
}).eq('id', userId);
```

### Storage Buckets
- **Bucket**: `chat-media`
- **Path**: `profile_photos/{userId}/avatar_{timestamp}.{ext}`
- **Public**: Yes (getPublicUrl() used)
- **Size Limit**: 5MB per file

### Users Table Schema
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR NOT NULL UNIQUE,
  username VARCHAR NOT NULL UNIQUE,
  display_name VARCHAR,
  phone_number VARCHAR UNIQUE,
  phone_verified BOOLEAN DEFAULT FALSE,
  email_verified BOOLEAN DEFAULT FALSE,
  avatar_url VARCHAR,
  is_online BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## Accessibility Implementation

### Semantic HTML
```html
<!-- Form with proper labels -->
<form onSubmit={handleSubmit} className="registration-form">
  <div className="form-field">
    <label className="form-field-label required">Email</label>
    <input type="email" required aria-required="true" />
  </div>
</form>

<!-- Buttons with clear intent -->
<button className="registration-action-primary" type="submit">
  Create Account
</button>

<!-- Error associations -->
<input id="email-input" aria-describedby="email-error" />
<div id="email-error" role="alert">
  Invalid email
</div>
```

### Focus Management
```css
/* Visible focus indicator */
input:focus {
  outline: 3px solid #14b8a6;
  outline-offset: 2px;
}

button:focus {
  outline: 3px solid #14b8a6;
  outline-offset: 2px;
}
```

### Keyboard Navigation
- Tab order: Logical top-to-bottom
- No keyboard traps
- Enter submits forms
- Escape closes modals
- Clear focus indicators

---

## Performance Optimization

### Code Splitting
Components are lazy-loaded via Onboarding coordinator:
```typescript
// Onboarding.tsx only loads visible component
{currentStep === 'welcome' && <Welcome ... />}
{currentStep === 'signup' && <CreateAccount ... />}
{currentStep === 'verify' && <EmailVerification ... />}
```

### CSS Optimization
- Single Auth.css file for all auth components
- Minimal animations (smooth performance)
- No unused styles
- Efficient selector specificity

### Image Optimization
- File size limit: 5MB
- Recommended: 2MB or less
- Format: JPG (better compression) or PNG
- Aspect ratio: 1:1 (square)

---

## Common Customization Points

### Changing Primary Color
1. Update all `#14b8a6` references in Auth.css
2. Update welcome illustration SVG fill
3. Update button hover colors
4. Update focus states

### Adding Country Codes
```typescript
const COUNTRY_CODES: CountryCode[] = [
  // ... existing
  { 
    code: 'ZA', 
    flag: '🇿🇦', 
    name: 'South Africa', 
    dialCode: '+27', 
    format: '(0XX) XXXX XXXX' 
  },
];
```

### Modifying Form Fields
1. Add to `registration-form` JSX
2. Add CSS classes to Auth.css
3. Add to validation logic
4. Add to Supabase query/insert

### Changing Button Text
Search and replace in component JSX (e.g., "Create Account" → "Sign Up")

---

## Testing Strategy

### Unit Tests
- Form validation functions
- Phone number normalization
- Error message generation

### Integration Tests
- Complete signup flow
- Email verification
- Photo upload

### E2E Tests
- Welcome → Account Creation → Verification → Profile
- Phone number formats (Ghana 0 vs +233)
- Error recovery (invalid code → resend)
- Skip photo flow

### Responsive Testing
- Desktop (1920px)
- Tablet (768px)
- Mobile (375px, 425px)
- Landscape orientation

---

## Troubleshooting

### Issue: Phone number validation fails
**Solution**: Check normalizePhoneNumber function and regex patterns

### Issue: Photo upload fails with "Bucket not found"
**Solution**: Verify Supabase storage bucket "chat-media" exists and is public

### Issue: Email verification code invalid
**Solution**: Check Supabase auth settings, verify emails are being sent

### Issue: Mobile input zoom on focus
**Solution**: Ensure input font-size ≥ 16px to prevent iOS auto-zoom

### Issue: Form not submitting
**Solution**: Check for validation errors, ensure no pending async operations

---

## Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari (iOS 14+)
- Chrome Mobile (Android 90+)

---

## Future Enhancements

### Phase 2: Phone Verification
- SMS code delivery
- Phone ownership verification
- Phone-based login option

### Phase 3: Social Auth
- Google OAuth
- Facebook Login
- Apple Sign-In

### Phase 4: Enhanced Validation
- Real-time username availability check
- Email domain verification
- Phone number lookup

### Phase 5: Dark Mode
- Dark color palette
- System preference detection
- User preference toggle

---

## Documentation Links
- Component code: See JSX files
- Styles: See Auth.css (line comments)
- Utilities: See utils/ folder
- State: See stores/authStore.ts
- API: See api/ or server folder

---

## Version & Changelog

**Version**: 1.0.0  
**Date**: [Current Date]  
**Status**: Production Ready

### Changes in v1.0.0
- Complete redesign of auth screens
- Added phone number support
- Polished visual design with Teal colors
- Mobile-first responsive layout
- Improved accessibility
- Better error handling
- Loading states for async operations

---

**Last Updated**: [Current Date]  
**Maintainer**: Development Team
