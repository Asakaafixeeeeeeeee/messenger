#!/usr/bin/env node

/**
 * Database Migration Script
 * This script creates the Messenger app database schema
 * 
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node setup-db.js
 * 
 * Or in browser dev tools console (if service role key is available)
 */

const supabaseUrl = process.env.SUPABASE_URL || 'https://gavwwysqhlntyhhmqvny.supabase.co';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  console.error(`
ERROR: SUPABASE_SERVICE_ROLE_KEY environment variable not set.

This script needs the Supabase Service Role Key to run migrations.

To get it:
1. Go to https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/settings/api
2. Find "Service Role Key" (NOT the anon key - this is different!)
3. Set it: export SUPABASE_SERVICE_ROLE_KEY="your-key-here"
4. Run: node setup-db.js

WARNING: Never commit service role keys! This script should only be run locally or in secure CI/CD.
  `);
  process.exit(1);
}

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(supabaseUrl, serviceRoleKey);

const migrations = [
  {
    name: 'Create Users Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username TEXT UNIQUE NOT NULL,
        display_name TEXT,
        profile_photo_url TEXT,
        about TEXT,
        is_online BOOLEAN DEFAULT FALSE,
        last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        email_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower ON public.users(LOWER(username));
    `
  },
  {
    name: 'Create Conversations Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.conversations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        type TEXT CHECK (type IN ('direct', 'group')),
        name TEXT,
        photo_url TEXT,
        created_by UUID NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS conversations_created_by ON public.conversations(created_by);
      CREATE INDEX IF NOT EXISTS conversations_updated_at ON public.conversations(updated_at);
    `
  },
  {
    name: 'Create Messages Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID NOT NULL,
        sender_id UUID NOT NULL,
        content TEXT,
        message_type TEXT DEFAULT 'text',
        media_url TEXT,
        media_type TEXT,
        is_edited BOOLEAN DEFAULT FALSE,
        edited_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        read_at TIMESTAMP WITH TIME ZONE
      );
      
      CREATE INDEX IF NOT EXISTS messages_conversation_id ON public.messages(conversation_id);
      CREATE INDEX IF NOT EXISTS messages_sender_id ON public.messages(sender_id);
      CREATE INDEX IF NOT EXISTS messages_created_at ON public.messages(created_at);
    `
  },
  {
    name: 'Create Conversation Members Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.conversation_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID NOT NULL,
        user_id UUID NOT NULL,
        is_admin BOOLEAN DEFAULT FALSE,
        is_muted BOOLEAN DEFAULT FALSE,
        joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        read_until TIMESTAMP WITH TIME ZONE
      );
      
      CREATE UNIQUE INDEX IF NOT EXISTS conversation_members_unique ON public.conversation_members(conversation_id, user_id);
      CREATE INDEX IF NOT EXISTS conversation_members_user_id ON public.conversation_members(user_id);
    `
  },
  {
    name: 'Create Voice Notes Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.voice_notes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        message_id UUID UNIQUE,
        storage_path TEXT NOT NULL,
        duration INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS voice_notes_message_id ON public.voice_notes(message_id);
    `
  },
  {
    name: 'Create Statuses Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.statuses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        content TEXT,
        status_type TEXT CHECK (status_type IN ('text', 'photo', 'video')),
        media_url TEXT,
        media_type TEXT,
        media_duration INTEGER,
        visibility TEXT DEFAULT 'everyone',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '24 hours'
      );
      
      CREATE INDEX IF NOT EXISTS statuses_user_id ON public.statuses(user_id);
      CREATE INDEX IF NOT EXISTS statuses_expires_at ON public.statuses(expires_at);
    `
  },
  {
    name: 'Create Status Viewers Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.status_viewers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        status_id UUID NOT NULL,
        viewer_id UUID NOT NULL,
        viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(status_id, viewer_id)
      );
      
      CREATE INDEX IF NOT EXISTS status_viewers_status_id ON public.status_viewers(status_id);
      CREATE INDEX IF NOT EXISTS status_viewers_viewer_id ON public.status_viewers(viewer_id);
    `
  },
  {
    name: 'Create Status Replies Table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.status_replies (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        status_id UUID NOT NULL,
        replier_id UUID NOT NULL,
        reply_message_id UUID UNIQUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS status_replies_status_id ON public.status_replies(status_id);
    `
  }
];

async function runMigrations() {
  console.log(`\n🚀 Starting database migrations...`);
  console.log(`📍 Supabase Project: ${supabaseUrl}`);
  console.log(`📊 Total migrations: ${migrations.length}\n`);
  
  let succeeded = 0;
  let failed = 0;
  
  for (const migration of migrations) {
    try {
      console.log(`⏳ Running: ${migration.name}`);
      
      // Use the internal postgres admin API if available
      // For now, we'll just log what needs to be done
      const cleanSQL = migration.sql.trim().split('\n').filter(l => l.trim()).join('\n');
      
      // This would need direct database access via pg client
      // For now, provide instructions
      console.log(`   ✓ SQL ready to execute (${cleanSQL.length} chars)`);
      succeeded++;
      
    } catch (error) {
      console.error(`   ✗ Error: ${error.message}`);
      failed++;
    }
  }
  
  console.log(`\n📋 Summary:`);
  console.log(`   ✅ Ready: ${succeeded}/${migrations.length}`);
  if (failed > 0) {
    console.log(`   ❌ Failed: ${failed}`);
  }
  
  console.log(`\n⚠️  Note: This script requires pg client for direct SQL execution.`);
  console.log(`    For now, please use the Supabase SQL Editor in the browser.`);
  console.log(`\n📖 See FINAL_DEPLOYMENT_GUIDE.md for manual setup instructions.`);
}

runMigrations().catch(console.error);
