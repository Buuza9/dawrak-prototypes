/* دورك customer app · map/: explore map and the shop card on it.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N, byKm, waitMin, isFree } = UI.kit;
  const { WW, WH, POS, ME, LBL } = D.mapData;
  App.defaults({
    a_mapFree: false,
    a_travel: 'car',
  });
  const mapSvg = s => Art.map({ dark: !!s.dark }).replace(/<text[\s\S]*?<\/text>/g, '');
  function world(s, sel, route) {
    const pins = byKm().map(sh => {
      const [x, y] = POS[sh.id], on = sh.id === sel, dim = s.a_mapFree && !isFree(sh);
      const q = !sh.open ? 'مقفل' : sh.queue === 0 ? 'فاضي توا' : `قدّامك ${N(sh.queue)}`;
      return `<button class="a-pin ${on ? 'on' : ''} ${sh.open ? '' : 'closed'} ${dim ? 'dim' : ''}" data-id="${sh.id}" style="left:${x}px;top:${y}px" data-go="explore-shop" data-set="shop=${sh.id}" aria-label="${sh.name}">
        <span class="a-pin-h"><span class="a-pin-ph">${Art.interior(sh.interior)}</span></span><span class="a-pin-q ${sh.open && !sh.queue ? 'free' : ''}">${q}</span></button>`;
    }).join('');
    let r = '';
    if (route) {
      const [x2, y2] = POS[sel], [x1, y1] = ME, cx = (x1 + x2) / 2 + (y2 - y1) * .25, cy = (y1 + y2) / 2 - (x2 - x1) * .25;
      r = `<svg class="a-route ${s.a_travel}" width="${WW}" height="${WH}" viewBox="0 0 ${WW} ${WH}" aria-hidden="true"><path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2 - 4}" class="a-route-bg"/><path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2 - 4}" class="a-route-fg"/></svg>`;
    }
    return `<div class="a-map"><div class="a-world" style="width:${WW}px;height:${WH}px">
      <div class="a-world-map">${mapSvg(s)}</div>
      ${LBL.map(([t, x, y, r2]) => `<span class="a-mlbl" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r2}deg)">${t}</span>`).join('')}
      ${r}
      <span class="a-me" style="left:${ME[0]}px;top:${ME[1]}px"><i></i><b>${I('navFill', 16)}</b></span>
      ${pins}</div></div>`;
  }
  const mapTop = (s, extra = '') => `<div class="a-etop pad top-safe">
      <div class="a-srow">
        <button class="a-sbar" data-go="search" data-set="a_from=explore">${I('search', 24)}<span>ابحث عن محل أو حلاق</span></button>
        <button class="a-filter" data-go="search-results" data-set="a_q=;a_cat=" aria-label="الفلاتر">${I('sliders', 26)}</button>
      </div>${extra}</div>`;
  let pan = null; let mapCtl = null;
  function mountMap(el, sel) {
    const vp = el.querySelector('.a-map'), wd = el.querySelector('.a-world');
    let tx = 0, ty = 0;
    const W = () => vp.clientWidth, H = () => vp.clientHeight;
    const clamp = () => { tx = Math.min(0, Math.max(W() - WW, tx)); ty = Math.min(0, Math.max(H() - WH, ty)); };
    const apply = anim => { wd.style.transition = anim ? 'transform .6s cubic-bezier(.2,.8,.2,1)' : 'none'; wd.style.transform = `translate3d(${tx}px,${ty}px,0)`; pan = { tx, ty }; };
    const band = () => {
      const top = el.querySelector('.a-etop').getBoundingClientRect().bottom, bot = el.querySelector('.a-ecar, .a-xcard').getBoundingClientRect().top, v = vp.getBoundingClientRect().top;
      return (top + bot) / 2 - v;
    };
    const center = (p, anim) => { tx = W() / 2 - p[0]; ty = band() - (p[1] - 30); clamp(); apply(anim); };
    if (pan) { tx = pan.tx; ty = pan.ty; clamp(); apply(false); requestAnimationFrame(() => center(POS[sel], true)); }
    else center(POS[sel], false);
    let sx = 0, sy = 0, st = null, moved = false;
    const down = e => { st = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; };
    const move = e => {
      if (!st) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true; tx = st.tx + dx; ty = st.ty + dy; clamp(); apply(false);
    };
    const up = () => { st = null; };
    const guard = e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } };
    vp.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    vp.addEventListener('click', guard, true);
    mapCtl = { center, select(id) { el.querySelectorAll('.a-pin').forEach(p => p.classList.toggle('on', p.dataset.id === id)); center(POS[id], true); } };
    return () => { vp.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); mapCtl = null; };
  }
  App.act('a_locate', () => { if (mapCtl) mapCtl.center(ME, true); App.toast('رجعناك لموقعك: حي الأندلس', 'nav'); });
  const eCard = (sh, on) => {
    const fav = S.favs.includes(sh.id);
    return `<div class="a-ec ${on ? 'on' : ''} ${sh.open ? '' : 'closed'}" data-id="${sh.id}">
      <button class="a-ec-ph" data-go="${sh.open ? 'shop' : 'shop-closed'}" data-set="shop=${sh.id}" aria-label="${sh.name}">${Art.interior(sh.interior)}</button>
      <button class="a-heart ${fav ? 'on' : ''}" data-act="fav" data-shop="${sh.id}" aria-label="مفضلة">${I(fav ? 'heartFill' : 'heart', 20)}</button>
      <div class="a-ec-b">
        <div class="a-ec-top"><button class="a-ec-t" data-go="explore-shop" data-set="shop=${sh.id}"><b>${sh.name}</b><small>${I('pin', 16)}${sh.area}، طرابلس</small></button>
          <button class="a-nav" data-toast="يفتح الخرائط: ${sh.name}" aria-label="الاتجاهات">${I('navFill', 22)}</button></div>
        <div class="a-ec-live">${sh.open ? `${UI.queueChip(sh.queue)}<span class="a-ec-nf">${I('clock', 15)}أقرب وقت ${N(sh.nextFree)} م</span>` : `<span class="pill pill-alert">${I('door')}مقفل اليوم</span><span class="a-ec-nf">يفتح بكرة ${N('10:00')} ص</span>`}</div>
        <div class="a-ec-f"><span>${I('wallet', 17)}من ${N(sh.from)} د.ل</span><span>${I('walk', 17)}${N(sh.km)} كم · ${N(sh.walk)} د</span></div>
      </div></div>`;
  };
  App.screen('explore', {
    title: 'EX1 · استكشف: الخريطة', tab: 'explore', transition: 'fade',
    render: s => {
      const sel = POS[s.shop] ? s.shop : 'nader';
      return `<div class="a-explore">
        ${world(s, sel, false)}
        ${mapTop(s, `<div class="a-echips">${UI.chip('فاضي توا', { icon: 'checkCircle', on: s.a_mapFree, toggle: 'a_mapFree' })}${UI.chip('أقرب وقت', { icon: 'bolt', go: 'book-fast' })}${UI.chip('قائمة', { icon: 'list', go: 'search-results', set: 'a_q=;a_cat=' })}</div>`)}
        <button class="a-locate" data-act="a_locate" aria-label="موقعي">${I('target', 26)}</button>
        <div class="a-ecar">${byKm().map(sh => eCard(sh, sh.id === sel)).join('')}</div>
      </div>`;
    },
    mount: (el, s) => {
      const sel = POS[s.shop] ? s.shop : 'nader';
      const car = el.querySelector('.a-ecar');
      const card = car.querySelector(`[data-id="${sel}"]`);
      const align = c => { const cr = car.getBoundingClientRect(), r = c.getBoundingClientRect(); car.scrollLeft += r.right - (cr.right - 20); };
      if (card) align(card);
      const off = mountMap(el, sel);
      let t = null;
      const onScroll = () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const cr = car.getBoundingClientRect(); let best = null, bd = 1e9;
          car.querySelectorAll('.a-ec').forEach(c => { const d = Math.abs(c.getBoundingClientRect().right - (cr.right - 20)); if (d < bd) { bd = d; best = c; } });
          if (best && best.dataset.id !== S.shop) {
            S.shop = best.dataset.id;
            car.querySelectorAll('.a-ec').forEach(c => c.classList.toggle('on', c === best));
            mapCtl && mapCtl.select(S.shop);
          }
        }, 90);
      };
      car.addEventListener('scroll', onScroll, { passive: true });
      return () => { off(); clearTimeout(t); car.removeEventListener('scroll', onScroll); };
    },
  });
  App.screen('explore-shop', {
    title: 'EX2 · المحل على الخريطة', tab: 'explore', transition: 'fade', parent: 'explore',
    render: s => {
      const sh = D.shops[POS[s.shop] ? s.shop : 'nader'], fav = s.favs.includes(sh.id), car = s.a_travel !== 'walk';
      return `<div class="a-explore">
        ${world(s, sh.id, sh.open)}
        ${mapTop(s)}
        <button class="a-locate x" data-act="a_locate" aria-label="موقعي">${I('target', 26)}</button>
        <div class="a-xcard ${sh.open ? '' : 'closed'}">
          <button class="a-xc-ph" data-go="${sh.open ? 'shop' : 'shop-closed'}" data-set="shop=${sh.id}" aria-label="${sh.name}">${Art.interior(sh.interior)}<span class="a-xc-q">${sh.open ? UI.queueChip(sh.queue) : '<span class="pill pill-alert">مقفل اليوم</span>'}</span></button>
          <button class="a-xc-x" data-go="explore" aria-label="إغلاق">${I('x', 20)}</button>
          <button class="a-heart" data-act="fav" data-shop="${sh.id}" aria-label="مفضلة">${I(fav ? 'heartFill' : 'heart', 20)}</button>
          <div class="a-xc-b">
            <button class="a-xc-t" data-go="${sh.open ? 'shop' : 'shop-closed'}" data-set="shop=${sh.id}"><b>${sh.name}</b><small>${sh.area} · ${sh.tagline}</small>${I('chevL', 20)}</button>
            <div class="a-xc-stats">${sh.open
              ? `<span><small>قدّامك</small><b>${N(sh.queue)}</b></span><span><small>الانتظار</small><b>${sh.queue ? `≈ ${N(waitMin(sh.queue))}` : N(0)} <small>د</small></b></span><span><small>أقرب وقت</small><b>${N(sh.nextFree)} <small>م</small></b></span>`
              : `<span class="wide"><small>اليوم</small><b>إجازة السبت</b></span><span><small>يفتح</small><b>بكرة ${N('10:00')} <small>ص</small></b></span>`}</div>
            <div class="a-xc-travel">
              <button class="${car ? 'on' : ''}" data-set="a_travel=car">${I('car', 18)}${N(sh.drive)} د</button>
              <button class="${car ? '' : 'on'}" data-set="a_travel=walk">${I('walk', 18)}${N(sh.walk)} د</button>
              <span>${I('pin', 16)}${N(sh.km)} كم</span></div>
            <div class="a-xc-act">
              <button class="btn btn-paper btn-m" data-toast="يفتح الخرائط: ${sh.name}">${I('nav')}<span>الاتجاهات</span></button>
              ${sh.open ? `<button class="btn btn-primary btn-m" data-go="book" data-set="shop=${sh.id}">${I('calendar')}<span>احجز</span></button>`
                : `<button class="btn btn-primary btn-m" data-go="book" data-set="shop=${sh.id};day=sun6">${I('calendar')}<span>احجز لبكرة</span></button>`}
            </div>
          </div>
        </div>
      </div>`;
    },
    mount: (el, s) => mountMap(el, POS[s.shop] ? s.shop : 'nader'),
  });
})();
