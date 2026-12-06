/* دورك dashboard · bookings: the list for today / tomorrow / the week (36 / 47).
   The booking it opens (detail panel 71, move, cancel) opens from today, the queue, the activity and the
   barber's day too, so those sheets live in core/overlays.js. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, srcTag, stPill, barber, svc, cust, head, live, lateOf } = U;
  const A = DASH.acts;
  DASH.state({ bk: { day: 'today', st: 'all', b: 'all' } });   // list filters
  const today = () => S.bookings.slice().sort((a, b) => a.t - b.t);

  /* ---------- Bookings ---------- */
  function bkRow(b) {
    const c = cust(b.c) || { name: '—', ph: '' }, s = svc(b.svc), late = lateOf(b);
    return `<button class="bkrow ticket-row st-${b.st}" data-open="booking" data-id="${b.id}" data-name="${c.name}">
      <span class="bk-stub">${T(b.t)}<small>${N(b.dur)} د</small></span>
      <span class="bk-who">${av(c, 40)}<span><b>${c.name}${late ? ` <i class="late-tag">متأخر ${N(late.mins)} د</i>` : ''}</b>${c.ph ? `<small class="num ph">${c.ph}</small>` : '<small>بدون رقم</small>'}</span></span>
      <span class="bk-svc"><b>${s.name}</b><small>مع ${barber(b.b).short}</small></span>
      <span class="bk-src">${srcTag(b.src)}</span>
      <span class="bk-pr">${P(s.price)}</span>
      <span class="bk-st">${stPill(b.st)}</span>
      <span class="bk-ch">${ico('chevL', 18)}</span></button>`;
  }
  function bookingsList() {
    const f = S.bk;
    const okSt = b => f.st === 'all' || (f.st === 'up' ? ['booked', 'pending'].includes(b.st) : b.st === f.st);
    const okB = b => f.b === 'all' || b.b === f.b;
    if (f.day === 'today') {
      const rows = today().filter(b => okSt(b) && okB(b));
      const out = []; let nowDone = false;
      rows.forEach(b => { if (!nowDone && b.t > S.now) { out.push(`<div class="nowrow"><span>توا ${T(S.now)}</span></div>`); nowDone = true; } out.push(bkRow(b)); });
      return out.length ? out.join('') : empty();
    }
    const groups = {}; S.later.filter(b => (f.day === 'week' || b.day === 'tomorrow') && okSt(b) && okB(b)).forEach(b => { (groups[b.dayLabel] = groups[b.dayLabel] || []).push(b); });
    const keys = Object.keys(groups);
    return keys.length ? keys.map(k => `<h4 class="dayh">${k} <small>${N(groups[k].length)} حجز</small></h4>${groups[k].map(bkRow).join('')}`).join('') : empty();
  }
  const empty = () => `<div class="empty">${ico('calendar', 34)}<b>ما فيش حجوزات بالفلتر هذا</b><button class="btn btn-s btn-ghost" data-set="bk.st=all;bk.b=all">شيل الفلاتر</button></div>`;
  DASH.screen('bookings', {
    title: '36 · الحجوزات', item: '36, 47', nav: 'bookings', tab: 'bookings',
    render: () => {
      const f = S.bk, cnt = { today: live().length, tomorrow: S.later.filter(b => b.day === 'tomorrow').length, week: S.later.length };
      return `${head('الحجوزات', 'كل حجز ومصدره: التطبيق، الرابط، الحضوري أو بالتلفون', `<label class="field srch d-only">${ico('search')}<input placeholder="دوّر بالاسم" data-input="bkSearch" aria-label="بحث"></label>`)}
      <div class="utabs">${[['today', 'اليوم'], ['tomorrow', 'بكرة'], ['week', 'الأسبوع']].map(([k, l]) => `<button class="utab ${f.day === k ? 'on' : ''}" data-set="bk.day=${k}">${l} <span class="num">${cnt[k]}</span></button>`).join('')}</div>
      <div class="bk-filters"><div class="chips">${[['all', 'الكل'], ['up', 'جاي'], ['chair', 'في الكرسي'], ['done', 'خلص'], ['noshow', 'غياب'], ['cancelled', 'ملغي']].map(([k, l]) => `<button class="chip ${f.st === k ? 'on' : ''}" data-set="bk.st=${k}">${l}</button>`).join('')}</div>
        <div class="chips">${[['all', 'كل الحلاقين'], ...S.barbers.map(b => [b.id, b.short])].map(([k, l]) => `<button class="chip ${f.b === k ? 'on' : ''}" data-set="bk.b=${k}">${k !== 'all' ? av(barber(k), 26) : ico('users', 16)}${l}</button>`).join('')}</div></div>
      <label class="field srch m-only">${ico('search')}<input placeholder="دوّر بالاسم" data-input="bkSearch" aria-label="بحث"></label>
      <div class="bk-head d-only"><span>الوقت</span><span>الزبون</span><span>الخدمة</span><span>المصدر</span><span>السعر</span><span>الحالة</span></div>
      <div class="bk-list">${bookingsList()}</div>`;
    },
  });
  DASH.acts.bkSearch = el => {
    const q = el.value.trim();
    document.querySelectorAll('.bk-list .bkrow').forEach(r => { r.hidden = q && !r.dataset.name.includes(q); });
  };
})();
