/* دورك customer app · my-bookings/: my bookings (upcoming, done, cancelled, empty), rebook, reschedule, cancel, haircut memory.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N, sh, br, sv, T, allUp, findBk } = UI.kit;
  App.defaults({
    c_rem2: false,
    c_rday: 'sun6',
  });
  const upcoming = () => allUp().filter(b => !S.c_gone.includes(b.id));
  const tabs = active => UI.tabs([{ label: 'القادمة', go: 'bookings' }, { label: 'المنتهية', go: 'bookings-done' }, { label: 'الملغاة', go: 'bookings-cancelled' }], active);
  const bkTop = () => UI.top('دوري', { back: 'home', end: UI.iconBtn('search', { go: 'search', label: 'بحث', cls: 'c-tb-btn' }) });
  App.act('c_doMove', () => { S.c_moved[S.c_bk] = { day: S.c_rday, slot: S.c_rslot }; });
  /* =====================================================================
     BOOKINGS (friend 06/07): top bar, underline tabs, ticket cards
     ===================================================================== */
  const bkCard = (b, i) => {
    const s = sh(b.shop), ba = br(b.barber), svc = sv(b.service);
    const remKey = i === 0 && b.id === 'D-4821' ? 'remind' : 'c_rem2';
    const today = b.day === 'اليوم';
    return `<article class="c-bk-wrap"><div class="ticket c-tk c-bk" style="--cut:57px">
      <header class="c-bk-head">
        <span class="c-bk-when">${today ? '<b class="c-today">اليوم</b>' : ''}${b.date.replace(/^\S+ /, '')} ${N('2026')} · ${T(b.time, b.ampm)}${b.moved ? '<span class="pill pill-soft c-mini">تغيّر</span>' : ''}</span>
        <span class="c-bk-rem">ذكّرني${UI.toggle(remKey, S[remKey], 'ذكّرني')}</span>
      </header>
      <div class="ticket-perf"></div>
      <div class="c-bk-body">
        <button class="c-bk-photo art"${UI.attrs({ go: 'shop', set: `shop=${s.id}`, label: s.name })}>${Art.interior(s.interior)}<span class="c-bk-av">${Art.portrait(ba.art)}</span></button>
        <div class="c-bk-info">
          <h3>${s.name} <small>${ba.short}</small></h3>
          <div class="c-bk-line">${I('pin')}${s.area}، طرابلس</div>
          <div class="c-bk-line">${I('ticket')}رقم الحجز <b class="c-code">${N('#' + b.id)}</b></div>
          <div class="c-bk-line">${I(svc.icon)}${svc.name} · ${UI.price(svc.price)}</div>
        </div>
      </div>
      ${today ? `<button class="c-bk-live"${UI.attrs({ go: 'live' })}>${UI.queueChip(S.c_ahead)}<span>≈ ${N(15)} د</span><span class="c-dotsep"></span><span>اطلع ${N('4:10')}</span>${I('chevL', 18)}</button>` : ''}
      <footer class="c-bk-actions">
        <button class="btn c-pill-ghost"${UI.attrs({ go: 'cancel', set: `c_bk=${b.id};c_from=bookings` })}>إلغاء الحجز</button>
        <button class="btn ${i === 0 ? 'btn-primary' : 'btn-dark'}"${UI.attrs({ go: 'live', set: `c_bk=${b.id}` })}>التذكرة</button>
      </footer>
      <button class="c-bk-move"${UI.attrs({ go: 'reschedule', set: `c_bk=${b.id};c_rslot=${b.time === '4:30' ? '5:00' : '4:30'}` })}>${I('calendar')}تغيير الموعد</button>
    </div></article>`;
  };
  App.screen('bookings', {
    title: 'B1 · دوري — القادمة', tab: 'bookings', transition: 'fade', parent: 'home',
    render: s => {
      const list = upcoming();
      if (!list.length) return `<div class="c-scr">${bkTop()}${tabs(0)}${emptyBookings()}</div>`;
      return `<div class="c-scr">${bkTop()}${tabs(0)}
      <div class="pad tab-safe c-bk-list">
        ${list.map(bkCard).join('')}
        <button class="c-bk-add"${UI.attrs({ go: 'book' })}>${I('plus')}<span>احجز موعد جديد</span></button>
      </div></div>`;
    },
  });

  App.screen('cancel', App.part('cancel')());   /* the cancel sheet itself is in core/parts.js: it opens over live and over bookings */
  App.screen('bookings-done', {
    title: 'B2 · دوري — المنتهية', tab: 'bookings', transition: 'fade', parent: 'bookings',
    render: s => `<div class="c-scr">${bkTop()}${tabs(1)}
      <div class="pad tab-safe c-bk-list">
        <button class="c-due"${UI.attrs({ go: 'memory' })}><span class="c-due-i">${I('sparkle')}</span><span class="grow"><b>${N(3)} قصّات من سبتمبر</b><span>آخر وحدة قبل ${N(4)} أسابيع مع نادر · كل ${N(4)}–${N(5)} أسابيع تقريبًا</span></span>${I('chevL', 18)}</button>
        ${D.bookings.done.map((b, i) => {
          const s0 = sh(b.shop), ba = br(b.barber), svc = sv(b.service);
          return `<article class="c-bk-wrap"><div class="ticket c-tk c-bk c-bk-past" style="--cut:57px">
            <header class="c-bk-head"><span class="c-bk-when">${b.date.replace(/^\S+ /, '')} ${N('2026')} · ${T(b.time, b.ampm)}</span><span class="pill pill-mint">${I('check')}خلصت</span></header>
            <div class="ticket-perf"></div>
            <div class="c-bk-body">
              <button class="c-bk-photo art"${UI.attrs({ go: 'memory', label: 'ذاكرة القصّة' })}>${Art.fade(i % 4)}</button>
              <div class="c-bk-info">
                <h3>${s0.name} <small>${ba.short}</small></h3>
                <div class="c-bk-line">${I(svc.icon)}${svc.name} · ${UI.price(svc.price)}</div>
                <div class="c-bk-line">${I('ticket')}رقم الحجز <b class="c-code">${N('#' + b.id)}</b></div>
                ${b.note ? `<div class="c-note">${I('edit', 14)}${b.note}</div>` : ''}
              </div>
            </div>
            <footer class="c-bk-actions">
              <button class="btn c-pill-ghost"${UI.attrs({ go: 'memory' })}>ذاكرة القصّة</button>
              <button class="btn ${i === 0 ? 'btn-primary' : 'btn-dark'}"${UI.attrs({ go: 'book', set: `shop=${b.shop};barber=${b.barber};service=${b.service}` })}>احجز نفسها</button>
            </footer>
          </div></article>`;
        }).join('')}
      </div></div>`,
  });
  App.screen('bookings-cancelled', {
    title: 'B3 · دوري — الملغاة', tab: 'bookings', transition: 'fade', parent: 'bookings',
    render: s => {
      const mine = D.bookings.upcoming.filter(b => S.c_gone.includes(b.id)).map(b => ({ ...b, by: 'أنت', reason: S.c_reason === 'ظروف' ? 'تغيّرت الظروف' : S.c_reason, fresh: true }));
      const list = [...mine, ...D.bookings.cancelled.map(b => b.by === 'المحل' ? { ...b, reason: 'الحلاق مريض، وبلّغك المحل قبل يوم' } : b)];
      return `<div class="c-scr">${bkTop()}${tabs(2)}
      <div class="pad tab-safe c-bk-list">
        ${list.map((b, i) => {
          const s0 = sh(b.shop), ba = br(b.barber), svc = sv(b.service);
          return `<article class="c-bk-wrap"><div class="ticket c-tk c-bk c-bk-x" style="--cut:57px">
            <header class="c-bk-head"><span class="c-bk-when c-x-when">${b.date.replace(/^\S+ /, '')} ${N('2026')} · ${T(b.time, b.ampm)}</span><span class="pill pill-alert">${I('xCircle')}ملغي${b.fresh ? ' توا' : ''}</span></header>
            <div class="ticket-perf"></div>
            <div class="c-bk-body">
              <button class="c-bk-photo art"${UI.attrs({ go: 'shop', set: `shop=${s0.id}`, label: s0.name })}>${Art.interior(s0.interior)}</button>
              <div class="c-bk-info">
                <h3>${s0.name} <small>${ba.short}</small></h3>
                <div class="c-bk-line">${I('pin')}${s0.area}، طرابلس</div>
                <div class="c-bk-line">${I(svc.icon)}${svc.name}</div>
                <div class="c-why"><b>${b.by === 'أنت' ? 'ألغيته أنت' : 'ألغاه المحل'}</b>: ${b.reason}</div>
              </div>
            </div>
            <footer class="c-bk-actions">
              <button class="btn c-pill-ghost"${UI.attrs({ go: 'shop', set: `shop=${s0.id}` })}>صفحة المحل</button>
              <button class="btn ${i === 0 ? 'btn-primary' : 'btn-dark'}"${UI.attrs({ go: 'book', set: `shop=${b.shop};barber=${b.barber};service=${b.service}` })}>احجز من جديد</button>
            </footer>
          </div></article>`;
        }).join('')}
      </div></div>`;
    },
  });
  const emptyBookings = () => `<div class="pad tab-safe">${UI.empty(`<svg viewBox="0 0 180 140" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="90" cy="128" rx="62" ry="7" fill="var(--hair)"/>
      <g transform="rotate(-8 90 70)"><rect x="34" y="34" width="112" height="70" rx="12" fill="var(--card)" stroke="var(--head)" stroke-width="2.5" stroke-dasharray="7 6"/>
      <circle cx="34" cy="69" r="9" fill="var(--bg)"/><circle cx="146" cy="69" r="9" fill="var(--bg)"/>
      <path d="M108 40v58" stroke="var(--hair)" stroke-width="2.5" stroke-dasharray="4 5"/>
      <rect x="48" y="54" width="44" height="8" rx="4" fill="var(--hair)"/><rect x="48" y="70" width="30" height="8" rx="4" fill="var(--hair)"/></g>
      <g transform="translate(118 12)">${'<circle cx="18" cy="18" r="18" fill="#e6b13a"/><path d="M18 9v10l6 4" stroke="#13453b" stroke-width="3" fill="none" stroke-linecap="round"/>'}</g></svg>`,
      'ما عندك حتى موعد', 'احجز دورك، وتلقى تذكرتك هنا: مع &quot;قدّامك كم&quot; ووقت تطلع بالضبط.',
      UI.btn('احجز دورك', { go: 'home', icon: 'ticket' }))}
      <div class="sec-head"><h2>فاضيين توا</h2><button class="link"${UI.attrs({ go: 'explore' })}>عرض الكل</button></div>
      <div class="c-free">${['ahmed', 'malik', 'salem'].map(k => { const b = br(k), s0 = sh(b.shop); return `<button class="c-free-i"${UI.attrs({ go: 'shop', set: `shop=${s0.id}` })}>${UI.avatar(b.art, 52)}<span class="grow"><b>${b.short} · ${s0.name}</b><span>${s0.area} · ${N(s0.km)} كم</span></span>${UI.queueChip(b.queue)}</button>`; }).join('')}</div></div>`;
  App.screen('bookings-empty', {
    title: 'B4 · دوري — فاضي', tab: 'bookings', transition: 'fade', parent: 'bookings',
    render: s => `<div class="c-scr">${bkTop()}${tabs(0)}${emptyBookings()}</div>`,
  });
  /* ---------- reschedule ---------- */
  App.screen('reschedule', {
    title: 'RS1 · تغيير الموعد', tab: null, parent: 'bookings',
    render: s => {
      const b = findBk(s.c_bk), s0 = sh(b.shop), ba = br(b.barber);
      const day = D.days.find(d => d.key === s.c_rday) || D.days[1];
      return `<div class="c-scr">${UI.top('تغيير الموعد', { back: true })}
      <div class="pad cta-safe">
        <div class="ticket c-tk c-cur" style="--cut:50%">
          <span class="c-cur-lbl">موعدك الحالي</span>
          <div class="row gap-12">${UI.avatar(ba.art, 44)}<span class="grow"><b>${s0.name} · ${ba.short}</b><span>${b.date} · ${sv(b.service).name}</span></span>${T(b.time, b.ampm, 'c-cur-t')}</div>
        </div>
        <div class="c-label">اختار يوم</div>
        <div class="hscroll c-days">${D.days.map(d => `<button class="c-day ${d.key === s.c_rday ? 'on' : ''} ${d.friday ? 'fri' : ''}"${UI.attrs({ set: `c_rday=${d.key}` })}><span>${d.wd}</span><b class="num">${d.d}</b><small>${d.friday ? 'يقفل الصلاة' : 'ديسمبر'}</small></button>`).join('')}</div>
        <div class="c-label row between"><span>أوقات نادر الفاضية</span><span class="c-muted">${day.wd} ${N(day.d)}</span></div>
        <div class="c-slots">${D.slots.map(t => {
          const isCur = b.time === t.t && day.key === 'sat5';
          const taken = t.taken || isCur || (day.friday && /^(12|1):/.test(t.t));
          return `<button class="c-slot ${s.c_rslot === t.t && !taken ? 'on' : ''} ${taken ? 'taken' : ''}" ${taken ? 'disabled' : UI.attrs({ set: `c_rslot=${t.t}` })}>${N(t.t)} <small>${t.p}</small>${isCur ? '<i>موعدك</i>' : ''}</button>`;
        }).join('')}</div>
        <div class="c-tip">${I('info', 18)}<span>تغيير الموعد مجاني لين ساعتين قبله. نادر يوصله الموعد الجديد، والتذكير يتحرك معاه.</span></div>
      </div>
      ${UI.cta(UI.btn(`ثبّت الموعد الجديد · ${s.c_rslot} م`, { go: 'rescheduled', act: 'c_doMove', icon: 'check' }))}
    </div>`;
    },
  });
  App.screen('rescheduled', {
    title: 'RS2 · تم تغيير الموعد', tab: null, parent: 'bookings',
    render: s => {
      const orig = D.bookings.upcoming.find(x => x.id === s.c_bk) || D.bookings.upcoming[0];
      const b = findBk(s.c_bk), s0 = sh(b.shop), ba = br(b.barber);
      return `<div class="c-scr">${UI.top('تم', { back: 'bookings' })}
      <div class="pad cta-safe">
        <div class="c-ok"><span class="c-ok-i">${I('check', 30)}</span><h2>ثبّتنا الموعد الجديد</h2><p>بعتناه لـ${ba.short}، والتذكير تحرّك معاه.</p></div>
        <div class="c-tkwrap"><div class="ticket c-tk c-rs" style="--cut:172px">
          <div class="c-rs-top">
            <div class="row gap-12">${UI.avatar(ba.art, 46)}<span class="grow"><b>${s0.name}</b><span>${ba.name} · ${sv(b.service).name}</span></span><span class="c-code num">${b.id}</span></div>
            <div class="c-rs-times">
              <div class="c-rs-old"><span>كان</span><s>${T(orig.time, orig.ampm)}</s><small>${orig.date}</small></div>
              <span class="c-rs-arrow">${I('forward', 22)}</span>
              <div class="c-rs-new"><span>صار</span>${T(b.time, b.ampm)}<small>${b.date}</small></div>
            </div>
          </div>
          <div class="ticket-perf"></div>
          <div class="c-rs-stub">${I('bell', 18)}<span>نذكّرك قبل ساعة · مجاني في التطبيق</span></div>
        </div></div>
      </div>
      ${UI.cta(`<button class="icon-btn c-sq"${UI.attrs({ go: 'home', label: 'الرئيسية' })}>${I('home')}</button>${UI.btn('شوف دوري', { go: 'bookings', icon: 'ticket' })}`)}
    </div>`;
    },
  });
  App.screen('cancelled', {
    title: 'CN2 · تم الإلغاء', tab: null, parent: 'bookings',
    render: s => {
      const b = findBk(s.c_bk), s0 = sh(b.shop), ba = br(b.barber);
      return `<div class="c-scr">${UI.top('تم الإلغاء', { back: 'bookings' })}
      <div class="pad cta-safe">
        <div class="c-xhero">
          <div class="c-xtk"><div class="ticket c-tk" style="--cut:50%"><b>${s0.name}</b><span>${T(b.time, b.ampm)} · ${ba.short}</span></div><span class="c-xstamp">ملغي</span></div>
          <h2>ألغينا موعدك</h2>
          <p>بلّغنا ${ba.short}، ووقت ${N(b.time)} رجع فاضي لغيرك. ما فيش عليك شي.</p>
          <button class="c-textlink c-undo"${UI.attrs({ act: 'c_undoCancel', go: 'bookings', toast: 'رجّعنا موعدك' })}>${I('refresh', 18)}غلطت؟ رجّع الموعد</button>
        </div>
        <div class="sec-head"><h2>تبي وقت ثاني؟</h2><button class="link"${UI.attrs({ go: 'book', set: `shop=${b.shop}` })}>كل الأوقات</button></div>
        <div class="c-alts">
          ${[['nader', 'nader', 'sun6', '5:00', 'بكرة', 'نفس الحلاق'], ['nader', 'salem', 'sat5', '6:00', 'اليوم', 'سالم فاضي'], ['nokhba', 'taha', 'sat5', '3:30', 'اليوم', 'أقرب محل فاضي']].map(([sp, bb, d, t, dl, why]) => `<button class="c-alt"${UI.attrs({ go: 'book', set: `shop=${sp};barber=${bb};day=${d};slot=${t}` })}>${UI.avatar(br(bb).art, 44)}<span class="grow"><b>${br(bb).short} · ${sh(sp).name}</b><span>${why}</span></span><span class="c-alt-t"><small>${dl}</small>${T(t, 'م')}</span></button>`).join('')}
        </div>
      </div>
      ${UI.cta(`${UI.btn('الملغاة', { kind: 'ghost', go: 'bookings-cancelled', block: false, cls: 'c-aux' })}${UI.btn('احجز وقت ثاني', { go: 'book', set: `shop=${b.shop};barber=${b.barber}`, icon: 'calendar' })}`)}
    </div>`;
    },
  });
  /* ---------- haircut memory ---------- */
  App.screen('memory', {
    title: 'HM1 · ذاكرة القصّة', tab: null, parent: 'account',
    render: s => {
      const items = [
        ...(s.c_saved ? [{ id: 'new', date: 'اليوم، 5 ديسمبر', shop: 'nader', barber: 'nader', service: 'combo', note: 'جوانب 1، فوق 3 سم، ذقن مدرّجة', fade: 0, fresh: true }] : []),
        ...D.bookings.done.map((b, i) => ({ ...b, date: b.date, fade: [0, 2, 3][i] })),
      ];
      return `<div class="c-scr">${UI.top('ذاكرة القصّة', { back: true, end: UI.iconBtn('camera', { toast: 'يفتح الكاميرا', label: 'صورة جديدة', cls: 'c-tb-btn' }) })}
      <div class="pad cta-safe">
        <div class="c-memintro">${I('lock', 18)}<span class="grow">الصور عندك أنت بس. ما يشوفهاش المحل إلا لو وريته.</span>${UI.conceptTag()}</div>
        <ol class="c-tl">${items.map((m, i) => {
          const ba = br(m.barber), s0 = sh(m.shop);
          return `<li class="${m.fresh ? 'fresh' : ''}"><span class="c-tl-dot"></span>
            <div class="c-tl-date">${m.date}${m.fresh ? ' <span class="pill pill-yellow c-mini">جديد</span>' : ''}</div>
            <div class="c-mem">
              <div class="c-mem-ph">
                <div class="art">${Art.fade(m.fade)}</div>
                ${m.fresh ? `<button class="c-mem-add"${UI.attrs({ toast: 'يفتح الكاميرا', label: 'زيد صورة' })}>${I('camera', 22)}<span>زيد صورة</span></button>` : `<div class="art">${i % 2 ? Art.portrait('khaled') : Art.fade((m.fade + 1) % 4)}</div>`}
              </div>
              <div class="c-mem-b">
                <div class="row gap-8">${UI.avatar(ba.art, 30)}<b class="grow">${ba.short} · ${s0.name}</b><span class="c-muted">${sv(m.service).name}</span></div>
                ${m.note ? `<div class="c-tags">${m.note.split('، ').map(t => `<span>${t}</span>`).join('')}</div>` : `<div class="c-tags"><button class="c-tagadd"${UI.attrs({ toast: 'زيد ملاحظة للقصّة' })}>${I('plus', 14)}زيد ملاحظة</button></div>`}
                <div class="row gap-8 mt-8">
                  ${UI.btn('اطلب نفسها', { kind: i === 0 ? 'primary' : 'soft', size: 's', block: false, go: 'book', set: `shop=${m.shop};barber=${m.barber};service=${m.service}` })}
                  <button class="c-ghost-s"${UI.attrs({ toast: 'زيد صورة من الكاميرا أو الألبوم' })}>${I('image', 16)}صورة</button>
                </div>
              </div>
            </div></li>`;
        }).join('')}</ol>
      </div></div>`;
    },
  });
})();
