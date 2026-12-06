// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 秋
//
// tt酒馆儿 iOS 浅色 · P0 extension entry.
// Writes --tt-ios-* and maps them onto --SmartTheme*.
// Keeps iPhone portrait chat width at 100vw and the send field at >= 16px.
// Does not remove host ids or classes. Does not unhide ios_policy projections.

var FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif';

var TOKENS = {
    '--tt-ios-bg-page': '#FAFAFA',
    '--tt-ios-bg-card': '#FFFFFF',
    '--tt-ios-bubble-bot': '#E9EAEC',
    '--tt-ios-bubble-user': '#CBE5FE',
    '--tt-ios-text': '#010103',
    '--tt-ios-text-secondary': 'rgba(60, 60, 67, 0.6)',
    '--tt-ios-hairline': '#E8E9EB',
    '--tt-ios-action-grad': 'linear-gradient(90deg, #0B62D6, #3B56E3)',
    '--tt-ios-link': '#1162BE',
    '--tt-ios-status-ok': '#1A9141',
    '--tt-ios-status-ok-bg': '#CAEAD5',
    '--tt-ios-icon-circle': '#F2F2F7',
    '--tt-ios-font-family': FONT_STACK,
    '--tt-ios-ease': 'cubic-bezier(0.32, 0.72, 0, 1)',
    '--tt-ios-duration': '180ms',
    '--tt-ios-radius-bubble': '20px',
    '--tt-ios-hit-min': '44px',
    '--tt-ios-send-font-min': '16px',
    '--tt-ios-font-body': 'clamp(16px, 13.091px + 0.909vw, 17px)',
    '--tt-ios-font-title': 'clamp(19.2px, 15.709px + 1.091vw, 20.4px)',
};

var SMART_MAP = {
    '--SmartThemeBodyColor': 'var(--tt-ios-text)',
    '--SmartThemeEmColor': 'var(--tt-ios-text)',
    '--SmartThemeUnderlineColor': 'var(--tt-ios-link)',
    '--SmartThemeQuoteColor': 'var(--tt-ios-link)',
    '--SmartThemeBlurTintColor': 'var(--tt-ios-bg-page)',
    '--SmartThemeChatTintColor': 'var(--tt-ios-bg-page)',
    '--SmartThemeUserMesBlurTintColor': 'var(--tt-ios-bubble-user)',
    '--SmartThemeBotMesBlurTintColor': 'var(--tt-ios-bubble-bot)',
    '--SmartThemeBorderColor': 'var(--tt-ios-hairline)',
    '--SmartThemeShadowColor': 'rgba(0, 0, 0, 0)',
    '--SmartThemeBlurStrength': '0px',
};

var PHONE_PORTRAIT = '(orientation: portrait) and (max-width: 430px)';
var CONFLICT_RE = /(^|[\\/])(claude-web|nvwa)([\\/]|$)|女娲/i;

var active = true;
var wired = false;
var styleObserver = null;
var classObserver = null;

function getCtx() {
    var st = globalThis.SillyTavern;
    if (!st || typeof st.getContext !== 'function') {
        return null;
    }
    try {
        return st.getContext();
    } catch (err) {
        return null;
    }
}

function applyTokens() {
    if (!active) {
        return;
    }
    var root = document.documentElement;
    var name;
    for (name in TOKENS) {
        if (Object.prototype.hasOwnProperty.call(TOKENS, name)) {
            root.style.setProperty(name, TOKENS[name]);
        }
    }
    root.style.setProperty('--mainFontFamily', FONT_STACK);
    root.style.setProperty('--mainFontSize', 'calc(var(--fontScale, 1) * var(--tt-ios-font-body))');
    root.style.setProperty('--blurStrength', '0');
    root.style.setProperty('--shadowWidth', '0');
    for (name in SMART_MAP) {
        if (Object.prototype.hasOwnProperty.call(SMART_MAP, name)) {
            root.style.setProperty(name, SMART_MAP[name]);
        }
    }
    root.style.colorScheme = 'light';
}

