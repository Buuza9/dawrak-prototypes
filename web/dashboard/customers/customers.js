/* دورك dashboard · customers (42) and block time (41): the customer list, no-show blocking, the customer
   profile (P8b on the phone), the week of breaks and days off, and the new-block sheet (P7b). */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  // S.cu (filter + selected customer) and S.bf (the block-time form) are shared state in core/app.js:
  // today, bookings, the booking link, the activity and the team page preset them before coming here
  const isPhone = () => !matchMedia('(min-width: 1024px)').matches;

  /* ---------- 42 · Customers ---------- */
  const custFilters = { all: () => true, reg: c => c.visits >= 8, ns: c => c.ns >= 2, blocked: c => c.blocked };
  function custDetail(c) {
    const hist = c.visits ? D.history : [];
    return `<div class="cd-top">${av(c, 72)}<div class="grow"><b>${c.name}</b><small class="num ph">${c.ph || 'بدون رقم'}</small>${c.blocked ? '<span class="pill pill-alert">' + ico('block', 13) + ' ممنوع من الرابط</span>' : c.visits >= 8 ? '<span class="pill pill-mint">زبون دايم</span>' : ''}</div>
      ${c.ph ? `<div class="bd-call"><button class="icon-btn" data-toast="يفتح الاتصال على ${c.ph}" data-icon="phone" aria-label="اتصل">${ico('phone', 20)}</button><button class="icon-btn wa" data-toast="يفتح واتساب مع ${c.name.split(' ')[0]}" data-icon="whatsapp" aria-label="واتساب">${ico('whatsapp', 20)}</button></div>` : ''}</div>
      <div class="cd-stats"><div><b class="num">${c.visits}</b><small>زيارة</small></div><div class="${c.ns ? 'al' : ''}"><b class="num">${c.ns}</b><small>غياب</small></div><div><b>${P(c.spend)}</b><small>صرف عندكم</small></div></div>
      <div class="row-line cd-block"><span class="row-ico ${c.blocked ? 'al' : ''}">${ico('block', 18)}</span><span class="grow"><b>ممنوع من الحجز بالرابط</b><small>${c.blocked ? 'انمنع تلقائيًا بعد ' + N(c.ns) + ' غيابات. يقدر يجي حضوري أو تحجزله انت.' : 'يتفعّل تلقائيًا بعد ' + N(S.threshold) + ' غيابات'}</small></span>${U.toggle(`customers.${S.customers.indexOf(c)}.blocked`, c.blocked, 'منع')}</div>
      ${hist.length ? `<div class="ov-sec">الزيارات</div>${hist.map(h => `<div class="row-line"><span class="row-ico">${ico(svc(h.svc).icon, 18)}</span><span class="grow"><b>${svc(h.svc).name} مع ${barber(h.b).short}</b><small>${h.d}</small></span>${stPill(h.st)}</div>`).join('')}` : '<p class="muted">ما عندهش زيارات قبل.</p>'}
      <button class="btn btn-primary btn-block cd-book" data-act="bookFor" data-id="${c.id}" data-open="quick-add">${ico('plus', 18)} احجز له</button>`;
  }
  DASH.screen('customers', {
    title: '42 · الزبائن', item: '42', nav: 'customers', tab: 'more', sub: true, hint: true, ptitle: 'الزبائن',
    render: () => {
      const f = S.cu.f; const list = S.customers.filter(c => !c.walk && custFilters[f](c)).sort((a, b) => b.visits - a.visits);
      const sel = cust(S.cu.sel) || list[0];
      const cnt = k => S.customers.filter(c => !c.walk && custFilters[k](c)).length;
      return `${head('الزبائن', `${N(S.customers.filter(c => !c.walk).length)} زبون · ${N(cnt('blocked'))} ممنوعين من الرابط`, `<label class="field srch d-only">${ico('search')}<input placeholder="دوّر بالاسم أو الرقم" data-input="cuSearch" aria-label="بحث"></label>`)}
      <section class="pane autoblock"><span class="row-ico">${ico('block', 20)}</span><div class="grow"><b>منع تلقائي بعد الغياب</b><small>بعد <span class="num">${S.threshold}</span> غيابات، الزبون ما يقدرش يحجز بالرابط. يقدر يجي حضوري، أو تحجزله انت.</small></div>
        <div class="stepper"><button data-act="thr" data-d="-1" aria-label="أقل">${ico('minus', 18)}</button><b>${N(S.threshold)}</b><button data-act="thr" data-d="1" aria-label="أكثر">${ico('plus', 18)}</button></div>${U.toggle('autoBlock', S.autoBlock, 'منع تلقائي')}</section>
      <div class="chips cu-chips">${[['all', 'الكل'], ['reg', 'دايمين'], ['ns', 'غياب متكرر'], ['blocked', 'ممنوعين']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-set="cu.f=${k}">${l} <span class="num">${cnt(k)}</span></button>`).join('')}</div>
      <label class="field srch m-only">${ico('search')}<input placeholder="دوّر بالاسم أو الرقم" data-input="cuSearch" aria-label="بحث"></label>
      <div class="cu-grid"><section class="pane cu-list"><div class="cu-h d-only"><span>الزبون</span><span>الرقم</span><span>زيارات</span><span>آخر زيارة</span><span>غياب</span></div>
        ${list.map(c => `<button class="cu-row tap ${sel && sel.id === c.id ? 'on' : ''}" data-act="pickCust" data-id="${c.id}" data-name="${c.name} ${c.ph}"><span class="cu-n">${av(c, 40)}<span><b>${c.name}</b><small class="m-only">${N(c.visits)} زيارة · آخر مرة ${c.last}</small></span></span><span class="num ph d-only">${c.ph || '—'}</span><span class="num d-only">${c.visits}</span><span class="d-only">${c.last}</span>
          <span class="cu-ns">${c.blocked ? `<span class="pill pill-alert">${ico('block', 13)} ممنوع</span>` : c.ns ? `<span class="pill pill-soft">${N(c.ns)} غياب</span>` : '<span class="muted num">0</span>'}</span></button>`).join('') || `<div class="empty">${ico('users', 30)}<b>ما فيش زبائن هنا</b><button class="btn btn-s btn-ghost" data-set="cu.f=all">شوف الكل</button></div>`}</section>
        ${sel ? `<aside class="pane pane-p cu-detail d-only">${custDetail(sel)}</aside>` : ''}</div>`;
    },
  });
  A.cuSearch = el => { const q = el.value.trim(); document.querySelectorAll('.cu-row').forEach(r => { r.hidden = q && !r.dataset.name.includes(q); }); };
  A.thr = el => { S.threshold = Math.max(2, Math.min(6, S.threshold + +el.dataset.d)); };
  A.pickCust = el => { S.cu.sel = el.dataset.id; if (isPhone()) { DASH.open('customer'); return false; } };
  A.bookFor = el => { const c = cust(el.dataset.id); Object.assign(S.qa, { name: c.name, ph: (c.ph || '').replace(/^0/, ''), more: true, b: c.fav || null, t: null }); if (DASH.overlayOpen) DASH.close(); return false; };
  DASH.overlay('customer', {
    title: 'P8b · ملف الزبون', item: '42', kind: 'panel', base: 'customers',
    render: () => `<div class="ovh"><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button><h2>ملف الزبون</h2></div>${custDetail(cust(S.cu.sel) || S.customers[0])}`,
  });


  /* ---------- 41 · Block time ---------- */
  const DAYS = [['today', 'السبت 5', 0], ['tomorrow', 'الأحد 6', 1], ['mon', 'الاثنين 7', 2], ['tue', 'الثلاثاء 8', 3], ['wed', 'الأربعاء 9', 4], ['thu', 'الخميس 10', 5], ['fri', 'الجمعة 11', 6]];
  const TYPE = { break: ['coffee', 'استراحة'], off: ['moon', 'يوم إجازة'], multi: ['calendar', 'عدة أيام'], friday: ['mosque', 'صلاة'] };
  const whoName = w => w === 'shop' ? 'المحل كامل' : barber(w).short;
  function conflicts() {
    const f = S.bf; if (f.day !== 'today') return [];
    return S.bookings.filter(b => ['booked'].includes(b.st) && (f.who === 'shop' || b.b === f.who) && (f.type !== 'break' || (b.t < f.to && f.from < b.t + b.dur)));
  }
  function blockForm(inOverlay) {
    const f = S.bf, cf = conflicts();
    const times = []; for (let t = D.m(10); t <= D.m(21); t += 15) times.push(t);
    const sel = (key, v) => `<label class="field sel">${ico('clock')}<select data-input="bfTime" data-k="${key}" aria-label="${key}">${times.map(t => `<option value="${t}" ${t === v ? 'selected' : ''}>${Tx(t)}</option>`).join('')}</select>${ico('chevD')}</label>`;
    return `<div class="bform"><div><label class="field-label">النوع</label><div class="seg">${Object.entries(TYPE).slice(0, 3).map(([k, [i, l]]) => `<button class="${f.type === k ? 'on' : ''}" data-set="bf.type=${k}">${ico(i, 15)} ${l}</button>`).join('')}</div></div>
      <div><label class="field-label">لمين</label><div class="chips wrap">${['nader', 'salem', 'ahmed', 'shop'].map(w => `<button class="chip ${f.who === w ? 'on' : ''}" data-set="bf.who=${w}">${w === 'shop' ? ico('door', 16) : av(barber(w), 26)}${whoName(w)}</button>`).join('')}</div></div>
      <div><label class="field-label">${f.type === 'multi' ? 'من يوم' : 'اليوم'}</label><div class="chips wrap">${DAYS.slice(0, 6).map(([k, l]) => `<button class="chip ${f.day === k ? 'on' : ''}" data-set="bf.day=${k}">${l}</button>`).join('')}</div></div>
      ${f.type === 'break' ? `<div class="fgrid two"><div><label class="field-label">من</label>${sel('from', f.from)}</div><div><label class="field-label">لين</label>${sel('to', f.to)}</div></div>
        <div class="row-line"><span class="grow"><b>كرّرها كل يوم</b><small>مثل استراحة الغدا</small></span>${U.toggle('bf.repeat', f.repeat, 'تكرار')}</div>` : f.type === 'multi' ? `<div><label class="field-label">كم يوم</label><div class="seg">${[2, 3, 5, 7].map(n => `<button class="${(f.n || 3) === n ? 'on' : ''}" data-set="bf.n=${n}"><span class="num">${n}</span> أيام</button>`).join('')}</div></div>` : ''}
      ${cf.length ? `<div class="note warn">${ico('alert', 18)}<span><b>فيه ${N(cf.length)} ${cf.length > 2 ? 'حجوزات' : 'حجز'} في الوقت هذا</b> (${cf.slice(0, 3).map(b => cust(b.c).name.split(' ')[0] + ' ' + Tx(b.t)).join('، ')}). بنبعتلهم رسالة يعاودوا يحجزوا.</span></div>` : `<div class="note">${ico('checkCircle', 18)} ما فيش حجوزات تتأثر.</div>`}
      <button class="btn btn-primary btn-block" data-act="bfSave">${ico('pause', 18)} أوقف الوقت</button></div>`;
  }
  DASH.screen('block', {
    title: '41 · إيقاف الأوقات', item: '41', nav: 'block', tab: 'more', sub: true, hint: true, ptitle: 'إيقاف الأوقات',
    render: () => `${head('إيقاف الأوقات', 'استراحات، إجازات، وأيام المحل مسكّر. الوقت الموقوف ما ينحجزش.', `<button class="btn btn-m btn-primary m-only" data-open="block-new">${ico('plus', 18)} إيقاف وقت</button>`)}
      <section class="pane pane-p wk d-only"><div class="pane-h"><h3>${ico('calendar', 18)} الأسبوع هذا</h3></div>
        <div class="wk-grid"><span></span>${DAYS.map(([k, l, i]) => `<span class="wk-d ${i === 0 ? 'today' : ''}">${l}</span>`).join('')}
        ${['nader', 'salem', 'ahmed', 'shop'].map(w => `<span class="wk-w">${w === 'shop' ? `<span class="row-ico">${ico('door', 16)}</span>` : av(barber(w), 30)}${whoName(w)}</span>${DAYS.map(([k, l, i]) => {
          const ks = S.blocks.filter(b => b.who === w && (b.dayKey === i || (b.repeat && b.type === 'break' && i < 6)));
          return `<span class="wk-c ${i === 6 ? 'fri' : ''}">${ks.map(b => `<button class="wk-k k-${b.type}" data-open="block-new" data-act="bfEdit" data-id="${b.id}">${ico(TYPE[b.type][0], 13)}<span>${b.type === 'off' ? 'إجازة' : b.label}${b.type === 'break' || b.type === 'friday' ? `<small>${Tx(b.from)}</small>` : ''}</span></button>`).join('')}</span>`;
        }).join('')}`).join('')}</div></section>
      <div class="blk-grid"><section class="pane pane-p"><div class="pane-h"><h3>${ico('list', 18)} الأوقات الموقوفة</h3><small class="muted">${N(S.blocks.length)}</small></div>
        ${S.blocks.map(b => `<div class="row-line kb"><span class="row-ico k-${b.type}">${ico(TYPE[b.type][0], 18)}</span><span class="grow"><b>${b.label} · ${whoName(b.who)}</b>
          <small>${b.day}${b.type !== 'off' && b.type !== 'multi' ? ' · ' + Tx(b.from) + ' – ' + Tx(b.to) : ''}${b.repeat ? ' · <span class="rep">يتكرر</span>' : ''}</small>${b.affected ? `<small class="al-t">${N(b.affected)} حجوزات تأثرت · بعثنالهم رسائل</small>` : ''}</span>
          <button class="icon-btn sm" data-open="block-new" data-act="bfEdit" data-id="${b.id}" aria-label="تعديل">${ico('edit', 17)}</button><button class="icon-btn sm" data-act="bfDel" data-id="${b.id}" aria-label="احذف">${ico('trash', 17)}</button></div>`).join('')}</section>
        <section class="pane pane-p d-only"><div class="pane-h"><h3>${ico('plus', 18)} إيقاف وقت جديد</h3></div>${blockForm()}</section></div>`,
  });
  A.bfTime = el => { S.bf[el.dataset.k] = +el.value; if (S.bf.to <= S.bf.from) S.bf.to = S.bf.from + 30; DASH.refresh(); };
  A.bfEdit = el => { const b = S.blocks.find(x => x.id === el.dataset.id); S.bf = { type: b.type === 'friday' ? 'break' : b.type, who: b.who, day: (DAYS.find(d => d[2] === b.dayKey) || DAYS[0])[0], from: b.from, to: b.to, repeat: b.repeat, edit: b.id }; return false; };
  A.bfDel = el => { const i = S.blocks.findIndex(x => x.id === el.dataset.id); const b = S.blocks.splice(i, 1)[0]; DASH.toast(`انشال: ${b.label}`, 'trash', () => S.blocks.splice(i, 0, b)); };
  A.bfSave = () => {
    const f = S.bf, cf = conflicts(), d = DAYS.find(x => x[0] === f.day);
    const k = { id: 'k' + Date.now(), who: f.who, type: f.type, day: f.type === 'multi' ? `${d[1]} + ${(f.n || 3) - 1} أيام` : d[2] === 0 ? 'اليوم' : d[1], dayKey: d[2], from: f.type === 'break' ? f.from : D.m(10), to: f.type === 'break' ? f.to : D.m(21), label: TYPE[f.type][1], repeat: f.type === 'break' && f.repeat, affected: cf.length || 0 };
    if (f.edit) S.blocks = S.blocks.filter(x => x.id !== f.edit);
    S.blocks.push(k); if (cf.length) S.sms.used += cf.length;
    S.bf = { type: 'break', who: 'nader', day: 'today', from: D.m(16), to: D.m(16, 30), repeat: false };
    if (DASH.overlayOpen) DASH.close();
    DASH.toast(`وقفنا الوقت: ${k.label} · ${whoName(k.who)}${cf.length ? ` · بعثنا ${cf.length} رسائل` : ''}`, 'pause', () => { S.blocks = S.blocks.filter(x => x !== k); });
  };
  DASH.overlay('block-new', {
    title: 'P7b · إيقاف وقت جديد', item: '41', kind: 'modal', base: 'block',
    render: () => `<div class="ovh"><h2>${S.bf.edit ? 'تعديل الوقت الموقوف' : 'إيقاف وقت جديد'}<small>الوقت الموقوف يختفي من الرابط والتطبيق</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>${blockForm(true)}`,
  });
})();
