const https = require('https');
const http = require('http');

class WebSearchService {
  /**
   * Universal Live Search across Google News, DuckDuckGo & Hebrew Knowledge Engine
   */
  async search(query) {
    if (!query || !query.trim()) return null;
    const cleanQ = query.trim();

    try {
      const [newsResults, duckResults, wikiResults] = await Promise.all([
        this.fetchGoogleLive(cleanQ),
        this.fetchDuckDuckGo(cleanQ),
        this.fetchHebrewWiki(cleanQ)
      ]);

      const combined = {
        query: cleanQ,
        timestamp: new Date().toISOString(),
        liveHeadlines: newsResults || [],
        instantAnswer: duckResults?.abstract || null,
        instantUrl: duckResults?.url || null,
        knowledgeSnippets: wikiResults || []
      };

      return combined;
    } catch (e) {
      console.warn('[WebSearch Error]', e.message);
      return { query: cleanQ, error: e.message };
    }
  }

  /**
   * Google Live RSS / Search
   */
  fetchGoogleLive(query) {
    return new Promise((resolve) => {
      const path = `/rss/search?q=${encodeURIComponent(query)}&hl=he&gl=IL&ceid=IL:he`;
      const req = https.get({
        hostname: 'news.google.com',
        path,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        },
        timeout: 4000
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          const items = [...body.matchAll(/<title>([\s\S]*?)<\/title>/g)]
            .slice(2, 6)
            .map(m => m[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim());
          resolve(items);
        });
      });
      req.on('error', () => resolve([]));
      req.on('timeout', () => { req.destroy(); resolve([]); });
    });
  }

  /**
   * DuckDuckGo Instant Knowledge API
   */
  fetchDuckDuckGo(query) {
    return new Promise((resolve) => {
      const path = `/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
      const req = https.get({
        hostname: 'api.duckduckgo.com',
        path,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        },
        timeout: 4000
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            resolve({
              abstract: data.AbstractText || null,
              source: data.AbstractSource || null,
              url: data.AbstractURL || null
            });
          } catch(e) {
            resolve(null);
          }
        });
      });
      req.on('error', () => resolve(null));
      req.on('timeout', () => { req.destroy(); resolve(null); });
    });
  }

  /**
   * Hebrew Wikipedia & Open Knowledge API
   */
  fetchHebrewWiki(query) {
    return new Promise((resolve) => {
      const path = `/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=3&namespace=0&format=json`;
      const req = https.get({
        hostname: 'he.wikipedia.org',
        path,
        headers: {
          'User-Agent': 'KowalskiBot/1.0 (admin@gormarketing.com)'
        },
        timeout: 4000
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const titles = data[1] || [];
            const urls = data[3] || [];
            const snippets = titles.map((t, idx) => `${t} (${urls[idx] || ''})`);
            resolve(snippets);
          } catch(e) {
            resolve([]);
          }
        });
      });
      req.on('error', () => resolve([]));
      req.on('timeout', () => { req.destroy(); resolve([]); });
    });
  }

  /**
   * Format search results into a clean prompt injection for AI
   */
  formatForAI(searchData) {
    if (!searchData) return '';
    let text = `\n[📡 תוצאות חיפוש עדכניות מהרשת בזמן אמת עבור: "${searchData.query}"]:\n`;
    if (searchData.liveHeadlines && searchData.liveHeadlines.length > 0) {
      text += `• כותרות וחדשות חיות:\n  - ${searchData.liveHeadlines.join('\n  - ')}\n`;
    }
    if (searchData.instantAnswer) {
      text += `• מידע ישיר: ${searchData.instantAnswer}\n`;
    }
    if (searchData.knowledgeSnippets && searchData.knowledgeSnippets.length > 0) {
      text += `• מקורות ידע: ${searchData.knowledgeSnippets.join(', ')}\n`;
    }
    return text;
  }
}

module.exports = new WebSearchService();
