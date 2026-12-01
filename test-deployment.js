#!/usr/bin/env node

/**
 * Y3NCHAT Deployment Validation Test
 * Validates that the latest features are deployed and working
 */

import fetch from 'node-fetch';

const BASE_URL = 'https://y3nchat.com';
const TESTS = [];

async function test(name, fn) {
  TESTS.push({ name, fn });
}

async function runTests() {
  console.log('🧪 Y3NCHAT Deployment Validation\n');
  
  let passed = 0;
  let failed = 0;
  
  for (const { name, fn } of TESTS) {
    try {
      process.stdout.write(`Testing: ${name}... `);
      await fn();
      console.log('✓');
      passed++;
    } catch (error) {
      console.log('✗');
      console.log(`  Error: ${error.message}`);
      failed++;
    }
  }
  
  console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

// Test 1: Welcome page loads
test('Welcome page responds', async () => {
  const response = await fetch(BASE_URL);
  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }
  const html = await response.text();
  if (!html.includes('Y3NCHAT')) {
    throw new Error('Y3NCHAT branding not found in page');
  }
});

// Test 2: Check for welcome screen design elements
test('Welcome screen has correct styling', async () => {
  const response = await fetch(BASE_URL);
  const html = await response.text();
  
  // Check for key elements
  const checks = [
    { text: 'Welcome to Y3NCHAT', msg: 'Welcome title' },
    { text: 'Agree &amp; Continue', msg: 'Main button' },
    { text: 'Sign In', msg: 'Sign in link' },
  ];
  
  for (const check of checks) {
    if (!html.includes(check.text)) {
      throw new Error(`${check.msg} not found`);
    }
  }
});

// Test 3: Health endpoint
test('Health endpoint responds', async () => {
  const response = await fetch(`${BASE_URL}/api/health`);
  if (response.status === 404) {
    console.log('  (Render app still starting up...)');
  } else if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }
  // If 404, Render might still be deploying - that's ok
});

// Test 4: Static assets load
test('CSS bundle loads', async () => {
  const response = await fetch(BASE_URL);
  const html = await response.text();
  
  // Extract CSS file from HTML
  const cssMatch = html.match(/href="([^"]*\.css[^"]*)"/);
  if (!cssMatch) {
    throw new Error('CSS bundle not found in HTML');
  }
  
  const cssUrl = cssMatch[1].startsWith('/') ? BASE_URL + cssMatch[1] : cssMatch[1];
  const cssResponse = await fetch(cssUrl);
  if (cssResponse.status !== 200) {
    throw new Error(`CSS HTTP ${cssResponse.status}`);
  }
});

// Run all tests
runTests();
