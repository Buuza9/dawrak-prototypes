/* Route map: which feature folder (page) owns each route. The only place that knows folder names.

   A hash looks like  #<route>  or  #<route>-<param>  with optional  ?key=value&key=value  after it:
     #billing   #shop-anaqa?tab=payments   #setup-2   #billing?pay=anaqa&back=shop-anaqa
   The longest route name that matches wins, so "setup-for-amir" is route "setup-for" with param "amir". */
(function () {
  const ROUTES = {
    signin: 'sign-in',
    pipeline: 'pipeline',
    'pipeline-table': 'pipeline',
    shops: 'shops',
    setup: 'shop-setup',
    'setup-for': 'shop-setup',
    shop: 'shop-detail',
    owner: 'owner-view',
    billing: 'billing',
    sms: 'sms',
    activity: 'activity',
    customers: 'customers',
    plans: 'plans',
    team: 'team'
  };
  const FALLBACK = 'pipeline';
  /* What each page shows when it is opened with no hash (double-clicked, or typed without #…). */
  const HOME = {
    'sign-in': 'signin', pipeline: 'pipeline', shops: 'shops', 'shop-setup': 'setup-1', 'shop-detail': 'shop-anaqa',
    'owner-view': 'owner-anaqa', billing: 'billing', sms: 'sms', activity: 'activity', customers: 'customers', plans: 'plans', team: 'team'
  };

  /* "shop-anaqa?tab=sms" → { target: 'shop-anaqa', name: 'shop', param: 'anaqa', params: { tab: 'sms' }, folder: 'shop-detail' } */
  function parse(hash) {
    const raw = String(hash || '').replace(/^#/, '') || 'signin';
    const [target, query = ''] = raw.split('?');
    const params = {};
    query.split('&').filter(Boolean).forEach(kv => { const [k, v = ''] = kv.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v); });
    let name = ROUTES[target] ? target : Object.keys(ROUTES).filter(k => target.startsWith(k + '-')).sort((a, b) => b.length - a.length)[0];
    let param = null;
    if (!name) return { target: FALLBACK, name: FALLBACK, param: null, params: {}, folder: ROUTES[FALLBACK], unknown: true };
    if (name !== target) { param = target.slice(name.length + 1); if (/^\d+$/.test(param)) param = +param; }
    return { target, name, param, params, folder: ROUTES[name] };
  }

  function query(params) {
    const q = Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
    return q ? '?' + q : '';
  }

  /* Hash for a target plus params, e.g. hash('shop-anaqa', { tab: 'log' }) → "#shop-anaqa?tab=log". */
  function hash(target, params) {
    const r = parse(target);
    return '#' + r.target + query(Object.assign({}, r.params, params));
  }

  /* Link to a route from inside a feature folder (base "../") or from admin/index.html (base ""). */
  function href(target, params, base) {
    const r = parse(target);
    return (base === undefined ? '../' : base) + r.folder + '/index.html' + hash(target, params);
  }

  window.Routes = { ROUTES, HOME, parse, hash, href, query };
})();
