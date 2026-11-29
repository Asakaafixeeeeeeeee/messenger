import React, { useState, useEffect } from 'react';
import { Check, X, Loader } from 'lucide-react';
import './Auth.css';

interface UsernameProps {
  displayName: string;
  onContinue: (username: string) => Promise<void>;
}

export default function ChooseUsername({ displayName, onContinue }: UsernameProps) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<'available' | 'taken' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check username availability as user types (debounced)
  useEffect(() => {
    if (!username.trim()) {
      setAvailability(null);
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);
      setError(null);
      try {
        // Simulate API call to check username
        // In production, this would call a Supabase function
        await new Promise((resolve) => setTimeout(resolve, 500));

        const normalizedUsername = username.toLowerCase();
        // Simulated taken usernames for demo
        const takenUsernames = ['admin', 'test', 'demo', 'alice', 'bob', 'team'];
        
        if (takenUsernames.includes(normalizedUsername)) {
          setAvailability('taken');
        } else if (username.length < 3) {
          setAvailability(null);
        } else {
          setAvailability('available');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error checking username');
      } finally {
        setChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [username]);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (availability !== 'available') {
      setError('This username is not available');
      return;
    }

    setLoading(true);
    try {
      await onContinue(username);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save username');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Choose your username</h1>
        <p className="auth-description">
          People can use your username to find you and start a chat.
        </p>

        <form onSubmit={handleContinue} className="auth-form-panel">
          {error && <div className="auth-error">{error}</div>}

          <div className="username-input-wrapper">
            <span className="username-prefix">@</span>
            <input
              type="text"
              placeholder="username"
              value={username}
              onChange={(e) => {
                const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                setUsername(value);
              }}
              disabled={loading}
              className="auth-input username-input"
              autoFocus
              maxLength={30}
            />
            {checking ? (
              <Loader className="username-status-icon loading" size={20} />
            ) : availability === 'available' ? (
              <Check className="username-status-icon available" size={20} />
            ) : availability === 'taken' ? (
              <X className="username-status-icon taken" size={20} />
            ) : null}
          </div>

          {username.length > 0 && (
            <div className="username-hint">
              {checking ? (
                <span className="checking">Checking availability...</span>
              ) : availability === 'available' ? (
                <span className="available">✓ Available</span>
              ) : availability === 'taken' ? (
                <span className="taken">✗ Already taken</span>
              ) : username.length < 3 ? (
                <span className="info">At least 3 characters</span>
              ) : null}
            </div>
          )}

          <p className="username-info">
            {displayName}, this is how people will find you on Chat.
          </p>

          <button
            type="submit"
            disabled={
              loading ||
              !username.trim() ||
              username.length < 3 ||
              availability !== 'available'
            }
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
