/* ============================================================================
 * ottoplex-startup — 启动动画运行时（浏览器端，零依赖）
 * ----------------------------------------------------------------------------
 * 由 Host 半侧注入到 index.html，在 React 应用挂载之前接管首屏：
 *
 *   第一幕  黑幕 + OttoPlex 标识／"OTTOPLEX"／"EMBODIED INTELLIGENCE"（字距收紧 + 扫光）
 *   过场    过曝洗白（黑 → 灰 → 暖白底板），对应参考片的硬切洗白
 *   第二幕  暖白"技术档案"底板：左上品牌块左→右擦出、右下 POWERED BY、进度条
 *   序列    需要访问许可 → 身份资料确认 → 接收访问需求 → 读取完毕 → 验证通过
 *           → 欢迎 <身份名称> 访问；每步中文大字 + 英文等宽字幕 + 底部长句日志
 *   交互    第 1、2 步等待用户确认（按钮 / Enter / 空格 / 点击），可跳过
 *   终幕    WELCOME TO / [OTTOPLEX HARNESS] / 品牌标识，青红色散故障后揭幕
 *
 * 配置来自 window.__OTTOPLEX_STARTUP__（Host 侧注入），也可用
 * window.__OTTOPLEX_STARTUP_API__.replay() 重播。
 * ========================================================================== */
