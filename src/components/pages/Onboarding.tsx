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
    setUser,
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

  const handleFinishProfile = async (profilePhoto?: File) => {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data?.session?.user?.id) {
        throw new Error('User not found');
      }

      const userId = data.session.user.id;
      let avatarUrl: string | null = null;

      // Upload profile photo if provided
      if (profilePhoto) {
        const fileExt = profilePhoto.name.split('.').pop();
        const fileName = `${userId}/avatar.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, profilePhoto, { upsert: true });

        if (uploadError) {
          throw new Error('Failed to upload photo');
        }

        const { data: publicUrl } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        avatarUrl = publicUrl.publicUrl;
      }

      // Update user profile in database
      const { error: updateError } = await supabase
        .from('users')
        .update({
          username: onboardingData.username || '',
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (updateError) {
        throw new Error('Failed to save profile');
      }

      // Fetch updated user data
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userData) {
        setUser(userData);
      }

      setStep('complete');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to save profile');
    }
  };

  const handleSkipProfile = async () => {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data?.session?.user?.id) {
        throw new Error('User not found');
      }

      const userId = data.session.user.id;

      // Update user profile without photo
      const { error } = await supabase
        .from('users')
        .update({
          username: onboardingData.username || '',
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) {
        throw new Error('Failed to save profile');
      }

      // Fetch updated user data
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userData) {
        setUser(userData);
      }

      setStep('complete');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to skip profile');
    }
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
