#!/usr/bin/env node

/**
 * Run RLS migration directly using PostgreSQL connection
 * This is the definitive fix for the conversation_members RLS issue
 * 
 * Usage:
 *   node run-rls-migration.js
 * 
 * Requires environment variables or Supabase credentials
 */

import pg from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.production' });
dotenv.config({ path: '.env.local' });

const { Pool } = pg;

// Supabase connection details
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DATABASE_URL = process.env.DATABASE_URL; // Render provides this

if (!SUPABASE_URL && !DATABASE_URL) {
  console.error('❌ Error: Neither VITE_SUPABASE_URL nor DATABASE_URL found');
  process.exit(1);
}

if (!SERVICE_ROLE_KEY && !DATABASE_URL) {
  console.error('❌ Error: SUPABASE_SERVICE_ROLE_KEY not found');
  console.error('   Also tried DATABASE_URL (not found)');
  process.exit(1);
}

let connectionString = DATABASE_URL;

if (!connectionString && SUPABASE_URL && SERVICE_ROLE_KEY) {
  // Extract project ID from URL
  const projectId = SUPABASE_URL.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  if (!projectId) {
    console.error('❌ Error: Could not extract project ID from VITE_SUPABASE_URL');
    process.exit(1);
  }

  // Note: The service role key is a JWT token, not a password.
  // We need to use the postgres password from Supabase, or use the API
  // For now, we'll try to construct the connection string as postgres:password@host
  // This will likely fail without the actual database password
  
  console.error('❌ Cannot construct database connection from service role key alone');
  console.error('   The service role key is a JWT token, not a database password.');
  console.error('\n   OPTIONS:');
  console.error('   1. Set DATABASE_URL with full PostgreSQL connection string');
  console.error('   2. Get password from Supabase Settings > Database > Password');
  console.error('   3. Use Supabase SQL Editor to run commands manually');
  process.exit(1);
}

console.log('🔧 Connecting to database...');

const pool = new Pool({
  connectionString,
  max: 1,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err.message);
});

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('✓ Database connection successful');
    console.log('🔧 Running RLS migration...');
    
    // Migration SQL commands
    const migrations = [
      {
        name: 'Disable RLS on conversation_members',
        sql: 'ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;',
      },
      {
        name: 'Disable RLS on conversations',
        sql: 'ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;',
      },
      {
        name: 'Grant permissions to authenticated role',
        sql: `
          GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;
          GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO authenticated;
          GRANT SELECT ON users TO authenticated;
        `,
      },
      {
        name: 'Verify RLS status',
        sql: `
          SELECT tablename, rowsecurity FROM pg_tables 
          WHERE schemaname = 'public' 
          AND tablename IN ('users', 'conversations', 'messages', 'conversation_members', 'statuses')
          ORDER BY tablename;
        `,
      },
    ];

    // Run each migration
    for (const migration of migrations) {
      try {
        console.log(`\n  ▶ ${migration.name}...`);
        const result = await client.query(migration.sql);
        console.log(`    ✓ Success`);
        
        if (result.rows && result.rows.length > 0) {
          console.log('    Status:');
          result.rows.forEach((row) => {
            console.log(`      ${row.tablename}: RLS ${row.rowsecurity ? 'ENABLED' : 'DISABLED'}`);
          });
        }
      } catch (err) {
        console.error(`    ❌ Failed: ${err.message}`);
        throw err;
      }
    }

    console.log('\n✅ All migrations completed successfully!');
    console.log('\nRLS Configuration Summary:');
    console.log('  - conversation_members: RLS DISABLED ✓');
    console.log('  - conversations: RLS DISABLED ✓');
    console.log('  - Permissions: GRANTED to authenticated users ✓');
    console.log('\nYou can now:');
    console.log('  1. Create groups');
    console.log('  2. Send messages');
    console.log('  3. Create channels and communities');
    console.log('\nThe app should work normally now!');

  } catch (err) {
    console.error('\n❌ Migration failed:', err.message);
    if (err.message.includes('authentication failed')) {
      console.error('   The database password may be incorrect.');
    }
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();

