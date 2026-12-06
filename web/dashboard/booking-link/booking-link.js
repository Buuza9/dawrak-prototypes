/* دورك dashboard · booking link & QR (43): the link, sharing, booking rules and the
   preview of the customer's page (which opens the real booking-link prototype). The A4 QR poster also opens
   from the queue and the setup wizard, so it lives in core/overlays.js (U.poster draws it here too). */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({ rules: { notice: '1h', ahead: '14', gap: '15', cancel: '2h' } });

  /* ---------- 43 · Booking link & QR ---------- */
  const RULES = [['notice', 'أقل وقت قبل الموعد', [['30m', '30 د'], ['1h', 'ساعة'], ['2h', 'ساعتين']]], ['ahead', 'يحجز لقدّام لين', [['7', '7 أيام'], ['14', '14 يوم'], ['30', 'شهر']]], ['gap', 'المواعيد كل', [['10', '10 د'], ['15', '15 د'], ['30', '30 د']]], ['cancel', 'إلغاء مجاني لين', [['1h', 'ساعة قبل'], ['2h', 'ساعتين قبل'], ['4h', '4 ساعات قبل']]]];
  DASH.screen('link', {
    title: '43 · رابط الحجز و QR', item: '43', nav: 'link', tab: 'more', sub: true, hint: true, ptitle: 'رابط الحجز و QR',
    render: () => `${head('رابط الحجز و QR', 'الزبون يحجز من الرابط بدون تحميل. ابعته على واتساب أو علّق الـ QR.')}
      <div class="link-grid"><div class="lg-main">
        <section class="pane pane-p online ${S.online ? '' : 'off'}"><span class="row-ico">${ico(S.online ? 'globe' : 'pause', 20)}</span><div class="grow"><b>${S.online ? 'الحجز أونلاين شغّال' : 'الحجز أونلاين موقف'}</b><small>${S.online ? 'أي حد عنده الرابط يقدر يحجز في الأوقات الفاضية' : 'الرابط يبيّن "الحجز موقف مؤقتًا" ورقم المحل'}</small></div>${U.toggle('online', S.online, 'الحجز أونلاين')}</section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('link', 18)} رابط محلك</h3><button class="lnk" data-open="link-preview">${ico('eye', 16)} معاينة الصفحة</button></div>
          <div class="link-box"><span class="num">dawrak.ly/nader</span><button class="btn btn-s btn-paper" data-toast="انسخ الرابط: dawrak.ly/nader" data-icon="copy">${ico('copy', 16)} انسخ</button></div>
          <button class="btn btn-primary btn-block" data-toast="يفتح واتساب برسالة فيها الرابط" data-icon="whatsapp">${ico('whatsapp', 18)} شارك على واتساب</button>
          <div class="share-row"><button class="chip" data-toast="انسخ رسالة للحالة (ستوري)" data-icon="copy">${ico('image', 16)} للحالة</button><button class="chip" data-toast="انسخ الرابط لبايو انستغرام" data-icon="copy">${ico('link', 16)} بايو انستغرام</button><button class="chip m-only" data-open="poster">${ico('qr', 16)} البوستر</button></div>
          <a class="lnk lp-open" href="../../booking-link/booking/index.html#book">${ico('globe', 16)} معاينة صفحة الزبون</a></section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('sliders', 18)} قواعد الحجز</h3></div>
          ${RULES.map(([k, l, opts]) => `<div class="rule"><span>${l}</span><div class="seg">${opts.map(([v, t]) => `<button class="${S.rules[k] === v ? 'on' : ''}" data-set="rules.${k}=${v}">${t.replace(/(\d+)/, '<span class="num">$1</span>')}</button>`).join('')}</div></div>`).join('')}
          <button class="row-line tap" data-go="customers" data-set="cu.f=blocked"><span class="row-ico">${ico('block', 18)}</span><span class="grow"><b>الزبائن الممنوعين من الرابط</b><small>${N(S.customers.filter(c => c.blocked).length)} · بعد ${N(S.threshold)} غيابات</small></span>${ico('chevL', 18)}</button></section></div>
      <aside class="lg-side d-only"><section class="pane pane-p"><div class="pane-h"><h3>${ico('qr', 18)} بوستر A4</h3><button class="lnk" data-open="poster">كبّر ${ico('chevL', 14)}</button></div>${U.poster()}
        <div class="row-btns"><button class="btn btn-s btn-dark" data-toast="يفتح نافذة الطباعة" data-icon="printer">${ico('printer', 16)} اطبع</button><button class="btn btn-s btn-paper" data-toast="ملف PDF للبوستر جاهز" data-icon="download">${ico('download', 16)} PDF</button></div></section></aside></div>`,
  });
  DASH.overlay('link-preview', {
    title: 'معاينة صفحة الحجز', item: '43', kind: 'dialog', base: 'link',
    render: () => `<div class="dlg-ico">${ico('globe', 30)}</div><h2 class="dlg-t">هذي صفحة الحجز اللي يشوفها الزبون</h2>
      <div class="lp-mini"><div class="lp-bar"><span class="num">dawrak.ly/nader</span></div><div class="lp-shop">${Art.storefront(S.prof.name, 0)}</div><div class="lp-row"><b>${U.esc(S.prof.name)}</b><span class="pill pill-soft">قدّامك ${N(S.queue.waiting.length)}</span></div><div class="lp-bs">${S.barbers.map(b => av(b, 34)).join('')}<span class="lp-cta">احجز</span></div></div>
      <p class="dlg-p">في النماذج، الصفحة هذي هي نموذج <b>«رابط الحجز»</b> (ملف منفصل: <span class="num">web/booking-link</span>). افتحه باش تجرّب الحجز كزبون.</p>
      ${S.online ? '' : `<p class="note warn">${ico('pause', 16)} الحجز أونلاين موقف توا: الزبون يشوف "الحجز موقف مؤقتًا" ورقم المحل.</p>`}
      <div class="ov-actions"><button class="btn btn-dark" data-close>تمام</button><a class="btn btn-primary" href="../../booking-link/booking/index.html#book" target="_blank" rel="noopener">${ico('globe', 18)} معاينة صفحة الزبون</a></div>`,
  });
})();
