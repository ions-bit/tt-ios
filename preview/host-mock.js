// SPDX-License-Identifier: AGPL-3.0-only
// Preview stand-in for the SillyTavern host. Not part of the installed extension.

(function () {
    var characters = [{ name: '林夏', avatar_url: 'avatar.svg' }];
    globalThis.SillyTavern = {
        getContext: function () {
            return {
                name2: '林夏',
                characterId: 0,
                characters: characters,
                chatId: 'linxia',
                groupId: null,
                powerUserSettings: {
                    chat_width: 100,
                    font_scale: 1,
                    blur_strength: 0,
                    shadow_width: 0,
                    main_text_color: 'rgba(17, 17, 17, 1)',
                    italics_text_color: 'rgba(17, 17, 17, 1)',
                    underline_text_color: 'rgba(44, 104, 246, 1)',
                    quote_text_color: 'rgba(44, 104, 246, 1)',
                    blur_tint_color: 'rgba(252, 252, 252, 1)',
                    chat_tint_color: 'rgba(252, 252, 252, 1)',
                    user_mes_blur_tint_color: 'rgba(191, 218, 251, 1)',
                    bot_mes_blur_tint_color: 'rgba(233, 234, 235, 1)',
                    shadow_color: 'rgba(0, 0, 0, 0)',
                    border_color: 'rgba(231, 231, 232, 1)',
                },
                extensionSettings: { disabledExtensions: [] },
                eventSource: { on: function () {} },
                event_types: { APP_READY: 'APP_READY' },
            };
        },
    };

    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || !target.closest) return;
        var toggle = target.closest('.drawer-toggle');
        if (!toggle) return;
        var drawer = toggle.parentNode;
        if (!drawer) return;
        var content = null;
        var i;
        for (i = 0; i < drawer.children.length; i++) {
            if (drawer.children[i].classList && drawer.children[i].classList.contains('drawer-content')) {
                content = drawer.children[i];
            }
        }
        if (!content) return;
        var wasClosed = content.classList.contains('closedDrawer');
        var all = document.querySelectorAll('.drawer-content');
        for (i = 0; i < all.length; i++) all[i].classList.add('closedDrawer');
        if (wasClosed) content.classList.remove('closedDrawer');
    });
})();
