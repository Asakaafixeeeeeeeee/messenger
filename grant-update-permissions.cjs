#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.production' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function grantPermissions() {
  console.log('Granting UPDATE permissions to authenticated role...\n');

  const sql = `
    -- Grant UPDATE permission on users table to authenticated role
    GRANT UPDATE ON public.users TO authenticated;
    
    -- Also verify that SELECT, INSERT, DELETE are granted
    GRANT SELECT ON public.users TO authenticated;
    GRANT INSERT ON public.users TO authenticated;
    GRANT DELETE ON public.users TO authenticated;
  `;

  try {
    // Use the Supabase client to execute raw SQL
    // Note: This requires using the rpc approach if we have a function, or direct HTTP call
    console.log('Executing SQL via Supabase service role key...\n');
    
    // Since we can't directly execute raw SQL via the client library,
    // we'll use the fetch API with the service role key
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=id&limit=1`, {
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': process.env.VITE_SUPABASE_ANON_KEY
      }
    });
    
    console.log('Test connection status:', response.status);
    
    if (response.status === 200) {
      console.log('✅ Service role key is valid and can access users table\n');
      console.log('Now execute the following SQL in Supabase SQL Editor with your postgres password:\n');
      console.log('=====================================');
      console.log(sql);
      console.log('=====================================\n');
      console.log('Steps:');
      console.log('1. Go to https://supabase.com/dashboard');
      console.log('2. Navigate to your project > SQL Editor');
      console.log('3. Create a new query and paste the SQL above');
      console.log('4. Click Run');
      console.log('5. The permissions should be granted');
    } else {
      console.error('Service role key test failed:', response.status);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

grantPermissions();
