const qrcode = require('qrcode');
const { exec } = require('child_process');
/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI EXECUTIVE WHATSAPP ASSISTANT (SURGICAL MASTER ENGINE 3.2)
 * ==========================================================================
 * STRICT OPERATING RULES (ZERO EXCEPTION):
 * 1. ZERO INTERVENTION: Kowalski NEVER replies unless explicitly summoned by name ("קובלסקי", "קאבלסקי", "קבלסקי").
 * 2. EXCEPTION: Inbound leads arriving via website links / ad campaigns (gormarketing.com, Google/Meta Ads).
 * 3. HUMAN TAKEOVER: The instant Igor messages a lead from his phone, Kowalski enters 100% silent standby.
 * 4. TAG FILTER: If someone tags another person (@someone) without Kowalski -> 100% silence.
 * 5. SINGLE-TURN EXECUTION: Delivers concise, sharp answer and immediately exits turn.
 */

// 🛡️ Global Exception & Rejection Handlers (Prevent crash on Baileys Signal WS 1006)
process.on('uncaughtException', (err) => {
  console.warn('⚠️ [Resilience Shield] Uncaught Exception:', err?.message || err);
});
process.on('unhandledRejection', (reason) => {
  console.warn('⚠️ [Resilience Shield] Unhandled Rejection:', reason?.stack || reason?.message || reason);
});

