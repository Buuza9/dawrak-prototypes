/* دورك public booking link: which feature folder (page) holds each screen and overlay, its title, and its group in the journeys menu.
   The router uses it to open ../<folder>/index.html#<screen> for a screen that is not on the current page;
   the root index.html uses it to redirect an old link. Every new screen gets a line here, in its feature's block. */
window.ROUTES = {
  /* booking/ */
  'book': ['booking', '30 · اختر الحلاق', 'احجز'],
  'book-service': ['booking', '31 · اختر الخدمة', 'احجز'],
  'book-time': ['booking', '32 · اختر الوقت', 'احجز'],
  'book-confirm': ['booking', '33 · تأكيد الحجز', 'احجز'],
  'book-check': ['booking', '33b · تأكيد الحجز: أخطاء الإدخال', 'احجز'],
  'book-friday': ['booking', '32b · الوقت يوم الجمعة (استراحة الصلاة)', 'احجز'],
  /* ticket/ */
  'ticket': ['ticket', '34 · تذكرة الحجز', 'احجز'],
  'ticket-app': ['ticket', '34b · التطبيق جاي قريبًا (نافذة)', 'احجز'],
  'sms': ['ticket', '66 · معاينة رسالة SMS', 'إدارة'],
  /* manage/ */
  'manage': ['manage', '66 · حجزك (من رابط الرسالة)', 'إدارة'],
  'manage-move': ['manage', '66b · تغيير الموعد', 'إدارة'],
  'manage-moved': ['manage', '66c · تغيّر الموعد (تذكرة محدثة)', 'إدارة'],
  'manage-late': ['manage', '66f · تأخرت؟ بلّغ المحل (نافذة)', 'إدارة'],
  'manage-late-sent': ['manage', '66g · المحل وصلته رسالتك', 'إدارة'],
  'manage-cancel': ['manage', '66d · إلغاء الموعد (نافذة)', 'إدارة'],
  'manage-cancelled': ['manage', '66e · تم الإلغاء', 'إدارة'],
  /* shop-states/ */
  'closed': ['shop-states', '67a · المحل مقفل اليوم', 'حالات'],
  'full': ['shop-states', '67b · اليوم مليان', 'حالات'],
  'paused': ['shop-states', '67c · الحجز أونلاين موقف', 'حالات'],
  /* not-found/ */
  'notfound': ['not-found', '67d · الرابط مش موجود', 'حالات'],
  'notfound-app': ['not-found', '67e · التطبيق جاي قريبًا (من الرابط الغلط)', 'حالات'],
};