(function startOttoPlexSplash() {
  'use strict'

  if (window.__OTTOPLEX_STARTUP_LOADED__) return
  window.__OTTOPLEX_STARTUP_LOADED__ = true

  var ROOT_ID = 'ottoplex-startup-root'
  var cleanup = []
  function listen(target, event, fn, capture) {
    target.addEventListener(event, fn, capture)
    cleanup.push(function () { target.removeEventListener(event, fn, capture) })
  }
  function detach() {
    while (cleanup.length) { try { cleanup.pop()() } catch (_) {} }
  }

  /* ── 默认配置（与 Host 侧 lib/index.js 的 DEFAULTS 保持一致）──────────── */
  var DEFAULTS = {
    enabled: true,
    landingPage: 'new-session',
    mode: 'session',            // always | session | daily
    theme: 'light',             // light | dark
    speed: 1,
    requireInteraction: true,   // 第 1、2 步等待用户确认
    allowSkip: true,
    sound: true,                // 界面音效（WebAudio 合成，无音频文件）
    soundVolume: 0.5,
    voice: true,                // 女声播报
    voiceLang: 'en',            // en | zh | both
    welcomeSpeech: '欢迎使用 OttoPlex Harness',
    voiceName: '',              // '' = 自动挑女声（见 FEMALE_HINTS）
    voiceRate: 0.88,            // 电影旁白档：比朗读慢，字与字之间才有重量
    voicePitch: 0.85,           // 压低音调，深沉的 AI 女声
    voiceVolume: 0.9,
    voiceCue: true,             // 念台词前的一声轻提示
    sfx: 'audio',               // audio=真素材（用户音频里抠的音效）/ synth=现场合成
    voiceSource: 'asset',       // asset=优先用真声素材 / tts=全部 TTS 合成
    voiceLead: 240,             // 提示音之后留一小段空白再开口
    identity: 'JOYCE MOORE',    // ← 设置页可改的"身份名称"
    identityId: '0087',
    accessLevel: '3',
    brand1: 'OTTOPLEX',
    brand2: 'EMBODIED GENERAL INTELLIGENCE',
    brand3a: 'HARNESS',
    brand3b: '',
    orgZh: 'OTTOPLEX',
    orgEn: 'HARNESS',
    orgSub: 'EMBODIED GENERAL INTELLIGENCE',
    welcomeBox: 'OTTOPLEX HARNESS',
    footer: 'POWERED BY OTTOPLEX',
    accent: '#111318',
    glitchA: '#d94a3a',
    glitchB: '#2f6f9f',
    glass: true,
    glassOpacity: 0.75,
    glassBlur: 22,
    glassSaturate: 160,
    glassBackdropBlur: 28
  }

  /* ── 序列脚本：中文主字 + 英文等宽字幕 + 底部日志 ───────────────────────
     `say` 是专门给语音播报用的自然语句（照着参考片里女声念状态行的节奏，
     正好卡在各自文字出现的时间点上）。 */
  /* ── 序列脚本 ──────────────────────────────────────────────────────────
     文字与真声素材一一对应（来自你给的音频）：
       line-1.mp3 = V1 需要访问许可
       line-2.mp3 = V2 身份资料确认
       line-3.mp3 = V4 接收访问需求
       line-4.mp3 = V5 开始读取权限
       line-5.mp3 = V6 读取完毕 · 核验通过
     V3 是用户名字独白，按你的要求不用。
     `say` 是素材拿不到时的 TTS 兜底文本；`audio` 是素材文件名（不含扩展名）。 */
  var STEPS = [
    {
      zh: '需要访问许可',
      en: 'ACCESS PERMISSION REQUIRED',
      say: 'Access permission required.',
      audio: 'line-1',
      log: '等待用户授权…',
      logEn: 'AWAITING OPERATOR CONSENT',
      badge: 'AUTHORIZATION',
      action: 'grant',
      btnZh: '授予访问权限',
      btnEn: 'GRANT ACCESS',
      hold: 900,
      progress: 0.34
    },
    {
      zh: '身份资料确认',
      en: 'IDENTITY VERIFICATION',
      say: 'Identity verification.',
      audio: 'line-2',
      log: '核对身份资料…',
      logEn: 'MATCHING OPERATOR RECORD',
      badge: 'IDENTITY',
      action: 'confirm',
      btnZh: '确认身份',
      btnEn: 'CONFIRM IDENTITY',
      hold: 700,
      progress: 0.5
    },
    {
      zh: '接收访问需求',
      en: 'ACCESS REQUEST RECEIVED',
      say: 'Access request received.',
      audio: 'line-3',
      log: '接收访问需求，建立会话通道…',
      logEn: 'HANDSHAKE ESTABLISHED',
      badge: 'REQUEST',
      action: 'auto',
      hold: 1200,
      progress: 0.66,
      assembleLogo: true
    },
    {
      zh: '开始读取权限',
      en: 'PERMISSION READ STARTED',
      say: 'Beginning permission read.',
      audio: 'line-4',
      log: '开始读取权限，索引工作区与会话…',
      logEn: 'READING PERMISSION SET',
      badge: 'READ',
      action: 'auto',
      hold: 1200,
      progress: 0.8,
      hex: true
    },
    {
      zh: '读取完毕 · 核验通过',
      en: 'READ COMPLETE · VERIFIED',
      say: 'Read complete. Verification passed.',
      audio: 'line-5',
      log: '读取完毕，核验通过，权限已授予',
      logEn: 'PERMISSION AUTHORIZED',
      badge: 'VERIFY',
      action: 'auto',
      hold: 1600,
      progress: 0.93,
      reticle: true
    }
  ]

  function cfg() {
    var raw = (window.__OTTOPLEX_STARTUP__ && typeof window.__OTTOPLEX_STARTUP__ === 'object')
      ? window.__OTTOPLEX_STARTUP__
      : {}
    var out = {}
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) out[k] = DEFAULTS[k]
    for (var k2 in raw) {
      if (Object.prototype.hasOwnProperty.call(raw, k2) && raw[k2] !== undefined && raw[k2] !== null) {
        out[k2] = raw[k2]
      }
    }
    out.speed = Math.min(3, Math.max(0.35, Number(out.speed) || 1))
    out.identity = String(out.identity || DEFAULTS.identity).slice(0, 48)
    /* 代号取身份名称里的字母数字；纯中文名字取不到时退回 OPERATOR */
    out.identityId = String(out.identityId || out.identity).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
    if (!out.identityId) out.identityId = 'OPERATOR'
    return out
  }

  var C = cfg()

  /* ── 桌面端标题栏同步（Windows · Windows Controls Overlay）─────────────────
     OttoPlex Harness Desktop 在 Windows 上用 titleBarOverlay 画最小化/最大化/关闭，
     底色跟随应用主题。于是启动动画播放时右上角会留一块与应用主题同色的方块：
     第一幕纯黑时是一条亮带，暖白底板阶段三个深色图标压在浅色块上，色差刺眼。
     这里把 preload 用来测色的隐藏探针改成完全透明，逼它发出
     setTitleBarOverlay({ color: rgba(0,0,0,0), symbolColor: rgba(0,0,0,0) })：
     overlay 与按钮图标一起消失，启动界面直接透上来，任何一幕都天然无缝。
     这正是桌面端欢迎窗自己的写法（titleBarOverlay.color 就是 '#00000000'）。
     探针的 var() 由最近一层声明解析，只改 <html> 上的 token 会被主题层遮蔽，
     所以主路径直改探针自身的内联样式，token 一并改当作双保险。
     揭幕 / 跳过 / 自举失败 / 9 秒兜底一律还原；浏览器与 macOS 下整段空转。
     任何一步失败都静默降级 —— 标题栏保持原样，动画绝不受影响。 */
  var chromeSync = (function () {
    var CLEAR = 'rgba(0, 0, 0, 0)'
    var VARS = ['--dsw-specific-sidebar-fill', '--dsw-alias-label-primary']
    var MAX_HOLD_MS = 60000          /* 硬上限：万一动画卡住，别把按钮永久藏住 */
    var rootEl = document.documentElement
    var state = { applied: false, probe: null, settledHits: 0 }
    var savedVars = {}
    var retryTimers = []
    var keepAlive = null
    var holdTimer = null

    function isDesktopWin() {
      try {
        var nav = (typeof window !== 'undefined' && window.navigator) ||
          (typeof navigator !== 'undefined' ? navigator : null)
        if (!nav || !/Win/.test(nav.userAgent || '')) return false
        /* 判据不只认协议字符串：桌面端还会在文档上打 data-windows-titlebar 标记，
           任一个命中即认为是 Windows 桌面端，避免协议改名后整段静默失效 */
        var loc = (typeof window !== 'undefined' && window.location) ||
          (typeof location !== 'undefined' ? location : null)
        if (loc && loc.protocol === 'dsh-app:') return true
        var de = document.documentElement
        return !!(de && de.hasAttribute && de.hasAttribute('data-windows-titlebar'))
      } catch (e) { return false }
    }

    /* preload 的探针是 span，内联 background-color 的声明值里带这个 token 名 */
    function findProbe() {
      try {
        if (!document.querySelector) return null
        var el = document.querySelector('span[style*="dsw-specific-sidebar-fill"]')
        if (el) return el
        /* 兜底：某些实现不把内联样式暴露给属性选择器 */
        if (!document.querySelectorAll) return null
        var spans = document.querySelectorAll('span')
        for (var i = 0; i < spans.length; i++) {
          var s = spans[i]
          if (!s.style || typeof s.style.getPropertyValue !== 'function') continue
          var bg = s.style.getPropertyValue('background-color')
          if (bg && bg.indexOf('--dsw-specific-sidebar-fill') !== -1) return s
        }
      } catch (e) { /* 兜底不再抛 */ }
      return null
    }

    /* preload 观察 head 的 childList 与 body 的 style；两条一起打，任一条生效即可 */
    function poke() {
      try {
        if (document.head) {
          var st = document.createElement('style')
          st.setAttribute('data-dsu-chrome-poke', '1')
          st.textContent = '/*dsu-poke*/'
          document.head.appendChild(st)
          if (st.parentNode) st.parentNode.removeChild(st)
        }
      } catch (e) { /* 兜底不再抛 */ }
      try {
        if (document.body && document.body.style) {
          document.body.style.setProperty('--dsu-chrome-poke', String(Date.now() % 1000000))
          document.body.style.removeProperty('--dsu-chrome-poke')
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    /** 探针是否已经真的透明了；拿不到计算样式就当作「未确认」，继续补打。 */
    function settled() {
      try {
        var p = state.probe
        if (!p || p.isConnected === false) return false
        if (typeof getComputedStyle !== 'function') return false
        return getComputedStyle(p).backgroundColor === CLEAR
      } catch (e) { return false }
    }

    function apply() {
      try {
        /* 探针可能被应用重挂（主题切换 / 热重载）：缓存节点一旦脱离文档就重找，
           否则会对着死节点空打，标题栏在动画中途突然回到主题色 */
        var probe = state.probe
        if (!probe || probe.isConnected === false) probe = state.probe = findProbe()
        if (probe) {
          probe.style.setProperty('background-color', CLEAR)
          probe.style.setProperty('color', CLEAR)
        }
        if (rootEl) for (var j = 0; j < VARS.length; j++) rootEl.style.setProperty(VARS[j], CLEAR)
        poke()
      } catch (e) { /* 兜底不再抛 */ }
    }

    function stopTimers() {
      for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
      retryTimers = []
      if (keepAlive) { clearInterval(keepAlive); keepAlive = null }
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null }
    }

    function hide() {
      if (!isDesktopWin()) return
      try {
        if (!state.applied) {
          state.applied = true
          state.settledHits = 0
          for (var i = 0; i < VARS.length; i++) savedVars[VARS[i]] = rootEl.style.getPropertyValue(VARS[i])
          state.probe = findProbe()
          /* 万一动画卡住不揭幕，到点强制还原，绝不把三个按钮永久藏住 */
          holdTimer = setTimeout(show, MAX_HOLD_MS)
        }
        apply()
        /* defer 注入路径下 splash.js 可能早于 preload 装探针：补打几次 */
        for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
        retryTimers = []
        var delays = [140, 520, 1400]
        for (var d = 0; d < delays.length; d++) retryTimers.push(setTimeout(apply, delays[d]))
        /* 自愈：应用挂载过程中若它自己重发（主题就绪）也拉回透明；
           已经连续两次确认透明就收手，别一直空打 IPC */
        if (!keepAlive) {
          keepAlive = setInterval(function () {
            if (!state.applied) return
            if (settled()) {
              if (++state.settledHits >= 2) { clearInterval(keepAlive); keepAlive = null }
              return
            }
            state.settledHits = 0
            apply()
          }, 600)
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    function show() {
      if (!state.applied) return
      state.applied = false
      try {
        stopTimers()
        var probe = state.probe
        if (probe) {
          probe.style.removeProperty('background-color')
          probe.style.removeProperty('color')
        }
        if (rootEl) {
          for (var k = 0; k < VARS.length; k++) {
            if (savedVars[VARS[k]]) rootEl.style.setProperty(VARS[k], savedVars[VARS[k]])
            else rootEl.style.removeProperty(VARS[k])
          }
        }
        poke()
        state.probe = null
        state.settledHits = 0
      } catch (e) { /* 兜底不再抛 */ }
    }

    /* 双保险：无论从哪条路退出（揭幕 / 跳过 / 自举失败 / 9 秒兜底），
       #ottoplex-startup-root 一被移除就还原标题栏 */
    var observerInstalled = false
    function installObserver() {
      if (!isDesktopWin() || observerInstalled) return
      observerInstalled = true
      try {
        if (typeof MutationObserver !== 'function' || !document.body) return
        var mo = new MutationObserver(function (muts) {
          for (var m = 0; m < muts.length; m++) {
            var nodes = muts[m].removedNodes
            for (var n = 0; nodes && n < nodes.length; n++) {
              if (nodes[n] && nodes[n].nodeType === 1 && nodes[n].id === ROOT_ID) { show(); return }
            }
          }
        })
        mo.observe(document.body, { childList: true })
        cleanup.push(function () { mo.disconnect() })
      } catch (e) { /* 兜底不再抛 */ }
    }
    if (document.body) installObserver()
    else if (document.addEventListener) listen(document, 'DOMContentLoaded', installObserver)

    return { hide: hide, show: show, isDesktopWin: isDesktopWin }
  })()

  /* 排查 / 冒烟测试用的把手：只读开关，不改变插件行为 */
  try { window.__OTTOPLEX_STARTUP_CHROME__ = chromeSync } catch (e) { /* noop */ }

  /* 代际号：replay 会重新挂一份脚本，旧脚本的时间线必须立刻失效 */
  var GEN = (window.__OTTOPLEX_STARTUP_GEN__ = (window.__OTTOPLEX_STARTUP_GEN__ || 0) + 1)
  function stale() { return window.__OTTOPLEX_STARTUP_GEN__ !== GEN }
  function noop() {}

  /* 停滞看门狗：任意一幕卡住（音频不 resolve / 音频设备切换 / 音频上下文被挂起）都要放行。
     每推进一幕重新上弦；等用户操作时 disarm，不把正在犹豫的人踢出去。 */
  var STALL_MS = 15000
  var stallTimer = null
  function disarmStall() {
    if (stallTimer) { clearTimeout(stallTimer); stallTimer = null }
  }
  function armStall() {
    if (finished || stale()) return
    disarmStall()
    stallTimer = setTimeout(function () {
      if (finished || stale()) return
      window.__OTTOPLEX_STARTUP_STALLED__ = true
      try { console.warn('[ottoplex-startup] 时间线停滞超过 ' + STALL_MS + 'ms，强制揭幕') } catch (e) { /* noop */ }
      finish()
    }, STALL_MS)
  }

  /** 拆掉当前实例：停时间线、清定时器、停语音、解滚动锁、摘根节点。replay 前必须先调它。 */
  function dispose() {
    if (stale()) return
    finished = true
    detach()
    chromeSync.show()
    disarmStall()
    try { restoreAppBackdrop() } catch (e) { /* noop */ }
    endStartupExposure()
    try { releaseAll() } catch (e) { /* noop */ }
    try { stopHex() } catch (e) { /* noop */ }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try { voice.stop() } catch (e) { /* noop */ }
    try {
      document.documentElement.classList.remove('dsu-lock')
      document.documentElement.style.overflow = ''
      if (document.body) document.body.style.overflow = ''
    } catch (e) { /* noop */ }
    try {
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
    } catch (e) { /* noop */ }
    /* 把"这一轮的状态"也清干净：新实例要重新置位 RUNNING，
       否则它自己的 9 秒兜底会因为 RUNNING 还是 true 而永远不生效 */
    try {
      window.__OTTOPLEX_STARTUP_RUNNING__ = false
      window.__OTTOPLEX_STARTUP_FINISHED__ = false
      window.dispatchEvent(new CustomEvent('ottoplex-startup:disposed'))
    } catch (e) { /* noop */ }
  }

  /** 重播：先拆旧实例（它整条 run() 链和定时器都还活着），再把运行时脚本重新挂一次。 */
  function injectSelf() {
    var prev = window.__OTTOPLEX_STARTUP_API__
    if (prev && typeof prev.dispose === 'function' && prev.dispose !== noop) {
      try { prev.dispose() } catch (e) { /* 旧实例拆不干净也不能挡住重播 */ }
    }
    window.__OTTOPLEX_STARTUP_LOADED__ = false
    var old = document.getElementById(ROOT_ID)
    if (old && old.parentNode) old.parentNode.removeChild(old)
    window.__OTTOPLEX_STARTUP_SKIP__ = false

    return startOttoPlexSplash()
  }

  /* Host 侧的首屏兜底脚本已经判定"这次不播"（未启用 / 本会话已播 / 今日已播）：
     这里不再建 DOM，但仍然暴露 API，方便设置页按需重播。 */
  if (window.__OTTOPLEX_STARTUP_SKIP__ === true) {
    window.__OTTOPLEX_STARTUP_API__ = {
      replay: injectSelf,
      skip: function () {},
      finish: function () {},
      dispose: noop,
      config: C
    }
    return
  }

  window.__OTTOPLEX_STARTUP_API__ = { dispose: dispose, replay: injectSelf }

  /* 最后一道保险：脚本连 run() 都没进去（404 / 语法错 / 被拦）时，9 秒后无条件放行。
     判的是「有没有开始跑」而不是类名 —— `dsu-boot` 在 run() 之前就被摘掉了，
     按类名判等于永不生效（这正是旧实现漏掉的那类卡死）。 */
  setTimeout(function () {
    try {
      if (stale() || finished || window.__OTTOPLEX_STARTUP_RUNNING__ === true) return
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
      document.documentElement.classList.remove('dsu-lock')
      if (document.body) document.body.style.overflow = ''
      window.__OTTOPLEX_STARTUP_FAILED__ = true
    } catch (e) { /* 兜底本身不许再抛 */ }
  }, 9000)

  /* ── 小工具 ───────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  var BRAND_LOGO = "data:image/png;base64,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"

  function brandMark(cls) {
    var img = document.createElement('img')
    img.src = BRAND_LOGO
    img.alt = ''
    img.setAttribute('aria-hidden', 'true')
    img.setAttribute('draggable', 'false')
    if (cls) img.className = cls
    return img
  }

  /** 逐字渐显：比逐字截断更稳（居中排版不会因为字宽变化而抖动） */
  function typeIn(host, text, stagger) {
    host.textContent = ''
    var frag = document.createDocumentFragment()
    var n = 0
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i)
      if (ch === ' ') {
        frag.appendChild(document.createTextNode('\u00a0'))
        continue
      }
      var s = el('span', 'dsu-ch', ch)
      s.style.transitionDelay = Math.round(n * stagger) + 'ms'
      frag.appendChild(s)
      n++
    }
    host.appendChild(frag)
  }

  function setIn(node, on, cls) {
    if (!node) return
    node.classList.toggle(cls || 'dsu-in', !!on)
  }

  /* ── DOM 搭建 ─────────────────────────────────────────────────────────── */
  var root = document.getElementById(ROOT_ID)
  if (!root) {
    root = el('div')
    root.id = ROOT_ID
    root.className = 'dsu-root'
    document.body.appendChild(root)
  }
  root.classList.toggle('dsu-dark', C.theme === 'dark')
  var unregisterMask = null
  beginStartupExposure()
  var backdropOn = false
  root.style.setProperty('--dsu-speed', String(C.speed))
  root.style.setProperty('--dsu-accent', C.accent)
  root.style.setProperty('--dsu-glitch-a', C.glitchA)
  root.style.setProperty('--dsu-glitch-b', C.glitchB)

  /* 液态玻璃：只让「背景层」（底板 / 黑幕）半透明 + 磨砂，
     文字、线条、品牌标识、读数这些主体素材保持实心 —— 所以稿面还在，只是透出了背后的界面。 */
  var blurredNodes = []
  /** 是否第三方浮层：约定标记 data-dsh-overlay，或 fixed 且层级低于启动界面。 */
  function isForeignOverlay(node) {
    try {
      if (node.hasAttribute && node.hasAttribute('data-dsh-overlay')) return true
      var cs = window.getComputedStyle(node)
      if (cs && cs.position === 'fixed') {
        var z = parseInt(cs.zIndex, 10)
        if (!isNaN(z) && z < 2147483000) return true
      }
    } catch (e) { /* noop */ }
    return false
  }

  /** 兜底：backdrop-filter 不可用时，直接模糊应用本体（除自己的根节点与第三方浮层）。 */
  function blurAppBackdrop(px) {
    try {
      if (!document.body || !document.body.children) return
      for (var i = 0; i < document.body.children.length; i++) {
        var node = document.body.children[i]
        if (!node || !node.style || node.id === ROOT_ID) continue
        /* 启动界面只处理应用本体：第三方浮层（品牌标识挂件、播报条等）不糊、也不改写它的 filter，
           否则 !important 自保与 inline 覆盖会互相打架，状态不可预测。 */
        if (isForeignOverlay(node)) continue
        blurredNodes.push({ node: node, filter: node.style.filter || '', transition: node.style.transition })
        node.style.transition = 'filter 420ms ease'
        node.style.filter = px > 0 ? 'blur(' + px + 'px)' : ''
      }
    } catch (e) { /* 兜底不抛 */ }
  }
  /* 启动期对外契约：
     1) body[data-ottoplex-startup-running] —— 第三方只需一条 CSS 就能自己隐身；
     2) window.dshwRegisterMask(root) —— 浮层管理器据此把启动界面算进「当前最高可见层」。
     两者都在实例创建时登记、收尾时撤销，幂等且不抛。 */
  function beginStartupExposure() {
    try {
      if (document.body) document.body.setAttribute('data-ottoplex-startup-running', '')
    } catch (e) { /* noop */ }
    try {
      if (typeof window.dshwRegisterMask === 'function' && !unregisterMask) {
        unregisterMask = window.dshwRegisterMask(root)
      }
    } catch (e) { unregisterMask = null }
  }
  function endStartupExposure() {
    try {
      if (document.body) document.body.removeAttribute('data-ottoplex-startup-running')
    } catch (e) { /* noop */ }
    try {
      if (typeof unregisterMask === 'function') unregisterMask()
    } catch (e) { /* noop */ }
    unregisterMask = null
  }

  function restoreAppBackdrop() {
    for (var i = 0; i < blurredNodes.length; i++) {
      var it = blurredNodes[i]
      try {
        it.node.style.filter = it.filter
        it.node.style.transition = it.transition
      } catch (e) { /* noop */ }
    }
    blurredNodes.length = 0
  }

  if (C.glass) {
    var gAlpha = clamp01(C.glassOpacity, 0.15, 0.95)
    var gBlur = clamp01(C.glassBlur, 0, 60)
    var gSat = clamp01(C.glassSaturate, 100, 200)
    root.classList.add('dsu-glass')
    root.style.setProperty('--dsu-glass-alpha', String(gAlpha))
    root.style.setProperty('--dsu-glass-blur', gBlur + 'px')
    root.style.setProperty('--dsu-glass-sat', gSat + '%')
    /* 这里刻意不置 transparent：DSH 0.2.1 起启动期 body 被强制白底，
       一上来透明就会在首帧露出白色，看起来就是「闪一下」。
       等底板铺满（下方 plate opacity=1 之后）再放开。 */
    /* 背景模糊：独立一层，专门糊「玻璃背后的东西」，和玻璃自身的磨砂是两个参数 */
    backdropOn = true
    var backdropBlur = clamp01(C.glassBackdropBlur, 0, 80)
    root.style.setProperty('--dsu-backdrop-blur', backdropBlur + 'px')
    /* 直接模糊应用本体：backdrop-filter 在跨层级/跨堆叠上下文时会被静默忽略
       （实测表现是「底板透明了但背后不糊」），所以背景模糊不再依赖它 ——
       给 body 里除自己以外的根节点加 filter，效果确定、可在 finish/dispose 还原。 */
    /* 上限 60：再高就只剩一片纯色，看不出「背景变糊」而像「背景没了」 */
    if (backdropBlur > 0) blurAppBackdrop(Math.min(60, backdropBlur))
  } else {
    root.classList.remove('dsu-glass')
  }

  var ui = {}
  var clockTimer = null
  var html =
    '<div class="dsu-plate"></div>' +
    '<div class="dsu-vignette"></div>' +
    '<div class="dsu-watermark"></div>' +
    '<div class="dsu-grain"></div>' +
    '<div class="dsu-black">' +
      '<div class="dsu-black-inner"></div>' +
      '<div class="dsu-sweep"></div>' +
    '</div>' +
    '<div class="dsu-wash"></div>' +
    '<header class="dsu-brand">' +
      '<div class="dsu-brand-1"></div><div class="dsu-brand-2"></div>' +
      '<div class="dsu-brand-3"><b></b><span></span></div>' +
    '</header>' +
    '<div class="dsu-stepcount">[ 00 / 06 ] INIT</div>' +
    '<div class="dsu-center">' +
      '<div class="dsu-status"><span class="dsu-status-zh"></span><i class="dsu-caret"></i></div>' +
      '<div class="dsu-sub-en"></div>' +
      '<div class="dsu-rule"></div>' +
      '<div class="dsu-logo"></div>' +
      '<div class="dsu-dots" hidden></div>' +
    '</div>' +
    '<div class="dsu-idline"></div>' +
    '<div class="dsu-reticle"></div>' +
    '<div class="dsu-hex"></div>' +
    '<div class="dsu-welcome">' +
      '<div class="dsu-w1">WELCOME TO</div>' +
      '<div class="dsu-w2"></div>' +
      '<div class="dsu-w3"></div>' +
      '<div class="dsu-w4"></div>' +
    '</div>' +
    '<div class="dsu-action">' +
      '<div class="dsu-card" hidden></div>' +
      '<button class="dsu-btn" type="button">' +
        '<span class="dsu-btn-zh"></span><span class="dsu-btn-en"></span>' +
      '</button>' +
      '<div class="dsu-hint"></div>' +
    '</div>' +
    '<div class="dsu-frame">' +
      '<i class="dsu-corner dsu-c-tl"></i><i class="dsu-corner dsu-c-tr"></i>' +
      '<i class="dsu-corner dsu-c-bl"></i><i class="dsu-corner dsu-c-br"></i>' +
      '<div class="dsu-scanline"></div>' +
    '</div>' +
    '<div class="dsu-slats"></div>' +
    '<div class="dsu-voice"><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="dsu-meta"><span class="dsu-meta-1"></span><span class="dsu-meta-2"></span></div>' +
    '<div class="dsu-skip">SKIP ▸</div>' +
    '<footer class="dsu-foot"><span></span><i></i></footer>' +
    '<div class="dsu-subtitle">' +
      '<span class="dsu-sub-zh"></span><span class="dsu-sub-en2"></span>' +
    '</div>' +
    '<div class="dsu-progress"><i></i></div>' +
    '<div class="dsu-bloom"></div>' +
    '<div class="dsu-streak"></div>' +
    '<div class="dsu-flash"></div>'

  root.innerHTML = html

  /* 背景层：只在液态玻璃开启时插入，专门做「背景模糊」——
     它自己透明、只带 backdrop-filter，所以和底板/黑幕的磨砂互不影响。 */
  if (backdropOn) {
    var backdropEl = el('div', 'dsu-backdrop')
    root.insertBefore(backdropEl, root.firstChild)
  }

  function q(sel) { return root.querySelector(sel) }
  ui.plate = q('.dsu-plate')
  ui.watermark = q('.dsu-watermark')
  ui.black = q('.dsu-black')
  ui.blackInner = q('.dsu-black-inner')
  ui.sweep = q('.dsu-sweep')
  ui.wash = q('.dsu-wash')
  ui.flash = q('.dsu-flash')
  ui.bloom = q('.dsu-bloom')
  ui.streak = q('.dsu-streak')
  ui.vignette = q('.dsu-vignette')
  ui.brand = q('.dsu-brand')
  ui.center = q('.dsu-center')
  ui.brand1 = q('.dsu-brand-1')
  ui.brand2 = q('.dsu-brand-2')
  ui.brand3b = q('.dsu-brand-3 b')
  ui.brand3s = q('.dsu-brand-3 span')
  ui.stepcount = q('.dsu-stepcount')
  ui.status = q('.dsu-status')
  ui.statusZh = q('.dsu-status-zh')
  ui.caret = q('.dsu-caret')
  ui.subEn = q('.dsu-sub-en')
  ui.rule = q('.dsu-rule')
  ui.logo = q('.dsu-logo')
  ui.dots = q('.dsu-dots')
  ui.idline = q('.dsu-idline')
  ui.reticle = q('.dsu-reticle')
  ui.hex = q('.dsu-hex')
  ui.welcome = q('.dsu-welcome')
  ui.w1 = q('.dsu-w1')
  ui.w2 = q('.dsu-w2')
  ui.w3 = q('.dsu-w3')
  ui.w4 = q('.dsu-w4')
  ui.action = q('.dsu-action')
  ui.card = q('.dsu-card')
  ui.btn = q('.dsu-btn')
  ui.btnZh = q('.dsu-btn-zh')
  ui.btnEn = q('.dsu-btn-en')
  ui.hint = q('.dsu-hint')
  ui.skip = q('.dsu-skip')
  ui.foot = q('.dsu-foot')
  ui.footText = q('.dsu-foot span')
  ui.subZh = q('.dsu-sub-zh')
  ui.subEn2 = q('.dsu-sub-en2')
  ui.progress = q('.dsu-progress')
  ui.bar = q('.dsu-progress i')
  ui.frame = q('.dsu-frame')
  ui.scanline = q('.dsu-scanline')
  ui.slats = q('.dsu-slats')
  ui.voice = q('.dsu-voice')
  ui.meta = q('.dsu-meta')
  ui.meta1 = q('.dsu-meta-1')
  ui.meta2 = q('.dsu-meta-2')

  /* 内容填充 */
  ui.brand1.textContent = C.brand1
  ui.brand2.textContent = C.brand2
  ui.brand3b.textContent = C.brand3a
  ui.brand3s.textContent = C.brand3b
  ui.footText.textContent = C.footer
  ui.w2.textContent = C.welcomeBox
  ui.w4.textContent = '欢迎 ' + C.identity + ' 访问'
  ui.idline.textContent = '· ID CONFIRMED : ' + C.identityId

  ;(function blackStage() {
    var inner = ui.blackInner
    var whale = brandMark('dsu-whale')
    inner.appendChild(whale)
    inner.appendChild(el('div', 'dsu-black-zh', C.orgZh))
    var en = el('div', 'dsu-black-en', C.orgEn)
    inner.appendChild(en)
    inner.appendChild(el('div', 'dsu-black-sub', C.orgSub))
    ui.blackEn = en
  })()

  ;(function logoStage() {
    ui.logo.appendChild(brandMark())
    ui.logo.appendChild(el('div', 'dsu-logolabel', 'O T T O P L E X'))
  })()

  ;(function welcomeLogo() {
    ui.w3.appendChild(brandMark())
    ui.w3.appendChild(el('span', 'dsu-w3label', 'O T T O P L E X  ·  H A R N E S S'))
  })()

  ;(function watermark() {
    var boxes = [
      [0.60, 0.02, 0.16, 0.96], [0.78, 0.02, 0.16, 0.96], [0.96, 0.02, 0.16, 0.96],
      [0.05, 0.02, 0.10, 0.5]
    ]
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i]
      var n = el('div', 'dsu-wm')
      n.style.left = (b[0] * 100) + '%'
      n.style.top = (b[1] * 100) + '%'
      n.style.width = (b[2] * 100) + '%'
      n.style.height = (b[3] * 100) + '%'
      ui.watermark.appendChild(n)
    }
  })()

  /* 左侧六格阶段柱 + 品牌块下方的小字数据行 + 实时时钟 */
  ;(function slatsAndMeta() {
    for (var i = 0; i < STEPS.length + 1; i++) ui.slats.appendChild(el('i', 'dsu-slat'))
    ui.meta1.textContent = 'REV 0.1.0 · WEB PROFILE'
    paintClock()
    clockTimer = setInterval(paintClock, 1000)
  })()

  ;(function reticle() {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 400 400')
    function arc(cx, cy, r, a0, a1, cls, cap) {
      var rad = function (d) { return (d - 90) * Math.PI / 180 }
      var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0))
      var x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1))
      var large = (a1 - a0) > 180 ? 1 : 0
      var p = document.createElementNS(ns, 'path')
      p.setAttribute('d', 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2))
      p.setAttribute('class', cls)
      if (cap) p.setAttribute('stroke-linecap', cap)
      return { node: p, x: x1, y: y1, x0: x0, y0: y0 }
    }
    var gA = document.createElementNS(ns, 'g')
    gA.setAttribute('class', 'dsu-ret-rot-a')
    /* 300° 弧，缺口留在正下方 6 点钟方向：底部字幕永远不会被压到，
       弧末端圆点落在 5 点钟位置，和原片一致。 */
    var a = arc(200, 200, 150, 215, 505, 'dsu-ring-a', 'round')
    gA.appendChild(a.node)
    var da = document.createElementNS(ns, 'circle')
    da.setAttribute('class', 'dsu-dot-a')
    da.setAttribute('cx', a.x.toFixed(2)); da.setAttribute('cy', a.y.toFixed(2)); da.setAttribute('r', '7')
    gA.appendChild(da)
    svg.appendChild(gA)

    var gB = document.createElementNS(ns, 'g')
    gB.setAttribute('class', 'dsu-ret-rot-b')
    var b = arc(200, 200, 104, 200, 490, 'dsu-ring-b', 'round')
    gB.appendChild(b.node)
    var db = document.createElementNS(ns, 'circle')
    db.setAttribute('class', 'dsu-dot-b')
    db.setAttribute('cx', b.x0.toFixed(2)); db.setAttribute('cy', b.y0.toFixed(2)); db.setAttribute('r', '4')
    gB.appendChild(db)
    svg.appendChild(gB)

    var gC = document.createElementNS(ns, 'g')
    var bl = arc(200, 200, 62, 118, 242, 'dsu-bracket', 'round')
    var br = arc(200, 200, 62, 298, 62, 'dsu-bracket', 'round')
    gC.appendChild(bl.node); gC.appendChild(br.node)
    svg.appendChild(gC)

    var pts = [[152, 132], [252, 268], [278, 150]]
    for (var i = 0; i < pts.length; i++) {
      var c = document.createElementNS(ns, 'circle')
      c.setAttribute('class', 'dsu-dot-o')
      c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); c.setAttribute('r', '2.8')
      svg.appendChild(c)
    }
    ui.reticle.appendChild(svg)
  })()

  /* ── 时间线引擎 ───────────────────────────────────────────────────────── */
  var timers = []
  var waiters = []
  var skipped = false
  var finished = false
  var hexTimer = null

  function ms(base) { return Math.round(base / C.speed) }

  function wait(base) {
    return new Promise(function (resolve) {
      if (skipped) return resolve()
      var done = false
      function fin() {
        if (done) return
        done = true
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
        resolve()
      }
      var t = setTimeout(fin, Math.max(0, ms(base)))
      timers.push(t)
      waiters.push(fin)
    })
  }

  function waitAction() {
    return new Promise(function (resolve) {
      if (skipped || !C.requireInteraction) return resolve()
      /* 等用户操作期间不上弦：正在犹豫的人不该被看门狗踢出去 */
      disarmStall()
      var done = false
      function fin() {
        if (done) return
        done = true
        cleanup()
        armStall()
        resolve()
      }
      function onKey(e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); fin() }
      }
      function onClick(e) { e.preventDefault(); fin() }
      function cleanup() {
        ui.btn.removeEventListener('click', onClick)
        ui.action.removeEventListener('click', onClick)
        document.removeEventListener('keydown', onKey)
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
      }
      ui.btn.addEventListener('click', onClick)
      ui.action.addEventListener('click', onClick)
      document.addEventListener('keydown', onKey)
      waiters.push(fin)
    })
  }

  function releaseAll() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i])
    timers.length = 0
    var list = waiters.slice()
    waiters.length = 0
    for (var j = 0; j < list.length; j++) { try { list[j]() } catch (err) { /* noop */ } }
  }

  function setProgress(p) {
    var pct = Math.max(0, Math.min(1, p))
    ui.bar.style.width = Math.round(pct * 100) + '%'
  }

  /** 六格阶段柱：走过的压暗、当前的拉满并点亮主题橙 */
  function setSlats(active) {
    var items = ui.slats.children
    for (var i = 0; i < items.length; i++) {
      var idx = i + 1
      items[i].classList.toggle('dsu-on', idx === active)
      items[i].classList.toggle('dsu-past', idx < active)
    }
  }

  /** 扫描线自上而下扫一遍（底板洗白后一次，验准时再一次） */
  function sweep() {
    if (!ui.scanline) return
    ui.scanline.classList.remove('dsu-go')
    void ui.scanline.offsetWidth
    ui.scanline.classList.add('dsu-go')
  }

  function paintClock() {
    var d = new Date()
    var pad = function (n) { return (n < 10 ? '0' : '') + n }
    ui.meta2.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  }

  function setSubtitle(zh, en) {
    ui.subZh.classList.remove('dsu-in')
    ui.subEn2.classList.remove('dsu-in')
    setTimeout(function () {
      ui.subZh.textContent = zh || ''
      ui.subEn2.textContent = en || ''
      ui.subZh.classList.add('dsu-in')
      if (en) ui.subEn2.classList.add('dsu-in')
    }, ms(140))
  }

  function setStepCount(i, code) {
    var totalSteps = STEPS.length + 1
    ui.stepcount.textContent = '[ ' + String(i).padStart(2, '0') + ' / ' +
      String(totalSteps).padStart(2, '0') + ' ] ' + code
  }

  function startHex() {
    var lines = 12
    function line() {
      var s = ''
      for (var i = 0; i < 26; i++) {
        s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16))
        if (i % 2 === 1) s += ' '
      }
      return s
    }
    function paint() {
      var out = []
      for (var i = 0; i < lines; i++) out.push(line())
      ui.hex.innerHTML = out.join('<br>')
    }
    paint()
    ui.hex.classList.add('dsu-in')
    audio.tickRun()
    hexTimer = setInterval(paint, 110)
  }
  function stopHex() {
    if (hexTimer) { clearInterval(hexTimer); hexTimer = null }
    ui.hex.classList.remove('dsu-in')
  }

  /* ── 声音 ──────────────────────────────────────────────────────────────
   * 两条独立的通道，都不依赖任何音频文件：
   *   audio —— 界面音效，WebAudio 现场合成（咔哒 / 双音确认 / 噪声扫频 / 和声钟）
   *   voice —— 女声播报，Web Speech API 念每一行的英文（照参考片的女声节奏：
   *            7.3-9.3s 念状态行、19.6-21.2s 念 PERMISSION AUTHORIZED）
   * 浏览器策略要求"先有用户手势"，所以第一次点击/按键会补一次解锁 + 补播。 */
  function clamp01(v, lo, hi) {
    var n = Number(v)
    return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo
  }

  var audio = (function () {
    var ctx = null
    function ac(force) {
      /* 语音素材要独立于「界面音效」开关：force=true 时无视 C.sound */
      if (!C.sound && !force) return null
      try {
        var AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return null
        if (!ctx) ctx = new AC()
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume()
        return ctx
      } catch (e) { return null }
    }
    function vol(gain) { return Math.max(0.0002, (gain == null ? 0.05 : gain) * clamp01(C.soundVolume, 0, 1) * 2) }
    function tone(freq, dur, type, gain, delay, glideTo) {
      var c = ac(); if (!c) return
      try {
        var t0 = c.currentTime + (delay || 0)
        var o = c.createOscillator(), g = c.createGain()
        o.type = type || 'sine'
        o.frequency.setValueAtTime(freq, t0)
        if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur)
        g.gain.setValueAtTime(0.0001, t0)
        g.gain.exponentialRampToValueAtTime(vol(gain), t0 + Math.min(0.02, dur * 0.3))
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
        o.connect(g); g.connect(c.destination)
        o.start(t0); o.stop(t0 + dur + 0.03)
      } catch (e) { /* 静默降级 */ }
    }
    function noise(dur, gain) {
      var c = ac(); if (!c) return
      try {
        var n = Math.floor(c.sampleRate * dur)
        var buf = c.createBuffer(1, n, c.sampleRate)
        var d = buf.getChannelData(0)
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
        var src = c.createBufferSource(); src.buffer = buf
        var f = c.createBiquadFilter(); f.type = 'bandpass'
        f.frequency.value = 1500; f.Q.value = 0.6
        var g = c.createGain(); g.gain.value = vol(gain)
        src.connect(f); f.connect(g); g.connect(c.destination)
        src.start()
      } catch (e) { /* 静默降级 */ }
    }
    /* 从 /ottoplex-startup/asset/ 拉真素材（用户音频里抠出来的"哒"）并解码缓存；
       拿不到就自动回落到下面合成的音，功能不依赖网络/素材存在与否。 */
    var buffers = {}
    var fetching = {}
    function loadAsset(name) {
      if (C.sfx === 'synth') return
      if (buffers[name] || fetching[name]) return
      fetching[name] = true
      try {
        fetch('/ottoplex-startup/asset/' + name + '.mp3')
          .then(function (r) { return r.ok ? r.arrayBuffer() : null })
          .then(function (ab) { return ab ? ac().decodeAudioData(ab) : null })
          .then(function (buf) { if (buf) buffers[name] = buf })
          .catch(function () { /* 没素材就走合成音 */ })
      } catch (e) { /* fetch 不存在也一样降级 */ }
    }
    /* 素材预加载：fetch + decodeAudioData 不需要用户手势，所以加载时就拉，
       这样第一步就能用真声，而不用等用户第一次点击。 */
    var pending = {}
    function ensureAsset(name) {
      if (buffers[name]) return Promise.resolve(true)
      if (pending[name]) return pending[name]
      if (C.voiceSource === 'tts') return Promise.resolve(false)
      pending[name] = new Promise(function (resolve) {
        try {
          fetch('/ottoplex-startup/asset/' + name + '.mp3')
            .then(function (r) { return r.ok ? r.arrayBuffer() : null })
            .then(function (ab) { if (!ab) return null; return ac(true).decodeAudioData(ab) })
            .then(function (buf) {
              if (buf) { buffers[name] = buf; resolve(true) } else { resolve(false) }
            })
            .catch(function () { resolve(false) })
        } catch (e) { resolve(false) }
      })
      return pending[name]
    }

    /** 播素材并等它播完，resolve 实际时长(ms)。拿不到素材 resolve 0。
     *  onended 是唯一正常出口，但音频上下文挂起时它永远不会来 —— 加一道超时兜底，
     *  保证这一步的 Promise 一定会有结果，不会把用户永久锁在黑幕里。 */
    function playAssetAndWait(name, gain) {
      return new Promise(function (resolve) {
        var c = ac(true)
        var buf = buffers[name]
        if (!c || !buf) { resolve(0); return }
        var done = false
        function fin(ms) {
          if (done) return
          done = true
          resolve(ms)
        }
        try {
          var src = c.createBufferSource()
          src.buffer = buf
          var g = c.createGain()
          g.gain.value = Math.min(1, (gain == null ? 0.85 : gain) * clamp01(C.voiceVolume, 0, 1) * 1.6)
          src.connect(g); g.connect(c.destination)
          src.onended = function () { fin(Math.round(buf.duration * 1000)) }
          src.start()
          setTimeout(function () { fin(Math.round(buf.duration * 1000)) }, buf.duration * 1000 + 1500)
        } catch (e) { fin(0) }
      })
    }

    function playAsset(name, gain) {
      var c = ac(); if (!c) return false
      var buf = buffers[name]
      if (!buf) { loadAsset(name); return false }
      try {
        var src = c.createBufferSource()
        src.buffer = buf
        var g = c.createGain()
        g.gain.value = Math.min(1, (gain == null ? 0.55 : gain) * clamp01(C.soundVolume, 0, 1) * 2)
        src.connect(g); g.connect(c.destination)
        src.start()
        return true
      } catch (e) { return false }
    }

    return {
      resume: function () { ac(); loadAsset('sfx-tick'); loadAsset('sfx-ticks-run') },
      preload: function () { loadAsset('sfx-tick'); loadAsset('sfx-ticks-run') },
      ensureAsset: ensureAsset,
      playAssetAndWait: playAssetAndWait,
      /* 文字渐显 / 阶段推进 / 按钮确认 —— 优先用真素材 */
      tick: function () { if (!playAsset('sfx-tick', 0.45)) tone(1760, 0.035, 'square', 0.022) },
      confirm: function () { if (!playAsset('sfx-tick', 0.85)) { tone(660, 0.09, 'triangle', 0.07); tone(990, 0.17, 'triangle', 0.055, 0.085) } },
      tickRun: function () { playAsset('sfx-ticks-run', 0.5) },
      step: function () { if (!playAsset('sfx-tick', 0.6)) { tone(880, 0.05, 'sine', 0.05); tone(1320, 0.07, 'sine', 0.028, 0.045) } },
      hover: function () { tone(2200, 0.02, 'sine', 0.018) },
      sweep: function () { noise(0.75, 0.035) },
      /* 念台词之前的两声轻提示：这一笔让 TTS 从"浏览器念字"变成"系统播报" */
      cue: function () { tone(1046.5, 0.05, 'sine', 0.028); tone(1568, 0.06, 'sine', 0.02, 0.075) },
      rise: function () { tone(220, 1.1, 'sine', 0.032, 0, 990) },
      chime: function () {
        tone(659.25, 0.9, 'sine', 0.055)
        tone(830.61, 0.9, 'sine', 0.04, 0.09)
        tone(987.77, 1.3, 'sine', 0.045, 0.18)
      }
    }
  })()

  var voice = (function () {
    var supported = typeof window !== 'undefined' && !!window.speechSynthesis &&
      typeof window.SpeechSynthesisUtterance === 'function'
    var voices = []
    var picked = { en: null, zh: null }
    var meter = null
    var saidOnce = false
    var pending = { en: '', zh: '' }

    /* 想让它听起来像"AI 播报"，音色本身比什么都重要。
       同一台机器上，"Microsoft Zira Desktop" 是上世纪拼接合成，念长句塑料味很重；
       Edge 的 "... Online (Natural)"、Chrome 的 "Google ..."、macOS 的 Siri 才是神经网络音色。
       所以这里按分数挑，而不是挨个名字第一个命中。 */
    var NATURAL_HINTS = ['natural', 'neural', 'online', 'premium', 'enhanced', 'siri', 'google']
    var FEMALE_HINTS = [
      'aria', 'jenny', 'michelle', 'emma', 'ava', 'libby', 'sonia', 'maisie',
      'zira', 'samantha', 'karen', 'moira', 'tessa', 'victoria', 'serena', 'allison',
      'susan', 'fiona', 'hazel', 'female', 'woman',
      'xiaoxiao', 'xiaoyi', 'xiaomo', 'huihui', 'yaoyao', '晓晓', '晓伊', '女声'
    ]
    var MALE_HINTS = ['david', 'mark', 'guy', 'ryan', 'george', 'daniel', 'alex', 'fred',
      'male', 'yunxi', 'yunjian', 'kangkang']

    /** 给一个音色打分：神经网络 > 女声 > 语种吻合 > 本地 */
    function score(v, want) {
      var name = String(v.name || '').toLowerCase()
      var lang = String(v.lang || '').toLowerCase()
      var sc = 0
      for (var i = 0; i < NATURAL_HINTS.length; i++) {
        if (name.indexOf(NATURAL_HINTS[i]) !== -1) { sc += 60; break }
      }
      for (var j = 0; j < FEMALE_HINTS.length; j++) {
        if (name.indexOf(FEMALE_HINTS[j]) !== -1) { sc += 40; break }
      }
      for (var k = 0; k < MALE_HINTS.length; k++) {
        if (name.indexOf(MALE_HINTS[k]) !== -1) { sc -= 45; break }
      }
      if (lang.indexOf(want) === 0) sc += 25
      if (v.localService) sc += 4          /* 本地音色起播快，不会先卡半秒 */
      if (v.default) sc += 3
      return sc
    }

    /** 挑某语种最合适的一个音色（want 传 'en' / 'zh' 这样的两字母前缀） */
    function bestFor(want) {
      if (!voices.length) return null
      if (C.voiceName) {
        for (var i = 0; i < voices.length; i++) {
          var v = voices[i]
          if (v.name === C.voiceName && String(v.lang || '').toLowerCase().indexOf(want) === 0) return v
        }
      }
      var pool = []
      for (var j = 0; j < voices.length; j++) {
        if (String(voices[j].lang || '').toLowerCase().indexOf(want) === 0) pool.push(voices[j])
      }
      if (!pool.length) pool = voices.slice()
      var best = null
      var bs = -1e9
      for (var n = 0; n < pool.length; n++) {
        var sc = score(pool[n], want)
        if (sc > bs) { bs = sc; best = pool[n] }
      }
      return best
    }

    function setMeter(on) { if (meter) meter.classList.toggle('dsu-on', !!on) }

    function load() {
      if (!supported) return
      try { voices = window.speechSynthesis.getVoices() || [] } catch (e) { voices = [] }
      picked.en = bestFor('en')
      picked.zh = bestFor('zh')
    }

    /** 全大写名字有些引擎会一个字母一个字母念，转成 Title Case 更像在叫名字 */
    function spokenName(name) {
      return String(name || '').replace(/\S+/g, function (w) {
        return (/^[A-Z0-9.\-]+$/.test(w) && w.length > 1) ? w.charAt(0) + w.slice(1).toLowerCase() : w
      })
    }

    function utter(text, lang) {
      try {
        var u = new window.SpeechSynthesisUtterance(text)
        var v = lang.indexOf('zh') === 0 ? picked.zh : picked.en
        if (v) { u.voice = v; u.lang = v.lang || lang } else u.lang = lang
        /* 神经网络音色在 .95 / 1.02 这个档位最像"系统在播报"：
           再快就赶，再慢就假；音调略抬一点显得干净利落 */
        u.rate = clamp01(C.voiceRate, 0.5, 2)
        u.pitch = clamp01(C.voicePitch, 0, 2)
        u.volume = clamp01(C.voiceVolume, 0, 1)
        u.onstart = function () { setMeter(true) }
        u.onend = function () { setMeter(false) }
        u.onerror = function () { setMeter(false) }
        window.speechSynthesis.speak(u)
        return true
      } catch (e) { return false }
    }

    /** 一句话的时长估算（个别引擎不触发 onend 时兜底；中文按字、英文按字符） */
    function estimateMs(items) {
      var chars = 0
      var rate = clamp01(C.voiceRate, 0.5, 2) || 1
      for (var i = 0; i < items.length; i++) {
        var t = String(items[i].t || '')
        chars += /[\u4e00-\u9fa5]/.test(t) ? t.length * 1.7 : t.length
      }
      return Math.round((chars / 13) * 1000 / rate) + 460
    }

    function buildUtter(text, lang) {
      var u = new window.SpeechSynthesisUtterance(text)
      var v = lang.indexOf('zh') === 0 ? picked.zh : picked.en
      if (v) { u.voice = v; u.lang = v.lang || lang } else u.lang = lang
      u.rate = clamp01(C.voiceRate, 0.5, 2)
      u.pitch = clamp01(C.voicePitch, 0, 2)
      u.volume = clamp01(C.voiceVolume, 0, 1)
      return u
    }

    return {
      supported: supported,
      load: load,
      attach: function (node) { meter = node },

      /**
       * 念一行，返回"这一行实际花了多久(ms)"的 Promise。
       *
       * 三个关键决定：
       *  - **不 cancel 上一句**。原来每步都 cancel，用户点快一点、或者
       *    hold 短于台词长度，语音就被硬生生掐断 —— 那正是要避免的。
       *    speechSynthesis 本身是队列，不 cancel 就是顺序播报。
       *  - 提示音响过之后留 `voiceLead` 的空白再开口，这是旁白的呼吸感。
       *  - 等 `onend` 才 resolve，动画据此决定这一步停多久；个别引擎不触发
       *    onend 时按估算兜底，绝不把动画卡死。
       */
      line: function (en, zh, asset) {
        /* 有真声素材就优先用素材（音色就是你给的那个）；拿不到再回落 TTS */
        if (asset && C.voice && C.voiceSource !== 'tts' && !finished) {
          return audio.ensureAsset(asset).then(function (ok) {
            if (!ok || finished) return 0
            if (C.voiceCue !== false) audio.cue()
            return audio.playAssetAndWait(asset, 0.85).then(function (ms) {
              if (ms > 0) setMeter(true)
              return ms
            })
          }).then(function (ms) {
            if (ms > 0) { saidOnce = true; return ms }
            return ttsLine(en, zh)
          })
        }
        return ttsLine(en, zh)
      },

      /** TTS 路径：素材缺失 / voiceSource=tts / 终幕那条动态名字 */
      tts: function (en, zh, language) { return ttsLine(en, zh, language) },

      /** 不等待的版本：设置页试听 / 任何"念完就行"的场合 */
      say: function (en, zh) { return this.line(en, zh) },

      /** 浏览器要求"先有用户手势"才放声：第一次点击/按键解锁 + 补播当前行 */
      unlock: function () {
        try { if (supported) window.speechSynthesis.resume() } catch (e) {}
        audio.resume()
        /* 预热：先无声念一个空格，把引擎唤醒，避免第一句被吃掉开头半个字 */
        if (supported && !saidOnce) {
          try {
            var w = new window.SpeechSynthesisUtterance(' ')
            w.volume = 0
            var v = picked.en || picked.zh
            if (v) { w.voice = v; w.lang = v.lang }
            window.speechSynthesis.speak(w)
          } catch (e) { /* noop */ }
        }
        if (!saidOnce && C.voice && (pending.en || pending.zh)) this.say(pending.en, pending.zh)
      },
      speakName: spokenName,
      current: function () {
        var a = picked.en ? picked.en.name : ''
        var b = picked.zh ? picked.zh.name : ''
        return a === b ? a : (a + (b ? '  /  ' + b : ''))
      },
      listVoices: function () { return voices.slice() },
      /** 只有这里才真的掐断语音（跳过 / 揭幕） */
      stop: function () { try { if (supported) window.speechSynthesis.cancel() } catch (e) {} setMeter(false) }
    }

    /** TTS 合成并等它念完，resolve 实际时长(ms)；拿不到引擎时 resolve 0。 */
    function ttsLine(en, zh, language) {
      return new Promise(function (resolve) {
        if (!supported || !C.voice || finished) { resolve(0); return }
        pending = { en: en || '', zh: zh || '' }
        var items = []
        var mode = C.voiceLang
        if (language) { if (en) items.push({ t: en, l: language }) }
        else if (mode === 'zh') { if (zh) items.push({ t: zh, l: 'zh-CN' }) }
        else if (mode === 'both') {
          if (zh) items.push({ t: zh, l: 'zh-CN' })
          if (en) items.push({ t: en, l: 'en-US' })
        } else if (en) { items.push({ t: en, l: 'en-US' }) }
        if (!items.length) { resolve(0); return }

        saidOnce = true
        if (C.voiceCue !== false) audio.cue()

        var startedAt = Date.now()
        var est = estimateMs(items)
        var lead = clamp01(C.voiceLead, 0, 1200)
        var settled = false
        var watchdog = null

        function settle() {
          if (settled) return
          settled = true
          if (watchdog) clearTimeout(watchdog)
          setMeter(false)
          resolve(Math.max(0, Date.now() - startedAt))
        }

        setTimeout(function () {
          if (finished) { settle(); return }
          var last = items.length - 1
          for (var i = 0; i <= last; i++) {
            var u = buildUtter(items[i].t, items[i].l)
            if (i === last) {
              u.onstart = function () { setMeter(true) }
              u.onend = settle
              u.onerror = settle
            }
            try { window.speechSynthesis.speak(u) } catch (e) { if (i === last) settle() }
          }
          watchdog = setTimeout(settle, est + 900)
        }, lead)
      })
    }
  })()

  /* 语音/音效接线：声卡要等用户手势才能出声，这里挂一次性解锁 */
  voice.attach(q('.dsu-voice'))
  ;(function preloadVoices() {
    if (C.voiceSource === 'tts') return
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].audio) audio.ensureAsset(STEPS[i].audio)
  })()
  ;(function wireSound() {
    voice.load()
    if (voice.supported && typeof window.speechSynthesis.addEventListener === 'function') {
      try { listen(window.speechSynthesis, 'voiceschanged', function () { voice.load() }) } catch (e) {}
    }
    var unlocked = false
    function unlock() {
      if (unlocked) return
      unlocked = true
      voice.unlock()
      document.removeEventListener('pointerdown', unlock, true)
      document.removeEventListener('keydown', unlock, true)
      document.removeEventListener('touchstart', unlock, true)
    }
    listen(document, 'pointerdown', unlock, true)
    listen(document, 'keydown', unlock, true)
    listen(document, 'touchstart', unlock, true)
  })()

  /* ── 时间线 ───────────────────────────────────────────────────────────── */
  function run() {
    /* 标记「时间线真的跑起来了」：9 秒兜底只放行"压根没跑"的情况，不误杀正常播放 */
    window.__OTTOPLEX_STARTUP_RUNNING__ = true
    /* 动画一启动就通知宿主打开目标页面：页在动画后面加载，揭幕时已经就绪。 */
    try {
      window.dispatchEvent(new CustomEvent('ottoplex-startup:start', {
        detail: { landingPage: C.landingPage, preview: C.mode === 'preview', run: GEN }
      }))
    } catch (e) { /* noop */ }
    armStall()
    /* 第一幕就是纯黑：先把桌面端标题栏整层透明化，按钮与色块一并消失 */
    chromeSync.hide()
    return Promise.resolve()
      /* 第一幕：黑幕 --> OttoPlex 标识 */
      .then(function () { return wait(820) })
      .then(function () {
        ui.blackInner.classList.add('dsu-in')
        audio.rise()
        return wait(240)
      })
      .then(function () {
        ui.blackEn.classList.add('dsu-tighten')
        return wait(880)
      })
      .then(function () {
        ui.sweep.classList.add('dsu-go')
        return wait(760)
      })
      /* 过场：过曝洗白 */
      .then(function () {
        ui.blackInner.classList.add('dsu-out')
        audio.sweep()
        ui.wash.style.transition = 'opacity ' + ms(220) + 'ms linear'
        ui.wash.style.opacity = '1'
        return wait(260)
      })
      .then(function () {
        ui.plate.style.transition = 'opacity ' + ms(900) + 'ms ease'
        ui.plate.style.opacity = '1'
        /* 底板铺满之后才让根节点透出去；多留 60ms，避免收尾帧仍露出 body 白底。 */
        if (C.glass) {
          setTimeout(function () {
            try { root.style.background = 'transparent' } catch (e) { /* noop */ }
          }, ms(900) + 60)
        }
        ui.watermark.style.transition = 'opacity ' + ms(1100) + 'ms ease'
        ui.watermark.style.opacity = '1'
        ui.wash.style.transition = 'opacity ' + ms(720) + 'ms cubic-bezier(.2,.9,.2,1)'
        ui.wash.style.opacity = '0'
        ui.black.style.transition = 'opacity ' + ms(720) + 'ms ease'
        ui.black.style.opacity = '0'
        return wait(760)
      })
      /* 第二幕：品牌块 / 页脚 / 进度条 */
      .then(function () {
        ui.brand.classList.add('dsu-in')
        ui.foot.classList.add('dsu-in')
        ui.stepcount.classList.add('dsu-in')
        ui.idline.classList.add('dsu-in')
        ui.frame.classList.add('dsu-in')
        ui.slats.classList.add('dsu-in')
        ui.meta.classList.add('dsu-in')
        ui.vignette.classList.add('dsu-in')
        ui.voice.classList.add('dsu-in')
        setProgress(0.12)
        setStepCount(0, 'BOOT')
        setSlats(0)
        setSubtitle('系统自检中…', 'SYSTEM SELF-CHECK')
        if (C.allowSkip) ui.skip.classList.add('dsu-in')
        return wait(700)
      })
      .then(function () { ui.black.style.display = 'none'; sweep() })
      /* 六个阶段 */
      .then(function () { return stepLoop() })
      /* 终幕 */
      .then(function () { return finale() })
      .catch(function (err) {
        try { console.warn('[ottoplex-startup] 动画异常，直接揭幕：', err) } catch (e2) {}
        return finish()
      })
  }

  function stepLoop() {
    var chain = Promise.resolve()
    STEPS.forEach(function (step, i) {
      chain = chain.then(function () {
        if (finished || stale()) return
        armStall()
        var n = i + 1
        /* 身份读数讲的是「身份已确认」，只属于前两幕。第 3 幕起是「接收访问需求」，
           这句信息已经过期，跟着身份核验一起退场，不再一路挂到终幕。 */
        if (i >= 2) ui.idline.classList.remove('dsu-in')
        setStepCount(n, step.badge)
        setSlats(n)
        setProgress(step.progress)
        setSubtitle(step.log, step.logEn)
        audio.step()
        /* 语音在这里起头，但**不阻塞**下面的文字渐显 —— 两者同时发生 */
        var spoke = voice.line(step.say, step.zh, step.audio)

        ui.status.classList.toggle('dsu-zhline', true)
        /* 先摘掉 dsu-in 并强制一次样式计算，新的逐字 span 才会重新走渐显动画 */
        ui.status.classList.remove('dsu-in')
        ui.subEn.classList.remove('dsu-in')
        void ui.status.offsetWidth
        typeIn(ui.statusZh, step.zh, 46)
        typeIn(ui.subEn, step.en, 13)
        ui.caret.classList.toggle('dsu-on', !!step.action && step.action !== 'auto')
        requestAnimationFrame(function () {
          if (finished) return
          ui.status.classList.add('dsu-in')
          ui.subEn.classList.add('dsu-in')
        })
        ui.rule.classList.add('dsu-in')

        if (step.assembleLogo) assembleLogo()
        if (step.reticle) {
          /* 照原片：准星出现时中央只留状态字，品牌标识和虚线收掉，别挤成一团 */
          ui.logo.classList.remove('dsu-in')
          ui.dots.hidden = true
          ui.reticle.classList.add('dsu-in')
          sweep()
        }
        if (step.hex) startHex()

        /* 这一步停多久 = max(视觉基准, 实际播报时长 + 收尾留白) —— 台词长就多停，
           台词短也不会干等。用户点得快时同样等这一句念完，不掐断。 */
        function holdFor(spoken) {
          var target = Math.max(ms(step.hold), (spoken || 0) + ms(240))
          return wait(Math.max(0, target - (spoken || 0)))
        }

        if (step.action === 'grant' || step.action === 'confirm') {
          showAction(step)
          return wait(520).then(function () { return waitAction() }).then(function () {
            hideAction()
            audio.confirm()
            ui.caret.classList.remove('dsu-on')
            return spoke
          }).then(function () { return wait(ms(320)) })
        }
        if (step.hex) {
          return spoke.then(holdFor).then(function () { stopHex() })
        }
        return spoke.then(holdFor)
      })
    })
    return chain
  }

  function assembleLogo() {
    ui.logo.classList.add('dsu-in')
    ui.dots.hidden = false
    var path = ui.logo.querySelector('path')
    if (path && typeof path.getTotalLength === 'function') {
      try {
        var len = path.getTotalLength()
        path.style.fill = 'none'
        path.style.stroke = 'currentColor'
        path.style.strokeWidth = '1.1'
        path.style.strokeDasharray = len
        path.style.strokeDashoffset = len
        /* 参考片的"一笔画成"：先勾线，再落墨成面 */
        path.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: ms(1400), easing: 'cubic-bezier(.55,.06,.24,1)', fill: 'forwards' }
        )
        setTimeout(function () {
          path.style.transition = 'fill ' + ms(420) + 'ms ease, stroke-width ' + ms(420) + 'ms ease'
          path.style.fill = ''
          path.style.strokeWidth = '0'
        }, ms(1450))
      } catch (err) { /* Web Animations 不可用时直接落墨 */ }
    }
    return wait(300)
  }

  function showAction(step) {
    ui.btnZh.textContent = step.btnZh
    ui.btnEn.textContent = step.btnEn
    ui.card.hidden = step.action !== 'confirm'
    if (step.action === 'confirm') {
      ui.card.innerHTML = ''
      /* 纯中文标签 + 数字/名称，去掉英文双写与主机行，别堆信息 */
      var rows = [
        ['身份名称', C.identity, true],
        ['身份编号', C.identityId, false],
        ['权限等级', C.accessLevel, false]
      ]
      rows.forEach(function (r) {
        var row = el('div', 'dsu-card-row')
        row.appendChild(el('span', null, r[0]))
        row.appendChild(el('b', r[2] ? 'dsu-zhname' : null, r[1]))
        ui.card.appendChild(row)
      })
    }
    ui.hint.innerHTML = '按 <kbd>Enter</kbd> / <kbd>Space</kbd>，或点击按钮继续'
    ui.action.classList.add('dsu-in')
    ui.btn.classList.add('dsu-pulse')
  }

  function hideAction() {
    ui.action.classList.remove('dsu-in')
    ui.btn.classList.remove('dsu-pulse')
  }

  function finale() {
    if (finished || stale()) return Promise.resolve()
    armStall()
    setStepCount(6, 'WELCOME')
    setSlats(6)
    setProgress(1)
    /* 底部日志和终幕里的「欢迎 xxx 访问」区分开，避免同一句出现两遍 */
    setSubtitle('身份验证完成，会话已建立', 'IDENTITY VERIFIED · SESSION ESTABLISHED')
    audio.chime()
    /* 终幕按设置中的文字合成语音，等待播报完成后揭幕。 */
    var welcome = null

    ui.status.classList.remove('dsu-in')
    ui.subEn.classList.remove('dsu-in')
    ui.rule.classList.remove('dsu-in')
    ui.reticle.classList.remove('dsu-in')
    stopHex()
    /* 中央区（状态行/分隔线/品牌标识/虚线）整体退场：不清掉会和 WELCOME 版式叠字 */
    ui.center.classList.add('dsu-off')
    ui.dots.hidden = true

    return wait(360)
      .then(function () {
        ui.welcome.classList.add('dsu-in')
        ui.idline.classList.remove('dsu-in')
        /* 欢迎文案亮起的同一刻开口 —— 早于画面会让人以为「话没说完画面就跳了」 */
        var text = String(C.welcomeSpeech || '').trim()
        welcome = text ? voice.tts(text, null, /[\u3400-\u9fff]/.test(text) ? 'zh-CN' : 'en-US') : Promise.resolve(0)
        return wait(420)
      })
      .then(function () {
        /* 结尾色散故障：分片位移 + 0.5px 模糊 + 混合模式，读起来像镜头色散 */
        var targets = [ui.w1, ui.w2, ui.w4]
        targets.forEach(function (t) {
          t.classList.add('dsu-glitch')
          t.setAttribute('data-text', t.textContent)
        })
        ui.w2.classList.add('dsu-glitch-box')   /* 黑底白字那块换加色混合 */
        void ui.welcome.offsetWidth
        targets.forEach(function (t) { t.classList.add('dsu-on') })
        return wait(640)
      })
      /* 光晕从中心炸开 + 变形光条横扫 + 文字青色 halation */
      .then(function () {
        root.classList.add('dsu-peak')
        ui.bloom.classList.add('dsu-go')
        ui.streak.classList.add('dsu-go')
        return wait(430)
      })
      /* 光晕最亮那一下补一记极短高光（是"眨一下"，不是长时间糊白） */
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(70) + 'ms linear'
        ui.flash.style.opacity = '0.72'
        return wait(90)
      })
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(340) + 'ms cubic-bezier(0.4, 0, 0.2, 1)'
        ui.flash.style.opacity = '0'
        return wait(320)
      })
      /* 欢迎语没播完就不揭幕（素材缺失时这个 Promise 立刻 resolve，不影响节奏） */
      .then(function () { return welcome })
      /* 揭幕：整个机位后撤 + 轻微失焦，比单纯淡出更有镜头感 */
      .then(function () {
        root.classList.add('dsu-handoff')
        return wait(780)
      })
      .then(function () { return finish() })
  }

  function finish() {
    if (finished) return
    finished = true
    detach()
    window.__OTTOPLEX_STARTUP_RUNNING__ = false
    window.__OTTOPLEX_STARTUP_FINISHED__ = true
    disarmStall()
    /* 揭幕即还原桌面端标题栏（root 被移除时 MutationObserver 还会再兜一次） */
    chromeSync.show()
    try { restoreAppBackdrop() } catch (e) { /* noop */ }
    endStartupExposure()
    releaseAll()
    stopHex()
    voice.stop()
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try {
      if (C.mode === 'session') window.sessionStorage.setItem('ottoplex-startup:shown', '1')
      if (C.mode === 'daily') {
        window.localStorage.setItem('ottoplex-startup:day', new Date().toISOString().slice(0, 10))
      }
    } catch (err) { /* 隐私模式下不可写，忽略 */ }
    /* 解锁：Host 注入的关键样式用 html.dsu-lock 锁滚动，这里必须一并摘掉，
       否则揭幕后主界面会永远滚不动。 */
    document.documentElement.classList.remove('dsu-lock')
    document.documentElement.style.overflow = ''
    if (document.body) document.body.style.overflow = ''
    root.classList.remove('dsu-boot')
    root.classList.add('dsu-gone')
    setTimeout(function () {
      if (stale()) return
      if (root && root.parentNode) root.parentNode.removeChild(root)
      var detail = { landingPage: C.landingPage, preview: C.mode === 'preview', run: GEN }
      window.__OTTOPLEX_STARTUP_LAST_DONE__ = detail
      try { window.dispatchEvent(new CustomEvent('ottoplex-startup:done', { detail: detail })) } catch (err) { /* noop */ }
    }, ms(900))
  }

  function requestSkip() {
    if (skipped || finished) return
    skipped = true
    releaseAll()
    finish()
  }

  if (C.allowSkip && ui.skip) {
    ui.skip.hidden = false
    ui.skip.addEventListener('click', function (e) { e.stopPropagation(); requestSkip() })
    listen(document, 'keydown', function (e) {
      if (e.key === 'Escape') requestSkip()
    })
  } else if (ui.skip) {
    ui.skip.hidden = true
  }

  /* 对外 API：settings 面板里的"立即预览"按钮和重播都走它 */
  window.__OTTOPLEX_STARTUP_API__ = {
    /* 设置页试听与冒烟测试用：直接念一行 */
    speak: function (en, zh) { voice.say(en, zh) },
    speakName: function (n) { return voice.speakName(n) },
    get voice() { return voice.current() },
    replay: injectSelf,
    skip: requestSkip,
    finish: finish,
    dispose: dispose,
    config: C
  }

  /* 锁滚动，动画期间不露出下面的应用 */
  document.documentElement.classList.add('dsu-lock')
  document.documentElement.style.overflow = 'hidden'
  if (document.body) document.body.style.overflow = 'hidden'
  setProgress(0.05)
  root.classList.remove('dsu-boot')

  if (document.readyState === 'loading') {
    listen(document, 'DOMContentLoaded', function () { run() })
  } else {
    run()
  }
})()
