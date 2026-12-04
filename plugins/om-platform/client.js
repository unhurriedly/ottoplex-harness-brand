window.__ModuleLoader__.load({
  id: '@local/om-platform',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useLayoutEffect, useRef, useState } = React

    const NS = 'om.platform'
    const PANEL_ID = 'om-platform'
    const HEADER_ID = 'om-platform-open'
    /**
     * The shipped right-Sidebar Browser tab. On Desktop it loads pages in an
     * Electron webview (a top-level Chromium page, so X-Frame-Options does not
     * apply); in a plain browser it falls back to a sandboxed iframe.
     */
    const BROWSER_KIND = 'browser'
    const ENDPOINT = '/dsh-om/embed-check'
    const DEFAULT_URL = 'https://platform.om-agent.cn/user-new/#/loginOm?yuxing'
    const CACHE_TTL_MS = 60_000
    const MOUNT_POLL_MS = 60
    const MOUNT_WAIT_MS = 2400
    /** Thrown by ctx.sidebarRight while the on-screen Session's store is not minted yet. */
    const NO_SURFACE = 'no session surface is mounted'
    /**
     * The in-page guest's storage account. It is deliberately fixed: an account
     * chosen per visit would move the sign-in between partitions from one visit
     * to the next.
     */
    const OWN_WORKSPACE = 'plugin:om-platform'
    /** The Desktop main process refuses an unapproved webview without an event; past this the page stops waiting for it. */
    const ATTACH_TIMEOUT_MS = 8000
    const INITIAL_NAVIGATION_TIMEOUT_MS = 20000
    const NAVIGATION_TIMEOUT = 'navigation-timeout'
    const ADDRESS_WAIT_MS = 3000
    /** `state.error` markers the page translates; any other value is Chromium's own description. */
    const CRASHED = 'crashed'
    const REFUSED = 'address-refused'
    const HINT_KEY = 'dsh-om-platform.hint.v1'
    const BAR_KEY = 'dsh-om-platform.bar.v1'

    const zh = {
      panel: '御行云平台',
      openInApp: '在应用内打开',
      openExternal: '在系统浏览器中打开',
      tryAgain: '重试',
      back: '后退',
      forward: '前进',
      reload: '刷新',
      dismissHint: '收起提示',
      siteHint: '登录态在退出应用后清空；站内的下载和摄像头、麦克风权限请求会被拒绝；站内弹出的新窗口在同一张页面里打开，用「后退」回到原页面。',
      openingSite: '正在打开御行云平台…',
      loadFailedTitle: '无法加载页面',
      loadFailedBody: '请重试，或在系统浏览器中打开。',
      crashedDetail: '页面进程已退出。',
      addressRefused: '这个地址不允许在应用内打开。',
      navigationTimeout: '连接站点超时。',
      hintAction: '使用提示',
      hideBar: '隐藏工具栏',
      showBar: '显示工具栏',
      retryInPage: '在本页重试',
      carrierFailedTitle: '插件页内无法直接显示站点',
      carrierFailedBody: '可以改在会话右侧的浏览器标签里打开，或在系统浏览器中打开。',
      headerAction: '在会话右侧打开御行云平台',
      headerFallback: '已在系统浏览器中打开',
      opening: '正在打开…',
      statusChecking: '检测中',
      statusReady: '可在应用内打开',
      statusEmbedded: '可内嵌',
      statusBlocked: '不可内嵌',
      statusOffline: '未连通',
      statusError: '检测失败',
      howTitle: '怎么打开',
      howTab:
        '会话标题栏右侧的「御行云平台」图标会把站点开在当前会话右侧的「浏览器」标签里，可以边聊边用；标签栏右上角的面板按钮可以切成全屏。',
      limitTitle: '需要知道',
      limitCookie: '登录态只保留到退出应用：存储分区不跨重启，下次打开需要重新登录。',
      limitPerms: '站内下载和摄像头、麦克风等权限请求会被拒绝。',
      noSessionTitle: '还没有可用的会话',
      noSessionBody:
        '应用内浏览器挂在会话右侧。请先在左侧选择或新建一个会话；之后点会话标题栏右侧的「御行云平台」图标即可打开。',
      openFailedTitle: '应用内打开没有完成',
      openFailedBody: '已改为在系统浏览器中打开。',
      whyTitle: '为什么网页版不能内嵌',
      whyBody:
        '平台自己声明了 X-Frame-Options: SAMEORIGIN，只允许它自家域名下的页面用 iframe 嵌入。这是浏览器强制的防点击劫持策略，网页脚本绕不过去，只能由平台方放行。',
      blockersLabel: '平台的响应头',
      desktopHint: '在 DeepSeek Harness 桌面应用里，「御行云平台」页面用独立 Chromium 页面显示站点，不受该限制。',
      offlineTitle: '无法连接到御行云平台',
      offlineBody: 'DSH 无法访问平台地址，请检查网络、代理或 VPN 后重试。',
      errorTitle: '检测失败',
      errorBody: '嵌入检测没有返回结果。应用内打开不受影响，也可以直接重试。',
      checking: '正在检测平台是否允许在网页版内显示…',
    }

    const en = {
      panel: 'Yuxing Cloud Platform',
      openInApp: 'Open in app',
      openExternal: 'Open in system browser',
      tryAgain: 'Try again',
      back: 'Back',
      forward: 'Forward',
      reload: 'Reload',
      dismissHint: 'Hide the tip',
      siteHint: 'The sign-in is cleared when the app quits; downloads and camera or microphone prompts from the site are refused; windows the site opens load in this page, so use Back to return.',
      openingSite: 'Opening the Yuxing Cloud Platform…',
      loadFailedTitle: 'The page could not load',
      loadFailedBody: 'Try again, or open it in the system browser.',
      crashedDetail: 'The page process has exited.',
      addressRefused: 'This address cannot open inside the app.',
      navigationTimeout: 'The connection to the site timed out.',
      hintAction: 'Usage tips',
      hideBar: 'Hide the toolbar',
      showBar: 'Show the toolbar',
      retryInPage: 'Retry in this page',
      carrierFailedTitle: 'The site cannot be shown inside this page',
      carrierFailedBody: 'Open it in the Browser tab beside the Session instead, or in the system browser.',
      headerAction: 'Open Yuxing Cloud Platform beside the Session',
      headerFallback: 'Opened in the system browser',
      opening: 'Opening…',
      statusChecking: 'Checking',
      statusReady: 'Ready to open in app',
      statusEmbedded: 'Embeddable',
      statusBlocked: 'Not embeddable',
      statusOffline: 'Unreachable',
      statusError: 'Check failed',
      howTitle: 'How to open it',
      howTab:
        'The Yuxing Cloud Platform icon at the right of the Session header opens the site in a Browser tab beside the conversation, so you can use both at once; the panel button at the right end of the tab strip switches it to fullscreen.',
      limitTitle: 'Good to know',
      limitCookie:
        'The sign-in lasts until the app quits: the storage partition does not survive a restart, so you sign in again next time.',
      limitPerms: 'Downloads and permission prompts such as camera or microphone are refused.',
      noSessionTitle: 'No Session to open it in yet',
      noSessionBody:
        'The in-app browser lives beside a Session. Select or start a Session in the left sidebar first; the Yuxing Cloud Platform icon at the right of its header then opens it.',
      openFailedTitle: 'Could not open it in the app',
      openFailedBody: 'It was opened in the system browser instead.',
      whyTitle: 'Why the web app cannot embed it',
      whyBody:
        'The platform sends X-Frame-Options: SAMEORIGIN, which only lets its own origin frame it. That is the browser-enforced anti-clickjacking policy: page scripts cannot override it, only the platform owner can lift it.',
      blockersLabel: 'Platform response headers',
      desktopHint:
        'In the DeepSeek Harness desktop app the Yuxing Cloud Platform page shows the site as its own Chromium page, which that header does not restrict.',
      offlineTitle: 'The platform is unreachable',
      offlineBody: 'DSH cannot reach the platform URL. Check the network, proxy, or VPN and try again.',
      errorTitle: 'The check failed',
      errorBody: 'The embed check returned nothing. Opening in the app is unaffected; you can also try again.',
      checking: 'Checking whether the platform can be shown inside the web app…',
    }

    const CSS = `
.omp-root{position:relative;box-sizing:border-box;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}
.omp-root *,.omp-root *::before,.omp-root *::after{box-sizing:border-box}
.omp-launch{overflow:auto;padding:0 clamp(24px,4vw,48px) 48px}
@media (max-width:767px){.omp-launch{padding-inline:20px}}
.omp-site{flex:1 1 0;overflow:hidden}
.omp-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;width:100%;max-width:960px;margin:0 auto 20px;padding-top:28px}
[data-platform='darwin'] .omp-head{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}
.omp-title{display:flex;align-items:center;gap:10px;min-width:0;margin:0;font-size:20px;line-height:28px;font-weight:500}
.omp-mark{display:flex;flex:none;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;color:#fff;background:linear-gradient(135deg,#2f6fd0,#1c3f7a)}
.omp-chip{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;font-size:12px;line-height:1;color:var(--dsw-alias-label-secondary);white-space:nowrap;-webkit-app-region:no-drag}
.omp-chip .omp-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.omp-chip[data-tone="ok"] .omp-dot{background:var(--dsw-alias-state-success-primary)}
.omp-chip[data-tone="bad"] .omp-dot{background:var(--dsw-alias-state-error-primary)}
.omp-actions-row{display:flex;flex:none;flex-wrap:wrap;align-items:center;gap:8px}
.omp-btn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;white-space:nowrap;-webkit-app-region:no-drag}
.omp-btn:hover{background:var(--dsw-alias-bg-layer-2)}
.omp-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px}
.omp-btn.primary{border-color:transparent;background:var(--dsw-alias-brand-primary);color:#fff}
.omp-btn.primary:hover{filter:brightness(1.06)}
.omp-btn svg{display:block;flex:none}
.omp-btn:disabled,.omp-btn:disabled:hover{border-color:var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);opacity:.6;cursor:default;filter:none}
.omp-btn.primary:disabled,.omp-btn.primary:disabled:hover{border-color:transparent;background:var(--dsw-alias-brand-primary);color:#fff}
.omp-content{width:100%;max-width:640px;margin:0 auto}
.omp-sub{margin:0 0 16px;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary);word-break:break-all}
.omp-card{padding:20px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.omp-card > .omp-notice:first-child{margin-top:0}
.omp-notice{margin-top:14px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);font-size:13px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.omp-notice strong{display:block;font-weight:600;color:var(--dsw-alias-label-primary)}
.omp-link{margin-left:8px;padding:0;border:0;background:none;color:var(--dsw-alias-brand-primary);font:inherit;font-size:13px;line-height:inherit;cursor:pointer;text-decoration:underline;-webkit-app-region:no-drag}
.omp-link:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px;border-radius:4px}
.omp-note{margin-top:16px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.omp-note-title{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}
summary.omp-note-title{cursor:pointer;list-style:none}
summary.omp-note-title::-webkit-details-marker{display:none}
summary.omp-note-title::after{content:'';flex:none;width:6px;height:6px;margin-right:3px;border-right:1.5px solid var(--dsw-alias-label-secondary);border-bottom:1.5px solid var(--dsw-alias-label-secondary);transform:rotate(-45deg)}
details[open] > summary.omp-note-title{padding-bottom:6px}
details[open] > summary.omp-note-title::after{transform:rotate(45deg)}
summary.omp-note-title:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:-2px;border-radius:12px}
.omp-list{margin:0;padding:2px 16px 12px;list-style:none;font-size:13px;line-height:1.7;color:var(--dsw-alias-label-secondary)}
.omp-list li{position:relative;padding-left:14px}
.omp-list li+li{margin-top:4px}
.omp-list li::before{content:'';position:absolute;left:2px;top:.72em;width:4px;height:4px;border-radius:50%;background:var(--dsw-alias-label-secondary)}
.omp-label{margin:0;padding:6px 16px;font-size:12px;font-weight:600;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.omp-blockers{margin:0;padding:0 16px 12px;list-style:none}
.omp-blockers code{display:block;padding:7px 9px;border-radius:7px;background:var(--dsw-alias-bg-layer-2);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary);word-break:break-word}
.omp-blockers span{display:block;margin-top:2px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.omp-plain{margin:12px 0 0;padding:12px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);font-size:13px;line-height:1.7;color:var(--dsw-alias-label-secondary)}
.omp-loading{display:flex;flex-direction:column;align-items:center;gap:12px;margin:auto;padding:48px 0;color:var(--dsw-alias-label-secondary)}
.omp-spin{width:20px;height:20px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:omp-spin .8s linear infinite}
@keyframes omp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.omp-spin{animation-duration:2s}}
.omp-bar{display:flex;flex:none;align-items:center;gap:4px;box-sizing:border-box;min-width:0;height:max(38px,var(--dsh-frame-top-clearance,0px));padding:0 6px 0 max(6px,var(--dsh-frame-leading-clearance,0px));border-bottom:0.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1));background:var(--dsw-alias-bg-layer-1)}
.omp-bar-hidden{height:max(14px,var(--dsh-frame-top-clearance,0px));justify-content:center;border-bottom-color:transparent}
.omp-handle{display:inline-flex;align-items:center;justify-content:center;width:44px;height:14px;padding:0;border:0;border-radius:7px;background:transparent;cursor:pointer;-webkit-app-region:no-drag}
.omp-handle-pill{width:28px;height:4px;border-radius:2px;background:var(--dsw-alias-label-secondary);opacity:.45}
@media (hover:hover){.omp-handle:hover .omp-handle-pill{opacity:.9}}
.omp-handle:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
.omp-bar-title{display:flex;flex:none;align-items:center;gap:8px;margin-right:6px;font-size:13px;font-weight:600;line-height:20px;white-space:nowrap}
.omp-tool{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;-webkit-app-region:no-drag}
@media (hover:hover){.omp-tool:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}}
.omp-tool:disabled{color:var(--dsw-alias-label-quaternary,var(--dsw-alias-state-idle-primary));cursor:default}
.omp-tool:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px}
.omp-tool svg{display:block;flex:none}
.omp-address{flex:1 1 auto;min-width:0;height:28px;padding:0 10px;overflow:hidden;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:26px;white-space:nowrap;text-overflow:ellipsis;user-select:text;-webkit-app-region:no-drag}
.omp-hintbar{display:flex;flex:none;align-items:center;gap:8px;padding:3px 10px 3px 14px;border-bottom:0.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:20px}
.omp-hintbar p{flex:1;min-width:0;margin:0}
.omp-stage{position:relative;display:flex;flex:1 1 auto;min-width:0;min-height:0}
.omp-overlay{position:fixed;z-index:0;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}
.omp-overlay *,.omp-overlay *::before,.omp-overlay *::after{box-sizing:border-box}
.omp-overlay:not([data-shown]){visibility:hidden;pointer-events:none}
.omp-viewport{display:flex;flex:1 1 0;min-width:0;min-height:0}
.omp-guest{display:flex;flex:1 1 auto;min-width:0;min-height:0;width:100%;height:100%;border:0;-webkit-app-region:no-drag}
.omp-progress{position:absolute;top:0;left:0;right:0;height:2px;overflow:hidden;pointer-events:none}
.omp-progress::after{content:'';display:block;width:30%;height:100%;background:var(--dsw-alias-brand-primary);animation:omp-progress 1.1s ease-in-out infinite}
@keyframes omp-progress{from{transform:translateX(-100%)}to{transform:translateX(340%)}}
@media (prefers-reduced-motion:reduce){.omp-progress::after{animation:none;width:100%;opacity:.5}}
.omp-cover{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--dsw-alias-bg-base)}
.omp-cover[data-transient=""]{pointer-events:none;color:var(--dsw-alias-label-secondary);font-size:13px}
.omp-fail{width:100%;max-width:460px;padding:20px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.omp-fail-title{margin:0;font-size:14px;font-weight:600;line-height:22px;color:var(--dsw-alias-label-primary)}
.omp-fail-body{margin:6px 0 0;font-size:13px;line-height:1.7;color:var(--dsw-alias-label-secondary);word-break:break-word}
.omp-fail-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
`

    /** The 28px round icon target the Session header's other icon buttons use. */
    const HUB_CSS = `
.omp-hub{position:relative;display:inline-flex;align-items:center;gap:6px;margin-left:4px}
.omp-hub-btn{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:28px;background:transparent;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));cursor:pointer;font:inherit;-webkit-app-region:no-drag}
.omp-hub-btn:focus-visible{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}
@media (hover:hover){.omp-hub-btn:hover{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}}
.omp-hub-btn svg{flex:none}
.omp-hub-note{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary);white-space:nowrap}
`

    /** The platform address, resolved by the Host from the plugin's config; every entry point opens this. */
    const shared = { url: DEFAULT_URL }
    let cache = { at: 0, value: null }
    let inflight = null

    /** Ask the Host whether the platform may be framed; concurrent callers share one request. */
    async function loadCheck(force, signal) {
      if (!force && cache.value && Date.now() - cache.at < CACHE_TTL_MS) return cache.value
      if (!force && inflight) return inflight
      inflight = (async () => {
        const response = await fetch(ENDPOINT + (force ? '?refresh=1' : ''), {
          headers: { accept: 'application/json' },
          cache: 'no-store',
          signal,
        })
        if (!response.ok) throw new Error('HTTP ' + response.status)
        const value = await response.json()
        cache = { at: Date.now(), value }
        if (value && typeof value.url === 'string' && value.url) shared.url = value.url
        return value
      })()
      try {
        return await inflight
      } finally {
        inflight = null
      }
    }

    /**
     * The Desktop shell's Browser bridge. The shipped Browser tab reads the
     * same global to choose its Electron webview carrier; without it, that tab
     * is a sandboxed iframe which the platform's X-Frame-Options blocks.
     */
    function desktopBridge() {
      const carrier = globalThis.dshDesktop
      return carrier && carrier.protocolVersion === 1 && carrier.browser
        && typeof carrier.browser.acquire === 'function' ? carrier.browser : undefined
    }

    /** A remembered choice, or `fallback` when storage is unavailable or nothing was chosen yet. */
    function readPreference(key, fallback) {
      try {
        if (typeof localStorage === 'undefined' || localStorage === null) return fallback
        const value = localStorage.getItem(key)
        return value === null ? fallback : value
      } catch {
        return fallback
      }
    }

    function writePreference(key, value) {
      try {
        localStorage.setItem(key, value)
      } catch {
        // A storage that cannot be written only costs the preference, never the page.
      }
    }

    /**
     * Show the platform inside `host` as its own Chromium page, through the
     * same guest handshake the shipped Browser tab uses: reserve a lease the
     * Desktop main process approves, attach a webview whose bootstrap document
     * carries that lease, then navigate once the bootstrap is ready.
     * @param host - the committed container the webview is appended to.
     * @param bridge - the Desktop Browser bridge.
     * @param hooks - the page the reader was last on, the address to open, the state sink, revive and give-up callbacks.
     * @returns back, forward, reload and dispose for the mounted page.
     */
    function mountSite(host, bridge, hooks) {
      let disposed = false
      let element
      let lease
      let stopOpen
      let watchdog
      let initialNavigationTimer
      let ready = false
      let dead = false
      let cleared = false
      /** The address of the main-frame load in progress, so a failed page is retried by its own name. */
      let target = ''
      const state = { status: 'starting', url: '', canGoBack: false, canGoForward: false, loading: false, error: '' }

      const publish = (patch) => {
        if (disposed) return
        Object.assign(state, patch)
        hooks.publish({ ...state })
      }
      /** The main process only lets a guest navigate to credential-free HTTP(S) outside the DSH app origin. */
      const allowed = (value) => {
        try {
          const url = new URL(value)
          return (url.protocol === 'https:' || url.protocol === 'http:')
            && url.username === '' && url.password === ''
            && url.origin !== window.location.origin
        } catch {
          return false
        }
      }
      const fail = (message) => {
        clearTimeout(initialNavigationTimer)
        publish({ status: 'failed', loading: false, error: message })
      }
      const observe = () => {
        if (disposed || !ready || element === undefined) return
        publish({
          url: element.getURL() || target,
          canGoBack: element.canGoBack(),
          canGoForward: element.canGoForward(),
        })
      }
      const navigate = (value) => {
        if (disposed || !ready || element === undefined || !allowed(value)) return false
        target = value
        if (!cleared) {
          clearTimeout(initialNavigationTimer)
          initialNavigationTimer = setTimeout(() => fail(NAVIGATION_TIMEOUT), INITIAL_NAVIGATION_TIMEOUT_MS)
        }
        publish({ status: 'loading', loading: true, error: '' })
        // ERR_ABORTED means a newer navigation superseded this one, which is not a failure.
        element.loadURL(value).catch((error) => {
          if (disposed || (error !== undefined && error !== null && error.code === 'ERR_ABORTED')) return
          fail(error && error.message ? error.message : String(error))
        })
        return true
      }

      const controls = {
        back() {
          if (ready && !dead && element !== undefined && element.canGoBack()) element.goBack()
        },
        forward() {
          if (ready && !dead && element !== undefined && element.canGoForward()) element.goForward()
        },
        reload() {
          if (disposed) return
          if (dead || !ready) {
            hooks.revive()
            return
          }
          // A failed load is retried by the address that failed, whichever way the reader reached it.
          if (state.error !== '') navigate(target || element.getURL() || state.url)
          else element.reload()
        },
        dispose() {
          if (disposed) return
          disposed = true
          clearTimeout(watchdog)
          clearTimeout(initialNavigationTimer)
          if (stopOpen !== undefined) stopOpen()
          if (element !== undefined) element.remove()
          element = undefined
          if (lease !== undefined) void Promise.resolve(bridge.release(lease)).catch(() => {})
        },
      }

      const attach = async () => {
        // Read where the reader was before the reset below replaces the shared state.
        const resume = hooks.lastUrl()
        // A remount starts over, so a failure card the previous guest left behind goes first.
        publish({ status: 'starting', loading: false, error: '' })
        try {
          const reservation = await bridge.acquire(OWN_WORKSPACE)
          if (disposed) {
            void Promise.resolve(bridge.release(reservation.lease)).catch(() => {})
            return
          }
          lease = reservation.lease
          const webview = document.createElement('webview')
          element = webview
          webview.className = 'omp-guest'
          webview.setAttribute('partition', reservation.partition)
          webview.setAttribute('allowpopups', '')
          // The bootstrap document names the lease; the main process reads it when the guest attaches.
          webview.setAttribute('src', 'about:blank#' + reservation.lease)
          const on = (name, listener) => { webview.addEventListener(name, listener) }
          on('dom-ready', async () => {
            if (ready || disposed) return
            ready = true
            clearTimeout(watchdog)
            const address = await hooks.address(resume)
            if (disposed) return
            if (!navigate(address)) fail(REFUSED)
          })
          on('did-navigate', () => {
            if (!ready) return
            // The lease-bearing bootstrap is not a user history entry.
            if (!cleared && allowed(webview.getURL())) {
              cleared = true
              clearTimeout(initialNavigationTimer)
              try { webview.clearHistory() } catch { /* History is advisory here. */ }
            }
            observe()
          })
          on('did-navigate-in-page', (event) => { if (event.isMainFrame) observe() })
          // Before `ready` these report the bootstrap document, which is not the page.
          on('did-start-navigation', (event) => {
            if (!event.isMainFrame || !ready) return
            if (typeof event.url === 'string' && event.url !== '') target = event.url
            publish({ status: 'loading', loading: true, error: '' })
          })
          on('did-stop-loading', () => {
            if (ready && !dead && (state.error === '' || state.error === NAVIGATION_TIMEOUT) && allowed(webview.getURL())) {
              clearTimeout(initialNavigationTimer)
              publish({ status: 'live', loading: false, error: '' })
            }
          })
          on('did-fail-load', (event) => {
            if (event.isMainFrame && event.errorCode !== -3) {
              fail(event.errorDescription ? event.errorDescription + ' (' + event.errorCode + ')' : String(event.errorCode))
              // Name the page that failed, not the one shown before it.
              if (allowed(target)) publish({ url: target })
            }
          })
          for (const name of ['render-process-gone', 'destroyed']) {
            on(name, () => {
              if (disposed) return
              dead = true
              fail(CRASHED)
            })
          }
          // The main process denies every popup and hands its URL to the lease holder instead.
          stopOpen = bridge.onOpenRequested(lease, (url) => { navigate(url) })
          watchdog = setTimeout(() => {
            if (ready || disposed) return
            console.warn('[om-platform] the in-page guest did not attach; falling back to the Sidebar Browser tab')
            controls.dispose()
            hooks.unavailable('attach-timeout')
          }, ATTACH_TIMEOUT_MS)
          host.append(webview)
        } catch (error) {
          console.warn('[om-platform] in-page guest unavailable', error)
          controls.dispose()
          hooks.unavailable('lease-refused')
        }
      }
      void attach()
      return controls
    }

    /**
     * Open the platform in the on-screen Session's right-Sidebar Browser tab.
     * @returns an opener with `open`, `hasSession`, `session`, `noteSession`, `showLauncher`, and `dispose`.
     */
    function createOpener(sidebarRight, layout, panelId) {
      /** Tab ids this plugin opened, by Session: a later open reveals its own tab instead of piling up new ones. */
      const mine = new Map()
      const timers = new Set()
      let lastSession

      const later = (callback, delay) => {
        const id = setTimeout(() => {
          timers.delete(id)
          callback()
        }, delay)
        timers.add(id)
      }
      const pause = (delay) => new Promise((resolve) => { later(resolve, delay) })
      const isOpen = (sessionId, tabId) =>
        sidebarRight.openTabs.getSnapshot().some(tab => tab.sessionId === sessionId && tab.tabId === tabId)
      const remember = (sessionId, tabId) => {
        const held = mine.get(sessionId)
        if (held === undefined) mine.set(sessionId, new Set([tabId]))
        else held.add(tabId)
      }
      const noteSession = () => {
        const id = sidebarRight.mounted.getSnapshot()
        if (id !== undefined) lastSession = id
      }
      noteSession()

      function openHere(sessionId, url) {
        const mineStillOpen = [...(mine.get(sessionId) ?? [])].filter(tabId => isOpen(sessionId, tabId))
        if (mineStillOpen.length > 0) {
          if (!sidebarRight.isExpanded()) sidebarRight.toggleExpanded()
          sidebarRight.focus(mineStillOpen[0])
          return 'revealed'
        }
        mine.delete(sessionId)

        const key = tab => tab.sessionId + '\u0000' + tab.tabId
        const before = new Set(sidebarRight.openTabs.getSnapshot().map(key))
        sidebarRight.openTab(BROWSER_KIND, { params: { url } })
        const born = tab => tab.sessionId === sessionId && tab.kind === BROWSER_KIND && !before.has(key(tab))
        const active = sidebarRight.active()
        const created = active !== undefined && active.kind === BROWSER_KIND && !before.has(sessionId + '\u0000' + active.id)
          ? active.id
          : undefined
        if (created !== undefined) remember(sessionId, created)
        else {
          // The tab inventory may publish a moment after the layout commit.
          later(() => {
            const added = sidebarRight.openTabs.getSnapshot().find(born)
            if (added !== undefined) remember(sessionId, added.tabId)
          }, 150)
        }
        return 'opened'
      }

      async function waitMounted() {
        const deadline = Date.now() + MOUNT_WAIT_MS
        for (;;) {
          const id = sidebarRight.mounted.getSnapshot()
          if (id !== undefined) return id
          if (Date.now() >= deadline) return undefined
          await pause(MOUNT_POLL_MS)
        }
      }

      /**
       * @param options - `url` to load.
       * @returns 'opened', 'revealed', or 'no-session'; rejects when the Browser tab is unavailable.
       */
      async function open(options) {
        noteSession()
        let sessionId = sidebarRight.mounted.getSnapshot()
        if (sessionId === undefined) {
          // A global main panel replaces the Conversation, and with it the right Sidebar.
          if (layout.panelInfo.getSnapshot().activePanelId !== null) layout.selectPanel(null)
          sessionId = await waitMounted()
          if (sessionId === undefined) return 'no-session'
        }
        // The seat mints the Session's store in the render that shows it, so the first attempt can race it.
        const deadline = Date.now() + MOUNT_WAIT_MS
        for (;;) {
          try {
            return openHere(sessionId, options.url)
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            if (!message.includes(NO_SURFACE) || Date.now() >= deadline) throw error
            await pause(MOUNT_POLL_MS)
          }
        }
      }

      /** Bring the launcher page back, so it can explain an open that did not complete. */
      function showLauncher() {
        if (layout.panelInfo.getSnapshot().activePanelId !== panelId) layout.selectPanel(panelId)
      }

      return {
        open,
        noteSession,
        showLauncher,
        hasSession: () => lastSession !== undefined,
        dispose() {
          for (const id of timers) clearTimeout(id)
          timers.clear()
        },
      }
    }

    function RefreshIcon() {
      return h(
        'svg',
        { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('path', {
          d: 'M13 8a5 5 0 1 1-1.6-3.7M13 2.6V5.2h-2.6',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function ExternalIcon() {
      return h(
        'svg',
        { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('path', {
          d: 'M9.5 3H13v3.5M13 3 7.8 8.2M11.5 9.6V12a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5h2.4',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function ChevronIcon({ forward = false, up = false }) {
      return h(
        'svg',
        { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('path', {
          d: up ? 'M3.5 10 8 5.5 12.5 10' : forward ? 'M6 3.5 10.5 8 6 12.5' : 'M10 3.5 5.5 8l4.5 4.5',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function InfoIcon() {
      return h(
        'svg',
        { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('circle', { cx: 8, cy: 8, r: 6.1, stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M8 7.3v3.4M8 5.2h.01', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
      )
    }

    function CloseIcon() {
      return h(
        'svg',
        { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
      )
    }

    function MarkIcon({ size = 15 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('rect', { x: 1.8, y: 2.6, width: 12.4, height: 10.8, rx: 2.2, stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M4.6 6.2 6.6 8l-2 1.8', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M8.6 10h2.6', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }),
      )
    }

    function Bullets(items) {
      return h(
        'ul',
        { className: 'omp-list' },
        items.filter(Boolean).map((text, index) => h('li', { key: String(index) }, text)),
      )
    }

    /** A collapsed explanation the reader can open when they want it. */
    function Disclosure(title, items) {
      return h(
        'details',
        { className: 'omp-note' },
        h('summary', { className: 'omp-note-title' }, title),
        Bullets(items),
      )
    }

    /** An explanation that is the page's main content, so it starts open. */
    function Section(title, ...children) {
      return h(
        'section',
        { className: 'omp-note', 'aria-label': title || undefined },
        title ? h('div', { className: 'omp-note-title' }, title) : null,
        ...children,
      )
    }

    /** Status with an optional retry, where the reader is already looking. */
    function Notice(title, body, retry) {
      return h(
        'div',
        { className: 'omp-notice', role: 'status' },
        h('strong', null, title),
        body,
        retry
          ? h('button', { type: 'button', className: 'omp-link', onClick: retry.onClick }, retry.label)
          : null,
      )
    }

    /** A minimal external store: one snapshot object, replaced only when something changes. */
    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set(patch) {
          if (Object.keys(patch).every(key => Object.is(value[key], patch[key]))) return
          value = { ...value, ...patch }
          for (const listener of [...listeners]) listener()
        },
      }
    }

    const IDLE_SITE = { status: 'idle', url: '', canGoBack: false, canGoForward: false, loading: false, error: '' }
    /**
     * What the page and its site share. DSH mounts a main panel only while it
     * is selected, so a guest owned by the page would be destroyed, and the
     * site reloaded, on every visit. The site therefore lives in a root-level
     * overlay that stays mounted; the page only reports where to show it.
     */
    const siteStore = createStore({
      /** The page has been opened in this run: the site exists from then on. */
      opened: false,
      /** The page is on screen, so the site is shown where its stage is. */
      shown: false,
      /** Bumped to mount the site afresh. */
      mount: 0,
      /** The page's stage in viewport coordinates. */
      rect: null,
      /** The Desktop main process did not take the guest. */
      carrierFailed: false,
      site: IDLE_SITE,
    })
    /** Controls of the mounted site; the toolbar and the failure card reach it through here. */
    const guest = { controls: null }

    /**
     * The page: a navigation bar, a tip, and the stage the site is shown over.
     * This is not an iframe, so the platform's X-Frame-Options does not apply.
     */
    function SitePanel({ t, hub }) {
      const snap = React.useSyncExternalStore(siteStore.subscribe, siteStore.getSnapshot)
      const [stage, setStage] = useState(null)
      const [hint, setHint] = useState(() => readPreference(HINT_KEY, 'shown') !== 'hidden')
      const [bar, setBar] = useState(() => readPreference(BAR_KEY, 'shown') !== 'hidden')
      const site = snap.site

      // Report the stage's box, so the site floats exactly over it. DSH unmounts this page when another panel is selected.
      const report = useCallback(() => {
        if (stage === null) return
        const { left, top, width, height } = stage.getBoundingClientRect()
        const snapshot = siteStore.getSnapshot()
        const previous = snapshot.rect
        // Reuse the rectangle on an unchanged layout so this layout effect does not trigger another render.
        const rect = previous && previous.left === left && previous.top === top
          && previous.width === width && previous.height === height
          ? previous
          : { left, top, width, height }
        const shown = width > 0 && height > 0
        siteStore.set({ opened: shown || snapshot.opened, shown, rect })
      }, [stage])
      useLayoutEffect(() => {
        if (stage === null) return
        report()
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(report)
        if (observer !== null) observer.observe(stage)
        window.addEventListener('resize', report)
        return () => {
          if (observer !== null) observer.disconnect()
          window.removeEventListener('resize', report)
          siteStore.set({ shown: false })
        }
      }, [stage, report])
      // A column drag or another layout change can move the stage without resizing it.
      useLayoutEffect(report)

      // The tip stays away once the reader puts it away, and the bar brings it back.
      const showHint = useCallback((shown) => {
        setHint(shown)
        writePreference(HINT_KEY, shown ? 'shown' : 'hidden')
      }, [])
      const showBar = useCallback((shown) => {
        setBar(shown)
        writePreference(BAR_KEY, shown ? 'shown' : 'hidden')
      }, [])

      const address = site.url || shared.url
      const tool = (label, icon, onClick, disabled, pressed) =>
        h(
          'button',
          {
            type: 'button',
            className: 'omp-tool',
            'aria-label': label,
            title: label,
            disabled: disabled === true,
            ...pressed === undefined ? {} : { 'aria-pressed': pressed },
            onClick,
          },
          icon,
        )

      return h(
        React.Fragment,
        null,
        h('style', { 'data-om-platform': 'site' }, CSS),
        h(
          'div',
          { className: 'omp-root omp-site' },
          // The bar is the window's top strip: it keeps that strip as a drag region with or without its controls.
          h(
            'header',
            {
              className: 'omp-bar' + (bar ? '' : ' omp-bar-hidden'),
              'data-window-drag': '',
              role: 'toolbar',
              'aria-label': t('panel'),
            },
            bar
              ? h(
                  React.Fragment,
                  null,
                  h('span', { className: 'omp-bar-title' }, h('span', { className: 'omp-mark' }, h(MarkIcon)), t('panel')),
                  tool(t('back'), h(ChevronIcon), () => { if (guest.controls !== null) guest.controls.back() }, !site.canGoBack),
                  tool(t('forward'), h(ChevronIcon, { forward: true }), () => { if (guest.controls !== null) guest.controls.forward() }, !site.canGoForward),
                  tool(t('reload'), h(RefreshIcon), () => { if (guest.controls !== null) guest.controls.reload() }, site.status === 'starting' || site.status === 'idle'),
                  h('span', { className: 'omp-address', title: address }, address),
                  tool(t('hintAction'), h(InfoIcon), () => { showHint(!hint) }, false, hint),
                  tool(t('openExternal'), h(ExternalIcon), () => { window.open(address, '_blank', 'noopener,noreferrer') }),
                  tool(t('hideBar'), h(ChevronIcon, { up: true }), () => { showBar(false) }),
                )
              : h(
                  'button',
                  {
                    type: 'button',
                    className: 'omp-handle',
                    'aria-label': t('showBar'),
                    title: t('showBar'),
                    onClick: () => { showBar(true) },
                  },
                  h('span', { className: 'omp-handle-pill', 'aria-hidden': 'true' }),
                ),
          ),
          hint
            ? h(
                'div',
                { className: 'omp-hintbar' },
                h('p', null, t('siteHint')),
                tool(t('dismissHint'), h(CloseIcon), () => { showHint(false) }),
              )
            : null,
          h('div', { ref: setStage, className: 'omp-stage' }),
        ),
      )
    }

    /**
     * The site itself, kept mounted for the rest of the run once it exists: a
     * Desktop-approved webview positioned over the page's stage, hidden and
     * inert while another panel is selected, so it keeps its page and sign-in.
     */
    function SiteOverlay({ t, hub }) {
      const snap = React.useSyncExternalStore(siteStore.subscribe, siteStore.getSnapshot)
      const [bridge] = useState(() => desktopBridge())
      const [host, setHost] = useState(null)
      const site = snap.site

      useEffect(() => {
        if (host === null || bridge === undefined || !snap.opened || snap.carrierFailed) return
        const mounted = mountSite(host, bridge, {
          lastUrl: () => siteStore.getSnapshot().site.url,
          // The first load opens the configured address; a remount in this run returns to the page the reader was on.
          address: (resume) => {
            if (resume !== '') return Promise.resolve(resume)
            return Promise.race([
              hub.address,
              new Promise((resolve) => { setTimeout(() => { resolve(shared.url) }, ADDRESS_WAIT_MS) }),
            ])
          },
          publish: (next) => { siteStore.set({ site: next }) },
          revive: () => { siteStore.set({ mount: siteStore.getSnapshot().mount + 1 }) },
          unavailable: () => { siteStore.set({ carrierFailed: true }) },
        })
        guest.controls = mounted
        return () => {
          if (guest.controls === mounted) guest.controls = null
          mounted.dispose()
        }
      }, [host, bridge, snap.opened, snap.carrierFailed, snap.mount, hub])

      if (!snap.opened || bridge === undefined) return null

      const shown = snap.shown
      const rect = snap.rect
      const failed = site.status === 'failed'
      const errorLabels = {
        [CRASHED]: 'crashedDetail',
        [REFUSED]: 'addressRefused',
        [NAVIGATION_TIMEOUT]: 'navigationTimeout',
      }
      const detail = Object.hasOwn(errorLabels, site.error) ? t(errorLabels[site.error]) : site.error
      const address = site.url || shared.url
      const external = () => { window.open(address, '_blank', 'noopener,noreferrer') }
      const viewport = { ref: setHost, className: 'omp-viewport' }

      return h(
        React.Fragment,
        null,
        h('style', { 'data-om-platform': 'site' }, CSS),
        h(
          'div',
          {
            className: 'omp-overlay',
            'data-shown': shown ? '' : undefined,
            'aria-hidden': shown ? undefined : 'true',
            // Out of sight, the site is also out of the tab order and the accessibility tree.
            ...shown ? {} : { inert: '' },
            style: rect === null
              ? { left: 0, top: 0, width: 0, height: 0 }
              : { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' },
          },
          // While the page is covered, the guest leaves the tab order and the accessibility tree.
          h('div', failed ? { ...viewport, inert: '', 'aria-hidden': 'true' } : viewport),
          site.loading ? h('div', { className: 'omp-progress', 'aria-hidden': 'true' }) : null,
          site.status === 'starting'
            ? h('div', { className: 'omp-cover', 'data-transient': '', role: 'status' }, t('openingSite'))
            : null,
          failed
            ? h(
                'div',
                { className: 'omp-cover' },
                h(
                  'div',
                  { className: 'omp-fail', role: 'alert' },
                  h('h2', { className: 'omp-fail-title' }, t('loadFailedTitle')),
                  h('p', { className: 'omp-fail-body' }, t('loadFailedBody') + (detail ? ' ' + detail : '')),
                  h(
                    'div',
                    { className: 'omp-fail-actions' },
                    h(
                      'button',
                      { type: 'button', className: 'omp-btn primary', onClick: () => { if (guest.controls !== null) guest.controls.reload() } },
                      h(RefreshIcon),
                      t('tryAgain'),
                    ),
                    h('button', { type: 'button', className: 'omp-btn', onClick: external }, h(ExternalIcon), t('openExternal')),
                  ),
                ),
              )
            : null,
        ),
      )
    }

    /** Launcher page: opens the platform beside the Session, or explains why it cannot. */
    function LauncherPage({ t, hub, fallback, onRetryPage }) {
      const [desktop] = useState(() => desktopBridge() !== undefined)
      const [state, setState] = useState({ status: 'checking', info: null, error: '' })
      // A notice the previous visit left behind, such as an open that fell back to the system browser.
      const [notice, setNotice] = useState(hub.notice)
      const [busy, setBusy] = useState(false)
      const alive = useRef(true)
      const opener = hub.opener

      useEffect(() => {
        hub.notice = ''
      }, [hub])

      const run = useCallback((force) => {
        setState({ status: 'checking', info: null, error: '' })
        loadCheck(force)
          .then((info) => {
            if (!alive.current) return
            if (info && info.reachable === false) {
              setState({ status: 'offline', info, error: (info && info.message) || '' })
              return
            }
            // The Desktop webview ignores framing headers; elsewhere the tab is an iframe.
            const ready = desktop || (info && info.embeddable === true)
            setState({ status: ready ? 'ready' : 'blocked', info, error: '' })
          })
          .catch((error) => {
            if (!alive.current) return
            setState({ status: 'error', info: null, error: error && error.message ? error.message : String(error) })
          })
      }, [desktop])

      useEffect(() => {
        alive.current = true
        run(false)
        return () => {
          alive.current = false
        }
      }, [run])

      const openExternal = useCallback(() => {
        window.open(shared.url, '_blank', 'noopener,noreferrer')
      }, [])

      // In the desktop app the Browser tab always loads, so the check only adds reachability and framing facts.
      const inApp = opener !== undefined && (desktop || state.status === 'ready')
      const checking = state.status === 'checking'
      const blocked = state.status === 'blocked'
      const offline = state.status === 'offline'
      const failed = state.status === 'error'
      const hasSession = opener !== undefined && opener.hasSession()

      const start = useCallback(async () => {
        if (opener === undefined || busy) return
        setBusy(true)
        try {
          const outcome = await opener.open({ url: shared.url })
          if (outcome === 'no-session') {
            hub.notice = 'no-session'
            opener.showLauncher()
          }
        } catch (error) {
          console.warn('[om-platform] in-app open failed', error)
          hub.notice = 'open-failed'
          opener.showLauncher()
          openExternal()
        } finally {
          if (alive.current) setBusy(false)
        }
      }, [opener, busy, hub, openExternal])

      const retry = () => run(true)
      const externalButton = (primary) =>
        h(
          'button',
          { type: 'button', className: 'omp-btn' + (primary ? ' primary' : ''), onClick: openExternal },
          h(ExternalIcon),
          t('openExternal'),
        )

      const chipText = checking
        ? t('statusChecking')
        : state.status === 'ready'
          ? t(desktop ? 'statusReady' : 'statusEmbedded')
          : blocked
            ? t('statusBlocked')
            : offline
              ? t('statusOffline')
              : failed
                ? t('statusError')
                : ''
      const head = h(
        'header',
        { className: 'omp-head', 'data-window-drag': '' },
        h(
          'h1',
          { className: 'omp-title' },
          h('span', { className: 'omp-mark' }, h(MarkIcon)),
          t('panel'),
          h(
            'span',
            { className: 'omp-chip', 'data-tone': state.status === 'ready' ? 'ok' : blocked || offline || failed ? 'bad' : '', role: 'status' },
            h('span', { className: 'omp-dot' }),
            chipText,
          ),
        ),
        h('div', { className: 'omp-actions-row' }, externalButton(false)),
      )

      let content
      if (!desktop && checking) {
        content = h('div', { className: 'omp-loading', role: 'status' }, h('span', { className: 'omp-spin' }), h('span', null, t('checking')))
      } else {
        const actions = []
        if (inApp) {
          actions.push(
            h(
              'button',
              {
                type: 'button',
                className: 'omp-btn primary',
                disabled: busy || !hasSession,
                onClick: () => { void start() },
              },
              h(MarkIcon),
              busy ? t('opening') : t('openInApp'),
            ),
            externalButton(false),
          )
        } else {
          actions.push(externalButton(true))
        }

        const notices = []
        if (fallback !== '' && fallback !== 'no-bridge') {
          notices.push(Notice(
            t('carrierFailedTitle'),
            t('carrierFailedBody'),
            onRetryPage === undefined ? undefined : { label: t('retryInPage'), onClick: onRetryPage },
          ))
        }
        if (inApp && (notice === 'no-session' || !hasSession)) {
          notices.push(Notice(t('noSessionTitle'), t('noSessionBody')))
        }
        if (notice === 'open-failed') {
          notices.push(Notice(t('openFailedTitle'), t('openFailedBody')))
        }
        if (offline) {
          notices.push(Notice(t('offlineTitle'), t('offlineBody'), { label: t('tryAgain'), onClick: retry }))
        }
        if (failed) {
          notices.push(Notice(t('errorTitle'), t('errorBody'), { label: t('tryAgain'), onClick: retry }))
        }

        const blockers = (state.info && Array.isArray(state.info.blockers) ? state.info.blockers : []).filter(Boolean)
        const notes = []
        if (inApp) {
          notes.push(
            desktop
              ? Disclosure(t('howTitle'), [t('howTab')])
              : Section(t('howTitle'), Bullets([t('howTab')])),
            desktop ? Disclosure(t('limitTitle'), [t('limitCookie'), t('limitPerms')]) : null,
          )
        } else if (blocked) {
          notes.push(
            Section(
              t('whyTitle'),
              Bullets([t('whyBody')]),
              blockers.length > 0
                ? h(
                    'div',
                    null,
                    h('div', { className: 'omp-label' }, t('blockersLabel')),
                    h(
                      'ul',
                      { className: 'omp-blockers' },
                      blockers.map((entry, index) =>
                        h(
                          'li',
                          { key: String(index) },
                          h('code', null, entry.header + ': ' + entry.value),
                          entry.detail ? h('span', null, entry.detail) : null,
                        ),
                      ),
                    ),
                  )
                : null,
            ),
            h('p', { className: 'omp-plain' }, t('desktopHint')),
          )
        }

        content = h(
          'div',
          { className: 'omp-content' },
          h('p', { className: 'omp-sub' }, shared.url),
          h('section', { className: 'omp-card' }, h('div', { className: 'omp-actions-row' }, actions), notices),
          notes,
        )
      }

      return h(
        React.Fragment,
        null,
        h('style', { 'data-om-platform': 'launcher' }, CSS),
        h(
          'div',
          { className: 'omp-root omp-launch' },
          head,
          content,
        ),
      )
    }

    /**
     * The left-sidebar page. In the desktop app the site is the page; without
     * the Desktop carrier, or when the main process refuses the guest, this is
     * the launcher that opens it beside the Session instead.
     */
    function PlatformPage({ t, hub }) {
      const [bridge] = useState(() => desktopBridge())
      const snap = React.useSyncExternalStore(siteStore.subscribe, siteStore.getSnapshot)
      return bridge !== undefined && !snap.carrierFailed
        ? h(SitePanel, { t, hub })
        : h(LauncherPage, {
          t,
          hub,
          fallback: bridge === undefined ? 'no-bridge' : 'guest-refused',
          onRetryPage: () => { siteStore.set({ carrierFailed: false, mount: snap.mount + 1 }) },
        })
    }

    /** Session-header icon: opens the platform beside the current Session in one click. */
    function HeaderAction({ t, hub }) {
      const [notice, setNotice] = useState('')
      const timer = useRef(null)

      useEffect(() => () => {
        if (timer.current !== null) clearTimeout(timer.current)
      }, [])

      const onClick = useCallback(async () => {
        const external = () => {
          window.open(shared.url, '_blank', 'noopener,noreferrer')
          setNotice(t('headerFallback'))
          if (timer.current !== null) clearTimeout(timer.current)
          timer.current = setTimeout(() => { setNotice('') }, 6000)
        }
        if (hub.opener === undefined) {
          external()
          return
        }
        try {
          if ((await hub.opener.open({ url: shared.url })) === 'no-session') external()
        } catch (error) {
          console.warn('[om-platform] in-app open failed', error)
          external()
        }
      }, [hub, t])

      return h(
        React.Fragment,
        null,
        h('style', { 'data-om-platform': 'header' }, HUB_CSS),
        h(
          'div',
          { className: 'omp-hub' },
          h(
            'button',
            {
              type: 'button',
              className: 'omp-hub-btn',
              'aria-label': t('headerAction'),
              title: t('headerAction'),
              'data-om-platform-open': '',
              onClick,
            },
            h(MarkIcon, { size: 16 }),
          ),
          notice ? h('span', { className: 'omp-hub-note', role: 'status' }, notice) : null,
        ),
      )
    }

    function PlatformIcon({ size = 20 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', style: { display: 'block' } },
        h('rect', { x: 2.9, y: 4.2, width: 18.2, height: 15.6, rx: 3.2, stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', {
          d: 'M6.9 9.4 10 12.2l-3.1 2.8',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M12.6 15h4.2', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
      )
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'om-platform: dictionaries')
      const t = ctx.locale.bind(NS)
      /** Shared with the Session-header action and across page visits: opener, resolved address, pending notices. */
      const hub = { opener: undefined, notice: '', address: Promise.resolve(DEFAULT_URL) }

      // Resolve the configured address once per load, so every entry point opens the same URL.
      ctx.effect(() => {
        const controller = new AbortController()
        hub.address = loadCheck(false, controller.signal).then(() => shared.url, () => shared.url)
        return () => controller.abort()
      }, 'om-platform: resolve address')

      ctx.effect(
        () => ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS, inject: () => ({ t, hub }) }, PlatformPage)),
        'om-platform: page',
      )
      ctx.effect(
        () => ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: PANEL_ID, order: 30, locale: NS, label: () => t('panel') },
            PlatformIcon,
          )),
        'om-platform: sidebar entry',
      )
      // Only the Desktop app can host the site in-page; its overlay registers once and stays mounted.
      if (desktopBridge() !== undefined) {
        ctx.effect(
          () => ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              { name: 'shell.overlay', id: 'om-platform-site', order: 100, locale: NS, inject: () => ({ t, hub }) },
              SiteOverlay,
            )),
          'om-platform: site overlay',
        )
      }
      ctx.inject(['sidebarRight', 'layout'], (scope) => {
        const opener = createOpener(scope.sidebarRight, scope.layout, PANEL_ID)
        hub.opener = opener
        scope.effect(() => () => {
          if (hub.opener === opener) hub.opener = undefined
          opener.dispose()
        }, 'om-platform: in-app opener')
        scope.effect(() => scope.sidebarRight.mounted.subscribe(opener.noteSession), 'om-platform: on-screen session')
        // The header shortcut is worthwhile only where the Browser tab is a real Chromium page.
        if (desktopBridge() === undefined) return
        scope.effect(
          () => scope.slots.inject('conversation.session.header.utilities', () =>
            scope.slots.register(
              {
                name: 'conversation.session.header.utilities',
                id: HEADER_ID,
                order: -4,
                locale: NS,
                inject: () => ({ t, hub }),
              },
              HeaderAction,
            )),
          'om-platform: header action',
        )
      })
    }

    return { inject: ['slots', 'locale'], apply }
  },
})
