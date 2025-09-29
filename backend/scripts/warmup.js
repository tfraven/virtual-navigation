#!/usr/bin/env node

/**
 * Database Warm-up Script for Vercel Deployment
 * 
 * This script helps warm up the database connection on Vercel
 * to prevent cold starts and improve response times.
 * 
 * Usage:
 *   node scripts/warmup.js [backend-url]
 * 
 * Example:
 *   node scripts/warmup.js https://your-app.vercel.app
 */

const https = require('https');
const http = require('http');

const BACKEND_URL = process.argv[2] || process.env.BACKEND_URL || 'http://localhost:5000';

async function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    const req = client.request(url, { method: 'GET', timeout: 30000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve({ status: res.statusCode, data: result });
        } catch (error) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Request timeout')));
    req.end();
  });
}

async function warmupDatabase() {
  console.log('🔥 Starting database warm-up...');
  console.log(`📍 Target URL: ${BACKEND_URL}`);
  
  try {
    // Test basic health endpoint
    console.log('1️⃣ Testing health endpoint...');
    const healthResponse = await makeRequest(`${BACKEND_URL}/health`);
    console.log(`✅ Health check: ${healthResponse.status}`);
    
    // Warm up database connection
    console.log('2️⃣ Warming up database connection...');
    const warmupResponse = await makeRequest(`${BACKEND_URL}/warmup`);
    if (warmupResponse.status === 200) {
      console.log('✅ Database warm-up successful');
      console.log(`📊 Database state: ${warmupResponse.data.database?.state || 'unknown'}`);
    } else {
      console.log(`⚠️ Warm-up returned status: ${warmupResponse.status}`);
    }
    
    // Test locations endpoint
    console.log('3️⃣ Testing locations endpoint...');
    const locationsResponse = await makeRequest(`${BACKEND_URL}/api/locations`);
    if (locationsResponse.status === 200) {
      const locationCount = locationsResponse.data.data?.locations?.length || 0;
      console.log(`✅ Locations endpoint working - ${locationCount} locations found`);
    } else {
      console.log(`⚠️ Locations endpoint returned status: ${locationsResponse.status}`);
    }
    
    console.log('🎉 Warm-up completed successfully!');
    
  } catch (error) {
    console.error('❌ Warm-up failed:', error.message);
    process.exit(1);
  }
}

// Run warm-up if this script is executed directly
if (require.main === module) {
  warmupDatabase();
}

module.exports = { warmupDatabase, makeRequest };
