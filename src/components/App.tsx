import { useEffect, useRef } from 'react';
import { APP_CONFIG } from '../config/app';
import { useAuthStore } from '../stores/authStore';
import Onboarding from './pages/Onboarding';
import ChatsPage from './ChatsPage';
import type { User } from '../types/user';

/**
 * Root App component that handles authentication and routing.
 * Never gets stuck on loading - always shows either Onboarding or ChatsPage.
 * Version: 2.0 - Bulletproof initialization
 * Last updated: 2026-11-30 04:32:00 UTC
 */
export default function App() {
  const { currentStep, setUser, setStep } = useAuthStore();
  const { user } = useAuthStore();
  const emergencyUserCreatedRef = useRef(false);

  // Log build timestamp to console
  console.log('[Y3NCHAT] Build: 2026-11-30 04:35:00 UTC - Bulletproof Init v2.1');

  // On first mount, initialize auth immediately
  useEffect(() => {
    const initAuthAsync = async () => {
      try {
        const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;
        
        if (!supabaseConfigured) {
          // No Supabase config - use demo mode
          console.log('Supabase not configured. Using demo user.');
          setUser({
            id: 'demo-user-' + Date.now(),
            email: 'demo@y3nchat.com',
            username: 'demouser',
            display_name: 'Demo User',
          } as User);
          setStep('complete');
          return;
        }

        // Try to load actual session, but with a hard 2-second timeout
        const supabase = (await import('../config/supabase')).supabase;
        
        // Create a promise that resolves after 2 seconds
        const timeoutPromise = new Promise(resolve => setTimeout(resolve, 2000));
        
        // Race against the timeout
        const sessionPromise = supabase.auth.getSession().catch(() => ({ data: { session: null } }));
        
        const result = await Promise.race([sessionPromise, timeoutPromise]);
        
        // If we got a result with session data, use it
        if (result && typeof result === 'object' && 'data' in result) {
          const session = (result as any).data?.session;
          if (session?.user) {
            // Try to load user profile, but don't block on it
            supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single()
              .then(({ data }: any) => {
                if (data) {
                  setUser(data as User);
                } else {
                  // Create basic user from auth data
                  setUser({
                    id: session.user.id,
                    email: session.user.email || '',
                    username: 'user-' + session.user.id.slice(0, 8),
                    display_name: session.user.user_metadata?.display_name || 'User',
                  } as User);
                }
              })
              .catch(() => {
                // Profile load failed - create basic user
                setUser({
                  id: session.user.id,
                  email: session.user.email || '',
                  username: 'user-' + session.user.id.slice(0, 8),
                  display_name: session.user.user_metadata?.display_name || 'User',
                } as User);
              });
            
            setStep('complete');
            return;
          }
        }
        
        // No session or timeout - check auth state listener
        const { data } = await supabase.auth.onAuthStateChange(async (_event: any, session: any) => {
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
            } catch {
              setUser({
                id: session.user.id,
                email: session.user.email || '',
                username: 'user-' + session.user.id.slice(0, 8),
                display_name: session.user.user_metadata?.display_name || 'User',
              } as User);
            }
            setStep('complete');
          } else {
            setStep('welcome');
          }
        });
        
        // Show welcome screen if no session
        setStep('welcome');
        
        return () => {
          data?.subscription?.unsubscribe();
        };
      } catch (error) {
        console.error('Auth initialization error:', error);
        // On any error, show welcome screen
        setStep('welcome');
      }
    };

    initAuthAsync();
  }, [setUser, setStep]);

  // Emergency safeguard: if currentStep is 'complete' but no user, show demo user
  useEffect(() => {
    if (currentStep === 'complete' && !user?.id && !emergencyUserCreatedRef.current) {
      console.warn('[SAFETY] ChatsPage rendering without user. Creating emergency demo user.');
      emergencyUserCreatedRef.current = true;
      setUser({
        id: 'emergency-' + Date.now(),
        email: 'guest@y3nchat.com',
        username: 'guest',
        display_name: 'Guest User',
      } as User);
    }
  }, [currentStep, user?.id, setUser]);

  // Render based on auth step
  if (currentStep === 'complete') {
    return <ChatsPage />;
  }

  return <Onboarding />;
}
