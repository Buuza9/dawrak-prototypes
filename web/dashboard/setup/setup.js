/* دورك dashboard · setup: the first-run wizard (69: shop, barbers, services, hours, link ready) and
   inviting a barber with a name + 4-digit code (73). */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({
    wiz: { name: 'استوديو نادر', area: 'حي الأندلس', team: ['nader', 'salem', 'ahmed'], svcs: { cut: true, combo: true, beard: true, kids: true, shave: false, dye: false, groom: false }, open: D.m(10), close: D.m(21), prayer: true },
  });   // the invite (S.inv) is shared state in core/app.js: the team page picks who to invite

  /* ---------- 69 · setup wizard ---------- */
  const STEPS = [['setup-shop', 'المحل', 'door'], ['setup-barbers', 'الحلاقين', 'users'], ['setup-services', 'الخدمات', 'scissors'], ['setup-hours', 'المواعيد', 'clock']];
  function wiz(idx, title, sub, body, nextLabel = 'التالي') {
    const next = idx < 3 ? STEPS[idx + 1][0] : 'setup-ready', prev = idx > 0 ? STEPS[idx - 1][0] : 'signin-otp';
    return `<div class="wiz"><header class="wiz-top"><button class="icon-btn" data-go="${prev}" aria-label="رجوع">${ico('back', 22)}</button>
        <div class="wiz-steps">${STEPS.map(([k, l, i], j) => `<button class="ws ${j < idx ? 'done' : j === idx ? 'on' : ''}" data-go="${k}"><span>${j < idx ? ico('check', 16) : `<span class="num">${j + 1}</span>`}</span><small>${l}</small></button>`).join('<i></i>')}</div>
        <button class="lnk" data-go="setup-ready">تخطّى</button></header>
      <main class="wiz-card pane"><span class="en-step">الخطوة <span class="num">${idx + 1}</span> من <span class="num">4</span></span><h1>${title}</h1><p class="muted">${sub}</p>${body}
        <div class="wiz-foot">${idx > 0 ? `<button class="btn btn-paper" data-go="${prev}">رجوع</button>` : ''}<button class="btn btn-primary grow" data-go="${next}">${nextLabel} ${ico('chevL', 18)}</button></div></main></div>`;
  }
  DASH.screen('setup-shop', {
    title: '69 · إعداد: المحل', item: '69', chrome: 'bare', cls: 'cream',
    render: () => wiz(0, 'خلّينا نجهّزوا محلك', 'أربع خطوات، وتطلع برابط حجز جاهز تبعته لزبائنك.', `<div class="fgrid">
      <div><label class="field-label">اسم المحل</label><label class="field">${ico('scissors')}<input value="${U.esc(S.wiz.name)}" data-input="wzName"></label></div>
      <div><label class="field-label">المنطقة</label><div class="chips wrap">${['حي الأندلس', 'قرجي', 'بن عاشور', 'سوق الجمعة', 'عين زارة', 'الظهرة'].map(a => `<button class="chip ${S.wiz.area === a ? 'on' : ''}" data-set="wiz.area=${a}">${ico('pin', 15)}${a}</button>`).join('')}</div></div>
      <div><label class="field-label">صورة المحل (اختياري)</label><div class="photos small"><button class="ph" data-toast="خليناها صورة الغلاف" data-icon="image">${Art.interior(1)}<span>الغلاف</span></button><button class="ph add" data-toast="يفتح الكاميرا أو المعرض" data-icon="camera">${ico('camera', 22)}<span>صوّر</span></button></div></div></div>`),
  });
  A.wzName = el => { S.wiz.name = el.value; S.prof.name = el.value || 'استوديو نادر'; };
  DASH.screen('setup-barbers', {
    title: '69 · إعداد: الحلاقين', item: '69', chrome: 'bare', cls: 'cream',
    render: () => wiz(1, 'مين يشتغل معاك؟', 'كل حلاق ياخذ جدوله. تبعتله رمز دخول بعدين.', `
      <div class="wz-team">${D.barbers.map(b => { const on = S.wiz.team.includes(b.id); return `<div class="wz-b ${on ? '' : 'off'}">${av(b, 48)}<span class="grow"><b>${b.name}</b><small>${b.id === 'nader' ? 'انت · صاحب المحل' : on ? 'حلاق' : 'انشال'}</small></span>${b.id === 'nader' ? '<span class="pill pill-mint">انت</span>' : `<button class="icon-btn sm" data-act="wzTeam" data-id="${b.id}" aria-label="${on ? 'شيل' : 'رجّع'}">${ico(on ? 'x' : 'plus', 18)}</button>`}</div>`; }).join('')}
        <button class="wz-add" data-act="wzAdd">${ico('plus', 20)} أضف حلاق</button></div>
      <p class="note">${ico('info', 18)}<span>باقة Basic فيها لين <b class="num">3</b> حلاقين (<span class="num">${S.wiz.team.length}/3</span>). تبي أكثر؟ باقة Pro.</span></p>`),
  });
  A.wzTeam = el => { const id = el.dataset.id, t = S.wiz.team; const i = t.indexOf(id); if (i >= 0) t.splice(i, 1); else t.push(id); };
  A.wzAdd = () => { const miss = D.barbers.find(b => !S.wiz.team.includes(b.id)); if (miss) { S.wiz.team.push(miss.id); DASH.toast(`رجّعنا ${miss.short}`, 'plus'); } else DASH.toast('باقة Basic: لين 3 حلاقين. الرابع في باقة Pro', 'lock'); };
  DASH.screen('setup-services', {
    title: '69 · إعداد: الخدمات', item: '69', chrome: 'bare', cls: 'cream',
    render: () => wiz(2, 'الخدمات والأسعار', 'اختار اللي تسويه. الزبون يشوف السعر قبل ما يحجز.', `
      <div class="wz-svcs">${D.services.map(s => { const on = S.wiz.svcs[s.id]; return `<button class="wz-s ${on ? 'on' : ''}" data-toggle="wiz.svcs.${s.id}"><span class="row-ico">${ico(s.icon, 18)}</span><span class="grow"><b>${s.name}</b><small><span class="num">${s.dur}</span> د</small></span>${P(s.price)}<span class="ck">${ico(on ? 'check' : 'plus', 16)}</span></button>`; }).join('')}</div>
      <p class="muted small-note">${ico('edit', 14)} تقدر تعدّل الأسعار والمدة بعدين من «الحلاقين والخدمات».</p>`),
  });
  DASH.screen('setup-hours', {
    title: '69 · إعداد: المواعيد', item: '69', chrome: 'bare', cls: 'cream',
    render: () => wiz(3, 'إمتى تفتح؟', 'الرابط يعرض الأوقات الفاضية في مواعيدك بس.', `
      <label class="field-label">أيام الشغل</label>
      <div class="chips wrap">${[['sat', 'السبت'], ['sun', 'الأحد'], ['mon', 'الاثنين'], ['tue', 'الثلاثاء'], ['wed', 'الأربعاء'], ['thu', 'الخميس'], ['fri', 'الجمعة']].map(([k, l]) => `<button class="chip ${S.days[k] ? 'on' : ''}" data-toggle="days.${k}">${l}</button>`).join('')}</div>
      <div class="fgrid two" style="margin-top:14px"><div><label class="field-label">يفتح</label><div class="seg">${[9, 10, 11].map(h => `<button class="${S.wiz.open === h * 60 ? 'on' : ''}" data-set="wiz.open=${h * 60}">${T(h * 60)}</button>`).join('')}</div></div>
        <div><label class="field-label">يسكّر</label><div class="seg">${[20, 21, 22].map(h => `<button class="${S.wiz.close === h * 60 ? 'on' : ''}" data-set="wiz.close=${h * 60}">${T(h * 60)}</button>`).join('')}</div></div></div>
      <div class="row-line prayer" style="margin-top:10px"><span class="row-ico">${Art.mosque()}</span><span class="grow"><b>استراحة صلاة الجمعة</b><small>مسكّر ${Tx(D.m(12, 30))} – ${Tx(D.m(14, 30))}</small></span>${U.toggle('wiz.prayer', S.wiz.prayer, 'صلاة الجمعة')}</div>`, 'خلّص الإعداد'),
  });
  DASH.screen('setup-ready', {
    title: '69 · رابطك جاهز', item: '69', chrome: 'bare', cls: 'cream',
    render: () => `<div class="ready"><div class="confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div class="ready-card ticket"><div class="rc-top"><span class="dlg-ico ok">${ico('checkCircle', 30)}</span><h1>رابطك جاهز!</h1><p class="muted">ابعته لزبائنك على واتساب، أو علّق الـ QR في المحل. يحجزوا بدون تطبيق.</p></div>
        <div class="ticket-perf"></div>
        <div class="rc-bot"><div class="rc-qr">${Art.qr('dawrak.ly/nader', 150)}</div><div class="rc-l"><b>${U.esc(S.wiz.name)}</b><span class="num">dawrak.ly/nader</span>
          <button class="btn btn-s btn-paper" data-toast="انسخ الرابط: dawrak.ly/nader" data-icon="copy">${ico('copy', 16)} انسخ</button><button class="btn btn-s btn-paper" data-open="poster">${ico('printer', 16)} البوستر</button></div></div></div>
      <div class="ready-acts"><button class="btn btn-primary btn-block" data-toast="يفتح واتساب برسالة فيها الرابط" data-icon="whatsapp">${ico('whatsapp', 18)} شارك على واتساب</button>
        <button class="btn btn-dark btn-block" data-act="openDash">افتح لوحة المحل ${ico('chevL', 18)}</button>
        <p class="muted small-note">${ico('info', 14)} الخطوة الجاية: ابعت لكل حلاق رمز دخوله من «دعوة حلاق».</p></div></div>`,
  });
  A.openDash = () => { DASH.go('today'); DASH.toast('مرحبتين في لوحة المحل يا نادر', 'sparkle'); return false; };   // today is another page: the toast shows there


  /* ---------- 73 · Invite a barber ---------- */
  DASH.screen('invite', {
    title: '73 · دعوة حلاق', item: '73', nav: 'team', tab: 'more', sub: true, back: 'team', ptitle: 'دعوة حلاق',
    render: () => {
      const v = S.inv, br = barber(v.who);
      if (v.sent) return `${head('دعوة حلاق')}<section class="pane pane-p inv-done"><div class="dlg-ico ok">${ico('checkCircle', 34)}</div><h2>انبعتت الدعوة لـ ${br.short}</h2>
        <p class="muted">يفتح رابط الحلاقين، يختار اسمه، ويدخّل الرمز <b class="num">${v.pin}</b>. يشوف يومه بس.</p>
        <div class="row-btns center"><button class="btn btn-m btn-paper" data-set="inv.sent=false">ادعي حلاق ثاني</button><button class="btn btn-m btn-dark" data-go="barber-login">شوف شاشة الحلاق ${ico('chevL', 16)}</button><button class="btn btn-m btn-ghost" data-go="team">رجوع للحلاقين</button></div></section>`;
      const msg = `مرحبتين ${br.short}، هذي دعوتك لـ"دورك" في ${S.prof.name}. افتح dawrak.ly/nader/barber واختار اسمك. رمزك: ${v.pin}`;
      return `${head('دعوة حلاق', 'الحلاق يدخل باسمه ورمز من ٤ أرقام. ما يحتاجش رسالة تحقق.', `<button class="btn btn-m btn-paper d-only" data-go="team">${ico('back', 18)} الحلاقين</button>`)}
      <div class="inv-grid"><div class="inv-main"><section class="pane pane-p"><div class="pane-h"><h3>${ico('user', 18)} مين؟</h3></div>
        <div class="inv-who">${S.barbers.filter(b => b.login !== 'owner').map(b => `<button class="qa-b ${v.who === b.id ? 'on' : ''}" data-set="inv.who=${b.id}">${av(b, 52)}<b>${b.short}</b><small>${b.login === 'active' ? 'عنده رمز' : 'ما دخلش للحين'}</small></button>`).join('')}
          <button class="qa-b locked" data-open="pro"><span class="lk-ico">${ico('lock', 22)}</span><b>حلاق جديد</b><small>باقة Pro</small></button></div>
        <div class="fgrid two" style="margin-top:14px"><div><label class="field-label">الاسم</label><label class="field">${ico('user')}<input value="${br.name}" aria-label="الاسم"></label></div>
          <div><label class="field-label">رقم الجوال (للواتساب)</label><label class="field"><span class="pre">+218</span><input dir="ltr" value="${{ salem: '91 640 2271', ahmed: '94 118 3092' }[br.id]}" inputmode="tel" aria-label="رقم"></label></div></div></section>
        <section class="pane pane-p pin-card"><div class="grow"><small>رمز الدخول</small><div class="pin-big">${v.pin.split('').map(d => `<span class="num">${d}</span>`).join('')}</div><small class="muted">تقدر تغيّره بعدين من صفحة الحلاقين</small></div><button class="btn btn-s btn-paper" data-act="newPin">${ico('refresh', 16)} رمز جديد</button></section>
        <p class="note">${ico('eye', 18)}<span>الحلاق يشوف <b>يومه بس</b>: زبائنه، ✓ تم و ✗ غياب، واستراحة 15 د. ما يشوفش الدخل ولا الحلاقين الثانيين.</span></p></div>
      <aside class="inv-side"><div class="wa-prev"><div class="wa-h">${ico('whatsapp', 18)} ${br.short}</div><div class="wa-b"><div class="wa-msg">${U.esc(msg).replace(v.pin, `<b class="num">${v.pin}</b>`)}<small class="num">2:41</small></div></div></div>
        <button class="btn btn-primary btn-block" data-act="sendInv">${ico('whatsapp', 18)} ابعت على واتساب</button></aside></div>`;
    },
  });
  A.newPin = () => { S.inv.pin = String(1000 + Math.floor(Math.random() * 9000)); };
  A.sendInv = () => { S.inv.sent = true; const b = barber(S.inv.who); b.login = 'active'; DASH.toast(`انفتح واتساب برسالة الدعوة لـ ${b.short}`, 'whatsapp'); };
})();
