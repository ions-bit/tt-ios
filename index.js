// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 秋
//
// tt酒馆儿 iOS light UI, version 2.
// Wraps the host DOM. Does not remove business ids or classes, and does not
// unhide ios_policy projections or patch the TauriTavern shell.

var PRESERVED_IDS = ['send_form', 'send_textarea', 'send_but'];

var DRAWER_IDS = [
    'ai-config-button',
    'sys-settings-button',
    'advanced-formatting-button',
    'WI-SP-button',
    'user-settings-button',
    'backgrounds-button',
    'extensions-settings-button',
    'persona-management-button',
    'rightNavHolder',
];

var MENU_SVG = '<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false"><path d="M1 1h16M1 6h16M1 11h16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg>';

var FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif';

var PHONE_QUERY = '(orientation: portrait) and (max-width: 430px)';

var CONFLICT_RE = /(^|[\/])(claude-web|nvwa)([\/]|$)|女娲/i;

var COLOR_TOKENS = {
    '--tt-ios-bg-page': '#FAFAFA',
    '--tt-ios-bg-card': '#FFFFFF',
    '--tt-ios-bubble-bot': '#E9EAEC',
    '--tt-ios-bubble-user': '#CBE5FE',
    '--tt-ios-text': '#010103',
    '--tt-ios-text-secondary': 'rgba(60, 60, 67, 0.6)',
    '--tt-ios-hairline': '#E8E9EB',
    '--tt-ios-hairline-soft': '#ECECEE',
    '--tt-ios-icon-circle': '#F2F2F7',
    '--tt-ios-action-grad': 'linear-gradient(180deg, #0B62D6, #3B56E3)',
    '--tt-ios-link': '#1162BE',
    '--tt-ios-status-ok': '#1A9141',
    '--tt-ios-status-ok-bg': '#CAEAD5',
    '--tt-ios-font-family': FONT_STACK,
    '--tt-ios-ease': 'cubic-bezier(0.32, 0.72, 0, 1)',
    '--tt-ios-radius-bubble': '20px',
    '--tt-ios-radius-card': '16px',
    '--tt-ios-hit-min': '44px',
    '--tt-ios-send-font-min': '16px',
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

var active = false;
var wired = false;
var forcedWidth = false;
var rootProps = [];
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

function setRoot(name, value) {
    document.documentElement.style.setProperty(name, value);
    if (rootProps.indexOf(name) === -1) {
        rootProps.push(name);
    }
}

function clearRoot() {
    var root = document.documentElement;
    var i;
    for (i = 0; i < rootProps.length; i++) {
        root.style.removeProperty(rootProps[i]);
    }
    rootProps = [];
    root.style.removeProperty('color-scheme');
}

function phonePortrait() {
    try {
        return window.matchMedia(PHONE_QUERY).matches;
    } catch (err) {
        return false;
    }
}

function hostDrawerBar() {
    return document.documentElement.hasAttribute('data-tt-drawer-bar');
}

function hostManagesKeyboard() {
    var tt = globalThis.__TAURITAVERN__;
    return !!(tt && tt.api && tt.api.layout);
}

function motionReduced() {
    var os = false;
    try {
        os = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (err) {
        os = false;
    }
    var box = document.getElementById('reduced_motion');
    var checked = !!(box && box.checked);
    var body = !!(document.body && document.body.classList.contains('reduced-motion'));
    return os || checked || body;
}

function applyTokens() {
    if (!active) {
        return;
    }
    var root = document.documentElement;
    var name;
    for (name in COLOR_TOKENS) {
        if (Object.prototype.hasOwnProperty.call(COLOR_TOKENS, name)) {
            setRoot(name, COLOR_TOKENS[name]);
        }
    }
    setRoot('--mainFontFamily', FONT_STACK);
    setRoot('--mainFontSize', 'calc(var(--fontScale, 1) * var(--tt-ios-font-body))');
    setRoot('--blurStrength', '0');
    setRoot('--shadowWidth', '0');
    for (name in SMART_MAP) {
        if (Object.prototype.hasOwnProperty.call(SMART_MAP, name)) {
            setRoot(name, SMART_MAP[name]);
        }
    }
    root.style.colorScheme = 'light';
}

function syncMotion() {
    if (!active) {
        return;
    }
    setRoot('--tt-ios-duration', motionReduced() ? '0ms' : '180ms');
}

function hostSheldWidth() {
    var ctx = getCtx();
    var pu = ctx && ctx.powerUserSettings;
    if (pu && typeof pu.chat_width === 'number' && pu.chat_width > 0) {
        return String(pu.chat_width) + 'vw';
    }
    return '';
}

function syncWidth() {
    if (!active) {
        return;
    }
    var root = document.documentElement;
    var current = (root.style.getPropertyValue('--sheldWidth') || '').replace(/\s+/g, '');
    if (phonePortrait()) {
        if (current !== '100vw') {
            setRoot('--sheldWidth', '100vw');
        } else if (rootProps.indexOf('--sheldWidth') === -1) {
            rootProps.push('--sheldWidth');
        }
        forcedWidth = true;
        return;
    }
    if (!forcedWidth) {
        return;
    }
    var host = hostSheldWidth().replace(/\s+/g, '');
    if (host) {
        setRoot('--sheldWidth', host);
    } else {
        root.style.removeProperty('--sheldWidth');
    }
    forcedWidth = false;
}

function readSafeBottom() {
    var probe = document.getElementById('tt-ios-safe-probe');
    if (!probe) {
        return 0;
    }
    var height = probe.offsetHeight;
    return height > 0 ? height : 0;
}

function keyboardOverlap() {
    var preview = document.documentElement.getAttribute('data-tt-ios-preview-keyboard');
    if (preview) {
        var previewPx = parseFloat(preview);
        if (previewPx > 0) {
            return previewPx;
        }
    }
    if (hostManagesKeyboard() || !phonePortrait()) {
        return 0;
    }
    var vv = window.visualViewport;
    if (!vv) {
        return 0;
    }
    var raw = window.innerHeight - vv.height - vv.offsetTop;
    if (raw > 80) {
        return Math.round(raw);
    }
    return 0;
}

function syncComposer() {
    if (!active) {
        return;
    }
    var overlap = phonePortrait() ? keyboardOverlap() : 0;
    var pad = overlap > 0 ? overlap : readSafeBottom();
    setRoot('--tt-ios-keyboard-overlap', overlap + 'px');
    setRoot('--tt-ios-composer-pad', pad + 'px');
}

function enforceSendTextarea() {
    var el = document.getElementById('send_textarea');
    if (!el || !active) {
        return;
    }
    var size = parseFloat(window.getComputedStyle(el).fontSize);
    if (!size || size < 16) {
        el.style.setProperty('font-size', '16px', 'important');
        el.setAttribute('data-tt-ios-font-floor', '1');
        return;
    }
    if (el.getAttribute('data-tt-ios-font-floor') === '1') {
        el.style.removeProperty('font-size');
        el.removeAttribute('data-tt-ios-font-floor');
    }
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function labelFor(id) {
    var root = document.getElementById(id);
    if (!root) {
        return id;
    }
    var icon = root.querySelector('.drawer-icon');
    if (icon && icon.getAttribute('title')) {
        return icon.getAttribute('title');
    }
    var toggle = root.querySelector('.drawer-toggle');
    if (toggle && toggle.getAttribute('title')) {
        return toggle.getAttribute('title');
    }
    return id;
}

function renderRows() {
    var group = document.getElementById('tt-ios-drawer-group');
    if (!group) {
        return;
    }
    var html = '';
    var i;
    for (i = 0; i < DRAWER_IDS.length; i++) {
        var id = DRAWER_IDS[i];
        html += '<button type="button" class="tt-ios-row" data-tt-ios-target="' + id + '">';
        html += '<span class="tt-ios-disk" aria-hidden="true"></span>';
        html += '<span class="tt-ios-row-title">' + escapeHtml(labelFor(id)) + '</span>';
        html += '<span class="tt-ios-chevron" aria-hidden="true"></span>';
        html += '</button>';
    }
    group.innerHTML = html;
}

function removeNode(id) {
    var node = document.getElementById(id);
    if (node && node.parentNode) {
        node.parentNode.removeChild(node);
    }
}

function closeDrawer() {
    document.documentElement.classList.remove('tt-ios-drawer-open');
    var menu = document.getElementById('tt-ios-menu');
    var drawer = document.getElementById('tt-ios-drawer');
    if (menu) {
        menu.setAttribute('aria-expanded', 'false');
    }
    if (drawer) {
        drawer.setAttribute('aria-hidden', 'true');
    }
}

function openDrawer() {
    document.documentElement.classList.add('tt-ios-drawer-open');
    var menu = document.getElementById('tt-ios-menu');
    var drawer = document.getElementById('tt-ios-drawer');
    if (menu) {
        menu.setAttribute('aria-expanded', 'true');
    }
    if (drawer) {
        drawer.setAttribute('aria-hidden', 'false');
    }
}

function onMenuClick() {
    if (document.documentElement.classList.contains('tt-ios-drawer-open')) {
        closeDrawer();
    } else {
        openDrawer();
    }
}

function activateEntry(id) {
    closeDrawer();
    var root = document.getElementById(id);
    if (!root) {
        return;
    }
    var toggle = root.querySelector('.drawer-toggle');
    if (toggle && typeof toggle.click === 'function') {
        toggle.click();
    }
}

function onDrawerClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') {
        return;
    }
    var row = target.closest('.tt-ios-row');
    if (!row) {
        return;
    }
    var id = row.getAttribute('data-tt-ios-target');
    if (!id) {
        return;
    }
    event.preventDefault();
    activateEntry(id);
}

function ensureProbe() {
    if (document.getElementById('tt-ios-safe-probe') || !document.body) {
        return;
    }
    var probe = document.createElement('div');
    probe.id = 'tt-ios-safe-probe';
    probe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(probe);
}

function ensureMenu() {
    var bar = document.getElementById('top-bar');
    if (!bar || document.getElementById('tt-ios-menu')) {
        return;
    }
    var menu = document.createElement('button');
    menu.id = 'tt-ios-menu';
    menu.type = 'button';
    menu.setAttribute('aria-label', '菜单');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-controls', 'tt-ios-drawer');
    menu.innerHTML = MENU_SVG;
    menu.addEventListener('click', onMenuClick);
    bar.insertBefore(menu, bar.firstChild);
}

function ensureDrawer() {
    if (!document.body) {
        return;
    }
    var drawer = document.getElementById('tt-ios-drawer');
    if (!drawer) {
        drawer = document.createElement('nav');
        drawer.id = 'tt-ios-drawer';
        drawer.setAttribute('aria-label', '功能');
        drawer.setAttribute('aria-hidden', 'true');
        drawer.innerHTML = '<p class="tt-ios-drawer-heading">功能</p><div class="tt-ios-group" id="tt-ios-drawer-group"></div>';
        drawer.addEventListener('click', onDrawerClick);
        document.body.appendChild(drawer);
    }
    renderRows();
}

function ensureScrim() {
    if (!document.body || document.getElementById('tt-ios-scrim')) {
        return;
    }
    var scrim = document.createElement('button');
    scrim.id = 'tt-ios-scrim';
    scrim.type = 'button';
    scrim.setAttribute('aria-label', '关闭菜单');
    scrim.addEventListener('click', closeDrawer);
    document.body.appendChild(scrim);
}

function syncChrome() {
    if (!active) {
        return;
    }
    var phone = phonePortrait();
    document.documentElement.classList.toggle('tt-ios-phone', phone);
    ensureProbe();
    if (!phone || hostDrawerBar()) {
        closeDrawer();
        removeNode('tt-ios-menu');
        removeNode('tt-ios-drawer');
        removeNode('tt-ios-scrim');
        return;
    }
    ensureMenu();
    ensureDrawer();
    ensureScrim();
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
        if (key === 'disabledExtensions' || key === 'apiUrl') {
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
    syncWidth();
    syncChrome();
    syncComposer();
    enforceSendTextarea();
    keepPreservedIds();
}

function keepPreservedIds() {
    var i;
    for (i = 0; i < PRESERVED_IDS.length; i++) {
        document.getElementById(PRESERVED_IDS[i]);
    }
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
    if (!active || !document.documentElement) {
        return;
    }
    styleObserver = new MutationObserver(function () {
        syncWidth();
        syncChrome();
    });
    styleObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style', 'data-tt-drawer-bar'],
    });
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
    watchMedia(PHONE_QUERY, function () {
        syncWidth();
        syncChrome();
        syncComposer();
    });
    watchMedia('(prefers-reduced-motion: reduce)', syncMotion);
    window.addEventListener('resize', function () {
        syncWidth();
        syncChrome();
        syncComposer();
        enforceSendTextarea();
    });
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncComposer);
        window.visualViewport.addEventListener('scroll', syncComposer);
    }
    document.addEventListener('change', function (event) {
        var target = event.target;
        if (!target) {
            return;
        }
        if (target.id === 'reduced_motion') {
            syncMotion();
        }
        if (target.id === 'themes') {
            setTimeout(applyAll, 0);
        }
    });
    document.addEventListener('focusin', function (event) {
        var target = event.target;
        if (target && target.id === 'send_textarea') {
            enforceSendTextarea();
            syncComposer();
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
    clearRoot();
    var area = document.getElementById('send_textarea');
    if (area && area.getAttribute('data-tt-ios-font-floor') === '1') {
        area.style.removeProperty('font-size');
        area.removeAttribute('data-tt-ios-font-floor');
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
    var root = document.documentElement;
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
    forcedWidth = false;
    closeDrawer();
    document.documentElement.classList.remove('tt-ios-phone');
    removeNode('tt-ios-menu');
    removeNode('tt-ios-drawer');
    removeNode('tt-ios-scrim');
    removeNode('tt-ios-safe-probe');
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

boot();
