/**
 * ==========================================================================
 * GOR MARKETING - GOOGLE CALENDAR DIRECT CLOUD SYNC
 * ==========================================================================
 * Direct REST API injection and reading to/from user's Google Calendar via OAuth2 Refresh Token.
 * Zero-click, instant cloud event creation and schedule inspection.
 */
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'google_auth_config.json');
const TOKENS_PATH = path.join(__dirname, '..', 'data', 'google_tokens.json');

class CalendarCloudSync {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = 0;
  }

  isConfigured() {
    return fs.existsSync(CONFIG_PATH) && fs.existsSync(TOKENS_PATH);
  }

  async getValidAccessToken() {
    if (!this.isConfigured()) return null;

    const now = Date.now();
    if (this.accessToken && now < this.tokenExpiry - 60000) {
      return this.accessToken;
    }

    try {
      const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      const tokens = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));

      if (!tokens.refresh_token) {
        console.warn('[CalendarCloudSync] No refresh_token found in tokens file');
        return tokens.access_token || null;
      }

      const res = await axios.post('https://oauth2.googleapis.com/token', {
        client_id: config.client_id,
        client_secret: config.client_secret,
        refresh_token: tokens.refresh_token,
        grant_type: 'refresh_token'
      });

      this.accessToken = res.data.access_token;
      this.tokenExpiry = now + (res.data.expires_in || 3600) * 1000;

      // Update stored access token
      tokens.access_token = this.accessToken;
      fs.writeFileSync(TOKENS_PATH, JSON.stringify(tokens, null, 2), 'utf8');

      return this.accessToken;
    } catch (err) {
      console.error('[CalendarCloudSync] Token Refresh Error:', err.response?.data || err.message);
      return null;
    }
  }

  async listEvents({ timeMin = new Date().toISOString(), maxResults = 10 } = {}) {
    try {
      const token = await this.getValidAccessToken();
      if (!token) {
        return { success: false, error: 'NO_AUTH_TOKEN', message: 'חסר מפתח אישור לחשבון גוגל יומן (יש לבצע אימות חד פעמי)' };
      }

      const response = await axios.get('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          timeMin: timeMin,
          maxResults: maxResults,
          singleEvents: true,
          orderBy: 'startTime'
        }
      });

      const events = (response.data.items || []).map(item => ({
        id: item.id,
        title: item.summary || 'אירוע ללא כותרת',
        description: item.description || '',
        location: item.location || '',
        start: item.start?.dateTime || item.start?.date,
        end: item.end?.dateTime || item.end?.date,
        link: item.htmlLink
      }));

      return {
        success: true,
        count: events.length,
        events: events
      };
    } catch (err) {
      console.error('[CalendarCloudSync] List Events Error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error?.message || err.message
      };
    }
  }

  async insertEvent({ title, description, location, startDate, durationMinutes = 45 }) {
    try {
      const token = await this.getValidAccessToken();
      if (!token) {
        return { success: false, error: 'NO_AUTH_TOKEN', message: 'חסר מפתח אישור לחשבון גוגל יומן (יש לבצע אימות חד פעמי)' };
      }

      const start = new Date(startDate);
      const end = new Date(start.getTime() + durationMinutes * 60000);

      const eventPayload = {
        summary: title || 'פגישה - GOR MARKETING',
        description: description || 'תיאום פגישה מול איגור גורלקין',
        location: location || '',
        start: {
          dateTime: start.toISOString(),
          timeZone: 'Asia/Jerusalem'
        },
        end: {
          dateTime: end.toISOString(),
          timeZone: 'Asia/Jerusalem'
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: 30 },
            { method: 'popup', minutes: 10 }
          ]
        }
      };

      const response = await axios.post(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        eventPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('🎉 [CalendarCloudSync] Event inserted directly to Google Calendar! ID:', response.data.id);
      return {
        success: true,
        eventId: response.data.id,
        htmlLink: response.data.htmlLink,
        title: response.data.summary
      };
    } catch (err) {
      console.error('[CalendarCloudSync] Insert Event Error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error?.message || err.message
      };
    }
  }
}

module.exports = new CalendarCloudSync();
