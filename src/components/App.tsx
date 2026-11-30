import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../config/app';
import { useAuthStore } from '../stores/authStore';
import Onboarding from './pages/Onboarding';
import ChatsPage from './ChatsPage';
import type { User } from '../types/user';

export default function App() {
  const { currentStep, setUser, setLoading, setStep } = useAuthStore();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;

  // Emergency fix: if we're showing ChatsPage without a user, create one immediately
  useEffect(() => {
    if (currentStep === 'complete' && !user?.id) {
      console.warn('ChatsPage needs user but none is set. Creating demo user now.');
      setUser({
        id: 'emergency-user',
        email: 'guest@y3nchat.com',
        username: 'guest',
        display_name: 'Guest',
      } as User);
    }
  }, [currentStep, user?.id, setUser]);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let completed = false;

    const initAuth = async () => {
      try {
        // TEMPORARY: Force demo mode to bypass Supabase issues
        // TODO: Re-enable when Render deployment is working
        console.log('FORCED DEMO MODE - Supabase bypassed');
        if (!completed) {
          completed = true;
          const demoUser = {
            id: 'demo-' + Math.random().toString(36).substr(2, 9),
            email: 'guest@y3nchat.com',
            username: 'guest',
            display_name: 'Demo User',
          } as User;
          setUser(demoUser);
          setStep('complete');
          setSessionLoading(false);
          setMounted(true);
        }
        return;
        
        // Supabase code disabled below
        // If Supabase is not configured, skip auth and go to app in demo mode
        if (!supabaseConfigured) {
          console.log('Supabase not configured. Running in demo mode.');
          if (!completed) {
            completed = true;
            setUser({
              id: 'demo-user',
              email: 'demo@y3nchat.com',
              username: 'demouser',
              display_name: 'Demo User',
            } as User);
            setStep('complete');
            setSessionLoading(false);
            setMounted(true);
          }
          return;
        }

        const { supabase } = await import('../config/supabase');
        
        // Set a 1.5 second hard limit for initial load
        let loadCompleted = false;
        const timer = setTimeout(() => {
          if (!loadCompleted && !completed) {
            console.warn('Auth initialization timeout. Showing app immediately with demo user.');
            completed = true;
            loadCompleted = true;
            // Set a demo user so the UI loads
            setUser({
              id: 'timeout-user',
              email: 'timeout@y3nchat.com',
              username: 'timeoutuser',
              display_name: 'Guest User',
            } as User);
            setSessionLoading(false);
            setMounted(true);
            setStep('complete');
          }
        }, 1500);

        try {
          // Try to get session, but don't wait too long
          const { data: { session } } = await supabase.auth.getSession();
          
          if (!loadCompleted) {
            clearTimeout(timer);
            loadCompleted = true;
            
            if (session?.user) {
              // Load user profile in the background
              supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single()
                .then(({ data: userData }: any) => {
                  if (userData) {
                    setUser(userData as User);
                  } else {
                    // No profile yet, set basic user
                    setUser({
                      id: session.user.id,
                      email: session.user.email || '',
                      username: 'user-' + session.user.id.slice(0, 8),
                      display_name: session.user.user_metadata?.display_name || 'User',
                    } as User);
                  }
                })
                .catch((error: any) => {
                  console.warn('Could not load user profile:', error);
                  // Still set user even if profile load fails
                  setUser({
                    id: session.user.id,
                    email: session.user.email || '',
                    username: 'user-' + session.user.id.slice(0, 8),
                    display_name: session.user.user_metadata?.display_name || 'User',
                  } as User);
                });
            } else {
              // Not logged in - show welcome screen
              console.log('No active session, showing welcome screen');
            }
            
            if (!completed) {
              completed = true;
              setSessionLoading(false);
              setMounted(true);
              setStep(session?.user ? 'complete' : 'welcome');
            }
          }
        } catch (error) {
          if (!loadCompleted) {
            clearTimeout(timer);
            loadCompleted = true;
            console.warn('Session fetch error:', error);
            if (!completed) {
              completed = true;
              setSessionLoading(false);
              setMounted(true);
              setStep('welcome');
            }
          }
        }
        
        // Set up auth state listener for future changes (non-blocking)
        const { data: { subscription } } = await supabase.auth.onAuthStateChange(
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
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (!completed) {
          completed = true;
          setSessionLoading(false);
          setMounted(true);
          setStep('welcome');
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
