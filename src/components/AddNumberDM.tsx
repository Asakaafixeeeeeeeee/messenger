import React, { useState } from 'react';
import { X, AlertCircle, Loader, ArrowRight } from 'lucide-react';
import { searchUserByPhone, normalizePhoneNumber } from '../../utils/phoneService';
import { supabase } from '../../config/supabase';
import '../ChatsPage.css';

interface AddNumberDMProps {
  currentUserId: string;
  onClose: () => void;
  onDMOpened: (userId: string, conversationId: string) => void;
}

const COUNTRY_CODES = [
  { code: 'GH', name: '+233 Ghana', placeholder: '0XX XXX XXXX' },
  { code: 'NG', name: '+234 Nigeria', placeholder: '0XX XXX XXXX' },
  { code: 'US', name: '+1 United States', placeholder: '(XXX) XXX-XXXX' },
  { code: 'UK', name: '+44 United Kingdom', placeholder: 'XXXX XXXXXX' },
];

export default function AddNumberDM({ currentUserId, onClose, onDMOpened }: AddNumberDMProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('GH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundUser, setFoundUser] = useState<any>(null);

  const currentCountry = COUNTRY_CODES.find(c => c.code === countryCode) || COUNTRY_CODES[0];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setFoundUser(null);

      const result = await searchUserByPhone(phoneNumber, countryCode);

      if (!result) {
        setError('No Y3NCHAT account found for this number.');
        return;
      }

      setFoundUser(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error searching for user';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDM = async () => {
    if (!foundUser) return;

    try {
      setLoading(true);
      setError(null);

      // Check if conversation already exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('type', 'direct')
        .or(`created_by.eq.${currentUserId},created_by.eq.${foundUser.id}`)
        .order('created_at', { ascending: false })
        .maybeSingle();

      let conversationId: string;

      if (existing) {
        conversationId = existing.id;
      } else {
        // Create new direct conversation
        const { data: newConversation, error: createError } = await supabase
          .from('conversations')
          .insert({
            type: 'direct',
            created_by: currentUserId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select('id')
          .single();

        if (createError) throw createError;

        conversationId = newConversation.id;

        // Add both users to the conversation
        const { error: memberError } = await supabase
          .from('conversation_members')
          .insert([
            {
              conversation_id: conversationId,
              user_id: currentUserId,
              joined_at: new Date().toISOString(),
            },
            {
              conversation_id: conversationId,
              user_id: foundUser.id,
              joined_at: new Date().toISOString(),
            },
          ]);

        if (memberError) throw memberError;

        // Don't create an empty message - wait for first actual message
      }

      onDMOpened(foundUser.id, conversationId);
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to open DM';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (foundUser) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="phone-modal" onClick={(e) => e.stopPropagation()}>
          <div className="phone-header">
            <h2>Open chat</h2>
            <button className="close-btn" onClick={onClose}>
              <X size={24} />
            </button>
          </div>

          <div className="user-found-card">
            {foundUser.avatar_url && (
              <img src={foundUser.avatar_url} alt={foundUser.display_name} />
            )}
            <div className="user-found-info">
              <h3>{foundUser.display_name}</h3>
              <p>@{foundUser.username}</p>
            </div>
          </div>

          <div className="phone-form-actions">
            <button
              className="phone-btn-secondary"
              onClick={() => setFoundUser(null)}
              disabled={loading}
            >
              Back
            </button>
            <button
              className="phone-btn-primary"
              onClick={handleOpenDM}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spinning" />
                  Opening...
                </>
              ) : (
                <>
                  Open Chat
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="form-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="phone-modal" onClick={(e) => e.stopPropagation()}>
        <div className="phone-header">
          <h2>Add by phone number</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSearch} className="phone-form">
          <p className="phone-subtext">
            Enter someone's phone number to find their Y3NCHAT account.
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
              Cancel
            </button>
            <button
              type="submit"
              className="phone-btn-primary"
              disabled={loading || !phoneNumber.trim()}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spinning" />
                  Searching...
                </>
              ) : (
                'Find User'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
