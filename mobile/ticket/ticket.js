/* دورك customer app · ticket/: ticket, ticket share, live ticket and the day of the booking (leave now, lock screen, late, arrived, chair, done).
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { N, shopOf, brb, svcOf, ampm, toMin, fromMin, dayLong, dayShort, page, ensure } = UI.kit;
  App.defaults({
    b_wallet: 'apple',
  });
  /* ---------- ticket confirmation (friend's receipt, image 8, as our ticket) ---------- */
  App.screen('ticket', {
    title: 'TK1 · تم الحجز — التذكرة', tab: null, parent: 'home',
    render: s => {
      ensure(s);
      const sh = shopOf(s), sv = svcOf(s), b = s.barber === 'any' ? brb(sh.barbers[0]) : brb(s.barber);
      const two = s.b_party ? D.svc(s.b_two_svc) : null;
      const total = sv.price + (two ? two.price : 0);
      const conf = Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.08}s;--r:${(i * 53) % 360}deg;--c:${['#e6b13a', '#13453b', '#f1dfb4', '#2f7a5a'][i % 4]}"></i>`).join('');
      return page(`${UI.top('تذكرتك', { back: 'home', end: `<button class="icon-btn"${UI.attrs({ go: 'ticket-share', label: 'مشاركة' })}>${Ico('share')}</button>` })}
        <div class="b-confetti" aria-hidden="true">${conf}</div>
        <div class="pad">
          <div class="b-done"><span class="b-done-ic">${Ico('check', 22)}</span><span><b>تم الحجز، مرحبتين!</b><small>${sh.name} ينتظرك ${dayShort(s.day)} ${N(s.slot)} ${ampm(s.slot)}</small></span></div>
          <div class="b-tk">
            <div class="b-tk-head">
              <div class="b-tk-brand">${Art.mark(26, '#e6b13a', '#13453b')}<span>دورك</span></div>
              <span class="b-stamp">مؤكد</span>
              <div class="b-tk-time">${N(s.slot)}<small>${ampm(s.slot)}</small></div>
              <div class="b-tk-date">${dayLong(s.day)}</div>
            </div>
            <div class="b-tk-perf"></div>
            <div class="b-tk-body">
              ${[['المحل', sh.name], ['العنوان', sh.area + '، طرابلس'], ['الحلاق', s.barber === 'any' ? 'أول حلاق يفضى' : b.name], ['الخدمة', sv.name + ' · ' + N(sv.mins) + ' د']].map(([k, v]) => `<div class="b-kv"><span>${k}</span><b>${v}</b></div>`).join('')}
              ${two ? `<div class="b-kv"><span>الموعد الثاني</span><b>${two.name} · ${s.b_two_who === 'son' ? 'ولدك' : s.b_two_who === 'friend' ? 'صاحبك' : 'خوك'}</b></div>` : ''}
            </div>
            <div class="b-tk-perf"></div>
            <div class="b-tk-stub">
              <div class="b-barcode" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => `<i style="width:${[1, 2, 3, 1, 4, 2][(i * 7) % 6]}px"></i>`).join('')}</div>
              <div class="b-code"><small>رمز الحجز</small><b class="num">${s.booking}</b></div>
            </div>
          </div>
          <div class="b-price card">
            <div class="b-kv"><span>${sv.name}</span><b>${N(sv.price)} د.ل</b></div>
            ${two ? `<div class="b-kv"><span>${two.name}</span><b>${N(two.price)} د.ل</b></div>` : ''}
            <div class="b-hr"></div>
            <div class="b-kv tot"><span>الإجمالي</span><b>${N(total)} د.ل</b></div>
          </div>
          <div class="b-rem card">
            <span class="b-rem-ic">${Ico(s.remind ? 'bell' : 'bellOff')}</span>
            <div class="grow"><b>${s.remind ? 'التذكير قبل ساعة (مجاني)' : 'التذكير مطفي'}</b><small>${s.remind ? 'إشعار في التطبيق ' + N(fromMin(toMin(s.slot) - 60)) + ' ' + ampm(fromMin(toMin(s.slot) - 60)) + '، ونقولك "اطلع توا" وقت يقرب دورك' : 'ما يوصلك شي. شغّله باش ما يفوتكش دورك'}</small></div>
            ${UI.toggle('remind', s.remind, 'التذكير')}
          </div>
          ${s.day === 'sat5' ? `<div class="b-qline">${UI.queueChip(Math.max(1, sh.queue))}<span>الطابور توا · نحدثولك قدّامك كم لين يجي دورك</span></div>` : ''}
          <div class="b-tk-acts">
            <button class="b-wbtn"${UI.attrs({ go: 'ticket-share', set: 'b_wallet=apple' })}>${Ico('wallet')}<span>أضف للمحفظة</span></button>
            <button class="b-wbtn"${UI.attrs({ go: 'ticket-share' })}>${Ico('whatsapp')}<span>شارك دورك</span></button>
            <button class="b-wbtn"${UI.attrs({ go: 'home' })}>${Ico('home')}<span>الرئيسية</span></button>
          </div>
        </div>`, UI.btn('شوف دوري', { go: 'live', icon: 'ticket' }));
    },
  });
  App.screen('ticket-share', {
    title: 'TK2 · أضف للمحفظة وشارك دورك', overlay: 'ticket',
    render: s => {
      const sh = shopOf(s), b = s.barber === 'any' ? brb(sh.barbers[0]) : brb(s.barber), w = s.b_wallet;
      const t = `${N(s.slot)} <small>${ampm(s.slot)}</small>`;
      return `<h2>خلي دورك في جيبك</h2>
        <div class="b-seg b-wseg">${UI.chip('Apple Wallet', { on: w === 'apple', set: 'b_wallet=apple' })}${UI.chip('Google Wallet', { on: w === 'google', set: 'b_wallet=google' })}</div>
        <div class="b-pass ${w}">
          <div class="b-pass-main">
            <div class="row between"><span class="b-pass-brand">${Art.mark(22, w === 'apple' ? '#e6b13a' : '#13453b', w === 'apple' ? '#13453b' : '#e6b13a')}دورك</span><span class="b-pass-code num">${s.booking}</span></div>
            <div class="b-pass-row"><div><small>الوقت</small><b>${t}</b></div><div><small>اليوم</small><b>${dayShort(s.day)}</b></div><div><small>الحلاق</small><b>${b.short}</b></div></div>
            <div class="b-pass-shop">${sh.name} · ${sh.area}</div>
          </div>
          <div class="b-pass-tear"><div class="b-pass-qr">${Art.qr(s.booking, 64)}</div><small>وريه للحلاق</small></div>
        </div>
        ${UI.btn(w === 'apple' ? 'أضف لـ Apple Wallet' : 'أضف لـ Google Wallet', { kind: 'dark', icon: 'wallet', toast: 'تمت إضافة التذكرة للمحفظة' })}
        <div class="b-wa-prev"><div class="b-wa-bubble"><b>هذا دوري في ${sh.name} ${N(s.slot)} ${ampm(s.slot)}</b><span>مع ${b.short} · تابع الطابور معاي</span><span class="b-wa-url" dir="ltr">dawrak.ly/t/${s.booking}</span></div></div>
        <div class="row gap-8 mt-12">${UI.btn('شارك على واتساب', { kind: 'soft', icon: 'whatsapp', toast: 'يفتح واتساب مع رابط دورك' })}${UI.btn('نسخ', { kind: 'ghost', icon: 'copy', toast: 'تم نسخ الرابط', block: false })}</div>
        <button class="b-close"${UI.attrs({ go: 'live' })}>تم، شوف دوري ${Ico('chevL', 18)}</button>`;
    },
  });
})();

