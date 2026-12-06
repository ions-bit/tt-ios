import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome, openPage, loadPreview } from './cdp.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = 8765;

const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
});

function sleep(ms) {
    return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function near(value, expected, slack, label, failures) {
    if (typeof value !== 'number' || Number.isNaN(value) || Math.abs(value - expected) > slack) {
        failures.push(`${label} ${value} expected ${expected}`);
    }
}

function includes(value, needle, label, failures) {
    if (!String(value || '').includes(needle)) {
        failures.push(`${label} ${value}`);
    }
}

function checkCommon(data, width, failures) {
    near(data.innerWidth, width, 1, 'innerWidth', failures);
    includes(data.pageBg, '250, 250, 250', 'page', failures);
    includes(data.userBg, '203, 229, 254', 'user bg', failures);
    includes(data.botBg, '233, 234, 236', 'bot bg', failures);
    includes(data.userColor, '1, 1, 3', 'user text', failures);
    includes(data.fontFamily, 'PingFang SC', 'font', failures);
    includes(data.fontFamily, 'SF Pro Text', 'font', failures);
    if (data.chatBlur && data.chatBlur !== 'none') failures.push(`blur ${data.chatBlur}`);
    if (!(data.sendFont >= 16)) failures.push(`send font ${data.sendFont}`);
    if (!(data.gap >= 8)) failures.push(`gap ${data.gap}`);
    includes(data.bubbleRadius, '20px', 'radius', failures);
    includes(data.sendBg, '255, 255, 255', 'send bg', failures);
    includes(data.sendBorder, '232, 233, 235', 'hairline', failures);
    near(data.sendMargin, 16, 1, 'send margin', failures);
    if (!data.sendBox || data.sendBox.h < 44) failures.push(`send form ${JSON.stringify(data.sendBox)}`);
    const radius = parseFloat(data.sendRadius);
    if (!(radius + 1 >= (data.sendBox ? data.sendBox.h / 2 : 22))) {
        failures.push(`send radius ${data.sendRadius} for height ${data.sendBox && data.sendBox.h}`);
    }
    if (!data.menu || data.menu.w < 44 || data.menu.h < 44) failures.push(`menu ${JSON.stringify(data.menu)}`);
    includes(data.menuBg, '242, 242, 247', 'menu disk', failures);
    if (!data.sendBut || data.sendBut.w < 44 || data.sendBut.h < 44) failures.push(`send but ${JSON.stringify(data.sendBut)}`);
    includes(data.sendButBg, '11, 98, 214', 'send grad', failures);
    includes(data.sendButBg, '59, 86, 227', 'send grad', failures);
    if (data.policyDisplay !== 'none') failures.push(`policy ${data.policyDisplay}`);
    if (data.logoAlt !== 'SillyTavern') failures.push(`logo alt ${data.logoAlt}`);
    if (data.avatarCentered) failures.push('avatar is centered');
    if (!data.sheld || Math.abs(data.sheld.w - data.innerWidth) > 8) {
        failures.push(`sheld width ${data.sheld && data.sheld.w} vs ${data.innerWidth}`);
    }
    if (data.sheldTransform && data.sheldTransform !== 'none') failures.push(`sheld transform ${data.sheldTransform}`);
    const body = width >= 390 ? 17 : 16;
    near(data.textSize, body, width >= 390 ? 0.2 : 0.6, 'body', failures);
    near(data.textLine, 22, 0.6, 'line', failures);
    near(data.titleSize, 17, 0.2, 'title', failures);
    if (String(data.titleWeight) !== '600') failures.push(`title weight ${data.titleWeight}`);
    near(data.secondarySize, 15, 0.2, 'secondary', failures);
    includes(data.secondaryColor, '60, 60, 67', 'secondary color', failures);
}

const cases = [
    [320, 700, 'chat', false],
    [390, 844, 'chat', false],
    [390, 844, 'keyboard', false],
    [390, 844, 'drawer', false],
    [390, 844, 'settings', false],
    [390, 844, 'activate', false],
    [430, 932, 'chat', false],
    [430, 932, 'keyboard', false],
    [430, 932, 'drawer', false],
    [430, 932, 'settings', false],
    [390, 844, 'drawer', true],
];

try {
    await sleep(200);
    const browser = await launchChrome();
    const failures = [];
    try {
        for (const [width, height, state, reducedMotion] of cases) {
            const page = await openPage(browser.port);
            try {
                const loaded = await loadPreview(
                    page,
                    `http://127.0.0.1:${port}/preview/index.html?state=${state}`,
                    { width, height, reducedMotion },
                );
                const data = loaded.probe;
                const local = [];
                const label = `${width} ${state}${reducedMotion ? ' reduced' : ''}`;
                checkCommon(data, width, local);
                if (state === 'keyboard') {
                    if (!data.keyboard || data.keyboard.h < 300) local.push(`keyboard ${JSON.stringify(data.keyboard)}`);
                    if (!data.sendBox || !data.keyboard) local.push('composer/keyboard missing');
                    else {
                        const gap = data.keyboard.top - data.sendBox.bottom;
                        if (gap < -1 || gap > 20) local.push(`composer gap ${gap}`);
                    }
                }
                if (state === 'drawer') {
                    if (!data.open) local.push('drawer not open');
                    if (!data.drawer || Math.abs(data.drawer.w - 320) > 2) local.push(`drawer width ${data.drawer && data.drawer.w}`);
                    if (!data.drawer || data.drawer.x < -1) local.push(`drawer x ${data.drawer && data.drawer.x}`);
                    if (!data.row || data.row.w < 44 || data.row.h < 44) local.push(`row ${JSON.stringify(data.row)}`);
                    includes(data.scrim, '0, 0, 0, 0.12', 'scrim', local);
                    if (reducedMotion) {
                        if (String(data.drawerDuration).includes('0.18')) local.push(`reduced duration ${data.drawerDuration}`);
                    } else {
                        includes(data.drawerDuration, '0.18s', 'duration', local);
                        includes(data.drawerTiming, 'cubic-bezier(0.32, 0.72, 0, 1)', 'ease', local);
                    }
                    if (data.sheldTransform && data.sheldTransform !== 'none') local.push(`open transform ${data.sheldTransform}`);
                }
                if (state === 'settings') {
                    if (!data.label || data.label.h < 44) local.push(`settings row ${JSON.stringify(data.label)}`);
                }
                if (state === 'activate') {
                    if (data.activated !== 'ai-config-button') local.push(`activated ${data.activated}`);
                }
                if (local.length) {
                    failures.push(`--- ${label} ---\n${JSON.stringify(data, null, 2)}\n${local.join('\n')}`);
                } else {
                    console.log(`ok ${label}`);
                }
            } finally {
                await page.close();
            }
        }
    } finally {
        await browser.close();
    }
    if (failures.length) {
        console.error(failures.join('\n\n'));
        process.exitCode = 1;
    } else {
        console.log('preview checks passed');
    }
} catch (err) {
    console.error(err);
    process.exitCode = 1;
} finally {
    server.kill('SIGTERM');
}
