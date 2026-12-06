/* دورك customer app · home/: home (states A/B/C/dark), pull to refresh, area picker.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N } = UI.kit;
  const { AREAS } = D.common;
  function homePage(v, s) {
    return `${v === 'a' ? `<div class="a-ptr" aria-hidden="true"><span class="a-ptr-tk"><span class="a-ptr-a">${I('refresh', 16)}<span class="a-ptr-t">اسحب للتحديث</span></span><span class="a-ptr-b"></span></span></div>` : ''}
      <div class="a-home ${v === 'dark' ? 'is-dark' : ''}">${App.part('home')(v, s)}</div>`;
  }
  /* carousel dots + pull-to-refresh (home only) */
  function mountHome(el, pull) {
    const car = el.querySelector('.a-hero');
    const dots = el.querySelectorAll('.a-dots i');
    const onScroll = () => {
      const cr = car.getBoundingClientRect(); let best = 0, bd = 1e9;
      [...car.children].forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.right - cr.right); if (d < bd) { bd = d; best = i; } });
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
    };
    car && car.addEventListener('scroll', onScroll, { passive: true });
    if (!pull) return () => car && car.removeEventListener('scroll', onScroll);
    const ptr = el.querySelector('.a-ptr'); const txt = el.querySelector('.a-ptr-t');
    let y0 = null, dy = 0, pulled = false;
    const start = y => { if (el.scrollTop <= 0) { y0 = y; dy = 0; } };
    const move = y => {
      if (y0 == null) return;
      dy = Math.max(0, y - y0);
      if (dy > 6) pulled = true;
      const p = Math.min(1, dy / 90);
      ptr.style.transition = 'none';
      ptr.style.opacity = p > .05 ? 1 : 0;
      ptr.style.transform = `translate(-50%, ${Math.min(dy * .6, 70) - 20}px)`;
      ptr.classList.toggle('ready', p >= 1);
      txt.textContent = p >= 1 ? 'سيبها، نحدّثوا' : 'اسحب للتحديث';
    };
    const end = () => {
      if (y0 == null) return;
      const go = dy >= 90; y0 = null;
      ptr.style.transition = ''; ptr.style.opacity = 0; ptr.style.transform = '';
      if (go) App.go('home-refresh');
      setTimeout(() => { pulled = false; }, 50);
    };
    const ts = e => start(e.touches[0].clientY), tm = e => move(e.touches[0].clientY);
    const pd = e => { if (e.pointerType === 'mouse' && e.button === 0) start(e.clientY); };
    const pm = e => { if (e.pointerType === 'mouse' && e.buttons) move(e.clientY); };
    const pu = e => { if (e.pointerType === 'mouse') end(); };
    const clickGuard = e => { if (pulled && dy > 10) { e.stopPropagation(); e.preventDefault(); } };
    el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: true }); el.addEventListener('touchend', end);
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);
    el.addEventListener('click', clickGuard, true);
    return () => {
      car && car.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', end);
      el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu);
      el.removeEventListener('click', clickGuard, true);
    };
  }
  App.screen('home', {
    title: 'H-A · الرئيسية — عندك موعد اليوم', tab: 'home',
    get transition() { return App.current === 'home-refresh' ? 'fade' : undefined; },
    render: s => homePage('a', s), mount: el => mountHome(el, true),
  });
  App.screen('home-refresh', { title: 'H-A2 · سحب للتحديث: التذكرة تتقطّع', tab: 'home', transition: 'fade', render: s => homePage('refresh', s), mount: el => mountHome(el, false), auto: { after: 2000, go: 'home' } });
  App.screen('home-b', { title: 'H-B · الرئيسية — بدون موعد (حان وقت حلاقتك)', tab: 'home', render: s => homePage('b', s), mount: el => mountHome(el, false) });
  App.screen('home-c', { title: 'H-C · الجمعة والعيد', tab: 'home', render: s => homePage('c', s), mount: el => mountHome(el, false) });
  App.screen('home-dark', { title: 'H-D · الرئيسية عشية (الوضع الليلي)', tab: 'home', dark: true, light: true, render: s => homePage('dark', s), mount: el => mountHome(el, false) });
  /* area picker sheet, one per home variant so it returns to the same home */
  const areaCount = id => id ? 'محل واحد' : 'قريب نضيفوا محلات';
  ['home', 'home-b', 'home-c', 'home-dark'].forEach(base => App.screen(base + '-area', {
    title: 'H · اختيار المنطقة (' + base + ')', overlay: base,
    render: s => `<h2>وين تبي تحلق؟</h2>
      <p class="a-sh-p">نوريك المحلات وقدّامك كم في المنطقة اللي تختارها.</p>
      <button class="a-arow me" data-go="${base}" data-set="a_area=حي الأندلس" data-toast="حددنا موقعك: حي الأندلس">${I('target', 22)}<span><b>استعمل موقعي توا</b><small>طرابلس، حي الأندلس</small></span>${I('chevL', 18)}</button>
      ${AREAS.map(([a, id]) => { const sh = id && D.shops[id]; return `<button class="a-arow ${s.a_area === a ? 'on' : ''}" data-go="${base}" data-set="a_area=${a}" data-toast="المنطقة: ${a}"><span class="a-radio"></span><span><b>${a}</b><small>${areaCount(id)}${sh ? ` · ${N(sh.km)} كم` : ''}</small></span></button>`; }).join('')}`,
  }));
})();

(function () {
  const S = App.state;
  const { I, N, T } = UI.kit;
  /* ---------- rebook sheet over home-b ---------- */
  App.screen('rebook', {
    title: 'RB1 · حان وقت حلاقتك (ورقة)', overlay: 'home-b',
    render: s => `<div class="c-scr c-sheet">
      <div class="c-rb-top">
        <div class="c-rb-art art">${Art.fade(0)}</div>
        <div class="grow"><span class="pill pill-soft">${I('sparkle')}قبل ${N(4)} أسابيع</span><h2>حان وقت حلاقتك</h2><p class="c-lead" style="margin:0">آخر قصّة: السبت ${N(7)} نوفمبر مع نادر</p></div>
      </div>
      <div class="c-note">${I('edit', 14)}جوانب 1، فوق 3 سم، ذقن مدرّجة</div>
      <div class="c-label">أقرب وقت يناسبك</div>
      <div class="ticket c-tk c-sugg" style="--cut:50%">
        ${UI.avatar('nader', 48)}
        <span class="grow"><b>بكرة، الأحد ${N(6)} ديسمبر</b><span>مع نادر · شعر + ذقن · ${UI.price(35)}</span></span>
        ${T('5:00', 'م', 'c-sugg-t')}
      </div>
      <div class="c-sh-btns">
        ${UI.btn('احجز بكرة 5:00 م مع نادر', { go: 'ticket', set: 'shop=nader;barber=nader;service=combo;day=sun6;slot=5:00', icon: 'ticket' })}
        <div class="row gap-8">${UI.btn('أوقات ثانية', { kind: 'ghost', go: 'book', set: 'shop=nader;barber=nader;service=combo' })}${UI.btn('ذكّرني بعدين', { kind: 'soft', back: 'home-b', toast: 'نذكّرك بعد 3 أيام' })}</div>
      </div>
    </div>`,
  });
})();
