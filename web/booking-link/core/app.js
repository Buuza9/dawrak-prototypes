/* دورك public booking link (dawrak.ly/nader), core: router, shell, state, shared helpers, journeys menu and dead-end audit.
   One page per feature: booking/, ticket/, manage/, shop-states/, not-found/ each have an index.html that loads core plus their own
   files. A feature registers its screens here with BL.screen(name, def) and its actions with BL.act({ name(el) {...} }).
   Features link to each other only by screen name; core/routes.js says which page holds each screen.
   Crossing pages: go(name) for a screen of another page opens ../<feature>/index.html#<name>?<state>, where <state> is every
   state key that differs from the defaults (strings as is, numbers / arrays / objects as JSON, all encodeURIComponent'd).
   The full state is also kept in sessionStorage (dawrak.booking-link.state) as a fallback, and the screen stack in
   dawrak.booking-link.stack so data-back can return to a screen on another page. On boot: defaults <- sessionStorage <- hash,
   then the address is cleaned to #<name>.
   Tap wiring (data attributes, handled in onClick):
     data-go="screen"     navigate (hash change on this page, page change for another feature's screen)
     data-act="name"      run the registered action name(el), data-v carries a value; may be combined with data-go
     data-toast="text"    show a toast
     data-toggle="key"    flip S[key] and re-render
     data-back="fallback" go back one screen (even across pages), or to fallback when there is no previous screen
   Links to other prototypes are plain <a href="../...">.
   Screens: BL.list() (this page), BL.all() (every page); dead-end check: BL.audit(). */
