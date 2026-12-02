"""Offline functional regression. Run: python3 plugin/test/preview_browser.py

Requires Python Playwright and Chromium (defaults to the local Chrome channel).
Set CHROMIUM_BINARY to use another executable. The real React/ReactDOM runtime
comes from Playwright's installed trace viewer; alternatively set REACT_JS and
REACT_DOM_JS to a matching pair of local React 17/18 UMD builds.
"""
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

import playwright
from playwright.sync_api import sync_playwright

PACKAGE = Path(__file__).resolve().parents[1]
URL = 'http://startup-preview.test/'
ROOT = '#ottoplex-startup-root'
CONFIG = dict(enabled=False, landingPage='new-session', mode='session', speed=3, requireInteraction=True,
              allowSkip=True, voice=False, sound=False, sfx='synth', voiceSource='tts',
              identity='SAVED OPERATOR', brand1='OTTOPLEX', accent='#111318',
              glitchA='#d94a3a', glitchB='#2f6f9f')

# Only the loader/slot boundary is a fixture. The button, component and event
# handlers are the ones registered by the unmodified, delivered client bundle.
MOUNT = """() => {
  window.__OTTOPLEX_STARTUP_BOOT__ = 'index';
  window.closeCalls = [];
  window.steps = [];
  window.done = 0;
  window.doneDetails = [];
  window.landingCalls = [];
  window.sidebarToggles = 0;
  window.browserCalls = [];
  window.browserTabs = [];
  window.mountSidebar = () => {
    const frame = document.createElement('div');
    frame.id = 'shell-frame';
    frame.setAttribute('data-rightbar-collapsed', '');
    frame.style.gridTemplateColumns = '240px 1fr 0px';
    frame.innerHTML = '<aside><div data-slot="sidebar"></div></aside>';
    document.body.append(frame);
  };
  mountSidebar();
  const disposers = [];
  window.disposePlugin = () => disposers.splice(0).reverse().forEach(fn => fn());
  window.addEventListener('ottoplex-startup:done', e => { ++window.done; doneDetails.push(e.detail); });
  const slots = new Map(), listeners = new Set();
  let slotVersion = 0;
  const catalog = {
    main: ['library', 'media-desk', 'main-only'].map(key => ({options: {key}})),
    'sidebar.panellist': [
      {id:'library', order:20, label:'Library'}, {id:'orphan', order:0, label:'Sidebar only'},
      {id:'media-desk', order:4, label:() => 'Media'}, {id:'media-desk', order:99, label:'Duplicate'},
    ].map(options => ({options})),
  };
  window.setMain = keys => {
    catalog.main = keys.map(key => ({options: {key}}));
    ++slotVersion;
    for (const listener of listeners) if (listener.key === 'main') listener.cb();
  };
  const ctx = {
    get: key => ctx[key],
    layout: {
      selectPanel: id => landingCalls.push(['selectPanel', id]),
      toggleSidebar() {
        ++sidebarToggles;
        const frame = document.querySelector('#shell-frame');
        // Deliver another mutation before the simulated layout commit.
        if (sidebarToggles === 1) frame.append(document.createComment('pending render'));
        requestAnimationFrame(() => frame.toggleAttribute('data-sidebar-collapsed'));
      },
    },
    uiWorkspace: {startSession: () => landingCalls.push(['startSession'])},
    sidebarRight: {
      mounted: {getSnapshot: () => 'session-1'},
      tabsIn: () => window.browserTabs.slice(),
      openTab: (kind, options) => {
        browserCalls.push(['openTab', kind, options?.params?.url ?? null]);
        browserTabs.push({id: 'tab-' + (browserTabs.length + 1), kind});
      },
      focus: id => browserCalls.push(['focus', id]),
      active: () => browserTabs[0],
      isExpanded: () => true,
      toggleExpanded() {},
      commandTarget: () => ({paneId: 'pane-1'}),
      toggleFullscreen: () => {
        browserCalls.push(['fullscreen']);
        document.querySelector('#shell-frame').setAttribute('data-rightbar-fullscreen', '');
      },
    },
    slots: {
      inject: (_name, register) => register(), register: (spec, fn) => slots.set(spec.id || spec.name, fn),
      entriesOfSlot: key => catalog[key] || [], getVersion: () => slotVersion,
      subscribe(key, cb) { const listener = {key, cb}; listeners.add(listener); return () => listeners.delete(listener); },
    },
    effect: fn => { const dispose = fn(); if (typeof dispose === 'function') disposers.push(dispose); },
  };
  window.__ModuleLoader__ = {load: ({factory}) => factory(id => {
    if (id !== 'react') throw Error('Unexpected module: ' + id);
    return React;
  }).apply(ctx)};
  const host = document.getElementById('mount');
  const root = ReactDOM.createRoot ? ReactDOM.createRoot(host) : null;
  window.openPanel = () => {
    const Section = slots.get('ottoplex-startup');
    const close = () => {
      closeCalls.push(Boolean(document.querySelector('#ottoplex-startup-root') && window.__OTTOPLEX_STARTUP_RUNNING__));
      draw(null);
    };
    draw(React.createElement(Section, {close}));
  };
  function draw(node) { if (root) root.render(node); else ReactDOM.render(node, host); }
  sessionStorage.setItem('ottoplex-startup:shown', 'sentinel');
  localStorage.setItem('ottoplex-startup:day', 'sentinel');
  new MutationObserver(() => {
    const stage = document.querySelector('.dsu-stepcount')?.textContent;
    if (stage && stage !== steps.at(-1)) steps.push(stage);
  }).observe(document.body, {subtree:true, childList:true, characterData:true});
}"""


