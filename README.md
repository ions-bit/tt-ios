# tt酒馆儿 iOS 浅色（Version v2）

这是一套新写的可安装主题和扩展，用来替换已弃用的 P0 浅色包。公开仓库 main 上的历史版本是 commit `043e10c3`。不要在那一版上打补丁，也不要和旧主题、旧扩展一起留着。

本版只提供：

1. `theme/tt-ios-light.json`：可导入的 SmartTheme。色值用 `rgba()`。
2. 仓库根目录这一份扩展：`manifest.json`、`index.js`、`style.css` 在同一目录。

不修改 TauriTavern 客户端、IPA 或 Host ABI，也不做 iOS 壳补丁。欢迎页只统一颜色、字体和间距，不更换 SillyTavern 名称或 logo 资源。

许可 AGPL-3.0-only，见 `LICENSE`。主题和扩展是为本项目写的。

## 替换已弃用的 P0（含 043e10c3）

先卸掉旧包，再装这一版。同名主题酒馆不会重复导入。

1. 禁用并删除旧扩展目录（公开仓 `043e10c3` 那一版，或任何名为「tt酒馆儿 iOS 浅色」的 P0 目录）。
2. 打开 **User Settings**（`#user-settings-button`）→ **UI Theme**。若下拉框 `#themes` 里已有同名旧主题，先选中它，再点删除（`#ui-preset-delete-button`）。
3. 确认 **claude-web** 和 **NVWA / 女娲** 都是关闭的。两套同时开是双重皮肤：颜色、模糊和气泡会叠在一起。本扩展发现已启用的 `claude-web`、`nvwa` 或「女娲」时，会在控制台警告，并在 toastr 可用时提示一次。

## 导入主题，然后再选中

导入不会自动套用。必须再选一次，主题才会生效。

1. 把 `theme/tt-ios-light.json` 放到手机或电脑上。
2. **User Settings** → **UI Theme**。
3. 点导入（`#ui_preset_import_button`），选择 `tt-ios-light.json`。
4. 在 `#themes` 里选中 **tt酒馆儿 iOS 浅色**。

选中后宿主写入这些字段：画布 `rgba(250, 250, 250, 1)`（`#FAFAFA`），用户气泡 `rgba(203, 229, 254, 1)`（`#CBE5FE`），角色气泡 `rgba(233, 234, 236, 1)`（`#E9EAEC`），发丝边 `rgba(232, 233, 235, 1)`（`#E8E9EB`），正文 `rgba(1, 1, 3, 1)`（`#010103`）。`blur_strength` 为 0，`fast_ui_mode` 与 `noShadows` 为 true，`chat_display` 为气泡，`chat_width` 为 100。`font_scale` 不在主题文件里，沿用你已经设置的字号倍率。

颜色必须写成 `rgba()`。酒馆按逗号拆通道，写成十六进制会在套用时出错。

竖屏且视口不超过 430 CSS px 时，扩展把聊天列宽拨到 `100vw`。转到横屏后，跟回宿主 `power_user.chat_width`。

## 启用扩展

扩展目录就是仓库根目录。`manifest.json` 必须和 `index.js`、`style.css` 放在一起。

把目录放到用户数据里，目录名用 `tt-ios-light`：

```text
data/<用户名>/extensions/tt-ios-light/manifest.json
data/<用户名>/extensions/tt-ios-light/index.js
data/<用户名>/extensions/tt-ios-light/style.css
```

刷新后，扩展列表里出现 **tt酒馆儿 iOS 浅色**。启用后再刷新一次。只导入主题、不启用扩展时，没有左侧菜单、抽屉和胶囊输入条。

若这台客户端允许从 Git 安装第三方扩展：扩展面板 → **Install extension**（`#third_party_extension_button`）。仓库根目录要直接有 `manifest.json`。装好后同样要启用。

## 公开 TestFlight 不要揭开被藏的安装入口

tt酒馆儿的 `ios_policy` 在不允许第三方扩展管理时，会隐藏：

- `#extensions_details`
- `#third_party_extension_button`
- `label[for="extensions_notify_updates"]`

这些节点带 `data-tt-ios-policy-hidden="1"`。本扩展用样式把它们保持为不显示，脚本也不会把 `hidden` 拿掉。不要为了安装去改政策或把这些入口翻出来。

政策允许的路径：在桌面 SillyTavern 或桌面 TauriTavern 按上面的目录装好并启用，再和手机同步同一份用户数据。主题 JSON 的导入不走这个被藏的入口，公开测试版一般仍可导入主题；扩展用桌面装好再同步。

## 和 claude-web / NVWA 互斥

不要和 claude-web 或 NVWA 同时启用。两套皮肤会叠在一起（双重皮肤）。只用这一套时，先关掉那两套。没装它们不算失败；装了又同时开，界面会互相盖住。

## 这一版做了什么

启用并选中主题后，在 iPhone 竖屏、视口不超过 430 CSS px 时：

- 顶栏只留一枚 44×44 的圆形菜单，九个原生入口收进左侧抽屉。抽屉打开时主界面不缩放，遮罩是 `rgba(0,0,0,0.12)`。开合 180ms，`cubic-bezier(0.32, 0.72, 0, 1)`。系统 `prefers-reduced-motion` 或酒馆 `reduced_motion` 开启时没有位移动画。
- 底部是白底发丝边胶囊输入条。键盘升起时，整条贴在键盘上方。TauriTavern 移动宿主已经把网页视口收到键盘之上，这时不再二次抬高；浏览器里键盘盖住页面时，用 `visualViewport` 把输入条抬上去。
- 气泡圆角 20px，无尾巴。用户气泡 `#CBE5FE`、角色气泡 `#E9EAEC`，字为近黑。相邻气泡间距 8px。
- 原有功能都还在。九个业务 id，以及 `#send_form`、`#send_textarea`、`#send_but`，都不删除。

iOS 27.1+ 且宿主已经用系统栏画抽屉按钮时（根元素有 `data-tt-drawer-bar`），本扩展不再盖第二套菜单，以免把宿主正在读的入口藏掉。颜色、气泡和胶囊输入仍然生效。

除抽屉开合、按钮按压和系统过渡外，没有持续动画，也没有全局 `backdrop-filter`。

## 本地检查

这些命令只核对仓库里的文件和桌面窄宽预览，不是规格验收。验收在单独对话里对照 Version v2。

```bash
node scripts/build.mjs
node scripts/check.mjs
node scripts/preview-check.mjs
node scripts/ac13.mjs
```

`preview/index.html` 是桌面 Chrome 里的窄宽预览台，用来看 390 与 430 CSS px，不是酒馆本体，也不是真机。截图在 `preview/ac13/`。取图方式写在该目录的 `README.md`。

改 `src/tokens.css`、`src/surfaces.css`、`src/chrome.css` 之后要重新运行 `node scripts/build.mjs`。`style.css` 和 `theme/tt-ios-light.json` 由这个脚本生成。
