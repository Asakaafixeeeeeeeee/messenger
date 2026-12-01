#!/usr/bin/env node

const https = require('https');

// Get env from .env.local or .env.production
require('dotenv').config({ path: '.env.production' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Testing phone number update on Supabase...\n');
console.log('Supabase URL:', supabaseUrl);
console.log('Has anon key:', !!anonKey);
console.log('Has service role key:', !!serviceRoleKey);

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
  console.error('\n❌ Missing required environment variables');
  process.exit(1);
}

function makeRequest(method, endpoint, body, authHeader) {
  return new Promise((resolve, reject) => {
    const url = new URL(supabaseUrl);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: endpoint,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
        'apikey': anonKey
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          statusText: res.statusMessage,
          headers: res.headers,
          body: data ? JSON.parse(data) : null
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function testPhoneUpdate() {
  try {
    console.log('\n1. Getting authenticated user info...\n');
    
    const authResp = await makeRequest(
      'GET',
      '/rest/v1/auth/v1/user',
      null,
      `Bearer ${anonKey}`
    );
    console.log('Auth response:', authResp.status, authResp.body);

    if (authResp.status !== 200) {
      console.log('\n❌ Not authenticated with anon key');
      console.log('This is expected - testing with service role key instead\n');

      // Test with service role key
      console.log('2. Testing update with SERVICE ROLE KEY...\n');
      
      const updateResp = await makeRequest(
        'PATCH',
        '/rest/v1/users?id=eq.test-user-id',
        { phone_number: '+233551234567' },
        `Bearer ${serviceRoleKey}`
      );
      
      console.log('Update response:', updateResp.status, updateResp.body);
      
      if (updateResp.status === 403) {
        console.log('\n❌ Still getting 403 with service role key!');
        console.log('This suggests an RLS policy issue even with elevated permissions\n');
      }
    }

  } catch (err) {
    console.error('Error:', err.message);
  }
}

testPhoneUpdate();
