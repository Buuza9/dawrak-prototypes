/* دورك customer app · account/: account, profile, favourites, notification settings, help, privacy, delete account, log out.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { I, N, sh, br, T } = UI.kit;
  App.defaults({
    c_faq: 0,
    c_np_remind: true,
    c_np_turn: true,
    c_np_leave: true,
    c_np_rebook: true,
    c_np_shop: true,
    c_np_time: '1h',
    c_np_quiet: false,
    c_pv_loc: true,
    c_pv_mem: false,
    c_last: 'الورفلي',
    c_tab: 'shops',
  });
  const userName = () => `${S.c_first} ${S.c_last}`;
  App.act('c_saveProfile', f => {
    const v = n => (f.querySelector(`[name=${n}]`) || {}).value || '';
    if (v('first').trim()) S.c_first = v('first').trim();
    if (v('last').trim()) S.c_last = v('last').trim();
    App.toast('تم حفظ بياناتك');
  });
  /* =====================================================================
     ACCOUNT (friend 02)
     ===================================================================== */
  App.screen('account', {
    title: 'A1 · حسابي', tab: 'account', parent: 'home',
    render: s => `<div class="c-scr">${UI.top('حسابي', { back: 'home' })}
      <div class="pad tab-safe">
        <button class="c-prof"${UI.attrs({ go: 'profile' })}>${UI.avatar('khaled', 54, 'border:2px solid rgba(255,255,255,.25)')}
          <span class="grow"><b>${userName()}</b><span class="c-prof-sub"><span class="num" dir="ltr">091 234 5678</span><i></i>${N(3)} قصّات</span></span>${I('chevL', 22)}</button>
        <div class="c-rows">
          ${UI.lrow('user', 'الملف الشخصي', { go: 'profile' })}
          ${UI.lrow('heart', 'المحلات المفضلة', { go: 'favourites', value: N(s.favs.length) })}
          ${UI.lrow('image', 'ذاكرة القصّة', { go: 'memory' })}
          ${UI.lrow('bell', 'إعدادات الإشعارات', { go: 'notif-prefs' })}
          ${UI.lrow('moon', 'الوضع الليلي', { toggle: 'dark', on: s.dark })}
          ${UI.lrow('globe', 'اللغة', { toast: 'English قريبًا', value: 'العربية' })}
          ${UI.lrow('info', 'المساعدة', { go: 'help' })}
          ${UI.lrow('lock', 'الخصوصية', { go: 'privacy' })}
          ${UI.lrow('sparkle', 'حالات خاصة', { go: 'edge-states', value: 'للعرض' })}
          ${UI.lrow('logout', 'تسجيل الخروج', { go: 'logout' })}
        </div>
        <div class="c-ver">${Art.mark(22, '#e6b13a', 'var(--bg)')}<span>دورك ${N('1.0')} · طرابلس</span></div>
      </div></div>`,
  });
  App.screen('logout', {
    title: 'A2 · تسجيل الخروج (حوار)', overlay: 'account', kind: 'dialog',
    render: s => `<div class="c-scr c-dlg">
      <span class="c-dlg-i">${I('logout', 26)}</span>
      <h2>تبي تطلع؟</h2>
      <p>تذكرتك اليوم ${N('4:30')} م تبقى محفوظة عند المحل، بس ما يوصلكش تذكير لين ترجع تدخل.</p>
      <div class="c-dlg-btns">${UI.btn('اطلع', { kind: 'danger-solid', go: 'phone', toast: 'طلعت من حسابك', icon: 'logout' })}${UI.btn('لا، خليني', { kind: 'ghost', back: 'account' })}</div>
    </div>`,
  });
  App.screen('profile', {
    title: 'A3 · الملف الشخصي', tab: null, parent: 'account',
    render: s => `<div class="c-scr">${UI.top('الملف الشخصي', { back: 'account' })}
      <form class="pad cta-safe" data-go="account" data-act="c_saveProfile">
        <div class="c-pf-av"><div class="c-pf-ring">${UI.avatar('khaled', 104)}</div><button type="button" class="c-pf-cam"${UI.attrs({ toast: 'يفتح الألبوم', label: 'غيّر الصورة' })}>${I('camera', 18)}</button></div>
        <div class="c-form">
          <label><span class="field-label">الاسم الأول</span><span class="field">${I('user')}<input name="first" value="${S.c_first}" autocomplete="given-name"></span></label>
          <label><span class="field-label">اللقب</span><span class="field">${I('user')}<input name="last" value="${S.c_last}" autocomplete="family-name"></span></label>
          <label><span class="field-label">رقم الجوال</span><span class="field c-phone"><span class="c-cc num">+218</span><input name="phone" value="91 234 5678" dir="ltr" inputmode="tel"></span></label>
          <p class="c-hint">${I('sms', 16)}لو غيّرت الرقم نبعتلك رمز تأكيد في رسالة.</p>
          <div class="c-label">المحل يناديك بـ</div>
          <div class="c-wrap">${['خالد', 'أبو محمد', 'الاسم الكامل'].map(n => UI.chip(n, { on: (s.c_call || 'خالد') === n, set: `c_call=${n}` })).join('')}</div>
        </div>
        ${UI.cta(UI.btn('حفظ', { icon: 'check' }).replace('<button ', '<button type="submit" '))}
      </form></div>`,
  });
  App.screen('favourites', {
    title: 'A4 · المفضلة', tab: null, parent: 'account',
    render: s => {
      const shopsTab = s.c_tab !== 'barbers';
      const favs = s.favs.map(sh).filter(Boolean);
      const body = shopsTab
        ? (favs.length ? `<div class="c-favs">${favs.map(x => `<div class="c-fav">
              <button class="c-fav-ph art"${UI.attrs({ go: 'shop', set: `shop=${x.id}`, label: x.name })}>${Art.interior(x.interior)}<span class="q-on-photo">${UI.queueChip(x.queue)}</span></button>
              <button class="heart on c-fav-h"${UI.attrs({ act: 'fav', label: 'شيلها من المفضلة' })} data-shop="${x.id}">${I('heartFill')}</button>
              <button class="c-fav-b"${UI.attrs({ go: 'shop', set: `shop=${x.id}` })}><b>${x.name}</b><span>${x.area} · ${N(x.km)} كم</span><span class="row gap-4 mt-8">${UI.nextFree(x.nextFree)}<span class="pill pill-line">من ${UI.price(x.from)}</span></span></button>
            </div>`).join('')}</div>`
          : UI.empty(`<div style="color:var(--head);display:grid;place-items:center;height:100%">${I('heart', 72)}</div>`, 'ما عندك محلات مفضلة', 'دوس القلب على أي محل، ويطلع هنا مع دوره المباشر.', UI.btn('استكشف المحلات', { go: 'explore', kind: 'dark', icon: 'pin' })))
        : `<div class="c-fbarbers">${D.user.favBarbers.map(k => { const b = br(k), x = sh(b.shop); return `<button class="c-fbar"${UI.attrs({ go: 'barber', set: `barber=${k};shop=${x.id}` })}><span class="c-fbar-av ${b.queue === 0 ? 'live' : ''}">${UI.avatar(b.art, 58)}</span><span class="grow"><b>${b.name}</b><span>${x.name} · ${b.role}</span><span class="row gap-4 mt-8">${UI.queueChip(b.queue)}<span class="pill pill-line">${I('clock')}${N(b.nextFree)}</span></span></span>${I('chevL', 20)}</button>`; }).join('')}</div>`;
      return `<div class="c-scr">${UI.top('المفضلة', { back: 'account' })}
      ${UI.tabs([{ label: `المحلات (${favs.length})`, set: 'c_tab=shops' }, { label: `الحلاقين (${D.user.favBarbers.length})`, set: 'c_tab=barbers' }], shopsTab ? 0 : 1)}
      <div class="pad cta-safe">
        <button class="ticket c-tk c-fastest" style="--cut:50%"${UI.attrs({ go: 'book', set: 'shop=nader;barber=salem;service=cut;slot=3:15' })}>
          <span class="c-fast-i">${I('bolt')}</span><span class="grow"><b>أقرب وقت عند مفضلاتك</b><span>سالم · استوديو نادر · فاضي بعد ${N(10)} د</span></span>${T('3:15', 'م', 'c-cur-t')}
        </button>
        ${body}
      </div>
      ${UI.cta(UI.btn('احجز مع سالم 3:15 م', { go: 'book', set: 'shop=nader;barber=salem;service=cut;slot=3:15', icon: 'bolt' }))}
    </div>`;
    },
  });
  App.screen('notif-prefs', {
    title: 'A5 · إعدادات الإشعارات', tab: null, parent: 'account',
    render: s => {
      const timeL = { '1h': 'قبل ساعة', '2h': 'قبل ساعتين', night: 'الليلة اللي قبل' }[s.c_np_time];
      const row = (k, icon, l, sub) => `<div class="c-tg">${I(icon)}<span class="grow"><b>${l}</b><span>${sub}</span></span>${UI.toggle(k, s[k], l)}</div>`;
      return `<div class="c-scr">${UI.top('الإشعارات', { back: true })}
      <div class="pad cta-safe">
        <div class="c-pv"><span class="p-icon c-pv-i">${Art.mark(22, '#e6b13a', '#13453b')}</span><span class="grow"><span class="c-pv-app"><span>دورك</span><span>${s.c_np_time === 'night' ? '9:00 م أمس' : s.c_np_time === '2h' ? '2:30 م' : '3:30 م'}</span></span><b>تذكير بموعدك</b><span>${s.c_np_time === 'night' ? 'بكرة' : 'اليوم'} ${N('4:30')} م مع نادر في استوديو نادر.</span></span></div>
        <p class="c-pv-cap">هكي يوصلك التذكير ${timeL}</p>
        <div class="c-group">
          ${row('c_np_remind', 'clock', 'التذكير بالموعد', timeL)}
          ${s.c_np_remind ? `<div class="c-subchips">${[['1h', 'قبل ساعة'], ['2h', 'قبل ساعتين'], ['night', 'الليلة اللي قبل']].map(([k, l]) => UI.chip(l, { on: s.c_np_time === k, set: `c_np_time=${k}` })).join('')}</div>` : ''}
          ${row('c_np_turn', 'ticket', 'دورك جاي', 'لما يبقى قدّامك 2')}
          ${row('c_np_leave', 'car', 'اطلع توا', 'حسب الطريق والزحمة')}
          ${row('c_np_rebook', 'sparkle', 'حان وقت حلاقتك', 'بعد 4 أسابيع من آخر قصّة')}
          ${row('c_np_shop', 'mosque', 'تغييرات أوقات المحل', 'صلاة الجمعة، العيد، الإجازات')}
        </div>
        <div class="c-noads">${I('block', 20)}<span><b>العروض والإعلانات: ما فيش</b>دورك ما يبعتش إعلانات. بس اللي يخص موعدك.</span></div>
        <div class="c-group">
          <div class="c-tg">${I('moon')}<span class="grow"><b>ساعات الهدوء ${UI.conceptTag()}</b><span>ما نبعتوش شي من ${N('11:00')} م لين ${N('8:00')} ص، إلا لو دورك جاي</span></span>${UI.toggle('c_np_quiet', s.c_np_quiet, 'ساعات الهدوء')}</div>
        </div>
        <div class="c-tip">${I('info', 18)}<span>الإشعارات في التطبيق مجانية. الحجز من رابط المحل (بدون تطبيق) يوصلك رسالة SMS.</span></div>
      </div></div>`;
    },
  });
  /* ---------- help ---------- */
  const faq = [
    ['كيف نلغي ولا نغيّر موعدي؟', 'من دوري، دوس "إلغاء الحجز" ولا "تغيير الموعد". مجاني لين ساعتين قبل الموعد.'],
    ['شن يعني "قدّامك 2"؟', 'عدد الناس اللي قبلك عند نفس الحلاق توا، حجوزات وحضوري. يتحدّث وحده كل شوية.'],
    ['شن يصير لو تأخرت؟', 'دوس "متأخر شوية" في تذكرتك وقول قدّاش. المحل يقرر يستناك ولا يعطيك أقرب وقت بعده.'],
    ['التذكير يوصلني كيف؟', 'إشعار مجاني في التطبيق، قبل ساعة من الموعد. تقدر تغيّر الوقت من إعدادات الإشعارات.'],
    ['نقدر نحجز لولدي ولا لصاحبي؟', 'إيه. في شاشة الحجز دوس "احجز لشخص ثاني"، وتاخذوا وقتين ورا بعض.'],
    ['ليش ما نقدرش نحجز من رابط المحل؟', 'لو غبت 3 مرات بدون إلغاء، الرابط يوقف لك. تقدر تجي حضوري ولا المحل يحجزلك.'],
  ];
  App.screen('help', {
    title: 'A6 · المساعدة', tab: null, parent: 'account',
    render: s => `<div class="c-scr">${UI.top('المساعدة', { back: true })}
      <div class="pad cta-safe">
        <div class="c-help-hero"><b>شن نقدروا نعاونوك فيه؟</b><span>أغلب الأسئلة جوابها هنا. ولو لا، كلّمنا على واتساب.</span></div>
        <div class="c-faq">${faq.map(([q, a], i) => {
          const open = s.c_faq === i;
          return `<div class="c-q ${open ? 'open' : ''}"><button class="c-q-h" aria-expanded="${open}"${UI.attrs({ set: `c_faq=${open ? -1 : i}` })}><span>${q}</span><span class="c-q-pm">${I(open ? 'minus' : 'plus', 18)}</span></button>${open ? `<div class="c-q-a">${a}</div>` : ''}</div>`;
        }).join('')}</div>
        <button class="c-report"${UI.attrs({ toast: 'وصلنا البلاغ، نردّوا عليك اليوم' })}>${I('flag')}<span class="grow"><b>بلّغ عن مشكلة في محل</b><span>موعد ما تحترمش، ولا معلومة غلط</span></span>${I('chevL', 18)}</button>
      </div>
      ${UI.cta(UI.btn('كلّمنا على واتساب', { icon: 'whatsapp', toast: 'يفتح واتساب الدعم' }))}
    </div>`,
  });
  /* ---------- privacy ---------- */
  App.screen('privacy', {
    title: 'A7 · الخصوصية', tab: null, parent: 'account',
    render: s => `<div class="c-scr">${UI.top('الخصوصية', { back: true })}
      <div class="pad cta-safe">
        <p class="c-lead">باختصار: نخزّنوا اللي يلزم عشان تحجز وتوصل في وقتك. ما نبيعوش بياناتك، وما فيش إعلانات.</p>
        <h3 class="c-h3">شن نخزّنوا</h3>
        <div class="c-group c-store">
          ${[['phone', 'رقم جوالك', 'عشان تدخل، وعشان المحل يتصل لو لزم'], ['calendar', 'حجوزاتك', 'القادمة والمنتهية والملغاة'], ['image', 'صور القصّات', 'بس لو زدتها أنت في ذاكرة القصّة'], ['pin', 'موقعك', 'وقت التذكرة الحية بس، عشان "اطلع توا"']].map(([i, t, d]) => `<div class="c-st">${I(i)}<span class="grow"><b>${t}</b><span>${d}</span></span></div>`).join('')}
        </div>
        <h3 class="c-h3">المحل يشوف</h3>
        <p class="c-para">اسمك، رقمك، موعدك، والملاحظة اللي تبعتها. ما يشوفش ذاكرة القصّة إلا لو سمحت.</p>
        <div class="c-group">
          <div class="c-tg">${I('pin')}<span class="grow"><b>موقعي وقت التذكرة الحية</b><span>يطفى وحده لما تخلص</span></span>${UI.toggle('c_pv_loc', s.c_pv_loc, 'الموقع')}</div>
          <div class="c-tg">${I('eye')}<span class="grow"><b>المحل يشوف ذاكرة القصّة</b><span>يساعد الحلاق يعرف قصّتك</span></span>${UI.toggle('c_pv_mem', s.c_pv_mem, 'ذاكرة القصّة')}</div>
        </div>
        <h3 class="c-h3">بياناتك</h3>
        <button class="c-st c-st-btn"${UI.attrs({ toast: 'نبعتولك نسخة من بياناتك في رسالة' })}>${I('download')}<span class="grow"><b>نزّل نسخة من بياناتك</b></span>${I('chevL', 18)}</button>
        <button class="c-delete"${UI.attrs({ go: 'delete-account' })}>${I('trash')}امسح حسابي</button>
      </div></div>`,
  });
  App.screen('delete-account', {
    title: 'A8 · مسح الحساب (حوار)', overlay: 'privacy', kind: 'dialog',
    render: s => `<div class="c-scr c-dlg">
      <span class="c-dlg-i danger">${I('trash', 26)}</span>
      <h2>تمسح حسابك؟</h2>
      <p>يتمسح كل شي: حجوزاتك، ذاكرة القصّة، ومفضلاتك. موعدك اليوم ${N('4:30')} م يتلغى. ما ينرجعش.</p>
      <div class="c-dlg-btns">${UI.btn('امسح الحساب', { kind: 'danger-solid', go: 'phone', toast: 'تم مسح الحساب' })}${UI.btn('لا، رجّعني', { kind: 'ghost', back: 'privacy' })}</div>
    </div>`,
  });
})();
