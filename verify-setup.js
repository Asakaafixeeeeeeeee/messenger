#!/usr/bin/env node

/**
 * Quick setup verification script
 * Checks if everything is ready for testing
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('\n📋 MESSENGER APP - SETUP VERIFICATION\n');
console.log('='.repeat(60) + '\n');

// Check environment file
console.log('1. Checking .env.production...');
const envPath = path.join(__dirname, '.env.production');
if (fs.existsSync(envPath)) {
  const env = fs.readFileSync(envPath, 'utf-8');
  if (env.includes('VITE_SUPABASE_URL') && env.includes('VITE_SUPABASE_ANON_KEY')) {
    console.log('   ✅ .env.production exists with Supabase credentials');
    
    // Extract and verify the values
    const urlMatch = env.match(/VITE_SUPABASE_URL=(.+)/);
    const keyMatch = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);
    
    if (urlMatch && keyMatch) {
      const url = urlMatch[1].trim();
      const key = keyMatch[1].trim();
      console.log(`   - URL: ${url}`);
      console.log(`   - Key: ${key.substring(0, 20)}...${key.substring(key.length - 10)}`);
    }
  } else {
    console.log('   ❌ Missing Supabase credentials in .env.production');
  }
} else {
  console.log('   ❌ .env.production not found');
}

// Check migration files
console.log('\n2. Checking migration files...');
const migrations = [
  'COMPLETE_MIGRATION.sql',
  'STORAGE_SETUP.sql'
];

for (const file of migrations) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const size = fs.statSync(filePath).size;
    console.log(`   ✅ ${file} (${size} bytes)`);
  } else {
    console.log(`   ❌ ${file} not found`);
  }
}

// Check if build directory exists (indicates app is built)
console.log('\n3. Checking if app is built...');
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  console.log('   ✅ App built (dist/ folder exists)');
} else {
  console.log('   ⚠️  App not built - run: npm run build');
}

console.log('\n' + '='.repeat(60));
console.log('\n📌 NEXT STEPS:\n');
console.log('1. Open: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql');
console.log('2. Create new query and paste entire contents of COMPLETE_MIGRATION.sql');
console.log('3. Click "Run" and wait for "Query executed successfully"');
console.log('4. Create 3 storage buckets: voice-notes, avatars, status-media');
console.log('5. Redeploy to Render: https://dashboard.render.com/');
console.log('6. Test on live site: https://messenger-jszs.onrender.com');
console.log('\nFor detailed instructions, see: ACTION_PLAN_NOW.md\n');
console.log('='.repeat(60) + '\n');
