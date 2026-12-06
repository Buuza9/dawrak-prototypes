/* manage: the booking page behind the SMS link, with reschedule, running late and cancel
   (manage, manage-move, manage-moved, manage-late, manage-late-sent, manage-cancel, manage-cancelled).
   Registers its screens and actions with the core router; shared helpers come from BL.ui. */
(function (BL) {
  const { SHOP } = BL.data;
  const { LATE, REASONS } = BL.data.manage;
  const { ico, T, Tplain, dayLabelHTML, esc, bi, day, minWord, fmtPhone, slotStatus, markTile, topbar, ctaBar, yellow, ra, qchip, ticket, timePicker } = BL.ui;
  const S = BL.state, screens = BL.screens, screen = BL.screen;
  const { go, toast, render } = BL;

  screen('manage', {
    title: '66 · حجزك (من رابط الرسالة)', group: 'إدارة', url: 'b/D4821', parent: 'sms',
    render: () => {
      const bk = S.bk;
      if (bk.status === 'cancelled') return screens['manage-cancelled'].render();
      const first = bk.name.split(' ')[0];
      const cutoff = bk.slot - 120;
      return `<div class="scroll">
        <div class="shop-mini"><span class="sm-ic">${markTile(28)}</span><div class="grow"><b>${SHOP.name}</b><span>${SHOP.area}</span></div>
          <button class="icon-btn" data-toast="نسخنا رابط حجزك" aria-label="نسخ الرابط">${ico('copy')}</button></div>
        <div class="pad">
          <h1 class="big-title">مرحبتين ${esc(first)}، هذا حجزك</h1>
          ${ticket(bk)}
          <div class="chip-row">${qchip(3)}</div>
          ${bk.late ? `<div class="note-card"><span class="nc-i">${ico('send')}</span><span>بلّغت المحل إنك متأخر <b><span class="num">${bk.late}</span> ${minWord(bk.late)}</b>. ${bi(bk.barber).short} يستناك لين <b>${T(bk.slot + bk.late)}</b>.</span></div>` : ''}
          <div class="ractions" style="margin-top:18px">
            ${ra('phone', 'اتصال', 'يفتح الاتصال: 091 555 1234')}${ra('whatsapp', 'واتساب', 'يفتح واتساب استوديو نادر')}${ra('nav', 'الاتجاهات', 'يفتح الخريطة: حي الأندلس')}${ra('calendar', 'التقويم', 'انضاف للتقويم')}
          </div>
          <div class="lcard">
            <button class="lrow" data-go="manage-late"><span class="li">${ico('timer')}</span><span class="lt">تأخرت؟ بلّغ المحل<small>قول لهم <span class="num">5</span> أو <span class="num">10</span> أو <span class="num">15</span> دقيقة</small></span>${ico('chevL')}</button>
            <button class="lrow danger" data-go="manage-cancel"><span class="li">${ico('xCircle')}</span><span class="lt">إلغاء الموعد<small>مجاني لين ${Tplain(cutoff)}</small></span>${ico('chevL')}</button>
          </div>
          <div class="hint teal">${ico('info')}<span>التغيير والإلغاء مجاني لين ساعتين قبل الموعد (لين ${T(cutoff)}). بعدها كلّم المحل مباشرة.</span></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('غيّر الموعد', 'data-go="manage-move"', 'calendar'))}`;
    },
  });
  screen('manage-move', {
    title: '66b · تغيير الموعد', group: 'إدارة', url: 'b/D4821', parent: 'manage',
    render: () => {
      const bk = S.bk, b = bi(bk.barber);
      return `<div class="scroll">
        ${topbar('غيّر الموعد', 'manage')}
        <div class="pad">
          <div class="note-card" style="margin-top:6px"><span class="nc-i">${ico('calendar')}</span><span class="grow">موعدك الحالي<br><b>${dayLabelHTML(bk.day)} · ${T(bk.slot)}</b> مع ${b.short}</span></div>
          ${timePicker(bk.barber, S.moveDay, S.moveSlot, S.movePeriod, 'm')}
          <div class="hint teal">${ico('info')}<span>نفس الحلاق ونفس الخدمة. تبي حلاق ثاني؟ ألغِ واحجز من جديد، أو كلّم المحل.</span></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('ثبّت الموعد الجديد', S.moveSlot != null ? 'data-act="move"' : 'data-toast="اختار الوقت الجديد أول"', 'check'),
        S.moveSlot != null ? `<span>الجديد: <b>${day(S.moveDay).rel || day(S.moveDay).wd} ${T(S.moveSlot)}</b></span><span>بدل ${day(bk.day).rel || day(bk.day).wd} ${T(bk.slot)}</span>` : '<span>اختار يوم ووقت جديد</span>')}`;
    },
  });
  screen('manage-moved', {
    title: '66c · تغيّر الموعد (تذكرة محدثة)', group: 'إدارة', url: 'b/D4821', parent: 'manage',
    enter: () => { if (!S.bk.old) { S.bk.old = { day: 'sat5', slot: 990 }; S.bk.day = 'sun6'; S.bk.slot = 1020; } },
    render: () => {
      const bk = S.bk;
      return `<div class="scroll">
        <div class="done-head"><span class="done-ring">${ico('refresh')}</span><h1>تغيّر موعدك</h1>
          <p>بعتنالك SMS بالموعد الجديد، والتذكير يتحرك معاه.</p></div>
        <div class="pad">
          ${ticket(bk)}
          <div class="note-card"><span class="nc-i">${ico('bell')}</span><span>التذكير الجديد: <b>${dayLabelHTML(bk.day)} ${T(bk.slot - 60)}</b>.</span></div>
          <div class="ghost-row"><button class="btn btn-paper" data-go="manage">${ico('back')}<span>رجوع لحجزي</span></button></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('أضف للتقويم', 'data-act="cal"', 'calendar'))}`;
    },
  });
  screen('manage-late', {
    title: '66f · تأخرت؟ بلّغ المحل (نافذة)', group: 'إدارة', url: 'b/D4821', overlay: 'manage',
    render: () => {
      const bk = S.bk, b = bi(bk.barber);
      return `<button class="icon-btn sh-x" data-go="manage" aria-label="إغلاق">${ico('x')}</button>
        <h2>تأخرت شوية؟</h2>
        <p class="sh-sub">قول للمحل كم تتأخر، و${b.short} يخلّي دورك.</p>
        <div class="late-chips">${LATE.map(n => `<button class="late-chip ${S.late === n ? 'on' : ''}" data-act="late" data-v="${n}" aria-pressed="${S.late === n}"><span class="num">${n}</span><small>${minWord(n)}</small></button>`).join('')}</div>
        <div class="hint teal">${ico('clock')}<span>${b.short} يستناك لين <b>${T(bk.slot + S.late)}</b>. بعدها ممكن ياخذ الزبون اللي بعدك.</span></div>
        <div class="sh-actions">
          <button class="btn btn-primary btn-block" data-act="sendlate">${ico('send')}<span>بلّغ المحل</span></button>
          <button class="btn btn-ghost btn-block" data-go="manage-move">أكثر من <span class="num">15</span> دقيقة؟ غيّر الموعد</button>
        </div>`;
    },
  });
  screen('manage-late-sent', {
    title: '66g · المحل وصلته رسالتك', group: 'إدارة', url: 'b/D4821', parent: 'manage',
    enter: () => { if (!S.bk.late) S.bk.late = S.late; },
    render: () => {
      const bk = S.bk, b = bi(bk.barber);
      return `<div class="scroll">
        <div class="done-head"><span class="done-ring soft">${ico('send')}</span><h1>المحل وصلته رسالتك</h1>
          <p>${b.short} عارف إنك متأخر <span class="num">${bk.late}</span> ${minWord(bk.late)}، ويستناك لين ${T(bk.slot + bk.late)}.</p></div>
        <div class="pad">
          ${ticket(bk)}
          <div class="chip-row">${qchip(2)}</div>
          <div class="ghost-row"><button class="btn btn-paper" data-go="manage">${ico('back')}<span>رجوع لحجزي</span></button>
            <button class="btn btn-paper" data-toast="يفتح الاتصال: 091 555 1234">${ico('phone')}<span>اتصل</span></button></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('الاتجاهات للمحل', 'data-toast="يفتح الخريطة: استوديو نادر، حي الأندلس"', 'nav'))}`;
    },
  });

  screen('manage-cancel', {
    title: '66d · إلغاء الموعد (نافذة)', group: 'إدارة', url: 'b/D4821', overlay: 'manage',
    render: () => {
      const bk = S.bk;
      const R = REASONS;
      return `<button class="icon-btn sh-x" data-go="manage" aria-label="إغلاق">${ico('x')}</button>
        <h2>تبي تلغي موعدك؟</h2>
        <p class="sh-sub">${dayLabelHTML(bk.day)} · ${T(bk.slot)} مع ${bi(bk.barber).short}</p>
        <div class="hint ok">${ico('checkCircle')}<span><b>الإلغاء مجاني.</b> باقي وقت لين ${T(bk.slot - 120)} (ساعتين قبل الموعد). الوقت يرجع فاضي لزبون ثاني.</span></div>
        <h3 class="h-sec" style="font-size:16px;margin:18px 0 0">قولنا السبب <small>اختياري، يوصل للمحل</small></h3>
        <div class="reason-chips">${R.map(r => `<button class="chip ${S.reasons.includes(r) ? 'on' : ''}" data-act="reason" data-v="${r}" aria-pressed="${S.reasons.includes(r)}">${r}</button>`).join('')}</div>
        <div class="sh-actions">
          <button class="btn btn-danger-solid btn-block" data-act="cancel">${ico('xCircle')}<span>إلغاء الموعد</span></button>
          <button class="btn btn-ghost btn-block" data-go="manage">لا، خلّي موعدي</button>
        </div>`;
    },
  });
  screen('manage-cancelled', {
    title: '66e · تم الإلغاء', group: 'إدارة', url: 'b/D4821', parent: 'manage',
    enter: () => { S.bk.status = 'cancelled'; },
    render: () => {
      const bk = Object.assign({}, S.bk, { status: 'cancelled' });
      return `<div class="scroll">
        <div class="done-head"><span class="done-ring alert">${ico('x')}</span><h1>ألغينا موعدك</h1>
          <p>بلّغنا ${SHOP.name}، والوقت رجع فاضي لغيرك. شكرًا إنك بلّغت بدري.</p></div>
        <div class="pad">
          ${ticket(bk, { noCode: true })}
          <div class="note-card"><span class="nc-i">${ico('checkCircle')}</span><span>ما فيش أي رسوم، وما يتحسب عليك غياب.</span></div>
          <div class="ghost-row"><button class="btn btn-paper" data-toast="يفتح الاتصال: 091 555 1234">${ico('phone')}<span>اتصل بالمحل</span></button>
            <button class="btn btn-paper" data-toast="يفتح واتساب استوديو نادر">${ico('whatsapp')}<span>واتساب</span></button></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('احجز من جديد', 'data-act="rebook"', 'calendar'))}`;
    },
  });

  BL.act({
    mday(el) { S.moveDay = el.dataset.v; if (S.moveSlot != null && slotStatus(S.bk.barber, S.moveDay, S.moveSlot) !== 'free') S.moveSlot = null; S.movePeriod = null; render(); },
    mper(el) { if (el.dataset.gone) { toast('أوقات الفترة هذي فاتت اليوم', 'clock'); return; } S.movePeriod = el.dataset.v; render(); },
    mslot(el) { S.moveSlot = +el.dataset.v; render(); },
    move() {
      const bk = S.bk;
      bk.old = { day: bk.day, slot: bk.slot }; bk.day = S.moveDay; bk.slot = S.moveSlot; bk.late = 0;
      go('manage-moved');
    },
    reason(el) { const v = el.dataset.v, i = S.reasons.indexOf(v); if (i >= 0) S.reasons.splice(i, 1); else S.reasons.push(v); render(); },
    cancel() { S.bk.status = 'cancelled'; go('manage-cancelled'); },
    late(el) { S.late = +el.dataset.v; render(); },
    sendlate() { S.bk.late = S.late; go('manage-late-sent'); },
    rebook() { const keep = { name: S.bk.name, phone: fmtPhone(S.bk.phone) }; BL.reset(); S.name = keep.name; S.phone = keep.phone; go('book'); },
  });
})(window.BL);
