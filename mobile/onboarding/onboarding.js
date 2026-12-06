/* دورك customer app · onboarding/: welcome, phone sign-in, OTP, name, location and notification permission.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N, esc, FIRST, waitHtml, inert } = UI.kit;
  App.defaults({
    a_phone: '',
    a_otp: '',
    a_last: '',
  });
  const delIco = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5h10a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3.5 12z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/></svg>';
  /* ============================ onboarding ============================ */
  const miniTab = () => `<nav class="tabbar a-mini-tab">
      <button class="tab on">${I('homeFill')}<span>الرئيسية</span></button><button class="tab">${I('pin')}<span>استكشف</span></button>
      <button class="tab tab-center"><span class="logo-btn"><span class="lw">${Art.mark(30)}<span>دورك</span></span></span><span>دوري</span></button>
      <button class="tab">${I('bell')}<span>الإشعارات</span></button><button class="tab">${I('user')}<span>حسابي</span></button></nav>`;
  App.screen('welcome', {
    title: 'ON1 · مرحبا: احجز دورك', tab: null, dark: true, light: true, parent: 'splash',
    render: s => `<div class="a-wel">
      <div class="a-wel-stage">
        <div class="a-phone"><div class="a-phone-scr"><div class="a-mini" data-inert aria-hidden="true">
          <div class="a-mini-sb"><span class="num">9:41</span><span class="a-mini-isl"></span><span><svg width="44" height="12" viewBox="0 0 44 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="20" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="22" y="2.5" width="15" height="7" rx="1.5"/></svg></span></div>
          ${inert(App.part('home')('a', s))}${miniTab()}</div></div></div>
        <div class="a-wel-fade"></div>
        <div class="a-wel-logo">${Art.logo(118)}</div>
        <div class="a-float f1"><span class="live-dot"></span>قدّامك ${N(2)} · ${waitHtml(2)}</div>
        <div class="a-float f2">${UI.avatar('nader', 26)}<span>نادر فاضي ${N('4:30')} م</span></div>
      </div>
      <div class="a-wel-gap"></div>
      <div class="a-wel-copy pad">
        <h1>احجز دورك</h1>
        <p>اكتشف المحلات القريبة منك واحجز في الوقت اللي يناسبك.</p>
        <button class="btn btn-primary btn-block a-wel-go" data-go="phone"><span>ابدأ</span>${I('forward')}</button>
        <button class="a-wel-login" data-go="phone" data-set="a_phone=912345678">عندك حساب؟ <b>سجّل دخولك</b></button>
      </div></div>`,
  });
  const obTop = (step, back) => `<header class="a-obtop pad top-safe">
      <button class="icon-btn" data-back="${back}" aria-label="رجوع">${I('back')}</button>
      <div class="a-steps" aria-label="الخطوة ${step} من 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i < step ? 'done' : i === step ? 'on' : ''}"></i>`).join('')}</div>
      <span class="a-stepn">${N(step)} من ${N(5)}</span></header>`;
  const keypad = f => `<div class="a-keys" dir="ltr">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(k => k === ''
      ? '<span></span>'
      : `<button class="a-key ${k === 'del' ? 'del' : ''}" data-act="a_key" data-f="${f}" data-k="${k}" aria-label="${k === 'del' ? 'امسح' : k}">${k === 'del' ? delIco : `<span class="num">${k}</span>`}</button>`).join('')}</div>`;
  const fmtPhone = d => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 9)].filter(Boolean).join(' ');
  const flag = '<svg viewBox="0 0 30 20" width="26" height="18" aria-hidden="true"><rect width="30" height="20" rx="3" fill="#000"/><rect width="30" height="5" rx="2" fill="#e70013"/><rect y="15" width="30" height="5" rx="2" fill="#239e46"/><rect y="4" width="30" height="1" fill="#e70013"/><rect y="15" width="30" height="1" fill="#239e46"/><circle cx="14.2" cy="10" r="2.9" fill="#fff"/><circle cx="15" cy="10" r="2.4" fill="#000"/><path d="m17.6 10-.9.3.5-.8-.5-.8.9.3.6-.7v1z" fill="#fff"/></svg>';
  /* Phone number: a real input, so typing, pasting and the drawn keypad all work.
     Accepts the ways people write a Libyan mobile: 91…, 091…, +218 91…, 00218 91…; keeps the 9 digits after the prefix. */
  const PHONE_PREFIXES = ['0', '00', '002', '0021', '00218', '2', '21', '218'];
  const normPhone = raw => {
    let d = String(raw).replace(/\D/g, '');
    if (d.startsWith('00218')) d = d.slice(5); else if (d.startsWith('218')) d = d.slice(3);
    return d.replace(/^0+/, '').slice(0, 9);
  };
  function setPhone(root, raw) {
    const inp = root.querySelector('.a-pin'); if (!inp) return;
    const digits = String(raw).replace(/\D/g, '');
    if (PHONE_PREFIXES.includes(digits)) { S.a_phone = ''; inp.value = String(raw).trim(); paintPhone(root); return; } // prefix still being typed
    const d = normPhone(raw);
    if (d && d[0] !== '9') { App.toast('رقم الجوال الليبي يبدا بـ 9، مثلًا 91 أو 091', 'info'); inp.value = S.a_phone ? fmtPhone(S.a_phone) : ''; return; }
    S.a_phone = d; inp.value = fmtPhone(d); paintPhone(root);
  }
  function paintPhone(root) {
    const d = S.a_phone; if (!root.querySelector('.a-pin')) return;
    const ok = d.length === 9;
    root.querySelector('.a-pfield').classList.toggle('ok', ok);
    root.querySelector('.a-pok').hidden = !ok;
    const b = root.querySelector('.a-next'); b.disabled = !ok;
  }
  let otpTimer = null;
  function paintOtp(root) {
    const d = S.a_otp, boxes = root.querySelectorAll('.a-ob-box'); if (!boxes.length) return;
    boxes.forEach((b, i) => { b.textContent = d[i] || ''; b.classList.toggle('cur', i === d.length); b.classList.toggle('full', i < d.length); });
    const done = d.length === 4;
    root.querySelector('.a-otp').classList.toggle('done', done);
    root.querySelector('.a-next').disabled = !done;
    clearTimeout(otpTimer);
    if (done) otpTimer = setTimeout(() => { if (App.current === 'otp') App.go('name'); }, 900);
  }
  App.act('a_key', el => {
    const root = el.closest('.view'), k = el.dataset.k;
    el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    if (el.dataset.f === 'phone') {
      const inp = root.querySelector('.a-pin'), cur = inp.value.replace(/\D/g, '');
      if (k === 'del') setPhone(root, cur.slice(0, -1));
      else if (S.a_phone.length < 9) setPhone(root, cur + k);
      inp.focus({ preventScroll: true });
    } else {
      let d = S.a_otp;
      if (k === 'del') d = d.slice(0, -1); else if (d.length < 4) d += k;
      S.a_otp = d; paintOtp(root);
    }
  });
  App.act('a_demoPhone', el => setPhone(el.closest('.view'), '912345678'));
  App.act('a_otpFill', el => {
    const root = el.closest('.view'); S.a_otp = ''; paintOtp(root);
    '7305'.split('').forEach((c, i) => setTimeout(() => { if (App.current !== 'otp') return; S.a_otp += c; paintOtp(root); }, 200 + i * 220));
  });
  let resendLeft = 30;
  App.act('a_resend', () => {
    if (resendLeft > 0) { App.toast(`تقدر تعاود تبعت بعد ${resendLeft} ثانية`, 'clock'); return; }
    resendLeft = 30; App.toast('بعتنالك رمز جديد', 'sms');
  });
  const keyboard = (el, f) => {
    const h = e => {
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'del' : null;
      if (k) { const b = el.querySelector(`.a-key[data-k="${k}"]`); b && App.acts.a_key(b); }
      if (e.key === 'Enter') { const n = el.querySelector('.a-next'); n && !n.disabled && n.click(); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  };
  App.screen('phone', {
    title: 'ON2 · رقم الجوال', tab: null, parent: 'welcome',
    render: s => `<div class="a-obflex">${obTop(1, 'welcome')}
      <div class="a-ob pad">
        <div class="a-ob-ico">${I('phone', 28)}</div>
        <h1 class="a-ob-h">شن رقم جوالك؟</h1>
        <p class="a-ob-p">نبعتولك رمز في رسالة باش نتأكدوا إنه رقمك. ما نعطوه لحد.</p>
        <div class="a-pfield" dir="ltr"><span class="a-cc">${flag}<span class="num">+218</span></span><input class="a-pin num" type="tel" inputmode="none" dir="ltr" autocomplete="tel-national" placeholder="91 234 5678" aria-label="رقم الجوال"><span class="a-pok" hidden>${I('checkCircle', 22)}</span></div>
        <div class="a-ob-row"><button class="a-link" data-act="a_demoPhone">${I('sparkle', 16)}عبّي رقم خالد</button><span class="a-ob-note">${I('lock', 14)}تسجيل بدون كلمة سر</span></div>
      </div>
      <div class="a-obfoot pad"><p class="a-terms">بالمتابعة توافق على <button class="a-link-in" data-go="privacy">الشروط وسياسة الخصوصية</button></p>
        <button class="btn btn-primary btn-block a-next" data-go="otp" disabled><span>ابعت الرمز</span>${I('forward')}</button></div>
      ${keypad('phone')}</div>`,
    mount: el => {
      const inp = el.querySelector('.a-pin');
      inp.value = S.a_phone ? fmtPhone(S.a_phone) : ''; paintPhone(el);
      inp.addEventListener('input', () => setPhone(el, inp.value));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const n = el.querySelector('.a-next'); n && !n.disabled && n.click(); } });
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
      return keyboard(el, 'phone');
    },
  });
  App.screen('otp', {
    title: 'ON3 · رمز التحقق', tab: null, parent: 'phone',
    render: s => `<div class="a-obflex">${obTop(2, 'phone')}
      <div class="a-ob pad">
        <div class="a-ob-ico">${I('sms', 28)}</div>
        <h1 class="a-ob-h">دخّل الرمز</h1>
        <p class="a-ob-p">بعتنا رمز من ${N(4)} أرقام لـ <span class="num" dir="ltr">+218 ${fmtPhone(s.a_phone || '912345678')}</span> <button class="a-link-in" data-go="phone">تعديل</button></p>
        <div class="a-otp" dir="ltr">${[0, 1, 2, 3].map(() => '<span class="a-ob-box num"></span>').join('')}</div>
        <div class="a-ob-row"><button class="a-link" data-act="a_otpFill">${I('sparkle', 16)}عبّي الرمز</button><button class="a-resend" data-act="a_resend">عاود ابعت بعد <span class="num a-rt">0:30</span></button></div>
      </div>
      <div class="a-obfoot pad"><p class="a-terms">${I('lock', 13)} الرمز صالح ${N(5)} دقايق، وما تعطيه لحد</p>
        <button class="btn btn-primary btn-block a-next" data-go="name" disabled><span>تأكيد</span>${I('forward')}</button></div>
      ${keypad('otp')}</div>`,
    mount: el => {
      S.a_otp = ''; paintOtp(el); resendLeft = 30;
      const rt = el.querySelector('.a-rt'), rb = el.querySelector('.a-resend');
      const tick = () => {
        resendLeft = Math.max(0, resendLeft - 1);
        if (resendLeft > 0) rt.textContent = `0:${String(resendLeft).padStart(2, '0')}`;
        else rb.innerHTML = `${I('refresh', 16)}عاود ابعت الرمز`;
        rb.classList.toggle('ready', resendLeft === 0);
      };
      const iv = setInterval(tick, 1000);
      const kb = keyboard(el, 'otp');
      return () => { clearInterval(iv); kb(); clearTimeout(otpTimer); };
    },
  });
  App.act('a_name', f => {
    S.a_first = f.querySelector('[name=first]').value.trim() || D.user.first;
    S.a_last = f.querySelector('[name=last]').value.trim() || 'الورفلي';
    App.toast(`أهلًا يا ${S.a_first}`, 'hand');
  });
  App.screen('name', {
    title: 'ON4 · شن اسمك؟', tab: null, parent: 'otp',
    render: s => `${obTop(3, 'otp')}
      <form class="a-ob pad cta-safe" data-go="perm-location" data-act="a_name">
        <div class="a-name-av"><span class="a-ini">${(s.a_first || 'خ')[0]}</span><span class="a-cam" aria-hidden="true">${I('camera', 16)}</span></div>
        <h1 class="a-ob-h center">شن اسمك؟</h1>
        <p class="a-ob-p center">باش الحلاق يعرفك لما توصل، ويطلع اسمك على تذكرتك.</p>
        <label class="field-label" for="a-f1">الاسم</label>
        <div class="field">${I('user')}<input id="a-f1" name="first" value="${esc(s.a_first)}" placeholder="خالد" autocomplete="given-name"></div>
        <label class="field-label mt-12" for="a-f2">اللقب</label>
        <div class="field">${I('users')}<input id="a-f2" name="last" value="${esc(s.a_last)}" placeholder="الورفلي" autocomplete="family-name"></div>
        <div class="a-name-tk"><div class="a-ntk"><span class="a-ntk-l">${Art.mark(30)}<span><small>تذكرة دورك</small><b class="a-ntk-name">${esc((s.a_first || 'خالد') + ' ' + (s.a_last || 'الورفلي'))}</b></span></span><span class="a-ntk-r"><small>الكود</small>${N('D-4821')}</span><i></i></div><small class="a-name-hint">${I('eye', 14)}هكي يشوف الحلاق اسمك</small></div>
        <div class="cta-bar"><button type="submit" class="btn btn-primary btn-block"><span>كمّل</span>${I('forward')}</button></div>
      </form>`,
    mount: el => {
      const f1 = el.querySelector('[name=first]'), f2 = el.querySelector('[name=last]');
      const up = () => {
        el.querySelector('.a-ini').textContent = (f1.value.trim() || 'خ')[0];
        el.querySelector('.a-ntk-name').textContent = (f1.value.trim() || 'خالد') + ' ' + (f2.value.trim() || 'الورفلي');
      };
      f1.addEventListener('input', up); f2.addEventListener('input', up);
    },
  });
  App.screen('perm-location', {
    title: 'ON5 · إذن الموقع', tab: null, parent: 'name',
    render: s => `${obTop(4, 'name')}
      <div class="a-ob pad cta-safe">
        <div class="a-pmap"><div class="a-pmap-m">${Art.map({ dark: s.dark })}</div>
          <span class="a-mp" style="right:22%;top:24%">${N(2)}</span><span class="a-mp free" style="right:62%;top:38%">${I('check', 12)}</span><span class="a-mp" style="right:30%;top:66%">${N(1)}</span>
          <span class="a-pme"><i></i><i></i><b>${I('navFill', 14)}</b></span>
          <span class="a-pcard">${UI.avatar('nader', 30)}<span><b>استوديو نادر</b><small>${N('1.5')} كم · ${I('car', 12)} ${N(5)} د · قدّامك ${N(2)}</small></span></span>
        </div>
        <h1 class="a-ob-h">خلّينا نلقوا المحلات القريبة منك</h1>
        <div class="a-bul">
          <div>${I('pin', 22)}<span><b>أقرب محل فاضي</b><small>نرتبولك المحلات حسب قدّامك كم والمسافة</small></span></div>
          <div>${I('car', 22)}<span><b>نقولك «اطلع توا»</b><small>نحسبوا وقت الطريق باش توصل على دورك بالضبط</small></span></div>
          <div>${I('lock', 22)}<span><b>موقعك يبقى عندك</b><small>ما نشاركوه مع المحلات ولا مع حد</small></span></div>
        </div>
      </div>
      ${UI.cta(`<button class="btn btn-paper a-later" data-go="perm-notify" data-toast="تقدر تفعّله بعدين من حسابي">مش توا</button><button class="btn btn-primary a-allow" data-go="perm-notify" data-toast="تمام، نوريك اللي قريب منك">${I('nav')}<span>اسمح بالموقع</span></button>`)}`,
  });
  App.screen('perm-notify', {
    title: 'ON6 · إذن الإشعارات', tab: null, parent: 'perm-location',
    render: s => `${obTop(5, 'perm-location')}
      <div class="a-ob pad cta-safe">
        <div class="a-lock">
          <div class="a-lock-t"><small>السبت ${N(5)} ديسمبر</small><b class="num">4:10</b></div>
          <div class="a-lock-push"><span class="a-lp-ic">${Art.mark(26)}</span><span class="a-lp-b"><span class="a-lp-app"><b>دورك</b><small>توا</small></span><b>دورك جاي! اطلع توا</b><small>قدّامك ${N(1)} في استوديو نادر. الطريق ≈ ${N(8)} د</small></span></div>
          <div class="a-lock-live"><span class="a-ll-r"><small>استوديو نادر · نادر</small><b>${N('4:30')} <small>م</small></b></span><span class="a-ll-m"><small>قدّامك</small><b class="num">1</b><span class="a-ll-dots"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></span></span><i class="a-ll-perf"></i></div>
        </div>
        <h1 class="a-ob-h">خلّي دورك يناديك</h1>
        <div class="a-bul">
          <div>${I('bell', 22)}<span><b>تذكير قبل ساعة</b><small>مجاني، داخل التطبيق، بدون رسائل</small></span></div>
          <div>${I('ticket', 22)}<span><b>«دورك جاي»</b><small>لما يقرب دورك، وقدّامك كم على شاشة القفل</small></span></div>
          <div>${I('car', 22)}<span><b>«اطلع توا»</b><small>على حسب الطريق، باش ما تستناش في المحل</small></span></div>
        </div>
      </div>
      ${UI.cta(`<button class="btn btn-paper a-later" data-go="home" data-toast="مرحبتين يا ${FIRST()}">مش توا</button><button class="btn btn-primary a-allow" data-go="home" data-set="remind=true" data-toast="مرحبتين يا ${FIRST()}! الإشعارات شغّالة">${I('bell')}<span>فعّل الإشعارات</span></button>`)}`,
  });
})();
