# AC-13 预览截图

这些图是在桌面 Chrome（headless）里打开 `preview/index.html` 截的，不是真机，也不是 TauriTavern 安装包。

- 390 CSS px：窗口 `390×844`，对应 iPhone 竖屏逻辑宽度。
- 430 CSS px：窗口 `430×932`。
- `--force-device-scale-factor=1`，截图像素和 CSS 像素 1:1，方便量 44px 热区和发丝边。
- 四种状态：`chat`（键盘收起）、`keyboard`（预览键盘升起）、`drawer`（左侧抽屉打开）、`settings`（用户设置列表面板）。
- 键盘那一张把输入条垫高 336 CSS px，并在同一高度画了一块键盘。这是在模仿 TauriTavern 移动宿主：网页视口的底边已经收到键盘上方。真机上宿主自己缩视口，扩展不再逐帧抬一次。本仓库没有 iPhone，也没有装 TauriTavern。
- 预览页没有 SillyTavern 的 `img/logo.png`。欢迎标题仍是 SillyTavern，图片是 1×1 占位，扩展不会替换正式客户端里的 logo 文件。
- 设置面板的「钉在顶栏下面」是预览页在模仿酒馆移动端抽屉的定位。白底、发丝边、17px 标题和 44px 行高来自扩展样式。

命令：`node scripts/ac13.mjs`。
