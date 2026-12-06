/* دورك customer app · notifications/: notifications and empty notifications.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N } = UI.kit;
  /* =====================================================================
     ALERTS (friend 05 chat list → notifications)
     ===================================================================== */
  const ntRow = (n, read) => {
    const extra = n.go === 'shop-hours' ? 'shop=nader' : '';
    return `<button class="c-nt ${!read && n.unread ? 'unread' : ''} ${n.hot ? 'hot' : ''}"${UI.attrs({ go: n.go, set: extra })}>
      <span class="c-nt-av">${n.av ? Art.portrait(n.av) : I(n.icon)}<i></i></span>
      <span class="c-nt-b"><span class="c-nt-top"><b>${n.title}</b><small>${n.time}</small></span><span class="c-nt-p">${n.body}</span>
      ${n.hot ? `<span class="c-nt-q">${UI.queueChip(S.c_ahead)}<span class="pill pill-line">${I('clock')}${N('4:30')} م</span></span>` : ''}</span>
    </button>`;
  };
  App.screen('alerts', {
    title: 'N1 · الإشعارات', tab: 'alerts', parent: 'home',
    render: s => {
      const read = !!s.readAll;
      const list = D.notifications.map(n => ({ ...n, hot: n.id === 'n1', av: n.id === 'n2' ? 'nader' : n.id === 'n3' ? 'nader' : n.id === 'n4' ? 'omar' : '' }));
      const extra = [];
      if (Object.keys(s.c_moved).length) extra.push({ id: 'x1', icon: 'calendar', title: 'تغيّر موعدك', body: 'ثبّتنا الموعد الجديد وبعتناه للمحل.', time: 'توا', unread: true, go: 'bookings' });
      if (s.c_gone.length) extra.push({ id: 'x2', icon: 'xCircle', title: 'تم الإلغاء', body: 'ألغينا موعدك. الوقت رجع فاضي لغيرك.', time: 'توا', unread: true, go: 'bookings-cancelled' });
      const today = [...extra, ...list.slice(0, 2)], before = list.slice(2);
      return `<div class="c-scr">${UI.top('الإشعارات', { back: 'home', end: UI.iconBtn('gear', { go: 'notif-prefs', label: 'إعدادات الإشعارات', cls: 'c-tb-btn' }) })}
      <div class="pad tab-safe">
        <div class="c-nt-head"><h3>اليوم</h3><button class="link"${UI.attrs({ set: 'readAll=true', toast: 'قريتهم كلهم' })}>${read ? 'مقروءة كلها' : 'اقرا الكل'}</button></div>
        <div class="c-nt-list">${today.map(n => ntRow(n, read)).join('')}</div>
        <div class="c-nt-head"><h3>قبل</h3></div>
        <div class="c-nt-list">${before.map(n => ntRow(n, read)).join('')}</div>
        <p class="c-nt-foot">${I('bell', 16)}إشعارات دورك مجانية، وما فيهاش إعلانات.</p>
      </div></div>`;
    },
  });
  App.screen('alerts-empty', {
    title: 'N2 · الإشعارات فاضية', tab: 'alerts', parent: 'home',
    render: s => `<div class="c-scr">${UI.top('الإشعارات', { back: 'home', end: UI.iconBtn('gear', { go: 'notif-prefs', label: 'إعدادات الإشعارات', cls: 'c-tb-btn' }) })}
      <div class="pad tab-safe">${UI.empty(`<svg viewBox="0 0 180 140" width="100%" height="100%" aria-hidden="true">
        <ellipse cx="90" cy="128" rx="58" ry="7" fill="var(--hair)"/>
        <path d="M58 92V66a32 32 0 1 1 64 0v26l9 12H49z" fill="var(--card)" stroke="var(--head)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M80 112a10 10 0 0 0 20 0" fill="none" stroke="var(--head)" stroke-width="3" stroke-linecap="round"/>
        <path d="M128 30h14l-14 16h14" fill="none" stroke="#e6b13a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M146 12h9l-9 10h9" fill="none" stroke="#e6b13a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        'ما فيش إشعارات توا', 'لما يقرب دورك، ولا يتغيّر موعدك، نبعتلك هنا. بدون إعلانات.',
        UI.btn('احجز دورك', { go: 'home', icon: 'ticket' }) + `<button class="c-textlink" style="justify-content:center;width:100%"${UI.attrs({ go: 'notif-prefs' })}>${I('gear', 18)}إعدادات الإشعارات</button>`)}</div></div>`,
  });
})();
