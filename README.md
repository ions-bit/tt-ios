# tt酒馆儿 iOS 浅色

给 tt酒馆儿（TauriTavern）iOS 客户端用的浅色皮肤。装进现有的 SillyTavern / TauriTavern 即可，不改客户端，也不提供一份改过的前端。

这一包有两件东西：

1. `theme/tt-ios-light.json`：可导入的 SmartTheme。
2. 仓库根目录这一份扩展：`manifest.json`、`index.js`、`style.css`。

本轮是 P0：浅色 token、字体、扩展能加载，并把点击热区抬到 44px、把 `#send_textarea` 抬到至少 16px。居中角色轨、胶囊输入条、圆形菜单、欢迎页和设置面板留在后面。

## 请只开这一套皮肤

claude-web 与 NVWA 请保持关闭。

两套皮肤同时启用会叠在一起（双重皮肤）：颜色、模糊和气泡会互相覆盖。扩展若发现已启用的 `claude-web`、`nvwa` 或「女娲」，会在控制台警告，并在酒馆的 toastr 可用时提示一次。公开 TestFlight 里被 ios_policy 隐藏的入口，保持隐藏，不要为了安装把它们改出来。

## 安装主题

主题不会随扩展自动生效，需要单独导入，并且导入后要再选一次。酒馆的导入只把文件放进主题列表，不会立刻套用。

1. 把 `theme/tt-ios-light.json` 弄到手机或电脑上（隔空投送、文件 App、或从仓库下载）。
2. 打开顶栏 **User Settings**（`#user-settings-button`，用户齿轮）。
3. 找到 **UI Theme**。
4. 点导入按钮（`#ui_preset_import_button`，提示 *Import a theme file*），选择 `tt-ios-light.json`。
5. 在主题下拉框 `#themes` 里选中 **tt酒馆儿 iOS 浅色**。

选中之后，酒馆会写入这些字段：

| 字段 | 值 | 作用 |
| --- | --- | --- |
| `main_text_color` | `rgba(1, 1, 3, 1)` | 近黑正文，对应 `#010103` |
| `blur_tint_color` / `chat_tint_color` | `rgba(250, 250, 250, 1)` | 画布 `#FAFAFA` |
| `user_mes_blur_tint_color` | `rgba(203, 229, 254, 1)` | 用户气泡 `#CBE5FE`，字仍是近黑 |
| `bot_mes_blur_tint_color` | `rgba(233, 234, 236, 1)` | 角色气泡 `#E9EAEC` |
| `border_color` | `rgba(232, 233, 235, 1)` | 发丝边 `#E8E9EB` |
| `italics_text_color` | `rgba(1, 1, 3, 1)` | 斜体与正文同色 |
| `underline_text_color` / `quote_text_color` | `rgba(17, 98, 190, 1)` | 下划线与引语用 `--tt-ios-link` |
| `blur_strength` | `0` | 模糊半径为 0 |
| `fast_ui_mode` | `true` | 打开宿主的 `body.no-blur`，去掉全局 backdrop-filter |
| `noShadows` | `true` | 去掉文字阴影 |
| `shadow_width` | `0` | 阴影宽度为 0 |
| `chat_display` | `1` | 气泡（Bubbles） |
| `chat_width` | `100` | 聊天列宽 100。宿主把它写成 `--sheldWidth: 100vw` |

颜色写成 `rgba()`，是因为酒馆在套用 `main_text_color` 时会按逗号拆成四个通道。写成 `#010103` 会在这一步抛错。

`font_scale` 不在主题文件里。正文字号会乘上你已经设置的 `--fontScale`。

iPhone 竖屏不要把 `chat_width` 设成 50。本主题写的是 100。扩展在竖屏且视口不超过 430 CSS px 时，若宿主又把 `--sheldWidth` 写成别的值，会把它拨回 `100vw`。转到横屏后，跟回 `power_user.chat_width`。

导入实现会把 JSON 里没写的项，用你当时的设置补进保存下来的主题副本。再次点选这个主题时，那些项会回到导入那一刻的值。源文件本身不改时间戳、头像样式和紧凑输入。

## 安装扩展

扩展目录就是本仓库的根目录：`manifest.json` 必须和 `index.js`、`style.css` 放在一起。酒馆按这个清单加载，相对路径也按 `/scripts/extensions/third-party/<目录名>/` 解析。

### 桌面 SillyTavern 或桌面 TauriTavern

把本仓库放到用户数据里，目录名用 `tt-ios-light`：

```text
data/<用户名>/extensions/tt-ios-light/manifest.json
data/<用户名>/extensions/tt-ios-light/index.js
data/<用户名>/extensions/tt-ios-light/style.css
```

刷新页面。扩展列表里应出现 **tt酒馆儿 iOS 浅色**。启用后再刷新一次。

若手机和桌面同步同一份用户数据，在桌面装好再同步即可。这是公开 TestFlight 隐藏了扩展安装按钮时的路径。

### 客户端里的 Git 安装

顶栏 **Extensions**（`#extensions-settings-button`，方块图标）→ **Install extension**（`#third_party_extension_button`，*Import Extension From Git Repo*）。填一个这台客户端能够拉取的仓库地址。仓库根目录要直接有 `manifest.json`。

