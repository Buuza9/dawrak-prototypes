/* دورك customer app · edge-states/: edge-states hub and no internet.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
App.screen('edge-states', {
  title: 'حالات خاصة — كل الحالات', tab: null, parent: 'account',
  render: s => `
    ${UI.top('حالات خاصة', { back: 'account' })}
    <div class="pad cta-safe">
      <p class="t-body muted" style="margin:4px 0 14px">شاشات الحالات اللي ما تطلعش كل يوم. كل وحدة تمشي وترجع.</p>
      ${UI.lrow('wifiOff', 'ما فيش إنترنت', { go: 'offline', sub: 'التذكرة تبقى محفوظة على الجوال' })}
      ${UI.lrow('door', 'المحل مقفل اليوم', { go: 'shop-closed', set: 'shop=forsan', sub: 'صالون الفرسان: إجازة السبت' })}
      ${UI.lrow('calendar', 'ما فيش أوقات فاضية', { go: 'book-full', sub: 'مع اقتراح يوم ثاني ومحل قريب' })}
      ${UI.lrow('search', 'البحث ما لقاش شي', { go: 'search-empty' })}
      ${UI.lrow('ticket', 'دوري فاضي', { go: 'bookings-empty' })}
      ${UI.lrow('bell', 'الإشعارات فاضية', { go: 'alerts-empty' })}
      ${UI.lrow('mosque', 'الجمعة والعيد', { go: 'home-c', sub: 'صلاة الجمعة، الساعات الهادية، زحمة العيد' })}
      ${UI.lrow('moon', 'الوضع الليلي (عشية)', { go: 'home-dark' })}
      ${UI.lrow('lock', 'شاشة القفل: التذكرة الحية', { go: 'lock' })}
    </div>`,
});

(function () {
  const S = App.state;
  const { I, N, T } = UI.kit;
  App.act('c_retry', el => {
    el.classList.add('c-spin');
    setTimeout(() => { App.toast('رجع الإنترنت', 'refresh'); App.go('home'); }, 900);
  });
  /* ---------- offline ---------- */
  App.screen('offline', {
    title: 'E1 · ما فيش إنترنت', tab: null, parent: 'home',
    render: s => `<div class="c-scr">${UI.top('دوري', { back: 'home' })}
      <div class="c-offbar">${I('wifiOff', 18)}<span class="grow">الإنترنت طايح. نعاودوا وحدنا لما يرجع.</span></div>
      <div class="pad cta-safe">
        <div class="c-off-hero">
          <svg viewBox="0 0 200 110" width="200" height="110" aria-hidden="true"><path d="M30 60a100 100 0 0 1 140 0" fill="none" stroke="var(--hair)" stroke-width="8" stroke-linecap="round"/><path d="M55 80a64 64 0 0 1 90 0" fill="none" stroke="var(--hair)" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="98" r="8" fill="var(--head)"/><path d="M40 20l120 84" stroke="#b5452f" stroke-width="7" stroke-linecap="round"/></svg>
          <h2>الإنترنت طايح</h2><p>تذكرتك محفوظة على جوالك. وريها للمحل عادي.</p>
        </div>
        <div class="c-tkwrap"><div class="ticket c-tk c-offtk" style="--cut:112px">
          <div class="c-off-top">
            <div class="row gap-12">${UI.avatar('nader', 46)}<span class="grow"><b>استوديو نادر · نادر</b><span>اليوم · شعر + ذقن</span></span>${T('4:30', 'م', 'c-cur-t')}</div>
            <div class="c-off-q"><span>قدّامك <b class="num">2</b></span><span class="c-stale">${I('clock', 14)}آخر تحديث ${N('2:31')} م</span></div>
          </div>
          <div class="ticket-perf"></div>
          <div class="c-off-stub"><div class="c-off-qr">${Art.qr('D-4821', 76)}</div><span><b class="num">D-4821</b><span>محفوظة بدون إنترنت</span></span></div>
        </div></div>
        <button class="c-textlink"${UI.attrs({ toast: 'يتصل بالمحل 091 555 1234', icon: 'phone' })}>${I('phone', 18)}اتصل بالمحل (المكالمة تمشي بدون إنترنت)</button>
      </div>
      ${UI.cta(UI.btn('عاود المحاولة', { icon: 'refresh', act: 'c_retry' }))}
    </div>`,
  });
})();
