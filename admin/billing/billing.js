/* Billing by hand (#billing): overdue list, record-payment, suspend and downgrade modals. */
(function () {
  const { I, esc, fmt, lyd, pill, btn, stat, head, meter, shopBy, planName, planPrice, planPill, openModal, closeModal, toast } = U;

  const collected = () => D.PAYMENTS.filter(p => p.period === 'ديسمبر').reduce((a, p) => a + p.amount, 0);
  SCREENS.billing = () => {
    const over = D.SHOPS.filter(s => s.pay === 'overdue');
    const overAmt = over.reduce((a, s) => a + s.amountDue, 0);
    const g = D.SETTINGS.graceDays;
    const tabs = [['overdue', `المتأخرون (${over.length})`], ['upcoming', 'مستحق قريباً'], ['payments', 'آخر الدفعات']];
    let body = '';
    if (ST.billTab === 'overdue') body = `<div class="tw"><table class="t"><thead><tr><th>المحل</th><th>الباقة</th><th class="n">المبلغ</th><th>الاستحقاق</th><th>المهلة</th><th>آخر تذكير</th><th>الإجراء</th></tr></thead>
      <tbody>${over.map(s => {
        const past = s.daysLate > g;
        return `<tr class="r"><td class="shopcell go" data-go="shop-${s.slug}" role="link" tabindex="0" style="cursor:pointer"><b>${s.name}</b><span>${s.owner} · <span class="num">${s.phone}</span></span></td>
          <td>${planPill(s)}</td><td class="n">${lyd(s.amountDue)}</td><td>${s.dueDate}</td>
          <td><div class="hbar" style="min-width:170px">${past ? pill(`انتهت · ${s.daysLate} أيام`, 'alert', true) : pill(`${s.daysLate} من ${g} أيام`, 'yellow', true)}${meter(Math.min(s.daysLate, g), g, past ? 'a' : 'y')}</div></td>
          <td class="small muted">${s.reminded || (s.daysLate > 3 ? 'أمس · SMS' : '—')}</td>
          <td><div class="row" style="gap:4px">${btn('تذكير', 'ghost sm', `data-act="remind" data-shop="${s.slug}"`, 'send')}${btn('تسجيل دفعة', 'secondary sm', `data-act="pay-modal" data-shop="${s.slug}"`)}${past ? btn('خفض', 'ghost sm', `data-act="downgrade-modal" data-shop="${s.slug}"`, 'down') + btn('إيقاف', 'danger sm', `data-act="suspend-modal" data-shop="${s.slug}"`, 'pause') : ''}</div></td></tr>`;
      }).join('') || '<tr><td colspan="7"><div class="empty">لا محلات متأخرة. أحسنت!</div></td></tr>'}</tbody></table></div>
      <div class="foot"><span>بعد انتهاء المهلة يظهر للمالك تنبيه في لوحته، والقرار (إيقاف أو خفض) يدوي.</span><button class="linkish" data-go="plans">تعديل المهلة ←</button></div>`;
    if (ST.billTab === 'upcoming') body = `<div class="tw"><table class="t"><thead><tr><th>المحل</th><th>الباقة</th><th class="n">المبلغ</th><th>يستحق</th><th>ملاحظة</th><th></th></tr></thead><tbody>
      ${D.SHOPS.filter(s => s.pay === 'paid' || s.pay === 'trial').map(s => `<tr class="r go" data-go="shop-${s.slug}" role="link" tabindex="0"><td class="shopcell"><b>${s.name}</b><span>${s.owner}</span></td><td>${planPill(s)}</td>
        <td class="n">${lyd(s.pay === 'trial' ? planPrice('basic') : planPrice(s.plan))}</td><td>${s.pay === 'trial' ? `نهاية التجربة · بعد ${s.trialLeft} أيام` : '1 يناير 2027'}</td><td class="small muted">${s.pay === 'trial' ? 'أول دفعة إن اشترك' : 'يدفع عادة ' + (s.slug === 'anaqa' ? 'موبي كاش' : 'تحويل مصرفي')}</td><td>${I('chevLeft', 'sm')}</td></tr>`).join('')}</tbody></table></div>`;
    if (ST.billTab === 'payments') body = `<div class="stack s10 on-paper">${D.PAYMENTS.map(p => { const s = shopBy(p.shop); return `<div class="ticket-h go" data-go="shop-${p.shop}" role="link" tabindex="0">
        <div class="body"><div class="row between wrap"><b>${s ? s.name : ''}</b>${p.fresh ? pill('جديد', 'yellow') : ''}</div><div class="small muted">${p.date} · ${p.period} · ${p.plan} · ${p.method} · <span class="num">${p.ref}</span> · سجّلها ${p.by}</div></div>
        <div class="stub"><b class="num" style="font-size:20px;color:var(--teal)">${p.amount}</b><span class="small muted">د.ل</span></div></div>`; }).join('')}</div>`;
    return {
      nav: 'billing', title: 'الفوترة',
      html: `${head('الفوترة', 'تحصيل يدوي بالتحويل المصرفي أو المحفظة · لا بوابة دفع في السنة الأولى', `${btn('تصدير', 'secondary', 'data-act="export"', 'download')}${btn('تسجيل دفعة', 'primary', 'data-act="pay-modal"', 'plus')}`)}
        <div class="grid g4">
          ${stat('محصّل في ديسمبر', fmt(collected()), 'د.ل', `${D.PAYMENTS.filter(p => p.period === 'ديسمبر').length} دفعات مسجّلة`, {})}
          ${stat('متوقع هذا الشهر', fmt(7 * 150 + 11 * 60), 'د.ل', '18 محلاً مدفوعاً')}
          ${stat('متأخر', fmt(overAmt), 'د.ل', `${over.length} محلات · ${over.filter(s => s.daysLate > g).length} تجاوزت المهلة`, { warn: over.length > 0 })}
          ${stat('مهلة السداد', g, 'أيام', 'ثم إيقاف أو خفض يدوياً', { go: 'plans' })}
        </div>
        <section class="card"><div class="tabs" role="tablist" style="margin-bottom:12px">${tabs.map(([id, l]) => `<button role="tab" class="${ST.billTab === id ? 'on' : ''}" data-act="bill-tab" data-v="${id}">${l}</button>`).join('')}</div>${body}</section>`
    };
  };
  ACT['bill-tab'] = t => { ST.billTab = t.dataset.v; render(); };

  /* Record payment modal */
  ACT['pay-modal'] = t => {
    const s = t.dataset.shop ? shopBy(t.dataset.shop) : D.SHOPS.find(x => x.pay === 'overdue') || D.SHOPS[0];
    ST.payForm = { shop: s.slug, amount: s.amountDue || planPrice(s.plan) || 60, period: s.pay === 'overdue' ? 'نوفمبر 2026' : 'ديسمبر 2026', method: 'bank', bank: D.BANKS[0], wallet: D.WALLETS[0], ref: '', receipt: false };
    payModal();
  };
  function payModal() {
    const f = ST.payForm;
    const payable = D.SHOPS.filter(s => ['paying', 'trial', 'stopped'].includes(s.stage) && s.plan !== 'free');
    openModal({
      title: 'تسجيل دفعة', sub: 'تُسجَّل باسمك مع رقم المرجع. لا تُسحب أموال من هنا.',
      body: `<div class="grid g2" style="gap:10px">
          <div class="field"><label for="pf-shop">المحل</label><select id="pf-shop" class="input" data-change="pf" data-k="shop">${payable.map(s => `<option value="${s.slug}" ${s.slug === f.shop ? 'selected' : ''}>${s.name}${s.pay === 'overdue' ? ' · متأخر' : ''}</option>`).join('')}</select></div>
          <div class="field"><label for="pf-period">الفترة</label><select id="pf-period" class="input" data-change="pf" data-k="period">${['نوفمبر 2026', 'ديسمبر 2026', 'يناير 2027', 'سنوي 2027'].map(p => `<option ${p === f.period ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        </div>
        ${f.period.startsWith('سنوي') ? `<div class="banner" style="padding:8px 12px">${I('info', 'sm')}<span class="small">خصم الدفع السنوي لم يُحدَّد بعد. أدخل المبلغ المتفق عليه.</span></div>` : ''}
        <div class="field"><label for="pf-amt">المبلغ المستلم</label><div class="prefix"><input id="pf-amt" class="input ltr" type="number" value="${f.amount}" data-input="pf" data-k="amount"><span>د.ل</span></div></div>
        <div class="field"><label>طريقة الدفع</label><div class="radio-cards">
          <button class="rcard ${f.method === 'bank' ? 'on' : ''}" data-act="pf-method" data-v="bank"><b>${I('note', 'sm')} تحويل مصرفي</b><span>إلى حساب دورك</span></button>
          <button class="rcard ${f.method === 'wallet' ? 'on' : ''}" data-act="pf-method" data-v="wallet"><b>${I('wallet', 'sm')} محفظة إلكترونية</b><span>من جوال المالك</span></button></div></div>
        <div class="grid g2" style="gap:10px">
          <div class="field"><label for="pf-src">${f.method === 'bank' ? 'المصرف' : 'المحفظة'}</label><select id="pf-src" class="input" data-change="pf" data-k="${f.method === 'bank' ? 'bank' : 'wallet'}">${(f.method === 'bank' ? D.BANKS : D.WALLETS).map(b => `<option ${b === (f.method === 'bank' ? f.bank : f.wallet) ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
          <div class="field"><label for="pf-ref">رقم المرجع</label><input id="pf-ref" class="input ltr" placeholder="${f.method === 'bank' ? 'TRF-' : 'MC-'}00000" value="${esc(f.ref)}" data-input="pf" data-k="ref"></div>
        </div>
        <div class="field"><label for="pf-date">تاريخ الاستلام</label><input id="pf-date" class="input ltr" type="date" value="2026-12-05"></div>
        <button class="empty" style="cursor:pointer;background:var(--white)" data-act="pf-receipt">${f.receipt ? `${I('check', 'sm')} أُرفقت صورة الإيصال (receipt_${f.shop}.jpg)` : `${I('upload', 'sm')} أرفق صورة الإيصال أو لقطة شاشة التحويل`}</button>`,
      foot: btn('سجّل الدفعة', 'primary', 'data-act="pay-save"', 'check') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  }
  INPUT.pf = t => {
    ST.payForm[t.dataset.k] = t.value;
    if (t.dataset.k === 'shop') { const s = shopBy(t.value); ST.payForm.amount = s.amountDue || planPrice(s.plan); payModal(); }
    if (t.dataset.k === 'period') payModal();
  };
  ACT['pf-method'] = t => { ST.payForm.method = t.dataset.v; payModal(); };
  ACT['pf-receipt'] = () => { ST.payForm.receipt = true; payModal(); };
  ACT['pay-save'] = () => {
    const f = ST.payForm; const s = shopBy(f.shop);
    if (!f.ref.trim()) { toast('أدخل رقم المرجع من الإيصال', 'info'); document.getElementById('pf-ref').focus(); return; }
    const method = f.method === 'bank' ? 'تحويل مصرفي · ' + f.bank.replace('مصرف ', '') : f.wallet;
    D.PAYMENTS.unshift({ date: '5 ديسمبر 2026', shop: s.slug, period: f.period.split(' ')[0], plan: planName(s.plan), amount: +f.amount, method, ref: f.ref.toUpperCase(), by: D.ME.name, fresh: true });
    if (s.pay === 'overdue' || s.pay === 'suspended') { s.pay = 'paid'; s.paidUntil = f.period.startsWith('نوفمبر') ? '30 نوفمبر' : '31 ديسمبر'; if (s.paidUntil === '30 نوفمبر') { s.pay = 'paid'; } s.stage = 'paying'; }
    logAudit('billing', 'تسجيل دفعة', s.slug, `${f.amount} د.ل · ${method} · ${f.ref.toUpperCase()}`);
    closeModal(); toast(`سُجّلت ${f.amount} د.ل لـ${s.name}`);
    if (!Core.back({ tab: 'payments' })) render();
  };

  ACT['suspend-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: `إيقاف ${s.name}؟`, sub: s.pay === 'overdue' ? `متأخر ${s.daysLate} أيام · ${s.amountDue} د.ل` : '',
      body: `<div class="banner alert">${I('alert')}<div class="grow"><b>ماذا يحدث عند الإيقاف</b><span>رابط الحجز يعرض "غير متاح مؤقتاً". الحجوزات القائمة تبقى، ولا تُرسل رسائل SMS. يبقى للمالك دخول للقراءة ورسالة لتسوية الدفع. لا يُحذف شيء.</span></div></div>
        <div class="field"><label>السبب (يظهر للمالك)</label><textarea class="input">لم تُسدَّد دفعة نوفمبر بعد انتهاء المهلة.</textarea></div>
        <label class="check"><input type="checkbox" checked> أرسل للمالك رسالة SMS بالسبب وطريقة الدفع</label>`,
      foot: btn('إيقاف المحل', 'danger-solid', `data-act="suspend-ok" data-shop="${s.slug}"`, 'pause') + btn('خفض إلى المجانية بدلاً من ذلك', 'secondary', `data-act="downgrade-modal" data-shop="${s.slug}"`) + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['suspend-ok'] = t => { const s = shopBy(t.dataset.shop); s.pay = 'suspended'; s.stage = 'stopped'; s.reason = 'موقوف · لم تُسدَّد دفعة نوفمبر'; logAudit('billing', 'إيقاف محل', s.slug, 'بعد انتهاء مهلة السداد'); closeModal(); toast(`أُوقف ${s.name}`, 'pause'); if (!Core.back({ tab: 'overview' })) render(); };
  ACT['downgrade-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: `خفض ${s.name} إلى المجانية؟`, sub: `من ${planName(s.plan)} (${planPrice(s.plan)} د.ل)`,
      body: `<div class="kv" style="grid-template-columns:auto 1fr"><dt>الحلاقون</dt><dd>يبقى حلاق واحد في رابط الحجز (${s.barbers - 1} يُخفون ولا يُحذفون)</dd>
        <dt>رسائل SMS</dt><dd>تتوقف · إشعارات التطبيق فقط</dd><dt>التقارير</dt><dd>الأساسية فقط</dd><dt>المستحق</dt><dd>${s.amountDue} د.ل يبقى ديناً ظاهراً في الملف</dd></div>
        <label class="check"><input type="checkbox" checked> أبلغ المالك برسالة SMS</label>`,
      foot: btn('خفض إلى المجانية', 'danger-solid', `data-act="downgrade-ok" data-shop="${s.slug}"`, 'down') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['downgrade-ok'] = t => { const s = shopBy(t.dataset.shop); logAudit('billing', 'خفض الباقة', s.slug, `${planName(s.plan)} ← المجانية · بعد انتهاء المهلة`); s.plan = 'free'; s.pay = 'none'; s.stage = 'active'; closeModal(); toast(`خُفّض ${s.name} إلى المجانية`, 'down'); if (!Core.back({ tab: 'overview' })) render(); };
  /* Opened from a shop's page: #billing?pay=<slug>&back=… or #billing?suspend=<slug>&back=… opens the modal; save or cancel goes back. */
  Core.enter('billing', (n, params) => {
    if (params.pay && shopBy(params.pay)) ACT['pay-modal']({ dataset: { shop: params.pay } });
    else if (params.suspend && shopBy(params.suspend)) ACT['suspend-modal']({ dataset: { shop: params.suspend } });
  });
})();
