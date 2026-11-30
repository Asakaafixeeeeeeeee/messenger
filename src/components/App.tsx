import { useEffect } from 'react';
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

  // Log build timestamp to console
  console.log('[Y3NCHAT] Build: 2026-11-30 06:56:00 UTC - CRITICAL WHITE SCREEN FIX BUILD');

  // On first mount, initialize auth immediately
  useEffect(() => {
    // Safety timeout: if init doesn't complete in 5 seconds, show welcome screen
    const timeoutId = setTimeout(() => {
      console.error('[Auth] Initialization timeout - showing welcome screen');
      if (!user?.id) {
        setStep('welcome');
      }
    }, 5000);

    const initAuthAsync = async () => {
      try {
        const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;
        
        console.log('[Auth] Supabase configured:', supabaseConfigured);
        
        if (!supabaseConfigured) {
          // No Supabase config - use demo mode
          console.log('[Auth] Supabase not configured. Using demo user.');
          setUser({
            id: 'demo-user-' + Date.now(),
            email: 'demo@y3nchat.com',
            username: 'demouser',
            display_name: 'Demo User',
          } as User);
          setStep('complete');
          clearTimeout(timeoutId);
          return;
        }

        // Try to get the current session
        const supabase = (await import('../config/supabase')).supabase;
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        console.log('[Auth] getSession result:', { hasSession: !!session, error: sessionError });
        
        if (session?.user) {
          console.log('[Auth] Found session for user:', session.user.id);
          // Set a temporary user immediately from auth data
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            username: 'user-' + session.user.id.slice(0, 8),
            display_name: session.user.user_metadata?.display_name || 'User',
          } as User);
          setStep('complete');
          clearTimeout(timeoutId);
          
          // Try to load full user profile in background
          supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle()
            .then(({ data }: any) => {
              console.log('[Auth] Profile load result:', { hasData: !!data });
              if (data) {
                // Update with full profile if available
                setUser(data as User);
              }
            })
            .catch((err: any) => {
              // Profile load failed - keep the temporary user
              console.log('[Auth] Profile load failed:', err.message);
            });
          
          return;
        }
        
        // No session found - show welcome/onboarding
        console.log('[Auth] No session found, showing onboarding');
        setStep('welcome');
        clearTimeout(timeoutId);
        
      } catch (error) {
        console.error('[Auth] Initialization error:', error);
        // On any error, show welcome screen
        setStep('welcome');
        clearTimeout(timeoutId);
      }
    };

    initAuthAsync();

    return () => clearTimeout(timeoutId);
  }, [setUser, setStep]);

  // Render based on auth step
  if (currentStep === 'complete' && user?.id) {
    return <ChatsPage />;
  }

  return <Onboarding />;
}
