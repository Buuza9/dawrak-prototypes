/* دورك customer app · splash/: animated logo splash (first time and returning user).
   Registers its screens with the core router (core/app.js) and reaches other features only by screen name. */
(function () {
  const S = App.state;
  const { N, FIRST } = UI.kit;
  /* ============================ splash ============================ */
  const splashMark = () => `<svg class="a-sp-mark" viewBox="0 0 64 48" aria-hidden="true">
    <defs><linearGradient id="a-spg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="a-spc"><path d="M8 10h34v28H8a3 3 0 0 1-3-3v-7a4 4 0 0 0 0-8v-7a3 3 0 0 1 3-3z"/><path d="M42 10h14a3 3 0 0 1 3 3v7a4 4 0 0 0 0 8v7a3 3 0 0 1-3 3H42z"/></clipPath></defs>
    <g transform="rotate(-10 32 24)">
      <path class="a-sp-main" d="M8 10h35v28H8a3 3 0 0 1-3-3v-7a4 4 0 0 0 0-8v-7a3 3 0 0 1 3-3z" fill="#e6b13a"/>
      <path class="a-sp-stub" d="M42 10h14a3 3 0 0 1 3 3v7a4 4 0 0 0 0 8v7a3 3 0 0 1-3 3H42z" fill="#e6b13a"/>
      <g clip-path="url(#a-spc)"><rect class="a-sp-shine" x="-16" y="4" width="12" height="40" fill="url(#a-spg)"/></g>
      <path class="a-sp-d a-sp-d1" d="M42 13v4"/><path class="a-sp-d a-sp-d2" d="M42 21v4"/><path class="a-sp-d a-sp-d3" d="M42 29v4"/>
    </g></svg>`;
  const splash = back => `<div class="a-splash">
      <div class="a-sp-glow"></div>
      <div class="a-sp-center">
        <div class="a-sp-rings" aria-hidden="true"><i></i><i></i><i></i></div>
        ${splashMark()}
        <div class="a-sp-word"><span>دورك</span></div>
        <div class="a-sp-tag">احجز دورك</div>
        ${back ? `<div class="a-sp-hi">مرحبتين يا ${FIRST()}، قدّامك ${N(2)} اليوم</div>` : ''}
      </div>
      <div class="a-sp-foot"><span class="a-sp-bar"><i></i></span><small>طرابلس · ليبيا</small></div>
    </div>`;
  App.screen('splash', { title: 'SP · سبلاش متحرك (أول مرة)', tab: null, dark: true, light: true, render: () => splash(false), auto: { after: 2500, go: 'welcome' } });
  App.screen('splash-back', { title: 'SP2 · سبلاش (مستخدم راجع)', tab: null, dark: true, light: true, render: () => splash(true), auto: { after: 2500, go: 'home' } });
})();
