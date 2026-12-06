import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = 8765;
const chrome = '/opt/google/chrome/chrome';
const profile = mkdtempSync(`${tmpdir()}/tt-ios-preview-`);

const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
});

function stop() {
    server.kill('SIGTERM');
}

function sleep(ms) {
    return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function runChrome(args) {
    return new Promise((resolveRun, rejectRun) => {
        const child = spawn(chrome, args, { stdio: ['ignore', 'pipe', 'pipe'] });
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            rejectRun(new Error('chrome timed out'));
        }, 20000);
        child.stdout.on('data', (chunk) => {
            stdout += chunk;
        });
        child.stderr.on('data', (chunk) => {
            stderr += chunk;
        });
        child.on('error', (err) => {
            clearTimeout(timer);
            rejectRun(err);
        });
        child.on('close', (status) => {
            clearTimeout(timer);
            resolveRun({ status, stdout, stderr });
        });
    });
}

try {
    await sleep(300);
    const result = await runChrome([
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        `--user-data-dir=${profile}`,
        '--force-device-scale-factor=1',
        '--window-size=390,844',
        '--virtual-time-budget=3000',
        '--timeout=15000',
        '--dump-dom',
        `http://127.0.0.1:${port}/preview/index.html`,
    ]);

    if (result.status !== 0) {
        console.error(result.stderr);
        throw new Error(`chrome exited ${result.status}`);
    }

    const match = result.stdout.match(/<pre id="probe">([\s\S]*?)<\/pre>/);
    if (!match) {
        throw new Error('probe element missing from preview DOM');
    }
    const probe = JSON.parse(match[1]);
    const failures = [];
    if (!(probe.sendFont >= 16)) failures.push(`send font ${probe.sendFont}`);
    if (!(probe.hitW >= 44) || !(probe.hitH >= 44)) failures.push(`hit ${probe.hitW}x${probe.hitH}`);
    if (probe.userBg !== 'rgb(203, 229, 254)') failures.push(`user bg ${probe.userBg}`);
    if (probe.botBg !== 'rgb(233, 234, 236)') failures.push(`bot bg ${probe.botBg}`);
    if (probe.userColor !== 'rgb(1, 1, 3)') failures.push(`user text ${probe.userColor}`);
    if (probe.pageBg !== 'rgb(250, 250, 250)') failures.push(`page ${probe.pageBg}`);
    if (!probe.fontFamily.includes('PingFang SC') || !probe.fontFamily.includes('SF Pro Text')) {
        failures.push(`font ${probe.fontFamily}`);
    }
    if (probe.chatBlur && probe.chatBlur !== 'none') failures.push(`blur ${probe.chatBlur}`);

    if (failures.length) {
        console.error(JSON.stringify(probe, null, 2));
        for (const message of failures) console.error(`FAIL ${message}`);
        process.exitCode = 1;
    } else {
        console.log(JSON.stringify(probe, null, 2));
        console.log('preview checks passed');
    }
} finally {
    stop();
}
