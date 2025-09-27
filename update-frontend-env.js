#!/usr/bin/env node

/**
 * Script to update frontend environment variables with backend URL
 * Usage: node update-frontend-env.js <backend-url>
 * Example: node update-frontend-env.js https://my-backend-abc123.vercel.app
 */

const fs = require('fs');
const path = require('path');

// Get backend URL from command line argument
const backendUrl = process.argv[2];

if (!backendUrl) {
  console.error('❌ Error: Please provide backend URL');
  console.log('Usage: node update-frontend-env.js <backend-url>');
  console.log('Example: node update-frontend-env.js https://my-backend-abc123.vercel.app');
  process.exit(1);
}

// Validate URL format
if (!backendUrl.startsWith('https://') && !backendUrl.startsWith('http://')) {
  console.error('❌ Error: Backend URL must start with http:// or https://');
  process.exit(1);
}

const frontendEnvPath = path.join(__dirname, 'frontend', '.env');

try {
  // Read existing .env file
  let envContent = '';
  if (fs.existsSync(frontendEnvPath)) {
    envContent = fs.readFileSync(frontendEnvPath, 'utf8');
  }

  // Update or add VITE_BACKEND_URL
  const backendUrlLine = `VITE_BACKEND_URL=${backendUrl}`;
  const apiUrlLine = `VITE_API_URL=${backendUrl}/api`;

  // Remove existing lines if they exist
  envContent = envContent.replace(/^VITE_BACKEND_URL=.*$/gm, '');
  envContent = envContent.replace(/^VITE_API_URL=.*$/gm, '');

  // Add new lines
  envContent += `\n# Backend Configuration\n`;
  envContent += `${backendUrlLine}\n`;
  envContent += `${apiUrlLine}\n`;

  // Clean up extra newlines
  envContent = envContent.replace(/\n{3,}/g, '\n\n');

  // Write updated .env file
  fs.writeFileSync(frontendEnvPath, envContent);

  console.log('✅ Frontend environment updated successfully!');
  console.log(`📝 Backend URL: ${backendUrl}`);
  console.log(`📝 API URL: ${backendUrl}/api`);
  console.log(`📁 Updated file: ${frontendEnvPath}`);
  console.log('\n🚀 You can now deploy your frontend to Vercel!');

} catch (error) {
  console.error('❌ Error updating frontend environment:', error.message);
  process.exit(1);
}
