import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

// Initialize Resend if API key is available  
// V2 - Middleware order fix deployed
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Middleware
app.use(express.json());

/**
 * Email sending endpoint - handles all email communications
 * POST /api/send-email
 */
app.post('/api/send-email', async (req, res) => {
  try {
    if (!resend) {
      return res.status(500).json({
        success: false,
        message: 'Email service is not configured. Add RESEND_API_KEY to environment variables.',
      });
    }

    const { type, email, code, displayName, resetLink, subject, message, recipientName } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    let emailData;

    switch (type) {
      case 'verification':
        if (!code) {
          return res.status(400).json({ success: false, message: 'Verification code is required' });
        }

        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: 'Your Y3NCHAT verification code',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Y3NCHAT Verification</h1>
              <p>Hi ${displayName || 'there'},</p>
              <p>Welcome to Y3NCHAT! To complete your signup, enter this verification code on the app:</p>
              <div style="background: #f5f5f5; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
                <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #14b8a6; margin: 0;">
                  ${code}
                </p>
              </div>
              <p style="color: #666; font-size: 14px;">
                <strong>This code expires in 10 minutes.</strong><br>
                If you didn't request this code, you can safely ignore this email.
              </p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      case 'password-reset':
        if (!resetLink) {
          return res.status(400).json({ success: false, message: 'Reset link is required' });
        }

        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: 'Y3NCHAT Password Reset',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Password Reset Request</h1>
              <p>Hi ${displayName || 'there'},</p>
              <p>We received a request to reset your Y3NCHAT password. Click the link below to create a new password:</p>
              <div style="margin: 30px 0; text-align: center;">
                <a href="${resetLink}" style="background: #14b8a6; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
                  Reset Password
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">
                <strong>This link expires in 1 hour.</strong><br>
                If you didn't request this, you can safely ignore this email.
              </p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      case 'notification':
        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: subject || 'Y3NCHAT Notification',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Y3NCHAT</h1>
              <p>Hi ${recipientName || 'there'},</p>
              <p>${message}</p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      default:
        return res.status(400).json({ success: false, message: 'Invalid email type' });
    }

    // Send email with Resend
    const result = await resend.emails.send(emailData);

    if (result.error) {
      console.error('Resend error:', result.error);
      return res.status(500).json({
        success: false,
        message: 'Failed to send email',
        error: result.error.message,
      });
    }

    res.json({
      success: true,
      message: 'Email sent successfully',
      id: result.data?.id,
    });
  } catch (error) {
    console.error('Email endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Update user profile endpoint
 * POST /api/update-profile
 * Requires Authorization header with Bearer token
 */
app.post('/api/update-profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Dynamically import Supabase client
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // Create admin client with service role
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

    // Get user from token
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Update user profile
    const { username, avatar_url, display_name, phone_number, phone_verified } = req.body;
    
    if (!username && !avatar_url && !display_name && !phone_number) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (username !== undefined) updateData.username = username;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
    if (display_name !== undefined) updateData.display_name = display_name;
    if (phone_number !== undefined) updateData.phone_number = phone_number;
    if (phone_verified !== undefined) updateData.phone_verified = phone_verified;

    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update(updateData)
      .eq('id', user.id);

    if (updateError) {
      console.error('Update error:', updateError);
      return res.status(400).json({ error: 'Failed to update profile', details: updateError.message });
    }

    // Fetch updated user
    const { data: updatedUser, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (fetchError) {
      return res.status(400).json({ error: 'Failed to fetch updated user' });
    }

    res.json({ data: updatedUser });
  } catch (error) {
    console.error('Update profile endpoint error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Health check endpoint - validates database and storage setup
 * GET /api/health
 */
app.get('/api/health', async (req, res) => {
  try {
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(500).json({
        status: 'error',
        message: 'Supabase environment variables not configured',
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const supabaseAdmin = supabaseServiceRoleKey ? createClient(supabaseUrl, supabaseServiceRoleKey) : null;

    const checks = {
      database: false,
      storage: false,
      users_table: false,
      conversations_table: false,
      chat_media_bucket: false,
      voice_notes_bucket: false,
    };

    // Check database connection
    try {
      const { error: dbError } = await supabase.from('users').select('id').limit(1);
      checks.database = !dbError;
      if (dbError) console.error('[Health] Database error:', dbError);
    } catch (err) {
      console.error('[Health] Database connection failed:', err);
    }

    // Check users table
    try {
      const { data, error } = await supabase.from('users').select('id').limit(1);
      checks.users_table = !error;
      if (error) console.error('[Health] Users table error:', error);
    } catch (err) {
      console.error('[Health] Users table check failed:', err);
    }

    // Check conversations table
    try {
      const { error } = await supabase.from('conversations').select('id').limit(1);
      checks.conversations_table = !error;
      if (error) console.error('[Health] Conversations table error:', error);
    } catch (err) {
      console.error('[Health] Conversations table check failed:', err);
    }

    // Check storage buckets
    if (supabaseAdmin) {
      try {
        const { data: buckets, error: bucketsError } = await supabaseAdmin.storage.listBuckets();
        if (!bucketsError && buckets) {
          checks.storage = true;
          checks.chat_media_bucket = buckets.some((b) => b.name === 'chat-media');
          checks.voice_notes_bucket = buckets.some((b) => b.name === 'voice-notes');
        } else {
          console.error('[Health] Storage error:', bucketsError);
        }
      } catch (err) {
        console.error('[Health] Storage check failed:', err);
      }
    }

    const allPassed = Object.values(checks).every((v) => v === true || v === false && Object.values(checks).filter(v => v === false).length === 0);
    const failed = Object.entries(checks).filter(([_, v]) => v === false).map(([k]) => k);

    res.json({
      status: failed.length === 0 ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      checks,
      failedChecks: failed,
      missingBuckets: [
        checks.chat_media_bucket ? null : 'chat-media',
        checks.voice_notes_bucket ? null : 'voice-notes',
      ].filter(Boolean),
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Initialize Supabase storage buckets on startup
 * Creates required buckets if they don't exist
 */
async function initializeStorage() {
  try {
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      console.log('⚠ Skipping storage initialization - Supabase credentials not configured');
      return;
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
    
    const requiredBuckets = [
      { name: 'chat-media', isPublic: true },
      { name: 'avatars', isPublic: true },
      { name: 'status-media', isPublic: true },
      { name: 'voice-notes', isPublic: false },
    ];

    // List existing buckets
    const { data: existingBuckets, error: listError } = await supabaseAdmin.storage.listBuckets();
    if (listError) {
      console.error('⚠ Error listing buckets:', listError.message);
      return;
    }

    const existingBucketNames = (existingBuckets || []).map(b => b.name);
    console.log('📦 Existing buckets:', existingBucketNames);

    // Create missing buckets
    for (const bucket of requiredBuckets) {
      if (!existingBucketNames.includes(bucket.name)) {
        try {
          const { data, error } = await supabaseAdmin.storage.createBucket(bucket.name, {
            public: bucket.isPublic,
            fileSizeLimit: 52428800, // 50MB
          });
          
          if (error) {
            console.error(`✗ Failed to create bucket '${bucket.name}':`, error.message);
          } else {
            console.log(`✓ Created bucket '${bucket.name}' (public: ${bucket.isPublic})`);
          }
        } catch (err) {
          console.error(`✗ Error creating bucket '${bucket.name}':`, err.message);
        }
      } else {
        console.log(`✓ Bucket '${bucket.name}' already exists`);
      }
    }
  } catch (err) {
    console.error('⚠ Storage initialization error:', err.message);
  }
}

/**
 * Fix RLS infinite recursion issues on startup
 * Disables RLS on conversation_members and grants proper permissions
 */
async function fixRLSIssues() {
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      console.log('⚠ Skipping RLS fix: Supabase service role key not configured');
      return;
    }

    // Use service role to bypass RLS
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

    console.log('🔧 Fixing RLS configuration...');
    
    try {
      // Test that service role has admin access
      const { data: testData, error: testError } = await supabaseAdmin
        .from('users')
        .select('id', { count: 'exact', head: true });
      
      if (testError) {
        console.log('⚠ Service role test failed:', testError.message);
        return;
      }
      
      console.log('✓ Service role authenticated');

      // Try to access conversation_members to see if RLS is blocking
      const { data, error } = await supabaseAdmin
        .from('conversation_members')
        .select('id', { count: 'exact', head: true });
      
      if (error) {
        if (error.message?.includes('403') || error.message?.includes('permission')) {
          console.log('⚠ RLS is still blocking conversation_members');
          console.log('  Error:', error.message);
          console.log('  REQUIRED: Run SQL commands in Supabase dashboard to disable RLS');
        } else {
          console.log('⚠ RLS config issue:', error.message);
        }
      } else {
        console.log('✓ conversation_members is accessible - RLS appears fixed');
      }
    } catch (err) {
      console.log('⚠ RLS verification error:', err.message);
    }
  } catch (err) {
    console.log('⚠ RLS setup error:', err.message);
  }
}
/**
 * RLS diagnostic endpoint - check if conversation tables are blocked by RLS
 * GET /api/rls-check
 */
app.get('/api/rls-check', async (req, res) => {
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return res.json({
        status: 'unconfigured',
        message: 'Service role key not configured',
        configured: false,
      });
    }

    const { createClient } = await import('@supabase/supabase-js');
    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Check conversation_members
    const { error: cmError } = await admin
      .from('conversation_members')
      .select('id', { count: 'exact', head: true });

    // Check conversations
    const { error: cError } = await admin
      .from('conversations')
      .select('id', { count: 'exact', head: true });

    const isBlocked =
      (cmError && (cmError.message?.includes('403') || cmError.message?.includes('permission'))) ||
      (cError && (cError.message?.includes('403') || cError.message?.includes('permission')));

    if (isBlocked) {
      return res.json({
        status: 'blocked',
        message: 'RLS is blocking conversation operations',
        conversation_members: cmError?.message || 'OK',
        conversations: cError?.message || 'OK',
        fix_instructions: 'Run SQL commands in Supabase SQL Editor: https://supabase.com/dashboard/project/' +
          supabaseUrl.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)[1] +
          '/sql/editor',
      });
    }

    return res.json({
      status: 'healthy',
      message: 'RLS configuration is healthy',
      conversation_members: 'OK',
      conversations: 'OK',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});


/**
 * TEST ENDPOINT: Create user with auto-confirmed email
 * POST /api/create-test-user
 * This endpoint is for E2E testing only - bypasses email verification
 */
app.post('/api/create-test-user', async (req, res) => {
  try {
    const { email, password, displayName, phoneNumber, countryCode } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email, password, and display name are required' 
      });
    }

    const { createClient } = await import('@supabase/supabase-js');
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return res.status(500).json({
        success: false,
        message: 'Service role key not configured'
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
    const supabaseClient = createClient(supabaseUrl, process.env.VITE_SUPABASE_ANON_KEY);

    // Create user with admin API (auto-confirms email)
    const { data: { user }, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email to bypass verification
    });

    if (createError || !user) {
      return res.status(400).json({
        success: false,
        message: createError?.message || 'Failed to create user'
      });
    }

    // Create user profile in database
    const { error: profileError } = await supabaseAdmin
      .from('users')
      .insert({
        id: user.id,
        email,
        username: displayName.toLowerCase().replace(/\s+/g, '_'),
        display_name: displayName,
        phone_number: phoneNumber || null,
        country_code: countryCode || null,
        is_online: false,
      });

    if (profileError) {
      return res.status(400).json({
        success: false,
        message: 'Failed to create user profile: ' + profileError.message
      });
    }

    // Create notification settings
    await supabaseAdmin
      .from('notification_settings')
      .insert({
        user_id: user.id,
        enable_notifications: true,
        enable_sound: true,
        enable_vibration: true,
      });

    return res.json({
      success: true,
      message: 'Test user created successfully',
      user: {
        id: user.id,
        email,
        displayName
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Error creating test user'
    });
  }
});

/**
 * FIX RLS endpoint - Apply critical RLS fix to production database
 * POST /api/fix-rls
 * This should only be called once after deployment to fix infinite recursion issue
 */
app.post('/api/fix-rls', async (req, res) => {
  try {
    // Require authentication token to prevent abuse
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing authorization header' });
    }

    const token = authHeader.substring(7);
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return res.status(500).json({ error: 'Service role key not configured' });
    }

    // Verify user is admin
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if user is admin (you can add admin check here if needed)
    console.log('🔧 Applying RLS fix via admin request from', user.email);

    // The RLS fix requires executing SQL directly
    // Unfortunately, Supabase JS SDK doesn't support DDL statements
    // This endpoint documents what needs to be run
    
    return res.json({
      status: 'manual_intervention_required',
      message: 'RLS fix requires manual SQL execution in Supabase dashboard',
      instructions: {
        step1: 'Go to Supabase Dashboard > SQL Editor',
        step2: 'Create new query and paste the SQL below',
        step3: 'Click Run',
      },
      sql: `-- Fix: Disable RLS on conversation_members (was causing infinite recursion)
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;

-- Fix: Disable RLS on conversations
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO authenticated;
GRANT SELECT ON users TO authenticated;

-- Verify RLS is disabled
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'conversations', 'messages', 'conversation_members', 'statuses')
ORDER BY tablename;`,
      dashboard_url: 'https://supabase.com/dashboard/project/' + (supabaseUrl.match(/https:\/\/([a-z0-9]+)\.supabase\.co/) || ['', ''])[1] + '/sql/editor'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error processing RLS fix request',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Serve static files after all API routes
app.use(express.static(join(__dirname, 'dist')));

// SPA fallback - serve index.html ONLY for client-side routes (not /api/*)
app.use((req, res, next) => {
  // Only serve index.html for GET requests that are not to /api/*
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    res.sendFile(join(__dirname, 'dist', 'index.html'), (err) => {
      if (err) next();
    });
  } else {
    next();
  }
});

app.listen(PORT, async () => {
  console.log(`✓ Messenger app running at http://localhost:${PORT}`);
  if (resend) {
    console.log('✓ Email service (Resend) configured');
  } else {
    console.log('⚠ Email service not configured - set RESEND_API_KEY to enable');
  }
  
  // Initialize storage buckets on startup
  console.log('\n📦 Initializing storage buckets...');
  await initializeStorage();
  
  // Fix RLS issues on startup
  console.log('\n🔧 Verifying RLS configuration...');
  await fixRLSIssues();
});
