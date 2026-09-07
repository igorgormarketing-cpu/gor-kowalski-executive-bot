/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI DESKTOP FILE MANAGER ENGINE
 * ==========================================================================
 * Provides secure, direct access to Igor's Desktop files to retrieve,
 * search, and send documents, images, spreadsheets, and archives via WhatsApp.
 */

const fs = require('fs');
const path = require('path');

class DesktopFileManager {
  constructor() {
    this.desktopPath = this.resolveDesktopPath();
    console.log(`📂 [DesktopManager] Resolved Desktop Path: "${this.desktopPath}"`);
  }

  resolveDesktopPath() {
    const candidates = [
      'C:\\Users\\igorg\\OneDrive\\Рабочий стол',
      'C:\\Users\\igorg\\Desktop',
      'C:\\Users\\igorg\\OneDrive\\Desktop',
      'C:\\Users\\igorg\\OneDrive\\שולחן העבודה'
    ];

    for (const p of candidates) {
      if (fs.existsSync(p)) return p;
    }
    return 'C:\\Users\\igorg\\OneDrive\\Рабочий стол';
  }

  getMimeType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const map = {
      '.pdf': 'application/pdf',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.doc': 'application/msword',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.xls': 'application/vnd.ms-excel',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.zip': 'application/zip',
      '.rar': 'application/x-rar-compressed',
      '.txt': 'text/plain; charset=utf-8',
      '.md': 'text/markdown; charset=utf-8',
      '.csv': 'text/csv; charset=utf-8',
      '.mp3': 'audio/mpeg',
      '.ogg': 'audio/ogg'
    };
    return map[ext] || 'application/octet-stream';
  }

  formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  /**
   * List files & folders on Desktop
   */
  listDesktopContents(limit = 15) {
    if (!fs.existsSync(this.desktopPath)) {
      return { success: false, message: 'לא נמצאה תיקיית שולחן העבודה במערכת.' };
    }

    try {
      const items = fs.readdirSync(this.desktopPath);
      const files = [];
      const folders = [];

      for (const item of items) {
        if (item.endsWith('.lnk') || item.startsWith('~$') || item === 'desktop.ini') continue;
        const fullPath = path.join(this.desktopPath, item);
        try {
          const stat = fs.statSync(fullPath);
          if (stat.isDirectory()) {
            folders.push(item);
          } else if (stat.isFile()) {
            files.push({
              name: item,
              size: this.formatFileSize(stat.size),
              mtime: stat.mtime
            });
          }
        } catch (e) {}
      }

      // Sort files by latest modification time
      files.sort((a, b) => b.mtime - a.mtime);

      let text = `📂 *קבצים ומסמכים בשולחן העבודה שלך:*\n\n`;
      text += `📄 *קבצים אחרונים:*\n`;
      files.slice(0, limit).forEach((f, idx) => {
        text += `  ${idx + 1}. ${f.name} (${f.size})\n`;
      });

      if (folders.length > 0) {
        text += `\n📁 *תיקיות מרכזיות:*\n`;
        folders.slice(0, 8).forEach(folder => {
          text += `  • ${folder}\n`;
        });
      }

      text += `\n💡 *איגור, רשום לי למשל:* "קובלסקי, שלח לי את הקובץ [שם הקובץ]" ואשלח לך אותו מיד לכאן! 🚀`;

      return { success: true, text };
    } catch (err) {
      return { success: false, message: 'שגיאה בקריאת שולחן העבודה: ' + err.message };
    }
  }

  /**
   * Search for a file on Desktop (including 1 level of subfolders)
   */
  findFile(query) {
    if (!fs.existsSync(this.desktopPath) || !query) return null;

    // Clean query words
    const cleanQ = query
      .replace(/(?:שלח|תשלח|תביא|קובץ|משולחן|שולחן|עבודה|העבודה|דסקטופ|desktop|בבקשה|לי|את|אתה|יכול|קובלסקי|קאבלסקי)/gi, '')
      .trim()
      .toLowerCase();

    if (!cleanQ) return null;

    const keywords = cleanQ.split(/\s+/).filter(w => w.length >= 2);
    const candidateFiles = [];

    const scan = (dir, depth = 0) => {
      try {
        const list = fs.readdirSync(dir);
        for (const item of list) {
          if (item.endsWith('.lnk') || item.startsWith('~$') || item === 'desktop.ini' || item === 'node_modules') continue;
          const full = path.join(dir, item);
          const stat = fs.statSync(full);
          if (stat.isFile()) {
            candidateFiles.push({
              name: item,
              path: full,
              size: stat.size,
              mtime: stat.mtime
            });
          } else if (stat.isDirectory() && depth === 0) {
            // Scan 1 subfolder level deep
            scan(full, depth + 1);
          }
        }
      } catch (e) {}
    };

    scan(this.desktopPath, 0);

    // Score candidates
    const scored = candidateFiles.map(file => {
      const lowerName = file.name.toLowerCase();
      let score = 0;

      // Exact phrase match
      if (lowerName.includes(cleanQ)) score += 100;

      // Individual keyword matches
      for (const kw of keywords) {
        if (lowerName.includes(kw)) score += 25;
      }

      return { ...file, score };
    }).filter(f => f.score > 0);

    scored.sort((a, b) => b.score - a.score || b.mtime - a.mtime);

    if (scored.length === 0) return null;

    const top = scored[0];
    return {
      found: true,
      file: {
        path: top.path,
        filename: top.name,
        mimetype: this.getMimeType(top.name),
        sizeFormatted: this.formatFileSize(top.size)
      },
      alternatives: scored.slice(1, 4).map(s => s.name)
    };
  }

  isDesktopRequest(text) {
    if (!text) return false;
    const lower = text.toLowerCase();
    const hasDesktopKeyword = lower.includes('שולחן עבודה') || lower.includes('שולחן העבודה') || lower.includes('דסקטופ') || lower.includes('desktop');
    const hasSendFile = (lower.includes('שלח לי') || lower.includes('תשלח לי') || lower.includes('תביא לי') || lower.includes('תעביר לי')) &&
                        (lower.includes('קובץ') || lower.includes('מסמך') || lower.includes('הצעה') || lower.includes('וורד') || lower.includes('pdf') || lower.includes('אקסל') || lower.includes('תמונה') || lower.includes('זיפ'));
    
    return hasDesktopKeyword || hasSendFile;
  }
}

module.exports = new DesktopFileManager();
