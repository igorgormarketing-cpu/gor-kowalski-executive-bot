const http = require('http');
const url = require('url');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'google_auth_config.json');
const TOKENS_PATH = path.join(__dirname, '..', 'data', 'google_tokens.json');

if (!fs.existsSync(CONFIG_PATH)) {
  console.error('Config file not found:', CONFIG_PATH);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const PORT = 3000;
const REDIRECT_URI = 'http://localhost:' + PORT + '/oauth2callback';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events'
].join(' ');

const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' +
  'client_id=' + encodeURIComponent(config.client_id) +
  '&redirect_uri=' + encodeURIComponent(REDIRECT_URI) +
  '&response_type=code' +
  '&scope=' + encodeURIComponent(SCOPES) +
  '&access_type=offline' +
  '&prompt=consent';

console.log('====================================================');
console.log('GOOGLE CALENDAR ONE-CLICK AUTHORIZATION');
console.log('====================================================');
console.log('Please open this URL in your browser:');
console.log(authUrl);
console.log('====================================================');

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = url.parse(req.url, true);
    if (parsedUrl.pathname === '/oauth2callback' || parsedUrl.pathname === '/' || parsedUrl.pathname === '') {
      const code = parsedUrl.query.code;
      const error = parsedUrl.query.error;

      if (error) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1 style="color:red; direction:rtl; text-align:center;">שגיאת אימות: ' + error + '</h1>');
        console.error('OAuth error from Google:', error);
        return;
      }

      if (code) {
        console.log('🎉 Received auth code from Google! Exchanging for tokens...');

        const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
          code: code,
          client_id: config.client_id,
          client_secret: config.client_secret,
          redirect_uri: REDIRECT_URI,
          grant_type: 'authorization_code'
        });

        const tokenData = tokenResponse.data;
        fs.writeFileSync(TOKENS_PATH, JSON.stringify(tokenData, null, 2), 'utf8');

        console.log('✅ SUCCESS! Tokens saved permanently to', TOKENS_PATH);

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(
          '<div style="font-family: system-ui, sans-serif; text-align: center; margin-top: 80px; direction: rtl;">' +
            '<h1 style="color: #1b5e20; font-size: 32px;">🎉 החיבור ליומן גוגל הושלם בהצלחה!</h1>' +
            '<p style="font-size: 20px; color: #2e7d32;">קובלסקי מחובר כעת ישירות לחשבון Google Calendar שלך.</p>' +
            '<p style="font-size: 16px; color: #555;">כל פגישה שתתאם תסונכרן ישירות לענן גוגל ולנייד שלך בזמן אמת.</p>' +
            '<p style="font-size: 18px; color: #1565c0; font-weight: bold; margin-top: 30px;">אפשר לסגור את החלון הזה ולחזור לוואטסאפ! 🚀</p>' +
          '</div>'
        );

        setTimeout(() => {
          server.close();
          console.log('OAuth server closed cleanly.');
          process.exit(0);
        }, 3000);
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2 style="direction:rtl; text-align:center; font-family:sans-serif; margin-top:50px;">שרת האימות של קובלסקי ממתין לאישור מגוגל...</h2>');
    } else {
      res.writeHead(404);
      res.end();
    }
  } catch (err) {
    console.error('Error handling oauth callback:', err.response?.data || err.message);
    res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1 style="color:red; direction:rtl; text-align:center;">שגיאה בעיבוד הטוקן: ' + err.message + '</h1>');
  }
});

server.listen(PORT, () => {
  console.log('OAuth server running on http://localhost:' + PORT);
});
