/* Data used only by shop detail: notes, named barbers, recent bookings. */
(function () {

  const RECENT_BOOKINGS = [
    { time: 'اليوم 11:15', customer: 'يوسف الشريف', barber: 'حسن الفيتوري', service: 'قص شعر', source: 'رابط', status: ['مؤكد', 'teal'] },
    { time: 'اليوم 10:30', customer: 'سالم الفيتوري', barber: 'محمد الطرابلسي', service: 'شعر + ذقن', source: 'تطبيق', status: ['على الكرسي', 'yellow'] },
    { time: 'اليوم 09:45', customer: 'طارق بن غلبون', barber: 'منير بن صالح', service: 'قص شعر', source: 'رابط', status: ['لم يحضر', 'alert'] },
    { time: 'أمس 18:00', customer: 'عمر الككلي', barber: 'حسن الفيتوري', service: 'ذقن', source: 'هاتف', status: ['انتهى', 'neutral'] }
  ];

  Object.assign(window.D, { RECENT_BOOKINGS });
})();
