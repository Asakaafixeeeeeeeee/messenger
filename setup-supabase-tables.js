#!/usr/bin/env node

/**
 * Quick Supabase Database Setup Script
 * Run this to initialize all tables and RLS policies
 * 
 * Requirements:
 * - Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables
 * - Or provide them as command-line arguments
 */

const fs = require('fs');
const path = require('path');

// Get credentials from environment or CLI args
const SUPABASE_URL = process.env.SUPABASE_URL || process.argv[2];
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.argv[3];

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Error: Supabase credentials not provided');
  console.error('');
  console.error('Usage:');
  console.error('  Set environment variables:');
  console.error('    SUPABASE_URL=https://your-project.supabase.co');
  console.error('    SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
  console.error('  Then run: node setup-supabase-tables.js');
  console.error('');
  console.error('  Or pass as arguments:');
  console.error('    node setup-supabase-tables.js <url> <service-role-key>');
  process.exit(1);
}

console.log('🚀 Starting Supabase database setup...');
console.log('URL:', SUPABASE_URL);

// Read the SQL file
const sqlFile = path.join(__dirname, 'supabase_migrations.sql');
let sqlContent;

try {
  sqlContent = fs.readFileSync(sqlFile, 'utf-8');
} catch (err) {
  console.error('❌ Error reading SQL file:', err.message);
  process.exit(1);
}

// Extract individual SQL statements (simple split by ;)
const statements = sqlContent
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

console.log(`📝 Found ${statements.length} SQL statements to execute`);

async function executeSQL(statement) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'apikey': SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({ query: statement }),
    });

    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function runSetup() {
  let successful = 0;
  let failed = 0;

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    console.log(`\n[${i + 1}/${statements.length}] Executing...`);
    
    // Show preview of statement
    const preview = statement.split('\n')[0].substring(0, 60);
    console.log(`  ${preview}...`);

    const result = await executeSQL(statement);

    if (result.success) {
      console.log(`  ✅ Success`);
      successful++;
    } else {
      console.log(`  ❌ Error: ${result.error}`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`✅ Successful: ${successful}/${statements.length}`);
  if (failed > 0) {
    console.log(`❌ Failed: ${failed}/${statements.length}`);
  }
  console.log('='.repeat(50));

  if (failed === 0) {
    console.log('\n🎉 Database setup complete! Ready to test messaging.');
  } else {
    console.log('\n⚠️  Some statements failed. Check Supabase dashboard for details.');
  }
}

runSetup().catch(err => {
  console.error('❌ Setup failed:', err);
  process.exit(1);
});
