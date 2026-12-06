import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = 8766;
const chromeBin = '/opt/google/chrome/chrome';
const profile = mkdtempSync(`${tmpdir()}/tt-ios-preview-`);

function sleep(ms) {
    return new Promise((done) => setTimeout(done, ms));
}

const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
});
const chrome = spawn(chromeBin, [
    '--headless=new',
    '--remote-debugging-port=9334',
    `--user-data-dir=${profile}`,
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
            const response = await fetch('http://127.0.0.1:9334/json/version');
            if (response.ok) return response.json();
        } catch (err) {
            /* chrome is still booting */
        }
        await sleep(150);
    }
    throw new Error('chrome devtools port did not open');
}

function expectProbe(probe, failures) {
    const rgb = {
        page: 'rgb(252, 252, 252)',
        user: 'rgb(191, 218, 251)',
        bot: 'rgb(233, 234, 235)',
        text: 'rgb(17, 17, 17)',
        secondary: 'rgb(102, 104, 107)',
        accent: 'rgb(44, 104, 246)',
        hairline: 'rgb(231, 231, 232)',
    };
    if (probe.pageBg !== rgb.page) failures.push(`page ${probe.pageBg}`);
    if (probe.userBg !== rgb.user) failures.push(`user bg ${probe.userBg}`);
    if (probe.botBg !== rgb.bot) failures.push(`bot bg ${probe.botBg}`);
    if (probe.userColor !== rgb.text || probe.botColor !== rgb.text) failures.push(`bubble text ${probe.userColor}/${probe.botColor}`);
    if (probe.timeColor !== rgb.secondary) failures.push(`time color ${probe.timeColor}`);
    if (probe.switchOn !== rgb.accent) failures.push(`switch ${probe.switchOn}`);
    if (probe.hairline !== rgb.hairline) failures.push(`hairline ${probe.hairline}`);
    const body = probe.width <= 320 ? 16 : 17;
    if (Math.abs(probe.bodySize - body) > 0.2) failures.push(`body ${probe.bodySize} at ${probe.width}`);
    if (String(probe.bodyWeight) !== '400') failures.push(`weight ${probe.bodyWeight}`);
    if (probe.bodyLine !== 22) failures.push(`line ${probe.bodyLine}`);
    if (probe.timeSize !== 15) failures.push(`time size ${probe.timeSize}`);
    if (!/^\d{2}:\d{2}$/.test(probe.timeText)) failures.push(`time text ${probe.timeText}`);
    if (!(probe.sendFont >= 16)) failures.push(`send font ${probe.sendFont}`);
    if (!probe.fontFamily.includes('PingFang SC') || !probe.fontFamily.includes('SF Pro Text')) {
        failures.push(`font ${probe.fontFamily}`);
    }
    if (probe.menuW < 44 || probe.menuW > 46 || probe.menuH < 44 || probe.menuH > 46) {
        failures.push(`menu ${probe.menuW}x${probe.menuH}`);
    }
    if (probe.moreW < 44 || probe.moreW > 46) failures.push(`more ${probe.moreW}`);
    if (probe.avatar < 66 || probe.avatar > 70) failures.push(`avatar ${probe.avatar}`);
    if (!probe.name) failures.push('blank title');
    if (probe.formH < 44) failures.push(`form ${probe.formH}`);
    if (probe.radius < 18 || probe.radius > 22) failures.push(`radius ${probe.radius}`);
    if (probe.drawerRatio < 0.75 || probe.drawerRatio > 0.8) failures.push(`drawer ratio ${probe.drawerRatio}`);
    if (probe.peek < 56) failures.push(`peek ${probe.peek}`);
    if (Math.abs(probe.scaleX - 1) > 0.01 || Math.abs(probe.scaleY - 1) > 0.01) {
        failures.push(`scale ${probe.scaleX},${probe.scaleY}`);
    }
    if (!(probe.bodyTx > 40)) failures.push(`body translate ${probe.bodyTx}`);
    if (probe.scrimAlpha > 0.12) failures.push(`scrim ${probe.scrimAlpha}`);
    if (probe.rowH < 44 || probe.rowW < 44) failures.push(`row ${probe.rowW}x${probe.rowH}`);
    if (probe.closeW < 44 || probe.closeH < 44) failures.push(`close ${probe.closeW}x${probe.closeH}`);
    if (probe.switchW < 48 || probe.switchH < 28) failures.push(`switch box ${probe.switchW}x${probe.switchH}`);
    if (probe.chatBlur && probe.chatBlur !== 'none') failures.push(`blur ${probe.chatBlur}`);
    if (probe.sheld !== '100vw') failures.push(`sheld ${probe.sheld}`);
    if (probe.policy !== 'none') failures.push(`policy ${probe.policy}`);
    if (probe.userBubbles < 1 || probe.botBubbles < 1 || probe.bubbles < 4) failures.push(`bubbles ${probe.bubbles}`);
    if (probe.missing.length) failures.push(`missing ${probe.missing.join(',')}`);
    if (probe.banned.length) failures.push(`banned ${probe.banned.join(',')}`);
    if (probe.menuPaths !== 2) failures.push(`menu paths ${probe.menuPaths}`);
    if (probe.tabDisplay !== 'none') failures.push(`tab during keyboard ${probe.tabDisplay}`);
    if (probe.composerBottom > probe.keyboardTop + 1) {
        failures.push(`composer ${probe.composerBottom} overlaps keyboard ${probe.keyboardTop}`);
    }
    if (probe.keyboardTop - probe.composerBottom > 8) {
        failures.push(`composer gap ${probe.keyboardTop - probe.composerBottom}`);
    }
}

