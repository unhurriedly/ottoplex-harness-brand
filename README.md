# OttoPlex Harness Brand

OttoPlex 的 DeepSeek Harness 品牌插件：替换侧栏和新会话页的标识，并在进入工作区前播放可交互的启动动画。当前发行版为 **v1.1.6**，已适配 DeepSeek Harness Desktop **0.2.2-rc.5**。本项目不是独立桌面应用，也不需要发布到 npm。

## 安装与更新

项目名和包名保持为 **OttoPlex Harness Brand** / `@local/ottoplex-harness-brand`。当前 `main` 已包含品牌、启动动画和御行云平台；旧的 **v1.1.6 Release 不包含御行云平台**。首次安装和更新都通过 DSH 插件管理器操作，不要手动修改 profile 的 `package.json`、`cordis.patch.yml` 或在 profile 目录运行包管理器。

### 首次安装（GitHub main）

在 DSH 对话中发送：

> 请用插件管理器从 `github:unhurriedly/ottoplex-harness-brand#main` 安装并启用 OttoPlex Harness Brand。安装前检查是否已安装同名 bundle；如果已安装，按下方更新步骤处理。若仍装有独立的 `@local/om-platform` bundle，请记录其平台 URL 配置并移除独立 bundle，避免重复声明 `om-platform` 条目。安装后检查品牌插件和御行云平台是否已启用，并报告安装结果中的 application、warnings 和 nextStep。

安装仓库**根包**即可，御行云平台由根包的本地依赖和 bundle patch 一起接入，不需要再安装 `plugins/om-platform/`。完整客户端随源码提交，安装前不需要自行构建。

### 已安装版本的更新

`main` 有新提交不代表本机自动升级。当前 DSH 对已安装的同名包再次执行安装可能返回 `already-installed`；需要由插件管理器先移除 bundle，再安装目标版本，而不是反复启用/停用旧包。

在 DSH 对话中发送：

> 请更新 OttoPlex Harness Brand：先通过插件管理器列出已安装 bundle，确认 `@local/ottoplex-harness-brand` 的安装来源，并记录启动动画设置、平台自定义 URL 和相关启用状态；确认 GitHub 目标代码完整后，使用插件管理器移除旧 bundle，再从 `github:unhurriedly/ottoplex-harness-brand#main` 安装并启用。保留 `$DSH_HOME/ottoplex-startup.json`，不要重置启动动画配置，并恢复记录的自定义平台 URL。若仍存在独立的 `@local/om-platform` bundle，先处理重复条目。读取安装返回的 application、warnings 和 nextStep；需要重启时明确告知我，重启后再验证。

替换已安装包需要**重启 DSH**，以加载新的 JavaScript 模块代次；仅刷新页面或重新启用旧条目不能作为更新成功的依据。更新前请保存站点内尚未提交的内容：更新或重启会销毁 guest，本次运行的登录态会结束。

### 安装后验证

1. 在 **设置 → 插件** 中确认品牌插件和「御行云平台」条目已启用。安装结果若为 `failed`，先处理错误；若有 `restart-required` 或 `nextStep`，按提示完成后再验证。
2. 重启后在新会话中检查侧栏的 OttoPlex 标识和「御行云平台」入口；打开平台，切到会话再回来，确认页面仍在。
3. 打开 **设置 → 启动动画 → 立即预览**，确认 OttoPlex 标识、语音和落地页正常。按 `Esc` 可跳过；可在「动画启动时打开」选择「御行云平台」。
4. 若还启用了独立的 `dsh-startup-screen`，停用它，避免两套动画叠加。版本号或槽位 ID 相同不证明代码已更新，应核对实际功能。

需要固定版本以便复现时，将安装来源的 `#main` 换成**包含目标功能的完整提交 SHA**或后续发布 tag。不要用旧的 `v1.1.6` 验证御行云平台。

也可以下载目标提交的源码并解压到长期保留的目录，再让 DSH 插件管理器安装该目录的绝对路径（必须是包含根 `package.json` 的目录）。本地目录安装可能使用链接，安装后不要删除或移动源码目录；更新同名包仍按上面的移除、安装和重启流程操作。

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
- 登录态保留到退出应用；站内下载和摄像头、麦克风权限请求会被 DSH 拒绝。依赖弹窗回传结果的第三方登录可能无法完成。

如果此前单独安装过 `@local/om-platform`，请先记录其自定义 URL，再使用插件管理器移除独立 bundle，然后安装本仓库根目录，避免两个 bundle 同时声明 `om-platform` 条目。平台的包名、页面 ID 和偏好键保持原值。更新插件或重启应用会销毁当前 guest，不能保留正在填写的页面内容。

御行云平台已合入 `main`。旧 `v1.1.6` Release 不包含它，请按上面的 `#main` 或固定提交方式安装。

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
