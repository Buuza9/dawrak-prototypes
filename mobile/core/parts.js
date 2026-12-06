/* دورك customer app · core/parts.js: pieces of screens that several feature pages draw (the home screen picture).
   Loaded by every feature page; registers the pieces with App.part(name, fn). */
(function () {
  const S = App.state;
  const { I, N, B, FIRST, byKm, waitHtml } = UI.kit;
  const { CATS } = D.common;
  App.defaults({
    a_eid: false,
  });
  /* ============================ home ============================ */
  const tk = o => `<div class="a-tkw"><div class="a-tk ${o.cls || ''}" role="button" tabindex="0" data-go="${o.go}"${o.set ? ` data-set="${o.set}"` : ''} aria-label="${o.label}">
      ${o.bg || ''}<div class="a-tk-main">${o.main}</div><div class="a-tk-stub">${o.stub}</div><i class="a-tk-perf"></i></div></div>`;
  const heroToday = () => tk({ cls: 'dark', go: 'live', label: 'موعدك اليوم 4:30 مع نادر',
    main: `<div class="a-tk-row"><span class="pill pill-yellow">${I('ticket')}موعدك اليوم</span></div>
      <div class="a-tk-time">${N('4:30')}<small>م</small></div>
      <div class="a-tk-who">${UI.avatar('nader', 28)}<span>مع <b>نادر</b> · استوديو نادر</span></div>
      <div class="a-tk-q"><span class="live-dot"></span>قدّامك ${N(2)} · ${waitHtml(2)}</div>`,
    stub: `<span class="a-tk-l">اطلع</span>${N('4:10', 'a-tk-big')}<span class="a-tk-l">${I('car', 14)}${N(5)} د</span><span class="a-tk-btn y">شوف دوري</span>` });
  const heroRebook = primary => tk({ cls: 'paper', go: 'rebook', label: 'حان وقت حلاقتك',
    main: `<div class="a-tk-row"><span class="pill pill-soft">${I('sparkle')}حان وقت حلاقتك؟</span></div>
      <h3 class="a-tk-h">آخر قصّة قبل ${N(4)} أسابيع</h3>
      <div class="a-tk-who">${UI.avatar('nader', 28)}<span>مع <b>نادر</b> · شعر + ذقن</span></div>
      <div class="a-tk-note">${I('scissors', 14)}جوانب ${N(1)}، فوق ${N(3)} سم</div>`,
    stub: `<span class="a-tk-ph">${Art.fade(0)}</span><span class="a-tk-l">بكرة</span>${N('5:00', 'a-tk-big')}<span class="a-tk-btn ${primary ? 'y' : 's'}">احجز نفسها</span>` });
  const heroNumber = () => tk({ cls: 'soft', go: 'number', set: 'shop=nader', label: 'خذ رقم في استوديو نادر',
    main: `<div class="a-tk-row"><span class="pill pill-teal">${I('ticket')}خذ رقم عن بعد</span></div>
      <h3 class="a-tk-h">استوديو نادر: الطابور ${N(3)}</h3>
      <div class="a-tk-line">${[0, 1, 2].map(() => `<i>${I('user', 14)}</i>`).join('')}<i class="you">إنت</i></div>
      <div class="a-tk-note">${I('clock', 14)}≈ ${N(25)} د · وصّل قبل دورك بـ ${N(10)} د</div>`,
    stub: `<span class="a-tk-l">رقمك الجاي</span>${N('A-14', 'a-tk-big')}<span class="a-tk-btn d">خذ رقم</span>` });
  const heroFast = () => tk({ cls: 'paper', go: 'book-fast', label: 'أقرب وقت فاضي',
    main: `<div class="a-tk-row"><span class="pill pill-soft">${I('bolt')}أقرب وقت فاضي</span></div>
      <h3 class="a-tk-h">${N('3:00')} م عند أحمد</h3>
      <div class="a-tk-who">${UI.avatar('ahmed', 28)}<span>استوديو نادر · ${N('1.5')} كم</span></div>
      <div class="a-tk-q"><span class="live-dot"></span>فاضي توا</div>`,
    stub: `<span class="a-tk-l">بعد</span>${N('20', 'a-tk-big')}<span class="a-tk-l">دقيقة</span><span class="a-tk-btn s">احجزه</span>` });
  const heroEid = s => tk({ cls: 'dark eid', go: 'book-fast', label: 'زحمة العيد',
    bg: `<span class="a-tk-moon" aria-hidden="true">${Art.moon()}</span>`,
    main: `<div class="a-tk-row">${UI.conceptTag()}<span class="pill pill-yellow">وضع العيد</span></div>
      <h3 class="a-tk-h">زحمة العيد: احجز من توا</h3>
      <div class="a-tk-note">المحلات تتعبّى قبل العيد بـ ${N(3)} أيام</div>
      <div class="a-tk-tg">${UI.toggle('a_eid', s.a_eid, 'نبّهني')}<span>${s.a_eid ? 'بنبّهك أول ما تنفتح المواعيد' : 'نبّهني أول ما تنفتح المواعيد'}</span></div>`,
    stub: `<span class="a-tk-l">باقي</span>${N('3', 'a-tk-big')}<span class="a-tk-l">أيام</span><span class="a-tk-btn y">احجز من توا</span>` });
  const sCard = sh => {
    const fav = S.favs.includes(sh.id);
    return `<div class="a-sc"><div class="a-sc-in">
      <button class="a-sc-ph" data-go="shop" data-set="shop=${sh.id}" aria-label="${sh.name}">${Art.interior(sh.interior)}<span class="a-sc-q">${UI.queueChip(sh.queue)}</span></button>
      <button class="a-heart ${fav ? 'on' : ''}" data-act="fav" data-shop="${sh.id}" aria-label="مفضلة">${I(fav ? 'heartFill' : 'heart', 18)}</button>
      <button class="a-sc-b" data-go="shop" data-set="shop=${sh.id}">
        <h3>${sh.name}</h3><span class="a-sc-sub">${sh.area}</span>
        <span class="a-sc-meta"><span class="a-sc-nf">${I('clock', 14)}أقرب ${N(sh.nextFree)}</span><span class="a-sc-sep"></span><span>${N(sh.km)} كم</span></span>
      </button></div></div>`;
  };
  const STORY = ['ahmed', 'salem', 'nader', 'taha', 'omar'];
  const stories = () => `<div class="hscroll a-stories">${STORY.map(id => {
      const b = B[id], free = b.queue === 0;
      return `<button class="a-story ${free ? 'live' : ''}" data-go="barber" data-set="barber=${id};shop=${b.shop}"><span class="a-ring">${UI.avatar(b.art, 60)}</span>${free ? '<span class="a-story-tag">فاضي</span>' : ''}<b>${b.short}</b><small>${free ? 'فاضي توا' : `${D.shops[b.shop].name.split(' ').pop()}`}</small></button>`;
    }).join('')}<button class="a-story add" data-go="explore"><span class="a-ring">${I('plus', 26)}</span><b>اكتشف</b><small>حلاقين جداد</small></button></div>`;
  const FN = [['ahmed', 0, 'فاضي توا'], ['salem', 10, ''], ['taha', 15, '']];
  const freeRow = () => `<div class="hscroll a-fnrow">${FN.map(([id, m]) => {
      const b = B[id], sh = D.shops[b.shop];
      return `<button class="a-fn" data-go="shop" data-set="shop=${sh.id};barber=${id}">${UI.avatar(b.art, 50)}<span class="a-fn-t"><b>${b.name}</b><small>${sh.name} · ${N(sh.km)} كم</small><span class="a-fn-s ${m ? '' : 'free'}"><span class="live-dot"></span>${m ? `فاضي بعد ${N(m)} د` : 'فاضي توا'}</span></span>${I('chevL', 20)}</button>`;
    }).join('')}</div>`;
  function homeHtml(v, s) {
    const dark = v === 'dark';
    const greet = { dark: 'مساء الخير', c: 'جمعة مباركة' }[v] || 'صباح الخير';
    const base = { a: 'home', refresh: 'home', b: 'home-b', c: 'home-c', dark: 'home-dark' }[v];
    const from = v === 'refresh' ? 'a' : v;
    const cards = v === 'b' ? [heroRebook(true), heroNumber(), heroFast()]
      : v === 'c' ? [heroEid(s), heroNumber(), heroRebook(false)]
      : [heroToday(), heroRebook(false), heroNumber()];
    const heroTitle = v === 'b' ? 'لك اليوم' : v === 'c' ? 'مواسم ومواعيد' : 'دورك اليوم';
    const unread = D.notifications.some(n => n.unread) && !s.readAll;
    return `
    ${v === 'refresh' ? `<div class="a-tear top-safe" aria-live="polite">
        <div class="a-tear-tk"><span class="a-tear-a">${I('ticket', 16)}قدّامك ${N(2)} · ${waitHtml(2)}</span><span class="a-tear-b">${N('4:30')}</span></div>
        <div class="a-tear-txt">${I('checkCircle', 16)}تحدّث توا · ${N('2:41')} م</div></div>` : ''}
    <section class="a-hh ${v === 'refresh' ? 'after-tear' : ''}">
      <div class="a-hh-photo" aria-hidden="true">${Art.interior(dark ? 2 : v === 'c' ? 3 : 0)}</div>
      <div class="a-hh-in pad ${v === 'refresh' ? '' : 'top-safe'}">
        <div class="a-hh-top">
          <button class="a-loc" data-go="${base}-area">
            <span class="a-loc-l">${greet} يا ${FIRST()}${dark ? ` ${I('moon', 14)}` : ''}</span>
            <span class="a-loc-v">${I('pinFill', 22)}<span>طرابلس، ${s.a_area}</span>${I('chevD', 18)}</span>
          </button>
          <button class="a-bell" data-go="alerts" aria-label="الإشعارات">${I('bellFill', 24)}${unread ? '<i></i>' : ''}</button>
        </div>
        <div class="a-srow">
          <button class="a-sbar" data-go="search" data-set="a_from=${from}">${I('search', 24)}<span>ابحث عن محل أو خدمة</span></button>
          <button class="a-filter" data-go="search-results" data-set="a_cat=;a_q=" aria-label="الفلاتر">${I('sliders', 26)}</button>
        </div>
        <div class="a-cats">${CATS.map((c, i) => `<button class="a-cat ${i === 0 ? 'on' : ''}" data-go="search-results" data-set="a_cat=${c.id};a_q=">${I(c.icon, 28)}<span>${c.label}</span></button>`).join('')}</div>
      </div>
    </section>
    <div class="pad">
      ${v === 'c' ? `<button class="a-fri" data-go="shop-hours" data-set="shop=nader"><span class="a-fri-art">${Art.mosque()}</span><span class="a-fri-t"><b>صلاة الجمعة: أغلب المحلات تقفل ${N('12:30')}–${N('2:00')}</b><small>المواعيد ترجع بعد الصلاة. شوف أوقات كل محل</small></span>${I('chevL', 18)}</button>
        <button class="a-quiet" data-go="search-results" data-set="a_free=true;a_cat=;a_q="><span class="a-quiet-l"><span class="chip soft a-quiet-chip">${I('coffee')}هادي توا</span><small>الزحمة خفيفة لين ${N('4:00')} م</small></span><span class="a-bars" aria-hidden="true">${[2, 1, 1, 2, 4, 6, 7, 5].map((h, i) => `<i style="height:${h * 4 + 4}px" class="${i < 3 ? 'q' : ''}${i === 1 ? ' now' : ''}"></i>`).join('')}</span></button>` : ''}
      ${UI.secHead(heroTitle, { go: 'bookings' })}
      <div class="a-hero">${cards.join('')}</div>
      <div class="a-dots" aria-hidden="true">${cards.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
      ${v === 'c' ? `<button class="a-season" data-toast="فكرة: كل محل يحط أوقات رمضان، ونوريك الهادي فيها"><span class="a-season-art">${Art.moon('#13453b')}</span><span class="a-season-t">${UI.conceptTag()}<b>ساعات رمضان</b><small>بعد التراويح لين ${N('1:00')} ص. نوريك أوقات كل محل في رمضان</small></span></button>` : ''}
      ${UI.secHead('قريب منك', { go: 'explore', link: 'الخريطة' })}
      <div class="a-grid">${byKm().filter(x => x.open).slice(0, 4).map(sCard).join('')}</div>
      <div class="a-quick">${UI.chip('أقرب وقت فاضي', { icon: 'bolt', go: 'book-fast', cls: 'soft' })}${UI.chip('فاضي توا', { icon: 'checkCircle', go: 'search-results', set: 'a_free=true;a_cat=;a_q=' })}${UI.chip('قريب مني', { icon: 'nav', go: 'explore' })}</div>
      ${UI.secHead('حلاقينك', { go: 'favourites', link: 'المفضلين' })}
      ${stories()}
      ${UI.secHead('فاضي توا', { go: 'search-results', set: 'a_free=true;a_cat=;a_q=' })}
      ${freeRow()}
    </div>
    <div class="tab-safe"></div>`;
  }

  App.part('home', homeHtml);   /* home, the welcome phone and the search backdrop all draw it through core */
})();

