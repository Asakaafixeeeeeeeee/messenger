import React, { useState } from 'react';
import { X, AlertCircle, Loader, CheckCircle } from 'lucide-react';
import { normalizePhoneNumber, updatePhoneNumber } from '../../utils/phoneService';
import '../ChatsPage.css';

interface AddPhoneNumberProps {
  userId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const COUNTRY_CODES = [
  { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
  { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
  { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
  { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
];

export default function AddPhoneNumber({ userId, onClose, onSuccess }: AddPhoneNumberProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [step, setStep] = useState<'input' | 'verify'>('input');

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

  const handleAddNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const normalized = normalizePhoneNumber(phoneNumber, countryCode);

      // Validate Ghana format
      if (countryCode === 'GH') {
        const pattern = /^\+233\d{9}$/;
        if (!pattern.test(normalized)) {
          setError('Invalid Ghana phone number. Use 0XX XXX XXXX or +233XX XXX XXXX format.');
          return;
        }
      }

      // For now, we'll skip actual SMS verification and mark as verified
      // In production, you'd send an SMS code and wait for verification
      await updatePhoneNumber(userId, phoneNumber, countryCode, true);

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add phone number';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="phone-modal" onClick={(e) => e.stopPropagation()}>
          <div className="phone-success">
            <CheckCircle size={48} className="success-icon" />
            <h2>Phone number added!</h2>
            <p>People can now find you by phone number.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="phone-modal" onClick={(e) => e.stopPropagation()}>
        <div className="phone-header">
          <h2>Add your phone number</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleAddNumber} className="phone-form">
          <p className="phone-subtext">
            People who have your number saved can find you on Y3NCHAT.
          </p>

          <div className="form-group">
            <label>Country/Region</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              disabled={loading}
            >
              {COUNTRY_CODES.map(country => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Phone number</label>
            <input
              type="tel"
              placeholder={currentCountry.placeholder}
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (error) setError(null);
              }}
              disabled={loading}
              autoComplete="tel"
            />
          </div>

          {error && (
            <div className="form-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="phone-form-actions">
            <button
              type="button"
              className="phone-btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Maybe Later
            </button>
            <button
              type="submit"
              className="phone-btn-primary"
              disabled={loading || !phoneNumber.trim()}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spinning" />
                  Adding...
                </>
              ) : (
                'Add Number'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
