/* Data used only by the shops list: the status filters. A filter matches every field it names. */
(function () {
  const SHOP_FILTERS = [
    { id: 'all', label: 'الكل' },
    { id: 'pro', label: 'Pro', plan: 'pro', stage: 'paying' },
    { id: 'basic', label: 'Basic', plan: 'basic', stage: 'paying' },
    { id: 'free', label: 'مجانية', stage: 'active' },
    { id: 'trial', label: 'تجربة', stage: 'trial' },
    { id: 'late', label: 'متأخر الدفع', pay: 'overdue' },
    { id: 'stopped', label: 'متوقف', stage: 'stopped' }
  ];

  Object.assign(window.D, { SHOP_FILTERS });
})();
