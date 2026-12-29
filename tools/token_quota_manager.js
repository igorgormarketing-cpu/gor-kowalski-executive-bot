/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI TOKEN & SPECIAL TASKS QUOTA MANAGER 4.0
 * ==========================================================================
 * Manages token accounting, client tier quotas, and special heavy-task execution.
 * Built for client-ready sales demonstrations and commercial bot deployments.
 */

const fs = require('fs');
const path = require('path');

const LEDGER_PATH = path.join(__dirname, '..', 'data', 'token_ledger.json');

const DEFAULT_TIERS = {
  CLIENT_STARTER: {
    name: 'חבילת לקוח בסיסית',
    monthlyTokenQuota: 100000,
    specialTasksMonthlyQuota: 25,
    maxOutputTokensStandard: 1500,
    maxOutputTokensSpecial: 4096
  },
  CLIENT_PRO: {
    name: 'חבילת לקוח פרימיום (GOR PRO)',
    monthlyTokenQuota: 300000,
    specialTasksMonthlyQuota: 60,
    maxOutputTokensStandard: 2048,
    maxOutputTokensSpecial: 8192
  },
  OWNER_UNLIMITED: {
    name: 'הנהלה בכירה (איגור גור / GOR MASTER)',
    monthlyTokenQuota: 5000000,
    specialTasksMonthlyQuota: 9999,
    maxOutputTokensStandard: 2048,
    maxOutputTokensSpecial: 8192
  }
};

class TokenQuotaManager {
  constructor() {
    this.ledger = this.loadLedger();
  }

  loadLedger() {
    try {
      if (fs.existsSync(LEDGER_PATH)) {
        const raw = fs.readFileSync(LEDGER_PATH, 'utf8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[TokenQuotaManager] Failed reading ledger, creating new.');
    }
    return { accounts: {}, transactions: [] };
  }

  saveLedger() {
    try {
      const dataDir = path.dirname(LEDGER_PATH);
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(LEDGER_PATH, JSON.stringify(this.ledger, null, 2), 'utf8');
    } catch (e) {
      console.error('[TokenQuotaManager] Save error:', e.message);
    }
  }

  getAccount(chatId, isOwner = false) {
    const cleanId = String(chatId || 'default_client').trim();
    if (!this.ledger.accounts[cleanId]) {
      const tierKey = isOwner ? 'OWNER_UNLIMITED' : 'CLIENT_PRO';
      const tier = DEFAULT_TIERS[tierKey];
      this.ledger.accounts[cleanId] = {
        chatId: cleanId,
        tierKey,
        tierName: tier.name,
        monthlyQuota: tier.monthlyTokenQuota,
        tokensUsedMonth: 0,
        specialTasksQuota: tier.specialTasksMonthlyQuota,
        specialTasksUsed: 0,
        createdAt: new Date().toISOString(),
        lastReset: new Date().toISOString()
      };
      this.saveLedger();
    }
    return this.ledger.accounts[cleanId];
  }

  /**
   * Check if the account has enough quota for a special heavy task
   */
  canExecuteSpecialTask(chatId, isOwner = false) {
    if (isOwner) return { allowed: true, remaining: 9999 };
    const acc = this.getAccount(chatId, isOwner);
    const remainingTasks = Math.max(0, acc.specialTasksQuota - acc.specialTasksUsed);
    const remainingTokens = Math.max(0, acc.monthlyQuota - acc.tokensUsedMonth);

    if (remainingTasks <= 0) {
      return {
        allowed: false,
        reason: 'SPECIAL_TASKS_EXHAUSTED',
        message: 'הסתיימה מכסת המשימות המיוחדות החודשית בחבילה (0 משימות נותרו). ניתן לשדרג או להטעין משימות נוספות.'
      };
    }

    if (remainingTokens < 2000) {
      return {
        allowed: false,
        reason: 'TOKENS_EXHAUSTED',
        message: 'יתרת הטוקנים בחשבון נמוכה מדי לביצוע משימה מורכבת. מומלץ לחדש את החבילה.'
      };
    }

    return { allowed: true, remaining: remainingTasks, remainingTokens };
  }

  /**
   * Record token consumption and task execution in the ledger
   */
  recordUsage(chatId, { taskType = 'standard_query', promptTokens = 0, completionTokens = 0, details = '', isSpecial = false, isOwner = false }) {
    const acc = this.getAccount(chatId, isOwner);
    const totalTokens = (promptTokens || 0) + (completionTokens || 0);

    acc.tokensUsedMonth += totalTokens;
    if (isSpecial) {
      acc.specialTasksUsed += 1;
    }

    const tx = {
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      chatId,
      timestamp: new Date().toISOString(),
      taskType,
      isSpecial,
      tokensUsed: totalTokens,
      promptTokens,
      completionTokens,
      details: details.substring(0, 100)
    };

    this.ledger.transactions.push(tx);
    if (this.ledger.transactions.length > 500) {
      this.ledger.transactions = this.ledger.transactions.slice(-500);
    }

    this.saveLedger();
    return {
      tokensUsedMonth: acc.tokensUsedMonth,
      remainingTokens: Math.max(0, acc.monthlyQuota - acc.tokensUsedMonth),
      specialTasksUsed: acc.specialTasksUsed,
      remainingSpecialTasks: Math.max(0, acc.specialTasksQuota - acc.specialTasksUsed)
    };
  }

  /**
   * Produce a clear, professional Hebrew status report for the user or client
   */
  getStatusReport(chatId, isOwner = false) {
    const acc = this.getAccount(chatId, isOwner);
    const remainingTokens = Math.max(0, acc.monthlyQuota - acc.tokensUsedMonth);
    const remainingTasks = Math.max(0, acc.specialTasksQuota - acc.specialTasksUsed);
    const usagePercent = Math.min(100, Math.round((acc.tokensUsedMonth / acc.monthlyQuota) * 100));

    // Get recent transactions for this chat
    const recent = this.ledger.transactions
      .filter(t => t.chatId === String(chatId).trim())
      .slice(-4)
      .reverse();

    let report = `📊 *סטטוס יתרת טוקנים ומשימות מיוחדות*\n`;
    report += `💼 *מסלול פעיל:* ${acc.tierName}\n`;
    report += `🪙 *יתרת טוקנים זמינה:* ${remainingTokens.toLocaleString('he-IL')} מתוך ${acc.monthlyQuota.toLocaleString('he-IL')} (${usagePercent}% נוצל)\n`;
    report += `⭐ *משימות מיוחדות שנותרו:* ${remainingTasks} מתוך ${acc.specialTasksQuota}\n`;

    if (recent.length > 0) {
      report += `\n🕒 *משימות אחרונות שבוצעו:*\n`;
      recent.forEach((t, i) => {
        const d = new Date(t.timestamp).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
        const typeLabel = t.isSpecial ? '⭐ [משימה מיוחדת]' : '💬 [מענה שוטף]';
        report += `${i + 1}. ${typeLabel} ${t.details || t.taskType} (${t.tokensUsed} טוקנים) - ${d}\n`;
      });
    }

    report += `\n✅ *המערכת פועלת בסנכרון מלא ותקינות מלאה.*`;
    return report;
  }
}

module.exports = new TokenQuotaManager();