function motionReduced() {
    var os = false;
    try {
        os = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (err) {
        os = false;
    }
    var tavern = document.body && document.body.classList.contains('reduced-motion');
    return os || tavern;
}

function syncMotion() {
    if (!active) {
        return;
    }
    document.documentElement.style.setProperty('--tt-ios-duration', motionReduced() ? '0ms' : '180ms');
}

function hostSheldWidth() {
    var ctx = getCtx();
    var pu = ctx && ctx.powerUserSettings;
    if (pu && typeof pu.chat_width === 'number' && pu.chat_width > 0) {
        return String(pu.chat_width) + 'vw';
    }
    return '';
}

function enforcePhonePortraitWidth() {
    if (!active) {
        return;
    }
    var root = document.documentElement;
    var portrait = false;
    try {
        portrait = window.matchMedia(PHONE_PORTRAIT).matches;
    } catch (err) {
        portrait = false;
    }
    var current = (root.style.getPropertyValue('--sheldWidth') || '').replace(/\s+/g, '');
    if (portrait) {
        if (current !== '100vw') {
            root.style.setProperty('--sheldWidth', '100vw');
        }
        return;
    }
    var host = hostSheldWidth().replace(/\s+/g, '');
    if (host && current === '100vw' && host !== '100vw') {
        root.style.setProperty('--sheldWidth', host);
    }
}

function enforceSendTextarea() {
    var el = document.getElementById('send_textarea');
    if (!el) {
        return;
    }
    var size = parseFloat(window.getComputedStyle(el).fontSize);
    if (!size || size < 16) {
        el.style.setProperty('font-size', '16px', 'important');
        el.dataset.ttIosFontFloor = '1';
        return;
    }
    if (el.dataset.ttIosFontFloor === '1') {
        el.style.removeProperty('font-size');
        delete el.dataset.ttIosFontFloor;
    }
}

function keepPolicyHidden() {
    var nodes = document.querySelectorAll('[data-tt-ios-policy-hidden="1"]');
    var i;
    for (i = 0; i < nodes.length; i++) {
        nodes[i].hidden = true;
    }
}

function readDisabled(settings) {
    var raw = settings && settings.disabledExtensions;
    if (!raw || typeof raw.length !== 'number') {
        return [];
    }
    var names = [];
    var i;
    for (i = 0; i < raw.length; i++) {
        names.push(String(raw[i]));
    }
    return names;
}

function listEnabledExtensionNames() {
    var ctx = getCtx();
    var settings = ctx && ctx.extensionSettings;
    if (!settings) {
        return [];
    }
    var disabled = readDisabled(settings);
    var names = [];
    var key;
    for (key in settings) {
        if (!Object.prototype.hasOwnProperty.call(settings, key)) {
            continue;
        }
        if (key === 'disabledExtensions') {
            continue;
        }
        if (disabled.indexOf(key) === -1) {
            names.push(key);
        }
    }
    return names;
}

function findSkinConflicts() {
    var found = [];
    var seen = {};
    function add(label) {
        if (!label || seen[label]) {
            return;
        }
        seen[label] = true;
        found.push(label);
    }
    var names = listEnabledExtensionNames();
    var i;
    for (i = 0; i < names.length; i++) {
        if (CONFLICT_RE.test(names[i])) {
            add(names[i]);
        }
    }
    var nodes = document.querySelectorAll('link[href], script[src]');
    for (i = 0; i < nodes.length; i++) {
        var url = nodes[i].href || nodes[i].getAttribute('src') || '';
        if (CONFLICT_RE.test(url)) {
            add(url);
        }
    }
    return found;
}

function warnDoubleSkin() {
    var conflicts = findSkinConflicts();
    if (!conflicts.length) {
        return;
    }
    var message = 'tt酒馆儿 iOS 浅色与 claude-web 或 NVWA 同时开启会叠两层皮肤。请只保留其中一个。';
    console.warn('[tt-ios-light] ' + message, conflicts);
    var warned = false;
    try {
        warned = sessionStorage.getItem('tt-ios-light-double-skin') === '1';
        if (!warned) {
            sessionStorage.setItem('tt-ios-light-double-skin', '1');
        }
    } catch (err) {
        warned = globalThis.__ttIosLightDoubleSkinWarned === true;
        globalThis.__ttIosLightDoubleSkinWarned = true;
    }
    if (warned) {
        return;
    }
    if (globalThis.toastr && typeof globalThis.toastr.warning === 'function') {
        globalThis.toastr.warning(message, '双重皮肤');
    }
}

function applyAll() {
    if (!active) {
        return;
    }
    applyTokens();
    syncMotion();
    enforcePhonePortraitWidth();
    enforceSendTextarea();
    keepPolicyHidden();
}

function watchMedia(query, fn) {
    var media;
    try {
        media = window.matchMedia(query);
    } catch (err) {
        return;
    }
    if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', fn);
    } else if (typeof media.addListener === 'function') {
        media.addListener(fn);
    }
}

function connectObservers() {
    if (styleObserver) {
        styleObserver.disconnect();
        styleObserver = null;
    }
    if (classObserver) {
        classObserver.disconnect();
        classObserver = null;
    }
    if (!active) {
        return;
    }
    if (document.documentElement) {
        styleObserver = new MutationObserver(function () {
            enforcePhonePortraitWidth();
        });
        styleObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['style'],
        });
    }
    if (document.body) {
        classObserver = new MutationObserver(function () {
            syncMotion();
        });
        classObserver.observe(document.body, {
            attributes: true,
            attributeFilter: ['class'],
        });
    }
}

