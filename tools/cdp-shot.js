/* Headless Chrome screenshot with true device emulation.
   Usage: node tools/cdp-shot.js <url> <out.png> [width] [height] [loginExpression]
   Needs only Node 18+ (global fetch + WebSocket). Windows default Chrome path. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9334 + Math.floor(Math.random() * 200);
const PROFILE = path.join(process.env.TEMP, 'npps-cdp-' + Date.now());

const [url, out, wArg, hArg, loginExpr] = process.argv.slice(2);
const width = Number(wArg || 390);
const height = Number(hArg || 844);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
  '--hide-scrollbars', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${PROFILE}`, 'about:blank'
], { stdio: 'ignore' });

async function main() {
  let target = null;
  for (let i = 0; i < 60 && !target; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
      if (res.ok) target = await res.json();
    } catch (e) { /* not up yet */ }
    if (!target) await sleep(200);
  }
  if (!target) throw new Error('Chrome DevTools endpoint did not start');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message));
      else p.resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 2, mobile: true,
    screenWidth: width, screenHeight: height
  });
  await send('Page.navigate', { url });
  await sleep(1800);

  if (loginExpr) {
    await send('Runtime.evaluate', { expression: loginExpr, awaitPromise: true });
    await sleep(900);
  }

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));

  ws.close();
  chrome.kill();
  console.log('saved ' + out + ' (' + width + 'x' + height + ')');
}

main().catch((err) => {
  console.error('ERROR: ' + err.message);
  try { chrome.kill(); } catch (e) {}
  process.exit(1);
});
