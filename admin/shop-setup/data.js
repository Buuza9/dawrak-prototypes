/* Data used only by shop setup: the sample shop filled in on a visit, step names, quick-add services and the hand-over checklist. */
(function () {
  const SETUP = {
    sample: {
      owner: 'علي القماطي', phone: '091 230 8876', shop: 'صالون الشباب', district: 'عين زارة', address: 'شارع عين زارة، مقابل مخبز الوفاء', slug: 'shabab',
      barbers: [{ name: 'علي القماطي', note: 'المالك', on: true }, { name: 'مراد الشيباني', note: '', on: true }],
      services: [{ name: 'قص شعر', min: 30, price: 25 }, { name: 'ذقن', min: 15, price: 10 }, { name: 'شعر + ذقن', min: 45, price: 30 }, { name: 'حلاقة أطفال', min: 20, price: 15 }],
      hours: [['السبت', true, '09:00', '22:00'], ['الأحد', true, '09:00', '22:00'], ['الاثنين', true, '09:00', '22:00'], ['الثلاثاء', true, '09:00', '22:00'], ['الأربعاء', true, '09:00', '22:00'], ['الخميس', true, '09:00', '23:00'], ['الجمعة', false, '15:00', '23:00']],
      plan: 'trial', after: 'basic', sendSms: true, done: false
    },
    steps: ['المالك والمحل', 'الحلاقون والخدمات', 'الدوام والباقة', 'تم الإعداد'],
    quickServices: ['تنظيف بشرة', 'صبغة', 'تسريحة عريس'],
    checklist: ['اطبع ملصق QR وعلّقه قرب المرآة', 'نزّل تطبيق دورك على جوال المالك وادخل معه', 'احجز موعداً تجريبياً من الرابط واحذفه', 'أضف رقم المالك في واتساب الدعم', 'اشرح الفرق بين الحجز والطابور']
  };

  Object.assign(window.D, { SETUP });
})();
