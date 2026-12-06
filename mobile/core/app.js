/* دورك customer app: router, state, tap wiring, overlays, journeys menu and a dead-end audit.
   Every feature folder (home/, shop/, booking/ …) is its own page: <feature>/index.html loads core/ and then
   that feature's data.js and <feature>.js, which registers its screens with App.screen(name, def).
   Features link to each other by screen name only: go('shop') is a hash change when 'shop' is on this page,
   otherwise core/routes.js says which folder has it and the router opens ../shop/index.html#shop?<state>.
   State that must survive the page change rides in the hash params; sessionStorage is only a fallback.
   App.part(name, fn) shares a rendered piece (the picture of home in core/parts.js) between pages:
     name        plain ASCII hash name, e.g. 'home', 'shop-team' (never settings/sidebar/customize/upgrade/downloads/comment-*)
     def.title   frame-style label, e.g. 'H-A · الرئيسية — عندك موعد اليوم' (used in the journeys menu and audit)
     def.tab     'home' | 'explore' | 'bookings' | 'alerts' | 'account' | null (no tab bar)
     def.dark    true for teal dark mode (also on when App.state.dark is true)
     def.light   true when the status bar should be white (dark or photo header)
     def.render  (state) => HTML string for the whole view
     def.mount   (viewEl, state) => optional cleanup fn; runs after every render
     def.overlay 'base-screen-name' to render this screen as a layer over that screen
     def.kind    with overlay: 'sheet' (default) | 'dialog' | 'push' | 'plain'
     def.auto    { after: ms, go: 'screen' } auto-advance (splash, toasts, push)
     def.parent  where data-back goes when there is no history (default 'home') */
