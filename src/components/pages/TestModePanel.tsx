import { useState, useEffect } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import './TestModePanel.css';

interface TestModePanelProps {
  verificationCode?: string;
  email?: string;
  onVerifyEmail?: () => void;
  isVisible: boolean;
  onToggle: () => void;
}

export default function TestModePanel({
  verificationCode,
  email,
  onVerifyEmail,
  isVisible,
  onToggle,
}: TestModePanelProps) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    if (verificationCode) {
      navigator.clipboard.writeText(verificationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isVisible) {
    return (
      <button
        onClick={onToggle}
        className="test-mode-toggle"
        title="Toggle Test Mode Panel"
        aria-label="Toggle Test Mode Panel"
      >
        🧪
      </button>
    );
  }

  return (
    <div className="test-mode-panel">
      <div className="test-mode-header">
        <h3>🧪 Test Mode (Development Only)</h3>
        <button
          onClick={onToggle}
          className="test-mode-close"
          aria-label="Close test panel"
        >
          <X size={18} />
        </button>
      </div>

      <div className="test-mode-content">
        {email && (
          <div className="test-mode-item">
            <label>Email:</label>
            <code>{email}</code>
          </div>
        )}

        {verificationCode && (
          <div className="test-mode-item">
            <label>Verification Code:</label>
            <div className="test-mode-code-display">
              <code className={showCode ? 'visible' : 'hidden'}>
                {showCode ? verificationCode : '••••••'}
              </code>
              <button
                onClick={() => setShowCode(!showCode)}
                className="test-mode-toggle-visibility"
                aria-label={showCode ? 'Hide code' : 'Show code'}
              >
                {showCode ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button
                onClick={copyToClipboard}
                className="test-mode-copy-btn"
                aria-label="Copy code"
              >
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        )}

        {onVerifyEmail && (
          <button
            onClick={onVerifyEmail}
            className="test-mode-verify-btn"
          >
            ✓ Skip Email Verification (Test Only)
          </button>
        )}

        <div className="test-mode-info">
          <p>⚠️ Test mode is for development only. Disable before production.</p>
        </div>
      </div>
    </div>
  );
}
