import React, { useState } from 'react';
import { supabase } from '../../config/supabase';
import { validateEmail, validatePassword, validateUsername } from '../../utils/validation';
import './Auth.css';
import { ChevronLeft, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SignUpProps {
  onNavigateToSignIn: () => void;
  onNavigateToVerification?: (email: string, userId: string) => void;
}

interface CountryCode {
  code: string;
  flag: string;
  name: string;
  dialCode: string;
  format: string;
}

const COUNTRY_CODES: CountryCode[] = [
  { code: 'GH', flag: '🇬🇭', name: 'Ghana', dialCode: '+233', format: '(0XX) XXX XXXX' },
  { code: 'NG', flag: '🇳🇬', name: 'Nigeria', dialCode: '+234', format: '(0XX) XXXX XXXX' },
  { code: 'US', flag: '🇺🇸', name: 'United States', dialCode: '+1', format: '(XXX) XXX-XXXX' },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom', dialCode: '+44', format: 'XXXX XXXXXX' },
  { code: 'KE', flag: '🇰🇪', name: 'Kenya', dialCode: '+254', format: '(0XX) XXXXXX' },
];

export default function SignUp({ onNavigateToSignIn, onNavigateToVerification }: SignUpProps) {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Normalize Ghanaian phone number format
  const normalizePhoneNumber = (phoneNum: string, country: CountryCode): string => {
    const cleaned = phoneNum.replace(/\D/g, '');
    
    if (country.code === 'GH') {
      // Ghana: Convert 0XX... to +233XX...
      if (cleaned.startsWith('0')) {
        return '+233' + cleaned.substring(1);
      } else if (cleaned.startsWith('233')) {
        return '+' + cleaned;
      }
    }
    
    // Other countries
    if (!cleaned.startsWith(country.dialCode.replace('+', ''))) {
      return country.dialCode + cleaned;
    }
    
    return '+' + cleaned;
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validation
      if (!displayName.trim()) {
        throw new Error('Display name is required');
      }
      if (!phone.trim()) {
        throw new Error('Phone number is required');
      }
      if (!validateUsername(username)) {
        throw new Error('Username must be 3-20 characters (letters, numbers, underscore, hyphen)');
      }
      if (!validateEmail(email)) {
        throw new Error('Invalid email address');
      }
      const passwordValid = validatePassword(password);
      if (!passwordValid) {
        throw new Error('Password must be at least 6 characters');
      }

      // Normalize phone number
      const normalizedPhone = normalizePhoneNumber(phone, countryCode);

      // Check username availability
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('username', username.toLowerCase())
        .single();

      if (existingUser) {
        throw new Error('Username already taken');
      }

      // Check phone number availability
      const { data: existingPhone } = await supabase
        .from('users')
        .select('id')
        .eq('phone_number', normalizedPhone)
        .single();

      if (existingPhone) {
        throw new Error('This phone number is already in use');
      }

      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            username: username.toLowerCase(),
            phone_number: normalizedPhone,
          },
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Sign up failed');

      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          username: username.toLowerCase(),
          display_name: displayName,
          phone_number: normalizedPhone,
          phone_verified: false,
          is_online: false,
        });

      if (profileError) throw profileError;

      // Create notification settings
      await supabase
        .from('notification_settings')
        .insert({
          user_id: authData.user.id,
          enable_notifications: true,
          enable_sound: true,
          enable_vibration: true,
        });

      setSuccess(true);
      setError(null);

      // Navigate to verification screen if callback provided
      if (onNavigateToVerification) {
        setTimeout(() => {
          onNavigateToVerification(email, authData.user.id);
        }, 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="registration-screen">
        <div className="registration-header">
          <div style={{ width: 44 }} />
          <h1>Verify Email</h1>
          <div style={{ width: 44 }} />
        </div>

        <div className="registration-content">
          <div className="registration-form" style={{ gap: 24, alignItems: 'center' }}>
            <div style={{ 
              width: 80, 
              height: 80, 
              borderRadius: '50%', 
              background: 'rgba(34, 197, 94, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CheckCircle2 size={40} color="#22c55e" />
            </div>

            <div style={{ textAlign: 'center' }}>
              <h2 className="registration-form-title">Account Created!</h2>
              <p className="registration-form-description">
                Check your email at <strong>{email}</strong> for a verification code. 
                We'll verify your number next.
              </p>
            </div>

            <div style={{ width: '100%', marginTop: 16 }} className="registration-actions">
              <button className="registration-action-primary" onClick={onNavigateToSignIn}>
                Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="registration-screen">
      {/* Header */}
      <div className="registration-header">
        <button 
          type="button"
          className="registration-header-back"
          onClick={onNavigateToSignIn}
          disabled={loading}
        >
          <ChevronLeft size={24} />
        </button>
        <h1>Create Account</h1>
        <div style={{ width: 44 }} />
      </div>

      {/* Content */}
      <div className="registration-content">
        <form onSubmit={handleSignUp} className="registration-form">
          {/* Title and description */}
          <div>
            <h2 className="registration-form-title">Create Your Account</h2>
            <p className="registration-form-description">
              Fill in your details to get started on Y3NCHAT
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="registration-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Basic Information Section */}
          <div className="form-section">
            <h3 className="form-section-title">Basic Information</h3>

            {/* Display Name */}
            <div className="form-field">
              <label className="form-field-label required">Full Name</label>
              <input
                type="text"
                placeholder="e.g., John Doe"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={loading}
                className="form-field-input"
              />
            </div>

            {/* Phone Number */}
            <div className="form-field">
              <label className="form-field-label required">Phone Number</label>
              <div className="phone-input-group">
                <select
                  value={countryCode.code}
                  onChange={(e) => {
                    const selected = COUNTRY_CODES.find(c => c.code === e.target.value);
                    if (selected) setCountryCode(selected);
                  }}
                  disabled={loading}
                  className="country-code-select"
                >
                  {COUNTRY_CODES.map((code) => (
                    <option key={code.code} value={code.code}>
                      {code.flag} {code.code}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  placeholder={countryCode.format}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                  className="form-field-input form-field-input-with-country"
                />
              </div>
              <div className="form-field-hint">
                {countryCode.code === 'GH' ? 'Enter your number starting with 0 or +233' : 'Enter your number with country code'}
              </div>
            </div>

            {/* Username */}
            <div className="form-field">
              <label className="form-field-label required">Username</label>
              <input
                type="text"
                placeholder="e.g., john_doe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className="form-field-input"
              />
              <div className="form-field-hint">
                3-20 characters: letters, numbers, underscores, hyphens
              </div>
            </div>
          </div>

          {/* Account Section */}
          <div className="form-section">
            <h3 className="form-section-title">Account Details</h3>

            {/* Email */}
            <div className="form-field">
              <label className="form-field-label required">Email Address</label>
              <input
                type="email"
                placeholder="e.g., john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="form-field-input"
              />
            </div>

            {/* Password */}
            <div className="form-field">
              <label className="form-field-label required">Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="form-field-input"
              />
              <div className="form-field-hint">
                Use a strong password with uppercase, lowercase, and numbers
              </div>
            </div>
          </div>

          {/* Terms */}
          <p className="registration-form-description" style={{ marginTop: 8, fontSize: 12 }}>
            By creating an account, you agree to Y3NCHAT's<br />
            <a href="#terms" style={{ color: '#25D366', textDecoration: 'none', fontWeight: 500 }}>Terms of Service</a> and 
            <a href="#privacy" style={{ color: '#25D366', textDecoration: 'none', fontWeight: 500 }}> Privacy Policy</a>
          </p>

          {/* Actions */}
          <div className="registration-actions">
            <button 
              type="submit" 
              disabled={loading} 
              className="registration-action-primary"
            >
              {loading ? (
                <>
                  <span className="registration-loading-spinner" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>

            <button
              type="button"
              onClick={onNavigateToSignIn}
              disabled={loading}
              className="registration-action-secondary"
            >
              Already have an account? Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
