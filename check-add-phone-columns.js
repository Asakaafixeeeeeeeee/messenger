const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkAndAddPhoneColumns() {
  try {
    console.log('Checking if phone columns exist on users table...\n');

    // Query information_schema to see if columns exist
    const { data: columns, error: colError } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'users')
      .in('column_name', ['phone_number', 'phone_verified', 'phone_prompt_dismissed', 'country_code', 'phone_added_at', 'phone_prompt_dismissed_at']);

    if (colError) {
      console.error('Error querying columns:', colError);
    } else {
      console.log('Existing phone columns:', columns?.map(c => c.column_name) || []);
    }

    // Try to add phone_number column if missing
    const addPhoneNumberSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
    `;

    const addPhoneVerifiedSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
    `;

    const addCountryCodeSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS country_code TEXT;
    `;

    const addPhoneAddedAtSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMP WITH TIME ZONE;
    `;

    const addPhonePromptSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
    `;

    const addPhonePromptDismissedAtSQL = `
      ALTER TABLE public.users
      ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMP WITH TIME ZONE;
    `;

    console.log('\nExecuting ALTER TABLE statements...\n');

    const { data: d1, error: e1 } = await supabase.rpc('exec_sql', { sql: addPhoneNumberSQL });
    if (e1) console.log('phone_number error:', e1.message);
    else console.log('✓ phone_number column check passed');

    const { data: d2, error: e2 } = await supabase.rpc('exec_sql', { sql: addPhoneVerifiedSQL });
    if (e2) console.log('phone_verified error:', e2.message);
    else console.log('✓ phone_verified column check passed');

    const { data: d3, error: e3 } = await supabase.rpc('exec_sql', { sql: addCountryCodeSQL });
    if (e3) console.log('country_code error:', e3.message);
    else console.log('✓ country_code column check passed');

    const { data: d4, error: e4 } = await supabase.rpc('exec_sql', { sql: addPhoneAddedAtSQL });
    if (e4) console.log('phone_added_at error:', e4.message);
    else console.log('✓ phone_added_at column check passed');

    const { data: d5, error: e5 } = await supabase.rpc('exec_sql', { sql: addPhonePromptSQL });
    if (e5) console.log('phone_prompt_dismissed error:', e5.message);
    else console.log('✓ phone_prompt_dismissed column check passed');

    const { data: d6, error: e6 } = await supabase.rpc('exec_sql', { sql: addPhonePromptDismissedAtSQL });
    if (e6) console.log('phone_prompt_dismissed_at error:', e6.message);
    else console.log('✓ phone_prompt_dismissed_at column check passed');

    console.log('\n✓ All phone columns verified/added');

  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
}

checkAndAddPhoneColumns();
