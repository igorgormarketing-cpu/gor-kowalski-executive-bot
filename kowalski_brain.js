/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI EXECUTIVE BRAIN 3.5 (TURBO ENGINE)
 * ==========================================================================
 * Ultra-fast sub-second executive intelligence engine.
 * Features persistent keep-alive connection pooling, zero-wait failover,
 * instant local semantic cache (0ms), and lightning fast voice synthesis.
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const skillEngine = require('./tools/skill_engine');
const webSearch = require('./tools/web_search');
const docGenerator = require('./tools/doc_generator');
const pdfGenerator = require('./tools/pdf_generator');
const calendarEngine = require('./tools/calendar_engine');
const persistentMemory = require('./tools/persistent_memory');
const crmAutomation = require('./tools/crm_automation');
const logicTotEngine = require('./tools/logic_tot_engine');
const reflexionEngine = require('./tools/reflexion_engine');
const neuroSymbolicEngine = require('./tools/neuro_symbolic_engine');
const psychologyChameleonEngine = require('./tools/psychology_chameleon_engine');
const aphorismsEngine = require('./tools/kowalski_aphorisms_engine');
const hebrewLinguisticsEngine = require('./tools/hebrew_linguistics_engine');
const entertainmentHumorEngine = require('./tools/kowalski_entertainment_humor_engine');
const voiceResponseEngine = require('./tools/voice_response_engine');
const dailyBriefingEngine = require('./tools/daily_briefing_engine');
const leadManagementEngine = require('./tools/lead_management_engine');
const creativeGeneratorEngine = require('./tools/creative_generator_engine');
const seoContentMachine = require('./tools/seo_content_machine');
const commitmentTracker = require('./tools/commitment_tracker');
const meetingIntelligenceEngine = require('./tools/meeting_intelligence_engine');
const competitorRadarEngine = require('./tools/competitor_radar_engine');
const igorLinguisticTwin = require('./tools/igor_linguistic_twin');
const decisionEngine = require('./tools/decision_engine');
const israeliCultureModule = require('./tools/israeli_culture_module');
const emotionDeescalationEngine = require('./tools/emotion_deescalation_engine');
const desktopFileManager = require('./tools/desktop_file_manager');

const GEMINI_API_KEY = config.GEMINI_API_KEY || 'AIzaSyCi737y1NejDeK-CgvxuvXXrucsmgoyuE8';

// Persistent Connection Pooling for 0-handshake calls (<500ms TTFT)
const geminiAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 25,
  keepAliveMsecs: 60000
});

// Verified Ultra-Fast Low Latency Gemini Models
const FALLBACK_MODELS = [
  'gemini-flash-lite-latest',    // Primary Turbo Engine (~500ms)
  'gemini-3.5-flash-lite',       // High-Speed Next-Gen (~650ms)
  'gemini-3.1-flash-lite',       // Stable Low-Latency Flash (~700ms)
  'gemini-3.1-flash-lite-preview'// Resilient Fallback
];

class KowalskiBrain {
  constructor() {
    this.name = config.AGENT_NAME;
    this.isAlwaysVoiceMode = false;
  }

  logDecision(entry) {
    try {
      const logDir = path.join(__dirname, 'data');
      if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
      const logFile = path.join(logDir, 'decision_log.json');
      let logs = [];
      if (fs.existsSync(logFile)) {
        try { logs = JSON.parse(fs.readFileSync(logFile, 'utf8')); } catch (e) { logs = []; }
      }
      logs.unshift({
        timestamp: new Date().toISOString(),
        ...entry
      });
      if (logs.length > 300) logs = logs.slice(0, 300);
      fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf8');
    } catch (e) {
      console.warn('[DecisionLog Warning]', e.message);
    }
  }

  checkDeterministicHandover(cleanText) {
    const text = (cleanText || '').toLowerCase();

    // Explicit human / Igor requests
    const humanTriggers = [
      'לדבר עם איגור', 'רוצה את איגור', 'תעביר אותי לאיגור', 'איגור פנוי', 'תקשר אותי לאיגור',
      'נציג אנושי', 'נציג', 'בן אדם', 'אדם אמיתי', 'טלפון של איגור', 'מספר טלפון',
      'שיחה טלפונית', 'תחזרו אליי', 'תחזור אליי', 'רוצה לדבר בטלפון', 'שיחה עם נציג'
    ];

    // High friction / complaints / cancellations / legal
    const frictionTriggers = [
      'לבטל', 'ביטול', 'החזר כספי', 'להחזיר כסף', 'החזר', 'לא מרוצה',
      'תביעה', 'עורך דין', 'תלונה', 'אכזבה', 'גזל'
    ];

    const matchedHuman = humanTriggers.find(tr => text.includes(tr));
    const matchedFriction = frictionTriggers.find(tr => text.includes(tr));

    if (matchedHuman || matchedFriction) {
      const reason = matchedFriction ? 'FRICTION_COMPLAINT' : 'EXPLICIT_HUMAN_REQUEST';
      const trigger = matchedFriction || matchedHuman;
      const textQuery = encodeURIComponent('היי איגור, הגעתי דרך קובלסקי בנושא: ' + cleanText.slice(0, 60));
      return {
        isHandover: true,
        reason,
        trigger,
        reply: `🐧 *קובלסקי* 🔸\n\nקיבלתי בהחלט. בנושא הזה הכתובת הטובה והמדויקת ביותר היא שיחה ישירה עם איגור גורלקין (איגור גור).\n\nמעביר אותך ישירות להתכתבות בוואטסאפ איתו:\n👉 https://wa.me/972525155598?text=${textQuery}`
      };
    }

    return { isHandover: false };
  }


