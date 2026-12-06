/* دورك public booking link: sample data shared by every feature (the shop, its barbers, services, days and today's bookings).
   Loaded before core/app.js, which reads it from BL.data. */
window.BL = window.BL || {};
BL.data = (function () {
  const SHOP = { name: 'استوديو نادر', area: 'حي الأندلس، طرابلس', tag: 'قصّات كلاسيكية وتدريج، وعناية باللحية', phone: '091 555 1234', slug: 'nader' };
  const NOW = 14 * 60 + 40;               /* today Sat 5 Dec 2026, about 2:40 م */
  const EARLIEST = 15 * 60 + 45;          /* minimum notice 1 hour, 15-minute grid */
  const BARBERS = [
    { id: 'any', name: 'أي حلاق فاضي', short: 'أول حلاق فاضي', role: 'أول واحد يفضى ياخذك' },
    { id: 'nader', name: 'نادر الطرابلسي', short: 'نادر', role: 'صاحب المحل · قصّات وتدريج', art: 'nader' },
    { id: 'salem', name: 'سالم الزوي', short: 'سالم', role: 'متخصص في الذقن', art: 'salem' },
    { id: 'ahmed', name: 'أحمد بن علي', short: 'أحمد', role: 'تدريج وقصّات الأطفال', art: 'ahmed' },
  ];
  const REAL = ['ahmed', 'salem', 'nader'];  /* order "any" assigns in */
  const SERVICES = [
    { id: 'cut', name: 'قص شعر', mins: 30, price: 25, icon: 'scissors', sub: 'قص بالمقص أو المكينة' },
    { id: 'combo', name: 'شعر + ذقن', mins: 45, price: 35, icon: 'combo', sub: 'الأكثر طلبًا', top: true },
    { id: 'beard', name: 'تحديد ذقن', mins: 20, price: 15, icon: 'beard', sub: 'تحديد وتدريج بالموس' },
    { id: 'kids', name: 'قصّة أطفال', mins: 25, price: 15, icon: 'kid', sub: 'تحت 12 سنة' },
    { id: 'full', name: 'حلاقة كاملة', mins: 60, price: 50, icon: 'razor', sub: 'قص، ذقن، فوطة سخونة' },
  ];
  const ADDONS = [
    { id: 'wash', name: 'غسيل وتصفيف', mins: 10, price: 10, icon: 'sparkle' },
    { id: 'face', name: 'تنظيف وجه', mins: 15, price: 10, icon: 'sun' },
    { id: 'dye', name: 'صبغة ذقن', mins: 20, price: 15, icon: 'edit' },
  ];
  const DAYS = [
    { k: 'sat5', wd: 'السبت', d: 5, rel: 'اليوم' },
    { k: 'sun6', wd: 'الأحد', d: 6, rel: 'بكرة' },
    { k: 'mon7', wd: 'الاثنين', d: 7 },
    { k: 'tue8', wd: 'الثلاثاء', d: 8 },
    { k: 'wed9', wd: 'الأربعاء', d: 9 },
    { k: 'thu10', wd: 'الخميس', d: 10 },
    { k: 'fri11', wd: 'الجمعة', d: 11, fri: true },
  ];
  const PERIODS = [
    { k: 'subh', name: 'الصبح', from: 600, to: 720 },
    { k: 'zuhr', name: 'الظهر', from: 720, to: 900 },
    { k: 'ashiya', name: 'العشية', from: 900, to: 1080 },
    { k: 'lail', name: 'الليل', from: 1080, to: 1320 },
  ];
  const PRAYER = [750, 840];  /* Friday 12:30 – 2:00 م */
  /* today's real bookings (taken starts), so "next free" reads naturally */
  const TODAY_TAKEN = {
    nader: [945, 960, 975, 1020, 1035, 1110, 1185, 1200, 1260],
    salem: [945, 1005, 1050, 1065, 1140, 1230],
    ahmed: [975, 990, 1080, 1230, 1290],
  };
  const FORCE_FREE = { 'sun6:salem:630': 1, 'sun6:nader:1020': 1, 'sun6:any:1020': 1 };
  /* the sample booking that ticket, manage and the SMS preview open with */
  const defaultBooking = () => ({ barber: 'nader', svc: 'combo', addons: [], day: 'sat5', slot: 990, name: 'خالد الورفلي', phone: '912345678', code: 'D-4821', status: 'ok', late: 0, old: null });

  return { SHOP, NOW, EARLIEST, BARBERS, REAL, SERVICES, ADDONS, DAYS, PERIODS, PRAYER, TODAY_TAKEN, FORCE_FREE, defaultBooking };
})();
