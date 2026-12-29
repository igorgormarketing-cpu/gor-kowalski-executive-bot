/**
 * ==========================================================================
 * GOR MARKETING - KOWALSKI VOICE RESPONSE & AUDIO TTS ENGINE (NEURAL EDITION)
 * ==========================================================================
 * Synthesizes clear, natural Hebrew speech for WhatsApp Voice Notes (PTT).
 * Uses high-fidelity Neural TTS (he-IL-AvriNeural) for 100% audible, clear playback.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

class VoiceResponseEngine {
  constructor() {
    this.audioDir = path.join(__dirname, '..', 'temp_audio');
    if (!fs.existsSync(this.audioDir)) {
      fs.mkdirSync(this.audioDir, { recursive: true });
    }
    this.audioCache = new Map();
  }

  cleanTextForSpeech(text) {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/[*_~`#|>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/₪\s?(\d+)/g, '$1 שקלים')
      .replace(/(\d+)\s*דק[׳']/g, '$1 דקות')
      .replace(/360°/g, 'שלוש מאות ושישים מעלות')
      .replace(/\bTWIN\b/gi, 'טְוִוין')
      .replace(/\bCRM\b/gi, 'סי אר אם')
      .replace(/\bAI\b/g, 'איי איי')
      .replace(/\bSEO\b/gi, 'אס אי או')
      .replace(/\bPPC\b/gi, 'פי פי סי')
      .replace(/\bROI\b/gi, 'אר או איי')
      .replace(/\bSMS\b/gi, 'אס אמ אס')
      .replace(/\bPDF\b/gi, 'פי די אף')
      .replace(/\bWhatsApp\b/gi, 'וואטסאפ')
      .replace(/\bAPK\b/gi, 'איי פי קיי')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/[·•—–]/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async synthesizeVoiceNote(text) {
    const clean = this.cleanTextForSpeech(text);
    if (!clean) return null;

    const cacheKey = crypto.createHash('md5').update(clean).digest('hex');
    if (this.audioCache.has(cacheKey)) {
      const cachedPath = this.audioCache.get(cacheKey);
      if (fs.existsSync(cachedPath)) {
        return {
          success: true,
          filePath: cachedPath,
          buffer: fs.readFileSync(cachedPath),
          mimetype: 'audio/mp4',
          ptt: true
        };
      }
    }

    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata('he-IL-AvriNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

      const timestamp = Date.now();
      const targetFilename = 'voice_kowalski_' + timestamp + '.mp3';
      const targetPath = path.join(this.audioDir, targetFilename);

      const res = await tts.toFile(this.audioDir, clean);
      if (res && res.audioFilePath && fs.existsSync(res.audioFilePath)) {
        if (res.audioFilePath !== targetPath) {
          fs.renameSync(res.audioFilePath, targetPath);
        }

        const buffer = fs.readFileSync(targetPath);
        if (buffer && buffer.length > 500) {
          this.audioCache.set(cacheKey, targetPath);
          return {
            success: true,
            filePath: targetPath,
            buffer: buffer,
            mimetype: 'audio/mp4',
            ptt: true
          };
        }
      }
      return null;
    } catch (err) {
      console.error('❌ [VoiceResponseEngine Neural Error]:', err.message);
      return null;
    }
  }
}

module.exports = new VoiceResponseEngine();