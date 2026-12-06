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
    if (open.length < 2) throw new Error(`not rgba: ${color}`);
    const parts = open[1].split(')')[0].split(',');
    if (parts.length < 4) throw new Error(`rgba needs 4 channels: ${color}`);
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

if (JSON.stringify(theme) !== JSON.stringify(expectedTheme)) fail('theme/tt-ios-light.json drifted from scripts/build.mjs');
if (style !== renderExtensionCss(sources)) fail('style.css drifted from src/*.css');
if (theme.custom_css !== renderThemeCss(sources)) fail('theme custom_css is not tokens + surfaces');
if (theme.custom_css.includes('#tt-ios-drawer') || theme.custom_css.includes('#tt-ios-tabbar')) {
    fail('structural chrome belongs in the extension stylesheet, not the theme JSON');
}
if (style.includes('@import') || theme.custom_css.includes('@import')) fail('styles must not contain @import');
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
    if (theme[key] !== value) fail(`theme.${key} expected ${JSON.stringify(value)} got ${JSON.stringify(theme[key])}`);
}
if ('font_scale' in theme) fail('theme must leave font_scale unset');

const rgbaFields = {
    main_text_color: ['17', '17', '17', '1'],
    italics_text_color: ['17', '17', '17', '1'],
    underline_text_color: ['44', '104', '246', '1'],
    quote_text_color: ['44', '104', '246', '1'],
    blur_tint_color: ['252', '252', '252', '1'],
    chat_tint_color: ['252', '252', '252', '1'],
    user_mes_blur_tint_color: ['191', '218', '251', '1'],
    bot_mes_blur_tint_color: ['233', '234', '235', '1'],
    shadow_color: ['0', '0', '0', '0'],
    border_color: ['231', '231', '232', '1'],
};
for (const [key, channels] of Object.entries(rgbaFields)) {
    let parts;
    try {
        parts = splitRgba(theme[key]);
    } catch (err) {
        fail(`${key}: ${err.message}`);
        continue;
    }
    if (parts.join(',') !== channels.join(',')) fail(`${key} channels ${parts.join(',')} !== ${channels.join(',')}`);
}

const fontStack = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif';
for (const file of [style, theme.custom_css, index]) {
    if (!file.includes(fontStack)) fail('font stack missing from a deliverable');
}

const styleNeedles = [
    '--tt-ios-bg-page: rgba(252, 252, 252, 1)',
    '--tt-ios-bubble-user: rgba(191, 218, 251, 1)',
    '--tt-ios-bubble-bot: rgba(233, 234, 235, 1)',
    '--tt-ios-text: rgba(17, 17, 17, 1)',
    '--tt-ios-text-secondary: rgba(102, 104, 107, 1)',
    '--tt-ios-link: rgba(44, 104, 246, 1)',
    '--tt-ios-hairline: rgba(231, 231, 232, 1)',
    '--tt-ios-drawer-width: 76vw',
    'cubic-bezier(0.32, 0.72, 0, 1)',
    'prefers-reduced-motion',
    '#send_textarea',
    '16px',
    '[data-tt-ios-policy-hidden="1"]',
    'input[type="checkbox"]',
    '-webkit-appearance: none',
    '#tt-ios-drawer',
    '#tt-ios-tabbar',
];
for (const line of styleNeedles) {
    if (!style.includes(line)) fail(`style.css missing ${line}`);
}

const indexNeedles = [
    'AI 回复配置',
    'API 连接',
    '回复格式',
    '世界书',
    '用户设置',
    '背景图',
    '人设管理',
    '角色管理',
    '当前聊天',
    '外观与扩展',
    '100vw',
    'max-width: 430px',
    'send_textarea',
    'data-tt-ios-policy-hidden',
    'claude-web',
    'prefers-reduced-motion',
    'visualViewport',
    'rgba(191, 218, 251, 1)',
    'rgba(252, 252, 252, 1)',
    'rgba(44, 104, 246, 1)',
];
for (const line of indexNeedles) {
    if (!index.includes(line)) fail(`index.js missing ${line}`);
}
if (index.includes('50vw') || style.includes('50vw') || theme.custom_css.includes('50vw')) fail('deliverables must not set 50vw');
if (/\(\?<=|\(\?<!/.test(index) || /static\s*\{/.test(index)) fail('index.js uses syntax that breaks older iOS WebKit');

const banned = ['邀请', '旁聊', '连接器', '资源库', '点子', 'Jolly', 'Veda'];
for (const word of banned) {
    if (index.includes(word)) fail(`index.js contains ${word}`);
    if (read('preview/index.html').includes(word)) fail(`preview contains ${word}`);
}

for (const key of ['display_name', 'js', 'css', 'author', 'version']) {
    if (!manifest[key]) fail(`manifest.${key} is required`);
}
if (manifest.js !== 'index.js' || manifest.css !== 'style.css') fail('manifest must point at index.js and style.css in the same directory');
if (manifest.display_name !== 'tt酒馆儿 iOS 浅色') fail('manifest display_name mismatch');
if (!String(manifest.version).startsWith('3.')) fail('manifest version should be 3.x');

const syntaxTargets = ['index.js', 'preview/start.js', 'preview/host-mock.js'];
for (const rel of syntaxTargets) {
    const syntax = spawnSync(process.execPath, ['--check', resolve(root, rel)], { encoding: 'utf8' });
    if (syntax.status !== 0) fail(`${rel} syntax: ${syntax.stderr || syntax.stdout}`);
}

if (!license.includes('GNU AFFERO GENERAL PUBLIC LICENSE')) fail('LICENSE is not AGPL-3.0');
for (const phrase of ['043e10c3', 'claude-web', 'NVWA', 'ios_policy', 'manifest.json', 'tt-ios-light.json', '桌面']) {
    if (!readme.includes(phrase)) fail(`README missing ${phrase}`);
}

if (failures.length) {
    for (const message of failures) console.error(`FAIL ${message}`);
    process.exit(1);
}

console.log('v3 package checks passed');
