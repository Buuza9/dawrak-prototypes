/* Router, sidebar shell, session state and event delegation: the only place feature pages meet.

   Every feature folder is its own page (index.html). It loads core/ first, then its own data.js and <feature>.js,
   and registers with core; it never loads or calls another feature's files:
     SCREENS.<route> = param => ({ nav, title, html })   a screen on this page (route names: core/routes.js)
     ACT['<name>']   = (el, event) => { ... }           a button or modal action on this page, used as data-act="<name>"
     INPUT['<name>'] = (el, event) => { ... }           an input handler, used as data-input / data-change
     Core.enter('<route>', (param, params) => { ... })  runs when the page is opened at that route (deep links)

   Features link to each other only by route name: data-go="shop-anaqa", go('billing'), go('shop-anaqa', { tab: 'log' }).
   go() stays on the page when the route lives here, otherwise it loads ../<folder>/index.html#<route>.
   To use another page's modal, link to that page with a param and a way back:
     data-go="billing?pay=anaqa&back=shop-anaqa"  → billing opens its payment modal; save or cancel returns to the shop.

   State that must survive a page change goes in the hash (#shop-anaqa?tab=payments). Edits to D and ST are also kept
   in sessionStorage for the session, so a payment recorded on billing shows on shop detail. */
(function () {
  const { I, LOGO, closeModal } = U;
  const KEY = 'dawrak-admin-state', FLASH = 'dawrak-admin-toast';
  const here = location.pathname.split('/').slice(-2, -1)[0];
  /* A page opened with no hash shows its own first screen (billing/ → #billing); only admin/index.html and sign-in/ start at #signin. */
  if (!location.hash.replace('#', '') && Routes.HOME[here]) history.replaceState(null, '', '#' + Routes.HOME[here]);

  /* ---------- Registries: core records which folder registered what ---------- */
  const owners = { screens: {}, actions: {}, inputs: {} };
  function registry(kind) {
    return new Proxy({}, {
      set(table, key, fn) {
        const src = document.currentScript && document.currentScript.src;
        const feature = src ? src.split('/').slice(-2, -1)[0] : 'runtime';
        if (owners[kind][key] && owners[kind][key] !== feature) console.warn(`[core] ${kind} "${key}" registered by ${owners[kind][key]} and ${feature}`);
        owners[kind][key] = owners[kind][key] || feature;
        table[key] = fn;
        return true;
      }
    });
  }
  window.SCREENS = registry('screens');
  window.ACT = registry('actions');
  window.INPUT = registry('inputs');
  const enters = {};

  window.ST = {
    district: 'all', search: '', stageF: 'all', planF: 'all',
    auditF: 'all', billTab: 'overdue',
    customerQuery: '092 555 1234', smsShopSort: 'cost',
    owner: null, navOpen: false
  };

  /* ---------- Session store: edits survive page changes in this tab ---------- */
  let frozen = false;
  function save() {
    if (frozen) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ D, ST: Object.assign({}, ST, { navOpen: false }) })); } catch (e) { /* storage unavailable: hash params still work */ }
  }
  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (!saved) return;
      Object.keys(saved.D || {}).forEach(k => { D[k] = saved.D[k]; });
      D.ME = D.TEAM.find(t => t.id === (saved.D.ME || {}).id) || D.TEAM[0];
      Object.assign(ST, saved.ST || {}, { navOpen: false });
    } catch (e) { /* ignore a broken snapshot */ }
  }
  /* A toast shown just before a page change is shown again on the next page. */
  const baseToast = U.toast;
  U.toast = function (msg, icon) {
    baseToast(msg, icon);
    try { sessionStorage.setItem(FLASH, JSON.stringify({ msg, icon, at: Date.now() })); } catch (e) { /* ignore */ }
  };
  function replayToast() {
    try {
      const f = JSON.parse(sessionStorage.getItem(FLASH) || 'null');
      sessionStorage.removeItem(FLASH);
      if (f && Date.now() - f.at < 4000) baseToast(f.msg, f.icon);
    } catch (e) { /* ignore */ }
  }

  /* ---------- Shell ---------- */
  const NAV = [
    { sec: 'التشغيل' },
    { id: 'pipeline', label: 'خط المبيعات', icon: 'kanban' },
    { id: 'shops', label: 'المحلات', icon: 'store', badge: () => '48' },
    { id: 'billing', label: 'الفوترة', icon: 'receipt', badge: () => { const n = D.SHOPS.filter(s => s.pay === 'overdue').length; return n ? n : ''; }, alert: true },
    { id: 'sms', label: 'الرسائل SMS', icon: 'sms' },
    { id: 'activity', label: 'النشاط', icon: 'activity' },
    { sec: 'الدعم والإعداد' },
    { id: 'customers', label: 'بحث الزبائن', icon: 'phoneSearch' },
    { id: 'plans', label: 'الباقات والأسعار', icon: 'tag' },
    { id: 'team', label: 'الفريق والسجل', icon: 'shield' }
  ];

  function shell(active, content) {
    const items = NAV.map(n => {
      if (n.sec) return `<div class="nav-sec">${n.sec}</div>`;
      const b = n.badge ? n.badge() : '';
      return `<a class="nav ${active === n.id ? 'on' : ''}" href="${Routes.href(n.id)}" data-go="${n.id}" ${active === n.id ? 'aria-current="page"' : ''}>
        ${I(n.icon)}<span class="lbl">${n.label}</span>${b !== '' ? `<span class="badge ${n.alert ? 'alert' : ''}">${b}</span>` : ''}</a>`;
    }).join('');
    const me = D.ME;
    return `<div class="shell ${ST.navOpen ? 'open' : ''}">
      <aside class="side" aria-label="القائمة">
        <div class="brand">${LOGO}<div class="word"><b>دورك</b><span>لوحة الإدارة</span></div></div>
        <a class="hub-link" href="../../index.html">${I('grid', 'sm')}كل النماذج</a>
        ${items}
        <div class="grow"></div>
        <div class="me"><div class="av">${me.initial}</div><div class="who"><b>${me.name}</b><span>فريق دورك · ${me.title}</span></div>
          <button data-act="signout" title="تسجيل الخروج" aria-label="تسجيل الخروج">${I('logout', 'sm')}</button></div>
      </aside>
      <div class="scrim" data-act="nav-close"></div>
      <div class="grow" style="min-width:0;display:flex;flex-direction:column">
        <div class="mobilebar"><button data-act="nav-open" aria-label="القائمة">${I('menu')}</button><b>دورك</b><span>لوحة الإدارة</span></div>
        <main class="main" id="main">${content}</main>
      </div>
    </div>`;
  }

  /* ---------- Router ---------- */
  function current() { return Routes.parse(location.hash); }

  /* Page loads go through Core.nav so tests can watch them. */
  function nav(url, replace) { save(); if (replace) location.replace(url); else location.href = url; }

  window.render = function () {
    const r = current();
    if (r.folder !== here) { Core.nav(Routes.href(r.target, r.params), true); return; }
    Core.params = r.params;
    const screen = SCREENS[r.name];
    if (!screen) { document.getElementById('app').innerHTML = `<p style="padding:24px">الشاشة ${r.name} غير مسجّلة في هذه الصفحة.</p>`; console.error('[core] no screen', r.name, 'on', here); return; }
    const out = screen(r.param);
    if (!out) return;
    const ae = document.activeElement;
    const keep = ae && ae.id ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
    document.getElementById('app').innerHTML = out.bare ? out.html : shell(out.nav, out.html);
    document.title = (out.title ? out.title + ' · ' : '') + 'دورك — لوحة الإدارة';
    if (keep) {
      const el = document.getElementById(keep.id);
      if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch (e) { /* not a text input */ } }
    }
  };

  /* go('billing'), go('shop-anaqa', { tab: 'log' }), go('billing?pay=anaqa&back=shop-anaqa'); replace: true keeps history clean. */
  window.go = function (target, params, replace) {
    ST.navOpen = false;
    const r = Routes.parse(Routes.hash(target, params));
    if (r.folder !== here) { Core.nav(Routes.href(target, params), replace); return; }
    const h = Routes.hash(target, params);
    if (location.hash === h) { render(); window.scrollTo(0, 0); runEnter(); }
    else if (replace) { history.replaceState(null, '', h); render(); runEnter(); }
    else location.hash = h;
  };

  function runEnter() {
    const r = current();
    Core.returnTo = r.params.back || null;
    if (enters[r.name]) enters[r.name](r.param, r.params);
  }

  /* Cancel a modal. If the page was opened just to show it (…&back=<route>), go back there. */
  function cancel() {
    closeModal();
    if (Core.returnTo) { const to = Core.returnTo; Core.returnTo = null; go(to, null, true); }
  }

  window.addEventListener('hashchange', () => { ST.navOpen = false; closeModal(); render(); window.scrollTo(0, 0); runEnter(); });
  window.addEventListener('pagehide', save);
  /* Back/forward can show a page from the browser's cache: reload this session's edits so it isn't stale. */
  window.addEventListener('pageshow', e => { if (e.persisted) { restore(); U.closeModal(); render(); } });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-act]');
    if (!t) return;
    if (t.dataset.act === 'backdrop') { if (e.target === t) cancel(); return; }
    e.preventDefault();
    if (t.dataset.go) { closeModal(); go(t.dataset.go); return; }
    const fn = ACT[t.dataset.act];
    if (fn) { fn(t, e); save(); }
  });
  document.addEventListener('input', e => {
    const t = e.target.closest('[data-input]');
    if (t && INPUT[t.dataset.input]) { INPUT[t.dataset.input](t, e); save(); }
  });
  document.addEventListener('change', e => {
    const t = e.target.closest('[data-change]');
    if (t && INPUT[t.dataset.change]) { INPUT[t.dataset.change](t, e); save(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (document.getElementById('modal-root').innerHTML) cancel(); else if (ST.navOpen) { ST.navOpen = false; render(); } }
    if (e.key === 'Enter' && e.target.matches('[role=link],[role=button]')) { e.preventDefault(); e.target.click(); }
  });

  /* ---------- Actions every page has ---------- */
  Object.assign(ACT, {
    close: () => cancel(),
    'nav-open': () => { ST.navOpen = true; render(); },
    'nav-close': () => { ST.navOpen = false; render(); },
    signout: () => { U.toast('تم تسجيل الخروج'); go('signin'); },
    toast: t => { closeModal(); U.toast(t.dataset.msg, t.dataset.icon); },
    district: t => { ST.district = t.dataset.v; render(); },
    'clear-filters': () => { ST.district = 'all'; ST.search = ''; ST.stageF = 'all'; ST.planF = 'all'; render(); },
    export: () => U.toast('جُهّز ملف CSV بالمحلات المعروضة (لا تنزيل في النموذج)', 'download'),
    'chip-one': t => t.parentElement.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === t)),
    'chip-rcard': t => t.parentElement.querySelectorAll('.rcard').forEach(x => x.classList.toggle('on', x === t)),
    /* Payment reminder: billing's overdue list and a shop's payments tab. */
    remind: t => { const s = U.shopBy(t.dataset.shop); s.reminded = 'الآن · SMS'; logAudit('billing', 'تذكير دفع', s.slug, `SMS إلى ${s.owner}`); render(); U.toast(`أُرسل تذكير بالدفع إلى ${s.owner}`, 'send'); },
    /* Log a call: a shop's page and activity's quiet-shops list. */
    'call-modal': t => {
      const s = U.shopBy(t.dataset.shop);
      U.openModal({
        title: `اتصال بـ${s.owner}`, sub: `${s.name} · <span class="num">${s.phone}</span>`,
        body: `<div class="field"><label>النتيجة</label><div class="radio-cards">${['لم يرد', 'سيعود للاستخدام', 'مشكلة تقنية', 'يريد الإلغاء'].map((x, i) => `<button class="rcard ${i === 1 ? 'on' : ''}" data-act="chip-rcard" data-v="${x}"><b>${x}</b></button>`).join('')}</div></div>
          <div class="field"><label>ملاحظة</label><textarea id="call-note" class="input">الحلاق كان مسافراً، سيعود الأحد.</textarea></div>`,
        foot: U.btn('سجّل الاتصال', 'primary', `data-act="call-save" data-shop="${s.slug}"`, 'check') + U.btn('إلغاء', 'ghost', 'data-act="close"')
      });
    },
    'call-save': t => {
      const s = U.shopBy(t.dataset.shop); const r = document.querySelector('.modal .rcard.on'); const res = r ? r.dataset.v : 'اتصال';
      s.called = `${res} · الآن`; s.last = 'الآن';
      (D.NOTES[s.slug] = D.NOTES[s.slug] || []).unshift({ kind: 'اتصال', who: D.ME.name, when: 'الآن', text: `${res}. ${document.getElementById('call-note').value}`, dot: 'yellow' });
      logAudit('shops', 'تسجيل اتصال', s.slug, res); closeModal(); render(); U.toast('سُجّل الاتصال في ملف المحل', 'phone');
    }
  });
  INPUT.search = t => { ST.search = t.value; render(); };

  /* ---------- Core API and console helpers ---------- */
  window.Core = {
    here, params: {}, returnTo: null,
    nav, save, cancel,
    enter(route, fn) { enters[route] = fn; },
    /* After saving a modal that another page asked for, go back there (e.g. to the shop's payments tab). Returns true if it left. */
    back(params) { if (!Core.returnTo) return false; const to = Core.returnTo; Core.returnTo = null; go(to, params, true); return true; },
    /* Change this page's hash params without a new history entry, e.g. Core.setParams({ tab: 'sms' }). */
    setParams(params) { const r = current(); history.replaceState(null, '', Routes.hash(r.target, Object.assign({}, r.params, params))); render(); },
    /* Console helper: forget this session's edits and start again from the sample data. */
    reset() { frozen = true; sessionStorage.removeItem(KEY); location.reload(); },
    features() {
      const out = {};
      for (const kind of Object.keys(owners)) for (const [k, f] of Object.entries(owners[kind])) ((out[f] = out[f] || { screens: [], actions: [], inputs: [] })[kind]).push(k);
      return out;
    },
    /* Every data-go on the current screen must name a known route, every data-act an action registered on this page. */
    audit() {
      const bad = [];
      document.querySelectorAll('[data-go]').forEach(el => { if (Routes.parse(el.dataset.go).unknown) bad.push('go:' + el.dataset.go); });
      document.querySelectorAll('[data-act]').forEach(el => { if (el.dataset.act !== 'backdrop' && !ACT[el.dataset.act]) bad.push('act:' + el.dataset.act); });
      return bad.length ? bad : 'ok';
    }
  };

  document.addEventListener('DOMContentLoaded', () => { restore(); render(); runEnter(); replayToast(); });
})();
