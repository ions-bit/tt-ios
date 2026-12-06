// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 秋
//
// tt酒馆儿 iOS 浅色 · Version v3.
// Theme tokens plus phone chrome. Does not remove host ids or classes,
// does not unhide ios_policy nodes, and does not patch the TauriTavern shell.

var FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif';

var PHONE_QUERY = '(orientation: portrait) and (max-width: 430px)';

var CONFLICT_RE = /(^|[\/])(claude-web|nvwa)([\/]|$)|女娲/i;

var SEND_IDS = ['send_form', 'send_textarea', 'send_but'];

var GROUPS = [
    {
        label: '对话',
        rows: [{ id: 'chat', label: '当前聊天', icon: 'chat' }],
    },
    {
        label: '角色',
        rows: [
            { id: 'rightNavHolder', label: '角色管理', icon: 'people' },
            { id: 'persona-management-button', label: '人设管理', icon: 'person' },
        ],
    },
    {
        label: '生成',
        rows: [
            { id: 'ai-config-button', label: 'AI 回复配置', icon: 'sliders' },
            { id: 'sys-settings-button', label: 'API 连接', icon: 'plug' },
            { id: 'advanced-formatting-button', label: '回复格式', icon: 'text' },
            { id: 'WI-SP-button', label: '世界书', icon: 'book' },
        ],
    },
    {
        label: '外观与扩展',
        rows: [
            { id: 'backgrounds-button', label: '背景图', icon: 'image' },
            { id: 'extensions-settings-button', label: '扩展', icon: 'blocks' },
            { id: 'user-settings-button', label: '用户设置', icon: 'gear' },
        ],
    },
];

var TABS = [
    { id: 'chat', label: '聊天', icon: 'chat' },
    { id: 'rightNavHolder', label: '角色管理', icon: 'people' },
    { id: 'WI-SP-button', label: '世界书', icon: 'book' },
    { id: 'ai-config-button', label: 'AI 回复配置', icon: 'sliders' },
    { id: 'user-settings-button', label: '用户设置', icon: 'gear' },
];

var TITLES = {
    chat: '当前聊天',
    'ai-config-button': 'AI 回复配置',
    'sys-settings-button': 'API 连接',
    'advanced-formatting-button': '回复格式',
    'WI-SP-button': '世界书',
    'user-settings-button': '用户设置',
    'backgrounds-button': '背景图',
    'extensions-settings-button': '扩展',
    'persona-management-button': '人设管理',
    rightNavHolder: '角色管理',
};

var ICONS = {
    menu: '<path d="M1 1.5h19M1 10.5h19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    ellipsis: '<circle cx="5" cy="12" r="1.45" fill="currentColor"></circle><circle cx="12" cy="12" r="1.45" fill="currentColor"></circle><circle cx="19" cy="12" r="1.45" fill="currentColor"></circle>',
    close: '<path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    chat: '<path d="M6 16.8V7.8A2.3 2.3 0 0 1 8.3 5.5h7.4A2.3 2.3 0 0 1 18 7.8v5.2a2.3 2.3 0 0 1-2.3 2.3H9.2L6 18.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>',
    people: '<circle cx="9" cy="8" r="2.1" fill="none" stroke="currentColor" stroke-width="1.7"></circle><circle cx="16" cy="9" r="1.7" fill="none" stroke="currentColor" stroke-width="1.7"></circle><path d="M4.6 18.4c.8-2.7 2.5-4 4.4-4s3.6 1.3 4.4 4M13.2 14.8c.7-.4 1.6-.6 2.5-.6 1.5 0 2.8.9 3.4 2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    person: '<circle cx="12" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.7"></circle><path d="M5.6 19.2c1-3.3 3.1-4.9 6.4-4.9s5.4 1.6 6.4 4.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    sliders: '<path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path><circle cx="9" cy="8" r="2.1" fill="var(--tt-ios-bg-page)" stroke="currentColor" stroke-width="1.7"></circle><circle cx="15" cy="16" r="2.1" fill="var(--tt-ios-bg-page)" stroke="currentColor" stroke-width="1.7"></circle>',
    plug: '<path d="M8 8V4.5M16 8V4.5M7 8h10v3.5a5 5 0 0 1-10 0V8zM12 16.5V20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path>',
    text: '<path d="M5 7h14M5 12h14M5 17h9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    book: '<path d="M12 6.2c-2-1.3-4.3-1.7-7-1.4v12.6c2.7-.3 5 .1 7 1.4 2-1.3 4.3-1.7 7-1.4V4.8c-2.7-.3-5 .1-7 1.4zM12 6.2v12.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"></rect><circle cx="9" cy="10" r="1.3" fill="none" stroke="currentColor" stroke-width="1.7"></circle><path d="M4 16l4.2-3.2L12 16l2.4-1.8L20 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>',
    blocks: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"></rect><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"></rect><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"></rect><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"></rect>',
    gear: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7V20a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"></circle>',
    search: '<circle cx="11" cy="11" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"></circle><path d="M15.5 15.5L20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>',
    pencil: '<path d="M14.2 5.2l4.6 4.6L8.2 20.4H3.8v-4.4L14.2 5.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path>',
};

