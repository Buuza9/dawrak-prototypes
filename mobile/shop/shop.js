/* دورك customer app · shop/: shop page (services, team, photos, hours), closed shop, call and share sheets, photo lightbox, barber profile.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { N, esc, fmt, shopOf, brb, tm, dayShort, page, slotsFor, ensure, keepRows } = UI.kit;
  const { SHOP_TABS, GROUPS, PHOTOS, BUSY, SPEC, BPH } = D.shopData;
  App.defaults({
    b_cat: '',
    b_more: false,
    b_photo: 0,
    b_bphoto: 0,
    b_pf: 'all',
    b_hday: 'today',
    b_bfavs: ['nader'],
    b_bday: 'sat5',
  });
  const eta = q => Math.round(q * 7.5);
  let shopY = 0;
  App.act('b-bfav', el => {
    const id = el.dataset.id, i = S.b_bfavs.indexOf(id);
    if (i >= 0) S.b_bfavs.splice(i, 1); else S.b_bfavs.push(id);
    App.toast(i >= 0 ? 'انشال من حلاقينك المفضلين' : 'تمت إضافته لحلاقينك المفضلين', i >= 0 ? 'heart' : 'heartFill');
    App.render();
  });
  /* ---------- shop page ---------- */
  const actions = sh => [
    { icon: 'pin', label: 'الموقع', go: 'explore-shop', set: 'shop=' + sh.id },
    { icon: 'whatsapp', label: 'واتساب', toast: 'يفتح واتساب: ' + sh.name },
    { icon: 'phone', label: 'اتصال', go: 'shop-call' },
    { icon: 'nav', label: 'الاتجاهات', toast: 'يفتح الخرائط: ' + sh.drive + ' د بالسيارة' },
    { icon: 'share', label: 'مشاركة', go: 'shop-share' },
  ];
  function hero(sh, s, o = {}) {
    const fav = s.favs.includes(sh.id);
    const slides = [Art.fade(sh.fade), Art.interior(sh.interior), Art.storefront(sh.name, sh.interior % 2)];
    return `<div class="b-hero ${o.closed ? 'is-closed' : ''}">
      <div class="b-hero-track" data-hero>${slides.map(x => `<div class="b-hero-slide">${x}</div>`).join('')}</div>
      <div class="b-hero-shade"></div>
      <div class="b-dots">${slides.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <div class="b-hero-btns">
        <button class="icon-btn on-photo"${UI.attrs({ back: o.back || 'home', label: 'رجوع' })}>${Ico('back')}</button>
        <span class="grow"></span>
        <button class="icon-btn on-photo"${UI.attrs({ go: 'shop-share', label: 'مشاركة' })}>${Ico('share')}</button>
        <button class="icon-btn on-photo b-heart ${fav ? 'on' : ''}" data-act="fav" data-shop="${sh.id}" aria-label="مفضلة">${Ico(fav ? 'heartFill' : 'heart')}</button>
      </div>
      ${o.closed ? `<span class="b-closed-badge">${Ico('door')}مقفل اليوم</span>` : ''}
      ${o.closed
        ? `<div class="b-live b-live-off"><span>${esc(sh.closedNote || 'مقفل اليوم')}</span></div>`
        : `<button class="b-live"${UI.attrs({ go: 'number', label: 'الطابور توا' })}><span class="live-dot"></span><span>قدّامك ${N(sh.queue)}</span><i></i><span>≈ ${N(eta(sh.queue) || 0)} د</span><i></i><span>فاضي ${N(sh.nextFree)}</span></button>`}
    </div>`;
  }
  function headInfo(sh, closed) {
    return `<h1 class="b-name">${sh.name}</h1>
      <p class="b-tag">${sh.tagline}</p>
      <div class="b-hr"></div>
      <div class="b-info">${Ico('pin')}<span>${sh.area}، طرابلس <b class="b-sep">·</b> ${N(sh.km)} كم</span></div>
      <div class="b-info">${Ico('clock')}<span>${fmt(sh.hours)}</span>${closed ? UI.pill('مقفل اليوم', 'alert') : UI.pill('مفتوح توا', 'mint')}</div>`;
  }
  const miniBar = (sh, s) => `<div class="b-mini"><div class="b-mini-in">
      <button class="icon-btn"${UI.attrs({ back: 'home', label: 'رجوع' })}>${Ico('back')}</button>
      <div class="grow"><b>${sh.name}</b><span>${UI.queueChip(sh.queue)}</span></div>
      <button class="icon-btn b-heart ${s.favs.includes(sh.id) ? 'on' : ''}" data-act="fav" data-shop="${sh.id}" aria-label="مفضلة">${Ico(s.favs.includes(sh.id) ? 'heartFill' : 'heart')}</button>
    </div></div>`;
  const countWord = n => n === 1 ? 'خدمة وحدة' : n === 2 ? 'خدمتين' : N(n) + ' خدمات';
  function tabServices(sh, s) {
    const more = s.b_more;
    return `<div class="b-sec"><h2>الخدمات <small>(${N(D.services.length)})</small></h2></div>
      ${GROUPS.map(g => {
        const items = g.items.map(D.svc), open = s.b_cat === g.id, min = Math.min(...items.map(x => x.price));
        return `<div class="b-acc ${open ? 'open' : ''}">
          <button class="b-acc-h"${UI.attrs({ set: 'b_cat=' + (open ? '' : g.id) })} aria-expanded="${open}">
            <span class="grow"><b>${g.name}</b><small>${countWord(items.length)}</small></span>
            <span class="b-from">من ${N(min)} د.ل</span>${Ico('chevD')}</button>
          ${open ? `<div class="b-acc-b">${items.map(x => `<button class="b-svc"${UI.attrs({ go: 'book', set: 'service=' + x.id })}>
              <span class="b-svc-ic">${Ico(x.icon)}</span>
              <span class="grow"><b>${x.name}${x.id === 'combo' ? ' ' + UI.pill('الأكثر طلب', 'soft') : ''}</b><small>${N(x.mins)} دقيقة${x.note ? ' · ' + x.note : ''}</small></span>
              <span class="b-svc-p">${N(x.price)} <small>د.ل</small></span><span class="b-svc-go">${Ico('chevL')}</span></button>`).join('')}</div>` : ''}
        </div>`;
      }).join('')}
      ${liveTicket(sh)}
      <div class="b-sec"><h2>عن المحل</h2></div>
      <p class="b-about">${sh.about}${more ? ` نفتح كل يوم، والجمعة نقفل وقت الصلاة. عندنا ركن قهوة، وواي فاي، ومكان قدّام المحل للسيارات.` : ''}
        <button class="b-more"${UI.attrs({ toggle: 'b_more' })}>${more ? 'أقل' : 'اقرأ المزيد'}</button></p>
      <div class="b-sec"><h2>ساعات العمل</h2><button class="link b-link"${UI.attrs({ go: 'shop-hours' })}>كل الأوقات</button></div>
      <div class="b-hours">${week(sh).slice(0, 3).map(hourRow).join('')}</div>`;
  }
  function liveTicket(sh) {
    const team = sh.barbers.map(brb);
    return `<div class="ticket b-qt"><div class="ticket-perf"></div>
      <div class="b-qt-top"><span class="b-qt-k"><span class="live-dot"></span>الطابور توا</span>
        <span class="b-qt-n">قدّامك ${N(sh.queue)} <small>· ≈ ${N(eta(sh.queue))} د</small></span></div>
      <div class="b-qt-row">${team.map(b => `<span class="b-qt-b">${UI.avatar(b.art, 34)}<span><b>${b.short}</b><small>${b.status}</small></span></span>`).join('')}</div>
      <div class="b-qt-stub">${sh.remote ? `<span>ما تبيش موعد؟ خذ رقم وانت في الحوش</span><button class="b-qt-go"${UI.attrs({ go: 'number' })}>خذ رقم ${Ico('chevL')}</button>` : `<span>المحل هذا يشتغل بالمواعيد بس</span><button class="b-qt-go"${UI.attrs({ go: 'book' })}>احجز ${Ico('chevL')}</button>`}</div>
    </div>`;
  }
  const week = sh => {
    const [o, c] = sh.hours.split('–').map(x => x.trim());
    const names = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    return names.map((n, i) => ({ n, today: i === 0, fri: i === 6, off: i === 0 && sh.open === false,
      v: i === 6 ? `${o} – 12:30 م<br>2:00 م – ${c}` : `${o} – ${c}` }));
  };
  const hourRow = r => `<div class="b-hrow ${r.today ? 'today' : ''} ${r.fri ? 'fri' : ''}"><span>${r.n}${r.today ? ' ' + UI.pill('اليوم', 'soft') : ''}${r.fri ? ` <span class="b-fri">${Ico('mosque')}</span>` : ''}</span><span class="b-hv">${r.off ? '<b class="b-off">إجازة</b>' : fmt(r.v)}</span></div>`;
  function tabTeam(sh) {
    const team = sh.barbers.map(brb);
    return `<div class="b-sec"><h2>الحلاقين <small>(${N(team.length)})</small></h2></div>
      <div class="b-team">${team.map(b => `<button class="b-tcard"${UI.attrs({ go: 'barber', set: 'barber=' + b.id, label: b.name })}>
          <span class="b-tphoto">${Art.portrait(b.art)}<span class="b-tbadge ${b.queue === 0 ? 'free' : ''}"><span class="live-dot"></span>${b.status}</span></span>
          <b>${b.name}</b><small>${b.role}</small>
          <span class="b-tnext">${Ico('clock')}أقرب وقت ${N(b.nextFree)} م</span></button>`).join('')}</div>
      <button class="b-anycard"${UI.attrs({ go: 'book', set: 'barber=any' })}>
        <span class="b-any-ic">${Ico('users')}</span><span class="grow"><b>ما يهمكش مين؟</b><small>نحجزلك مع أول حلاق يفضى، أسرع وقت</small></span>${Ico('chevL')}</button>`;
  }
  const photoBy = (p, sh) => p.by < 0 ? null : sh.barbers[p.by] || sh.barbers[0];
  const photoArt = (p, sh) => p.k === 'interior' ? Art.interior(sh.interior) : p.k === 'storefront' ? Art.storefront(sh.name, 0) : Art[p.k](p.v);
  function tabPhotos(sh, s) {
    const f = s.b_pf;
    const list = PHOTOS.map((p, i) => ({ p, i })).filter(({ p }) => f === 'all' || photoBy(p, sh) === f);
    return `<div class="b-sec"><h2>الصور <small>(${N(list.length)})</small></h2><span class="b-sec-note">${Ico('camera')}من شغل المحل</span></div>
      <div class="b-chips" data-keep="pf">${UI.chip('الكل', { on: f === 'all', set: 'b_pf=all' })}${sh.barbers.map(id => UI.chip(brb(id).short, { on: f === id, set: 'b_pf=' + id })).join('')}</div>
      <div class="b-photos">${list.map(({ p, i }) => {
        const by = photoBy(p, sh);
        return `<button class="b-ph"${UI.attrs({ go: 'shop-photo', set: 'b_photo=' + i, label: p.cap })}>${photoArt(p, sh)}${by ? `<span class="b-ph-by">${brb(by).short}</span>` : ''}</button>`;
      }).join('')}</div>`;
  }
  function tabHours(sh, s) {
    const d = s.b_hday, data = BUSY[d], labels = ['10ص', '', '12م', '', '2م', '', '4م', '', '6م', '', '8م', ''];
    return `<div class="b-sec"><h2>ساعات العمل</h2></div>
      <div class="b-hours">${week(sh).map(hourRow).join('')}</div>
      <div class="b-prayer">${Ico('mosque')}<span><b>الجمعة: المحل يقفل وقت الصلاة</b><small>من ${N('12:30')} لين ${N('2:00')} م، المواعيد ترجع بعدها على طول</small></span></div>
      <div class="b-sec"><h2>الأوقات الهادية</h2></div>
      <div class="b-chart card">
        <div class="row between"><div class="b-seg">${UI.chip('اليوم', { on: d === 'today', set: 'b_hday=today' })}${UI.chip('الجمعة', { on: d === 'fri', set: 'b_hday=fri' })}</div>
          <span class="b-chart-tip">${d === 'today' ? `أهدى وقت: ${N('2:00')}–${N('4:00')} م` : `أهدى وقت: ${N('2:00')}–${N('3:00')} م`}</span></div>
        <div class="b-bars">${data.map((v, i) => `<div class="b-bar ${v < 0 ? 'closed' : v <= 2 ? 'quiet' : v >= 6 ? 'busy' : ''} ${d === 'today' && i === 4 ? 'now' : ''}"><i style="height:${v < 0 ? 100 : 12 + v * 12}%"></i>${d === 'today' && i === 4 ? '<em>توا</em>' : ''}</div>`).join('')}</div>
        <div class="b-bars-x">${labels.map(l => `<span>${l ? fmt(l.replace(/(\d+)/, '$1 ')) : ''}</span>`).join('')}</div>
        <div class="b-legend"><span><i class="quiet"></i>هادي</span><span><i></i>عادي</span><span><i class="busy"></i>زحمة</span>${d === 'fri' ? '<span><i class="closed"></i>صلاة</span>' : ''}</div>
      </div>
      <div class="b-eid card">
        <div class="b-eid-art">${Art.moon()}</div>
        <div class="grow"><b>العيد: أوقات خاصة ${UI.conceptTag()}</b><small>قبل العيد بيومين المحل يفتح لين ${N('2:00')} الفجر، والحجز يفتح قبلها بأسبوع. احجز بدري.</small>
          <button class="b-link2"${UI.attrs({ go: 'book', set: 'day=thu10' })}>احجز للخميس ${Ico('chevL')}</button></div>
      </div>`;
  }
  function shopPage(s, tab) {
    ensure(s);
    const sh = shopOf(s);
    const tabs = UI.tabs([{ label: 'الخدمات', go: 'shop' }, { label: 'الفريق', go: 'shop-team' }, { label: 'الصور', go: 'shop-photos' }, { label: 'الأوقات', go: 'shop-hours' }], tab);
    const body = [tabServices, tabTeam, tabPhotos, tabHours][tab](sh, s);
    const ctaHtml = (sh.remote ? `<button class="btn btn-ghost b-num-btn"${UI.attrs({ go: 'number' })}>${Ico('ticket')}<span>خذ رقم</span></button>` : '')
      + UI.btn('احجز موعدك', { go: 'book', icon: 'calendar' });
    return page(`${miniBar(sh, s)}${hero(sh, s)}
      <div class="b-sheet">
        ${headInfo(sh)}
        <div class="b-acts">${actions(sh).map(a => `<button class="b-act"${UI.attrs(a)}><span>${Ico(a.icon)}</span>${a.label}</button>`).join('')}</div>
      </div>
      <div class="b-tabs">${tabs}</div>
      <div class="pad b-tabbody">${body}</div>`, ctaHtml);
  }
  function shopMount(el) {
    const prev = App.current;
    if (SHOP_TABS.includes(prev)) el.scrollTop = shopY;
    const mini = el.querySelector('.b-mini'), heroEl = el.querySelector('.b-hero');
    const onScroll = () => { shopY = el.scrollTop; if (mini && heroEl) mini.classList.toggle('on', el.scrollTop > heroEl.offsetHeight - 70); };
    el.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const track = el.querySelector('[data-hero]');
    if (track) track.addEventListener('scroll', () => {
      const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
      el.querySelectorAll('.b-dots i').forEach((d, j) => d.classList.toggle('on', i === j));
    }, { passive: true });
    keepRows(el);
    return () => el.removeEventListener('scroll', onScroll);
  }
  /* fade between the shop's own tabs, slide when arriving from elsewhere (read before App.current changes) */
  const tabTransition = { get transition() { return SHOP_TABS.includes(App.current) ? 'fade' : undefined; } };
  const shopDef = (title, tab) => Object.assign(Object.create(tabTransition), { title, tab: null, light: true, parent: 'home', render: s => shopPage(s, tab), mount: shopMount });
  App.screen('shop', shopDef('SH1 · صفحة المحل — الخدمات', 0));
  App.screen('shop-team', shopDef('SH2 · صفحة المحل — الفريق', 1));
  App.screen('shop-photos', shopDef('SH3 · صفحة المحل — الصور', 2));
  App.screen('shop-hours', shopDef('SH4 · صفحة المحل — الأوقات والأوقات الهادية', 3));
  /* photo lightbox over the photos tab */
  function lightbox(s, list, idx, close, setKey, caption, bookSet) {
    const n = list.length, i = ((idx % n) + n) % n, p = list[i];
    return `<div class="b-lb">
      <button class="b-lb-bg"${UI.attrs({ go: close, label: 'إغلاق' })}></button>
      <div class="b-lb-top"><button class="icon-btn b-lb-x"${UI.attrs({ go: close, label: 'إغلاق' })}>${Ico('x')}</button><span class="b-lb-n">${N(i + 1)} / ${N(n)}</span></div>
      <div class="b-lb-img">${p.art}</div>
      <div class="b-lb-nav">
        <button class="icon-btn b-lb-arrow"${UI.attrs({ set: setKey + '=' + (i - 1 + n) % n, label: 'السابقة' })}>${Ico('chevR')}</button>
        <div class="b-lb-cap"><b>${caption(p)}</b>${p.by ? `<small>${brb(p.by).name}</small>` : ''}</div>
        <button class="icon-btn b-lb-arrow"${UI.attrs({ set: setKey + '=' + (i + 1) % n, label: 'التالية' })}>${Ico('chevL')}</button>
      </div>
      <div class="b-lb-thumbs">${list.map((q, j) => `<button class="${j === i ? 'on' : ''}"${UI.attrs({ set: setKey + '=' + j, label: 'صورة ' + (j + 1) })}>${q.art}</button>`).join('')}</div>
      ${p.by ? `<button class="btn btn-paper btn-block b-lb-book"${UI.attrs({ go: 'book', set: bookSet(p) })}>${Ico('scissors')}<span>تبي نفسها؟ احجز مع ${brb(p.by).short}</span></button>` : ''}
    </div>`;
  }
  App.screen('shop-photo', {
    title: 'SH3b · صورة مكبّرة', overlay: 'shop-photos', kind: 'plain',
    render: s => { const sh = shopOf(s); return lightbox(s, PHOTOS.map(p => ({ art: photoArt(p, sh), by: photoBy(p, sh), cap: p.cap })), s.b_photo, 'shop-photos', 'b_photo', p => p.cap, p => 'barber=' + p.by); },
  });
  App.screen('shop-call', {
    title: 'SH5 · اتصال بالمحل', overlay: 'shop',
    render: s => { const sh = shopOf(s); return `
      <div class="b-sh-head">${UI.art('interior', sh.interior, 'b-sh-thumb')}<div class="grow"><h2>اتصل بـ${sh.name}</h2><span class="muted">${sh.area} · ${UI.pill('مفتوح توا', 'mint')}</span></div></div>
      <div class="b-phone"><span class="num">${sh.phone}</span><button class="icon-btn"${UI.attrs({ toast: 'تم نسخ الرقم', label: 'نسخ الرقم' })}>${Ico('copy')}</button></div>
      <p class="b-tip">${Ico('info')}<span>الحلاق ما يقدرش يرد وهو يقص. الحجز من التطبيق أسرع ويوصلك تأكيد على طول.</span></p>
      <div class="stack gap-8 mt-16">
        ${UI.btn('اتصل توا', { kind: 'dark', icon: 'phone', toast: 'يتصل بـ ' + sh.phone })}
        <div class="row gap-8">${UI.btn('واتساب', { kind: 'soft', icon: 'whatsapp', toast: 'يفتح واتساب: ' + sh.name })}${UI.btn('احجز بدل', { kind: 'ghost', icon: 'calendar', go: 'book' })}</div>
        <button class="b-close"${UI.attrs({ go: 'shop' })}>سكّر</button>
      </div>`; },
  });
  App.screen('shop-share', {
    title: 'SH6 · شارك المحل', overlay: 'shop',
    render: s => { const sh = shopOf(s); return `
      <h2>شارك ${sh.name}</h2><p class="muted b-sh-sub">صاحبك يفتح الرابط ويحجز حتى لو ما عندهش التطبيق.</p>
      <div class="b-share-card">
        <div class="b-share-photo">${Art.interior(sh.interior)}<span class="b-share-q">${UI.queueChip(sh.queue)}</span></div>
        <div class="b-share-body"><b>${sh.name}</b><small>${sh.area} · أقرب وقت ${N(sh.nextFree)} م</small><span class="b-share-url" dir="ltr">dawrak.ly/${sh.id}</span></div>
        <div class="b-share-qr">${Art.qr(sh.id, 92)}</div>
      </div>
      <div class="b-share-row">
        <button${UI.attrs({ toast: 'يفتح واتساب مع الرابط' })}><span class="b-wa">${Ico('whatsapp')}</span>واتساب</button>
        <button${UI.attrs({ toast: 'تم نسخ الرابط' })}><span>${Ico('link')}</span>نسخ الرابط</button>
        <button${UI.attrs({ toast: 'يفتح الرسائل' })}><span>${Ico('sms')}</span>رسالة</button>
        <button${UI.attrs({ toast: 'تم حفظ كود QR في الصور' })}><span>${Ico('qr')}</span>حفظ QR</button>
      </div>
      ${sh.id === 'nader' ? `<a class="b-share-open" href="../../web/booking-link/booking/index.html#book">${Ico('link', 18)}<span>شوف الصفحة اللي يفتحها صاحبك</span></a>` : ''}
      <button class="b-close"${UI.attrs({ go: 'shop' })}>سكّر</button>`; },
  });
  /* closed today */
  App.screen('shop-closed', {
    title: 'E3 · المحل مقفل اليوم', tab: null, light: true, parent: 'edge-states',
    render: s => {
      const sh = D.shops[s.shop] && !D.shops[s.shop].open ? D.shops[s.shop] : D.shops.forsan;
      const near = D.shopList.filter(x => x.open && x.id !== sh.id).sort((a, b) => a.queue - b.queue).slice(0, 3);
      const b = brb(sh.barbers[0]);
      return page(`${hero(sh, s, { closed: true, back: 'edge-states' })}
        <div class="b-sheet">${headInfo(sh, true)}</div>
        <div class="pad">
          <div class="b-closed card">
            <div class="b-closed-ic">${Ico('door')}</div>
            <div class="grow"><b>مقفل اليوم، يفتح بكرة <span style="white-space:nowrap">${N('10:00')} ص</span></b><small>${sh.closedNote}. تقدر تحجز من توا لبكرة، و${b.short} فاضي من الصبح.</small></div>
          </div>
          <div class="b-sec"><h2>بكرة مع ${b.short}</h2><button class="link b-link"${UI.attrs({ go: 'book', set: `shop=${sh.id};day=sun6;barber=${b.id}` })}>كل الأوقات</button></div>
          <div class="b-slots-row">${['10:00', '10:30', '11:00', '12:00'].map(t => `<button class="b-slot"${UI.attrs({ go: 'book', set: `shop=${sh.id};day=sun6;barber=${b.id};slot=${t}` })}>${tm(t)}</button>`).join('')}</div>
          <div class="b-sec"><h2>مفتوحين توا قريب منك</h2><button class="link b-link"${UI.attrs({ go: 'explore' })}>الخريطة</button></div>
          ${near.map(x => `<button class="b-near"${UI.attrs({ go: 'shop', set: 'shop=' + x.id })}>
              ${UI.art('interior', x.interior, 'b-near-ph')}
              <span class="grow"><b>${x.name}</b><small>${x.area} · ${N(x.km)} كم · ${N(x.drive)} د بالسيارة</small>
                <span class="row gap-8 mt-8">${UI.queueChip(x.queue)}${UI.nextFree(x.nextFree)}</span></span>${Ico('chevL')}</button>`).join('')}
        </div>`, UI.btn('احجز لبكرة ' + N('10:00') + ' ص', { go: 'book', set: `shop=${sh.id};day=sun6;barber=${b.id};slot=10:00`, icon: 'calendar' }));
    },
    mount: el => { keepRows(el); },
  });
  const bphotos = id => (BPH[id] || [['fade', 2], ['fade', 0], ['beard', 0], ['fade', 1], ['fade', 3], ['beard', 1]]).map(([k, v]) => ({ art: Art[k](v), by: id, k }));
  App.screen('barber', {
    title: 'BP1 · صفحة الحلاق', tab: null, light: false, parent: 'shop-team',
    render: s => {
      const b = brb(s.barber) || brb('nader'), sh = D.shops[b.shop], fav = s.b_bfavs.includes(b.id);
      const sl = slotsFor(s.b_bday, b.id).filter(x => !x.taken).slice(0, 8);
      const days = D.days.slice(0, 5);
      const svcs = b.id === 'ahmed' ? ['kids', 'cut', 'combo'] : b.id === 'salem' ? ['beard', 'full', 'combo'] : ['cut', 'combo', 'beard'];
      return page(`<div class="b-bhero">
          <div class="b-bhero-art">${Art.portrait(b.art)}</div>
          <div class="b-hero-btns">
            <button class="icon-btn on-photo"${UI.attrs({ back: 'shop-team', label: 'رجوع' })}>${Ico('back')}</button><span class="grow"></span>
            <button class="icon-btn on-photo"${UI.attrs({ toast: 'تم نسخ رابط ' + b.short, label: 'مشاركة' })}>${Ico('share')}</button>
            <button class="icon-btn on-photo b-heart ${fav ? 'on' : ''}" data-act="b-bfav" data-id="${b.id}" aria-label="مفضلة">${Ico(fav ? 'heartFill' : 'heart')}</button>
          </div>
          <span class="b-live b-live-b"><span class="live-dot"></span><span>${b.status}</span><i></i><span>قدّامه ${N(b.queue)}</span><i></i><span>أقرب ${N(b.nextFree)} م</span></span>
        </div>
        <div class="b-sheet">
          <h1 class="b-name">${b.name}</h1><p class="b-tag">${b.role}</p>
          <button class="b-shopline"${UI.attrs({ go: 'shop', set: 'shop=' + sh.id })}>${UI.art('interior', sh.interior, 'b-shopline-ph')}<span class="grow"><b>${sh.name}</b><small>${sh.area} · ${N(sh.km)} كم</small></span>${Ico('chevL')}</button>
          <div class="b-stats"><div><b>${N(b.years)}</b><small>سنين خبرة</small></div><div><b>${N(b.id === 'ahmed' ? 25 : 35)}</b><small>دقيقة للقصّة</small></div><div><b>${N(b.nextFree)}</b><small>أقرب وقت</small></div></div>
          <div class="b-specs">${(SPEC[b.id] || []).map(x => `<span class="pill pill-soft">${x}</span>`).join('')}</div>
        </div>
        <div class="pad">
          <div class="b-sec"><h2>أوقاته الفاضية</h2><button class="link b-link"${UI.attrs({ go: 'book', set: 'barber=' + b.id + ';shop=' + sh.id })}>كل الأوقات</button></div>
          <div class="b-chips" data-keep="bday">${days.map(d => UI.chip(dayShort(d.key) + (d.key === 'sat5' || d.key === 'sun6' ? '' : ' ' + N(d.d)), { on: s.b_bday === d.key, set: 'b_bday=' + d.key })).join('')}</div>
          <div class="b-slotgrid">${sl.map(x => `<button class="b-slot"${UI.attrs({ go: 'book', set: `shop=${sh.id};barber=${b.id};day=${s.b_bday};slot=${x.t}` })}>${tm(x.t)}</button>`).join('')}</div>
          <div class="b-sec"><h2>شغله <small>(${N(6)})</small></h2></div>
          <div class="b-work">${bphotos(b.id).map((p, i) => `<button class="b-ph"${UI.attrs({ go: 'barber-photo', set: 'b_bphoto=' + i, label: 'صورة ' + (i + 1) })}>${p.art}</button>`).join('')}</div>
          <div class="b-sec"><h2>خدماته</h2></div>
          <div class="b-svclist">${svcs.map(D.svc).map(x => `<button class="b-svc"${UI.attrs({ go: 'book', set: `shop=${sh.id};barber=${b.id};service=${x.id}` })}>
              <span class="b-svc-ic">${Ico(x.icon)}</span><span class="grow"><b>${x.name}</b><small>${N(x.mins)} دقيقة</small></span><span class="b-svc-p">${N(x.price)} <small>د.ل</small></span><span class="b-svc-go">${Ico('chevL')}</span></button>`).join('')}</div>
        </div>`, UI.btn('احجز مع ' + b.short, { go: 'book', set: `shop=${sh.id};barber=${b.id}`, icon: 'calendar' }));
    },
    mount: el => { keepRows(el); },
  });
  App.screen('barber-photo', {
    title: 'BP1b · صورة من شغل الحلاق', overlay: 'barber', kind: 'plain',
    render: s => { const b = brb(s.barber) || brb('nader'); const caps = { fade: 'تدريج', beard: 'ذقن' }; return lightbox(s, bphotos(b.id), s.b_bphoto, 'barber', 'b_bphoto', p => caps[p.k] + ' · شغل ' + b.short, p => 'barber=' + p.by); },
  });
})();
