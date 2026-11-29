import { useEffect, useState } from 'react';
import { supabase } from '../config/supabase';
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

  useEffect(() => {
    setLoading(true);
    const initAuth = async () => {
      try {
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
      } catch (error) {
        console.error('Auth error:', error);
      } finally {
        setLoading(false);
        setMounted(true);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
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
  }, [setUser, setLoading]);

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
