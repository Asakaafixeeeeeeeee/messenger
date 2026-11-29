import { useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../config/supabase';
import Welcome from './Welcome';
import CreateAccount from './CreateAccount';
import EmailVerification from './EmailVerification';
import ChooseUsername from './ChooseUsername';
import FinishProfile from './FinishProfile';
import SignIn from './SignIn';
import './Auth.css';

export default function Onboarding() {
  const {
    currentStep,
    onboardingData,
    setStep,
    setOnboardingData,
  } = useAuthStore();

  useEffect(() => {
    // Check if user is already logged in
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        setStep('complete');
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      if (session?.user) {
        setStep('complete');
      } else {
        setStep('welcome');
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [setStep]);

  if (currentStep === 'complete') {
    return null; // Parent component handles navigation to MainApp
  }

  const handleCreateAccountClick = () => {
    setStep('signup');
  };

  const handleSignInClick = () => {
    setStep('signin');
  };

  const handleCreateAccount = async (
    displayName: string,
    email: string,
    password: string
  ) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (error) throw error;

      setOnboardingData({ displayName, email, password, username: '' });
      setStep('verify');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create account');
    }
  };

  const handleResendEmail = async () => {
    if (!onboardingData.email) {
      throw new Error('Email not found');
    }
    
    try {
      // Resend OTP via Supabase - trigger signup again which resends the email
      const { error } = await supabase.auth.signUp({
        email: onboardingData.email,
        password: onboardingData.password,
        options: {
          data: {
            display_name: onboardingData.displayName,
          },
        },
      });

      if (error && !error.message.includes('already registered')) {
        throw error;
      }
      // Success - email was resent
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to resend email');
    }
  };

  const handleCorrectEmail = () => {
    setStep('signup');
  };

  const handleVerified = async () => {
    if (!onboardingData.displayName) {
      throw new Error('Display name not found');
    }
    setStep('username');
  };

  const handleChooseUsername = async (username: string) => {
    try {
      setOnboardingData({ username });
      setStep('profile');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to save username');
    }
  };

  const handleFinishProfile = async () => {
    try {
      setStep('complete');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to save profile');
    }
  };

  const handleSkipProfile = async () => {
    setStep('complete');
  };

  return (
    <>
      {currentStep === 'welcome' && (
        <Welcome
          onCreateAccount={handleCreateAccountClick}
          onSignIn={handleSignInClick}
        />
      )}

      {currentStep === 'signup' && (
        <CreateAccount
          onBack={() => setStep('welcome')}
          onContinue={handleCreateAccount}
        />
      )}

      {currentStep === 'verify' && (
        <EmailVerification
          email={onboardingData.email || ''}
          onResendEmail={handleResendEmail}
          onCorrectEmail={handleCorrectEmail}
          onVerified={handleVerified}
        />
      )}

      {currentStep === 'username' && (
        <ChooseUsername
          displayName={onboardingData.displayName || ''}
          onContinue={handleChooseUsername}
        />
      )}

      {currentStep === 'profile' && (
        <FinishProfile
          onContinue={handleFinishProfile}
          onSkip={handleSkipProfile}
        />
      )}

      {currentStep === 'signin' && (
        <SignIn onNavigateToSignUp={handleCreateAccountClick} />
      )}
    </>
  );
}
