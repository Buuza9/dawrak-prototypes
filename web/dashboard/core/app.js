/* دورك shop dashboard core: router, shared state, chrome (sidebar / top bar / phone tab bar), overlays,
   toasts, the الرحلات menu and the dead-end audit. View helpers are in core/ui.js (global U).
   One page per feature: <feature>/index.html loads core/ plus its own <feature>.js, which registers
   its screens, overlays, taps and state:
     DASH.screen(name, def)   DASH.overlay(name, def)   DASH.acts.name = fn   DASH.state({ key: default })
   then calls DASH.boot('<feature>'). Features reach each other only by screen / overlay name (data-go,
   data-open, #hash), never by file. A name that lives on another page (core/routes.js) opens
   ../<feature>/index.html#<name>?<what changed>; the state also goes to sessionStorage
   (dawrak.dashboard.state) as a fallback, and the screens visited to dawrak.dashboard.stack for data-back.
   screen def:  title, item (checklist #), nav (sidebar key), tab (phone tab key), chrome 'app'|'bare',
                back (phone back target), hint (phone: "full version on the computer"), fab, render(S), mount(el)
   overlay def: title, item, kind 'modal'|'panel'|'dialog', base (screen to show under it when opened from a hash), render(S)
   Taps are wired with data attributes (one delegated listener):
     data-go="hash"  data-open="overlay" (+data-id)  data-close  data-back  data-act="name"
     data-set="path=value"  data-toggle="path"  data-toast="text"  data-inert (on purpose, no action) */
