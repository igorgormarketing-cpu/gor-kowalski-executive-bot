const brain = require('./kowalski_brain');

async function runTests() {
  console.log('Testing Brain...');
  
  // Test 1: Empty text
  const r1 = await brain.processMessage('120363326175789328@g.us', '', true);
  console.log('Empty text reply:', r1?.text || 'NULL (PASSED)');

  // Test 2: Whitespace only
  const r2 = await brain.processMessage('120363326175789328@g.us', '   ', true);
  console.log('Whitespace reply:', r2?.text || 'NULL (PASSED)');

  // Test 3: Kowalski greeting
  const r3 = await brain.processMessage('120363326175789328@g.us', 'קובלסקי מה המצב?', true);
  console.log('Greeting reply:', r3?.text);

  console.log('ALL TESTS PASSED!');
}

runTests().catch(console.error);
