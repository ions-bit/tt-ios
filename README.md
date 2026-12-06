# tt酒馆儿 iOS 浅色（Version v3）

这是一套新写的可安装主题和扩展，用来替换已弃用的 P0 浅色包。公开仓库 main 上的历史版本是 commit `043e10c3`。不要在那一版上打补丁，也不要和旧主题、旧扩展一起留着。按 v2 打开的 [PR #1](https://github.com/ions-bit/tt-ios/pull/1) 不是这一版。

本版只提供：

1. `theme/tt-ios-light.json`：可导入的 SmartTheme。色值用 `rgba()`。
2. 仓库根目录这一份扩展：`manifest.json`、`index.js`、`style.css` 在同一目录。

主题负责颜色、字体、间距和表面。扩展负责顶栏、左侧抽屉、胶囊输入条、底部图标栏和设置表单。不修改 TauriTavern 源码、IPA 或 Host ABI。只要浅色。

## 先卸掉旧包

酒馆不允许同名主题重复导入。

1. 禁用并删除旧扩展目录。这包括公开仓 `043e10c3` 那一版，以及任何仍叫「tt酒馆儿 iOS 浅色」的旧目录。
2. 打开 **用户设置**（`#user-settings-button`）→ **UI Theme**。若 `#themes` 里已有同名旧主题，先选中它，再点删除（`#ui-preset-delete-button`）。
3. 确认 **claude-web** 和 **NVWA / 女娲** 都是关闭的。两套同时开是双重皮肤：颜色、模糊和气泡会叠在一起。本扩展若发现已启用的 `claude-web`、`nvwa` 或「女娲」，会在控制台警告，并在 toastr 可用时提示一次。没装这两套不算失败。

## 安装主题

主题不会随扩展自动生效。导入只把文件放进主题列表，必须再选中一次。

1. 把 `theme/tt-ios-light.json` 放到手机或电脑上。
2. 打开 **用户设置** → **UI Theme**。
3. 点导入（`#ui_preset_import_button`），选择 `tt-ios-light.json`。
4. 在 `#themes` 里选中 **tt酒馆儿 iOS 浅色**。

选中之后，酒馆写入这些字段：

| 字段 | 值 |
| --- | --- |
| `main_text_color` | `rgba(17, 17, 17, 1)` |
| `blur_tint_color` / `chat_tint_color` | `rgba(252, 252, 252, 1)` |
| `user_mes_blur_tint_color` | `rgba(191, 218, 251, 1)` |
| `bot_mes_blur_tint_color` | `rgba(233, 234, 235, 1)` |
| `border_color` | `rgba(231, 231, 232, 1)` |
| `underline_text_color` / `quote_text_color` | `rgba(44, 104, 246, 1)` |
| `blur_strength` | `0` |
| `fast_ui_mode` | `true` |
| `noShadows` | `true` |
| `shadow_width` | `0` |
| `chat_display` | `1`（气泡） |
| `chat_width` | `100` |

颜色写成 `rgba()`，是因为酒馆套用 `main_text_color` 时会按逗号拆通道。`font_scale` 不在主题文件里，正文字号会乘上你已经设置的字号比例。

导入时，JSON 里没写的项会用你当时的设置补进保存下来的主题副本。源文件本身不改 `font_scale`。

iPhone 竖屏不要把 `chat_width` 设成 50。扩展在竖屏且视口不超过 430 CSS px 时，会把 `--sheldWidth` 拨回 `100vw`。转到横屏后，跟回 `power_user.chat_width`。

## 安装扩展

`manifest.json` 必须和 `index.js`、`style.css` 放在一起。

### 不破坏 ios_policy 的路径

公开 TestFlight 在 `extensions.third_party_management = false` 时会隐藏：

- `#extensions_details`
- `#third_party_extension_button`
- `label[for="extensions_notify_updates"]`

这些节点带 `data-tt-ios-policy-hidden="1"`。扩展样式把它们保持为 `display: none`，脚本也不会把 `hidden` 拿掉。主题 JSON 的导入不走这个入口。

在桌面 SillyTavern 或桌面 TauriTavern 装好，再和手机同步同一份用户数据：

```text
data/<用户名>/extensions/tt-ios-light/manifest.json
data/<用户名>/extensions/tt-ios-light/index.js
data/<用户名>/extensions/tt-ios-light/style.css
```

目录名用 `tt-ios-light`。刷新，在扩展列表里启用 **tt酒馆儿 iOS 浅色**，再刷新一次。只导入主题、不启用扩展时，没有左侧抽屉、底部图标栏和胶囊输入条。

若这份客户端允许从 Git 安装，且仓库对它可见，也可以用扩展页的安装入口填写本仓库地址。仓库根目录直接有 `manifest.json`。私有或尚未发布的地址，手机上的安装器多半拉不到，仍用上面的桌面目录。

## 启用之后

竖屏且宽度不超过 430 CSS px 时：

- 顶栏中间是当前角色的圆形头像和姓名。左侧是两条横线的菜单，右侧是省略号。九个原入口不再排在顶栏上。
- 左侧抽屉分组为对话、角色、生成、外观与扩展。九个原入口都在里面，id 仍在 DOM 中。
- 底部是胶囊输入条，和五个图标：聊天、角色管理、世界书、AI 回复配置、用户设置。
- 用户设置等面板从底部升起。布尔项画成 iOS 开关。

横屏时收起这套手机结构，列宽跟回宿主的 `chat_width`。

欢迎页只套用同一套颜色和字体，不更换 SillyTavern 的名称或 logo。

## 本地检查

```bash
node scripts/build.mjs
node scripts/check.mjs
node scripts/preview-check.mjs
```

`style.css` 和 `theme/tt-ios-light.json` 由 `scripts/build.mjs` 从 `src/tokens.css`、`src/surfaces.css`、`src/chrome.css` 生成。改源文件后先构建，再检查。

`preview/index.html` 是同一宽度的预览台，不是酒馆本体。`node scripts/ac14.mjs` 会在这个预览台上截 390 与 430 的四组画面。桌面 Chrome 没有 iOS 系统键盘，键盘升起的画面使用预览台里一套按键写全的键盘，见 `preview/ac14/README.md`。

## 许可

AGPL-3.0-only。见 `LICENSE`。主题和扩展是为本项目写的。
