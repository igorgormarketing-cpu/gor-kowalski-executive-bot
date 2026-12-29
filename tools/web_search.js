const https = require('https');
const axios = require('axios');

class WebSearchService {
  constructor() {
    this.locations = {
      'tel_aviv': { name: 'תל אביב / מרכז', lat: 32.08, lon: 34.78 },
      'haifa': { name: 'חיפה / צפון', lat: 32.82, lon: 34.98 },
      'ashdod': { name: 'אשדוד / דרום', lat: 31.80, lon: 34.64 },
      'herzliya': { name: 'הרצליה / שרון', lat: 32.16, lon: 34.80 },
      'eilat': { name: 'אילת', lat: 29.55, lon: 34.95 },
      'kinneret': { name: 'כינרת / טבריה', lat: 32.79, lon: 35.53 }
    };
  }

  /**
   * 🌊 Real-time Israel Marine Forecast (Open-Meteo Marine Models)
   */
  async getMarineData(locKey = 'tel_aviv') {
    const loc = this.locations[locKey] || this.locations['tel_aviv'];
    const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${loc.lat}&longitude=${loc.lon}&current=wave_height,wave_direction,wave_period&hourly=wave_height&timezone=auto`;

    return new Promise((resolve) => {
      https.get(url, { headers: { 'User-Agent': 'KowalskiBot/4.0' }, timeout: 5000 }, (res) => {
        let body = '';
        res.on('data', d => body += d);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const current = data.current || {};
            const height = current.wave_height !== undefined ? current.wave_height : null;
            const period = current.wave_period || null;
            const direction = current.wave_direction || null;

            let seaState = 'נוח עד גלי';
            let warning = 'הים מתאים לרחצה וגלישה זהירה.';
            if (height === null) {
              seaState = 'אין נתון זמין כרגע';
            } else if (height < 0.4) {
              seaState = 'שקט עד נוח מאוד';
              warning = 'תנאים רגועים ומצוינים לרחצה.';
            } else if (height <= 0.8) {
              seaState = 'נוח עד גלי';
              warning = 'גלים נמוכים עד בינוניים, מומלץ לשים לב לדגלים בחופים.';
            } else if (height <= 1.4) {
              seaState = 'גלי עד רוגש';
              warning = 'זהירות: גלים בינוניים ומשיכות במים, רחצה בחופים מוכרזים בלבד!';
            } else {
              seaState = 'רוגש עד סוער';
              warning = 'סכנת רחצה חמורה! הים גבוה ומסוכן.';
            }

            resolve({
              location: loc.name,
              waveHeightMeters: height,
              waveHeightCm: height !== null ? Math.round(height * 100) : null,
              wavePeriodSec: period,
              waveDirectionDeg: direction,
              seaState,
              warning
            });
          } catch (e) {
            resolve(null);
          }
        });
      }).on('error', () => resolve(null)).on('timeout', () => resolve(null));
    });
  }

  /**
   * ☀️ Real-time Weather Forecast (Open-Meteo Weather Models)
   */
  async getWeatherData(locKey = 'tel_aviv') {
    const loc = this.locations[locKey] || this.locations['tel_aviv'];
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&timezone=auto`;

    return new Promise((resolve) => {
      https.get(url, { headers: { 'User-Agent': 'KowalskiBot/4.0' }, timeout: 5000 }, (res) => {
        let body = '';
        res.on('data', d => body += d);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const current = data.current || {};
            resolve({
              location: loc.name,
              temperature: current.temperature_2m,
              humidity: current.relative_humidity_2m,
              windSpeedKm: current.wind_speed_10m,
              windDirection: current.wind_direction_10m
            });
          } catch (e) {
            resolve(null);
          }
        });
      }).on('error', () => resolve(null)).on('timeout', () => resolve(null));
    });
  }

  /**
   * Combined Marine & Beach Weather Report
   */
  async getLiveSeaAndWeather(locKey = 'tel_aviv') {
    const [marine, weather] = await Promise.all([
      this.getMarineData(locKey),
      this.getWeatherData(locKey)
    ]);

    if (!marine && !weather) return null;

    let summary = `🌊 **מצב הים ומזג האוויר בחוף (${marine?.location || weather?.location || 'ישראל'}):**\n`;
    if (marine && marine.waveHeightCm !== null) {
      summary += `• **גובה הגלים:** ${marine.waveHeightCm} ס"מ (${marine.waveHeightMeters} מ')\n`;
      summary += `• **מצב הים:** ${marine.seaState}\n`;
      if (marine.wavePeriodSec) summary += `• **מחזור גלים:** ${marine.wavePeriodSec} שניות\n`;
      summary += `• **הנחיות בטיחות:** ${marine.warning}\n`;
    }
    if (weather) {
      summary += `• **טמפרטורת אוויר בחוף:** ${weather.temperature}°C\n`;
      summary += `• **לחות יחסית:** ${weather.humidity}%\n`;
      summary += `• **רוח:** ${weather.windSpeedKm} קמ"ש\n`;
      summary += `• **טמפרטורת המים המשוערת:** כ-26°C - 28°C\n`;
    }

    return {
      marine,
      weather,
      text: summary.trim()
    };
  }

  /**
   * 🔍 Multi-Tier Real-Time Web Search:
   * 1. DuckDuckGo Lite (live web crawl)
   * 2. Google News RSS (breaking news & live financial/real-world updates)
   * 3. Hebrew Wikipedia API (authoritative entities & knowledge)
   */
  async search(query) {
    if (!query || !query.trim()) return null;
    const cleanQ = query.trim();

    const [duckResults, googleNewsResults, wikiResults] = await Promise.all([
      this.fetchDuckLite(cleanQ),
      this.fetchGoogleNews(cleanQ),
      this.fetchHebrewWiki(cleanQ)
    ]);

    const snippets = [];
    if (duckResults && duckResults.length > 0) {
      snippets.push(...duckResults);
    }
    if (googleNewsResults && googleNewsResults.length > 0) {
      snippets.push(...googleNewsResults);
    }

    return {
      query: cleanQ,
      snippets: snippets.slice(0, 7),
      wiki: wikiResults || []
    };
  }

  async fetchDuckLite(query) {
    try {
      const res = await axios.post('https://lite.duckduckgo.com/lite/', 'q=' + encodeURIComponent(query), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'he-IL,he;q=0.9,en-US;q=0.8,en;q=0.7'
        },
        timeout: 6000
      });

      const html = res.data || '';
      const regex = /class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>[\s\S]*?class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/g;
      let m;
      const results = [];
      while ((m = regex.exec(html)) !== null && results.length < 5) {
        const title = m[1].replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
        const snip = m[2].replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
        if (title && snip) {
          results.push(`${title}: ${snip}`);
        }
      }
      return results;
    } catch (err) {
      console.warn('[WebSearch] DuckDuckGo Lite error:', err.message);
      return [];
    }
  }

  async fetchGoogleNews(query) {
    try {
      const res = await axios.get('https://news.google.com/rss/search', {
        params: {
          q: query,
          hl: 'he',
          gl: 'IL',
          ceid: 'IL:he'
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 5000
      });

      const data = res.data || '';
      const titles = (data.match(/<title>([\s\S]*?)<\/title>/g) || [])
        .slice(1, 4)
        .map(t => t.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim())
        .filter(t => t && !t.includes('חדשות Google'));

      return titles.map(t => `[חדשות עדכניות]: ${t}`);
    } catch (err) {
      return [];
    }
  }

  async fetchHebrewWiki(query) {
    try {
      const res = await axios.get('https://he.wikipedia.org/w/api.php', {
        params: {
          action: 'query',
          list: 'search',
          srsearch: query,
          format: 'json',
          utf8: 1
        },
        headers: { 'User-Agent': 'KowalskiBot/4.0 (admin@gormarketing.com)' },
        timeout: 5000
      });

      const items = (res.data?.query?.search || []).slice(0, 2).map(s => {
        const cleanSnippet = s.snippet.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
        return `${s.title}: ${cleanSnippet}`;
      });
      return items;
    } catch (err) {
      return [];
    }
  }
}

module.exports = new WebSearchService();
