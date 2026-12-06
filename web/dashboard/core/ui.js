/* دورك shop dashboard: view helpers shared by the features (global U, also DASH.ui).
   Formatting (times, prices, avatars, pills, toggles), lookups into the live state, free slots,
   and the parts several features draw: the phone booking row (U.trow), late-arrival lookup,
   the activity kinds, and the small دورك header of the bare entry screens.
   U.acts holds the taps several features use (done, lateKeep, lateMove); core/app.js adds them
   to DASH.acts. The state itself is made in core/app.js and handed over with U.attach(S). */
(function () {
  const D = window.DATA;
  let S = null;

  const U = {
    S, D,
    attach(state) { S = state; U.S = state; },
    ico: (n, s = 20) => Ico(n, s),
    tt(min) { const h = Math.floor(min / 60), mi = min % 60; const h12 = ((h + 11) % 12) + 1; return `${h12}:${String(mi).padStart(2, '0')}`; },
    ap: min => (min < 12 * 60 ? 'ص' : 'م'),
    T(min, cls = '') { return `<span class="tm ${cls}"><span class="num">${U.tt(min)}</span> ${U.ap(min)}</span>`; },
    Tx: min => `${U.tt(min)} ${U.ap(min)}`,
    P: (n, cls = '') => `<span class="pr ${cls}"><span class="num">${n.toLocaleString('en-US')}</span> د.ل</span>`,
    N: n => `<span class="num">${n}</span>`,
    barber: id => S.barbers.find(b => b.id === id),
    svc: id => S.services.find(s => s.id === id),
    cust: id => S.customers.find(c => c.id === id),
    // today's bookings, then tomorrow / this week (S.later)
    bk: id => S.bookings.find(b => b.id === id) || S.later.find(b => b.id === id),
    av(c, size = 40, extra = '') {
      if (!c) return '';
      const st = `width:${size}px;height:${size}px`;
      if (c.art) return `<span class="av ${extra}" style="${st}">${Art.portrait(c.art)}</span>`;
      const ini = c.name.trim()[0];
      return `<span class="av av-ini ${extra}" style="${st};font-size:${Math.round(size * .36)}px">${ini}</span>`;
    },
    srcTag(src) {
      const m = { app: ['تطبيق', 'grid'], link: ['رابط', 'link'], walk: ['حضوري', 'walk'], phone: ['تلفون', 'phone'] }[src];
      return `<span class="src src-${src}">${Ico(m[1], 13)}${m[0]}</span>`;
    },
    stPill(st) {
      const m = { done: ['خلص', 'pill-mint', 'check'], chair: ['في الكرسي', 'pill-teal', 'scissors'], booked: ['محجوز', 'pill-line', 'clock'],
        pending: ['يحتاج تأكيد', 'pill-soft', 'hourglass'], noshow: ['غياب', 'pill-alert', 'x'], cancelled: ['ملغي', 'pill-alert', 'xCircle'] }[st];
      return `<span class="pill ${m[1]}">${Ico(m[2], 13)}${m[0]}</span>`;
    },
    meter(v, max, cls = '') { const p = Math.min(100, Math.round(v / max * 100)); return `<span class="meter ${cls}"><i style="width:${p}%"></i></span>`; },
    toggle(path, on, label = '') { return `<button class="toggle-hit" data-toggle="${path}" role="switch" aria-checked="${!!on}" aria-label="${label}"><span class="toggle ${on ? 'on' : ''}"></span></button>`; },
    get(path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), S); },
    set(path, v) { const ks = path.split('.'); const last = ks.pop(); const o = ks.reduce((o, k) => o[k], S); o[last] = v; },
    hint: () => `<div class="desk-hint m-only">${Ico('dashboard', 18)}<span>نسخة مختصرة للجوال. <b>النسخة الكاملة على الكمبيوتر</b></span></div>`,
    head(title, sub = '', actions = '') { return `<header class="vh"><div class="vh-t"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="vh-a">${actions}</div>` : ''}</header>`; },
    esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    // free slots for a barber today from now (or from opening when tomorrow), every 15 min
    free(bid, day = 'today', dur = 30, skipId = null) {
      const b = U.barber(bid); const out = [];
      const start = day === 'today' ? Math.ceil((S.now + 10) / 15) * 15 : b.from;
      for (let t = Math.max(start, b.from); t + dur <= b.to; t += 15) {
        if (day !== 'today') { if (![D.m(12), D.m(13, 30), D.m(16), D.m(17), D.m(19)].includes(t)) out.push(t); continue; }
        const clash = S.bookings.some(x => x.id !== skipId && x.b === bid && !['cancelled', 'noshow'].includes(x.st) && t < x.t + x.dur && x.t < t + dur)
          || S.blocks.some(k => k.dayKey === 0 && (k.who === bid || k.who === 'shop') && t < k.to && k.from < t + dur);
        if (!clash) out.push(t);
      }
      return out;
    },
    nextFree(bid) { const f = U.free(bid); return f.length ? f[0] : null; },
    unread: () => S.activity.filter(a => a.unread).length,

    // today's bookings that still count (today + bookings)
    live: () => S.bookings.filter(b => b.st !== 'cancelled'),
    // an open "I'm late" message for a booking (today, bookings, the booking panel)
    lateOf: b => S.activity.find(a => a.kind === 'late' && a.bk === b.id && !a.res),
    // activity kinds and "how long ago" (today's mini feed + activity)
    KIND: { late: ['timer', 'تأخير'], new: ['link', 'حجز جديد'], cancel: ['xCircle', 'إلغاء'], queue: ['queue', 'الطابور'], sms: ['sms', 'رسائل'], block: ['block', 'منع'] },
    ago(at) { const d = S.now - at; return d < 60 ? `${d} د` : `${Math.floor(d / 60)} س ${d % 60 ? 'و ' + (d % 60) + ' د' : ''}`; },
    // small دورك header on the bare entry screens, phone only (sign-in, barber login)
    brandTop: () => `<div class="en-top m-only">${Art.mark(44)}<b>دورك</b><small>لوحة المحل</small></div>`,

    // phone booking row (today on the phone, the barber's own day)
    trow(b, opts = {}) {
      const { ico, T, P, N, cust, svc, barber, srcTag, stPill } = U;
      const c = cust(b.c) || { name: '—' }, s = svc(b.svc);
      const late = U.lateOf(b);
      let act = '';
      if (b.st === 'pending') act = `<button class="round sm no" data-open="no-show" data-id="${b.id}" aria-label="غياب">${ico('x')}</button><button class="round sm ok" data-act="done" data-id="${b.id}" aria-label="تم">${ico('check')}</button>`;
      else if (b.st === 'chair') act = `<button class="round sm ok" data-act="done" data-id="${b.id}" aria-label="تم">${ico('check')}</button>`;
      else act = opts.pill === false ? '' : stPill(b.st);
      return `<div class="trow st-${b.st} ${b.src === 'walk' ? 'is-walk' : ''}">
      <button class="tr-stub" data-open="booking" data-id="${b.id}">${T(b.t)}<small>${N(b.dur)} د</small></button>
      <button class="tr-body tap" data-open="booking" data-id="${b.id}"><b>${c.name}${late ? ` <i class="late-tag">متأخر ${N(late.mins)} د</i>` : ''}</b><small>${s.name} · ${P(s.price)} ${opts.barber ? '· ' + barber(b.b).short : ''}</small>${srcTag(b.src)}</button>
      <span class="tr-act">${act}</span></div>`;
    },
  };

  /* ---------- taps several features share ---------- */
  U.acts = {
    // ✓ done: today, queue chairs, the booking panel, the barber's day
    done(el) {
      const b = U.bk(el.dataset.id); const prev = b.st; b.st = 'done';
      const c = U.cust(b.c); DASH.toast(`تمام · ${c.name.split(' ')[0]} خلص عند ${U.barber(b.b).short}`, 'checkCircle', () => { b.st = prev; });
      if (DASH.overlayOpen === 'booking') return true;
    },
    // a customer said they're late: keep the slot, or move them to the next free time
    lateKeep(el) { const a = S.activity.find(x => x.id === el.dataset.a); a.res = 'keep'; a.unread = false; const b = U.bk(a.bk); DASH.toast(`خلّينا دور ${U.cust(b.c).name.split(' ')[0]}. بعثناله: "نستنوك لين ${U.Tx(b.t + a.mins)}"`, 'checkCircle', () => { a.res = null; }); },
    lateMove(el) {
      const a = S.activity.find(x => x.id === el.dataset.a); const b = U.bk(a.bk); const old = b.t;
      const slot = U.free(b.b, 'today', b.dur, b.id).find(t => t >= old + a.mins + 5) || old + 30;
      b.t = slot; a.res = 'move'; a.unread = false; S.sms.used++;
      DASH.toast(`حرّكنا ${U.cust(b.c).name.split(' ')[0]} لـ ${U.Tx(slot)} وبعثناله رسالة`, 'swap', () => { b.t = old; a.res = null; S.sms.used--; });
    },
  };

  window.U = U;
})();
