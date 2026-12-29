const brain = require('./kowalski_brain');

async function testSeaPrompt() {
  console.log('Testing sea prompt with new Brain:');
  const res = await brain.processMessage('972525155598@s.whatsapp.net', 'קובלסקי, מה המצב בים גובה הגלים וחום היום?', true);
  console.log('\n=== KOWALSKI RESPONSE ===\n');
  console.log(res?.text);
  console.log('File attachments:', res?.fileAttachments?.length);
}

testSeaPrompt().catch(console.error);