function wire() {
    if (wired) {
        return;
    }
    wired = true;

    watchMedia(PHONE_PORTRAIT, enforcePhonePortraitWidth);
    watchMedia('(prefers-reduced-motion: reduce)', syncMotion);

    document.addEventListener('change', function (event) {
        var target = event.target;
        if (!target || target.id !== 'themes') {
            return;
        }
        setTimeout(applyAll, 0);
    });

    document.addEventListener('focusin', function (event) {
        var target = event.target;
        if (target && target.id === 'send_textarea') {
            enforceSendTextarea();
        }
    }, true);

    var ctx = getCtx();
    if (ctx && ctx.eventSource && ctx.event_types && ctx.event_types.APP_READY) {
        ctx.eventSource.on(ctx.event_types.APP_READY, function () {
            applyAll();
            warnDoubleSkin();
        });
    }
}

function boot() {
    active = true;
    wire();
    connectObservers();
    applyAll();
    warnDoubleSkin();
    setTimeout(applyAll, 0);
    setTimeout(applyAll, 300);
}

function restoreHostTheme() {
    var root = document.documentElement;
    var name;
    for (name in TOKENS) {
        if (Object.prototype.hasOwnProperty.call(TOKENS, name)) {
            root.style.removeProperty(name);
        }
    }
    root.style.removeProperty('--mainFontFamily');
    root.style.removeProperty('--mainFontSize');
    root.style.removeProperty('--tt-ios-duration');
    root.style.removeProperty('color-scheme');

    var area = document.getElementById('send_textarea');
    if (area && area.dataset.ttIosFontFloor === '1') {
        area.style.removeProperty('font-size');
        delete area.dataset.ttIosFontFloor;
    }

    var ctx = getCtx();
    var pu = ctx && ctx.powerUserSettings;
    if (!pu) {
        return;
    }
    var pairs = [
        ['--SmartThemeBodyColor', pu.main_text_color],
        ['--SmartThemeEmColor', pu.italics_text_color],
        ['--SmartThemeUnderlineColor', pu.underline_text_color],
        ['--SmartThemeQuoteColor', pu.quote_text_color],
        ['--SmartThemeBlurTintColor', pu.blur_tint_color],
        ['--SmartThemeChatTintColor', pu.chat_tint_color],
        ['--SmartThemeUserMesBlurTintColor', pu.user_mes_blur_tint_color],
        ['--SmartThemeBotMesBlurTintColor', pu.bot_mes_blur_tint_color],
        ['--SmartThemeShadowColor', pu.shadow_color],
        ['--SmartThemeBorderColor', pu.border_color],
    ];
    var i;
    for (i = 0; i < pairs.length; i++) {
        if (typeof pairs[i][1] === 'string' && pairs[i][1]) {
            root.style.setProperty(pairs[i][0], pairs[i][1]);
        }
    }
    if (typeof pu.blur_strength === 'number') {
        root.style.setProperty('--blurStrength', String(pu.blur_strength));
        root.style.setProperty('--SmartThemeBlurStrength', 'calc(var(--blurStrength) * 1px)');
    }
    if (typeof pu.shadow_width === 'number') {
        root.style.setProperty('--shadowWidth', String(pu.shadow_width));
    }
    if (typeof pu.chat_width === 'number' && pu.chat_width > 0) {
        root.style.setProperty('--sheldWidth', String(pu.chat_width) + 'vw');
    }
    if (typeof pu.font_scale === 'number') {
        root.style.setProperty('--fontScale', String(pu.font_scale));
    }
}

export function onActivate() {
    boot();
}

export function onEnable() {
    boot();
}

export function onDisable() {
    active = false;
    if (styleObserver) {
        styleObserver.disconnect();
        styleObserver = null;
    }
    if (classObserver) {
        classObserver.disconnect();
        classObserver = null;
    }
    restoreHostTheme();
}

/*
P1（本轮不实现）
- 居中角色轨：在现有聊天头上追加头像与状态，保留 mes 的 id 与 class
- 胶囊输入条：包装 #send_form，保留 #send_textarea 与 #send_but
- 欢迎品牌：去掉欢迎页里 SillyTavern Logo 的误导文案

P2（本轮不实现）
- 九个抽屉收成一枚圆形按钮。保留 ai-config-button、sys-settings-button、
  advanced-formatting-button、WI-SP-button、user-settings-button、
  backgrounds-button、extensions-settings-button、persona-management-button、
  rightNavHolder
- 疏朗列表与 artifact 卡。卡底用 --tt-ios-bg-card，描边用 --tt-ios-hairline

P3（本轮不实现）
- 覆盖既有设置面板
- 安全区、状态栏、启动页属于客户端壳。扩展够不到时才单独立项，本包不改客户端
*/

boot();