(function () {
  const S = App.state;
  const { I, N, sh, br, T, findBk } = UI.kit;
  /* ---------- custom actions ---------- */
  App.act('c_doCancel', () => { if (!S.c_gone.includes(S.c_bk)) S.c_gone.push(S.c_bk); });
  /* ---------- cancel ---------- */
  App.part('cancel', () => ({
    title: 'CN1 · إلغاء الموعد مع السياسة (ورقة)', get overlay() { const want = S.c_from === 'bookings' ? 'bookings' : 'live'; return App.screens[want] ? want : App.screens.live ? 'live' : 'bookings'; },
    render: s => {
      const b = findBk(s.c_bk), s0 = sh(b.shop), ba = br(b.barber), today = b.day === 'اليوم';
      return `<div class="c-scr c-sheet">
      <h2>تلغي موعدك؟</h2>
      <div class="ticket c-tk c-cur" style="--cut:50%"><div class="row gap-12">${UI.avatar(ba.art, 40)}<span class="grow"><b>${s0.name} · ${ba.short}</b><span>${b.date} · ${N(b.id)}</span></span>${T(b.time, b.ampm, 'c-cur-t')}</div></div>
      <div class="c-policy">
        <div class="c-pol-h">${I('info', 18)}<b>سياسة الإلغاء</b></div>
        <ul>
          <li>الإلغاء مجاني لين <b>ساعتين قبل الموعد</b>.</li>
          <li>الغياب بدون إلغاء ينحسب عليك. بعد ${N(3)} غيابات ما تقدرش تحجز من رابط المحل (تقدر تجي حضوري، أو المحل يحجزلك).</li>
        </ul>
        ${today ? `<div class="c-pol-late">${I('clock', 16)}<span>موعدك بعد أقل من ساعتين، فيعتبر <b>إلغاء متأخر</b> (مش غياب). ${UI.conceptTag()}</span></div>` : ''}
        <div class="c-strikes"><span>غياباتك</span><span class="c-sk"><i></i><i></i><i></i></span><b class="num">0/3</b></div>
      </div>
      <div class="c-label">ليش؟ (يساعد المحل)</div>
      <div class="c-wrap">${['ظروف', 'لقيت وقت أحسن', 'بعيد عليّ', 'تعبان', 'سبب ثاني'].map(r => UI.chip(r === 'ظروف' ? 'تغيّرت الظروف' : r, { on: s.c_reason === r, set: `c_reason=${r}` })).join('')}</div>
      <button class="c-textlink"${UI.attrs({ go: 'reschedule' })}>${I('calendar', 18)}تبي تغيّر الوقت بدل ما تلغي؟</button>
      <div class="c-sh-btns">${UI.btn('إلغاء الموعد', { kind: 'danger-solid', go: 'cancelled', act: 'c_doCancel' })}${UI.btn('خلّيه', { kind: 'ghost', back: true })}</div>
    </div>`;
    },
  }));
})();
