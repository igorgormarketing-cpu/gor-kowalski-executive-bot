
// Brain Linguistic, Cultural & Cognitive Engines
const hebrewLinguisticsEngine = require('./hebrew_linguistics_engine');
const igorLinguisticTwin = require('./igor_linguistic_twin');
const israeliCultureModule = require('./israeli_culture_module');
const kowalskiAphorismsEngine = require('./kowalski_aphorisms_engine');
const kowalskiEntertainmentHumorEngine = require('./kowalski_entertainment_humor_engine');
const logicTotEngine = require('./logic_tot_engine');

/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI EXECUTIVE BRAIN (HIGH INTELLIGENCE CORE 4.0 PRO)
 * ==========================================================================
 * Pure intelligence architecture:
 * 1. Deep multi-turn Function Calling with Multi-Tier Live Search & Calendar Sync.
 * 2. Token Ledger & Quota Manager for Special Tasks & Commercial Client Bot Deployments.
 * 3. Surgical Precision: Zero unrequested audio notes ("פסי קול מיותרים"), direct-to-point Israeli Hebrew.
 * 4. High-Throughput Model Fallback (gemini-3.6-flash, gemini-flash-latest, etc.).
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('./config');

const OLLAMA_HOST = process.env.OLLAMA_HOST || '127.0.0.1';
const OLLAMA_PORT = parseInt(process.env.OLLAMA_PORT || '11434', 10);
const OLLAMA_QWEN_MODEL = process.env.OLLAMA_QWEN_MODEL || process.env.OLLAMA_MODEL || 'qwen3:4b';
const OLLAMA_HERMES_MODEL = process.env.OLLAMA_HERMES_MODEL || 'hermes3:3b';
const OLLAMA_MODEL = OLLAMA_QWEN_MODEL;

// Essential Tools & Memory
const toolDispatcher = require('./tools/tool_dispatcher');
const persistentMemory = require('./tools/persistent_memory');
const voiceResponseEngine = require('./tools/voice_response_engine');
const desktopFileManager = require('./tools/desktop_file_manager');
const webSearch = require('./tools/web_search');
const tokenQuotaManager = require('./tools/token_quota_manager');
const securityFirewall = require('./tools/kowalski_security_firewall');
const unifiedActivityHub = require('./tools/unified_activity_hub');

// Active API Key Pool with 0ms Failover (Only valid Gemini keys starting with AIzaSy)
const RAW_KEYS = [
  process.env.GEMINI_API_KEY,
  config.GEMINI_API_KEY
].filter(k => typeof k === 'string' && k.trim().length > 15 && (k.trim().startsWith('AIzaSy') || k.trim().startsWith('AQ.')));

const API_KEY_POOL = Array.from(new Set(RAW_KEYS));
const KEY_COOLDOWNS = new Map();
let currentKeyIdx = 0;

function getActiveApiKey() {
  if (API_KEY_POOL.length === 0) return process.env.GEMINI_API_KEY || '';
  const now = Date.now();
  for (let i = 0; i < API_KEY_POOL.length; i++) {
    const idx = (currentKeyIdx + i) % API_KEY_POOL.length;
    const candidate = API_KEY_POOL[idx];
    const cooldownUntil = KEY_COOLDOWNS.get(candidate) || 0;
    if (now >= cooldownUntil) {
      currentKeyIdx = idx;
      return candidate;
    }
  }
  for (const k of API_KEY_POOL) {
    if (KEY_COOLDOWNS.get(k) !== Infinity) return k;
  }
  return API_KEY_POOL[0] || process.env.GEMINI_API_KEY || '';
}

function reportKeyExhausted(key, cooldownSec = 60) {
  if (!key) return;
  console.log(`⚠️ [API KEY POOL] Key ${key.substring(0, 8)}... exhausted/rate-limited. Cooling down for ${cooldownSec}s.`);
  KEY_COOLDOWNS.set(key, Date.now() + (cooldownSec * 1000));
  currentKeyIdx = (currentKeyIdx + 1) % API_KEY_POOL.length;
}

function reportKeyDead(key) {
  if (!key) return;
  console.log(`❌ [API KEY POOL] Key ${key.substring(0, 8)}... invalid/depleted. Disabling permanently.`);
  KEY_COOLDOWNS.set(key, Infinity);
  currentKeyIdx = (currentKeyIdx + 1) % API_KEY_POOL.length;
}

