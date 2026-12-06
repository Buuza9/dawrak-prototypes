/* دورك Dawrak: shared icons and illustrations (inline SVG, no remote images).
   Source of truth: prototypes/shared/art.js. Each prototype folder keeps an identical
   copy in core/art.js; run prototypes/shared/sync.sh after editing.
   API (all return SVG markup strings):
     Ico(name, size?)            stroke icon, currentColor. Names: see ICONS below.
     Art.interior(v)             barbershop interior photo-illustration (v = 0..5 variants)
     Art.fade(v)                 back of a head with a skin fade (v = 0..3)
     Art.portrait(key)           barber portrait bust: nader | salem | ahmed | malik | omar | taha | khaled | yusuf | kid
     Art.beard(v)                customer in the chair, beard trim (v = 0..1)
     Art.storefront(name, v)     shop facade with sign text
     Art.map(opts)               Tripoli street map background (pins are added in HTML on top)
     Art.qr(seed, size)          QR-style code
     Art.mark(size)              the ticket logomark
     Art.logo(size)              mark + دورك wordmark (stacked)
     Art.mosque(), Art.moon()    small scene icons for Friday / Eid states
   Every illustration uses preserveAspectRatio="xMidYMid slice", so give the container a size. */
(function () {
  const S = (vb, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" ${extra}>${body}</svg>`;

  /* ---------------- icons ---------------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    homeFill: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.6"/>',
    pinFill: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="9" r="2.6" fill="#fbf7ee" stroke="none"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    bellFill: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" fill="currentColor"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    bellOff: '<path d="M8.6 4.6A6 6 0 0 1 18 11v4"/><path d="M6 11v5l-1.5 2H17"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/><path d="m3 3 18 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.4-6 8-6s6.8 2 8 6"/>',
    userFill: '<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c1.2-4 4.4-6 8-6s6.8 2 8 6z" fill="currentColor"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.9-3.4 3.5-5 6.5-5s5.6 1.6 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15.3c1.7.6 3 2.1 3.5 4.7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
    heartFill: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" fill="currentColor"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>',           /* RTL back = arrow pointing right */
    forward: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    chevU: '<path d="m6 15 6-6 6 6"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 0 0 6.7 6.7L16 14l4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    whatsapp: '<path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.1z"/><path d="M9 9.2c0 2.8 2.4 5.5 5.6 5.8l1.2-1.3-1.7-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-1.7z" fill="currentColor" stroke="none"/>',
    nav: '<path d="M20 4 4 11l7 2 2 7z"/>',
    navFill: '<path d="M20 4 4 11l7 2 2 7z" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.6"/><circle cx="6" cy="17.5" r="2.6"/><path d="M8.2 8 20 18M8.2 16 20 6"/>',
    razor: '<path d="M7 3h10v5H7z"/><path d="M9 8v3h6V8M10.5 11v9.5a1.5 1.5 0 0 0 3 0V11"/>',
    beard: '<path d="M5 8c0 7 3 12 7 12s7-5 7-12"/><path d="M9 13c1 .8 2 1.2 3 1.2s2-.4 3-1.2"/><path d="M5 8V5M19 8V5"/>',
    kid: '<circle cx="12" cy="9" r="4.5"/><path d="M10 8.5h.01M14 8.5h.01M10.3 11c1 .8 2.4.8 3.4 0"/><path d="M6 21c.8-3 3.2-4.8 6-4.8s5.2 1.8 6 4.8"/><path d="M11 4.6c.4-1 1.6-1.4 2.4-.8"/>',
    combo: '<circle cx="6" cy="7" r="2.3"/><circle cx="6" cy="17" r="2.3"/><path d="m8 8.3 6 5M8 15.7l6-5"/><path d="M15 6c0 5 1.6 9 4 9s2-3 2-6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    ticket: '<path d="M3.5 7.5a2 2 0 0 0 2-2h13a2 2 0 0 0 2 2v2.2a2.3 2.3 0 0 0 0 4.6v2.2a2 2 0 0 0-2 2h-13a2 2 0 0 0-2-2v-2.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M14.5 6v2M14.5 11v2M14.5 16v2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16.3 9.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3z"/>',
    map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9M12 16.8h.01"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/>',
    logout: '<path d="M14 4h4.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    wifiOff: '<path d="M2 8.5a15 15 0 0 1 5.2-3M11 4.1a15 15 0 0 1 11 4.4M5 12a10 10 0 0 1 4.3-2.4M15.4 10.3A10 10 0 0 1 19 12M8.5 15.5a5 5 0 0 1 7 0M12 19.5h.01M3 3l18 18"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.4L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.6 4.4l1.4-1.9M20 20v-4.5h-4.5"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="17" height="12" rx="2.5"/><circle cx="16.5" cy="14" r="1.3" fill="currentColor"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8L10 3.8h4L15.7 6h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="m4 18 5.5-5.5 4 4 2.5-2.5 4.5 4.5"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2M18 16v2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    door: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M3.5 21h17"/><circle cx="14.5" cy="12.5" r="1" fill="currentColor"/>',
    coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2.5M12 3.5v2.5"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17h.01"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    printer: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15"/>',
    send: '<path d="M20.5 3.5 3.5 10.5l7 3 3 7z"/><path d="m10.5 13.5 4-4"/>',
    message: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v10a1.5 1.5 0 0 1-1.5 1.5H9l-5 3.5z"/>',
    sms: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v10a1.5 1.5 0 0 1-1.5 1.5H9l-5 3.5z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
    mosque: '<path d="M4 21V13h16v8M12 4c3 2 4.5 4 4.5 6.5V13h-9v-2.5C7.5 8 9 6 12 4zM12 2v2M2.5 21h19M10 21v-3.5a2 2 0 0 1 4 0V21"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M10 2.5h4"/>',
    walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6.5L14 17v4M8 11.5l3-3.5 3 1.5 1.5 3 2.5.5M11 8l-1 5"/>',
    car: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 12h17v5h-17z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
    target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    more: '<circle cx="5.5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sparkle: '<path d="M12 3c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7z"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    hourglass: '<path d="M6.5 3h11M6.5 21h11M7.5 3c0 5 9 6 9 9s-9 4-9 9M16.5 3c0 5-9 6-9 9s9 4 9 9"/>',
    flag: '<path d="M5 21V4M5 4.5h11l-2 4 2 4H5"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
    block: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    dashboard: '<rect x="3.5" y="3.5" width="7" height="9" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="15.5" width="7" height="5" rx="1.5"/>',
    queue: '<circle cx="6" cy="8" r="2.5"/><circle cx="12" cy="8" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M2.5 18c.6-2.6 1.8-4 3.5-4s2.9 1.4 3.5 4M8.5 18c.6-2.6 1.8-4 3.5-4s2.9 1.4 3.5 4M14.5 18c.6-2.6 1.8-4 3.5-4s2.9 1.4 3.5 4"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    lockScreen: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 5h4"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8C10 4 6.5 4.5 7.5 7c.5 1 4.5 1 4.5 1zm0 0c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    swap: '<path d="M7 4 4 7l3 3M4 7h13M17 20l3-3-3-3M20 17H7"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V13c0 4.5-2.5 8-6.5 8-3 0-4.5-1.5-6-4.5L3 13.5a1.5 1.5 0 0 1 2.5-1.5L8 14.5"/>',
  };
  window.Ico = (name, size = 24, sw = 2) => {
    const p = ICONS[name] || ICONS.info;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  };
  window.Ico.names = Object.keys(ICONS);

  /* ---------------- illustration helpers ---------------- */
  let uid = 0;
  const id = p => `${p}${++uid}`;
  const SKIN = ['#c98d64', '#b07a52', '#d9a37c', '#9c6744', '#e0b08a'];
  const HAIR = ['#1d1612', '#2a1d15', '#120d0a', '#3a2a1e'];

  /* a leather barber chair, drawn at origin, ~150 wide x 230 tall, facing the viewer slightly */
  const chair = (x, y, s = 1, leather = '#1f2624', metal = '#c9c4b8') => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="75" cy="232" rx="70" ry="10" fill="#000" opacity=".16"/>
      <rect x="66" y="178" width="18" height="44" rx="4" fill="${metal}"/>
      <path d="M30 222h90l-8 10H38z" fill="${metal}"/>
      <rect x="22" y="0" width="106" height="44" rx="20" fill="${leather}"/>
      <rect x="40" y="38" width="70" height="10" rx="4" fill="${metal}" opacity=".8"/>
      <path d="M16 52q59-12 118 0l-6 104q-53 10-106 0z" fill="${leather}"/>
      <path d="M30 62q45-8 90 0M28 82q47-8 94 0M27 102q48-8 96 0M26 122q49-8 98 0" stroke="#fff" stroke-opacity=".07" stroke-width="3" fill="none"/>
      <path d="M8 150q67-14 134 0l-4 30q-63 10-126 0z" fill="${leather}"/>
      <rect x="0" y="118" width="26" height="14" rx="7" fill="${leather}"/><rect x="124" y="118" width="26" height="14" rx="7" fill="${leather}"/>
      <path d="M24 54q8 50 4 98" stroke="#fff" stroke-opacity=".12" stroke-width="4" fill="none"/>
    </g>`;

  const plant = (x, y, s = 1, pot = '#c9a27a') => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M10 60h40l-5 36H15z" fill="${pot}"/>
      <path d="M30 60C28 40 10 30 0 30c12 6 20 18 22 30M30 60c2-22 20-34 32-32-12 6-20 18-24 32M30 60c-2-26 2-46 8-56 2 18-2 38-4 56M30 60c-8-14-24-18-30-14 10 2 20 8 26 16" fill="#3f6b4e"/>
      <path d="M30 60c4-16 14-26 26-26-10 6-16 16-20 26" fill="#58876a"/>
    </g>`;

  const bottles = (x, y) => `
    <g transform="translate(${x} ${y})">
      <rect x="0" y="10" width="12" height="26" rx="3" fill="#2b2b2b"/><rect x="3" y="4" width="6" height="7" fill="#2b2b2b"/>
      <rect x="16" y="16" width="14" height="20" rx="4" fill="#e9d6b0"/><rect x="20" y="10" width="6" height="7" fill="#c7a36e"/>
      <rect x="34" y="6" width="10" height="30" rx="3" fill="#7b4a2b"/><rect x="36" y="0" width="6" height="7" fill="#2b2b2b"/>
      <circle cx="54" cy="30" r="7" fill="#d8b27a"/><rect x="50" y="20" width="8" height="6" rx="2" fill="#a07a44"/>
    </g>`;

  const INTERIOR = [
    { wall: '#efe3c8', wall2: '#e2d0aa', floor: '#c8b08a', mirror: 'arch', frame: '#8a6a45', leather: '#1f2624', accent: '#13453b', light: true },
    { wall: '#dfe3d5', wall2: '#c9d0bd', floor: '#a99a80', mirror: 'round', frame: '#2b2b2b', leather: '#2c2a26', accent: '#3f6b4e', light: true },
    { wall: '#2a3a35', wall2: '#1d2b27', floor: '#5a4a3a', mirror: 'rect', frame: '#c9a46a', leather: '#121615', accent: '#e6b13a', light: false },
    { wall: '#ead7c0', wall2: '#d9bf9f', floor: '#9b7b5a', mirror: 'arch', frame: '#1f2624', leather: '#5a3524', accent: '#b5452f', light: true },
    { wall: '#e9e4d6', wall2: '#d7cfbb', floor: '#b9a98c', mirror: 'round', frame: '#c9a46a', leather: '#13453b', accent: '#13453b', light: true },
    { wall: '#3b2f27', wall2: '#2a211b', floor: '#6b5644', mirror: 'arch', frame: '#d6b47c', leather: '#1a1a1a', accent: '#e6b13a', light: false },
  ];

  const mirrorShape = (kind, x, y, w, h, frame) => {
    if (kind === 'round') return `<circle cx="${x + w / 2}" cy="${y + w / 2}" r="${w / 2}" fill="${frame}"/><circle cx="${x + w / 2}" cy="${y + w / 2}" r="${w / 2 - 6}" fill="url(#MG)"/>`;
    if (kind === 'rect') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${frame}"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3" fill="url(#MG)"/>`;
    return `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z" fill="${frame}"/><path d="M${x + 6} ${y + h}V${y + w / 2}a${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${w - 12} 0V${y + h}z" fill="url(#MG)"/>`;
  };

  const Art = {};

  Art.interior = (v = 0) => {
    const c = INTERIOR[((v % INTERIOR.length) + INTERIOR.length) % INTERIOR.length];
    const g = id('ig');
    const sun = c.light ? `<g opacity=".35" fill="#fff8e6">${[0, 1, 2, 3, 4].map(i => `<path d="M${-40 + i * 70} 0l60 0-120 220h-60z" transform="rotate(8)" opacity="${.5 - i * .06}"/>`).join('')}</g>` : '<circle cx="320" cy="40" r="120" fill="#e6b13a" opacity=".08"/>';
    return S('0 0 400 300', `
      <defs>
        <linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.wall}"/><stop offset="1" stop-color="${c.wall2}"/></linearGradient>
        <linearGradient id="MG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.light ? '#f7f3ea' : '#4a5a55'}"/><stop offset=".55" stop-color="${c.light ? '#d9dcd5' : '#2f3c38'}"/><stop offset="1" stop-color="${c.light ? '#eef0ea' : '#3c4a45'}"/></linearGradient>
        <linearGradient id="${g}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.floor}"/><stop offset="1" stop-color="${c.wall2}"/></linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#${g}w)"/>
      ${sun}
      <rect y="228" width="400" height="72" fill="url(#${g}f)"/>
      <rect y="226" width="400" height="4" fill="#000" opacity=".08"/>
      ${mirrorShape(c.mirror, 40, 40, 92, 150, c.frame)}
      ${mirrorShape(c.mirror, 168, 40, 92, 150, c.frame)}
      ${mirrorShape(c.mirror, 296, 40, 92, 150, c.frame)}
      <rect x="20" y="186" width="380" height="12" rx="3" fill="${c.frame}"/>
      <rect x="20" y="198" width="380" height="32" fill="${c.frame}" opacity=".55"/>
      ${bottles(60, 150)}${bottles(312, 150)}
      <g stroke="${c.light ? '#3a3a3a' : '#d6b47c'}" stroke-width="2"><path d="M86 0v22M214 0v22M342 0v22"/></g>
      <g fill="${c.light ? '#2b2b2b' : '#d6b47c'}"><path d="M74 22h24l6 12H68zM202 22h24l6 12h-36zM330 22h24l6 12h-36z"/></g>
      <g fill="#fff3c9" opacity="${c.light ? .5 : .9}"><ellipse cx="86" cy="36" rx="12" ry="3"/><ellipse cx="214" cy="36" rx="12" ry="3"/><ellipse cx="342" cy="36" rx="12" ry="3"/></g>
      ${plant(0, 196, .9)}${plant(352, 200, .8, '#8a6a45')}
      ${chair(150, 92, .9, c.leather)}
      ${chair(-20, 120, .82, c.leather)}
      ${chair(300, 120, .82, c.leather)}
      <rect width="400" height="300" fill="${c.accent}" opacity=".05"/>`);
  };

  /* back-of-head skin fade */
  Art.fade = (v = 0) => {
    const skin = SKIN[v % SKIN.length], hair = HAIR[v % HAIR.length];
    const g = id('fd');
    const bg = ['#d8c3a0', '#c9b58f', '#b9a27c', '#d2c09c'][v % 4];
    const curly = v % 2 === 0;
    const top = curly
      ? Array.from({ length: 22 }, (_, i) => { const a = Math.PI * (i / 21); const r = 84 + (i % 3) * 6; return `<circle cx="${200 + Math.cos(Math.PI - a) * r}" cy="${104 - Math.sin(a) * r * .7}" r="${15 + (i % 4) * 3}" fill="${hair}"/>`; }).join('') + `<ellipse cx="200" cy="92" rx="90" ry="54" fill="${hair}"/>`
      : `<path d="M104 118c-4-56 40-84 96-84s102 28 98 84c-30-10-64-14-98-14s-68 4-96 14z" fill="${hair}"/><path d="M120 70c30-20 80-26 130-8" stroke="#fff" stroke-opacity=".12" stroke-width="5" fill="none"/>`;
    return S('0 0 400 300', `
      <defs>
        <radialGradient id="${g}b" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#f3e6c8"/><stop offset="1" stop-color="${bg}"/></radialGradient>
        <linearGradient id="${g}h" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${hair}"/><stop offset=".5" stop-color="${hair}" stop-opacity=".5"/><stop offset=".72" stop-color="${hair}" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#${g}b)"/>
      <rect x="300" y="20" width="90" height="200" rx="8" fill="#8a6a45" opacity=".35"/>
      <ellipse cx="60" cy="230" rx="70" ry="90" fill="#3f6b4e" opacity=".35"/>
      <path d="M150 300c0-40 4-70 14-92h72c10 22 14 52 14 92z" fill="${skin}"/>
      <path d="M90 300c10-40 50-60 110-60s100 20 110 60z" fill="#1f2624"/>
      <path d="M150 248c16 10 34 14 50 14s34-4 50-14" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/>
      <ellipse cx="200" cy="140" rx="100" ry="104" fill="${skin}"/>
      <path d="M100 140c0-60 44-100 100-100s100 40 100 100v24c-30-8-64-12-100-12s-70 4-100 12z" fill="url(#${g}h)"/>
      ${top}
      <ellipse cx="300" cy="156" rx="14" ry="24" fill="${skin}"/><path d="M302 142c6 6 6 22 0 28" stroke="#000" stroke-opacity=".15" stroke-width="3" fill="none"/>
      <path d="M110 186c26 14 58 20 90 20s64-6 90-20" stroke="${hair}" stroke-opacity=".18" stroke-width="10" fill="none"/>`);
  };

  /* portrait busts; keep features minimal and friendly */
  const PEOPLE = {
    nader:  { skin: '#c98d64', hair: '#1d1612', style: 'curly', beard: 'short', shirt: '#efe7d6', bg: '#d9d3c4', collar: 'turtle' },
    salem:  { skin: '#b07a52', hair: '#120d0a', style: 'short', beard: 'full', shirt: '#13453b', bg: '#d3cbb8', collar: 'tee' },
    ahmed:  { skin: '#d9a37c', hair: '#2a1d15', style: 'quiff', beard: 'stubble', shirt: '#1f2624', bg: '#cfc9bb', collar: 'tee' },
    malik:  { skin: '#c48a60', hair: '#1d1612', style: 'curly', beard: 'none', shirt: '#2b2b2b', bg: '#d6d2c8', collar: 'tee' },
    omar:   { skin: '#9c6744', hair: '#120d0a', style: 'buzz', beard: 'full', shirt: '#8a6a45', bg: '#d8c7a6', collar: 'shirt' },
    taha:   { skin: '#e0b08a', hair: '#3a2a1e', style: 'side', beard: 'short', shirt: '#3f6b4e', bg: '#dcd3bd', collar: 'shirt' },
    khaled: { skin: '#c98d64', hair: '#1d1612', style: 'side', beard: 'short', shirt: '#25524a', bg: '#e6b13a', collar: 'tee' },
    yusuf:  { skin: '#b98256', hair: '#2a1d15', style: 'short', beard: 'stubble', shirt: '#efe7d6', bg: '#cfd6c8', collar: 'shirt' },
    kid:    { skin: '#e0b08a', hair: '#2a1d15', style: 'side', beard: 'none', shirt: '#e6b13a', bg: '#dfe3d5', collar: 'tee', kid: true },
  };
  Art.portrait = (key = 'nader') => {
    const p = PEOPLE[key] || PEOPLE.nader;
    const g = id('pt');
    const k = p.kid ? .86 : 1;
    const hairTop = {
      curly: Array.from({ length: 16 }, (_, i) => { const a = Math.PI * (i / 15); return `<circle cx="${150 + Math.cos(Math.PI - a) * 52}" cy="${98 - Math.sin(a) * 46}" r="${15 + (i % 3) * 3}" fill="${p.hair}"/>`; }).join(''),
      short: `<path d="M96 104c0-40 24-62 54-62s54 22 54 62c-8-16-26-24-54-24s-46 8-54 24z" fill="${p.hair}"/>`,
      quiff: `<path d="M96 108c-2-44 20-70 60-70 26 0 46 14 50 40-6-4-14-6-22-4 12 10 18 22 20 36-10-14-30-22-54-22-26 0-44 8-54 20z" fill="${p.hair}"/>`,
      buzz: `<path d="M98 104c0-36 22-56 52-56s52 20 52 56c-10-12-28-18-52-18s-42 6-52 18z" fill="${p.hair}" opacity=".85"/>`,
      side: `<path d="M96 106c0-42 24-64 56-64 30 0 52 20 52 58-18-18-42-26-70-24-14 2-28 12-38 30z" fill="${p.hair}"/>`,
    }[p.style];
    const beard = {
      none: '',
      stubble: `<path d="M106 128c4 34 22 54 44 54s40-20 44-54c-8 18-24 24-44 24s-36-6-44-24z" fill="${p.hair}" opacity=".35"/>`,
      short: `<path d="M104 122c2 40 22 62 46 62s44-22 46-62c-8 20-26 28-46 28s-38-8-46-28z" fill="${p.hair}" opacity=".9"/><path d="M134 156c10 5 22 5 32 0" stroke="${p.skin}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      full: `<path d="M102 118c0 52 22 80 48 80s48-28 48-80c-8 24-26 34-48 34s-40-10-48-34z" fill="${p.hair}"/><path d="M134 158c10 5 22 5 32 0" stroke="${p.skin}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    }[p.beard];
    const collar = p.collar === 'turtle'
      ? `<path d="M120 196h60v26h-60z" fill="${p.shirt}"/><path d="M120 204h60M120 212h60" stroke="#000" stroke-opacity=".08" stroke-width="3"/>`
      : p.collar === 'shirt' ? `<path d="M126 204l24 22 24-22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>` : '';
    return S('0 0 300 300', `
      <defs><radialGradient id="${g}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="${p.bg}"/></radialGradient></defs>
      <rect width="300" height="300" fill="url(#${g})"/>
      <g transform="translate(${150 - 150 * k} ${(1 - k) * 120}) scale(${k})">
        <path d="M40 300c6-60 50-92 110-92s104 32 110 92z" fill="${p.shirt}"/>
        <path d="M128 176h44v40c-8 8-36 8-44 0z" fill="${p.skin}"/>
        ${collar}
        <ellipse cx="150" cy="118" rx="50" ry="62" fill="${p.skin}"/>
        <ellipse cx="99" cy="124" rx="8" ry="13" fill="${p.skin}"/><ellipse cx="201" cy="124" rx="8" ry="13" fill="${p.skin}"/>
        ${hairTop}
        ${beard}
        <path d="M124 108q8-6 16 0M160 108q8-6 16 0" stroke="${p.hair}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="132" cy="119" r="3.6" fill="#1a1411"/><circle cx="168" cy="119" r="3.6" fill="#1a1411"/>
        <path d="M150 122c-2 10-4 16 1 18" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M138 150q12 8 24 0" stroke="#5a2e22" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      </g>`);
  };

  /* customer reclined in the chair with a cape (beard service) */
  Art.beard = (v = 0) => {
    const skin = SKIN[(v + 1) % SKIN.length], hair = HAIR[v % HAIR.length];
    return S('0 0 400 300', `
      <rect width="400" height="300" fill="${v ? '#c9d0bd' : '#e2d0aa'}"/>
      <rect x="250" y="0" width="150" height="300" fill="#8a6a45" opacity=".25"/>
      <circle cx="320" cy="60" r="60" fill="#fff8e6" opacity=".4"/>
      <path d="M0 240c60-30 140-40 220-30l60 90H0z" fill="#1f2624"/>
      <path d="M40 300c10-50 60-80 130-80s110 40 120 80z" fill="#f0e7d1"/>
      <path d="M120 230c30 10 70 10 100-4" stroke="#13453b" stroke-width="6" fill="none"/>
      <g transform="rotate(-18 190 150)">
        <ellipse cx="190" cy="150" rx="62" ry="74" fill="${skin}"/>
        <path d="M128 140c0-50 28-78 62-78s62 28 62 78c-10-20-34-30-62-30s-52 10-62 30z" fill="${hair}"/>
        <path d="M130 158c2 50 28 74 60 74s58-24 60-74c-10 26-34 36-60 36s-50-10-60-36z" fill="${hair}"/>
        <path d="M172 186c12 5 24 5 36 0" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M164 140q9 4 18 0M200 140q9 4 18 0" stroke="#1a1411" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      </g>
      <rect x="0" y="210" width="80" height="40" rx="18" fill="#1f2624"/>`);
  };

  Art.storefront = (name = 'استوديو نادر', v = 0) => {
    const awn = ['#13453b', '#b5452f', '#3f6b4e', '#2b2b2b'][v % 4];
    const stripes = Array.from({ length: 10 }, (_, i) => `<rect x="${20 + i * 36}" y="96" width="18" height="40" fill="${i % 2 ? awn : '#f0e7d1'}"/>`).join('');
    return S('0 0 400 300', `
      <rect width="400" height="300" fill="#e9dcc0"/>
      <rect y="250" width="400" height="50" fill="#c8b590"/>
      <rect x="0" y="246" width="400" height="6" fill="#a99a80"/>
      <rect x="20" y="40" width="360" height="210" fill="#f6efe0"/>
      <rect x="20" y="40" width="360" height="56" fill="${awn}"/>
      <text x="200" y="77" text-anchor="middle" font-family="Alexandria, Cairo, sans-serif" font-weight="800" font-size="24" fill="#e6b13a">${name}</text>
      ${stripes}
      <path d="M20 136q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0q9 10 18 0" fill="${awn}"/>
      <rect x="44" y="150" width="190" height="96" rx="4" fill="#a8bdb4"/>
      <rect x="44" y="150" width="190" height="96" rx="4" fill="url(#none)" stroke="#2b2b2b" stroke-width="5"/>
      <path d="M60 160l40 80M110 160l30 60" stroke="#fff" stroke-opacity=".45" stroke-width="6"/>
      <rect x="260" y="150" width="90" height="100" rx="4" fill="#2b3a35"/>
      <circle cx="336" cy="202" r="4" fill="#e6b13a"/>
      <rect x="360" y="140" width="12" height="70" rx="6" fill="#fff"/>
      <path d="M360 150l12-8M360 166l12-8M360 182l12-8M360 198l12-8" stroke="#b5452f" stroke-width="5"/>
      ${plant(236, 192, .6)}`);
  };

  /* Tripoli-like map: sea to the north (top), corniche, grid streets, parks. */
  Art.map = (o = {}) => {
    const dark = !!o.dark;
    const land = dark ? '#18332d' : '#ece6d6', road = dark ? '#26453d' : '#ffffff', minor = dark ? '#1f3d35' : '#f7f3ea', park = dark ? '#1f4237' : '#d7e0c6', sea = dark ? '#0f2a24' : '#cfe0dc', label = dark ? '#7f978f' : '#8b8676';
    const streets = [];
    for (let i = -6; i < 16; i++) streets.push(`<path d="M${i * 60} -40 L${i * 60 + 160} 900" stroke="${minor}" stroke-width="9"/>`);
    for (let j = 0; j < 22; j++) streets.push(`<path d="M-80 ${j * 52 + 40} L520 ${j * 52 - 40}" stroke="${minor}" stroke-width="9"/>`);
    const L = (x, y, t, r = -12, s = 13) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-family="Cairo, sans-serif" font-weight="700" font-size="${s}" fill="${label}" text-anchor="middle">${t}</text>`;
    return S('0 0 400 860', `
      <rect width="400" height="860" fill="${land}"/>
      ${streets.join('')}
      <path d="M0 0h400v120c-60 14-120 6-180 22S60 170 0 160z" fill="${sea}"/>
      <path d="M0 160c60 10 120-2 220-18s120-8 180-22" stroke="${road}" stroke-width="16" fill="none"/>
      <path d="M-20 520 L460 340" stroke="${road}" stroke-width="20"/>
      <path d="M120 900 L300 120" stroke="${road}" stroke-width="18"/>
      <path d="M-40 760 L460 620" stroke="${road}" stroke-width="14"/>
      <path d="M40 260q40 30 100 20t110 40 90 10l20 70q-80 10-140-20T70 330z" fill="${park}"/>
      <rect x="250" y="560" width="120" height="90" rx="14" fill="${park}" transform="rotate(-14 310 600)"/>
      <circle cx="90" cy="690" r="46" fill="${park}"/>
      ${L(300, 60, 'البحر المتوسط', 0, 14)}
      ${L(230, 215, 'الكورنيش', -8)}
      ${L(110, 420, 'قرجي', -20)}
      ${L(300, 300, 'حي الأندلس', -20)}
      ${L(270, 500, 'بن عاشور', -20)}
      ${L(120, 600, 'سوق الجمعة', -20)}
      ${L(300, 760, 'عين زارة', -14)}
      ${L(190, 360, 'شارع عمر المختار', -67, 12)}`);
  };

  /* QR-like code (deterministic); finder squares in the corners */
  Art.qr = (seed = 'dawrak', size = 200, fg = '#13453b', bg = '#fbf7ee') => {
    const n = 25; let h = 0;
    for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
    let cells = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inFinder(x, y) && rnd() > .52) cells += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.4" fill="${fg}"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1" fill="${bg}"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".6" fill="${fg}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" width="${size}" height="${size}" shape-rendering="crispEdges" aria-label="QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" rx="2" fill="${bg}"/><g fill="${fg}">${cells}</g>${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}<rect x="${n / 2 - 2.5}" y="${n / 2 - 2.5}" width="5" height="5" rx="1.2" fill="#e6b13a"/></svg>`;
  };

  /* the logomark: a tilted paper ticket with a notch and perforation */
  Art.mark = (size = 48, color = '#e6b13a', cut = '#13453b') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48" width="${size}" height="${size * .75}" aria-hidden="true">
      <g transform="rotate(-10 32 24)">
        <path d="M8 10h48a3 3 0 0 1 3 3v7a4 4 0 0 0 0 8v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7a4 4 0 0 0 0-8v-7a3 3 0 0 1 3-3z" fill="${color}"/>
        <path d="M42 13v4M42 21v4M42 29v4" stroke="${cut}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    </svg>`;

  Art.logo = (size = 120, color = '#e6b13a', cut = '#13453b') => `
    <div class="dw-logo" style="display:inline-flex;flex-direction:column;align-items:center;gap:${size * .02}px;color:${color}">
      ${Art.mark(size * .62, color, cut)}
      <span style="font:900 ${size * .42}px/1 Alexandria, Cairo, sans-serif;letter-spacing:-.02em;margin-top:-${size * .05}px">دورك</span>
    </div>`;

  Art.mosque = (c = '#13453b') => S('0 0 200 120', `
    <rect width="200" height="120" fill="none"/>
    <path d="M60 120V70q40-50 80 0v50z" fill="${c}"/>
    <rect x="30" y="40" width="12" height="80" fill="${c}"/><path d="M30 40l6-14 6 14z" fill="${c}"/>
    <rect x="158" y="40" width="12" height="80" fill="${c}"/><path d="M158 40l6-14 6 14z" fill="${c}"/>
    <path d="M90 120v-24a10 10 0 0 1 20 0v24z" fill="#e6b13a"/>
    <path d="M100 18v10" stroke="${c}" stroke-width="3"/><circle cx="100" cy="16" r="4" fill="#e6b13a"/>`, 'preserveAspectRatio="xMidYMax meet"');

  Art.moon = (c = '#e6b13a') => S('0 0 120 120', `
    <path d="M78 18a44 44 0 1 0 26 66A38 38 0 1 1 78 18z" fill="${c}"/>
    <path d="m92 30 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="${c}"/>`, 'preserveAspectRatio="xMidYMid meet"');

  window.Art = Art;
})();
