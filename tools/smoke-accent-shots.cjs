const { withExtension } = require('./cdp-harness.cjs');
withExtension(async ({ open, ev, plusKey, shot, sleep }) => {
  const n = await open('newtab/newtab.html');
  await ev(n, "chrome.storage.local.set({ plusKey: " + JSON.stringify(plusKey) + ", ntWelcome: { done: true }, profile: { name: 'Sam' } })");
  await n.send('Page.reload'); await sleep(2500);
  await ev(n, "document.getElementById('lookBtn').click()"); await sleep(500);
  for (const [i, nm] of [[0, 'coral'], [2, 'mint'], [5, 'rose']]) {
    await ev(n, "document.querySelectorAll('.look-acc')[" + i + "].click()"); await sleep(700);
    await shot(n, process.env.TEMP + '\\accent-' + nm + '.png');
  }
  console.log('after coral->mint->rose, attr:', await ev(n, "document.documentElement.getAttribute('data-accent')"));
});
