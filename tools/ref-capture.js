/* Capture a reference site's rendered text + screenshot.
   Usage: node tools/ref-capture.js <url> <out.png> [width] [height] */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9700 + Math.floor(Math.random() * 200);
const PROFILE = path.join(process.env.TEMP, 'npps-ref-' + Date.now());
const [url, out, wArg, hArg] = process.argv.slice(2);
const width = Number(wArg || 1360);
const height = Number(hArg || 1000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
  '--hide-scrollbars', '--remote-debugging-port=' + PORT,
  '--user-data-dir=' + PROFILE, '--window-size=' + width + ',' + height,
  'about:blank'
], { stdio: 'ignore' });

async function main() {
  let target = null;
  for (let i = 0; i < 80 && !target; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
      if (res.ok) target = await res.json();
    } catch (e) { /* not up */ }
    if (!target) await sleep(200);
  }
  if (!target) throw new Error('Chrome did not start');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(5000);

  const res = await send('Runtime.evaluate', {
    expression: `(() => {
      const pick = s => Array.from(document.querySelectorAll(s)).map(e => (e.innerText || '').replace(/\\s+/g, ' ').trim()).filter(Boolean);
      return {
        title: document.title,
        headings: pick('h1,h2,h3').slice(0, 60),
        nav: pick('nav a, header a').slice(0, 40),
        text: (document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 6000)
      };
    })()`,
    returnByValue: true
  });
  console.log(JSON.stringify(res.result && res.result.value, null, 2));

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('screenshot: ' + out);

  ws.close(); chrome.kill();
}

main().catch((e) => {
  console.error('ERROR: ' + e.message);
  try { chrome.kill(); } catch (e2) {}
  process.exit(1);
});
