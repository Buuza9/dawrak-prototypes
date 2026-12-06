/* دورك shop dashboard: shared sample data for استوديو نادر, Saturday 5 Dec 2026, about 2:40 م.
   Times are minutes from midnight. Everything here is copied into DASH.S at load, so the
   prototype can change it (mark done, move, cancel, add walk-ins) without touching this file.
   Only data several features read lives here; a feature's own data is in <feature>/data.js. */
window.DATA = (function () {
  const m = (h, mi = 0) => h * 60 + mi;

  const barbers = [
    { id: 'nader', name: 'نادر الطرابلسي', short: 'نادر', role: 'صاحب المحل', art: 'nader', days: 'السبت – الخميس', from: m(10), to: m(21), accepts: true, login: 'owner' },
    { id: 'salem', name: 'سالم الزوي', short: 'سالم', role: 'حلاق', art: 'salem', days: 'السبت – الخميس', from: m(10), to: m(21), accepts: true, login: 'active' },
    { id: 'ahmed', name: 'أحمد بن علي', short: 'أحمد', role: 'حلاق', art: 'ahmed', days: 'الأحد – الخميس + السبت عشية', from: m(11, 30), to: m(21), accepts: true, login: 'none' },
  ];

  const services = [
    { id: 'cut', name: 'قص شعر', dur: 30, price: 25, icon: 'scissors', by: ['nader', 'salem', 'ahmed'] },
    { id: 'combo', name: 'قص + لحية', dur: 45, price: 35, icon: 'combo', by: ['nader', 'salem', 'ahmed'] },
    { id: 'beard', name: 'تهذيب لحية', dur: 20, price: 15, icon: 'beard', by: ['nader', 'salem', 'ahmed'] },
    { id: 'kids', name: 'قص أطفال', dur: 25, price: 15, icon: 'kid', by: ['salem', 'ahmed'] },
    { id: 'shave', name: 'حلاقة بالموس', dur: 30, price: 20, icon: 'razor', by: ['nader', 'salem'] },
    { id: 'dye', name: 'صبغة لحية', dur: 30, price: 30, icon: 'sparkle', by: ['salem'] },
    { id: 'groom', name: 'باكج العريس', dur: 60, price: 50, icon: 'star', by: ['nader'] },
  ];

  // customers: art = shared portrait key when we have one, else initials
  const customers = [
    { id: 'c1', name: 'خالد الورفلي', ph: '091 234 5678', art: 'khaled', visits: 14, last: '22 نوفمبر', ns: 0, spend: 390, fav: 'nader' },
    { id: 'c2', name: 'محمد الككلي', ph: '091 344 2210', visits: 9, last: 'اليوم', ns: 0, spend: 245, fav: 'nader' },
    { id: 'c3', name: 'عبدالله المصراتي', ph: '092 718 0034', visits: 6, last: 'اليوم', ns: 0, spend: 190, fav: 'nader' },
    { id: 'c4', name: 'حسام بن غشير', ph: '094 551 7720', art: 'taha', visits: 21, last: 'اليوم', ns: 0, spend: 655, fav: 'nader' },
    { id: 'c5', name: 'مراد الفيتوري', ph: '091 902 3311', visits: 3, last: '8 نوفمبر', ns: 0, spend: 85, fav: 'nader' },
    { id: 'c6', name: 'أنس القماطي', ph: '092 640 1188', visits: 2, last: '1 نوفمبر', ns: 0, spend: 60, fav: 'nader' },
    { id: 'c7', name: 'طارق السويحلي', ph: '091 777 4502', art: 'omar', visits: 11, last: 'اليوم', ns: 0, spend: 300, fav: 'salem' },
    { id: 'c8', name: 'وليد الزنتاني', ph: '094 210 9987', visits: 5, last: '14 نوفمبر', ns: 3, spend: 75, fav: 'salem', blocked: true },
    { id: 'c9', name: 'إبراهيم الترهوني', ph: '092 333 1290', visits: 5, last: 'اليوم', ns: 0, spend: 160, fav: 'salem' },
    { id: 'c10', name: 'آدم بن غشير', ph: '094 551 7720', art: 'kid', visits: 4, last: 'اليوم', ns: 0, spend: 60, fav: 'salem' },
    { id: 'c11', name: 'سند العبيدي', ph: '091 560 7781', art: 'yusuf', visits: 8, last: 'اليوم', ns: 0, spend: 175, fav: 'salem' },
    { id: 'c12', name: 'علي الغرياني', ph: '091 118 4430', visits: 4, last: '20 نوفمبر', ns: 0, spend: 130, fav: 'salem' },
    { id: 'c13', name: 'مصطفى الدرسي', ph: '092 845 6602', visits: 0, last: 'أول مرة', ns: 0, spend: 0, fav: 'salem', isNew: true },
    { id: 'c14', name: 'زياد الفرجاني', ph: '092 908 1146', visits: 6, last: '25 نوفمبر', ns: 1, spend: 150, fav: 'salem' },
    { id: 'c15', name: 'معاذ الشيباني', ph: '091 437 9925', visits: 3, last: '12 نوفمبر', ns: 0, spend: 95, fav: 'salem' },
    { id: 'c16', name: 'سليمان الجهاني', ph: '092 503 2287', visits: 3, last: 'اليوم', ns: 0, spend: 75, fav: 'ahmed' },
    { id: 'c17', name: 'عمر بوشناف', ph: '092 271 8840', art: 'malik', visits: 12, last: 'اليوم', ns: 0, spend: 380, fav: 'ahmed' },
    { id: 'c18', name: 'صلاح البرعصي', ph: '091 690 3318', visits: 4, last: '18 نوفمبر', ns: 1, spend: 100, fav: 'ahmed' },
    { id: 'c19', name: 'رامي الأسطى', ph: '', visits: 1, last: 'اليوم', ns: 0, spend: 0, fav: 'ahmed', walk: true },
    { id: 'c20', name: 'حمزة الصيد', ph: '092 115 6730', visits: 7, last: '28 نوفمبر', ns: 0, spend: 175, fav: 'ahmed' },
    { id: 'c21', name: 'معتز المنفي', ph: '091 882 0451', visits: 2, last: '15 نوفمبر', ns: 2, spend: 70, fav: 'ahmed' },
    { id: 'c22', name: 'بلال الكيلاني', ph: '094 300 2218', visits: 5, last: '30 نوفمبر', ns: 0, spend: 125, fav: 'ahmed' },
    { id: 'c23', name: 'هيثم الدباشي', ph: '092 677 4013', visits: 2, last: '10 نوفمبر', ns: 0, spend: 50, fav: 'salem' },
    { id: 'c24', name: 'أيمن الهوني', ph: '', visits: 1, last: 'اليوم', ns: 0, spend: 25, fav: 'nader', walk: true },
    { id: 'c25', name: 'فرج المقريف', ph: '094 402 7719', visits: 10, last: 'اليوم', ns: 0, spend: 210, fav: 'nader' },
  ];

  // st: done | chair | booked | pending (time passed, not marked) | noshow | cancelled
  // src: app | link | walk | phone
  let n = 4760;
  const B = (b, t, dur, c, svc, src, st, extra = {}) => ({ id: 'b' + (++n), code: 'D-' + n, b, t, dur, c, svc, src, st, ...extra });
  const bookings = [
    B('nader', m(10), 30, 'c2', 'cut', 'app', 'done'),
    B('nader', m(10, 45), 45, 'c3', 'combo', 'link', 'done'),
    B('nader', m(11, 30), 30, 'c24', 'cut', 'walk', 'done', { q: 11 }),
    B('nader', m(12, 15), 20, 'c25', 'beard', 'app', 'done'),
    B('nader', m(14), 45, 'c4', 'combo', 'phone', 'chair'),
    B('nader', m(15), 30, 'c1', 'cut', 'link', 'booked', { code: 'D-4821', id: 'b4821' }),
    B('nader', m(16), 45, 'c5', 'combo', 'app', 'booked'),
    B('nader', m(17, 30), 60, 'c6', 'groom', 'phone', 'booked'),
    B('salem', m(10, 30), 30, 'c7', 'cut', 'app', 'done'),
    B('salem', m(11, 15), 30, 'c8', 'cut', 'link', 'noshow'),
    B('salem', m(12), 45, 'c9', 'combo', 'app', 'done'),
    B('salem', m(13), 25, 'c10', 'kids', 'phone', 'done'),
    B('salem', m(13, 40), 30, 'c11', 'shave', 'link', 'done'),
    B('salem', m(14, 15), 45, 'c12', 'combo', 'app', 'chair'),
    B('salem', m(15, 30), 30, 'c13', 'cut', 'link', 'booked'),
    B('salem', m(16, 30), 30, 'c14', 'cut', 'phone', 'booked'),
    B('salem', m(17), 30, 'c23', 'cut', 'link', 'cancelled'),
    B('salem', m(18), 30, 'c15', 'dye', 'app', 'booked'),
    B('ahmed', m(11, 30), 30, 'c16', 'cut', 'link', 'done'),
    B('ahmed', m(12, 15), 45, 'c17', 'combo', 'app', 'done'),
    B('ahmed', m(13, 15), 30, 'c18', 'cut', 'link', 'pending'),
    B('ahmed', m(14, 20), 30, 'c19', 'cut', 'walk', 'chair', { q: 14 }),
    B('ahmed', m(15, 15), 30, 'c20', 'cut', 'app', 'booked'),
    B('ahmed', m(16), 45, 'c21', 'combo', 'link', 'booked'),
    B('ahmed', m(18, 30), 30, 'c22', 'cut', 'phone', 'booked'),
  ];

  // blocked time (shown dashed in Today; listed in إيقاف الأوقات)
  const blocks = [
    { id: 'k1', who: 'nader', type: 'break', day: 'اليوم', dayKey: 0, from: m(13, 15), to: m(13, 45), label: 'استراحة غدا', repeat: true },
    { id: 'k2', who: 'ahmed', type: 'break', day: 'اليوم', dayKey: 0, from: m(10), to: m(11, 30), label: 'موعد شخصي', repeat: false },
    { id: 'k3', who: 'salem', type: 'off', day: 'الثلاثاء 8', dayKey: 3, from: m(10), to: m(21), label: 'يوم إجازة', repeat: false },
    { id: 'k4', who: 'shop', type: 'friday', day: 'كل جمعة', dayKey: 6, from: m(12, 30), to: m(14, 30), label: 'صلاة الجمعة', repeat: true },
    { id: 'k5', who: 'shop', type: 'multi', day: '24 – 26 ديسمبر', dayKey: 9, from: m(10), to: m(21), label: 'المحل مسكّر (سفر)', repeat: false, affected: 2 },
  ];

  const queue = {
    waiting: [
      { n: 15, name: 'يوسف الشريف', art: 'yusuf', pref: null, since: m(14, 22), src: 'qr', svc: 'cut' },
      { n: 16, name: 'مهند القاضي', pref: 'salem', since: m(14, 31), src: 'counter', svc: 'combo' },
    ],
    called: null,
    next: 17,
  };

  const activity = [
    { id: 'a1', kind: 'late', at: m(14, 36), bk: 'b4821', mins: 10, text: 'خالد الورفلي متأخر 10 دقايق', sub: 'موعده 3:00 م مع نادر · بعتها من الرابط', unread: true },
    { id: 'a2', kind: 'new', at: m(14, 12), bk: null, codeOf: 'c13', text: 'حجز جديد من الرابط: مصطفى الدرسي', sub: '3:30 م مع سالم · قص شعر · زبون جديد', unread: true },
    { id: 'a3', kind: 'queue', at: m(14, 31), text: 'مهند القاضي أخذ رقم A-16 من QR', sub: 'يبي سالم · قص + لحية', unread: true, go: 'queue' },
    { id: 'a4', kind: 'cancel', at: m(13, 5), bk: null, codeOf: 'c23', text: 'هيثم الدباشي لغى حجزه', sub: '5:00 م مع سالم · الوقت رجع فاضي في الرابط' },
    { id: 'a5', kind: 'sms', at: m(14), text: 'انبعت تذكير لـ 3 زبائن', sub: 'حجوزات 3:00 – 3:30 م · 3 رسائل من باقتك', go: 'reminders' },
    { id: 'a6', kind: 'block', at: m(11, 46), text: 'وليد الزنتاني انمنع من الحجز بالرابط', sub: 'الغياب الثالث · يقدر يجي حضوري أو تحجزله انت', cust: 'c8' },
    { id: 'a7', kind: 'new', at: m(9, 40), codeOf: 'c21', text: 'حجز جديد من الرابط: معتز المنفي', sub: '4:00 م مع أحمد · قص + لحية' },
  ];

  // history for the booking/customer panels (most recent first)
  const history = [
    { d: '22 نوفمبر', b: 'nader', svc: 'cut', st: 'done' },
    { d: '8 نوفمبر', b: 'nader', svc: 'combo', st: 'done' },
    { d: '25 أكتوبر', b: 'salem', svc: 'cut', st: 'done' },
    { d: '11 أكتوبر', b: 'nader', svc: 'cut', st: 'noshow' },
  ];

  // bookings list for tomorrow and the rest of the week (lighter rows)
  const later = [
    { key: 'tomorrow', day: 'الأحد 6 ديسمبر', items: [
      [m(10), 'nader', 'محمد الككلي', 'cut', 'app'], [m(10, 30), 'salem', 'طارق السويحلي', 'combo', 'link'], [m(11), 'ahmed', 'عمر بوشناف', 'cut', 'app'],
      [m(12), 'nader', 'فرج المقريف', 'beard', 'phone'], [m(13, 30), 'salem', 'سند العبيدي', 'shave', 'link'], [m(16), 'ahmed', 'حمزة الصيد', 'combo', 'app'],
      [m(17), 'nader', 'إبراهيم الترهوني', 'cut', 'link'], [m(19), 'salem', 'زياد الفرجاني', 'cut', 'phone'] ] },
    { key: 'week', day: 'الاثنين 7 ديسمبر', items: [
      [m(11), 'nader', 'حسام بن غشير', 'combo', 'phone'], [m(15), 'ahmed', 'بلال الكيلاني', 'cut', 'link'], [m(18), 'salem', 'معاذ الشيباني', 'dye', 'app'] ] },
    { key: 'week', day: 'الثلاثاء 8 ديسمبر', items: [
      [m(12), 'nader', 'خالد الورفلي', 'cut', 'app'], [m(17, 30), 'ahmed', 'سليمان الجهاني', 'cut', 'link'] ] },
    { key: 'week', day: 'الأربعاء 9 ديسمبر', items: [
      [m(10, 30), 'nader', 'مراد الفيتوري', 'groom', 'phone'], [m(14), 'salem', 'علي الغرياني', 'combo', 'link'], [m(20), 'ahmed', 'معتز المنفي', 'cut', 'link'] ] },
  ];

  return { barbers, services, customers, bookings, blocks, queue, activity, history, later, m };
})();
