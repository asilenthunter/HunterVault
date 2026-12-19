/* HunterVault — printable report (A4). Query: ?from=YYYY-MM-DD|all&to=...&s=summary,sources,...&lang=en|ar&auto=1 */
'use strict';
(async () => {
  const q = new URLSearchParams(location.search);
  const doc = document.getElementById('doc');
  try {
    const data = await HV.api('GET', 'all');
    HV.setLang(q.get('lang') || data.settings.lang || 'en');
    HV.theme = 'light'; // paper is always white
    document.documentElement.dataset.theme = 'light';
    const t = HV.t, esc = HV.esc;
    const cur = data.settings.currency || 'USD';
    const m = (n) => HV.money(n, cur);
    const sec = new Set((q.get('s') || 'summary,sources,monthly,tx,upcoming,projects').split(','));
    const isAll = q.get('from') === 'all' || !q.get('from');
    const r = isAll ? { from: '0000-01-01', to: '9999-12-31', all: true } : { from: q.get('from'), to: q.get('to') || q.get('from') };
    const c = HV.compute(data, r);
    const cats = new Map(data.categories.map((x) => [x.id, x]));
    const projs = new Map(data.projects.map((x) => [x.id, x]));
    const catCell = (id) => { const k = cats.get(id); return k ? `<span class="sw" style="background:${esc(HV.cc(k.color))}"></span>${esc(HV.cname(k))}` : '—'; };
    const fd = (s) => HV.fmtDate(s);
    const periodTxt = r.all ? `${t('r_all')} · ${fd(c.from)} – ${fd(c.to)}` : `${fd(c.from)} – ${fd(c.to)}`;
    document.title = `HunterVault — ${t('report_title')} — ${c.from}_${c.to}`;
    document.getElementById('printBtn').textContent = '⎙ ' + t('report_print');

    let h = `<header class="head"><div>
        <div class="mark"><img src="/static/icon.svg" alt="">HunterVault</div>
        <h1>${t('report_title')}</h1>
        <div class="period">${esc(periodTxt)} · ${c.span} ${t('rep_days')}</div></div>
      <div class="meta">${data.settings.owner ? `${t('report_owner')}: <b>${esc(data.settings.owner)}</b><br>` : ''}${t('report_generated')}: ${HV.fmtDT(new Date().toISOString())}<br>${t('set_currency').split(' ')[0]}: ${esc(cur)}</div></header>`;

    if (sec.has('summary')) {
      h += `<div class="kpis">
        <div><div class="l">${t('income')}</div><div class="v">${m(c.income)}</div><div class="f">${c.incCount} ${t('entries')}</div></div>
        <div><div class="l">${t('expenses')}</div><div class="v">${m(c.expense)}</div><div class="f">${c.expCount} ${t('entries')}</div></div>
        <div><div class="l">${t('net')}</div><div class="v">${m(c.net)}</div><div class="f">${c.income ? Math.round((c.net / c.income) * 100) + '% ' + t('margin') : '—'}</div></div>
        <div><div class="l">${t('report_pendingRange')}</div><div class="v">${m(c.pendIn)}</div><div class="f">− ${m(c.pendOut)}</div></div></div>`;
    }

    const groupTable = (groups, total) => groups.length ? `<table><thead><tr><th>${t('f_category')}</th><th class="num">${t('c_count')}</th><th class="num">${t('f_amount')}</th><th class="num">%</th><th class="bar-cell"></th></tr></thead><tbody>
      ${groups.map((g) => `<tr><td>${g.cat ? `<span class="sw" style="background:${esc(HV.cc(g.cat.color))}"></span>${esc(HV.cname(g.cat))}` : '—'}</td><td class="num">${g.count}</td><td class="num">${m(g.total)}</td><td class="num">${g.pct.toFixed(1)}%</td><td class="bar-cell"><div class="pbar"><span style="width:${g.pct}%"></span></div></td></tr>`).join('')}
      </tbody><tfoot><tr><td>${t('report_total')}</td><td class="num">${groups.reduce((a, g) => a + g.count, 0)}</td><td class="num">${m(total)}</td><td class="num">100%</td><td></td></tr></tfoot></table>` : `<div class="empty">${t('report_none')}</div>`;

    if (sec.has('sources')) {
      h += `<h2>${t('bySource')}<small>${c.bySource.length} ${t('sources')}</small></h2>${groupTable(c.bySource, c.income)}`;
      h += `<h2>${t('byExpense')}</h2>${groupTable(c.byExpense, c.expense)}`;
    }

    if (sec.has('monthly') && c.months.length > 1) {
      h += `<h2>${t('sec_monthly')}</h2><table><thead><tr><th>${t('report_month')}</th><th class="num">${t('c_count')}</th><th class="num">${t('income')}</th><th class="num">${t('expenses')}</th><th class="num">${t('net')}</th></tr></thead><tbody>
        ${c.months.map((x) => `<tr><td>${HV.fmtDate(x.key + '-01', { month: 'long', year: 'numeric' })}</td><td class="num">${x.n}</td><td class="num">${m(x.inc)}</td><td class="num">${m(x.exp)}</td><td class="num">${m(x.inc - x.exp)}</td></tr>`).join('')}
        </tbody><tfoot><tr><td>${t('report_total')}</td><td class="num">${c.months.reduce((a, x) => a + x.n, 0)}</td><td class="num">${m(c.income)}</td><td class="num">${m(c.expense)}</td><td class="num">${m(c.net)}</td></tr></tfoot></table>`;
    }

    const txTable = (list, showRel) => list.length ? `<table><thead><tr><th>${t('f_date')}</th><th>${t('f_title')}</th><th>${t('f_category')}</th><th>${t('f_status')}</th><th class="num">${t('f_amount')}</th></tr></thead><tbody>
      ${list.map((x) => {
        const p = x.project_id && projs.get(x.project_id);
        const sub = [x.party ? (x.kind === 'income' ? t('fromW') : t('toW')) + ' ' + esc(x.party) : '', x.description ? (x.kind === 'expense' ? t('reason') + ': ' : '') + esc(x.description) : '', p ? '▣ ' + esc(p.title) : ''].filter(Boolean).join(' · ');
        const late = x.status === 'pending' && x.date < HV.today();
        return `<tr><td class="mono" style="white-space:nowrap">${x.date}</td><td>${esc(x.title || (x.category_id && cats.get(x.category_id) ? HV.cname(cats.get(x.category_id)) : t(x.kind)))}${sub ? `<div class="desc">${sub}</div>` : ''}</td>
          <td>${catCell(x.category_id)}</td><td><span class="st ${x.status}">${x.status === 'done' ? t('status_done') : late && showRel ? t('overdue') : t('pending')}</span></td>
          <td class="num ${x.kind === 'expense' ? 'neg' : ''}">${x.kind === 'income' ? '+' : '−'}${m(x.amount)}</td></tr>`;
      }).join('')}</tbody></table>` : `<div class="empty">${t('report_none')}</div>`;

    if (sec.has('tx')) {
      const list = [...c.inR].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
      h += `<h2>${t('sec_tx')}<small>${list.length}</small></h2>${txTable(list)}`;
    }

    if (sec.has('upcoming')) {
      const list = data.transactions.filter((x) => x.status === 'pending' && (r.all || x.date >= c.from)).sort((a, b) => a.date.localeCompare(b.date));
      h += `<h2>${t('sec_upcoming')}<small>${t('pendingIn')}: ${m(HV.sum(list.filter((x) => x.kind === 'income')))} · ${t('pendingOut')}: ${m(HV.sum(list.filter((x) => x.kind === 'expense')))}</small></h2>${txTable(list, true)}`;
    }

    if (sec.has('projects')) {
      const list = data.projects.filter((p) => {
        if (r.all) return true;
        const start = p.start_date || (p.created_at || '').slice(0, 10);
        const end = p.done_date || (p.status === 'cancelled' ? (p.updated_at || '').slice(0, 10) : '9999-12-31');
        return start <= c.to && end >= c.from;
      });
      h += `<h2>${t('sec_projects')}<small>${list.length}</small></h2>`;
      if (!list.length) h += `<div class="empty">${t('report_none')}</div>`;
      else {
        h += `<table><thead><tr><th>${t('t_title')}</th><th>${t('t_status')}</th><th class="num">${t('t_progress')}</th><th class="num">${t('t_expected')}</th><th class="num">${t('t_paid')}</th><th>${t('t_due')}</th></tr></thead><tbody>
          ${list.map((p) => { const pr = HV.progress(p); return `<tr><td>${esc(p.title)}<div class="desc">${esc(p.client || '')}</div></td><td><span class="st">${t('st_' + p.status)}</span></td><td class="num">${pr.done}/${pr.total}</td><td class="num">${m(p.expected)}</td><td class="num">${m(HV.paidOf(data, p))}</td><td class="mono">${p.due_date || '—'}</td></tr>`; }).join('')}
          </tbody></table><div style="height:12px"></div>`;
        for (const p of list) {
          const pr = HV.progress(p), pd = HV.paidOf(data, p);
          const logs = (p.log || []).filter((l) => r.all || (l.at.slice(0, 10) >= c.from && l.at.slice(0, 10) <= c.to));
          h += `<div class="proj"><div class="proj-top"><h3>${esc(p.title)}</h3><span class="st">${t('st_' + p.status)}</span></div>
            <div class="info">${[p.client && esc(p.client), cats.get(p.category_id) && esc(HV.cname(cats.get(p.category_id))), t('t_priority') + ': ' + t('pr_' + p.priority),
              p.start_date && t('t_start') + ' ' + p.start_date, p.due_date && t('t_due') + ' ' + p.due_date, p.done_date && t('t_done') + ' ' + p.done_date,
              `${t('t_paid')} ${m(pd)} / ${m(p.expected)}`, `${t('t_subtasks')} ${pr.done}/${pr.total}`].filter(Boolean).join(' · ')}</div>
            ${p.details ? `<div class="details">${esc(p.details)}</div>` : ''}
            ${(p.subtasks || []).length ? `<ul>${p.subtasks.map((s) => `<li class="${s.done ? 'done' : ''}">${s.done ? '☑' : '☐'} ${esc(s.text)}</li>`).join('')}</ul>` : ''}
            ${logs.length ? `<div class="log">${logs.map((l) => `<div><span>${HV.fmtDT(l.at)}</span><span>${esc(logLine(l, t, m))}</span></div>`).join('')}</div>` : ''}
          </div>`;
        }
      }
    }

    h += `<div class="foot"><span>HunterVault v${esc(data.meta.version)} · github.com/asilenthunter/HunterVault · t.me/xeecb</span><span>${t('report_end')}</span></div>`;
    doc.innerHTML = h;
    document.body.dataset.ready = '1';
    if (q.get('auto') === '1') setTimeout(() => window.print(), 400);
  } catch (e) {
    doc.innerHTML = `<p>${HV.esc(e.message)}</p>`;
  }
  document.getElementById('printBtn').addEventListener('click', () => window.print());

  function logLine(l, t, m) {
    switch (l.type) {
      case 'created': return t('log_created');
      case 'status': return t('log_status', { a: t('st_' + l.from), b: t('st_' + l.to) });
      case 'subtask': return t(l.done ? 'log_sub_done' : 'log_sub_undone', { x: l.text });
      case 'subtask_add': return t('log_sub_add', { x: l.text });
      case 'payment': return t('log_payment', { x: m(l.amount) });
      case 'edit': return t('log_edit');
      default: return l.text || '';
    }
  }
})();
