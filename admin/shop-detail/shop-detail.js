/* Shop detail (#shop-<slug>): prospect view, live tabs, notes, and the fix-booking, reset-owner, change-plan, extend-trial and reactivate actions. */
(function () {
  const { I, esc, fmt, lyd, pill, btn, stat, head, meter, shopBy, teamBy, planName, planPrice, allowance, payPill, stagePill, planPill, openModal, closeModal, toast, barbersOf } = U;

  SCREENS.shop = slug => {
    const s = shopBy(slug);
    if (!s) return SCREENS.shops();
    const live = ['trial', 'active', 'paying', 'stopped'].includes(s.stage);
    const crumb = `<a data-go="${live ? 'shops' : 'pipeline'}">${live ? 'المحلات' : 'خط المبيعات'}</a> · ${s.name}`;
    const sub = `${s.district}، ${s.address} · المالك ${s.owner} · <span class="num">${s.phone}</span>${live ? ` · عميل منذ ${s.since}` : ''}`;
    if (!live) return { nav: 'pipeline', title: s.name, html: prospect(s, crumb, sub) };
    const tab = Core.params.tab || 'overview';

    const suspended = s.pay === 'suspended';
    const actions = `${btn('عرض كمالك', 'dark', `data-go="owner-${s.slug}?back=shop-${s.slug}"`, 'eye')}
      ${btn('تغيير الباقة', 'secondary', `data-act="plan-modal" data-shop="${s.slug}"`)}
      ${s.stage === 'trial' ? btn('تمديد التجربة', 'secondary', `data-act="extend-modal" data-shop="${s.slug}"`) : ''}
      ${suspended ? btn('إعادة التفعيل', 'secondary', `data-act="reactivate" data-shop="${s.slug}"`, 'refresh') : btn('إيقاف المحل', 'danger', `data-go="${away('billing', 'suspend', s)}"`, 'pause')}`;
    const tabs = [['overview', 'نظرة عامة'], ['payments', 'المدفوعات'], ['sms', 'الرسائل SMS'], ['log', 'النشاط والسجل']];
    let body = '';
    if (tab === 'overview') body = overview(s);
    if (tab === 'payments') body = payments(s);
    if (tab === 'sms') body = smsTab(s);
    if (tab === 'log') body = logTab(s);
    return {
      nav: 'shops', title: s.name,
      html: `${head(`${s.name} ${planPill(s)} ${payPill(s)}`, sub, actions, crumb)}
        ${suspended ? `<div class="banner alert">${I('pause')}<div class="grow"><b>المحل موقوف</b><span>${s.reason || ''}. رابط الحجز يعرض "غير متاح مؤقتاً"، والبيانات محفوظة.</span></div>${btn('تسجيل دفعة', 'secondary sm', `data-go="${away('billing', 'pay', s)}"`)}</div>` : ''}
        <div class="tabs" role="tablist">${tabs.map(([id, l]) => `<button role="tab" class="${tab === id ? 'on' : ''}" data-act="shop-tab" data-v="${id}">${l}</button>`).join('')}</div>
        ${body}`
    };
  };
  /* The open tab lives in the hash (#shop-anaqa?tab=payments), so links and the way back keep it. */
  ACT['shop-tab'] = t => Core.setParams({ tab: t.dataset.v });
  /* Another page's modal for this shop: billing?pay=anaqa&back=shop-anaqa?tab=… (back is encoded so it stays one param). */
  function away(route, modal, s) {
    const back = encodeURIComponent(Routes.hash('shop-' + s.slug, { tab: Core.params.tab }).slice(1));
    return `${route}?${modal}=${s.slug}&amp;back=${back}`;
  }

  function stageMover(s) {
    return `<section class="card"><div class="card-h"><div class="t"><h3>المرحلة في خط المبيعات</h3><div class="sub">النقل يُسجَّل باسمك.</div></div></div>
      <div class="chips">${D.STAGES.map(st => `<button class="chip ${s.stage === st.id ? 'on' : ''}" data-act="move-stage" data-shop="${s.slug}" data-v="${st.id}">${st.label}</button>`).join('')}</div></section>`;
  }
  ACT['move-stage'] = t => {
    const s = shopBy(t.dataset.shop); const from = U.stageBy(s.stage).label; const to = U.stageBy(t.dataset.v);
    if (s.stage === to.id) return;
    s.stage = to.id; if (to.id === 'trial' && !s.trialLeft) { s.trialLeft = D.SETTINGS.trialDays; s.plan = 'pro'; s.pay = 'trial'; }
    logAudit('shops', 'نقل مرحلة', s.slug, `${from} ← ${to.label}`); render(); toast(`نُقل ${s.name} إلى "${to.label}"`);
  };

  function notesCard(s) {
    const notes = D.NOTES[s.slug] || (D.NOTES[s.slug] = [{ kind: 'زيارة ميدانية', who: teamBy(s.rep).name, when: s.last, text: s.next, dot: 'teal' }]);
    return `<section class="card"><div class="card-h"><div class="t"><h2>الملاحظات والزيارات</h2></div></div>
      <div class="row" style="background:var(--yellow-soft);border-radius:14px;padding:8px"><input id="note-in" class="input grow" placeholder="أضف ملاحظة أو سجّل زيارة..." style="border:0;background:transparent">${btn('حفظ', 'secondary sm', `data-act="add-note" data-shop="${s.slug}"`)}</div>
      <div class="tl">${notes.map(n => `<div class="it"><span class="dot ${n.dot}"></span><div class="grow"><div class="h"><b>${n.kind}</b><span class="small muted">${n.when} · ${n.who}</span></div><p>${esc(n.text)}</p></div></div>`).join('')}</div></section>`;
  }
  ACT['add-note'] = t => {
    const v = document.getElementById('note-in').value.trim();
    if (!v) { toast('اكتب الملاحظة أولاً', 'info'); return; }
    D.NOTES[t.dataset.shop].unshift({ kind: 'ملاحظة', who: D.ME.name, when: 'الآن', text: v, dot: 'yellow' }); render(); toast('حُفظت الملاحظة');
  };

  function prospect(s, crumb, sub) {
    return `${head(`${s.name} ${stagePill(s)} ${planPill(s)}`, sub, `${btn('اتصال', 'secondary', `data-act="call-modal" data-shop="${s.slug}"`, 'phone')}${btn('ابدأ إعداد المحل', 'primary', `data-go="setup-for-${s.slug}"`, 'plus')}`, crumb)}
      <div class="grid g-side"><div class="stack">${stageMover(s)}
        <section class="card"><div class="card-h"><div class="t"><h3>بيانات العميل المحتمل</h3></div></div>
          <dl class="kv"><dt>المالك</dt><dd>${s.owner}</dd><dt>الجوال</dt><dd class="num">${s.phone}</dd><dt>الحلاقون</dt><dd>${s.barbers}</dd><dt>المنطقة</dt><dd>${s.district}</dd><dt>المسؤول</dt><dd>${teamBy(s.rep).name}</dd><dt>الخطوة التالية</dt><dd>${s.next}</dd></dl></section>
      </div>${notesCard(s)}</div>`;
  }

  function overview(s) {
    const al = allowance(s);
    const bk = barbersOf(s);
    return `<div class="grid g4">
        ${stat('حجوزات هذا الشهر', fmt(s.bookingsMonth || 0), '', `${s.bookingsWeek} هذا الأسبوع`, { go: null })}
        ${stat('نسبة عدم الحضور', s.noShow, '%', 'متوسط المحلات 6.1%')}
        ${stat('رسائل SMS المستخدمة', s.smsUsed, al ? `من ${al}` : '', al ? 'تتجدد الحصة 1 يناير' : 'المجانية: إشعارات التطبيق فقط')}
        ${stat('الحجز عبر الرابط', s.linkShare, '%', 'الباقي تطبيق وحضوري وهاتف')}
      </div>
      <div class="grid g-side">
        <div class="stack">
          <section class="card"><div class="card-h"><div class="t"><h2>الحلاقون</h2><div class="sub">${s.barbers} ${s.plan === 'pro' ? '· Pro بلا حد' : s.plan === 'basic' ? '· Basic حتى 3' : '· المجانية: حلاق واحد'}</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th>الحلاق</th><th class="n">الحجوزات</th><th class="n">عدم الحضور</th><th>الحالة</th></tr></thead>
            <tbody>${bk.map(b => `<tr class="r"><td><b>${b.name}</b></td><td class="n num">${b.bookings}</td><td class="n num ${b.noShow > 9 ? 'neg' : ''}">${b.noShow}%</td><td>${pill(b.status[0], b.status[1])}</td></tr>`).join('')}</tbody></table></div></section>
          <section class="card"><div class="card-h"><div class="t"><h2>آخر الحجوزات</h2><div class="sub">الدعم يصلح الحجز عند طلب المالك، ويُسجَّل ذلك.</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th>الوقت</th><th>الزبون</th><th>الحلاق</th><th>الخدمة</th><th>المصدر</th><th>الحالة</th><th></th></tr></thead>
            <tbody>${D.RECENT_BOOKINGS.map((b, i) => `<tr class="r"><td class="num small">${b.time}</td><td>${b.customer}</td><td>${b.barber}</td><td>${b.service}</td><td>${pill(b.source, 'neutral')}</td><td>${pill(b.status[0], b.status[1])}</td><td>${btn('إصلاح', 'ghost sm', `data-act="fix-modal" data-i="${i}" data-shop="${s.slug}"`, 'edit')}</td></tr>`).join('')}</tbody></table></div></section>
          <section class="card"><div class="card-h"><div class="t"><h2>سجل المدفوعات</h2><div class="sub">يُدفع يدوياً · ${s.pay === 'paid' ? 'مدفوع حتى ' + s.paidUntil : s.pay === 'overdue' ? `مستحق منذ ${s.dueDate}` : 'لا مدفوعات بعد'}</div></div>${btn('تسجيل دفعة', 'primary', `data-go="${away('billing', 'pay', s)}"`)}</div>
            ${payTable(s, 3)}</section>
        </div>
        <div class="stack">${notesCard(s)}
          <section class="card stack s10"><h3>دخول المالك</h3><div class="small muted">آخر دخول للمالك: اليوم 08:12 من الجوال.</div>
            <div class="row wrap">${btn('إعادة ضبط الدخول', 'secondary sm', `data-act="reset-owner" data-shop="${s.slug}"`, 'key')}${btn('انسخ رابط الحجز', 'ghost sm', `data-act="toast" data-msg="نُسخ dawrak.ly/${s.slug}" data-icon="link"`, 'link')}<a class="btn ghost sm" href="../../web/booking-link/index.html">${I('external', 'sm')}معاينة</a></div></section>
          ${stageMover(s)}
        </div>
      </div>`;
  }
  function payTable(s, limit) {
    const rows = D.PAYMENTS.filter(p => p.shop === s.slug).slice(0, limit || 99);
    if (!rows.length) return '<div class="empty">لا توجد مدفوعات مسجّلة لهذا المحل.</div>';
    return `<div class="tw"><table class="t"><thead><tr><th>التاريخ</th><th>الفترة</th><th class="n">المبلغ</th><th>الطريقة</th><th>رقم المرجع</th><th>سجّلها</th></tr></thead>
      <tbody>${rows.map(p => `<tr class="r ${p.fresh ? 'sel' : ''}"><td>${p.date}</td><td>${p.period} · ${p.plan}</td><td class="n">${lyd(p.amount)}</td><td>${p.method}</td><td class="num small">${p.ref}</td><td class="small muted">${p.by}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function payments(s) {
    return `<div class="grid g4">
      ${stat('الباقة', planName(s.plan), s.plan === 'free' ? '' : `${planPrice(s.plan)} د.ل/شهر`, s.stage === 'trial' ? `تجربة · تبقّى ${s.trialLeft} أيام` : '')}
      ${stat('الحالة', s.pay === 'paid' ? 'مدفوع' : s.pay === 'overdue' ? 'متأخر' : s.pay === 'suspended' ? 'موقوف' : '—', '', s.pay === 'paid' ? 'حتى ' + s.paidUntil : s.pay === 'overdue' ? `${s.daysLate} أيام · المهلة ${D.SETTINGS.graceDays}` : '', { warn: s.pay === 'overdue' || s.pay === 'suspended' })}
      ${stat('الاستحقاق القادم', s.pay === 'paid' ? '1 يناير' : s.dueDate || '—', '', s.pay === 'overdue' ? `${s.amountDue} د.ل مستحقة` : '')}
      ${stat('مجموع المدفوع', fmt(D.PAYMENTS.filter(p => p.shop === s.slug).reduce((a, p) => a + p.amount, 0)), 'د.ل', 'منذ ' + s.since)}
    </div>
    <section class="card"><div class="card-h"><div class="t"><h2>سجل المدفوعات</h2><div class="sub">كل دفعة تُسجَّل باليد مع رقم المرجع وصورة الإيصال.</div></div>
      ${s.pay === 'overdue' ? btn('تذكير', 'secondary sm', `data-act="remind" data-shop="${s.slug}"`, 'send') : ''}${btn('تسجيل دفعة', 'primary', `data-go="${away('billing', 'pay', s)}"`)}</div>${payTable(s)}</section>`;
  }
  function smsTab(s) {
    const al = allowance(s);
    const hist = [0.45, 0.62, 0.71, 0.8, 0.92, 1].map((f, i) => Math.round(s.smsUsed * f * (i === 5 ? 1 : 0.9)));
    const months = ['يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر'];
    const max = Math.max(...hist, 1);
    const fails = D.FAILED.filter(f => f.shop === s.slug);
    const tops = D.TOPUPS.filter(t => t.shop === s.slug);
    return `<div class="grid g-side"><div class="stack">
      <section class="card"><div class="card-h"><div class="t"><h2>استهلاك نوفمبر</h2><div class="sub">${al ? `${s.smsUsed} من ${al} رسالة · التكلفة ${fmt(s.smsUsed * D.SETTINGS.smsCost, 2)} د.ل` : 'باقة بلا رسائل SMS'}</div></div>${al ? btn('إضافة رصيد', 'primary', `data-go="${away('sms', 'topup', s)}"`, 'plus') : ''}</div>
        ${al ? meter(s.smsUsed, al) : ''}
        <div class="legend" style="margin-top:12px"><span><i style="background:var(--teal)"></i>تأكيد حجز من الرابط ${Math.round(s.smsUsed * 0.38)}</span><span><i style="background:var(--yellow)"></i>تذكير قبل الموعد ${Math.round(s.smsUsed * 0.62)}</span></div>
        <div class="bars" style="margin-top:8px">${hist.map((v, i) => `<div class="b"><em>${v}</em><i style="height:${Math.max(3, v / max * 100)}%" class="${i === 5 ? 'y' : ''}"></i><span>${months[i]}</span></div>`).join('')}</div></section>
      <section class="card"><div class="card-h"><div class="t"><h2>رسائل لم تصل</h2></div><button class="linkish" data-go="sms">كل المحلات ←</button></div>
        ${fails.length ? `<div class="tw"><table class="t"><tbody>${fails.map(f => `<tr class="r"><td class="small">${f.time}</td><td class="num">${f.phone}</td><td>${f.type}</td><td class="small">${f.reason}</td><td>${btn('إعادة الإرسال', 'ghost sm', 'data-act="toast" data-msg="أُعيد إرسال الرسالة" data-icon="refresh"', 'refresh')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">لا رسائل فاشلة هذا الشهر.</div>'}</section>
    </div><div class="stack">
      <section class="card"><h3 style="margin-bottom:10px">الهامش من هذا المحل</h3><dl class="kv">
        <dt>الاشتراك</dt><dd>${lyd(s.stage === 'paying' ? planPrice(s.plan) : 0)}</dd><dt>رصيد إضافي</dt><dd>${lyd((s.topups || 0) * D.SETTINGS.smsPackPrice)}</dd>
        <dt>تكلفة الرسائل</dt><dd class="alert-text">−${lyd(s.smsUsed * D.SETTINGS.smsCost, 2)}</dd><dt>الهامش</dt><dd>${lyd((s.stage === 'paying' ? planPrice(s.plan) : 0) + (s.topups || 0) * D.SETTINGS.smsPackPrice - s.smsUsed * D.SETTINGS.smsCost, 2)}</dd></dl></section>
      <section class="card"><h3 style="margin-bottom:10px">رصيد إضافي مشترى</h3>${tops.length ? tops.map(t => `<div class="row between" style="padding:6px 0"><span>${t.date} · ${t.packs * 100} رسالة</span>${lyd(t.amount)}</div>`).join('') : '<div class="empty">لم يشترِ رصيداً إضافياً.</div>'}</section>
    </div></div>`;
  }
  function logTab(s) {
    const w = s.weekly && s.weekly.length ? s.weekly : [0];
    const max = Math.max(...w, 1);
    const entries = D.AUDIT.filter(a => a.target === s.slug);
    return `<div class="grid g-side"><section class="card"><div class="card-h"><div class="t"><h2>الحجوزات الأسبوعية</h2><div class="sub">آخر 8 أسابيع</div></div></div>
      <div class="bars">${w.map((v, i) => `<div class="b"><em>${v}</em><i style="height:${Math.max(2, v / max * 100)}%" class="${i === w.length - 1 ? 'y' : ''}"></i><span>${D.WEEKS[i + 4] || ''}</span></div>`).join('')}</div></section>
      <section class="card"><div class="card-h"><div class="t"><h2>سجل التدقيق لهذا المحل</h2><div class="sub">من فعل ماذا، بما فيه العرض كمالك.</div></div><button class="linkish" data-go="team">السجل الكامل ←</button></div>
      ${entries.length ? `<div class="tl">${entries.map(a => `<div class="it"><span class="dot ${a.kind === 'owner' ? 'yellow' : 'teal'}"></span><div class="grow"><div class="h"><b>${a.action}</b><span class="small muted">${a.at} · ${teamBy(a.who).name}</span></div><p>${esc(a.detail)}</p></div></div>`).join('')}</div>` : '<div class="empty">لا عمليات مسجّلة بعد.</div>'}</section></div>`;
  }

  /* Support modals on shop detail */
  ACT['fix-modal'] = t => {
    const b = D.RECENT_BOOKINGS[+t.dataset.i];
    openModal({
      title: 'إصلاح حجز', sub: `${b.customer} · ${b.time} · ${b.barber}`,
      body: `<div class="grid g2" style="gap:10px"><div class="field"><label>الحالة</label><select class="input"><option>${b.status[0]}</option><option>مؤكد</option><option>انتهى</option><option>لم يحضر</option><option>أُلغي</option></select></div>
        <div class="field"><label>الحلاق</label><select class="input"><option>${b.barber}</option><option>محمد الطرابلسي</option></select></div></div>
        <div class="field"><label>سبب التعديل (يُسجَّل)</label><textarea class="input" placeholder="مثال: الحلاق سجّل الغياب بالخطأ"></textarea></div>
        <label class="check"><input type="checkbox"> أبلغ الزبون برسالة SMS</label>`,
      foot: btn('احفظ التعديل', 'primary', `data-act="fix-save" data-shop="${t.dataset.shop}"`) + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['fix-save'] = t => { logAudit('shops', 'إصلاح حجز', t.dataset.shop, 'تعديل حالة حجز بطلب المالك'); closeModal(); render(); toast('عُدّل الحجز وسُجّل في السجل'); };
  ACT['reset-owner'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: 'إعادة ضبط دخول المالك', sub: `${s.owner} · ${s.phone}`,
      body: `<p style="margin:0">تُلغى الجلسات المفتوحة على أجهزة المالك، وتصله رسالة SMS برابط دخول جديد. تأكد من هوية المتصل قبل المتابعة.</p>
        <label class="check"><input type="checkbox" checked> تحققت من الرقم مع المالك</label>`,
      foot: btn('أرسل رابط الدخول', 'primary', `data-act="reset-owner-ok" data-shop="${s.slug}"`, 'send') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['reset-owner-ok'] = t => { logAudit('shops', 'إعادة ضبط دخول المالك', t.dataset.shop, 'رابط دخول جديد بالرسائل'); closeModal(); toast('أُرسل رابط الدخول للمالك'); };
  ACT['plan-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: 'تغيير الباقة', sub: `${s.name} · الحالية: ${planName(s.plan)}`,
      body: `<div class="radio-cards">${D.PLANS.map(p => `<button class="rcard ${s.plan === p.id ? 'on' : ''}" data-act="plan-pick" data-v="${p.id}"><b>${p.latin === 'Free' ? 'المجانية' : p.latin}</b><span>${p.price} د.ل · ${p.barbers || 'بلا حد'} حلاق · ${p.sms} SMS</span></button>`).join('')}</div>
        <div class="field"><label>يبدأ من</label><select class="input"><option>الشهر القادم (1 يناير)</option><option>اليوم (فرق السعر يُحسب يدوياً)</option></select></div>
        <div class="small muted">التغيير يُسجَّل في سجل التدقيق. الخفض إلى المجانية يخفي الحلاقين الزائدين من رابط الحجز ولا يحذفهم.</div>`,
      foot: btn('احفظ الباقة', 'primary', `data-act="plan-save" data-shop="${s.slug}"`) + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['plan-pick'] = t => { t.parentElement.querySelectorAll('.rcard').forEach(x => x.classList.toggle('on', x === t)); ST.pickedPlan = t.dataset.v; };
  ACT['plan-save'] = t => {
    const s = shopBy(t.dataset.shop); const p = ST.pickedPlan || s.plan; ST.pickedPlan = null;
    if (p !== s.plan) { logAudit('billing', 'تغيير الباقة', s.slug, `${planName(s.plan)} ← ${planName(p)}`); s.plan = p; if (p === 'free') { s.stage = 'active'; s.pay = 'none'; } }
    closeModal(); render(); toast('حُفظت الباقة');
  };
  ACT['extend-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: 'تمديد التجربة', sub: `${s.name} · تبقّى ${s.trialLeft} أيام`,
      body: `<div class="chips">${[3, 7, 14].map((d, i) => `<button class="chip ${i === 1 ? 'on' : ''}" data-act="chip-one">${d} أيام</button>`).join('')}</div>
        <div class="field"><label>السبب</label><textarea class="input">المالك سافر أسبوعاً ولم يجرب التطبيق.</textarea></div>`,
      foot: btn('مدّد التجربة', 'primary', `data-act="extend-ok" data-shop="${s.slug}"`) + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['extend-ok'] = t => { const s = shopBy(t.dataset.shop); const d = +(document.querySelector('.modal .chip.on') || { textContent: '7' }).textContent.match(/\d+/)[0]; s.trialLeft += d; logAudit('billing', 'تمديد التجربة', s.slug, `+${d} أيام`); closeModal(); render(); toast(`مُدّدت التجربة ${d} أيام`); };
  ACT.reactivate = t => { const s = shopBy(t.dataset.shop); s.pay = 'paid'; s.paidUntil = '31 ديسمبر'; s.stage = 'paying'; s.plan = s.plan === 'free' ? 'basic' : s.plan; logAudit('billing', 'إعادة تفعيل', s.slug, 'بعد تسجيل الدفعة'); render(); toast('أُعيد تفعيل المحل'); };
})();