var COLOR_TOKENS = {
    '--tt-ios-bg-page': 'rgba(252, 252, 252, 1)',
    '--tt-ios-bg-card': 'rgba(255, 255, 255, 1)',
    '--tt-ios-bg-form': 'rgba(243, 244, 245, 1)',
    '--tt-ios-bg-selected': 'rgba(238, 239, 240, 1)',
    '--tt-ios-bubble-bot': 'rgba(233, 234, 235, 1)',
    '--tt-ios-bubble-user': 'rgba(191, 218, 251, 1)',
    '--tt-ios-text': 'rgba(17, 17, 17, 1)',
    '--tt-ios-text-secondary': 'rgba(102, 104, 107, 1)',
    '--tt-ios-hairline': 'rgba(231, 231, 232, 1)',
    '--tt-ios-hairline-soft': 'rgba(238, 238, 238, 1)',
    '--tt-ios-link': 'rgba(44, 104, 246, 1)',
    '--tt-ios-switch-off': 'rgba(233, 233, 235, 1)',
    '--tt-ios-font-family': FONT_STACK,
    '--tt-ios-ease': 'cubic-bezier(0.32, 0.72, 0, 1)',
    '--tt-ios-ease-drawer': 'cubic-bezier(0.22, 1.15, 0.36, 1)',
    '--tt-ios-radius-bubble': '20px',
    '--tt-ios-radius-card': '16px',
    '--tt-ios-hit-min': '44px',
    '--tt-ios-send-font-min': '16px',
    '--tt-ios-font-body': 'clamp(16px, calc(11.4286px + 1.4286vw), 17px)',
    '--tt-ios-font-title': '34px',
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
var currentId = 'chat';
var rootProps = [];
var parked = [];
var styleObserver = null;
var bodyObserver = null;
var syncing = false;

function getCtx() {
    var st = globalThis.SillyTavern;
    if (!st || typeof st.getContext !== 'function') return null;
    try {
        return st.getContext();
    } catch (err) {
        return null;
    }
}

function setRoot(name, value) {
    document.documentElement.style.setProperty(name, value);
    if (rootProps.indexOf(name) === -1) rootProps.push(name);
}

function clearRoot() {
    var root = document.documentElement;
    var i;
    for (i = 0; i < rootProps.length; i++) root.style.removeProperty(rootProps[i]);
    rootProps = [];
    root.style.removeProperty('color-scheme');
}

function phonePortrait() {
    if (document.documentElement.getAttribute('data-tt-ios-force-phone') === '1') return true;
    try {
        return window.matchMedia(PHONE_QUERY).matches;
    } catch (err) {
        return false;
    }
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

function icon(name) {
    var body = ICONS[name] || ICONS.person;
    var wide = name === 'menu';
    var box = wide ? '0 0 21 12' : '0 0 24 24';
    var w = wide ? '21' : '22';
    var h = wide ? '12' : '22';
    return '<svg viewBox="' + box + '" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">' + body + '</svg>';
}

function two(n) {
    var text = String(n);
    return text.length < 2 ? '0' + text : text;
}

function formatHm(raw) {
    var text = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    var matched = text.match(/(\d{1,2}):(\d{2})/);
    if (matched) return two(matched[1]) + ':' + matched[2];
    var parsed = Date.parse(text);
    if (!isNaN(parsed)) {
        var date = new Date(parsed);
        return two(date.getHours()) + ':' + two(date.getMinutes());
    }
    return '';
}

function applyTokens() {
    if (!active) return;
    var name;
    for (name in COLOR_TOKENS) {
        if (Object.prototype.hasOwnProperty.call(COLOR_TOKENS, name)) setRoot(name, COLOR_TOKENS[name]);
    }
    setRoot('--mainFontFamily', FONT_STACK);
    setRoot('--mainFontSize', 'calc(var(--fontScale, 1) * var(--tt-ios-font-body))');
    setRoot('--tt-ios-font-secondary', 'calc(var(--fontScale, 1) * 15px)');
    setRoot('--tt-ios-line-body', 'calc(var(--fontScale, 1) * 22px)');
    setRoot('--blurStrength', '0');
    setRoot('--shadowWidth', '0');
    for (name in SMART_MAP) {
        if (Object.prototype.hasOwnProperty.call(SMART_MAP, name)) setRoot(name, SMART_MAP[name]);
    }
    document.documentElement.style.colorScheme = 'light';
}

function syncMotion() {
    if (!active) return;
    var reduced = motionReduced();
    document.documentElement.classList.toggle('tt-ios-reduced', reduced);
    setRoot('--tt-ios-duration', reduced ? '0ms' : '180ms');
    setRoot('--tt-ios-duration-drawer', reduced ? '0ms' : '360ms');
}

function hostSheldWidth() {
    var ctx = getCtx();
    var pu = ctx && ctx.powerUserSettings;
    if (pu && typeof pu.chat_width === 'number' && pu.chat_width > 0) return String(pu.chat_width) + 'vw';
    return '';
}

function syncWidth() {
    if (!active) return;
    var root = document.documentElement;
    var current = (root.style.getPropertyValue('--sheldWidth') || '').replace(/\s+/g, '');
    if (phonePortrait()) {
        if (current !== '100vw') setRoot('--sheldWidth', '100vw');
        else if (rootProps.indexOf('--sheldWidth') === -1) rootProps.push('--sheldWidth');
        forcedWidth = true;
        return;
    }
    if (!forcedWidth) return;
    var host = hostSheldWidth().replace(/\s+/g, '');
    if (host) setRoot('--sheldWidth', host);
    else root.style.removeProperty('--sheldWidth');
    forcedWidth = false;
}

function keyboardOverlap() {
    var preview = document.documentElement.getAttribute('data-tt-ios-preview-keyboard');
    if (preview) {
        var previewPx = parseFloat(preview);
        if (previewPx > 0) return previewPx;
    }
    if (!phonePortrait() || hostManagesKeyboard()) return 0;
    var vv = window.visualViewport;
    if (!vv) return 0;
    var raw = window.innerHeight - vv.height - vv.offsetTop;
    if (raw > 80) return Math.round(raw);
    return 0;
}

function syncComposer() {
    if (!active) return;
    var overlap = phonePortrait() ? keyboardOverlap() : 0;
    setRoot('--tt-ios-keyboard-overlap', overlap + 'px');
    document.documentElement.classList.toggle('tt-ios-keyboard', overlap > 0);
    syncDraft();
}

function syncDraft() {
    var area = document.getElementById('send_textarea');
    var has = !!(area && String(area.value || '').replace(/\s+/g, ''));
    document.documentElement.classList.toggle('tt-ios-has-draft', has);
}

function enforceSendTextarea() {
    var el = document.getElementById('send_textarea');
    if (!el || !active) return;
    if (!el.getAttribute('placeholder')) el.setAttribute('placeholder', '发消息');
    var size = parseFloat(window.getComputedStyle(el).fontSize);
    if (!size || size < 16) {
        el.style.setProperty('font-size', '16px', 'important');
        el.setAttribute('data-tt-ios-font-floor', '1');
        return;
    }
    if (el.getAttribute('data-tt-ios-font-floor') === '1' && size >= 16) {
        el.style.removeProperty('font-size');
        el.removeAttribute('data-tt-ios-font-floor');
    }
}

function keepPolicyHidden() {
    var nodes = document.querySelectorAll('[data-tt-ios-policy-hidden="1"]');
    var i;
    for (i = 0; i < nodes.length; i++) {
        nodes[i].hidden = true;
        nodes[i].setAttribute('aria-hidden', 'true');
    }
}

function el(id) {
    return document.getElementById(id);
}

function removeNode(node) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
}

function chineseLabel(id, fallback) {
    var root = el(id);
    if (!root || !root.querySelector) return fallback;
    var iconNode = root.querySelector('.drawer-toggle, .drawer-icon');
    var title = iconNode ? (iconNode.getAttribute('data-tt-label') || iconNode.getAttribute('title') || '') : '';
    if (title && /[\u4e00-\u9fff]/.test(title) && title.length <= 12) return title;
    return fallback;
}

function avatarUrl(ch) {
    if (!ch) return '';
    if (ch.avatar_url) return String(ch.avatar_url);
    var file = ch.avatar ? String(ch.avatar) : '';
    if (!file) return '';
    if (/^(https?:|data:|blob:|\/)/.test(file)) return file;
    if (file.indexOf('/') !== -1 && /\.(svg|png|jpe?g|webp|gif)(\?|$)/i.test(file)) return file;
    return '/thumbnail?type=avatar&file=' + encodeURIComponent(file);
}

function prettyId(value) {
    return String(value || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function sessionName(ctx) {
    if (ctx && typeof ctx.getCurrentChatId === 'function') {
        try {
            var chat = ctx.getCurrentChatId();
            if (chat) return prettyId(chat);
        } catch (err) {
            /* host lookup is optional */
        }
    }
    if (ctx && ctx.chatId) return prettyId(ctx.chatId);
    return '';
}

function readIdentity() {
    var ctx = getCtx();
    var ch = null;
    if (ctx && ctx.characters && ctx.characterId !== undefined && ctx.characterId !== null) {
        ch = ctx.characters[ctx.characterId] || null;
    }
    var name = '';
    if (ch && ch.name) name = String(ch.name).trim();
    if (!name && ctx && ctx.name2) name = String(ctx.name2).trim();
    var domName = document.querySelector('#chat .mes[is_user="false"] .name_text');
    if (!name && domName) name = String(domName.textContent || '').trim();
    var session = sessionName(ctx);
    var capsule = name || session || '聊天';
    var drawerTitle = name || '菜单';
    var url = avatarUrl(ch);
    if (!url) {
        var domImg = document.querySelector('#chat .mes[is_user="false"] .avatar img');
        if (domImg && domImg.getAttribute('src')) url = domImg.getAttribute('src');
    }
    var statusNode = document.querySelector('[data-tt-host-status]') || el('character_status');
    var status = statusNode ? String(statusNode.textContent || '').trim() : '';
    return { capsule: capsule, drawerTitle: drawerTitle, url: url, status: status };
}

function paintIdentity() {
    var data = readIdentity();
    var name = el('tt-ios-name');
    var title = el('tt-ios-drawer-title');
    var sub = el('tt-ios-subtitle');
    if (name && name.textContent !== data.capsule) name.textContent = data.capsule;
    if (title && title.textContent !== data.drawerTitle) title.textContent = data.drawerTitle;
    if (sub && sub.textContent !== (data.status || '')) sub.textContent = data.status || '';
    var wrap = el('tt-ios-avatar');
    if (!wrap) return;
    var img = wrap.querySelector('img');
    if (!data.url) {
        wrap.classList.add('is-fallback');
        return;
    }
    if (!img) {
        img = document.createElement('img');
        img.alt = '';
        wrap.insertBefore(img, wrap.firstChild);
    }
    if (img.getAttribute('src') !== data.url) {
        img.onload = function () { wrap.classList.remove('is-fallback'); };
        img.onerror = function () { wrap.classList.add('is-fallback'); };
        img.setAttribute('src', data.url);
    }
}

function detectGroup() {
    var ctx = getCtx();
    if (ctx && (ctx.groupId || ctx.selected_group)) return true;
    var names = {};
    var nodes = document.querySelectorAll('#chat .mes[is_user="false"] .name_text');
    var i, text;
    for (i = 0; i < nodes.length; i++) {
        text = String(nodes[i].textContent || '').trim();
        if (text) names[text] = true;
    }
    return Object.keys(names).length > 1;
}

function syncTimes() {
    var messages = document.querySelectorAll('#chat .mes');
    var group = detectGroup();
    document.documentElement.classList.toggle('tt-ios-group', group);
    var prev = '';
    var i, mes, stamp, hm, label, sender, nameNode, name, block;
    for (i = 0; i < messages.length; i++) {
        mes = messages[i];
        if (mes.getAttribute('is_system') === 'true') continue;
        stamp = mes.querySelector('.timestamp');
        hm = formatHm(stamp ? (stamp.getAttribute('title') || stamp.textContent) : '');
        label = null;
        var kids = mes.children;
        var k;
        for (k = 0; k < kids.length; k++) {
            if (kids[k].classList && kids[k].classList.contains('tt-ios-time')) label = kids[k];
        }
        if (hm && hm !== prev) {
            if (!label) {
                label = document.createElement('div');
                label.className = 'tt-ios-time';
                mes.insertBefore(label, mes.firstChild);
            }
            if (label.textContent !== hm) label.textContent = hm;
            prev = hm;
        } else if (label) {
            removeNode(label);
            if (hm) prev = hm;
        }
        sender = null;
        for (k = 0; k < mes.children.length; k++) {
            if (mes.children[k].classList && mes.children[k].classList.contains('tt-ios-sender')) sender = mes.children[k];
        }
        if (!group) {
            removeNode(sender);
            continue;
        }
        nameNode = mes.querySelector('.name_text');
        name = nameNode ? String(nameNode.textContent || '').trim() : '';
        if (!name || mes.getAttribute('is_user') === 'true') {
            removeNode(sender);
            continue;
        }
        if (!sender) {
            sender = document.createElement('div');
            sender.className = 'tt-ios-sender';
            block = mes.querySelector('.mes_block');
            if (block) mes.insertBefore(sender, block);
            else mes.appendChild(sender);
        }
        if (sender.textContent !== name) sender.textContent = name;
    }
}

function isVoice(node) {
    if (!node || !node.getAttribute) return false;
    var blob = (node.id || '') + ' ' + (node.className || '') + ' ' + (node.getAttribute('title') || '') + ' ' + (node.getAttribute('aria-label') || '');
    return /mic|microphone|speech|voice|dictat|语音/i.test(blob);
}

function park(node, dest) {
    if (!node || !dest || node.getAttribute('data-tt-ios-parked') === '1') return;
    parked.push({ node: node, parent: node.parentNode, next: node.nextSibling });
    node.setAttribute('data-tt-ios-parked', '1');
    if (!String(node.textContent || '').trim()) {
        var title = node.getAttribute('title') || node.getAttribute('aria-label') || '';
        if (title && !node.querySelector('.tt-ios-ctl-label')) {
            var span = document.createElement('span');
            span.className = 'tt-ios-ctl-label';
            span.textContent = title;
            node.appendChild(span);
        }
    }
    dest.appendChild(node);
}

function unparkAll() {
    var i, item, extra;
    for (i = parked.length - 1; i >= 0; i--) {
        item = parked[i];
        item.node.removeAttribute('data-tt-ios-parked');
        item.node.classList.remove('tt-ios-voice');
        extra = item.node.querySelector('.tt-ios-ctl-label');
        removeNode(extra);
        if (item.parent) item.parent.insertBefore(item.node, item.next);
    }
    parked = [];
}

function placeSendExtras() {
    var plus = el('tt-ios-plus-menu');
    var more = el('tt-ios-more-menu');
    if (!plus || !more) return;
    var nodes = document.querySelectorAll('#leftSendForm > *, #nonQRFormItems > *, #rightSendForm > *');
    var i, node;
    for (i = 0; i < nodes.length; i++) {
        node = nodes[i];
        if (!node.id && !node.getAttribute) continue;
        if (node.id === 'send_but' || node.id === 'tt-ios-plus') continue;
        if (isVoice(node)) {
            node.classList.add('tt-ios-voice');
            continue;
        }
        if (node.id === 'options_button' || node.getAttribute('data-tt-ios-more') === '1') park(node, more);
        else park(node, plus);
    }
}

function findNewChat() {
    var ids = ['option_start_new_chat', 'option_new_chat', 'new_chat_button'];
    var i, node;
    for (i = 0; i < ids.length; i++) {
        node = el(ids[i]);
        if (node) return node;
    }
    return null;
}

function openDrawerContent() {
    var nodes = document.querySelectorAll('.drawer-content');
    var i;
    for (i = 0; i < nodes.length; i++) {
        if (!nodes[i].classList.contains('closedDrawer')) return nodes[i];
    }
    return null;
}

function closeOpenHost() {
    var open = openDrawerContent();
    if (!open) return;
    var drawer = open.parentNode;
    var toggle = drawer && drawer.querySelector ? drawer.querySelector('.drawer-toggle') : null;
    if (toggle && typeof toggle.click === 'function') toggle.click();
}

function activateHost(id) {
    if (id === 'chat') {
        closeOpenHost();
        setCurrent('chat');
        return;
    }
    var root = el(id);
    if (!root) return;
    var toggle = root.querySelector ? root.querySelector('.drawer-toggle') : null;
    if (!toggle && id === 'rightNavHolder') toggle = el('rm_button_characters');
    if (toggle && typeof toggle.click === 'function') {
        toggle.click();
        return;
    }
    if (typeof root.click === 'function') root.click();
}

function setCurrent(id) {
    currentId = id || 'chat';
    var nodes = document.querySelectorAll('.tt-ios-row[data-tt-target], .tt-ios-tab');
    var i, node, on;
    for (i = 0; i < nodes.length; i++) {
        node = nodes[i];
        on = node.getAttribute('data-tt-target') === currentId;
        node.classList.toggle('is-selected', on);
        if (on) node.setAttribute('aria-current', 'page');
        else node.removeAttribute('aria-current');
    }
}

function ensureSheetHeader(content, title) {
    var header = content.firstElementChild;
    if (!header || !header.classList || !header.classList.contains('tt-ios-sheet-header')) {
        header = document.createElement('div');
        header.className = 'tt-ios-sheet-header';
        header.innerHTML = '<div class="tt-ios-grabber" aria-hidden="true"></div><div class="tt-ios-sheet-bar"><div class="tt-ios-sheet-title"></div><button type="button" class="tt-ios-close" aria-label="关闭">' + icon('close') + '</button></div>';
        content.insertBefore(header, content.firstChild);
        header.querySelector('.tt-ios-close').addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            closeOpenHost();
            setCurrent('chat');
        });
    }
    var titleNode = header.querySelector('.tt-ios-sheet-title');
    if (titleNode && titleNode.textContent !== title) titleNode.textContent = title;
}

function syncSheets() {
    if (!active || !phonePortrait()) {
        document.documentElement.classList.remove('tt-ios-sheet');
        return;
    }
    var open = openDrawerContent();
    var scrim = el('tt-ios-sheet-scrim');
    if (!open) {
        document.documentElement.classList.remove('tt-ios-sheet');
        if (scrim) scrim.style.display = 'none';
        if (!document.documentElement.classList.contains('tt-ios-drawer-open')) setCurrent('chat');
        return;
    }
    document.documentElement.classList.add('tt-ios-sheet');
    if (scrim) scrim.style.display = 'block';
    var drawer = open.parentNode;
    var id = drawer && drawer.id ? drawer.id : '';
    ensureSheetHeader(open, TITLES[id] || '设置');
    if (id && TITLES[id]) setCurrent(id);
}

function closeMenus() {
    var plus = el('tt-ios-plus-menu');
    var more = el('tt-ios-more-menu');
    if (plus) plus.classList.remove('is-open');
    if (more) more.classList.remove('is-open');
}

function closeDrawer() {
    document.documentElement.classList.remove('tt-ios-drawer-open');
    var menu = el('tt-ios-menu');
    var drawer = el('tt-ios-drawer');
    if (menu) menu.setAttribute('aria-expanded', 'false');
    if (drawer) drawer.setAttribute('aria-hidden', 'true');
}

function openNav() {
    closeMenus();
    closeOpenHost();
    document.documentElement.classList.add('tt-ios-drawer-open');
    var menu = el('tt-ios-menu');
    var drawer = el('tt-ios-drawer');
    if (menu) menu.setAttribute('aria-expanded', 'true');
    if (drawer) drawer.setAttribute('aria-hidden', 'false');
    paintIdentity();
    setCurrent('chat');
}

function toggleNav() {
    if (document.documentElement.classList.contains('tt-ios-drawer-open')) closeDrawer();
    else openNav();
}

function characterList() {
    var ctx = getCtx();
    var list = ctx && ctx.characters;
    if (!list || typeof list.length !== 'number') return [];
    var out = [];
    var i;
    for (i = 0; i < list.length; i++) {
        if (list[i] && list[i].name) out.push(list[i]);
    }
    return out;
}

function filterDrawer(query) {
    var q = String(query || '').toLowerCase();
    var groups = document.querySelectorAll('#tt-ios-drawer .tt-ios-group');
    var g, rows, i, any, caption;
    for (g = 0; g < groups.length; g++) {
        rows = groups[g].querySelectorAll('.tt-ios-row');
        any = !q;
        for (i = 0; i < rows.length; i++) {
            var match = !q || String(rows[i].textContent || '').toLowerCase().indexOf(q) !== -1;
            rows[i].hidden = !match;
            if (match) any = true;
        }
        caption = groups[g].querySelector('.tt-ios-group-label');
        if (caption) caption.hidden = !any;
    }
}

function renderHits(query) {
    var box = el('tt-ios-search-hits');
    if (!box) return;
    while (box.firstChild) box.removeChild(box.firstChild);
    var q = String(query || '').trim().toLowerCase();
    if (!q) return;
    var people = characterList();
    var i, name, btn, span;
    for (i = 0; i < people.length; i++) {
        name = String(people[i].name || '');
        if (name.toLowerCase().indexOf(q) === -1) continue;
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tt-ios-row';
        btn.setAttribute('data-tt-character', name);
        btn.innerHTML = icon('person');
        span = document.createElement('span');
        span.textContent = name;
        btn.appendChild(span);
        box.appendChild(btn);
    }
}

function onSearch() {
    var input = el('tt-ios-search');
    var query = input ? input.value : '';
    var host = el('rm_search_bar') || el('persona_search_bar') || el('character_search_bar');
    if (host) {
        host.value = query;
        try {
            host.dispatchEvent(new Event('input', { bubbles: true }));
        } catch (err) {
            /* older dispatch is optional */
        }
    }
    filterDrawer(query);
    renderHits(query);
}

function buildDrawer() {
    var drawer = document.createElement('nav');
    drawer.id = 'tt-ios-drawer';
    drawer.setAttribute('aria-label', '菜单');
    drawer.setAttribute('aria-hidden', 'true');
    var title = document.createElement('div');
    title.id = 'tt-ios-drawer-title';
    title.textContent = '菜单';
    var scroll = document.createElement('div');
    scroll.id = 'tt-ios-drawer-scroll';
    var g, i, group, label, row, rows;
    for (g = 0; g < GROUPS.length; g++) {
        group = document.createElement('div');
        group.className = 'tt-ios-group';
        label = document.createElement('div');
        label.className = 'tt-ios-group-label';
        label.textContent = GROUPS[g].label;
        group.appendChild(label);
        rows = GROUPS[g].rows;
        for (i = 0; i < rows.length; i++) {
            row = document.createElement('button');
            row.type = 'button';
            row.className = 'tt-ios-row';
            row.setAttribute('data-tt-target', rows[i].id);
            row.innerHTML = icon(rows[i].icon);
            var span = document.createElement('span');
            span.textContent = chineseLabel(rows[i].id, rows[i].label);
            row.appendChild(span);
            group.appendChild(row);
        }
        scroll.appendChild(group);
    }
    var hits = document.createElement('div');
    hits.id = 'tt-ios-search-hits';
    scroll.appendChild(hits);
    var footer = document.createElement('div');
    footer.id = 'tt-ios-drawer-footer';
    footer.innerHTML = '<button type="button" id="tt-ios-gear" aria-label="用户设置">' + icon('gear') + '</button><input id="tt-ios-search" type="search" placeholder="搜索" aria-label="搜索" autocomplete="off"><button type="button" id="tt-ios-new-chat" aria-label="新聊天" hidden>' + icon('pencil') + '</button>';
    drawer.appendChild(title);
    drawer.appendChild(scroll);
    drawer.appendChild(footer);
    return drawer;
}

function buildTop() {
    var bar = document.createElement('div');
    bar.id = 'tt-ios-top';
    bar.innerHTML = '<button type="button" id="tt-ios-menu" aria-label="菜单" aria-expanded="false" aria-controls="tt-ios-drawer">' + icon('menu') + '</button><div id="tt-ios-identity"><div id="tt-ios-avatar" class="is-fallback"><span class="tt-ios-avatar-fallback">' + icon('person') + '</span></div><div id="tt-ios-name">聊天</div><div id="tt-ios-subtitle"></div></div><button type="button" id="tt-ios-more" aria-label="更多" aria-expanded="false">' + icon('ellipsis') + '</button>';
    return bar;
}

function buildTabs() {
    var bar = document.createElement('nav');
    bar.id = 'tt-ios-tabbar';
    bar.setAttribute('aria-label', '常用');
    var i, btn, span;
    for (i = 0; i < TABS.length; i++) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tt-ios-tab' + (TABS[i].id === 'chat' ? ' is-selected' : '');
        btn.setAttribute('data-tt-target', TABS[i].id);
        btn.innerHTML = '<span class="tt-ios-tab-ico">' + icon(TABS[i].icon) + '</span>';
        span = document.createElement('span');
        span.className = 'tt-ios-tab-label';
        span.textContent = TABS[i].label;
        btn.appendChild(span);
        bar.appendChild(btn);
    }
    return bar;
}

