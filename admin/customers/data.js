/* Data used only by customer lookup. */
(function () {
  const CUSTOMERS = {
    '0925551234': {
      name: 'مالك الفيتوري', phone: '092 555 1234', firstSeen: '14 أكتوبر 2026', app: false, bookings: 14, shops: 3, noShows: 3, cancels: 2,
      flags: [{ shop: 'madina', text: 'محظور من الحجز عبر الرابط في صالون المدينة (تلقائياً بعد 3 غيابات)' }],
      history: [
        { date: '2 ديسمبر', shop: 'madina', barber: 'أحمد', service: 'قص شعر', status: ['لم يحضر', 'alert'] },
        { date: '24 نوفمبر', shop: 'madina', barber: 'أحمد', service: 'شعر + ذقن', status: ['لم يحضر', 'alert'] },
        { date: '18 نوفمبر', shop: 'anaqa', barber: 'حسن الفيتوري', service: 'قص شعر', status: ['انتهى', 'neutral'] },
        { date: '15 نوفمبر', shop: 'madina', barber: 'أحمد', service: 'قص شعر', status: ['انتهى', 'neutral'] },
        { date: '3 نوفمبر', shop: 'madina', barber: 'محمد', service: 'قص شعر', status: ['لم يحضر', 'alert'] },
        { date: '28 أكتوبر', shop: 'royal', barber: 'ناصر', service: 'ذقن', status: ['أُلغي', 'neutral'] }
      ],
      complaints: [{ date: '3 ديسمبر', text: 'يقول إن الحظر خطأ: كان في المستشفى يوم 2 ديسمبر.', status: ['مفتوحة', 'yellow'], by: 'منى الككلي' }],
      deletion: null
    },
    '0942016655': {
      name: 'ناصر العبيدي', phone: '094 201 6655', firstSeen: '2 أكتوبر 2026', app: true, bookings: 2, shops: 1, noShows: 0, cancels: 0,
      flags: [], history: [
        { date: '20 نوفمبر', shop: 'royal', barber: 'ناصر', service: 'قص شعر', status: ['انتهى', 'neutral'] },
        { date: '2 أكتوبر', shop: 'royal', barber: 'ناصر', service: 'قص شعر', status: ['انتهى', 'neutral'] }
      ],
      complaints: [], deletion: { requested: '4 ديسمبر', via: 'بريد إلكتروني', status: 'pending' }
    },
    '0918882201': {
      name: 'هيثم القرقني', phone: '091 888 2201', firstSeen: '9 نوفمبر 2026', app: true, bookings: 5, shops: 2, noShows: 0, cancels: 1,
      flags: [], history: [
        { date: '4 ديسمبر', shop: 'barberstyle', barber: 'وليد', service: 'شعر + ذقن', status: ['أُلغي من المحل', 'alert'] },
        { date: '21 نوفمبر', shop: 'barberstyle', barber: 'وليد', service: 'قص شعر', status: ['انتهى', 'neutral'] },
        { date: '9 نوفمبر', shop: 'najm', barber: 'أحمد', service: 'قص شعر', status: ['انتهى', 'neutral'] }
      ],
      complaints: [{ date: '4 ديسمبر', text: 'وصل للموعد والمحل مغلق، ولم تصله رسالة إلغاء.', status: ['مفتوحة', 'yellow'], by: 'منى الككلي' }],
      deletion: null
    }
  };

  Object.assign(window.D, { CUSTOMERS });
})();
