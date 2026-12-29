const assert = require('assert');
const config = require('C:/Users/igorg/GOR_WORKSPACE/03_בוטים_ואוטומציות_AI/GOR_EXECUTIVE_WHATSAPP_ASSISTANT/config');

console.log('================================================================');
console.log('🧪 TESTING KOWALSKI WHATSAPP GROUP RESTRICTION & WHITELIST');
console.log('================================================================\n');

// 1. Re-create the isGroupAllowed function exactly as in bot.js
function isGroupAllowed(groupSubject, groupJid) {
  if (config.ALLOWED_GROUP_JIDS && Array.isArray(config.ALLOWED_GROUP_JIDS) && config.ALLOWED_GROUP_JIDS.length > 0) {
    if (config.ALLOWED_GROUP_JIDS.includes(groupJid)) return true;
  }
  
  if (!groupSubject || typeof groupSubject !== 'string') return false;
  const s = groupSubject.trim().toLowerCase();
  const patterns = config.ALLOWED_GROUP_PATTERNS || [
    'gor marketing',
    'gor_marketing',
    'גור מרקטינג',
    'גור שיווק',
    'kowalsky',
    'kowalski',
    'קובלסקי',
    'קאבלסקי',
    'כוולסקי'
  ];
  return patterns.some(pattern => s.includes(pattern.toLowerCase()));
}

let passedTests = 0;
let totalTests = 0;

