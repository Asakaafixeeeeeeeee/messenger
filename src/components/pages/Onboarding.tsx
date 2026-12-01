import { useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../config/supabase';
import { updatePhoneNumber } from '../../utils/phoneService';
import Welcome from './Welcome';
import CreateAccount from './CreateAccount';
import EmailVerification from './EmailVerification';
import ChooseUsername from './ChooseUsername';
import AddPhoneToSignup from './AddPhoneToSignup';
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

  /**
   * Generate a 6-digit verification code
   */
  const generateVerificationCode = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  /**
   * Send verification email via Resend
   */
  const sendVerificationEmailViaResend = async (
    emailAddress: string,
    name: string,
    code: string
  ): Promise<void> => {
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'verification',
          email: emailAddress,
          code: code,
          displayName: name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send email');
      }
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw error;
    }
  };

  const handleCreateAccount = async (
    displayName: string,
    email: string,
    password: string,
    phoneNumber?: string,
    countryCode?: string
  ) => {
    try {
      // Sign up with Supabase Auth (this will generate and store a verification code)
      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            phone_number: phoneNumber || null,
            country_code: countryCode || null,
          },
        },
      });

      if (error) throw error;
      if (!data.user?.id) throw new Error('Sign up failed');

      // Auto-sign in the user since email confirmation is disabled in Supabase
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        console.warn('Auto-signin after signup failed:', signInError);
        // Continue to verify step if auto-signin fails
        setOnboardingData({ displayName, email, password, username: '', phoneNumber, countryCode });
        setStep('verify');
        return;
      }

      // If auto-signin succeeded, skip email verification and go to username
      setOnboardingData({ displayName, email, password, username: '', phoneNumber, countryCode });
      setStep('username');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create account');
    }
  };

  const handleResendEmail = async () => {
    if (!onboardingData.email) {
      throw new Error('Email not found');
    }
    
    try {
      // Generate new verification code
      const verificationCode = generateVerificationCode();
      
      // Trigger Supabase to resend (or we can call resend directly)
      const { error } = await supabase.auth.signUp({
        email: onboardingData.email,
        password: onboardingData.password || '',
        options: {
          data: {
            display_name: onboardingData.displayName || 'User',
          },
        },
      });

      if (error && !error.message.includes('already registered')) {
        throw error;
      }

      // Send email via Resend with the new code
      try {
        await sendVerificationEmailViaResend(
          onboardingData.email,
          onboardingData.displayName || 'User',
          verificationCode
        );
      } catch (emailError) {
        console.warn('Resend failed:', emailError);
        // Continue - Supabase will have sent something
      }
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
      setStep('phone');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to save username');
    }
  };

  const handleAddPhone = async (phoneNumber: string, countryCode: string) => {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data?.session?.user?.id) {
        throw new Error('User not found');
      }

      await updatePhoneNumber(data.session.user.id, phoneNumber, countryCode, true);
      setOnboardingData({ ...onboardingData, phoneNumber, countryCode });
      setStep('profile');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add phone number');
    }
  };

  const handleSkipPhone = async () => {
    setStep('profile');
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
        const fileName = `profile_photos/${userId}/avatar_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('chat-media')
          .upload(fileName, profilePhoto, { upsert: true });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw new Error('Failed to upload photo: ' + (uploadError.message || 'Unknown error'));
        }

        const { data: publicUrl } = supabase.storage
          .from('chat-media')
          .getPublicUrl(fileName);

        avatarUrl = publicUrl.publicUrl;
      }

      // Get session token for auth
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.access_token) {
        throw new Error('No active session');
      }

      // Update user profile via backend API (bypasses RLS)
      const updatePayload: any = {
        display_name: onboardingData.displayName || '',
        username: onboardingData.username || '',
      };
      if (avatarUrl) {
        updatePayload.avatar_url = avatarUrl;
      }
      // Include phone number if provided during signup
      if (onboardingData.phoneNumber) {
        updatePayload.phone_number = onboardingData.phoneNumber;
        updatePayload.phone_verified = true;
      }

      const updateResponse = await fetch('/api/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify(updatePayload),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(errorData.error || 'Failed to save profile');
      }

      const { data: updateResponseData } = await updateResponse.json();
      
      if (updateResponseData) {
        setUser(updateResponseData);
      }

      setStep('complete');
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to save profile');
    }
  };

  const handleSkipProfile = async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.access_token) {
        throw new Error('No active session');
      }

      // Update user profile via backend API (bypasses RLS)
      const updatePayload: any = {
        display_name: onboardingData.displayName || '',
        username: onboardingData.username || '',
      };
      // Include phone number if provided during signup
      if (onboardingData.phoneNumber) {
        updatePayload.phone_number = onboardingData.phoneNumber;
        updatePayload.phone_verified = true;
      }

      const updateResponse = await fetch('/api/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify(updatePayload),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(errorData.error || 'Failed to save profile');
      }

      const { data: updateResponseData } = await updateResponse.json();
      
      if (updateResponseData) {
        setUser(updateResponseData);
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

      {currentStep === 'phone' && (
        <AddPhoneToSignup
          onBack={() => setStep('username')}
          onContinue={handleAddPhone}
          onSkip={handleSkipPhone}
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
