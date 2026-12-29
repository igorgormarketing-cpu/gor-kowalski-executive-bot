const brain = require('./kowalski_brain');

async function testSeaPrompt() {
  console.log('Testing sea prompt with 25s timeout:');
  const res = await brain.processMessage('972525155598@s.whatsapp.net', 'קובלסקי, מה המצב בים גובה הגלים וחום היום בתל אביב?', true);
  console.log('\n=== KOWALSKI RESPONSE ===\n');
  console.log(res?.text);
}

testSeaPrompt().catch(console.error);
