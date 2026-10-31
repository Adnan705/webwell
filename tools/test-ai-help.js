// node tools/test-ai-help.js : the Ask WebWell assistant's guide and prompt.
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..');
let fails = 0; const ok = (n, f) => { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + e.message); } };
const { WW_HELP } = require('../lib/help.js');
global.WW_HELP = WW_HELP;
global.dayKey = () => 'x'; global.categoryOf = () => 'neutral'; global.fmtDur = () => '0m'; global.fmtDurShort = () => '0m';
const ai = require('../lib/ai.js');

ok('the guide is a sensible size and has no em dashes', () => { assert(WW_HELP.length > 3000 && WW_HELP.length < 12000, 'length ' + WW_HELP.length); assert(!/\u2014/.test(WW_HELP)); });
ok('the prompt carries the guide, the stats, the question and who the user is', () => {
  const p = ai.buildAskPrompt('Today: 1h', [{ role: 'user', text: 'hi' }], 'How do I block a website?', { plus: false });
  assert(p.includes('HOW TO BLOCK A WEBSITE') && p.includes('Always blocked') && p.includes('Today: 1h') && p.includes('How do I block a website?') && p.includes('WebWell Plus: not unlocked') && p.includes('User: hi'));
});
ok('it still works with the old three arguments', () => { const p = ai.buildAskPrompt('s', [], 'q'); assert(p.includes('--- guide to WebWell ---') && !p.includes('this user')); });
ok('the instructions allow help questions and forbid inventing features', () => { assert(/HOW TO USE WEBWELL/.test(ai.AI_SYSTEM) && /Never invent features/.test(ai.AI_SYSTEM) && /Plus feature/.test(ai.AI_SYSTEM)); });

// every screen or button name the guide mentions must exist in the extension, so the guide cannot drift from the product
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (/^(node_modules|website|tools|store-listing|\.git|_metadata|fonts|rules|icons)$/.test(f.name)) continue; const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(js|html)$/.test(f.name) && f.name !== 'help.js') files.push(p); } })(ROOT);
const code = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
const labels = ['Always blocked', 'Adult content filter', 'Short videos', 'Mindful pause', 'Parent PIN', 'Start focusing', 'Track my browsing', 'Idle timeout', 'Turn on tracking', 'Daily limit (minutes)',
  'Gemini API key', 'AI features', 'Welcome tour', 'Report a bug', 'Unlock Plus', 'Go Plus', 'Export data', 'Import data', 'Delete browsing history', 'Reset WebWell completely', 'Your name', 'Dark mode', 'Garden', 'Tasks',
  'Customise', 'Distracting', 'Productive', 'Neutral', 'Open dashboard', 'Block schedules', 'Strict focus mode', 'Intent check', 'Earn your break', 'Focus presets', 'Mixer', '24-hour clock'];
labels.forEach(l => ok('"' + l + '" exists in the product', () => assert(code.includes(l), 'not found in the extension code')));
ok('every label the guide quotes in double quotes is checked above', () => {
  const quoted = [...WW_HELP.matchAll(/"([^"]{3,40})"/g)].map(m => m[1]).filter(q => !/[?]/.test(q));
  const missing = quoted.filter(q => !labels.includes(q) && !code.includes(q));
  assert.deepStrictEqual(missing, []);
});
console.log(fails ? fails + ' FAILED' : 'All checks passed'); process.exit(fails ? 1 : 0);
