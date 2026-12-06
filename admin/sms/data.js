/* Data used only by the SMS screen. */
(function () {

  const FAILED_REASONS = [
    { label: 'الهاتف مغلق أو خارج التغطية', count: 61 },
    { label: 'رقم غير صحيح', count: 38 },
    { label: 'رفض من المشغّل', count: 17 }
  ];

  /* SMS sent per day in November (30 days). */
  const SMS_DAILY = [118, 131, 124, 140, 152, 171, 96, 121, 133, 138, 149, 160, 182, 101, 129, 140, 144, 151, 166, 190, 108, 135, 146, 150, 162, 175, 198, 112, 143, 148];

  Object.assign(window.D, { FAILED_REASONS, SMS_DAILY });
})();
