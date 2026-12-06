/* Shared helpers: icons, formatting, small UI builders, modal and toast. */
(function () {
  const P = {
    kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',
    receipt: '<path d="M5 2v20l2-1.5L9 22l2-1.5L13 22l2-1.5L17 22l2-1.5V2l-2 1.5L15 2l-2 1.5L11 2 9 3.5 7 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h8"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    phoneSearch: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>',
    chevLeft: '<path d="m15 18-6-6 6-6"/>',
    chevRight: '<path d="m9 18 6-6-6-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    board: '<rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="11" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/>',
    qr: '<path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3z"/><path d="M20 15v.01M15 20h.01M17 20h4v-3M15 15h2v2h-2z"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    trendUp: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    trendDown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'
  };
  const I = (name, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;

  const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#25524A"/><path d="M8.29 22.23a5 5 0 0 1 2.08 9.78l.62 2.93a3 3 0 0 0 3.56 2.31l23.48-4.99a3 3 0 0 0 2.31-3.56l-.62-2.93a5 5 0 0 1-2.08-9.78l-.62-2.93a3 3 0 0 0-3.56-2.31L9.98 15.74a3 3 0 0 0-2.31 3.56z" fill="#E6B13A"/><path d="M25.17 15.06l.21 1M28.7 31.69l-.21-1M25.84 18.23l.42 1.99M26.72 22.38l.42 1.99M27.61 26.54l.42 1.99" stroke="#13453B" stroke-width="2"/></svg>';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n, d) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const lyd = (n, d) => `<span class="num">${fmt(n, d)}</span> <span class="small muted">د.ل</span>`;
  const pill = (text, tone, dot) => `<span class="pill ${tone || 'neutral'}">${dot ? '<span class="dot"></span>' : ''}${esc(text)}</span>`;
  const btn = (label, type, attrs, icon) => `<button type="button" class="btn ${type || 'secondary'}" ${attrs || ''}>${icon ? I(icon, 'sm') : ''}${label}</button>`;
  const stat = (label, value, unit, note, opts) => {
    opts = opts || {};
    return `<div class="stat ${opts.warn ? 'warn' : ''} ${opts.go ? 'link' : ''}" ${opts.go ? `data-go="${opts.go}" role="link" tabindex="0"` : ''}>
      <div class="l">${label}</div>
      <div class="v"><b>${value}</b>${unit ? `<span>${unit}</span>` : ''}</div>
      ${note ? `<div class="n">${note}</div>` : ''}
    </div>`;
  };
  const head = (title, sub, actions, crumb) => `<div class="head">
      <div class="title">${crumb ? `<div class="crumb">${crumb}</div>` : ''}<h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
      ${actions ? `<div class="actions">${actions}</div>` : ''}
    </div>`;
  const meter = (used, max, cls) => {
    const pct = max ? Math.min(100, Math.round(used / max * 100)) : 0;
    const tone = cls || (pct >= 95 ? 'a' : pct >= 80 ? 'y' : '');
    return `<div class="meter"><i class="${tone}" style="width:${pct}%"></i></div>`;
  };

  /* Lookups */
  const shopBy = slug => D.SHOPS.find(s => s.slug === slug);
  const teamBy = id => D.TEAM.find(t => t.id === id) || { name: 'النظام', initial: '·' };
  const stageBy = id => D.STAGES.find(s => s.id === id);
  const planName = p => ({ free: 'المجانية', basic: 'Basic', pro: 'Pro' }[p] || '—');
  const planPrice = p => { const x = D.PLANS.find(q => q.id === p); return x ? x.price : 0; };
  const planObj = p => D.PLANS.find(q => q.id === p);
  const allowance = s => { const p = planObj(s.plan); return (p ? p.sms : 0) + (s.topups || 0) * D.SETTINGS.smsPack; };
  const payPill = s => {
    if (s.pay === 'paid') return pill('مدفوع حتى ' + s.paidUntil, 'teal');
    if (s.pay === 'overdue') return s.daysLate > D.SETTINGS.graceDays ? pill(`متأخر ${s.daysLate} أيام · انتهت المهلة`, 'alert', true) : pill(`متأخر ${s.daysLate} أيام · ضمن المهلة`, 'yellow', true);
    if (s.pay === 'due') return pill('أول دفعة مستحقة اليوم', 'yellow', true);
    if (s.pay === 'trial') return pill(`تجربة · ${s.trialLeft} أيام`, 'yellow');
    if (s.pay === 'suspended') return pill('موقوف', 'alert', true);
    return pill(s.plan === 'free' ? 'مجانية' : '—', 'neutral');
  };
  const stagePill = s => { const st = stageBy(s.stage); return pill(st.label, st.tone, true); };
  const planPill = s => {
    if (s.plan === 'pro') return pill(s.stage === 'trial' ? 'تجربة Pro' : 'Pro', s.stage === 'trial' ? 'yellow' : 'solid');
    if (s.plan === 'basic') return pill('Basic', 'teal');
    if (s.plan === 'free') return pill('مجانية', 'neutral');
    if (s.interest) return pill('مهتم بـ ' + planName(s.interest), 'yellow');
    return pill('غير محدد', 'neutral');
  };

  /* Deterministic fake QR code (not scannable). */
  const qr = (seed) => {
    const n = 25; let x = 0; for (const c of String(seed)) x = (x * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    let r = '';
    const finder = (cx, cy) => `<rect x="${cx}" y="${cy}" width="7" height="7" fill="#13453B"/><rect x="${cx + 1}" y="${cy + 1}" width="5" height="5" fill="#fff"/><rect x="${cx + 2}" y="${cy + 2}" width="3" height="3" fill="#13453B"/>`;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const inF = (i < 8 && j < 8) || (i < 8 && j > n - 9) || (i > n - 9 && j < 8);
      if (!inF && rnd() > 0.52) r += `<rect x="${j}" y="${i}" width="1" height="1" fill="#13453B"/>`;
    }
    return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-label="QR">${r}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
  };

  /* Modal + toast */
  const modalRoot = () => document.getElementById('modal-root');
  function openModal(o) {
    const html = `<div class="modal-wrap" data-act="backdrop"><div class="modal ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">
      <div class="modal-h"><div class="grow"><h2>${o.title}</h2>${o.sub ? `<div class="sub small">${o.sub}</div>` : ''}</div>
      <button class="icon-btn" data-act="close" aria-label="إغلاق">${I('x', 'sm')}</button></div>
      <div class="modal-b">${o.body}</div>
      <div class="modal-f">${o.foot || ''}</div></div></div>`;
    modalRoot().innerHTML = html;
    const f = modalRoot().querySelector('input:not([type=checkbox]):not([type=radio]), select, textarea');
    if (f && window.innerWidth > 520) setTimeout(() => f.focus(), 30);
  }
  function closeModal() { modalRoot().innerHTML = ''; }
  let toastTimer;
  function toast(msg, icon) {
    const el = document.getElementById('toast-root');
    el.innerHTML = `<div class="toast" role="status">${I(icon || 'check')}<span>${msg}</span></div>`;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.innerHTML = ''; }, 3200);
  }


  /* ---------- Shared by several features ---------- */
  /* Barbers of a shop: named ones from shop-detail/data.js, otherwise generated. Used by shop detail and owner view. */
  const NAMES = ['أحمد', 'محمد', 'عبدالرحمن', 'مراد', 'حمزة', 'أنس'];
  const barbersOf = s => (D.BARBERS || {})[s.slug] || Array.from({ length: s.barbers }, (_, i) => ({
    name: i === 0 ? s.owner + ' · المالك' : NAMES[i] + ' ' + ['الزوي', 'الككلي', 'المصراتي', 'الشريف', 'بن عامر'][i % 5],
    bookings: Math.max(4, Math.round((s.bookingsMonth || 0) / s.barbers) + (i % 2 ? -6 : 7)), noShow: [4, 6, 3, 8, 5, 7][i], status: [i === 2 ? 'إجازة' : 'متاح اليوم', i === 2 ? 'neutral' : 'teal']
  }));
  const daysAgo = d => d === 0 ? 'اليوم' : d === 1 ? 'أمس' : `منذ ${d} أيام`;

  /* Shop filters used by the pipeline and the shops list. */
  function matches(s) {
    if (ST.district !== 'all' && s.district !== ST.district) return false;
    const q = ST.search.trim();
    if (q && !(s.name.includes(q) || s.owner.includes(q) || s.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')))) return false;
    return true;
  }
  function districtChips(list) {
    const c = d => list.filter(s => d === 'all' || s.district === d).length;
    return `<div class="chips" role="group" aria-label="المنطقة"><span class="lbl-s">المنطقة:</span>
      ${['all', ...D.DISTRICTS].map(d => `<button class="chip ${ST.district === d ? 'on' : ''}" data-act="district" data-v="${d}">${d === 'all' ? 'كل طرابلس' : d}<span class="n">${c(d)}</span></button>`).join('')}</div>`;
  }
  const searchBox = ph => `<div class="search">${I('search', 'sm')}<input id="q" class="input" placeholder="${ph}" value="${esc(ST.search)}" data-input="search"></div>`;

  window.U = { I, LOGO, esc, fmt, lyd, pill, btn, stat, head, meter, shopBy, teamBy, stageBy, planName, planPrice, planObj, allowance, payPill, stagePill, planPill, qr, openModal, closeModal, toast, matches, districtChips, searchBox, barbersOf, daysAgo };
})();
