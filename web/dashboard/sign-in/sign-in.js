/* دورك dashboard · owner sign-in (68): phone number, then the 4-digit SMS code. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({ signin: { ph: '92 555 1234', code: '', sent: false }, firstRun: false });

  const brand = (title, sub) => `<aside class="en-brand"><div class="en-art">${Art.interior(2)}</div><div class="en-shade"></div>
    <div class="en-copy">${Art.logo(84)}<h2>${title}</h2><p>${sub}</p>
    <ul><li>${ico('calendar', 18)} حجوزات من الرابط والتطبيق في مكان واحد</li><li>${ico('queue', 18)} طابور الحضوري بالأرقام</li><li>${ico('sms', 18)} تذكير قبل ساعة يقلل الغياب</li></ul></div></aside>`;

  /* ---------- 68 · owner sign-in ---------- */
  DASH.screen('signin', {
    title: '68 · دخول صاحب المحل', item: '68', chrome: 'bare',
    render: () => `<div class="entry">${brand('لوحة المحل', 'كل شي يخص محلك: الجدول، الطابور، الحلاقين، والرسائل.')}
      <section class="en-form">${U.brandTop()}<div class="en-card">
        <span class="en-step">${ico('user', 16)} صاحب المحل</span>
        <h1>أهلاً بيك في دورك</h1><p class="muted">دخّل رقم جوالك ونبعتولك رمز من ٤ أرقام.</p>
        <form data-act="sendOtp"><label class="field-label">رقم الجوال</label>
          <label class="field big"><span class="pre">+218</span><input dir="ltr" inputmode="tel" value="${S.signin.ph}" data-input="siPh" aria-label="رقم الجوال" autocomplete="tel"></label>
          <button type="submit" class="btn btn-primary btn-block" style="margin-top:16px">${ico('send', 18)} ابعت الرمز</button></form>
        <div class="en-or"><span>أو</span></div>
        <button class="btn btn-ghost btn-block" data-go="barber-login">${ico('scissors', 18)} انت حلاق؟ ادخل باسمك ورمزك</button>
        <p class="en-fine">ما عندكش حساب؟ <button class="lnk" data-toast="يفتح واتساب مع فريق دورك. نجهّزوا المحل معاك" data-icon="whatsapp">كلّم فريق دورك</button></p></div></section></div>`,
  });
  A.siPh = el => { S.signin.ph = el.value; };
  A.sendOtp = () => { S.signin.sent = true; S.signin.code = ''; DASH.go('signin-otp'); return false; };

  DASH.screen('signin-otp', {
    title: '68 · رمز التحقق', item: '68', chrome: 'bare',
    render: () => {
      const c = S.signin.code;
      return `<div class="entry">${brand('لوحة المحل', 'كل شي يخص محلك: الجدول، الطابور، الحلاقين، والرسائل.')}
      <section class="en-form">${U.brandTop()}
        <button class="sms-pop" data-act="fillOtp"><span class="sp-ico">${ico('sms', 18)}</span><span class="grow"><b>رسائل · Dawrak</b><small>رمز الدخول لدورك: <span class="num">4821</span>. ما تعطيهش لحد.</small></span><span class="sp-cta">عبّي</span></button>
        <div class="en-card"><button class="icon-btn en-back" data-go="signin" aria-label="رجوع">${ico('back', 22)}</button>
        <h1>دخّل الرمز</h1><p class="muted">بعثناه في رسالة لـ <span class="num ph">+218 ${S.signin.ph}</span> <button class="lnk" data-go="signin">غيّر الرقم</button></p>
        <form data-act="verifyOtp"><label class="otp" aria-label="رمز التحقق"><input dir="ltr" inputmode="numeric" maxlength="4" value="${c}" data-input="otp" autocomplete="one-time-code">
          ${[0, 1, 2, 3].map(i => `<span class="otp-b ${c.length === i ? 'cur' : ''} num">${c[i] || ''}</span>`).join('')}</label>
          <p class="otp-err" hidden>${ico('alert', 16)} دخّل الأربع أرقام كاملة</p>
          <button type="submit" class="btn btn-primary btn-block">${ico('check', 18)} تأكيد</button></form>
        <p class="en-fine">ما وصلكش؟ <button class="lnk" data-toast="بعثنا الرمز مرة ثانية" data-icon="sms">ابعته مرة ثانية</button> <span class="num muted">0:42</span></p></div></section></div>`;
    },
    mount(v) { setTimeout(() => v.querySelector('.sms-pop')?.classList.add('in'), 400); },
  });
  A.otp = el => {
    const v = el.value.replace(/\D/g, '').slice(0, 4); el.value = v; S.signin.code = v;
    el.parentNode.querySelectorAll('.otp-b').forEach((b, i) => { b.textContent = v[i] || ''; b.classList.toggle('cur', i === v.length); });
    document.querySelector('.otp-err').hidden = true;
  };
  A.fillOtp = () => { S.signin.code = '4821'; };
  A.verifyOtp = () => {
    if (S.signin.code.length < 4) { const e = document.querySelector('.otp-err'); e.hidden = false; const o = document.querySelector('.otp'); o.classList.remove('shake'); void o.offsetWidth; o.classList.add('shake'); return false; }
    S.firstRun = true; DASH.go('setup-shop'); return false;
  };
})();