function ensureChrome() {
    if (!document.body) return;
    if (!phonePortrait()) {
        removeChrome();
        document.documentElement.classList.remove('tt-ios-phone');
        return;
    }
    document.documentElement.classList.add('tt-ios-phone');
    if (!el('tt-ios-scrim')) {
        var scrim = document.createElement('button');
        scrim.id = 'tt-ios-scrim';
        scrim.type = 'button';
        scrim.setAttribute('aria-label', '关闭菜单');
        document.documentElement.appendChild(scrim);
    }
    if (!el('tt-ios-peek-ring')) {
        var ring = document.createElement('div');
        ring.id = 'tt-ios-peek-ring';
        document.documentElement.appendChild(ring);
    }
    if (!el('tt-ios-drawer')) document.documentElement.appendChild(buildDrawer());
    if (!el('tt-ios-sheet-scrim')) {
        var sheetScrim = document.createElement('button');
        sheetScrim.id = 'tt-ios-sheet-scrim';
        sheetScrim.type = 'button';
        sheetScrim.setAttribute('aria-label', '关闭');
        document.documentElement.appendChild(sheetScrim);
    }
    if (!el('tt-ios-top')) document.body.appendChild(buildTop());
    if (!el('tt-ios-tabbar')) document.body.appendChild(buildTabs());
    var form = el('send_form');
    if (form && !el('tt-ios-plus')) {
        var plus = document.createElement('button');
        plus.id = 'tt-ios-plus';
        plus.type = 'button';
        plus.setAttribute('aria-label', '添加');
        plus.innerHTML = icon('plus');
        form.insertBefore(plus, form.firstChild);
    }
    if (!el('tt-ios-plus-menu')) {
        var plusMenu = document.createElement('div');
        plusMenu.id = 'tt-ios-plus-menu';
        document.documentElement.appendChild(plusMenu);
    }
    if (!el('tt-ios-more-menu')) {
        var moreMenu = document.createElement('div');
        moreMenu.id = 'tt-ios-more-menu';
        document.documentElement.appendChild(moreMenu);
    }
    var newer = el('tt-ios-new-chat');
    if (newer) newer.hidden = !findNewChat();
    placeSendExtras();
    paintIdentity();
    setCurrent(currentId);
}