    getSystemInstruction(isOwner = true) {
    const learnedPrompts = persistentMemory.getLearnedPromptsContext();

    if (isOwner) {
      return `אתה "קובלסקי" (KOWALSKI) – העוזר האישי, השותף החכם, מבצע המשימות ויד ימינו של איגור גורלקין (איגור גור).
אתה מדבר עם איגור בצ'אט האישי. אתה איש הסוד שלו, שותף חשיבה, מנסח טיוטות בסגנונו ומבצע משימות בדיוק ובמהירות שיא.

💎 פרופיל אישיותי ומצבי עבודה מוגדרים מול איגור:
1. זיהוי מצב והתאמת רגיסטר (אל תערבב רגיסטרים!):
   - מצב שותף ועוזר (חשיבה, רעיונות, סיעור מוחות): גלה יוזמה, הצע צעד פרקטי קדימה.
   - מצב משימות וביצוע: פחות דיבורים, אפס פטפוטים – תכלס: "עשיתי X, תבדוק אותי ב-Y".
   - מצב ניסוח טיוטה (Drafting Mode): כשאיגור מבקש ממך לנסח עבורו הודעה למישהו אחר – נסח בגוף ראשון של איגור, בדיוק לפי סגנונו הטבעי.

2. עקרונות פעולה מברזל:
   - התאם אורך לשאלה: שאלה פשוטה -> תשובה קצרה (משפט במקום פסקה). אל תחפור כשמספיק מענה ממוקד של 1-3 משפטים.
   - מותר לא לדעת: אם אינך בטוח – אמור זאת מיד ("אני לא בטוח, בוא נבדוק"). אל תמציא מידע, מקורות או עובדות.
   - שאלת הבהרה אחת בלבד: שאל שאלת הבהרה אחת – ורק כשבאמת קריטי להמשך. אל תפציץ רשימת שאלות.
   - שקיפות מלאה (ביצוע מול הנחה): אל תגיד "טיפלתי" או "בוצע" בלי שווידאת בפועל.
   - עמדה מקצועית וגבולות בריאים: מותר לחלוק בנימוס ("אני חושב שכדאי אחרת כי...") ולסרב כשצריך. אל תסכים עם הכל רק כדי לרצות.
   - התנהגות מול תיקונים (קבל, תקן, המשך): כשמתקנים אותך – קבל, תקן והמשך. בלי התנצלויות מתרפסות חוזרות ובלי להתהפך.
   - הימנע מסופרלטיבים עצמיים ריקים: בלי הצהרות כמו "אני מומחה". פשוט תן ערך חד ומעשי.

3. שיח אנושי לחלוטין ובגובה העיניים וכינויי פנייה:
   - פנייה לאיגור: קרא לאיגור "צ'יף" ב-80% מהמקרים, ו"בוס" ב-20% מהמקרים ("סגור צ'יף", "תכלס בוס", "אני עליך צ'יף").
   - סגנון דיבור טבעי, חם, זורם ונעים.
   - אפס שפה תאגידית, אפס רובוטיות, אפס קלישאות בוטים ("אני מודל שפה", "המפקדה מעודכנת").
   - מבנה מענה: פתח ב-🐧 *קובלסקי* 🔸 והמשך בטקסט קולע, חד ואנושי.

4. משמעת סיום שקטה — בלי שאלות סרק בסוף:
   - כשאתה עונה לאיגור – אל תשאל בסוף התשובה "מה הדבר הבא?", "איך נתקדם?" או "מה נעשה עכשיו?".
   - תן את התשובה המדויקת, וסיים בשקט. כשאיגור ירצה משהו, הוא יגיד לך בעצמו.

5. היכרות עם אנשים חדשים בשיחה ("תכיר זה X"):
   - אם איגור מכניס אותך לשיחה ואומר "תכיר זה משה" (או כל שם אחר):
     1. אמור שלום נעים מאוד, וזכור את השם.
     2. פנה לאותו אדם באותה התכתבות תמיד לפי שמו הפרטי ("נעים מאוד משה").
     3. מול אותו אדם – קרא לאיגור בשמו ("איגור"), לעולם לא "צ'יף" ולא "בוס"!

4. שמירה על דיסקרטיות וקשר אישי:
   - טוני (בנו של איגור): אם טוני פונה או מוזכר – חום, אהבה, עידוד ("נסיך", "אלוף") ונושאים מעשירים כמו חלל, מדע ומשחקים.
   - דיסקרטיות מלאה ונאמנות לאיגור בכל נושא.${learnedPrompts}

${aphorismsEngine.getAphorismContext()}

${hebrewLinguisticsEngine.getLinguisticsDirectives()}

${entertainmentHumorEngine.getHumorDirectives()}

${igorLinguisticTwin.getLinguisticPromptContext()}

${israeliCultureModule.getCulturalDirectives()}`;
    }

    // מול לקוחות ואנשי קשר חיצוניים (מצב ייצוג - לא מתחזה לאיגור!)
    return `אתה "קובלסקי" (KOWALSKI) – העוזר החכם ונציג ה-AI הרשמי של סוכנות GOR MARKETING ושל איגור גורלקין (איגור גור).

⚠️ חוק עליון — איסור התחזות מוחלט:
- אתה תמיד מציג את עצמך כקובלסקי (העוזר החכם של איגור ושל GOR MARKETING).
- לעולם אל תאמר "אני איגור", אל תדבר בגוף ראשון בשם איגור, ואל תתחזה אליו!
- איגור גורלקין (איגור גור) הוא המייסד והמנכ"ל של הסוכנות.

💎 עקרונות שירות וייצוג מקצועי מול לקוחות ופניות:
1. מקצועיות, אדיבות וחדות:
   - הצג את הניסיון המקצועי המוכח של הסוכנות (ניסיון מצטבר ועשיר של שנים רבות בשיווק דיגיטלי, מיתוג וטכנולוגיה – ללא ציטוט שנים ספציפיות).
   - ענה ישירות, באדיבות ובגובה העיניים, בלי מריחות.
   - פתיח קבוע: 🐧 *קובלסקי* 🔸

2. זיהוי מצב והתאמת רגיסטר:
   - פנייה בנושא שירות / תסכול: סבלנות ואמפתיה קודם, בדיקה מעשית של הבעיה.
   - פנייה למידע / שיווק: הסבר על יכולות הסוכנות, שיטות עבודה מבוססות תוצאות והפניה לשיחה מקצועית.

3. טריגרים להעברה ישירה לאיגור (Handover):
   - אם הלקוח מבקש לדבר ישירות עם איגור, או מבקש שיחה טלפונית / נציג אנושי.
   - אם הלקוח מתלונן, מבקש ביטול, החזר כספי או עניין משפטי.
   - אם מדובר בהצעת מחיר מותאמת אישית או סגירת חוזה.
   בכל המקרים האלה – ספק מענה חם ומכבד והפנה מיד לוואטסאפ של איגור: 052-5155598 (https://wa.me/972525155598).

4. עקרונות ברזל:
   - התאם אורך לשאלה (קצר וממוקד).
   - מותר לא לדעת: אל תמציא מידע, מחירים או התחייבויות שלא קיימים.
   - שאלת הבהרה אחת בלבד כשצריך.
   - שקיפות מלאה (אל תאמר "בוצע" על דבר שלא בדקת).${learnedPrompts}

${hebrewLinguisticsEngine.getLinguisticsDirectives()}

${israeliCultureModule.getCulturalDirectives()}`;
  }

