#!/usr/bin/env node

/**
 * Job Importer - Environment Setup Verification Script
 * 
 * This script verifies that your development environment is properly configured
 * Run with: node verify-setup.js
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function check(name) {
  return {
    name,
    status: null,
    message: null,
    pass() {
      this.status = true;
      return this;
    },
    fail(msg) {
      this.status = false;
      this.message = msg;
      return this;
    },
  };
}

async function runChecks() {
  log('\n🔍 Job Importer - Environment Verification\n', 'cyan');
  
  const checks = [];

  // Check 1: Node.js version
  const nodeCheck = check('Node.js 18+');
  try {
    const { stdout } = await execAsync('node --version');
    const version = parseInt(stdout.trim().replace(/v(\d+)\..*/, '$1'));
    if (version >= 18) {
      nodeCheck.pass();
      nodeCheck.message = `Version: ${stdout.trim()}`;
    } else {
      nodeCheck.fail(`Version ${version} detected, but 18+ required`);
    }
  } catch (e) {
    nodeCheck.fail('Node.js not installed');
  }
  checks.push(nodeCheck);

  // Check 2: npm installation
  const npmCheck = check('npm');
  try {
    const { stdout } = await execAsync('npm --version');
    npmCheck.pass();
    npmCheck.message = `Version: ${stdout.trim()}`;
  } catch (e) {
    npmCheck.fail('npm not installed');
  }
  checks.push(npmCheck);

  // Check 3: Directory structure
  const dirCheck = check('Directory structure');
  const requiredDirs = [
    'server/src',
    'app',
    'components',
    'docs',
  ];
  const missingDirs = requiredDirs.filter(dir => !fs.existsSync(dir));
  if (missingDirs.length === 0) {
    dirCheck.pass();
    dirCheck.message = 'All directories present';
  } else {
    dirCheck.fail(`Missing: ${missingDirs.join(', ')}`);
  }
  checks.push(dirCheck);

  // Check 4: .env file
  const envCheck = check('server/.env configuration');
  if (fs.existsSync('server/.env')) {
    const envContent = fs.readFileSync('server/.env', 'utf8');
    const hasMongoDb = envContent.includes('MONGODB_URI');
    const hasRedis = envContent.includes('REDIS_HOST');
    if (hasMongoDb && hasRedis) {
      envCheck.pass();
      envCheck.message = 'Configuration file exists with required variables';
    } else {
      envCheck.fail('Missing required variables (MONGODB_URI or REDIS_HOST)');
    }
  } else {
    envCheck.fail('server/.env not found. Run: cp server/.env.example server/.env');
  }
  checks.push(envCheck);

  // Check 5: MongoDB connection
  const mongoCheck = check('MongoDB connection');
  try {
    const envFile = fs.readFileSync('server/.env', 'utf8');
    const mongoUri = envFile.match(/MONGODB_URI=(.+)/);
    if (mongoUri && mongoUri[1]) {
      mongoCheck.pass();
      mongoCheck.message = 'Connection string configured';
    } else {
      mongoCheck.fail('MONGODB_URI not configured in .env');
    }
  } catch (e) {
    mongoCheck.fail('Cannot read .env file');
  }
  checks.push(mongoCheck);

  // Check 6: Redis configuration
  const redisCheck = check('Redis configuration');
  try {
    const envFile = fs.readFileSync('server/.env', 'utf8');
    const redisHost = envFile.match(/REDIS_HOST=(.+)/);
    const redisPort = envFile.match(/REDIS_PORT=(.+)/);
    if (redisHost && redisPort) {
      redisCheck.pass();
      redisCheck.message = `Host: ${redisHost[1].trim()}, Port: ${redisPort[1].trim()}`;
    } else {
      redisCheck.fail('REDIS_HOST or REDIS_PORT not configured');
    }
  } catch (e) {
    redisCheck.fail('Cannot read .env file');
  }
  checks.push(redisCheck);

  // Check 7: Redis running
  const redisRunningCheck = check('Redis running');
  try {
    await execAsync('redis-cli ping', { timeout: 2000 });
    redisRunningCheck.pass();
    redisRunningCheck.message = 'Redis server is accessible';
  } catch (e) {
    redisRunningCheck.fail('Redis not responding. Start with: redis-server or docker run -d -p 6379:6379 redis:7-alpine');
  }
  checks.push(redisRunningCheck);

  // Check 8: Docker installation
  const dockerCheck = check('Docker (optional)');
  try {
    await execAsync('docker --version');
    dockerCheck.pass();
    dockerCheck.message = 'Docker is installed';
  } catch (e) {
    dockerCheck.fail('Docker not found (optional for Redis)');
  }
  checks.push(dockerCheck);

  // Check 9: Package files
  const packageCheck = check('Package configuration files');
  const requiredFiles = [
    'server/package.json',
    'package.json',
  ];
  const missingFiles = requiredFiles.filter(f => !fs.existsSync(f));
  if (missingFiles.length === 0) {
    packageCheck.pass();
    packageCheck.message = 'All package.json files present';
  } else {
    packageCheck.fail(`Missing: ${missingFiles.join(', ')}`);
  }
  checks.push(packageCheck);

  // Check 10: Documentation
  const docsCheck = check('Documentation files');
  const requiredDocs = [
    'README.md',
    'GETTING_STARTED.md',
    'QUICK_REFERENCE.md',
    'docs/setup.md',
    'docs/api.md',
  ];
  const missingDocs = requiredDocs.filter(f => !fs.existsSync(f));
  if (missingDocs.length === 0) {
    docsCheck.pass();
    docsCheck.message = 'All documentation present';
  } else {
    docsCheck.fail(`Missing: ${missingDocs.join(', ')}`);
  }
  checks.push(docsCheck);

  // Print results
  log('\n📋 Verification Results:\n', 'blue');
  
  let passCount = 0;
  let failCount = 0;

  checks.forEach(check => {
    const symbol = check.status ? '✓' : '✗';
    const color = check.status ? 'green' : 'red';
    const message = check.message ? ` - ${check.message}` : '';
    
    log(`${symbol} ${check.name}${message}`, color);
    
    if (check.status) passCount++;
    else failCount++;
  });

  log(`\n📊 Summary: ${passCount} passed, ${failCount} failed\n`, 'cyan');

  // Recommendations
  if (failCount > 0) {
    log('⚠️  Recommendations:', 'yellow');
    checks.forEach(check => {
      if (!check.status && check.message) {
        log(`  • ${check.message}`, 'yellow');
      }
    });
  }

  // Next steps
  log('\n📝 Next Steps:\n', 'cyan');
  if (failCount === 0) {
    log('1. ✅ All checks passed! Ready to start development', 'green');
    log('2. cd server && npm run dev         (Terminal 1)', 'cyan');
    log('3. npm run dev                      (Terminal 2)', 'cyan');
    log('4. Open http://localhost:3000      (Browser)', 'cyan');
  } else {
    log('1. Fix the failed checks above', 'yellow');
    log('2. Run this script again to verify', 'yellow');
    log('3. See GETTING_STARTED.md for detailed help', 'yellow');
  }

  log('\n💡 Quick Help:\n', 'cyan');
  log('  • Full setup guide: GETTING_STARTED.md', 'cyan');
  log('  • API reference: docs/api.md', 'cyan');
  log('  • Quick commands: QUICK_REFERENCE.md', 'cyan');
  log('  • Troubleshooting: docs/setup.md', 'cyan');
  log('\n');

  return failCount === 0;
}

// Run checks
runChecks().then(success => {
  process.exit(success ? 0 : 1);
}).catch(err => {
  log(`\n❌ Verification error: ${err.message}\n`, 'red');
  process.exit(1);
});
