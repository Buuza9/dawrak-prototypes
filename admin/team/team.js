/* Team roles and audit log (#team): members, permissions, invite and member modals. */
(function () {
  const { I, esc, pill, btn, head, shopBy, teamBy, openModal, closeModal, toast } = U;

  const KINDS = [['all', 'الكل'], ['owner', 'عرض كمالك'], ['billing', 'الفوترة'], ['shops', 'المحلات'], ['customers', 'الزبائن'], ['settings', 'الإعدادات'], ['team', 'الفريق']];
  SCREENS.team = () => {
    const role = id => D.ROLES.find(r => r.id === id);
    const cell = v => v === true ? `<span class="teal-text">${I('check', 'sm')}</span>` : v === 'ask' ? pill('بموافقة المدير', 'yellow') : '<span class="muted">—</span>';
    const log = D.AUDIT.filter(a => ST.auditF === 'all' || a.kind === ST.auditF);
    return {
      nav: 'team', title: 'الفريق والسجل',
      html: `${head('الفريق والسجل', 'من يصل إلى ماذا، وسجل لكل عملية', `${btn('دعوة عضو', 'primary', 'data-act="invite-modal"', 'plus')}`)}
        <div class="grid g-side">
          <section class="card"><div class="card-h"><div class="t"><h2>أعضاء الفريق</h2><div class="sub">${D.TEAM.length} أعضاء · التحقق بخطوتين مطلوب</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th>العضو</th><th>الدور</th><th>آخر نشاط</th><th>التحقق بخطوتين</th><th></th></tr></thead>
            <tbody>${D.TEAM.map((m, i) => `<tr class="r go" data-act="member-modal" data-i="${i}" role="button" tabindex="0"><td class="shopcell"><b>${m.name}${m.id === D.ME.id ? ' (أنت)' : ''}</b><span class="num">${m.email}</span></td>
              <td>${pill(role(m.role).label, role(m.role).tone)} <span class="small muted">${m.title}</span></td><td class="small muted">${m.active ? m.last : 'معطّل'}</td>
              <td>${m.twofa ? pill('مفعّل', 'teal') : pill('غير مفعّل', 'alert', true)}</td><td>${I('edit', 'sm')}</td></tr>`).join('')}</tbody></table></div></section>
          <section class="card"><div class="card-h"><div class="t"><h2>الصلاحيات</h2><div class="sub">مقترحة · تُراجع مع الفريق</div></div></div>
            <div class="tw"><table class="t"><thead><tr><th></th>${D.ROLES.map(r => `<th>${r.label}</th>`).join('')}</tr></thead>
            <tbody>${D.PERMISSIONS.map(p => `<tr class="r"><td class="small" style="white-space:normal">${p.label}</td>${D.ROLES.map(r => `<td>${cell(p[r.id])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
        </div>
        <section class="card"><div class="card-h"><div class="t"><h2>سجل التدقيق</h2><div class="sub">لا يُعدَّل ولا يُحذف · يُحفظ سنتين</div></div>${btn('تصدير', 'secondary sm', 'data-act="export"', 'download')}</div>
          <div class="chips" style="margin-bottom:10px">${KINDS.map(([k, l]) => `<button class="chip ${ST.auditF === k ? 'on' : ''}" data-act="audit-f" data-v="${k}">${l}<span class="n">${k === 'all' ? D.AUDIT.length : D.AUDIT.filter(a => a.kind === k).length}</span></button>`).join('')}</div>
          <div class="tw"><table class="t"><thead><tr><th>الوقت</th><th>العضو</th><th>العملية</th><th>على</th><th>التفاصيل</th></tr></thead>
          <tbody>${log.map(a => `<tr class="r ${a.target ? 'go' : ''} ${a.fresh ? 'sel' : ''}" ${a.target ? `data-go="shop-${a.target}" role="link" tabindex="0"` : ''}><td class="small nowrap">${a.at}</td><td>${teamBy(a.who).name}</td>
            <td>${pill(a.action, a.kind === 'owner' ? 'yellow' : a.kind === 'billing' ? 'teal' : a.kind === 'customers' ? 'alert' : 'neutral')}</td><td>${a.target ? `<b>${shopBy(a.target).name}</b>` : '<span class="muted">—</span>'}</td>
            <td class="small" style="white-space:normal;min-width:240px">${esc(a.detail)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">لا عمليات من هذا النوع.</div></td></tr>'}</tbody></table></div></section>`
    };
  };
  ACT['audit-f'] = t => { ST.auditF = t.dataset.v; render(); };
  ACT['invite-modal'] = () => openModal({
    title: 'دعوة عضو للفريق',
    body: `<div class="field"><label for="inv-n">الاسم</label><input id="inv-n" class="input" value="ريم الشريف"></div>
      <div class="field"><label for="inv-e">البريد</label><input id="inv-e" class="input ltr" value="reem@dawrak.ly"></div>
      <div class="field"><label>الدور</label><div class="radio-cards">${D.ROLES.map((r, i) => `<button class="rcard ${i === 2 ? 'on' : ''}" data-act="chip-rcard" data-v="${r.id}"><b>${r.label}</b><span>${{ admin: 'كل شيء', sales: 'المحلات والدفعات', support: 'الدعم والزبائن' }[r.id]}</span></button>`).join('')}</div></div>
      <div class="small muted">تصله رسالة بريد لتعيين كلمة المرور وتفعيل التحقق بخطوتين.</div>`,
    foot: btn('أرسل الدعوة', 'primary', 'data-act="invite-ok"', 'send') + btn('إلغاء', 'ghost', 'data-act="close"')
  });
  ACT['invite-ok'] = () => {
    const n = document.getElementById('inv-n').value.trim() || 'عضو جديد'; const e = document.getElementById('inv-e').value.trim();
    const r = (document.querySelector('.modal .rcard.on') || { dataset: { v: 'support' } }).dataset.v;
    D.TEAM.push({ id: 'new' + D.TEAM.length, name: n, email: e, role: r, title: 'دعوة مرسلة', last: 'لم يدخل بعد', twofa: false, initial: n[0], active: true });
    logAudit('team', 'دعوة عضو', null, `${n} · ${D.ROLES.find(x => x.id === r).label}`); closeModal(); render(); toast('أُرسلت الدعوة إلى ' + e, 'send');
  };
  ACT['member-modal'] = t => {
    const m = D.TEAM[+t.dataset.i];
    openModal({
      title: m.name, sub: m.email,
      body: `<div class="field"><label>الدور</label><div class="radio-cards">${D.ROLES.map(r => `<button class="rcard ${m.role === r.id ? 'on' : ''}" data-act="chip-rcard" data-v="${r.id}"><b>${r.label}</b></button>`).join('')}</div></div>
        <dl class="kv"><dt>آخر نشاط</dt><dd>${m.last}</dd><dt>التحقق بخطوتين</dt><dd>${m.twofa ? 'مفعّل' : 'غير مفعّل'}</dd></dl>
        ${m.id === D.ME.id ? '<div class="small muted">لا يمكنك تغيير دورك بنفسك.</div>' : ''}`,
      foot: (m.id === D.ME.id ? '' : btn('احفظ', 'primary', `data-act="member-save" data-i="${t.dataset.i}"`) + btn(m.active ? 'تعطيل الحساب' : 'تفعيل الحساب', 'danger', `data-act="member-toggle" data-i="${t.dataset.i}"`)) + btn('إغلاق', 'ghost', 'data-act="close"')
    });
  };
  ACT['member-save'] = t => { const m = D.TEAM[+t.dataset.i]; const r = document.querySelector('.modal .rcard.on').dataset.v; if (r !== m.role) { logAudit('team', 'تغيير دور', null, `${m.name}: ${D.ROLES.find(x => x.id === m.role).label} ← ${D.ROLES.find(x => x.id === r).label}`); m.role = r; } closeModal(); render(); toast('حُفظ الدور'); };
  ACT['member-toggle'] = t => { const m = D.TEAM[+t.dataset.i]; m.active = !m.active; logAudit('team', m.active ? 'تفعيل حساب' : 'تعطيل حساب', null, m.name); closeModal(); render(); toast(m.active ? 'فُعّل الحساب' : 'عُطّل الحساب'); };
})();
