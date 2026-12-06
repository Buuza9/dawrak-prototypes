/* دورك dashboard · team (38): barbers and services, and the service editor (4b). */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({ sv: { id: null, dur: 30, price: 25, name: 'قص شعر' } });   // the service being edited

  /* ---------- 38 · Barbers & services ---------- */
  function barberCard(br, i) {
    const login = { owner: ['userFill', 'يدخل برقمه · صاحب المحل', ''], active: ['checkCircle', 'دخل بالرمز · آخر دخول اليوم 9:52 ص', `<button class="lnk" data-go="invite" data-set="inv.who=${br.id}">رمز جديد</button>`], none: ['hourglass', 'ما دخلش للحين', `<button class="lnk strong" data-go="invite" data-set="inv.who=${br.id}">${ico('whatsapp', 15)} ابعت الدعوة</button>`] }[br.login];
    return `<article class="bcard pane"><div class="bc-art">${Art.portrait(br.art)}</div>
      <div class="bc-body"><div class="bc-name"><b>${br.name}</b><small>${br.role}</small></div>
        <div class="kv"><span>${ico('calendar', 15)} الأيام</span><b>${br.days}</b></div>
        <div class="kv"><span>${ico('clock', 15)} الساعات</span><b>${T(br.from)} – ${T(br.to)}</b></div>
        <div class="kv"><span>${ico('link', 15)} يقبل حجوزات من الرابط</span>${U.toggle(`barbers.${i}.accepts`, br.accepts, 'يقبل حجوزات')}</div>
        <div class="bc-login ${br.login}">${ico(login[0], 16)}<span>${login[1]}</span>${login[2]}</div>
        <button class="btn btn-s btn-paper btn-block" data-go="block" data-set="bf.who=${br.id}">${ico('pause', 15)} الاستراحات والإجازات</button></div></article>`;
  }
  DASH.screen('team', {
    title: '38 · الحلاقين والخدمات', item: '38', nav: 'team', tab: 'more', sub: true, hint: true, ptitle: 'الحلاقين والخدمات',
    render: () => `${head('الحلاقين والخدمات', `${N(3)} من ${N(3)} حلاقين في باقة Basic · ${N(S.services.length)} خدمات`, `<button class="btn btn-m btn-ghost" data-go="invite">${ico('whatsapp', 18)} دعوة حلاق</button>`)}
      <div class="bgrid">${S.barbers.map(barberCard).join('')}
        <button class="bcard locked" data-open="pro"><span class="lk-ico">${ico('lock', 26)}</span><b>أضف حلاق رابع</b><small>باقة Basic فيها ${N(3)} حلاقين. باقة Pro بدون حد.</small><span class="lock">${ico('sparkle', 13)} باقة Pro</span></button></div>
      <section class="pane pane-p svc-pane"><div class="pane-h"><h3>${ico('scissors', 18)} الخدمات والأسعار <small>اللي يشوفها الزبون في الرابط والتطبيق</small></h3><button class="btn btn-s btn-dark" data-open="service" data-act="svNew">${ico('plus', 16)} خدمة</button></div>
        <div class="svc-head d-only"><span>الخدمة</span><span>المدة</span><span>السعر</span><span>مين يسويها</span><span></span></div>
        ${S.services.map(s => `<button class="svc-row tap" data-act="svEdit" data-id="${s.id}" data-open="service"><span class="sv-n"><span class="row-ico">${ico(s.icon, 18)}</span><b>${s.name}</b></span><span class="sv-d"><span class="num">${s.dur}</span> د</span><span class="sv-p">${P(s.price)}</span><span class="sv-by">${s.by.map(b => av(barber(b), 26)).join('')}</span><span class="sv-e">${ico('edit', 17)}</span></button>`).join('')}
        <button class="svc-row dep tap" data-open="pro"><span class="sv-n"><span class="row-ico">${ico('wallet', 18)}</span><b>عربون عند الحجز</b></span><span class="sv-d muted">للحجوزات الطويلة مثل باكج العريس</span><span></span><span class="sv-by"><span class="lock">${ico('lock', 13)} Pro</span></span><span class="sv-e">${ico('chevL', 17)}</span></button></section>`,
  });
  A.svNew = () => { S.sv = { id: null, name: '', dur: 30, price: 25, icon: 'scissors' }; };
  A.svEdit = el => { const s = svc(el.dataset.id); S.sv = { id: s.id, name: s.name, dur: s.dur, price: s.price, icon: s.icon }; };
  DASH.overlay('service', {
    title: '4b · خدمة جديدة / تعديل', item: '38, 4b', kind: 'modal', base: 'team',
    render: () => {
      const v = S.sv;
      return `<div class="ovh"><h2>${v.id ? 'تعديل الخدمة' : 'خدمة جديدة'}<small>تظهر للزبون بالسعر والمدة</small></h2><button class="icon-btn" data-close aria-label="اقفل">${ico('x', 20)}</button></div>
      <form data-act="svSave" class="fgrid"><div><label class="field-label">اسم الخدمة</label><label class="field">${ico('scissors')}<input placeholder="مثلاً: قص + غسيل" value="${U.esc(v.name)}" data-input="svName"></label></div>
      <div><label class="field-label">المدة</label><div class="seg">${[15, 20, 30, 45, 60].map(d => `<button type="button" class="${v.dur === d ? 'on' : ''}" data-set="sv.dur=${d}"><span class="num">${d}</span> د</button>`).join('')}</div></div>
      <div><label class="field-label">السعر</label><div class="stepper"><button type="button" data-act="svPrice" data-d="-5" aria-label="أقل">${ico('minus', 18)}</button><b>${N(v.price)}</b><button type="button" data-act="svPrice" data-d="5" aria-label="أكثر">${ico('plus', 18)}</button></div> <span class="muted">د.ل</span></div>
      <div class="ov-actions">${v.id ? `<button type="button" class="btn btn-danger" data-act="svDel">${ico('trash', 18)} احذف</button>` : `<button type="button" class="btn btn-paper" data-close>إلغاء</button>`}<button type="submit" class="btn btn-primary">${ico('check', 18)} احفظ</button></div></form>`;
    },
  });
  A.svName = el => { S.sv.name = el.value; };
  A.svPrice = el => { S.sv.price = Math.max(10, Math.min(50, S.sv.price + +el.dataset.d)); };
  A.svSave = () => {
    const v = S.sv; const name = v.name.trim() || 'خدمة جديدة';
    if (v.id) Object.assign(svc(v.id), { name, dur: v.dur, price: v.price }); else S.services.push({ id: 's' + Date.now(), name, dur: v.dur, price: v.price, icon: 'scissors', by: ['nader', 'salem', 'ahmed'] });
    DASH.close(); DASH.toast(`انحفظت: ${name} · ${v.price} د.ل`, 'checkCircle');
  };
  A.svDel = () => { const i = S.services.findIndex(s => s.id === S.sv.id); const s = S.services.splice(i, 1)[0]; DASH.close(); DASH.toast(`انحذفت: ${s.name}`, 'trash', () => S.services.splice(i, 0, s)); };
})();
