/* دورك dashboard · plan and SMS (40): the plan, SMS usage, buying more.
   The go-Pro sheet (6c) opens from the team, reports and setup too, so it lives in core/overlays.js. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;

  /* ---------- 40 · Plan & SMS ---------- */
  DASH.screen('plan', {
    title: '40 · الاشتراك والرسائل', item: '40', nav: 'plan', tab: 'more', sub: true, hint: true, ptitle: 'الاشتراك والرسائل',
    render: () => {
      const s = S.sms, left = s.cap - s.used, perDay = 6, day = Math.min(31, 5 + Math.floor(left / perDay));
      return `${head('الاشتراك والرسائل', 'باقتك، رسائل الـ SMS، والباقات')}
      <div class="plan-top">
        <section class="pane pane-p sms-card"><div class="pane-h"><h3>${ico('sms', 18)} رسائل SMS هذا الشهر</h3><span class="pill pill-mint">تتجدد 1 يناير</span></div>
          <div class="sms-big"><b class="num">${s.used}</b><span>/ <span class="num">${s.cap}</span> رسالة</span></div>
          ${U.meter(s.used, s.cap, s.used / s.cap > .85 ? 'warn' : '')}
          <div class="sms-split"><div><i class="dot d1"></i><span>تأكيد حجوزات الرابط</span><b class="num">58</b></div><div><i class="dot d2"></i><span>تذكير قبل ساعة</span><b class="num">84</b></div><div><i class="dot d3"></i><span>باقي</span><b class="num">${left}</b></div></div>
          <p class="note">${ico('info', 18)}<span>على هذا المعدّل (~${N(perDay)} رسائل في اليوم) تكفيك لين <b>${N(day)} ${day > 31 ? 'يناير' : 'ديسمبر'}</b>. إشعارات التطبيق مجانية ودايمًا شغّالة.</span></p>
          <button class="btn btn-primary btn-block" data-act="buySms">${ico('plus', 18)} اشترِ ${N(100)} رسالة · ${N(15)} د.ل</button>
          ${s.bought ? `<p class="bought">${ico('checkCircle', 16)} اشتريت ${N(s.bought * 100)} رسالة اليوم · تنضاف لفاتورة يناير</p>` : ''}</section>
        <section class="pane pane-p cur-plan"><div class="pane-h"><h3>${ico('wallet', 18)} باقتك</h3>${S.proAsked ? '<span class="pill pill-soft">طلب Pro قيد المراجعة</span>' : ''}</div>
          <div class="cp-name"><b>باقة Basic</b><span>${P(60)} <small>/ شهر</small></span></div>
          <div class="kv"><span>الحلاقين</span><b><span class="num">3</span> من <span class="num">3</span></b></div>${U.meter(3, 3)}
          <div class="kv"><span>رسائل SMS</span><b><span class="num">${s.cap}</span> في الشهر</b></div>
          <div class="kv"><span>التقارير</span><b>أساسية</b></div>
          <div class="kv"><span>الفاتورة الجاية</span><b>1 يناير · ${P(60 + s.bought * 15)}</b></div>
          <div class="value-line">${ico('sparkle', 18)}<span>الاشتراك = ${N(2)}–${N(3)} قصات. لو التذكيرات وفّرت ${N(3)} غيابات في الشهر، رجع حقه.</span></div></section></div>
      <h3 class="sec-t">الباقات</h3>
      <div class="plans">
        <article class="plan-c pane"><h4>المجانية</h4><div class="pc-p">${P(0)}</div><ul><li>${ico('check', 16)} حلاق واحد</li><li>${ico('check', 16)} حجوزات + طابور</li><li>${ico('check', 16)} إشعارات التطبيق بس</li><li class="no">${ico('x', 16)} بدون SMS</li></ul><button class="btn btn-s btn-paper btn-block" data-toast="الرجوع للمجانية: كلّم فريق دورك على واتساب" data-icon="whatsapp">الرجوع للمجانية</button></article>
        <article class="plan-c pane current"><span class="cur-tag">باقتك</span><h4>Basic</h4><div class="pc-p">${P(60)} <small>/ شهر</small></div><ul><li>${ico('check', 16)} لين ${N(3)} حلاقين</li><li>${ico('check', 16)} ${N(200)} رسالة SMS</li><li>${ico('check', 16)} تقارير أساسية</li><li>${ico('check', 16)} رابط الحجز + QR</li></ul><button class="btn btn-s btn-paper btn-block" data-go="team">شوف حلاقينك</button></article>
        <article class="plan-c pane pro"><h4>Pro ${ico('sparkle', 18)}</h4><div class="pc-p">${P(150)} <small>/ شهر</small></div><ul><li>${ico('check', 16)} حلاقين بدون حد</li><li>${ico('check', 16)} ${N(600)} رسالة SMS</li><li>${ico('check', 16)} تقارير متقدمة</li><li>${ico('check', 16)} عربون عند الحجز</li></ul><button class="btn btn-s btn-dark btn-block" data-open="pro">رقِّ إلى Pro</button></article></div>
      <section class="pane pane-p billing"><span class="row-ico">${ico('wallet', 20)}</span><div class="grow"><b>طريقة الدفع <span class="concept-tag">◇ مفهوم</span></b><small>تحويل مصرفي أو محفظة، شهري أو سنوي بخصم. فريق دورك يأكدها معاك.</small></div><button class="btn btn-s btn-ghost" data-toast="يفتح واتساب مع فريق دورك" data-icon="whatsapp">${ico('whatsapp', 16)} كلّم دورك</button></section>`;
    },
  });
  A.buySms = () => { S.sms.cap += 100; S.sms.bought++; DASH.toast(`تمام · ${S.sms.used}/${S.sms.cap} رسالة. انضافت ${15} د.ل لفاتورة يناير`, 'checkCircle', () => { S.sms.cap -= 100; S.sms.bought--; }); };
})();
