/* Shops list (#shops). */
(function () {
  const { I, btn, head, meter, payPill, planPill, matches, districtChips, searchBox } = U;

  const PLAN_F = D.SHOP_FILTERS.map(r => ({ ...r, f: s => ['plan', 'stage', 'pay'].every(k => !r[k] || s[k] === r[k]) }));
  SCREENS.shops = () => {
    const live = D.SHOPS.filter(s => ['trial', 'active', 'paying', 'stopped'].includes(s.stage));
    const list = live.filter(matches);
    const pf = PLAN_F.find(p => p.id === ST.planF) || PLAN_F[0];
    const rows = list.filter(pf.f);
    return {
      nav: 'shops', title: 'المحلات',
      html: `${head('المحلات', '33 محلاً على دورك · 18 مدفوع · 7 تجربة · 6 مجاني · 2 متوقف', `${btn('خط المبيعات', 'secondary', 'data-go="pipeline"', 'kanban')}${btn('إعداد محل جديد', 'primary', 'data-go="setup-1?new=1"', 'plus')}`)}
        <div class="row wrap">${searchBox('ابحث باسم المحل أو المالك أو الرقم...')}</div>
        ${districtChips(live)}
        <div class="chips" role="group" aria-label="الباقة"><span class="lbl-s">الحالة:</span>${PLAN_F.map(p => `<button class="chip ${ST.planF === p.id ? 'on' : ''}" data-act="planf" data-v="${p.id}">${p.label}<span class="n">${list.filter(p.f).length}</span></button>`).join('')}</div>
        <div class="card"><div class="tw"><table class="t">
          <thead><tr><th>المحل</th><th>المنطقة</th><th>الباقة</th><th class="n">الحلاقون</th><th class="n">حجوزات الأسبوع</th><th>رسائل نوفمبر</th><th>الدفع</th><th>آخر حجز</th><th></th></tr></thead>
          <tbody>${rows.map(s => {
            const al = U.allowance(s);
            return `<tr class="r go" data-go="shop-${s.slug}" role="link" tabindex="0">
            <td class="shopcell"><b>${s.name}</b><span>${s.owner}</span></td><td>${s.district}</td><td>${planPill(s)}</td>
            <td class="n num">${s.barbers}</td><td class="n num">${s.bookingsWeek}</td>
            <td>${al ? `<div class="hbar"><span class="num small">${s.smsUsed}/${al}</span>${meter(s.smsUsed, al)}</div>` : '<span class="muted small">إشعارات التطبيق فقط</span>'}</td>
            <td>${payPill(s)}</td>
            <td class="${s.lastBookingDays >= 7 ? 'alert-text' : 'muted'}">${s.lastBookingDays === 0 ? 'اليوم' : s.lastBookingDays === 1 ? 'أمس' : `منذ ${s.lastBookingDays} أيام`}</td>
            <td>${I('chevLeft', 'sm')}</td></tr>`;
          }).join('') || `<tr><td colspan="9"><div class="empty">لا نتائج لهذه الفلاتر. <button class="linkish" data-act="clear-filters">امسح الفلاتر</button></div></td></tr>`}</tbody>
        </table></div>
        <div class="foot"><span>يعرض ${rows.length} من 33 (عينة النموذج).</span><span>العملاء المحتملون والزيارات في <button class="linkish" data-go="pipeline">خط المبيعات</button></span></div></div>`
    };
  };
  ACT.planf = t => { ST.planF = t.dataset.v; render(); };
})();
