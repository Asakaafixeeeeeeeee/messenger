/**
 * Application configuration
 * Change the APP_NAME here to customize the app across the entire application
 */

export const APP_CONFIG = {
  APP_NAME: 'Chat',
  VERSION: '1.0.0',
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  RENDER_URL: import.meta.env.VITE_RENDER_URL || 'http://localhost:5173',
} as const;

export default APP_CONFIG;
