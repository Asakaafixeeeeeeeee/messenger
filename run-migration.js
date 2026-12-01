#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gavwwysqhlntyhhmqvny.supabase.co';
const supabaseKey = 'sb_publishable_zY_S0wUr2dnlAPA7s3gU-Q_zUgEqqUz';

const supabase = createClient(supabaseUrl, supabaseKey);

const migration = async () => {
  try {
    console.log('Running migrations...');

    // Check existing columns
    const { data, error: checkError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (checkError) {
      console.error('Check failed:', checkError);
      return;
    }

    console.log('Current user structure:', Object.keys(data[0] || {}));

    // Run migrations via RPC call or direct SQL
    // Note: We need service role key to run raw SQL
    // For now, just check if columns exist
    
    const requiredColumns = ['phone_number', 'phone_verified', 'country_code', 'phone_prompt_dismissed'];
    const existingColumns = data[0] ? Object.keys(data[0]) : [];
    const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));

    if (missingColumns.length > 0) {
      console.log('⚠️ Missing columns:', missingColumns);
      console.log('These columns need to be added manually in Supabase SQL Editor:');
      console.log(`
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
      `);
    } else {
      console.log('✅ All required columns exist');
    }

  } catch (error) {
    console.error('Migration failed:', error);
  }
};

migration();
