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
const chrome = sources.chrome;
const themeCss = theme.custom_css;

if (JSON.stringify(theme) !== JSON.stringify(expectedTheme)) {
    fail('theme/tt-ios-light.json drifted from scripts/build.mjs');
}
if (style !== renderExtensionCss(sources)) {
    fail('style.css drifted from src/*.css');
}
if (themeCss !== renderThemeCss(sources)) {
    fail('theme custom_css is not tokens + surfaces');
}
if (themeCss.includes('#tt-ios-drawer') || themeCss.includes('#tt-ios-menu')) {
    fail('phone chrome belongs in the extension stylesheet, not the theme JSON');
}
if (style.includes('@import') || themeCss.includes('@import')) {
    fail('styles must not contain @import');
}
if (/backdrop-filter:\s*blur/i.test(style) || /backdrop-filter:\s*blur/i.test(themeCss)) {
    fail('styles must not apply backdrop-filter blur');
}
if (/animation-iteration-count:\s*infinite/i.test(style)) {
    fail('styles must not add a continuous animation');
}
if (/scale\s*:/.test(chrome) || /rotateY|perspective/.test(chrome)) {
    fail('phone chrome must not scale or tilt the main view');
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
for (const file of [style, themeCss, index]) {
    if (!file.includes(fontStack)) {
        fail('font stack missing from a deliverable');
    }
}

const styleNeedles = [
    '--tt-ios-bg-page: #FAFAFA',
    '--tt-ios-bg-card: #FFFFFF',
    '--tt-ios-bubble-bot: #E9EAEC',
    '--tt-ios-bubble-user: #CBE5FE',
    '--tt-ios-text: #010103',
    '--tt-ios-text-secondary: rgba(60, 60, 67, 0.6)',
    '--tt-ios-hairline: #E8E9EB',
    '--tt-ios-hairline-soft: #ECECEE',
    '--tt-ios-icon-circle: #F2F2F7',
    '--tt-ios-action-grad: linear-gradient(180deg, #0B62D6, #3B56E3)',
    '--tt-ios-link: #1162BE',
    '--tt-ios-status-ok: #1A9141',
    '--tt-ios-status-ok-bg: #CAEAD5',
    '--tt-ios-font-title: 17px',
    '--tt-ios-font-secondary: 15px',
    '--tt-ios-line-body: 22px',
    'min-width: 390px',
    '--tt-ios-font-body: 17px',
    'clamp(16px, 11.428571px + 1.428572vw, 17px)',
    'cubic-bezier(0.32, 0.72, 0, 1)',
    'prefers-reduced-motion',
    'body.reduced-motion',
    'border-radius: var(--tt-ios-radius-bubble)',
    'gap: 8px',
    'min(320px, 86vw)',
    'rgba(0, 0, 0, 0.12)',
    'translateX(-100%)',
    'transform: none',
    '#send_textarea',
    '16px',
    'border-radius: 999px',
    'margin: 8px 16px',
    '#FFFFFF !important',
    'min-height: var(--tt-ios-hit-min)',
    'data-tt-drawer-bar',
    '[data-tt-ios-policy-hidden="1"]',
    '100vw',
];
for (const line of styleNeedles) {
    if (!style.includes(line)) {
        fail(`style.css missing ${line}`);
    }
}

const indexNeedles = [
    'ai-config-button',
    'sys-settings-button',
    'advanced-formatting-button',
    'WI-SP-button',
    'user-settings-button',
    'backgrounds-button',
    'extensions-settings-button',
    'persona-management-button',
    'rightNavHolder',
    'send_form',
    'send_textarea',
    'send_but',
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
    '16px',
    'reduced_motion',
    'prefers-reduced-motion',
    'claude-web',
    'nvwa',
    'data-tt-drawer-bar',
    'drawer-toggle',
    'pu.chat_width',
    '__TAURITAVERN__',
];
for (const line of indexNeedles) {
    if (!index.includes(line)) {
        fail(`index.js missing ${line}`);
    }
}
if (!index.includes('chat_width')) {
    fail('index.js must restore host chat_width off portrait');
}
if (index.includes('50vw') || style.includes('50vw') || themeCss.includes('50vw')) {
    fail('deliverables must not set 50vw');
}
if (/\(\?<=|\(\?<!/.test(index) || /static\s*\{/.test(index)) {
    fail('index.js uses syntax that breaks older iOS WebKit');
}
for (const brand of ['Muse', 'Jolly', 'Veda', 'Feed', 'Ideas', 'Goals']) {
    if (index.includes(brand) || style.includes(brand)) {
        fail(`deliverable mentions forbidden brand or IA term ${brand}`);
    }
}

if (!license.includes('GNU AFFERO GENERAL PUBLIC LICENSE')) {
    fail('LICENSE is not AGPL-3.0');
}
if (manifest.js !== 'index.js' || manifest.css !== 'style.css') {
    fail('manifest must point at index.js and style.css beside it');
}
if (manifest.display_name !== 'tt酒馆儿 iOS 浅色') {
    fail('manifest display_name mismatch');
}
if (manifest.version !== '2.0.0') {
    fail('manifest version should mark this rewrite as 2.0.0');
}

const readmeNeedles = [
    '043e10c3',
    'claude-web',
    'NVWA',
    '双重皮肤',
    'tt-ios-light.json',
    'manifest.json',
    '导入',
    '选中',
    '启用',
    'ios_policy',
    '桌面',
    '同步',
    'data-tt-ios-policy-hidden',
];
for (const phrase of readmeNeedles) {
    if (!readme.includes(phrase)) {
        fail(`README missing ${phrase}`);
    }
}

const syntax = spawnSync(process.execPath, ['--check', resolve(root, 'index.js')], { encoding: 'utf8' });
if (syntax.status !== 0) {
    fail(`index.js syntax: ${syntax.stderr || syntax.stdout}`);
}

if (failures.length) {
    for (const message of failures) {
        console.error(`FAIL ${message}`);
    }
    process.exit(1);
}

console.log('v2 static checks passed');
