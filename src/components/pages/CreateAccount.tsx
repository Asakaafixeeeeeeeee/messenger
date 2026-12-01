import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { validateEmail, validatePassword } from '../../utils/validation';
import { normalizePhoneNumber } from '../../utils/phoneService';
import './Auth.css';

interface CreateAccountProps {
  onBack: () => void;
  onContinue: (displayName: string, email: string, password: string, phoneNumber?: string, countryCode?: string) => Promise<void>;
}

export default function CreateAccount({ onBack, onContinue }: CreateAccountProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const COUNTRY_CODES = [
    { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
    { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
    { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
    { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
  ];

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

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
      if (countryCode === 'GH') {
        const normalized = normalizePhoneNumber(phoneNumber, countryCode);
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
        phoneNumber.trim() ? countryCode : undefined
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <button className="auth-back-button" onClick={onBack} disabled={loading}>
          <ArrowLeft size={24} />
        </button>
      </div>

      <div className="auth-card">
        <h1 className="auth-title">Create your account</h1>

        <form onSubmit={handleSubmit} className="auth-form-panel">
          {errors.form && <div className="auth-error">{errors.form}</div>}

          <div className="form-group">
            <input
              type="text"
              placeholder="Display name"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (errors.displayName) {
                  setErrors({ ...errors, displayName: '' });
                }
              }}
              disabled={loading}
              className={`auth-input ${errors.displayName ? 'has-error' : ''}`}
              autoFocus
            />
            {errors.displayName && <span className="field-error">{errors.displayName}</span>}
          </div>

          <div className="form-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors({ ...errors, email: '' });
                }
              }}
              disabled={loading}
              className={`auth-input ${errors.email ? 'has-error' : ''}`}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors({ ...errors, password: '' });
                }
              }}
              disabled={loading}
              className={`auth-input ${errors.password ? 'has-error' : ''}`}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label className="auth-label">Phone Number (Optional)</label>
            <div className="phone-input-wrapper">
              <select
                value={countryCode}
                onChange={(e) => {
                  setCountryCode(e.target.value);
                  if (errors.phoneNumber) {
                    setErrors({ ...errors, phoneNumber: '' });
                  }
                }}
                disabled={loading}
                className="auth-country-select"
              >
                {COUNTRY_CODES.map(country => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                placeholder={currentCountry.placeholder}
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  if (errors.phoneNumber) {
                    setErrors({ ...errors, phoneNumber: '' });
                  }
                }}
                disabled={loading}
                className={`auth-input ${errors.phoneNumber ? 'has-error' : ''}`}
                autoComplete="tel"
              />
            </div>
            {errors.phoneNumber && <span className="field-error">{errors.phoneNumber}</span>}
          </div>

          <button 
            type="submit" 
            disabled={loading || !displayName.trim() || !email.trim() || !password} 
            className="auth-button"
          >
            {loading ? (
              <>
                <span className="button-loader" />
                Saving...
              </>
            ) : (
              'Continue'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
