/* دورك dashboard · the barber's own view on his phone (45 / P11a, P11): login with name + PIN, then his day. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({
    bl: { who: 'salem', pin: '' },     // login: who + PIN typed so far
    bd: { brk: false, off: false },   // his day: on a break, not available today
  });

  /* ---------- 45 · the barber's own view (phone) ---------- */
  DASH.screen('barber-login', {
    title: '45 · دخول الحلاق', item: '45', chrome: 'bare', cls: 'cream',
    render: () => {
      const p = S.bl.pin;
      return `<div class="bphone"><div class="bl">${U.brandTop().replace(' m-only', '').replace('لوحة المحل', 'الحلاقين')}
        <h1>دخول الحلاق</h1><p class="muted">${U.esc(S.prof.name)} · اختار اسمك ودخّل رمزك</p>
        <div class="bl-who">${S.barbers.map(b => `<button class="qa-b ${S.bl.who === b.id ? 'on' : ''}" data-set="bl.who=${b.id};bl.pin=">${av(b, 56)}<b>${b.short}</b></button>`).join('')}</div>
        <div class="pin-dots ${S.bl.err ? 'shake' : ''}">${[0, 1, 2, 3].map(i => `<i class="${i < p.length ? 'on' : ''}"></i>`).join('')}</div>
        <p class="pin-hint muted">${S.bl.err ? '<span class="al-t">دخّل الأربع أرقام</span>' : 'الرمز اللي عطاهولك صاحب المحل'}</p>
        <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="pin" data-k="${n}"><span class="num">${n}</span></button>`).join('')}<button data-toast="اطلب الرمز من صاحب المحل" data-icon="help" class="kp-s">نسيته؟</button><button data-act="pin" data-k="0"><span class="num">0</span></button><button data-act="pin" data-k="del" aria-label="امسح">${ico('forward', 22)}</button></div>
        <button class="btn btn-primary btn-block" data-act="blIn">${ico('check', 18)} دخول</button>
        <button class="lnk center" data-go="signin">صاحب المحل؟ ادخل برقمك</button></div>
        <aside class="bside d-only"><h3>شاشة الحلاق للجوال</h3><p>الحلاق يدخل باسمه ورمز من ٤ أرقام من صاحب المحل. ما فيش رسالة تحقق، وما يشوفش الدخل ولا الحلاقين الثانيين.</p><button class="btn btn-s btn-ghost" data-go="invite">${ico('whatsapp', 16)} دعوة حلاق</button></aside></div>`;
    },
  });
  A.pin = el => { const k = el.dataset.k; S.bl.err = false; if (k === 'del') S.bl.pin = S.bl.pin.slice(0, -1); else if (S.bl.pin.length < 4) S.bl.pin += k; };
  A.blIn = () => { if (S.bl.pin.length < 4) { S.bl.err = true; return; } S.bl.err = false; S.bl.pin = ''; DASH.go('barber-day'); return false; };

  DASH.screen('barber-day', {
    title: '45 · يومي (الحلاق)', item: '45', chrome: 'bare', cls: 'cream',
    render: () => {
      const br = barber(S.bl.who), mine = S.bookings.filter(b => b.b === br.id && b.st !== 'cancelled').sort((a, b) => a.t - b.t);
      const chair = mine.find(b => b.st === 'chair'), next = mine.find(b => b.st === 'booked' && b.t > S.now - 5);
      const done = mine.filter(b => b.st === 'done').length, left = mine.filter(b => ['booked', 'pending', 'chair'].includes(b.st)).length;
      const bd = S.bd;
      return `<div class="bphone"><div class="bd">
        <header class="bd-h">${av(br, 48, 'ring')}<div class="grow"><small>يومي · السبت ${N(5)} ديسمبر</small><b>${br.name}</b></div><button class="icon-btn" data-go="barber-login" aria-label="خروج">${ico('logout', 20)}</button></header>
        <div class="bd-stats"><div><b class="num">${done}</b><small>خلصت</small></div><div><b class="num">${left}</b><small>باقية</small></div><div><b>${T(S.now)}</b><small>توا</small></div></div>
        ${bd.off ? `<div class="note warn">${ico('pause', 18)}<span><b>مش متاح اليوم.</b> الرابط ما يعرضش أوقاتك. صاحب المحل وصله إشعار.</span></div>` : ''}
        ${bd.brk ? `<div class="brk pane">${ico('coffee', 22)}<span class="grow"><b>في استراحة</b><small>لين ${T(S.now + 15)} · الأوقات متوقفة</small></span><button class="btn btn-s btn-dark" data-toggle="bd.brk">رجعت</button></div>` : ''}
        ${chair ? `<div class="bd-chair pane"><span class="live-dot"></span><span class="grow"><b>في الكرسي: ${cust(chair.c).name}</b><small>${svc(chair.svc).name} · لين ${T(chair.t + chair.dur)}</small></span><button class="round ok" data-act="done" data-id="${chair.id}" aria-label="خلص">${ico('check')}</button></div>` : ''}
        ${next ? `<div class="bd-next ticket dark"><div class="bn-top"><small>الزبون الجاي</small><b>${cust(next.c).name}</b><span>${svc(next.svc).name} · ${U.srcTag(next.src)}</span></div><div class="ticket-perf"></div>
          <div class="bn-bot">${T(next.t, 'big')}<button class="btn btn-primary" data-act="arrive" data-id="${next.id}">${ico('scissors', 18)} وصل · ابدأ</button></div></div>` : `<div class="empty">${ico('checkCircle', 30)}<b>ما فيش زبائن جايين</b></div>`}
        <h3 class="sec-t">باقي يومي</h3>
        <div class="bd-list">${mine.filter(b => b !== next && b !== chair).sort((a, b) => (['done', 'noshow'].includes(a.st) - ['done', 'noshow'].includes(b.st)) || a.t - b.t).map(b => U.trow(b)).join('')}</div>
        <div class="bd-tools"><button class="btn btn-m btn-paper" data-toggle="bd.brk">${ico('coffee', 18)} ${bd.brk ? 'انهي الاستراحة' : 'استراحة 15 د'}</button>
          <div class="row-line"><span class="grow"><b>مش متاح اليوم</b><small>يوقف حجوزات الرابط عليك</small></span>${U.toggle('bd.off', bd.off, 'مش متاح')}</div></div>
        <p class="note">${ico('eye', 18)}<span>تشوف يومك بس. الدخل والحلاقين الثانيين عند صاحب المحل.</span></p></div>
        <aside class="bside d-only"><h3>يوم ${br.short}</h3><p>هذي شاشة الحلاق على جواله: الزبون الجاي، ✓ تم و ✗ غياب، واستراحة سريعة.</p><div class="chips wrap">${S.barbers.map(b => `<button class="chip ${S.bl.who === b.id ? 'on' : ''}" data-set="bl.who=${b.id}">${av(b, 26)}${b.short}</button>`).join('')}</div></aside></div>`;
    },
  });
  A.arrive = el => { const b = U.bk(el.dataset.id); S.bookings.forEach(x => { if (x.b === b.b && x.st === 'chair') x.st = 'done'; }); b.st = 'chair'; DASH.toast(`${cust(b.c).name.split(' ')[0]} في الكرسي. بالتوفيق`, 'scissors'); };
})();
