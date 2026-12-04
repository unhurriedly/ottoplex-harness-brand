# OttoPlex Harness Brand

OttoPlex 的 DeepSeek Harness 品牌插件：替换侧栏和新会话页的标识，并在进入工作区前播放可交互的启动动画。当前发行版为 **v1.1.6**，已适配 DeepSeek Harness Desktop **0.2.2-rc.5**。本项目不是独立桌面应用，也不需要发布到 npm。

## 从 GitHub 安装

1. 打开 [v1.1.6 发布页](https://github.com/unhurriedly/ottoplex-harness-brand/releases/tag/v1.1.6)，下载 **Source code (tar.gz)**。把它解压到一个长期保留的目录。以下是 macOS/Linux 上的等价命令（需要 GitHub CLI、tar）：

   ```sh
   DEST="$HOME/.local/share/ottoplex-harness-brand/v1.1.6"
   mkdir -p "$DEST"
   gh api repos/unhurriedly/ottoplex-harness-brand/tarball/v1.1.6 > "$DEST/source.tar.gz" && tar -xzf "$DEST/source.tar.gz" -C "$DEST" --strip-components=1
   ```

2. 在 Harness 对话中发送下面的安装请求。若手动下载，请将目录换成解压后**含有 `package.json`** 的实际路径：

   > 请用插件管理器从 `~/.local/share/ottoplex-harness-brand/v1.1.6` 安装并启用 OttoPlex 品牌插件。如果已安装同名的本地开发版，请先确认新目录完整，再移除旧 bundle `@local/ottoplex-harness-brand` 并从新目录重新安装。保留启动动画配置。

3. 在 **设置 → 插件** 中确认 `@local/ottoplex-harness-brand` 已启用；打开 **设置 → 启动动画 → 立即预览**，应看到 OttoPlex 标识。按 `Esc` 可跳过。预览也会同时打开当前配置的落地页，便于确认最终效果。

完整客户端已随发行版提交，安装时不需要构建。**安装后请保留解压目录**：本地目录安装可能使用链接。如果还启用了独立的 `dsh-startup-screen`，请停用它，避免两套启动动画叠加。

## 可配置行为

- 侧栏显示 **OttoPlex HARNESS**，新会话页显示 **具身智能通用大脑**。
- 启动动画支持浅色/深色主题、播放频率、速度、玻璃效果及品牌文案。播放时会收起侧栏，终幕文字保持当前主题色。
- 前五句可播放内置录音或使用系统 TTS；终幕欢迎语默认「欢迎使用 OttoPlex Harness」，使用系统 TTS，留空则不播报。保存后点「立即预览」可试听。
- 「动画启动时打开」决定动画一开始在后台打开哪个页面：新会话、当前会话的浏览器（右栏全屏），或左侧菜单里已启用的插件页面。页面不可用时回到新会话。
- 动画播放期间自动收起左侧栏；揭幕后可手动展开。
- 设置保存在 `$DSH_HOME/ottoplex-startup.json`（通常是 `~/.dsh/ottoplex-startup.json`），不在仓库内。

## 御行云平台

仓库同时包含御行云平台插件，源码位于 `plugins/om-platform/`。安装根目录时会通过本地依赖一起安装，品牌动画与平台保持两个独立的插件条目，可分别启用或停用。

- 点击左侧「御行云平台」，在 DSH Desktop 插件页中打开平台。切到会话再回来保留当前页面、滚动位置和登录状态。
- 顶部工具栏支持后退、前进、刷新和在系统浏览器中打开，可收起并记住选择。
- 会话标题栏图标可以在会话右侧的浏览器标签里打开平台。
- 在 **设置 → 启动动画 → 动画启动时打开** 中选择「御行云平台」，可以在动画期间打开它；默认仍为新会话。
- 平台地址默认为 `https://platform.om-agent.cn/user-new/#/loginOm?yuxing`。它发送 `X-Frame-Options: SAMEORIGIN`，桌面端使用独立 Chromium guest 页面承载；网页版提供系统浏览器入口。
- 登录态保留到退出应用；站内下载和摄像头、麦克风权限请求会被 DSH 拒绝。依赖弹窗回传结果的第三方登录可能无法完成。

如果此前单独安装过 `@local/om-platform`，请先记录其自定义 URL，再使用插件管理器移除独立 bundle，然后安装本仓库根目录，避免两个 bundle 同时声明 `om-platform` 条目。平台的包名、页面 ID 和偏好键保持原值。更新插件或重启应用会销毁当前 guest，不能保留正在填写的页面内容。

本次新增功能尚未发布为 GitHub Release；上方 v1.1.6 发布包不包含它。需要体验时，请使用包含该变更的分支或后续发行版。

## 开发与验证

在仓库根目录运行：

```sh
node scripts/build-preview.mjs         # 修改动画源码或素材后重新生成内嵌客户端
node scripts/build-preview.mjs --check # 检查构建产物是否同步
node test/host-routes.mjs              # 测试资源、配置和启动页注入
python3 test/preview_browser.py        # 浏览器功能回归，需要 Python Playwright 和兼容的 Chrome
```

## 来源与权利说明

启动动画改编自沈宏宏的 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)。上游代码的 MIT 许可见[许可证原文](THIRD_PARTY_LICENSE-dsh-startup-screen.txt)。该许可不自动覆盖 OttoPlex 品牌和第三方音频；素材来源和权利边界见[第三方声明](THIRD_PARTY_NOTICES.md)。
