import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from './app';

// Create a dummy client if credentials are missing
let supabase: any;

if (APP_CONFIG.SUPABASE_URL && APP_CONFIG.SUPABASE_ANON_KEY) {
  supabase = createClient(
    APP_CONFIG.SUPABASE_URL,
    APP_CONFIG.SUPABASE_ANON_KEY
  );
} else {
  // Create a mock client for demo/offline mode
  // This prevents initialization errors when Supabase credentials are missing
  console.warn('Supabase credentials not configured. Running in demo/offline mode.');
  
  const mockTableReturn = {
    select: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: null, error: null }),
        order: () => Promise.resolve({ data: [], error: null }),
      }),
      neq: () => Promise.resolve({ data: [], error: null }),
      in: () => Promise.resolve({ data: [], error: null }),
      contains: () => Promise.resolve({ data: [], error: null }),
      ilike: () => Promise.resolve({ data: [], error: null }),
      order: () => Promise.resolve({ data: [], error: null }),
      limit: () => Promise.resolve({ data: [], error: null }),
      range: () => Promise.resolve({ data: [], error: null }),
    }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => ({
      eq: () => Promise.resolve({ data: null, error: null }),
      in: () => Promise.resolve({ data: null, error: null }),
    }),
    delete: () => ({
      eq: () => Promise.resolve({ data: null, error: null }),
      in: () => Promise.resolve({ data: null, error: null }),
    }),
    on: () => ({
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
  };
  
  supabase = {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: null } }),
      signUp: () => Promise.resolve({ data: null, error: { message: 'Auth disabled in demo mode' } }),
      signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Auth disabled in demo mode' } }),
      signOut: () => Promise.resolve({ error: null }),
    },
    from: () => mockTableReturn,
    channel: () => ({
      on: () => ({
        subscribe: () => ({ unsubscribe: () => {} }),
      }),
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
  };
}

export { supabase };
