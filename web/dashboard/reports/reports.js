/* دورك dashboard · reports (39): income, bookings, no-shows, per barber. Figures in reports/data.js. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({ rp: 'month' });                   // period: month | last | q

  /* ---------- 39 · Reports ---------- */
  DASH.screen('reports', {
    title: '39 · التقارير', item: '39', nav: 'reports', tab: 'more', sub: true, hint: true, ptitle: 'التقارير',
    render: () => {
      const r = D.reports[S.rp], max = Math.max(...r.per.map(p => p.rev)), wmax = Math.max(...r.weeks);
      const lbl = { month: 'ديسمبر (لين اليوم)', last: 'نوفمبر', q: 'آخر 3 شهور' }[S.rp];
      return `${head('التقارير', lbl, `<div class="seg">${[['month', 'هذا الشهر'], ['last', 'الشهر اللي فات'], ['q', '3 شهور']].map(([k, l]) => `<button class="${S.rp === k ? 'on' : ''}" data-set="rp=${k}">${l}</button>`).join('')}</div><button class="btn btn-s btn-paper d-only" data-toast="تقرير PDF جاهز للطباعة" data-icon="printer">${ico('printer', 16)} PDF</button>`)}
      <div class="rkpis">
        <div class="rk pane hi"><small>الدخل</small><b>${P(r.rev)}</b><em class="up">${ico('chevU', 13)} ${N(S.rp === 'last' ? '4%' : '13%')}</em></div>
        <div class="rk pane"><small>الحجوزات</small><b class="num">${r.bookings}</b><em>${N(r.walk)} حضوري</em></div>
        <div class="rk pane"><small>متوسط الفاتورة</small><b>${P(r.avg)}</b><em>للزبون</em></div>
        <div class="rk pane"><small>الغياب</small><b><span class="num">${r.ns}%</span></b><em class="${r.ns < 5 ? 'up' : ''}">${r.ns < 5 ? 'نزل من 7%' : 'من الحجوزات'}</em></div>
        <div class="rk pane"><small>من الرابط</small><b><span class="num">${r.link}%</span></b><em>من الحجوزات</em></div></div>
      <div class="rgrid">
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('chart', 18)} الدخل حسب الحلاق</h3></div>
          ${r.per.map(p => `<div class="hbar">${av(barber(p.b), 38)}<span class="hb-n">${barber(p.b).short}</span><span class="hb-track"><i style="width:${p.rev / max * 100}%"></i></span>${P(p.rev)}</div>`).join('')}</section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('calendar', 18)} ${S.rp === 'q' ? 'حسب الشهر' : 'حسب الأسبوع'}</h3></div>
          <div class="vbars">${r.weeks.map((w, i) => `<div class="vb"><span class="vb-v num">${w.toLocaleString('en-US')}</span><i style="height:${w / wmax * 100}%"></i><small>${S.rp === 'q' ? ['أكتوبر', 'نوفمبر', 'ديسمبر'][i] : 'أسبوع ' + (i + 1)}</small></div>`).join('')}</div></section></div>
      <section class="pane pane-p"><div class="pane-h"><h3>${ico('users', 18)} كل حلاق</h3></div>
        <div class="rtable"><div class="rt-h"><span>الحلاق</span><span>حجوزات</span><span>الدخل</span><span>المتوسط</span><span>غياب</span><span>من الرابط</span></div>
        ${r.per.map(p => `<div class="rt-r"><span>${av(barber(p.b), 30)} ${barber(p.b).short}</span><span class="num">${p.n}</span><span>${P(p.rev)}</span><span>${P(Math.round(p.rev / p.n))}</span><span class="num ${p.ns > 5 ? 'al-t' : ''}">${p.ns}%</span><span class="num">${p.link}%</span></div>`).join('')}</div></section>
      <button class="pane locked-rep tap" data-open="pro"><div class="lr-blur"><i style="height:40%"></i><i style="height:70%"></i><i style="height:55%"></i><i style="height:90%"></i><i style="height:62%"></i><i style="height:80%"></i></div>
        <div class="lr-t"><span class="lock">${ico('lock', 13)} باقة Pro</span><b>تقارير متقدمة</b><small>أوقات الزحمة، الزبائن اللي ما رجعوش، دخل كل خدمة، مقارنة الشهور</small></div>${ico('chevL', 20)}</button>`;
    },
  });
})();
