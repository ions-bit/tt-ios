import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome, openPage, loadPreview } from './cdp.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'preview/ac13');
const port = 8766;

mkdirSync(outDir, { recursive: true });

const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
});

function sleep(ms) {
    return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

const shots = [
    [390, 844, 'chat'],
    [390, 844, 'keyboard'],
    [390, 844, 'drawer'],
    [390, 844, 'settings'],
    [430, 932, 'chat'],
    [430, 932, 'keyboard'],
    [430, 932, 'drawer'],
    [430, 932, 'settings'],
];

try {
    await sleep(200);
    const browser = await launchChrome();
    try {
        for (const [width, height, state] of shots) {
            const page = await openPage(browser.port);
            try {
                const loaded = await loadPreview(
                    page,
                    `http://127.0.0.1:${port}/preview/index.html?state=${state}`,
                    { width, height },
                );
                const file = resolve(outDir, `${width}-${state}.png`);
                writeFileSync(file, loaded.png);
                console.log(`${file} viewport ${loaded.probe.innerWidth}x${loaded.probe.innerHeight} png ${loaded.png.length} bytes`);
            } finally {
                await page.close();
            }
        }
    } finally {
        await browser.close();
    }
} catch (err) {
    console.error(err);
    process.exitCode = 1;
} finally {
    server.kill('SIGTERM');
}
