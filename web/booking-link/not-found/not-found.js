/* not-found: a mistyped booking link, with a suggestion and the app sheet (notfound, notfound-app).
   Registers its screens and actions with the core router; shared helpers come from BL.ui. */
(function (BL) {
  const { SHOP } = BL.data;
  const { ico, concept, ctaBar, yellow, appSheet } = BL.ui;
  const screen = BL.screen;
  const { go } = BL;

  /* 67 · not found */
  const brokenArt = `<svg viewBox="0 0 280 210" aria-hidden="true">
      <ellipse cx="140" cy="192" rx="110" ry="10" fill="#e3d6b6"/>
      <g transform="rotate(-10 92 110)"><path d="M30 60h96v40a12 12 0 0 0 0 24v40H30a12 12 0 0 1-12-12V72a12 12 0 0 1 12-12z" fill="#13453b"/>
        <path d="M126 60l-8 14 8 12-7 13 7 14-7 12 7 14-8 12 8 13" fill="none" stroke="#f0e7d1" stroke-width="3"/>
        <text x="72" y="122" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="34" fill="#e6b13a">40</text></g>
      <g transform="rotate(12 196 110)"><path d="M150 64h94a12 12 0 0 1 12 12v92a12 12 0 0 1-12 12h-94v-40a12 12 0 0 0 0-24z" fill="#fbf7ee" stroke="#ddd2b8" stroke-width="2"/>
        <text x="204" y="134" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="34" fill="#13453b">4</text>
        <path d="M168 92h60M168 160h44" stroke="#ddd2b8" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="140" cy="34" r="16" fill="#e6b13a"/><text x="140" y="42" text-anchor="middle" font-family="Alexandria, sans-serif" font-weight="800" font-size="22" fill="#0d342c">?</text>
    </svg>`;
  screen('notfound', {
    title: '67d · الرابط مش موجود', group: 'حالات', url: 'nadr',
    render: () => `<div class="scroll">
      <div class="nf-art">${brokenArt}</div>
      <div class="pad" style="text-align:center">
        <h1 class="big-title" style="margin-top:10px">الرابط هذا مش موجود</h1>
        <div class="url-bad"><s>dawrak.ly/nadr</s></div>
        <p class="lead">ممكن فيه حرف غلط، أو المحل غيّر رابطه. اطلب من الحلاق يبعتلك الرابط من جديد، أو امسح الـ QR اللي في المحل.</p>
      </div>
      <div class="pad">
        <div class="row between" style="margin-top:20px"><b style="font:800 15px var(--f-display);color:var(--teal)">تقصد هذا المحل؟</b>${concept()}</div>
        <button class="suggest" style="margin-top:10px" data-act="gobook"><span class="sg-art">${Art.interior(0)}</span><span class="grow"><b>${SHOP.name}</b><span class="sg-url">dawrak.ly/nader</span><br><span class="muted" style="font:600 12.5px var(--f-body)">${SHOP.area}</span></span>${ico('chevL')}</button>
        <div class="ghost-row" style="margin-top:14px"><button class="btn btn-ghost" data-go="notfound-app">${ico('sparkle')}<span>تطبيق دورك</span></button></div>
        <div class="end-space"></div>
      </div>
    </div>
    ${ctaBar(yellow('روح لاستوديو نادر', 'data-act="gobook"'))}`,
  });
  screen('notfound-app', { title: '67e · التطبيق جاي قريبًا (من الرابط الغلط)', group: 'حالات', url: 'nadr', overlay: 'notfound', render: appSheet('notfound') });

  BL.act({
    gobook() { BL.reset(); go('book'); },
  });
})(window.BL);
