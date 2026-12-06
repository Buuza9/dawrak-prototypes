/* Data used by more than one page. Each feature folder adds the data only it uses to window.D in its own data.js.
   Edits made on one page are kept for the session by core/app.js (sessionStorage), so other pages see them. All sample data. */
(function () {
  const STAGES = [
    { id: 'lead', label: 'عميل محتمل', tone: 'neutral', dot: '#5D6B64', total: 9 },
    { id: 'visited', label: 'تمت الزيارة', tone: 'neutral', dot: '#5D6B64', total: 6 },
    { id: 'trial', label: 'تجربة', tone: 'yellow', dot: '#E6B13A', total: 7 },
    { id: 'active', label: 'نشط (مجاني)', tone: 'teal', dot: '#13453B', total: 6 },
    { id: 'paying', label: 'مدفوع', tone: 'teal', dot: '#13453B', total: 18 },
    { id: 'stopped', label: 'متوقف', tone: 'alert', dot: '#B5452F', total: 2 }
  ];

  const DISTRICTS = ['قرجي', 'حي الأندلس', 'النوفليين', 'بن عاشور', 'سوق الجمعة', 'عين زارة', 'الظهرة'];

  const TEAM = [
    { id: 'hesham', name: 'هشام الدرسي', email: 'hesham@dawrak.ly', role: 'admin', title: 'مدير', last: 'الآن', twofa: true, initial: 'ه', active: true },
    { id: 'salem', name: 'سالم الزوي', email: 'salem@dawrak.ly', role: 'sales', title: 'مبيعات ميدانية', last: 'اليوم 09:58', twofa: true, initial: 'س', active: true },
    { id: 'mona', name: 'منى الككلي', email: 'mona@dawrak.ly', role: 'support', title: 'دعم المحلات', last: 'اليوم 10:42', twofa: true, initial: 'م', active: true },
    { id: 'ayman', name: 'أيمن بوشعالة', email: 'ayman@dawrak.ly', role: 'admin', title: 'مطوّر', last: 'أمس 18:20', twofa: false, initial: 'أ', active: true }
  ];

  const ME = TEAM[0];

  const ROLES = [
    { id: 'admin', label: 'مدير', tone: 'solid' },
    { id: 'sales', label: 'مبيعات', tone: 'yellow' },
    { id: 'support', label: 'دعم', tone: 'teal' }
  ];

  /* plan: free | basic | pro | null.  pay: paid | due | overdue | trial | none | suspended
     smsUsed: November 2026.  topups: 100-SMS packs bought in November. */
  const SHOPS = [
    { slug: 'anaqa', name: 'صالون الأناقة', district: 'قرجي', address: 'شارع الجمهورية', owner: 'محمد الطرابلسي', phone: '091 234 5678', barbers: 4, stage: 'paying', plan: 'pro', rep: 'salem', since: '12 سبتمبر 2026', last: 'اليوم', next: 'متابعة طلب العربون', bookingsWeek: 96, bookingsMonth: 412, noShow: 6.2, linkShare: 58, smsUsed: 386, topups: 0, pay: 'paid', paidUntil: '31 ديسمبر', lastBookingDays: 0, weekly: [52, 61, 70, 74, 81, 88, 90, 96] },
    { slug: 'madina', name: 'صالون المدينة', district: 'حي الأندلس', address: 'شارع الاستقلال', owner: 'سالم بن حليم', phone: '092 118 9034', barbers: 3, stage: 'paying', plan: 'basic', rep: 'salem', since: '20 سبتمبر 2026', last: 'منذ 3 أيام', next: 'اقتراح Pro بعد الحلاق الرابع', bookingsWeek: 64, bookingsMonth: 268, noShow: 4.8, linkShare: 44, smsUsed: 142, topups: 0, pay: 'paid', paidUntil: '31 ديسمبر', lastBookingDays: 0, weekly: [30, 38, 41, 47, 55, 58, 60, 64] },
    { slug: 'andalus', name: 'حلاقة الأندلس', district: 'حي الأندلس', address: 'طريق قرقارش', owner: 'كمال الشريف', phone: '091 702 4415', barbers: 6, stage: 'paying', plan: 'pro', rep: 'salem', since: '28 سبتمبر 2026', last: 'أمس', next: 'زيارة شهرية', bookingsWeek: 131, bookingsMonth: 560, noShow: 5.1, linkShare: 63, smsUsed: 690, topups: 1, pay: 'paid', paidUntil: '31 ديسمبر', lastBookingDays: 0, weekly: [70, 84, 95, 102, 110, 118, 124, 131] },
    { slug: 'barberstyle', name: 'بربر ستايل', district: 'النوفليين', address: 'شارع النصر', owner: 'وليد الزنتاني', phone: '091 455 2093', barbers: 5, stage: 'paying', plan: 'pro', rep: 'salem', since: '3 أكتوبر 2026', last: 'منذ 9 أيام', next: 'تحصيل دفعة نوفمبر', bookingsWeek: 88, bookingsMonth: 371, noShow: 7.4, linkShare: 51, smsUsed: 512, topups: 0, pay: 'overdue', dueDate: '26 نوفمبر', daysLate: 9, amountDue: 150, lastBookingDays: 0, weekly: [40, 52, 60, 71, 77, 80, 85, 88] },
    { slug: 'royal', name: 'حلاقة الملوك', district: 'سوق الجمعة', address: 'شارع السوق', owner: 'ناصر العبيدي', phone: '094 201 7781', barbers: 3, stage: 'paying', plan: 'basic', rep: 'salem', since: '8 أكتوبر 2026', last: 'منذ أسبوع', next: '—', bookingsWeek: 57, bookingsMonth: 240, noShow: 5.6, linkShare: 39, smsUsed: 268, topups: 1, pay: 'paid', paidUntil: '31 ديسمبر', lastBookingDays: 1, weekly: [28, 33, 37, 44, 46, 51, 55, 57] },
    { slug: 'fares', name: 'صالون الفارس', district: 'بن عاشور', address: 'شارع بن عاشور', owner: 'عادل الفيتوري', phone: '092 310 6620', barbers: 2, stage: 'paying', plan: 'basic', rep: 'salem', since: '15 أكتوبر 2026', last: 'منذ يومين', next: 'تذكير بالدفع', bookingsWeek: 34, bookingsMonth: 139, noShow: 3.9, linkShare: 35, smsUsed: 96, topups: 0, pay: 'overdue', dueDate: '2 ديسمبر', daysLate: 3, amountDue: 60, lastBookingDays: 0, weekly: [12, 18, 21, 24, 28, 30, 33, 34] },
    { slug: 'sultan', name: 'صالون السلطان', district: 'عين زارة', address: 'الطريق الدائري الثالث', owner: 'إبراهيم المغربي', phone: '091 880 4410', barbers: 3, stage: 'paying', plan: 'basic', rep: 'salem', since: '30 أكتوبر 2026', last: 'منذ 4 أيام', next: 'تحصيل دفعة نوفمبر', bookingsWeek: 41, bookingsMonth: 170, noShow: 6.8, linkShare: 30, smsUsed: 121, topups: 0, pay: 'overdue', dueDate: '30 نوفمبر', daysLate: 5, amountDue: 60, lastBookingDays: 0, weekly: [0, 0, 10, 19, 27, 33, 38, 41] },
    { slug: 'dahra', name: 'ستايل الظهرة', district: 'الظهرة', address: 'شارع الظهرة', owner: 'مصطفى الهوني', phone: '093 642 1150', barbers: 2, stage: 'paying', plan: 'basic', rep: 'salem', since: '1 أكتوبر 2026', last: 'منذ 12 يوماً', next: 'قرار: إيقاف أو خفض', bookingsWeek: 22, bookingsMonth: 101, noShow: 9.2, linkShare: 22, smsUsed: 188, topups: 0, pay: 'overdue', dueDate: '23 نوفمبر', daysLate: 12, amountDue: 60, lastBookingDays: 2, weekly: [20, 24, 27, 29, 26, 25, 23, 22] },
    { slug: 'najm', name: 'حلاقة النجم', district: 'حي الأندلس', address: 'شارع عمرو بن العاص', owner: 'أحمد بن علي', phone: '092 777 0021', barbers: 3, stage: 'trial', plan: 'pro', rep: 'salem', since: '26 نوفمبر 2026', last: 'أمس', next: 'التجربة تنتهي بعد 5 أيام', trialLeft: 5, bookingsWeek: 47, bookingsMonth: 58, noShow: 4.1, linkShare: 55, smsUsed: 214, topups: 0, pay: 'trial', lastBookingDays: 0, weekly: [0, 0, 0, 0, 0, 0, 11, 47] },
    { slug: 'wadi', name: 'صالون الوادي', district: 'سوق الجمعة', address: 'شارع الشط', owner: 'فرج الككلي', phone: '091 393 5521', barbers: 2, stage: 'trial', plan: 'pro', rep: 'salem', since: '20 نوفمبر 2026', last: 'منذ 3 أيام', next: 'زيارة: لم يستخدم التطبيق هذا الأسبوع', trialLeft: 11, bookingsWeek: 0, bookingsMonth: 19, noShow: 0, linkShare: 12, smsUsed: 88, topups: 0, pay: 'trial', lastBookingDays: 7, weekly: [0, 0, 0, 0, 0, 9, 10, 0] },
    { slug: 'styleboy', name: 'ستايل بوي', district: 'قرجي', address: 'شارع الزاوية', owner: 'أنس الفيتوري', phone: '094 566 0193', barbers: 1, stage: 'trial', plan: 'pro', rep: 'salem', since: '4 ديسمبر 2026', last: 'منذ يومين', next: 'أول حجز عبر الرابط', trialLeft: 13, bookingsWeek: 9, bookingsMonth: 9, noShow: 0, linkShare: 70, smsUsed: 31, topups: 0, pay: 'trial', lastBookingDays: 0, weekly: [0, 0, 0, 0, 0, 0, 0, 9] },
    { slug: 'nokhba', name: 'صالون النخبة', district: 'بن عاشور', address: 'شارع الجرابة', owner: 'يوسف المصراتي', phone: '091 555 2093', barbers: 1, stage: 'active', plan: 'free', rep: 'salem', since: '2 أكتوبر 2026', last: 'منذ يومين', next: 'عرض Basic عند إضافة حلاق', bookingsWeek: 18, bookingsMonth: 77, noShow: 3.2, linkShare: 0, smsUsed: 0, topups: 0, pay: 'none', lastBookingDays: 0, weekly: [6, 8, 11, 12, 14, 15, 17, 18] },
    { slug: 'saqr', name: 'حلاقة الصقر', district: 'عين زارة', address: 'شارع المطار', owner: 'حسام البوعيشي', phone: '092 404 7712', barbers: 1, stage: 'active', plan: 'free', rep: 'salem', since: '11 أكتوبر 2026', last: 'منذ 5 أيام', next: 'اتصال: توقف عن الحجز', bookingsWeek: 0, bookingsMonth: 14, noShow: 2.0, linkShare: 0, smsUsed: 0, topups: 0, pay: 'none', lastBookingDays: 8, weekly: [9, 11, 10, 8, 7, 5, 4, 0] },
    { slug: 'shabab', name: 'صالون الشباب', district: 'عين زارة', address: 'شارع عين زارة', owner: 'علي القماطي', phone: '091 230 8876', barbers: 2, stage: 'visited', plan: null, interest: 'basic', rep: 'salem', since: '—', last: 'اليوم', next: 'الإعداد في الزيارة القادمة', bookingsWeek: 0, smsUsed: 0, topups: 0, pay: 'none', weekly: [] },
    { slug: 'amir', name: 'حلاقة الأمير', district: 'قرجي', address: 'شارع قرجي', owner: 'طارق بن عمران', phone: '092 650 3349', barbers: 4, stage: 'visited', plan: null, interest: 'pro', rep: 'salem', since: '—', last: 'منذ يومين', next: 'عرض تجربة Pro', bookingsWeek: 0, smsUsed: 0, topups: 0, pay: 'none', weekly: [] },
    { slug: 'fursan', name: 'صالون الفرسان', district: 'سوق الجمعة', address: '—', owner: 'خالد الورفلي', phone: '091 714 2208', barbers: 2, stage: 'lead', plan: null, rep: 'salem', since: '—', last: 'أمس', next: 'زيارة أولى الأحد', bookingsWeek: 0, smsUsed: 0, topups: 0, pay: 'none', weekly: [] },
    { slug: 'reem', name: 'حلاقة الريم', district: 'النوفليين', address: '—', owner: 'عمر الشريف', phone: '094 118 5530', barbers: 1, stage: 'lead', plan: null, rep: 'salem', since: '—', last: 'منذ 4 أيام', next: 'اتصال لتحديد موعد', bookingsWeek: 0, smsUsed: 0, topups: 0, pay: 'none', weekly: [] },
    { slug: 'malaki', name: 'بربر الملكي', district: 'بن عاشور', address: '—', owner: 'مراد القاضي', phone: '092 909 6614', barbers: 3, stage: 'lead', plan: null, rep: 'salem', since: '—', last: 'منذ أسبوع', next: 'زيارة أولى', bookingsWeek: 0, smsUsed: 0, topups: 0, pay: 'none', weekly: [] },
    { slug: 'huda', name: 'حلاقة الهدى', district: 'عين زارة', address: 'شارع الهضبة', owner: 'نوري الغرياني', phone: '091 667 0042', barbers: 2, stage: 'stopped', plan: 'basic', rep: 'salem', since: '18 سبتمبر 2026', last: 'منذ 3 أسابيع', next: 'إعادة التفعيل عند الدفع', bookingsWeek: 0, bookingsMonth: 6, noShow: 8.0, linkShare: 20, smsUsed: 14, topups: 0, pay: 'suspended', reason: 'موقوف · لم يدفع أكتوبر ونوفمبر', lastBookingDays: 19, weekly: [22, 20, 18, 12, 6, 0, 0, 0] },
    { slug: 'jazira', name: 'صالون الجزيرة', district: 'سوق الجمعة', address: 'شارع الكورنيش', owner: 'رمضان المبروك', phone: '094 300 1288', barbers: 1, stage: 'stopped', plan: 'free', rep: 'salem', since: '5 أكتوبر 2026', last: 'منذ شهر', next: 'سؤال عن سبب التوقف', bookingsWeek: 0, bookingsMonth: 0, noShow: 0, linkShare: 0, smsUsed: 0, topups: 0, pay: 'none', reason: 'بلا نشاط 31 يوماً', lastBookingDays: 31, weekly: [8, 6, 4, 2, 0, 0, 0, 0] }
  ];

  /* Rolled-up rows for the paying and trial shops not listed one by one. */
  const OTHERS = {
    paying: { count: 10, pro: 4, basic: 6, smsUsed: 1576, topups: 7, bookingsWeek: 498 },
    trial: { count: 4, smsUsed: 180, bookingsWeek: 61 },
    active: { count: 4, bookingsWeek: 52 }
  };

  const PLANS = [
    { id: 'free', name: 'المجانية', latin: 'Free', price: 0, barbers: 1, sms: 0, features: { reports: 'basic', deposit: false, smsReminders: false } },
    { id: 'basic', name: 'الأساسية', latin: 'Basic', price: 60, barbers: 3, sms: 200, features: { reports: 'basic', deposit: false, smsReminders: true } },
    { id: 'pro', name: 'الاحترافية', latin: 'Pro', price: 150, barbers: 0, sms: 600, features: { reports: 'advanced', deposit: true, smsReminders: true } }
  ];

  const SETTINGS = { smsPack: 100, smsPackPrice: 15, smsCost: 0.10, usdRate: 11.5, graceDays: 7, trialDays: 14, annualDiscount: '' };

  /* ---- Used by more than one page ---- */
  const PAYMENTS = [
    { date: '3 ديسمبر 2026', shop: 'royal', period: 'ديسمبر', plan: 'Basic', amount: 60, method: 'سداد', ref: 'SD-21877', by: 'سالم الزوي' },
    { date: '2 ديسمبر 2026', shop: 'andalus', period: 'ديسمبر', plan: 'Pro', amount: 150, method: 'تحويل مصرفي · الجمهورية', ref: 'TRF-55611', by: 'هشام الدرسي' },
    { date: '1 ديسمبر 2026', shop: 'anaqa', period: 'ديسمبر', plan: 'Pro', amount: 150, method: 'موبي كاش', ref: 'MC-88213', by: 'هشام الدرسي' },
    { date: '1 ديسمبر 2026', shop: 'madina', period: 'ديسمبر', plan: 'Basic', amount: 60, method: 'ادفع لي', ref: 'ED-40912', by: 'سالم الزوي' },
    { date: '4 نوفمبر 2026', shop: 'anaqa', period: 'نوفمبر', plan: 'Pro', amount: 150, method: 'تحويل مصرفي · الوحدة', ref: 'TRF-55102', by: 'هشام الدرسي' },
    { date: '3 أكتوبر 2026', shop: 'anaqa', period: 'أكتوبر', plan: 'Basic', amount: 60, method: 'سداد', ref: 'SD-20931', by: 'سالم الزوي' },
    { date: '1 نوفمبر 2026', shop: 'barberstyle', period: 'أكتوبر', plan: 'Pro', amount: 150, method: 'موبي كاش', ref: 'MC-87010', by: 'سالم الزوي' }
  ];

  const TOPUPS = [
    { date: '27 نوفمبر', shop: 'andalus', packs: 1, amount: 15, method: 'موبي كاش' },
    { date: '22 نوفمبر', shop: 'royal', packs: 1, amount: 15, method: 'سداد' },
    { date: '18 نوفمبر', shop: null, label: '4 محلات أخرى', packs: 7, amount: 105, method: 'مختلفة' }
  ];

  const FAILED = [
    { time: '5 ديسمبر 09:12', shop: 'andalus', phone: '091 *** 4410', type: 'تذكير', reason: 'الهاتف مغلق أو خارج التغطية', network: 'ليبيانا', tries: 2 },
    { time: '4 ديسمبر 20:41', shop: 'najm', phone: '092 *** 7788', type: 'تأكيد حجز (رابط)', reason: 'رقم غير صحيح', network: 'المدار', tries: 1 },
    { time: '4 ديسمبر 17:05', shop: 'anaqa', phone: '094 *** 0193', type: 'تذكير', reason: 'رفض من المشغّل', network: 'ليبيانا', tries: 3 },
    { time: '4 ديسمبر 11:30', shop: 'barberstyle', phone: '091 *** 2201', type: 'تأكيد حجز (رابط)', reason: 'الهاتف مغلق أو خارج التغطية', network: 'المدار', tries: 2 },
    { time: '3 ديسمبر 19:58', shop: 'madina', phone: '092 *** 5530', type: 'تذكير', reason: 'رقم غير صحيح', network: 'ليبيانا', tries: 1 }
  ];

  /* Weekly active shops (≥ 10 bookings in the week, provisional definition) and live shops, last 12 weeks. */
  const WEEKS = ['21 سبت', '28 سبت', '5 أكت', '12 أكت', '19 أكت', '26 أكت', '2 نوف', '9 نوف', '16 نوف', '23 نوف', '30 نوف', '5 ديس'];

  const NOTES = {
    anaqa: [
      { kind: 'زيارة ميدانية', who: 'سالم الزوي', when: '2 ديسمبر', text: 'دربنا منير على تطبيق الحلاق. المالك يطلب العربون لحجوزات العيد.', dot: 'teal' },
      { kind: 'اتصال', who: 'منى الككلي', when: '20 نوفمبر', text: 'تأخر دفع نوفمبر 3 أيام، دفع عبر تحويل مصرفي.', dot: 'yellow' },
      { kind: 'ترقية إلى Pro', who: 'النظام', when: '3 نوفمبر', text: 'من Basic إلى Pro بعد إضافة الحلاق الرابع.', dot: 'muted' },
      { kind: 'إعداد المحل', who: 'سالم الزوي', when: '12 سبتمبر', text: 'زيارة أولى، تجربة Pro لمدة 14 يوماً.', dot: 'muted' }
    ]
  };

  const BARBERS = {
    anaqa: [
      { name: 'محمد الطرابلسي · المالك', bookings: 138, noShow: 4, status: ['متاح اليوم', 'teal'] },
      { name: 'حسن الفيتوري', bookings: 112, noShow: 7, status: ['متاح اليوم', 'teal'] },
      { name: 'عبدالله الزوي', bookings: 96, noShow: 5, status: ['إجازة', 'neutral'] },
      { name: 'منير بن صالح', bookings: 66, noShow: 11, status: ['جديد', 'yellow'] }
    ]
  };

  const AUDIT = [
    { at: 'اليوم 10:42', who: 'mona', kind: 'owner', action: 'عرض كمالك', target: 'madina', detail: 'السبب: المالك لا يرى حجوزات الغد · 6 دقائق · للقراءة فقط' },
    { at: 'اليوم 09:58', who: 'salem', kind: 'shops', action: 'نقل مرحلة', target: 'amir', detail: 'عميل محتمل ← تمت الزيارة' },
    { at: 'اليوم 09:30', who: 'system', kind: 'billing', action: 'تذكير دفع SMS', target: 'barberstyle', detail: 'متأخر 9 أيام · انتهت مهلة 7 أيام' },
    { at: '4 ديسمبر 18:20', who: 'hesham', kind: 'settings', action: 'تعديل الإعدادات', target: null, detail: 'مهلة السداد: 5 ← 7 أيام' },
    { at: '4 ديسمبر 14:05', who: 'mona', kind: 'customers', action: 'حظر زبون', target: null, detail: '092 310 7788 · 6 حجوزات وهمية عبر الرابط في 3 محلات' },
    { at: '4 ديسمبر 11:30', who: 'salem', kind: 'shops', action: 'إعداد محل', target: 'styleboy', detail: 'تجربة Pro لمدة 14 يوماً · حلاق واحد · 4 خدمات' },
    { at: '3 ديسمبر 16:10', who: 'mona', kind: 'customers', action: 'حذف بيانات زبون', target: null, detail: '094 *** 6655 · بطلب منه عبر الهاتف · اكتمل' },
    { at: '3 ديسمبر 12:02', who: 'salem', kind: 'billing', action: 'تسجيل دفعة', target: 'royal', detail: '60 د.ل · سداد · SD-21877' },
    { at: '2 ديسمبر 09:15', who: 'mona', kind: 'owner', action: 'عرض كمالك', target: 'anaqa', detail: 'السبب: مساعدة في إعداد الخدمات · 11 دقيقة' },
    { at: '1 ديسمبر 08:40', who: 'hesham', kind: 'team', action: 'دعوة عضو', target: null, detail: 'أيمن بوشعالة · مدير' }
  ];
  /* Wallets: billing (record payment) and SMS (top-ups). */
  const WALLETS = ['موبي كاش', 'سداد', 'ادفع لي', 'تداول'];

  window.D = { STAGES, DISTRICTS, TEAM, ME, ROLES, SHOPS, OTHERS, PLANS, SETTINGS, WALLETS, PAYMENTS, TOPUPS, FAILED, WEEKS, NOTES, BARBERS, AUDIT };

  /* Every page writes to the audit log through this helper. */
  window.logAudit = function (kind, action, target, detail) {
    D.AUDIT.unshift({ at: 'الآن', who: D.ME.id, kind, action, target, detail, fresh: true });
  };
})();
