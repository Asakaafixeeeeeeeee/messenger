import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../config/app';
import { useAuthStore } from '../stores/authStore';
import Onboarding from './pages/Onboarding';
import MainAppRefactored from './MainAppRefactored';
import type { User } from '../types/user';

export default function App() {
  const { user, currentStep, setUser, setLoading, setStep } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const initAuth = async () => {
      try {
        // If Supabase is not configured, skip auth and go to app in demo mode
        if (!supabaseConfigured) {
          console.log('Supabase not configured. Running in demo mode.');
          setStep('complete');
          setSessionLoading(false);
          setMounted(true);
          return;
        }

        const { supabase } = await import('../config/supabase');
        
        // Try to restore session from browser storage
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          try {
            const { data: userData } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();
            
            if (userData) {
              setUser(userData as User);
              setStep('complete');
            }
          } catch (error) {
            console.error('Failed to load user profile:', error);
            // User exists in auth but not in users table, skip for now
            setStep('welcome');
          }
        } else {
          setStep('welcome');
        }
        
        // Set up auth state listener for future changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (_event: any, session: any) => {
            if (session?.user) {
              try {
                const { data: userData } = await supabase
                  .from('users')
                  .select('*')
                  .eq('id', session.user.id)
                  .single();
                
                if (userData) {
                  setUser(userData as User);
                  setStep('complete');
                }
              } catch (error) {
                console.error('Failed to load user profile:', error);
              }
            } else {
              setUser(null);
              setStep('welcome');
            }
          }
        );

        unsubscribe = () => subscription?.unsubscribe();
        setSessionLoading(false);
        setMounted(true);
      } catch (error) {
        console.error('Auth error:', error);
        setSessionLoading(false);
        setMounted(true);
      }
    };

    initAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [setUser, setLoading, setStep, supabaseConfigured]);

  if (!mounted || sessionLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (user && currentStep === 'complete') {
    return <MainAppRefactored />;
  }

  // If running in demo mode (no Supabase), show the main app directly
  if (!supabaseConfigured && currentStep === 'complete') {
    return <MainAppRefactored />;
  }

  return <Onboarding />;
}
