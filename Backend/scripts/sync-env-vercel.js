const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const envPath = path.resolve(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.error('.env file not found at:', envPath);
  process.exit(1);
}

const envConfig = dotenv.parse(fs.readFileSync(envPath));

// Set production defaults
envConfig.NODE_ENV = 'production';

console.log('Syncing environment variables to Vercel Backend...');

for (const [key, value] of Object.entries(envConfig)) {
  if (!key || !value) continue;
  for (const env of ['production', 'preview', 'development']) {
    try {
      const escapedVal = value.replace(/"/g, '\\"');
      execSync(`npx -y vercel env add ${key} ${env} --value "${escapedVal}" --yes --force`, {
        stdio: 'ignore',
      });
    } catch {
      console.warn(`⚠️ Skipped or already exists: ${key} for ${env}`);
    }
  }
  console.log(`✔ Synced: ${key}`);
}

console.log('All environment variables synced to Vercel!');
