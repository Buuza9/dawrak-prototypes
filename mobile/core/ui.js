/* دورك customer app: small HTML helpers shared by every screen file. All return strings.
   Tap wiring uses data attributes handled in app.js:
     data-go="screen"          navigate (location.hash)
     data-set="k=v;k2=v2"      set App.state (with data-go: before navigating; alone: re-render)
     data-toggle="key"         flip App.state[key] and re-render
     data-back[="fallback"]    go back (or to fallback when there is no history)
     data-toast="text"         show a toast (no navigation)
     data-act="name"           run App.acts[name](el) */
window.UI = (function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const attrs = (o = {}) => {
    let a = '';
    if (o.go) a += ` data-go="${o.go}"`;
    if (o.set) a += ` data-set="${o.set}"`;
    if (o.toggle) a += ` data-toggle="${o.toggle}"`;
    if (o.back !== undefined && o.back !== false) a += ` data-back="${o.back === true ? '' : o.back}"`;
    if (o.toast) a += ` data-toast="${esc(o.toast)}"`;
    if (o.act) a += ` data-act="${o.act}"`;
    if (o.label) a += ` aria-label="${esc(o.label)}"`;
    return a;
  };
  const ico = (n, s) => Ico(n, s);

  const price = (n, cls = '') => `<span class="${cls}"><span class="num">${n}</span> د.ل</span>`;
  const time = (t, p = '', cls = 't-time-m') => `<span class="${cls}"><span class="num">${t}</span>${p ? ` <small class="ampm">${p}</small>` : ''}</span>`;

  /* illustration box. kind: interior | fade | portrait | beard | storefront | map ; arg passed through */
  const art = (kind, arg, cls = '', style = '') => {
    const svg = kind === 'portrait' ? Art.portrait(arg) : kind === 'storefront' ? Art.storefront(arg && arg.name, arg && arg.v) : kind === 'map' ? Art.map(arg || {}) : Art[kind](arg);
    return `<div class="art ${cls}" style="${style}">${svg}</div>`;
  };
  const shopArt = (shop, cls = '', style = '', which = 'interior') => art(which, which === 'fade' ? shop.fade : shop.interior, cls, style);
  const avatar = (key, size = 44, extra = '') => `<div class="avatar" style="width:${size}px;height:${size}px;${extra}">${Art.portrait(key)}</div>`;

  /* friend-style top bar: round back button (right), centred title, optional end action (left) */
  const top = (title, o = {}) => {
    const backBtn = o.back === false ? '<span></span>' : `<button class="icon-btn"${attrs({ back: o.back ?? true, label: 'رجوع' })}>${ico('back')}</button>`;
    const end = o.end || '<span></span>';
    return `<header class="topbar">${backBtn}<h1>${title}</h1><div class="tb-end">${end}</div></header>`;
  };
  const iconBtn = (icon, o = {}) => `<button class="icon-btn ${o.cls || ''}"${attrs(o)}>${ico(icon)}</button>`;

  const btn = (label, o = {}) => `<button class="btn btn-${o.kind || 'primary'} ${o.block === false ? '' : 'btn-block'} ${o.size ? 'btn-' + o.size : ''} ${o.cls || ''}"${attrs(o)}>${o.icon ? ico(o.icon) : ''}<span>${label}</span></button>`;
  const chip = (label, o = {}) => `<button class="chip ${o.on ? 'on' : ''} ${o.cls || ''}"${attrs(o)}>${o.icon ? ico(o.icon) : ''}${label}</button>`;
  const pill = (label, kind = 'soft', icon) => `<span class="pill pill-${kind}">${icon ? ico(icon) : ''}${label}</span>`;
  const toggle = (key, on, label) => `<button class="toggle-hit" role="switch" aria-checked="${!!on}" data-toggle="${key}" aria-label="${esc(label || key)}"><span class="toggle ${on ? 'on' : ''}"></span></button>`;
  const conceptTag = (text = 'مفهوم') => `<span class="concept-tag" title="فكرة تحتاج قرار من الفريق">◇ ${text}</span>`;

  const secHead = (title, o = {}) => `<div class="sec-head"><h2>${title}</h2>${o.go || o.set || o.toast ? `<button class="link"${attrs(o)}>${o.link || 'عرض الكل'}</button>` : ''}</div>`;

  /* underline tabs: items = [{label, go}|{label, set}], active = index */
  const tabs = (items, active = 0) => `<nav class="utabs">${items.map((t, i) => `<button class="utab ${i === active ? 'on' : ''}"${attrs(t)}>${t.label}</button>`).join('')}</nav>`;

  const queueChip = (n, light) => n === 0
    ? `<span class="qchip free"><span class="live-dot"></span>فاضي توا</span>`
    : `<span class="qchip ${light ? 'light' : ''}"><span class="live-dot"></span>قدّامك <span class="num">${n}</span></span>`;
  const nextFree = t => `<span class="pill pill-line">${ico('clock')}أقرب وقت <span class="num">${t}</span></span>`;

  /* 2-column photo card for a shop (friend's grid card; ratings swapped for queue + next free) */
  const shopCard = (shop, o = {}) => {
    const fav = (App.state.favs || []).includes(shop.id);
    return `<div class="pcard">
      <button class="art" style="width:100%;height:${o.h || 150}px;border-radius:20px;display:block"${attrs({ go: o.go || 'shop', set: `shop=${shop.id}`, label: shop.name })}>${(o.which === 'fade' ? Art.fade(shop.fade) : Art.interior(shop.interior))}
        <span class="q-on-photo">${queueChip(shop.queue)}</span></button>
      <button class="heart ${fav ? 'on' : ''}"${attrs({ act: 'fav', label: 'مفضلة' })} data-shop="${shop.id}">${ico(fav ? 'heartFill' : 'heart')}</button>
      <button style="display:block;width:100%;text-align:right"${attrs({ go: o.go || 'shop', set: `shop=${shop.id}` })}>
        <h3>${shop.name}</h3><div class="sub">${shop.area} · <span class="num">${shop.km}</span> كم</div>
        <div class="meta"><span class="pill pill-line">${ico('clock')}<span class="num">${shop.nextFree}</span></span><span class="pill pill-line">من ${price(shop.from)}</span></div>
      </button></div>`;
  };

  const lrow = (icon, label, o = {}) => {
    const tag = o.toggle ? 'div' : 'button';
    const end = o.toggle ? toggle(o.toggle, o.on, label) : `<span class="l-end">${o.value || ''}${ico('chevL')}</span>`;
    return `<${tag} class="lrow ${o.cls || ''}"${o.toggle ? '' : attrs(o)}>${ico(icon)}<span class="l-label">${label}${o.sub ? `<span class="l-sub">${o.sub}</span>` : ''}</span>${end}</${tag}>`;
  };

  const empty = (artHtml, title, text, cta = '') => `<div class="empty"><div class="em-art">${artHtml}</div><h2>${title}</h2><p>${text}</p>${cta ? `<div style="width:100%;margin-top:14px">${cta}</div>` : ''}</div>`;

  /* pinned CTA area; pass button HTML. withTab=true keeps it above the floating tab bar */
  const cta = (html, withTab = false) => `<div class="cta-bar ${withTab ? 'with-tab' : ''}">${html}</div>`;

  return { esc, attrs, ico, price, time, art, shopArt, avatar, top, iconBtn, btn, chip, pill, toggle, conceptTag, secHead, tabs, queueChip, nextFree, shopCard, lrow, empty, cta };
})();

