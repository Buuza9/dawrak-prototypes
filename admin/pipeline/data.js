/* Data used only by the pipeline: the trial-to-paid figure and how many cards each board column shows. */
(function () {
  const PIPELINE = {
    conversion: { pct: 42, won: 8, of: 19, window: 'آخر 90 يوماً' },
    trialEnding: { slug: 'najm', note: 'حلاقة النجم تنتهي بعد 5 أيام' }
  };

  Object.assign(window.D, { PIPELINE });
})();