# Observe the Web Speech boundary; leave the delivered preview and its timers intact.
SPEECH = """() => {
  window.spoken = [];
  Object.defineProperty(window, 'speechSynthesis', {value: {
    getVoices: () => [], resume() {}, cancel() {},
    speak(u) {
      const finale = document.querySelector('.dsu-stepcount')?.textContent.endsWith('WELCOME');
      spoken.push({text:u.text, lang:u.lang, rate:u.rate, pitch:u.pitch, volume:u.volume, finale});
      u.onstart?.();
      if (finale) window.releaseSpeech = () => u.onend?.();
      else queueMicrotask(() => u.onend?.());
    }
  }});
}"""


def run(browser):
    with browser.new_context(service_workers='block', viewport={'width': 1280, 'height': 800}) as context:
        page = context.new_page()
        page.set_default_timeout(8000)
        errors, navigations, unexpected = [], [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('framenavigated', lambda frame: navigations.append(frame.url) if frame == page.main_frame else None)
        version = json.loads((PACKAGE / 'package.json').read_text())['version']
        config_online = True
        config = dict(CONFIG, theme='light', landingPage='panel:media-desk')
        assets = {}
        if os.getenv('REACT_JS') and os.getenv('REACT_DOM_JS'):
            assets = {'/react.js': Path(os.environ['REACT_JS']), '/react-dom.js': Path(os.environ['REACT_DOM_JS'])}
        else:
            trace = Path(playwright.__file__).parent / 'driver/package/lib/vite/traceViewer/assets'
            assets['/react-vendor.js'] = next(trace.glob('defaultSettingsView-*.js'))

        def intercept(route):
            path = urlsplit(route.request.url).path
            if not route.request.url.startswith(URL) or route.request.method != 'GET':
                unexpected.append(route.request.url)
                route.abort()
            elif path == '/':
                route.fulfill(content_type='text/html', body='<!doctype html><meta charset=utf-8><div id="mount"></div>')
            elif path == '/client.js' or path in assets:
                file = PACKAGE / 'client.js' if path == '/client.js' else assets[path]
                route.fulfill(path=file, content_type='text/javascript')
            elif path in {f'/ottoplex-startup/asset/line-{n}.mp3' for n in range(1, 6)}:
                # Earlier recorded lines may fall back to TTS; a request for line-6 is unexpected.
                route.fulfill(status=404, body='')
            elif path == '/ottoplex-startup/config':
                if config_online:
                    route.fulfill(json=dict(ok=True, version=version, config=config, defaults=CONFIG))
                else:
                    route.fulfill(status=503, json=dict(ok=False, error='fixture config unavailable'))
            else:
                unexpected.append(route.request.url)
                route.abort()

        context.route('**/*', intercept)
        def mount_page(page, actual=False):
            page.goto(URL)
            load_react(page)
            page.evaluate(MOUNT)
            if actual:
                page.evaluate('delete window.__OTTOPLEX_STARTUP_BOOT__')
            page.add_script_tag(url=URL + 'client.js')

        def load_react(page):
            if '/react-vendor.js' not in assets:
                for path in assets:
                    page.add_script_tag(url=URL.rstrip('/') + path)
                return
            page.evaluate("""async () => {
              const exports = Object.values(await import('/react-vendor.js'));
              window.React = exports.find(x => x?.createElement && x.useState);
              window.ReactDOM = exports.find(x => x?.createRoot && x.hydrateRoot);
              if (!React || !ReactDOM) throw Error('Set REACT_JS and REACT_DOM_JS to local UMDs');
            }""")

        collapsed = '#shell-frame[data-sidebar-collapsed]'

        # Disabled self-boot must leave the workspace as the user configured it.
        with page.expect_response(URL + 'ottoplex-startup/config') as response:
            mount_page(page, actual=True)
        response.value.finished()
        page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
        assert page.evaluate('sidebarToggles') == 0 and not page.locator(ROOT).count()
        page.evaluate('openPanel()')
        selector = page.get_by_role('combobox', name='动画启动时打开', exact=True)
        selector.wait_for()
        assert selector.input_value() == 'panel:media-desk'
        assert selector.locator('option').evaluate_all('options => options.map(o => [o.value,o.text])') == [
            ['new-session', '新会话'], ['browser', '打开浏览器'],
            ['panel:media-desk', 'Media'], ['panel:library', 'Library']]
        page.evaluate("setMain(['media-desk'])")
        selector.locator('option[value="panel:library"]').wait_for(state='detached')
        page.evaluate("setMain(['media-desk','library'])")
        selector.locator('option[value="panel:library"]').wait_for(state='attached')
        button = page.get_by_role('button', name='立即预览', exact=True)
        button.click()
        page.wait_for_function("""() => {
          const root = document.querySelector('#ottoplex-startup-root');
          const brand = root?.querySelector('.dsu-black-inner');
          return root && getComputedStyle(root).position === 'fixed' && brand &&
            Number(getComputedStyle(brand).opacity) > 0.2 && brand.querySelector('.dsu-black-zh').textContent === 'OTTOPLEX' &&
            root.querySelectorAll('img').length === 3 && [...root.querySelectorAll('img')].every(img => img.complete && img.naturalWidth === 256 && img.getBoundingClientRect().width > 0);
        }""")
        page.locator(collapsed).wait_for(state='attached')
        assert page.evaluate('sidebarToggles') == 1
        assert page.locator('.dsu-logo img').evaluate("el => getComputedStyle(el).filter") == 'brightness(0)'
        page.keyboard.press('Escape')
        page.locator(ROOT).wait_for(state='detached')
        # The old button scheduled a reload 1200ms after clicking, even if the
        # user had already skipped. Include that observation interval explicitly.
        page.wait_for_timeout(1350)
        assert navigations == [URL], navigations
        assert page.evaluate('done === 1 && !document.documentElement.classList.contains("dsu-lock")')

        config['theme'] = 'dark'
        page.evaluate('openPanel()')
        button.click()
        assert page.locator(ROOT + '.dsu-dark .dsu-logo img').evaluate("el => getComputedStyle(el).filter") == 'none'
        for badge, key in [('AUTHORIZATION', 'Enter'), ('IDENTITY', 'Space')]:
            page.wait_for_function("""badge => document.querySelector('.dsu-stepcount')?.textContent.endsWith(badge) &&
                 document.querySelector('.dsu-action.dsu-in') && Number(getComputedStyle(document.querySelector('.dsu-action')).opacity) > 0.99""", arg=badge)
            if badge == 'IDENTITY':
                assert 'SAVED OPERATOR' in page.locator('.dsu-card').inner_text()
            # The cinematic entrance precedes input by 520ms divided by speed.
            # At the second gate its opacity can still be high from the first.
            page.wait_for_timeout(250)
            page.keyboard.press(key)
        page.wait_for_function('done === 2')
        stages = [text.split('] ')[-1] for text in page.evaluate('steps')]
        expected = ['AUTHORIZATION', 'IDENTITY', 'REQUEST', 'READ', 'VERIFY', 'WELCOME']
        assert stages[-6:] == expected, stages
        assert page.evaluate('document.body.style.overflow !== "hidden" && !document.documentElement.classList.contains("dsu-lock")')
        assert page.evaluate("sessionStorage['ottoplex-startup:shown'] === 'sentinel' && localStorage['ottoplex-startup:day'] === 'sentinel'")

        config_online = False
        page.evaluate('openPanel()')
        page.get_by_role('button', name='预览上次读取的配置').click()
        page.keyboard.press('Escape')
        page.wait_for_function('done === 3')
        assert page.evaluate('closeCalls'), 'The actual panel did not call close'
        assert page.evaluate('closeCalls') == [True, True, True]
        config_online = True
        config.update(requireInteraction=False, voiceRate=1.25, voicePitch=0.75, voiceVolume=0.5,
                      voiceLead=0, voiceCue=False)
        page.evaluate(SPEECH)
        cases = [
            ('欢迎回来，Pilot Seven。', 'asset', 'en', True, 'zh-CN'),
            ('Welcome aboard, Pilot Seven.', 'tts', 'both', True, 'en-US'),
            ('   ', 'asset', 'zh', True, None),
            ('Do not speak this.', 'asset', 'both', False, None),
        ]
        for text, source, voice_lang, enabled, lang in cases:
            config.update(welcomeSpeech=text, voiceSource=source, voiceLang=voice_lang, voice=enabled)
            page.evaluate('() => { spoken.length = 0; window.releaseSpeech = null; openPanel() }')
            button.click()
            page.wait_for_function("document.querySelector('.dsu-stepcount')?.textContent.endsWith('WELCOME')", timeout=20000)
            if lang:
                page.wait_for_function('Boolean(window.releaseSpeech)')
                # At speed 3 the welcome's visual sequence takes < 700ms. It must
                # still be on screen until speech ends, not just until the flash ends.
                page.wait_for_timeout(1100)
                assert page.locator(ROOT + ':not(.dsu-handoff)').count() == 1
                page.evaluate('releaseSpeech()')
            page.locator(ROOT).wait_for(state='detached')
            lines = page.evaluate('spoken.filter(x => x.finale)')
            assert lines == ([dict(text=text, lang=lang, rate=1.25, pitch=0.75, volume=0.5, finale=True)]
                             if lang else []), (text, lines)
        assert page.evaluate('landingCalls') == [['selectPanel', 'media-desk']] * 7, page.evaluate('landingCalls')
        assert page.locator(collapsed).count() == 1 and page.evaluate('sidebarToggles') == 1, 'Do not reopen on completion or repeated preview'
        assert page.evaluate("doneDetails.map(d => [d.landingPage, d.preview])") == [['panel:media-desk', True]] * 7
        assert navigations == [URL], navigations

        # Exercise actual startup, not synthetic completion events. Remove a
        # panel while the splash is running to check availability at handoff.
        config.update(enabled=True, mode='always', voice=False, sound=False, requireInteraction=False)
        for target, skip, expected_call in [
            ('panel:media-desk', False, ['selectPanel', 'media-desk']),
            ('panel:library', True, ['selectPanel', 'library']),
            ('new-session', True, ['startSession']),
        ]:
            config['landingPage'] = target
            actual = context.new_page()
            actual.on('pageerror', lambda error: errors.append(str(error)))
            mount_page(actual, actual=True)
            actual.locator(ROOT).wait_for(timeout=8000)
            actual.locator(collapsed).wait_for(state='attached')
            assert actual.evaluate('sidebarToggles') == 1
            assert actual.evaluate('landingCalls') == [expected_call], actual.evaluate('landingCalls')
            if skip:
                actual.keyboard.press('Escape')
            actual.wait_for_function('done', timeout=20000)
            assert actual.evaluate('landingCalls') == [expected_call]
            assert actual.locator(collapsed).count() == 1 and actual.evaluate('sidebarToggles') == 1
            assert actual.evaluate("doneDetails.map(d => [d.landingPage, d.preview])") == [[target, False]]
            actual.close()
        # 「打开浏览器」：右栏打开（已有则聚焦）浏览器页并切全屏。
        config.update(landingPage='browser', browserUrl='https://example.com/a?b=1')
        browser_page = context.new_page()
        browser_page.on('pageerror', lambda error: errors.append(str(error)))
        mount_page(browser_page, actual=True)
        browser_page.locator(ROOT).wait_for(timeout=8000)
        browser_page.keyboard.press('Escape')
        browser_page.wait_for_function('browserCalls.length >= 2', timeout=20000)
        assert browser_page.evaluate('browserCalls') == [
            ['openTab', 'browser', None], ['fullscreen']], browser_page.evaluate('browserCalls')
        browser_page.evaluate("() => window.dispatchEvent(new CustomEvent('ottoplex-startup:done', "
                         "{detail: {landingPage: 'browser', preview: false}}))")
        browser_page.wait_for_function("browserCalls.some(call => call[0] === 'focus')", timeout=8000)
        assert browser_page.evaluate('browserCalls')[-1] == ['focus', 'tab-1']
        browser_page.close()
        config.update(landingPage='new-session')
        # The host starts before the client; the shell can mount even later.
        for dispose in (False, True):
            host = context.new_page()
            host.on('pageerror', lambda error: errors.append(str(error)))
            host.goto(URL)
            load_react(host)
            host.evaluate(MOUNT)
            host.evaluate('cfg => { document.querySelector("#shell-frame").remove(); window.__OTTOPLEX_STARTUP__ = cfg; }', config)
            host.add_script_tag(path=PACKAGE / 'lib/splash.js')
            host.locator(ROOT).wait_for(state='attached')
            host.evaluate('''() => {
              window.bodyObservers = new Set();
              window.MutationObserver = class extends MutationObserver {
                observe(target, options) {
                  super.observe(target, options);
                  if (target === document.body && options.subtree) bodyObservers.add(this);
                }
                disconnect() { bodyObservers.delete(this); super.disconnect(); }
              };
            }''')
            host.add_script_tag(url=URL + 'client.js')
            assert host.evaluate('bodyObservers.size') > 0
            if dispose:
                host.evaluate('disposePlugin()')
            host.evaluate('mountSidebar()')
            if not dispose:
                host.locator(collapsed).wait_for(state='attached')
            host.keyboard.press('Escape')
            host.wait_for_function('done === 1')
            if not dispose:
                # After handoff, the user can freely expand the sidebar again.
                host.evaluate('document.querySelector("#shell-frame").removeAttribute("data-sidebar-collapsed")')
            host.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
            assert host.evaluate('bodyObservers.size') == 0, 'Sidebar observer outlived playback or plugin'
            assert host.evaluate('sidebarToggles') == int(not dispose) and not host.locator(collapsed).count()
            host.close()

        # The host can finish its own splash before the client is registered.
        late = context.new_page()
        late.on('pageerror', lambda error: errors.append(str(error)))
        late.goto(URL)
        load_react(late)
        late.evaluate(MOUNT)
        late.evaluate('cfg => { window.__OTTOPLEX_STARTUP__ = cfg; }', dict(config, landingPage='panel:library'))
        late.add_script_tag(path=PACKAGE / 'lib/splash.js')
        late.keyboard.press('Escape')
        late.wait_for_function('done === 1')
        assert late.evaluate('landingCalls') == []
        late.add_script_tag(url=URL + 'client.js')
        late.wait_for_function('landingCalls.length')
        assert late.evaluate('landingCalls') == [['selectPanel', 'library']]
        late.close()
        assert not errors and not unexpected, (errors, unexpected)
        print(f'PASS Chrome {browser.version}, plugin {version}, React {page.evaluate("React.version")}. '
              f'Brand decoded (3×256px), Escape and repeat, {" → ".join(expected)}, '
              '7 previews that also open the landing page, 4 actual startups, sidebar collapse and late mount/disposal, '
              'late client handoff, 0 page errors, 0 unexpected requests.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        binary = os.getenv('CHROMIUM_BINARY')
        executable = {'executable_path': binary} if binary else {'channel': 'chrome'}
        with pw.chromium.launch(**executable, headless=True, args=['--mute-audio'], timeout=15000) as chromium:
            run(chromium)