const { 
  default: makeWASocket, 
  useMultiFileAuthState, 
  DisconnectReason,
  downloadMediaMessage,
  fetchLatestBaileysVersion,
  delay
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const kowalski = require('./kowalski_brain');
const mediaHandler = require('./tools/media_handler');
const persistentMemory = require('./tools/persistent_memory');
const proactiveTracker = require('./tools/proactive_tracker');
const twinWatcher = require('./tools/twin_project_b_watcher');
const commitmentTracker = require('./tools/commitment_tracker');

// Start Website Chatbot API & Lead Webhook Server (Zero-Penalty Gateway)
try {
  require('./server');
} catch (e) {
  console.log('[Server Launch Note]', e.message);
}

// Bounded state stores to prevent memory leaks
const botSentMessageIds = new Set();
const messageStore = new Map();
const MAX_STORED_MSGS = 500;
const MAX_TRACKED_IDS = 1000;

const mutedChats = new Set();
const humanTakeoverChats = new Set();
const inboundLeadChats = new Set();
const activeChatLocks = new Set();
const groupSubjectCache = new Map();

async function getGroupSubject(sock, jid) {
  if (!jid || !jid.endsWith('@g.us')) return '';
  if (groupSubjectCache.has(jid)) return groupSubjectCache.get(jid);
  try {
    const meta = await sock.groupMetadata(jid);
    const subject = meta?.subject || '';
    groupSubjectCache.set(jid, subject);
    return subject;
  } catch (e) {
    return '';
  }
}

function isWhitelistedGroup(subject, jid) {
  const s = (subject || '').toLowerCase();
  const patterns = config.ALLOWED_GROUP_PATTERNS || ['kowalski', 'קובלסקי'];
  const matchesPattern = patterns.some(p => s.includes(p.toLowerCase()));
  const isKnownJid = jid === '120363422864506323@g.us';
  return matchesPattern || isKnownJid;
}

async function isAuthorizedGroup(sock, jid) {
  if (!jid || !jid.endsWith('@g.us')) return false;
  const subject = await getGroupSubject(sock, jid);
  return isWhitelistedGroup(subject, jid);
}

async function safeSendMessage(sock, jid, content, quoted) {
  try {
    const options = quoted ? { quoted } : {};
    return await sock.sendMessage(jid, content, options);
  } catch (err) {
    console.error(`⚠️ [safeSendMessage Warning for ${jid}]:`, err.message);
    try {
      return await sock.sendMessage(jid, content);
    } catch (retryErr) {
      console.error(`❌ [safeSendMessage Retry Failed]:`, retryErr.message);
      return null;
    }
  }
}

function trackSentMessageId(id) {
  if (!id) return;
  if (botSentMessageIds.size > MAX_TRACKED_IDS) {
    const firstItem = botSentMessageIds.values().next().value;
    botSentMessageIds.delete(firstItem);
  }
  botSentMessageIds.add(id);
}

function extractMessageText(message) {
  if (!message) return '';
  let m = message;
  if (m.ephemeralMessage) m = m.ephemeralMessage.message;
  if (m.viewOnceMessage) m = m.viewOnceMessage.message;
  if (m.viewOnceMessageV2) m = m.viewOnceMessageV2.message;
  if (m.documentWithCaptionMessage) m = m.documentWithCaptionMessage.message;

  return m?.conversation ||
         m?.extendedTextMessage?.text ||
         m?.imageMessage?.caption ||
         m?.documentMessage?.caption ||
         m?.videoMessage?.caption ||
         '';
}

// =========================================================================
// 🔒 DYNAMIC ACTIVATION & SLEEP ENGINE (קובלסקי תתעורר / קובלסקי לך לישון)
// =========================================================================
const activatedChatsFile = path.join(__dirname, 'data', 'activated_chats.json');
let activatedChats = new Set();

function loadActivatedChats() {
  try {
    if (fs.existsSync(activatedChatsFile)) {
      const data = JSON.parse(fs.readFileSync(activatedChatsFile, 'utf8'));
      activatedChats = new Set(Array.isArray(data) ? data : []);
    }
  } catch (e) {
    activatedChats = new Set();
  }
}

function saveActivatedChats() {
  try {
    const dataDir = path.dirname(activatedChatsFile);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(activatedChatsFile, JSON.stringify(Array.from(activatedChats), null, 2), 'utf8');
  } catch (e) {}
}

loadActivatedChats();

function isWakeCommand(text) {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  return /קוב[ל ]?סקי\s+(?:תתעורר|תתאורר|קום|התעורר|wake\s*up)/i.test(t) ||
         /(?:תתעורר|תתאורר|קום|wake\s*up)\s+קוב[ל ]?סקי/i.test(t) ||
         /^(?:תתעורר|תתאורר|קום)$/i.test(t);
}

function isSleepCommand(text) {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  return /קוב[ל ]?סקי\s+(?:לך\s*לישון|לישון|שקט|תנוח|נוח|עצור|כבה\s+את\s+עצמך|תכבה\s+את\s+עצמך|sleep|go\s*to\s*sleep)/i.test(t) ||
         /(?:לך\s*לישון|לישון|שקט|תנוח|עצור)\s+קוב[ל ]?סקי/i.test(t) ||
         /^(?:לך\s*לישון|לישון|שקט|תנוח)$/i.test(t);
}

function isKowalskiMentioned(text) {
  if (!text) return false;
  const lower = text.trim().toLowerCase();

  const hasName = config.NAME_VARIANTS.some(variant => lower.includes(variant.toLowerCase()));
  if (!hasName) return false;

  const isPassiveMention = /(?:(?:על|לגבי|בנוגע\s+ל|דיברתי\s+עם|שוחחתי\s+עם|שאלתי\s+את|אמרתי\s+ל|סיפרתי\s+על|שלחתי\s+ל|זה\s+של|הפרויקט\s+של|הקוד\s+של|הבוט\s+של)\s+(?:קובלסקי|קאבלסקי|קבלסקי|כווולסקי)|(?:קובלסקי|קאבלסקי|קבלסקי|כווולסקי)\s+(?:אמר|עשה|בדק|כתב|טען|הסביר|שלח|רץ))/i.test(lower);
  if (isPassiveMention) {
    console.log(`🔇 [3RD-PERSON PASSIVE MENTION] Kowalski mentioned in passing (${text}). Remaining silent.`);
    return false;
  }

  return true;
}

function isInboundLeadMessage(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  
  return lower.includes('הגעתי מסוכן gor') ||
         lower.includes('הגעתי מהאתר') ||
         lower.includes('הגעתי מקובלסקי') ||
         lower.includes('פניתי דרך בוט האתר') ||
         lower.includes('היי איגור, הגעתי') ||
         lower.includes('פנייה מאתר gor') ||
         lower.includes('הגעתי מהפרסום') ||
         lower.includes('הגעתי מהפייסבוק') ||
         lower.includes('הגעתי מגוגל') ||
         lower.includes('הגעתי מאינסטגרם') ||
         lower.includes('הגעתי מטיקטוק') ||
         lower.includes('שלום, נשמח לקבל פרטים') ||
         lower.includes('נשמח לפרטים על שירותי');
}

function isDismissCommand(text) {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  
  if (['צא', 'שקט', 'שתוק', 'שחרר', 'משוחרר', 'תתנתק', 'התנתק', 'מיוט', 'כבה', 'כבה את עצמך', 'תכבה את עצמך', 'dismiss', 'отбой', 'свободен', 'стоп'].includes(t)) {
    return true;
  }
  
  return /(?:כבה\s+(?:את\s+)?עצמך|תכבה\s+(?:את\s+)?עצמך|צא\s+מהשיחה|תתנתק\s+מהשיחה|אל\s+תגיב|אל\s+תתערב|אל\s+תענה|תפסיק\s+להגיב|תפסיק\s+להתערב|שקט\s+קובלסקי|שתוק\s+קובלסקי|שחרר\s+קובלסקי|משוחרר\s+קובלסקי|תודה\s+קובלסקי|תודה\s+קבלסקי|תודה\s+כווולסקי)/i.test(t);
}

function isReactivateCommand(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return lower.includes('חזור') || 
         lower.includes('תעזור לנו') || 
         lower.includes('אתה שוב איתנו') || 
         lower.includes('חזור לשיחה') || 
         lower.includes('вернись');
}

function isResetCommand(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return lower.includes('אפס זיכרון') || 
         lower.includes('אפס שיחה') || 
         lower.includes('סשן חדש') || 
         lower.includes('נקה היסטוריה') || 
         lower.includes('נקה זיכרון');
}

let activeSocket = null;
let isReconnecting = false;
let outboxProcessorStarted = false;
let cronJobsStarted = false;

function initOutboxProcessor(sock) {
  if (outboxProcessorStarted) return;
  outboxProcessorStarted = true;

  const outboxDir = path.join(__dirname, 'temp');
  if (!fs.existsSync(outboxDir)) fs.mkdirSync(outboxDir, { recursive: true });
  const outboxFile = path.join(outboxDir, 'outbox.json');

  setInterval(async () => {
    try {
      if (fs.existsSync(outboxFile)) {
        const data = fs.readFileSync(outboxFile, 'utf8');
        if (data && data.trim()) {
          const items = JSON.parse(data);
          fs.unlinkSync(outboxFile);
          for (const item of items) {
            if (item.to && item.text && activeSocket) {
              const sent = await activeSocket.sendMessage(item.to, { text: item.text });
              if (sent?.key?.id) trackSentMessageId(sent.key.id);
              if (item.to) inboundLeadChats.add(item.to);
              console.log(`📨 [Outbox Sent & Tracked as Lead] To: ${item.to}`);
            }
          }
        }
      }
    } catch (e) {
      console.error('[Outbox Processor Error]', e.message);
    }
  }, 1500);
}

function initCronJobs(sock) {
  if (cronJobsStarted) return;
  cronJobsStarted = true;

  // Morning Briefing Cron (Directly to Igor's self-chat only)
  cron.schedule(config.MORNING_BRIEF_CRON, async () => {
    try {
      if (!activeSocket) return;
      console.log('[Cron] Sending Morning Briefing to Igor...');
      const brief = proactiveTracker.generateMorningBriefing();
      const ownerJid = config.FOUNDER_PHONE + '@s.whatsapp.net';
      const sent = await activeSocket.sendMessage(ownerJid, { text: brief });
      if (sent?.key?.id) trackSentMessageId(sent.key.id);
    } catch (e) {
      console.error('[Cron Error]', e);
    }
  });

  // Commitment Tracker Cron (Directly to Igor's self-chat only)
  cron.schedule('*/30 9-21 * * *', async () => {
    try {
      if (!activeSocket) return;
      const pending = commitmentTracker.getPendingCommitments().filter(c => !c.notified);
      if (pending.length > 0) {
        const ownerJid = config.FOUNDER_PHONE + '@s.whatsapp.net';
        const msg = `📌 *תזכורת התחייבויות קובלסקי:* ישנן ${pending.length} התחייבויות פתוחות שנרשמו בשיחות. רשום "מעקב התחייבויות" לצפייה וטיפול. 🚀`;
        const sent = await activeSocket.sendMessage(ownerJid, { text: msg });
        if (sent?.key?.id) trackSentMessageId(sent.key.id);
        pending.forEach(p => p.notified = true);
        commitmentTracker.saveData();
      }
    } catch (e) {
      console.error('[Commitment Cron Error]', e.message);
    }
  });
}

const desktopHtmlPath = path.join('C:\\Users\\igorg\\Desktop', 'kowalski_qr.html');
const oneDriveHtmlPath = path.join('C:\\Users\\igorg\\OneDrive\\Рабочий стол', 'kowalski_qr.html');

async function writeQrHtml(qr) {
  try {
    const qrDataUrl = await qrcode.toDataURL(qr, { width: 320, margin: 2 });
    const qrPngPath = path.join(__dirname, 'kowalski_qr.png');
    await qrcode.toFile(qrPngPath, qr, { width: 400, margin: 2 });

    const qrHtml = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="refresh" content="4">
    <title>חיבור קובלסקי לוואטסאפ | GOR MARKETING</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0b132b; color: #fff; text-align: center; padding: 40px 20px; }
        .card { max-width: 520px; margin: 0 auto; background: #1c2541; padding: 35px; border-radius: 16px; border: 2px solid #3b82f6; box-shadow: 0 10px 30px rgba(0,0,0,0.6); }
        h1 { color: #38bdf8; font-size: 26px; margin-bottom: 8px; }
        p { color: #94a3b8; font-size: 15px; line-height: 1.5; margin-bottom: 20px; }
        .qr-box { background: #ffffff; padding: 16px; border-radius: 12px; display: inline-block; margin-bottom: 22px; box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
        .steps { text-align: right; background: rgba(0,0,0,0.25); padding: 18px; border-radius: 10px; font-size: 14px; color: #cbd5e1; }
        .steps ol { padding-right: 20px; margin: 0; }
        .steps li { margin-bottom: 8px; }
        .badge { background: #d97706; color: #fff; font-weight: bold; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; margin-bottom: 15px; }
    </style>
</head>
<body>
    <div class="card">
        <div style="font-size: 40px; margin-bottom: 6px;">🐧</div>
        <div class="badge">GOR MARKETING AI ASSISTANT</div>
        <h1>חיבור קובלסקי לוואטסאפ</h1>
        <p>סרוק את הברקוד הבא מהסמארטפון כדי להפעיל את קובלסקי מיידית:</p>
        
        <div class="qr-box">
            <img src="${qrDataUrl}" alt="WhatsApp QR Code" width="300" height="300">
        </div>

        <div class="steps">
            <strong>הוראות סריקה ב-3 שניות:</strong>
            <ol>
                <li>פתח את אפליקציית <strong>WhatsApp</strong> בטלפון שלך.</li>
                <li>היכנס ל-<strong>הגדרות (Settings)</strong> > <strong>מכשירים מקושרים (Linked Devices)</strong>.</li>
                <li>לחץ על <strong>קשר מכשיר (Link a Device)</strong> וסרוק את הברקוד שלמעלה.</li>
            </ol>
        </div>
    </div>
</body>
</html>`;
    fs.writeFileSync(desktopHtmlPath, qrHtml, 'utf8');
    try { fs.writeFileSync(oneDriveHtmlPath, qrHtml, 'utf8'); } catch(e){}
    exec(`start "" "${desktopHtmlPath}"`);
  } catch (e) {
    console.error('[writeQrHtml Error]', e.message);
  }
}

function writeSuccessHtml(userId) {
  try {
    const successHtml = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>קובלסקי מחובר בהצלחה!</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0b132b; color: #fff; text-align: center; padding: 60px 20px; }
        .card { max-width: 500px; margin: 0 auto; background: #1c2541; padding: 40px; border-radius: 16px; border: 2px solid #22c55e; }
        h1 { color: #22c55e; font-size: 26px; }
        p { color: #cbd5e1; font-size: 16px; }
    </style>
</head>
<body>
    <div class="card">
        <div style="font-size: 48px; margin-bottom: 10px;">✅</div>
        <h1>קובלסקי מחובר ופעיל בוואטסאפ!</h1>
        <p>החיבור הושלם בהצלחה. קובלסקי זמין ומגיב לכל הודעה בצ'אט האישי או בקבוצות מורשות.</p>
    </div>
</body>
</html>`;
    fs.writeFileSync(desktopHtmlPath, successHtml, 'utf8');
    try { fs.writeFileSync(oneDriveHtmlPath, successHtml, 'utf8'); } catch(e){}
  } catch (e) {}
}

async function startKowalski() {
  console.log('====================================================');
  console.log('🐧 מפעיל את קובלסקי 3.2 (SURGICAL ZERO-INTERVENTION ENGINE)');
  console.log('====================================================');

  const { state, saveCreds } = await useMultiFileAuthState(config.PATHS.AUTH_DIR);

  let waVersion = [2, 3000, 1058448691];
  try {
    const vInfo = await fetchLatestBaileysVersion();
    if (vInfo?.isLatest && Array.isArray(vInfo?.version)) {
      waVersion = vInfo.version;
    }
    console.log(`📡 [WA Version] Using WhatsApp Web protocol: ${JSON.stringify(waVersion)} (isLatest: ${vInfo?.isLatest})`);
  } catch (vErr) {
    console.warn('⚠️ [WA Version] Failed to fetch latest version, using fallback:', JSON.stringify(waVersion));
  }

  const sock = makeWASocket({
    version: waVersion,
    auth: state,
    logger: pino({ level: 'warn' }),
    printQRInTerminal: false,
    browser: ['Windows', 'Chrome', '124.0.0.0'],
    syncFullHistory: false,
    generateHighQualityLinkPreview: true,
    getMessage: async (key) => {
      if (key && key.id && messageStore.has(key.id)) {
        return messageStore.get(key.id);
      }
      return { conversation: '' };
    }
  });

  activeSocket = sock;
  initOutboxProcessor(sock);
  initCronJobs(sock);

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('⚡ [QR RECEIVED] Generating browser QR popup window...');
      writeQrHtml(qr);
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const isLoggedOut = statusCode === DisconnectReason.loggedOut;
      console.log(`Connection closed (code: ${statusCode ?? 'unknown'}), loggedOut: ${isLoggedOut}`);

      if (isLoggedOut) {
        try {
          const authDir = config.PATHS.AUTH_DIR;
          if (fs.existsSync(authDir)) {
            const backupDir = `${authDir}_loggedout_${Date.now()}`;
            fs.renameSync(authDir, backupDir);
            console.log(`🔄 [AUTH RESET] Moved logged-out session to ${path.basename(backupDir)}. Generating fresh QR...`);
          }
        } catch (authErr) {
          console.error('⚠️ [AUTH RESET ERROR]', authErr.message);
        }
      }

      if (!isReconnecting) {
        isReconnecting = true;
        try {
          sock.ev.removeAllListeners();
          sock.ws?.close();
        } catch (e) {}
        setTimeout(() => {
          isReconnecting = false;
          startKowalski();
        }, 3000);
      }
    } else if (connection === 'open') {
      isReconnecting = false;
      console.log('\n====================================================');
      console.log('✅ קובלסקי 3.2 מחובר בהצלחה לוואטסאפ (משמעת ברזל פעילה)!');
      console.log(`👤 User ID: ${sock.user?.id || 'Connected'}`);
      console.log('====================================================\n');
      writeSuccessHtml(sock.user?.id);
      
      try {
        twinWatcher.init(sock);
      } catch (err) {
        console.error('[TWIN Watcher Launch Warning]', err.message);
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    console.log(`🔔 [UPSERT EVENT] type=${type} count=${messages?.length || 0}`);
    if (!messages || !messages.length) return;

    for (const msg of messages) {
      if (msg.key?.id && msg.message) {
        if (messageStore.size > MAX_STORED_MSGS) {
          const firstKey = messageStore.keys().next().value;
          messageStore.delete(firstKey);
        }
        messageStore.set(msg.key.id, msg.message);
      }
      const remoteJid = msg.key?.remoteJid;
      if (!msg.message) {
        console.log(`⚠️ [EMPTY/UNDECRYPTED MSG] Chat: ${remoteJid} | ID: ${msg.key?.id} | FromMe: ${msg.key?.fromMe}`);
        continue;
      }
      if (!remoteJid || remoteJid.includes('@newsletter') || remoteJid.includes('@broadcast') || remoteJid.includes('@status')) {
        continue;
      }

      // Ignore messages sent by this bot instance
      if (botSentMessageIds.has(msg.key.id)) continue;

      const isGroup = remoteJid.endsWith('@g.us');
      const participant = msg.key.participant || '';
      const senderPhone = (participant || remoteJid).split('@')[0].split(':')[0];
      const myNumber = config.FOUNDER_PHONE || '972525155598';
      const myLidNumber = '194403171840212';

      // Identify Self-Chat (איגור עם עצמו):
      const myJid = sock.user ? sock.user.id.split(':')[0] + '@s.whatsapp.net' : `${myNumber}@s.whatsapp.net`;
      const myLid = sock.user?.lid ? sock.user.lid.split(':')[0] + '@lid' : `${myLidNumber}@lid`;
      const isSelfChat = !isGroup && (
        remoteJid === myJid ||
        remoteJid === myLid ||
        remoteJid.includes(myNumber) ||
        remoteJid.includes(myLidNumber)
      );

      // Flag if message was sent by Igor (fromMe or phone/LID matching Igor)
      const isSentByIgor = isSelfChat || 
                           (msg.key.fromMe === true) ||
                           participant.includes(myNumber) ||
                           participant.includes(myLidNumber) ||
                           senderPhone === myNumber ||
                           senderPhone === myLidNumber;

      // Check group authorization
      let isKowalskiGroup = false;
      if (isGroup) {
        isKowalskiGroup = await isAuthorizedGroup(sock, remoteJid);
      }

      // Extract text or audio
      const isAudio = Boolean(msg.message?.audioMessage);
      let text = extractMessageText(msg.message);

      // 🎤 חוק קול וטקסט כאחד: תמלול שקוף של הודעות קוליות
      if (isAudio) {
        try {
          const buffer = await downloadMediaMessage(msg, 'buffer', {}, { logger: pino({ level: 'silent' }) });
          if (buffer) {
            const transcribed = await kowalski.transcribeAudioOnly(buffer, msg.message.audioMessage.mimetype);
            if (transcribed) {
              text = transcribed;
              console.log(`🎙️ [Voice Transcribed]: "${text}" (From ${senderPhone})`);
            }
          }
        } catch (audioErr) {
          console.warn('[Audio Transcribe Error]', audioErr.message);
        }
      }

      if (!text) continue;

      // Loop prevention
      if (text.startsWith('🐧 *קובלסקי*') || text.startsWith('🤖 *קובלסקי*') || text.startsWith('🫡 *')) {
        continue;
      }

      console.log(`📥 [MSG RECEIVED] Chat: ${remoteJid} | FromMe: ${msg.key.fromMe} | Igor: ${isSentByIgor} | Text: "${text}"`);

      // Determine proper recipient JID:
      // For Igor's self-chat ("הודעה לעצמי"), always route to Igor's phone JID (myJid) so replies appear reliably on all devices.
      const isLid = remoteJid.endsWith('@lid');
      let replyJid = isSelfChat ? myJid : remoteJid;

      // Quoting safety: WhatsApp rejects stanzas where the quoted message's remoteJid doesn't match the destination replyJid.
      const canQuote = (replyJid === remoteJid && !isLid);
      const quoteOption = canQuote ? msg : undefined;

      // -------------------------------------------------------------
      // 🚀 פקודת הפעלה: "קובלסקי תתעורר" (פועל בקול ובטקסט)
      // נבדקת בעדיפות עליונה לפני כל מסנן יציאה!
      // -------------------------------------------------------------
      if (isWakeCommand(text)) {
        if (isSentByIgor) {
          activatedChats.add(remoteJid);
          saveActivatedChats();
          console.log(`🟢 [WAKE UP] Kowalski awakened by Igor in chat: ${remoteJid}`);
          const wakeReply = await safeSendMessage(sock, replyJid, { text: '🫡 *קובלסקי התעורר! אני כאן בשיחה לצידך, איגור. פקודותיך?*' }, quoteOption);
          if (wakeReply?.key?.id) trackSentMessageId(wakeReply.key.id);
        }
        continue;
      }

      // -------------------------------------------------------------
      // 💤 פקודת כיבוי: "קובלסקי לך לישון" (פועל בקול ובטקסט)
      // -------------------------------------------------------------
      if (isSleepCommand(text)) {
        if (isSentByIgor || activatedChats.has(remoteJid)) {
          activatedChats.delete(remoteJid);
          saveActivatedChats();
          console.log(`🔴 [SLEEP] Kowalski dismissed to sleep in chat: ${remoteJid}`);
          const sleepReply = await safeSendMessage(sock, replyJid, { text: '🫡 *קובלסקי נכנס למצב שינה בשיחה זו. כדי להעיר אותי שוב, אמור "קובלסקי תתעורר".*' }, quoteOption);
          if (sleepReply?.key?.id) trackSentMessageId(sleepReply.key.id);
        }
        continue;
      }

      // -------------------------------------------------------------
      // 🔒 הגנה על הודעות יוצאות:
      // אם איגור מתכתב עם מישהו אחר והשיחה אינה מופעלת - אפס יירוט!
      // -------------------------------------------------------------
      if (msg.key?.fromMe && !isSelfChat && !activatedChats.has(remoteJid)) {
        continue;
      }

      // -------------------------------------------------------------
      // 🛡️ חוק ברירת מחדל הרמטי: בדיקת הרשאת שיחה
      // קובלסקי רשאי לענות אך ורק אם:
      // 1. שיחה עצמית של איגור עם עצמו (isSelfChat).
      // 2. קבוצה ייעודית ששמה מכיל "קובלסקי" (isKowalskiGroup).
      // 3. שיחה שאיגור העיר בה מפורשות את הבוט (activatedChats.has(remoteJid)).
      // בכל שיחה אחרת -> התעלמות מוחלטת (100% SILENT)!
      // -------------------------------------------------------------
      const isChatAuthorized = isSelfChat || (isGroup && isKowalskiGroup) || activatedChats.has(remoteJid);
      if (!isChatAuthorized) {
        continue;
      }

      // בקבוצות או בשיחות חיצוניות שהופעלו - עונה רק כשקוראים לו בשמו
      const isMentioned = isKowalskiMentioned(text);
      if (!isSelfChat && !isMentioned) {
        continue;
      }

      console.log('📨 [AUTHORIZED INTERACTION] Chat: ' + remoteJid + ' | Text: "' + text + '"');

      if (activeChatLocks.has(remoteJid)) continue;
      activeChatLocks.add(remoteJid);

      try {
        try { await sock.sendPresenceUpdate('composing', replyJid); } catch (e) {}
        const response = await kowalski.processMessage(remoteJid, text, isSentByIgor);
        try { await sock.sendPresenceUpdate('paused', replyJid); } catch (e) {}

        if (response && response.text) {
          console.log('🤖 [REPLYING]: "' + response.text.substring(0, 60).replace(/\n/g, ' ') + '..."');
          console.log(`🤖 [DISPATCHING TO] ${replyJid}`);
          const sent = await safeSendMessage(sock, replyJid, { text: response.text }, quoteOption);
          if (sent?.key?.id) trackSentMessageId(sent.key.id);
        }

        if (response && response.fileAttachments && response.fileAttachments.length > 0) {
          for (const att of response.fileAttachments) {
            try {
              if (att.path && fs.existsSync(att.path)) {
                console.log(`📎 [Sending Attachment Document]: ${att.path}`);
                await sock.sendMessage(replyJid, {
                  document: fs.readFileSync(att.path),
                  fileName: att.filename || path.basename(att.path),
                  mimetype: att.mimetype || 'application/pdf'
                });
              } else if (att.buffer) {
                console.log('🎵 [Sending Attachment Audio/Buffer]');
                await sock.sendMessage(replyJid, {
                  audio: att.buffer,
                  mimetype: att.mimetype || 'audio/mp4',
                  ptt: att.ptt !== undefined ? att.ptt : true
                });
              }
            } catch (attErr) {
              console.error('[Attachment Send Error]', attErr.message);
            }
          }
        }
      } catch (err) {
        console.error('[Kowalski Bot Error]', err.message);
      } finally {
        activeChatLocks.delete(remoteJid);
      }
    }
  });
}

startKowalski();
