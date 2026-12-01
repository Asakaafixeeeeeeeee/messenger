import React, { useState } from 'react';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { validateEmail, validatePassword } from '../../utils/validation';
import { normalizePhoneNumber } from '../../utils/phoneService';
import './Auth.css';

interface CreateAccountProps {
  onBack: () => void;
  onContinue: (displayName: string, email: string, password: string, phoneNumber?: string, countryCode?: string) => Promise<void>;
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

export default function CreateAccount({ onBack, onContinue }: CreateAccountProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!displayName.trim()) {
      newErrors.displayName = 'Display name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Phone is optional, but if provided, validate it
    if (phoneNumber.trim()) {
      if (countryCode.code === 'GH') {
        const normalized = normalizePhoneNumber(phoneNumber, countryCode.code);
        if (!/^\+233\d{9}$/.test(normalized)) {
          newErrors.phoneNumber = 'Invalid Ghana phone number';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await onContinue(
        displayName,
        email,
        password,
        phoneNumber.trim() ? phoneNumber : undefined,
        phoneNumber.trim() ? countryCode.code : undefined
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-screen">
      {/* Header */}
      <div className="registration-header">
        <button 
          type="button"
          className="registration-header-back"
          onClick={onBack}
          disabled={loading}
        >
          <ChevronLeft size={24} />
        </button>
        <h1>Create Account</h1>
        <div style={{ width: 44 }} />
      </div>

      {/* Content */}
      <div className="registration-content">
        <form onSubmit={handleSubmit} className="registration-form">
          {/* Title and description */}
          <div>
            <h2 className="registration-form-title">Create Your Account</h2>
            <p className="registration-form-description">
              Fill in your details to get started on Y3NCHAT
            </p>
          </div>

          {/* Error message */}
          {errors.form && (
            <div className="registration-error">
              <AlertCircle size={18} />
              <span>{errors.form}</span>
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
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (errors.displayName) {
                    setErrors({ ...errors, displayName: '' });
                  }
                }}
                disabled={loading}
                className={`form-field-input ${errors.displayName ? 'has-error' : ''}`}
                autoFocus
              />
              {errors.displayName && (
                <div className="form-field-hint error">{errors.displayName}</div>
              )}
            </div>

            {/* Phone Number */}
            <div className="form-field">
              <label className="form-field-label">Phone Number (Optional)</label>
              <div className="phone-input-group">
                <select
                  value={countryCode.code}
                  onChange={(e) => {
                    const selected = COUNTRY_CODES.find(c => c.code === e.target.value);
                    if (selected) setCountryCode(selected);
                    if (errors.phoneNumber) {
                      setErrors({ ...errors, phoneNumber: '' });
                    }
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
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (errors.phoneNumber) {
                      setErrors({ ...errors, phoneNumber: '' });
                    }
                  }}
                  disabled={loading}
                  className={`form-field-input form-field-input-with-country ${errors.phoneNumber ? 'has-error' : ''}`}
                />
              </div>
              {errors.phoneNumber && (
                <div className="form-field-hint error">{errors.phoneNumber}</div>
              )}
              <div className="form-field-hint">
                {countryCode.code === 'GH' ? 'Enter your number starting with 0 or +233' : 'Enter your number with country code'}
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
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors({ ...errors, email: '' });
                  }
                }}
                disabled={loading}
                className={`form-field-input ${errors.email ? 'has-error' : ''}`}
              />
              {errors.email && (
                <div className="form-field-hint error">{errors.email}</div>
              )}
            </div>

            {/* Password */}
            <div className="form-field">
              <label className="form-field-label required">Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors({ ...errors, password: '' });
                  }
                }}
                disabled={loading}
                className={`form-field-input ${errors.password ? 'has-error' : ''}`}
              />
              {errors.password && (
                <div className="form-field-hint error">{errors.password}</div>
              )}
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
              disabled={loading || !displayName.trim() || !email.trim() || !password} 
              className="registration-action-primary"
            >
              {loading ? (
                <>
                  <span className="registration-loading-spinner" />
                  Saving...
                </>
              ) : (
                'Continue'
              )}
            </button>

            <button
              type="button"
              onClick={onBack}
              disabled={loading}
              className="registration-action-secondary"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
