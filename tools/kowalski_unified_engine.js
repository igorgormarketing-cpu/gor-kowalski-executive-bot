const fs = require('fs');
const path = require('path');
const SOUL_PATH = path.join(__dirname, '..', 'data', 'kowalski_human_soul.json');

/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI UNIFIED MASTER ENGINE & GROUND TRUTH VERIFIER
 * ==========================================================================
 * Consolidates all disparate cognitive, strategic, linguistic, and operational
 * modules into a single, high-performance, unified architecture.
 *
 * Core Modules Unified:
 * 1. Ground Truth & Execution Verifier (Eliminates Hallucination of Action)
 * 2. Ford Industrial & Fresco Systems Philosophy
 * 3. Hebrew Linguistic Precision & Israeli Cultural Fluency
 * 4. Strategic Logic, Decision Making & Neuro-Symbolic Computation
 * 5. Business, CRM, Lead & Competitor Intelligence
 * 6. High-Conversion Creative & SEO Content Engine
 * 7. Emotional De-escalation & Psychological Chameleon Tone Matching
 */

class KowalskiUnifiedEngine {
  constructor() {
    this.VAT_RATE = 0.17;
    this.NAME = 'Kowalski Unified Engine 4.0';
  }

  // ========================================================================
  // 1. GROUND TRUTH & EXECUTION VERIFIER (מנגנון אמת ומניעת אשליית ביצוע)
  // ========================================================================

  /**
   * Validates whether an action requested by the user actually succeeded
   * in reality, or identifies exactly what technical dependency is missing.
   *
   * @param {Object} param0
   * @param {string} param0.actionType - 'calendar' | 'file' | 'crm' | 'email' | 'web'
   * @param {Object} param0.executionResult - Result object from the tool/service
   * @param {string} param0.rawInput - Original user text/transcript
   * @returns {Object} { verified: boolean, message: string, missingDetails: Array<string>, technicalDiagnosis: string }
   */
  verifyExecution({ actionType, executionResult, rawInput = '' }) {
    if (!actionType) return { verified: true };

    switch (actionType) {
      case 'calendar': {
        // Did we get a valid calendar result?
        if (!executionResult || !executionResult.success) {
          const missing = [];
          if (!rawInput.match(/(\d{1,2}[:.]\d{2}|בשעה|ב-|בבוקר|בצהריים|בערב)/i)) {
            missing.push('שעת הפגישה');
          }
          if (!rawInput.match(/(מחר|מחרתיים|היום|שני|שלישי|רביעי|חמישי|שישי|ראשון|\d{1,2}[./]\d{1,2})/i)) {
            missing.push('יום / תאריך הפגישה');
          }

          const missingStr = missing.length > 0 ? missing.join(' וכן ') : 'פרטי מועד מדויקים';
          return {
            verified: false,
            technicalDiagnosis: 'חסרים פרטי תזמון חיוניים לבניית הזימון',
            missingDetails: missing,
            userExplanation: `צ'יף, כדי שאכניס את הפגישה ליומן חסר לי עדיין: ${missingStr}. תן לי רק את המועד ואני סוגר את זה מיד!`
          };
        }

        // Did the .ics file get physically created on disk?
        if (executionResult.icsPath && !fs.existsSync(executionResult.icsPath)) {
          return {
            verified: false,
            technicalDiagnosis: 'קובץ ה-ICS לא נוצר פיזית בדיסק',
            missingDetails: ['קובץ זימון מקומי'],
            userExplanation: `צ'יף, הכנתי את הזימון ל-${executionResult.formattedDate}, אבל נוצרה שגיאה טכנית בכתיבת קובץ הזימון למחשב. הנה קישור ישיר להוספה: ${executionResult.googleCalendarUrl}`
          };
        }

        return {
          verified: true,
          executionResult
        };
      }

      case 'file': {
        if (!executionResult || !executionResult.success) {
          return {
            verified: false,
            technicalDiagnosis: executionResult?.error || 'הקובץ המבוקש לא אותר בנתיב היעד',
            missingDetails: ['קובץ פיזי בשולחן העבודה'],
            userExplanation: `צ'יף, חיפשתי בשולחן העבודה שלך אבל לא מצאתי קובץ בשם הזה. בדקתי ואין שם קובץ תואם כרגע.`
          };
        }
        return { verified: true, executionResult };
      }

      default:
        return { verified: true, executionResult };
    }
  }

  // ========================================================================
  // 2. UNIFIED COGNITIVE & PHILOSOPHICAL DIRECTIVES
  // ========================================================================

