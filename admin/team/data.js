/* Data used only by team and audit log. */
(function () {
  const PERMISSIONS = [
    { label: 'خط المبيعات وإعداد المحلات', admin: true, sales: true, support: false },
    { label: 'تفاصيل المحل (قراءة)', admin: true, sales: true, support: true },
    { label: 'عرض كمالك (مسجّل)', admin: true, sales: false, support: true },
    { label: 'تسجيل الدفعات', admin: true, sales: true, support: false },
    { label: 'إيقاف محل أو خفض باقته', admin: true, sales: false, support: false },
    { label: 'رصيد الرسائل وإعادة الإرسال', admin: true, sales: false, support: true },
    { label: 'بحث الزبائن والشكاوى', admin: true, sales: false, support: true },
    { label: 'حظر زبون أو حذف بياناته', admin: true, sales: false, support: 'ask' },
    { label: 'الباقات والأسعار', admin: true, sales: false, support: false },
    { label: 'الفريق وسجل التدقيق', admin: true, sales: false, support: false }
  ];

  Object.assign(window.D, { PERMISSIONS });
})();
