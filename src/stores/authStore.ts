import { create } from 'zustand';
import { supabase } from '../config/supabase';
import type { User } from '../types/user';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  logout: async () => {
    try {
      set({ loading: true });
      await supabase.auth.signOut();
      set({ user: null, error: null, loading: false });
    } catch (error) {
      set({ error: 'Failed to logout', loading: false });
    }
  },
}));