(function () {
  const D = window.DATA;
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------------- state ---------------- */
  // shared state; a feature adds its own keys with DASH.state({ ... }) when its file loads
  const S = {
    now: D.m(14, 40),
    barbers: clone(D.barbers), services: clone(D.services), customers: clone(D.customers),
    bookings: clone(D.bookings), blocks: clone(D.blocks), queue: clone(D.queue), activity: clone(D.activity),
    sms: { used: 142, cap: 200, bought: 0 }, plan: 'basic', proAsked: false,
    autoBlock: true, threshold: 3,
    online: true,
    sel: 'b4821',                    // selected booking for the panel / sheets
    prof: { name: 'استوديو نادر', area: 'حي الأندلس', ph: '092 555 1234', wa: '092 555 1234', online: true, prayer: true },
    days: { sat: true, sun: true, mon: true, tue: true, wed: true, thu: true, fri: false },
    // set on one page and read on another
    cu: { f: 'all', sel: 'c1' },                // customers: filter + selected customer
    bf: { type: 'break', who: 'nader', day: 'today', from: D.m(16), to: D.m(16, 30), repeat: false },   // block-time form
    inv: { who: 'ahmed', pin: '4718', sent: false },                                                    // invite a barber
    // the sheets in core/overlays.js
    qa: { b: null, t: null, svc: 'cut', more: false, svcOpen: false, name: '', ph: '', day: 'today' },  // quick add
    mv: { b: null, t: null },                   // move: new barber + time
    cx: { sms: true },                          // cancel: send an SMS
    ns: { sms: true },                          // no-show: send an SMS
    wi: { pref: 'any', svc: 'cut', name: '', added: null },                                             // walk-in
  };
  function state(defaults) { Object.keys(defaults).forEach(k => { if (!(k in S)) S[k] = defaults[k]; }); return S; }

  /* ---------------- helpers (core/ui.js) ---------------- */
  const U = window.U;
  U.attach(S);

  // tomorrow / week bookings become real records so the detail panel works on them too
  let ln = 0;
  S.later = [];
  D.later.forEach(g => g.items.forEach(([t, b, name, s, src]) => {
    const c = S.customers.find(x => x.name === name);
    S.later.push({ id: 'L' + (++ln), code: 'D-' + (4900 + ln), b, t, dur: U.svc(s).dur, c: c ? c.id : null, svc: s, src, st: 'booked', day: g.key, dayLabel: g.day });
  }));

  /* ---------------- registry ---------------- */
  const screens = {}, overlays = {};
  const acts = Object.assign({}, U.acts);   // shared taps from core/ui.js; features add theirs
  let cur = null, ov = null;

  const NAV = [
    ['today', 'اليوم', 'home'], ['bookings', 'الحجوزات', 'calendar'], ['queue', 'الطابور', 'queue'],
    ['team', 'الحلاقين والخدمات', 'scissors'], ['reports', 'التقارير', 'chart'], ['plan', 'الاشتراك والرسائل', 'wallet'],
    ['customers', 'الزبائن', 'users'], ['block', 'إيقاف الأوقات', 'pause'], ['link', 'رابط الحجز و QR', 'qr'], ['reminders', 'التذكيرات', 'sms'],
  ];

  function screen(name, def) { screens[name] = Object.assign({ chrome: 'app', back: 'more' }, def); }
  function overlay(name, def) { overlays[name] = Object.assign({ kind: 'modal', base: 'today' }, def); }

  /* ---------------- chrome ---------------- */
  function planCard() {
    const s = S.sms;
    return `<div class="plancard">
      <div class="pc-top"><span class="pc-badge">باقة Basic</span>${S.proAsked ? '<span class="pc-req">طلب Pro قيد المراجعة</span>' : `<span class="pc-price">${U.N(60)} د.ل/شهر</span>`}</div>
      <div class="pc-row"><span>${Ico('sms', 15)} الرسائل</span><b>${U.N(s.used)}<i>/</i>${U.N(s.cap)}</b></div>
      ${U.meter(s.used, s.cap, s.used / s.cap > .85 ? 'warn' : '')}
      <div class="pc-row"><span>${Ico('users', 15)} الحلاقين</span><b>${U.N(3)}<i>/</i>${U.N(3)}</b></div>
      ${U.meter(3, 3, 'full')}
      <button class="pc-btn" data-go="plan">إدارة الاشتراك ${Ico('chevL', 16)}</button>
    </div>`;
  }
  function sidebar(def) {
    return `<aside class="side d-only">
      <button class="side-logo" data-go="today" aria-label="الرئيسية">${Art.mark(40)}<span><b>دورك</b><small>لوحة المحل</small></span></button>
      <nav class="side-nav">${NAV.map(([k, l, i]) => `<button class="sn ${def.nav === k ? 'on' : ''}" data-go="${k}">${Ico(i, 20)}<span>${l}</span>${k === 'queue' ? `<em class="num">${S.queue.waiting.length}</em>` : ''}</button>`).join('')}</nav>
      ${planCard()}
      <div class="side-me"><span class="av" style="width:34px;height:34px">${Art.portrait('nader')}</span><span><b>نادر الطرابلسي</b><small>صاحب المحل</small></span><button class="icon-btn sm dark-ghost" data-go="signin" aria-label="تسجيل خروج">${Ico('logout', 18)}</button></div>
      <a class="side-hub" href="../../../index.html">${Ico('grid', 14)} كل النماذج</a>
    </aside>`;
  }
  function topbarDesk(def) {
    const prim = ['today', 'bookings'].includes(cur);
    return `<header class="top d-only">
      <button class="top-shop" data-go="shop-profile"><span class="ts-art">${Art.storefront('استوديو نادر', 0)}</span><span><b>${U.esc(S.prof.name)}</b><small><span class="live-dot"></span> مفتوح توا · ${S.prof.area}</small></span>${Ico('chevD', 16)}</button>
      <span class="top-date">${Ico('calendar', 18)} السبت ${U.N(5)} ديسمبر <i></i> ${U.T(S.now)}</span>
      <span class="grow"></span>
      <button class="top-link" data-go="link">${Ico('link', 18)} dawrak.ly/nader</button>
      <button class="icon-btn bell" data-go="activity" aria-label="النشاط">${Ico('bell', 22)}${U.unread() ? `<em class="num">${U.unread()}</em>` : ''}</button>
      <button class="btn btn-m ${prim ? 'btn-primary' : 'btn-dark'}" data-open="quick-add">${Ico('plus', 18)} حجز جديد</button>
    </header>`;
  }
  function topbarPhone(def) {
    const main = !def.sub;
    const bell = `<button class="icon-btn bell" data-go="activity" aria-label="النشاط">${Ico('bell', 22)}${U.unread() ? `<em class="num">${U.unread()}</em>` : ''}</button>`;
    if (main) return `<header class="ptop m-only">
      <button class="pt-shop" data-go="shop-profile"><span class="pt-mark">${Art.mark(30)}</span><span><b>${U.esc(S.prof.name)}</b><small>السبت ${U.N(5)} ديسمبر · ${U.T(S.now)}</small></span></button>
      <span class="grow"></span>${bell}</header>`;
    return `<header class="ptop sub m-only"><button class="icon-btn" data-back aria-label="رجوع">${Ico('back', 22)}</button><h2>${def.ptitle || def.title.split('·').pop().trim()}</h2>${bell}</header>`;
  }
  function tabbar(def) {
    const t = def.tab;
    const tab = (k, l, i, go) => `<button class="tb ${t === k ? 'on' : ''}" data-go="${go}">${Ico(i, 23)}<span>${l}</span>${k === 'queue' ? `<em class="num">${S.queue.waiting.length}</em>` : ''}</button>`;
    return `<nav class="tabbar m-only">${tab('today', 'اليوم', 'home', 'today')}${tab('bookings', 'الحجوزات', 'calendar', 'bookings')}
      <button class="tb-add" data-open="quick-add" aria-label="حجز سريع"><span>${Ico('plus', 26)}</span><small>حجز سريع</small></button>
      ${tab('queue', 'الطابور', 'queue', 'queue')}${tab('more', 'المزيد', 'menu', 'more')}</nav>`;
  }

  /* ---------------- render ---------------- */
  const app = () => document.getElementById('app');
  function renderScreen(name, keepScroll) {
    const def = screens[name];
    const prevView = document.querySelector('#view');
    const st = keepScroll && prevView ? prevView.scrollTop : 0;
    cur = name;
    document.title = 'دورك · ' + def.title.replace(/^[\d–\s·]+/, '');
    let html;
    try { html = def.render(S); } catch (e) { console.error(e); html = `<pre>${e.stack}</pre>`; }
    if (def.chrome === 'bare') {
      app().className = 'app bare ' + (def.cls || '');
      app().innerHTML = `<main id="view" class="view v-${name}">${html}</main>`;
    } else {
      app().className = 'app shell';
      app().innerHTML = `${sidebar(def)}<div class="main">${topbarDesk(def)}${topbarPhone(def)}
        <main id="view" class="view v-${name} ${def.sub ? 'is-sub' : ''}">${def.hint ? U.hint() : ''}${html}</main></div>${tabbar(def)}`;
    }
    const v = document.querySelector('#view');
    if (keepScroll) v.scrollTop = st;
    if (def.mount) def.mount(v, !keepScroll);
  }
  function renderOverlay(keep) {
    const layer = document.getElementById('layer');
    if (!ov) { layer.innerHTML = ''; return; }
    const def = overlays[ov];
    const box = layer.querySelector('.ov-box');
    const st = keep && box ? box.scrollTop : 0;
    let html; try { html = def.render(S); } catch (e) { console.error(e); html = `<pre>${e.stack}</pre>`; }
    if (keep && box && layer.firstElementChild?.dataset.ov === ov) { box.innerHTML = html; box.scrollTop = st; }
    else layer.innerHTML = `<div class="ov ov-${def.kind}" data-ov="${ov}"><div class="ov-scrim" data-close></div><div class="ov-box" role="dialog" aria-modal="true" aria-label="${def.title}">${html}</div></div>`;
    if (def.mount) def.mount(layer.querySelector('.ov-box'), !keep);
  }
  function refresh() { if (cur) renderScreen(cur, true); if (ov) renderOverlay(true); }
  function open(name, id) {
    if (id) S.sel = id;
    if (!overlays[name]) { go(name); return; }   // drawn on another page
    if (overlays[name].onOpen) overlays[name].onOpen(S);
    ov = name; renderOverlay(false);
    document.body.classList.add('has-ov');
  }
  function close() {
    if (!ov) return;
    const def = overlays[ov];
    const el = document.querySelector('#layer .ov');
    ov = null;
    document.body.classList.remove('has-ov');
    if (el) { el.classList.add('closing'); setTimeout(() => { if (!ov) document.getElementById('layer').innerHTML = ''; }, 220); }
    if (overlays[location.hash.slice(1)]) history.replaceState(null, '', '#' + cur);
    if (def.onClose) def.onClose(S);
  }

  /* ---------------- pages: one per feature ---------------- */
  const R = window.ROUTES;
  const KEY = 'dawrak.dashboard.state', STACK = 'dawrak.dashboard.stack', BACK = 'dawrak.dashboard.back', TOAST = 'dawrak.dashboard.toast';
  let page = null;          // this page's feature folder, from DASH.boot(feature)
  let defaults = null;      // S as the files make it, so a page change sends only what changed
  let leaving = false, lastToast = null;
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off: the hash still carries the state */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* same */ } },
  };
  const homeOf = n => (R[n] ? R[n][0] : null);
  const firstScreen = () => Object.keys(screens)[0];
  const save = () => store.set(KEY, S);
  function restore() { const saved = store.get(KEY); if (saved && typeof saved === 'object') Object.keys(saved).forEach(k => { S[k] = saved[k]; }); }
  // what changed since load, as hash params. Lists of records (bookings, customers…) send only the records
  // that changed or are new: { "+": [...] }, unless one was removed, then the whole list.
  const isIdList = v => Array.isArray(v) && v.length > 0 && v.every(x => x && typeof x === 'object' && 'id' in x);
  function changes() {
    const out = [];
    Object.keys(S).forEach(k => {
      const d = defaults[k], j = JSON.stringify(S[k]);
      if (j === undefined || j === JSON.stringify(d)) return;
      let v = S[k];
      if (isIdList(v) && isIdList(d) && d.every(x => v.some(y => y.id === x.id))) {
        v = { '+': v.filter(x => { const o = d.find(y => y.id === x.id); return !o || JSON.stringify(o) !== JSON.stringify(x); }) };
      }
      out.push(k + '=' + encodeURIComponent(JSON.stringify(v)));
    });
    return out.join('&');
  }
  function apply(k, v) {
    if (v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v['+']) && Array.isArray(S[k])) {
      v['+'].forEach(x => { const i = S[k].findIndex(y => y.id === x.id); if (i >= 0) S[k][i] = x; else S[k].push(x); });
    } else S[k] = v;
  }
  function parseHash(h) {   // '#name?k=v&k2=v2' (values JSON-encoded, then URI-encoded)
    h = (h || '').replace(/^#/, '');
    const i = h.indexOf('?'), params = {};
    if (i >= 0) h.slice(i + 1).split('&').forEach(p => {
      if (!p) return;
      const j = p.indexOf('='), k = decodeURIComponent(j < 0 ? p : p.slice(0, j)), raw = j < 0 ? '' : decodeURIComponent(p.slice(j + 1));
      try { params[k] = JSON.parse(raw); } catch (e) { params[k] = raw; }
    });
    return { name: decodeURIComponent(i < 0 ? h : h.slice(0, i)), params, query: i >= 0 };
  }
  // open a screen or overlay that lives on another feature page
  function leave(name, replace) {
    const q = changes();
    save(); leaving = true;
    if (lastToast && Date.now() - lastToast.at < 400) store.set(TOAST, lastToast);
    const url = `../${homeOf(name)}/index.html#${name}${q ? '?' + q : ''}`;
    if (replace) location.replace(url); else location.href = url;
  }
  // the screens visited in this tab, across pages: data-back steps back through them
  function track(name) {
    const st = store.get(STACK) || [];
    if (store.get(BACK)) { store.del(BACK); if (st.length > 1) st.pop(); }
    if (st[st.length - 1] !== name) st.push(name);
    store.set(STACK, st.slice(-40));
  }

  function go(name) {
    if (overlays[name]) { open(name); return; }
    if (!screens[name]) {
      if (R[name]) { if (ov) close(); leave(name); return; }
      toast('الشاشة هذي مش موجودة: ' + name, 'alert'); return;
    }
    if (ov) close();
    if (location.hash.slice(1) === name) { renderScreen(name); return; }
    location.hash = name;
  }
  function back() {
    const st = store.get(STACK) || [];
    if (st.length > 1) { store.set(BACK, 1); history.back(); return; }
    const def = screens[cur]; go(def.back || 'today');
  }
  function route() {
    const h = parseHash(location.hash);
    if (h.query) { Object.keys(h.params).forEach(k => apply(k, h.params[k])); history.replaceState(null, '', '#' + h.name); }
    let name = h.name || firstScreen();
    if (!screens[name] && !overlays[name] && R[name]) { leave(name, true); return; }   // another feature's screen
    if (overlays[name]) {
      const def = overlays[name];
      // a core overlay shows over this page's screen when its own base screen is on another page
      const base = screens[def.base] ? def.base : (cur || firstScreen());
      if (cur !== base || !document.querySelector('#view')) { renderScreen(base); track(base); }
      if (def.sel && !('sel' in h.params)) S.sel = def.sel;
      open(name); save(); return;
    }
    if (!screens[name]) name = firstScreen();
    if (ov) { ov = null; document.getElementById('layer').innerHTML = ''; document.body.classList.remove('has-ov'); }
    renderScreen(name);
    track(name); save();
    closeJourneys();
  }

  /* ---------------- toasts ---------------- */
  let toastTimer;
  function toast(msg, icon = 'checkCircle', undo) {
    lastToast = { msg, icon, at: Date.now() };
    if (leaving) store.set(TOAST, lastToast);   // the page is changing: show it on the next one
    const box = document.getElementById('toasts');
    box.innerHTML = `<div class="toast">${Ico(icon, 20)}<span>${msg}</span>${undo ? '<button class="toast-undo" data-act="undo">تراجع</button>' : ''}</div>`;
    acts.undo = () => { if (undo) undo(); box.innerHTML = ''; refresh(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { const t = box.firstElementChild; if (t) { t.classList.add('out'); setTimeout(() => { if (t.parentNode) t.remove(); }, 250); } }, undo ? 4500 : 3000);
  }
  function pendingToast() { const t = store.get(TOAST); if (t) { store.del(TOAST); toast(t.msg, t.icon); } }

  /* ---------------- journeys (الرحلات) ---------------- */
  const journeys = [
    { title: 'صاحب المحل أول مرة', icon: 'sparkle', steps: [['signin', 'دخول بالرقم'], ['signin-otp', 'رمز التحقق'], ['setup-shop', 'بيانات المحل'], ['setup-barbers', 'الحلاقين'], ['setup-services', 'الخدمات'], ['setup-hours', 'المواعيد'], ['setup-ready', 'رابطك جاهز'], ['today', 'اليوم']] },
    { title: 'الشغل اليومي', icon: 'home', steps: [['today', 'اليوم'], ['booking', 'تفاصيل حجز'], ['no-show', 'تسجيل غياب'], ['activity', 'النشاط + التأخير'], ['move', 'تحريك موعد'], ['bookings', 'الحجوزات'], ['customers', 'الزبائن']] },
    { title: 'حجز سريع على الجوال', icon: 'bolt', steps: [['today', 'اليوم'], ['quick-add', 'حلاق ← وقت ← احجز'], ['bookings', 'يظهر في الحجوزات']] },
    { title: 'الطابور', icon: 'queue', steps: [['queue', 'الطابور'], ['walk-in', 'زبون حضوري ← A-17'], ['queue', 'نادِ التالي · إلى الكرسي']] },
    { title: 'شاشات الإعداد', icon: 'gear', steps: [['more', 'المزيد'], ['team', 'الحلاقين والخدمات'], ['invite', 'دعوة حلاق'], ['link', 'رابط الحجز و QR'], ['reminders', 'التذكيرات'], ['block', 'إيقاف الأوقات'], ['shop-profile', 'ملف المحل'], ['plan', 'الاشتراك والرسائل'], ['pro', 'الترقية لـ Pro'], ['reports', 'التقارير']] },
    { title: 'شاشة الحلاق', icon: 'scissors', steps: [['barber-login', 'دخول بالاسم + PIN'], ['barber-day', 'يومي']] },
  ];
  function journeysHTML() {
    const all = Object.entries(R).map(([k, [, t, it]]) => [k, t, it]);   // every screen, on every page
    return `<button class="jr-btn" data-act="jr" aria-label="الرحلات" aria-expanded="false">${Ico('map', 18)}<span>الرحلات</span></button>
      <div class="jr-panel" hidden>
        <div class="jr-head"><b>الرحلات</b><small>نموذج لوحة المحل · كل الشاشات</small><button class="icon-btn sm" data-act="jr" aria-label="اقفل">${Ico('x', 18)}</button></div>
        <div class="jr-body">
          ${journeys.map(j => `<section class="jr-flow"><h4>${Ico(j.icon, 16)} ${j.title}</h4><div class="jr-steps">${j.steps.map(([k, l], i) => `<button class="jr-step" data-go="${k}"><span class="num">${i + 1}</span>${l}</button>`).join('')}</div></section>`).join('')}
          <section class="jr-flow"><h4>${Ico('list', 16)} كل الشاشات</h4><div class="jr-all">${all.map(([k, t, it]) => `<button class="jr-row" data-go="${k}"><span class="num">${it || ''}</span><span>${t}</span><code>#${k}</code></button>`).join('')}</div></section>
        </div></div>`;
  }
  function closeJourneys() { const p = document.querySelector('.jr-panel'); if (p) { p.hidden = true; document.querySelector('.jr-btn').setAttribute('aria-expanded', 'false'); } }
  acts.jr = () => { const p = document.querySelector('.jr-panel'); p.hidden = !p.hidden; document.querySelector('.jr-btn').setAttribute('aria-expanded', String(!p.hidden)); };

  /* ---------------- events ---------------- */
  const SEL = '[data-go],[data-open],[data-close],[data-act],[data-set],[data-toggle],[data-toast],[data-back]';
  function parseVal(v) { if (v === 'true') return true; if (v === 'false') return false; if (v !== '' && !isNaN(+v) && /^-?\d+(\.\d+)?$/.test(v)) return +v; return v; }
  document.addEventListener('click', e => {
    const el = e.target.closest(SEL);
    if (!el) return;
    if (el.type === 'submit' && el.closest('form')) return;
    e.preventDefault();
    const d = el.dataset;
    let changed = false;
    if (d.set) { d.set.split(';').forEach(p => { const [k, v] = p.split('='); U.set(k.trim(), parseVal(v)); }); changed = true; }
    if (d.toggle) { U.set(d.toggle, !U.get(d.toggle)); changed = true; }
    if (d.act) { if (!acts[d.act]) console.error('no act', d.act); else if (acts[d.act](el, e) !== false) changed = true; else changed = false; }
    if ('close' in d) close();
    if (d.open) { if (changed) renderScreen(cur, true); open(d.open, d.id); changed = false; }
    if (d.go) { closeJourneys(); go(d.go); changed = false; }
    if ('back' in d) { back(); changed = false; }
    if (d.toast) toast(d.toast, d.icon || 'checkCircle');
    if (changed) refresh();
    if (!leaving) save();
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target; if (f.dataset.act && acts[f.dataset.act]) { if (acts[f.dataset.act](f, e) !== false) refresh(); }
  });
  document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && acts[el.dataset.input]) acts[el.dataset.input](el, e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (ov) close(); else closeJourneys(); } });
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => { if (page) save(); });
  // back to a page the browser kept in memory: take the state the other pages changed
  window.addEventListener('pageshow', e => { if (!e.persisted || !page) return; leaving = false; restore(); route(); pendingToast(); });

  /* ---------------- audit ---------------- */
  // this page's screens and overlays (plus the core overlays it draws); every target is checked against
  // ROUTES, so a tap that opens another feature's page counts as wired
  function audit() {
    const own = list();
    const out = { page, screens: own.filter(n => screens[n]).length, overlays: own.filter(n => overlays[n]).length,
      coreOverlays: Object.keys(overlays).filter(n => overlays[n].core).length, missingTargets: [], deadTaps: [], renderErrors: [], forbidden: [] };
    const FORBID = /^(settings|sidebar|customize|upgrade|downloads|comment-.*)$/;
    Object.keys(screens).concat(Object.keys(overlays)).forEach(k => { if (FORBID.test(k)) out.forbidden.push(k); });
    const box = document.createElement('div');
    const TAP = 'button, a, [role=button], .chip, .btn, .icon-btn, .toggle-hit, .tap';
    const exists = n => !!R[n];
    const check = (name, html) => {
      box.innerHTML = html;
      box.querySelectorAll('[data-go]').forEach(n => { if (!exists(n.dataset.go)) out.missingTargets.push({ from: name, to: n.dataset.go, text: n.textContent.trim().slice(0, 30) }); });
      // an overlay shows over the page it is opened from, so it has to be drawn on this page
      box.querySelectorAll('[data-open]').forEach(n => { if (!overlays[n.dataset.open]) out.missingTargets.push({ from: name, to: n.dataset.open, text: exists(n.dataset.open) ? 'overlay drawn on another page' : 'overlay' }); });
      box.querySelectorAll('[data-act]').forEach(n => { if (!acts[n.dataset.act]) out.missingTargets.push({ from: name, to: 'act:' + n.dataset.act, text: n.textContent.trim().slice(0, 30) }); });
      box.querySelectorAll('a[href]').forEach(n => { const h = n.getAttribute('href'); if (h.startsWith('#') && !exists(parseHash(h).name)) out.missingTargets.push({ from: name, to: h, text: 'href' }); });
      box.querySelectorAll('form').forEach(f => { if (!f.dataset.act) out.deadTaps.push({ screen: name, text: 'form without data-act' }); });
      box.querySelectorAll(TAP).forEach(n => {
        if (n.matches(SEL + ',[data-inert]') || n.closest(SEL + ',[data-inert]') || (n.type === 'submit' && n.closest('form[data-act]')) || n.disabled) return;
        if (n.closest('a[href^="../"]')) return;   // a real link to another prototype (hub, booking link)
        out.deadTaps.push({ screen: name, text: (n.getAttribute('aria-label') || n.textContent).trim().replace(/\s+/g, ' ').slice(0, 40) });
      });
    };
    for (const [name, def] of Object.entries(screens)) {
      if (homeOf(name) !== page) out.missingTargets.push({ from: 'routes', to: name, text: `screen on ${page}, ROUTES says ${homeOf(name)}` });
      try { check(name, def.render(S)); } catch (e) { out.renderErrors.push(name + ': ' + e.message); }
      try { check(name + ':chrome', sidebar(def) + topbarDesk(def) + topbarPhone(def) + tabbar(def)); } catch (e) { out.renderErrors.push(name + ' chrome: ' + e.message); }
    }
    const keep = clone(S);   // onOpen may change S; put it back after
    for (const [name, def] of Object.entries(overlays)) {
      if (!R[name]) out.missingTargets.push({ from: 'routes', to: name, text: 'overlay not in ROUTES' });
      else if (!def.core && homeOf(name) !== page) out.missingTargets.push({ from: 'routes', to: name, text: `overlay on ${page}, ROUTES says ${homeOf(name)}` });
      if (!def.core && !screens[def.base]) out.missingTargets.push({ from: name, to: def.base, text: 'overlay base' });
      try { if (def.onOpen) def.onOpen(S); check('overlay:' + name, def.render(S)); } catch (e) { out.renderErrors.push(name + ': ' + e.message); }
    }
    Object.keys(keep).forEach(k => { S[k] = keep[k]; });
    journeys.forEach(j => j.steps.forEach(([k]) => { if (!exists(k)) out.missingTargets.push({ from: 'journeys', to: k, text: j.title }); }));
    check('journeys', journeysHTML());
    return out;
  }
  // this page's screens and its own overlays (a core overlay counts on its home page only, per ROUTES)
  function list() { return Object.keys(screens).concat(Object.keys(overlays).filter(n => !overlays[n].core || homeOf(n) === page)); }

  /* ---------------- boot ---------------- */
  // state = the files' defaults <- sessionStorage (fallback) <- the hash params
  function boot(feature) {
    page = feature;
    defaults = clone(S);
    restore();
    document.body.insertAdjacentHTML('beforeend', `<div id="layer"></div><div id="toasts" aria-live="polite"></div><div class="jr">${journeysHTML()}</div>`);
    route();
    pendingToast();
  }

  window.DASH = {
    S, U, ui: U, screen, overlay, state, acts, go, open, close, back, toast, refresh, boot, audit, journeys, list,
    all: () => Object.keys(R),
    get page() { return page; }, get current() { return cur; }, get overlayOpen() { return ov; },
  };
})();