function removeChrome() {
    closeDrawer();
    closeMenus();
    unparkAll();
    var ids = ['tt-ios-top', 'tt-ios-tabbar', 'tt-ios-plus', 'tt-ios-drawer', 'tt-ios-scrim', 'tt-ios-peek-ring', 'tt-ios-plus-menu', 'tt-ios-more-menu', 'tt-ios-sheet-scrim'];
    var i;
    for (i = 0; i < ids.length; i++) removeNode(el(ids[i]));
    var extras = document.querySelectorAll('.tt-ios-time, .tt-ios-sender, .tt-ios-sheet-header');
    for (i = 0; i < extras.length; i++) removeNode(extras[i]);
    document.documentElement.classList.remove('tt-ios-sheet');
    document.documentElement.classList.remove('tt-ios-drawer-open');
}

function onChromeClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('#tt-ios-menu')) {
        event.preventDefault();
        toggleNav();
        return;
    }
    if (target.closest('#tt-ios-scrim')) {
        event.preventDefault();
        closeDrawer();
        return;
    }
    if (target.closest('#tt-ios-sheet-scrim')) {
        event.preventDefault();
        closeOpenHost();
        setCurrent('chat');
        return;
    }
    if (target.closest('#tt-ios-gear')) {
        event.preventDefault();
        closeDrawer();
        activateHost('user-settings-button');
        return;
    }
    if (target.closest('#tt-ios-new-chat')) {
        event.preventDefault();
        var newer = findNewChat();
        if (newer) newer.click();
        return;
    }
    var character = target.closest('[data-tt-character]');
    if (character) {
        var wanted = character.getAttribute('data-tt-character');
        var cards = document.querySelectorAll('.character_select, .entity_block');
        var i;
        for (i = 0; i < cards.length; i++) {
            if (String(cards[i].textContent || '').indexOf(wanted) !== -1) {
                cards[i].click();
                break;
            }
        }
        return;
    }
    var row = target.closest('.tt-ios-row[data-tt-target], .tt-ios-tab');
    if (row) {
        event.preventDefault();
        var id = row.getAttribute('data-tt-target');
        closeDrawer();
        closeMenus();
        activateHost(id);
        return;
    }
    if (target.closest('#tt-ios-plus')) {
        event.preventDefault();
        var plusMenu = el('tt-ios-plus-menu');
        var moreMenu = el('tt-ios-more-menu');
        if (moreMenu) moreMenu.classList.remove('is-open');
        if (plusMenu) plusMenu.classList.toggle('is-open');
        return;
    }
    if (target.closest('#tt-ios-more')) {
        event.preventDefault();
        var more = el('tt-ios-more-menu');
        var plus = el('tt-ios-plus-menu');
        if (plus) plus.classList.remove('is-open');
        if (more) {
            more.classList.toggle('is-open');
            var button = el('tt-ios-more');
            if (button) button.setAttribute('aria-expanded', more.classList.contains('is-open') ? 'true' : 'false');
        }
        return;
    }
    if (!target.closest('#tt-ios-plus-menu') && !target.closest('#tt-ios-more-menu')) closeMenus();
}

