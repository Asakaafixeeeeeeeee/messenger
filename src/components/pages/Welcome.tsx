import { MessageCircle, Zap } from 'lucide-react';
import './Welcome.css';

interface WelcomeProps {
  onCreateAccount: () => void;
  onSignIn: () => void;
}

export default function Welcome({ onCreateAccount, onSignIn }: WelcomeProps) {
  return (
    <div className="welcome-container">
      <div className="welcome-content">
        {/* Animated Illustration */}
        <div className="welcome-illustration">
          <div className="illustration-circle primary">
            <MessageCircle size={48} />
          </div>
          <div className="illustration-circle secondary" />
          <div className="illustration-circle tertiary" />
          <div className="floating-icon">
            <Zap size={24} />
          </div>
        </div>

        {/* Title and Description */}
        <div className="welcome-text">
          <h1>Welcome to Chat</h1>
          <p>Connect with friends and family instantly. Fast, simple, and secure.</p>
        </div>

        {/* Action Buttons */}
        <div className="welcome-actions">
          <button className="welcome-button primary" onClick={onCreateAccount}>
            Create account
          </button>
          
          <div className="welcome-signin-link">
            <span>Already have an account?</span>
            <button className="link-button" onClick={onSignIn}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
