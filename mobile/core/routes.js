/* دورك customer app: which feature folder (page) holds each screen, and its title.
   The router uses it to open ../<folder>/index.html#<screen> for a screen that is not on the current page.
   Every new screen gets a line here, in its feature's block. (The cancel sheet in core/parts.js is registered on ticket/ and my-bookings/; a direct link opens it over the live ticket.) */
window.ROUTES = {
  /* splash/ */
  "splash": ["splash", "SP · سبلاش متحرك (أول مرة)"],
  "splash-back": ["splash", "SP2 · سبلاش (مستخدم راجع)"],
  /* onboarding/ */
  "welcome": ["onboarding", "ON1 · مرحبا: احجز دورك"],
  "phone": ["onboarding", "ON2 · رقم الجوال"],
  "otp": ["onboarding", "ON3 · رمز التحقق"],
  "name": ["onboarding", "ON4 · شن اسمك؟"],
  "perm-location": ["onboarding", "ON5 · إذن الموقع"],
  "perm-notify": ["onboarding", "ON6 · إذن الإشعارات"],
  /* home/ */
  "home": ["home", "H-A · الرئيسية — عندك موعد اليوم"],
  "home-refresh": ["home", "H-A2 · سحب للتحديث: التذكرة تتقطّع"],
  "home-b": ["home", "H-B · الرئيسية — بدون موعد (حان وقت حلاقتك)"],
  "home-c": ["home", "H-C · الجمعة والعيد"],
  "home-dark": ["home", "H-D · الرئيسية عشية (الوضع الليلي)"],
  "home-area": ["home", "H · اختيار المنطقة (home)"],
  "home-b-area": ["home", "H · اختيار المنطقة (home-b)"],
  "home-c-area": ["home", "H · اختيار المنطقة (home-c)"],
  "home-dark-area": ["home", "H · اختيار المنطقة (home-dark)"],
  "rebook": ["home", "RB1 · حان وقت حلاقتك (ورقة)"],
  /* search/ */
  "search": ["search", "SR1 · البحث — الحقل مفتوح"],
  "search-results": ["search", "SR2 · نتائج البحث (تدريج)"],
  "search-empty": ["search", "SR3 · البحث ما لقاش شي"],
  /* map/ */
  "explore": ["map", "EX1 · استكشف: الخريطة"],
  "explore-shop": ["map", "EX2 · المحل على الخريطة"],
  /* shop/ */
  "shop": ["shop", "SH1 · صفحة المحل — الخدمات"],
  "shop-team": ["shop", "SH2 · صفحة المحل — الفريق"],
  "shop-photos": ["shop", "SH3 · صفحة المحل — الصور"],
  "shop-hours": ["shop", "SH4 · صفحة المحل — الأوقات والأوقات الهادية"],
  "shop-photo": ["shop", "SH3b · صورة مكبّرة"],
  "shop-call": ["shop", "SH5 · اتصال بالمحل"],
  "shop-share": ["shop", "SH6 · شارك المحل"],
  "shop-closed": ["shop", "E3 · المحل مقفل اليوم"],
  "barber": ["shop", "BP1 · صفحة الحلاق"],
  "barber-photo": ["shop", "BP1b · صورة من شغل الحلاق"],
  /* booking/ */
  "book": ["booking", "BK1 · الحجز في شاشة وحدة"],
  "book-two": ["booking", "BK2 · احجز لاثنين"],
  "book-full": ["booking", "BK3 · ما فيش أوقات فاضية اليوم"],
  "book-fast": ["booking", "BK4 · أقرب وقت فاضي"],
  /* take-a-number/ */
  "number": ["take-a-number", "Q1 · خذ رقم عن بعد"],
  "number-live": ["take-a-number", "Q2 · رقمك A-14 — الطابور مباشر"],
  "number-turn": ["take-a-number", "Q3 · دورك!"],
  /* ticket/ */
  "ticket": ["ticket", "TK1 · تم الحجز — التذكرة"],
  "ticket-share": ["ticket", "TK2 · أضف للمحفظة وشارك دورك"],
  "live": ["ticket", "LT1 · التذكرة الحية — D-4821"],
  "live-share": ["ticket", "LT9 · شارك دوري (ورقة)"],
  "leave-push": ["ticket", "LT2a · إشعار \"دورك جاي\" فوق التذكرة"],
  "leave-now": ["ticket", "LT2 · اطلع توا"],
  "lock": ["ticket", "LT4 · شاشة القفل — Live Activity"],
  "late": ["ticket", "LT5 · متأخر شوية؟ (ورقة)"],
  "late-reply": ["ticket", "LT6 · رد المحل: يخلّي ولا ينقل"],
  "arrived": ["ticket", "LT7 · وصلت — التذكرة تتقطع"],
  "chair": ["ticket", "LT8 · على الكرسي"],
  "done": ["ticket", "LT9 · خلصت — نعيماً"],
  /* my-bookings/ */
  "bookings": ["my-bookings", "B1 · دوري — القادمة"],
  "cancel": ["ticket", "CN1 · إلغاء الموعد مع السياسة (ورقة)"],
  "bookings-done": ["my-bookings", "B2 · دوري — المنتهية"],
  "bookings-cancelled": ["my-bookings", "B3 · دوري — الملغاة"],
  "bookings-empty": ["my-bookings", "B4 · دوري — فاضي"],
  "reschedule": ["my-bookings", "RS1 · تغيير الموعد"],
  "rescheduled": ["my-bookings", "RS2 · تم تغيير الموعد"],
  "cancelled": ["my-bookings", "CN2 · تم الإلغاء"],
  "memory": ["my-bookings", "HM1 · ذاكرة القصّة"],
  /* notifications/ */
  "alerts": ["notifications", "N1 · الإشعارات"],
  "alerts-empty": ["notifications", "N2 · الإشعارات فاضية"],
  /* account/ */
  "account": ["account", "A1 · حسابي"],
  "logout": ["account", "A2 · تسجيل الخروج (حوار)"],
  "profile": ["account", "A3 · الملف الشخصي"],
  "favourites": ["account", "A4 · المفضلة"],
  "notif-prefs": ["account", "A5 · إعدادات الإشعارات"],
  "help": ["account", "A6 · المساعدة"],
  "privacy": ["account", "A7 · الخصوصية"],
  "delete-account": ["account", "A8 · مسح الحساب (حوار)"],
  /* edge-states/ */
  "edge-states": ["edge-states", "حالات خاصة — كل الحالات"],
  "offline": ["edge-states", "E1 · ما فيش إنترنت"],
};