本仓库若仍是私有草稿，手机上的安装器多半拉不到。先用上面的目录复制，或等仓库发布成客户端能访问的地址后再填。

### 安装按钮被藏起来时

tt酒馆儿的 iOS 策略（`ios_policy`）在 `extensions.third_party_management = false` 时会隐藏：

- `#extensions_details`
- `#third_party_extension_button`
- `label[for="extensions_notify_updates"]`

这些节点带 `data-tt-ios-policy-hidden="1"`。扩展样式把它们保持为 `display: none`，脚本也不会把 `hidden` 拿掉。要装扩展，换一份允许第三方扩展的配置（开发测试配置），或在桌面装好再同步。主题 JSON 的导入不走这个入口，公开测试版一般仍可导入主题。

## 扩展启动后做什么

- 在 `documentElement` 上写入 `--tt-ios-*`。
- 把它们映射进 `--SmartThemeBodyColor`、`--SmartThemeBlurTintColor`、`--SmartThemeChatTintColor`、`--SmartThemeUserMesBlurTintColor`、`--SmartThemeBotMesBlurTintColor`、`--SmartThemeBorderColor` 等变量。
- 把 `--mainFontFamily` 设成下面的字体栈，并把 `--mainFontSize` 设成 `font_scale` 乘上 320–430px 的流式字号。
- 把 `--blurStrength` 和 `--SmartThemeBlurStrength` 压到 0。
- `#top-settings-holder` 的抽屉按钮、发送栏按钮、消息操作和滑动切换的热区至少 44×44 CSS px。`#send_textarea` 的字号至少 16px。
- 关掉扩展时，去掉本扩展写上的行内变量，并按当时的 `powerUserSettings` 把宿主的 `--SmartTheme*` 写回去。

九个顶栏抽屉在窄于约 396px 的竖屏上，44px 最小宽度会超出屏幕。P2 再收成一枚圆形按钮。本轮不改那些抽屉的 id。

## 色值与字体

| Token | 值 |
| --- | --- |
| `--tt-ios-bg-page` | `#FAFAFA` |
| `--tt-ios-bg-card` | `#FFFFFF` |
| `--tt-ios-bubble-bot` | `#E9EAEC` |
| `--tt-ios-bubble-user` | `#CBE5FE` |
| `--tt-ios-text` | `#010103` |
| `--tt-ios-text-secondary` | `rgba(60, 60, 67, 0.6)`（HIG secondaryLabel，浅色） |
| `--tt-ios-hairline` | `#E8E9EB`（观察范围 `#E8E9EB`–`#ECECEE` 的深端） |
| `--tt-ios-action-grad` | `linear-gradient(90deg, #0B62D6, #3B56E3)` |
| `--tt-ios-link` | `#1162BE` |
| `--tt-ios-status-ok` | `#1A9141` |
| `--tt-ios-status-ok-bg` | `#CAEAD5` |
| `--tt-ios-icon-circle` | `#F2F2F7`（HIG systemGray6。规格只写了浅灰圆底，没有取样 hex） |

字体：

```text
-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans", sans-serif
```

正文 regular，聊天里的名字 semibold。字号锚在 320px 与 430px：正文 16px 到 17px，名字 19.2px 到 20.4px，再乘 `--fontScale`。视口超出这段时，字号停在两端。

动效 180ms，曲线 `cubic-bezier(0.32, 0.72, 0, 1)`。系统 `prefers-reduced-motion: reduce` 或酒馆的 `body.reduced-motion` 会把时长收成 0。

气泡圆角 20px。用户气泡和角色气泡都是近黑字。画布、顶栏和输入条不做 backdrop-filter。

主操作渐变、状态胶囊和圆形图标底色已经写成变量，这一轮还没有接到新的按钮或菜单上。

## 本地色板

不需要酒馆也能看色值和两条尺寸规则：

```bash
node scripts/build.mjs
node scripts/preview-check.mjs
```

浏览器打开 `preview/index.html`。这一页只是色板，不是酒馆页面。

改 `src/tokens.css`、`src/surfaces.css`、`src/chrome.css` 之后运行 `node scripts/build.mjs`，再运行 `node scripts/check.mjs`。`style.css` 和 `theme/tt-ios-light.json` 由这个脚本生成。

## 后续，本轮不做

- **P1** 聊天主路径：居中角色轨、胶囊输入条、欢迎页品牌、把气泡双色接到这条主路径上（颜色已经在主题里）。
- **P2** 九个抽屉收成一枚圆形按钮，疏朗列表，artifact 卡。保留 `ai-config-button`、`sys-settings-button`、`advanced-formatting-button`、`WI-SP-button`、`user-settings-button`、`backgrounds-button`、`extensions-settings-button`、`persona-management-button`、`rightNavHolder`。
- **P3** 盖住既有设置面板。安全区、状态栏、启动页属于 iOS 壳，只有扩展够不到时才单独立项。

## 许可

AGPL-3.0-only。见 `LICENSE`。主题和扩展是为本项目写的。