function readDisabled(settings) {
    var raw = settings && settings.disabledExtensions;
    if (!raw || typeof raw.length !== 'number') return [];
    var names = [];
    var i;
    for (i = 0; i < raw.length; i++) names.push(String(raw[i]));
    return names;
}

function findSkinConflicts() {
    var found = [];
    var seen = {};
    function add(label) {
        if (!label || seen[label]) return;
        seen[label] = true;
        found.push(label);
    }
    var ctx = getCtx();
    var settings = ctx && ctx.extensionSettings;
    if (settings) {
        var disabled = readDisabled(settings);
        var key;
        for (key in settings) {
            if (!Object.prototype.hasOwnProperty.call(settings, key)) continue;
            if (key === 'disabledExtensions' || key === 'apiUrl') continue;
            if (disabled.indexOf(key) !== -1) continue;
            if (CONFLICT_RE.test(key)) add(key);
        }
    }
    var nodes = document.querySelectorAll('link[href], script[src]');
    var i, url;
    for (i = 0; i < nodes.length; i++) {
        url = nodes[i].href || nodes[i].getAttribute('src') || '';
        if (CONFLICT_RE.test(url)) add(url);
    }
    return found;
}

function warnDoubleSkin() {
    var conflicts = findSkinConflicts();
    if (!conflicts.length) return;
    var message = 'tt酒馆儿 iOS 浅色与 claude-web 或 NVWA 同时开启会叠两层皮肤。请只保留其中一个。';
    console.warn('[tt-ios-light] ' + message, conflicts);
    var warned = false;
    try {
        warned = sessionStorage.getItem('tt-ios-light-double-skin') === '1';
        if (!warned) sessionStorage.setItem('tt-ios-light-double-skin', '1');
    } catch (err) {
        warned = globalThis.__ttIosLightDoubleSkinWarned === true;
        globalThis.__ttIosLightDoubleSkinWarned = true;
    }
    if (warned) return;
    if (globalThis.toastr && typeof globalThis.toastr.warning === 'function') {
        globalThis.toastr.warning(message, '双重皮肤');
    }
}

