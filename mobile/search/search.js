/* دورك customer app · search/: search, results, no results.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N, esc, B, waitHtml, isFree, inert } = UI.kit;
  const { CATS, AREAS } = D.common;
  const { TERMS, SORTS } = D.searchData;
  App.defaults({
    a_sort: 'soon',
    a_recent: ['تدريج منخفض', 'استوديو نادر', 'ذقن قرجي'],
  });
  function matchShops(q) {
    if (!q) return D.shopList.slice();
    const hit = D.shopList.filter(x => q.includes(x.name) || x.name.includes(q) || q.includes(x.area) || x.area.includes(q) || x.barbers.some(b => q.includes(B[b].short)));
    if (hit.length) return hit;
    if (TERMS.some(t => q.includes(t))) return D.shopList.slice();
    return null;
  }
  App.act('a_search', f => {
    const q = f.querySelector('input').value.trim();
    S.a_q = q; S.a_cat = '';
    if (q) S.a_recent = [q, ...S.a_recent.filter(x => x !== q)].slice(0, 4);
    if (!matchShops(q)) { App.go('search-empty'); return false; }
  });
  App.act('a_delRecent', el => {
    const q = el.dataset.q; S.a_recent = S.a_recent.filter(x => x !== q);
    const sec = el.closest('.a-sp-sec'); el.closest('.a-rec').remove();
    if (!S.a_recent.length) sec.remove();
  });
  App.act('a_clearRecent', el => { S.a_recent = []; el.closest('.a-sp-sec').remove(); App.toast('مسحنا سجل البحث', 'trash'); });
  const backdrop = s => s.a_from === 'explore'
    ? `<div class="a-sback-map">${Art.map({ dark: s.dark })}</div>`
    : `<div class="a-home">${inert(App.part('home')(['a', 'b', 'c', 'dark'].includes(s.a_from) ? s.a_from : 'a', s))}</div>`;
  App.screen('search', {
    title: 'SR1 · البحث — الحقل مفتوح', parent: 'home', transition: 'fade',
    get tab() { return S.a_from === 'explore' ? 'explore' : 'home'; },
    get dark() { return S.a_from === 'dark'; },
    render: s => `<div class="a-sback" data-inert aria-hidden="true">${backdrop(s)}</div>
      <div class="a-sscrim" data-back="home" aria-label="إغلاق"></div>
      <div class="a-spanel" role="dialog" aria-label="البحث">
        <div class="a-sp-head"><h1>ابحث عن محل أو خدمة</h1><button class="a-sp-x" data-back="home" aria-label="إغلاق">${I('x', 24)}</button></div>
        <form class="a-sfield" data-act="a_search" data-go="search-results" role="search">${I('search', 24)}<input type="search" name="q" value="${esc(s.a_q)}" placeholder="ابحث عن محل أو خدمة" enterkeyhint="search" autocomplete="off" aria-label="ابحث"><button type="button" class="a-sf-f" data-go="search-results" data-set="a_q=;a_cat=" aria-label="الفلاتر">${I('sliders', 24)}</button></form>
        <div class="a-sp-scroll">
          <h2 class="a-sp-lbl">صالونات مقترحة</h2>
          ${['nader', 'madina', 'nokhba'].map(id => { const sh = D.shops[id]; return `<button class="a-sug" data-go="shop" data-set="shop=${id}"><span class="a-sug-ph">${id === 'nokhba' ? Art.interior(sh.interior) : Art.portrait(sh.barbers[0])}</span><span class="a-sug-t"><b>${sh.name}</b><small>${sh.area} · ${sh.queue ? `قدّامك ${N(sh.queue)}` : 'فاضي توا'} · أقرب ${N(sh.nextFree)}</small></span>${I('chevL', 20)}</button>`; }).join('')}
          ${s.a_recent.length ? `<div class="a-sp-sec"><div class="a-sp-h"><h2 class="a-sp-lbl">بحثت قبل</h2><button class="a-link" data-act="a_clearRecent">مسح الكل</button></div>
            <div class="a-recs">${s.a_recent.map(q => `<span class="a-rec"><button class="a-rec-q" data-go="search-results" data-set="a_q=${esc(q)};a_cat=">${I('clock', 16)}${esc(q)}</button><button class="a-rec-x" data-act="a_delRecent" data-q="${esc(q)}" aria-label="شيل ${esc(q)}">${I('x', 14)}</button></span>`).join('')}</div></div>` : ''}
          <h2 class="a-sp-lbl">الأكثر طلب</h2>
          <div class="a-chips">${[['قص شعر', 'scissors', 'cut'], ['تدريج', 'sparkle', ''], ['ذقن', 'beard', 'beard'], ['أطفال', 'kid', 'kids']].map(([l, ic, c]) => UI.chip(l, { icon: ic, go: 'search-results', set: c ? `a_cat=${c};a_q=` : `a_q=${l};a_cat=` })).join('')}</div>
          <h2 class="a-sp-lbl">مناطق قريبة</h2>
          <div class="a-chips">${AREAS.slice(0, 5).map(([a, id]) => UI.chip(`${a} <span class="a-km">${N(D.shops[id].km)} كم</span>`, { icon: 'pin', go: 'search-results', set: `a_q=${a};a_cat=` })).join('')}</div>
        </div>
      </div>`,
    mount: el => { const i = el.querySelector('.a-sfield input'); if (i && matchMedia('(min-width: 601px)').matches) i.focus({ preventScroll: true }); },
  });
  const minsOf = t => { const [h, m] = t.split(':').map(Number); return (h % 12) * 60 + m; };
  function resultList(s) {
    const q = (s.a_q || '').trim(), cat = s.a_cat && s.a_cat !== 'all' ? s.a_cat : '';
    let list = matchShops(q) || [];
    if (cat === 'kids') list = list.filter(x => ['nader', 'nokhba'].includes(x.id));
    if (s.a_free) list = list.filter(isFree);
    const key = { soon: x => minsOf(x.nextFree) + x.km / 100, near: x => x.km, price: x => x.from * 10 + x.km }[s.a_sort] || (x => x.km);
    return list.sort((a, b) => (a.open === b.open ? key(a) - key(b) : a.open ? -1 : 1));
  }
  const rCard = (sh, first) => {
    const closed = !sh.open;
    return `<div class="a-rcw"><div class="a-rc ${closed ? 'closed' : ''} ${first ? 'first' : ''}">
      <button class="a-rc-main" data-go="${closed ? 'shop-closed' : 'shop'}" data-set="shop=${sh.id}">
        <span class="a-rc-ph">${Art.interior(sh.interior)}</span>
        <span class="a-rc-info"><b>${sh.name}</b><small>${sh.area} · ${N(sh.km)} كم · ${I('walk', 13)}${N(sh.walk)} د</small>
          <span class="a-rc-live">${closed ? '<span class="pill pill-alert">مقفل اليوم</span>' : `${UI.queueChip(sh.queue)}<span class="a-rc-w">${sh.queue ? waitHtml(sh.queue) : ''}</span>`}</span>
          <span class="a-rc-tags">من ${N(sh.from)} د.ل${sh.remote ? ` · ${I('ticket', 13)}خذ رقم` : ''}</span></span>
      </button>
      <button class="a-rc-stub" data-go="${closed ? 'shop-closed' : 'book'}" data-set="shop=${sh.id}${closed ? '' : `;slot=${sh.nextFree};day=sat5`}" aria-label="${closed ? 'المحل مقفل' : 'احجز ' + sh.nextFree}">
        <small>${closed ? 'يفتح بكرة' : 'أقرب وقت'}</small>${N(closed ? '10:00' : sh.nextFree, 'a-rc-t')}<small>${closed ? 'ص' : 'م'}</small><span class="a-rc-go">${closed ? 'شوف' : 'احجز'}${I('chevL', 14)}</span></button>
      <i class="a-rc-perf"></i></div></div>`;
  };
  const resTop = (s, label) => `<header class="a-rtop pad top-safe">
      <button class="icon-btn" data-back="home" aria-label="رجوع">${I('back')}</button>
      <div class="a-rq"><button class="a-rq-b" data-go="search">${I('search', 20)}<span>${label}</span></button>${s.a_q || (s.a_cat && s.a_cat !== 'all') ? `<button class="a-rq-x" data-set="a_q=;a_cat=" aria-label="امسح">${I('xCircle', 18)}</button>` : ''}</div>
      <button class="icon-btn a-rmap" data-go="explore" aria-label="الخريطة">${I('map')}</button></header>`;
  App.screen('search-results', {
    title: 'SR2 · نتائج البحث (تدريج)', tab: 'home', parent: 'search',
    render: s => {
      const cat = CATS.find(c => c.id === s.a_cat && c.id !== 'all');
      const label = s.a_q ? `«${esc(s.a_q)}»` : cat ? cat.label : 'كل المحلات';
      const list = resultList(s);
      return `${resTop(s, label)}
      <div class="pad tab-safe">
        <div class="a-fchips hscroll">${Object.entries(SORTS).map(([k, l], i) => (i === 1 ? UI.chip('فاضي توا', { icon: 'checkCircle', on: s.a_free, toggle: 'a_free' }) : '') + UI.chip(l, { icon: { soon: 'clock', near: 'nav', price: 'wallet' }[k], on: s.a_sort === k, set: `a_sort=${k}` })).join('')}</div>
        <div class="a-ccats hscroll">${CATS.map(c => `<button class="a-ccat ${(s.a_cat || 'all') === c.id ? 'on' : ''}" data-set="a_cat=${c.id}">${I(c.icon, 16)}${c.label}</button>`).join('')}</div>
        <div class="a-rcount"><span>${list.length ? `${N(list.length)} ${list.length > 2 ? 'محلات' : list.length === 2 ? 'محلين' : 'محل'} · مرتبة حسب ${SORTS[s.a_sort]}` : 'ما فيش نتايج بالفلتر هذا'}</span>
          <div class="a-seg"><button class="on" data-toast="إنت في عرض القائمة">${I('list', 16)}قائمة</button><button data-go="explore">${I('map', 16)}خريطة</button></div></div>
        ${list.length ? list.map((sh, i) => rCard(sh, i === 0 && sh.open)).join('') : `<div class="a-noflt">${I('filter', 28)}<b>الفلتر ضيّق شوية</b><small>ما فيش محل فاضي توا بالشروط هذي</small>${UI.btn('شيل «فاضي توا»', { kind: 'ghost', set: 'a_free=false', block: false, size: 'm' })}</div>`}
        <p class="a-rfoot">${I('info', 14)}الأوقات والطابور يتحدّثوا كل دقيقة</p>
      </div>`;
    },
  });
  const emptyArt = () => `<svg viewBox="0 0 220 170" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="110" cy="156" rx="78" ry="8" fill="#13453b" opacity=".08"/>
      <g transform="rotate(-8 100 90)"><path d="M30 50h120a8 8 0 0 1 8 8v16a10 10 0 0 0 0 20v16a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V94a10 10 0 0 0 0-20V58a8 8 0 0 1 8-8z" fill="#fbf7ee" stroke="#ddd2b8" stroke-width="2"/>
        <path d="M118 56v8M118 72v8M118 88v8M118 104v8" stroke="#ddd2b8" stroke-width="3" stroke-linecap="round"/>
        <rect x="38" y="66" width="56" height="8" rx="4" fill="#e8dfc7"/><rect x="38" y="82" width="40" height="8" rx="4" fill="#e8dfc7"/><rect x="38" y="98" width="48" height="8" rx="4" fill="#e8dfc7"/>
        <rect x="128" y="72" width="20" height="24" rx="5" fill="#f1dfb4"/></g>
      <circle cx="150" cy="96" r="34" fill="#f0e7d1" fill-opacity=".55" stroke="#13453b" stroke-width="9"/>
      <path d="m174 121 24 24" stroke="#13453b" stroke-width="12" stroke-linecap="round"/>
      <text x="150" y="110" text-anchor="middle" font-family="Alexandria, sans-serif" font-weight="900" font-size="40" fill="#e6b13a">؟</text>
      <path d="M40 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e6b13a"/><circle cx="192" cy="40" r="4" fill="#e6b13a"/><circle cx="24" cy="128" r="3" fill="#13453b" opacity=".3"/></svg>`;
  App.screen('search-empty', {
    title: 'SR3 · البحث ما لقاش شي', tab: 'home', parent: 'search',
    render: s => {
      const q = s.a_q || 'حلاق يفتح 3 الفجر';
      return `${resTop({ a_q: q }, `«${esc(q)}»`)}
      <div class="pad tab-safe">
        <div class="a-empty">
          <div class="a-em-art">${emptyArt()}</div>
          <h2>ما لقيناش «${esc(q)}»</h2>
          <p>جرّب كلمة ثانية، ولا شوف المحلات القريبة منك. فيه محلين فاضيين توا حواليك.</p>
          <div class="a-em-try"><span>جرّب:</span>${['تدريج', 'قص شعر', 'ذقن', 'استوديو نادر'].map(t => UI.chip(t, { go: 'search-results', set: `a_q=${t};a_cat=` })).join('')}</div>
          ${UI.btn('شوف المحلات القريبة', { go: 'explore', icon: 'pin' })}
          ${UI.btn('ابحث من جديد', { go: 'search', kind: 'ghost', icon: 'search', cls: 'mt-12' })}
        </div>
        ${UI.secHead('قريب منك', { go: 'search-results', set: 'a_free=false;a_q=;a_cat=;a_sort=near' })}
        ${['nader', 'nokhba'].map(id => rCard(D.shops[id], false)).join('')}
      </div>`;
    },
  });
})();