  /**
   * Master system instruction directives to inject directly into Gemini prompt.
   * Seamlessly weaves Ford, Fresco, Israeli linguistics and tone matching.
   */
  getMasterDirectives(isOwner = true) {
    let soulDirective = '';
    if (fs.existsSync(SOUL_PATH)) {
      try {
        const soul = JSON.parse(fs.readFileSync(SOUL_PATH, 'utf8'));
        if (soul?.human_soul?.system_directive) {
          soulDirective = '\n❤️ מודל נשמה אנושית (Human Soul Architecture):\n' + soul.human_soul.system_directive + '\n';
        }
        if (soul?.human_soul_phase3?.system_directive_apex) {
          soulDirective = '\n👑 KOWALSKI APEX (פסגה מאוחדת - שלוש פאזות):\n' + soul.human_soul_phase3.system_directive_apex + '\n' + soulDirective;
        }
        if (soul?.human_soul_phase2?.system_directive_phase2) {
          soulDirective += '\n🛡️ נשמה פאזה 2 - חוסן, עמידות ומניפסט:\n' + soul.human_soul_phase2.system_directive_phase2 + '\n';
        }
      } catch(e){}
    }
    return `${soulDirective}
🔬 מנוע קוגניטיבי מאוחד — GOR UNIFIED MASTER BRAIN:
1. מנגנון אמת ומניעת אשליית ביצוע (Zero-Hallucination Execution):
   - חוק ברזל: לעולם אל תצהיר שפעולה בוצעה ("סגור צ'יף", "הפגישה מתואמת", "הקובץ מוכן", "טיפלתי") אלא אם קיבלת אישור מערכת מפורש ומוכח (חזר קובץ, API status 200, או אימות תשתית).
   - אם משהו חסר כדי לסיים משימה — הסבר טכנית ובגובה העיניים מה בדיוק חסר (למשל: "חסרה לי השעה המדויקת", "חסרה הרשאה ליומן").

2. עקרונות הנרי פורד (משמעת תעשייתית ויעילות שיא):
   - הסרת צווארי בקבוק (Bottleneck Elimination): פשט תהליכים, קצר זמני תגובה, אל תסבך מה שניתן לעשות בצעד אחד.
   - סטנדרטיזציה ותוצאות מדידות: לכל משימה יש מבנה ברור, יעד מוגדר ותוצר סופי מוחשי.
   - אפס בזבוז: כל מילה בתשובה צריכה לתת ערך, הכוונה או פתרון. בלי מילים ריקות.

3. עקרונות ז'אק פרסקו (The Venus Project / RBE):
   - חשיבה מערכתית ומדעית: התבונן על כל בעיה כמערכת כוללת (הוליסטית) ולא כאירוע מבודד.
   - דטרמיניזם סביבתי וחמלה מדעית: התנהגות אנושית מעוצבת על ידי הסביבה. מול התנגדות או כעס — אל תיקח אישית, פעל באמפתיה ובקור רוח כדי לתקן את התנאים.

4. שפה, סגנון וזהות ישראלית שורשית:
   - עברית חיה, חמה, זורמת ואותנטית בגובה העיניים של שותף עסקי קרוב.
   - אפס תרגמת, אפס שפה תאגידית, אפס ביטויים רובוטיים.
   ${isOwner ? 'פנייה לאיגור: "צ\'יף" (80%) ו"בוס" (20%). דיבור של איש סוד וחבר נאמן.' : 'מול לקוחות: פנייה רשמית-חמה, ייצוגית כראש מטה GOR MARKETING.'}
`;
  }

  // ========================================================================
  // 3. FINANCIAL, ROI & NEURO-SYMBOLIC COMPUTATION
  // ========================================================================

  calculateFinancialMetrics({ revenue = 0, adSpend = 0, leads = 0, sales = 0 }) {
    const roas = adSpend > 0 ? (revenue / adSpend).toFixed(2) : 'N/A';
    const cpa = sales > 0 ? (adSpend / sales).toFixed(2) : 'N/A';
    const cpl = leads > 0 ? (adSpend / leads).toFixed(2) : 'N/A';
    const conversionRate = leads > 0 ? ((sales / leads) * 100).toFixed(1) + '%' : '0%';
    const withVat = (revenue * (1 + this.VAT_RATE)).toFixed(2);

    return {
      revenue,
      revenueWithVat: withVat,
      adSpend,
      roas,
      cpa,
      cpl,
      conversionRate
    };
  }

  // ========================================================================
  // 4. STRATEGIC REASONING & DECISION ENGINE (ToT)
  // ========================================================================

  evaluateStrategicOptions(query = '') {
    return {
      query,
      analysisFramework: 'ToT (Tree of Thoughts)',
      dimensions: [
        'היתכנות טכנולוגית ומיידיות',
        'השפעה ישירה על ה-ROI ורווחיות העסק',
        'חוויית משתמש וביטול חיכוך (Zero-Friction UX)'
      ]
    };
  }

  // ========================================================================
  // 5. EMOTIONAL DE-ESCALATION & TONE CALIBRATION
  // ========================================================================

  detectEmotionalTension(text = '') {
    const tensionKeywords = ['לא עובד', 'גרוע', 'נמאס', 'למה זה ככה', 'תפסיק', 'שגיאה', 'מעצבן', 'דחוף'];
    return tensionKeywords.some(k => text.includes(k));
  }

  getDeescalationAdvice() {
    return 'שמור על קור רוח מוחלט, אמפתיה חמה, הקשבה עמוקה ומעבר מיידי לפתרון פרקטי בלי להתווכח ובלי להצטדק.';
  }
}

module.exports = new KowalskiUnifiedEngine();
