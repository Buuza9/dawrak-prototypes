/* shop/ data: only this feature reads it */
D.shopData = {
  SHOP_TABS: ['shop', 'shop-team', 'shop-photos', 'shop-hours', 'shop-photo', 'shop-call', 'shop-share'],
  GROUPS: [
    { id: 'hair', name: 'قص الشعر', items: ['cut', 'kids'] },
    { id: 'beard', name: 'الذقن والحلاقة', items: ['beard', 'full'] },
    { id: 'combo', name: 'باقات', items: ['combo'] },
  ],
  PHOTOS: [
    { k: 'fade', v: 0, by: 0, cap: 'تدريج منخفض' },
    { k: 'interior', by: -1, cap: 'المحل من جوّا' },
    { k: 'beard', v: 0, by: 1, cap: 'ذقن مدرّجة' },
    { k: 'fade', v: 2, by: 2, cap: 'تدريج خفيف' },
    { k: 'fade', v: 1, by: 0, cap: 'كيرلي مع تدريج' },
    { k: 'storefront', by: -1, cap: 'واجهة المحل' },
    { k: 'fade', v: 3, by: 1, cap: 'قصّة كلاسيك' },
    { k: 'beard', v: 1, by: 0, cap: 'تحديد ذقن' },
  ],
  BUSY: { today: [2, 3, 4, 5, 2, 1, 1, 2, 4, 6, 7, 5], fri: [3, 4, -1, -1, 2, 5, 6, 7, 7, 6, 5, 4] },
  SPEC: { nader: ['تدريج', 'قصّات كلاسيك', 'تحديد ذقن', 'كيرلي'], salem: ['ذقن مدرّجة', 'حلاقة بالموس', 'فوطة سخونة'], ahmed: ['قصّات أطفال', 'تدريج خفيف', 'صبور مع الصغار'],
    omar: ['حلاقة كاملة', 'كلاسيك'], taha: ['تدريج حديث', 'تصفيف'], yusuf: ['ستايل شبابي', 'تدريج'], malik: ['ذقن', 'تحديد'] },
  BPH: { nader: [['fade', 0], ['fade', 1], ['beard', 1], ['fade', 3], ['fade', 2], ['beard', 0]], salem: [['beard', 0], ['beard', 1], ['fade', 3], ['fade', 0], ['fade', 2], ['fade', 1]] },
};