/* ---------- shared screen helpers ----------
   Helpers, state defaults and actions that more than one feature folder uses.
   Features read them with `const { … } = UI.kit;` and never load each other's files. */
(function () {
  const S = App.state;
  const { AREAS, CATS } = D.common;
  App.defaults({
    a_first: '',
    a_area: 'حي الأندلس',
    a_q: '',
    a_cat: '',
    a_free: false,
    a_from: 'a',
    b_two_who: 'son',
    b_two_svc: 'kids',
    b_party: 0,
    b_numtaken: false,
    c_from: 'live',
    c_bk: 'D-4821',
    c_gone: [],
    c_moved: {},
    c_ahead: 2,
    c_reason: 'ظروف',
    c_rslot: '4:30',
    c_saved: false,
    c_first: 'خالد',
  });

  const I = (n, s) => Ico(n, s);
  const N = (t, c = '') => `<span class="num${c ? ' ' + c : ''}">${t}</span>`;
  const esc = UI.esc;
  const B = D.barbers;
  const FIRST = () => S.a_first || D.user.first;
  const byKm = () => D.shopList.slice().sort((a, b) => a.km - b.km);
  const waitMin = q => Math.round(q * 1.5) * 5;
  const waitHtml = q => q === 0 ? 'فاضي توا' : `≈ ${N(waitMin(q))} د`;
  const isFree = sh => sh.open && sh.freeNow;
  /* drop every tap attribute so a copy of a screen can be shown as a picture (welcome phone, search backdrop) */
  const inert = html => html.replace(/\sdata-(go|set|act|toggle|back|toast)="[^"]*"/g, '').replace(/\srole="button"/g, '');
  const fmt = str => String(str).replace(/(\d[\d:.,]*)/g, '<span class="num">$1</span>');
  const shopOf = s => D.shops[s.shop] || D.shops.nader;
  const brb = id => D.barbers[id];
  const svcOf = s => D.svc(s.service) || D.svc('combo');
  const ampm = t => { const h = parseInt(t, 10); return h >= 10 && h <= 11 ? 'ص' : 'م'; };
  const toMin = t => { let [h, m] = t.split(':').map(Number); if (h < 10) h += 12; return h * 60 + m; };
  const fromMin = m => { let h = Math.floor(m / 60), mm = m % 60; if (h > 12) h -= 12; return `${h}:${String(mm).padStart(2, '0')}`; };
  const tm = (t, cls = '') => `<span class="b-tm ${cls}">${N(t)} <small>${ampm(t)}</small></span>`;
  const dayOf = k => D.days.find(d => d.key === k) || D.days[0];
  const dayLong = k => { const d = dayOf(k); return d.key === 'sat5' ? 'اليوم، السبت ' + N(d.d) + ' ' + d.m : d.key === 'sun6' ? 'بكرة، الأحد ' + N(d.d) + ' ' + d.m : d.wd + ' ' + N(d.d) + ' ' + d.m; };
  const dayShort = k => { const d = dayOf(k); return d.key === 'sat5' ? 'اليوم' : d.key === 'sun6' ? 'بكرة' : d.wd; };
  const barberName = id => id === 'any' ? 'أول حلاق يفضى' : (brb(id) || {}).name;
  const cta = html => `<div class="cta-bar b-cta">${html}</div>`;   /* sticky CTA (app.css .cta-bar scrolls with the view) */
  const page = (body, ctaHtml) => `<div class="b-fill"><div class="b-body">${body}</div>${ctaHtml ? cta(ctaHtml) : ''}</div>`;
  /* availability: deterministic per day + barber; today starts at 3:00 م (it is 2:40 م) */
  function slotsFor(day, barber) {
    const out = [];
    const start = day === 'sat5' ? 15 * 60 : 10 * 60, end = 21 * 60 + 30;
    const fri = dayOf(day).friday;
    for (let m = start; m <= end; m += 30) {
      if (fri && m >= 12 * 60 + 30 && m < 14 * 60) continue;   /* Friday prayer break */
      const t = fromMin(m);
      let h = 0; for (const c of day + barber + t) h = (h * 31 + c.charCodeAt(0)) % 997;
      let taken = h % 4 === 0;
      if (day === 'sat5' && barber === 'nader') taken = ['4:00', '5:30', '7:30', '8:30'].includes(t);
      if (['4:30', '10:00', '3:00'].includes(t) && (day === 'sat5' || day === 'sun6')) taken = false;
      if (barber === 'any') taken = taken && h % 8 === 0;
      out.push({ t, p: ampm(t), taken });
    }
    return out;
  }
  /* keep the shared selection valid for the chosen shop / barber / day */
  function ensure(s) {
    const sh = shopOf(s);
    if (s.barber !== 'any' && !sh.barbers.includes(s.barber)) s.barber = sh.barbers[0];
    if (!D.svc(s.service)) s.service = 'combo';
    if (!D.days.some(d => d.key === s.day)) s.day = 'sat5';
    const sl = slotsFor(s.day, s.barber);
    if (!sl.some(x => x.t === s.slot && !x.taken)) s.slot = (sl.find(x => !x.taken) || sl[0]).t;
  }
  /* remember horizontal scroll rows and the shop page's scroll between renders */
  const keep = {};
  function keepRows(el) {
    el.querySelectorAll('[data-keep]').forEach(n => {
      const k = n.dataset.keep;
      if (keep[k] != null) n.scrollLeft = keep[k];
      const on = n.querySelector('.on');
      if (on) {
        const a = on.getBoundingClientRect(), b = n.getBoundingClientRect();
        if (a.left < b.left + 8 || a.right > b.right - 8) n.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2);
      }
      n.addEventListener('scroll', () => { keep[k] = n.scrollLeft; }, { passive: true });
    });
  }
  /* ---------- small helpers ---------- */
  const sh = id => D.shops[id], br = id => D.barbers[id], sv = id => D.svc(id);
  const T = (t, p, cls = '') => `<span class="c-t ${cls}">${N(t)}<small>${p}</small></span>`;
  const allUp = () => D.bookings.upcoming.map(b => {
    const m = S.c_moved[b.id];
    if (!m) return b;
    const d = D.days.find(x => x.key === m.day) || D.days[1];
    return { ...b, day: d.wd, date: `${d.wd === 'اليوم' ? 'السبت' : d.wd} ${d.d} ديسمبر`, time: m.slot, ampm: 'م', moved: true, ahead: d.key === 'sat5' ? b.ahead : undefined };
  });
  const findBk = id => allUp().find(b => b.id === id) || D.bookings.upcoming[0];
  App.act('c_undoCancel', () => { S.c_gone = S.c_gone.filter(x => x !== S.c_bk); });

  UI.kit = { I, N, esc, B, FIRST, byKm, waitMin, waitHtml, isFree, inert, fmt, shopOf, brb, svcOf, ampm, toMin, fromMin, tm, dayOf, dayLong, dayShort, barberName, cta, page, slotsFor, ensure, keep, keepRows, sh, br, sv, T, allUp, findBk };
})();
