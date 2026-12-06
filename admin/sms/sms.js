/* SMS usage and cost (#sms), failed deliveries and top-ups. */
(function () {
  const { I, fmt, lyd, pill, btn, stat, head, meter, shopBy, planPrice, allowance, planPill, openModal, closeModal, toast } = U;

  const C = () => D.SETTINGS.smsCost;
  function smsRows() {
    const rows = D.SHOPS.filter(s => s.smsUsed > 0 || (s.stage === 'paying')).map(s => {
      const rev = (s.stage === 'paying' || s.pay === 'suspended' ? planPrice(s.plan) : 0) + (s.topups || 0) * D.SETTINGS.smsPackPrice;
      const cost = s.smsUsed * C();
      return { s, name: s.name, plan: planPill(s), al: allowance(s), used: s.smsUsed, topups: s.topups || 0, cost, rev, margin: rev - cost };
    });
    const o = D.OTHERS;
    rows.push({ name: `${o.paying.count} محلات مدفوعة أخرى`, plan: pill('مختلطة', 'neutral'), al: o.paying.pro * 600 + o.paying.basic * 200 + o.paying.topups * 100, used: o.paying.smsUsed, topups: o.paying.topups, cost: o.paying.smsUsed * C(), rev: o.paying.pro * 150 + o.paying.basic * 60 + o.paying.topups * 15, margin: 0, other: true });
    rows.push({ name: `${o.trial.count} تجارب أخرى`, plan: pill('تجربة', 'yellow'), al: o.trial.count * 600, used: o.trial.smsUsed, topups: 0, cost: o.trial.smsUsed * C(), rev: 0, margin: 0, other: true });
    rows.forEach(r => { if (r.other) r.margin = r.rev - r.cost; });
    return rows;
  }
  SCREENS.sms = () => {
    const rows = smsRows();
    const sent = rows.reduce((a, r) => a + r.used, 0);
    const failed = D.FAILED_REASONS.reduce((a, r) => a + r.count, 0);
    const cost = sent * C();
    const rev = rows.reduce((a, r) => a + r.rev, 0);
    const margin = rev - cost;
    const sortKey = ST.smsShopSort;
    const shopRows = rows.filter(r => !r.other).sort((a, b) => sortKey === 'margin' ? a.margin - b.margin : sortKey === 'used' ? b.used - a.used : b.cost - a.cost);
    const others = rows.filter(r => r.other);
    const max = Math.max(...D.SMS_DAILY);
    const full = D.SHOPS.find(s => s.slug === 'andalus');
    const trow = r => `<tr class="r ${r.s ? 'go' : ''}" ${r.s ? `data-go="shop-${r.s.slug}" role="link" tabindex="0"` : ''}><td><b>${r.name}</b></td><td>${r.plan}</td><td class="n num">${r.al || '—'}</td>
      <td><div class="hbar"><span class="num small">${r.used}</span>${r.al ? meter(r.used, r.al) : ''}</div></td><td class="n num">${r.topups ? r.topups * 100 : '—'}</td>
      <td class="n">${lyd(r.cost, 2)}</td><td class="n">${lyd(r.rev)}</td><td class="n ${r.margin < 0 ? 'neg' : ''}"><b class="num">${fmt(r.margin, 2)}</b></td></tr>`;
    return {
      nav: 'sms', title: 'الرسائل SMS',
      html: `${head('الرسائل SMS والتكلفة', `نوفمبر 2026 · التكلفة المفترضة ${C().toFixed(2)} د.ل للرسالة (مزوّد الرسائل لم يُختر بعد)`, `<div class="seg" role="tablist"><button data-act="toast" data-msg="النموذج يعرض بيانات نوفمبر فقط" data-icon="info">أكتوبر</button><button class="on">نوفمبر</button><button data-act="toast" data-msg="النموذج يعرض بيانات نوفمبر فقط" data-icon="info">ديسمبر</button></div>${btn('تصدير', 'secondary', 'data-act="export"', 'download')}${btn('إضافة رصيد لمحل', 'primary', 'data-act="topup-modal"', 'plus')}`)}
        <div class="grid g4">
          ${stat('رسائل مرسلة', fmt(sent), 'رسالة', `وصلت ${((sent - failed) / sent * 100).toFixed(1)}%`)}
          ${stat('لم تصل', failed, 'رسالة', `${(failed / sent * 100).toFixed(1)}% · أُعيد إرسال 41 منها`, { warn: true })}
          ${stat('تكلفة الرسائل', fmt(cost, 2), 'د.ل', `${fmt(sent)} × ${C().toFixed(2)} د.ل`)}
          ${stat('الهامش بعد الرسائل', fmt(margin, 2), 'د.ل', `${(margin / rev * 100).toFixed(1)}% من إيراد ${fmt(rev)} د.ل (اشتراكات + رصيد)`)}
        </div>
        <div class="banner">${I('alert')}<div class="grow"><b>${full.name} استهلك ${Math.round(full.smsUsed / allowance(full) * 100)}% من رصيده (${full.smsUsed}/${allowance(full)})</b><span>اقترح على المالك باقة 100 رسالة بـ${D.SETTINGS.smsPackPrice} د.ل قبل أن تتوقف التذكيرات.</span></div>${btn('أضف رصيداً', 'secondary sm', 'data-act="topup-modal" data-shop="andalus"')}</div>
        <div class="grid g-side">
          <section class="card"><div class="card-h"><div class="t"><h2>الرسائل اليومية</h2><div class="sub">نوفمبر · الذروة الخميس والجمعة قبل العطلة</div></div></div>
            <div class="bars thin">${D.SMS_DAILY.map((v, i) => `<div class="b" title="${i + 1} نوفمبر: ${v}"><i style="height:${v / max * 100}%" class="${v === max ? 'y' : ''}"></i>${i % 5 === 0 ? `<span>${i + 1}</span>` : '<span>&nbsp;</span>'}</div>`).join('')}</div></section>
          <section class="card stack s10"><h3>حسب النوع</h3>
            <div class="stacked"><i style="width:38%;background:var(--teal)"></i><i style="width:62%;background:var(--yellow)"></i></div>
            <div class="legend"><span><i style="background:var(--teal)"></i>تأكيد حجز من الرابط 38%</span><span><i style="background:var(--yellow)"></i>تذكير قبل الموعد 62%</span></div>
            <h3 style="margin-top:8px">أسباب عدم الوصول</h3>
            ${D.FAILED_REASONS.map(r => `<div class="hbar"><span class="small grow">${r.label}</span><span class="num small">${r.count}</span><div style="width:90px">${meter(r.count, failed, 'a')}</div></div>`).join('')}
            <div class="small muted">ليبيانا 58% · المدار 42% من المرسل</div></section>
        </div>
        <section class="card"><div class="card-h"><div class="t"><h2>لكل محل</h2><div class="sub">الهامش = الاشتراك + الرصيد الإضافي − (المرسل × ${C().toFixed(2)}). التجارب تكلّف بلا إيراد.</div></div>
          <div class="chips"><span class="lbl-s">ترتيب:</span>${[['cost', 'التكلفة'], ['used', 'الاستهلاك'], ['margin', 'الأقل هامشاً']].map(([k, l]) => `<button class="chip ${sortKey === k ? 'on' : ''}" data-act="sms-sort" data-v="${k}">${l}</button>`).join('')}</div></div>
          <div class="tw"><table class="t"><thead><tr><th>المحل</th><th>الباقة</th><th class="n">المضمَّن</th><th>المرسل</th><th class="n">رصيد إضافي</th><th class="n">التكلفة</th><th class="n">الإيراد</th><th class="n">الهامش د.ل</th></tr></thead>
          <tbody>${shopRows.map(trow).join('')}${others.map(trow).join('')}
          <tr class="total"><td>المجموع</td><td></td><td></td><td class="num">${fmt(sent)}</td><td></td><td class="n">${lyd(cost, 2)}</td><td class="n">${lyd(rev)}</td><td class="n"><b class="num">${fmt(margin, 2)}</b></td></tr></tbody></table></div></section>
        <div class="grid g-side">
          <section class="card"><div class="card-h"><div class="t"><h2>رسائل لم تصل</h2><div class="sub">آخر المحاولات · الرقم مخفي جزئياً</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th>الوقت</th><th>المحل</th><th>الرقم</th><th>النوع</th><th>السبب</th><th>الشبكة</th><th class="n">محاولات</th><th></th></tr></thead>
            <tbody>${D.FAILED.map((f, i) => `<tr class="r"><td class="small">${f.time}</td><td><button class="linkish" data-go="shop-${f.shop}">${shopBy(f.shop).name}</button></td><td class="num">${f.phone}</td><td class="small">${f.type}</td><td class="small">${f.reason}</td><td class="small">${f.network}</td><td class="n num">${f.tries}</td>
              <td>${f.retried ? pill('أُعيد', 'teal') : btn('إعادة الإرسال', 'ghost sm', `data-act="retry" data-i="${i}"`, 'refresh')}</td></tr>`).join('')}</tbody></table></div></section>
          <section class="card"><div class="card-h"><div class="t"><h2>الرصيد الإضافي المبيع</h2><div class="sub">${D.SETTINGS.smsPack} رسالة بـ${D.SETTINGS.smsPackPrice} د.ل · تكلفتها ${fmt(D.SETTINGS.smsPack * C())} د.ل</div></div></div>
            <div class="stack s10 on-paper">${D.TOPUPS.map(t => `<div class="ticket-h ${t.shop ? 'go' : ''}" ${t.shop ? `data-go="shop-${t.shop}" role="link" tabindex="0"` : ''}><div class="body"><b>${t.shop ? shopBy(t.shop).name : t.label}</b><div class="small muted">${t.date} · ${t.packs * 100} رسالة · ${t.method}</div></div><div class="stub"><b class="num" style="color:var(--teal);font-size:18px">${t.amount}</b><span class="small muted">د.ل</span></div></div>`).join('')}</div></section>
        </div>`
    };
  };
  ACT['sms-sort'] = t => { ST.smsShopSort = t.dataset.v; render(); };
  ACT.retry = t => { D.FAILED[+t.dataset.i].retried = true; render(); toast('أُعيد إرسال الرسالة', 'refresh'); };
  ACT['topup-modal'] = t => {
    const slug = t.dataset.shop || 'andalus';
    ST.topup = { shop: slug, packs: 1 };
    topupModal();
  };
  function topupModal() {
    const tp = ST.topup;
    const shops = D.SHOPS.filter(s => s.plan && s.plan !== 'free' && ['paying', 'trial'].includes(s.stage));
    openModal({
      title: 'إضافة رصيد رسائل', sub: 'يُضاف فوراً ويُسجَّل كدفعة يدوية.',
      body: `<div class="field"><label for="tp-shop">المحل</label><select id="tp-shop" class="input" data-change="tp">${shops.map(s => `<option value="${s.slug}" ${s.slug === tp.shop ? 'selected' : ''}>${s.name} · ${s.smsUsed}/${allowance(s)}</option>`).join('')}</select></div>
        <div class="field"><label>عدد الباقات (${D.SETTINGS.smsPack} رسالة لكل باقة)</label><div class="row">
          <button class="icon-btn" data-act="tp-step" data-v="-1" aria-label="أقل">−</button><b class="num" style="font-size:22px;min-width:40px;text-align:center">${tp.packs}</b><button class="icon-btn" data-act="tp-step" data-v="1" aria-label="أكثر">+</button>
          <span class="grow"></span><span>${tp.packs * D.SETTINGS.smsPack} رسالة = ${lyd(tp.packs * D.SETTINGS.smsPackPrice)}</span></div></div>
        <div class="field"><label>الدفع</label><select class="input">${D.WALLETS.concat(['تحويل مصرفي']).map(w => `<option>${w}</option>`).join('')}</select></div>
        <div class="field"><label>رقم المرجع</label><input class="input ltr" value="MC-89140"></div>`,
      foot: btn('أضف الرصيد', 'primary', 'data-act="tp-save"', 'plus') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  }
  INPUT.tp = t => { ST.topup.shop = t.value; };
  ACT['tp-step'] = t => { ST.topup.packs = Math.max(1, Math.min(10, ST.topup.packs + +t.dataset.v)); topupModal(); };
  ACT['tp-save'] = () => {
    const tp = ST.topup; const s = shopBy(tp.shop);
    s.topups = (s.topups || 0) + tp.packs;
    D.TOPUPS.unshift({ date: '5 ديسمبر', shop: s.slug, packs: tp.packs, amount: tp.packs * D.SETTINGS.smsPackPrice, method: 'موبي كاش' });
    logAudit('billing', 'رصيد رسائل', s.slug, `${tp.packs * D.SETTINGS.smsPack} رسالة · ${tp.packs * D.SETTINGS.smsPackPrice} د.ل`);
    closeModal(); toast(`أُضيفت ${tp.packs * D.SETTINGS.smsPack} رسالة لـ${s.name}`);
    if (!Core.back({ tab: 'sms' })) render();
  };
  /* Opened from a shop's page: #sms?topup=<slug>&back=… opens the top-up modal; save or cancel goes back. */
  Core.enter('sms', (n, params) => { if (params.topup && shopBy(params.topup)) ACT['topup-modal']({ dataset: { shop: params.topup } }); });
})();
