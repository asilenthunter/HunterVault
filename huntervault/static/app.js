/* HunterVault — main UI */
'use strict';
(() => {
  const t = HV.t, esc = HV.esc;
  const $ = (s, el = document) => el.querySelector(s);
  const S = {
    data: null, view: 'overview', projectId: null,
    preset: localStorage.getItem('hv.preset') || 'month', anchor: HV.today(), custom: {},
    txf: { kind: '', status: '', cat: '', q: '' },
    pf: 'open', rep: null, backups: null,
  };
  const st = () => S.data.settings;
  const money = (n) => HV.money(n, st().currency || 'USD');
  const cat = (id) => S.data.categories.find((c) => c.id === id);
  const proj = (id) => S.data.projects.find((p) => p.id === id);
  const range = () => HV.range(S.preset, S.anchor, +st().week_start, S.custom);
  const paid = (p) => HV.paidOf(S.data, p);
  const isOpen = (p) => p.status === 'pending' || p.status === 'active';
  const PALETTE = ['#f5f5f5', '#b5b5b5', '#8a8a8a', '#d8cfc0', '#a7b2ba', '#c4b9cc', '#9fb5a3', '#cbb3a0', '#707070', '#e2e2e2', '#8d9aa6', '#b7a9b9'];

  /* ---------- icons ---------- */
  const IC = {
    trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7M9.5 7V5.5a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V7"/>',
    overview: '<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"/>',
    transactions: '<path d="M7 20V4M7 4 3.5 7.5M7 4l3.5 3.5M17 4v16M17 20l-3.5-3.5M17 20l3.5-3.5"/>',
    upcoming: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    projects: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9.5 4v16M15 4v9"/>',
    categories: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12z"/><path d="M15 3.8V9h5.2A8.5 8.5 0 0 0 15 3.8z"/>',
    reports: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    in: '<path d="M17 7 7 17M7 9v8h8"/>',
    out: '<path d="M7 17 17 7M9 7h8v8"/>',
    net: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-2.5 6a2.7 2.7 0 0 0 5 0zM19 7l-2.5 6a2.7 2.7 0 0 0 5 0z"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    chart: '<path d="M4 20h16M7 16v-4M12 16V7M17 16v-7"/>',
    activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    alert: '<path d="M10.3 4.3 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17v.01"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.9"/>',
    list: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="m3.8 6.5 1.3 1.3L7.5 5.3M3.8 12l1.3 1.3 2.4-2.5M3.8 17.5l1.3 1.3 2.4-2.5"/>',
    text: '<path d="M4 6h16M4 10.5h16M4 15h11M4 19.5h7"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5v4h4M12 8v4.2l2.8 1.8"/>',
    wallet: '<path d="M18 9.5V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2H4"/><path d="M16 14.5h.01"/>',
    coins: '<circle cx="9" cy="9" r="5.5"/><path d="M15 10.1a5.5 5.5 0 1 1-4.9 4.9"/>',
    database: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',
    inbox: '<path d="M3.5 13.5 6 6h12l2.5 7.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/><path d="M3.5 13.5h5l1 2.5h5l1-2.5h5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.6"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    send: '<path d="m21.5 3.5-19 7.3 6.8 2.4m12.2-9.7-3.4 17-8.8-7.3m12.2-9.7L9.3 13.2V19l3-3.2"/>',
    panel: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>',
    sources: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12z"/><path d="M15 3.8V9h5.2A8.5 8.5 0 0 0 15 3.8z"/>',
  };
  const eb = (ic, text) => `<div class="eyebrow">${icon(ic)}<span>${text}</span></div>`;
  const icon = (n) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
  const svg = (p) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${p}</svg>`;
  const IC_SUN = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>');
  const IC_MOON = svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>');
  const NAV = ['overview', 'transactions', 'upcoming', 'projects', 'categories', 'reports', 'settings'];

  /* ---------- helpers ---------- */
  function toast(msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    $('#toast').appendChild(el);
    setTimeout(() => el.remove(), kind === 'err' ? 6000 : 3200);
  }
  function ask(msg, okLabel) {
    return new Promise((res) => {
      const root = $('#askRoot');
      root.innerHTML = `<div class="overlay"><div class="modal sm"><div class="modal-b" style="padding-top:22px">${esc(msg)}</div>
        <div class="modal-f"><div class="spacer"></div><button class="btn ghost" data-a="0">${t('cancel')}</button><button class="btn primary" data-a="1">${esc(okLabel || t('confirm'))}</button></div></div></div>`;
      const done = (v) => { root.innerHTML = ''; document.removeEventListener('keydown', key, true); res(v); };
      const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } if (e.key === 'Enter') { e.preventDefault(); done(true); } };
      document.addEventListener('keydown', key, true);
      root.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => done(b.dataset.a === '1')));
      root.querySelector('[data-a="1"]').focus();
    });
  }
  function download(content, name, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const chip = (c) => (c ? `<span class="chip"><i style="background:${esc(HV.cc(c.color))}"></i>${esc(HV.cname(c))}</span>` : '');
  const seg = (name, opts, val) => `<div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${v === val ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  const kpi = (label, val, foot, cls = '', ic = 'chart') => `<div class="card kpi cc ${cls}">
      <div class="cc-top"><span class="cc-chip"></span><span class="kpi-ic">${icon(ic)}</span></div>
      <div class="kpi-val" title="${esc(String(val).replace(/<[^>]+>/g, ''))}">${val}</div>
      <div class="cc-bottom"><div class="kpi-label">${label}</div><div class="kpi-foot">${foot}</div></div></div>`;
  const empty = (msg) => `<div class="empty"><span class="empty-ic">${icon('inbox')}</span><div>${msg || t('noData')}</div></div>`;
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`;
  const relDays = (d) => { const n = HV.daysBetween(HV.today(), d); return n === 0 ? [t('today'), ''] : n > 0 ? [t('inDays', { n }), ''] : [t('daysLate', { n: -n }), 'late']; };

  /* ---------- data ---------- */
  async function load() {
    S.data = await HV.api('GET', 'all');
    HV.setLang(st().lang || 'en');
    HV.applyTheme(st().theme || 'dark');
    render();
  }
  async function ensureCategory(name, kind) {
    name = (name || '').trim();
    if (!name) return null;
    const low = name.toLowerCase();
    const hit = S.data.categories.find((c) => HV.sameCat(c, low) && (c.kind === kind || c.kind === 'both'))
      || S.data.categories.find((c) => HV.sameCat(c, low));
    if (hit) return hit.id;
    const color = PALETTE[S.data.categories.length % PALETTE.length];
    const row = await HV.api('POST', 'categories', { name, kind, color });
    S.data.categories.push(row);
    toast(`+ ${name}`);
    return row.id;
  }
  async function putProject(p, patch) {
    const row = await HV.api('PUT', `projects/${p.id}`, patch);
    Object.assign(p, row);
  }
  async function addLog(p, entry, patch = {}) {
    await putProject(p, { ...patch, log: [...(p.log || []), { at: HV.nowISO(), ...entry }] });
  }
  function logText(l) {
    switch (l.type) {
      case 'created': return t('log_created');
      case 'status': return t('log_status', { a: t('st_' + l.from), b: t('st_' + l.to) });
      case 'subtask': return t(l.done ? 'log_sub_done' : 'log_sub_undone', { x: l.text });
      case 'subtask_add': return t('log_sub_add', { x: l.text });
      case 'payment': return t('log_payment', { x: money(l.amount) }) + (l.text ? ' — ' + l.text : '');
      case 'edit': return t('log_edit');
      default: return l.text || '';
    }
  }

  /* ---------- render ---------- */
  function render() {
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $('#themeBtn').innerHTML = (HV.theme === 'dark' ? IC_SUN : IC_MOON) + `<span>${HV.theme === 'dark' ? t('th_light') : t('th_dark')}</span>`;
    $('#langBtn').innerHTML = icon('globe') + `<span>${t('language')}</span>`;
    const collapsed = document.documentElement.classList.contains('side-collapsed');
    const sideTip = (collapsed ? t('side_expand') : t('side_collapse')) + '  (Ctrl+B)';
    $('#sideToggle').innerHTML = icon('panel');
    $('#sideToggle').dataset.tip = sideTip; $('#sideToggle').setAttribute('aria-label', sideTip);
    $('#menuBtn').innerHTML = icon('menu'); $('#menuBtn').setAttribute('aria-label', t('menu'));
    $('#newBtn').dataset.tip = t('newTx');
    $('#themeBtn').dataset.tip = HV.theme === 'dark' ? t('th_light') : t('th_dark');
    $('#langBtn').dataset.tip = t('language');
    const overdue = S.data.transactions.filter((x) => x.status === 'pending' && x.date < HV.today()).length;
    $('#nav').innerHTML = NAV.map((v) => {
      const active = S.view === v || (S.view === 'project' && v === 'projects');
      const badge = v === 'upcoming' && overdue ? `<span class="badge">${overdue}</span>` : '';
      return `<button class="nav-item ${active ? 'active' : ''}" data-act="nav" data-v="${v}" data-tip="${esc(t('nav_' + v))}">${icon(v)}<span>${t('nav_' + v)}</span>${badge}</button>`;
    }).join('');
    const p = S.view === 'project' ? proj(S.projectId) : null;
    if (S.view === 'project' && !p) S.view = 'projects';
    const key = S.view === 'project' ? 'projects' : S.view;
    $('#viewTitle').textContent = p ? p.title : t('nav_' + key);
    $('#viewIcon').innerHTML = icon(p ? 'folder' : key);
    $('#viewSub').textContent = p ? [p.client, p.category_id ? HV.cname(cat(p.category_id)) : ''].filter(Boolean).join(' · ') : t('sub_' + key);
    $('#rangebar').innerHTML = ['overview', 'transactions', 'categories'].includes(S.view) ? rangeBar() : '';
    $('#view').innerHTML = VIEWS[S.view]();
    if (S.view === 'reports') loadBackups();
  }

  function rangeBar() {
    const r = range();
    const presets = ['week', 'month', 'last3', 'year', 'all', 'custom'];
    const rtl = HV.lang === 'ar';
    return `<div class="seg">${presets.map((p) => `<button class="seg-btn ${S.preset === p ? 'active' : ''}" data-act="preset" data-v="${p}">${t('r_' + p)}</button>`).join('')}</div>
      ${S.preset === 'custom'
        ? `<div class="customr"><input type="date" data-range="from" value="${r.from}"><input type="date" data-range="to" value="${r.to}"></div>`
        : S.preset === 'all' ? '' : `<div class="stepper"><button data-act="shift" data-v="-1" title="prev">${rtl ? '›' : '‹'}</button><span class="rlabel">${esc(HV.rangeLabel(r, S.preset))}</span><button data-act="shift" data-v="1" title="next">${rtl ? '‹' : '›'}</button></div>`}`;
  }

  /* ---------- charts ---------- */
  function barChart(c) {
    const b = c.buckets;
    if (!b.length) return empty();
    const W = 760, H = 210, L = 40, B = 22, T = 8;
    const max = Math.max(1, ...b.map((x) => Math.max(x.inc, x.exp)));
    const bw = (W - L) / b.length, w = Math.max(1.5, Math.min(16, bw * 0.34));
    const y = (v) => H - B - (v / max) * (H - B - T);
    const step = Math.ceil(b.length / 12);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
    for (const f of [0, 0.5, 1]) s += `<line class="gl" x1="${L}" x2="${W}" y1="${y(max * f)}" y2="${y(max * f)}"/><text x="${L - 6}" y="${y(max * f) + 3}" text-anchor="end">${HV.compact(max * f)}</text>`;
    b.forEach((x, i) => {
      const cx = L + i * bw + bw / 2;
      s += `<g><title>${HV.bucketLabel(x, c.unit)} — ${t('income')}: ${money(x.inc)} · ${t('expense')}: ${money(x.exp)}</title>
        <rect x="${L + i * bw}" y="0" width="${bw}" height="${H - B}" fill="transparent"/>
        <rect class="bi" x="${cx - w - 1}" y="${y(x.inc)}" width="${w}" height="${Math.max(0, H - B - y(x.inc))}" rx="2"/>
        <rect class="be" x="${cx + 1}" y="${y(x.exp)}" width="${w}" height="${Math.max(0, H - B - y(x.exp))}" rx="2"/></g>`;
      if (i % step === 0) s += `<text x="${cx}" y="${H - 6}" text-anchor="middle">${esc(HV.bucketLabel(x, c.unit))}</text>`;
    });
    return s + '</svg>';
  }
  function donut(groups, total) {
    if (!total) return `<svg class="donut" viewBox="0 0 140 140"><circle r="54" cx="70" cy="70" fill="none" class="track" stroke-width="14"/></svg>`;
    const R = 54, C = 2 * Math.PI * R;
    let off = 0, segs = '';
    for (const g of groups) {
      const len = (g.total / total) * C;
      segs += `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${esc(HV.cc(g.cat ? g.cat.color : '#777777'))}" stroke-width="14" stroke-dasharray="${Math.max(len - (groups.length > 1 ? 1.5 : 0), 0.5)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(HV.cname(g.cat))} ${g.pct.toFixed(1)}%</title></circle>`;
      off += len;
    }
    return `<svg class="donut" viewBox="0 0 140 140"><circle r="${R}" cx="70" cy="70" fill="none" class="track" stroke-width="14"/>${segs}
      <text class="c1" x="70" y="72" text-anchor="middle">${Math.round(groups[0].pct)}%</text><text class="c2" x="70" y="88" text-anchor="middle">${esc(HV.cname(groups[0].cat).slice(0, 18))}</text></svg>`;
  }
  const breakdown = (groups) => groups.length ? groups.map((g) => {
    const color = HV.cc(g.cat ? g.cat.color : '#777777');
    return `<div class="bd"><div class="bd-top">${g.cat ? chip(g.cat) : `<span class="chip"><i style="background:var(--faint)"></i>—</span>`}<span class="mono">${money(g.total)}</span></div>
      <div class="bar"><span style="width:${g.pct}%;background:${esc(color)}"></span></div>
      <div class="bd-foot"><span>${g.count} ${t('entries')}</span><span class="mono">${g.pct.toFixed(1)}%</span></div></div>`;
  }).join('') : empty();

  /* ---------- rows ---------- */
  function txRow(x, o = {}) {
    const c = cat(x.category_id), p = x.project_id && proj(x.project_id);
    const late = x.status === 'pending' && x.date < HV.today();
    const sign = x.kind === 'income' ? '+' : '−';
    const desc = [x.party ? `<b>${x.kind === 'income' ? t('fromW') : t('toW')} ${esc(x.party)}</b>` : '', x.description ? esc(x.description) : '', p ? '▣ ' + esc(p.title) : ''].filter(Boolean).join(' · ');
    const rel = o.rel ? relDays(x.date) : null;
    return `<div class="tx ${x.status} ${o.compact ? 'compact' : ''}" data-act="tx-edit" data-id="${x.id}">
      <div class="tx-date"><div class="mono">${HV.fmtDate(x.date, { day: '2-digit', month: 'short' })}</div><div class="muted mono small">${x.date.slice(0, 4)}</div></div>
      <div style="min-width:0"><div class="tx-title">${esc(x.title || (c ? HV.cname(c) : t(x.kind)))}${x.status === 'pending' ? `<span class="tag ${late ? 'late' : ''}">${late ? t('overdue') : t('pending')}</span>` : ''}</div>
        ${desc ? `<div class="tx-desc">${desc}</div>` : ''}</div>
      ${o.compact ? '' : `<div class="tx-cat">${chip(c)}</div>`}
      <div class="tx-amt mono ${x.kind}">${sign}${money(x.amount)}</div>
      ${o.receive ? `<div style="display:flex;gap:10px;align-items:center"><span class="tx-rel ${rel[1]}">${rel[0]}</span><button class="btn tiny" data-act="tx-receive" data-id="${x.id}">${x.kind === 'income' ? t('markReceived') : t('markPaid')}</button></div>` : o.compact ? '' : '<div></div>'}
      <button class="tx-del" data-act="tx-del" data-id="${x.id}" title="${t('delete')}" aria-label="${t('delete')}">${icon('trash')}</button>
    </div>`;
  }

  /* ---------- views ---------- */
  function overview() {
    const c = HV.compute(S.data, range());
    const today = HV.today();
    const pend = S.data.transactions.filter((x) => x.status === 'pending');
    const pin = HV.sum(pend.filter((x) => x.kind === 'income'));
    const overdue = pend.filter((x) => x.date < today).length;
    const open = S.data.projects.filter(isOpen);
    const openVal = open.reduce((a, p) => a + Math.max(0, (+p.expected || 0) - paid(p)), 0);
    const next = [...pend].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
    const recent = c.inR.filter((x) => x.status === 'done').slice(0, 7);
    return `
      <div class="kpis">
        ${kpi(t('income'), money(c.income), `${c.incCount} ${t('entries')}`, 'pos', 'in')}
        ${kpi(t('expenses'), money(c.expense), `${c.expCount} ${t('entries')}`, '', 'out')}
        ${kpi(t('net'), money(c.net), c.income ? `${Math.round((c.net / c.income) * 100)}% ${t('margin')}` : '—', c.net < 0 ? 'neg' : '', 'net')}
        ${kpi(t('upcoming'), money(pin), overdue ? `<span class="warn">${overdue} ${t('overdue')}</span>` : `${pend.length} ${t('pending')}`, '', 'upcoming')}
        ${kpi(t('activeProjects'), open.length, `${money(openVal)} ${t('expectedShort')}`, '', 'folder')}
      </div>
      <div class="grid2">
        <div class="card span2"><div class="card-h">${eb('chart', t('flow'))}
          <div class="legend"><span><i class="li"></i>${t('income')}</span><span><i class="le"></i>${t('expense')}</span></div></div>
          ${barChart(c)}</div>
        <div class="card"><div class="card-h">${eb('in', t('bySource'))}<span class="muted small">${c.bySource.length} ${t('sources')}</span></div>
          <div class="donut-wrap">${donut(c.bySource, c.income)}<div>${breakdown(c.bySource.slice(0, 5))}</div></div></div>
        <div class="card"><div class="card-h">${eb('out', t('byExpense'))}</div>
          <div class="donut-wrap">${donut(c.byExpense, c.expense)}<div>${breakdown(c.byExpense.slice(0, 5))}</div></div></div>
        <div class="card"><div class="card-h">${eb('calendar', t('nextUp'))}<button class="btn tiny ghost" data-act="nav" data-v="upcoming">${t('seeAll')}</button></div>
          ${next.map((x) => txRow(x, { compact: true })).join('') || empty(t('noUpcoming'))}</div>
        <div class="card"><div class="card-h">${eb('activity', t('recent'))}<button class="btn tiny ghost" data-act="nav" data-v="transactions">${t('seeAll')}</button></div>
          ${recent.map((x) => txRow(x, { compact: true })).join('') || empty()}</div>
      </div>`;
  }

  function filteredTx() {
    const r = range(), f = S.txf, q = f.q.trim().toLowerCase();
    return S.data.transactions.filter((x) =>
      (r.all || (x.date >= r.from && x.date <= r.to)) && (!f.kind || x.kind === f.kind) && (!f.status || x.status === f.status) &&
      (!f.cat || String(x.category_id || 0) === f.cat) &&
      (!q || [x.title, x.party, x.description, HV.cname(cat(x.category_id)), proj(x.project_id)?.title].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }
  function txList() {
    const list = filteredTx();
    const done = list.filter((x) => x.status === 'done');
    const inc = HV.sum(done.filter((x) => x.kind === 'income')), exp = HV.sum(done.filter((x) => x.kind === 'expense'));
    let html = `<div class="sumstrip"><span>${t('report_txCount')}<b>${list.length}</b></span><span>${t('income')}<b>${money(inc)}</b></span><span>${t('expenses')}<b>${money(exp)}</b></span><span>${t('net')}<b>${money(inc - exp)}</b></span></div>`;
    if (!list.length) return html + empty();
    let month = '';
    for (const x of list) {
      const m = x.date.slice(0, 7);
      if (m !== month) {
        month = m;
        const md = list.filter((y) => y.date.startsWith(m) && y.status === 'done');
        const net = HV.sum(md.filter((y) => y.kind === 'income')) - HV.sum(md.filter((y) => y.kind === 'expense'));
        html += `<div class="month-h"><h3>${HV.fmtDate(m + '-01', { month: 'long', year: 'numeric' })}</h3><span class="mono small muted">${t('net')} ${money(net)}</span></div>`;
      }
      html += txRow(x);
    }
    return html;
  }
  function transactions() {
    const f = S.txf;
    return `<div class="toolbar">
        <input type="search" data-txf="q" placeholder="${t('search')}" value="${esc(f.q)}">
        <select data-txf="kind">${opt('', t('f_kind') + ': ' + t('all'), f.kind)}${opt('income', t('income'), f.kind)}${opt('expense', t('expense'), f.kind)}</select>
        <select data-txf="status">${opt('', t('f_status') + ': ' + t('all'), f.status)}${opt('done', t('received'), f.status)}${opt('pending', t('pendingUpcoming'), f.status)}</select>
        <select data-txf="cat">${opt('', t('allCats'), f.cat)}${S.data.categories.map((c) => opt(c.id, HV.cname(c), f.cat)).join('')}</select>
        <button class="btn ghost" data-act="txf-clear">${t('clearFilters')}</button>
        <div class="spacer"></div>
        <button class="btn" data-act="tx-add" data-kind="expense">− ${t('expense')}</button>
        <button class="btn primary" data-act="tx-add" data-kind="income">+ ${t('income')}</button>
      </div>
      <div class="card" id="txList">${txList()}</div>`;
  }

  function upcoming() {
    const today = HV.today(), wk = HV.addDays(today, 7);
    const pend = S.data.transactions.filter((x) => x.status === 'pending').sort((a, b) => a.date.localeCompare(b.date));
    const pin = HV.sum(pend.filter((x) => x.kind === 'income')), pout = HV.sum(pend.filter((x) => x.kind === 'expense'));
    const openP = S.data.projects.filter((p) => isOpen(p) && (+p.expected || 0) > paid(p));
    const pipe = openP.reduce((a, p) => a + (+p.expected - paid(p)), 0);
    const groups = [[t('overdue'), pend.filter((x) => x.date < today), 'alert'], [t('next7'), pend.filter((x) => x.date >= today && x.date <= wk), 'calendar'], [t('later'), pend.filter((x) => x.date > wk), 'upcoming']];
    return `<div class="kpis">
        ${kpi(t('pendingIn'), money(pin), `${pend.filter((x) => x.kind === 'income').length} ${t('entries')}`, 'pos', 'in')}
        ${kpi(t('pendingOut'), money(pout), `${pend.filter((x) => x.kind === 'expense').length} ${t('entries')}`, '', 'out')}
        ${kpi(t('pipeline'), money(pipe), `${openP.length} ${t('nav_projects')}`, '', 'target')}
        ${kpi(t('projectedNet'), money(pin + pipe - pout), '', '', 'trend')}
      </div>
      <div class="toolbar"><div class="spacer"></div><button class="btn" data-act="tx-add" data-kind="expense" data-status="pending">− ${t('expense')}</button><button class="btn primary" data-act="tx-add" data-kind="income" data-status="pending">+ ${t('upcoming')}</button></div>
      <div class="stack">
        ${pend.length ? groups.filter((g) => g[1].length).map(([label, list, ic]) => `<div class="card ${ic === 'alert' ? 'is-late' : ''}"><div class="card-h">${eb(ic, label)}<span class="mono small muted">${money(HV.sum(list.filter((x) => x.kind === 'income')))}</span></div>${list.map((x) => txRow(x, { receive: true, rel: true })).join('')}</div>`).join('') : `<div class="card">${empty(t('noUpcoming'))}</div>`}
        ${openP.length ? `<div class="card"><div class="card-h">${eb('target', t('pipeline'))}</div>
          <table class="table"><thead><tr><th>${t('t_title')}</th><th>${t('t_client')}</th><th>${t('t_status')}</th><th>${t('t_due')}</th><th class="num">${t('t_remaining')}</th></tr></thead><tbody>
          ${openP.map((p) => `<tr class="click" data-act="proj-open" data-id="${p.id}"><td>${esc(p.title)}</td><td class="muted">${esc(p.client)}</td><td><span class="pill st-${p.status}">${t('st_' + p.status)}</span></td><td class="mono small ${p.due_date && p.due_date < today ? 'warn' : ''}">${p.due_date ? HV.fmtDate(p.due_date) : '—'}</td><td class="num">${money(p.expected - paid(p))}</td></tr>`).join('')}
          </tbody></table></div>` : ''}
      </div>`;
  }

  function projects() {
    const all = S.data.projects;
    const tabs = [['open', all.filter(isOpen)], ['pending', all.filter((p) => p.status === 'pending')], ['active', all.filter((p) => p.status === 'active')], ['completed', all.filter((p) => p.status === 'completed')], ['cancelled', all.filter((p) => p.status === 'cancelled')], ['all', all]];
    const list = (tabs.find((x) => x[0] === S.pf) || tabs[0])[1];
    const open = tabs[0][1];
    const earned = HV.sum(S.data.transactions.filter((x) => x.project_id && x.kind === 'income' && x.status === 'done'));
    const openVal = open.reduce((a, p) => a + Math.max(0, (+p.expected || 0) - paid(p)), 0);
    return `<div class="kpis">
        ${kpi(t('st_open'), open.length, `${all.filter((p) => p.status === 'active').length} ${t('st_active')}`, '', 'folder')}
        ${kpi(t('openValue'), money(openVal), t('t_remaining'), '', 'wallet')}
        ${kpi(t('st_completed'), all.filter((p) => p.status === 'completed').length, '', '', 'check')}
        ${kpi(t('earned'), money(earned), '', 'pos', 'coins')}
      </div>
      <div class="toolbar"><div class="tabs" style="margin:0;flex:1">${tabs.map(([k, l]) => `<button class="tab ${S.pf === k ? 'active' : ''}" data-act="pf" data-v="${k}">${k === 'all' ? t('all') : k === 'open' ? t('st_open') : t('st_' + k)}<span class="n">${l.length}</span></button>`).join('')}</div>
        <button class="btn primary" data-act="proj-add">+ ${t('newProject')}</button></div>
      ${list.length ? `<div class="pgrid">${list.map(projCard).join('')}</div>` : `<div class="card">${empty(t('noProjects'))}</div>`}`;
  }
  function projCard(p) {
    const pr = HV.progress(p), pd = paid(p), c = cat(p.category_id);
    const late = isOpen(p) && p.due_date && p.due_date < HV.today();
    return `<div class="card pcard" data-act="proj-open" data-id="${p.id}">
      <div class="pcard-top"><span class="pill st-${p.status}">${t('st_' + p.status)}</span><span class="prio p-${p.priority}">${t('pr_' + p.priority)}</span></div>
      <div class="pcard-title">${esc(p.title)}</div>
      <div class="muted small">${[esc(p.client), c ? esc(HV.cname(c)) : ''].filter(Boolean).join(' · ') || '&nbsp;'}</div>
      <div class="progress"><span style="width:${pr.pct}%"></span></div>
      <div class="pcard-foot"><span class="mono small muted">${pr.done}/${pr.total}</span><span class="mono">${money(pd)} <span class="muted">/ ${money(p.expected)}</span></span></div>
      ${p.due_date ? `<div class="small ${late ? 'warn' : 'muted'}">${t('t_due')}: ${HV.fmtDate(p.due_date)}${isOpen(p) ? ' · ' + relDays(p.due_date)[0] : ''}</div>` : ''}
    </div>`;
  }

  function projectDetail() {
    const p = proj(S.projectId);
    const pays = S.data.transactions.filter((x) => x.project_id === p.id).sort((a, b) => b.date.localeCompare(a.date));
    const pd = paid(p), pr = HV.progress(p), c = cat(p.category_id);
    const meta = (k, v) => `<div class="meta-row"><span>${k}</span><span>${v || '—'}</span></div>`;
    return `<div class="toolbar">
        <button class="btn ghost" data-act="nav" data-v="projects">${HV.lang === 'ar' ? '→' : '←'} ${t('backToProjects')}</button><div class="spacer"></div>
        <button class="btn" data-act="proj-edit" data-id="${p.id}">${t('edit')}</button>
        <button class="btn danger" data-act="proj-del" data-id="${p.id}">${t('delete')}</button></div>
      <div class="statusbar seg">${['pending', 'active', 'completed', 'cancelled'].map((s) => `<button class="seg-btn ${p.status === s ? 'active' : ''}" data-act="proj-status" data-v="${s}">${t('st_' + s)}</button>`).join('')}</div>
      <div class="detail">
        <div class="stack">
          <div class="card"><div class="card-h">${eb('text', t('t_details'))}</div><div class="prose">${p.details ? esc(p.details) : `<span class="muted">${t('noDetails')}</span>`}</div></div>
          <div class="card"><div class="card-h">${eb('list', t('t_subtasks'))}<span class="mono small muted">${pr.done}/${pr.total} · ${Math.round(pr.pct)}%</span></div>
            <div class="progress"><span style="width:${pr.pct}%"></span></div>
            <div class="subs">${(p.subtasks || []).map((s, i) => `<div class="sub ${s.done ? 'done' : ''}"><button class="check" data-act="sub-toggle" data-i="${i}">${s.done ? '✓' : ''}</button><span>${esc(s.text)}</span>${s.done_at ? `<span class="muted small mono">${HV.fmtDate(s.done_at.slice(0, 10))}</span>` : ''}<button class="x" data-act="sub-del" data-i="${i}">×</button></div>`).join('')}</div>
            <form class="inline" data-form="sub-add"><input name="text" placeholder="${t('t_addSubtask')}" required autocomplete="off"><button class="btn">+</button></form></div>
          <div class="card"><div class="card-h" style="margin-bottom:0">${eb('history', t('t_log'))}</div>
            <form class="inline" data-form="note-add" style="margin-top:12px"><input name="text" placeholder="${t('t_addNote')}" required autocomplete="off"><button class="btn">+</button></form>
            <div class="timeline">${[...(p.log || [])].reverse().map((l) => `<div class="tl ${esc(l.type)}"><div class="tl-dot"></div><div><div class="tl-text">${esc(logText(l))}</div><div class="muted small mono">${HV.fmtDT(l.at)}</div></div></div>`).join('')}</div></div>
        </div>
        <div class="stack">
          <div class="card">
            ${eb('wallet', t('t_paid'))}
            <div class="bigmoney" style="margin:6px 0 2px">${money(pd)}</div>
            <div class="muted small">${t('t_expected')}: <span class="mono">${money(p.expected)}</span> · ${t('t_remaining')}: <span class="mono">${money(Math.max(0, p.expected - pd))}</span></div>
            <div class="progress" style="margin:12px 0 6px"><span style="width:${p.expected ? Math.min(100, (pd / p.expected) * 100) : 0}%"></span></div>
            ${meta(t('t_client'), esc(p.client))}${meta(t('f_category'), chip(c))}${meta(t('t_priority'), t('pr_' + p.priority))}
            ${meta(t('t_start'), HV.fmtDate(p.start_date))}${meta(t('t_due'), p.due_date ? HV.fmtDate(p.due_date) + (isOpen(p) ? ` <span class="muted small">(${relDays(p.due_date)[0]})</span>` : '') : '')}
            ${meta(t('t_done'), HV.fmtDate(p.done_date))}${meta(t('t_created'), HV.fmtDT(p.created_at))}
          </div>
          <div class="card"><div class="card-h">${eb('coins', t('t_payments'))}<button class="btn tiny" data-act="proj-pay">+ ${t('t_recordPayment')}</button></div>
            ${pays.map((x) => txRow(x, { compact: true })).join('') || empty()}</div>
        </div>
      </div>`;
  }

  function categories() {
    const c = HV.compute(S.data, range());
    const allDone = S.data.transactions.filter((x) => x.status === 'done');
    const block = (kind) => {
      const cats = S.data.categories.filter((x) => x.kind === kind || (kind === 'income' && x.kind === 'both'));
      const groups = kind === 'income' ? c.bySource : c.byExpense;
      const rows = cats.map((x) => {
        const g = groups.find((y) => y.cat && y.cat.id === x.id);
        const at = allDone.filter((y) => y.category_id === x.id && (y.kind === kind));
        return { x, g, total: HV.sum(at), count: at.length };
      }).sort((a, b) => (b.g?.total || 0) - (a.g?.total || 0) || b.total - a.total);
      return `<div class="card"><div class="card-h">${eb(kind === 'income' ? 'in' : 'out', kind === 'income' ? t('bySource') : t('byExpense'))}<button class="btn tiny" data-act="cat-add" data-kind="${kind}">+ ${t('newCategory')}</button></div>
        ${rows.length ? `<table class="table"><thead><tr><th>${t('c_name')}</th><th class="num">${t('c_inRange')}</th><th class="num">${t('c_share')}</th><th class="num">${t('c_count')}</th><th class="num">${t('c_total')}</th></tr></thead><tbody>
        ${rows.map(({ x, g, total, count }) => `<tr class="click" data-act="cat-edit" data-id="${x.id}"><td>${chip(x)}</td><td class="num">${money(g?.total || 0)}</td>
          <td class="num" style="min-width:120px"><div>${(g?.pct || 0).toFixed(1)}%</div><div class="bar"><span style="width:${g?.pct || 0}%;background:${esc(HV.cc(x.color))}"></span></div></td>
          <td class="num">${count}</td><td class="num">${money(total)}</td></tr>`).join('')}</tbody></table>` : empty()}</div>`;
    };
    return `<div class="stack">${block('income')}${block('expense')}</div>`;
  }

  /* ---------- reports ---------- */
  function repInit() {
    if (S.rep) return S.rep;
    const td = HV.today(), m = td.slice(0, 7);
    S.rep = { type: 'month', week: td, month: m, mfrom: HV.addMonths(td, -2).slice(0, 7), mto: m, year: td.slice(0, 4), from: HV.monthStart(td), to: td,
      sec: { summary: true, sources: true, monthly: true, tx: true, upcoming: true, projects: true } };
    return S.rep;
  }
  function repRange() {
    const r = repInit();
    switch (r.type) {
      case 'week': return HV.range('week', r.week || HV.today(), +st().week_start);
      case 'month': return { from: r.month + '-01', to: HV.monthEnd(r.month + '-01') };
      case 'months': { let a = r.mfrom, b = r.mto; if (a > b) [a, b] = [b, a]; return { from: a + '-01', to: HV.monthEnd(b + '-01') }; }
      case 'year': return { from: r.year + '-01-01', to: r.year + '-12-31' };
      case 'all': return { from: 'all', to: 'all', all: true };
      default: { let a = r.from, b = r.to; if (a > b) [a, b] = [b, a]; return { from: a, to: b }; }
    }
  }
  function repParams() {
    const rr = repRange(), r = repInit();
    return { from: rr.from, to: rr.to, s: Object.keys(r.sec).filter((k) => r.sec[k]).join(','), lang: HV.lang };
  }
  function reports() {
    const r = repInit(), rr = repRange();
    const c = HV.compute(S.data, rr.all ? { from: '0000-01-01', to: '9999-12-31', all: true } : rr);
    const types = [['week', t('rep_week')], ['month', t('rep_month')], ['months', t('rep_months')], ['year', t('rep_year')], ['custom', t('rep_custom')], ['all', t('rep_all')]];
    const years = [...new Set([HV.today().slice(0, 4), ...S.data.transactions.map((x) => x.date.slice(0, 4))])].sort().reverse();
    const inputs = {
      week: `<label class="field"><span>${t('rep_day')}</span><input type="date" data-rep="week" value="${r.week}"></label>`,
      month: `<label class="field"><span>${t('rep_month')}</span><input type="month" data-rep="month" value="${r.month}"></label>`,
      months: `<div class="row2"><label class="field"><span>${t('from')}</span><input type="month" data-rep="mfrom" value="${r.mfrom}"></label><label class="field"><span>${t('to')}</span><input type="month" data-rep="mto" value="${r.mto}"></label></div>`,
      year: `<label class="field"><span>${t('rep_year')}</span><select data-rep="year">${years.map((y) => opt(y, y, r.year)).join('')}</select></label>`,
      custom: `<div class="row2"><label class="field"><span>${t('from')}</span><input type="date" data-rep="from" value="${r.from}"></label><label class="field"><span>${t('to')}</span><input type="date" data-rep="to" value="${r.to}"></label></div>`,
      all: '',
    }[r.type];
    const m = S.data.meta;
    return `<div class="grid2">
      <div class="card"><div class="card-h">${eb('reports', t('rep_title'))}</div>
        <div class="opts">
          <div class="seg" style="flex-wrap:wrap">${types.map(([k, l]) => `<button class="seg-btn ${r.type === k ? 'active' : ''}" data-act="rep-type" data-v="${k}">${l}</button>`).join('')}</div>
          ${inputs}
          <div class="period-box"><span>${rr.all ? t('rep_all') : `${HV.fmtDate(rr.from)} → ${HV.fmtDate(rr.to)}`}</span><span class="muted">${c.span} ${t('rep_days')} · ${c.inR.length} ${t('entries')}</span></div>
          <div class="row2" style="grid-template-columns:repeat(3,1fr)">
            <div><div class="muted small">${t('income')}</div><div class="mono">${money(c.income)}</div></div>
            <div><div class="muted small">${t('expenses')}</div><div class="mono">${money(c.expense)}</div></div>
            <div><div class="muted small">${t('net')}</div><div class="mono">${money(c.net)}</div></div>
          </div>
          <div class="field"><span>${t('rep_sections')}</span><div class="checks">${Object.keys(r.sec).map((k) => `<label><input type="checkbox" data-sec="${k}" ${r.sec[k] ? 'checked' : ''}>${t('sec_' + k)}</label>`).join('')}</div></div>
          <div class="btnrow">
            <button class="btn primary" data-act="rep-preview">⎙ ${t('rep_preview')}</button>
            <button class="btn" data-act="rep-pdf" ${m.pdf_engine ? '' : 'disabled'}>${t('rep_pdfFile')}</button>
            <button class="btn ghost" data-act="bk-csv">${t('bk_csv')}</button>
          </div>
          ${m.pdf_engine ? '' : `<div class="hint">${t('rep_noEngine')}</div>`}
        </div></div>
      <div class="card"><div class="card-h">${eb('database', t('bk_title'))}</div>
        <div class="opts">
          <div class="btnrow"><button class="btn primary" data-act="bk-export">${t('bk_export')}</button><button class="btn" data-act="bk-import">${t('bk_import')}</button><button class="btn" data-act="bk-snapshot">${t('bk_snapshot')}</button></div>
          <div class="hint">${t('bk_auto')}</div>
          <div class="field"><span>${t('bk_dataDir')}</span><div class="path">${esc(m.data_dir)}</div></div>
          <div class="btnrow"><button class="btn tiny" data-act="open" data-v="data">${t('bk_open')}</button><button class="btn tiny" data-act="open" data-v="backups">${t('bk_list')}</button><button class="btn tiny" data-act="open" data-v="reports">${t('bk_reports')}</button></div>
          <div id="bkList" class="filelist"></div>
        </div></div>
    </div>`;
  }
  async function loadBackups() {
    try {
      const b = await HV.api('GET', 'backups');
      const el = $('#bkList');
      if (!el) return;
      const row = (f) => `<div><span class="mono">${esc(f.name)}</span><span class="muted mono">${(f.size / 1024).toFixed(0)} KB</span></div>`;
      el.innerHTML = (b.reports.length ? `<div class="eyebrow" style="margin:6px 0">${t('bk_reports')}</div>${b.reports.slice(0, 6).map(row).join('')}` : '') +
        `<div class="eyebrow" style="margin:12px 0 6px">${t('bk_list')}</div>${b.backups.slice(0, 10).map(row).join('') || empty()}`;
    } catch (e) { /* ignore */ }
  }
  function exportCSV() {
    const rr = repRange();
    const list = S.data.transactions.filter((x) => rr.all || (x.date >= rr.from && x.date <= rr.to)).sort((a, b) => a.date.localeCompare(b.date));
    const rows = [['date', 'type', 'status', 'amount', 'currency', 'title', 'from_to', 'source', 'project', 'description']];
    for (const x of list) rows.push([x.date, x.kind, x.status, x.amount, st().currency, x.title, x.party, (x.category_id ? HV.cname(cat(x.category_id)) : ''), proj(x.project_id)?.title || '', x.description]);
    const s = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    download('﻿' + s, `huntervault_${rr.from}_${rr.to}.csv`, 'text/csv;charset=utf-8');
  }

  function settings() {
    const s = st();
    return `<div class="grid2" style="align-items:start">
      <div class="card"><form class="opts" data-form="settings">
        <div class="row2">
          <label class="field"><span>${t('set_lang')}</span><select name="lang">${opt('en', 'English', s.lang)}${opt('ar', 'العربية', s.lang)}</select></label>
          <label class="field"><span>${t('set_theme')}</span><select name="theme">${opt('dark', t('th_dark'), s.theme)}${opt('light', t('th_light'), s.theme)}${opt('system', t('th_system'), s.theme)}</select></label>
        </div>
        <div class="row2">
          <label class="field"><span>${t('set_currency')}</span><input name="currency" value="${esc(s.currency)}" maxlength="8" required></label>
          <label class="field"><span>${t('set_weekStart')}</span><select name="week_start">${opt('1', t('d_mon'), s.week_start)}${opt('0', t('d_sun'), s.week_start)}${opt('6', t('d_sat'), s.week_start)}</select></label>
        </div>
        <label class="field"><span>${t('set_owner')}</span><input name="owner" value="${esc(s.owner)}" maxlength="80"></label>
        <div><button class="btn primary">${t('save')}</button></div>
      </form></div>
      <div class="card"><div class="card-h">${eb('info', t('about'))}<span class="mono small muted">v${esc(S.data.meta.version)}</span></div>
        <p class="muted" style="margin-top:0">${t('about_txt')}</p>
        <div class="links">
          <a href="${HV.LINKS.github}" target="_blank" rel="noopener"><span>${icon('github')}${t('gh')}</span><span>github.com/asilenthunter</span></a>
          <a href="${HV.LINKS.telegram}" target="_blank" rel="noopener"><span>${icon('send')}${t('tg')}</span><span>t.me/xeecb</span></a>
        </div>
        <div class="field" style="margin-top:14px"><span>${t('bk_dataDir')}</span><div class="path">${esc(S.data.meta.data_dir)}</div></div>
      </div>
    </div>`;
  }

  const VIEWS = { overview, transactions, upcoming, projects, project: projectDetail, categories, reports, settings };

  /* ---------- modals ---------- */
  function modal({ title, body, submit, onDelete, okLabel, wide }) {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="overlay"><form class="modal ${wide ? 'wide' : ''}" autocomplete="off">
      <div class="modal-h"><h3>${esc(title)}</h3><button type="button" class="x" data-close>×</button></div>
      <div class="modal-b">${body}</div>
      <div class="modal-f">${onDelete ? `<button type="button" class="btn danger" data-del>${t('delete')}</button>` : ''}<div class="spacer"></div>
        <button type="button" class="btn ghost" data-close>${t('cancel')}</button><button class="btn primary" type="submit">${esc(okLabel || t('save'))}</button></div>
    </form></div>`;
    const form = root.querySelector('form');
    const close = () => { root.innerHTML = ''; };
    root.querySelectorAll('[data-close]').forEach((b) => (b.onclick = close));
    root.querySelector('.overlay').addEventListener('mousedown', (e) => { if (e.target.classList.contains('overlay')) close(); });
    if (onDelete) form.querySelector('[data-del]').onclick = async () => {
      if (await ask(t('confirmDelete'), t('delete'))) { try { await onDelete(); close(); render(); toast(t('deleted')); } catch (e) { toast(e.message, 'err'); } }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try { const after = await submit(Object.fromEntries(new FormData(form)), form); close(); render(); if (typeof after === 'function') setTimeout(after, 60); }
      catch (err) { toast(err.message, 'err'); btn.disabled = false; }
    };
    setTimeout(() => { const f = form.querySelector('[autofocus]') || form.querySelector('input:not([type=radio]):not([type=hidden]),textarea'); f && f.focus(); f && f.select && f.select(); }, 40);
    return form;
  }

  function txModal(x = {}, pre = {}) {
    const v = { kind: 'income', status: 'done', date: HV.today(), amount: '', title: '', party: '', description: '', project_id: null, ...pre, ...x };
    const catName = v.category_id ? HV.cname(cat(v.category_id)) : pre.categoryName || '';
    const parties = [...new Set(S.data.transactions.map((y) => y.party).filter(Boolean))];
    const body = `
      <div class="row2">${seg('kind', [['income', t('income')], ['expense', t('expense')]], v.kind)}${seg('status', [['done', t('received')], ['pending', t('pendingUpcoming')]], v.status)}</div>
      <div class="row2">
        <label class="field"><span>${t('f_amount')} (${esc(st().currency)})<b class="req">*</b></span><input name="amount" type="number" step="0.01" min="0" required value="${v.amount}" class="big" autofocus></label>
        <label class="field"><span>${t('f_date')}<b class="req">*</b></span><input name="date" type="date" required value="${v.date}"></label>
      </div>
      <div class="row2">
        <label class="field"><span id="lbl-cat">${t('f_category')}</span><input name="category" list="dl-cat" value="${esc(catName)}"></label>
        <label class="field"><span id="lbl-party">${t('f_party')}</span><input name="party" list="dl-party" value="${esc(v.party)}" placeholder="${t('ph_party')}"></label>
      </div>
      <label class="field"><span>${t('f_title')}</span><input name="title" value="${esc(v.title)}" placeholder="${t('ph_title')}" maxlength="200"></label>
      <label class="field"><span id="lbl-desc">${t('f_desc')}</span><textarea name="description" rows="2">${esc(v.description)}</textarea></label>
      <label class="field"><span>${t('f_project')}</span><select name="project_id">${opt('', t('f_none'), v.project_id || '')}${S.data.projects.map((p) => opt(p.id, p.title, v.project_id || '')).join('')}</select></label>
      ${x.id ? '' : `<div class="row2">
        <label class="field"><span>${t('f_repeat')}</span><select name="repeat">${opt('', t('rp_none'), '')}${opt('weekly', t('rp_weekly'), '')}${opt('monthly', t('rp_monthly'), '')}${opt('yearly', t('rp_yearly'), '')}</select></label>
        <label class="field"><span>${t('f_times')}</span><input name="times" type="number" min="2" max="120" value="12" disabled></label></div>`}
      <div class="hint strong" id="tx-hint"></div>
      <datalist id="dl-party">${parties.map((p) => `<option value="${esc(p)}">`).join('')}</datalist><datalist id="dl-cat"></datalist>`;
    const form = modal({ title: x.id ? t('editTx') : t('newTx'), body, submit: (f) => saveTx(f, x), onDelete: x.id ? () => delTx(x.id) : null });
    const req = '<b class="req">*</b>';
    const sync = () => {
      const k = form.elements.kind.value, exp = k === 'expense', rep = form.elements.repeat?.value;
      $('#dl-cat').innerHTML = S.data.categories.filter((c) => c.kind === k || c.kind === 'both').map((c) => `<option value="${esc(HV.cname(c))}">`).join('');
      form.elements.category.required = exp;
      form.elements.description.required = exp;
      form.elements.category.placeholder = exp ? t('ph_category_exp') : t('ph_category');
      form.elements.description.placeholder = exp ? t('ph_reason') : t('ph_desc');
      $('#lbl-cat').innerHTML = esc(t('f_category')) + (exp ? req : '');
      $('#lbl-desc').innerHTML = esc(exp ? t('f_reason') : t('f_desc')) + (exp ? req : '');
      $('#lbl-party').textContent = exp ? t('f_party_exp') : t('f_party_inc');
      if (form.elements.times) form.elements.times.disabled = !rep;
      $('#tx-hint').textContent = rep ? t('hint_repeat') : exp ? t('hint_expense') : t('hint_category');
    };
    form.addEventListener('change', (e) => { if (['kind', 'repeat'].includes(e.target.name)) sync(); });
    sync();
  }
  async function saveTx(f, x) {
    const body = {
      kind: f.kind, status: f.status, amount: parseFloat(f.amount) || 0, date: f.date, title: f.title.trim(), party: f.party.trim(),
      description: f.description.trim(), project_id: f.project_id ? +f.project_id : null,
    };
    if (body.kind === 'expense' && (!f.category.trim() || !body.description)) throw new Error(t('hint_expense'));
    body.category_id = await ensureCategory(f.category, f.kind);
    if (x.id) {
      const row = await HV.api('PUT', `transactions/${x.id}`, body);
      Object.assign(S.data.transactions.find((y) => y.id === x.id), row);
      toast(t('saved'));
      return;
    }
    const n = f.repeat ? Math.min(120, Math.max(2, parseInt(f.times, 10) || 2)) : 1;
    let date = body.date;
    for (let i = 0; i < n; i++) {
      const status = i === 0 ? body.status : 'pending';
      const row = await HV.api('POST', 'transactions', { ...body, date, status, description: n > 1 && !body.description ? t('recurring') : body.description });
      S.data.transactions.unshift(row);
      const p = row.project_id && proj(row.project_id);
      if (p && row.kind === 'income' && row.status === 'done') await addLog(p, { type: 'payment', amount: row.amount, text: row.title, tx: row.id });
      date = f.repeat === 'weekly' ? HV.addDays(date, 7) : f.repeat === 'yearly' ? HV.addMonthsKeepDay(date, 12) : HV.addMonthsKeepDay(date, 1);
    }
    toast(n > 1 ? t('repeated', { n }) : t('saved'));
  }
  async function delTx(id) {
    const x = S.data.transactions.find((y) => y.id === id);
    await HV.api('DELETE', `transactions/${id}`);
    S.data.transactions = S.data.transactions.filter((y) => y.id !== id);
    // erase its payment line from the linked project's history
    const p = x && x.project_id && proj(x.project_id);
    if (p && p.log && p.log.length) {
      let i = p.log.findIndex((l) => l.type === 'payment' && l.tx === id);
      if (i < 0) i = p.log.findIndex((l) => l.type === 'payment' && l.tx == null && +l.amount === +x.amount && (l.text || '') === (x.title || ''));
      if (i >= 0) await putProject(p, { log: p.log.filter((_, k) => k !== i) });
    }
  }

  function projModal(p = {}) {
    const v = { status: 'pending', priority: 'normal', expected: '', start_date: HV.today(), due_date: '', title: '', client: '', details: '', ...p };
    const body = `
      <label class="field"><span>${t('t_title')}</span><input name="title" required value="${esc(v.title)}" autofocus maxlength="200"></label>
      <div class="row2">
        <label class="field"><span>${t('t_client')}</span><input name="client" value="${esc(v.client)}" list="dl-party2"></label>
        <label class="field"><span>${t('f_category')}</span><input name="category" list="dl-cat2" value="${esc(v.category_id ? HV.cname(cat(v.category_id)) : '')}" placeholder="${t('ph_category')}"></label>
      </div>
      <div class="row2">
        <label class="field"><span>${t('t_status')}</span><select name="status">${['pending', 'active', 'completed', 'cancelled'].map((s) => opt(s, t('st_' + s), v.status)).join('')}</select></label>
        <label class="field"><span>${t('t_priority')}</span><select name="priority">${['low', 'normal', 'high', 'critical'].map((s) => opt(s, t('pr_' + s), v.priority)).join('')}</select></label>
      </div>
      <div class="row2" style="grid-template-columns:1fr 1fr 1fr">
        <label class="field"><span>${t('t_expected')}</span><input name="expected" type="number" step="0.01" min="0" value="${v.expected}"></label>
        <label class="field"><span>${t('t_start')}</span><input name="start_date" type="date" value="${v.start_date}"></label>
        <label class="field"><span>${t('t_due')}</span><input name="due_date" type="date" value="${v.due_date}"></label>
      </div>
      <label class="field"><span>${t('t_details')}</span><textarea name="details" rows="11" placeholder="${t('ph_details')}">${esc(v.details)}</textarea></label>
      <datalist id="dl-cat2">${S.data.categories.filter((c) => c.kind !== 'expense').map((c) => `<option value="${esc(HV.cname(c))}">`).join('')}</datalist>
      <datalist id="dl-party2">${[...new Set([...S.data.projects.map((y) => y.client), ...S.data.transactions.map((y) => y.party)].filter(Boolean))].map((y) => `<option value="${esc(y)}">`).join('')}</datalist>`;
    modal({ title: p.id ? t('editProject') : t('newProject'), body, wide: true, submit: (f) => saveProj(f, p), onDelete: p.id ? () => delProj(p.id) : null });
  }
  async function saveProj(f, p) {
    const body = {
      title: f.title.trim(), client: f.client.trim(), status: f.status, priority: f.priority, expected: parseFloat(f.expected) || 0,
      start_date: f.start_date, due_date: f.due_date, details: f.details,
    };
    body.category_id = await ensureCategory(f.category, 'income');
    if (body.status === 'completed' && !(p.done_date)) body.done_date = HV.today();
    if (body.status !== 'completed') body.done_date = '';
    if (p.id) {
      const log = [...(p.log || [])];
      const changed = p.status !== body.status;
      log.push(changed ? { at: HV.nowISO(), type: 'status', from: p.status, to: body.status } : { at: HV.nowISO(), type: 'edit' });
      await putProject(p, { ...body, log });
      if (changed && body.status === 'completed') return () => askPayment(p);
    } else {
      body.subtasks = [];
      body.log = [{ at: HV.nowISO(), type: 'created' }];
      const row = await HV.api('POST', 'projects', body);
      S.data.projects.unshift(row);
      S.view = 'project'; S.projectId = row.id;
    }
  }
  async function delProj(id) {
    await HV.api('DELETE', `projects/${id}`);
    S.data.projects = S.data.projects.filter((p) => p.id !== id);
    S.data.transactions.forEach((x) => { if (x.project_id === id) x.project_id = null; });
    if (S.view === 'project') S.view = 'projects';
  }
  async function setStatus(p, s) {
    if (p.status === s) return;
    const from = p.status;
    await addLog(p, { type: 'status', from, to: s }, { status: s, done_date: s === 'completed' ? p.done_date || HV.today() : '' });
    render();
    if (s === 'completed') askPayment(p);
  }
  async function askPayment(p) {
    const rest = (+p.expected || 0) - paid(p);
    if (rest <= 0) return;
    if (await ask(t('completeAsk', { x: money(rest) }), t('t_recordPayment'))) payModal(p, rest);
  }
  function payModal(p, amount) {
    txModal({}, { kind: 'income', status: 'done', project_id: p.id, amount: amount ?? (Math.max(0, (+p.expected || 0) - paid(p)) || ''), title: p.title, party: p.client, categoryName: p.category_id ? HV.cname(cat(p.category_id)) : '' });
  }

  function catModal(c = {}, kind = 'income') {
    const v = { name: '', kind, color: PALETTE[S.data.categories.length % PALETTE.length], ...c };
    const body = `
      <label class="field"><span>${t('c_name')}</span><input name="name" required value="${esc(c.id ? HV.cname(c) : v.name)}" autofocus maxlength="80"></label>
      <div class="row2">
        <label class="field"><span>${t('c_kind')}</span><select name="kind">${opt('income', t('income'), v.kind)}${opt('expense', t('expense'), v.kind)}${opt('both', t('both'), v.kind)}</select></label>
        <label class="field"><span>${t('c_color')}</span><input name="color" type="color" value="${esc(v.color)}"></label>
      </div>`;
    modal({
      title: c.id ? t('editCategory') : t('newCategory'), body,
      submit: async (f) => {
        const body = { name: c.id && f.name.trim() === HV.cname(c) ? c.name : f.name.trim(), kind: f.kind, color: f.color };
        if (c.id) Object.assign(cat(c.id), await HV.api('PUT', `categories/${c.id}`, body));
        else S.data.categories.push(await HV.api('POST', 'categories', body));
      },
      onDelete: c.id ? async () => {
        await HV.api('DELETE', `categories/${c.id}`);
        S.data.categories = S.data.categories.filter((y) => y.id !== c.id);
        [...S.data.transactions, ...S.data.projects].forEach((y) => { if (y.category_id === c.id) y.category_id = null; });
      } : null,
    });
  }

  /* ---------- events ---------- */
  const ACTIONS = {
    nav: (el) => { S.view = el.dataset.v; document.documentElement.classList.remove('side-open'); render(); window.scrollTo(0, 0); },
    side: () => toggleSide(),
    'side-mobile': () => document.documentElement.classList.toggle('side-open'),
    preset: (el) => { S.preset = el.dataset.v; S.anchor = HV.today(); localStorage.setItem('hv.preset', S.preset); render(); },
    shift: (el) => { S.anchor = HV.shiftAnchor(S.preset, S.anchor, +el.dataset.v); render(); },
    'tx-add': (el) => txModal({}, { kind: el.dataset.kind || 'income', status: el.dataset.status || 'done' }),
    'tx-edit': (el) => txModal(S.data.transactions.find((x) => x.id === +el.dataset.id)),
    'tx-del': async (el) => {
      const x = S.data.transactions.find((y) => y.id === +el.dataset.id);
      if (!x) return;
      const what = `${x.title || (cat(x.category_id) ? HV.cname(cat(x.category_id)) : t(x.kind))} · ${x.kind === 'income' ? '+' : '−'}${HV.money(x.amount).replace(/[\u2066-\u2069]/g, '')} · ${HV.fmtDate(x.date)}`;
      if (await ask(t('confirmDeleteTx', { x: what }), t('delete'))) {
        try { await delTx(x.id); toast(t('deleted')); render(); } catch (e) { toast(e.message, 'err'); }
      }
    },
    'tx-receive': async (el) => {
      const x = S.data.transactions.find((y) => y.id === +el.dataset.id);
      Object.assign(x, await HV.api('PUT', `transactions/${x.id}`, { status: 'done', date: HV.today() }));
      const p = x.project_id && proj(x.project_id);
      if (p && x.kind === 'income') await addLog(p, { type: 'payment', amount: x.amount, text: x.title, tx: x.id });
      toast(t('recorded')); render();
    },
    'txf-clear': () => { S.txf = { kind: '', status: '', cat: '', q: '' }; render(); },
    pf: (el) => { S.pf = el.dataset.v; render(); },
    'proj-add': () => projModal(),
    'proj-open': (el) => { S.view = 'project'; S.projectId = +el.dataset.id; render(); window.scrollTo(0, 0); },
    'proj-edit': (el) => projModal(proj(+el.dataset.id)),
    'proj-del': async (el) => { if (await ask(t('confirmDelete'), t('delete'))) { await delProj(+el.dataset.id); toast(t('deleted')); render(); } },
    'proj-status': (el) => setStatus(proj(S.projectId), el.dataset.v),
    'proj-pay': () => payModal(proj(S.projectId)),
    'sub-toggle': async (el) => {
      const p = proj(S.projectId), subs = [...p.subtasks], i = +el.dataset.i;
      subs[i] = { ...subs[i], done: !subs[i].done, done_at: !subs[i].done ? HV.nowISO() : null };
      await addLog(p, { type: 'subtask', done: subs[i].done, text: subs[i].text }, { subtasks: subs });
      render();
    },
    'sub-del': async (el) => {
      const p = proj(S.projectId), subs = p.subtasks.filter((_, i) => i !== +el.dataset.i);
      await putProject(p, { subtasks: subs }); render();
    },
    'cat-add': (el) => catModal({}, el.dataset.kind),
    'cat-edit': (el) => catModal(cat(+el.dataset.id)),
    'rep-type': (el) => { repInit().type = el.dataset.v; render(); },
    'rep-preview': () => window.open('/report.html?' + new URLSearchParams(repParams()), '_blank'),
    'rep-pdf': async (el) => {
      el.disabled = true; const old = el.textContent; el.textContent = t('rep_working');
      try { const r = await HV.api('POST', 'pdf', repParams()); toast(`${t('rep_saved')}: ${r.path}`); loadBackups(); }
      catch (e) { toast(e.message, 'err'); }
      finally { el.disabled = false; el.textContent = old; }
    },
    'bk-csv': exportCSV,
    theme: async () => {
      const next = HV.theme === 'dark' ? 'light' : 'dark';
      HV.applyTheme(next); render();
      S.data.settings = await HV.api('PUT', 'settings', { theme: next });
    },
    lang: async () => {
      const next = HV.lang === 'ar' ? 'en' : 'ar';
      HV.setLang(next); render();
      S.data.settings = await HV.api('PUT', 'settings', { lang: next });
    },
    'bk-export': async () => { const d = await HV.api('GET', 'export'); download(JSON.stringify(d, null, 2), `huntervault-backup-${HV.today()}.json`, 'application/json'); toast(t('bk_done')); },
    'bk-import': () => $('#importFile').click(),
    'bk-snapshot': async () => { const r = await HV.api('POST', 'backup'); toast(r.path); loadBackups(); },
    open: async (el) => { await HV.api('POST', 'open', { target: el.dataset.v }); },
  };
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !ACTIONS[el.dataset.act]) return;
    e.preventDefault();
    try { await ACTIONS[el.dataset.act](el); } catch (err) { toast(err.message, 'err'); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.txf) { S.txf[el.dataset.txf] = el.value; $('#txList').innerHTML = txList(); }
  });
  document.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.dataset.range) { S.custom[el.dataset.range] = el.value; render(); }
    if (el.dataset.rep) { if (el.value) { repInit()[el.dataset.rep] = el.value; render(); } }
    if (el.dataset.sec) { repInit().sec[el.dataset.sec] = el.checked; }
    if (el.id === 'importFile' && el.files[0]) {
      const file = el.files[0]; el.value = '';
      try {
        const data = JSON.parse(await file.text());
        if (!(await ask(t('bk_importConfirm'), t('bk_import')))) return;
        await HV.api('POST', 'import', data); await load(); toast(t('bk_done'));
      } catch (err) { toast(err.message, 'err'); }
    }
  });
  document.addEventListener('submit', async (e) => {
    const form = e.target, kind = form.dataset.form;
    if (!kind) return;
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    try {
      if (kind === 'settings') {
        S.data.settings = await HV.api('PUT', 'settings', f);
        HV.setLang(S.data.settings.lang); HV.applyTheme(S.data.settings.theme); render(); toast(t('saved'));
      } else if (kind === 'sub-add') {
        const p = proj(S.projectId), text = f.text.trim(); if (!text) return;
        await addLog(p, { type: 'subtask_add', text }, { subtasks: [...(p.subtasks || []), { text, done: false, at: HV.nowISO() }] });
        render(); $('[data-form="sub-add"] input')?.focus();
      } else if (kind === 'note-add') {
        const p = proj(S.projectId), text = f.text.trim(); if (!text) return;
        await addLog(p, { type: 'note', text }); render(); $('[data-form="note-add"] input')?.focus();
      }
    } catch (err) { toast(err.message, 'err'); }
  });
  function toggleSide() {
    const c = document.documentElement.classList.toggle('side-collapsed');
    try { localStorage.setItem('hv.side', c ? 'collapsed' : 'open'); } catch (e) { /* ignore */ }
    render();
  }
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyB') { e.preventDefault(); toggleSide(); return; }
    if (e.key === 'Escape' && document.documentElement.classList.contains('side-open')) { document.documentElement.classList.remove('side-open'); return; }
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if (e.key === 'Escape' && $('#modalRoot').innerHTML) { $('#modalRoot').innerHTML = ''; return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || $('#modalRoot').innerHTML) return;
    if (e.key === 'n' || e.key === 'N' || e.key === 'ى') { e.preventDefault(); txModal(); }
    if (e.key === 'p' || e.key === 'P') { e.preventDefault(); projModal(); }
  });

  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.data && st().theme === 'system') { HV.applyTheme('system'); render(); } });

  load().catch((e) => { $('#view').innerHTML = `<div class="card"><div class="empty">${esc(e.message)}</div></div>`; });
})();
