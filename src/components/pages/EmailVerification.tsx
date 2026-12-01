import { useState, useEffect } from 'react';
import { Check, AlertCircle, Mail, ChevronLeft } from 'lucide-react';
import { supabase } from '../../config/supabase';
import TestModePanel from './TestModePanel';
import './Auth.css';

interface EmailVerificationProps {
  email: string;
  userId?: string;
  onResendEmail: () => Promise<void>;
  onCorrectEmail: () => void;
  onVerified: () => void;
  onBack?: () => void;
}

export default function EmailVerification({
  email,
  userId,
  onResendEmail,
  onCorrectEmail,
  onVerified,
  onBack,
}: EmailVerificationProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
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

      // Mark email as verified in users table
      if (userId) {
        await supabase
          .from('users')
          .update({ email_verified: true })
          .eq('id', userId)
          .select('id');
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
      <div className="registration-screen">
        <div className="registration-header">
          <div style={{ width: 44 }} />
          <h1>Verified</h1>
          <div style={{ width: 44 }} />
        </div>

        <div className="registration-content">
          <div className="registration-form" style={{ gap: 24, alignItems: 'center' }}>
            <div style={{ 
              width: 80, 
              height: 80, 
              borderRadius: '50%', 
              background: 'rgba(34, 197, 94, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Check size={40} color="#22c55e" />
            </div>

            <div style={{ textAlign: 'center' }}>
              <h2 className="registration-form-title">Email Verified!</h2>
              <p className="registration-form-description">
                Your email has been successfully verified. Let's finish setting up your profile.
              </p>
            </div>
          </div>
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
    <div className="registration-screen">
      {/* Header */}
      <div className="registration-header">
        {onBack ? (
          <button 
            type="button"
            className="registration-header-back"
            onClick={onBack}
            disabled={loading}
          >
            <ChevronLeft size={24} />
          </button>
        ) : (
          <div style={{ width: 44 }} />
        )}
        <h1>Verify Email</h1>
        <div style={{ width: 44 }} />
      </div>

      {/* Content */}
      <div className="registration-content">
        <div className="registration-form">
          {/* Title and description */}
          <div>
            <div style={{ 
              width: 60, 
              height: 60, 
              borderRadius: '50%', 
              background: 'rgba(20, 184, 166, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <Mail size={32} color="#25D366" />
            </div>
            <h2 className="registration-form-title">Check Your Email</h2>
            <p className="registration-form-description">
              We sent a 6-digit verification code to
            </p>
            <p style={{ 
              fontSize: 14, 
              fontWeight: 600, 
              color: '#1a1a1a', 
              margin: '8px 0 16px 0',
              wordBreak: 'break-all'
            }}>
              {email}
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="registration-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Verification form */}
          <div className="form-section" style={{ marginTop: 20 }}>
            <label className="form-field-label required">Verification Code</label>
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
              className="form-field-input"
              autoFocus
              inputMode="numeric"
              style={{ 
                fontSize: 24, 
                letterSpacing: 8, 
                textAlign: 'center',
                fontWeight: 600,
                fontFamily: "'Courier New', monospace"
              }}
            />
          </div>

          {/* Actions */}
          <div className="registration-actions">
            <button
              onClick={handleVerifyCode}
              disabled={loading || verificationCode.length < 6}
              className="registration-action-primary"
            >
              {loading ? (
                <>
                  <span className="registration-loading-spinner" />
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </button>
          </div>

          {/* Help links */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: 12, 
            flexWrap: 'wrap',
            paddingTop: 16,
            borderTop: '1px solid #f0f0f0'
          }}>
            <button
              onClick={handleResendEmail}
              disabled={loading || !resendAvailable}
              style={{
                background: 'none',
                border: 'none',
                color: resendAvailable ? '#25D366' : '#999',
                fontSize: 14,
                fontWeight: 600,
                cursor: resendAvailable ? 'pointer' : 'not-allowed',
                padding: 0,
                textDecoration: 'underline',
                transition: 'opacity 0.2s'
              }}
            >
              {resendAvailable ? 'Resend code' : `Resend in ${resendCountdown}s`}
            </button>
            <span style={{ color: '#ddd' }}>•</span>
            <button
              onClick={onCorrectEmail}
              disabled={loading}
              style={{
                background: 'none',
                border: 'none',
                color: '#25D366',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
                transition: 'opacity 0.2s'
              }}
            >
              Change email
            </button>
          </div>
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
