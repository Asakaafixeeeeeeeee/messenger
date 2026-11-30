/**
 * RLS Fixer Utility
 * Provides functions to fix Row Level Security issues in production
 */

import { createClient } from '@supabase/supabase-js';

export async function checkAndFixRLS(supabaseUrl: string, serviceRoleKey: string) {
  if (!supabaseUrl || !serviceRoleKey) {
    return {
      success: false,
      message: 'Missing Supabase credentials',
    };
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);

  try {
    console.log('🔧 Checking RLS configuration...');

    // Check if conversation_members is accessible
    const { data: cmData, error: cmError } = await admin
      .from('conversation_members')
      .select('id', { count: 'exact', head: true });

    console.log('conversation_members check:', cmError ? `❌ ${cmError.message}` : '✓ Accessible');

    // Check if conversations is accessible
    const { data: cData, error: cError } = await admin
      .from('conversations')
      .select('id', { count: 'exact', head: true });

    console.log('conversations check:', cError ? `❌ ${cError.message}` : '✓ Accessible');

    const isBroken =
      (cmError && (cmError.message?.includes('403') || cmError.message?.includes('permission'))) ||
      (cError && (cError.message?.includes('403') || cError.message?.includes('permission')));

    if (!isBroken) {
      return {
        success: true,
        message: 'RLS configuration is healthy',
        status: 'healthy',
      };
    }

    return {
      success: false,
      message: 'RLS is blocking access - manual SQL fix required in Supabase UI',
      status: 'broken',
      errors: {
        conversation_members: cmError?.message,
        conversations: cError?.message,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      status: 'error',
    };
  }
}

/**
 * Returns the SQL commands needed to fix RLS
 */
export function getSQLCommands() {
  return [
    'ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;',
    'ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;',
    'GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;',
    'GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO authenticated;',
    'GRANT SELECT ON users TO authenticated;',
  ];
}
