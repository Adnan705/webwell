const { withExtension } = require('./cdp-harness.cjs');
withExtension(async ({ open, ev, shot, sleep }) => {
  const d = await open('dashboard/dashboard.html#ask');
  await ev(d, "chrome.storage.local.set({ aiKey: 'test-key-123' })");
  await ev(d, "renderedViews.clear(); renderAsk()"); await sleep(800);
  await ev(d, "window.__bodies = []; chrome.permissions.contains = async () => true; const of = window.fetch; window.fetch = async (u, o) => { if (String(u).includes('generativelanguage')) { window.__bodies.push(JSON.parse(o.body).contents[0].parts[0].text); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '1. Open the Dashboard and go to Protect.\\n2. Under Always blocked, add the site.' }] } }] })); } return of(u, o); }; 0");
  console.log('suggestions:', await ev(d, "[...document.querySelectorAll('#view-ask .fchip')].map(b => b.textContent).join(' | ')"));
  console.log('greeting:', await ev(d, "document.querySelector('#view-ask .msg.ai').textContent"));
  await ev(d, "[...document.querySelectorAll('#view-ask .fchip')].find(b => /block a website/.test(b.textContent)).click()"); await sleep(1500);
  const body = await ev(d, "window.__bodies[0] || ''");
  console.log('request sent to Google contains the guide:', /HOW TO BLOCK A WEBSITE/.test(body), '| the question:', /How do I block a website\?/.test(body), '| plus context:', /WebWell Plus: (not )?unlocked/.test(body), '| prompt chars:', body.length);
  console.log('reply shown:', await ev(d, "[...document.querySelectorAll('#view-ask .msg.ai')].pop().textContent.slice(0, 70)"));
  await shot(d, process.env.TEMP + '\\ask-help.png');
});
