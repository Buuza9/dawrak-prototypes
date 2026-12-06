/* ticket: the booking ticket after confirming, the app sheet it opens, and the SMS the customer receives (ticket, ticket-app, sms).
   Registers its screens with the core router; the ticket shape, app sheet and other shared helpers come from BL.ui. */
(function (BL) {
  const { SHOP } = BL.data;
  const { ico, T, esc, bi, day, fmtPhone, markTile, ctaBar, yellow, qchip, ticket, appSheet } = BL.ui;
  const S = BL.state, screen = BL.screen;

  /* 34 · ticket */
  screen('ticket', {
    title: '34 · تذكرة الحجز', group: 'احجز', url: 'nader',
    render: () => {
      const bk = S.bk, first = bk.name.split(' ')[0];
      return `<div class="scroll">
        <div class="done-head"><span class="done-ring">${ico('check')}</span>
          <h1>تم الحجز، مرحبتين ${esc(first)}!</h1>
          <p>بعتنالك رسالة تأكيد على <span class="num">+218 ${fmtPhone(bk.phone)}</span></p></div>
        <div class="pad">
          ${ticket(bk)}
          <div class="chip-row">${qchip(3)}<span class="pill-time">${ico('hourglass')}يتحدّث كل دقيقة</span></div>
          <div class="note-card"><span class="nc-i">${ico('bell')}</span><span>نذكّرك بـ <b>SMS</b> الساعة <b>${T(bk.slot - 60)}</b>، قبل موعدك بساعة.</span></div>
          <div class="ghost-row">
            <button class="btn btn-paper" data-go="manage">${ico('edit')}<span>إدارة الحجز</span></button>
            <button class="btn btn-paper" data-toast="يفتح الخريطة: استوديو نادر، حي الأندلس">${ico('nav')}<span>الاتجاهات</span></button>
          </div>
          <button class="appban" data-go="ticket-app"><span class="ab-ic">${markTile(30)}</span><span class="grow"><b>جرّب تطبيق دورك</b><span>تذكير مجاني بالإشعارات، وتتابع دورك لحظة بلحظة.</span></span>${ico('chevL')}</button>
          <div class="foot-brand"><span class="fb">${Art.mark(22, '#13453b', '#f0e7d1')}دورك</span>الكود والتذكرة موجودين في الرسالة، ما تحتاج تحفظ الصفحة.</div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('أضف للتقويم', 'data-act="cal"', 'calendar'))}`;
    },
  });
  /* the store buttons here open the customer app prototype on its ticket page (index.html spelled out so it also works from file://) */
  screen('ticket-app', { title: '34b · التطبيق جاي قريبًا (نافذة)', group: 'احجز', url: 'nader', overlay: 'ticket', render: appSheet('ticket', '../../../mobile/ticket/index.html#ticket') });

  /* 66 · manage from the SMS link */
  screen('sms', {
    title: '66 · معاينة رسالة SMS', group: 'إدارة', url: null,
    render: () => {
      const bk = S.bk, d = day(bk.day);
      return `<div class="msgs">
        <span class="m-tag concept-tag" style="background:var(--paper)">معاينة: جوال الزبون</span>
        <div class="m-top"><span class="m-av">${markTile(30)}</span><span class="m-name">Dawrak</span><span class="m-sub">رسالة نصية</span></div>
        <div class="m-body">
          <div class="m-day">اليوم <span class="num">9:58</span> ص</div>
          <div class="bubble">${SHOP.name}: تم حجزك ${d.wd} ${T(bk.slot)} مع ${bi(bk.barber).short}. الكود <span class="num">${bk.code}</span></div>
          <div class="m-day">اليوم <span class="num">10:12</span> ص</div>
          <div class="bubble">${SHOP.name}: موعدك ${d.wd} ${T(bk.slot)}. للتعديل: <button class="lnk" data-go="manage">dawrak.ly/b/D4821</button></div>
          <span class="m-meta">رسالة وحدة · أقل من <span class="num">70</span> حرف</span>
        </div>
        <button class="m-hint" data-go="manage">${ico('hand')}دوس على الرابط</button>
        <div class="m-input"><span>رسالة نصية</span></div>
      </div>`;
    },
  });
})(window.BL);
