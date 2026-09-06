/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI DECISION ENGINE (Kahneman & Damasio Model)
 * ==========================================================================
 * Implements the 7-Stage Dual-System Decision Architecture:
 * 1. Stage 1: Input & Context Collection (Speaker & Intent)
 * 2. Stage 2: Triage & Pattern Recognition (Routine vs Sensitive vs High-Risk)
 * 3. Stage 3: Dual-Process Routing (System 1 Fast Path vs System 2 Analytical Path)
 * 4. Stage 4: Risk & Benefit Evaluation (Verify before commit)
 * 5. Stage 5: Cognitive Bias Gatekeeping (Anti-Anchoring, Anti-Confirmation)
 * 6. Stage 6: Execution & Decision Logging
 * 7. Stage 7: Prediction Error & Feedback Learning
 */

class DecisionEngine {
  constructor() {
    this.system1Count = 0;
    this.system2Count = 0;
  }

  /**
   * Stage 1 & 2: Triage input and classify risk level
   */
  classifyInput(cleanText, { isOwner = true, isTony = false } = {}) {
    const text = (cleanText || '').toLowerCase();

    // High risk triggers
    const highRiskWords = [
      'הצעת מחיר', 'חוזה', 'לבטל', 'ביטול', 'החזר כספי', 'עורך דין', 'תביעה',
      'למחוק', 'שינוי ב-crm', 'הסכם', 'תקציב של', 'מחיר סופי'
    ];

    // Sensitive triggers
    const sensitiveWords = [
      'פגישה', 'לקוח חדש', 'תלונה', 'משא ומתן', 'אסטרטגיה', 'התלבטות', 'ליד חדש'
    ];

    const isHighRisk = highRiskWords.some(w => text.includes(w));
    const isSensitive = sensitiveWords.some(w => text.includes(w));

    let riskLevel = 'ROUTINE';
    if (isHighRisk) riskLevel = 'HIGH_RISK';
    else if (isSensitive || !isOwner) riskLevel = 'SENSITIVE';

    // Stage 3: Determine System 1 (Fast) vs System 2 (Slow & Deliberate)
    // System 2 is activated on HIGH_RISK, SENSITIVE, or explicit strategic dilemma queries
    const requiresSystem2 = (riskLevel === 'HIGH_RISK') || 
                            (riskLevel === 'SENSITIVE' && text.length > 25) ||
                            text.includes('מה לעשות') ||
                            text.includes('איך לפתור') ||
                            text.includes('איך לתמחר');

    return {
      riskLevel,
      systemMode: requiresSystem2 ? 'SYSTEM_2_ANALYTICAL' : 'SYSTEM_1_FAST',
      isHighRisk,
      isSensitive
    };
  }

  /**
   * Stage 4 & 5: Prompt enhancement for System 2 (Kahneman deliberate reasoning + Anti-bias)
   */
  getSystem2ReasoningPrompt(cleanText, contextInfo = {}) {
    this.system2Count++;
    return `
🧠 [הפעלת מנוע החלטות מעמיק — מערכת 2 (Kahneman & Damasio)]:
עליך להפעיל חשיבה אנליטית, שקולה ומאופקת עבור הפנייה: "${cleanText}"

שקלול ממדי ההחלטה (שלב 4):
1. הערכת סיכון: מה עלול להשתבש? אם מדובר בכסף, התחייבות או לקוח — היה זהיר, מדויק וללא הנחות.
2. תועלת והשלכה חברתית: התאם את הטון למקבל (ענייני, חם, מקצועי, ללא התנשאות וללא סופרלטיבים).

בדיקת הטיות קוגניטיביות (שלב 5 - קריטי!):
- מניעת עיגון (Anti-Anchoring): אל תינעל על מספר או הנחה ראשונית שצוינו כעובדה מוחלטת אם יש צורך בבירור.
- מניעת אישור (Anti-Confirmation): בדוק אם קיימת חלופה טובה יותר או סתירה בדברים.
- שקיפות מלאה: אל תאמר "בוצע" או "טיפלתי" אם הפעולה דורשת אישור או ביצוע פיזי של איגור.

מבנה התשובה:
- ענה בבהירות, קצר וממוקד (1-3 משפטים).
- אם יש ספק מהותי — שאל שאלת הבהרה אחת בלבד.
- תן שורה תחתונה ברורה והמלצה מעשית.`;
  }

  /**
   * Stage 7: Detect if Igor is giving a correction / negative feedback (Prediction Error)
   */
  detectCorrection(text, isOwner = true) {
    if (!isOwner || !text) return null;
    const lower = text.trim().toLowerCase();

    const correctionPatterns = [
      /^(?:לא\s*,?\s*טעות|לא\s+נכון|זה\s+לא\s+מה\s+שביקשתי|לא\s+התכוונתי\s+לזה|תקן\s+את\s+זה|להבא\s+תעשה|אל\s+תגיד\s+יותר|תשנה\s+את\s+זה)\s*[:,\s]+(.*)/i,
      /^(?:תזכור\s+ש|חוק\s+חדש\s*[:,\s]+)(.*)/i
    ];

    for (const pattern of correctionPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return null;
  }
}

module.exports = new DecisionEngine();
