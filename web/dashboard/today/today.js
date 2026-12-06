/* دورك dashboard · today: the day at a glance (35 desktop / 46 phone).
   The sheets it opens (booking detail, record a no-show, walk-in, quick add) are opened from other
   pages too, so they live in core/overlays.js. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, srcTag, stPill, barber, svc, cust, head, live, lateOf, KIND, ago } = U;
  const A = DASH.acts;
  DASH.state({
    tb: 'all',                       // phone: barber filter
    showDone: false,                 // phone: show the bookings that are over
  });
  const price = b => svc(b.svc).price;

  /* ---------- Today ---------- */
  const PX = 1.5, H0 = 10 * 60, H1 = 21 * 60;
  function kpis() {
    const L = live(), done = L.filter(b => b.st === 'done').length, rest = L.filter(b => ['booked', 'chair', 'pending'].includes(b.st)).length;
    const rev = L.filter(b => b.st !== 'noshow').reduce((s, b) => s + price(b), 0);
    const got = L.filter(b => b.st === 'done').reduce((s, b) => s + price(b), 0);
    const ns = S.bookings.filter(b => b.st === 'noshow');
    const w = S.queue.waiting.length;
    return `<div class="kpis">
      <button class="kpi pane" data-go="bookings"><span class="kpi-i">${ico('calendar', 20)}</span><small>حجوزات اليوم</small><b class="num">${L.length}</b><em>${N(done)} خلصت · ${N(rest)} باقية</em></button>
      <button class="kpi pane" data-go="reports"><span class="kpi-i">${ico('wallet', 20)}</span><small>الدخل المتوقع</small><b>${P(rev)}</b><em>${P(got)} من اللي خلصوا</em></button>
      <button class="kpi pane hi" data-go="queue"><span class="kpi-i">${ico('queue', 20)}</span><small>الطابور توا</small><b class="num">${w}</b><em>انتظار ~ ${N(w * 12)} د · الجاي ${N("A-" + S.queue.next)}</em></button>
      <button class="kpi pane" data-go="customers" data-set="cu.f=ns"><span class="kpi-i al">${ico('xCircle', 20)}</span><small>غياب اليوم</small><b class="num">${ns.length}</b><em>${ns.length ? cust(ns[0].c).name.split(' ')[0] + (ns.length > 1 ? ' + ' + (ns.length - 1) : '') + ' · الرابط يحسبها' : 'ما فيش غياب'}</em></button>
    </div>`;
  }
  function block(b) {
    const c = cust(b.c), s = svc(b.svc), h = b.dur * PX - 4;
    const kind = b.st === 'chair' ? 'chair' : b.st === 'noshow' ? 'noshow' : b.st === 'done' ? 'done' : b.st === 'pending' ? 'pending' : b.src === 'walk' ? 'walk' : 'booked';
    const late = lateOf(b);
    return `<button class="blk blk-${kind} ${h < 30 ? 'tiny' : ''}" style="top:${(b.t - H0) * PX + 2}px;height:${h}px" data-open="booking" data-id="${b.id}">
      <span class="blk-t">${T(b.t)}${b.src === 'walk' ? ` · ${N("A-" + b.q)}` : ''}${late ? ` <i class="blk-late">متأخر ${N(late.mins)} د</i>` : ''}</span>
      <span class="blk-n">${c.name}</span>${h > 44 ? `<span class="blk-s">${s.name}</span>` : ''}
      ${kind === 'pending' ? '<span class="blk-q">؟</span>' : kind === 'chair' ? `<span class="blk-q">${ico('scissors', 13)}</span>` : ''}</button>`;
  }
  function schedule() {
    const hours = []; for (let t = H0; t <= H1; t += 60) hours.push(t);
    const cols = S.barbers.map(br => {
      const bs = S.bookings.filter(b => b.b === br.id && b.st !== 'cancelled');
      const ks = S.blocks.filter(k => k.dayKey === 0 && k.who === br.id);
      const inChair = bs.find(b => b.st === 'chair'); const nf = U.nextFree(br.id);
      return { br, bs, ks, inChair, nf };
    });
    return `<section class="pane sched">
      <div class="pane-h"><h3>جدول اليوم <small>${N(10)} ص – ${N(9)} م</small></h3>
        <div class="legend"><i class="lg-booked"></i>محجوز<i class="lg-chair"></i>في الكرسي<i class="lg-walk"></i>حضوري<i class="lg-noshow"></i>غياب<i class="lg-blocked"></i>وقت موقوف</div>
        <button class="lnk" data-go="block">${ico('pause', 16)} إيقاف وقت</button></div>
      <div class="sc-head"><span></span>${cols.map(({ br, inChair, nf }) => `<button class="sc-b" data-go="team">${av(br, 38)}<span><b>${br.short}</b><small>${inChair ? `في الكرسي: ${cust(inChair.c).name.split(' ')[0]}` : `فاضي ${nf ? 'من ' + Tx(nf) : ''}`}</small></span>${inChair ? '<span class="live-dot"></span>' : ''}</button>`).join('')}</div>
      <div class="sc-scroll"><div class="sc-body" style="height:${(H1 - H0) * PX + 8}px">
        <div class="sc-gut">${hours.map(t => `<span style="top:${(t - H0) * PX}px">${T(t)}</span>`).join('')}</div>
        ${cols.map(({ br, bs, ks }) => `<div class="sc-col">${hours.map(t => `<i class="hl" style="top:${(t - H0) * PX}px"></i>`).join('')}
          ${ks.map(k => `<button class="blk blk-blocked" style="top:${(k.from - H0) * PX + 2}px;height:${(k.to - k.from) * PX - 4}px" data-go="block"><span class="blk-t">${T(k.from)} – ${T(k.to)}</span><span class="blk-n">${ico('pause', 13)} ${k.label}</span></button>`).join('')}
          ${bs.map(block).join('')}</div>`).join('')}
        <div class="now" style="top:${(S.now - H0) * PX}px"><span>توا ${T(S.now)}</span></div>
      </div></div></section>`;
  }
  function lateCard(compact) {
    const a = S.activity.find(x => x.kind === 'late');
    if (!a) return '';
    const b = U.bk(a.bk), c = cust(b.c);
    if (a.res) return `<div class="late done">${ico('checkCircle', 20)}<span>${a.res === 'keep' ? `خلّينا دور ${c.name.split(' ')[0]} · نستنوه لين ${Tx(b.t + a.mins)}` : `حرّكنا ${c.name.split(' ')[0]} لـ ${Tx(b.t)} وبعثناله رسالة`}</span><button class="lnk" data-open="booking" data-id="${b.id}">الحجز ${ico('chevL', 14)}</button></div>`;
    return `<div class="late">
      <div class="late-top">${av(c, 42)}<div class="grow"><b>${c.name} متأخر ${N(a.mins)} د</b><small>موعده ${T(b.t)} مع ${barber(b.b).short} · بعتها من الرابط قبل ${N(S.now - a.at)} د</small></div><span class="pill pill-soft">${ico('timer', 13)} تأخير</span></div>
      <div class="late-a"><button class="btn btn-s btn-dark" data-act="lateKeep" data-a="${a.id}">${ico('check', 16)} خلّي دوره</button><button class="btn btn-s btn-ghost" data-act="lateMove" data-a="${a.id}">${ico('swap', 16)} حرّكه لبعد</button></div></div>`;
  }
  function needs() {
    const pend = S.bookings.filter(b => b.st === 'pending'), chair = S.bookings.filter(b => b.st === 'chair');
    return `<section class="pane pane-p needs"><div class="pane-h"><h3>${ico('hourglass', 18)} يحتاج منك</h3><small class="muted">${N(pend.length + chair.length)}</small></div>
      ${pend.map(b => `<div class="nd"><button class="nd-b tap" data-open="booking" data-id="${b.id}">${av(cust(b.c), 36)}<span><b>${cust(b.c).name}</b><small>${T(b.t)} مع ${barber(b.b).short} · وقته فات</small></span></button>
        <button class="round sm no" data-open="no-show" data-id="${b.id}" aria-label="غياب">${ico('x')}</button><button class="round sm ok" data-act="done" data-id="${b.id}" aria-label="تم">${ico('check')}</button></div>`).join('')}
      ${chair.map(b => `<div class="nd"><button class="nd-b tap" data-open="booking" data-id="${b.id}">${av(cust(b.c), 36)}<span><b>${cust(b.c).name}</b><small>في الكرسي عند ${barber(b.b).short} · لين ${T(b.t + b.dur)}</small></span></button>
        <button class="round sm ok" data-act="done" data-id="${b.id}" aria-label="تم">${ico('check')}</button></div>`).join('')}
      ${!pend.length && !chair.length ? '<p class="muted empty-s">كل شي متسجّل. ما فيش حاجة تستنى.</p>' : ''}</section>`;
  }
  function miniQueue() {
    const w = S.queue.waiting;
    return `<section class="pane pane-p"><div class="pane-h"><h3>${ico('queue', 18)} الطابور توا</h3><button class="lnk" data-go="queue">افتح ${ico('chevL', 14)}</button></div>
      <div class="mq">${w.map(q => `<button class="mq-n" data-go="queue"><b class="num">A-${q.n}</b><small>${q.name.split(' ')[0]}</small></button>`).join('')}<button class="mq-n add" data-open="walk-in">${ico('plus', 18)}<small>حضوري</small></button></div></section>`;
  }
  function miniFeed() {
    return `<section class="pane pane-p"><div class="pane-h"><h3>${ico('bell', 18)} آخر النشاط</h3><button class="lnk" data-go="activity">الكل ${ico('chevL', 14)}</button></div>
      ${S.activity.filter(a => a.kind !== 'late').slice(0, 3).map(a => `<button class="row-line tap" data-go="activity"><span class="row-ico">${ico(KIND[a.kind][0], 18)}</span><span class="grow"><b>${a.text}</b><small>قبل ${ago(a.at)}</small></span></button>`).join('')}</section>`;
  }

  function phoneToday() {
    const L = live(), done = L.filter(b => b.st === 'done').length, rest = L.filter(b => ['booked', 'chair', 'pending'].includes(b.st)).length;
    const list = S.tb === 'all' ? S.barbers : S.barbers.filter(b => b.id === S.tb);
    return `<div class="pt-stats pane">
        <button data-go="bookings"><b class="num">${done}</b><small>خلصت</small></button>
        <button data-go="bookings"><b class="num">${rest}</b><small>باقية</small></button>
        <button data-go="queue"><b class="num">${S.queue.waiting.length}</b><small>في الطابور</small></button>
        <button data-go="reports"><b>${P(L.filter(b => b.st !== 'noshow').reduce((s, b) => s + price(b), 0))}</b><small>متوقع</small></button></div>
      ${lateCard(true)}
      <div class="chips">${['all', ...S.barbers.map(b => b.id)].map(id => `<button class="chip ${S.tb === id ? 'on' : ''}" data-set="tb=${id}">${id === 'all' ? 'الكل' : av(barber(id), 28) + barber(id).short}</button>`).join('')}</div>
      ${list.map(br => {
        const rows = [];
        const items = S.bookings.filter(b => b.b === br.id && b.st !== 'cancelled').map(b => ({ t: b.t, b }))
          .concat(S.blocks.filter(k => k.dayKey === 0 && k.who === br.id).map(k => ({ t: k.from, k }))).sort((a, b) => a.t - b.t);
        let nowDone = false;
        const past = items.filter(it => it.b && ['done', 'noshow'].includes(it.b.st));
        if (past.length) rows.push(`<button class="past-tg" data-toggle="showDone">${ico(S.showDone ? 'chevU' : 'chevD', 16)} ${S.showDone ? 'خبّي' : 'شوف'} اللي خلصوا <span class="num">${past.filter(x => x.b.st === 'done').length}</span>${past.some(x => x.b.st === 'noshow') ? ` · غياب <span class="num">${past.filter(x => x.b.st === 'noshow').length}</span>` : ''}</button>`);
        items.forEach(it => {
          if (!S.showDone && past.includes(it)) return;
          if (!nowDone && it.t > S.now) { rows.push(`<div class="nowrow"><span>توا ${T(S.now)}</span></div>`); nowDone = true; }
          rows.push(it.b ? U.trow(it.b) : `<button class="trow blocked tap" data-go="block"><span class="tr-stub">${T(it.k.from)}<small>لين ${T(it.k.to)}</small></span><span class="tr-body"><b>${ico('pause', 15)} ${it.k.label}</b><small>وقت موقوف · ما ينحجزش</small></span></button>`);
        });
        if (!nowDone) rows.push(`<div class="nowrow"><span>توا ${T(S.now)}</span></div>`);
        const ch = S.bookings.find(b => b.b === br.id && b.st === 'chair'); const nf = U.nextFree(br.id);
        return `<section class="bsec"><div class="bsec-h">${av(br, 44, ch ? 'ring' : '')}<div class="grow"><b>${br.name}</b><small>${ch ? `<span class="live-dot"></span> في الكرسي: ${cust(ch.c).name} · لين ${T(ch.t + ch.dur)}` : 'فاضي توا'}</small>${nf ? `<small>أول وقت فاضي ${T(nf)}</small>` : ''}</div></div>${rows.join('')}</section>`;
      }).join('')}`;
  }

  DASH.screen('today', {
    title: '35 · اليوم', item: '35, 46', nav: 'today', tab: 'today',
    render: () => `<div class="d-only">${head(`مساء الخير يا نادر ${ico('sun', 22)}`, `السبت ${N(5)} ديسمبر · ${N(live().length)} حجز · ${N(3)} حلاقين شغالين اليوم`, `<button class="btn btn-m btn-paper" data-go="bookings">${ico('list', 18)} كل الحجوزات</button>`)}
        ${kpis()}<div class="today-grid">${schedule()}<div class="today-side">${lateCard()}${needs()}${miniQueue()}${miniFeed()}</div></div></div>
      <div class="m-only">${phoneToday()}</div>`,
    mount(v, first) { const sc = v.querySelector('.sc-scroll'); if (sc && first) sc.scrollTop = (S.now - H0) * PX - 190; },
  });
})();
