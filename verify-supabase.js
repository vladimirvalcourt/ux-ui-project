#!/usr/bin/env node

/**
 * Supabase Integration Verification Script
 * Tests all database connections and services
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🔍 Starting Supabase Integration Verification...\n');

async function verifyAuth() {
  console.log('1️⃣  Testing Authentication...');
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    console.log('✅ Auth client initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Auth failed:', error.message);
    return false;
  }
}

async function verifyTables() {
  console.log('\n2️⃣  Testing Database Tables...');
  const tables = ['profiles', 'projects', 'app_flows', 'image_to_code'];
  let allPassed = true;

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('count').limit(1);
      if (error) {
        console.error(`❌ Table '${table}' not accessible:`, error.message);
        allPassed = false;
      } else {
        console.log(`✅ Table '${table}' is accessible`);
      }
    } catch (error) {
      console.error(`❌ Table '${table}' check failed:`, error.message);
      allPassed = false;
    }
  }

  return allPassed;
}

async function verifyStorage() {
  console.log('\n3️⃣  Testing Storage Buckets...');
  const buckets = ['images', 'exports'];
  let allPassed = true;

  for (const bucket of buckets) {
    try {
      const { data, error } = await supabase.storage.from(bucket).list();
      if (error) {
        console.error(`❌ Bucket '${bucket}' not accessible:`, error.message);
        console.log(`   💡 Tip: Create this bucket in Supabase Dashboard → Storage`);
        allPassed = false;
      } else {
        console.log(`✅ Bucket '${bucket}' is accessible (${data.length} files)`);
      }
    } catch (error) {
      console.error(`❌ Bucket '${bucket}' check failed:`, error.message);
      allPassed = false;
    }
  }

  return allPassed;
}

async function verifyRLS() {
  console.log('\n4️⃣  Testing Row Level Security...');
  try {
    // Try to access data without auth (should fail or return empty)
    const { data, error } = await supabase.from('projects').select('*').limit(1);
    
    if (error && error.code === 'PGRST301') {
      console.log('✅ RLS policies are active (unauthenticated access blocked)');
      return true;
    } else if (!data || data.length === 0) {
      console.log('✅ RLS policies appear to be working');
      return true;
    } else {
      console.warn('⚠️  Warning: Data returned without authentication - check RLS policies');
      return false;
    }
  } catch (error) {
    console.error('❌ RLS check failed:', error.message);
    return false;
  }
}

async function verifyRealtime() {
  console.log('\n5️⃣  Testing Real-time Capabilities...');
  try {
    const channel = supabase.channel('test-connection');
    
    const status = await new Promise((resolve) => {
      channel.subscribe((status) => {
        resolve(status);
      });
    });

    if (status === 'SUBSCRIBED') {
      console.log('✅ Real-time subscription successful');
      supabase.removeChannel(channel);
      return true;
    } else {
      console.error('❌ Real-time subscription failed:', status);
      return false;
    }
  } catch (error) {
    console.error('❌ Real-time check failed:', error.message);
    return false;
  }
}

async function runVerification() {
  const results = {
    auth: await verifyAuth(),
    tables: await verifyTables(),
    storage: await verifyStorage(),
    rls: await verifyRLS(),
    realtime: await verifyRealtime(),
  };

  console.log('\n' + '='.repeat(60));
  console.log('📊 VERIFICATION SUMMARY');
  console.log('='.repeat(60));
  
  const passed = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;

  Object.entries(results).forEach(([key, value]) => {
    const status = value ? '✅ PASS' : '❌ FAIL';
    console.log(`${status.padEnd(10)} ${key.toUpperCase()}`);
  });

  console.log('='.repeat(60));
  console.log(`\nOverall: ${passed}/${total} checks passed\n`);

  if (passed === total) {
    console.log('🎉 All systems operational! Your Supabase integration is ready.');
  } else {
    console.log('⚠️  Some checks failed. Review the errors above and fix them.');
    console.log('\n💡 Common fixes:');
    console.log('   - Create storage buckets in Supabase Dashboard');
    console.log('   - Run schema.sql in Supabase SQL Editor');
    console.log('   - Verify .env.local has correct credentials');
    console.log('   - Check that RLS policies are enabled');
  }

  process.exit(passed === total ? 0 : 1);
}

runVerification().catch((error) => {
  console.error('\n💥 Verification script failed:', error);
  process.exit(1);
});
