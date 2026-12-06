/* manage/ data: only this feature reads it (shared data is in core/data.js). Loaded after core/data.js. */
BL.data.manage = {
  LATE: [5, 10, 15],  /* "running late" choices, in minutes */
  REASONS: ['تغيّرت ظروفي', 'لقيت وقت أحسن', 'مريض', 'بعيد عليّ', 'سبب ثاني'],  /* optional cancel reasons */
};
