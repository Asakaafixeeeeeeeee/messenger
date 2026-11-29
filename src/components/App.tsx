import { useEffect, useState } from 'react';
import { APP_CONFIG } from '../config/app';
import { useAuthStore } from '../stores/authStore';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import MainApp from './MainApp';
import type { User } from '../types/user';

type Page = 'signin' | 'signup' | 'app' | 'forgot-password' | 'reset-password';

export default function App() {
  const { user, setUser, setLoading } = useAuthStore();
  const [page, setPage] = useState<Page>('signin');
  const [mounted, setMounted] = useState(false);
  const supabaseConfigured = APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY;

  useEffect(() => {
    setLoading(true);
    const initAuth = async () => {
      try {
        // If Supabase is not configured, skip auth and go to app in demo mode
        if (!supabaseConfigured) {
          console.log('Supabase not configured. Running in demo mode.');
          setPage('app');
          setLoading(false);
          setMounted(true);
          return;
        }

        const { supabase } = await import('../config/supabase');
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (userData) {
            setUser(userData as User);
            setPage('app');
          }
        }
        
        // Set up auth state listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (_event: any, session: any) => {
            if (session?.user) {
              const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();
              
              if (userData) {
                setUser(userData as User);
                setPage('app');
              }
            } else {
              setUser(null);
              setPage('signin');
            }
          }
        );

        return () => {
          subscription?.unsubscribe();
        };
      } catch (error) {
        console.error('Auth error:', error);
        setLoading(false);
        setMounted(true);
      }
    };

    const cleanup = initAuth();
    cleanup?.then(fn => {
      return () => {
        if (fn) fn();
      };
    });

    if (!supabaseConfigured) {
      setLoading(false);
      setMounted(true);
    }
  }, [setUser, setLoading, supabaseConfigured]);

  if (!mounted) {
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

  if (user && page === 'app') {
    return <MainApp />;
  }

  // If running in demo mode (no Supabase), show the main app directly
  if (!supabaseConfigured && page === 'app') {
    return <MainApp />;
  }

  return (
    <>
      {page === 'signin' && (
        <SignIn onNavigateToSignUp={() => setPage('signup')} />
      )}
      {page === 'signup' && (
        <SignUp onNavigateToSignIn={() => setPage('signin')} />
      )}
    </>
  );
}