function test(description, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ [PASS] ${description}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${description}`);
    console.error(`     Error: ${err.message}`);
  }
}

console.log('--- TEST SUITE 1: AUTHORIZED GROUPS (MUST BE ALLOWED) ---');

test('Group "GOR MARKETING" is allowed', () => {
  assert.strictEqual(isGroupAllowed('GOR MARKETING', '120363001@g.us'), true);
});

test('Group "gor marketing" (lowercase) is allowed', () => {
  assert.strictEqual(isGroupAllowed('gor marketing', '120363002@g.us'), true);
});

test('Group "GOR MARKETING 🚀 - הנהלה ופיתוח" (substring match) is allowed', () => {
  assert.strictEqual(isGroupAllowed('GOR MARKETING 🚀 - הנהלה ופיתוח', '120363003@g.us'), true);
});

test('Group "גור מרקטינג" (Hebrew) is allowed', () => {
  assert.strictEqual(isGroupAllowed('גור מרקטינג', '120363004@g.us'), true);
});

test('Group "גור שיווק" (Hebrew variant) is allowed', () => {
  assert.strictEqual(isGroupAllowed('גור שיווק', '120363005@g.us'), true);
});

test('Group "KOWALSKY" (Uppercase) is allowed', () => {
  assert.strictEqual(isGroupAllowed('KOWALSKY', '120363006@g.us'), true);
});

test('Group "kowalsky" (Lowercase) is allowed', () => {
  assert.strictEqual(isGroupAllowed('kowalsky', '120363007@g.us'), true);
});

test('Group "KOWALSKI" (Alternate English spelling) is allowed', () => {
  assert.strictEqual(isGroupAllowed('KOWALSKI', '120363008@g.us'), true);
});

test('Group "קובלסקי" (Hebrew bot name) is allowed', () => {
  assert.strictEqual(isGroupAllowed('קובלסקי', '120363009@g.us'), true);
});

test('Group "קבוצת קובלסקי 🐧" (Hebrew phrase) is allowed', () => {
  assert.strictEqual(isGroupAllowed('קבוצת קובלסקי 🐧', '120363010@g.us'), true);
});

test('Group "קאבלסקי" (Hebrew phonetic variant) is allowed', () => {
  assert.strictEqual(isGroupAllowed('קאבלסקי', '120363011@g.us'), true);
});

console.log('\n--- TEST SUITE 2: UNAUTHORIZED GROUPS (MUST BE BLOCKED / REJECTED) ---');

test('Group "משפחת גורלקין" (Family group) is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('משפחת גורלקין', '120363991@g.us'), false);
});

test('Group "ועד בית ארלוזורוב 14" (Building group) is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('ועד בית ארלוזורוב 14', '120363992@g.us'), false);
});

test('Group "חברים מהטכניון" (Friends group) is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('חברים מהטכניון', '120363993@g.us'), false);
});

test('Group "Crypto & Trading VIP" (Third party group) is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('Crypto & Trading VIP', '120363994@g.us'), false);
});

test('Group "ספקים וקבלנים פרויקט ב" (Supplier group) is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('ספקים וקבלנים פרויקט ב', '120363995@g.us'), false);
});

test('Empty subject "" is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed('', '120363996@g.us'), false);
});

test('Null/undefined subject is BLOCKED', () => {
  assert.strictEqual(isGroupAllowed(null, '120363997@g.us'), false);
  assert.strictEqual(isGroupAllowed(undefined, '120363998@g.us'), false);
});

console.log('\n--- TEST SUITE 3: GATEKEEPER & SIMULATION INTEGRATION ---');

function simulateGatekeeper({ remoteJid, groupSubject, text, isFromMe, myPhone = '972525155598' }) {
  const isGroup = remoteJid.endsWith('@g.us');
  
  if (isGroup) {
    const allowed = isGroupAllowed(groupSubject, remoteJid);
    if (!allowed) {
      return { triggered: false, reason: 'UNAUTHORIZED_GROUP_BLOCKED' };
    }
  }

  const myJid = myPhone + '@s.whatsapp.net';
  const isSelfChat = !isGroup && (remoteJid === myJid);

  const lower = (text || '').toLowerCase();
  const explicitlyCalled = config.NAME_VARIANTS.some(v => lower.includes(v.toLowerCase()));

  if (isFromMe && !isSelfChat && !explicitlyCalled) {
    return { triggered: false, reason: 'IGOR_OUTGOING_SILENCE' };
  }

  let shouldTrigger = false;
  if (isSelfChat) {
    shouldTrigger = true;
  } else if (isGroup) {
    shouldTrigger = explicitlyCalled;
  } else {
    shouldTrigger = explicitlyCalled;
  }

  return { triggered: shouldTrigger, reason: shouldTrigger ? 'AUTHORIZED_TRIGGER' : 'SILENT_STANDBY' };
}

test('Message calling "קובלסקי מה המצב" in UNAUTHORIZED group -> BLOCKED (No trigger)', () => {
  const res = simulateGatekeeper({
    remoteJid: '120363999@g.us',
    groupSubject: 'ועד בית',
    text: 'קובלסקי מה המצב',
    isFromMe: false
  });
  assert.strictEqual(res.triggered, false);
  assert.strictEqual(res.reason, 'UNAUTHORIZED_GROUP_BLOCKED');
});

test('Message calling "קובלסקי" in AUTHORIZED group "GOR MARKETING" -> TRIGGERED', () => {
  const res = simulateGatekeeper({
    remoteJid: '120363001@g.us',
    groupSubject: 'GOR MARKETING',
    text: 'קובלסקי תכין לי סיכום',
    isFromMe: false
  });
  assert.strictEqual(res.triggered, true);
  assert.strictEqual(res.reason, 'AUTHORIZED_TRIGGER');
});

test('Casual chatter in AUTHORIZED group "GOR MARKETING" without calling Kowalski -> SILENT', () => {
  const res = simulateGatekeeper({
    remoteJid: '120363001@g.us',
    groupSubject: 'GOR MARKETING',
    text: 'בוקר טוב לכולם, מי מגיע היום לפגישה?',
    isFromMe: false
  });
  assert.strictEqual(res.triggered, false);
  assert.strictEqual(res.reason, 'SILENT_STANDBY');
});

test('Message calling "קובלסקי" in AUTHORIZED group "KOWALSKY" -> TRIGGERED', () => {
  const res = simulateGatekeeper({
    remoteJid: '120363006@g.us',
    groupSubject: 'KOWALSKY',
    text: 'קובלסקי מה המשימות להיום?',
    isFromMe: false
  });
  assert.strictEqual(res.triggered, true);
  assert.strictEqual(res.reason, 'AUTHORIZED_TRIGGER');
});

test('Igor note to self (Private chat) -> ALWAYS TRIGGERED', () => {
  const res = simulateGatekeeper({
    remoteJid: '972525155598@s.whatsapp.net',
    groupSubject: '',
    text: 'תזכיר לי לשלוח הצעת מחיר ב-14:00',
    isFromMe: true
  });
  assert.strictEqual(res.triggered, true);
  assert.strictEqual(res.reason, 'AUTHORIZED_TRIGGER');
});

console.log('\n================================================================');
console.log(`📊 SUMMARY: Passed ${passedTests}/${totalTests} Tests (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('================================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
