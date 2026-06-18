#!/usr/bin/env node

/**
 * Quick Supabase Connection Test
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

console.log('🔍 Testing Supabase Connection...\n');
console.log('URL:', supabaseUrl);
console.log('Key (first 20 chars):', supabaseKey?.substring(0, 20) + '...');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('1. Testing basic connection...');
  try {
    const { data, error } = await supabase.from('projects').select('count').limit(1);
    
    if (error) {
      console.log('❌ Error:', error.message);
      console.log('   Code:', error.code);
      console.log('   Details:', error.details);
      console.log('');
      
      if (error.message.includes('Invalid API key')) {
        console.log('💡 FIX: The anon key is incorrect or expired.');
        console.log('   Go to: https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw/settings/api');
        console.log('   Copy the "anon public" key');
        console.log('   Update .env.local with the new key');
        console.log('   Restart your dev server: npm run dev');
      } else if (error.message.includes('relation') || error.message.includes('does not exist')) {
        console.log('💡 FIX: Tables don\'t exist yet.');
        console.log('   Run the SQL in Supabase SQL Editor:');
        console.log('   File: supabase/complete-setup.sql');
        console.log('   Or go to: https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw/editor/sql');
      }
    } else {
      console.log('✅ Connection successful!');
      console.log('');
      
      // Check tables
      console.log('2. Checking tables...');
      const tables = ['profiles', 'projects', 'app_flows', 'image_to_code'];
      for (const table of tables) {
        const { error } = await supabase.from(table).select('count').limit(1);
        if (error) {
          console.log(`   ❌ ${table}: ${error.message}`);
        } else {
          console.log(`   ✅ ${table}: exists`);
        }
      }
      
      console.log('');
      console.log('3. Checking storage buckets...');
      const buckets = ['images', 'exports'];
      for (const bucket of buckets) {
        try {
          const { data, error } = await supabase.storage.from(bucket).list();
          if (error) {
            console.log(`   ❌ ${bucket}: ${error.message}`);
          } else {
            console.log(`   ✅ ${bucket}: exists (${data.length} files)`);
          }
        } catch (err) {
          console.log(`   ❌ ${bucket}: ${err.message}`);
        }
      }
    }
  } catch (err) {
    console.log('❌ Unexpected error:', err.message);
  }
}

testConnection();