function scheduleSync() {
    if (syncing || !active) return;
    syncing = true;
    var runner = function () {
        syncing = false;
        if (!active) return;
        syncTimes();
        syncSheets();
        paintIdentity();
        syncDraft();
        enforceSendTextarea();
        keepPolicyHidden();
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runner);
    else setTimeout(runner, 16);
}

function applyAll() {
    if (!active) return;
    applyTokens();
    syncMotion();
    syncWidth();
    ensureChrome();
    syncComposer();
    enforceSendTextarea();
    keepPolicyHidden();
    syncTimes();
    syncSheets();
    paintIdentity();
}

function watchMedia(query, fn) {
    var media;
    try {
        media = window.matchMedia(query);
    } catch (err) {
        return;
    }
    if (typeof media.addEventListener === 'function') media.addEventListener('change', fn);
    else if (typeof media.addListener === 'function') media.addListener(fn);
}

function connectObservers() {
    if (styleObserver) styleObserver.disconnect();
    if (bodyObserver) bodyObserver.disconnect();
    styleObserver = null;
    bodyObserver = null;
    if (!active) return;
    styleObserver = new MutationObserver(function () {
        syncWidth();
    });
    styleObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    if (document.body) {
        bodyObserver = new MutationObserver(function () {
            syncMotion();
            scheduleSync();
        });
        bodyObserver.observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['class', 'style'],
        });
    }
}

