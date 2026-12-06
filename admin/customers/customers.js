/* Customer lookup by phone (#customers): block, complaints and data deletion. */
(function () {
  const { I, esc, pill, btn, head, shopBy, openModal, closeModal, toast } = U;

  const norm = q => q.replace(/[^\d]/g, '').replace(/^218/, '').replace(/^(?!0)/, '0');
  SCREENS.customers = () => {
    const key = norm(ST.customerQuery);
    const c = D.CUSTOMERS[key];
    const queue = `<section class="card"><div class="card-h"><div class="t"><h3>بانتظار المعالجة</h3></div></div>
      <div class="stack s10 on-paper">
        <div class="ticket-h go" data-act="lookup" data-v="094 201 6655" role="button" tabindex="0"><div class="body"><b>طلب حذف بيانات</b><div class="small muted">094 201 6655 · منذ يوم · بريد إلكتروني</div></div><div class="stub">${pill(D.CUSTOMERS['0942016655'].deletion.status === 'done' ? 'مكتمل' : 'جديد', D.CUSTOMERS['0942016655'].deletion.status === 'done' ? 'teal' : 'alert')}</div></div>
        <div class="ticket-h go" data-act="lookup" data-v="091 888 2201" role="button" tabindex="0"><div class="body"><b>شكوى: المحل مغلق وقت الموعد</b><div class="small muted">091 888 2201 · بربر ستايل · اليوم</div></div><div class="stub">${pill('مفتوحة', 'yellow')}</div></div>
        <div class="ticket-h go" data-act="lookup" data-v="092 555 1234" role="button" tabindex="0"><div class="body"><b>اعتراض على حظر</b><div class="small muted">092 555 1234 · صالون المدينة · منذ يومين</div></div><div class="stub">${pill('مفتوحة', 'yellow')}</div></div>
      </div></section>
      <section class="card small muted stack s10">${I('shield')}<span>البحث يُسجَّل في سجل التدقيق. لا تشارك بيانات الزبون مع محل آخر غير الذي حجز فيه.</span></section>`;
    let result;
    if (!c) result = `<section class="card"><div class="empty" style="padding:32px">${I('search', 'lg')}<div style="margin-top:8px"><b>لا يوجد زبون بالرقم <span class="num">${esc(ST.customerQuery)}</span></b></div><div>تأكد من الرقم، أو أن الزبون حجز في محل يستخدم دورك.</div></div></section>`;
    else if (c.deletion && c.deletion.status === 'done') result = `<section class="card stack s10"><h2>بيانات محذوفة</h2><p style="margin:0">حُذف الاسم والرقم في ${c.deletion.doneAt}. بقيت ${c.bookings} حجوزات بلا هوية في إحصاءات المحلات.</p>${pill('مكتمل · مسجّل في السجل', 'teal')}</section>`;
    else result = `<section class="card stack">
        <div class="row wrap top"><div class="me" style="background:var(--teal);color:var(--cream)"><div class="av">${c.name[0]}</div></div>
          <div class="grow"><h2>${c.name} ${c.blockedAll ? pill('محظور في كل المحلات', 'alert', true) : ''}</h2><div class="sub"><span class="num">${c.phone}</span> · أول حجز ${c.firstSeen} · ${c.app ? 'يستخدم التطبيق' : 'يحجز من الرابط فقط'}</div></div>
          ${btn('اتصال', 'secondary sm', `data-act="toast" data-msg="اتصال بـ${c.phone}" data-icon="phone"`, 'phone')}</div>
        <div class="mini" style="grid-template-columns:repeat(4,1fr)"><div><b>${c.bookings}</b><span>حجوزات</span></div><div><b>${c.shops}</b><span>محلات</span></div><div class="${c.noShows >= 3 ? 'a' : ''}"><b>${c.noShows}</b><span>غياب</span></div><div><b>${c.cancels}</b><span>إلغاء</span></div></div>
        ${c.flags.map(f => `<div class="banner alert">${I('ban')}<div class="grow"><b>${f.text}</b><span>الحظر على مستوى المحل يقرره المالك.</span></div></div>`).join('')}
        <div class="row wrap">
          ${btn(c.blockedAll ? 'رفع الحظر الشامل' : 'حظر في كل المحلات', 'secondary', `data-act="block-modal" data-k="${norm(c.phone)}"`, 'ban')}
          ${btn('تسجيل شكوى', 'secondary', `data-act="complaint-modal" data-k="${norm(c.phone)}"`, 'note')}
          ${btn('حذف البيانات', c.deletion ? 'primary' : 'danger', `data-act="delete-modal" data-k="${norm(c.phone)}"`, 'trash')}
        </div>
        ${c.deletion ? `<div class="banner">${I('clock')}<div class="grow"><b>طلب حذف بيانات بانتظار التنفيذ</b><span>وصل في ${c.deletion.requested} عبر ${c.deletion.via}.</span></div></div>` : ''}
        <div><h3 style="margin-bottom:8px">الحجوزات</h3><div class="tw"><table class="t"><thead><tr><th>التاريخ</th><th>المحل</th><th>الحلاق</th><th>الخدمة</th><th>الحالة</th></tr></thead>
          <tbody>${c.history.map(h => `<tr class="r go" data-go="shop-${h.shop}" role="link" tabindex="0"><td>${h.date}</td><td>${shopBy(h.shop).name}</td><td>${h.barber}</td><td>${h.service}</td><td>${pill(h.status[0], h.status[1])}</td></tr>`).join('')}</tbody></table></div></div>
        <div><h3 style="margin-bottom:8px">الشكاوى</h3>${c.complaints.length ? `<div class="tl">${c.complaints.map((x, i) => `<div class="it"><span class="dot ${x.status[1]}"></span><div class="grow"><div class="h"><b>${x.date}</b><span class="row" style="gap:6px">${pill(x.status[0], x.status[1])}${x.status[0] === 'مفتوحة' ? btn('إغلاق', 'ghost sm', `data-act="close-complaint" data-k="${norm(c.phone)}" data-i="${i}"`, 'check') : ''}</span></div><p>${esc(x.text)}</p><div class="small muted">${x.by}</div></div></div>`).join('')}</div>` : '<div class="empty">لا شكاوى.</div>'}</div>
      </section>`;
    return {
      nav: 'customers', title: 'بحث الزبائن',
      html: `${head('بحث الزبائن', 'برقم الهاتف: الإساءة، الشكاوى، وطلبات حذف البيانات')}
        <form class="card row wrap" onsubmit="return false"><div class="prefix grow" style="min-width:220px"><input id="cq" class="input ltr" style="font-size:18px" value="${esc(ST.customerQuery)}" aria-label="رقم الهاتف" inputmode="tel"><span>+218</span></div>${btn('بحث', 'dark', 'data-act="lookup-go"', 'search')}
          <div class="chips small" style="width:100%"><span class="lbl-s">أمثلة:</span>${['092 555 1234', '091 888 2201', '094 201 6655', '091 000 0000'].map(n => `<button class="chip num" data-act="lookup" data-v="${n}">${n}</button>`).join('')}</div></form>
        <div class="grid g-side">${result}<div class="stack">${queue}</div></div>`
    };
  };
  ACT.lookup = t => { ST.customerQuery = t.dataset.v; logAudit('customers', 'بحث عن زبون', null, t.dataset.v); render(); };
  ACT['lookup-go'] = () => { ST.customerQuery = document.getElementById('cq').value; logAudit('customers', 'بحث عن زبون', null, ST.customerQuery); render(); };
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'cq') { e.preventDefault(); ACT['lookup-go'](); } });
  ACT['block-modal'] = t => {
    const c = D.CUSTOMERS[t.dataset.k];
    if (c.blockedAll) { c.blockedAll = false; logAudit('customers', 'رفع حظر زبون', null, c.phone); render(); toast('رُفع الحظر الشامل'); return; }
    openModal({
      title: `حظر ${c.name} في كل المحلات؟`, sub: c.phone,
      body: `<p style="margin:0">لن يستطيع الحجز عبر الرابط أو التطبيق في أي محل. استخدمه للإساءة الواضحة فقط (حجوزات وهمية، إزعاج). الغياب المتكرر يعالجه كل محل بنفسه.</p>
        <div class="field"><label>السبب (مطلوب، يُسجَّل)</label><select class="input"><option>حجوزات وهمية متكررة</option><option>إساءة لحلاق أو محل</option><option>انتحال رقم شخص آخر</option></select></div>
        <div class="field"><label>المدة</label><select class="input"><option>30 يوماً</option><option>90 يوماً</option><option>دائم</option></select></div>`,
      foot: btn('حظر', 'danger-solid', `data-act="block-ok" data-k="${t.dataset.k}"`, 'ban') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['block-ok'] = t => { const c = D.CUSTOMERS[t.dataset.k]; c.blockedAll = true; logAudit('customers', 'حظر زبون', null, `${c.phone} · كل المحلات`); closeModal(); render(); toast('حُظر الزبون في كل المحلات', 'ban'); };
  ACT['complaint-modal'] = t => {
    const c = D.CUSTOMERS[t.dataset.k];
    openModal({
      title: 'تسجيل شكوى', sub: `${c.name} · ${c.phone}`,
      body: `<div class="field"><label>المحل</label><select class="input">${[...new Set(c.history.map(h => h.shop))].map(s => `<option>${shopBy(s).name}</option>`).join('')}</select></div>
        <div class="field"><label>الشكوى</label><textarea id="cmp" class="input" placeholder="ماذا حدث؟"></textarea></div>`,
      foot: btn('سجّل الشكوى', 'primary', `data-act="complaint-ok" data-k="${t.dataset.k}"`) + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['complaint-ok'] = t => {
    const v = document.getElementById('cmp').value.trim(); if (!v) { toast('اكتب الشكوى أولاً', 'info'); return; }
    D.CUSTOMERS[t.dataset.k].complaints.unshift({ date: 'الآن', text: v, status: ['مفتوحة', 'yellow'], by: D.ME.name });
    logAudit('customers', 'تسجيل شكوى', null, D.CUSTOMERS[t.dataset.k].phone); closeModal(); render(); toast('سُجّلت الشكوى');
  };
  ACT['close-complaint'] = t => { const x = D.CUSTOMERS[t.dataset.k].complaints[+t.dataset.i]; x.status = ['مغلقة', 'teal']; logAudit('customers', 'إغلاق شكوى', null, D.CUSTOMERS[t.dataset.k].phone); render(); toast('أُغلقت الشكوى'); };
  ACT['delete-modal'] = t => {
    const c = D.CUSTOMERS[t.dataset.k];
    openModal({
      title: 'حذف بيانات الزبون', sub: `${c.name} · ${c.phone}`,
      body: `<div class="banner alert">${I('alert')}<div class="grow"><b>لا يمكن التراجع</b><span>يُحذف الاسم ورقم الهاتف من كل المحلات ومن التطبيق. تبقى ${c.bookings} حجوزات بلا هوية حتى لا تتغير إحصاءات المحلات. الحجوزات القادمة تُلغى ويُبلَّغ المحل.</span></div></div>
        <label class="check"><input type="checkbox" checked> تحققت من أن الطلب من صاحب الرقم (رمز SMS)</label>
        <div class="field"><label for="del-confirm">اكتب "حذف" للتأكيد</label><input id="del-confirm" class="input" placeholder="حذف"></div>`,
      foot: btn('احذف البيانات', 'danger-solid', `data-act="delete-ok" data-k="${t.dataset.k}"`, 'trash') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['delete-ok'] = t => {
    if (document.getElementById('del-confirm').value.trim() !== 'حذف') { toast('اكتب "حذف" للتأكيد', 'info'); return; }
    const c = D.CUSTOMERS[t.dataset.k]; c.deletion = Object.assign(c.deletion || { requested: 'اليوم', via: 'الدعم' }, { status: 'done', doneAt: '5 ديسمبر 2026' });
    logAudit('customers', 'حذف بيانات زبون', null, `${c.phone.slice(0, 3)} *** ${c.phone.slice(-4)} · اكتمل`); closeModal(); render(); toast('حُذفت بيانات الزبون', 'trash');
  };
})();
