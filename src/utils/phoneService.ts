import { supabase } from '../config/supabase';

export interface PhoneSearchResult {
  id: string;
  display_name: string;
  username: string;
  avatar_url?: string;
  phone_number: string;
}

export const normalizePhoneNumber = (phone: string, countryCode: string = 'GH'): string => {
  // Remove all non-digit characters except +
  let normalized = phone.replace(/[^\d+]/g, '');

  // If it starts with +, it's already international format
  if (normalized.startsWith('+')) {
    return normalized;
  }

  // Handle Ghana local format
  if (countryCode === 'GH') {
    // Accept 10 digits with leading 0 (0XXXXXXXXX) OR 9 digits without (XXXXXXXXX)
    // Both should become +233XXXXXXXXX (9 digits after country code)
    if (normalized.startsWith('0') && normalized.length === 10) {
      return '+233' + normalized.substring(1);
    } else if (!normalized.startsWith('0') && normalized.length === 9) {
      return '+233' + normalized;
    }
    // Invalid format
    return normalized;
  }

  // Add country code if not present for other countries
  const countryCodeMap: Record<string, string> = {
    'GH': '+233',
    'US': '+1',
    'UK': '+44',
    'NG': '+234',
  };

  const code = countryCodeMap[countryCode];
  if (code && !normalized.startsWith(code)) {
    return code + normalized;
  }

  return normalized;
};

// Validate phone number format
export const validatePhoneNumber = (phone: string, countryCode: string = 'GH'): boolean => {
  if (!phone || !phone.trim()) return false;

  const normalized = normalizePhoneNumber(phone, countryCode);

  if (countryCode === 'GH') {
    // After normalization, Ghana numbers should be +233 followed by exactly 9 digits
    return /^\+233\d{9}$/.test(normalized);
  }

  if (countryCode === 'NG') {
    return /^\+234\d{10}$/.test(normalized);
  }

  if (countryCode === 'US') {
    return /^\+1\d{10}$/.test(normalized);
  }

  if (countryCode === 'UK') {
    return /^\+44\d{10}$/.test(normalized);
  }

  return false;
};

// Search for user by phone number
export const searchUserByPhone = async (
  phoneNumber: string,
  countryCode: string = 'GH'
): Promise<PhoneSearchResult | null> => {
  try {
    const normalized = normalizePhoneNumber(phoneNumber, countryCode);

    const { data, error } = await supabase
      .from('users')
      .select('id, display_name, username, avatar_url, phone_number')
      .eq('phone_number', normalized)
      .eq('phone_verified', true)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = no rows returned (not an error)
      throw error;
    }

    return data as PhoneSearchResult | null;
  } catch (error) {
    console.error('Error searching user by phone:', error);
    throw error;
  }
};

// Update user's phone number and verification status via server endpoint
export const updatePhoneNumber = async (
  _userId: string,
  phoneNumber: string,
  countryCode: string = 'GH',
  verified: boolean = false,
  authToken?: string
): Promise<boolean> => {
  try {
    const normalized = normalizePhoneNumber(phoneNumber, countryCode);

    // Check if phone is already verified on another account
    if (verified) {
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('phone_number', normalized)
        .eq('phone_verified', true)
        .neq('id', _userId)
        .maybeSingle();

      if (existing) {
        throw new Error('This phone number is already linked to another account');
      }
    }

    // Get auth token if not provided
    let token = authToken;
    if (!token) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      token = session.access_token;
    }

    // Use server endpoint to bypass RLS
    const response = await fetch('/api/update-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        phone_number: normalized,
        phone_verified: verified,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Error updating phone number:', error);
    throw error;
  }
};

// Mark phone prompt as dismissed (for existing users)
export const dismissPhonePrompt = async (authToken?: string): Promise<boolean> => {
  try {
    // Get auth token if not provided
    let token = authToken;
    if (!token) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      token = session.access_token;
    }

    // Use server endpoint to bypass RLS
    const response = await fetch('/api/update-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        phone_prompt_dismissed: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Error dismissing phone prompt:', error);
    throw error;
  }
};

// Check if user should see the phone prompt
export const shouldShowPhonePrompt = (user: any): boolean => {
  // Show if: user exists AND no phone number AND hasn't dismissed prompt AND account is older than 1 minute
  if (!user) return false;
  if (user.phone_verified) return false; // Already has verified phone
  if (user.phone_prompt_dismissed) return false; // Already dismissed

  // Don't show for brand new accounts (less than 1 minute old)
  const accountAge = Date.now() - new Date(user.created_at).getTime();
  if (accountAge < 60000) return false;

  return true;
};
