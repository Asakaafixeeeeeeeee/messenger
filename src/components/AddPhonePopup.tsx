import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { normalizePhoneNumber, validatePhoneNumber } from '../utils/phoneService';
import { supabase } from '../config/supabase';
import './pages/Auth.css';

interface AddPhonePopupProps {
  userId: string;
  onClose: () => void;
  onPhoneAdded?: () => void;
}

const COUNTRY_CODES = [
  { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
  { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
  { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
  { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
];

export default function AddPhonePopup({ userId, onClose, onPhoneAdded }: AddPhonePopupProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

  const handleAddNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber, countryCode)) {
      setError('Invalid phone number format');
      return;
    }

    setLoading(true);
    try {
      const normalized = normalizePhoneNumber(phoneNumber, countryCode);

      // Use direct Supabase update since RLS policy allows users to update their own records
      console.log('Updating phone number directly with Supabase...');
      console.log('User ID:', userId);
      console.log('Normalized phone:', normalized);
      
      const { data, error: updateError } = await supabase
        .from('users')
        .update({
          phone_number: normalized,
          phone_verified: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select();

      console.log('Update response - data:', data, 'error:', updateError);

      if (updateError) {
        console.error('Update error details:', updateError);
        throw new Error(updateError.message || 'Failed to update phone number');
      }

      if (!data || data.length === 0) {
        throw new Error('Update returned no rows - possible RLS policy issue');
      }

      console.log('Phone number updated successfully');

      // Mark phone prompt as dismissed
      console.log('Marking phone prompt as dismissed...');
      const { error: dismissError } = await supabase
        .from('users')
        .update({ 
          phone_prompt_dismissed: true,
          phone_prompt_dismissed_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (dismissError) {
        console.error('Error dismissing prompt:', dismissError);
        // Don't throw - this is secondary
      }

      console.log('Phone prompt dismissed');

      // Close popup and notify parent
      onPhoneAdded?.();
      onClose();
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
      // Mark popup as dismissed so it doesn't show again
      const { error } = await supabase
        .from('users')
        .update({ phone_prompt_dismissed: true })
        .eq('id', userId)
        .select('id');

      if (error) throw error;
      onClose();
    } catch (err) {
      console.error('Failed to dismiss popup:', err);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="popup-overlay">
      <div className="popup-modal">
        <div className="popup-header">
          <h2>Add your phone number</h2>
          <button className="popup-close" onClick={onClose} disabled={loading}>
            <X size={24} />
          </button>
        </div>

        <div className="popup-content">
          <p className="popup-description">
            Add your phone number so friends can find you on Y3NCHAT
          </p>

          <form onSubmit={handleAddNumber} className="popup-form">
            {error && (
              <div className="verification-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="auth-label">Country</label>
              <select
                value={countryCode}
                onChange={(e) => {
                  setCountryCode(e.target.value);
                  setError(null);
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
            </div>

            <div className="form-group">
              <label className="auth-label">Phone Number</label>
              <input
                type="tel"
                placeholder={currentCountry.placeholder}
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  setError(null);
                }}
                disabled={loading}
                className="auth-input"
                autoComplete="tel"
              />
            </div>

            <div className="popup-actions">
              <button
                type="submit"
                disabled={loading || !phoneNumber.trim()}
                className="auth-button"
              >
                {loading ? 'Adding...' : 'Add Number'}
              </button>
              <button
                type="button"
                onClick={handleSkip}
                disabled={loading}
                className="auth-link-button"
              >
                Maybe Later
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