window.App = (function () {
  const screens = {};
  const state = {
    shop: 'nader', barber: 'nader', service: 'combo', day: 'sat5', slot: '4:30', dark: false,
    favs: ['nader', 'nokhba'], remind: true, booking: 'D-4821',
  };
  const acts = {
    fav(el) {
      const id = el.dataset.shop || state.shop;
      const i = state.favs.indexOf(id);
      if (i >= 0) state.favs.splice(i, 1); else state.favs.push(id);
      toast(i >= 0 ? 'انشال من المفضلة' : 'تمت الإضافة للمفضلة', i >= 0 ? 'heart' : 'heartFill');
      render();
    },
  };
  let current = null, currentBase = null, cleanup = null, autoTimer = null;
  const stack = [];

  /* ---------- pages: routes, state in the hash, sessionStorage fallback ---------- */
  const ROUTES = window.ROUTES || {};
  const KEY = 'dawrak.mobile.';
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(KEY + k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* storage off: the hash still carries the state */ } },
  };
  let pristine = {};   /* this page's starting state, so only what changed goes in the URL */
  const splitHash = h => { const i = h.indexOf('?'); return i < 0 ? [h, ''] : [h.slice(0, i), h.slice(i + 1)]; };
  const nameOf = () => splitHash(location.hash.slice(1))[0];
  function encodeState() {
    const out = [];
    for (const k in state) {
      const v = state[k], j = JSON.stringify(v);
      if (k in pristine && JSON.stringify(pristine[k]) === j) continue;
      out.push(encodeURIComponent(k) + '=' + encodeURIComponent(typeof v === 'string' ? v : 'j:' + j));
    }
    return out.join('&');
  }
  function decodeState(q) {
    for (const part of q.split('&')) {
      if (!part) continue;
      const i = part.indexOf('=');
      const k = decodeURIComponent(part.slice(0, i)), raw = decodeURIComponent(part.slice(i + 1));
      try { state[k] = raw.startsWith('j:') ? JSON.parse(raw.slice(2)) : raw; } catch (e) { state[k] = raw; }
    }
  }
  const save = () => { store.set('state', state); store.set('stack', stack); };
  const pageOf = name => ROUTES[name] && ROUTES[name][0];
  function leaveTo(name, replace) {
    const q = encodeState();
    save();
    const url = '../' + pageOf(name) + '/index.html#' + name + (q ? '?' + q : '');
    replace ? location.replace(url) : (location.href = url);
  }
  let screenEl, viewsEl, tabbarEl, overlayEl, statusEl;

  function screen(name, def) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error('bad screen name ' + name);
    if (/^(settings|sidebar|customize|upgrade|downloads|comment-.*)$/.test(name)) throw new Error('reserved screen name ' + name);
    screens[name] = def;
  }
  const defaults = o => { for (const k in o) if (!(k in state)) state[k] = o[k]; };
  const act = (name, fn) => { acts[name] = fn; };
  const parts = {};
  const part = (name, fn) => { if (fn) parts[name] = fn; return parts[name] || (() => ''); };

  function parseSet(str) {
    for (const part of str.split(';')) {
      if (!part.trim()) continue;
      const [k, ...rest] = part.split('=');
      let v = rest.join('=');
      if (v === 'true') v = true; else if (v === 'false') v = false; else if (v !== '' && !isNaN(+v) && !/^0\d/.test(v) && !v.includes(':')) v = +v;
      state[k.trim()] = v;
    }
  }

  function go(name) {
    if (!screens[name] && pageOf(name)) { stack.push(name); leaveTo(name); return; }
    if (nameOf() === name) show(name, true); else location.hash = name;
  }

  function back(fallback) {
    if (stack.length > 1) { history.back(); return; }
    const def = screens[current] || {};
    go(fallback || def.parent || (def.overlay) || 'home');
  }

  function toast(msg, icon = 'checkCircle') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = Ico(icon) + `<span>${msg}</span>`;
    if (tabbarEl.classList.contains('hide')) t.style.bottom = 'calc(var(--sab) + 96px)';
    screenEl.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 1900);
    setTimeout(() => t.remove(), 2300);
  }

  function themeFor(def) {
    const dark = !!(def.dark || state.dark);
    screenEl.classList.toggle('dark', dark);
    statusEl.classList.toggle('light', !!(def.light || dark));
  }

  function tabbarHtml(active) {
    const t = (key, go, icon, iconOn, label, badge) => `<button class="tab ${active === key ? 'on' : ''}" data-go="${go}" aria-label="${label}">${Ico(active === key ? iconOn : icon)}${badge ? `<span class="badge">${badge}</span>` : ''}<span>${label}</span></button>`;
    const unread = D.notifications.filter(n => n.unread).length - (state.readAll ? 2 : 0);
    return t('home', 'home', 'home', 'homeFill', 'الرئيسية')
      + t('explore', 'explore', 'pin', 'pinFill', 'استكشف')
      + `<button class="tab tab-center ${active === 'bookings' ? 'on' : ''}" data-go="bookings" aria-label="دوري"><span class="logo-btn"><span class="lw">${Art.mark(30, state.dark ? '#13453b' : '#e6b13a', state.dark ? '#e6b13a' : '#13453b')}<span>دورك</span></span></span><span>دوري</span></button>`
      + t('alerts', 'alerts', 'bell', 'bellFill', 'الإشعارات', unread > 0 ? unread : '')
      + t('account', 'account', 'user', 'userFill', 'حسابي');
  }

  function renderInto(el, def) {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    el.innerHTML = def.render(state);
    if (def.mount) cleanup = def.mount(el, state) || null;
  }

  function show(name, sameAgain) {
    if (!name) name = screens.splash ? 'splash' : Object.keys(screens)[0];
    if (!screens[name] && pageOf(name)) { leaveTo(name, true); return; }
    let def = screens[name];
    if (!def) { console.warn('no screen', name); name = screens.home ? 'home' : Object.keys(screens)[0]; def = screens[name]; }
    clearTimeout(autoTimer);
    // direction
    let dir = 'fwd';
    if (stack.length > 1 && stack[stack.length - 2] === name) { stack.pop(); dir = 'back'; }
    else if (!sameAgain) stack.push(name);
    if (stack.length > 60) stack.splice(0, stack.length - 60);

    const baseName = def.overlay || name;
    const baseDef = screens[baseName];
    const prevDef = screens[currentBase] || {};
    if (baseName !== currentBase || sameAgain) {
      const old = viewsEl.querySelector('.view:not(.leave)');
      const v = document.createElement('div');
      v.className = 'view';
      const tabSwitch = baseDef.tab && prevDef.tab && baseDef.tab !== prevDef.tab;
      const fade = tabSwitch || baseDef.transition === 'fade' || !old || sameAgain;
      v.classList.add(fade ? 'enter-fade' : dir === 'back' ? 'enter-back' : 'enter-fwd');
      // a finished transform animation still traps position:fixed children (the pinned CTA), so drop the class once it ends
      const done = e => { if (e.target === v) { v.classList.remove('enter-fade', 'enter-back', 'enter-fwd'); v.removeEventListener('animationend', done); } };
      v.addEventListener('animationend', done);
      viewsEl.appendChild(v);
      currentBase = baseName;
      themeFor(baseDef);
      renderInto(v, baseDef);
      if (old) { old.classList.add('leave'); setTimeout(() => old.remove(), 320); }
      tabbarEl.innerHTML = baseDef.tab ? tabbarHtml(baseDef.tab) : '';
      tabbarEl.classList.toggle('hide', !baseDef.tab);
    }
    // overlay layer
    overlayEl.innerHTML = '';
    if (def.overlay) overlayEl.innerHTML = overlayHtml(def);
    if (def.overlay && def.mount) { const c = def.mount(overlayEl, state); if (c) { const prev = cleanup; cleanup = () => { prev && prev(); c(); }; } }
    current = name;
    document.title = 'دورك · ' + (def.title || name);
    if (def.auto) autoTimer = setTimeout(() => go(def.auto.go), matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(def.auto.after, 1200) : def.auto.after);
    closeJourneys();
    save();
  }

  function overlayHtml(def) {
    const kind = def.kind || 'sheet';
    const body = def.render(state);
    if (kind === 'push') return `<div class="overlay"><div class="scrim" style="background:rgba(0,0,0,.08)" data-back="${def.overlay}" aria-label="إغلاق"></div>${body}</div>`;
    if (kind === 'plain') return `<div class="overlay">${body}</div>`;
    return `<div class="overlay"><div class="scrim" data-back="${def.overlay}" aria-label="إغلاق"></div><div class="${kind === 'dialog' ? 'dialog' : 'sheet'}" role="dialog" aria-modal="true">${body}</div></div>`;
  }

  function render() {
    const def = screens[current];
    if (!def) return;
    const baseDef = screens[currentBase];
    const v = viewsEl.querySelector('.view:not(.leave)');
    const st = v ? v.scrollTop : 0;
    themeFor(baseDef);
    if (v) { renderInto(v, baseDef); v.scrollTop = st; }
    tabbarEl.innerHTML = baseDef.tab ? tabbarHtml(baseDef.tab) : '';
    if (def.overlay) {
      const sh = overlayEl.querySelector('.sheet,.dialog');
      const sst = sh ? sh.scrollTop : 0;
      overlayEl.innerHTML = overlayHtml(def);
      overlayEl.querySelectorAll('.scrim,.sheet,.dialog,.push').forEach(n => n.style.animation = 'none');
      const sh2 = overlayEl.querySelector('.sheet,.dialog'); if (sh2) sh2.scrollTop = sst;
    }
  }

  /* ---------- tap wiring ---------- */
  function onClick(e) {
    const el = e.target.closest('[data-go],[data-set],[data-toggle],[data-back],[data-toast],[data-act]');
    if (!el || !screenEl.contains(el) && !el.closest('.jm')) return;
    if (el.tagName === 'FORM') return;
    e.preventDefault();
    if (el.dataset.act && acts[el.dataset.act]) { acts[el.dataset.act](el, e); if (!el.dataset.go) return; }
    if (el.dataset.toggle) { state[el.dataset.toggle] = !state[el.dataset.toggle]; if (!el.dataset.go) { render(); return; } }
    if (el.dataset.set) parseSet(el.dataset.set);
    if (el.dataset.toast) toast(el.dataset.toast);
    if (el.dataset.go) { go(el.dataset.go); return; }
    if (el.dataset.back !== undefined) { back(el.dataset.back); return; }
    if (el.dataset.set) render();
  }
  function onSubmit(e) {
    const f = e.target.closest('form');
    if (!f) return;
    e.preventDefault();
    if (f.dataset.act && acts[f.dataset.act]) { if (acts[f.dataset.act](f, e) === false) return; }
    if (f.dataset.set) parseSet(f.dataset.set);
    if (f.dataset.go) go(f.dataset.go);
  }

  /* ---------- journeys menu ---------- */
  const journeys = [
    { n: 1, title: 'أول مرة', sub: 'سبلاش متحرك ← رقم الجوال ← الرمز ← الاسم ← الأذونات ← الرئيسية', start: 'splash' },
    { n: 2, title: 'اكتشف', sub: 'الرئيسية ← البحث ← النتائج ← الخريطة ← المحل ← الحلاق', start: 'home' },
    { n: 3, title: 'احجز', sub: 'المحل ← الحجز في شاشة وحدة ← التذكرة ← Wallet / واتساب', start: 'shop' },
    { n: 4, title: 'يوم الموعد', sub: 'التذكرة الحية ← اطلع توا ← متأخر شوية ← وصلت ← على الكرسي ← خلصت', start: 'live' },
    { n: 5, title: 'خذ رقم', sub: 'خذ رقم عن بعد ← رقمك A-14 ← دورك!', start: 'number' },
    { n: 6, title: 'إدارة الحجز', sub: 'دوري ← تغيير الموعد ← إلغاء مع السياسة', start: 'bookings' },
    { n: 7, title: 'الحساب', sub: 'حسابي ← المفضلة ← ذاكرة القصّة ← الإشعارات ← المساعدة', start: 'account' },
    { n: 8, title: 'حالات خاصة', sub: 'بدون إنترنت، المحل مقفل، ما فيش أوقات، الجمعة والعيد، الوضع الليلي', start: 'edge-states' },
    { n: '↺', title: 'مستخدم راجع', sub: 'سبلاش ← الرئيسية مباشرة', start: 'splash-back' },
  ];
  let jmEl;
  function buildJourneys() {
    const fab = document.createElement('button');
    fab.className = 'jm-fab';
    fab.setAttribute('aria-label', 'الرحلات');
    fab.innerHTML = Ico('map') + '<span>الرحلات</span>';
    fab.addEventListener('click', openJourneys);
    jmEl = document.createElement('div');
    jmEl.className = 'jm';
    document.body.append(fab, jmEl);
    document.addEventListener('keydown', e => { if (e.key === 'j' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) jmEl.classList.contains('open') ? closeJourneys() : openJourneys(); if (e.key === 'Escape') closeJourneys(); });
  }
  function openJourneys() {
    const all = Object.keys(ROUTES).map(k => `<button data-jgo="${k}">${(screens[k] && screens[k].title) || ROUTES[k][1] || k}<code>${ROUTES[k][0]}/#${k}</code></button>`).join('');
    jmEl.innerHTML = `<div class="jm-scrim" data-jclose></div><div class="jm-panel" role="dialog" aria-label="الرحلات">
      <div class="row between"><h2>الرحلات</h2><button class="icon-btn" data-jclose aria-label="إغلاق">${Ico('x')}</button></div>
      <p class="t-body-s muted" style="margin:0 0 10px">ابدأ أي رحلة من أولها. كل زر في الشاشات يمشي لمكان.</p>
      ${journeys.map(j => `<button class="jm-j" data-jgo="${j.start}" data-jreset><span class="jm-n">${j.n}</span><span><span class="jm-t">${j.title}</span><br><span class="jm-s">${j.sub}</span></span></button>`).join('')}
      <a class="jm-hub" href="../../index.html">${Ico('grid')}<span>كل النماذج</span></a>
      <details><summary>كل الشاشات (${Object.keys(ROUTES).length})</summary><div class="jm-all">${all}</div></details></div>`;
    jmEl.classList.add('open');
    jmEl.onclick = e => {
      const g = e.target.closest('[data-jgo]');
      if (g) { if (g.hasAttribute('data-jreset')) stack.length = 0; closeJourneys(); if (!screens[g.dataset.jgo]) stack.length = 0; go(g.dataset.jgo); return; }
      if (e.target.closest('[data-jclose]')) closeJourneys();
    };
  }
  function closeJourneys() { if (jmEl) jmEl.classList.remove('open'); }

  /* ---------- audit: every tappable thing must lead somewhere ---------- */
  function audit() {
    const out = { screens: Object.keys(screens).length, missingTargets: [], deadTaps: [], renderErrors: [] };
    const known = n => !!(screens[n] || ROUTES[n]);
    Object.keys(screens).forEach(n => { if (!ROUTES[n]) out.missingTargets.push({ from: 'routes.js', to: n, text: 'screen missing from core/routes.js' }); });
    const box = document.createElement('div');
    const TAP = 'button, a, [role=button], .chip, .btn, .icon-btn, .utab, .cat, .heart';
    const WIRED = '[data-go],[data-set],[data-toggle],[data-back],[data-toast],[data-act],[data-jgo],[data-inert],a[href^="../"]';
    for (const [name, def] of Object.entries(screens)) {
      try { box.innerHTML = def.render(state); } catch (e) { out.renderErrors.push(name + ': ' + e.message); continue; }
      box.querySelectorAll('[data-go]').forEach(n => { if (!known(n.dataset.go)) out.missingTargets.push({ from: name, to: n.dataset.go, text: n.textContent.trim().slice(0, 30) }); });
      box.querySelectorAll('form').forEach(f => { if (!f.dataset.go && !f.dataset.act) out.deadTaps.push({ screen: name, text: 'form without data-go' }); else if (f.dataset.go && !known(f.dataset.go)) out.missingTargets.push({ from: name, to: f.dataset.go, text: 'form' }); });
      box.querySelectorAll(TAP).forEach(n => {
        if (n.matches(WIRED) || n.closest(WIRED) || n.type === 'submit' || n.disabled) return;
        out.deadTaps.push({ screen: name, text: (n.getAttribute('aria-label') || n.textContent).trim().replace(/\s+/g, ' ').slice(0, 40) });
      });
      if (def.auto && !known(def.auto.go)) out.missingTargets.push({ from: name, to: def.auto.go, text: 'auto' });
      if (def.overlay && !screens[def.overlay]) out.missingTargets.push({ from: name, to: def.overlay, text: 'overlay base' });
    }
    journeys.forEach(j => { if (!known(j.start)) out.missingTargets.push({ from: 'journeys', to: j.start, text: j.title }); });
    return out;
  }

  /* ---------- boot ---------- */
  function fit() {
    if (innerWidth <= 600) { document.documentElement.style.removeProperty('--fit'); return; }
    const f = Math.min(1, (innerHeight - 24) / 872, (innerWidth - 24) / 418);
    document.querySelector('.device').style.setProperty('--fit', f.toFixed(3));
  }
  function boot() {
    document.body.classList.add('app-body');
    document.body.innerHTML = `<div class="stage"><div class="device"><div class="screen" id="screen">
      <div class="statusbar" id="sb"><span class="num" style="font-family:inherit">9:41</span><span class="sb-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .6 10.2 10.2 0 0 0 .8 3.5L2 4.7a8.5 8.5 0 0 1 6-2.4zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8 4a6.8 6.8 0 0 0-4.8 1.9l1.2 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.4c.6 0 1.1.2 1.5.6L8 11.2 6.5 9.7c.4-.4.9-.6 1.5-.6z"/></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".4"/></svg>
      </span></div>
      <div class="island"></div>
      <div class="views" id="views"></div>
      <nav class="tabbar hide" id="tabbar" aria-label="التنقل"></nav>
      <div id="overlay"></div>
      <div class="home-ind"></div>
    </div></div></div>`;
    screenEl = document.getElementById('screen');
    viewsEl = document.getElementById('views');
    tabbarEl = document.getElementById('tabbar');
    overlayEl = document.getElementById('overlay');
    statusEl = document.getElementById('sb');
    screenEl.addEventListener('click', onClick);
    screenEl.addEventListener('submit', onSubmit);
    /* state: this page's defaults ← sessionStorage (fallback) ← hash params; then a clean #name */
    pristine = JSON.parse(JSON.stringify(state));
    const saved = store.get('state'); if (saved) Object.assign(state, saved);
    const savedStack = store.get('stack'); if (Array.isArray(savedStack)) stack.push(...savedStack);
    const [first, q] = splitHash(location.hash.slice(1));
    if (q) decodeState(q);
    if (q) history.replaceState(null, '', '#' + first);
    if (stack.length && stack[stack.length - 1] === first) stack.pop();   /* arriving from another page: show() pushes it again */
    addEventListener('hashchange', () => { const [n, qq] = splitHash(location.hash.slice(1)); if (qq) { decodeState(qq); history.replaceState(null, '', '#' + n); } show(n); });
    addEventListener('pagehide', save);
    addEventListener('resize', fit);
    buildJourneys();
    fit();
    show(first);
  }

  return { screen, screens, state, defaults, act, acts, part, go, back, toast, render, boot, audit, journeys, list: () => Object.keys(screens), all: () => Object.keys(ROUTES), get current() { return current; } };
})();
