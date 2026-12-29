/**
 * GOR MARKETING - KOWALSKI 24/7 BACKGROUND SUPERVISOR (ZERO-INTERVENTION)
 * Auto-starts bot.js, keeps it alive indefinitely, and auto-restarts on any drop.
 * Pipes all output to temp/bot.log and temp/supervisor.log.
 * No prompts, no Enter keys, no user intervention required.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const botScript = path.join(__dirname, 'bot.js');
const logDir = path.join(__dirname, 'temp');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
const supervisorLogFile = path.join(logDir, 'supervisor.log');
const botLogFile = path.join(logDir, 'bot.log');

function logSupervisor(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  try { fs.appendFileSync(supervisorLogFile, line); } catch(e) {}
  console.log(msg);
}

let activeChild = null;
let isShuttingDown = false;

function startBot() {
  if (isShuttingDown) return;
  logSupervisor('🚀 [Supervisor] Launching Kowalski bot.js daemon...');

  try {
    const outLog = fs.openSync(botLogFile, 'a');
    const errLog = fs.openSync(botLogFile, 'a');

    activeChild = spawn(process.execPath, [botScript], {
      cwd: __dirname,
      stdio: ['ignore', outLog, errLog],
      env: process.env,
      detached: false
    });

    logSupervisor(`✅ [Supervisor] Kowalski bot.js spawned successfully with PID: ${activeChild.pid}`);

    activeChild.on('exit', (code, signal) => {
      logSupervisor(`⚠️ [Supervisor] bot.js exited (Code: ${code}, Signal: ${signal}). Auto-restarting in 2s...`);
      activeChild = null;
      if (!isShuttingDown) {
        setTimeout(startBot, 2000);
      }
    });

    activeChild.on('error', (err) => {
      logSupervisor(`❌ [Supervisor] bot.js error: ${err.message}. Retrying in 4s...`);
      activeChild = null;
      if (!isShuttingDown) {
        setTimeout(startBot, 4000);
      }
    });
  } catch (err) {
    logSupervisor(`❌ [Supervisor] Failed to spawn bot.js: ${err.message}`);
    setTimeout(startBot, 3000);
  }
}

process.on('SIGINT', () => {
  isShuttingDown = true;
  if (activeChild) activeChild.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  isShuttingDown = true;
  if (activeChild) activeChild.kill();
  process.exit(0);
});

startBot();
