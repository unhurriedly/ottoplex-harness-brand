# 御行云平台 · Harness 工作台插件

把 `platform.om-agent.cn`（御行云平台）放进 DeepSeek Harness：默认地址是
`https://platform.om-agent.cn/user-new/#/loginOm?yuxing`。

## 打开方式

| 入口 | 位置 | 行为 |
|---|---|---|
| 插件页 | 左侧边栏「御行云平台」图标 | 站点直接显示在这个页面里；顶部工具栏有「后退 / 前进 / 刷新」和「在系统浏览器中打开」。切到别的页面再回来，站点保持原样，不重新加载 |
| 会话标题栏图标 | 会话标题右侧工具区（更多菜单左边） | 在当前会话右侧的「浏览器」标签里打开，可以边聊边用 |

## 为什么不是 iframe

平台返回 `X-Frame-Options: SAMEORIGIN`，浏览器拒绝在任何 iframe 里加载它，网页脚本绕不过去。
插件页里的站点是一张**独立的 Chromium 页面**，由 Electron `<webview>` 承载，是顶层页面，
不受 `X-Frame-Options` 约束。

## 工作方式

- **插件页**（`SitePanel` + `SiteOverlay`）走的是 Harness 自带「浏览器」标签同一套 guest 握手：向桌面端主进程申请一个
  guest 租约（`window.dshDesktop.browser.acquire`），挂载一个以 `about:blank#<租约>` 启动的 `<webview>`，
  等引导文档就绪后再导航到平台地址。主进程只放行持有有效租约的 webview，并统一施加下面这些策略。
- **页面状态**：DSH 只在插件页被选中时挂载它，所以站点本身放在一个随应用常驻的浮层里（`shell.overlay`），
  插件页只报告「显示在哪儿」。切到会话或别的面板时，站点只是隐藏并移出焦点链，页面、滚动位置和已登录状态
  都原样保留，回来时立即显示。页面进程崩溃时会重新挂载，并回到你最后所在的页面。浮层应与页面内容区重合，
  浏览器位置栏固定在 DSH 顶部。
- **站内弹窗**：主进程拒绝所有 `window.open`，把地址交给租约持有者；插件在**同一张页面**里打开它，
  用「后退」回到原页面。依赖 `window.opener` 回传结果的登录弹窗（部分第三方登录）因此走不通。
- **登录态**：存在插件自己的进程级存储分区里，退出应用即清空。分区是固定的，不随打开时所在的会话变化，
  所以同一次运行里的登录不会丢；会话右侧的「浏览器」标签用的是自带浏览器的分区，两边各登录一次。
- **回退**：拿不到桌面端桥接（网页版），或主进程拒绝 / 8 秒内没有挂上 guest，页面改为启动页
  （`LauncherPage`）：说明原因，并提供「在本页重试」、「在应用内打开」（会话右侧的「浏览器」标签）
  和「在系统浏览器中打开」。
- **工具栏**：并在窗口顶部条里，不额外占一行（macOS 上与红绿灯同高；收起侧栏时自动让出红绿灯的位置）。
  点工具栏末尾的「隐藏工具栏」可以把它收成顶部中间的一个小把手，这个选择会被记住；点把手恢复。
- **提示栏**：工具栏下面的一行提示收起后会被记住；工具栏的「使用提示」按钮可以再把它调出来。
- **Host 半区**（`index.js`）只做一件事：在 Harness Web 服务器上注册只读路由，返回平台地址和嵌入检测：

  ```
  GET /dsh-om/embed-check[?refresh=1]
  200 { url, reachable, embeddable, status, blockers[], checkedAt, message? }
  ```

  插件每次加载（页面刷新）请求一次，用来取回 `config.url`；之后 60 秒内复用这个结果，Host 侧缓存 30 秒。

## 需要知道的限制

这些策略由桌面端主进程施加，本插件无法放宽：

- 登录态只保留到退出应用，下次打开需要重新登录。
- 站内下载和摄像头、麦克风等权限请求会被拒绝。
- 站内弹出的新窗口在同一张页面里打开，不会成为独立窗口。
- 站点获得焦点时，与 DSH 快捷键相同的组合键不会生效；点一下顶部工具栏把焦点移出站点即可。
- 页面加载失败时，「重试」重新加载失败的那个地址，而不是最初的入口地址。

## 配置

`cordis.patch.yml` 里的 `config.url` 是检测地址，也是所有入口打开的地址；检测不可用时退回 `client.js` 里的
`DEFAULT_URL`：

```yaml
- insert:
    - id: om-platform
      name: '@local/om-platform'
      config:
        url: 'https://platform.om-agent.cn/user-new/#/loginOm?yuxing'
```

## 安装

在插件管理里安装本地目录，或：

```
plugin_manager install_bundle /Users/morning/Documents/deepseek-harness/OttoPlex/om-platform
```

自检路由（端口以当前 Harness 为准）：

```
curl http://127.0.0.1:<port>/dsh-om/embed-check
```

## 安全边界

- Host 路由仅 `GET` / `HEAD`，只读，只访问 `config.url` 指向的地址，不代理内容、不转发 Cookie。
- 插件页里的站点运行在主进程批准的独立 guest 中：无 Node、沙箱隔离，读不到 Harness 的 DOM 与存储，
  也访问不了 Harness 自身的地址。
