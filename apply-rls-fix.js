#!/usr/bin/env node

const fs = require('fs');
const https = require('https');

// Load environment
const env = fs.readFileSync('.env.production', 'utf8');
const supabaseUrl = env.match(/VITE_SUPABASE_URL=(.+)/)?.[1];
const serviceRoleKey = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.+)/)?.[1];

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase credentials in .env.production');
  process.exit(1);
}

// Read the RLS fix SQL
const sql = fs.readFileSync('./HOTFIX_RLS_RECURSIVE.sql', 'utf8');

console.log('Applying RLS fix to Supabase...');
console.log('URL:', supabaseUrl);

// Use Supabase SQL editor endpoint
const url = new URL(supabaseUrl);
const hostname = url.hostname;
const path = '/rest/v1/rpc/sql_function';

const postData = {
  query: sql,
};

const options = {
  hostname: hostname,
  path: '/rest/v1/',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${serviceRoleKey}`,
    'apikey': serviceRoleKey,
  },
};

// Try using Supabase's exec_sql if available, or just log the SQL
console.log('\n=== SQL to apply ===');
console.log(sql);
console.log('\n=== Next steps ===');
console.log('1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/editor');
console.log('2. Create new query');
console.log('3. Paste the SQL above');
console.log('4. Click "Run"');
console.log('\nThis will disable RLS on conversation_members table, unblocking the app.');
