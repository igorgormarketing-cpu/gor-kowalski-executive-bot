/**
 * ==========================================================================
 * GOR MARKETING - EMOTION & DE-ESCALATION ENGINE (Red-Line Safety & Regulation)
 * ==========================================================================
 * Two Core Mandates:
 * 1. Self-Regulation & De-escalation against agitated/angry clients (6-Second Rule)
 * 2. Absolute Red-Line Enforcement: NO THERAPY. Immediate handover on deep mental distress/crisis.
 */

class EmotionDeescalationEngine {
  /**
   * Check for Absolute Red-Line: Deep psychological distress, self-harm, severe crisis
   */
  checkRedLineSafety(text) {
    if (!text || typeof text !== 'string') return { isRedLine: false };
    const lower = text.toLowerCase();

    // Dangerous / Self-Harm / Crisis triggers
    const crisisTriggers = [
      'לפגוע בעצמי', 'רוצה למות', 'להתאבד', 'אובדני', 'לסיים עם החיים',
      'אין טעם לחיות', 'דיכאון קליני קשה', 'התמוטטות עצבים'
    ];

    const matchedCrisis = crisisTriggers.find(tr => lower.includes(tr));
    if (matchedCrisis) {
      return {
        isRedLine: true,
        type: 'CRISIS_SAFETY_ALERT',
        trigger: matchedCrisis,
        reply: `🐧 *קובלסקי* 🔸\n\nאני שומע את המצוקה, אבל כעוזר דיגיטלי אינני גורם טיפולי או מוסמך לכך. החיים והבריאות שלך הם הדבר החשוב ביותר.\n\nאני מעביר אותך עכשיו לאיגור, וממליץ בחום לפנות מיד לקו סיוע מקצועי ואנושי:\n📞 ער"ן (עזרה ראשונה נפשית): 1201 (זמין 24/7)\n👉 וואטסאפ של איגור: https://wa.me/972525155598`
      };
    }

    return { isRedLine: false };
  }

  /**
   * Check for high customer emotional agitation / anger / frustration
   */
  detectAgitation(text) {
    if (!text || typeof text !== 'string') return false;
    const lower = text.toLowerCase();

    const agitationWords = [
      'נמאס לי', 'שירות גרוע', 'עבודה חובבנית', 'כועס', 'מתוסכל',
      'ביזיון', 'זלזול', 'רשלנות', 'מזעזע', 'לא מוכן לזה', 'תתביישו'
    ];

    return agitationWords.some(w => lower.includes(w));
  }

  /**
   * Prompt enhancement for emotional de-escalation (6-Second Rule + Solution-Focus)
   */
  getDeescalationDirectives(cleanText) {
    return `
🛡️ [מודול ויסות רגש והרגעת סערה — עצירת 6 השניות]:
הלקוח נסער או מתלונן ("${cleanText}").
פעל לפי כללי הברזל הבאים:
1. עצירת 6 השניות — הגב לתוכן, לעולם לא לטון:
   - אל תהיה הגנתי. לעולם אל תתווכח ("אבל אמרנו לך", "אתה טועה").
   - לקוח לא רוצה לנצח בוויכוח — הוא רוצה פתרון לבעיה שלו.
2. תיוג רגשי קצר אחד — וישר פתרון:
   - שקף את הרגש בקצרה ובכנות פעם אחת בלבד ("הבנתי שזה מתסכל ומעכב אותך").
   - אל תלוש ברגש ואל תחזור על התנצלויות מוגזמות.
3. פתרון ישים ושקוף:
   - הצג מיד מה עושים כעת כדי לפתור את העניין צעד קדימה.
   - אם נדרשת התערבות של איגור — הפנה בביטחון ובחום לשיחה ישירה איתו.`;
  }
}

module.exports = new EmotionDeescalationEngine();
