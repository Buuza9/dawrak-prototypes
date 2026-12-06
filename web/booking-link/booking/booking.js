/* booking: choose barber, service and time, then confirm (book, book-service, book-time, book-friday, book-confirm, book-check).
   Registers its screens and actions with the core router; shared helpers come from BL.ui. */
(function (BL) {
  const { BARBERS, REAL, SERVICES, ADDONS, EARLIEST } = BL.data;
  const { STEPS } = BL.data.booking;
  const { ico, avatar, T, Tplain, dayLabelHTML, price, mins, esc, bi, day, total, svcLine, nextFree, slotStatus, assign, validate,
    topbar, ctaBar, yellow, ra, hero, shopHead, timePicker } = BL.ui;
  const S = BL.state, screens = BL.screens, screen = BL.screen;
  const { go, toast, render } = BL;

  const libyaFlag = `<svg viewBox="0 0 22 15" aria-hidden="true"><rect width="22" height="15" fill="#239e46"/><rect width="22" height="11.25" fill="#000"/><rect width="22" height="3.75" fill="#e70013"/><circle cx="10.4" cy="7.5" r="2.4" fill="#fff"/><circle cx="11.1" cy="7.5" r="1.95" fill="#000"/><path d="m13.3 6.4.32.98h1.03l-.83.6.32.98-.84-.6-.83.6.32-.98-.84-.6h1.04z" fill="#fff"/></svg>`;
  const steps = cur => {
    const L = STEPS;
    return `<nav class="steps" aria-label="خطوات الحجز">${L.map(([go, label], i) => {
      const n = i + 1, done = n < cur, on = n === cur;
      const inner = `<span class="sn">${done ? ico('check') : `<span>${n}</span>`}</span><span class="sl">${label}</span>`;
      const line = i < L.length - 1 ? `<i class="sline ${n < cur ? 'done' : ''}"></i>` : '';
      return (done ? `<button class="step done" data-go="${go}" aria-label="رجوع لخطوة ${label}">${inner}</button>` : `<span class="step ${on ? 'cur' : ''}">${inner}</span>`) + line;
    }).join('')}</nav>`;
  };

  /* 30 · choose barber */
  screen('book', {
    title: '30 · اختر الحلاق', group: 'احجز', url: 'nader',
    render: () => {
      const cards = BARBERS.map(b => {
        const nf = nextFree(b.id), on = S.barber === b.id;
        const photo = b.id === 'any'
          ? `<div class="anyart"><div class="stackav">${REAL.map(x => avatar(bi(x).art, 58)).join('')}</div><span class="bolt">${ico('bolt')}الأسرع</span></div>`
          : Art.portrait(b.art);
        return `<button class="bcard ${on ? 'on' : ''}" data-act="barber" data-v="${b.id}" aria-pressed="${on}">
          <div class="bphoto">${photo}<span class="bcheck">${ico('check')}</span></div>
          <span class="bname">${b.name}</span><span class="brole">${b.role}</span>
          <span class="pill-time bnext">${ico('clock')}أقرب وقت ${T(nf)}</span></button>`;
      }).join('');
      return `<div class="scroll">
        ${hero()}
        <div class="sheet-top">
          ${shopHead({ html: `<span class="live-dot"></span>قدّامك <span class="num">3</span><span class="sep"></span>انتظار ≈ <span class="num">25</span> د` }, `<span><span class="open">مفتوح توا</span> · <span class="num">10:00</span> ص – <span class="num">10:00</span> م</span>`)}
          <div class="ractions">
            ${ra('phone', 'اتصال', 'يفتح الاتصال: 091 555 1234')}${ra('whatsapp', 'واتساب', 'يفتح واتساب استوديو نادر')}${ra('nav', 'الاتجاهات', 'يفتح الخريطة: حي الأندلس')}${ra('share', 'مشاركة', 'نسخنا الرابط: dawrak.ly/nader')}
          </div>
          <div class="ticket-v qticket">
            <div class="qt-main">
              <span class="qt-k"><span class="live-dot"></span>الطابور في المحل توا</span>
              <span class="qt-t">لو جيت توا تستنى ≈ <span class="num">25</span> دقيقة</span>
              <span class="qt-s">ولا احجز موعدك وتعال على وقتك: أقرب وقت <b>${T(EARLIEST)}</b></span>
            </div>
            <div class="ticket-perf-v"></div>
            <div class="qt-stub"><span class="qt-lbl">قدّامك</span><span class="qt-big num">3</span><span class="qt-lbl">حضوري</span></div>
          </div>
        </div>
        ${steps(1)}
        <div class="pad">
          <h3 class="h-sec" style="margin-top:12px">اختر الحلاق <span class="count">(<span class="num">3</span>)</span></h3>
          <div class="bgrid">${cards}</div>
        </div>
        <div class="foot-brand"><span class="fb">${Art.mark(22, '#13453b', '#f0e7d1')}احجز عبر دورك</span>بدون تطبيق وبدون حساب. اسمك ورقمك بس.</div>
        <div class="end-space"></div>
      </div>
      ${ctaBar(yellow('التالي: اختر الخدمة', 'data-go="book-service"'), `<span>مع <b>${bi(S.barber).name}</b></span><span>أقرب وقت ${T(nextFree(S.barber))}</span>`)}`;
    },
  });

  /* 31 · choose service */
  screen('book-service', {
    title: '31 · اختر الخدمة', group: 'احجز', url: 'nader', parent: 'book',
    render: () => {
      const b = bi(S.barber), tt = total();
      const row = (s, add) => {
        const on = add ? S.addons.includes(s.id) : S.svc === s.id;
        return `<button class="svc ${add ? 'add' : ''} ${on ? 'on' : ''}" data-act="${add ? 'addon' : 'svc'}" data-v="${s.id}" aria-pressed="${on}">
          <span class="si">${ico(s.icon)}</span>
          <span class="grow"><span class="sname">${s.name}</span>${s.top ? ' <span class="pill pill-soft" style="padding:2px 8px;font-size:11px;vertical-align:2px">الأكثر طلبًا</span>' : ''}<div class="smeta">${mins(s.mins)}${s.sub && !s.top ? ' · ' + s.sub : ''}</div></span>
          <span class="sprice">${add ? '+ ' : ''}${price(s.price)}</span><span class="bcheck">${ico('check')}</span></button>`;
      };
      return `<div class="scroll">
        ${topbar('اختر الخدمة', 'book')}
        ${steps(2)}
        <div class="pad">
          <button class="with-chip" data-go="book">${b.art ? avatar(b.art, 36) : `<span class="avatar" style="width:36px;height:36px;background:var(--yellow-soft);display:grid;place-items:center;color:var(--teal)">${ico('bolt', 18)}</span>`}
            <span class="grow">مع ${b.name}<small>أقرب وقت ${Tplain(nextFree(S.barber))}</small></span><span class="chg">غيّر${ico('chevL')}</span></button>
          <h2 class="h-sec">الخدمة <span class="count">(<span class="num">${SERVICES.length}</span>)</span></h2>
          <div class="svcs" role="radiogroup">${SERVICES.map(s => row(s, false)).join('')}</div>
          <h2 class="h-sec">إضافات <small>اختياري</small></h2>
          <div class="svcs">${ADDONS.map(s => row(s, true)).join('')}</div>
          <div class="hint teal">${ico('info')}<span>الأسعار من المحل نفسه، والدفع في المحل بعد الحلاقة.</span></div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('التالي: اختر الوقت', 'data-go="book-time"'), `<span>${svcLine(S)} · ${mins(tt.n)}</span><b>${price(tt.p)}</b>`)}`;
    },
  });

  /* 32 · choose time */
  screen('book-time', {
    title: '32 · اختر الوقت', group: 'احجز', url: 'nader', parent: 'book-service',
    render: () => {
      const tt = total();
      return `<div class="scroll">
        ${topbar('اختر الوقت', 'book-service')}
        ${steps(3)}
        <div class="pad">${timePicker(S.barber, S.day, S.slot, S.period, '')}<div class="end-space"></div></div>
      </div>
      ${ctaBar(yellow('التالي: التأكيد', S.slot != null ? 'data-go="book-confirm"' : 'data-toast="اختار وقت من الجدول أول"'),
        S.slot != null ? `<span>${day(S.day).rel || day(S.day).wd} ${T(S.slot)} · ${bi(S.barber).short}</span><b>${price(tt.p)}</b>` : `<span>ما اخترت وقت بعد</span><b>${price(tt.p)}</b>`)}`;
    },
  });
  /* 33 · confirm */
  screen('book-confirm', {
    title: '33 · تأكيد الحجز', group: 'احجز', url: 'nader', parent: 'book-time',
    enter: () => { S.errors = {}; if (S.slot == null) S.slot = nextFree(S.barber, S.day); },
    render: () => {
      const b = bi(S.barber), tt = total(), er = S.errors;
      const slot = S.slot != null ? S.slot : 990;
      const who = S.barber === 'any' ? `${bi(assign('any', S.day, slot)).name} <span class="muted" style="font-weight:600">(أول واحد فاضي)</span>` : b.name;
      return `<form class="vform" data-act="submit" novalidate>
      <div class="scroll">
        ${topbar('تأكيد الحجز', 'book-time')}
        ${steps(4)}
        <div class="pad">
          <div class="sum">
            <div class="sr">${ico('user')}<span class="sk">الحلاق</span><span class="sv">${who}</span><button type="button" class="edit" data-go="book">تعديل</button></div>
            <div class="sr">${ico('scissors')}<span class="sk">الخدمة</span><span class="sv">${svcLine(S)} · ${mins(tt.n)}</span><button type="button" class="edit" data-go="book-service">تعديل</button></div>
            <div class="sr">${ico('calendar')}<span class="sk">الموعد</span><span class="sv">${dayLabelHTML(S.day)} · ${T(slot)}</span><button type="button" class="edit" data-go="book-time">تعديل</button></div>
            <div class="sr total">${ico('wallet')}<span class="sk">المجموع</span><span class="sv">${price(tt.p)} <span class="muted" style="font:600 12.5px var(--f-body)">· الدفع في المحل</span></span></div>
          </div>
          <h2 class="h-sec">بياناتك <small>بدون حساب وبدون كلمة سر</small></h2>
          <div class="fgroup"><label class="field-label" for="f-name">الاسم</label>
            <div class="field ${er.name ? 'err' : ''}">${ico('user')}<input id="f-name" name="name" autocomplete="name" placeholder="مثلًا: خالد الورفلي" value="${esc(S.name)}" data-bind="name" aria-invalid="${!!er.name}"></div>
            ${er.name ? `<div class="ferr" role="alert">${ico('alert')}${er.name}</div>` : ''}</div>
          <div class="fgroup"><label class="field-label" for="f-phone">رقم الجوال</label>
            <div class="field ltr ${er.phone ? 'err' : ''}"><span class="cc">${libyaFlag}+218</span><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="91 234 5678" value="${esc(S.phone)}" data-bind="phone" aria-invalid="${!!er.phone}"></div>
            ${er.phone ? `<div class="ferr" role="alert">${ico('alert')}${er.phone}</div>` : `<div class="fhelp">رقمك يوصل للمحل بس.</div>`}</div>
          <div class="promises">
            <div class="pr">${ico('sms')}<span>نبعتولك <b>SMS</b> بتأكيد الحجز، وتذكير قبل موعدك بساعة.</span></div>
            <div class="pr">${ico('checkCircle')}<span>الإلغاء والتغيير مجاني لين ساعتين قبل الموعد، من الرابط اللي في الرسالة.</span></div>
          </div>
          <div class="end-space"></div>
        </div>
      </div>
      ${ctaBar(yellow('ثبّت الحجز', '', 'check', 'submit'), `<span>${day(S.day).rel || day(S.day).wd} ${T(slot)} · ${bi(S.barber).short}</span><b>${price(tt.p)}</b>`)}
      </form>`;
    },
  });
  screen('book-check', {
    title: '33b · تأكيد الحجز: أخطاء الإدخال', group: 'احجز', url: 'nader', parent: 'book-time',
    enter: () => { S.day = 'sat5'; S.slot = 990; S.name = ''; S.phone = '21 234 56'; S.errors = validate().e; },
    render: () => screens['book-confirm'].render(),
  });

  screen('book-friday', {
    title: '32b · الوقت يوم الجمعة (استراحة الصلاة)', group: 'احجز', url: 'nader', parent: 'book-service',
    enter: () => { S.day = 'fri11'; S.slot = null; S.period = 'zuhr'; },
    render: () => screens['book-time'].render(),
  });

  BL.act({
    barber(el) {
      S.barber = el.dataset.v;
      if (S.slot != null && slotStatus(S.barber, S.day, S.slot) !== 'free') S.slot = null;
      S.period = null;
      render();
    },
    svc(el) { S.svc = el.dataset.v; render(); },
    addon(el) { const v = el.dataset.v, i = S.addons.indexOf(v); if (i >= 0) S.addons.splice(i, 1); else S.addons.push(v); render(); },
    day(el) { S.day = el.dataset.v; if (S.slot != null && slotStatus(S.barber, S.day, S.slot) !== 'free') S.slot = null; S.period = null; render(); },
    per(el) { if (el.dataset.gone) { toast('أوقات الفترة هذي فاتت اليوم', 'clock'); return; } S.period = el.dataset.v; render(); },
    slot(el) { S.slot = +el.dataset.v; render(); },
    submit() {
      if (S.slot == null) { go('book-time'); toast('اختار وقت أول', 'clock'); return; }
      const { e, d } = validate();
      S.errors = e;
      if (Object.keys(e).length) {
        render();
        const f = BL.find('[aria-invalid="true"]');
        if (f) f.focus();
        return;
      }
      S.bk = { barber: assign(S.barber, S.day, S.slot), svc: S.svc, addons: S.addons.slice(), day: S.day, slot: S.slot, name: S.name.trim(), phone: d, code: 'D-4821', status: 'ok', late: 0, old: null };
      go('ticket');
    },
  });
})(window.BL);
