// What happens when an accent colour is picked on the new tab (with a Plus key).
const { withExtension } = require('./cdp-harness.cjs');
withExtension(async ({ open, ev, plusKey, shot, sleep }) => {
  const n = await open('newtab/newtab.html');
  await ev(n, "chrome.storage.local.set({ plusKey: " + JSON.stringify(plusKey) + ", ntWelcome: { done: true }, profile: { name: 'Sam' } })");
  await n.send('Page.reload'); await sleep(2500);
  console.log('customise button:', await ev(n, "(document.querySelector('#lookBtn, .look-btn, [aria-label*=Customi]')||{}).id || 'not found'"));
  await ev(n, "(document.querySelector('#lookBtn, .look-btn, [aria-label*=Customi]')||{click(){}}).click()"); await sleep(600);
  console.log('accent swatches:', await ev(n, "document.querySelectorAll('.look-acc').length"));
  console.log('before:', await ev(n, "JSON.stringify({attr: document.documentElement.getAttribute('data-accent'), acc: getComputedStyle(document.documentElement).getPropertyValue('--acc')})"));
  await ev(n, "document.querySelectorAll('.look-acc')[2].click()"); await sleep(900);
  console.log('after click #3:', await ev(n, "JSON.stringify({attr: document.documentElement.getAttribute('data-accent'), acc: getComputedStyle(document.documentElement).getPropertyValue('--acc'), on: [...document.querySelectorAll('.look-acc')].map(b=>b.classList.contains('on')), lock: !!document.querySelector('.plus-lock'), prof: null})"));
  console.log('saved profile accent:', await ev(n, "chrome.storage.local.get('profile').then(r=>r.profile && r.profile.accent)"));
  console.log('focus button colour:', await ev(n, "(function(){var b=document.querySelector('.focus-btn, #focusBtn'); return b? getComputedStyle(b).backgroundColor+' / '+getComputedStyle(b).color : 'none'})()"));
  await shot(n, process.env.TEMP + '\\accent-after.png');
});
