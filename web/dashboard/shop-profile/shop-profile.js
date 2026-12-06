/* دورك dashboard · shop profile (70): name, area, photos, hours, and how customers see the shop. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;

  /* ---------- 70 · Shop profile ---------- */
  const DAYN = [['sat', 'السبت'], ['sun', 'الأحد'], ['mon', 'الاثنين'], ['tue', 'الثلاثاء'], ['wed', 'الأربعاء'], ['thu', 'الخميس'], ['fri', 'الجمعة']];
  DASH.screen('shop-profile', {
    title: '70 · ملف المحل', item: '70', nav: null, tab: 'more', sub: true, hint: true, ptitle: 'ملف المحل',
    render: () => {
      const p = S.prof;
      return `${head('ملف المحل', 'اللي يشوفه الزبون في التطبيق وفي رابط الحجز', `<button class="btn btn-m btn-primary d-only" data-toast="انحفظ ملف المحل" data-icon="checkCircle">${ico('check', 18)} احفظ</button>`)}
      <div class="prof-grid"><div class="prof-main">
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('door', 18)} المحل</h3></div><div class="fgrid two">
          <div><label class="field-label">اسم المحل</label><label class="field">${ico('scissors')}<input value="${U.esc(p.name)}" data-input="profName"></label></div>
          <div><label class="field-label">المنطقة</label><label class="field sel">${ico('pin')}<select data-input="profArea">${['حي الأندلس', 'قرجي', 'بن عاشور', 'سوق الجمعة', 'عين زارة', 'الظهرة'].map(a => `<option ${a === p.area ? 'selected' : ''}>${a}</option>`).join('')}</select>${ico('chevD')}</label></div>
          <div><label class="field-label">رقم المحل</label><label class="field"><span class="pre">+218</span><input dir="ltr" value="${p.ph.replace(/^0/, '')}" inputmode="tel"></label></div>
          <div><label class="field-label">واتساب</label><label class="field">${ico('whatsapp')}<input dir="ltr" value="${p.wa}" inputmode="tel"></label></div></div></section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('image', 18)} الصور <small>${N(4)} من ${N(8)}</small></h3></div>
          <div class="photos">${[1, 4, 0].map((v, i) => `<button class="ph" data-toast="${i === 0 ? 'هذي صورة الغلاف' : 'خليناها صورة الغلاف'}" data-icon="image">${Art.interior(v)}${i === 0 ? '<span>الغلاف</span>' : ''}</button>`).join('')}<button class="ph" data-toast="خليناها صورة الغلاف" data-icon="image">${Art.storefront(p.name, 0)}</button><button class="ph add" data-toast="يفتح الكاميرا أو المعرض" data-icon="camera">${ico('camera', 24)}<span>أضف صورة</span></button></div></section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('clock', 18)} مواعيد العمل</h3></div>
          ${DAYN.map(([k, l]) => `<div class="hours-row ${S.days[k] ? '' : 'off'}"><b>${l}</b><span>${S.days[k] ? `${T(D.m(10))} – ${T(D.m(21))}` : 'مسكّر'}</span>${U.toggle('days.' + k, S.days[k], l)}</div>`).join('')}
          <div class="row-line prayer"><span class="row-ico">${Art.mosque()}</span><span class="grow"><b>استراحة صلاة الجمعة</b><small>${S.days.fri ? 'مسكّر ' + Tx(D.m(12, 30)) + ' – ' + Tx(D.m(14, 30)) + ' كل جمعة' : 'المحل مسكّر الجمعة كامل'}</small></span>${U.toggle('prof.prayer', p.prayer, 'صلاة الجمعة')}</div></section>
        <section class="pane pane-p online ${S.online ? '' : 'off'}"><span class="row-ico">${ico('globe', 20)}</span><div class="grow"><b>الحجز أونلاين</b><small>${S.online ? 'شغّال في التطبيق والرابط' : 'موقف: الزبون يشوف رقم المحل'}</small></div>${U.toggle('online', S.online, 'الحجز أونلاين')}</section>
        <button class="btn btn-primary btn-block m-only" data-toast="انحفظ ملف المحل" data-icon="checkCircle">${ico('check', 18)} احفظ</button></div>
      <aside class="d-only"><h3 class="sec-t">كيف يبان للزبون</h3><div class="cust-prev pane"><div class="cp-art">${Art.interior(1)}</div><div class="cp-b"><b>${U.esc(p.name)}</b><small>${ico('pin', 14)} ${p.area}، طرابلس</small>
        <div class="cp-chips"><span class="pill pill-soft">${ico('queue', 13)} قدّامك ${N(S.queue.waiting.length)}</span><span class="pill pill-mint">${ico('clock', 13)} أول وقت ${Tx(U.nextFree('ahmed') || D.m(15, 30))}</span></div>
        <div class="cp-acts"><span>${ico('phone', 18)}</span><span>${ico('whatsapp', 18)}</span><span>${ico('nav', 18)}</span></div></div></div>
        <p class="note" style="margin-top:12px">${ico('info', 18)} ما فيش تقييمات ولا نجوم: الزبون يشوف الطابور توا وأول وقت فاضي.</p></aside></div>`;
    },
  });
  A.profName = el => { S.prof.name = el.value; };
  A.profArea = el => { S.prof.area = el.value; };
})();
