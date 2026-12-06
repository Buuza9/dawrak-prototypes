/* دورك customer app: sample data (Tripoli, Libya). Today in the prototype is السبت 5 ديسمبر 2026. */
window.D = (function () {
  const services = [
    { id: 'cut',   name: 'قص شعر',       mins: 30, price: 25, icon: 'scissors' },
    { id: 'beard', name: 'ذقن',          mins: 20, price: 15, icon: 'beard' },
    { id: 'combo', name: 'شعر + ذقن',    mins: 45, price: 35, icon: 'combo' },
    { id: 'kids',  name: 'أطفال',        mins: 25, price: 15, icon: 'kid' },
    { id: 'full',  name: 'حلاقة كاملة',  mins: 60, price: 50, icon: 'razor', note: 'قص، ذقن، تنظيف وجه' },
  ];

  const barbers = {
    nader:  { id: 'nader',  name: 'نادر الطرابلسي', short: 'نادر',  role: 'قصّات وتدريج',     years: 9, art: 'nader',  shop: 'nader', nextFree: '4:30', queue: 2, status: 'يقص توا' },
    salem:  { id: 'salem',  name: 'سالم الزوي',     short: 'سالم',  role: 'متخصص في الذقن',   years: 6, art: 'salem',  shop: 'nader', nextFree: '3:15', queue: 1, status: 'فاضي بعد 10 د' },
    ahmed:  { id: 'ahmed',  name: 'أحمد بن علي',    short: 'أحمد',  role: 'قصّات الأطفال',    years: 4, art: 'ahmed',  shop: 'nader', nextFree: '3:00', queue: 0, status: 'فاضي توا' },
    omar:   { id: 'omar',   name: 'عمر بن عامر',    short: 'عمر',   role: 'كلاسيك وذقن',      years: 12, art: 'omar',  shop: 'madina', nextFree: '5:00', queue: 3, status: 'يقص توا' },
    taha:   { id: 'taha',   name: 'طه الشريف',      short: 'طه',    role: 'تدريج حديث',       years: 5, art: 'taha',   shop: 'nokhba', nextFree: '3:30', queue: 1, status: 'فاضي بعد 15 د' },
    yusuf:  { id: 'yusuf',  name: 'يوسف المصراتي',  short: 'يوسف',  role: 'قصّات وتدريج',     years: 7, art: 'yusuf',  shop: 'style', nextFree: '6:00', queue: 4, status: 'يقص توا' },
    malik:  { id: 'malik',  name: 'مالك القماطي',   short: 'مالك',  role: 'ذقن وتحديد',       years: 3, art: 'malik',  shop: 'forsan', nextFree: '3:00', queue: 0, status: 'فاضي توا' },
  };

  const shops = {
    nader:  { id: 'nader',  name: 'استوديو نادر',   area: 'حي الأندلس', km: 1.5, walk: 19, drive: 5, queue: 2, nextFree: '3:00', freeNow: true,  from: 15, interior: 0, fade: 0, tagline: 'قصّات كلاسيكية وتدريج، وعناية باللحية',
              about: 'محل صغير في حي الأندلس بثلاث كراسي. نضبط طول الجوانب وشكل الذقن على كيفك، ونحترم موعدك: لو تأخرنا نبعتلك.', hours: '10:00 ص – 10:00 م', barbers: ['nader', 'salem', 'ahmed'], phone: '091 555 1234', open: true, remote: true },
    madina: { id: 'madina', name: 'صالون المدينة',  area: 'قرجي',       km: 2.8, walk: 34, drive: 9, queue: 3, nextFree: '5:00', freeNow: false, from: 20, interior: 2, fade: 1, tagline: 'حلاقة رجالية منذ 1998',
              about: 'من أقدم صالونات قرجي. حلاقة كاملة بالموس والفوطة السخونة.', hours: '9:00 ص – 11:00 م', barbers: ['omar'], phone: '092 444 7788', open: true, remote: true },
    nokhba: { id: 'nokhba', name: 'حلاق النخبة',    area: 'بن عاشور',   km: 3.4, walk: 41, drive: 11, queue: 1, nextFree: '3:30', freeNow: false, from: 25, interior: 4, fade: 2, tagline: 'تدريج حديث وتصفيف',
              about: 'تدريج نظيف وستايلات حديثة. فيه ركن للأطفال.', hours: '11:00 ص – 11:00 م', barbers: ['taha'], phone: '091 222 3344', open: true, remote: false },
    style:  { id: 'style',  name: 'بربر ستايل',     area: 'سوق الجمعة', km: 5.1, walk: 62, drive: 14, queue: 4, nextFree: '6:00', freeNow: false, from: 15, interior: 5, fade: 3, tagline: 'ستايل شبابي وأسعار حلوة',
              about: 'أسعار مناسبة للطلبة، وزحمة عشية الخميس.', hours: '12:00 م – 12:00 ص', barbers: ['yusuf'], phone: '094 111 2299', open: true, remote: true },
    forsan: { id: 'forsan', name: 'صالون الفرسان',  area: 'عين زارة',   km: 7.2, walk: 88, drive: 18, queue: 0, nextFree: '3:00', freeNow: true,  from: 15, interior: 1, fade: 1, tagline: 'هادي ومرتب، بدون زحمة',
              about: 'كرسيين، وجو هادي. أقرب وقت فاضي غالبًا اليوم.', hours: '10:00 ص – 9:00 م', barbers: ['malik'], phone: '091 999 0011', open: false, closedNote: 'مقفل اليوم: إجازة السبت' },
  };

  const user = { name: 'خالد الورفلي', first: 'خالد', phone: '091 234 5678', art: 'khaled', favourites: ['nader', 'nokhba'], favBarbers: ['nader', 'salem', 'taha', 'omar'] };

  /* today 5 Dec 2026 (Saturday), current time in the prototype ≈ 2:40 م */
  const bookings = {
    upcoming: [
      { id: 'D-4821', shop: 'nader', barber: 'nader', service: 'combo', day: 'اليوم', date: 'السبت 5 ديسمبر', time: '4:30', ampm: 'م', ahead: 2, eta: '≈ 15 د', remind: true },
      { id: 'D-5170', shop: 'madina', barber: 'omar', service: 'cut', day: 'الأحد', date: 'الأحد 20 ديسمبر', time: '10:00', ampm: 'ص', remind: false },
    ],
    done: [
      { id: 'D-3902', shop: 'nader', barber: 'nader', service: 'combo', date: 'السبت 7 نوفمبر', time: '5:00', ampm: 'م', note: 'جوانب 1، فوق 3 سم، ذقن مدرّجة' },
      { id: 'D-3511', shop: 'nokhba', barber: 'taha', service: 'cut', date: 'الخميس 15 أكتوبر', time: '7:30', ampm: 'م', note: 'تدريج منخفض، فوق مقص' },
      { id: 'D-3020', shop: 'nader', barber: 'salem', service: 'beard', date: 'الأحد 20 سبتمبر', time: '6:00', ampm: 'م' },
    ],
    cancelled: [
      { id: 'D-3377', shop: 'style', barber: 'yusuf', service: 'cut', date: 'الجمعة 2 أكتوبر', time: '8:00', ampm: 'م', by: 'أنت', reason: 'تغيّرت الظروف' },
      { id: 'D-2980', shop: 'madina', barber: 'omar', service: 'full', date: 'الثلاثاء 15 سبتمبر', time: '4:00', ampm: 'م', by: 'المحل', reason: 'الحلاق مريض، وبلّغك المحل قبل يوم' },
    ],
  };

  const days = [
    { key: 'sat5',  wd: 'اليوم',   d: 5,  m: 'ديسمبر' },
    { key: 'sun6',  wd: 'الأحد',   d: 6,  m: 'ديسمبر' },
    { key: 'mon7',  wd: 'الاثنين', d: 7,  m: 'ديسمبر' },
    { key: 'tue8',  wd: 'الثلاثاء', d: 8, m: 'ديسمبر' },
    { key: 'wed9',  wd: 'الأربعاء', d: 9, m: 'ديسمبر' },
    { key: 'thu10', wd: 'الخميس',  d: 10, m: 'ديسمبر' },
    { key: 'fri11', wd: 'الجمعة',  d: 11, m: 'ديسمبر', friday: true },
  ];
  const slots = [
    { t: '3:00', p: 'م' }, { t: '3:30', p: 'م' }, { t: '4:00', p: 'م', taken: true }, { t: '4:30', p: 'م' }, { t: '5:00', p: 'م' },
    { t: '5:30', p: 'م', taken: true }, { t: '6:00', p: 'م' }, { t: '6:30', p: 'م' }, { t: '7:00', p: 'م' }, { t: '7:30', p: 'م', taken: true }, { t: '8:00', p: 'م' },
  ];

  const notifications = [
    { id: 'n1', icon: 'ticket', title: 'دورك جاي!', body: 'قدّامك 2 في استوديو نادر. اطلع بعد 20 دقيقة تقريبًا.', time: 'توا', unread: true, go: 'live' },
    { id: 'n2', icon: 'clock', title: 'تذكير بموعدك', body: 'اليوم 4:30 م مع نادر: شعر + ذقن.', time: 'قبل ساعة', unread: true, go: 'live' },
    { id: 'n3', icon: 'sparkle', title: 'حان وقت حلاقتك؟', body: 'آخر قصّة كانت قبل 4 أسابيع. نادر فاضي بكرة 5:00 م.', time: 'أمس', go: 'rebook' },
    { id: 'n4', icon: 'checkCircle', title: 'تم الحجز', body: 'صالون المدينة، الأحد 20 ديسمبر 10:00 ص مع عمر.', time: '2 ديسمبر', go: 'bookings' },
    { id: 'n5', icon: 'mosque', title: 'المحل يقفل وقت صلاة الجمعة', body: 'استوديو نادر مقفل 12:30 – 2:00 م كل جمعة.', time: '27 نوفمبر', go: 'shop-hours' },
  ];

  const svc = id => services.find(s => s.id === id);
  return { services, barbers, shops, user, bookings, days, slots, notifications, svc, shopList: Object.values(shops) };
})();

/* data several features share */
D.common = {
  CATS: [
    { id: 'all', label: 'الكل', icon: 'grid' },
    { id: 'cut', label: 'قص شعر', icon: 'scissors' },
    { id: 'beard', label: 'ذقن', icon: 'beard' },
    { id: 'kids', label: 'أطفال', icon: 'kid' },
    { id: 'combo', label: 'شعر + ذقن', icon: 'combo' },
  ],
  AREAS: [['حي الأندلس', 'nader'], ['قرجي', 'madina'], ['بن عاشور', 'nokhba'], ['سوق الجمعة', 'style'], ['عين زارة', 'forsan'], ['الظهرة', null]],
};
