// SPDX-License-Identifier: AGPL-3.0-only
// Boots the extension against the preview host and applies a screenshot state.

import '../index.js';

var LETTERS = ['q w e r t y u i o p', 'a s d f g h j k l', 'z x c v b n m'];

function shotName() {
    var params = new URLSearchParams(window.location.search);
    return params.get('shot') || 'chat';
}

function ensureStatus() {
    if (document.getElementById('tt-preview-status')) return;
    var bar = document.createElement('div');
    bar.id = 'tt-preview-status';
    bar.innerHTML = '<span>19:42</span><span class="sig"><span>5G</span><span>▮▮▮</span><span>49</span></span>';
    document.documentElement.appendChild(bar);
    var home = document.createElement('div');
    home.id = 'tt-preview-home';
    document.documentElement.appendChild(home);
}

function keyRow(keys, extra) {
    var row = document.createElement('div');
    row.className = 'kb-row' + (extra || '');
    keys.forEach(function (key) {
        var cell = document.createElement(key.kind === 'wide' ? 'b' : 'span');
        if (key.space) cell.className = 'space';
        cell.textContent = key.label;
        row.appendChild(cell);
    });
    return row;
}

function ensureKeyboard() {
    var board = document.getElementById('tt-preview-keyboard');
    if (board) return board;
    board = document.createElement('div');
    board.id = 'tt-preview-keyboard';
    board.hidden = true;
    board.setAttribute('aria-hidden', 'true');
    var suggest = document.createElement('div');
    suggest.className = 'kb-suggest';
    ['好', '马上', '到了'].forEach(function (word) {
        var span = document.createElement('span');
        span.textContent = word;
        suggest.appendChild(span);
    });
    board.appendChild(suggest);
    board.appendChild(keyRow(LETTERS[0].split(' ').map(function (label) { return { label: label }; })));
    board.appendChild(keyRow(LETTERS[1].split(' ').map(function (label) { return { label: label }; }), ' mid'));
    var third = [{ label: '⇧', kind: 'wide' }].concat(LETTERS[2].split(' ').map(function (label) { return { label: label }; }));
    third.push({ label: '删除', kind: 'wide' });
    board.appendChild(keyRow(third));
    board.appendChild(keyRow([
        { label: '123', kind: 'wide' },
        { label: '表情', kind: 'wide' },
        { label: '空格', space: true },
        { label: '换行', kind: 'wide' },
    ]));
    document.documentElement.appendChild(board);
    return board;
}

function showKeyboard() {
    var board = ensureKeyboard();
    board.hidden = false;
    var area = document.getElementById('send_textarea');
    if (area) area.value = '好，马上到。';
    var height = board.getBoundingClientRect().height;
    document.documentElement.setAttribute('data-tt-ios-preview-keyboard', String(Math.round(height)));
    document.dispatchEvent(new Event('tt-ios-refresh'));
    var last = document.querySelector('#chat .mes:last-child');
    var bar = document.getElementById('send_form');
    if (last && bar) {
        var messageBottom = last.getBoundingClientRect().bottom;
        var limit = bar.getBoundingClientRect().top - 12;
        if (messageBottom > limit) window.scrollBy(0, messageBottom - limit);
    }
    return height;
}

function hideKeyboard() {
    var board = document.getElementById('tt-preview-keyboard');
    if (board) board.hidden = true;
    document.documentElement.removeAttribute('data-tt-ios-preview-keyboard');
}

function rgbaAlpha(color) {
    var match = String(color).match(/rgba?\(([^)]+)\)/);
    if (!match) return 1;
    var parts = match[1].split(',').map(function (part) { return part.trim(); });
    if (parts.length < 4) return 1;
    return parseFloat(parts[3]);
}

function matrixScale(transform) {
    var match = String(transform).match(/matrix\(([^)]+)\)/);
    if (!match) return { x: 1, y: 1 };
    var parts = match[1].split(',').map(function (part) { return parseFloat(part); });
    return { x: parts[0], y: parts[3] };
}

