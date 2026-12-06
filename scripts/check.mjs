import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderExtensionCss, renderTheme, renderThemeCss, readSources } from './build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function fail(message) {
    failures.push(message);
}

function read(rel) {
    return readFileSync(resolve(root, rel), 'utf8');
}

function splitRgba(color) {
    const open = color.split('(');
    if (open.length < 2) {
        throw new Error(`not rgba: ${color}`);
    }
    const parts = open[1].split(')')[0].split(',');
    if (parts.length < 4) {
        throw new Error(`rgba needs 4 channels: ${color}`);
    }
    return parts.map((part) => part.trim());
}

const sources = readSources();
const theme = JSON.parse(read('theme/tt-ios-light.json'));
const expectedTheme = renderTheme();
const style = read('style.css');
const index = read('index.js');
const manifest = JSON.parse(read('manifest.json'));
const readme = read('README.md');
const license = read('LICENSE');

if (JSON.stringify(theme) !== JSON.stringify(expectedTheme)) {
    fail('theme/tt-ios-light.json drifted from scripts/build.mjs');
}
if (style !== renderExtensionCss(sources)) {
    fail('style.css drifted from src/*.css');
}
if (theme.custom_css !== renderThemeCss(sources)) {
    fail('theme custom_css is not tokens + surfaces');
}
if (theme.custom_css.includes('min-width: var(--tt-ios-hit-min)')) {
    fail('44px hit rules belong in the extension stylesheet, not the theme JSON');
}
if (style.includes('@import') || theme.custom_css.includes('@import')) {
    fail('styles must not contain @import');
}
if (/backdrop-filter:\s*blur/i.test(style) || /backdrop-filter:\s*blur/i.test(theme.custom_css)) {
    fail('styles must not apply backdrop-filter blur');
}

const requiredTheme = {
    name: 'tt酒馆儿 iOS 浅色',
    blur_strength: 0,
    shadow_width: 0,
    fast_ui_mode: true,
    noShadows: true,
    chat_display: 1,
    chat_width: 100,
};
for (const [key, value] of Object.entries(requiredTheme)) {
    if (theme[key] !== value) {
        fail(`theme.${key} expected ${JSON.stringify(value)} got ${JSON.stringify(theme[key])}`);
    }
}
if ('font_scale' in theme) {
    fail('theme must leave font_scale unset so the host scale stays in effect');
}

const rgbaFields = {
    main_text_color: ['1', '1', '3', '1'],
    italics_text_color: ['1', '1', '3', '1'],
    underline_text_color: ['17', '98', '190', '1'],
    quote_text_color: ['17', '98', '190', '1'],
    blur_tint_color: ['250', '250', '250', '1'],
    chat_tint_color: ['250', '250', '250', '1'],
    user_mes_blur_tint_color: ['203', '229', '254', '1'],
    bot_mes_blur_tint_color: ['233', '234', '236', '1'],
    shadow_color: ['0', '0', '0', '0'],
    border_color: ['232', '233', '235', '1'],
};
for (const [key, channels] of Object.entries(rgbaFields)) {
    let parts;
    try {
        parts = splitRgba(theme[key]);
    } catch (err) {
        fail(`${key}: ${err.message}`);
        continue;
    }
    if (parts.join(',') !== channels.join(',')) {
        fail(`${key} channels ${parts.join(',')} !== ${channels.join(',')}`);
    }
}

const fontStack = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif';
for (const file of [style, theme.custom_css, index]) {
    if (!file.includes(fontStack)) {
        fail('font stack missing from a deliverable');
    }
}