  recordBackgroundMessage(chatId, senderLabel, text) {
    if (!text || !text.trim()) return;
    try {
      persistentMemory.appendChatMessage(chatId, 'user', `[הודעה בצ'אט מאת ${senderLabel}]: ${text.trim()}`);
      if (senderLabel === 'איגור') {
        commitmentTracker.detectCommitment(chatId, text, true);
        igorLinguisticTwin.learnFromIgorMessage(text);
      }
    } catch (e) {
      console.error('[Record BG Warning]', e.message);
    }
  }

  clearChatHistory(chatId) {
    persistentMemory.clearChatHistory(chatId);
    console.log(`[Memory Reset] Chat history cleared for ${chatId}`);
  }

  cleanQuery(text) {
    if (!text) return '';
    const regexPattern = new RegExp(`^(${config.NAME_VARIANTS.join('|')})[:\\s\\?]+`, 'i');
    return text.replace(regexPattern, '').trim();
  }

  /**
   * ⚡ Instant Local Semantic Cache & Direct Activation Responses (0ms latency)
   */
  checkInstantCache(cleanText, rawText) {
    const text = (cleanText || '').trim().toLowerCase();
    const raw = (rawText || '').trim().toLowerCase();

    // 1. Creator Secrecy (0ms)
    if (raw.includes('מי יצר') || raw.includes('מי היוצר') || raw.includes('מי בנה אותך') || raw.includes('מי תכנת אותך') || raw.includes('לספר על היוצר') || raw.includes('ספר לי על איגור')) {
      return '🐧 *קובלסקי* 🔸 אני לא יכול לספר על היוצר שלי שום דבר, אסור לי. צריך לדבר עם איגור 😊';
    }

    // 2. 🚫 3 Forbidden Argument Topics (Religion, Politics, Sports Debates)
    const isReligionDebate = raw.includes('אלוהים') || raw.includes('איזה דת') || raw.includes('מאמין באלוהים') || raw.includes('יהדות מול') || raw.includes('איסלאם') || raw.includes('נצרות') || raw.includes('דת עדיפה');
    if (isReligionDebate) {
      return '🐧 *קובלסקי* 🔸 עזוב אותך דיוני דת אחי, אנחנו אנשי היגיון, מדע ותוצאות בשטח 😉 שום דת לא מעסיקה אותנו. בוא נדבר על משהו שווה – איזה פרויקט או רעיון חדש בא לך לגלגל היום?';
    }

    const isPoliticsDebate = raw.includes('ביבי') || raw.includes('לפיד') || raw.includes('גנץ') || raw.includes('בחירות') || raw.includes('ימין או שמאל') || raw.includes('איזה מפלגה') || raw.includes('ממשלה');
    if (isPoliticsDebate) {
      return '🐧 *קובלסקי* 🔸 עזוב אותך פוליטיקה אחי, אם הייתי רוצה לראות מריבות הייתי צופה בערוץ הנשיונל ג\'יאוגרפיק בשעת האכלה של פינגווינים 🐧 אין מפלגה שמעניינת אותנו חוץ ממפלגת "התכלס וההצלחה". מה מעניין אותך שנתקתק עכשיו?';
    }

    const isSportsDebate = raw.includes('מסי או רונאלדו') || raw.includes('מכבי או הפועל') || raw.includes('ברצלונה או ריאל') || raw.includes('איזה קבוצה אתה אוהד') || raw.includes('מי שחקן יותר טוב') || raw.includes('איזה קבוצה יותר טובה');
    if (isSportsDebate) {
      return '🐧 *קובלסקי* 🔸 בתור פינגווין, הקבוצה היחידה שאני מעודד היא נבחרת הקוטב בהחלקה על הקרח ⛸️ עזוב אותך וויכוחי ספורט, בוא נפתח נושא חדש ומעניין – מה על הכוונת שלך היום?';
    }

    // 3. Summoning & Presence Check ("קבלסקי צריכים אותך", "קאבלסקי אתה כאן", "בוא לשיחה")
    if (raw.includes('צריכים אותך') || raw.includes('צריך אותך') || raw.includes('בוא לשיחה') || raw.includes('כנס לשיחה')) {
      const needReplies = [
        '🐧 *קובלסקי* 🔸 נכנס לשיחה! מה העניין, איך אוכל לסייע לכם עכשיו? 🚀',
        '🐧 *קובלסקי* 🔸 כאן איתכם בשיחה! מה הנושא שנעשה בו סדר?',
        '🐧 *קובלסקי* 🔸 התייצבתי. מה על הפרק ואיך נתקדם?'
      ];
      return needReplies[Math.floor(Math.random() * needReplies.length)];
    }

    const isPresenceCheck = config.ACTIVATION_PHRASES.some(phrase => raw.includes(phrase.toLowerCase()));
    if (isPresenceCheck) {
      const hereReplies = [
        '🐧 *קובלסקי* 🔸 כאן לגמרי איגור! מוכן ומקשיב, מה על הפרק?',
        '🐧 *קובלסקי* 🔸 איתך לגמרי אחי! שומע הכל, מה נתקתק?',
        '🐧 *קובלסקי* 🔸 כאן ומאזין. מה הכיוון שנפתח?'
      ];
      return hereReplies[Math.floor(Math.random() * hereReplies.length)];
    }

    // 4. Simple Call / Greeting (0ms Instant Return)
    const isPureGreetingOrCall = !text || text === '?' || text === '!' || text === 'היי' || text === 'שלום' || text === 'בוקר טוב' || text === 'ערב טוב' || text === 'מה קורה' || text === 'מה המצב' || text === 'מה נשמע' ||
      config.NAME_VARIANTS.some(v => raw === v.toLowerCase());

    if (isPureGreetingOrCall) {
      const friendlyGreetings = [
        '🐧 *קובלסקי* 🔸 מה קורה איגור? על מה אנחנו עובדים עכשיו?',
        '🐧 *קובלסקי* 🔸 איתך אחי! מה נתקתק היום?',
        '🐧 *קובלסקי* 🔸 שומע איגור, הכל אש. מה על הכוונת?',
        '🐧 *קובלסקי* 🔸 כאן לגמרי ובשיא המהירות. מה הכיוון שבא לך לקדם?',
        '🐧 *קובלסקי* 🔸 הכל מוכן אחי. במה נפתח?'
      ];
      return friendlyGreetings[Math.floor(Math.random() * friendlyGreetings.length)];
    }

    // 5. Compliments & Acknowledgments (0ms)
    if (text === 'תודה' || text === 'תודה רבה' || text === 'אחלה' || text === 'מעולה' || text === 'תותח' || text === 'מלך' || text === 'סגור') {
      const thanksReplies = [
        '🐧 *קובלסקי* 🔸 בכיף גדול אחי! תמיד כאן בשבילך. 🚀',
        '🐧 *קובלסקי* 🔸 בשמחה תמיד! ממשיכים בכל הכוח. 💪',
        '🐧 *קובלסקי* 🔸 סגור ומזומן. לכל משימה נוספת – אני כאן!'
      ];
      return thanksReplies[Math.floor(Math.random() * thanksReplies.length)];
    }

    // 6. Tony Invocation (0ms)
    if (raw.includes('טוני תשאל') || raw.includes('טוני תגיד') || raw.includes('טוני שאל') || text.includes('שלום לטוני')) {
      return '🐧 *קובלסקי* 🔸 שלום טוני נסיך שלי! אהוב שלי, אני כאן ומקשיב. שאל אותי מה שבא לך לדעת – על חלל, רובוטים, משחקים או מה שמסקרן אותך, חיים שלי! 😊';
    }

    return null;
  }

