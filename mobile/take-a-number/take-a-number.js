/* دورك customer app · take-a-number/: take a number remotely, live number, your turn.
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { N, fmt, brb, page } = UI.kit;
  App.defaults({
    b_num: 3,
    b_nsvc: 'cut',
    b_nbarber: 'any',
  });
  App.act('b-adv', () => {
    S.b_num = Math.max(0, S.b_num - 1);
    if (S.b_num === 0) { App.go('number-turn'); return; }
    App.toast(S.b_num === 1 ? 'دورك جاي! اطلع توا' : 'تقدّم الطابور، قدّامك ' + S.b_num, 'queue');
    App.render();
  });
  /* ---------- take a number remotely (Q1–Q3) ---------- */
  App.screen('number', {
    title: 'Q1 · خذ رقم عن بعد', tab: null, parent: 'home',
    render: s => {
      const sh = D.shops.nader;
      const chairs = [{ n: 1, b: 'nader', num: 'A-11', st: 'يقص توا', p: 60 }, { n: 2, b: 'salem', num: 'A-10', st: 'يخلص بعد 10 د', p: 85 }, { n: 3, b: 'ahmed', num: null, st: 'فاضي توا', p: 0 }];
      const wait = [{ k: 'A-12', t: 'رقم' }, { k: '3:00', t: 'موعد' }, { k: 'A-13', t: 'رقم' }];
      return page(`${UI.top('خذ رقم')}
        <div class="pad">
          <button class="b-bk-shop"${UI.attrs({ go: 'shop', set: 'shop=nader' })}>${UI.art('interior', sh.interior, 'b-bk-ph')}<span class="grow"><b>${sh.name}</b><small>${sh.area} · ${N(sh.km)} كم</small></span>${UI.pill('مفتوح توا', 'mint')}</button>
          <div class="b-qboard">
            <div class="row between"><span class="b-qb-k"><span class="live-dot"></span>الطابور مباشر</span><span class="b-qb-upd">تحدّث توا</span></div>
            <div class="b-qb-big"><div><b>${N(3)}</b><small>يستنوا</small></div><div><b>≈ ${N(25)}</b><small>دقيقة</small></div><div><b>A-14</b><small>رقمك الجاي</small></div></div>
            <div class="b-chairs">${chairs.map(c => `<div class="b-chair ${c.num ? '' : 'free'}">${UI.avatar(brb(c.b).art, 36)}<div class="grow"><b>كرسي ${N(c.n)} · ${brb(c.b).short}</b><small>${c.num ? `<span class="num">${c.num}</span> · ` : ''}${c.st}</small>${c.num ? `<span class="b-prog"><i style="width:${c.p}%"></i></span>` : ''}</div></div>`).join('')}</div>
            <div class="b-wline"><small>قدّامك:</small>${wait.map(w => `<span class="b-wt ${w.t === 'موعد' ? 'appt' : ''}">${w.t === 'موعد' ? Ico('calendar', 12) + N(w.k) : N(w.k)}</span>`).join('')}<span class="b-wt you">انت؟</span></div>
          </div>
          <h2 class="b-h">شن تبي؟</h2>
          <div class="b-chips">${['cut', 'beard', 'combo', 'kids'].map(id => UI.chip(D.svc(id).name, { on: s.b_nsvc === id, set: 'b_nsvc=' + id, icon: D.svc(id).icon })).join('')}</div>
          <h2 class="b-h">مع مين؟</h2>
          <div class="b-chips">${UI.chip('أول واحد يفضى', { on: s.b_nbarber === 'any', set: 'b_nbarber=any', icon: 'bolt' })}${['nader', 'salem', 'ahmed'].map(id => UI.chip(brb(id).short, { on: s.b_nbarber === id, set: 'b_nbarber=' + id })).join('')}</div>
          ${s.b_nbarber !== 'any' ? `<p class="b-note">${Ico('info', 16)}مع ${brb(s.b_nbarber).short} بالذات ممكن تستنى أكثر شوية.</p>` : ''}
          <div class="b-rule"><div class="row between"><b>${Ico('alert', 18)}القاعدة</b>${UI.conceptTag('مفهوم: المحل يفعّلها')}</div>
            <p>لازم توصل قبل ما يجي دورك بـ ${N(10)} دقايق. لو ما وصلتش، دورك يمشي للي بعدك وتقدر تاخذ رقم جديد.</p></div>
          <button class="b-two-link"${UI.attrs({ go: 'book', set: 'shop=nader' })}>${Ico('calendar')}<span class="grow"><b>تبي وقت مضبوط بدل؟</b><small>احجز موعد وما تستناش</small></span>${Ico('chevL')}</button>
        </div>`, UI.btn('خذ رقم', { go: 'number-live', set: 'b_num=3', icon: 'ticket' }));
    },
  });
  App.screen('number-live', {
    title: 'Q2 · رقمك A-14 — الطابور مباشر', tab: null, parent: 'number',
    render: s => {
      const n = s.b_num, etaM = [0, 8, 16, 25][n] ?? n * 8, leave = Math.max(0, etaM - 10);
      const served = 3 - n;
      return page(`${UI.top('رقمك', { back: 'number' })}
        <div class="pad">
          <div class="ticket dark b-nt" style="--cut:64%"><div class="ticket-perf"></div>
            <div class="b-nt-top">
              <div class="row between"><span class="b-nt-shop">${UI.avatar('nader', 28)}استوديو نادر</span><span class="b-nt-live"><span class="live-dot"></span>مباشر</span></div>
              <div class="b-nt-num">A-14</div>
              <div class="b-nt-ahead">قدّامك <b class="num">${n}</b></div>
              <div class="b-dotsq">${[0, 1, 2].map(i => `<i class="${i < served ? 'done' : ''}">${i < served ? Ico('check', 12) : ''}</i>`).join('')}<i class="you">انت</i></div>
            </div>
            <div class="b-nt-bot">
              <div><small>دورك تقريبًا</small><b>≈ ${N(etaM)} د</b></div>
              <div><small>${leave ? 'اطلع بعد' : 'اطلع'}</small><b>${leave ? `${N(leave)} د` : 'توا!'}</b></div>
              <div><small>الطريق</small><b>${N(5)} د ${Ico('car', 14)}</b></div>
            </div>
          </div>
          ${n === 1 ? `<div class="b-alertbar">${Ico('bell', 18)}<b>دورك جاي! اطلع توا، قدّامك واحد بس</b></div>` : ''}
          <div class="b-map card">${Art.map({})}<span class="b-map-me"></span><span class="b-map-shop">${Ico('scissors', 14)}</span><span class="b-map-lbl">${N(1.5)} كم · ${N(5)} د بالسيارة</span></div>
          <div class="b-steps">
            ${[['خذيت رقم', N('A-14') + ' · ' + N('2:41') + ' م', true], ['اطلع من الحوش', leave ? `بعد ${leave} د تقريبًا` : 'توا', n <= 1], ['وصلت المحل', 'قبل دورك بـ 10 د', false], ['على الكرسي', 'مع أول حلاق يفضى', false]]
              .map(([t, sub, on], i) => `<div class="b-step ${on ? 'on' : ''}"><i>${on ? Ico('check', 12) : N(i + 1)}</i><span><b>${t}</b><small>${sub.includes('<') ? sub : fmt(sub)}</small></span></div>`).join('')}
          </div>
          <button class="b-demo" data-act="b-adv">${Ico('play', 16)}قدّم الطابور <small>(تجربة)</small></button>
          <p class="b-note">${Ico('info', 16)}لازم توصل قبل ما يجي دورك بـ ${N(10)} دقايق.</p>
        </div>`, `<button class="btn btn-danger btn-block"${UI.attrs({ go: 'number', toast: 'تم إلغاء رقمك A-14' })}>${Ico('x')}<span>ألغي رقمي</span></button>`);
    },
  });
  App.screen('number-turn', {
    title: 'Q3 · دورك!', tab: null, dark: true, light: true, parent: 'number',
    render: s => page(`${UI.top('', { back: 'number-live' })}
      <div class="pad b-turn">
        <div class="b-rings"><i></i><i></i><i></i></div>
        <div class="ticket yellow b-tt" style="--cut:70%"><div class="ticket-perf"></div>
          <div class="b-tt-top"><span class="b-tt-k">${Art.mark(22, '#13453b', '#e6b13a')}دورك!</span><div class="b-tt-num">A-14</div>
            <div class="b-tt-to">${UI.avatar('salem', 54)}<span><b>تعال للكرسي ${N(2)}</b><small>عند سالم الزوي</small></span></div></div>
          <div class="b-tt-bot"><span>${Ico('timer', 16)}عندك</span><b class="num" data-cd>5:00</b><span>دقايق توصل</span></div>
        </div>
        <p class="b-turn-p">سالم فضى وينتظرك. لو ما وصلتش في الوقت، دورك يمشي للي بعدك.</p>
        <button class="b-late"${UI.attrs({ toast: 'بلّغنا سالم: جاي خلال 5 دقايق' })}>${Ico('clock', 16)}متأخر شوية؟ قول لسالم</button>
      </div>`, `<button class="btn btn-paper btn-block b-arrive"${UI.attrs({ go: 'chair', set: 'barber=salem' })}>${Ico('checkCircle')}<span>وصلت، أنا عند الكرسي</span></button>`),
    mount: el => {
      let left = 300; const cd = el.querySelector('[data-cd]');
      const t = setInterval(() => { left = Math.max(0, left - 1); if (cd) cd.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; }, 1000);
      return () => clearInterval(t);
    },
  });
})();