(function (BL) {
  const { SHOP, EARLIEST, BARBERS, REAL, SERVICES, ADDONS, DAYS, PERIODS, PRAYER, TODAY_TAKEN, FORCE_FREE, defaultBooking } = BL.data;

  /* ---------------- lookups ---------------- */
  const bi = id => BARBERS.find(b => b.id === id) || BARBERS[0];
  const svc = id => SERVICES.find(s => s.id === id);
  const day = k => DAYS.find(d => d.k === k) || DAYS[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- time helpers ---------------- */
  const hm = m => { const h = Math.floor(m / 60), mm = m % 60; return { t: `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')}`, p: h < 12 ? 'ص' : 'م' }; };
  const T = (m, cls = '') => { const x = hm(m); return `<span class="tnw ${cls}"><span class="num">${x.t}</span> ${x.p}</span>`; };
  const Tplain = m => { const x = hm(m); return `${x.t} ${x.p}`; };
  const dayLabel = k => { const d = day(k); return `${d.wd} ${d.d} ديسمبر`; };
  const dayLabelHTML = k => { const d = day(k); return `${d.wd} <span class="num">${d.d}</span> ديسمبر`; };
  const price = n => `<span class="num">${n}</span> د.ل`;
  const mins = n => n >= 60 ? (n === 60 ? 'ساعة' : `ساعة و<span class="num">${n - 60}</span> د`) : `<span class="num">${n}</span> د`;
  const minWord = n => n > 10 ? 'دقيقة' : 'دقايق';
  const fmtPhone = d => d.length === 9 ? `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}` : d;

  /* slot status: 'free' | 'taken' | 'past' | 'prayer' */
  function slotStatus(barber, dk, m) {
    const d = day(dk);
    if (dk === 'sat5' && m < EARLIEST) return 'past';
    if (d.fri && m >= PRAYER[0] && m < PRAYER[1]) return 'prayer';
    if (FORCE_FREE[`${dk}:${barber}:${m}`]) return 'free';
    if (barber === 'any') return REAL.some(b => slotStatus(b, dk, m) === 'free') ? 'free' : 'taken';
    if (dk === 'sat5') return TODAY_TAKEN[barber].includes(m) ? 'taken' : 'free';
    const di = DAYS.findIndex(x => x.k === dk), bix = REAL.indexOf(barber);
    const h = (m * 7 + di * 53 + bix * 31 + (m * m) % 17) % 10;
    const busy = (dk === 'thu10' && m >= 1080) ? 6 : 3;
    return h < busy ? 'taken' : 'free';
  }
  const allSlots = () => { const a = []; for (let m = 600; m < 1320; m += 15) a.push(m); return a; };
  const freeSlots = (b, dk) => allSlots().filter(m => slotStatus(b, dk, m) === 'free');
  const nextFree = (b, dk = 'sat5') => freeSlots(b, dk)[0];
  const assign = (b, dk, m) => b !== 'any' ? b : REAL.find(x => slotStatus(x, dk, m) === 'free') || 'ahmed';

  /* ---------------- state ----------------
     One object for the whole session, so ticket, manage and the SMS preview share the same booking.
     Features read it as BL.state; reset() refills it in place. */
  const fresh = () => ({
    barber: 'any', svc: 'combo', addons: [], day: 'sat5', slot: 990, period: null,
    name: '', phone: '', errors: {}, bk: defaultBooking(),
    moveDay: 'sun6', moveSlot: 1020, movePeriod: null, late: 10, reasons: [], appNotify: false,
  });
  const S = fresh();
  function reset(o = fresh()) { Object.keys(S).forEach(k => delete S[k]); return Object.assign(S, o); }
  const total = (o = S) => { const s = svc(o.svc); let p = s.price, n = s.mins; o.addons.forEach(a => { const x = ADDONS.find(y => y.id === a); p += x.price; n += x.mins; }); return { p, n }; };
  const svcLine = o => [svc(o.svc).name, ...o.addons.map(a => ADDONS.find(y => y.id === a).name)].join(' + ');
  /* name and Libyan mobile check for the booking form (also clears field errors while typing) */
  function validate() {
    const e = {};
    if (S.name.trim().length < 2) e.name = 'اكتب اسمك، عشان الحلاق يعرفك لما توصل';
    let d = S.phone.replace(/\D/g, '');
    if (d.startsWith('00218')) d = d.slice(5); else if (d.startsWith('218')) d = d.slice(3);
    if (d.startsWith('0')) d = d.slice(1);
    if (!d) e.phone = 'نحتاجو رقمك عشان نبعتولك التأكيد والتذكير';
    else if (!/^9[1-5]\d{7}$/.test(d)) e.phone = 'الرقم الليبي يبدا بـ 91 أو 92 أو 94 ويكون 9 أرقام';
    return { e, d };
  }

  /* ---------------- tiny UI helpers (shared by the features, exposed as BL.ui) ---------------- */
  const ico = (n, s) => Ico(n, s);
  const avatar = (key, size) => `<div class="avatar" style="width:${size}px;height:${size}px">${Art.portrait(key)}</div>`;
  const concept = () => `<span class="concept-tag" title="فكرة تحتاج قرار من الفريق">◇ مفهوم</span>`;
  const markTile = (size = 26) => Art.mark(size, '#e6b13a', '#13453b');
  const topbar = (title, back, end = '') => `<header class="topbar"><button class="icon-btn" data-go="${back}" aria-label="رجوع">${ico('back')}</button><h1>${title}</h1><div class="tb-end">${end || `<span class="shopdot" title="${SHOP.name}">${markTile(24)}</span>`}</div></header>`;
  const ctaBar = (btn, sum = '') => `<div class="cta-bar">${sum ? `<div class="cta-sum">${sum}</div>` : ''}${btn}</div>`;
  const yellow = (label, attrs, icon = 'chevL', type = 'button') => `<button type="${type}" class="btn btn-primary btn-block" ${attrs}><span>${label}</span>${icon ? ico(icon) : ''}</button>`;
  const ra = (icon, label, toastMsg) => `<button class="ra" data-toast="${esc(toastMsg)}"><span class="rc">${ico(icon)}</span>${label}</button>`;
  const qchip = (n = 3) => `<span class="qchip"><span class="live-dot"></span>توا في المحل: قدّامك <span class="num">${n}</span></span>`;

  const hero = (opts = {}) => `<div class="hero ${opts.short ? 'short' : ''}">
      <div class="art">${opts.art || Art.fade(0)}</div>${opts.dim ? '<div class="dim"></div>' : ''}
      <div class="hb"><span class="brand-badge"><span class="bm">${markTile(22)}</span>دورك</span>
        <button class="icon-btn on-photo" data-toast="نسخنا الرابط: dawrak.ly/nader" aria-label="مشاركة الرابط">${ico('share')}</button></div>
    </div>`;
  const shopHead = (seam, openLine) => `
      <span class="seam ${seam.cls || ''}">${seam.html}</span>
      <h1 class="shop-name">${SHOP.name}</h1>
      <p class="shop-tag">${SHOP.tag}</p>
      <div class="meta-rows">
        <div class="mr">${ico('pin')}<span>${SHOP.area}</span></div>
        <div class="mr">${ico('clock')}${openLine}</div>
      </div>`;

  /* the booking ticket (signature shape) */
  function ticket(bk, o = {}) {
    const b = bi(bk.barber), tt = total(bk);
    const pill = bk.status === 'cancelled' ? '' : bk.late ? `<span class="pill pill-dark-yellow status-pill">${ico('clock')}متأخر <span class="num">${bk.late}</span> د</span>`
      : bk.old ? `<span class="pill pill-dark-yellow status-pill">${ico('refresh')}موعد جديد</span>` : `<span class="pill pill-dark-yellow status-pill">${ico('check')}مؤكد</span>`;
    const rel = day(bk.day).rel;
    return `<div class="ticket tk ${bk.status === 'cancelled' ? 'cancelled' : ''}" style="position:relative">
      ${bk.status === 'cancelled' ? '<span class="stamp">ملغي</span>' : ''}
      <div class="tk-head">
        <div class="th-top"><span class="th-mark">${markTile(24)}</span><div><div class="th-shop">${SHOP.name}</div><div class="th-area">${SHOP.area}</div></div>${pill}</div>
        <div class="th-date">${ico('calendar', 18)}<span>${rel ? rel + ' · ' : ''}${dayLabelHTML(bk.day)}</span></div>
        <div class="th-time"><span class="num">${hm(bk.slot).t}</span><span class="ampm">${hm(bk.slot).p}</span></div>
        ${bk.old ? `<div class="th-old">${ico('refresh', 14)}كان: <s>${dayLabelHTML(bk.old.day)} · ${T(bk.old.slot)}</s></div>` : ''}
      </div>
      <div class="ticket-perf"></div>
      <div class="tk-body">
        <div class="tb-rows">
          <div class="tbr"><span>الحلاق</span><b class="who">${avatar(b.art || 'nader', 26)}${b.name}</b></div>
          <div class="tbr"><span>الخدمة</span><b>${svcLine(bk)}</b></div>
          <div class="tbr"><span>المدة</span><b>${mins(tt.n)}</b></div>
          <div class="tbr"><span>المجموع</span><b>${price(tt.p)} · الدفع في المحل</b></div>
        </div>
        ${o.noCode ? '' : `<div class="tb-code"><div class="qr">${Art.qr(bk.code, 66)}</div><div class="grow"><div class="ck">كود الحجز · ورّيه في المحل</div><div class="cv num">${bk.code}</div></div></div>`}
      </div>
    </div>`;
  }

  /* day pills + period tabs + slot grid (used by booking and reschedule) */
  function timePicker(barber, dk, sel, per, prefix) {
    const pills = DAYS.map(d => {
      const n = freeSlots(barber, d.k).length, on = d.k === dk;
      return `<button class="day ${on ? 'on' : ''}" data-act="${prefix}day" data-v="${d.k}" aria-pressed="${on}">
        <span class="dw">${d.fri ? ico('mosque') : ''}${d.rel || d.wd}</span><span class="dd"><span class="num">${d.d}</span> ديسمبر</span>
        <span class="df ${n ? '' : 'none'}">${n ? `<span class="num">${n}</span> فاضي` : 'مليان'}</span></button>`;
    }).join('');
    const pk = per || defaultPeriod(barber, dk, sel);
    const P = PERIODS.find(p => p.k === pk);
    const tabs = PERIODS.map(p => {
      const list = allSlots().filter(m => m >= p.from && m < p.to);
      const free = list.filter(m => slotStatus(barber, dk, m) === 'free').length;
      const gone = list.every(m => slotStatus(barber, dk, m) === 'past');
      return `<button class="per ${p.k === pk ? 'on' : ''} ${gone ? 'gone' : ''}" data-act="${prefix}per" data-v="${p.k}" ${gone ? 'data-gone="1"' : ''}>${p.name}<small>${gone ? 'فات' : `<span class="num">${free}</span> فاضي`}</small></button>`;
    }).join('');
    let prayerDone = false;
    const cells = allSlots().filter(m => m >= P.from && m < P.to).map(m => {
      const st = slotStatus(barber, dk, m);
      if (st === 'past') return '';
      if (st === 'prayer') { if (prayerDone) return ''; prayerDone = true; return `<button class="slot prayer" data-toast="المحل يقفل وقت صلاة الجمعة، ويرجع يفتح 2:00 م">${ico('mosque')}<span>استراحة صلاة الجمعة · <span class="num">12:30</span> – <span class="num">2:00</span> م</span></button>`; }
      const x = hm(m);
      if (st === 'taken') return `<button class="slot taken" data-toast="الوقت هذا محجوز، اختار وقت ثاني" aria-label="${x.t} محجوز"><span class="num">${x.t}</span></button>`;
      return `<button class="slot ${sel === m ? 'on' : ''}" data-act="${prefix}slot" data-v="${m}" aria-pressed="${sel === m}"><span class="num">${x.t}</span></button>`;
    }).join('');
    const pastNote = dk === 'sat5' ? `<div class="note-line">${ico('info')}<span>اليوم: أول وقت ${T(EARLIEST)}، لأن الحجز لازم يكون قبل ساعة على الأقل.</span></div>` : '';
    const fri = day(dk).fri ? `<div class="fri-card"><div class="fa">${Art.mosque()}</div><div><b>الجمعة: المحل يقفل وقت الصلاة</b><span>من <span class="num">12:30</span> لين <span class="num">2:00</span> م، وباقي اليوم عادي.</span></div></div>` : '';
    return `<h2 class="h-sec">التاريخ <small>ديسمبر <span class="num">2026</span></small></h2>
      <div class="days">${pills}</div>${fri}
      <h2 class="h-sec">الوقت <small>كل <span class="num">15</span> دقيقة</small></h2>
      <div class="periods">${tabs}</div>
      <div class="slots">${cells || `<div class="hint" style="grid-column:1/-1">${ico('info')}<span>ما فيش أوقات فاضية في ${P.name}. جرّب فترة ثانية.</span></div>`}</div>
      <div class="legend"><span><i></i>فاضي</span><span><i class="t"></i>محجوز</span><span><i class="s"></i>اختيارك</span></div>${pastNote}`;
  }
  function defaultPeriod(barber, dk, sel) {
    if (sel != null) { const p = PERIODS.find(p => sel >= p.from && sel < p.to); if (p) return p.k; }
    const f = nextFree(barber, dk);
    const p = f != null && PERIODS.find(p => f >= p.from && f < p.to);
    return p ? p.k : 'ashiya';
  }

  /* "the app is coming soon" sheet (from the ticket and from the not-found page).
     appHref: when set, the store buttons are links into the customer app prototype instead of toasts. */
  const appSheet = (back, appHref) => () => `
    <div class="app-hero">${Art.logo(120)}<span class="pill pill-yellow soon">قريبًا</span><button class="icon-btn on-photo sh-x" data-go="${back}" aria-label="إغلاق">${ico('x')}</button></div>
    <h2 style="margin-top:16px">التطبيق جاي قريبًا</h2>
    <p class="sh-sub">نفس الحجز، بس أسهل: تحجز في أي محل في طرابلس وتعرف دورك قبل ما تطلع من الحوش.</p>
    <div class="benefits">
      <div class="bf"><span class="bi">${ico('bell')}</span><span><b>تذكير مجاني</b>إشعار بدل SMS، وما يكلّف المحل شي.</span></div>
      <div class="bf"><span class="bi">${ico('queue')}</span><span><b>دورك لحظة بلحظة</b>"دورك جاي، اطلع توا" قبل ما يوصلك الدور.</span></div>
      <div class="bf"><span class="bi">${ico('refresh')}</span><span><b>عاود حجزك بضغطتين</b>نفس الحلاق ونفس القصّة.</span></div>
    </div>
    <div class="stores">
      ${appHref ? `<a class="store" href="${appHref}">${ico('lockScreen')}<span>Download on the<b>App Store</b></span></a>
      <a class="store" href="${appHref}">${ico('play')}<span>GET IT ON<b>Google Play</b></span></a>` : `<button class="store" data-toast="جاي قريبًا على App Store">${ico('lockScreen')}<span>Download on the<b>App Store</b></span></button>
      <button class="store" data-toast="جاي قريبًا على Google Play">${ico('play')}<span>GET IT ON<b>Google Play</b></span></button>`}
    </div>
    <button class="toggle-row" data-toggle="appNotify" role="switch" aria-checked="${S.appNotify}"><span class="tr-t">بلّغني لما ينزل التطبيق<small>رسالة وحدة على نفس رقمك، وبس.</small></span><span class="toggle ${S.appNotify ? 'on' : ''}"></span></button>
    <div class="sh-actions"><button class="btn btn-ghost btn-block" data-go="${back}">رجوع</button></div>`;

  /* ---------------- screens and actions (registered by the feature files) ---------------- */
  const screens = {};
  const screen = (name, def) => {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error('bad screen name ' + name);
    if (/^(settings|sidebar|customize|upgrade|downloads|comment-.*)$/.test(name)) throw new Error('reserved screen name ' + name);
    screens[name] = def;
  };
  const acts = {
    cal() { toast(`انضاف للتقويم: ${dayLabel(S.bk.day)} ${Tplain(S.bk.slot)}`, 'calendar'); },
  };
  const act = (map, fn) => {
    if (typeof map === 'string') map = { [map]: fn };
    Object.entries(map).forEach(([k, f]) => { if (acts[k]) throw new Error('duplicate action ' + k); acts[k] = f; });
  };

  /* ---------------- router + rendering ---------------- */
  let frameEl, vpEl, viewsEl, overlayEl, addrEl, current = null, currentBase = null;
  const order = name => Object.keys(screens).indexOf(name);
  const ROUTES = window.ROUTES || {};
  const KEY = 'dawrak.booking-link.state', STACK = 'dawrak.booking-link.stack';
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off: the hash still carries the state */ } },
  };
  const save = () => store.set(KEY, S);
  const pageOf = name => ROUTES[name] && ROUTES[name][0];

  /* state <-> hash params: only keys that differ from the defaults travel; field errors never do */
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function stateParams() {
    const d = fresh();
    return Object.keys(S).filter(k => k !== 'errors' && !eq(S[k], d[k]))
      .map(k => `${k}=${encodeURIComponent(typeof S[k] === 'string' ? S[k] : JSON.stringify(S[k]))}`).join('&');
  }
  function readParams(q) {
    const d = fresh(), o = {};
    q.split('&').filter(Boolean).forEach(p => {
      const i = p.indexOf('='), k = decodeURIComponent(i < 0 ? p : p.slice(0, i)), v = i < 0 ? '' : decodeURIComponent(p.slice(i + 1));
      if (typeof d[k] === 'string') o[k] = v;
      else { try { o[k] = JSON.parse(v); } catch (e) { o[k] = v; } }
    });
    return o;
  }
  const splitHash = h => { const i = h.indexOf('?'); return i < 0 ? [h, ''] : [h.slice(0, i), h.slice(i + 1)]; };

  /* open another feature's page; the state rides along in the hash */
  function leave(name, replace) {
    save();
    const q = stateParams(), url = `../${pageOf(name)}/index.html#${name}${q ? '?' + q : ''}`;
    if (replace) location.replace(url); else location.href = url;
  }
  function go(name) {
    if (!screens[name] && ROUTES[name]) { closeJourneys(); leave(name); return; }
    if (location.hash.slice(1) === name) show(name, true); else location.hash = name;
  }
  /* back one screen, across pages too (the stack lives in sessionStorage) */
  function back(fallback) {
    const st = store.get(STACK) || [];
    if (st.length > 1) history.back();
    else go(fallback || (screens[current] && (screens[current].parent || screens[current].overlay)) || 'book');
  }
  function track(name) {
    const st = store.get(STACK) || [];
    if (st[st.length - 2] === name) st.pop(); else if (st[st.length - 1] !== name) st.push(name);
    store.set(STACK, st.slice(-60));
  }
  /* a hash for this page: apply its params, clean the address, show. Another page's screen: move there with the same hash. */
  function route() {
    const [name, q] = splitHash(location.hash.slice(1));
    if (name && !screens[name] && ROUTES[name]) { location.replace(`../${pageOf(name)}/index.html${location.hash}`); return false; }
    if (q) reset(Object.assign({}, S, readParams(q)));
    let target = name;
    if (!screens[name]) {
      if (name || !Object.keys(screens).length) target = 'book';  /* unknown name: the shop page, as before */
      else target = Object.keys(screens)[0];                       /* no hash: this page's first screen */
      if (!screens[target]) { leave(target, true); return false; }
    }
    if (location.hash !== '#' + target) history.replaceState(null, '', '#' + target);
    show(target);
    return true;
  }

  function toast(msg, icon = 'checkCircle') {
    vpEl.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.innerHTML = Ico(icon) + `<span>${msg}</span>`;
    vpEl.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 2100);
    setTimeout(() => t.remove(), 2500);
  }

  function setAddr(def) {
    if (!addrEl) return;
    const bar = addrEl.querySelector('.bar');
    if (def.url === null) { bar.className = 'bar sms'; bar.innerHTML = Ico('sms') + '<span>رسائل · معاينة</span>'; return; }
    bar.className = 'bar';
    bar.innerHTML = Ico('lock') + `<span>dawrak.ly<span class="path">/${def.url}</span></span>`;
  }

  function show(name, same) {
    let def = screens[name];
    if (!def) { name = Object.keys(screens)[0]; def = screens[name]; }
    if (def.enter && !same) def.enter();
    const baseName = def.overlay || name;
    const baseDef = screens[baseName];
    if (baseName !== currentBase || same || !def.overlay) {
      const old = viewsEl.querySelector('.view:not(.leave)');
      const reuse = old && baseName === currentBase && !!screens[current] && !!screens[current].overlay;
      if (reuse) { renderView(old, baseDef); }
      else {
        const v = document.createElement('div');
        v.className = 'view';
        const back = current && (screens[current].parent === name || (screens[current].overlay === name));
        const dir = !old || same ? 'fade' : back || order(name) < order(currentBase) ? 'back' : 'fwd';
        v.classList.add('enter-' + dir);
        viewsEl.appendChild(v);
        renderView(v, baseDef);
        if (old) { old.classList.add('leave'); setTimeout(() => old.remove(), 320); }
      }
      currentBase = baseName;
    }
    overlayEl.innerHTML = def.overlay ? overlayHtml(def) : '';
    current = name;
    setAddr(def);
    document.title = def.overlay || name.startsWith('book') || name === 'ticket' ? `${SHOP.name} · احجز دورك` : `${SHOP.name} · ${def.title.replace(/^[\w\s·]+· /, '')}`;
    closeJourneys();
    track(name);
    save();
  }
  function renderView(v, def) { v.innerHTML = def.render(); bindInputs(v); }
  function overlayHtml(def) { return `<div class="scrim" data-go="${def.overlay}" aria-label="إغلاق"></div><div class="sheet" role="dialog" aria-modal="true">${def.render()}</div>`; }
  function render() {
    const def = screens[current]; if (!def) return;
    const v = viewsEl.querySelector('.view:not(.leave)');
    if (v) {
      const sc = v.querySelector('.scroll'), st = sc ? sc.scrollTop : 0;
      const days = v.querySelector('.days'), dl = days ? days.scrollLeft : 0;
      renderView(v, screens[currentBase]);
      const sc2 = v.querySelector('.scroll'); if (sc2) sc2.scrollTop = st;
      const d2 = v.querySelector('.days'); if (d2) d2.scrollLeft = dl;
    }
    if (def.overlay) {
      const sh = overlayEl.querySelector('.sheet'), sst = sh ? sh.scrollTop : 0;
      overlayEl.innerHTML = overlayHtml(def);
      overlayEl.querySelectorAll('.scrim,.sheet').forEach(n => n.style.animation = 'none');
      const sh2 = overlayEl.querySelector('.sheet'); if (sh2) sh2.scrollTop = sst;
    }
  }
  function bindInputs(root) {
    root.querySelectorAll('[data-bind]').forEach(inp => inp.addEventListener('input', () => {
      S[inp.dataset.bind] = inp.value;
      if (S.errors[inp.dataset.bind]) { /* clear the error as soon as the field is fixed */
        const { e } = validate();
        if (!e[inp.dataset.bind]) { delete S.errors[inp.dataset.bind]; const f = inp.closest('.field'); f.classList.remove('err'); const n = f.parentNode.querySelector('.ferr'); if (n) n.remove(); inp.setAttribute('aria-invalid', 'false'); }
      }
    }));
  }

  function onClick(e) {
    const el = e.target.closest('[data-go],[data-act],[data-toast],[data-toggle],[data-back]');
    if (!el || el.tagName === 'FORM' || !vpEl.contains(el)) return;
    e.preventDefault();
    if (el.dataset.act && acts[el.dataset.act]) { acts[el.dataset.act](el, e); if (!el.dataset.go) return; }
    if (el.dataset.toggle) { S[el.dataset.toggle] = !S[el.dataset.toggle]; toast(S[el.dataset.toggle] ? 'تمام، نبلّغك لما ينزل' : 'لغينا التنبيه', S[el.dataset.toggle] ? 'bell' : 'bellOff'); render(); return; }
    if (el.dataset.toast) toast(el.dataset.toast);
    if (el.dataset.go) go(el.dataset.go);
    else if (el.dataset.back != null) back(el.dataset.back);
  }
  function onSubmit(e) {
    const f = e.target.closest('form'); if (!f) return;
    e.preventDefault();
    if (f.dataset.act && acts[f.dataset.act]) acts[f.dataset.act](f, e);
  }

  /* ---------------- journeys menu ---------------- */
  const journeys = [
    { n: 1, title: 'احجز موعد', sub: 'الحلاق ← الخدمة ← الوقت ← التأكيد ← التذكرة', start: 'book', act: 'gobook' },
    { n: 2, title: 'إدارة الحجز من الـ SMS', sub: 'الرسالة ← حجزك ← غيّر الموعد / تأخرت / ألغِ', start: 'sms' },
    { n: 3, title: 'المحل مقفل اليوم', sub: 'يفتح بكرة 10:00 ص ← احجز لبكرة', start: 'closed' },
    { n: 4, title: 'اليوم مليان', sub: 'أقرب وقت بكرة، أو تعال للطابور', start: 'full' },
    { n: 5, title: 'الحجز أونلاين موقف', sub: 'رقم المحل والواتساب', start: 'paused' },
    { n: 6, title: 'رابط غلط', sub: 'الرابط مش موجود ← تقصد استوديو نادر؟', start: 'notfound' },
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
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeJourneys(); });
  }
  function openJourneys() {
    const groups = {};  /* every screen of every page, from core/routes.js */
    Object.entries(ROUTES).forEach(([k, [, title, group]]) => (groups[group] = groups[group] || []).push(`<button data-jgo="${k}"><span>${title}</span><code>#${k}</code></button>`));
    jmEl.innerHTML = `<div class="jm-scrim" data-jclose></div><div class="jm-panel" role="dialog" aria-label="الرحلات">
      <div class="row between"><h2>الرحلات</h2><span class="row gap-6"><a class="jm-hub" href="../../../index.html">كل النماذج</a><button class="icon-btn" data-jclose aria-label="إغلاق">${Ico('x')}</button></span></div>
      <p class="t-body-s muted" style="margin:2px 0 10px">رابط الحجز العام (dawrak.ly/nader). ابدأ أي رحلة من أولها.</p>
      ${journeys.map(j => `<button class="jm-j" data-jgo="${j.start}" data-jreset><span class="jm-n">${j.n}</span><span><span class="jm-t">${j.title}</span><br><span class="jm-s">${j.sub}</span></span></button>`).join('')}
      <details><summary>كل الشاشات (${Object.keys(ROUTES).length})</summary><div class="jm-all">${Object.entries(groups).map(([g, list]) => `<div class="jm-grp">${g}</div>${list.join('')}`).join('')}</div></details></div>`;
    jmEl.classList.add('open');
    jmEl.onclick = e => {
      const g = e.target.closest('[data-jgo]');
      if (g) { if (g.hasAttribute('data-jreset')) reset(); closeJourneys(); go(g.dataset.jgo); return; }
      if (e.target.closest('[data-jclose]')) closeJourneys();
    };
  }
  function closeJourneys() { if (jmEl) jmEl.classList.remove('open'); }

  /* ---------------- audit: every tappable thing must lead somewhere ---------------- */
  function audit() {
    const saved = JSON.stringify(S);
    const out = { screens: Object.keys(screens).length, missingTargets: [], deadTaps: [], badHashLinks: [], renderErrors: [], yellowCount: [] };
    const box = document.createElement('div');
    const TAP = 'button, a, [role=button], [role=switch], .chip, .btn, .icon-btn, .slot, .day, .per, .svc, .bcard, .ra, .lrow';
    const WIRED = '[data-go],[data-act],[data-toast],[data-toggle],[data-back]';
    const OTHER_PROTOTYPE = 'a[href^="../"]';  /* plain links into the other prototypes (customer app, hub) */
    for (const [name, def] of Object.entries(screens)) {
      try { if (def.enter) def.enter(); box.innerHTML = (def.overlay ? screens[def.overlay].render() : '') + def.render(); } catch (e) { out.renderErrors.push(name + ': ' + e.message); continue; }
      box.querySelectorAll('[data-go]').forEach(n => { if (!ROUTES[n.dataset.go]) out.missingTargets.push({ from: name, to: n.dataset.go, text: n.textContent.trim().slice(0, 30) }); });
      box.querySelectorAll('[data-back]').forEach(n => { if (n.dataset.back && !ROUTES[n.dataset.back]) out.missingTargets.push({ from: name, to: 'back:' + n.dataset.back }); });
      box.querySelectorAll('[data-act]').forEach(n => { if (!acts[n.dataset.act]) out.missingTargets.push({ from: name, to: 'act:' + n.dataset.act }); });
      box.querySelectorAll('a[href^="#"]').forEach(n => { const h = splitHash(n.getAttribute('href').slice(1))[0]; if (!ROUTES[h]) out.badHashLinks.push({ from: name, href: '#' + h }); });
      box.querySelectorAll('form').forEach(f => { if (!f.dataset.act || !acts[f.dataset.act]) out.deadTaps.push({ screen: name, text: 'form without handler' }); });
      box.querySelectorAll(TAP).forEach(n => {
        if (n.matches(WIRED) || n.closest(WIRED) || n.matches(OTHER_PROTOTYPE) || (n.type === 'submit' && n.closest('form[data-act]')) || n.disabled) return;
        out.deadTaps.push({ screen: name, text: (n.getAttribute('aria-label') || n.textContent).trim().replace(/\s+/g, ' ').slice(0, 40) });
      });
      if (def.overlay && !screens[def.overlay]) out.missingTargets.push({ from: name, to: def.overlay, text: 'overlay base' });
      const y = def.render().match(/btn-primary/g); if (y && y.length > 1) out.yellowCount.push({ screen: name, yellow: y.length });
      reset(JSON.parse(saved));
    }
    journeys.forEach(j => { if (!ROUTES[j.start]) out.missingTargets.push({ from: 'journeys', to: j.start, text: j.title }); });
    /* this page's screens must be listed in core/routes.js under this folder, with the same title */
    const page = location.pathname.split('/').slice(-2)[0];
    Object.entries(screens).forEach(([k, d]) => { if (!ROUTES[k] || ROUTES[k][0] !== page || ROUTES[k][1] !== d.title) out.missingTargets.push({ from: 'routes', to: k, text: ROUTES[k] ? 'wrong folder or title' : 'not in core/routes.js' }); });
    return out;
  }

  /* ---------------- boot ---------------- */
  function boot() {
    /* another feature's screen in the hash (old link, typed address): open its page before drawing anything */
    const first = splitHash(location.hash.slice(1))[0];
    if (first && !screens[first] && ROUTES[first]) { location.replace(`../${pageOf(first)}/index.html${location.hash}`); return; }
    reset(Object.assign(fresh(), store.get(KEY) || {}));  /* defaults <- sessionStorage; route() then applies the hash params */
    document.body.insertAdjacentHTML('afterbegin', `<div class="stage">
      <div class="frame" id="frame">
        <div class="addr" aria-hidden="true"><span class="dots"><i></i><i></i><i></i></span><span class="bar"></span><span style="width:46px"></span></div>
        <div class="vp" id="vp"><div class="views" id="views"></div><div id="overlay"></div></div>
      </div>
      <aside class="poster" aria-label="ملصق الـ QR في المحل">
        <div class="p-logo">${Art.logo(84)}</div>
        <h3>احجز دورك بدون انتظار</h3><p>${SHOP.name} · ${SHOP.area}</p>
        <div class="p-qr">${Art.qr('nader', 134)}</div>
        <div class="p-url">dawrak.ly/nader</div>
        <div class="p-cap">الملصق اللي في المحل. امسحه بالجوال وتفتح الصفحة اللي جنبه.</div>
      </aside>
    </div>`);
    frameEl = document.getElementById('frame');
    vpEl = document.getElementById('vp');
    viewsEl = document.getElementById('views');
    overlayEl = document.getElementById('overlay');
    addrEl = frameEl.querySelector('.addr');
    vpEl.addEventListener('click', onClick);
    vpEl.addEventListener('submit', onSubmit);
    addEventListener('hashchange', route);
    /* back to a page kept in the browser's memory: take the latest state from sessionStorage */
    addEventListener('pageshow', e => { if (e.persisted && current) { reset(Object.assign(fresh(), store.get(KEY) || {})); show(current, true); } });
    buildJourneys();
    route();
  }

  const find = sel => viewsEl.querySelector('.view:not(.leave) ' + sel);
  BL.ui = { ico, esc, bi, svc, day, hm, T, Tplain, dayLabel, dayLabelHTML, price, mins, minWord, fmtPhone,
    slotStatus, allSlots, freeSlots, nextFree, assign, total, svcLine, validate,
    avatar, concept, markTile, topbar, ctaBar, yellow, ra, qchip, hero, shopHead, ticket, appSheet, timePicker };
  Object.assign(BL, { boot, list: () => Object.keys(screens), all: () => Object.keys(ROUTES), audit, go, back, toast, render, find, screen, act, screens, state: S, reset });
})(window.BL);