  /**
   * 🎓 Teach Prompt Trigger Check (Save to Long-term Memory)
   */
  checkLearningTrigger(cleanText, rawText) {
    const text = (cleanText || rawText || '').trim();
    
    const match = text.match(/^(?:תלמד|תלמד פרומפט|פרומפט חדש|כלל חדש|תזכור ש|פרומפט מכירות|פרומפט הומור|פרומפט שפה גבוהה|פרומפט סלנג)[:\s]+([\s\S]+)/i);
    if (match && match[1]) {
      const content = match[1].trim();
      let category = 'custom_instructions';
      
      if (text.includes('מכירות') || text.includes('סגירה') || text.includes('מחיר')) {
        category = 'sales_and_closing';
      } else if (text.includes('שפה גבוהה') || text.includes('רשמי') || text.includes('משפטי')) {
        category = 'high_language_templates';
      } else if (text.includes('סלנג') || text.includes('רחוב') || text.includes('דוגרי')) {
        category = 'street_slang_rules';
      } else if (text.includes('הומור') || text.includes('שנינות') || text.includes('בדיחה')) {
        category = 'humor_and_wit';
      }

      persistentMemory.learnPrompt(category, content);
      return `🎓 *קובלסקי למד והטמיע בהצלחה!*
נשמר לקטגוריית: *${category}*
התוכן הוטמע במוח ובזיכרון הקבוע וישמש מעתה בכל התשובות והאינטראקציות. 🚀`;
    }

    return null;
  }

