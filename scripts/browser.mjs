import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

export function chromePath() {
    const candidates = [
        process.env.CHROME_PATH,
        '/opt/google/chrome/chrome',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
    ].filter(Boolean);
    for (const path of candidates) {
        if (existsSync(path)) {
            return path;
        }
    }
    return '';
}

export function runChrome(args, timeoutMs = 20000) {
    const chrome = chromePath();
    if (!chrome) {
        return Promise.reject(new Error('chrome not found'));
    }
    return new Promise((resolveRun, rejectRun) => {
        const child = spawn(chrome, args, { stdio: ['ignore', 'pipe', 'pipe'] });
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            rejectRun(new Error('chrome timed out'));
        }, timeoutMs);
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
