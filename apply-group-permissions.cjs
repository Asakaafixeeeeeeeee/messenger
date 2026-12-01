#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigrations() {
  try {
    console.log('Adding permissions column to conversations table...');

    // Add permissions column
    const { error: permError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE conversations ADD COLUMN IF NOT EXISTS permissions TEXT CHECK (permissions IN ('everyone', 'admins')) DEFAULT 'everyone';`
    });

    if (permError && !permError.message.includes('already exists')) {
      throw permError;
    }
    console.log('✓ Permissions column added');

    // Add member_limit column
    const { error: limitError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE conversations ADD COLUMN IF NOT EXISTS member_limit INTEGER DEFAULT 3000;`
    });

    if (limitError && !limitError.message.includes('already exists')) {
      throw limitError;
    }
    console.log('✓ Member limit column added');

    // Create indexes
    const { error: indexError } = await supabase.rpc('exec_sql', {
      sql: `CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON conversations(created_by);
            CREATE INDEX IF NOT EXISTS idx_conversations_type ON conversations(type);`
    });

    if (indexError && !indexError.message.includes('already exists')) {
      throw indexError;
    }
    console.log('✓ Indexes created');

    console.log('✓ All migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
