import { ArrowRight } from 'lucide-react';
import './Welcome.css';

interface WelcomeProps {
  onCreateAccount: () => void;
  onSignIn: () => void;
}

export default function Welcome({ onCreateAccount, onSignIn }: WelcomeProps) {
  return (
    <div className="welcome-container">
      {/* Full-height welcome screen */}
      <div className="welcome-screen">
        {/* Top spacer */}
        <div className="welcome-spacer-top" />

        {/* Illustration area */}
        <div className="welcome-illustration-area">
          <svg
            className="welcome-illustration"
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Light blue background cloud/wave shape */}
            <path
              d="M 20 80 Q 40 60 60 70 T 100 60 T 140 75 L 140 150 Q 100 180 60 150 Q 30 140 20 120 Z"
              fill="#D4E8F7"
              opacity="0.6"
            />
            
            {/* Left figure silhouette */}
            <circle cx="40" cy="90" r="8" fill="#A0BFD9" />
            <path d="M 40 100 L 35 115 M 40 100 L 45 115 M 35 115 L 32 130 M 45 115 L 48 130" 
              stroke="#A0BFD9" strokeWidth="2" fill="none" />

            {/* Center green circle with + */}
            <circle cx="100" cy="90" r="22" fill="#25D366" />
            <line x1="100" y1="80" x2="100" y2="100" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="90" y1="90" x2="110" y2="90" stroke="white" strokeWidth="3" strokeLinecap="round" />

            {/* Right figure silhouette */}
            <circle cx="160" cy="95" r="8" fill="#A0BFD9" />
            <path d="M 160 105 L 155 120 M 160 105 L 165 120 M 155 120 L 152 135 M 165 120 L 168 135" 
              stroke="#A0BFD9" strokeWidth="2" fill="none" />

            {/* Connecting lines */}
            <path d="M 48 95 L 78 90" stroke="#25D366" strokeWidth="2" strokeDasharray="3,3" opacity="0.5" />
            <path d="M 122 90 L 152 95" stroke="#25D366" strokeWidth="2" strokeDasharray="3,3" opacity="0.5" />
          </svg>
        </div>

        {/* Main content */}
        <div className="welcome-main">
          <h1 className="welcome-title">Welcome to Y3NCHAT</h1>
          
          <p className="welcome-subtitle">
            Fast, simple, and secure messaging for everyone
          </p>

          {/* Features list */}
          <div className="welcome-features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>End-to-end encrypted messages</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Share photos, videos, and voice notes</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Create groups and channels</span>
            </div>
          </div>
        </div>

        {/* Bottom section with terms and button */}
        <div className="welcome-bottom">
          <p className="welcome-terms">
            By tapping <strong>Agree &amp; Continue</strong>, you agree to Y3NCHAT's<br />
            <a href="#terms" className="terms-link">Terms of Service</a> and 
            <a href="#privacy" className="terms-link"> Privacy Policy</a>
          </p>

          <button 
            className="welcome-button-primary" 
            onClick={onCreateAccount}
          >
            Agree &amp; Continue
            <ArrowRight size={20} />
          </button>

          <div className="welcome-signin-section">
            <span>Already have an account?</span>
            <button 
              className="welcome-signin-button" 
              onClick={onSignIn}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
