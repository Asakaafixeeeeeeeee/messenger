import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../config/app';
import { useAuthStore } from '../stores/authStore';
import Onboarding from './pages/Onboarding';
import ChatsPage from './ChatsPage';
import type { User } from '../types/user';

export default function App() {
  const { currentStep, setUser, setLoading, setStep } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let completed = false;

    const initAuth = async () => {
      try {
        // If Supabase is not configured, skip auth and go to app in demo mode
        if (!supabaseConfigured) {
          console.log('Supabase not configured. Running in demo mode.');
          if (!completed) {
            completed = true;
            setStep('complete');
            setSessionLoading(false);
            setMounted(true);
          }
          return;
        }

        const { supabase } = await import('../config/supabase');
        
        // Race between session fetch and timeout
        const sessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise(resolve => 
          setTimeout(() => {
            console.warn('Auth initialization timeout. Proceeding without full profile load.');
            resolve(null);
          }, 2000)
        );

        const result = await Promise.race([sessionPromise, timeoutPromise]);
        
        if (!completed) {
          completed = true;
          
          if (result && 'data' in result) {
            const session = (result as any).data?.session;
            
            if (session?.user) {
              try {
                const { data: userData } = await supabase
                  .from('users')
                  .select('*')
                  .eq('id', session.user.id)
                  .single();
                
                if (userData) {
                  setUser(userData as User);
                }
              } catch (error) {
                console.warn('Could not load user profile, proceeding anyway:', error);
              }
            }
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
                  console.warn('Could not load user profile:', error);
                }
              } else {
                setUser(null);
                setStep('welcome');
              }
            }
          );

          unsubscribe = () => subscription?.unsubscribe();
          
          // Always mark as loaded and mounted
          setSessionLoading(false);
          setMounted(true);
          setStep('complete');
        }
      } catch (error) {
        console.error('Auth error:', error);
        if (!completed) {
          completed = true;
          setSessionLoading(false);
          setMounted(true);
          setStep('complete');
        }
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
        width: '100%',
        backgroundColor: '#ffffff',
        color: '#000000',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (currentStep === 'complete') {
    return <ChatsPage />;
  }

  return <Onboarding />;
}
