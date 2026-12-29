const kowalski = require('./kowalski_brain');
async function test() {
    console.log('Testing kowalski.processMessage:');
    try {
        const res = await kowalski.processMessage('120363326175789328@g.us', 'קובלסקי אתה פה ?', true);
        console.log('Result:', JSON.stringify(res, null, 2));
    } catch(e) {
        console.error('Error:', e);
    }
}
test();
