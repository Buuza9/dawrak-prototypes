/* Shops pipeline: board (#pipeline) and table (#pipeline-table). */
(function () {
  const { I, fmt, pill, btn, stat, head, teamBy, stagePill, planPill, matches, districtChips, searchBox } = U;

  const viewSeg = v => `<div class="seg" role="tablist" aria-label="طريقة العرض">
      <button class="${v === 'board' ? 'on' : ''}" data-go="pipeline" role="tab">${I('board', 'sm')}لوحة</button>
      <button class="${v === 'table' ? 'on' : ''}" data-go="pipeline-table" role="tab">${I('list', 'sm')}جدول</button></div>`;

  function pipelineKpis() {
    const pro = D.SHOPS.filter(s => s.stage === 'paying' && s.plan === 'pro').length + D.OTHERS.paying.pro;
    const basic = D.SHOPS.filter(s => s.stage === 'paying' && s.plan === 'basic').length + D.OTHERS.paying.basic;
    const mrr = pro * U.planPrice('pro') + basic * U.planPrice('basic');
    return `<div class="grid g4">
      ${stat('محلات مدفوعة', pro + basic, 'محل', `${pro} على Pro · ${basic} على Basic`, { go: 'shops' })}
      ${stat('الإيراد الشهري المتكرر', fmt(mrr), 'د.ل', 'اشتراكات فقط، بدون رسائل إضافية', { go: 'billing' })}
      ${stat('تجارب جارية', D.STAGES.find(s => s.id === 'trial').total, '', D.PIPELINE.trialEnding.note, { go: 'shop-' + D.PIPELINE.trialEnding.slug })}
      ${stat('تحويل التجربة إلى مدفوع', D.PIPELINE.conversion.pct, '%', `${D.PIPELINE.conversion.window} · ${D.PIPELINE.conversion.won} من ${D.PIPELINE.conversion.of} تجربة`)}
    </div>`;
  }


  /* ---------- Board ---------- */
  SCREENS.pipeline = () => {
    const list = D.SHOPS.filter(matches);
    const filtered = ST.district !== 'all' || ST.search.trim();
    const cols = D.STAGES.map(st => {
      const cards = list.filter(s => s.stage === st.id);
      const count = filtered ? cards.length : st.total;
      const rest = filtered ? 0 : st.total - cards.length;
      return `<section class="col" aria-label="${st.label}">
        <div class="col-h"><span class="dot" style="background:${st.dot}"></span>${st.label}<span class="c">${count}</span></div>
        ${cards.map(boardCard).join('') || '<div class="empty">لا محلات في هذه المرحلة</div>'}
        ${rest > 0 ? `<button class="more" data-act="stage-table" data-stage="${st.id}">+ ${rest} أخرى</button>` : ''}
      </section>`;
    }).join('');
    return {
      nav: 'pipeline', title: 'خط المبيعات',
      html: `${head('خط المبيعات', '48 محل في طرابلس · آخر تحديث اليوم 10:30', `${viewSeg('board')}${btn('تصدير', 'secondary', 'data-act="export"', 'download')}${btn('إعداد محل جديد', 'primary', 'data-go="setup-1?new=1"', 'plus')}`)}
        ${pipelineKpis()}
        <div class="row wrap">${searchBox('ابحث عن محل أو مالك أو رقم...')}</div>
        ${districtChips(D.SHOPS)}
        <div class="board">${cols}</div>
        <div class="foot"><span>اضغط على بطاقة لفتح المحل. النقل بين المراحل من صفحة المحل.</span><span>النموذج يعرض عينة من كل مرحلة.</span></div>`
    };
  };
  function boardCard(s) {
    let tag = planPill(s);
    if (s.stage === 'trial') tag = pill(`تجربة · ${s.trialLeft} أيام`, s.trialLeft <= 5 ? 'alert' : 'yellow');
    if (s.stage === 'stopped') tag = pill(s.reason, 'alert');
    if (s.pay === 'overdue') tag = pill(`متأخر ${s.daysLate} أيام`, s.daysLate > D.SETTINGS.graceDays ? 'alert' : 'yellow');
    return `<article class="ticket bcard" data-go="shop-${s.slug}" role="link" tabindex="0">
      <div class="top"><b>${s.name}</b><span class="m">${s.district} · ${s.owner}</span>
        <div class="row"><span class="small"><b class="num">${s.barbers}</b> ${s.barbers === 1 ? 'حلاق' : 'حلاقين'}</span>${tag}</div></div>
      <div class="perf"></div>
      <div class="bot"><span>آخر تواصل: ${s.last}</span>${I('chevLeft', 'sm')}</div>
    </article>`;
  }
  ACT['stage-table'] = t => { ST.stageF = t.dataset.stage; go('pipeline-table'); };

  /* ---------- Table ---------- */
  SCREENS['pipeline-table'] = () => {
    const list = D.SHOPS.filter(matches);
    const rows = list.filter(s => ST.stageF === 'all' || s.stage === ST.stageF);
    const chips = `<div class="chips" role="group" aria-label="المرحلة"><span class="lbl-s">المرحلة:</span>
      ${[{ id: 'all', label: 'الكل' }, ...D.STAGES].map(st => `<button class="chip ${ST.stageF === st.id ? 'on' : ''}" data-act="stagef" data-v="${st.id}">${st.label}<span class="n">${st.id === 'all' ? list.length : list.filter(s => s.stage === st.id).length}</span></button>`).join('')}</div>`;
    return {
      nav: 'pipeline', title: 'خط المبيعات · جدول',
      html: `${head('خط المبيعات', '48 محل في طرابلس · عرض الجدول', `${viewSeg('table')}${btn('تصدير', 'secondary', 'data-act="export"', 'download')}${btn('إعداد محل جديد', 'primary', 'data-go="setup-1?new=1"', 'plus')}`)}
        <div class="row wrap">${searchBox('ابحث عن محل أو مالك أو رقم...')}</div>
        ${districtChips(D.SHOPS)}
        ${chips}
        <div class="card"><div class="tw"><table class="t">
          <thead><tr><th>المحل</th><th>المنطقة</th><th>المرحلة</th><th>الباقة</th><th class="n">الحلاقون</th><th>المسؤول</th><th>آخر تواصل</th><th>الخطوة التالية</th><th></th></tr></thead>
          <tbody>${rows.map(s => `<tr class="r go" data-go="shop-${s.slug}" role="link" tabindex="0">
            <td class="shopcell"><b>${s.name}</b><span>${s.owner} · <span class="num">${s.phone}</span></span></td>
            <td>${s.district}</td><td>${stagePill(s)}</td><td>${planPill(s)}</td><td class="n num">${s.barbers}</td>
            <td>${teamBy(s.rep).name}</td><td class="muted">${s.last}</td><td>${s.next}</td><td>${I('chevLeft', 'sm')}</td></tr>`).join('') || `<tr><td colspan="9"><div class="empty">لا نتائج لهذه الفلاتر. <button class="linkish" data-act="clear-filters">امسح الفلاتر</button></div></td></tr>`}</tbody>
        </table></div>
        <div class="foot"><span>يعرض ${rows.length} محلاً (عينة النموذج من 48).</span><button class="linkish" data-go="shops">المحلات العاملة فقط ←</button></div></div>`
    };
  };
  ACT.stagef = t => { ST.stageF = t.dataset.v; render(); };
})();
