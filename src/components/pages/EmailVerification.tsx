import { useState, useEffect } from 'react';
import { Check, AlertCircle, Mail } from 'lucide-react';
import { supabase } from '../../config/supabase';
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
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resendAvailable, setResendAvailable] = useState(true);
  
  // Test mode: generate a 6-digit code for display
  const testCode = '123456';
  const isTestMode = import.meta.env.MODE === 'development' || import.meta.env.VITE_TEST_MODE === 'true';

  // Handle resend countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (resendCountdown > 0) {
      interval = setInterval(() => {
        setResendCountdown((prev) => prev - 1);
      }, 1000);
    } else if (resendCountdown === 0 && !resendAvailable) {
      setResendAvailable(true);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCountdown, resendAvailable]);

  const handleResendEmail = async () => {
    setLoading(true);
    setError(null);
    setResendAvailable(false);
    setResendCountdown(60);
    
    try {
      await onResendEmail();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend email');
      setResendAvailable(true);
      setResendCountdown(0);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }
    
    if (verificationCode.length < 6) {
      setError('Verification code must be at least 6 digits');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      // Verify the code using Supabase
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode,
        type: 'email',
      });

      if (verifyError) {
        if (verifyError.message.includes('expired')) {
          setError('Verification code has expired. Please request a new one.');
        } else if (verifyError.message.includes('invalid') || verifyError.message.includes('Invalid')) {
          setError('Invalid verification code. Please check and try again.');
        } else {
          setError(verifyError.message || 'Verification failed');
        }
        return;
      }

      setVerified(true);
      setTimeout(() => onVerified(), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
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
            We sent a 6-digit verification code to this email address. Enter it below to verify your account.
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
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                  setVerificationCode(value);
                }}
                maxLength={8}
                disabled={loading}
                className="auth-input code-input"
                autoFocus
                inputMode="numeric"
              />
              <button
                onClick={handleVerifyCode}
                disabled={loading || verificationCode.length < 6}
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
                  disabled={loading || !resendAvailable}
                  className="verification-link"
                >
                  {resendAvailable ? 'Resend code' : `Resend in ${resendCountdown}s`}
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
