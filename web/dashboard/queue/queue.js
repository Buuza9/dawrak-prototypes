/* دورك dashboard · queue: the walk-in queue with numbers (37 / 48).
   Adding a walk-in (3b / P3b → P3d) also opens from today, so that sheet lives in core/overlays.js. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head } = U;
  const A = DASH.acts;

  /* ---------- Queue ---------- */
  function qWait(i) { return (i + 1) * 12; }
  function queueTicket() {
    const w = S.queue.waiting;
    return `<div class="qticket ticket dark"><div class="qt-top">
        <div><small>في الانتظار</small><b class="num">${w.length}</b></div>
        <div><small>الانتظار تقريبًا</small><b><span class="num">~${w.length * 12}</span> <i>د</i></b></div>
        <div><small>الرقم الجاي</small><b class="num">A-${S.queue.next}</b></div></div>
      <div class="ticket-perf"></div>
      <div class="qt-bot"><span class="live-dot"></span> الحجوزات لها الأولوية في وقتها · الحضوري يدخل بين المواعيد</div></div>`;
  }
  function calledCard() {
    const q = S.queue.called; if (!q) return '';
    return `<div class="called pane"><div class="cl-num"><small>نادينا</small><b class="num">A-${q.n}</b></div>
      <div class="grow"><b>${q.name} · توجّه للكرسي</b><small>${q.pref ? 'يبي ' + barber(q.pref).short : 'أي حلاق'} · ${svc(q.svc).name}</small></div>
      <div class="cl-a"><button class="btn btn-s btn-dark" data-act="toChair">${ico('scissors', 16)} إلى الكرسي</button><button class="btn btn-s btn-ghost" data-act="skipCalled">تخطّي</button></div></div>`;
  }
  function chairs() {
    return `<div class="chairs">${S.barbers.map(br => {
      const ch = S.bookings.find(b => b.b === br.id && b.st === 'chair');
      const nb = S.bookings.filter(b => b.b === br.id && b.st === 'booked' && b.t > S.now).sort((a, b) => a.t - b.t)[0];
      return `<div class="chair pane ${ch ? 'busy' : 'free'}">${av(br, 46, ch ? 'ring' : '')}<div class="grow"><b>${br.short}</b>
        <small>${ch ? `${cust(ch.c).name.split(' ')[0]} · لين ${T(ch.t + ch.dur)}` : '<span class="ok-t">فاضي توا</span>'}</small>
        <small class="muted">${nb ? `الحجز الجاي ${T(nb.t)}` : 'ما عنده حجوزات'}</small></div>
        ${ch ? `<button class="round sm ok" data-act="done" data-id="${ch.id}" aria-label="خلص">${ico('check')}</button>` : `<span class="pill pill-mint">${ico('check', 13)} فاضي</span>`}</div>`;
    }).join('')}</div>`;
  }
  function qRows() {
    const w = S.queue.waiting;
    if (!w.length) return `<div class="empty">${ico('queue', 34)}<b>الطابور فاضي</b><small class="muted">ما فيش حد يستنى توا</small><button class="btn btn-s btn-ghost" data-open="walk-in">${ico('plus', 16)} زبون حضوري</button></div>`;
    return w.map((q, i) => `<div class="qrow ticket-row ${i === 0 ? 'first' : ''}">
      <span class="q-stub"><b class="num">A-${q.n}</b><small>${i === 0 ? 'الجاي' : 'رقم ' + (i + 1)}</small></span>
      <span class="q-body">${q.art ? av(q, 40) : av({ name: q.name }, 40)}<span><b>${q.name}</b><small>${q.pref ? 'يبي ' + barber(q.pref).short : 'أي حلاق'} · ${svc(q.svc).name} · ${q.src === 'qr' ? 'أخذ رقمه من QR' : 'عند الكاونتر'}</small></span></span>
      <span class="q-wait"><small>ينتظر من</small><b><span class="num">${S.now - q.since}</span> د</b><small>${i === 0 ? 'دوره الجاي' : 'دوره بعد ~' + i * 12 + ' د'}</small></span>
      <span class="q-act"><button class="btn btn-s btn-dark" data-act="qChair" data-n="${q.n}">${ico('scissors', 15)} إلى الكرسي</button><button class="btn btn-s btn-paper" data-act="qSkip" data-n="${q.n}">تخطّي</button></span></div>`).join('');
  }
  function upcoming() {
    const up = S.bookings.filter(b => b.st === 'booked' && b.t > S.now).sort((a, b) => a.t - b.t).slice(0, 3);
    return `<section class="pane pane-p"><div class="pane-h"><h3>${ico('calendar', 18)} حجوزات جاية لها الأولوية</h3></div>
      ${up.map(b => `<button class="row-line tap" data-open="booking" data-id="${b.id}">${av(cust(b.c), 38)}<span class="grow"><b>${cust(b.c).name}</b><small>مع ${barber(b.b).short} · ${svc(b.svc).name}</small></span>${T(b.t, 'b')}</button>`).join('')}</section>`;
  }
  function qrCard() {
    return `<section class="pane pane-p qr-card"><div class="qrc-art">${Art.qr('nader-queue', 120)}</div><div class="grow">
      <h3>خلّي الزبون ياخذ رقمه من جواله <span class="concept-tag">◇ مفهوم</span></h3>
      <p class="muted">علّق الـ QR عند الباب: يصوّره، ياخذ رقم A، ويشوف قدّامه كم واحد. ما يحتاجش تطبيق.</p>
      <div class="row-btns"><button class="btn btn-s btn-ghost" data-open="poster">${ico('printer', 16)} اطبع QR الطابور</button><button class="btn btn-s btn-paper" data-toggle="queue.qrOff">${S.queue.qrOff ? 'شغّل' : 'وقّف'} الأرقام من الجوال</button></div>
      ${S.queue.qrOff ? '<p class="note warn" style="margin-top:10px">' + ico('pause', 16) + ' الأرقام من الجوال موقفة. الحضوري ياخذ رقمه عند الكاونتر بس.</p>' : ''}</div></section>`;
  }
  DASH.screen('queue', {
    title: '37 · الطابور', item: '37, 48', nav: 'queue', tab: 'queue',
    render: () => {
      const nx = S.queue.waiting[0];
      const callBtn = nx ? `<button class="btn btn-m btn-primary" data-act="callNext">${ico('mic', 18)} نادِ التالي · ${nx.name.split(' ')[0]}</button>` : `<button class="btn btn-m btn-primary" data-open="walk-in">${ico('plus', 18)} زبون حضوري</button>`;
      return `${head('طابور الانتظار', 'الحضوري بالأرقام. نادِ التالي، ووصّله للكرسي الفاضي.', `<span class="d-only"><button class="btn btn-m btn-ghost" data-open="walk-in">${ico('plus', 18)} زبون حضوري</button></span><span class="d-only">${callBtn}</span>`)}
      <div class="q-grid"><div class="q-main">${queueTicket()}${calledCard()}
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('queue', 18)} يستنوا <small>${N(S.queue.waiting.length)}</small></h3><button class="lnk" data-open="walk-in">${ico('plus', 15)} أضف</button></div><div class="q-list">${qRows()}</div></section>
        ${upcoming()}</div>
      <div class="q-side"><section><h3 class="sec-t">الكراسي توا</h3>${chairs()}</section>${qrCard()}</div></div>
      <div class="qbar m-only">${nx ? `<button class="btn btn-primary" data-act="callNext">${ico('mic', 18)} نادِ التالي · ${nx.name.split(' ')[0]}</button>` : '<button class="btn btn-primary" data-open="walk-in">' + ico('plus', 18) + ' أضف زبون</button>'}<button class="btn btn-dark" data-open="walk-in">${ico('plus', 18)} حضوري</button></div>`;
    },
  });
  A.callNext = () => {
    const q = S.queue.waiting.shift(); if (!q) return;
    const prev = S.queue.called; if (prev) S.queue.waiting.push(prev);
    S.queue.called = q;
    DASH.toast(`نادينا A-${q.n} · ${q.name.split(' ')[0]}. ظهر على شاشة المحل`, 'mic', () => { S.queue.waiting.unshift(q); S.queue.called = prev; if (prev) S.queue.waiting.pop(); });
  };
  function seat(q) {
    const free = S.barbers.filter(br => !S.bookings.some(b => b.b === br.id && b.st === 'chair'));
    const br = (q.pref && free.find(b => b.id === q.pref)) || free[0] || S.barbers.find(b => b.id === (q.pref || 'ahmed'));
    S.bookings.forEach(b => { if (b.b === br.id && b.st === 'chair') b.st = 'done'; });
    let c = S.customers.find(x => x.name === q.name);
    if (!c) { c = { id: 'cq' + q.n, name: q.name, ph: '', visits: 1, last: 'اليوم', ns: 0, spend: 0, walk: true, art: q.art }; S.customers.push(c); }
    S.bookings.push({ id: 'bq' + q.n, code: 'D-' + (4950 + q.n), b: br.id, t: S.now, dur: svc(q.svc).dur, c: c.id, svc: q.svc, src: 'walk', st: 'chair', q: q.n });
    return br;
  }
  A.toChair = () => { const q = S.queue.called; if (!q) return; const br = seat(q); S.queue.called = null; DASH.toast(`A-${q.n} ${q.name.split(' ')[0]} في كرسي ${br.short}`, 'scissors'); };
  A.skipCalled = () => { const q = S.queue.called; if (!q) return; S.queue.called = null; S.queue.waiting.push(q); DASH.toast(`تخطّينا A-${q.n}. رجع آخر الطابور`, 'refresh', () => { S.queue.waiting.pop(); S.queue.called = q; }); };
  A.qChair = el => { const n = +el.dataset.n; const i = S.queue.waiting.findIndex(q => q.n === n); const q = S.queue.waiting.splice(i, 1)[0]; const br = seat(q); DASH.toast(`A-${n} ${q.name.split(' ')[0]} في كرسي ${br.short}`, 'scissors'); };
  A.qSkip = el => { const n = +el.dataset.n; const i = S.queue.waiting.findIndex(q => q.n === n); const q = S.queue.waiting.splice(i, 1)[0]; S.queue.waiting.push(q); DASH.toast(`A-${n} رجع آخر الطابور`, 'refresh', () => { S.queue.waiting.pop(); S.queue.waiting.splice(i, 0, q); }); };
})();