async function probeAt(send, width, height) {
    await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: true,
    });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/preview/index.html?shot=probe` });
    let raw = '';
    for (let i = 0; i < 20; i += 1) {
        await sleep(150);
        const result = await send('Runtime.evaluate', {
            expression: 'document.getElementById("probe") ? document.getElementById("probe").textContent : ""',
            returnByValue: true,
        });
        raw = result.result && result.result.value ? result.result.value : '';
        if (raw && raw.charAt(0) === '{') break;
    }
    if (!raw || raw.charAt(0) !== '{') throw new Error(`probe missing at ${width}`);
    return JSON.parse(raw);
}

try {
    await sleep(200);
    const version = await browserVersion();
    const browser = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
        browser.addEventListener('open', resolveOpen);
        browser.addEventListener('error', rejectOpen);
    });
    const browserSend = cdp(browser);
    const created = await browserSend('Target.createTarget', { url: 'about:blank' });
    const list = await fetch('http://127.0.0.1:9334/json/list').then((response) => response.json());
    const page = list.find((item) => item.id === created.targetId) || list.find((item) => item.type === 'page');
    const pageSocket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
        pageSocket.addEventListener('open', resolveOpen);
        pageSocket.addEventListener('error', rejectOpen);
    });
    const send = cdp(pageSocket);
    await send('Page.enable');
    let failed = false;
    for (const [width, height] of [[320, 700], [390, 844], [430, 932]]) {
        const data = await probeAt(send, width, height);
        const failures = [];
        if (data.width !== width) failures.push(`viewport ${data.width} !== ${width}`);
        expectProbe(data, failures);
        if (failures.length) {
            failed = true;
            console.error(`FAIL ${width}`);
            console.error(JSON.stringify(data, null, 2));
            for (const message of failures) console.error(`  ${message}`);
        } else {
            console.log(`${width}: body ${data.bodySize}px, drawer ${data.drawerRatio.toFixed(3)}, peek ${Math.round(data.peek)}, send ${data.sendFont}px, tx ${Math.round(data.bodyTx)}`);
        }
    }
    pageSocket.close();
    browser.close();
    if (failed) process.exitCode = 1;
    else console.log('preview checks passed');
} catch (err) {
    console.error(err);
    process.exitCode = 1;
} finally {
    server.kill('SIGTERM');
    chrome.kill('SIGTERM');
}
