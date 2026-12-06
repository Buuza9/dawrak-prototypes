/* shop-states/ data: only this feature reads it (shared data is in core/data.js). Loaded after core/data.js. */
BL.data.shopStates = {
  /* opening hours on the closed page: day, hours (HTML), row class */
  WEEK_HOURS: [
    ['السبت (اليوم)', 'مقفل', 'today'], ['الأحد (بكرة)', '<span class="num">10:00</span> ص – <span class="num">10:00</span> م', 'tom'],
    ['الاثنين – الخميس', '<span class="num">10:00</span> ص – <span class="num">10:00</span> م', ''], ['الجمعة', '<span class="num">10:00</span> ص – <span class="num">10:00</span> م · استراحة الصلاة', ''],
  ],
};
