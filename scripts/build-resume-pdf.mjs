#!/usr/bin/env node
/**
 * Prints the live /resume/ page to the downloadable PDF and captures its share image,
 * so both come from the same source as the page (app/src/lib/content/resume.ts).
 * The PDF is stamped with a hash of its source files; check-resume-pdf.mjs runs before
 * every build and fails if the committed PDF is stale.
 *
 *   cd app && npm run dev          # or serve a static build
 *   npm run resume-pdf             # from app/, in a second terminal
 *
 * RESUME_URL overrides the page URL (default http://localhost:3000/resume/).
 * CHROME_BIN overrides the browser (default: the first Chrome or Chromium on PATH).
 * Writes app/public/resume/Sean-Kenneth-Doherty-Resume.pdf and app/public/resume/og.png.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inputsHash, pdfPath, stampPdf } from './resume-pdf-stamp.mjs';

const pageUrl = process.env.RESUME_URL || 'http://localhost:3000/resume/';
const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../app/public/resume');
const ogPath = join(outDir, 'og.png');

function findChrome() {
  const candidates = [process.env.CHROME_BIN, 'google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser'];
  const found = candidates.filter(Boolean).find((bin) => spawnSync(bin, ['--version']).status === 0);
  if (!found) throw new Error('No Chrome or Chromium found. Set CHROME_BIN.');
  return found;
}

async function launch(bin, profileDir) {
  const chrome = spawn(bin, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    'about:blank',
  ]);
  const browserWs = await new Promise((resolveWs, reject) => {
    let log = '';
    chrome.stderr.on('data', (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolveWs(match[1]);
    });
    chrome.on('exit', (code) => reject(new Error(`Chrome exited (${code}) before DevTools started:\n${log}`)));
  });
  const { port } = new URL(browserWs);
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((target) => target.type === 'page');
  return { chrome, pageWs: page.webSocketDebuggerUrl };
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  const waiters = [];
  let nextId = 0;

  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolveCall, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolveCall(message.result);
      return;
    }
    for (const waiter of waiters.filter((w) => w.method === message.method)) {
      waiters.splice(waiters.indexOf(waiter), 1);
      waiter.resolveEvent(message.params);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolveCall, reject) => {
      const id = ++nextId;
      pending.set(id, { resolveCall, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const once = (method) => new Promise((resolveEvent) => waiters.push({ method, resolveEvent }));
  const opened = new Promise((resolveOpen, reject) => {
    ws.addEventListener('open', resolveOpen);
    ws.addEventListener('error', reject);
  });
  return { opened, send, once, close: () => ws.close() };
}

async function main() {
  const profileDir = await mkdtemp(join(tmpdir(), 'resume-pdf-'));
  const { chrome, pageWs } = await launch(findChrome(), profileDir);
  const cdp = connect(pageWs);

  try {
    await cdp.opened;
    await cdp.send('Page.enable');
    const loaded = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: pageUrl });
    await loaded;
    await cdp.send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true });

    const { result } = await cdp.send('Runtime.evaluate', {
      expression: "Boolean(document.getElementById('resume'))",
      returnByValue: true,
    });
    if (!result.value) throw new Error(`No #resume element at ${pageUrl}. Is the site running?`);

    await mkdir(outDir, { recursive: true });

    const pdf = await cdp.send('Page.printToPDF', {
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: false,
    });
    await writeFile(pdfPath, stampPdf(Buffer.from(pdf.data, 'base64'), inputsHash()));

    // The share image frames only the top header, intro, and proof cards, with nothing cut off at the bottom.
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const style = document.createElement('style');
        style.textContent = 'body > :not([data-theme]), [data-theme] > :not(main), [data-share-image-hidden], #resume section, #resume article > p { display: none !important; } main > * { animation: none !important; opacity: 1 !important; } #resume article { max-width: 1080px !important; padding: 52px 64px 0 !important; } #resume header { margin-bottom: 0 !important; }';
        document.head.append(style);
        window.scrollTo(0, 0);
        return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      })()`,
      awaitPromise: true,
    });
    const png = await cdp.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(ogPath, Buffer.from(png.data, 'base64'));

    console.log(`Wrote ${pdfPath}\nWrote ${ogPath}`);
  } finally {
    cdp.close();
    const exited = new Promise((done) => chrome.once('exit', done));
    chrome.kill();
    await exited;
    await rm(profileDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