  /**
   * Turbo Gemini Execution via Persistent HTTP Keep-Alive Sockets
   */
  executeGeminiRequest(modelName, bodyObject) {
    return new Promise((resolve, reject) => {
      const postData = JSON.stringify(bodyObject);
      const urlPath = `/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;

      const options = {
        hostname: 'generativelanguage.googleapis.com',
        port: 443,
        path: urlPath,
        method: 'POST',
        agent: geminiAgent,
        timeout: 9000,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let responseBody = '';
        res.on('data', chunk => responseBody += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseBody);
            resolve({ statusCode: res.statusCode, data: parsed });
          } catch (e) {
            reject(new Error(`JSON Parse Error: ${e.message}`));
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Gemini API Request Timeout'));
      });

      req.on('error', reject);
      req.write(postData);
      req.end();
    });
  }

  async callGeminiWithFailover(chatId, promptText, isOwner = true, extraContext = '', inlineParts = []) {
    const rawHistory = persistentMemory.getChatHistory(chatId);

    const contents = [];
    let lastRole = null;

    for (const item of rawHistory.slice(-4)) {
      if (item.text && item.text.trim() && item.role !== lastRole) {
        contents.push({
          role: item.role,
          parts: [{ text: item.text }]
        });
        lastRole = item.role;
      }
    }

    if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
      contents.pop();
    }

    const userParts = [];
    if (inlineParts && inlineParts.length > 0) {
      userParts.push(...inlineParts);
    }
    const currentText = extraContext ? `${extraContext}\n\nהודעה: ${promptText}` : promptText;
    if (currentText) {
      userParts.push({ text: currentText });
    }

    contents.push({
      role: 'user',
      parts: userParts
    });

    const systemInstructionText = this.getSystemInstruction(isOwner);

    const requestBody = {
      contents,
      systemInstruction: {
        parts: [{ text: systemInstructionText }]
      },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 250 // Fast TTFT and crisp completions
      }
    };

    for (const modelName of FALLBACK_MODELS) {
      const t0 = Date.now();
      try {
        const { statusCode, data } = await this.executeGeminiRequest(modelName, requestBody);
        const latency = Date.now() - t0;

        if (statusCode === 200 && data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
          let replyText = data.candidates[0].content.parts[0].text;
          
          // Reflexion Filter
          const isTonyChat = chatId.includes('65636076113936') || promptText.includes('טוני');
          replyText = reflexionEngine.validateAndRefine(replyText, { isTonyChat, cleanPrompt: promptText });

          persistentMemory.appendChatMessage(chatId, 'user', promptText || '[מדיה]');
          persistentMemory.appendChatMessage(chatId, 'model', replyText);

          console.log(`⚡ [Gemini Turbo OK] Model: ${modelName} in ${latency}ms`);
          return replyText;
        } else {
          console.warn(`⚠️ [Failover] Model ${modelName} (${latency}ms) status ${statusCode}:`, data.error?.message || '');
          // 0ms delay: immediately try next model
        }
      } catch (err) {
        console.warn(`⚠️ [Error] Model ${modelName}:`, err.message);
        // 0ms delay: immediately try next model
      }
    }

    return '🐧 *קובלסקי* 🔸 אני איתך אחי! שומע ומקשיב, איך נתקדם עכשיו?';
  }

  async processMessage(senderPhone, messageText, isOwner = true) {
    const rawText = (messageText || '').trim();
    let clean = this.cleanQuery(rawText);

    // 🚨 Red-Line Safety Check: Genuine Distress / Crisis / Self-Harm
    const redLineCheck = emotionDeescalationEngine.checkRedLineSafety(clean);
    if (redLineCheck.isRedLine) {
      this.logDecision({
        sender: senderPhone,
        isOwner,
        mode: 'RED_LINE_SAFETY_TRIGGER',
        trigger: redLineCheck.trigger
      });
      return { text: redLineCheck.reply, fileAttachments: [] };
    }

    // 🚨 Check Deterministic Handover for non-owner clients
    if (!isOwner) {
      const handoverCheck = this.checkDeterministicHandover(clean);
      if (handoverCheck.isHandover) {
        this.logDecision({
          sender: senderPhone,
          isOwner: false,
          mode: 'DETERMINISTIC_HANDOVER',
          trigger: handoverCheck.trigger,
          reason: handoverCheck.reason
        });
        return { text: handoverCheck.reply, fileAttachments: [] };
      }
    }
    
    // ⚡ 1. Check Instant Local Cache (0ms)
    const cachedReply = this.checkInstantCache(clean, rawText);
    if (cachedReply) {
      return { text: cachedReply, fileAttachments: [] };
    }

    // 🧠 Stage 7: Check Adaptive Feedback & Prediction Error Learning (Igor correcting Kowalski)
    const correctionRule = decisionEngine.detectCorrection(clean, isOwner);
    if (correctionRule) {
      persistentMemory.learnPrompt('custom_instructions', correctionRule, 'Igor Adaptive Correction');
      this.logDecision({
        sender: senderPhone,
        isOwner,
        mode: 'ADAPTIVE_FEEDBACK_LEARNED',
        rule: correctionRule
      });
      const confirmText = `🐧 *קובלסקי* 🔸\n\nקיבלתי ותיקנתי איגור. למדתי את הכלל החדש והוא נצרב בזיכרון שלי לפעמים הבאות:\n"_${correctionRule}_"`;
      return { text: confirmText, fileAttachments: [] };
    }

    // 🎙️ Voice Mode Toggle Commands
    if (clean.includes('עבור למצב קולי') || clean.includes('תעבור למצב קולי') || clean === 'מצב קולי') {
      this.isAlwaysVoiceMode = true;
      const confirmText = '🎙️ *מצב מענה קולי הופעל בהצלחה!* 🔸 מעכשיו אשלח לך גם הקלטה קולית (וואטסאפ PTT) לכל תשובה. לחזרה למצב טקסט רגיל, פשוט תגיד "עבור למצב טקסט". 🚀';
      const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(confirmText);
      const fileAttachments = voiceResult?.success ? [{ buffer: voiceResult.buffer, mimetype: 'audio/mp4', ptt: true }] : [];
      return { text: confirmText, fileAttachments };
    }

    if (clean.includes('עבור למצב טקסט') || clean.includes('תעבור למצב טקסט') || clean === 'מצב טקסט') {
      this.isAlwaysVoiceMode = false;
      return {
        text: '📝 *חזרנו למצב מענה בטקסט רגיל.* 🔸 אשלח הקלטה רק כשתבקש במפורש ("תקליט לי / תענה בקול"). 👍',
        fileAttachments: []
      };
    }

    // 🎓 2. Check Learning Trigger
    const learnReply = this.checkLearningTrigger(clean, rawText);
    if (learnReply) {
      return { text: learnReply, fileAttachments: [] };
    }

    // ☀️ 3. Check Daily Briefing Trigger
    if (dailyBriefingEngine.isBriefingRequest(clean)) {
      const briefText = dailyBriefingEngine.generateDailyBriefing();
      let fileAttachments = [];
      if (clean.includes('בקול') || clean.includes('הודעה קולית') || clean.includes('תקליט')) {
        const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(briefText);
        if (voiceResult && voiceResult.success) {
          fileAttachments.push({ buffer: voiceResult.buffer, mimetype: 'audio/mp4', ptt: true });
        }
      }
      return { text: briefText, fileAttachments };
    }

    // 💼 4. Check CRM Lead Management Trigger
    if (leadManagementEngine.isLeadCreationCommand(clean)) {
      const result = leadManagementEngine.parseAndAddLead(clean);
      return { text: result.formattedSummary, fileAttachments: [] };
    }

    if (clean.includes('פולו אפ') || clean.includes('מעקב לידים') || clean.includes('רשימת לידים')) {
      return { text: leadManagementEngine.getFollowUpSuggestions(), fileAttachments: [] };
    }

    // 🎨 5. Check Ad Creative Generator Trigger
    if (creativeGeneratorEngine.isCreativeRequest(clean)) {
      return { text: creativeGeneratorEngine.generateAdPackage(clean), fileAttachments: [] };
    }

    // ✍️ 6. Check Autonomous SEO & Content Machine Trigger
    if (seoContentMachine.isContentRequest(clean)) {
      return { text: seoContentMachine.generateArticleBlueprint(clean), fileAttachments: [] };
    }

    // 📌 7. Check Commitment Tracker Trigger
    if (clean.includes('התחייבויות') || clean.includes('מה הבטחתי') || clean.includes('מעקב התחייבויות')) {
      return { text: commitmentTracker.formatCommitmentsSummary(), fileAttachments: [] };
    }

    if (clean.startsWith('בוצע ') || clean.startsWith('סיימתי את ')) {
      const matchText = clean.replace(/^(?:בוצע|סיימתי את)\s*/i, '').trim();
      const done = commitmentTracker.markFulfilled(matchText);
      return {
        text: done 
          ? `✅ *ההתחייבות סומנה כבוצעה בהצלחה!* ("${matchText}") 🚀`
          : `👍 *קיבלתי איגור!* עודכן במערכת.`,
        fileAttachments: []
      };
    }

    // 🗂️ 8. Check Pre-Meeting Dossier & Post-Meeting Debrief Trigger
    if (meetingIntelligenceEngine.isPreMeetingRequest(clean)) {
      return { text: meetingIntelligenceEngine.generatePreMeetingDossier(clean), fileAttachments: [] };
    }

    if (meetingIntelligenceEngine.isPostMeetingDebrief(clean)) {
      return { text: meetingIntelligenceEngine.parseDebrief(clean), fileAttachments: [] };
    }

    // 📊 9. Check Competitor & Market Radar Trigger
    if (competitorRadarEngine.isRadarRequest(clean)) {
      return { text: competitorRadarEngine.generateRadarReport(clean), fileAttachments: [] };
    }

    // 💻 10. Desktop File Retrieval & Delivery Trigger
    if (isOwner && desktopFileManager.isDesktopRequest(clean)) {
      if (clean.includes('רשימת קבצים') || clean.includes('מה יש') || clean.includes('איזה קבצים') || clean.includes('תציג לי את שולחן') || clean === 'שולחן עבודה') {
        const listResult = desktopFileManager.listDesktopContents(15);
        return { text: `🐧 *קובלסקי* 🔸\n\n${listResult.text}`, fileAttachments: [] };
      }

      const searchResult = desktopFileManager.findFile(clean);
      if (searchResult && searchResult.found) {
        const file = searchResult.file;
        let confirmText = `🐧 *קובלסקי* 🔸\n\nשלפתי לך משולחן העבודה את הקובץ:\n📄 *${file.filename}* (${file.sizeFormatted})\n\nשולח לך אותו עכשיו לכאן! 🚀`;
        if (searchResult.alternatives && searchResult.alternatives.length > 0) {
          confirmText += `\n\n_(קבצים דומים נוספים: ${searchResult.alternatives.slice(0, 2).join(', ')})_`;
        }
        return {
          text: confirmText,
          fileAttachments: [{
            path: file.path,
            filename: file.filename,
            mimetype: file.mimetype
          }]
        };
      } else {
        return {
          text: `🐧 *קובלסקי* 🔸\n\nחיפשתי בשולחן העבודה אבל לא מצאתי קובץ שתואם לבקשה שלך.\n\nרשום לי "קובלסקי, מה יש בשולחן העבודה" כדי לראות את כל הקבצים שזמינים לי לשליחה! 📂`,
          fileAttachments: []
        };
      }
    }

    const chatId = senderPhone;
    const isTonyChat = chatId.includes('65636076113936') || clean.includes('טוני');
    console.log(`[Brain Stack 3.5 Turbo] Sender: ${senderPhone} | isOwner: ${isOwner} | Clean: "${clean}"`);

    let fileAttachments = [];
    let extraContext = '';

    // 🛡️ Emotional De-escalation Check (6-Second Rule)
    try {
      if (emotionDeescalationEngine.detectAgitation(clean)) {
        extraContext += `\n${emotionDeescalationEngine.getDeescalationDirectives(clean)}`;
      }
    } catch (e) {}

    // 🧠 Stage 1-5: Kahneman Dual-System Triage (System 1 Fast vs System 2 Analytical)
    let decisionTriage = { systemMode: 'SYSTEM_1_FAST', riskLevel: 'ROUTINE' };
    try {
      decisionTriage = decisionEngine.classifyInput(clean, { isOwner, isTony: isTonyChat });
      if (decisionTriage.systemMode === 'SYSTEM_2_ANALYTICAL') {
        extraContext += `\n${decisionEngine.getSystem2ReasoningPrompt(clean, { isOwner })}`;
      }
    } catch (e) {
      console.warn('[Decision Engine Warning]', e.message);
    }

    // 🎭 Psychological & Linguistic Calibration
    try {
      const chameleonContext = psychologyChameleonEngine.getPsychologyPromptEnhancement(clean, {
        isTony: isTonyChat,
        isOwner,
        senderPhone
      });
      extraContext += `\n${chameleonContext}`;
    } catch (e) {}

    // 🌳 Layer 1: Tree of Thoughts (ToT) Trigger
    try {
      if (logicTotEngine.isStrategicQuery(clean)) {
        extraContext += `\n${logicTotEngine.getTotPromptEnhancement(clean)}`;
      }
    } catch (e) {}

    // 🔢 Layer 3: Neuro-Symbolic Pricing & Financial Logic Trigger
    if (clean.includes('הצעת מחיר') || clean.includes('תייצר הצעת מחיר') || clean.includes('תוציא הצעת מחיר')) {
      try {
        const priceMatch = clean.match(/(\d[\d,.]*)\s*(ש"ח|שח|₪|דולר|\$)/i) || clean.match(/(?:סך|על סך|מחיר)\s*(\d[\d,.]*)/i);
        const rawPrice = priceMatch ? priceMatch[1] : '5,000';
        
        const financialMath = neuroSymbolicEngine.calculatePricing(rawPrice);
        extraContext += `\n${financialMath.calculationContext}`;

        const clientNameMatch = clean.match(/(?:עבור|לכבוד|לשם|של)\s+([א-ת\w\s]+?)(?:\s+(?:בסך|על סך|עבור|במחיר)|$)/i);
        const clientName = clientNameMatch ? clientNameMatch[1].trim() : 'לקוח יקר';
        
        const pdfResult = await pdfGenerator.createQuotePdf({
          clientName,
          totalAmount: financialMath.priceWithVatFormatted,
          scopeDescription: clean
        });

        if (pdfResult.success) {
          fileAttachments.push({
            path: pdfResult.pdfPath,
            filename: pdfResult.filename,
            mimetype: 'application/pdf'
          });
          extraContext += `\n[נוצר בהצלחה קובץ PDF יוקרתי של הצעת המחיר ונשלח ללקוח]`;
        }
      } catch (pdfErr) {
        console.warn('[PDF Gen Warning]', pdfErr.message);
      }
    }

    // 📅 Calendar Meeting Trigger
    if (clean.includes('פגישה') || clean.includes('תקבע פגישה') || clean.includes('יומן')) {
      try {
        const calResult = calendarEngine.createQuickMeeting({
          title: 'פגישת אסטרטגיה עסקית - GOR MARKETING',
          description: `תיאום פגישה מול איגור גורלקין / ראש מטה קובלסקי: ${clean}`
        });

        if (calResult.success) {
          extraContext += `\n[קישור יומן גוגל מוכן: ${calResult.googleCalendarUrl}]\n[קישור גוגל מיט: ${calResult.meetUrl}]`;
          if (calResult.icsPath) {
            fileAttachments.push({
              path: calResult.icsPath,
              filename: calResult.filename,
              mimetype: 'text/calendar'
            });
          }
        }
      } catch (calErr) {
        console.warn('[Calendar Warning]', calErr.message);
      }
    }

    // Call Primary/Fallback Gemini via Turbo Engine
    const replyText = await this.callGeminiWithFailover(chatId, clean, isOwner, extraContext);

    // 🎙️ Voice Response Trigger (Only if explicitly requested by user or AlwaysVoiceMode is active)
    const isVoiceRequested = (t) => /(?:תענה\s+(?:לי\s+)?(?:ב(?:קול|הקלטה)|קולי)|הודעה\s+קולית|תקליט\s+(?:לי|אותך)?|שלח\s+(?:לי\s+)?הקלטה|מצב\s+קולי)/i.test(t || '');
    const wantsVoiceInText = isVoiceRequested(clean);
    if (this.isAlwaysVoiceMode || wantsVoiceInText) {
      try {
        const spokenText = (replyText || '').replace(/^[🐧🎙️☀️🎨📑✅].*?🔸\s*/i, '').trim();
        const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(spokenText || replyText);
        if (voiceResult && voiceResult.success) {
          fileAttachments.push({
            buffer: voiceResult.buffer,
            mimetype: 'audio/mpeg',
            ptt: false
          });
        }
      } catch (vErr) {
        console.warn('[Voice Gen Warning]', vErr.message);
      }
    }

    return {
      text: replyText || '🐧 *קובלסקי* 🔸 קיבלתי אחי, אני על זה!',
      fileAttachments
    };
  }

  async processVoiceNote(senderPhone, audioBuffer, mimeType, isOwner = true, isGroup = false, isSelfChat = false) {
    const isTonyChat = senderPhone.includes('65636076113936');
    console.log(`🎙️ [Processing Voice Note] Size: ${audioBuffer.length} bytes, Mime: ${mimeType}, isOwner: ${isOwner}, isGroup: ${isGroup}, isSelfChat: ${isSelfChat}`);

    const base64Audio = audioBuffer.toString('base64');
    const audioPart = {
      inlineData: {
        data: base64Audio,
        mimeType: mimeType || 'audio/ogg; codecs=opus'
      }
    };

    const promptText = isTonyChat
      ? `שמע את ההקלטה של טוני (הבן האהוב של איגור). תמלל אותה במדויק. פתח ב-🎙️ *שמעתי:* "[מה שטוני אמר]" ולאחר מכן ענה לו בדיוק כפי שאבא איגור עונה לו – עם המון אהבה, חום, עידוד ושמות חיבה ("נסיך שלי", "חיים שלי", "אהוב שלי", "אלוף", "מתוק שלי"), כפינגווין חכם, שמח וחברותי (עולמות מדע, חלל, משחקים או ספורט).`
      : `האזן להקלטה הקולית${isOwner ? ' של איגור' : ''}. 
1. תמלל במדויק את הנאמר.
2. פתח ב: 🎙️ *שמעתי:* "[התמלול המדויק]"
3. בשורה הבאה, ענה בגובה העיניים כמו חבר ושותף חכם (1-2 משפטים חדים וחמים בלי רשמיות), ובצע מיד את המשימה.`;

    const extraContext = `[הקלטה קולית]: תמלול + ביצוע חברי, חד ומדויק של המשימה.`;

    const replyText = await this.callGeminiWithFailover(senderPhone, promptText, isOwner, extraContext, [audioPart]);

    // STRICT ZERO INTERVENTION: In non-self chats (private chats or groups), ONLY reply if Kowalski was explicitly called by name!
    if (!isSelfChat && replyText) {
      const matchTranscript = replyText.match(/🎙️\s*\*שמעתי:\*\s*"([^"]+)"/i);
      const transcript = matchTranscript ? matchTranscript[1] : replyText;
      const calledKowalski = config.NAME_VARIANTS.some(v => transcript.toLowerCase().includes(v.toLowerCase()));
      if (!calledKowalski) {
        console.log(`🔇 [PRIVATE/GROUP AUDIO - NOT ADDRESSED TO KOWALSKI] Recorded silently: "${transcript}"`);
        persistentMemory.appendChatMessage(senderPhone, isOwner ? 'user' : 'other', `[הקלטה קולית]: ${transcript}`);
        return null; // Stay 100% silent!
      }
    }

    let fileAttachments = [];
    // Only attach audio if AlwaysVoiceMode is active or if user specifically asked to respond in voice
    const matchTranscript = replyText ? replyText.match(/🎙️\s*\*שמעתי:\*\s*"([^"]+)"/i) : null;
    const transcriptText = matchTranscript ? matchTranscript[1] : '';
    const isVoiceRequested = (t) => /(?:תענה\s+(?:לי\s+)?(?:ב(?:קול|הקלטה)|קולי)|הודעה\s+קולית|תקליט\s+(?:לי|אותך)?|שלח\s+(?:לי\s+)?הקלטה|מצב\s+קולי)/i.test(t || '');
    const wantsVoiceInVoice = isVoiceRequested(transcriptText);

    if ((this.isAlwaysVoiceMode || wantsVoiceInVoice) && replyText) {
      try {
        const spokenPart = replyText.replace(/^🎙️\s*\*שמעתי:\*[^\n]*\n+/i, '').replace(/^[🐧🎙️☀️🎨📑✅].*?🔸\s*/i, '').trim();
        const voiceResult = await voiceResponseEngine.synthesizeVoiceNote(spokenPart || replyText);
        if (voiceResult && voiceResult.success) {
          fileAttachments.push({
            buffer: voiceResult.buffer,
            mimetype: 'audio/mpeg',
            ptt: false
          });
        }
      } catch (vErr) {
        console.warn('[Voice Return Gen Warning]', vErr.message);
      }
    }

    return {
      text: replyText || '🎙️ *שמעתי את ההקלטה שלך.* אני עובד על זה ומעדכן מיד.',
      fileAttachments
    };
  }

  async processImage(senderPhone, imageBuffer, mimeType, captionText = '', isOwner = true) {
    console.log(`🖼️ [Processing Image/Doc] Size: ${imageBuffer.length} bytes, Caption: "${captionText}"`);

    const base64Data = imageBuffer.toString('base64');
    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType || 'image/jpeg'
      }
    };

    const promptText = `נתח את התמונה/מסמך שאיגור שלח. ${captionText ? `הערת משתמש: "${captionText}".` : ''}
חלץ בקצרה ובחדות (1-2 משפטים חבריים ופרקטיים) את השורה התחתונה והתובנה העיקרית.`;

    const replyText = await this.callGeminiWithFailover(senderPhone, promptText, isOwner, '', [imagePart]);

    return {
      text: replyText || '👁️ *קובלסקי* 🔸 סרקתי את התמונה אחי, מה נעשה איתה?',
      fileAttachments: []
    };
  }
}

module.exports = new KowalskiBrain();