function writeProbe() {
    var reduced = document.getElementById('reduced_motion');
    if (reduced) reduced.checked = true;
    ensureKeyboard();
    document.dispatchEvent(new Event('tt-ios-refresh'));
    var bot = document.querySelector('#chat .mes[is_user="false"] .mes_text');
    var user = document.querySelector('#chat .mes[is_user="true"] .mes_text');
    var time = document.querySelector('#chat .tt-ios-time');
    var menu = document.getElementById('tt-ios-menu');
    var more = document.getElementById('tt-ios-more');
    var avatar = document.getElementById('tt-ios-avatar');
    var area = document.getElementById('send_textarea');
    var form = document.getElementById('send_form');
    var menuStyle = getComputedStyle(menu);
    var botStyle = getComputedStyle(bot);
    var userStyle = getComputedStyle(user);
    var timeStyle = time ? getComputedStyle(time) : null;
    var formStyle = getComputedStyle(form);
    var areaStyle = getComputedStyle(area);
    var chatStyle = getComputedStyle(document.getElementById('chat'));
    document.getElementById('tt-ios-menu').click();
    var openedNow = document.documentElement.classList.contains('tt-ios-drawer-open');
    var drawer = document.getElementById('tt-ios-drawer');
    var drawerRect = drawer.getBoundingClientRect();
    var liveTransform = getComputedStyle(drawer).transform;
    var liveDuration = getComputedStyle(drawer).transitionDuration;
    var row = document.querySelector('#tt-ios-drawer .tt-ios-row');
    var rowRect = row.getBoundingClientRect();
    var bodyMatrix = getComputedStyle(document.body).transform;
    var bodyScale = matrixScale(bodyMatrix);
    var bodyTx = 0;
    var bodyMatch = String(bodyMatrix).match(/matrix\(([^)]+)\)/);
    if (bodyMatch) bodyTx = parseFloat(bodyMatch[1].split(',')[4]);
    var scrimAlpha = rgbaAlpha(getComputedStyle(document.getElementById('tt-ios-scrim')).backgroundColor);
    var peek = window.innerWidth - bodyTx - 8;
    document.getElementById('tt-ios-scrim').click();
    document.querySelector('.tt-ios-tab[data-tt-target="user-settings-button"]').click();
    document.dispatchEvent(new Event('tt-ios-refresh'));
    var toggle = document.querySelector('#user-settings-button input[type="checkbox"]');
    var toggleStyle = getComputedStyle(toggle);
    var closeBtn = document.querySelector('#user-settings-button .tt-ios-close');
    var closeRect = closeBtn.getBoundingClientRect();
    closeBtn.click();
    document.dispatchEvent(new Event('tt-ios-refresh'));
    var keyboardHeight = showKeyboard();
    var formRect = document.getElementById('send_form').getBoundingClientRect();
    var keyRect = document.getElementById('tt-preview-keyboard').getBoundingClientRect();
    var tab = document.getElementById('tt-ios-tabbar');
    var tabStyle = getComputedStyle(tab);
    var policy = getComputedStyle(document.getElementById('third_party_extension_button'));
    var ids = ['ai-config-button', 'sys-settings-button', 'advanced-formatting-button', 'WI-SP-button', 'user-settings-button', 'backgrounds-button', 'extensions-settings-button', 'persona-management-button', 'rightNavHolder', 'send_form', 'send_textarea', 'send_but'];
    var missing = ids.filter(function (id) { return !document.getElementById(id); });
    var bubbles = document.querySelectorAll('#chat .mes[is_system="false"], #chat .mes:not([is_system="true"])');
    var visibleText = document.body.innerText || '';
    var banned = ['邀请', '旁聊', '连接器', '资源库', '点子', '动态', 'Jolly', 'Veda', 'Ren'];
    var hit = banned.filter(function (word) { return visibleText.indexOf(word) !== -1; });
    var probe = {
        width: window.innerWidth,
        height: window.innerHeight,
        pageBg: getComputedStyle(document.body).backgroundColor,
        userBg: userStyle.backgroundColor,
        userColor: userStyle.color,
        botBg: botStyle.backgroundColor,
        botColor: botStyle.color,
        bodySize: parseFloat(botStyle.fontSize),
        bodyWeight: botStyle.fontWeight,
        bodyLine: parseFloat(botStyle.lineHeight),
        timeSize: timeStyle ? parseFloat(timeStyle.fontSize) : 0,
        timeColor: timeStyle ? timeStyle.color : '',
        timeText: time ? time.textContent : '',
        sendFont: parseFloat(areaStyle.fontSize),
        fontFamily: botStyle.fontFamily,
        hairline: formStyle.borderTopColor,
        menuW: parseFloat(menuStyle.width),
        menuH: parseFloat(menuStyle.height),
        moreW: parseFloat(getComputedStyle(more).width),
        avatar: parseFloat(getComputedStyle(avatar).width),
        name: document.getElementById('tt-ios-name').textContent,
        formH: formRect.height,
        radius: parseFloat(botStyle.borderRadius),
        drawerWidth: drawerRect.width,
        drawerRight: drawerRect.right,
        openedNow: openedNow,
        liveTransform: liveTransform,
        liveDuration: liveDuration,
        rootClass: document.documentElement.className,
        drawerOpen: document.documentElement.classList.contains('tt-ios-drawer-open'),
        drawerTransform: getComputedStyle(drawer).transform,
        drawerRatio: drawerRect.width / window.innerWidth,
        peek: window.innerWidth - bodyTx - 8,
        matrixRaw: bodyMatrix,
        scaleX: bodyScale.x,
        scaleY: bodyScale.y,
        bodyTx: bodyTx,
        scrimAlpha: scrimAlpha,
        rowH: rowRect.height,
        rowW: rowRect.width,
        closeW: closeRect.width,
        closeH: closeRect.height,
        switchW: parseFloat(toggleStyle.width),
        switchH: parseFloat(toggleStyle.height),
        switchOn: toggleStyle.backgroundColor,
        chatBlur: chatStyle.backdropFilter || chatStyle.webkitBackdropFilter || 'none',
        sheld: (document.documentElement.style.getPropertyValue('--sheldWidth') || '').replace(/\s+/g, ''),
        policy: policy.display,
        bubbles: document.querySelectorAll('#chat .mes').length,
        userBubbles: document.querySelectorAll('#chat .mes[is_user="true"]').length,
        botBubbles: document.querySelectorAll('#chat .mes[is_user="false"]').length,
        missing: missing,
        banned: hit,
        keyboardHeight: keyboardHeight,
        composerBottom: Math.round(formRect.bottom),
        keyboardTop: Math.round(keyRect.top),
        tabDisplay: tabStyle.display,
        menuPaths: (menu.querySelector('path') || {}).getAttribute ? (menu.querySelector('path').getAttribute('d').match(/M/g) || []).length : 0,
    };
    void bubbles;
    var slot = document.getElementById('probe');
    slot.hidden = false;
    slot.textContent = JSON.stringify(probe);
}

function applyShot() {
    ensureStatus();
    ensureKeyboard();
    var shot = shotName();
    if (shot === 'probe') {
        writeProbe();
        return;
    }
    if (shot === 'drawer') {
        document.documentElement.classList.add('tt-ios-reduced');
        document.getElementById('tt-ios-menu').click();
        return;
    }
    if (shot === 'settings') {
        document.documentElement.classList.add('tt-ios-reduced');
        document.querySelector('.tt-ios-tab[data-tt-target="user-settings-button"]').click();
        return;
    }
    if (shot === 'keyboard') {
        showKeyboard();
    }
}

applyShot();