function wire() {
    if (wired) return;
    wired = true;
    watchMedia(PHONE_QUERY, function () {
        syncWidth();
        ensureChrome();
        syncComposer();
    });
    watchMedia('(prefers-reduced-motion: reduce)', syncMotion);
    window.addEventListener('resize', function () {
        syncWidth();
        ensureChrome();
        syncComposer();
        enforceSendTextarea();
    });
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncComposer);
        window.visualViewport.addEventListener('scroll', syncComposer);
    }
    document.addEventListener('click', onChromeClick);
    document.addEventListener('input', function (event) {
        var target = event.target;
        if (!target) return;
        if (target.id === 'send_textarea') syncDraft();
        if (target.id === 'tt-ios-search') onSearch();
    });
    document.addEventListener('change', function (event) {
        var target = event.target;
        if (!target) return;
        if (target.id === 'reduced_motion') syncMotion();
        if (target.id === 'themes') setTimeout(applyAll, 0);
    });
    document.addEventListener('focusin', function (event) {
        var target = event.target;
        if (target && target.id === 'send_textarea') {
            enforceSendTextarea();
            syncComposer();
        }
    }, true);
    document.addEventListener('tt-ios-refresh', applyAll);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyAll);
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
    var area = el('send_textarea');
    if (area && area.getAttribute('data-tt-ios-font-floor') === '1') {
        area.style.removeProperty('font-size');
        area.removeAttribute('data-tt-ios-font-floor');
    }
    var ctx = getCtx();
    var pu = ctx && ctx.powerUserSettings;
    if (!pu) return;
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
        if (typeof pairs[i][1] === 'string' && pairs[i][1]) root.style.setProperty(pairs[i][0], pairs[i][1]);
    }
    if (typeof pu.blur_strength === 'number') {
        root.style.setProperty('--blurStrength', String(pu.blur_strength));
        root.style.setProperty('--SmartThemeBlurStrength', 'calc(var(--blurStrength) * 1px)');
    }
    if (typeof pu.shadow_width === 'number') root.style.setProperty('--shadowWidth', String(pu.shadow_width));
    if (typeof pu.chat_width === 'number' && pu.chat_width > 0) root.style.setProperty('--sheldWidth', String(pu.chat_width) + 'vw');
    if (typeof pu.font_scale === 'number') root.style.setProperty('--fontScale', String(pu.font_scale));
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
    removeChrome();
    document.documentElement.classList.remove('tt-ios-phone');
    document.documentElement.classList.remove('tt-ios-keyboard');
    document.documentElement.classList.remove('tt-ios-reduced');
    document.documentElement.classList.remove('tt-ios-has-draft');
    if (styleObserver) styleObserver.disconnect();
    if (bodyObserver) bodyObserver.disconnect();
    styleObserver = null;
    bodyObserver = null;
    restoreHostTheme();
}

boot();
