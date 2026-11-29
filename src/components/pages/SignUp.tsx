import React, { useState } from 'react';
import { supabase } from '../../config/supabase';
import { validateEmail, validatePassword, validateUsername } from '../../utils/validation';
import './Auth.css';

interface SignUpProps {
  onNavigateToSignIn: () => void;
}

export default function SignUp({ onNavigateToSignIn }: SignUpProps) {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validation
      if (!displayName.trim()) {
        throw new Error('Display name is required');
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

      // Check username availability
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('username', username.toLowerCase())
        .single();

      if (existingUser) {
        throw new Error('Username already taken');
      }

      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            username: username.toLowerCase(),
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        
        {success && (
          <div className="auth-success">
            <p>Account created! Please check your email to verify your account.</p>
            <button onClick={onNavigateToSignIn} className="auth-link">
              Back to Sign In
            </button>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSignUp} className="auth-form">
            {error && <div className="auth-error">{error}</div>}

            <input
              type="text"
              placeholder="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={loading}
              className="auth-input"
            />

            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              className="auth-input"
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="auth-input"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="auth-input"
            />

            <button type="submit" disabled={loading} className="auth-button">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={onNavigateToSignIn}
              disabled={loading}
              className="auth-link-button"
            >
              Already have an account? Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
