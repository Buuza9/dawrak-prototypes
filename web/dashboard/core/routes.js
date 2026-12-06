/* دورك shop dashboard: every screen and overlay -> [feature folder, title, checklist item].
   The router (core/app.js) uses it to open a screen that lives on another feature page
   (../<feature>/index.html#<name>), the root index.html to redirect, and the الرحلات menu to list them all.
   Overlays marked "core overlay" are drawn by core/overlays.js on every page; the folder named here is
   their home page, used only when one is opened by its hash alone. Order = the order of the menu. */
window.ROUTES = {
  'today': ['today', '35 · اليوم', '35, 46'],
  'bookings': ['bookings', '36 · الحجوزات', '36, 47'],
  'queue': ['queue', '37 · الطابور', '37, 48'],
  'activity': ['activity', '72 · النشاط', '72'],
  'team': ['team', '38 · الحلاقين والخدمات', '38'],
  'plan': ['plan-and-sms', '40 · الاشتراك والرسائل', '40'],
  'reports': ['reports', '39 · التقارير', '39'],
  'customers': ['customers', '42 · الزبائن', '42'],
  'block': ['customers', '41 · إيقاف الأوقات', '41'],
  'link': ['booking-link', '43 · رابط الحجز و QR', '43'],
  'reminders': ['reminders', '44 · التذكيرات', '44'],
  'shop-profile': ['shop-profile', '70 · ملف المحل', '70'],
  'invite': ['setup', '73 · دعوة حلاق', '73'],
  'more': ['more', '51 · المزيد', '51'],
  'signin': ['sign-in', '68 · دخول صاحب المحل', '68'],
  'signin-otp': ['sign-in', '68 · رمز التحقق', '68'],
  'setup-shop': ['setup', '69 · إعداد: المحل', '69'],
  'setup-barbers': ['setup', '69 · إعداد: الحلاقين', '69'],
  'setup-services': ['setup', '69 · إعداد: الخدمات', '69'],
  'setup-hours': ['setup', '69 · إعداد: المواعيد', '69'],
  'setup-ready': ['setup', '69 · رابطك جاهز', '69'],
  'barber-login': ['barber-app', '45 · دخول الحلاق', '45'],
  'barber-day': ['barber-app', '45 · يومي (الحلاق)', '45'],
  'booking': ['bookings', '71 · تفاصيل الحجز', '71'],   // core overlay
  'quick-add': ['today', '49 · حجز سريع', '49, 2b'],   // core overlay
  'no-show': ['today', 'P1c · تسجيل غياب', '46'],   // core overlay
  'walk-in': ['queue', 'P3b · زبون حضوري', '48, 3b'],   // core overlay
  'move': ['bookings', 'تحريك الموعد', '71'],   // core overlay
  'cancel-booking': ['bookings', 'إلغاء حجز', '71'],   // core overlay
  'service': ['team', '4b · خدمة جديدة / تعديل', '38, 4b'],
  'pro': ['plan-and-sms', '6c · الترقية إلى Pro', '40, 6c'],   // core overlay
  'customer': ['customers', 'P8b · ملف الزبون', '42'],
  'block-new': ['customers', 'P7b · إيقاف وقت جديد', '41'],
  'poster': ['booking-link', 'بوستر QR (A4)', '43'],   // core overlay
  'link-preview': ['booking-link', 'معاينة صفحة الحجز', '43'],
};
