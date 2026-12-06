/* دورك shop dashboard: the sheets that open from more than one feature page, so every page loads them.
   An overlay has to show over the page it was opened from, so these can't live in one feature folder:
     quick add (49 / 2b): the top bar and the phone tab bar, on every page; customers prefills it
     booking detail (71) + move + cancel: today, bookings, the queue, the activity, the barber's day
     record a no-show: today and the booking detail
     walk-in (3b / P3b → P3d): the queue and today
     QR poster (A4): the booking link, the queue and the setup wizard
     go Pro (6c): the plan, the team, reports and the setup wizard
   ROUTES (core/routes.js) still names a home feature for each, used when one is opened by its hash alone. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, srcTag, stPill, barber, svc, cust, lateOf } = U;
  const A = DASH.acts;
  const overlay = (name, def) => DASH.overlay(name, Object.assign({ core: true }, def));   // drawn on every page

  /* ---------- quick add (49 / 2b): modal on desktop, 2-tap sheet on phone ---------- */
  overlay('quick-add', {
    title: '49 · حجز سريع', item: '49, 2b', kind: 'modal', base: 'today',
    render: () => {
      const q = S.qa, s = svc(q.svc);
      const slots = q.b ? U.free(q.b, q.day, s.dur).slice(0, 16) : [];
      return `<div class="ovh"><h2>حجز سريع<small>اختار الحلاق، بعدين الوقت. هذا كل شي.</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <div class="seg qa-day">${[['today', 'اليوم'], ['tomorrow', 'بكرة']].map(([k, l]) => `<button class="${q.day === k ? 'on' : ''}" data-set="qa.day=${k};qa.t=null">${l}</button>`).join('')}</div>
      <div class="ov-sec"><b class="num">1</b> الحلاق</div>
      <div class="qa-barbers">${S.barbers.map(br => { const nf = q.day === 'today' ? U.nextFree(br.id) : U.free(br.id, 'tomorrow')[0]; return `<button class="qa-b ${q.b === br.id ? 'on' : ''}" data-set="qa.b=${br.id};qa.t=null">${av(br, 52)}<b>${br.short}</b><small>أول وقت ${nf ? T(nf) : '—'}</small></button>`; }).join('')}</div>
      <div class="ov-sec"><b class="num">2</b> الوقت ${q.b ? `<small class="muted">أوقات ${barber(q.b).short} الفاضية</small>` : ''}</div>
      ${q.b ? `<div class="slots">${slots.map(t => `<button class="slot ${q.t === t ? 'on' : ''}" data-set="qa.t=${t}">${T(t)}</button>`).join('')}</div>` : `<div class="slots ghost">${'<span></span>'.repeat(8)}<p>اختار حلاق باش تبان أوقاته</p></div>`}
      <div class="qa-svc"><span class="row-ico">${ico(s.icon, 18)}</span><span class="grow"><b>${s.name}</b><small>${N(s.dur)} د · ${P(s.price)}</small></span><button class="lnk" data-toggle="qa.svcOpen">${q.svcOpen ? 'تمام' : 'غيّر الخدمة'}</button></div>
      ${q.svcOpen ? `<div class="chips wrap">${S.services.map(x => `<button class="chip ${q.svc === x.id ? 'on' : ''}" data-set="qa.svc=${x.id};qa.t=null">${x.name}</button>`).join('')}</div>` : ''}
      <button class="qa-more" data-toggle="qa.more">${ico(q.more ? 'chevU' : 'chevD', 18)} اسم ورقم الزبون <small>(اختياري)</small></button>
      ${q.more ? `<div class="fgrid"><label class="field">${ico('user')}<input placeholder="اسم الزبون" value="${U.esc(q.name)}" data-input="qaName"></label>
        <label class="field"><span class="pre">+218</span><input dir="ltr" inputmode="tel" placeholder="91 234 5678" value="${U.esc(q.ph)}" data-input="qaPh"></label>
        <p class="muted small-note">${ico('sms', 14)} مع الرقم ينبعتله تذكير SMS قبل ساعة. بدون رقم، ما فيش تذكير.</p></div>` : ''}
      <div class="ov-actions"><button class="btn btn-primary btn-block" data-act="qaSave" ${q.b && q.t ? '' : 'disabled'}>${ico('check', 18)} ${q.b && q.t ? `احجز ${Tx(q.t)} مع ${barber(q.b).short}` : 'اختار الحلاق والوقت'}</button></div>`;
    },
  });
  A.qaName = el => { S.qa.name = el.value; };
  A.qaPh = el => { S.qa.ph = el.value; };
  A.qaSave = () => {
    const q = S.qa; if (!q.b || !q.t) return false;
    let c = q.name ? S.customers.find(x => x.name === q.name.trim()) : null;
    if (!c) { c = { id: 'cn' + Date.now(), name: q.name.trim() || 'زبون بدون اسم', ph: q.ph ? '0' + q.ph : '', visits: 0, last: 'أول مرة', ns: 0, spend: 0, isNew: true }; S.customers.push(c); }
    const b = { id: 'bn' + Date.now(), code: 'D-' + (4830 + S.bookings.length), b: q.b, t: q.t, dur: svc(q.svc).dur, c: c.id, svc: q.svc, src: 'phone', st: 'booked' };
    if (q.day === 'today') S.bookings.push(b); else S.later.unshift(Object.assign(b, { day: 'tomorrow', dayLabel: 'الأحد 6 ديسمبر' }));
    const msg = `تم الحجز · ${Tx(q.t)} مع ${barber(q.b).short}${q.day === 'today' ? '' : ' بكرة'}${c.ph ? ' · التذكير بيوصله SMS' : ''}`;
    Object.assign(S.qa, { b: null, t: null, svc: 'cut', more: false, svcOpen: false, name: '', ph: '', day: 'today' });
    DASH.close(); DASH.toast(msg, 'checkCircle', () => { S.bookings = S.bookings.filter(x => x !== b); S.later = S.later.filter(x => x !== b); });
  };

  /* ---------- no-show sheet ---------- */
  overlay('no-show', {
    title: 'P1c · تسجيل غياب', item: '46', kind: 'modal', base: 'today', sel: 'b4781',
    onOpen: s => { const b = U.bk(s.sel); if (!b || ['noshow', 'cancelled', 'done'].includes(b.st)) { const p = s.bookings.find(x => x.st === 'pending') || U.bk('b4821'); s.sel = p.id; } },
    render: () => {
      const b = U.bk(S.sel) || S.bookings.find(x => x.st === 'pending') || U.bk('b4821'), c = cust(b.c), n = c.ns + 1, max = S.threshold;
      return `<div class="ovh"><h2>تسجيل غياب<small>${c.name} · ${T(b.t)} مع ${barber(b.b).short}</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <div class="ns-card pane pane-p">${av(c, 54)}<div class="grow"><b>هذا الغياب رقم <span class="num">${n}</span> من <span class="num">${max}</span></b>
        <div class="strikes">${Array.from({ length: max }, (_, i) => `<i class="${i < c.ns ? 'on' : i === c.ns ? 'new' : ''}">${ico('x', 14)}</i>`).join('')}</div>
        <small>${n >= max ? '<b class="al-t">بيتمنع من الحجز بالرابط.</b> يقدر يجي حضوري، أو تحجزله انت.' : `بعد ${N(max - n)} غياب ثاني ينمنع من الحجز بالرابط بس.`}</small></div></div>
      <div class="row-line"><span class="row-ico">${ico('sms', 18)}</span><span class="grow"><b>ابعتله رسالة يعاود يحجز</b><small>رسالة SMS وحدة من باقتك (${N(S.sms.used + "/" + S.sms.cap)})</small></span>${U.toggle('ns.sms', S.ns.sms, 'رسالة')}</div>
      <div class="ov-actions"><button class="btn btn-paper" data-close>رجوع</button><button class="btn btn-danger-solid" data-act="noShow">${ico('x', 18)} سجّل غياب</button></div>`;
    },
  });
  A.noShow = () => {
    const b = U.bk(S.sel) || S.bookings.find(x => x.st === 'pending'); const c = cust(b.c); const prev = b.st;
    b.st = 'noshow'; c.ns++; const blocked = S.autoBlock && c.ns >= S.threshold && !c.blocked; if (blocked) c.blocked = true;
    if (S.ns.sms) S.sms.used++;
    DASH.close();
    DASH.toast(blocked ? `${c.name.split(' ')[0]}: ${c.ns} غيابات. انمنع من الحجز بالرابط` : `سجّلنا غياب ${c.name.split(' ')[0]} (${c.ns}/${S.threshold})${S.ns.sms ? ' · انبعتتله رسالة' : ''}`, 'xCircle', () => { b.st = prev; c.ns--; if (blocked) c.blocked = false; if (S.ns.sms) S.sms.used--; });
  };

  /* ---------- booking detail (71): side panel on desktop, sheet on phone ---------- */
  overlay('booking', {
    title: '71 · تفاصيل الحجز', item: '71', kind: 'panel', base: 'bookings', sel: 'b4821',
    render: () => {
      const b = U.bk(S.sel) || U.bk('b4821'), c = cust(b.c) || { name: '—', ph: '', visits: 0, ns: 0 }, s = svc(b.svc), br = barber(b.b), late = lateOf(b);
      const past = b.st === 'pending' || b.st === 'chair';
      const stBtns = [['booked', 'محجوز', 'clock'], ['chair', 'وصل · في الكرسي', 'scissors'], ['done', 'خلص', 'check'], ['noshow', 'غياب', 'x']];
      const hist = D.history.slice(0, c.visits ? 4 : 0);
      return `<div class="ovh"><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button><h2>حجز <span class="num">${b.code}</span><small>${b.dayLabel || 'اليوم، السبت 5 ديسمبر'}</small></h2>${stPill(b.st)}</div>
      ${late ? `<div class="note yel">${ico('timer', 18)}<span><b>${c.name.split(' ')[0]} بعت إنه متأخر ${N(late.mins)} د.</b> <button class="lnk" data-act="lateKeep" data-a="${late.id}">خلّي دوره</button> · <button class="lnk" data-act="lateMove" data-a="${late.id}">حرّكه لبعد</button></span></div>` : ''}
      <div class="bd-ticket ticket"><div class="bd-top">${av(c, 56)}<div class="grow"><b>${c.name}</b><small class="num ph">${c.ph || 'بدون رقم: ما يوصلهش تذكير'}</small>
        <small>${c.isNew ? '<span class="pill pill-soft">زبون جديد</span>' : `${N(c.visits)} زيارة · ${c.ns ? `<span class="al-t">${N(c.ns)} غياب</span>` : 'ما عندهش غياب'}`}</small></div>
        <div class="bd-call">${c.ph ? `<button class="icon-btn" data-toast="يفتح الاتصال على ${c.ph}" data-icon="phone" aria-label="اتصل">${ico('phone', 20)}</button><button class="icon-btn wa" data-toast="يفتح واتساب مع ${c.name.split(' ')[0]}" data-icon="whatsapp" aria-label="واتساب">${ico('whatsapp', 20)}</button>` : ''}</div></div>
        <div class="ticket-perf"></div>
        <div class="bd-bot"><div><small>الوقت</small>${T(b.t, 'big')}<small>${N(b.dur)} دقيقة</small></div><div><small>الحلاق</small><b>${br.short}</b><small>${s.name}</small></div><div><small>السعر</small>${P(s.price, 'big')}<small>${srcTag(b.src)}</small></div></div></div>
      <div class="ov-sec">الحالة</div>
      <div class="st-seg">${stBtns.map(([k, l, i]) => `<button class="${b.st === k ? 'on' : ''} ${k === 'noshow' ? 'al' : ''}" ${k === 'noshow' && b.st !== 'noshow' ? `data-open="no-show" data-id="${b.id}"` : `data-act="setSt" data-st="${k}"`}>${ico(i, 16)}${l}</button>`).join('')}</div>
      <div class="ov-sec">التذكير</div>
      <div class="note">${ico(b.src === 'app' ? 'bell' : 'sms', 18)}<span>${b.src === 'app' ? 'تذكير مجاني في التطبيق قبل ساعة' : c.ph ? `رسالة SMS ${b.t - 60 > S.now ? 'تنبعت ' + Tx(b.t - 60) : 'انبعتت ' + Tx(b.t - 60)} (ساعة قبل الموعد)` : 'بدون رقم: ما فيش تذكير'}</span></div>
      <div class="bd-actions">
        <button class="btn btn-m btn-dark" data-open="move" data-id="${b.id}">${ico('swap', 18)} حرّك الموعد</button>
        <button class="btn btn-m btn-paper" ${c.ph ? `data-act="smsAgain"` : 'data-toast="ما عندهش رقم مسجّل" data-icon="info"'}>${ico('send', 18)} ابعت SMS مرة ثانية</button>
        <button class="btn btn-m btn-danger" data-open="cancel-booking" data-id="${b.id}" ${b.st === 'cancelled' ? 'disabled' : ''}>${ico('xCircle', 18)} الغِ الحجز</button></div>
      ${hist.length ? `<div class="ov-sec">آخر الزيارات <button class="lnk" data-close data-go="customers" data-set="cu.sel=${c.id}">ملف الزبون ${ico('chevL', 14)}</button></div>
        <div class="pane pane-p hist">${hist.map(h => `<div class="row-line"><span class="row-ico">${ico(svc(h.svc).icon, 18)}</span><span class="grow"><b>${svc(h.svc).name} مع ${barber(h.b).short}</b><small>${h.d}</small></span>${stPill(h.st)}</div>`).join('')}</div>` : ''}
      <p class="muted small-note">انحجز ${{ app: 'من التطبيق', link: 'من رابط الحجز', walk: 'حضوري من الطابور', phone: 'بالتلفون (سجّلته انت)' }[b.src]}${past ? ' · وقته بدا' : ''}</p>`;
    },
  });
  A.setSt = el => { const b = U.bk(S.sel); const prev = b.st; b.st = el.dataset.st; DASH.toast(`الحالة: ${{ booked: 'محجوز', chair: 'في الكرسي', done: 'خلص' }[b.st]}`, 'check', () => { b.st = prev; }); };
  A.smsAgain = () => { const b = U.bk(S.sel); S.sms.used++; DASH.toast(`انبعتت رسالة لـ ${cust(b.c).name.split(' ')[0]} · ${S.sms.used}/${S.sms.cap} رسالة`, 'sms'); };

  /* ---------- move ---------- */
  overlay('move', {
    title: 'تحريك الموعد', item: '71', kind: 'modal', base: 'bookings', sel: 'b4821',
    onOpen: s => { const b = U.bk(s.sel); s.mv = { b: b.b, t: null }; },
    render: () => {
      const b = U.bk(S.sel), c = cust(b.c), m = S.mv; const slots = U.free(m.b, b.day ? 'tomorrow' : 'today', b.dur, b.id).slice(0, 16);
      return `<div class="ovh"><h2>حرّك موعد ${c.name.split(' ')[0]}<small>توا ${T(b.t)} مع ${barber(b.b).short}</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <div class="ov-sec">الحلاق</div>
      <div class="chips wrap">${S.barbers.map(br => `<button class="chip ${m.b === br.id ? 'on' : ''}" data-set="mv.b=${br.id};mv.t=null">${av(br, 26)}${br.short}</button>`).join('')}</div>
      <div class="ov-sec">الوقت الجديد</div>
      <div class="slots">${slots.map(t => `<button class="slot ${m.t === t ? 'on' : ''}" data-set="mv.t=${t}">${T(t)}</button>`).join('')}</div>
      <p class="note" style="margin-top:12px">${ico('sms', 18)} ${c.ph ? 'ينبعتله SMS بالوقت الجديد (رسالة وحدة).' : 'ما عندهش رقم: بلّغه بنفسك.'}</p>
      <div class="ov-actions"><button class="btn btn-paper" data-close>رجوع</button><button class="btn btn-primary" data-act="mvSave" ${m.t ? '' : 'disabled'}>${ico('swap', 18)} ${m.t ? 'حرّك لـ ' + Tx(m.t) : 'اختار وقت'}</button></div>`;
    },
  });
  A.mvSave = () => {
    const b = U.bk(S.sel), m = S.mv; if (!m.t) return false; const old = { t: b.t, b: b.b };
    b.t = m.t; b.b = m.b; if (cust(b.c).ph) S.sms.used++;
    const la = lateOf(b); if (la) la.res = 'move';
    DASH.close(); DASH.toast(`حرّكنا الموعد لـ ${Tx(b.t)} مع ${barber(b.b).short}`, 'swap', () => { b.t = old.t; b.b = old.b; });
  };

  /* ---------- cancel ---------- */
  overlay('cancel-booking', {
    title: 'إلغاء حجز', item: '71', kind: 'dialog', base: 'bookings', sel: 'b4821',
    render: () => {
      const b = U.bk(S.sel), c = cust(b.c);
      return `<div class="dlg-ico al">${ico('xCircle', 30)}</div><h2 class="dlg-t">تبي تلغي حجز ${c.name.split(' ')[0]}؟</h2>
      <p class="dlg-p">${T(b.t)} مع ${barber(b.b).short} · ${svc(b.svc).name}. الوقت يرجع فاضي في الرابط.</p>
      <div class="row-line"><span class="grow"><b>ابعتله رسالة بالإلغاء</b><small>SMS وحدة</small></span>${U.toggle('cx.sms', S.cx.sms, 'رسالة')}</div>
      <div class="ov-actions"><button class="btn btn-paper" data-open="booking" data-id="${b.id}">لا، رجوع</button><button class="btn btn-danger-solid" data-act="cancelBk">الغِ الحجز</button></div>`;
    },
  });
  A.cancelBk = () => { const b = U.bk(S.sel); const prev = b.st; b.st = 'cancelled'; if (S.cx.sms) S.sms.used++; DASH.close(); DASH.toast(`انلغى حجز ${cust(b.c).name.split(' ')[0]}${S.cx.sms ? ' وانبعتتله رسالة' : ''}`, 'xCircle', () => { b.st = prev; }); };

  /* ---------- walk-in (3b / P3b → P3d) ---------- */
  overlay('walk-in', {
    title: 'P3b · زبون حضوري', item: '48, 3b', kind: 'modal', base: 'queue',
    onOpen: s => { s.wi.added = null; },
    render: () => {
      const w = S.wi;
      if (w.added) return `<div class="ovh"><h2>انضاف للطابور</h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
        <div class="wi-ticket ticket yellow"><div class="wi-top"><small>رقمه</small><b class="num">A-${w.added.n}</b><span>${w.added.name}</span></div><div class="ticket-perf"></div>
        <div class="wi-bot"><span>قدّامه <b class="num">${S.queue.waiting.length - 1}</b></span><span>تقريبًا <b class="num">${(S.queue.waiting.length - 1) * 12 + 5}</b> د</span><span>${w.added.pref ? barber(w.added.pref).short : 'أي حلاق'}</span></div></div>
        <div class="ov-actions"><button class="btn btn-paper" data-toast="انبعت رقمه على واتساب" data-icon="whatsapp">${ico('whatsapp', 18)} ابعتله الرقم</button><button class="btn btn-dark" data-close data-go="queue">تمام</button></div>`;
      return `<div class="ovh"><h2>زبون حضوري<small>ياخذ الرقم <span class="num">A-${S.queue.next}</span></small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <label class="field-label">الاسم (اختياري)</label><label class="field">${ico('user')}<input placeholder="مثلاً: عصام" value="${U.esc(w.name)}" data-input="wiName"></label>
      <div class="ov-sec">يبي حلاق معيّن؟</div>
      <div class="chips wrap">${[['any', 'أي حلاق (أسرع)'], ...S.barbers.map(b => [b.id, b.short])].map(([k, l]) => `<button class="chip ${w.pref === k ? 'on' : ''}" data-set="wi.pref=${k}">${k !== 'any' ? av(barber(k), 26) : ico('bolt', 16)}${l}</button>`).join('')}</div>
      <div class="ov-sec">الخدمة</div>
      <div class="chips wrap">${S.services.slice(0, 5).map(x => `<button class="chip ${w.svc === x.id ? 'on' : ''}" data-set="wi.svc=${x.id}">${x.name}</button>`).join('')}</div>
      <p class="note" style="margin-top:14px">${ico('clock', 18)} قدّامه ${N(S.queue.waiting.length)} · الانتظار تقريبًا ${N(S.queue.waiting.length * 12 + 5)} د</p>
      <div class="ov-actions"><button class="btn btn-paper" data-close>إلغاء</button><button class="btn btn-primary" data-act="wiAdd">${ico('plus', 18)} أضف · ${N("A-" + S.queue.next)}</button></div>`;
    },
  });
  A.wiName = el => { S.wi.name = el.value; };
  A.wiAdd = () => {
    const w = S.wi; const q = { n: S.queue.next++, name: w.name.trim() || 'زبون حضوري', pref: w.pref === 'any' ? null : w.pref, since: S.now, src: 'counter', svc: w.svc };
    S.queue.waiting.push(q); w.added = q; w.name = ''; w.pref = 'any';
  };

  /* ---------- QR poster (A4) ---------- */
  U.poster = function (big) {
    return `<div class="poster ${big ? 'big' : ''}"><div class="po-top">${Art.logo(big ? 92 : 64)}</div><div class="po-body"><b>${U.esc(S.prof.name)}</b><span>احجز دورك بدون انتظار</span>
      <div class="po-qr">${Art.qr('dawrak.ly/nader', big ? 210 : 132)}</div><span class="po-link">dawrak.ly/nader</span><small>صوّر الكود بكاميرا جوالك · ${S.prof.area}</small></div></div>`;
  };
  overlay('poster', {
    title: 'بوستر QR (A4)', item: '43', kind: 'modal', base: 'link',
    render: () => `<div class="ovh"><h2>بوستر QR<small>A4 للطباعة · علّقه عند الباب أو المراية</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>${U.poster(true)}
      <div class="ov-actions"><button class="btn btn-paper" data-toast="ملف PDF للبوستر جاهز" data-icon="download">${ico('download', 18)} PDF</button><button class="btn btn-dark" data-toast="يفتح نافذة الطباعة" data-icon="printer">${ico('printer', 18)} اطبع</button></div>`,
  });

  /* ---------- go Pro (6c) ---------- */
  overlay('pro', {
    title: '6c · الترقية إلى Pro', item: '40, 6c', kind: 'modal', base: 'plan',
    render: () => `<div class="ovh"><h2>باقة Pro<small>للمحلات اللي كبرت</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <div class="pro-hero"><div class="ph-art">${Art.interior(4)}</div><div class="ph-t"><span class="num">150</span> د.ل <small>/ شهر</small></div></div>
      <div class="cmp"><div class="cmp-h"><span></span><span>Basic</span><span>Pro</span></div>
        ${[['الحلاقين', '3', 'بدون حد'], ['رسائل SMS', '200', '600'], ['التقارير', 'أساسية', 'متقدمة'], ['عربون عند الحجز', '—', '✓']].map(([a, b, c]) => `<div class="cmp-r"><span>${a}</span><span>${b}</span><b>${c}</b></div>`).join('')}</div>
      <p class="note">${ico('info', 18)}<span>ما فيش دفع داخل التطبيق. نبعتولك طريقة الدفع على واتساب، والباقة تتفعّل بعد ما يوصل. <span class="concept-tag">◇ مفهوم</span></span></p>
      <div class="ov-actions"><button class="btn btn-paper" data-close>مش توا</button><button class="btn btn-primary" data-act="askPro" ${S.proAsked ? 'disabled' : ''}>${S.proAsked ? 'الطلب وصل' : 'اطلب الترقية'}</button></div>`,
  });
  A.askPro = () => { S.proAsked = true; DASH.close(); DASH.go('plan'); DASH.toast('وصل طلبك. فريق دورك يكلمك على واتساب اليوم', 'whatsapp'); };
})();
