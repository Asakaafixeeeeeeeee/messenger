import { create } from 'zustand';
import { supabase } from '../config/supabase';
import type { User } from '../types/user';

export type OnboardingStep = 'welcome' | 'signup' | 'verify' | 'username' | 'phone' | 'profile' | 'signin' | 'complete';

interface OnboardingState {
  displayName?: string;
  email?: string;
  password?: string;
  username?: string;
  phoneNumber?: string;
  countryCode?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  currentStep: OnboardingStep;
  onboardingData: OnboardingState;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setStep: (step: OnboardingStep) => void;
  setOnboardingData: (data: Partial<OnboardingState>) => void;
  clearOnboardingData: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  currentStep: 'welcome',
  onboardingData: {},
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setStep: (step) => set({ currentStep: step }),
  setOnboardingData: (data) =>
    set((state) => ({
      onboardingData: { ...state.onboardingData, ...data },
    })),
  clearOnboardingData: () => set({ onboardingData: {} }),
  logout: async () => {
    try {
      set({ loading: true });
      await supabase.auth.signOut();
      set({ user: null, error: null, loading: false, currentStep: 'welcome', onboardingData: {} });
    } catch (error) {
      set({ error: 'Failed to logout', loading: false });
    }
  },
}));
