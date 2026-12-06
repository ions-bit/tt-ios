import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { chromePath } from './browser.mjs';

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function launchChrome() {
    const chrome = chromePath();
    if (!chrome) {
        throw new Error('chrome not found');
    }
    const profile = mkdtempSync(`${tmpdir()}/tt-ios-cdp-`);
    const port = 9400 + Math.floor(Math.random() * 400);
    const child = spawn(chrome, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--hide-scrollbars',
        `--user-data-dir=${profile}`,
        `--remote-debugging-port=${port}`,
        '--remote-allow-origins=*',
        'about:blank',
    ], { stdio: 'ignore' });
    let ready = false;
    for (let i = 0; i < 50; i++) {
        try {
            const res = await fetch(`http://127.0.0.1:${port}/json/version`);
            if (res.ok) {
                ready = true;
                break;
            }
        } catch (err) {
            await sleep(100);
        }
    }
    if (!ready) {
        child.kill('SIGTERM');
        throw new Error('chrome devtools did not start');
    }
    return {
        port,
        async close() {
            child.kill('SIGTERM');
        },
    };
}

export async function openPage(port) {
    const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    if (!res.ok) {
        throw new Error(`json/new ${res.status}`);
    }
    const info = await res.json();
    const ws = new WebSocket(info.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener('open', resolve, { once: true });
        ws.addEventListener('error', reject, { once: true });
    });
    let seq = 0;
    const pending = new Map();
    ws.addEventListener('message', (event) => {
        const msg = JSON.parse(event.data);
        if (!msg.id || !pending.has(msg.id)) {
            return;
        }
        const waiter = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) {
            waiter.reject(new Error(JSON.stringify(msg.error)));
        } else {
            waiter.resolve(msg.result || {});
        }
    });
    function send(method, params = {}) {
        const id = ++seq;
        return new Promise((resolve, reject) => {
            pending.set(id, { resolve, reject });
            ws.send(JSON.stringify({ id, method, params }));
        });
    }
    return {
        send,
        async close() {
            ws.close();
            await fetch(`http://127.0.0.1:${port}/json/close/${info.id}`).catch(() => {});
        },
    };
}

export async function loadPreview(page, url, options) {
    await page.send('Page.enable');
    await page.send('Emulation.setDeviceMetricsOverride', {
        width: options.width,
        height: options.height,
        deviceScaleFactor: 1,
        mobile: true,
    });
    if (options.reducedMotion) {
        await page.send('Emulation.setEmulatedMedia', {
            features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
        });
    }
    await page.send('Page.navigate', { url });
    let probe = null;
    for (let i = 0; i < 40; i++) {
        await sleep(50);
        const result = await page.send('Runtime.evaluate', {
            expression: 'document.getElementById("probe") ? document.getElementById("probe").textContent : ""',
            returnByValue: true,
        });
        const text = result.result && result.result.value;
        if (text) {
            probe = JSON.parse(text);
            break;
        }
    }
    if (!probe) {
        throw new Error(`probe missing for ${url}`);
    }
    // Drawer open/close is 180ms. Read geometry and pixels after it settles.
    await sleep(300);
    await page.send('Runtime.evaluate', {
        expression: 'window.__ttIosWriteProbe && window.__ttIosWriteProbe()',
    });
    const settled = await page.send('Runtime.evaluate', {
        expression: 'document.getElementById("probe") ? document.getElementById("probe").textContent : ""',
        returnByValue: true,
    });
    const settledText = settled.result && settled.result.value;
    if (settledText) {
        probe = JSON.parse(settledText);
    }
    const shot = await page.send('Page.captureScreenshot', { format: 'png' });
    return { probe, png: Buffer.from(shot.data, 'base64') };
}
