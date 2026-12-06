/* دورك customer app · booking/: one-screen booking, book for two, no free slots, fastest free slot.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { N, shopOf, brb, svcOf, ampm, toMin, fromMin, tm, dayOf, dayLong, page, slotsFor, ensure, keepRows } = UI.kit;
  const { FAST } = D.bookingData;
  App.defaults({
    b_two_mode: 'same',
    b_two_rem: 'me',
    b_wait: false,
    b_fsort: 'time',
    b_fsvc: 'cut',
  });
  const barberShort = id => id === 'any' ? 'أول حلاق يفضى' : (brb(id) || {}).short;
  /* ---------- actions ---------- */
  App.act('b-day', el => { S.day = el.dataset.day; ensure(S); App.render(); });
  App.act('b-barber', el => { S.barber = el.dataset.id; ensure(S); App.render(); });
  /* ---------- booking on one screen (friend's image 9) ---------- */
  App.screen('book', {
    title: 'BK1 · الحجز في شاشة وحدة', tab: null, parent: 'shop',
    render: s => {
      ensure(s);
      const sh = shopOf(s), sv = svcOf(s), sl = slotsFor(s.day, s.barber);
      const p = ampm(s.slot);
      const team = sh.barbers.map(brb);
      const ahead = s.day === 'sat5' ? Math.max(0, (brb(s.barber) || { queue: 1 }).queue - (toMin(s.slot) > 17 * 60 ? 1 : 0)) : 0;
      return page(`${UI.top('احجز موعد', { back: 'shop', end: `<button class="icon-btn"${UI.attrs({ go: 'shop', label: sh.name })}>${Ico('info')}</button>` })}
        <div class="pad">
          <button class="b-bk-shop"${UI.attrs({ go: 'shop' })}>
            ${UI.art('fade', sh.fade, 'b-bk-ph')}
            <span class="grow"><b>${sh.name}</b><small>${Ico('pin', 14)}${sh.area}، طرابلس · ${N(sh.km)} كم</small></span>${UI.queueChip(sh.queue)}</button>
          <div class="b-hr"></div>
          <p class="b-kicker">اختار اليوم والوقت والحلاق</p>
          <h2 class="b-h">التاريخ</h2>
          <div class="b-dates" data-keep="dates">${D.days.map(d => `<button class="b-date ${s.day === d.key ? 'on' : ''}" data-act="b-day" data-day="${d.key}"><small>${d.key === 'sat5' ? 'اليوم' : d.wd}</small><b>${N(d.d)} ${d.m}</b>${d.friday ? `<i class="b-date-fri">${Ico('mosque', 12)}</i>` : ''}</button>`).join('')}</div>
          <h2 class="b-h">الوقت</h2>
          <div class="b-times" data-keep="times">${sl.map(x => x.taken
            ? `<button class="b-time taken" disabled aria-label="محجوز">${tm(x.t)}</button>`
            : `<button class="b-time ${s.slot === x.t ? 'on' : ''}"${UI.attrs({ set: 'slot=' + x.t })}>${tm(x.t)}</button>`).join('')}</div>
          ${dayOf(s.day).friday ? `<p class="b-note">${Ico('mosque', 16)}الجمعة المحل مقفل ${N('12:30')}–${N('2:00')} م وقت الصلاة</p>` : s.day === 'sat5' ? `<p class="b-note">${Ico('clock', 16)}الساعة توا ${N('2:40')} م. أول وقت اليوم ${N('3:00')} م</p>` : ''}
          <h2 class="b-h">الحلاق</h2>
          <div class="b-barbers" data-keep="barbers">${team.map(b => `<button class="b-bcard ${s.barber === b.id ? 'on' : ''}" data-act="b-barber" data-id="${b.id}" aria-label="${b.name}">
              <span class="b-bc-ph">${Art.portrait(b.art)}<span class="b-check">${Ico('check', 16)}</span><span class="b-tbadge ${b.queue === 0 ? 'free' : ''}"><span class="live-dot"></span>${b.status}</span></span>
              <b>${b.name}</b><small>${b.role}</small></button>`).join('')}
            <button class="b-bcard b-bcard-any ${s.barber === 'any' ? 'on' : ''}" data-act="b-barber" data-id="any" aria-label="أي حلاق">
              <span class="b-bc-ph"><span class="b-any-faces">${team.slice(0, 3).map(b => `<span>${Art.portrait(b.art)}</span>`).join('')}</span><span class="b-check">${Ico('check', 16)}</span><span class="b-tbadge free">${Ico('bolt', 12)}أسرع وقت</span></span>
              <b>أول حلاق يفضى</b><small>ما يهمكش مين</small></button></div>
          <h2 class="b-h">الخدمة</h2>
          <div class="b-svcchips">${D.services.map(x => `<button class="b-schip ${s.service === x.id ? 'on' : ''}"${UI.attrs({ set: 'service=' + x.id })}>${s.service === x.id ? Ico('check', 16) : Ico(x.icon, 16)}<span>${x.name}</span><small>${N(x.price)} د.ل</small></button>`).join('')}</div>
          <button class="b-two-link"${UI.attrs({ go: 'book-two' })}>${Ico('users')}<span class="grow"><b>تحجز لحد معاك؟</b><small>ولدك أو صاحبك، مواعيد ورا بعض</small></span>${Ico('chevL')}</button>
          <div class="ticket b-sum" style="--cut:58%"><div class="ticket-perf"></div>
            <div class="b-sum-top">
              <div class="b-sum-time">${N(s.slot)} <small>${p}</small></div>
              <div class="grow"><b>${dayLong(s.day)}</b><small>${sv.name} · ${N(sv.mins)} دقيقة · ${barberShort(s.barber)}</small></div>
            </div>
            <div class="b-sum-bot">
              <span>${Ico('bell', 16)}التذكير قبل ساعة (إشعار مجاني)</span>
              <span>${s.day === 'sat5' ? `${Ico('queue', 16)}وقتك محجوز، ما تستناش في الطابور${ahead ? '' : ''}` : `${Ico('checkCircle', 16)}إلغاء مجاني لين ساعتين قبل الموعد`}</span>
            </div>
          </div>
          <p class="b-foot">${Ico('info', 14)}تتأكد على طول. ما فيش دفع في التطبيق.</p>
        </div>`,
        `<div class="b-cta-sum"><b>${N(sv.price)} <small>د.ل</small></b><small>${N(sv.mins)} دقيقة</small></div>`
        + UI.btn(`احجز ${N(s.slot)} ${p}`, { go: 'ticket', set: 'b_party=0', icon: 'calendar' }));
    },
    mount: el => { keepRows(el); },
  });
  /* ---------- book for two ---------- */
  App.screen('book-two', {
    title: 'BK2 · احجز لاثنين', tab: null, parent: 'book',
    render: s => {
      ensure(s);
      const sh = shopOf(s), sv = svcOf(s), sv2 = D.svc(s.b_two_svc);
      const who = { son: { l: 'ولدي', av: Art.portrait('kid') }, friend: { l: 'صاحبي', av: '<span class="b-letter">ص</span>' }, brother: { l: 'خوي', av: '<span class="b-letter">خ</span>' } }[s.b_two_who];
      const b1 = s.barber === 'any' ? sh.barbers[0] : s.barber;
      const b2 = s.b_two_mode === 'same' ? b1 : (sh.barbers.find(x => x !== b1) || b1);
      const st = toMin(s.slot), st2 = s.b_two_mode === 'same' ? st + Math.ceil(sv.mins / 15) * 15 : st;
      const end = Math.max(st + sv.mins, st2 + sv2.mins);
      const span = end - st;
      const bar = (from, mins) => `left:${0}%;right:${(from - st) / span * 100}%;width:${mins / span * 100}%`;
      return page(`${UI.top('احجز لاثنين')}
        <div class="pad">
          <p class="b-lead">موعدين في نفس الزيارة. نرتبهم ورا بعض أو مع حلاقين في نفس الوقت.</p>
          <h2 class="b-h">مين معاك؟</h2>
          <div class="b-chips">${[['son', 'ولدي'], ['friend', 'صاحبي'], ['brother', 'خوي']].map(([k, l]) => UI.chip(l, { on: s.b_two_who === k, set: 'b_two_who=' + k + (k === 'son' ? ';b_two_svc=kids' : ';b_two_svc=cut') })).join('')}</div>
          <div class="b-people">
            <div class="b-person card"><span class="avatar" style="width:46px;height:46px">${Art.portrait('khaled')}</span>
              <div class="grow"><b>أنا · خالد</b><small>${sv.name} · ${N(sv.mins)} د</small></div><button class="b-chg"${UI.attrs({ go: 'book' })}>غيّر</button></div>
            <div class="b-person card"><span class="avatar" style="width:46px;height:46px">${who.av}</span>
              <div class="grow"><b>${who.l}</b><div class="b-mini-chips">${['kids', 'cut', 'beard'].map(id => `<button class="b-mchip ${s.b_two_svc === id ? 'on' : ''}"${UI.attrs({ set: 'b_two_svc=' + id })}>${D.svc(id).name}</button>`).join('')}</div></div></div>
          </div>
          <h2 class="b-h">كيف نرتبكم؟</h2>
          <div class="b-modes">
            <button class="b-mode ${s.b_two_mode === 'same' ? 'on' : ''}"${UI.attrs({ set: 'b_two_mode=same' })}>${Ico('swap')}<b>ورا بعض</b><small>نفس الحلاق (${brb(b1).short})</small></button>
            <button class="b-mode ${s.b_two_mode === 'diff' ? 'on' : ''}"${UI.attrs({ set: 'b_two_mode=diff' })}>${Ico('users')}<b>في نفس الوقت</b><small>حلاقين اثنين، تخلصوا مع بعض</small></button>
          </div>
          <div class="b-tl card">
            <div class="b-tl-row"><span class="b-tl-who">أنا</span><div class="b-tl-track"><i style="${bar(st, sv.mins)}">${N(fromMin(st))} · ${brb(b1).short}</i></div></div>
            <div class="b-tl-row"><span class="b-tl-who">${who.l}</span><div class="b-tl-track"><i class="two" style="${bar(st2, sv2.mins)}">${N(fromMin(st2))} · ${brb(b2).short}</i></div></div>
            <div class="b-tl-ax"><span>${N(fromMin(st))} م</span><span>تخلصوا ${N(fromMin(end))} م</span></div>
          </div>
          <div class="b-sec"><h2>مين يوصله التذكير؟</h2>${UI.conceptTag()}</div>
          <div class="b-seg2">${UI.chip('أنا بس', { on: s.b_two_rem === 'me', set: 'b_two_rem=me' })}${UI.chip('أنا وهو', { on: s.b_two_rem === 'both', set: 'b_two_rem=both' })}</div>
          <p class="b-note">${Ico('info', 16)}${s.b_two_rem === 'me' ? 'يوصلك تذكير واحد في التطبيق (مجاني) للموعدين.' : 'هو يوصله SMS لو ما عندهش التطبيق، والرسالة على حساب المحل.'}</p>
          <div class="b-tot card"><span>${dayLong(s.day)}</span><b>${N(sv.price + sv2.price)} <small>د.ل</small></b></div>
        </div>`, UI.btn('احجز الموعدين · ' + N(fromMin(st)) + ' م', { go: 'ticket', set: 'b_party=1', icon: 'calendar' }));
    },
  });
  /* ---------- no free slots today ---------- */
  App.screen('book-full', {
    title: 'BK3 · ما فيش أوقات فاضية اليوم', tab: null, parent: 'edge-states',
    render: s => {
      const sh = D.shops.nader;
      const near = [D.shops.nokhba, D.shops.madina];
      return page(`${UI.top('احجز موعد', { back: 'edge-states' })}
        <div class="pad">
          <div class="b-bk-shop as-div">${UI.art('fade', sh.fade, 'b-bk-ph')}<span class="grow"><b>${sh.name}</b><small>${sh.area}، طرابلس · ${N(sh.km)} كم</small></span></div>
          <h2 class="b-h">التاريخ</h2>
          <div class="b-dates" data-keep="fulldates">${D.days.slice(0, 5).map((d, i) => `<button class="b-date ${i === 0 ? 'on' : ''} ${i === 0 ? 'full' : ''}"${UI.attrs(i === 0 ? { toast: 'اليوم كله محجوز' } : { go: 'book', set: `shop=nader;day=${d.key}` })}><small>${d.key === 'sat5' ? 'اليوم' : d.wd}</small><b>${N(d.d)} ${d.m}</b>${i === 0 ? '<em>مليان</em>' : ''}</button>`).join('')}</div>
          <div class="b-full">
            <div class="b-full-art">${[0, 1, 2, 3, 4, 5].map(i => `<span>${i === 4 ? Ico('x', 14) : ''}</span>`).join('')}<div class="b-full-stamp">مليان</div></div>
            <h2>ما فيش وقت فاضي اليوم</h2>
            <p>كل مواعيد ${sh.name} اليوم محجوزة. بكرة الصبح فيه أوقات، أو شوف محل قريب فاضي توا.</p>
          </div>
          <div class="ticket b-sugg" style="--cut:62%"><div class="ticket-perf"></div>
            <div class="b-sugg-top"><span class="b-kick2">${Ico('sparkle', 14)}أقرب وقت</span><div class="row gap-12"><div class="b-sum-time">${N('10:00')} <small>ص</small></div>
              <div class="grow"><b>بكرة، الأحد ${N(6)} ديسمبر</b><small>مع سالم الزوي · شعر + ذقن</small></div></div></div>
            <div class="b-sugg-bot"><button class="b-link2"${UI.attrs({ go: 'book', set: 'shop=nader;day=sun6' })}>أوقات ثانية بكرة ${Ico('chevL')}</button></div>
          </div>
          <div class="b-wait card"><span class="b-wait-ic">${Ico('bell')}</span><div class="grow"><b>نبّهني لو فضى وقت اليوم ${UI.conceptTag()}</b><small>${s.b_wait ? 'تمام، نبعتلك إشعار أول ما حد يلغي.' : 'لو حد لغى موعده، يوصلك إشعار.'}</small></div>${UI.toggle('b_wait', s.b_wait, 'نبّهني')}</div>
          <div class="b-sec"><h2>شوف محل قريب فاضي</h2></div>
          ${near.map(x => `<button class="b-near"${UI.attrs({ go: 'shop', set: 'shop=' + x.id })}>${UI.art('interior', x.interior, 'b-near-ph')}
            <span class="grow"><b>${x.name}</b><small>${x.area} · ${N(x.km)} كم</small><span class="row gap-8 mt-8">${UI.queueChip(x.queue)}${UI.nextFree(x.nextFree)}</span></span>${Ico('chevL')}</button>`).join('')}
          <button class="b-two-link"${UI.attrs({ go: 'number' })}>${Ico('ticket')}<span class="grow"><b>ولا خذ رقم في الطابور</b><small>تجي اليوم وتستنى دورك من حوشك</small></span>${Ico('chevL')}</button>
        </div>`, UI.btn('احجز بكرة ' + N('10:00') + ' ص', { go: 'book', set: 'shop=nader;day=sun6;barber=salem;slot=10:00', icon: 'calendar' }));
    },
    mount: el => { keepRows(el); },
  });
  App.screen('book-fast', {
    title: 'BK4 · أقرب وقت فاضي', tab: null, parent: 'home',
    render: s => {
      const list = FAST.slice().sort((a, b) => s.b_fsort === 'time' ? a.in - b.in : D.shops[a.shop].km - D.shops[b.shop].km || a.in - b.in);
      const sv = D.svc(s.b_fsvc);
      const inTxt = m => m < 60 ? `بعد ${N(m)} د` : `بعد ${N(Math.floor(m / 60))} س${m % 60 ? ' ' + N(m % 60) + ' د' : ''}`;
      return `${UI.top('أقرب وقت فاضي')}
        <div class="pad cta-safe">
          <p class="b-lead">رتبنا كل الأوقات الفاضية اليوم في المحلات القريبة. احجز بلمسة وحدة.</p>
          <div class="b-chips" data-keep="fsvc">${['cut', 'beard', 'combo', 'kids'].map(id => UI.chip(D.svc(id).name, { on: s.b_fsvc === id, set: 'b_fsvc=' + id, icon: D.svc(id).icon })).join('')}</div>
          <div class="row between mt-12"><span class="b-count">${N(list.length)} أوقات اليوم</span>
            <div class="b-seg">${UI.chip('الأقرب وقت', { on: s.b_fsort === 'time', set: 'b_fsort=time', icon: 'clock' })}${UI.chip('الأقرب مسافة', { on: s.b_fsort === 'km', set: 'b_fsort=km', icon: 'pin' })}</div></div>
          <div class="b-fast">${list.map((x, i) => {
            const sh = D.shops[x.shop], b = brb(x.barber), set = `shop=${x.shop};barber=${x.barber};slot=${x.t};day=sat5;service=${s.b_fsvc};b_party=0`;
            return `<div class="ticket-v b-frow ${i === 0 ? 'first' : ''}"><div class="ticket-perf-v"></div>
              <div class="b-fr-main">
                ${i === 0 ? `<span class="b-kick2">${Ico('bolt', 14)}الأسرع</span>` : ''}
                <div class="row gap-12">${UI.avatar(b.art, 46)}<div class="grow"><b>${b.name}</b><small>${sh.name} · ${sh.area}</small></div></div>
                <div class="b-fr-meta"><span>${Ico('car', 14)}${N(sh.drive)} د</span><span>${Ico('pin', 14)}${N(sh.km)} كم</span><span>${N(sv.price)} د.ل</span></div>
              </div>
              <div class="b-fr-stub"><span class="b-fr-rank">${N(i + 1)}</span>${tm(x.t, 'big')}<small>${inTxt(x.in)}</small>
                <button class="btn ${i === 0 ? 'btn-primary' : 'btn-dark'} btn-s b-fr-btn"${UI.attrs({ go: 'ticket', set })}>احجز</button></div>
            </div>`;
          }).join('')}</div>
          <p class="b-note">${Ico('door', 16)}صالون الفرسان مقفل اليوم (إجازة السبت)، فما طلعش في القائمة.</p>
        </div>`;
    },
    mount: el => { keepRows(el); },
  });
})();
