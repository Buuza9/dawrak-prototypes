/* دورك dashboard · reminders (44): channels, timing and the SMS texts with a live preview. */
(function () {
  const { S, D, ico, T, Tx, P, N, av, barber, svc, cust, head, stPill } = U;
  const A = DASH.acts;
  DASH.state({ rem: { push: true, sms: true, when: '1h', conf: 'مرحبتين {الاسم}، دورك {الوقت} في استوديو نادر. للإلغاء: dawrak.ly/n', rem: 'تذكير: دورك اليوم {الوقت} مع {الحلاق}. نستنوك! استوديو نادر' } });

  /* ---------- 44 · Reminders ---------- */
  const VARS = ['{الاسم}', '{الوقت}', '{الحلاق}', '{المحل}'];
  const fill = t => t.replace(/{الاسم}/g, 'خالد').replace(/{الوقت}/g, '3:00 م').replace(/{الحلاق}/g, 'نادر').replace(/{المحل}/g, 'استوديو نادر');
  const counter = t => { const n = fill(t).length; return `<span class="cnt ${n > 70 ? 'over' : ''}" data-cnt><span class="num">${n}</span>/<span class="num">70</span>${n > 70 ? ' · تتحسب رسالتين' : ' · رسالة وحدة'}</span>`; };
  function tpl(key, title, sub) {
    return `<div class="tpl"><div class="tpl-h"><b>${title}</b><small>${sub}</small>${counter(S.rem[key])}</div>
      <textarea rows="3" data-input="remTpl" data-k="${key}" aria-label="${title}">${U.esc(S.rem[key])}</textarea>
      <div class="chips wrap">${VARS.map(v => `<button class="chip sm" data-act="remVar" data-k="${key}" data-v="${v}">${ico('plus', 14)} ${v.slice(1, -1)}</button>`).join('')}<button class="chip sm" data-act="remReset" data-k="${key}">${ico('refresh', 14)} الأصلي</button></div></div>`;
  }
  const DEF = { conf: S.rem.conf, rem: S.rem.rem };
  DASH.screen('reminders', {
    title: '44 · التذكيرات', item: '44', nav: 'reminders', tab: 'more', sub: true, hint: true, ptitle: 'التذكيرات',
    render: () => `${head('التذكيرات والرسائل', 'تذكير واحد قبل الموعد يقلل الغياب. إشعار التطبيق مجاني، الـ SMS من باقتك.', `<button class="btn btn-m btn-primary d-only" data-toast="انحفظت إعدادات التذكير" data-icon="checkCircle">${ico('check', 18)} احفظ</button>`)}
      <div class="rem-grid"><div class="rem-main">
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('bell', 18)} القنوات</h3></div>
          <div class="row-line"><span class="row-ico">${ico('bell', 18)}</span><span class="grow"><b>إشعار في التطبيق <span class="pill pill-mint">مجاني</span></b><small>لحجوزات التطبيق</small></span>${U.toggle('rem.push', S.rem.push, 'إشعار')}</div>
          <div class="row-line"><span class="row-ico">${ico('sms', 18)}</span><span class="grow"><b>رسالة SMS</b><small>لحجوزات الرابط والتلفون بس · من باقتك (${N(S.sms.used + "/" + S.sms.cap)})</small></span>${U.toggle('rem.sms', S.rem.sms, 'SMS')}</div>
          ${S.rem.sms ? '' : `<p class="note warn">${ico('alert', 16)} بدون SMS، زبائن الرابط ما يوصلهمش تأكيد ولا تذكير.</p>`}</section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('clock', 18)} وقت التذكير</h3></div>
          <div class="seg">${[['1h', 'ساعة قبل'], ['3h', '3 ساعات قبل'], ['night', 'الليلة اللي قبل (8 م)']].map(([k, l]) => `<button class="${S.rem.when === k ? 'on' : ''}" data-set="rem.when=${k}">${l.replace(/(\d+)/, '<span class="num">$1</span>')}</button>`).join('')}</div>
          <p class="muted small-note">تذكير واحد بس لكل حجز. نفس اللي مكتوب في تذكرة الرابط.</p></section>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('edit', 18)} نص الرسائل</h3><small class="muted">العربي: ${N(70)} حرف = رسالة وحدة</small></div>
          ${tpl('conf', 'تأكيد الحجز', 'لحجوزات الرابط بس')}${tpl('rem', 'التذكير', 'قبل الموعد')}</section>
        <button class="btn btn-primary btn-block m-only" data-toast="انحفظت إعدادات التذكير" data-icon="checkCircle">${ico('check', 18)} احفظ</button></div>
      <aside class="rem-side d-only"><div class="phone-prev"><div class="pp-top"><span>رسائل</span><b>Dawrak</b></div><div class="pp-body"><small>اليوم 2:00 م</small><div class="bubble" data-prev="rem">${U.esc(fill(S.rem.rem))}</div><small>أمس 9:14 م</small><div class="bubble" data-prev="conf">${U.esc(fill(S.rem.conf))}</div></div></div>
        <section class="pane pane-p"><div class="pane-h"><h3>${ico('chart', 18)} توقع الشهر</h3></div><div class="kv"><span>تأكيدات الرابط</span><b class="num">~90</b></div><div class="kv"><span>تذكيرات</span><b class="num">~130</b></div><div class="kv"><span>المجموع</span><b><span class="num">~220</span> من <span class="num">${S.sms.cap}</span></b></div>
          ${S.sms.cap < 220 ? `<p class="note yel" style="margin-top:10px">${ico('info', 16)}<span>ممكن تحتاج ${N(100)} رسالة زيادة. <button class="lnk" data-go="plan">الباقة</button></span></p>` : ''}</section></aside></div>`,
  });
  A.remTpl = el => {
    const k = el.dataset.k; S.rem[k] = el.value;
    const c = el.closest('.tpl').querySelector('[data-cnt]'); c.outerHTML = counter(el.value);
    const p = document.querySelector(`[data-prev="${k}"]`); if (p) p.textContent = fill(el.value);
  };
  A.remVar = el => { const k = el.dataset.k; S.rem[k] = (S.rem[k] + ' ' + el.dataset.v).trim(); };
  A.remReset = el => { S.rem[el.dataset.k] = DEF[el.dataset.k]; DASH.toast('رجع النص الأصلي', 'refresh'); };
})();
