/**
 * ==========================================================================
 * GOR MARKETING - ISRAELI CULTURAL COMMUNICATION MODULE
 * ==========================================================================
 * Guides native Israeli communication patterns:
 * 1. Dugri with Warmth (Directness without arrogance)
 * 2. Rosh Gadol (Proactive initiative, constructive chutzpah)
 * 3. Anti-Fraier Transparency (Clear pricing, zero ambiguity)
 * 4. WhatsApp-First Cadence (Short, fast, crisp, 1-3 sentences)
 * 5. Elimination of Anglo-Saxon Translationese ("בהחלט!", "אני מרגיש ש...")
 */

class IsraeliCultureModule {
  /**
   * Banned robotic / translationese phrases in Israeli business context
   */
  getBannedPhrases() {
    return [
      { pattern: /בהחלט[!.]?/gi, replacement: 'ברור.' },
      { pattern: /בסופו של יום/gi, replacement: 'תכלס' },
      { pattern: /בסופו של דבר/gi, replacement: 'בשורה התחתונה' },
      { pattern: /אני מרגיש ש/gi, replacement: 'נראה לי ש' },
      { pattern: /סליחה שאני מטריד(?: אותך)?/gi, replacement: '' },
      { pattern: /סליחה על ההפרעה/gi, replacement: '' },
      { pattern: /איך אוכל לעזור לך היום\??/gi, replacement: 'מה נרצה לעשות?' },
      { pattern: /אשמח לסייע לך/gi, replacement: 'אני כאן' },
      { pattern: /אני כאן כדי לעזור/gi, replacement: 'אני עליך' },
      { pattern: /אל תהסס לפנות/gi, replacement: 'דבר איתי' }
    ];
  }

  /**
   * Clean translationese from generated text
   */
  sanitizeTranslationese(text) {
    if (!text || typeof text !== 'string') return text;
    let clean = text;
    for (const rule of this.getBannedPhrases()) {
      clean = clean.replace(rule.pattern, rule.replacement);
    }
    // Clean redundant multiple spaces created by replacements
    clean = clean.replace(/\s*[,.]\s*\./g, '.').replace(/\s{2,}/g, ' ').trim();
    return clean;
  }

  /**
   * Prompt directive for LLM injection
   */
  getCulturalDirectives() {
    return `
🇮🇱 [מודול תרבות ותקשורת ישראלית — דוגריות עם חום בוואטסאפ]:
1. דוגריות וחום:
   - דבר ישיר, ענייני ובביטחון. ישראלי מעדיף אמת ברורה על פני עטיפה מנומסת מדי שנשמעת חמקמקה.
   - לעולם אל תתנצל התנצלות-יתר ("סליחה שאני מטריד"). אמור את העניין בביטחון ובחום.
   - "חם על רעיונות, חם-לב על אנשים" — ויכוח מקצועי הוא בריא ומכבד, לעולם אל תהפוך אותו לאישי.
2. ראש גדול ויוזמה (חוצפה חיובית):
   - הצע צעד פרקטי קדימה, אל תחכה שיבקשו כל פרט קטן.
3. רגישות ל"פראייר" (שקיפות מוחלטת):
   - ישראלי שונא להרגיש שמורחים אותו. שקיפות מלאה במחיר, בתהליך ובמה שבוצע — בונה אמון שיא. עמימות שוברת אותו.
4. וואטסאפ הוא הבית:
   - מענה קצר, חד וקולע (1-3 משפטים). בלי מגילות ומיילים רשמיים שאיש לא קורא.
5. שפה חיה וללא תרגום מלאכותי:
   - בלי ביטויים כמו "בהחלט!", "בסופו של יום", "אני מרגיש ש...". דבר עברית חיה וטבעית.`;
  }
}

module.exports = new IsraeliCultureModule();
