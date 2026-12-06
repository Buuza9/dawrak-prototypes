/* Activity (#activity): weekly active shops, bookings per shop, quiet shops with call and visit modals. */
(function () {
  const { I, fmt, btn, stat, head, meter, shopBy, planName, planPill, openModal, closeModal, toast, daysAgo } = U;

  SCREENS.activity = () => {
    const live = D.SHOPS.filter(s => ['trial', 'active', 'paying', 'stopped'].includes(s.stage));
    const quiet = live.filter(s => s.lastBookingDays >= 7).sort((a, b) => a.lastBookingDays - b.lastBookingDays);
    const ranked = live.filter(s => s.weekly && s.weekly.length).sort((a, b) => b.bookingsWeek - a.bookingsWeek);
    const maxB = Math.max(...ranked.map(s => s.bookingsWeek), 1);
    const totalWeek = live.reduce((a, s) => a + s.bookingsWeek, 0) + D.OTHERS.paying.bookingsWeek + D.OTHERS.trial.bookingsWeek + D.OTHERS.active.bookingsWeek;
    const was = D.WAS[D.WAS.length - 1], liveN = D.LIVE[D.LIVE.length - 1];
    const mx = Math.max(...D.LIVE);
    return {
      nav: 'activity', title: 'النشاط',
      html: `${head('النشاط', 'الأسبوع 29 نوفمبر – 5 ديسمبر 2026', `${btn('تصدير', 'secondary', 'data-act="export"', 'download')}`)}
        <div class="grid g4">
          ${stat('محلات نشطة هذا الأسبوع', `${was}<span style="font-size:18px;color:var(--muted)">/${liveN}</span>`, '', `${Math.round(was / liveN * 100)}% من المحلات العاملة · +${was - D.WAS[D.WAS.length - 2]} عن الأسبوع الماضي`)}
          ${stat('حجوزات الأسبوع', fmt(totalWeek), 'حجز', `متوسط ${Math.round(totalWeek / liveN)} لكل محل`)}
          ${stat('الحجز عبر الرابط', 41, '%', 'من كل الحجوزات · مصدر رسائل التأكيد')}
          ${stat('هادئة 7 أيام أو أكثر', quiet.length, 'محلات', 'بلا أي حجز جديد', { warn: quiet.length > 0 })}
        </div>
        <div class="banner">${I('info')}<div class="grow"><b>المحل النشط = 10 حجوزات أو أكثر في الأسبوع</b><span>تعريف مؤقت. المحلات النشطة أسبوعياً هي مقياس النجاح المقترح لأول ستة أشهر، والهدف لم يُحدَّد بعد.</span></div></div>
        <section class="card"><div class="card-h"><div class="t"><h2>المحلات النشطة أسبوعياً</h2><div class="sub">آخر 12 أسبوعاً</div></div>
          <div class="legend"><span><i style="background:var(--teal)"></i>نشطة</span><span><i style="background:var(--teal-soft)"></i>عاملة (على النظام)</span></div></div>
          <div class="bars" style="height:200px">${D.WEEKS.map((w, i) => `<div class="b"><em>${D.WAS[i]}</em><div style="display:flex;gap:3px;align-items:flex-end;height:100%;width:100%;justify-content:center"><i style="height:${D.WAS[i] / mx * 100}%;max-width:16px" class="${i === 11 ? 'y' : ''}"></i><i class="l" style="height:${D.LIVE[i] / mx * 100}%;max-width:16px"></i></div><span>${w}</span></div>`).join('')}</div></section>
        <div class="grid g-side">
          <section class="card"><div class="card-h"><div class="t"><h2>الحجوزات لكل محل</h2><div class="sub">هذا الأسبوع مقارنة بالأسبوع الماضي</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th>المحل</th><th>الباقة</th><th>حجوزات الأسبوع</th><th class="n">التغيّر</th><th>آخر حجز</th></tr></thead>
            <tbody>${ranked.map(s => { const d = s.weekly[7] - s.weekly[6]; return `<tr class="r go" data-go="shop-${s.slug}" role="link" tabindex="0"><td class="shopcell"><b>${s.name}</b><span>${s.district}</span></td><td>${planPill(s)}</td>
              <td><div class="hbar" style="min-width:180px"><span class="num small" style="min-width:28px">${s.bookingsWeek}</span><div class="meter" style="flex:1"><i class="${s.bookingsWeek < 10 ? 'a' : ''}" style="width:${s.bookingsWeek / maxB * 100}%"></i></div></div></td>
              <td class="n"><span class="num small ${d < 0 ? 'neg' : 'teal-text'}">${d > 0 ? '+' : ''}${d}</span></td><td class="small ${s.lastBookingDays >= 7 ? 'alert-text' : 'muted'}">${daysAgo(s.lastBookingDays)}</td></tr>`; }).join('')}</tbody></table></div>
            <div class="foot"><span>الأحمر: أقل من 10 حجوزات (غير نشط).</span><span>عينة النموذج · ${D.OTHERS.paying.count + D.OTHERS.trial.count + D.OTHERS.active.count} محلاً آخر غير معروض</span></div></section>
          <section class="card"><div class="card-h"><div class="t"><h2>هادئة منذ 7 أيام</h2><div class="sub">اتصل أو زُر قبل أن يتوقف المحل</div></div></div>
            <div class="stack s10 on-paper">${quiet.map(s => `<div class="ticket-h"><div class="body"><button class="linkish" data-go="shop-${s.slug}" style="font-size:15px">${s.name}</button>
              <div class="small muted">${s.district} · ${planName(s.plan)}${s.stage === 'trial' ? ' (تجربة)' : ''} · ${s.owner}</div><div class="small muted">${s.called ? 'سُجّل اتصال: ' + s.called : s.next}</div>
              <div class="row" style="margin-top:6px;gap:6px">${btn('اتصال', 'secondary sm', `data-act="call-modal" data-shop="${s.slug}"`, 'phone')}${btn('جدولة زيارة', 'ghost sm', `data-act="visit-modal" data-shop="${s.slug}"`, 'calendar')}</div></div>
              <div class="stub"><b class="num" style="font-size:24px;color:var(--alert)">${s.lastBookingDays}</b><span class="small muted">يوماً</span></div></div>`).join('') || '<div class="empty">لا محلات هادئة.</div>'}</div></section>
        </div>`
    };
  };
  ACT['visit-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: 'جدولة زيارة', sub: `${s.name} · ${s.district}، ${s.address}`,
      body: `<div class="grid g2" style="gap:10px"><div class="field"><label>اليوم</label><input class="input ltr" type="date" value="2026-12-07"></div><div class="field"><label>الوقت</label><input class="input ltr" type="time" value="11:00"></div></div>
        <div class="field"><label>المسؤول</label><select class="input">${D.TEAM.filter(m => m.role !== 'support').map(m => `<option>${m.name}</option>`).join('')}</select></div>
        <div class="field"><label>الهدف</label><textarea class="input">إعادة تدريب على الحجز السريع ومراجعة رابط الحجز.</textarea></div>`,
      foot: btn('احفظ الزيارة', 'primary', `data-act="visit-save" data-shop="${s.slug}"`, 'calendar') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['visit-save'] = t => { const s = shopBy(t.dataset.shop); s.next = 'زيارة الاثنين 7 ديسمبر 11:00'; s.called = s.called || 'زيارة مجدولة 7 ديسمبر'; logAudit('shops', 'جدولة زيارة', s.slug, '7 ديسمبر 11:00'); closeModal(); render(); toast('جُدولت الزيارة', 'calendar'); };
})();
