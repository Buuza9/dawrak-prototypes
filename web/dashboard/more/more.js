/* دورك dashboard · more (51): the phone menu for everything outside the tab bar. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;

  /* ---------- 51 · More ---------- */
  const MORE = [
    ['كل يوم', [['block', 'إيقاف الأوقات', 'pause', 'استراحات وإجازات'], ['customers', 'الزبائن', 'users', 'الغياب والمنع'], ['activity', 'النشاط', 'bell', 'الرابط، الإلغاء، التأخير']]],
    ['الإعداد', [['team', 'الحلاقين والخدمات', 'scissors', '3 حلاقين · 7 خدمات'], ['link', 'رابط الحجز و QR', 'qr', 'dawrak.ly/nader'], ['reminders', 'التذكيرات', 'sms', 'ساعة قبل الموعد'], ['shop-profile', 'ملف المحل', 'door', 'الاسم، الصور، المواعيد']]],
    ['الحساب', [['reports', 'التقارير', 'chart', 'دخل الشهر 4,860 د.ل'], ['plan', 'الاشتراك والرسائل', 'wallet', 'باقة Basic'], ['invite', 'دعوة حلاق', 'whatsapp', 'اسم + رمز من 4 أرقام'], ['barber-login', 'دخول الحلاقين', 'user', 'شاشة الحلاق (يومه بس)']]],
  ];
  DASH.screen('more', {
    title: '51 · المزيد', item: '51', nav: null, tab: 'more', back: 'today',
    render: () => `${head('المزيد', 'الإعداد، الحساب، وكل الأقسام')}
      <button class="more-plan ticket dark" data-go="plan"><div class="mp-top"><span class="pc-badge">باقة Basic</span><b>${P(60)} <small>/ شهر</small></b>${ico('chevL', 20)}</div>
        <div class="mp-m"><span>${ico('sms', 15)} الرسائل <b class="num">${S.sms.used}/${S.sms.cap}</b></span>${U.meter(S.sms.used, S.sms.cap)}</div><div class="mp-m"><span>${ico('users', 15)} الحلاقين <b class="num">3/3</b></span>${U.meter(3, 3)}</div></button>
      <div class="more-grid">${MORE.map(([t, items]) => `<section><h3 class="sec-t">${t}</h3><div class="pane more-list">${items.map(([k, l, i, s]) => `<button class="row-line tap" data-go="${k}"><span class="row-ico">${ico(i, 20)}</span><span class="grow"><b>${l}</b><small>${s.replace(/([\d,]+)/g, '<span class="num">$1</span>')}</small></span>${ico('chevL', 18)}</button>`).join('')}</div></section>`).join('')}</div>
      <div class="desk-hint">${ico('dashboard', 18)}<span>الإعداد والتقارير أسهل على الكمبيوتر: افتح <b class="num">dawrak.ly/shop</b></span></div>
      <button class="btn btn-danger btn-block" data-go="signin" style="margin-top:6px">${ico('logout', 18)} تسجيل خروج</button>
      <a class="hub-link m-only" href="../../../index.html">${ico('grid', 14)} كل النماذج</a>`,
  });
})();
