import { useState } from 'react';
import { ArrowLeft, Phone } from 'lucide-react';
import { supabase } from '../config/supabase';
import { normalizePhoneNumber, searchUserByPhone } from '../utils/phoneService';
import './ChatsPage.css';

interface AddByPhoneProps {
  onBack: () => void;
  onUserFound: (userId: string) => Promise<void>;
}

const COUNTRY_CODES = [
  { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
  { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
  { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
  { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
];

export default function AddByPhone({ onBack, onUserFound }: AddByPhoneProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundUser, setFoundUser] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

  const validatePhoneNumber = (phone: string): boolean => {
    const normalized = normalizePhoneNumber(phone, countryCode);
    // Ghana format: +233 followed by 9 digits
    if (countryCode === 'GH') {
      return /^\+233\d{9}$/.test(normalized);
    }
    // Basic check for other countries
    return normalized.replace(/\D/g, '').length >= 10;
  };

  const handleSearch = async () => {
    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      if (countryCode === 'GH') {
        setError('Invalid Ghana phone number. Use 0XX XXX XXXX or +233XX XXX XXXX format.');
      } else {
        setError('Invalid phone number format');
      }
      return;
    }

    setSearching(true);
    setError(null);
    try {
      const user = await searchUserByPhone(phoneNumber, countryCode);
      if (user) {
        setFoundUser(user);
        setError(null);
      } else {
        setFoundUser(null);
        setError('No Y3NCHAT account found for this number');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error searching for user';
      setError(message);
      setFoundUser(null);
    } finally {
      setSearching(false);
    }
  };

  const handleAddUser = async () => {
    if (!foundUser?.id) return;

    setLoading(true);
    try {
      await onUserFound(foundUser.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to open chat';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !searching && phoneNumber.trim()) {
      handleSearch();
    }
  };

  return (
    <div className="add-by-phone-container">
      <div className="add-by-phone-header">
        <button className="back-btn" onClick={onBack} disabled={loading}>
          <ArrowLeft size={24} />
        </button>
        <h1>Add by Phone Number</h1>
      </div>

      <div className="add-by-phone-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="phone-form">
          <div className="form-group">
            <label>Country/Region</label>
            <select
              value={countryCode}
              onChange={(e) => {
                setCountryCode(e.target.value);
                setFoundUser(null);
                setError(null);
              }}
              disabled={loading || searching}
              className="form-input"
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
                if (error && !error.includes('No Y3NCHAT')) setError(null);
              }}
              onKeyPress={handleKeyPress}
              disabled={loading || searching}
              className="form-input"
              autoComplete="tel"
            />
          </div>

          <button
            onClick={handleSearch}
            disabled={loading || searching || !phoneNumber.trim()}
            className="search-btn"
          >
            {searching ? (
              <>
                <span className="loader" />
                Searching...
              </>
            ) : (
              <>
                <Phone size={18} />
                Search
              </>
            )}
          </button>
        </div>

        {foundUser && (
          <div className="user-found-card">
            {foundUser.avatar_url && (
              <img src={foundUser.avatar_url} alt={foundUser.display_name} />
            )}
            <div className="user-info">
              <div className="user-name">{foundUser.display_name}</div>
              <div className="user-username">@{foundUser.username}</div>
            </div>
            <button
              onClick={handleAddUser}
              disabled={loading}
              className="add-btn"
            >
              {loading ? 'Opening...' : 'Chat'}
            </button>
          </div>
        )}

        {!foundUser && !error && phoneNumber && !searching && (
          <div className="no-results">
            <Phone size={48} />
            <p>Enter a phone number and search to find a Y3NCHAT user</p>
          </div>
        )}
      </div>
    </div>
  );
}
