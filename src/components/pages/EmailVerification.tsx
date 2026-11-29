import { useState } from 'react';
import { Check, AlertCircle, Mail } from 'lucide-react';
import TestModePanel from './TestModePanel';
import './Auth.css';

interface EmailVerificationProps {
  email: string;
  onResendEmail: () => Promise<void>;
  onCorrectEmail: () => void;
  onVerified: () => void;
}

export default function EmailVerification({
  email,
  onResendEmail,
  onCorrectEmail,
  onVerified,
}: EmailVerificationProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [testModeVisible, setTestModeVisible] = useState(false);
  
  // Test mode: generate a 6-digit code for display
  const testCode = '123456';
  const isTestMode = import.meta.env.MODE === 'development' || import.meta.env.VITE_TEST_MODE === 'true';

  const handleResendEmail = async () => {
    setLoading(true);
    setError(null);
    try {
      await onResendEmail();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend email');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      // Simulate verification - in production, this would call Supabase
      if (verificationCode === '123456') {
        setVerified(true);
        setTimeout(() => onVerified(), 1500);
      } else {
        setError('Invalid verification code');
      }
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="success-animation">
            <div className="success-icon">
              <Check size={48} />
            </div>
          </div>
          <h1 className="auth-title">Email verified!</h1>
          <p className="auth-description">Setting up your profile...</p>
        </div>
        {isTestMode && (
          <TestModePanel
            isVisible={testModeVisible}
            onToggle={() => setTestModeVisible(!testModeVisible)}
          />
        )}
      </div>
    );
  }

  const handleTestSkipVerification = () => {
    setVerified(true);
    setTimeout(() => onVerified(), 1500);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="verification-icon">
          <Mail size={48} />
        </div>

        <h1 className="auth-title">Check your email</h1>
        
        <div className="verification-content">
          <p className="verification-email">{email}</p>
          <p className="verification-description">
            We sent a verification code to this email address. Enter it below to verify your account.
          </p>

          {error && (
            <div className="verification-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {showCodeInput ? (
            <div className="verification-form">
              <input
                type="text"
                placeholder="000000"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                disabled={loading}
                className="auth-input code-input"
                autoFocus
              />
              <button
                onClick={handleVerifyCode}
                disabled={loading || verificationCode.length !== 6}
                className="auth-button"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          ) : (
            <div className="verification-actions">
              <button
                onClick={() => setShowCodeInput(true)}
                className="auth-button"
              >
                Enter verification code
              </button>
              
              <div className="verification-links">
                <button
                  onClick={handleResendEmail}
                  disabled={loading}
                  className="verification-link"
                >
                  Resend email
                </button>
                <span className="separator">•</span>
                <button
                  onClick={onCorrectEmail}
                  disabled={loading}
                  className="verification-link"
                >
                  Correct email
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isTestMode && (
        <TestModePanel
          verificationCode={testCode}
          email={email}
          onVerifyEmail={handleTestSkipVerification}
          isVisible={testModeVisible}
          onToggle={() => setTestModeVisible(!testModeVisible)}
        />
      )}
    </div>
  );
}
