#!/usr/bin/env node

/**
 * Add phone number columns to users table
 * This script should be run once to add phone_number and phone_verified columns
 */

const fs = require('fs');
const path = require('path');

const sql = `
-- Add phone number support to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;

-- Create index for phone number searches
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number) WHERE phone_number IS NOT NULL AND phone_verified = TRUE;
`;

console.log('Phone number migration SQL:');
console.log(sql);
console.log('\nTo apply this migration:');
console.log('1. Go to Supabase Dashboard → SQL Editor');
console.log('2. Paste the SQL above and execute it');
console.log('3. Or use: psql <connection-string> < add_phone_numbers.sql');
