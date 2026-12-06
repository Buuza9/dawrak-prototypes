/* Set up a shop during the in-person visit: #setup-1 to #setup-4. */
(function () {
  const { I, esc, pill, btn, head, shopBy, planName, planPill, qr, toast } = U;

  function resetSetup() {
    ST.setup = JSON.parse(JSON.stringify(D.SETUP.sample));
  }
  resetSetup();
  /* #setup-for-<slug>: start the flow pre-filled from a visited shop (linked from shop detail), then continue at #setup-1. */
  SCREENS['setup-for'] = slug => {
    const s = shopBy(slug);
    resetSetup();
    if (s && s.slug !== 'shabab') Object.assign(ST.setup, { owner: s.owner, phone: s.phone, shop: s.name, district: s.district, address: s.address === '—' ? '' : s.address, slug: s.slug, barbers: [{ name: s.owner, note: 'المالك', on: true }] });
    history.replaceState(null, '', '#setup-1');
    return SCREENS.setup(1);
  };
  const STEP_NAMES = D.SETUP.steps;
  function stepper(n) {
    return `<nav class="steps" aria-label="خطوات الإعداد">${STEP_NAMES.map((s, i) => {
      const k = i + 1; const cls = k === n ? 'on' : k < n ? 'done' : '';
      return `${i ? '<span class="sep"></span>' : ''}<span class="step ${cls}" ${k < n && n < 4 ? `data-go="setup-${k}" role="link" tabindex="0"` : ''}><span class="k">${k < n ? '✓' : k}</span><span class="lab">${s}</span></span>`;
    }).join('')}</nav>`;
  }
  const sv = k => esc(ST.setup[k]);
  INPUT.setup = t => { ST.setup[t.dataset.k] = t.value; };
  INPUT.setupList = t => { const [list, i, k] = t.dataset.k.split('.'); const v = t.type === 'number' ? +t.value : t.value; ST.setup[list][+i][k] = v; };
  INPUT.hour = t => { const [i, j] = t.dataset.k.split('.'); ST.setup.hours[+i][+j] = t.value; };

  SCREENS.setup = n => {
    const S = ST.setup;
    let body = '';
    if (n === 1) body = `<div class="grid g2">
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>المالك</h3><div class="sub">يستلم رسالة SMS برابط الدخول إلى لوحة المحل.</div></div>${I('user')}</div>
        <div class="field"><label for="su-owner">اسم المالك</label><input id="su-owner" class="input" value="${sv('owner')}" data-input="setup" data-k="owner"></div>
        <div class="field"><label for="su-phone">رقم الجوال</label><div class="prefix"><input id="su-phone" class="input ltr" value="${sv('phone')}" data-input="setup" data-k="phone"><span>+218</span></div></div>
        <div class="banner" style="padding:10px 12px">${I('info', 'sm')}<div class="grow small">طريقة دخول المالك لم تُحسم بعد (رمز SMS أو كلمة مرور). النموذج يفترض رمزاً برسالة.</div></div>
      </section>
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>المحل</h3><div class="sub">يظهر في صفحة الحجز التي يشاركها الحلاق.</div></div>${I('store')}</div>
        <div class="field"><label for="su-shop">اسم المحل</label><input id="su-shop" class="input" value="${sv('shop')}" data-input="setup" data-k="shop"></div>
        <div class="grid g2" style="gap:10px">
          <div class="field"><label for="su-dist">المنطقة</label><select id="su-dist" class="input" data-change="setup" data-k="district">${D.DISTRICTS.map(d => `<option ${d === S.district ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
          <div class="field"><label for="su-slug">رابط الحجز</label><div class="prefix"><input id="su-slug" class="input ltr" value="${sv('slug')}" data-input="setup" data-k="slug"><span>dawrak.ly/</span></div></div>
        </div>
        <div class="field"><label for="su-addr">العنوان</label><input id="su-addr" class="input" value="${sv('address')}" data-input="setup" data-k="address"></div>
        <div class="row small">${pill('الرابط متاح', 'teal', true)}<span class="muted">صورة الواجهة: تُلتقط بجوال المالك لاحقاً</span></div>
      </section></div>
      <div class="banner">${I('pin')}<div class="grow"><b>زيارة ميدانية · سالم الزوي · اليوم 11:20</b><span>المحل في مرحلة "تمت الزيارة". عند الإنهاء ينتقل إلى "تجربة" ويُسجّل الإعداد باسمك.</span></div></div>`;
    if (n === 2) body = `<div class="grid g2">
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>الحلاقون</h3><div class="sub">كل حلاق يدخل برمز من 4 أرقام يعطيه له المالك.</div></div>${btn('إضافة حلاق', 'ghost sm', 'data-act="add-barber"', 'plus')}</div>
        ${S.barbers.map((b, i) => `<div class="row"><input id="su-b${i}" class="input grow" value="${esc(b.name)}" data-input="setupList" data-k="barbers.${i}.name" aria-label="اسم الحلاق">${b.note ? pill(b.note, 'solid') : ''}<span class="small muted nowrap">يقبل حجوزات</span><button class="toggle ${b.on ? 'on' : ''}" data-act="toggle-barber" data-i="${i}" aria-label="يقبل حجوزات"></button>${i ? `<button class="icon-btn" data-act="rm-barber" data-i="${i}" aria-label="حذف">${I('trash', 'sm')}</button>` : ''}</div>`).join('')}
        <div class="small muted">Basic: حتى 3 حلاقين · Pro: بلا حد. ${S.barbers.length > 3 ? '<b class="alert-text">هذا المحل يحتاج Pro.</b>' : ''}</div>
      </section>
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>الخدمات والأسعار</h3><div class="sub">المدة بالدقائق، والسعر بالدينار الليبي.</div></div>${btn('خدمة', 'ghost sm', 'data-act="add-service"', 'plus')}</div>
        <div class="editrow" style="grid-template-columns:1fr 80px 80px 36px"><span class="lbl-s">الخدمة</span><span class="lbl-s">دقيقة</span><span class="lbl-s">د.ل</span><span></span>
        ${S.services.map((s, i) => `<input id="su-s${i}" class="input" value="${esc(s.name)}" data-input="setupList" data-k="services.${i}.name" aria-label="الخدمة"><input class="input ltr" type="number" value="${s.min}" data-input="setupList" data-k="services.${i}.min" aria-label="المدة"><input class="input ltr" type="number" value="${s.price}" data-input="setupList" data-k="services.${i}.price" aria-label="السعر"><button class="icon-btn" data-act="rm-service" data-i="${i}" aria-label="حذف">${I('x', 'sm')}</button>`).join('')}</div>
        <div class="chips"><span class="lbl-s">إضافة سريعة:</span>${D.SETUP.quickServices.map(x => `<button class="chip" data-act="quick-service" data-v="${x}">+ ${x}</button>`).join('')}</div>
      </section></div>`;
    if (n === 3) body = `<div class="grid g2">
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>ساعات العمل</h3><div class="sub">تُستخدم لعرض الأوقات المتاحة في رابط الحجز.</div></div>${I('clock')}</div>
        <div class="hours">${S.hours.map((h, i) => `<b class="small">${h[0]}</b><button class="toggle ${h[1] ? 'on' : ''}" data-act="toggle-day" data-i="${i}" aria-label="مفتوح ${h[0]}"></button>
          ${h[1] ? `<input class="input ltr" type="time" value="${h[2]}" data-input="hour" data-k="${i}.2" aria-label="من"><input class="input ltr" type="time" value="${h[3]}" data-input="hour" data-k="${i}.3" aria-label="إلى">` : '<span class="muted small" style="grid-column:span 2">مغلق</span>'}`).join('')}</div>
      </section>
      <section class="card stack s10"><div class="card-h" style="margin:0"><div class="t"><h3>الباقة</h3><div class="sub">التحصيل يدوي في السنة الأولى (تحويل أو محفظة).</div></div>${I('tag')}</div>
        <div class="radio-cards">${[['trial', `تجربة Pro ${D.SETTINGS.trialDays} يوماً`, 'مجاناً، ثم يختار المالك'], ['basic', 'Basic', `${U.planPrice('basic')} د.ل/شهر · 3 حلاقين`], ['pro', 'Pro', `${U.planPrice('pro')} د.ل/شهر · بلا حد`], ['free', 'المجانية', 'حلاق واحد · بلا SMS']].map(([id, t, s]) => `<button class="rcard ${S.plan === id ? 'on' : ''}" data-act="pick-plan" data-v="${id}"><b>${t}</b><span>${s}</span></button>`).join('')}</div>
        ${S.plan === 'trial' ? `<div class="field"><label for="su-after">الباقة المتوقعة بعد التجربة</label><select id="su-after" class="input" data-change="setup" data-k="after"><option value="basic" ${S.after === 'basic' ? 'selected' : ''}>Basic · 60 د.ل</option><option value="pro" ${S.after === 'pro' ? 'selected' : ''}>Pro · 150 د.ل</option></select></div>
          <div class="small muted">تنتهي التجربة يوم 19 ديسمبر 2026. نذكّر المالك قبلها بثلاثة أيام.</div>` : ''}
        <label class="check"><input type="checkbox" ${S.sendSms ? 'checked' : ''} data-change="setup-sms"> أرسل للمالك رسالة SMS برابط الدخول ورابط الحجز</label>
      </section></div>`;
    if (n === 4) {
      const planLabel = { trial: `تجربة Pro · تنتهي 19 ديسمبر`, basic: 'Basic · 60 د.ل/شهر', pro: 'Pro · 150 د.ل/شهر', free: 'المجانية' }[S.plan];
      body = `<div class="grid g-side-r">
        <div class="ticket" style="max-width:420px">
          <div style="padding:20px;display:flex;flex-direction:column;gap:6px;align-items:flex-start">
            ${pill('تم الإعداد', 'teal', true)}<h2 style="margin-top:6px">${esc(S.shop)}</h2><div class="sub">${esc(S.district)} · ${esc(S.owner)} · <span class="num">${esc(S.phone)}</span></div>
            <div class="row wrap" style="margin-top:6px">${planPill({ plan: S.plan === 'trial' ? 'pro' : S.plan, stage: S.plan === 'trial' ? 'trial' : 'paying' })}<span class="small muted">${planLabel}</span></div>
          </div>
          <div class="perf"></div>
          <div style="padding:18px 20px;display:flex;gap:16px;align-items:center">
            ${qr(S.slug)}<div class="stack s10"><span class="lbl-s">رابط الحجز</span><b class="num" style="font-size:18px">dawrak.ly/${esc(S.slug)}</b><a class="linkish" href="../../web/booking-link/index.html">${I('external', 'sm')}معاينة صفحة الحجز</a>
            <span class="small muted">${S.barbers.length} حلاقين · ${S.services.length} خدمات</span>${S.sendSms ? pill('أُرسلت رسالة الدخول للمالك', 'teal') : ''}</div>
          </div>
        </div>
        <section class="card stack s10"><h3>قبل مغادرة المحل</h3>
          ${D.SETUP.checklist.map((x, i) => `<label class="check"><input type="checkbox" ${i < 2 ? 'checked' : ''}> ${x}</label>`).join('')}
          <div class="row wrap" style="margin-top:8px">${btn('افتح صفحة المحل', 'primary', `data-go="shop-${S.slug}"`)}${btn('إعداد محل آخر', 'secondary', 'data-act="setup-new"')}${btn('خط المبيعات', 'ghost', 'data-go="pipeline"')}</div>
        </section></div>`;
    }
    const foot = n < 4 ? `<div class="wizard-foot">
        ${btn(n === 3 ? 'إنهاء الإعداد' : 'التالي', 'primary', n === 3 ? 'data-act="setup-finish"' : `data-go="setup-${n + 1}"`, n === 3 ? 'check' : null)}
        ${btn(n === 1 ? 'إلغاء' : 'رجوع', 'secondary', n === 1 ? 'data-go="pipeline"' : `data-go="setup-${n - 1}"`)}
        <span class="grow"></span>${btn('حفظ كمسودة', 'ghost', 'data-act="setup-draft"')}</div>` : '';
    return {
      nav: 'pipeline', title: 'إعداد محل',
      html: `${head('إعداد محل جديد', `زيارة ميدانية · الخطوة ${n} من 4: ${STEP_NAMES[n - 1]}`, '', '<a data-go="pipeline">خط المبيعات</a> · إعداد محل')}
        ${stepper(n)}${body}${foot}`
    };
  };
  INPUT['setup-sms'] = t => { ST.setup.sendSms = t.checked; };
  Object.assign(ACT, {
    'add-barber': () => { ST.setup.barbers.push({ name: '', note: '', on: true }); render(); const el = document.getElementById('su-b' + (ST.setup.barbers.length - 1)); if (el) el.focus(); },
    'rm-barber': t => { ST.setup.barbers.splice(+t.dataset.i, 1); render(); },
    'toggle-barber': t => { const b = ST.setup.barbers[+t.dataset.i]; b.on = !b.on; render(); },
    'add-service': () => { ST.setup.services.push({ name: '', min: 30, price: 20 }); render(); const el = document.getElementById('su-s' + (ST.setup.services.length - 1)); if (el) el.focus(); },
    'rm-service': t => { ST.setup.services.splice(+t.dataset.i, 1); render(); },
    'quick-service': t => { ST.setup.services.push({ name: t.dataset.v, min: 30, price: 20 }); render(); },
    'toggle-day': t => { const h = ST.setup.hours[+t.dataset.i]; h[1] = !h[1]; render(); },
    'pick-plan': t => { ST.setup.plan = t.dataset.v; render(); },
    'setup-draft': () => { go('pipeline'); toast('حُفظت المسودة في بطاقة ' + ST.setup.shop); },
    'setup-finish': () => {
      const S = ST.setup;
      let shop = shopBy(S.slug);
      if (!shop) { shop = { slug: S.slug, rep: 'salem', bookingsWeek: 0, bookingsMonth: 0, noShow: 0, linkShare: 0, smsUsed: 0, topups: 0, lastBookingDays: 0, weekly: [] }; D.SHOPS.push(shop); }
      Object.assign(shop, { name: S.shop, district: S.district, owner: S.owner, phone: S.phone, address: S.address, barbers: S.barbers.length, since: '5 ديسمبر 2026', last: 'اليوم', interest: null });
      if (S.plan === 'trial') Object.assign(shop, { stage: 'trial', plan: 'pro', pay: 'trial', trialLeft: D.SETTINGS.trialDays, next: 'التجربة تنتهي 19 ديسمبر' });
      else if (S.plan === 'free') Object.assign(shop, { stage: 'active', plan: 'free', pay: 'none', next: '—' });
      else Object.assign(shop, { stage: 'paying', plan: S.plan, pay: 'due', dueDate: 'اليوم', amountDue: U.planPrice(S.plan), next: 'تسجيل أول دفعة' });
      logAudit('shops', 'إعداد محل', S.slug, `${S.plan === 'trial' ? 'تجربة Pro ' + D.SETTINGS.trialDays + ' يوماً' : planName(S.plan)} · ${S.barbers.length} حلاقين · ${S.services.length} خدمات`);
      go('setup-4');
    }
  });

  ACT['setup-new'] = () => { resetSetup(); go('setup-1'); };
  /* #setup-1?new=1 ("إعداد محل جديد" on pipeline and shops) starts from a fresh draft instead of the one kept this session. */
  Core.enter('setup', (n, params) => { if (params.new) { resetSetup(); Core.setParams({ new: '' }); } });
})();
