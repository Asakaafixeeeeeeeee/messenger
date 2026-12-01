#!/usr/bin/env node

// Fix RLS policies for phone number updates
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gavwwysqhlntyhhmqvny.supabase.co';
const supabaseServiceRole = 'sb_secret_2uIlnV2_5iJSVEcK_fetUA_zPzZZez3';

const supabase = createClient(supabaseUrl, supabaseServiceRole);

async function fixRLSPolicies() {
  try {
    console.log('Fixing RLS policies for users table...');
    
    const sql = `
      DROP POLICY IF EXISTS "Users can update their own profile" ON users;
      
      CREATE POLICY "Users can update their own profile" ON users
        FOR UPDATE 
        USING (auth.uid() = id)
        WITH CHECK (auth.uid() = id);
      
      DROP POLICY IF EXISTS "Users can search other users" ON users;
      
      CREATE POLICY "Users can view all user profiles" ON users
        FOR SELECT USING (TRUE);
      
      CREATE INDEX IF NOT EXISTS idx_users_phone_number_verified ON users(phone_number, phone_verified) 
        WHERE phone_number IS NOT NULL AND phone_verified = TRUE;
    `;
    
    const { data, error } = await supabase.rpc('exec_sql', { query: sql });
    
    if (error) {
      console.error('Error executing RLS fix:', error);
      process.exit(1);
    }
    
    console.log('✅ RLS policies fixed successfully');
    console.log('Response:', data);
    
    // Verify the policies were created
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('*')
      .eq('tablename', 'users');
    
    if (policiesError) {
      console.error('Error checking policies:', policiesError);
    } else {
      console.log('Current policies on users table:');
      policies.forEach(p => console.log(`  - ${p.policyname}`));
    }
    
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

fixRLSPolicies();
