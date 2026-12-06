/* Plans and prices (#plans): editable plans, extras, cost assumptions, save confirmation and history. */
(function () {
  const { I, esc, fmt, pill, btn, head, openModal, closeModal, toast } = U;

  const draft = () => ST.plansDraft || (ST.plansDraft = { plans: JSON.parse(JSON.stringify(D.PLANS)), set: Object.assign({}, D.SETTINGS), dirty: false });
  SCREENS.plans = () => {
    const d = draft(); const c = d.set.smsCost;
    const card = (p, i) => {
      const maxCost = p.sms * c; const floor = p.price - maxCost;
      return `<section class="card stack s10">
        <div class="row between"><div><h2>${p.name}</h2><span class="small muted">${p.latin}</span></div>${p.id === 'pro' ? pill('الأكثر للمحلات الكبيرة', 'solid') : p.id === 'basic' ? pill('الأكثر شيوعاً', 'yellow') : pill('للتجربة', 'neutral')}</div>
        <div class="field"><label for="pp-${i}">السعر الشهري</label><div class="prefix"><input id="pp-${i}" class="input ltr" type="number" min="0" value="${p.price}" data-input="plan" data-k="${i}.price"><span>د.ل</span></div></div>
        <div class="grid g2" style="gap:10px">
          <div class="field"><label for="pb-${i}">الحلاقون (0 = بلا حد)</label><input id="pb-${i}" class="input ltr" type="number" min="0" value="${p.barbers}" data-input="plan" data-k="${i}.barbers"></div>
          <div class="field"><label for="ps-${i}">رسائل SMS شهرياً</label><input id="ps-${i}" class="input ltr" type="number" min="0" value="${p.sms}" data-input="plan" data-k="${i}.sms"></div>
        </div>
        <label class="check"><input type="checkbox" ${p.features.smsReminders ? 'checked' : ''} data-change="planf" data-k="${i}.smsReminders"> تذكير SMS قبل الموعد</label>
        <label class="check"><input type="checkbox" ${p.features.reports === 'advanced' ? 'checked' : ''} data-change="planf" data-k="${i}.reports"> التقارير المتقدمة</label>
        <label class="check"><input type="checkbox" ${p.features.deposit ? 'checked' : ''} data-change="planf" data-k="${i}.deposit"> العربون</label>
        <div class="ticket" style="--notch:var(--surface);background:var(--bg);box-shadow:none">
          <div style="padding:10px 14px" class="row between small"><span class="muted">أقصى تكلفة رسائل</span><b class="num">${fmt(maxCost, 2)} د.ل</b></div><div class="perf"></div>
          <div style="padding:10px 14px" class="row between small"><span class="muted">أدنى هامش</span><b class="num ${floor < 0 ? 'alert-text' : 'teal-text'}" id="floor-${i}">${fmt(floor, 2)} د.ل</b></div></div>
      </section>`;
    };
    const packCost = d.set.smsPack * c;
    return {
      nav: 'plans', title: 'الباقات والأسعار',
      html: `${head('الباقات والأسعار', 'تُعدَّل من هنا بدون تغيير الكود · كل تعديل يُسجَّل', `${btn('تجاهل التغييرات', 'ghost', 'data-act="plans-reset"')}${btn('حفظ التغييرات', 'primary', 'data-act="plans-save"', 'check')}`)}
        <div class="banner">${I('alert')}<div class="grow"><b>الأسعار مقترحة ولم تُختبر بعد مع الحلاقين</b><span>من نموذج العمل (نسخة 2). عدّلها بعد اختبار التسعير مع 20 حلاقاً.</span></div></div>
        <div class="grid g3">${d.plans.map(card).join('')}</div>
        <div class="grid g2">
          <section class="card stack s10"><h2>رسائل إضافية ومهلة السداد</h2>
            <div class="grid g2" style="gap:10px">
              <div class="field"><label for="st-pack">حجم باقة الرسائل</label><input id="st-pack" class="input ltr" type="number" value="${d.set.smsPack}" data-input="set" data-k="smsPack"></div>
              <div class="field"><label for="st-packp">سعرها</label><div class="prefix"><input id="st-packp" class="input ltr" type="number" value="${d.set.smsPackPrice}" data-input="set" data-k="smsPackPrice"><span>د.ل</span></div></div>
              <div class="field"><label for="st-grace">مهلة السداد بعد الاستحقاق</label><div class="prefix"><input id="st-grace" class="input ltr" type="number" value="${d.set.graceDays}" data-input="set" data-k="graceDays"><span>يوم</span></div></div>
              <div class="field"><label for="st-trial">مدة التجربة</label><div class="prefix"><input id="st-trial" class="input ltr" type="number" value="${d.set.trialDays}" data-input="set" data-k="trialDays"><span>يوم</span></div></div>
            </div>
            <div class="small muted">هامش الباقة الإضافية: ${fmt(d.set.smsPackPrice - packCost, 2)} د.ل (التكلفة ${fmt(packCost, 2)} د.ل).</div></section>
          <section class="card stack s10"><h2>افتراضات التكلفة</h2>
            <div class="grid g2" style="gap:10px">
              <div class="field"><label for="st-cost">تكلفة رسالة SMS</label><div class="prefix"><input id="st-cost" class="input ltr" type="number" step="0.01" value="${d.set.smsCost}" data-input="set" data-k="smsCost"><span>د.ل</span></div></div>
              <div class="field"><label for="st-usd">سعر الدولار</label><div class="prefix"><input id="st-usd" class="input ltr" type="number" step="0.1" value="${d.set.usdRate}" data-input="set" data-k="usdRate"><span>د.ل</span></div></div>
              <div class="field" style="grid-column:1/-1"><label for="st-annual">خصم الدفع السنوي</label><div class="prefix"><input id="st-annual" class="input ltr" placeholder="لم يُحدَّد" value="${esc(d.set.annualDiscount)}" data-input="set" data-k="annualDiscount"><span>%</span></div></div>
            </div>
            <div class="small muted">تكلفة الرسالة تُستخدم في شاشة الرسائل لحساب الهامش. تتغير عند اختيار مزوّد الرسائل.</div></section>
        </div>
        <section class="card"><div class="card-h"><div class="t"><h2>سجل التعديلات</h2></div><button class="linkish" data-go="team">سجل التدقيق ←</button></div>
          <div class="tl">${D.PLAN_HISTORY.map(h => `<div class="it"><span class="dot teal"></span><div class="grow"><div class="h"><b>${esc(h.what)}</b><span class="small muted">${h.when} · ${h.who}</span></div></div></div>`).join('')}</div></section>`
    };
  };
  INPUT.plan = t => {
    const [i, k] = t.dataset.k.split('.'); const d = draft(); d.plans[+i][k] = +t.value || 0; d.dirty = true;
    const p = d.plans[+i]; const el = document.getElementById('floor-' + i);
    if (el) { const f = p.price - p.sms * d.set.smsCost; el.textContent = fmt(f, 2) + ' د.ل'; el.className = 'num ' + (f < 0 ? 'alert-text' : 'teal-text'); }
    if (k === 'sms') render();
  };
  INPUT.planf = t => { const [i, k] = t.dataset.k.split('.'); const p = draft().plans[+i]; if (k === 'reports') p.features.reports = t.checked ? 'advanced' : 'basic'; else p.features[k] = t.checked; draft().dirty = true; };
  INPUT.set = t => { const d = draft(); d.set[t.dataset.k] = t.dataset.k === 'annualDiscount' ? t.value : (+t.value || 0); d.dirty = true; if (t.dataset.k === 'smsCost' || t.dataset.k.startsWith('smsPack')) render(); };
  ACT['plans-reset'] = () => { ST.plansDraft = null; render(); toast('أُعيدت القيم المحفوظة', 'refresh'); };
  ACT['plans-save'] = () => {
    const d = draft();
    const changes = [];
    d.plans.forEach((p, i) => { const o = D.PLANS[i]; ['price', 'barbers', 'sms'].forEach(k => { if (p[k] !== o[k]) changes.push(`${p.latin}: ${({ price: 'السعر', barbers: 'الحلاقون', sms: 'الرسائل' })[k]} ${o[k]} ← ${p[k]}`); }); });
    Object.keys(d.set).forEach(k => { if (d.set[k] !== D.SETTINGS[k]) changes.push(`${({ smsPack: 'حجم باقة الرسائل', smsPackPrice: 'سعر باقة الرسائل', smsCost: 'تكلفة الرسالة', usdRate: 'سعر الدولار', graceDays: 'مهلة السداد', trialDays: 'مدة التجربة', annualDiscount: 'خصم السنوي' })[k]}: ${D.SETTINGS[k] || '—'} ← ${d.set[k] || '—'}`); });
    if (!changes.length) { toast('لا تغييرات للحفظ', 'info'); return; }
    openModal({
      title: 'حفظ تغييرات الأسعار؟', sub: `${changes.length} تغييرات`,
      body: `<ul style="margin:0;padding-inline-start:18px">${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        <div class="field"><label>تُطبَّق الأسعار الجديدة على</label><div class="radio-cards"><button class="rcard on" data-act="chip-rcard"><b>المحلات الجديدة فقط</b><span>المحلات الحالية تحتفظ بسعرها</span></button><button class="rcard" data-act="chip-rcard"><b>الجميع من الشهر القادم</b><span>نُبلغ المالكين برسالة</span></button></div></div>`,
      foot: btn('احفظ', 'primary', 'data-act="plans-confirm"', 'check') + btn('رجوع', 'ghost', 'data-act="close"')
    });
    ST.pendingChanges = changes;
  };
  ACT['plans-confirm'] = () => {
    const d = draft();
    d.plans.forEach((p, i) => Object.assign(D.PLANS[i], JSON.parse(JSON.stringify(p))));
    Object.assign(D.SETTINGS, d.set);
    ST.pendingChanges.forEach(c => { D.PLAN_HISTORY.unshift({ when: 'الآن', who: D.ME.name, what: c }); });
    logAudit('settings', 'تعديل الأسعار', null, ST.pendingChanges.join(' · '));
    ST.plansDraft = null; closeModal(); render(); toast('حُفظت الأسعار وسُجّلت في السجل');
  };
})();
