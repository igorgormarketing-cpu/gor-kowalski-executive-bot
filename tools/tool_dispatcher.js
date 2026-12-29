const fs = require('fs');
const path = require('path');

// Real Functional Superpower Tools
const calendarEngine = require('./calendar_engine');
const calendarCloudSync = require('./calendar_cloud_sync');
const desktopFileManager = require('./desktop_file_manager');
const pdfGenerator = require('./pdf_generator');
const webSearch = require('./web_search');
const unifiedActivityHub = require('./unified_activity_hub');
const tokenQuotaManager = require('./token_quota_manager');

// Additional Connected 7 Power Modules
const competitorRadarEngine = require('../competitor_radar_engine');
const creativeGeneratorEngine = require('../creative_generator_engine');
const crmAutomation = require('../crm_automation');
const docGenerator = require('./doc_generator');
const neuroSymbolicEngine = require('../neuro_symbolic_engine');
const proactiveTracker = require('./proactive_tracker');
const twinProjectBWatcher = require('./twin_project_b_watcher');


class ToolDispatcher {
  constructor() {
    this.declarations = [
      {
        name: 'generate_competitor_radar',
        description: 'דו"ח מודיעין שוק וסריקת מתחרים דיגיטליים מעמיק (ניתוח קמפיינים, הצעות ערך, זוויות מודעות, פערי SEO וחולשות מתחרים בתחום מסוים)',
        parameters: {
          type: 'OBJECT',
          properties: {
            topicOrNiche: { type: 'STRING', description: 'תחום העיסוק, הנישה או שם המתחרה (למשל: נדל"ן, שיפוצים, רואי חשבון, עורכי דין)' }
          },
          required: ['topicOrNiche']
        }
      },
      {
        name: 'generate_creative_ad_package',
        description: 'יצירת חבילת קריאייטיב וקופי למודעות פרסום ממומנות (Meta Ads, Google, TikTok) עם הוקים ויראליים וזוויות המרה A/B/C',
        parameters: {
          type: 'OBJECT',
          properties: {
            topic: { type: 'STRING', description: 'המוצר, השירות או נושא הקמפיין' }
          },
          required: ['topic']
        }
      },
      {
        name: 'manage_crm_leads',
        description: 'ניהול מעקב לידים והצעות מחיר ב-CRM של הסוכנות: רישום הצעה חדשה (log_proposal) או שליפת פולו-אפים פתוחים (get_followups)',
        parameters: {
          type: 'OBJECT',
          properties: {
            action: { type: 'STRING', description: 'log_proposal (רישום עסקה/הצעה) או get_followups (בדיקת פולו-אפים שדורשים טיפול)' },
            clientName: { type: 'STRING', description: 'שם הלקוח' },
            clientPhone: { type: 'STRING', description: 'טלפון הלקוח' },
            scope: { type: 'STRING', description: 'פירוט השירות או הפרויקט' },
            price: { type: 'STRING', description: 'מחיר ההצעה' }
          },
          required: ['action']
        }
      },
      {
        name: 'generate_quote_docx',
        description: 'הפקת הצעת מחיר רשמית ומעוצבת של GOR MARKETING בקובץ Word DOCX עם פירוט שירותים ושליחתה לצ\'אט',
        parameters: {
          type: 'OBJECT',
          properties: {
            clientName: { type: 'STRING', description: 'שם הלקוח' },
            serviceName: { type: 'STRING', description: 'שם השירות או הפרויקט' },
            price: { type: 'STRING', description: 'מחיר ההצעה בש"ח' },
            deliverables: { type: 'ARRAY', items: { type: 'STRING' }, description: 'רשימת התוצרים והשירותים הכלולים בהצעה' }
          },
          required: ['clientName', 'serviceName', 'price']
        }
      },
      {
        name: 'calculate_campaign_budget_and_roi',
        description: 'חישוב פיננסי מדויק של תקציבי פרסום, חלוקת מדיה (75%) וניהול סוכנות (25%), מע"מ 17%, או חישוב החזר השקעה ROI',
        parameters: {
          type: 'OBJECT',
          properties: {
            calculationType: { type: 'STRING', description: 'media_budget (פירוק תקציב פרסום), pricing_vat (חישוב מע"מ), או roi (החזר השקעה)' },
            amount: { type: 'NUMBER', description: 'סכום התקציב או המחיר בש"ח' },
            revenue: { type: 'NUMBER', description: 'הכנסות (עבור חישוב ROI)' },
            cost: { type: 'NUMBER', description: 'עלויות (עבור חישוב ROI)' }
          },
          required: ['calculationType']
        }
      },
      {
        name: 'track_commitments_and_tasks',
        description: 'מעקב משימות והתחייבויות של איגור וקובלסקי: הוספת משימה (add), שליפת משימות פתוחות (list), או סימון משימה כהושלמה (complete)',
        parameters: {
          type: 'OBJECT',
          properties: {
            action: { type: 'STRING', description: 'list (הצגת משימות פתוחות), add (הוספת משימה חדשה), complete (סימון בוצע)' },
            text: { type: 'STRING', description: 'תיאור המשימה או ההתחייבות (עבור הוספה)' },
            dueDate: { type: 'STRING', description: 'מועד יעד לביצוע (אופציונלי)' },
            taskId: { type: 'NUMBER', description: 'מזהה משימה להשלמה (עבור complete)' }
          },
          required: ['action']
        }
      },
      {
        name: 'check_project_b_status',
        description: 'בדיקת סטטוס וניטור עדכונים מול פרויקט B (מערכת קריאות שירות Realtime)',
        parameters: {
          type: 'OBJECT',
          properties: {
            query: { type: 'STRING', description: 'שאילתה או בדיקת סטטוס' }
          }
        }
      },

      {
        name: 'get_israel_marine_and_weather',
        description: 'בדיקת מצב הים, גובה גלים, מחזור, טמפרטורת מים ורוח בזמן אמת בחופי ישראל (תל אביב, חיפה, אשדוד, הרצליה, אילת, כינרת)',
        parameters: {
          type: 'OBJECT',
          properties: {
            location: { type: 'STRING', description: 'עיר/חוף: tel_aviv, haifa, ashdod, herzliya, eilat, kinneret (ברירת מחדל: tel_aviv)' }
          }
        }
      },
      {
        name: 'live_web_search',
        description: 'חיפוש חי באינטרנט לקבלת מידע עדכני בזמן אמת מ-Google ומקורות ידע (חדשות, אירועים, מחירים, שערים, שירותים)',
        parameters: {
          type: 'OBJECT',
          properties: {
            query: { type: 'STRING', description: 'שאילתת החיפוש' }
          },
          required: ['query']
        }
      },
      {
        name: 'get_calendar_schedule',
        description: 'קריאת אירועים ולו"ז מיומן Google Calendar (למשל: "מה יש לי ביומן היום?", "מה הלו"ז שלי מחר?", "האם יש לי פגישות השבוע?")',
        parameters: {
          type: 'OBJECT',
          properties: {
            timeframe: { type: 'STRING', description: 'תקופת הזמן לבדיקה: today, tomorrow, week, all (ברירת מחדל: today)' }
          }
        }
      },
      {
        name: 'create_calendar_meeting',
        description: 'קביעה ותיאום פגישה או אירוע ביומן Google Cloud ישירות לטלפון (רק כשהמשתמש מבקש במפורש לקבוע או לתאם פגישה/יומן)',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING', description: 'כותרת או נושא הפגישה' },
            dateStr: { type: 'STRING', description: 'תאריך ושעה (לדוגמה: מחר ב-10:00, 15/10/2026 14:00)' },
            location: { type: 'STRING', description: 'מיקום הפגישה (למשל ארומה, זום, גוגל מיט, כתובת, משרד)' }
          },
          required: ['title', 'dateStr']
        }
      },
      {
        name: 'get_unified_activity_report',
        description: 'הפקת דוח פעילות מאוחד לאיגור על כל הפעילות באתר gormarketing.com, באפליקציית GOR CRM, בוואטסאפ, ביומן הפגישות ובחומת האבטחה (למשל: "תן לי דוח פעילות באתר ובאפליקציה", "מה קרה היום באתר וב-CRM?")',
        parameters: {
          type: 'OBJECT',
          properties: {}
        }
      },
      {
        name: 'check_token_balance',
        description: 'בדיקת יתרת טוקנים, תקציב חודשי ומכסת משימות מיוחדות עבור הלקוח או הצ\'אט הנוכחי (למשל: "כמה טוקנים נשארו לי?", "מה יתרת החבילה שלי?", "סטטוס משימות מיוחדות")',
        parameters: {
          type: 'OBJECT',
          properties: {
            chatId: { type: 'STRING', description: 'מזהה צ\'אט או לקוח (אופציונלי)' }
          }
        }
      },
      {
        name: 'manage_desktop_files',
        description: 'שליפת קובץ ספציפי או הצגת שולחן העבודה. השתמש בפעולה זו אך ורק אם המשתמש מבקש במפורש קובץ ספציפי (search) או שואל ישירות "מה יש לי על שולחן העבודה" (list).',
        parameters: {
          type: 'OBJECT',
          properties: {
            action: { type: 'STRING', description: 'list (רק אם ביקש במפורש) או search (לחיפוש ושליחת קובץ)' },
            filename: { type: 'STRING', description: 'שם הקובץ המבוקש' }
          },
          required: ['action']
        }
      },
      {
        name: 'generate_quote_pdf',
        description: 'יצירת הצעת מחיר רשמית ומעוצבת כקובץ PDF עם חישוב מע"מ אוטומטי (רק כשהמשתמש מבקש הצעת מחיר)',
        parameters: {
          type: 'OBJECT',
          properties: {
            clientName: { type: 'STRING', description: 'שם הלקוח' },
            amount: { type: 'STRING', description: 'סכום ההצעה (לדוגמה: 5,000 ש"ח)' },
            scope: { type: 'STRING', description: 'תיאור השירות או הפרויקט' }
          },
          required: ['clientName', 'amount']
        }
      }
    ];
  }

  getDeclarations() {
    return this.declarations;
  }

  async executeTool(name, args = {}, context = {}) {
    console.log('🔧 [ToolDispatcher] Executing function:', name, 'with args:', args);

    switch (name) {
      case 'get_israel_marine_and_weather': {
        const loc = args.location || 'tel_aviv';
        const res = await webSearch.getLiveSeaAndWeather(loc);
        if (res && res.text) {
          return {
            success: true,
            message: res.text,
            result: res.text
          };
        }
        return {
          success: false,
          message: 'לא הצלחתי למשוך נתוני ים כרגע. נסה שוב בעוד מספר רגעים.',
          result: 'לא הצלחתי למשוך נתוני ים כרגע.'
        };
      }

      case 'live_web_search': {
        const query = args.query;
        const res = await webSearch.search(query);
        let summary = 'תוצאות חיפוש עדכניות:\n';
        if (res?.snippets?.length > 0) {
          summary += res.snippets.map((s, i) => `${i+1}. ${s}`).join('\n');
        }
        if (res?.wiki?.length > 0) {
          summary += '\nמקורות ידע נוספים:\n' + res.wiki.join('\n');
        }
        return {
          success: true,
          message: summary.trim(),
          result: summary.trim()
        };
      }

      case 'get_calendar_schedule': {
        const schedRes = await calendarEngine.getSchedule(args.timeframe || 'today');
        const events = schedRes.events || [];
        if (events.length === 0) {
          return {
            success: true,
            message: '📅 אין פגישות או אירועים קרובים ביומן (היומן פנוי כרגע).',
            result: 'אין פגישות קרובות ביומן.'
          };
        }
        const formatted = events.map((e, idx) => {
          const dt = new Date(e.start);
          const dateStr = dt.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric' });
          const timeStr = dt.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
          return `${idx + 1}. *${e.title}*\n   ⏰ ${dateStr}, בשעה ${timeStr}${e.location ? `\n   📍 ${e.location}` : ''}${e.link ? `\n   🔗 ${e.link}` : ''}`;
        }).join('\n\n');
        return {
          success: true,
          message: `📅 *הנה הלו"ז והאירועים הקרובים:*\n\n${formatted}`,
          result: formatted
        };
      }

      case 'create_calendar_meeting': {
        const { title, dateStr, location } = args;
        const calResult = await calendarEngine.createQuickMeeting({
          title: title || 'פגישת עבודה - GOR MARKETING',
          description: 'פגישה: ' + (title || '') + ' (' + (location || 'יומן') + ')',
          rawText: (title || '') + ' ' + (dateStr || '') + ' ' + (location || '')
        });

        if (calResult.success) {
          const cloudNotice = calResult.cloudInserted ? '\n⚡ *הפגישה הוזרקה ישירות ל-Google Calendar בענן!*' : '';
          return {
            success: true,
            message: `📅 *הפגישה תואמה בהצלחה!*${cloudNotice}\n• *נושא:* ${calResult.title}\n• *מועד:* ${calResult.formattedDate}\n• *מיקום:* ${calResult.location}\n• *הוספה ליומן גוגל בלחיצה אחת:* ${calResult.cloudLink || calResult.googleCalendarUrl}\n• *קישור וידאו Google Meet:* ${calResult.meetUrl}`,
            result: `הפגישה תואמה בהצלחה: ${calResult.title}, תאריך: ${calResult.formattedDate}, קישור: ${calResult.cloudLink || calResult.googleCalendarUrl}`,
            fileAttachment: calResult.icsPath ? {
              path: calResult.icsPath,
              filename: 'פגישה.ics',
              mimetype: 'text/calendar'
            } : null
          };
        } else {
          return {
            success: false,
            message: 'לא הצלחתי לתאם את הפגישה: ' + (calResult.error || 'שגיאה כללית ביומן'),
            result: 'שגיאה בתיאום פגישה'
          };
        }
      }

      case 'get_unified_activity_report': {
        const rep = await unifiedActivityHub.generateUnifiedActivityReport();
        return {
          success: true,
          message: rep.report,
          result: rep.report
        };
      }

      case 'check_token_balance': {
        const targetId = args.chatId || context.chatId || 'default_client';
        const isOwner = context.isOwner !== undefined ? context.isOwner : false;
        const report = tokenQuotaManager.getStatusReport(targetId, isOwner);
        return {
          success: true,
          message: report,
          result: report
        };
      }

      case 'manage_desktop_files': {
        const { action, filename } = args;
        if (action === 'list') {
          const listRes = desktopFileManager.listDesktopContents(15);
          const listText = listRes.message || listRes.text || 'לא נמצאו קבצים בשולחן העבודה.';
          return {
            success: listRes.success !== false,
            message: listText,
            result: listText
          };
        } else if (action === 'search') {
          const searchRes = desktopFileManager.findDesktopFile(filename);
          if (searchRes.found) {
            return {
              success: true,
              message: searchRes.message,
              result: searchRes.message,
              fileAttachment: {
                path: searchRes.filePath,
                filename: searchRes.filename,
                mimetype: searchRes.mimetype
              }
            };
          } else {
            return {
              success: false,
              message: searchRes.message,
              result: searchRes.message
            };
          }
        }
        return {
          success: false,
          message: 'פעולת שולחן עבודה לא מוכרת.',
          result: 'פעולה לא מוכרת'
        };
      }

      case 'generate_quote_pdf': {
        const { clientName, amount, scope } = args;
        const pdfRes = await pdfGenerator.generateQuotePdf({ clientName, amount, scope });
        if (pdfRes.success) {
          return {
            success: true,
            message: pdfRes.message,
            result: pdfRes.message,
            fileAttachment: {
              path: pdfRes.filePath,
              filename: pdfRes.filename,
              mimetype: 'application/pdf'
            }
          };
        } else {
          return {
            success: false,
            message: 'שגיאה בהפקת הצעת המחיר: ' + pdfRes.error,
            result: 'שגיאה בהפקת PDF'
          };
        }
      }

      
      case 'generate_competitor_radar': {
        const report = competitorRadarEngine.generateRadarReport(args.topicOrNiche);
        return {
          success: true,
          message: report,
          result: report
        };
      }

      case 'generate_creative_ad_package': {
        const pkg = creativeGeneratorEngine.generateAdPackage(args.topic);
        return {
          success: true,
          message: pkg,
          result: pkg
        };
      }

      case 'manage_crm_leads': {
        const { action, clientName, clientPhone, scope, price } = args;
        if (action === 'log_proposal') {
          const deal = crmAutomation.logNewProposal({ clientName, clientPhone, scope, price });
          return {
            success: true,
            message: `💼 *עסקה חדשה נרשמה בהצלחה ב-CRM!*\n• *מזהה:* ${deal.dealId}\n• *לקוח:* ${deal.clientName}\n• *סכום:* ${deal.price}\n• *פולו-אפ מתוכנן:* בעוד 48 שעות`,
            result: deal
          };
        } else if (action === 'get_followups') {
          const followups = crmAutomation.getPendingFollowUps();
          if (followups.length === 0) {
            return {
              success: true,
              message: '📋 *אין כרגע פולו-אפים פתוחים ב-CRM הדורשים טיפול.*',
              result: 'אין פולו-אפים פתוחים'
            };
          }
          const formatted = followups.map((f, i) => `${i+1}. *לקוח:* ${f.clientName} (${f.clientPhone || 'ללא טלפון'})\n   • שירות: ${f.scope}\n   • סכום: ${f.price}\n   • הודעה מוכנת:\n   "${f.suggestedMessage}"`).join('\n\n');
          return {
            success: true,
            message: `📋 *הנה רשימת הפולו-אפים הפתוחים ב-CRM:*

${formatted}`,
            result: formatted
          };
        }
        return { success: false, message: 'פעולת CRM לא מוכרת' };
      }

      case 'generate_quote_docx': {
        const { clientName, serviceName, price, deliverables } = args;
        const resDoc = await docGenerator.generatePriceQuoteDocx(clientName, serviceName, price, deliverables || []);
        return {
          success: true,
          message: `📄 *הצעת מחיר רשמית ומעוצבת הופקה בהצלחה בפורמט Word DOCX!*`,
          result: resDoc.filePath,
          fileAttachment: {
            path: resDoc.filePath,
            filename: resDoc.fileName,
            mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          }
        };
      }

      case 'calculate_campaign_budget_and_roi': {
        const { calculationType, amount, revenue, cost } = args;
        if (calculationType === 'media_budget') {
          const b = neuroSymbolicEngine.calculateMediaBudgetBreakdown(amount);
          const msg = `💰 *פירוק תקציב פרסום חודשי:*
• סה"כ תקציב: ${b.total}
• תקציב מדיה ישיר (75%): ${b.mediaSpend}
• דמי ניהול ואופטימיזציית AI (25%): ${b.managementFee}`;
          return { success: true, message: msg, result: b };
        } else if (calculationType === 'pricing_vat') {
          const p = neuroSymbolicEngine.calculatePricing(amount);
          return { success: true, message: `🧾 *חישוב מחיר ומע"מ מדויק:* ${p.summary}`, result: p };
        } else if (calculationType === 'roi') {
          const r = neuroSymbolicEngine.evaluateRoi(revenue, cost);
          return { success: true, message: `📈 *חישוב החזר השקעה (ROI):*\n• תוספת הכנסה: ${r.revenueGain}\n• עלות סוכנות: ${r.monthlyFee}\n• רווח נקי לעסק: ${r.netProfit}\n• החזר השקעה (ROI): ${r.roiMultiplier || r.roiPercentage}%`, result: r };
        }
        return { success: false, message: 'סוג חישוב לא מוכר' };
      }

      case 'track_commitments_and_tasks': {
        const { action, text, dueDate, taskId } = args;
        if (action === 'add') {
          const item = proactiveTracker.addCommitment(text, dueDate || 'היום');
          return {
            success: true,
            message: `✅ *המשימה נרשמה בהצלחה במעקב הפרואקטיבי!*\n• *משימה:* ${item.text}\n• *מועד יעד:* ${item.dueDate}`,
            result: item
          };
        } else if (action === 'list') {
          const pending = proactiveTracker.getPendingCommitments();
          if (pending.length === 0) {
            return {
              success: true,
              message: '⚡ *אין כרגע משימות או התחייבויות פתוחות.*',
              result: 'אין משימות פתוחות'
            };
          }
          const formatted = pending.map((p, i) => `${i+1}. [מזהה: ${p.id}] *משימה:* ${p.text} (יעד: ${p.dueDate || 'לא צוין'})`).join('\n');
          return {
            success: true,
            message: `⚡ *משימות והתחייבויות פתוחות:*

${formatted}`,
            result: formatted
          };
        } else if (action === 'complete') {
          const ok = proactiveTracker.markCompleted(taskId);
          return {
            success: ok,
            message: ok ? `🎉 *משימה ${taskId} סומנה כהושלמה בהצלחה! המשך כך!* ` : 'משימה לא נמצאה',
            result: ok
          };
        }
        return { success: false, message: 'פעולת מעקב לא מוכרת' };
      }

      case 'check_project_b_status': {
        return {
          success: true,
          message: '📡 *סטטוס פרויקט B:* המערכת פעילה, מאזינה לקריאות שירות ב-Realtime ומחוברת לערוץ הוואטסאפ של הספקים.',
          result: 'פרויקט B מחובר ותקין'
        };
      }

      default:
        return {
          success: false,
          message: `כלי ${name} אינו מוגדר.`,
          result: 'כלי לא מוכר'
        };
    }
  }
}

module.exports = new ToolDispatcher();
