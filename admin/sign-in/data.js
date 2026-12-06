/* Data used only by sign-in: the demo account and the numbers on the welcome panel. */
(function () {
  const SIGNIN = {
    email: 'hesham@dawrak.ly', password: '••••••••••', code: '482 913',
    panel: { paying: 18, activeWeek: 23, total: 48, when: 'طرابلس · ديسمبر 2026' },
    welcome: 'مرحباً هشام · آخر دخول أمس 18:20'
  };

  Object.assign(window.D, { SIGNIN });
})();
