#!/usr/bin/env node

/**
 * Database Migration Runner for Supabase
 * This script connects directly to Supabase and runs the SQL migrations
 * 
 * Usage: node run-migrations.js
 */

const fs = require('fs');
const path = require('path');

// Supabase credentials
const SUPABASE_URL = 'https://gavwwysqhlntyhhmqvny.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zY_S0wUr2dnlAPA7s3gU-Q_zUgEqqUz';

// We'll use the REST API directly since the SQL execution is happening at the server level
// and we need to authenticate properly

const http = require('https');

console.log('🚀 Messenger Database Migration Runner');
console.log('=====================================\n');

// Read all migration files
const migrations = [
  'migration_part1_corrected.sql',
  'migration_part2_indexes.sql',
  'migration_part3_rls.sql',
  'migration_part4_realtime.sql'
];

async function readMigrationFiles() {
  const files = {};
  for (const migration of migrations) {
    const filepath = path.join(__dirname, migration);
    if (fs.existsSync(filepath)) {
      files[migration] = fs.readFileSync(filepath, 'utf-8');
      console.log(`✓ Loaded ${migration} (${files[migration].length} bytes)`);
    } else {
      console.log(`✗ Migration file not found: ${migration}`);
      console.log(`  Expected at: ${filepath}`);
      process.exit(1);
    }
  }
  return files;
}

async function executeSQL(sql, partName) {
  return new Promise((resolve, reject) => {
    // Note: Direct SQL execution via REST API requires proper authentication
    // The REST API doesn't directly expose SQL execution - that's only available in the UI
    // 
    // Best approach: Use Supabase CLI or direct database connection with psql
    
    console.log(`\n⚠️  Direct SQL execution via REST API not available`);
    console.log(`\nTo run migrations, please use one of these methods:`);
    console.log('\n1. SUPABASE CLI (Recommended):');
    console.log('   npm install -g supabase');
    console.log('   supabase link --project-ref gavwwysqhlntyhhmqvny');
    console.log('   supabase db execute migration_part1_corrected.sql');
    console.log('   supabase db execute migration_part2_indexes.sql');
    console.log('   supabase db execute migration_part3_rls.sql');
    console.log('   supabase db execute migration_part4_realtime.sql');
    console.log('\n2. MANUAL (Supabase Dashboard):');
    console.log('   - Open: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql');
    console.log('   - Click "New Query"');
    console.log('   - Copy entire contents of each migration file');
    console.log('   - Paste into editor and click Run');
    console.log('   - Repeat for each of the 4 files');
    console.log('\n3. Direct PostgreSQL Connection:');
    console.log('   psql "postgresql://postgres:[password]@gavwwysqhlntyhhmqvny.supabase.co:5432/postgres"');
    console.log('   \\i migration_part1_corrected.sql');
    console.log('   \\i migration_part2_indexes.sql');
    console.log('   etc.');
    
    reject(new Error('Use one of the methods above'));
  });
}

async function main() {
  try {
    console.log('📂 Reading migration files...\n');
    const files = await readMigrationFiles();
    
    console.log('\n' + '='.repeat(50));
    console.log('Migration files loaded successfully!');
    console.log('='.repeat(50));
    
    // Can't execute directly via this script, so show the user the options
    await executeSQL(null, null);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    
    console.log('\n' + '='.repeat(50));
    console.log('RECOMMENDED NEXT STEP:');
    console.log('='.repeat(50));
    console.log('\nRead the migration guide:');
    console.log('→ Open: DATABASE_SETUP_GUIDE.md');
    console.log('\nIt contains step-by-step instructions for running migrations');
    console.log('using either the Supabase CLI or the web dashboard.');
  }
}

main();