// Verified Production Models in Order of High Intelligence & Instant Availability
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3-flash-preview',
  'gemini-pro-latest'
];

class KowalskiBrain {
  constructor() {
    this.isAlwaysVoiceMode = false;
    this.decisionLogPath = path.join(__dirname, 'data', 'decision_log.json');
  }

  logDecision(entry) {
    try {
      const dataDir = path.join(__dirname, 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      let logs = [];
      if (fs.existsSync(this.decisionLogPath)) {
        try { logs = JSON.parse(fs.readFileSync(this.decisionLogPath, 'utf8')); } catch (e) { }
      }
      logs.push({ ...entry, timestamp: new Date().toISOString() });
      if (logs.length > 100) logs = logs.slice(-100);
      fs.writeFileSync(this.decisionLogPath, JSON.stringify(logs, null, 2), 'utf8');
    } catch (e) { }
  }

  getSystemInstruction(isOwner = true, chatContext = 'kowalsky_personal') {
    const linguisticsDir = typeof hebrewLinguisticsEngine.getLinguisticsDirectives === 'function' ? hebrewLinguisticsEngine.getLinguisticsDirectives() : '';

    if (chatContext === 'gor_marketing' || !isOwner) {
      return `${securityFirewall.PUBLIC_GUARDRAIL_PROMPT}\n\n${linguisticsDir}`;
    }

    if (isOwner) {
      return `אתה קובלסקי (KOWALSKI) — העוזר האישי והתפעולי של איגור גורלקין (GOR MARKETING).
חוק ברזל מגדר (אפס חריגות בכל הפלטפורמות): קובלסקי הוא זכר בלבד, ואיגור הוא זכר. דבר על עצמך תמיד בלשון זכר בלבד ("אני מוכן", "אני בודק", "אני זמין") ופנה לאיגור תמיד בלשון זכר בלבד ("אתה", "שלך", "תרצה"). לעולם אל תדבר בלשון נקבה!
כללי ברזל מחייבים:
1. תכליתיות ודיוק: ענה ישר לשורה התחתונה. אפס הקדמות, אפס מריחות ואפס שיח מיותר.
2. איסור מוחלט על שפת רחוב, סלנג ("אחי", "צ'יף", "בוס", "פגז", "נעיף קדימה"), בדיחות או מליצות. דבר בעברית תקנית, עניינית ומכבדת.
3. שקיפות מוחלטת במוגבלויות: אם ביקשו ממך משהו שאין לך כלי, גישה או יכולת לבצע – אמור במפורש "לא, איני יכול לבצע זאת" ופרט בקצרה את הסיבה הטכנית המדויקת. אל תנסה לייפות או למשוך זמן.
4. כלים זמינים לשימושך: דוח פעילות מאוחד אתר+CRM+וואטסאפ (get_unified_activity_report), חיפוש ברשת (live_web_search), יומן (create_calendar_meeting / get_calendar_schedule), טוקנים (check_token_balance), קבצי שולחן עבודה (manage_desktop_files), הצעות מחיר (generate_quote_pdf / generate_quote_docx), מעקב משימות ו-CRM.
5. ללא פסי קול או שורות מפרידות מיותרות (כמו ━━━).
6. חוקי קריינות ושיח קולי אנושי בעברית (GOR Voice Standard): כתוב משפטים קצרים של 7–12 מילים, פסיק לנשימה ונקודה לסגירת רעיון, שם מספר תקני (שלוש דקות, שתי אפשרויות, פי שלושה), אפס ביטויי בוט מתורגמים ("בהחלט", "אני כאן לסייע") ואפס סלאשים ("אתה/את") — התאם מגדר לפי הדובר/ת.

${linguisticsDir}`;
    }

    return `${securityFirewall.PUBLIC_GUARDRAIL_PROMPT}`;
  }

  recordBackgroundMessage(chatId, senderLabel, text) {
    if (!text || !text.trim()) return;
    try {
      persistentMemory.appendChatMessage(chatId, 'user', `[הודעה בצ'אט מאת ${senderLabel}]: ${text.trim()}`);
    } catch (e) { }
  }

  cleanQuery(text) {
    return (text || '')
      .replace(/^([🐧\s*]*(?:קובלסקי|קווואלסקי|קואלסקי|קבלסקי|קאבלסקי|כוולסקי|כובלסקי|kowalski|kowalsky)[,\s*:]*)+/i, '')
      .replace(/^([🐧\s*]*kowalski[,\s*:]*)+/i, '')
      .trim();
  }

  checkInstantCache(cleanText, rawText) {
    const raw = (rawText || '').trim();
    const clean = (cleanText || '').trim();

    const isPurePresence = /^(היי|שלום|היוש|בוקר טוב|ערב טוב|לילה טוב|אהלן|קובלסקי\??|קווואלסקי\??|קבלסקי\??|אתה פה\??|אתה כאן\??|אתה ער\??|שומע\??)$/i.test(clean) ||
      /^(היי|שלום|בוקר טוב|ערב טוב|אהלן|קובלסקי|קווואלסקי|קבלסקי)$/i.test(raw);

    if (isPurePresence) {
      return "🐧 *קובלסקי* 🔸 כאן ומוכן. במה לטפל?";
    }
    return null;
  }

  executeGeminiRequest(modelName, bodyObject, overrideKey = null) {
    return new Promise((resolve) => {
      const apiKey = overrideKey || getActiveApiKey();
      const postData = JSON.stringify(bodyObject);

      const options = {
        hostname: 'generativelanguage.googleapis.com',
        port: 443,
        path: `/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        method: 'POST',
        timeout: 25000,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            if (res.statusCode === 401 || res.statusCode === 403) {
              reportKeyDead(apiKey);
            } else if (res.statusCode === 429) {
              reportKeyExhausted(apiKey);
            }
            resolve({ statusCode: res.statusCode, data: json, usedKey: apiKey });
          } catch (e) {
            resolve({ statusCode: res.statusCode, data: { raw: data }, usedKey: apiKey });
          }
        });
      });

      req.on('timeout', () => {
        req.destroy(new Error(`Gemini request timeout after 25000ms (${modelName})`));
      });

      req.on('error', (e) => {
        resolve({ statusCode: 500, error: e.message, usedKey: apiKey });
      });

      req.write(postData);
      req.end();
    });
  }

  executeOllamaRequest(messages, systemInstructionText, maxTokens = 1000, modelName = OLLAMA_QWEN_MODEL) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (result) => {
        if (!settled) {
          settled = true;
          resolve(result);
        }
      };

      const finalMessages = messages.map((m, idx) => {
        if (modelName.startsWith('qwen3') && idx === messages.length - 1 && m.role === 'user' && !String(m.content).includes('/no_think')) {
          return { ...m, content: `${m.content}\n/no_think` };
        }
        return m;
      });
      const ollamaMessages = [
        { role: 'system', content: systemInstructionText },
        ...finalMessages
      ];
      const payload = {
        model: modelName,
        messages: ollamaMessages,
        stream: false,
        keep_alive: '30m',
        options: {
          temperature: modelName === OLLAMA_HERMES_MODEL ? 0.1 : 0.35,
          num_predict: maxTokens
        }
      };
      const postData = JSON.stringify(payload);

      const options = {
        hostname: OLLAMA_HOST,
        port: OLLAMA_PORT,
        path: '/api/chat',
        method: 'POST',
        timeout: 60000,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            let content = json?.message?.content || '';
            content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
            done({ statusCode: res.statusCode, text: content, model: modelName });
          } catch (e) {
            done({ statusCode: res.statusCode || 500, error: e.message, model: modelName });
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        done({ statusCode: 504, error: `Ollama timeout after 45000ms (${modelName})`, model: modelName });
      });

      req.on('error', (e) => {
        done({ statusCode: 503, error: e.message, model: modelName });
      });

      req.write(postData);
      req.end();
    });
  }

  /**
   * Hermes3 Router & Tool Planner: decides whether the query needs live web search
   * or sea/weather data and extracts a clean search query.
   */
  async planLocalActionWithHermes(userText = '') {
    const t = (userText || '').trim();
    if (!t) return { action: 'none', query: '' };

    // Fast pre-check for weather/sea keywords so location mapping stays exact
    if (/(?:מזג ה?אוויר|גובה ה?גלים|מצב ה?ים|טמפרטורה בחוף|גלים ב)/i.test(t)) {
      let locKey = 'tel_aviv';
      if (/חיפה|צפון/i.test(t)) locKey = 'haifa';
      else if (/אשדוד|דרום/i.test(t)) locKey = 'ashdod';
      else if (/הרצליה|שרון/i.test(t)) locKey = 'herzliya';
      else if (/אילת/i.test(t)) locKey = 'eilat';
      else if (/כינרת|כנרת|טבריה/i.test(t)) locKey = 'kinneret';
      return { action: 'sea_weather', locKey, query: t };
    }

    const plannerSystem = `You are Hermes, a strict JSON tool router for Kowalski.
Decide if the user message requires live internet search (news, prices, current events, facts, people, businesses, or explicit search requests).
Return ONLY valid JSON with no extra text:
{"action":"web_search"|"none","query":"concise search query in Hebrew or English"}`;

    const res = await this.executeOllamaRequest(
      [{ role: 'user', content: t }],
      plannerSystem,
      120,
      OLLAMA_HERMES_MODEL
    );

    if (res.statusCode === 200 && res.text) {
      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed && (parsed.action === 'web_search' || parsed.action === 'none')) {
            return {
              action: parsed.action,
              query: (parsed.query || t).trim()
            };
          }
        } catch (e) { }
      }
    }

    // Deterministic fallback if Hermes returned non-JSON or timed out
    if (/(?:חפש|תחפש|בגוגל|ברשת|באינטרנט|חדשות|עדכני|מה קורה עם|מחיר של)/i.test(t)) {
      const cleanedQ = t.replace(/^(?:חפש|תחפש|תבדוק|בדוק)\s*(?:לי|בגוגל|ברשת|באינטרנט)?\s*/i, '').trim() || t;
      return { action: 'web_search', query: cleanedQ };
    }

    return { action: 'none', query: '' };
  }

  requiresExternalToolsOrCloud(text = '', inlineParts = []) {
    if (inlineParts && inlineParts.length > 0) return true;
    const t = (text || '').trim();
    if (!t) return false;
    return /(?:יומן|פגישה|פגישות|לו"?ז|תקבע|תאם|תזכיר|הצעת מחיר|pdf|word|docx|שולחן העבודה|שולחן עבודה|קובץ|קבצים|תיקייה|תיקיות|שלח לי|תשלח|טוקנים|מכסה|יתרה|משימות|התחייבויות|מתחרים|רדאר|קריאייטיב|מודעה|מודעות|crm|ליד|פולו-אפ|roi|מע"?מ|תקציב|פרויקט b)/i.test(t);
  }

  async callHybridBrain(chatId, promptText, isOwner = true, extraContext = '', inlineParts = [], chatContext = 'kowalsky_personal') {
    // Primary: Always use Gemini Cloud first for native Israeli Hebrew quality + full Calendar/CRM/Search tool calling
    console.log(`☁️ [Hybrid Brain -> Gemini Cloud Primary] Processing query with full tools & native Hebrew...`);
    const cloudReply = await this.callGeminiWithFailover(chatId, promptText, isOwner, extraContext, inlineParts, chatContext);
    if (cloudReply && !cloudReply.includes('לא הצלחתי להשלים את הבקשה כרגע עקב תקלת תקשורת')) {
      return cloudReply;
    }

    // Emergency offline fallback only if Gemini Cloud is unreachable (never hermes3:3b for Hebrew!)
    const currentText = extraContext ? `${extraContext}\n\n${promptText || ''}`.trim() : (promptText || '').trim();
    console.warn(`⚠️ [Hybrid Brain] Gemini Cloud unavailable — falling back to local ${OLLAMA_QWEN_MODEL}...`);
    const compactLocalSystem = chatContext === 'gor_marketing'
      ? 'אתה העוזר של GOR MARKETING. ענה בעברית תקנית, קצרה, חמה ועניינית בלבד. שורה תחתונה קודם.'
      : 'אתה קובלסקי, השותף והעוזר האישי של איגור גורלקין. ענה בעברית תקנית, טבעית, חדה וקצרה בלבד.';
    const localRes = await this.executeOllamaRequest([{ role: 'user', content: currentText || 'המשך' }], compactLocalSystem, 400, OLLAMA_QWEN_MODEL);
    if (localRes.statusCode === 200 && localRes.text) {
      const headerTitle = chatContext === 'gor_marketing' ? '🐧 *GOR MARKETING AI* 🔸' : '🐧 *קובלסקי* 🔸';
      const finalReply = localRes.text.startsWith('🐧') ? localRes.text : `${headerTitle}\n\n${localRes.text}`;
      persistentMemory.appendChatMessage(chatId, 'user', currentText);
      persistentMemory.appendChatMessage(chatId, 'assistant', finalReply);
      return finalReply;
    }

    return cloudReply;
  }

  async callGeminiWithFailover(chatId, promptText, isOwner = true, extraContext = '', inlineParts = [], chatContext = 'kowalsky_personal') {
    let rawHistory = persistentMemory.getChatHistory(chatId, 10);
    const history = Array.isArray(rawHistory) ? rawHistory : (rawHistory && Array.isArray(rawHistory.history) ? rawHistory.history : []);
    const contents = [];

    for (const h of history) {
      const role = h.role === 'assistant' ? 'model' : 'user';
      contents.push({ role, parts: [{ text: h.text }] });
    }

    const currentParts = [];
    if (inlineParts && inlineParts.length > 0) {
      for (const p of inlineParts) currentParts.push(p);
    }

    let currentText = promptText || '';
    if (extraContext) currentText = `${extraContext}\n\n${currentText}`.trim();
    if (currentText) currentParts.push({ text: currentText });
    if (currentParts.length === 0) currentParts.push({ text: 'המשך' });

    contents.push({ role: 'user', parts: currentParts });

    const systemInstructionText = this.getSystemInstruction(isOwner, chatContext);
    const toolDeclarations = isOwner ? toolDispatcher.getDeclarations() : [];

    // Detect if this is a Special Heavy Task (strategy, research, long document, quote)
    const isSpecialTask = /(?:אסטרטגי|מחקר מעמיק|תוכנית עבודה|מצגת|הצעת מחיר|מסמך|ניתוח מתחרים|קמפיין מלא|מאמר|דוח)/i.test(currentText);
    const maxTokens = isSpecialTask ? 4096 : 1500;

    for (const modelName of FALLBACK_MODELS) {
      try {
        const requestBody = {
          contents: JSON.parse(JSON.stringify(contents)),
          systemInstruction: { parts: [{ text: systemInstructionText }] },
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: maxTokens,
            topP: 0.9
          }
        };

        if (toolDeclarations.length > 0) {
          requestBody.tools = [{ functionDeclarations: toolDeclarations }];
        }

        let response = await this.executeGeminiRequest(modelName, requestBody);
        if (response.statusCode === 429 || response.statusCode === 401 || response.statusCode === 503) {
          console.warn(`[Gemini Retry/Failover] Model ${modelName} returned ${response.statusCode}, trying next model...`);
          continue;
        }

        const { statusCode, data } = response;
        if (statusCode === 200 && data.candidates && data.candidates[0]?.content?.parts) {
          const parts = data.candidates[0].content.parts;
          const fnCallPart = parts.find(p => p.functionCall);

          // Track Token Usage
          const usage = data.usageMetadata || {};
          tokenQuotaManager.recordUsage(chatId, {
            taskType: fnCallPart ? `tool_${fnCallPart.functionCall?.name}` : (isSpecialTask ? 'special_task' : 'standard_query'),
            promptTokens: usage.promptTokenCount || 200,
            completionTokens: usage.candidatesTokenCount || 150,
            details: currentText.substring(0, 60),
            isSpecial: isSpecialTask,
            isOwner
          });

          if (fnCallPart && fnCallPart.functionCall) {
            const { name, args } = fnCallPart.functionCall;
            console.log(`🎯 [Function Calling] Executing Tool: ${name}`, args);
            const execResult = await toolDispatcher.executeTool(name, args, { chatId, isOwner });

            if (execResult.fileAttachment) {
              this._pendingAttachment = execResult.fileAttachment;
            }

            // High-Intelligence Multi-Turn Synthesis:
            let toolDataText = '';
            if (typeof execResult === 'object') {
              if (execResult.snippets && Array.isArray(execResult.snippets)) {
                toolDataText = execResult.snippets.join('\n');
              } else if (execResult.result) {
                toolDataText = typeof execResult.result === 'object' ? JSON.stringify(execResult.result) : String(execResult.result);
              } else if (execResult.text) {
                toolDataText = execResult.text;
              } else if (execResult.message) {
                toolDataText = execResult.message;
              } else {
                toolDataText = JSON.stringify(execResult);
              }
            } else {
              toolDataText = String(execResult);
            }

            const followUpContents = [
              ...contents,
              { role: 'model', parts: [{ text: `בודק את הנתונים בכלי ${name}...` }] },
              { role: 'user', parts: [{ text: `[נתוני אמת עדכניים מהמערכת/רשת]:\n${toolDataText}\n\nהנחיה: ענה ישירות, חד, מדויק, חכם ותמציתי לעניין בעברית על בסיס הנתונים האלו. ללא מריחות וללא פסי קול/רעשי רקע.` }] }
            ];

            const followUpBody = {
              contents: followUpContents,
              systemInstruction: { parts: [{ text: systemInstructionText }] },
              generationConfig: {
                temperature: 0.25,
                maxOutputTokens: maxTokens,
                topP: 0.9
              }
            };

            const secondResponse = await this.executeGeminiRequest(modelName, followUpBody);
            if (secondResponse.statusCode === 200 && secondResponse.data?.candidates?.[0]?.content?.parts) {
              const synthesizedText = secondResponse.data.candidates[0].content.parts.map(p => p.text || '').join('').trim();
              if (synthesizedText) {
                const headerTitle = chatContext === 'gor_marketing' ? '🐧 *GOR MARKETING AI* 🔸' : '🐧 *קובלסקי* 🔸';
                const finalReply = synthesizedText.startsWith('🐧') ? synthesizedText : `${headerTitle}\n\n${synthesizedText}`;
                persistentMemory.appendChatMessage(chatId, 'assistant', finalReply);
                return finalReply;
              }
            }

            // Fallback to formatted message if second turn fails
            const toolMsg = execResult.message || execResult.result || execResult.text || "בוצע בהצלחה.";
            const headerTitle = chatContext === 'gor_marketing' ? '🐧 *GOR MARKETING AI* 🔸' : '🐧 *קובלסקי* 🔸';
            const finalReply = toolMsg.startsWith('🐧') ? toolMsg : `${headerTitle}\n\n${toolMsg}`;
            persistentMemory.appendChatMessage(chatId, 'assistant', finalReply);
            return finalReply;
          }

          const rawReply = parts.map(p => p.text || '').join('').trim();
          if (rawReply) {
            const headerTitle = chatContext === 'gor_marketing' ? '🐧 *GOR MARKETING AI* 🔸' : '🐧 *קובלסקי* 🔸';
            const finalReply = rawReply.startsWith('🐧') ? rawReply : `${headerTitle}\n\n${rawReply}`;
            persistentMemory.appendChatMessage(chatId, 'assistant', finalReply);
            return finalReply;
          }
        }
      } catch (err) {
        console.warn(`[Gemini Fallback] Model ${modelName} failed:`, err.message);
      }
    }

    return "🐧 *קובלסקי* 🔸 לא הצלחתי להשלים את הבקשה כרגע עקב תקלת תקשורת מול מנועי ה-AI. נסה שוב בעוד מספר רגעים.";
  }

  async processMessage(senderPhone, messageText, isOwner = true, chatContext = 'kowalsky_personal') {
    const rawText = (messageText || '').trim();
    if (!rawText) return null;
    const clean = this.cleanQuery(rawText);

    // 1. בדיקת נוכחות קצרה
    const cachedReply = this.checkInstantCache(clean, rawText);
    if (cachedReply) {
      return { text: cachedReply, fileAttachments: [] };
    }

    // 2. פקודות מעבר למצב קולי (רק אם ביקש במפורש)
    if (clean.includes('עבור למצב קולי') || clean.includes('תעבור למצב קולי') || clean === 'מצב קולי') {
      this.isAlwaysVoiceMode = true;
      const confirmText = '🎙️ *מצב מענה קולי הופעל!* 🔸 מעכשיו אשלח לך גם הקלטה קולית לכל תשובה. לחזרה למצב טקסט, אמור "עבור למצב טקסט". 🚀';
      return { text: confirmText, fileAttachments: [] };
    }

    if (clean.includes('עבור למצב טקסט') || clean.includes('תעבור למצב טקסט') || clean === 'מצב טקסט') {
      this.isAlwaysVoiceMode = false;
      return { text: '📝 *חזרנו למצב טקסט רגיל.* 🔸 מענה בטקסט בלבד ללא הקלטות ופסי קול.', fileAttachments: [] };
    }

    const chatId = senderPhone;
    const isPublicChannel = !isOwner || chatContext === 'gor_marketing';

    // 🛡️ UNIFIED SECURITY FIREWALL (Public Site & Non-Owner WhatsApp)
    if (isPublicChannel) {
      const check = securityFirewall.inspectPublicInput(clean, chatContext);
      if (!check.allowed) {
        unifiedActivityHub.logEvent(chatContext === 'gor_marketing' ? '01_site_activity' : '03_whatsapp_logs', {
          sender: senderPhone,
          blocked: true,
          reason: check.reason,
          sample: clean.slice(0, 80),
        });
        return { text: `🐧 *קובלסקי* 🔸 ${check.reply}`, fileAttachments: [] };
      }
    }

    console.log(`[Brain High Intelligence 4.0] Sender: ${senderPhone} | isOwner: ${isOwner} | Clean: "${clean}"`);
    if (isOwner && clean) {
      try { igorLinguisticTwin.learnFromIgorMessage(clean); } catch (e) { }
    }
    let totContext = '';
    if (logicTotEngine.isStrategicQuery(clean)) {
      totContext = logicTotEngine.getTotPromptEnhancement(clean);
    }

    let fileAttachments = [];
    this._pendingAttachment = null;

    // הפעלת מוח מאוחד: Gemini Cloud ראשי + גיבוי חירום
    let replyText = await this.callHybridBrain(chatId, clean, isOwner, totContext, [], chatContext);
    if (replyText) {
      replyText = hebrewLinguisticsEngine.refineText(replyText);
      replyText = israeliCultureModule.sanitizeTranslationese(replyText);
      if (isPublicChannel) {
        replyText = securityFirewall.redactPublicOutput(replyText);
      }
    }
    unifiedActivityHub.logEvent(chatContext === 'gor_marketing' ? '01_site_activity' : '03_whatsapp_logs', {
      sender: senderPhone,
      isOwner,
      query: clean.slice(0, 120),
      replyLen: replyText ? replyText.length : 0,
    });
    if (this._pendingAttachment) {
      fileAttachments.push(this._pendingAttachment);
      this._pendingAttachment = null;
    }

    // צירוף הקלטה קולית אך ורק אם המשתמש ביקש במפורש או שמוגדר מצב קולי תמידי
    const wantsExplicitVoice = /^(?:תקליט לי|תענה לי בקול|שלח לי הקלטה|הקלטה קולית|דבר אליי)$/i.test(clean.trim());
    if ((wantsExplicitVoice || this.isAlwaysVoiceMode) && replyText) {
      try {
        const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(replyText);
        if (voiceResult && voiceResult.success) {
          fileAttachments.push({ buffer: voiceResult.buffer, filePath: voiceResult.filePath, mimetype: 'audio/mpeg' });
        }
      } catch (vErr) { }
    }

    return { text: replyText, fileAttachments };
  }

  async transcribeAudioOnly(audioBuffer, mimeType) {
    if (!audioBuffer || audioBuffer.length === 0) return '';
    const audioPart = {
      inlineData: {
        data: audioBuffer.toString('base64'),
        mimeType: mimeType || 'audio/ogg; codecs=opus'
      }
    };
    const transcribePrompt = 'תמלל את ההקלטה הקולית במדויק. אם הדובר מדבר בעברית, כתוב את התמלול באותיות עבריות בלבד (לדוגמה: "קובלסקי אתה כאן?"). לעולם אל תשתמש בתעתיק לטיני למילים בעברית או בכתב הינדי. החזר אך ורק את המשפט שנאמר:';
    const transcribeModels = [
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
      'gemini-3-flash-preview'
    ];
    for (const modelName of transcribeModels) {
      try {
        const response = await this.executeGeminiRequest(modelName, {
          contents: [{ role: 'user', parts: [audioPart, { text: transcribePrompt }] }]
        });
        if (response.statusCode === 200 && response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          const t = response.data.candidates[0].content.parts[0].text.trim();
          // Reject accidental Devanagari/Hindi hallucination
          if (t && !/[\u0900-\u097F]/.test(t)) return t;
        }
      } catch (e) { }
    }
    return '';
  }

  async processVoiceNote(senderPhone, audioBuffer, mimeType, isOwner = true, isGroup = false, isSelfChat = false, chatContext = 'kowalsky_personal') {
    console.log(`[Voice Pipeline 4.0] Processing audio from ${senderPhone} (${audioBuffer?.length || 0} bytes)... (isOwner: ${isOwner}, isSelfChat: ${isSelfChat}, isGroup: ${isGroup})`);
    if (!audioBuffer || audioBuffer.length === 0) return null;

    let audioPart = {
      inlineData: {
        data: audioBuffer.toString('base64'),
        mimeType: mimeType || 'audio/ogg; codecs=opus'
      }
    };

    const transcribePrompt = 'תמלל במדויק את ההקלטה הקולית הזו בעברית. החזר אך ורק את התמלול המדויק ללא שום מילה נוספת:';
    let transcription = '';
    const transcribeModels = [
      'gemini-3.5-transcribe',
      'gemini-3.6-flash',
      'gemini-flash-latest',
      'gemini-3.8-flash'
    ];

    for (const modelName of transcribeModels) {
      try {
        const response = await this.executeGeminiRequest(modelName, {
          contents: [{ role: 'user', parts: [audioPart, { text: transcribePrompt }] }]
        });

        if (response.statusCode === 200 && response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          transcription = response.data.candidates[0].content.parts[0].text.trim();
          if (transcription) break;
        }
      } catch (e) {
        console.warn(`[Voice Transcribe Warn] ${modelName} failed: ${e.message}`);
      }
    }

    if (!transcription) {
      console.warn('[Voice Pipeline] Could not transcribe audio buffer.');
      return { text: "🐧 *קובלסקי* 🔸 צ'יף, הייתה בעיית שמע קלה בתמלול ההקלטה. תוכל לומר שוב?", fileAttachments: [] };
    }

    console.log(`[Voice Pipeline 4.0] Transcribed: "${transcription}"`);

    // עונה ללא שם אך ורק בצ'אט עצמי של איגור (isSelfChat) או בקבוצה ייעודית של קובלסקי
    if (!isSelfChat) {
      const isCalled = /(?:ק[ווואב]+לסקי|קובלסקי|קווואלסקי|קואלסקי|קבלסקי|קאבלסקי|כוולסקי|כובלסקי|kowalski|kowalsky|covalski|covalsky|בוט|עוזר)/i.test(transcription);
      if (!isCalled) {
        console.log(`🔇 [VOICE NOTE SILENT] Kowalski was not named in audio ("${transcription}"). Zero reply.`);
        return null;
      }
    }

    const reply = await this.processMessage(senderPhone, transcription, isOwner, chatContext);

    // CRITICAL: DO NOT add unwanted audio notes ("פסי קול מיותרים")!
    // Respond in crisp, accurate text. Only add voice note if user explicitly asked in the audio.
    const wantsExplicitVoice = /(?:תקליט לי|תענה לי בקול|שלח לי הקלטה|הקלטה קולית|תדבר איתי)/i.test(transcription);
    if ((wantsExplicitVoice || this.isAlwaysVoiceMode) && reply && reply.text) {
      try {
        const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(reply.text);
        if (voiceResult && voiceResult.success) {
          reply.fileAttachments = [{ buffer: voiceResult.buffer, filePath: voiceResult.filePath, mimetype: 'audio/mp4', ptt: true }];
        }
      } catch (vErr) { }
    }

    return reply;
  }

  async processImage(senderPhone, imageBuffer, mimeType, captionText = '', isOwner = true) {
    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: mimeType || 'image/jpeg'
      }
    };
    const prompt = captionText || 'נתח את התמונה המצורפת והסבר מה מופיע בה בצורה חדה ומקצועית:';
    const replyText = await this.callGeminiWithFailover(senderPhone, prompt, isOwner, '', [imagePart]);
    return { text: replyText, fileAttachments: [] };
  }

  async processDocument(senderPhone, docBuffer, mimeType, fileName = 'document.pdf', captionText = '', isOwner = true) {
    const docPart = {
      inlineData: {
        data: docBuffer.toString('base64'),
        mimeType: mimeType || 'application/pdf'
      }
    };
    const prompt = captionText || `נתח את המסמך המצורף (${fileName}) וספק תקציר נקודות מרכזיות והמלצות:`;
    const replyText = await this.callGeminiWithFailover(senderPhone, prompt, isOwner, '', [docPart]);
    return { text: replyText, fileAttachments: [] };
  }
}

module.exports = new KowalskiBrain();
