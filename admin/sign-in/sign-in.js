/* Sign-in and the "forgot password" modal. */
(function () {
  const { I, LOGO, btn, openModal, toast } = U;

  SCREENS.signin = () => { const S = D.SIGNIN; return {
    bare: true, title: 'تسجيل الدخول',
    html: `<div class="signin">
      <section class="panel">
        <div class="brand" style="padding:0">${LOGO}<div class="word"><b>دورك</b><span>لوحة الإدارة</span></div></div>
        <a class="hub-link" style="margin:0" href="../../index.html">${I('grid', 'sm')}كل النماذج</a>
        <div class="stack" style="gap:18px">
          <h2>للفريق فقط: <em>المحلات، الفوترة، الرسائل</em><br>والدعم في مكان واحد.</h2>
          <div class="big-ticket ticket hide-m">
            <div class="top"><div><div class="small" style="opacity:.7">محلات مدفوعة</div><b class="num" style="font-size:34px">${S.panel.paying}</b></div>
              <div style="text-align:left"><div class="small" style="opacity:.7">نشطة هذا الأسبوع</div><b class="num" style="font-size:34px">${S.panel.activeWeek}</b></div></div>
            <div class="perf"></div>
            <div class="bot"><span>${S.panel.when}</span><span class="num">${S.panel.total} محل</span></div>
          </div>
        </div>
        <div class="small" style="opacity:.8">${I('shield', 'sm')} كل عملية تُسجَّل باسمك في سجل التدقيق.</div>
      </section>
      <section class="formside">
        <form class="form card stack" style="gap:16px" onsubmit="return false">
          <div><h2>تسجيل الدخول</h2><div class="sub">استخدم بريد فريق دورك.</div></div>
          <div class="field"><label for="si-email">البريد الإلكتروني</label><input id="si-email" class="input ltr" type="email" value="${S.email}" autocomplete="username"></div>
          <div class="field"><label for="si-pass">كلمة المرور</label><input id="si-pass" class="input ltr" type="password" value="${S.password}" autocomplete="current-password"></div>
          <div class="field"><label for="si-code">رمز التحقق (من تطبيق المصادقة)</label><input id="si-code" class="input ltr" inputmode="numeric" value="${S.code}" autocomplete="one-time-code"></div>
          <label class="check"><input type="checkbox" checked> تذكّر هذا الجهاز 30 يوماً</label>
          ${btn('دخول', 'primary block', 'data-act="signin"')}
          <div class="row between small"><button type="button" class="linkish" data-act="forgot">نسيت كلمة المرور؟</button><span class="muted">ليست لديك صلاحية؟ اطلبها من المدير.</span></div>
        </form>
      </section>
    </div>`
  }; };
  ACT.signin = () => { go('pipeline'); toast(D.SIGNIN.welcome, 'user'); };
  ACT.forgot = () => openModal({
    title: 'إعادة تعيين كلمة المرور',
    body: `<p style="margin:0">لا تُعاد كلمة المرور من هذه الشاشة. يرسل المدير رابط إعادة تعيين إلى بريدك، ويُسجَّل ذلك في سجل التدقيق.</p>
      <div class="field"><label>بريدك</label><input class="input ltr" value="${D.SIGNIN.email}"></div>`,
    foot: btn('أرسل الطلب للمدير', 'primary', 'data-act="toast" data-msg="أُرسل الطلب إلى المدير"') + btn('إلغاء', 'ghost', 'data-act="close"')
  });
})();
