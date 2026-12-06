import '../index.js';

var params = new URLSearchParams(location.search);
var state = params.get('state') || 'chat';

if (state === 'drawer') {
    var menu = document.getElementById('tt-ios-menu');
    if (menu) {
        menu.click();
    }
}

if (state === 'settings') {
    var panel = document.querySelector('#user-settings-button .drawer-content');
    if (panel) {
        panel.classList.add('openDrawer');
        panel.classList.remove('closedDrawer');
    }
}

if (state === 'activate') {
    var row = document.querySelector('.tt-ios-row');
    if (row) {
        row.click();
    }
}

function box(el) {
    if (!el) {
        return null;
    }
    var r = el.getBoundingClientRect();
    return {
        x: r.x,
        y: r.y,
        w: r.width,
        h: r.height,
        top: r.top,
        bottom: r.bottom,
    };
}

function px(el, prop) {
    if (!el) {
        return '';
    }
    return getComputedStyle(el).getPropertyValue(prop);
}

function writeProbe() {
    var user = document.querySelector('#chat .mes[is_user="true"]');
    var bot = document.querySelector('#chat .mes[is_user="false"]');
    var text = document.querySelector('#chat .mes_text');
    var name = document.querySelector('#chat .name_text');
    var secondary = document.querySelector('#chat .timestamp');
    var send = document.getElementById('send_textarea');
    var sendForm = document.getElementById('send_form');
    var sendBut = document.getElementById('send_but');
    var menu = document.getElementById('tt-ios-menu');
    var row = document.querySelector('.tt-ios-row');
    var sheld = document.getElementById('sheld');
    var drawer = document.getElementById('tt-ios-drawer');
    var scrim = document.getElementById('tt-ios-scrim');
    var keyboard = document.getElementById('tt-ios-preview-keyboard');
    var policy = document.getElementById('third_party_extension_button');
    var label = document.querySelector('.drawer-content .checkbox_label');
    var logo = document.querySelector('.welcomeHeaderLogo');
    var avatar = document.querySelector('#chat .mes .avatar');
    var mes = avatar ? avatar.closest('.mes') : null;
    var avatarCentered = false;
    if (avatar && mes) {
        var ar = avatar.getBoundingClientRect();
        var mr = mes.getBoundingClientRect();
        var ac = ar.left + ar.width / 2;
        var mc = mr.left + mr.width / 2;
        avatarCentered = Math.abs(ac - mc) < mr.width * 0.2;
    }
    var messages = Array.prototype.slice.call(document.querySelectorAll('#chat > .mes'));
    var gap = null;
    if (messages.length > 1) {
        gap = messages[1].getBoundingClientRect().top - messages[0].getBoundingClientRect().bottom;
    }
    var drawerStyle = drawer ? getComputedStyle(drawer) : null;
    var probe = {
        state: state,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        pageBg: px(document.body, 'background-color'),
        userBg: user ? px(user, 'background-color') : '',
        botBg: bot ? px(bot, 'background-color') : '',
        userColor: user ? px(user, 'color') : '',
        textSize: text ? parseFloat(px(text, 'font-size')) : 0,
        textLine: text ? parseFloat(px(text, 'line-height')) : 0,
        textWeight: text ? px(text, 'font-weight') : '',
        titleSize: name ? parseFloat(px(name, 'font-size')) : 0,
        titleWeight: name ? px(name, 'font-weight') : '',
        secondarySize: secondary ? parseFloat(px(secondary, 'font-size')) : 0,
        secondaryColor: secondary ? px(secondary, 'color') : '',
        fontFamily: px(document.body, 'font-family'),
        sendFont: send ? parseFloat(px(send, 'font-size')) : 0,
        sendRadius: sendForm ? px(sendForm, 'border-top-left-radius') : '',
        sendBg: sendForm ? px(sendForm, 'background-color') : '',
        sendBorder: sendForm ? px(sendForm, 'border-top-color') : '',
        sendMargin: sendForm ? parseFloat(px(sendForm, 'margin-left')) : 0,
        sendBox: box(sendForm),
        sendBut: box(sendBut),
        sendButBg: sendBut ? px(sendBut, 'background-image') : '',
        menu: box(menu),
        menuBg: menu ? px(menu, 'background-color') : '',
        row: box(row),
        label: box(label),
        bubbleRadius: bot ? px(bot, 'border-top-left-radius') : '',
        gap: gap,
        chatBlur: px(document.getElementById('chat'), 'backdrop-filter') || px(document.getElementById('chat'), '-webkit-backdrop-filter'),
        sheld: box(sheld),
        sheldDisplay: sheld ? px(sheld, 'display') : '',
        chatFlex: px(document.getElementById('chat'), 'flex-grow'),
        formPad: px(document.getElementById('form_sheld'), 'padding-bottom'),
        formSheld: box(document.getElementById('form_sheld')),
        composerPad: getComputedStyle(document.documentElement).getPropertyValue('--tt-ios-composer-pad').trim(),
        sheldTransform: sheld ? px(sheld, 'transform') : '',
        drawer: box(drawer),
        drawerTransform: drawer ? px(drawer, 'transform') : '',
        drawerDuration: drawerStyle ? drawerStyle.transitionDuration : '',
        drawerTiming: drawerStyle ? drawerStyle.transitionTimingFunction : '',
        scrim: scrim ? px(scrim, 'background-color') : '',
        keyboard: box(keyboard),
        policyDisplay: policy ? px(policy, 'display') : '',
        logoAlt: logo ? logo.getAttribute('alt') : '',
        avatarCentered: avatarCentered,
        activated: document.documentElement.getAttribute('data-tt-ios-activated') || '',
        open: document.documentElement.classList.contains('tt-ios-drawer-open'),
    };
    document.getElementById('probe').textContent = JSON.stringify(probe);
}

window.__ttIosWriteProbe = writeProbe;

requestAnimationFrame(function () {
    requestAnimationFrame(writeProbe);
});