const tokenLines = [
    '--tt-ios-bg-page: #FAFAFA',
    '--tt-ios-bg-card: #FFFFFF',
    '--tt-ios-bubble-bot: #E9EAEC',
    '--tt-ios-bubble-user: #CBE5FE',
    '--tt-ios-text: #010103',
    '--tt-ios-text-secondary: rgba(60, 60, 67, 0.6)',
    '--tt-ios-hairline: #E8E9EB',
    '--tt-ios-action-grad: linear-gradient(90deg, #0B62D6, #3B56E3)',
    '--tt-ios-link: #1162BE',
    '--tt-ios-status-ok: #1A9141',
    '--tt-ios-status-ok-bg: #CAEAD5',
    '--tt-ios-icon-circle: #F2F2F7',
    '--SmartThemeBodyColor: var(--tt-ios-text)',
    '--SmartThemeUserMesBlurTintColor: var(--tt-ios-bubble-user)',
    '--SmartThemeBotMesBlurTintColor: var(--tt-ios-bubble-bot)',
    '--SmartThemeBlurTintColor: var(--tt-ios-bg-page)',
    '--SmartThemeBorderColor: var(--tt-ios-hairline)',
    'cubic-bezier(0.32, 0.72, 0, 1)',
    'prefers-reduced-motion',
    '#send_textarea',
    '16px',
];
for (const line of tokenLines) {
    if (!style.includes(line) || !index.includes(line.replace(': ', "': '"))) {
        if (!style.includes(line)) {
            fail(`style.css missing ${line}`);
        }
    }
}

const indexTokens = [
    "'--tt-ios-bg-page': '#FAFAFA'",
    "'--tt-ios-bubble-user': '#CBE5FE'",
    "'--tt-ios-bubble-bot': '#E9EAEC'",
    "'--tt-ios-text': '#010103'",
    "'--SmartThemeBodyColor': 'var(--tt-ios-text)'",
    "'--SmartThemeUserMesBlurTintColor': 'var(--tt-ios-bubble-user)'",
    "'--SmartThemeBotMesBlurTintColor': 'var(--tt-ios-bubble-bot)'",
    "'--SmartThemeBlurTintColor': 'var(--tt-ios-bg-page)'",
    "'--SmartThemeBorderColor': 'var(--tt-ios-hairline)'",
    '100vw',
    'max-width: 430px',
    'send_textarea',
    '16px',
    'reduced-motion',
    'prefers-reduced-motion',
    'claude-web',
    'data-tt-ios-policy-hidden',
];
for (const line of indexTokens) {
    if (!index.includes(line)) {
        fail(`index.js missing ${line}`);
    }
}
if (index.includes('50vw') || style.includes('50vw') || theme.custom_css.includes('50vw')) {
    fail('deliverables must not set 50vw');
}
if (/\(\?<=|\(\?<!/.test(index) || /static\s*\{/.test(index)) {
    fail('index.js uses syntax that breaks older iOS WebKit');
}

if (!style.includes('min-width: var(--tt-ios-hit-min)') || !style.includes('min-height: var(--tt-ios-hit-min)')) {
    fail('extension CSS must floor hit targets at 44px');
}
if (!style.includes('[data-tt-ios-policy-hidden="1"]')) {
    fail('extension CSS must keep ios_policy projections hidden');
}

for (const key of ['display_name', 'js', 'css', 'author', 'version']) {
    if (!manifest[key]) {
        fail(`manifest.${key} is required`);
    }
}
if (manifest.js !== 'index.js' || manifest.css !== 'style.css') {
    fail('manifest must point at index.js and style.css');
}
if (manifest.display_name !== 'tt酒馆儿 iOS 浅色') {
    fail('manifest display_name mismatch');
}

const syntax = spawnSync(process.execPath, ['--check', resolve(root, 'index.js')], { encoding: 'utf8' });
if (syntax.status !== 0) {
    fail(`index.js syntax: ${syntax.stderr || syntax.stdout}`);
}

if (!license.includes('GNU AFFERO GENERAL PUBLIC LICENSE')) {
    fail('LICENSE is not AGPL-3.0');
}
for (const phrase of ['claude-web', 'NVWA', '双重皮肤', 'tt-ios-light.json', 'manifest.json', '100']) {
    if (!readme.includes(phrase)) {
        fail(`README missing ${phrase}`);
    }
}

if (failures.length) {
    for (const message of failures) {
        console.error(`FAIL ${message}`);
    }
    process.exit(1);
}

console.log('P0 checks passed');
