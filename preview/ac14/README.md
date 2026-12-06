# 预览截图

这些 PNG 由 `node scripts/ac14.mjs` 用桌面 Chrome 截取。视口是 iPhone 竖屏的 CSS 像素：390×844 与 430×932，截图倍率为 2。页面是 `preview/index.html`，不是装进 TauriTavern 的真机。

每个宽度四张：

- `*-chat.png`：键盘收起的聊天页
- `*-keyboard.png`：输入条贴在键盘上方
- `*-drawer.png`：左侧抽屉打开
- `*-settings.png`：用户设置底部表单

键盘是预览页 `preview/device.css` 里画的一套完整按键（字母、⇧、⌫、123、表情、空格、换行，以及候选词）。桌面 Chrome 调不出 iOS 系统键盘，这里没有用空方块去拼。若验收要求真机或模拟器的系统键盘，这组键盘图不能代替那个状态。
