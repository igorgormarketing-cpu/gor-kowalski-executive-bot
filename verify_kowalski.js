/**
 * KOWALSKI 4-Point Startup Verification Suite
 * Fast, non-blocking verification of all core modules, data stores, and optional live health endpoint.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = __dirname;
const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const icon = ok ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}: ${detail}`);
}

function checkModule(relPath, label) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    record(label, false, `Missing file: ${relPath}`);
    return null;
  }
  try {
    const mod = require(fullPath);
    record(label, true, `Loaded ${relPath}`);
    return mod;
  } catch (err) {
    record(label, false, `Load error in ${relPath}: ${err.message}`);
    return null;
  }
}

function checkJsonFile(relPath, label) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    record(label, false, `Missing file: ${relPath}`);
    return false;
  }
  try {
    JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    record(label, true, `Valid JSON (${relPath})`);
    return true;
  } catch (err) {
    record(label, false, `Invalid JSON (${relPath}): ${err.message}`);
    return false;
  }
}

function checkHealthEndpoint() {
  return new Promise((resolve) => {
    const req = http.get('http://127.0.0.1:3000/health', { timeout: 2000 }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode === 200) {
          record('Live Healthcheck (/health)', true, `HTTP 200 ${body.trim()}`);
        } else {
          record('Live Healthcheck (/health)', false, `HTTP ${res.statusCode}`);
        }
        resolve();
      });
    });
    req.on('error', (err) => {
      record('Live Healthcheck (/health)', false, `Server not reachable: ${err.message}`);
      resolve();
    });
    req.on('timeout', () => {
      req.destroy();
      record('Live Healthcheck (/health)', false, 'Timeout after 2000ms');
      resolve();
    });
  });
}

async function main() {
  console.log('=== KOWALSKI 4-Point Startup Verification ===');

  // Check 1: Calendar Integration & Sync
  checkModule('tools/calendar_engine.js', 'Check 1a: Calendar Engine');
  checkModule('tools/calendar_cloud_sync.js', 'Check 1b: Calendar Cloud Sync');
  checkJsonFile('data/scheduled_meetings.json', 'Check 1c: Scheduled Meetings Store');

  // Check 2: Token & Special Tasks System
  checkModule('tools/token_quota_manager.js', 'Check 2a: Token Quota Manager');
  checkJsonFile('data/token_ledger.json', 'Check 2b: Token Ledger Store');

  // Check 3: Brain & Dynamic Activation Store
  checkModule('kowalski_brain.js', 'Check 3a: Kowalski Brain');
  checkJsonFile('data/activated_chats.json', 'Check 3b: Activated Chats Store');

  // Check 4: Live Multi-Tier Search Engine
  checkModule('tools/web_search.js', 'Check 4: Multi-Tier Web Search');

  // Optional live check if --live is passed
  if (process.argv.includes('--live')) {
    await checkHealthEndpoint();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
  process.exit(failed.length === 0 ? 0 : 1);
}

main();
