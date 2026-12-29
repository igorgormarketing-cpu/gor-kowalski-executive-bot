/**
 * KOWALSKI UNIFIED ACTIVITY HUB (v1.0)
 * Central organized folder & cross-channel reporting engine (Site + GOR CRM + WhatsApp + Calendar + Security Blocks).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const HUB_ROOT = path.join(__dirname, '..', 'kowalski_hub');
const SUBFOLDERS = [
  '01_site_activity',
  '02_crm_activity',
  '03_whatsapp_logs',
  '04_calendar_bookings',
  '05_security_blocks',
  '06_daily_reports',
];

const SB_URL = 'https://flddxrssxeuahcvmnnbx.supabase.co';
const SB_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsZGR4cnNzeGV1YWhjdm1ubmJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY5ODE3NzAsImV4cCI6MjEwMjU1Nzc3MH0.X6iwkv7B1wHp_B3AkUGtd7_bY335NEzYDyD1CuXTKyE';

function ensureHubFolders() {
  for (const sub of SUBFOLDERS) {
    const dir = path.join(HUB_ROOT, sub);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

function logEvent(subfolder, eventObj) {
  try {
    ensureHubFolders();
    const day = new Date().toISOString().slice(0, 10);
    const file = path.join(HUB_ROOT, subfolder, `log_${day}.jsonl`);
    const row = { ts: new Date().toISOString(), ...eventObj };
    fs.appendFileSync(file, JSON.stringify(row) + '\n', 'utf8');
  } catch (_) {}
}

function countTodayLines(subfolder) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const file = path.join(HUB_ROOT, subfolder, `log_${day}.jsonl`);
    if (!fs.existsSync(file)) return 0;
    return fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).length;
  } catch (_) {
    return 0;
  }
}

function fetchSupabaseCount(tableName) {
  return new Promise((resolve) => {
    const url = new URL(`${SB_URL}/rest/v1/${tableName}?select=id&limit=1`);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: 'GET',
        timeout: 4500,
        headers: {
          apikey: SB_ANON,
          Authorization: `Bearer ${SB_ANON}`,
          Prefer: 'count=exact',
        },
      },
      (res) => {
        const cr = res.headers['content-range'] || '';
        const m = cr.match(/\/(\d+)$/);
        res.resume();
        resolve(m ? parseInt(m[1], 10) : null);
      }
    );
    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.end();
  });
}

async function generateUnifiedActivityReport() {
  ensureHubFolders();
  const today = new Date().toISOString().slice(0, 10);

  const siteToday = countTodayLines('01_site_activity');
  const crmToday = countTodayLines('02_crm_activity');
  const waToday = countTodayLines('03_whatsapp_logs');
  const calToday = countTodayLines('04_calendar_bookings');
  const secBlocksToday = countTodayLines('05_security_blocks');

  let scheduledCount = 0;
  try {
    const meetingsFile = path.join(__dirname, '..', 'data', 'scheduled_meetings.json');
    if (fs.existsSync(meetingsFile)) {
      const arr = JSON.parse(fs.readFileSync(meetingsFile, 'utf8'));
      if (Array.isArray(arr)) scheduledCount = arr.length;
    }
  } catch (_) {}

  const [leadsCount, clientsCount] = await Promise.all([
    fetchSupabaseCount('leads'),
    fetchSupabaseCount('clients'),
  ]);

  const report = [
    `📊 דוח פעילות מאוחד — קובלסקי (${today})`,
    `• אתר gormarketing.com: ${siteToday} אינטראקציות מתועדות היום`,
    `• אפליקציית GOR CRM: ${crmToday} פעולות היום${clientsCount !== null ? ` (${clientsCount} לקוחות במערכת)` : ''}${leadsCount !== null ? ` | ${leadsCount} לידים` : ''}`,
    `• וואטסאפ קובלסקי: ${waToday} שיחות מתועדות היום`,
    `• יומן ופגישות: ${calToday} קביעות היום (${scheduledCount} פגישות בספר היומן)`,
    `• חומת אבטחה וסינון: ${secBlocksToday} ניסיונות חריגים/קוד נחסמו היום`,
    `• תיקייה מנוהלת: kowalski_hub (${SUBFOLDERS.length} תתי-תיקיות פעילות)`,
  ].join('\n');

  try {
    const reportPath = path.join(HUB_ROOT, '06_daily_reports', `report_${today}.txt`);
    fs.writeFileSync(reportPath, report + '\n', 'utf8');
  } catch (_) {}

  return { ok: true, report, stats: { siteToday, crmToday, waToday, calToday, secBlocksToday, scheduledCount, leadsCount, clientsCount } };
}

module.exports = {
  HUB_ROOT,
  ensureHubFolders,
  logEvent,
  generateUnifiedActivityReport,
};
