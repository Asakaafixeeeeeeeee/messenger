import React, { useState } from 'react';
import { ArrowLeft, AlertCircle, Loader, CheckCircle } from 'lucide-react';
import { normalizePhoneNumber } from '../../utils/phoneService';
import './Auth.css';

interface AddPhoneToSignupProps {
  onBack: () => void;
  onContinue: (phoneNumber: string, countryCode: string) => Promise<void>;
  onSkip: () => Promise<void>;
}

const COUNTRY_CODES = [
  { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
  { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
  { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
  { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
];

export default function AddPhoneToSignup({
  onBack,
  onContinue,
  onSkip,
}: AddPhoneToSignupProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

  const validatePhoneNumber = (phone: string, country: string): boolean => {
    const normalized = normalizePhoneNumber(phone, country);

    // Validate Ghana format
    if (country === 'GH') {
      const pattern = /^\+233\d{9}$/;
      return pattern.test(normalized);
    }

    // Basic check for other countries
    return normalized.replace(/\D/g, '').length >= 10;
  };

  const handleAddPhone = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber, countryCode)) {
      if (countryCode === 'GH') {
        setError('Invalid Ghana phone number. Use 0XX XXX XXXX or +233XX XXX XXXX format.');
      } else {
        setError('Invalid phone number format');
      }
      return;
    }

    setLoading(true);
    try {
      setError(null);
      await onContinue(phoneNumber, countryCode);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add phone number';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      setError(null);
      await onSkip();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to skip';
      setError(message);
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
        <h1 className="auth-title">Add your phone number</h1>
        <p className="auth-description">
          People who have your number saved can find you on Y3NCHAT. You can add this later.
        </p>

        <form onSubmit={handleAddPhone} className="auth-form-panel">
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label>Country/Region</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              disabled={loading}
              className="auth-input"
            >
              {COUNTRY_CODES.map(country => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <input
              type="tel"
              placeholder={currentCountry.placeholder}
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (error) setError(null);
              }}
              disabled={loading}
              className="auth-input"
              autoComplete="tel"
            />
          </div>

          <div className="auth-actions">
            <button
              type="button"
              className="auth-link-button"
              onClick={handleSkip}
              disabled={loading}
            >
              {loading ? 'Skipping...' : 'Maybe Later'}
            </button>
            <button
              type="submit"
              disabled={loading || !phoneNumber.trim()}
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
          </div>
        </form>
      </div>
    </div>
  );
}
