/* shop-states: the shop page when booking is not possible today (closed, full, paused).
   Registers its screens and actions with the core router; shared helpers come from BL.ui. */
(function (BL) {
  const { SHOP } = BL.data;
  const { WEEK_HOURS } = BL.data.shopStates;
  const { ico, T, avatar, nextFree, ctaBar, yellow, ra, hero, shopHead } = BL.ui;
  const S = BL.state, screen = BL.screen;
  const { go } = BL;

  /* 67 · closed, full, paused */
  const weekHours = () => WEEK_HOURS.map(([d, h, c]) => `<div class="hr-row ${c}"><span>${d}</span><span>${h}</span></div>`).join('');
  screen('closed', {
    title: '67a · المحل مقفل اليوم', group: 'حالات', url: 'nader',
    render: () => `<div class="scroll">
      ${hero({ short: true, art: Art.storefront(SHOP.name, 0), dim: true })}
      <div class="sheet-top">
        ${shopHead({ cls: 'closed', html: `${ico('door', 16)}مقفل اليوم<span class="sep"></span>يفتح بكرة <span class="num">10:00</span> ص` }, `<span><span class="shut">مقفل اليوم</span> · يفتح الأحد <span class="num">10:00</span> ص</span>`)}
        <div class="state-card">
          <div class="sc-top"><span class="sc-ic art">${Art.moon()}</span><div><h2>المحل مقفل اليوم</h2><p>${SHOP.name} في إجازة السبت. احجز لبكرة من توا، وموعدك يوصلك بالـ SMS.</p></div></div>
          <div class="hours">${weekHours()}</div>
        </div>
        <div class="next-card">${avatar('ahmed', 58)}<div class="grow"><div class="nk">أقرب وقت فاضي</div><div class="nv">بكرة الأحد ${T(nextFree('any', 'sun6'))}</div><div class="ns">مع أحمد بن علي</div></div></div>
        <div class="ractions">${ra('phone', 'اتصال', 'يفتح الاتصال: 091 555 1234')}${ra('whatsapp', 'واتساب', 'يفتح واتساب استوديو نادر')}${ra('nav', 'الاتجاهات', 'يفتح الخريطة: حي الأندلس')}${ra('share', 'مشاركة', 'نسخنا الرابط: dawrak.ly/nader')}</div>
        <div class="end-space"></div>
      </div>
    </div>
    ${ctaBar(yellow('احجز لبكرة الأحد', 'data-act="tomorrow"', 'calendar'))}`,
  });
  screen('full', {
    title: '67b · اليوم مليان', group: 'حالات', url: 'nader',
    render: () => `<div class="scroll">
      ${hero({ short: true, art: Art.interior(0) })}
      <div class="sheet-top">
        ${shopHead({ html: `${ico('hourglass', 16)}اليوم مليان<span class="sep"></span>بكرة فيه مواعيد` }, `<span><span class="open">مفتوح توا</span> · <span class="num">10:00</span> ص – <span class="num">10:00</span> م</span>`)}
        <div class="state-card">
          <div class="sc-top"><span class="sc-ic">${ico('calendar')}</span><div><h2>المواعيد اليوم كلها محجوزة</h2><p>الحلاقين الثلاثة عندهم زباين لين الليل.</p></div></div>
          <div class="daybar" aria-label="مواعيد اليوم كلها محجوزة">${'<i></i>'.repeat(12)}</div>
          <div class="daybar-lbl"><span><span class="num">4</span> م</span><span><span class="num">7</span> م</span><span><span class="num">10</span> م</span></div>
        </div>
        <div class="next-card">${avatar('salem', 58)}<div class="grow"><div class="nk">أقرب وقت فاضي</div><div class="nv">بكرة الأحد ${T(630)}</div><div class="ns">مع سالم الزوي</div></div></div>
        <div class="ticket-v qticket">
          <div class="qt-main"><span class="qt-k"><span class="live-dot"></span>تبي اليوم؟ تعال للطابور</span>
            <span class="qt-t">الطابور الحضوري مفتوح</span><span class="qt-s">تعال للمحل وخذ دورك: انتظار ≈ <b><span class="num">25</span> د</b></span></div>
          <div class="ticket-perf-v"></div>
          <div class="qt-stub"><span class="qt-lbl">قدّامك</span><span class="qt-big num">3</span><span class="qt-lbl">حضوري</span></div>
        </div>
        <div class="ractions">${ra('nav', 'الاتجاهات', 'يفتح الخريطة: حي الأندلس')}${ra('phone', 'اتصال', 'يفتح الاتصال: 091 555 1234')}${ra('whatsapp', 'واتساب', 'يفتح واتساب استوديو نادر')}${ra('share', 'مشاركة', 'نسخنا الرابط: dawrak.ly/nader')}</div>
        <div class="end-space"></div>
      </div>
    </div>
    ${ctaBar(yellow('احجز بكرة 10:30 ص', 'data-act="fullnext"', 'calendar'))}`,
  });
  screen('paused', {
    title: '67c · الحجز أونلاين موقف', group: 'حالات', url: 'nader',
    render: () => `<div class="scroll">
      ${hero({ short: true, art: Art.interior(0), dim: true })}
      <div class="sheet-top">
        ${shopHead({ html: `${ico('pause', 16)}الحجز أونلاين موقف مؤقتًا` }, `<span><span class="open">مفتوح توا</span> · <span class="num">10:00</span> ص – <span class="num">10:00</span> م</span>`)}
        <div class="state-card">
          <div class="sc-top"><span class="sc-ic">${ico('pause')}</span><div><h2>المحل وقّف الحجز من الرابط</h2><p>المحل شغّال عادي، بس المواعيد توا بالتلفون أو الواتساب.</p></div></div>
          <div class="quote">"الحجز أونلاين موقف هالأسبوع. كلّمونا على الواتساب ونرتبولكم الموعد."<small>رسالة من ${SHOP.name}</small></div>
          <div class="phone-big"><span class="num" dir="ltr">${SHOP.phone}</span><button class="btn btn-paper btn-s" data-toast="نسخنا الرقم: 091 555 1234">${ico('copy')}<span>نسخ</span></button></div>
          <div class="ghost-row"><button class="btn btn-ghost" data-toast="يفتح واتساب: 091 555 1234">${ico('whatsapp')}<span>واتساب</span></button></div>
        </div>
        <div class="note-card"><span class="nc-i">${ico('queue')}</span><span>الطابور الحضوري مفتوح: <b>قدّامك <span class="num">3</span></b> · انتظار ≈ <span class="num">25</span> د</span></div>
        <div class="end-space"></div>
      </div>
    </div>
    ${ctaBar(yellow('اتصل بالمحل', 'data-toast="يفتح الاتصال: 091 555 1234"', 'phone'))}`,
  });

  BL.act({
    tomorrow() { BL.reset(); S.day = 'sun6'; S.slot = null; go('book'); },
    fullnext() { BL.reset(); S.barber = 'salem'; S.day = 'sun6'; S.slot = 630; go('book-service'); },
  });
})(window.BL);
