import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { validateEmail, validatePassword } from '../../utils/validation';
import './Auth.css';

interface CreateAccountProps {
  onBack: () => void;
  onContinue: (displayName: string, email: string, password: string) => Promise<void>;
}

export default function CreateAccount({ onBack, onContinue }: CreateAccountProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await onContinue(displayName, email, password);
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
