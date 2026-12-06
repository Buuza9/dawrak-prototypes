/* View as owner: the logged reason modal and the read-only #owner-<slug> screen. */
(function () {
  const { I, esc, btn, stat, head, shopBy, openModal, closeModal, toast, barbersOf } = U;

  ACT['owner-modal'] = t => {
    const s = shopBy(t.dataset.shop);
    openModal({
      title: 'عرض اللوحة كما يراها المالك', sub: s.name,
      body: `<div class="banner">${I('shield')}<div class="grow"><b>يُسجَّل هذا العرض</b><span>اسمك، الوقت، المدة والسبب تظهر في سجل التدقيق وسجل المحل.</span></div></div>
        <div class="field"><label for="ov-r">السبب</label><select id="ov-r" class="input"><option>طلب دعم من المالك</option><option>التحقق من مشكلة تقنية</option><option>تدريب المالك عن بُعد</option><option>أخرى</option></select></div>
        <div class="field"><label for="ov-n">تفاصيل (مطلوبة)</label><textarea id="ov-n" class="input">المالك لا يرى حجوزات الغد في شاشة اليوم.</textarea></div>
        <label class="check"><input type="checkbox" checked disabled> للقراءة فقط: لا يمكن تعديل الحجوزات أو الإعدادات أثناء العرض</label>`,
      foot: btn('ابدأ العرض', 'primary', `data-act="owner-start" data-shop="${s.slug}"`, 'eye') + btn('إلغاء', 'ghost', 'data-act="close"')
    });
  };
  ACT['owner-start'] = t => {
    const r = document.getElementById('ov-r').value, n = document.getElementById('ov-n').value.trim();
    if (!n) { toast('اكتب التفاصيل أولاً', 'info'); return; }
    ST.owner = { slug: t.dataset.shop, reason: `${r}: ${n}`, start: '10:48' };
    logAudit('owner', 'عرض كمالك (بدأ)', t.dataset.shop, 'السبب: ' + ST.owner.reason + ' · للقراءة فقط');
    closeModal(); Core.returnTo = null; Core.setParams({ back: '' });
  };
  ACT['owner-end'] = t => {
    const slug = t.dataset.shop;
    logAudit('owner', 'عرض كمالك (انتهى)', slug, 'المدة 4 دقائق');
    ST.owner = null; toast('انتهى العرض وسُجّل في السجل', 'shield'); go('shop-' + slug, { tab: 'log' });
  };
  SCREENS.owner = slug => {
    const s = shopBy(slug);
    if (!s) return SCREENS.shops();
    const o = ST.owner && ST.owner.slug === slug ? ST.owner : null;
    if (!o) return { nav: 'shops', title: 'عرض كمالك', html: `${head('عرض كمالك', s.name, '', `<a data-go="shop-${s.slug}">${esc(s.name)}</a> · عرض كمالك`)}<section class="card"><div class="empty">${I('shield')} اكتب سبب العرض لتبدأ. يُسجَّل في سجل التدقيق.</div><div class="row" style="justify-content:center">${btn('ابدأ العرض', 'primary', `data-act="owner-modal" data-shop="${s.slug}"`, 'eye')}</div></section>` };
    const bk = barbersOf(s).slice(0, 4);
    const slots = D.OWNER_TODAY.slots;
    return {
      nav: 'shops', title: 'عرض كمالك',
      html: `<div class="owner-banner" role="status">${I('eye')}<div class="grow"><b>تشاهد لوحة ${s.name} كما يراها المالك · للقراءة فقط</b><div class="small">بدأ ${o.start} · ${esc(o.reason)} · يُسجَّل في سجل التدقيق</div></div><a class="btn secondary" href="../../web/dashboard/index.html#today">${I('external', 'sm')}افتح لوحة المحل الحقيقية (نموذج)</a>${btn('إنهاء العرض', 'dark', `data-act="owner-end" data-shop="${s.slug}"`, 'x')}</div>
        <div class="owner-frame">
          ${head('اليوم', `${s.name} · ${D.OWNER_TODAY.date}`, `${btn('+ حجز جديد', 'secondary', 'data-act="readonly"', 'lock')}`)}
          <div class="grid g4">${stat('حجوزات اليوم', 18, 'حجز', '6 منها من رابط الحجز')}${stat('الدخل المتوقع', 410, 'د.ل', 'تم تحصيل 160 حتى الآن')}${stat('في الطابور الآن', 3, 'زبائن', 'انتظار ~25 دقيقة')}${stat('لم يحضروا', 2, 'اليوم', 'التذكيرات أنقذت 4 مواعيد')}</div>
          <section class="card"><div class="card-h"><div class="t"><h2>جدول اليوم</h2><div class="sub">الحجوزات تظهر هنا. مشكلة المالك: حجوزات الغد لا تظهر في عرض "اليوم" (متوقع: تظهر في "الحجوزات").</div></div></div>
            <div class="sched"><span></span>${bk.map(b => `<b class="small">${b.name.replace(' · المالك', '')}</b>`).join('')}
            ${slots.map(([tm, row]) => `<span class="tm">${tm}</span>${row.slice(0, bk.length).map(c => c[0] ? `<div class="slot ${c[2]}" data-act="readonly" role="button" tabindex="0"><b>${c[0]}</b><div class="small muted">${c[1]}</div></div>` : '<span></span>').join('')}`).join('')}</div></section>
        </div>`
    };
  };
  /* Opened from a shop (#owner-<slug>?back=shop-<slug>): ask for the logged reason before showing anything. */
  Core.enter('owner', slug => { if (shopBy(slug) && !(ST.owner && ST.owner.slug === slug)) ACT['owner-modal']({ dataset: { shop: slug } }); });
  ACT.readonly = () => toast('وضع القراءة فقط: لا يمكن التعديل أثناء العرض كمالك', 'lock');
})();
