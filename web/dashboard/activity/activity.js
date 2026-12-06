/* دورك dashboard · activity (72): bookings from the link, cancellations, late messages, the queue. */
(function () {
  const { S, ico, Tx, N, cust, head, KIND, ago } = U;
  const A = DASH.acts;
  DASH.state({ af: 'all' });          // filter tab

  function feedItem(a) {
    if (a.kind === 'late') {
      const b = U.bk(a.bk), c = cust(b.c);
      return `<div class="feed-i late-i ${a.unread ? 'unread' : ''}"><span class="fi-ico k-late">${ico('timer', 20)}</span><div class="grow">
        <div class="fi-top"><b>${a.text}</b><small>قبل ${ago(a.at)}</small></div><small class="fi-sub">${a.sub}</small>
        <div class="fi-msg">"${c.name.split(' ')[0]}: جاي في الطريق، متأخر شوية. سامحوني"</div>
        ${a.res ? `<span class="pill pill-mint">${ico('check', 13)} ${a.res === 'keep' ? 'خلّينا دوره' : 'تحرّك لـ ' + Tx(b.t) + ' وانبعتله SMS'}</span>` :
        `<div class="late-a"><button class="btn btn-s btn-dark" data-act="lateKeep" data-a="${a.id}">${ico('check', 16)} خلّي دوره</button><button class="btn btn-s btn-ghost" data-act="lateMove" data-a="${a.id}">${ico('swap', 16)} حرّكه لبعد</button><button class="lnk" data-open="booking" data-id="${b.id}">الحجز</button></div>`}</div></div>`;
    }
    const b = a.bk ? U.bk(a.bk) : a.codeOf ? S.bookings.find(x => x.c === a.codeOf) : null;
    const tgt = b ? `data-open="booking" data-id="${b.id}"` : a.cust ? `data-go="customers" data-set="cu.sel=${a.cust}"` : `data-go="${a.go || 'bookings'}"`;
    return `<button class="feed-i tap ${a.unread ? 'unread' : ''}" ${tgt}><span class="fi-ico k-${a.kind}">${ico(KIND[a.kind][0], 20)}</span><span class="grow"><span class="fi-top"><b>${a.text}</b><small>قبل ${ago(a.at)}</small></span><small class="fi-sub">${a.sub}</small></span>${ico('chevL', 18)}</button>`;
  }
  DASH.screen('activity', {
    title: '72 · النشاط', item: '72', nav: null, tab: null, sub: true, back: 'today', ptitle: 'النشاط',
    render: () => {
      const f = S.af, fl = { all: () => true, new: a => a.kind === 'new', cancel: a => a.kind === 'cancel', late: a => a.kind === 'late', queue: a => a.kind === 'queue' };
      const items = S.activity.filter(fl[f]).sort((a, b) => (b.kind === 'late' && !b.res) - (a.kind === 'late' && !a.res) || b.at - a.at);
      return `${head('النشاط', 'الحجوزات من الرابط، الإلغاءات، ورسائل التأخير من الزبائن', `<button class="btn btn-s btn-paper" data-act="readAll">${ico('check', 16)} علّم الكل مقروء</button>`)}
      <div class="utabs">${[['all', 'الكل'], ['new', 'حجوزات'], ['cancel', 'إلغاءات'], ['late', 'تأخير'], ['queue', 'الطابور']].map(([k, l]) => `<button class="utab ${f === k ? 'on' : ''}" data-set="af=${k}">${l}</button>`).join('')}</div>
      <div class="act-grid"><div class="feed">${items.length ? items.map(feedItem).join('') : `<div class="empty">${ico('bell', 34)}<b>ما فيش حاجة هنا اليوم</b><button class="btn btn-s btn-ghost" data-set="af=all">شوف الكل</button></div>`}</div>
      <aside class="d-only"><section class="pane pane-p"><div class="pane-h"><h3>اليوم بالأرقام</h3></div>
        <div class="kv"><span>حجوزات من الرابط</span><b class="num">${S.bookings.filter(b => b.src === 'link').length}</b></div>
        <div class="kv"><span>إلغاءات</span><b class="num">${S.bookings.filter(b => b.st === 'cancelled').length}</b></div>
        <div class="kv"><span>رسائل تأخير</span><b class="num">1</b></div>
        <div class="kv"><span>رسائل SMS انبعتت اليوم</span><b class="num">9</b></div>
        <button class="btn btn-s btn-paper btn-block" style="margin-top:12px" data-go="reminders">${ico('sms', 16)} إعدادات التذكير</button></section>
        <p class="note" style="margin-top:14px">${ico('info', 18)} الزبون يقدر يبعت "متأخر" من التطبيق أو من رابط الحجز. انت تقرر: تخلّي دوره ولا تحرّكه.</p></aside></div>`;
    },
    mount() { setTimeout(() => { S.activity.forEach(a => { if (a.kind !== 'late') a.unread = false; }); }, 50); },
  });
  A.readAll = () => { S.activity.forEach(a => { a.unread = false; }); DASH.toast('تمام · الكل مقروء', 'check'); };
})();
