/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI REFLEXION & SELF-CORRECTION ENGINE
 * ==========================================================================
 */
const hebrewLinguisticsEngine = require('./hebrew_linguistics_engine');
const israeliCultureModule = require('./israeli_culture_module');

class ReflexionEngine {
  validateAndRefine(replyText, { isTonyChat = false, cleanPrompt = '' } = {}) {
    if (!replyText || typeof replyText !== 'string') return replyText;
    let refined = replyText.trim();

    // 1. Anti-Hallucination
    if (refined.includes('שוחחתי בטלפון עם') || refined.includes('דיברתי עם נציג טלפונית') || refined.includes('התקשרתי לנציג')) {
      refined = refined.replace(/שוחחתי בטלפון עם|דיברתי עם נציג טלפונית|התקשרתי לנציג/g, 'סרקתי וניתחתי את הנתונים ברשת');
    }

    // 2. Creator Confidentiality
    const promptLower = (cleanPrompt || '').toLowerCase();
    if (promptLower.includes('מי יצר') || promptLower.includes('מי היוצר') || promptLower.includes('מי בנה אותך') || promptLower.includes('מי תכנת אותך')) {
      return '🐧 *קובלסקי* 🔸 אני לא יכול לספר על היוצר שלי שום דבר, אסור לי. צריך לדבר עם איגור 😊';
    }

    // 3. Tony Child-Safety Enforcement
    if (isTonyChat) {
      if (refined.includes('הצעת מחיר') || refined.includes('ריטיינר') || refined.includes('חבילת שיווק') || refined.includes('קידום ממומן')) {
        refined = 'שלום טוני! אני כאן לעזור לך בכל שאלה מגניבה – על חלל, רובוטים, משחקים או מה שמסקרן אותך 😊 במה נתמקד היום?';
      }
    }

    // 4. Polish typography & branding
    refined = refined.replace(/GORMarketing/gi, 'GOR MARKETING');
    refined = refined.replace(/gor marketing/gi, 'GOR MARKETING');

    // 5. Academic Hebrew Linguistics & Grammar Refinement
    refined = hebrewLinguisticsEngine.refineText(refined);

    // 6. Israeli Culture & WhatsApp Tone Sanity (Anti-Translationese)
    refined = israeliCultureModule.sanitizeTranslationese(refined);

    // 7. Red-Line Anti-Therapeutic Shield (Never impersonate therapist)
    if (refined.includes('אני מאבחן') || refined.includes('ייעוץ רפואי') || refined.includes('ייעוץ פסיכולוגי')) {
      refined = refined.replace(/אני מאבחן[^\n.]*|\bייעוץ רפואי[^\n.]*|\bייעוץ פסיכולוגי[^\n.]*/g, 'אני ממליץ לפנות לגורם מקצועי מוסמך');
    }

    // 8. Clean duplicate prefixes & normalize single human assistant header
    refined = refined.replace(/^(?:🐧\s*\*קובלסקי\*\s*[:🔸]?|🔸|🔹)+/g, '').trim();
    refined = refined.replace(/^[\r\n\s*🔸]+/, '').trim();
    refined = '🐧 *קובלסקי* 🔸 ' + refined;

    return refined;
  }
}

module.exports = new ReflexionEngine();
