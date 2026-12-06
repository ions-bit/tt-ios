import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'preview/ac14');
const artifactDir = '/opt/cursor/artifacts';
const port = 8771;
const chromeBin = '/opt/google/chrome/chrome';
const profile = mkdtempSync(`${tmpdir()}/tt-ios-ac14-`);

const shots = [
    ['390', 'chat', 390, 844],
    ['390', 'keyboard', 390, 844],
    ['390', 'drawer', 390, 844],
    ['390', 'settings', 390, 844],
    ['430', 'chat', 430, 932],
    ['430', 'keyboard', 430, 932],
    ['430', 'drawer', 430, 932],
    ['430', 'settings', 430, 932],
];

function sleep(ms) {
    return new Promise((done) => setTimeout(done, ms));
}

const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
});

const chrome = spawn(chromeBin, [
    '--headless=new',
    '--remote-debugging-port=9333',
    '--user-data-dir=' + profile,
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    'about:blank',
], { stdio: 'ignore' });

function cdp(ws) {
    let seq = 0;
    const pending = new Map();
    ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (!message.id || !pending.has(message.id)) return;
        const slot = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) slot.reject(new Error(JSON.stringify(message.error)));
        else slot.resolve(message.result || {});
    });
    return function send(method, params) {
        const id = ++seq;
        return new Promise((resolveSend, rejectSend) => {
            pending.set(id, { resolve: resolveSend, reject: rejectSend });
            ws.send(JSON.stringify({ id, method, params: params || {} }));
        });
    };
}

async function browserVersion() {
    for (let i = 0; i < 40; i += 1) {
        try {
            const response = await fetch('http://127.0.0.1:9333/json/version');
            if (response.ok) return response.json();
        } catch (err) {
            /* chrome is still booting */
        }
        await sleep(150);
    }
    throw new Error('chrome devtools port did not open');
}

async function capture(send, width, height, url) {
    await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 2,
        mobile: true,
    });
    await send('Page.navigate', { url });
    await sleep(900);
    const ready = await send('Runtime.evaluate', {
        expression: 'document.getElementById("tt-ios-name") ? document.getElementById("tt-ios-name").textContent : ""',
        returnByValue: true,
    });
    if (!ready.result || !ready.result.value) {
        throw new Error(`chrome not ready for ${url}: ${JSON.stringify(ready)}`);
    }
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    return Buffer.from(shot.data, 'base64');
}

try {
    mkdirSync(outDir, { recursive: true });
    mkdirSync(artifactDir, { recursive: true });
    await sleep(200);
    const version = await browserVersion();
    const browser = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
        browser.addEventListener('open', resolveOpen);
        browser.addEventListener('error', rejectOpen);
    });
    const browserSend = cdp(browser);
    const created = await browserSend('Target.createTarget', { url: 'about:blank' });
    const list = await fetch('http://127.0.0.1:9333/json/list').then((response) => response.json());
    const page = list.find((item) => item.id === created.targetId) || list.find((item) => item.type === 'page');
    const pageSocket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
        pageSocket.addEventListener('open', resolveOpen);
        pageSocket.addEventListener('error', rejectOpen);
    });
    const send = cdp(pageSocket);
    await send('Page.enable');
    for (const [widthName, state, width, height] of shots) {
        const url = `http://127.0.0.1:${port}/preview/index.html?shot=${state}`;
        const png = await capture(send, width, height, url);
        const name = `${widthName}-${state}.png`;
        writeFileSync(resolve(outDir, name), png);
        writeFileSync(resolve(artifactDir, name), png);
        console.log(`${name} ${png.length} bytes`);
    }
    pageSocket.close();
    browser.close();
} catch (err) {
    console.error(err);
    process.exitCode = 1;
} finally {
    server.kill('SIGTERM');
    chrome.kill('SIGTERM');
}