(function () {
  const S = App.state;
  const { I, N, T } = UI.kit;
  App.defaults({
    c_stage: 1,
    c_late: '10',
    c_keep: 'keep',
    c_mode: 'car',
    c_auto: true,
    c_ask1: true,
    c_ask2: false,
    c_ask3: false,
  });
  const qdots = (ahead, cls = '') => `<div class="c-qline ${cls}" aria-label="قدّامك ${ahead}"><span class="c-qchair">${I('scissors', 16)}</span>${Array.from({ length: ahead }, () => '<span class="c-qp"></span>').join('')}<span class="c-qp you">أنت</span></div>`;
  const barcode = (seed, h = 76) => {
    let x = 0, bars = '', r = 7;
    for (const ch of (seed + 'DAWRAK-TRIPOLI-2026').repeat(2)) {
      r = (r * 31 + ch.charCodeAt(0)) % 97;
      const w = 1 + (r % 4), gap = 1 + ((r >> 2) % 3);
      if (x + w > 300) break;
      bars += `<rect x="${x}" y="0" width="${w}" height="${h}"/>`; x += w + gap;
    }
    return `<svg viewBox="0 0 ${x} ${h}" preserveAspectRatio="none" width="100%" height="${h}" aria-hidden="true" fill="currentColor">${bars}</svg>`;
  };
  const roundAct = (icon, label, o) => `<button class="c-ract"${UI.attrs(o)}><span class="c-ract-i">${I(icon)}</span><span>${label}</span></button>`;
  const steps = ['محجوز', 'في الطريق', 'وصلت', 'على الكرسي'];
  const track = st => `<ol class="c-track">${steps.map((s, i) => `<li class="${i + 1 < st ? 'done' : i + 1 === st ? 'now' : ''}"><span class="c-tr-dot">${i + 1 < st ? I('check', 14) : ''}</span><span>${s}</span></li>`).join('')}</ol>`;
  const routeMap = (o = {}) => `<div class="c-map ${o.cls || ''}">${Art.map({ dark: !!o.dark })}
    <svg class="c-route" viewBox="0 0 350 130" preserveAspectRatio="none" aria-hidden="true"><path d="M30 104 C 90 100, 110 60, 170 62 S 260 30, 318 26" fill="none" stroke="#13453b" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/></svg>
    <span class="c-map-me"></span><span class="c-map-shop">${Art.mark(18, '#e6b13a', '#13453b')}</span>
    ${o.car ? `<span class="c-map-car">${I('car', 16)}</span>` : ''}</div>`;
  App.act('c_replay', () => {
    const st = document.querySelector('.c-tear');
    if (!st) return;
    st.classList.remove('play'); void st.offsetWidth; st.classList.add('play');
  });
  /* =====================================================================
     LIVE TICKET (LT1), friend 08 receipt skeleton + our live queue card
     ===================================================================== */
  App.screen('live', {
    title: 'LT1 · التذكرة الحية — D-4821', tab: 'bookings', parent: 'bookings',
    render: s => {
      const st = s.c_stage, ahead = s.c_ahead, gone = s.c_gone.includes('D-4821');
      return `<div class="c-scr">
      ${UI.top('تذكرتك', { back: 'bookings', end: UI.iconBtn('share', { go: 'live-share', label: 'شارك دوري', cls: 'c-tb-btn' }) })}
      <div class="pad c-live c-ctab-safe">
        ${gone ? `<div class="c-banner">${I('xCircle')}<span class="grow">هذا الموعد ملغي</span><button class="link"${UI.attrs({ act: 'c_undoCancel', set: 'c_bk=D-4821', toast: 'رجّعنا موعدك' })}>رجّعه</button></div>` : ''}
        <div class="c-bar">${barcode('D-4821')}<div class="c-bar-code"><span class="num">D-4821</span><span>وريه للمحل لو طلبوه</span></div></div>

        <div class="ticket dark c-livetk" style="--cut:96px">
          <div class="c-lt-top">
            <div class="c-lt-ahead"><span class="c-lt-lbl">قدّامك</span><span class="num c-lt-n">${ahead}</span></div>
            <div class="grow">
              <div class="row gap-8"><span class="c-livepill"><span class="live-dot"></span>مباشر</span><span class="c-upd">تحدّث قبل <span class="num" data-c-upd>4</span> ث</span></div>
              ${qdots(ahead, 'on-dark')}
            </div>
          </div>
          <div class="ticket-perf"></div>
          <div class="c-lt-stub">
            <div><span class="c-lt-lbl">دورك تقريبًا</span>≈ <b class="num">15</b> د</div>
            <div><span class="c-lt-lbl">موعدك</span>${T('4:30', 'م')}</div>
            <button class="c-lt-leave"${UI.attrs({ go: 'leave-push' })}><span class="c-lt-lbl">اطلع</span>${T('4:10', 'م')}${I('chevL', 16)}</button>
          </div>
        </div>
        ${track(st)}

        <div class="c-rcpt">
          ${[['المحل', 'استوديو نادر'], ['العنوان', 'حي الأندلس، طرابلس'], ['التاريخ', `اليوم، السبت ${N(5)} ديسمبر`], ['الوقت', T('4:30', 'م')]].map(([k, v]) => `<div class="c-rrow"><span>${k}</span><b>${v}</b></div>`).join('')}
          <div class="c-rrow"><span>الحلاق</span><button class="c-rbarber"${UI.attrs({ go: 'barber', set: 'barber=nader' })}>${UI.avatar('nader', 26)}<b>نادر الطرابلسي</b></button></div>
        </div>
        <div class="c-rcpt">
          <div class="c-rrow"><span>شعر + ذقن · ${N(45)} د</span><b>${UI.price(35)}</b></div>
          <div class="c-rrow total"><span>الإجمالي</span><b>${UI.price(35)}</b></div>
        </div>
        <div class="c-remind ${s.remind ? '' : 'off'}">${I(s.remind ? 'bell' : 'bellOff')}<span class="grow">${s.remind ? `<b>التذكير قبل ساعة</b><span>نبعتلك ${N('3:30')} م، إشعار مجاني في التطبيق</span>` : '<b>التذكير مطفي</b><span>ما راح نبعتلك قبل الموعد. شغّله لو تبي</span>'}</span>${UI.toggle('remind', s.remind, 'التذكير')}</div>

        <div class="c-racts">
          ${roundAct('car', 'اطلع توا', { go: 'leave-push' })}
          ${roundAct('hourglass', 'متأخر شوية', { go: 'late' })}
          ${roundAct('calendar', 'تغيير', { go: 'reschedule', set: 'c_bk=D-4821;c_rslot=5:00' })}
          ${roundAct('x', 'إلغاء', { go: 'cancel', set: 'c_bk=D-4821;c_from=live' })}
          ${roundAct('share', 'شارك دوري', { go: 'live-share' })}
          ${roundAct('lockScreen', 'شاشة القفل', { go: 'lock' })}
        </div>
        <button class="c-mapcard"${UI.attrs({ toast: 'يفتح الخرائط على استوديو نادر' })}>${routeMap()}<span class="c-mapcard-t">${I('nav')}<b>الاتجاهات</b><span>${N(1.5)} كم · ${N(5)} د بالسيارة</span></span></button>
      </div>
      ${UI.cta(UI.btn('وصلت', { go: 'arrived', icon: 'checkCircle', set: 'c_stage=3;c_ahead=1' }), true)}
    </div>`;
    },
    mount: el => {
      let n = 4;
      const t = setInterval(() => { const x = el.querySelector('[data-c-upd]'); if (x) x.textContent = (n = (n + 1) % 15); }, 1000);
      return () => clearInterval(t);
    },
  });

  App.screen('cancel', App.part('cancel')());   /* the cancel sheet itself is in core/parts.js: it opens over live and over bookings */
  App.screen('live-share', {
    title: 'LT9 · شارك دوري (ورقة)', overlay: 'live',
    render: s => `<div class="c-scr c-sheet">
      <div class="row between"><h2>شارك دوري</h2>${UI.conceptTag()}</div>
      <p class="c-lead">اللي تبعتله الرابط يشوف دورك يتحرك مباشرة، بدون تطبيق. مفيد لو حد يستناك ولا جاي يوصلك.</p>
      <div class="c-sharecard">
        <div class="c-sc-url">${I('link', 16)}<span class="num">dawrak.ly/q/7Kd2</span></div>
        <div class="c-sc-body">
          <div class="c-sc-who">${UI.avatar('khaled', 40)}<span class="grow"><b>دور خالد في استوديو نادر</b><span>اليوم ${N('4:30')} م · مع نادر</span></span></div>
          <div class="c-sc-q"><span>قدّامه <b class="num">${s.c_ahead}</b></span><span>يخلص تقريبًا <b class="num">5:15</b> م</span></div>
          ${qdots(s.c_ahead)}
        </div>
      </div>
      <div class="c-lines">
        <div>${I('eye', 18)}يشوف الدور والوقت بس، مش رقمك ولا اسمك الكامل</div>
        <div>${I('timer', 18)}الرابط يوقف وحده لما تخلص القصّة</div>
      </div>
      <div class="c-share-row">
        ${UI.btn('شارك على واتساب', { icon: 'whatsapp', back: 'live', toast: 'يفتح واتساب برابط دورك' })}
        <button class="icon-btn c-sq"${UI.attrs({ toast: 'تم نسخ الرابط', label: 'نسخ الرابط' })}>${I('copy')}</button>
      </div>
      ${UI.btn('مش توا', { kind: 'ghost', back: 'live', cls: 'mt-8' })}
    </div>`,
  });
  /* ---------- leave now ---------- */
  App.screen('leave-push', {
    title: 'LT2a · إشعار "دورك جاي" فوق التذكرة', overlay: 'live', kind: 'push',
    render: s => `<button class="push c-push"${UI.attrs({ go: 'leave-now', set: 'c_ahead=1' })}>
      <span class="p-icon">${Art.mark(26, '#e6b13a', '#13453b')}</span>
      <span class="grow"><span class="p-app"><span>دورك</span><span>توا</span></span>
      <span class="p-title">دورك جاي! اطلع توا ${I('car', 16)}</span>
      <span class="p-body">قدّامك ${N(1)} في استوديو نادر. الطريق ${N(12)} د بالسيارة.</span></span></button>
      <div class="c-push-hint">${I('hand', 16)}دوس على الإشعار</div>`,
  });
  App.screen('leave-now', {
    title: 'LT2 · اطلع توا', tab: null, light: true, parent: 'live',
    render: s => {
      const car = s.c_mode === 'car';
      return `<div class="c-scr c-leave">
      <div class="c-leave-hero">
        <div class="c-leave-top">${UI.iconBtn('back', { back: 'live', label: 'رجوع', cls: 'c-glass' })}<span class="c-leave-lbl">استوديو نادر · ${T('4:30', 'م')}</span>${UI.conceptTag()}</div>
        <div class="c-ring">
          <svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96" class="c-ring-bg"/><circle cx="110" cy="110" r="96" class="c-ring-fg" pathLength="300" data-c-ring/></svg>
          <div class="c-ring-in"><span>اطلع خلال</span><b class="num" data-c-cd>5:00</b><span>دقايق</span></div>
        </div>
        <p class="c-leave-sub">عشان توصل ${N('4:22')} م، قبل دورك بشوية</p>
      </div>
      <div class="pad cta-safe c-leave-body">
        <div class="c-stats">
          <div><span class="num">${car ? 12 : 19}</span><small>د ${car ? 'بالسيارة' : 'مشي'}</small></div>
          <div><span class="num">1</span><small>قدّامك</small></div>
          <div><span class="num">1.5</span><small>كم</small></div>
        </div>
        <div class="c-seg" role="tablist">
          <button class="${car ? 'on' : ''}"${UI.attrs({ set: 'c_mode=car' })}>${I('car', 18)}سيارة</button>
          <button class="${car ? '' : 'on'}"${UI.attrs({ set: 'c_mode=walk' })}>${I('walk', 18)}مشي</button>
        </div>
        ${routeMap({ car: true, cls: 'tall' })}
        <div class="c-tip">${I('info', 18)}<span>زحمة خفيفة في طريق الشط. حسبناها في الوقت.</span></div>
        <button class="c-textlink"${UI.attrs({ go: 'late' })}>${I('hourglass', 18)}ما نلحقش؟ بلّغ إنك متأخر شوية</button>
      </div>
      ${UI.cta(UI.btn('أنا في الطريق', { icon: 'navFill', go: 'live', set: 'c_stage=2;c_ahead=1', toast: 'بلّغنا نادر إنك في الطريق' }))}
    </div>`;
    },
    mount: el => {
      let left = 300;
      const cd = el.querySelector('[data-c-cd]'), ring = el.querySelector('[data-c-ring]');
      const tick = () => { left = Math.max(0, left - 1); if (cd) cd.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (ring) ring.style.strokeDashoffset = String(300 - left); };
      const t = setInterval(tick, 1000);
      return () => clearInterval(t);
    },
  });
  /* ---------- lock screen live activity ---------- */
  App.screen('lock', {
    title: 'LT4 · شاشة القفل — Live Activity', tab: null, light: true, parent: 'live',
    render: s => `<div class="c-lock">
      <div class="c-lock-wall"><span class="c-lock-mark">${Art.mark(340, "#e6b13a", "#0d342c")}</span></div>
      <button class="c-island"${UI.attrs({ go: 'live', label: 'الجزيرة: قدّامك 1' })}><span class="c-isl-l">${Art.mark(18, '#e6b13a', '#000')}</span><span class="c-isl-r"><span class="num">1</span> قدّامك</span></button>
      <div class="c-lock-head">
        <div class="c-lock-ico">${I('lock', 18)}</div>
        <div class="c-lock-date">السبت ${N(5)} ديسمبر</div>
        <div class="c-lock-clock">2:40</div>
      </div>
      <button class="c-la"${UI.attrs({ go: 'live', label: 'افتح التذكرة الحية' })}>
        <div class="c-la-top"><span class="c-la-app">${Art.mark(20, '#e6b13a', '#13453b')}دورك</span><span>استوديو نادر · مع نادر</span></div>
        <div class="c-la-main">
          <div><span class="c-la-k">قدّامك</span><b class="num">1</b></div>
          <div class="grow c-la-mid"><b>دورك جاي، اطلع توا</b><span>${N(12)} د بالسيارة</span></div>
          <div class="c-la-time"><span class="c-la-k">موعدك</span>${T('4:30', 'م')}</div>
        </div>
        <div class="c-la-bar"><span style="width:72%"></span><i>${I('car', 14)}</i></div>
        <div class="c-la-foot"><span>محجوز</span><span>في الطريق</span><span>وصلت</span><span>الكرسي</span></div>
      </button>
      <button class="c-lock-note"${UI.attrs({ go: 'live' })}><span class="c-ln-i">${Art.mark(18, '#e6b13a', '#13453b')}</span><span class="grow"><b>تذكير بموعدك</b><span>اليوم ${N('4:30')} م مع نادر: شعر + ذقن.</span></span><small>قبل ساعة</small></button>
      <div class="c-lock-tag">${UI.conceptTag('مفهوم · يحتاج تطبيق أصلي')}</div>
      <div class="c-lock-foot"><span class="c-lock-round" aria-hidden="true">${I('bolt', 20)}</span><button class="c-lock-open"${UI.attrs({ go: 'live' })}>اسحب لفوق أو دوس للفتح</button><span class="c-lock-round" aria-hidden="true">${I('camera', 20)}</span></div>
    </div>`,
  });
  /* ---------- late ---------- */
  App.screen('late', {
    title: 'LT5 · متأخر شوية؟ (ورقة)', overlay: 'live',
    render: s => `<div class="c-scr c-sheet">
      <div class="row gap-12"><span class="c-sh-ico">${I('hourglass')}</span><div><h2>متأخر شوية؟</h2><p class="c-lead" style="margin:0">قول لنادر قدّاش، وهو يقرر يستناك ولا يعطيك أقرب وقت.</p></div></div>
      <div class="c-label">قدّاش تتأخر؟</div>
      <div class="c-mins">${['5', '10', '15', '20+'].map(m => `<button class="c-min ${s.c_late === m ? 'on' : ''}"${UI.attrs({ set: `c_late=${m}` })}><b class="num">${m}</b><span>دقيقة</span></button>`).join('')}</div>
      <div class="c-label">ملاحظة (مش لازم)</div>
      <label class="field c-field">${I('edit')}<input placeholder="مثلًا: زحمة في طريق الشط" value="زحمة في طريق الشط" aria-label="ملاحظة"></label>
      <div class="c-tip">${I('info', 18)}<span>المحل يقدر يستنى لين ${N(15)} د. بعدها ممكن دورك يمشي للي بعدك.</span></div>
      <div class="c-sh-btns">${UI.btn(`بلّغ المحل · ${s.c_late === '20+' ? 'أكثر من 20' : s.c_late} د`, { icon: 'send', go: 'late-reply' })}${UI.btn('رجوع', { kind: 'ghost', back: 'live' })}</div>
    </div>`,
  });
  App.screen('late-reply', {
    title: 'LT6 · رد المحل: يخلّي ولا ينقل', tab: null, parent: 'live',
    render: s => {
      const keep = s.c_keep === 'keep', m = s.c_late === '20+' ? 20 : +s.c_late;
      return `<div class="c-scr">${UI.top('رد المحل', { back: 'live' })}
      <div class="pad cta-safe">
        <div class="c-sent"><span class="c-sent-i">${I('send', 18)}</span><span class="grow"><b>بلّغت إنك متأخر ${N(m)} د</b><span>زحمة في طريق الشط</span></span><span class="c-seen">${I('check', 14)}شافها · ${N('2:41')}</span></div>
        <div class="c-reply">
          ${UI.avatar('nader', 52)}
          <div class="grow"><div class="c-reply-who"><b>نادر الطرابلسي</b><span>استوديو نادر · توا</span></div>
          <p>ماشي، نستناك ${N(m)} دقايق. لو تبي وقت أريح، عندي ${N('5:00')} فاضي.</p></div>
        </div>
        <div class="c-label">شن تبي؟</div>
        <button class="c-opt ${keep ? 'on' : ''}"${UI.attrs({ set: 'c_keep=keep' })}><span class="c-radio"></span><span class="grow"><b>خلّي دوري</b><span>نوصل ${N('4:40')} م، ونادر يستناني</span></span>${T('4:40', 'م', 'c-opt-t')}</button>
        <button class="c-opt ${keep ? '' : 'on'}"${UI.attrs({ set: 'c_keep=move' })}><span class="c-radio"></span><span class="grow"><b>أعطيني أقرب وقت بعده</b><span>بدون ضغط، والدور يمشي للي بعدي</span></span>${T('5:00', 'م', 'c-opt-t')}</button>
        <div class="c-foot">${UI.conceptTag()} المحل يختار يخلّي ولا ينقل من لوحته (فكرة لوحة المحل 72)</div>
      </div>
      ${UI.cta(UI.btn(keep ? 'تمام، خلّي دوري' : `انقلني لـ 5:00 م`, { go: 'live', toast: keep ? 'دورك محفوظ لين 4:40 م' : 'تم نقلك لـ 5:00 م مع نادر', icon: 'check' }))}
    </div>`;
    },
  });
  /* ---------- arrived: the ticket tears ---------- */
  App.screen('arrived', {
    title: 'LT7 · وصلت — التذكرة تتقطع', tab: null, parent: 'live',
    render: s => `<div class="c-scr">${UI.top('وصلت', { back: 'live' })}
      <div class="pad cta-safe">
        <div class="c-tear play">
          <div class="c-tear-main">
            <div class="c-tm-row"><span class="c-tm-shop">${Art.mark(26, '#e6b13a', '#13453b')}<span><b>استوديو نادر</b><span>حي الأندلس</span></span></span><span class="c-code num">D-4821</span></div>
            <div class="c-tm-big">${T('4:30', 'م', 'c-tm-time')}<span><b>مع نادر</b>· شعر + ذقن</span></div>
            <div class="c-stamp"><span>${I('check', 18)}وصلت</span><small class="num">2:52</small></div>
          </div>
          <div class="c-tear-stub"><span>${I('ticket', 18)}قسيمة الدخول</span><b>قدّامك <span class="num">2</span></b></div>
          <p class="c-tear-after">${I('scissors', 16)}قطعنا القسيمة: المحل عرف إنك وصلت</p>
        </div>
        <div class="c-rest">
          <div class="row between"><div><h2>قدّامك ${N(1)}، استريح</h2><p>نادر يناديك بعد ≈ ${N(8)} د تقريبًا</p></div><span class="c-rest-ico">${I('coffee')}</span></div>
          ${qdots(1)}
        </div>
        <div class="c-auto">
          <span class="c-auto-i">${I('target')}</span>
          <span class="grow"><b>سجّل وصولي تلقائي ${UI.conceptTag()}</b><span>لما توصل باب المحل نسجّلك وحدنا، بدون ما تدوس.</span></span>
          ${UI.toggle('c_auto', s.c_auto, 'تسجيل الوصول التلقائي')}
        </div>
        <button class="c-textlink"${UI.attrs({ act: 'c_replay' })}>${I('refresh', 18)}شوف القطع مرة ثانية</button>
      </div>
      ${UI.cta(UI.btn('نادر ناداني، للكرسي', { go: 'chair', set: 'c_stage=4;c_ahead=0', icon: 'scissors' }))}
    </div>`,
  });
  /* ---------- in the chair ---------- */
  App.screen('chair', {
    title: 'LT8 · على الكرسي', tab: null, dark: true, light: true, parent: 'live',
    render: s => `<div class="c-scr c-chair">
      ${UI.top('على الكرسي', { back: 'live' })}
      <div class="pad cta-safe">
        <div class="c-breath">
          <div class="c-breath-ring"></div>
          <div class="c-breath-in"><span>من بدينا</span><b class="num" data-c-up>12:04</b><span>باقي ≈ ${N(33)} د</span></div>
        </div>
        <div class="c-chair-card">
          ${UI.avatar('nader', 56)}
          <span class="grow"><b>نادر يقصلك توا</b><span>شعر + ذقن · ≈ ${N(45)} د</span></span>
          <span class="qchip free"><span class="live-dot"></span>الكرسي ${N(1)}</span>
        </div>
        <div class="c-prog"><span style="width:27%"></span></div>
        <div class="c-prog-l"><span>بدا ${N('4:34')}</span><span>يخلص ≈ ${N('5:19')}</span></div>
        <h3 class="c-h3">شي يحتاجه نادر؟</h3>
        <p class="c-muted">يطلع عنده على الشاشة، من غير ما تحكي وأنت على الكرسي.</p>
        <div class="c-wrap">
          ${[['c_ask1', 'جوانب 1 زي المرة اللي فاتت'], ['c_ask2', 'خفف فوق شوية'], ['c_ask3', 'ذقن مدرّجة']].map(([k, l]) => `<button class="chip c-askchip ${s[k] ? 'on' : ''}"${UI.attrs({ toggle: k })}>${s[k] ? I('check') : I('plus')}${l}</button>`).join('')}
        </div>
        <button class="c-textlink"${UI.attrs({ toast: 'وصلت الملاحظة لنادر', icon: 'send' })}>${I('send', 18)}ابعت الملاحظة لنادر</button>
      </div>
      ${UI.cta(UI.btn('خلصت', { go: 'done', icon: 'checkCircle', set: 'c_stage=1;c_ahead=2' }))}
    </div>`,
    mount: el => {
      let t0 = 12 * 60 + 4;
      const x = el.querySelector('[data-c-up]');
      const t = setInterval(() => { t0++; if (x) x.textContent = `${Math.floor(t0 / 60)}:${String(t0 % 60).padStart(2, '0')}`; }, 1000);
      return () => clearInterval(t);
    },
  });
  /* ---------- done ---------- */
  App.screen('done', {
    title: 'LT9 · خلصت — نعيماً', tab: null, parent: 'home',
    render: s => `<div class="c-scr">${UI.top('خلصت', { back: 'home' })}
      <div class="pad cta-safe">
        <div class="c-done-hero">
          <div class="c-done-art art">${Art.fade(0)}</div>
          <div class="c-done-txt"><span class="c-done-badge">${I('check', 22)}</span><h2>نعيماً يا ${S.c_first}!</h2><p>قصّة نادر · اليوم ${N('5:12')} م</p></div>
        </div>
        <div class="c-rcpt">
          ${[['المحل', 'استوديو نادر'], ['الحلاق', 'نادر الطرابلسي'], ['الوقت', `${N('4:34')} – ${N('5:12')} م`], ['الخدمة', 'شعر + ذقن']].map(([k, v]) => `<div class="c-rrow"><span>${k}</span><b>${v}</b></div>`).join('')}
          <div class="c-rrow total"><span>السعر</span><b>${UI.price(35)}</b></div>
        </div>
        <button class="c-save ${s.c_saved ? 'saved' : ''}"${UI.attrs({ go: 'memory', set: 'c_saved=true' })}>
          <span class="c-save-ph art">${Art.fade(0)}<i>${I('camera', 18)}</i></span>
          <span class="grow"><b>${s.c_saved ? 'محفوظة في ذاكرتك' : 'احفظ القصّة في ذاكرتك'}</b><span>صوّرها وزيد ملاحظة: &quot;جوانب 1، فوق 3 سم&quot;. المرة الجاية وريها لنادر.</span></span>${I('chevL', 20)}
        </button>
        <div class="c-next">
          <span class="c-next-i">${I('calendar')}</span>
          <span class="grow"><b>الشعر يطول في ${N(4)} أسابيع</b><span>نقترح السبت ${N(2)} يناير · ${N('4:30')} م مع نادر</span></span>
        </div>
      </div>
      ${UI.cta(`<button class="icon-btn c-sq"${UI.attrs({ go: 'home', label: 'الرئيسية' })}>${I('home')}</button>${UI.btn('احجز نفسها بعد 4 أسابيع', { go: 'book', set: 'shop=nader;barber=nader;service=combo', icon: 'refresh' })}`)}
    </div>`,
  });
})();
