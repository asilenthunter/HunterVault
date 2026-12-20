/* HunterVault — shared core: i18n, dates, money, analytics. Used by app + report. */
'use strict';
const HV = (window.HV = {});

HV.I18N = {
  en: {
    tagline: 'Money · Bounties · Projects',
    nav_overview: 'Overview', nav_transactions: 'Transactions', nav_upcoming: 'Upcoming', nav_projects: 'Projects',
    nav_categories: 'Sources', nav_reports: 'Reports & Backup', nav_settings: 'Settings',
    sub_overview: 'Where your money comes from, and where it goes.',
    sub_transactions: 'Every income and expense, with who it came from and why.',
    sub_upcoming: 'Money you are still waiting on — and bills that are coming.',
    sub_projects: 'Tasks, contracts and reports in progress, with a full history.',
    sub_categories: 'Income sources and spending categories, with their share.',
    sub_reports: 'Export any period to PDF, and back up your data.',
    sub_settings: 'Currency, language and report details.',
    newTx: 'New entry', editTx: 'Edit entry', newProject: 'New project', editProject: 'Edit project',
    newCategory: 'New source', editCategory: 'Edit source',
    income: 'Income', expense: 'Expense', expenses: 'Expenses', net: 'Net', upcoming: 'Upcoming', overdue: 'overdue',
    received: 'Received', pending: 'pending', pendingUpcoming: 'Pending / upcoming', entries: 'entries',
    activeProjects: 'Open projects', margin: 'kept', expectedShort: 'expected',
    r_week: 'Week', r_month: 'Month', r_last3: '3 months', r_year: 'Year', r_all: 'All time', r_custom: 'Custom',
    from: 'From', to: 'To', fromW: 'from', toW: 'to',
    flow: 'Cash flow', bySource: 'Income by source', byExpense: 'Spending by category', nextUp: 'Coming up',
    recent: 'Recent activity', noData: 'Nothing here yet.', seeAll: 'See all', sources: 'sources',
    f_kind: 'Type', f_status: 'Status', f_amount: 'Amount', f_date: 'Date', f_title: 'Title',
    f_party: 'From / to (who)', f_desc: 'Short description', f_category: 'Source / category', f_project: 'Linked project',
    f_none: '— none —', all: 'All', search: 'Search title, person, description…', allCats: 'All sources',
    ph_title: 'e.g. Stored XSS on target.com', ph_party: 'e.g. HackerOne, client name', ph_category: 'e.g. Bug Bounty',
    ph_desc: 'A line of context you will thank yourself for later',
    hint_category: 'Type a new source name and it is created automatically — every future entry can belong to it.',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', confirm: 'Confirm',
    confirmDelete: 'Delete this permanently?', confirmDeleteTx: 'Delete this entry? Totals and reports will update.\n{x}', markReceived: 'Mark received', markPaid: 'Mark paid',
    t_title: 'Project / task title', t_client: 'Client / platform', t_status: 'Status', t_priority: 'Priority',
    t_expected: 'Expected amount', t_start: 'Start date', t_due: 'Due date', t_done: 'Completed', t_details: 'Details',
    t_subtasks: 'Checklist', t_addSubtask: 'Add a step and press Enter…', t_log: 'Timeline', t_addNote: 'Add a note…',
    t_payments: 'Payments', t_recordPayment: 'Record payment', t_paid: 'Paid', t_remaining: 'Remaining',
    t_progress: 'Progress', t_created: 'Created', noDetails: 'No details yet. Edit the project to add scope, notes, links…',
    ph_details: 'Scope, target, requirements, links, credentials location, notes…',
    st_pending: 'Waiting', st_active: 'In progress', st_completed: 'Completed', st_cancelled: 'Cancelled', st_open: 'Open',
    pr_low: 'Low', pr_normal: 'Normal', pr_high: 'High', pr_critical: 'Critical',
    log_created: 'Project created', log_status: 'Status: {a} → {b}', log_sub_done: 'Done: {x}', log_sub_undone: 'Reopened: {x}',
    log_sub_add: 'Step added: {x}', log_payment: 'Payment recorded: {x}', log_edit: 'Details edited',
    c_name: 'Name', c_kind: 'Used for', c_color: 'Color', c_share: 'Share', c_total: 'All-time', c_count: 'Entries',
    c_inRange: 'In period', both: 'Both',
    rep_title: 'PDF report', rep_period: 'Period', rep_week: 'Week', rep_month: 'Month', rep_months: 'Months',
    rep_year: 'Year', rep_custom: 'Date range', rep_all: 'Everything', rep_day: 'Any day of the week',
    rep_sections: 'Include', sec_summary: 'Summary', sec_sources: 'Sources & percentages', sec_monthly: 'Monthly breakdown',
    sec_tx: 'All transactions', sec_upcoming: 'Upcoming & pending', sec_projects: 'Projects (full record)',
    rep_preview: 'Open report → Save as PDF', rep_pdfFile: 'Generate PDF file', rep_noEngine: 'Install chromium to generate PDF files directly.',
    rep_saved: 'PDF saved', rep_days: 'days', rep_working: 'Generating…',
    bk_title: 'Backup & data', bk_export: 'Export full backup (.json)', bk_import: 'Restore from .json', bk_snapshot: 'Snapshot database now',
    bk_csv: 'Export period as CSV', bk_list: 'Recent snapshots', bk_dataDir: 'Data folder', bk_open: 'Open folder',
    bk_importConfirm: 'Replace ALL current data with this backup? A safety snapshot is taken first.', bk_done: 'Done',
    bk_auto: 'A database snapshot is taken automatically every day (last 30 kept).', bk_reports: 'Generated PDFs',
    set_currency: 'Currency (USD, EUR, IQD, $…)', set_lang: 'Language', set_weekStart: 'Week starts on', set_owner: 'Name on reports',
    saved: 'Saved', d_sun: 'Sunday', d_mon: 'Monday', d_sat: 'Saturday',
    report_title: 'Financial Report', report_generated: 'Generated', report_period: 'Period', report_owner: 'Prepared for',
    report_print: 'Save as PDF / Print', report_pendingRange: 'Pending in period', report_txCount: 'Transactions',
    report_total: 'Total', report_none: 'None in this period.', report_month: 'Month', report_end: 'End of report',
    next7: 'Next 7 days', later: 'Later', noUpcoming: 'Nothing pending. Nice.', inDays: 'in {n}d', daysLate: '{n}d late', today: 'today',
    pipeline: 'Expected from open projects', projectedNet: 'Projected net', pendingIn: 'Waiting to receive', pendingOut: 'Bills to pay',
    completeAsk: 'Project completed. Record the remaining {x} as received income now?',
    backToProjects: 'Projects', deleted: 'Deleted', recorded: 'Recorded', noProjects: 'No projects here yet.',
    earned: 'Earned from projects', openValue: 'Open value', status_done: 'received', clearFilters: 'Clear',
    shortcut: 'Press N anywhere to add an entry',
    side_collapse: 'Collapse sidebar', side_expand: 'Expand sidebar', menu: 'Menu',
    f_reason: 'Reason — why was it spent?', ph_reason: 'e.g. monthly rent, laptop repair, course fee…',
    ph_category_exp: 'e.g. Obligations, Personal expenses', f_party_exp: 'Paid to', f_party_inc: 'Received from',
    hint_expense: 'Every expense needs a source (category) and a reason. New sources are saved for future entries.',
    f_repeat: 'Repeat', rp_none: 'Once', rp_weekly: 'Weekly', rp_monthly: 'Monthly', rp_yearly: 'Yearly', f_times: 'Times',
    hint_repeat: 'Future occurrences are added as upcoming items — perfect for obligations like rent or subscriptions.',
    repeated: '{n} entries created', recurring: 'recurring',
    set_theme: 'Appearance', th_dark: 'Dark', th_light: 'Light', th_system: 'System', theme: 'Theme', language: 'العربية',
    about: 'About', about_txt: 'HunterVault is free and open source. Your data stays on this machine.',
    gh: 'GitHub', tg: 'Telegram channel', reason: 'Reason',
  },
  ar: {
    tagline: 'المال · المكافآت · المشاريع',
    nav_overview: 'نظرة عامة', nav_transactions: 'المعاملات', nav_upcoming: 'القادم', nav_projects: 'المشاريع',
    nav_categories: 'المصادر', nav_reports: 'التقارير والنسخ', nav_settings: 'الإعدادات',
    sub_overview: 'من أين تأتي أموالك، وإلى أين تذهب.',
    sub_transactions: 'كل وارد وصادر، ممن جاء ولماذا.',
    sub_upcoming: 'أموال تنتظر وصولها — ومدفوعات قادمة.',
    sub_projects: 'المهام والعقود والتقارير قيد العمل، مع سجل كامل.',
    sub_categories: 'مصادر الدخل وأصناف الصرف، ونسبة كل منها.',
    sub_reports: 'صدّر أي فترة كملف PDF، واحفظ نسخة احتياطية.',
    sub_settings: 'العملة واللغة وتفاصيل التقارير.',
    newTx: 'قيد جديد', editTx: 'تعديل القيد', newProject: 'مشروع جديد', editProject: 'تعديل المشروع',
    newCategory: 'مصدر جديد', editCategory: 'تعديل المصدر',
    income: 'الوارد', expense: 'الصادر', expenses: 'المصروفات', net: 'الصافي', upcoming: 'القادم', overdue: 'متأخر',
    received: 'مستلم', pending: 'معلّق', pendingUpcoming: 'معلّق / قادم', entries: 'قيود',
    activeProjects: 'مشاريع مفتوحة', margin: 'محفوظ', expectedShort: 'متوقع',
    r_week: 'أسبوع', r_month: 'شهر', r_last3: '3 أشهر', r_year: 'سنة', r_all: 'الكل', r_custom: 'مخصص',
    from: 'من', to: 'إلى', fromW: 'من', toW: 'إلى',
    flow: 'التدفق المالي', bySource: 'الوارد حسب المصدر', byExpense: 'الصرف حسب الصنف', nextUp: 'القادم قريباً',
    recent: 'آخر النشاطات', noData: 'لا يوجد شيء بعد.', seeAll: 'عرض الكل', sources: 'مصادر',
    f_kind: 'النوع', f_status: 'الحالة', f_amount: 'المبلغ', f_date: 'التاريخ', f_title: 'العنوان',
    f_party: 'من / إلى (الجهة)', f_desc: 'وصف قصير', f_category: 'المصدر / الصنف', f_project: 'مرتبط بمشروع',
    f_none: '— لا شيء —', all: 'الكل', search: 'ابحث في العنوان، الجهة، الوصف…', allCats: 'كل المصادر',
    ph_title: 'مثال: ثغرة XSS في target.com', ph_party: 'مثال: HackerOne، اسم العميل', ph_category: 'مثال: كشف ثغرات',
    ph_desc: 'سطر يوضح السياق لتتذكره لاحقاً',
    hint_category: 'اكتب اسم مصدر جديد وسيُنشأ تلقائياً — وكل قيد قادم يمكن أن ينتمي له.',
    save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', confirm: 'تأكيد',
    confirmDelete: 'حذف نهائي؟', confirmDeleteTx: 'حذف هذا القيد؟ ستتحدث المجاميع والتقارير.\n{x}', markReceived: 'تم الاستلام', markPaid: 'تم الدفع',
    t_title: 'عنوان المشروع / المهمة', t_client: 'العميل / المنصة', t_status: 'الحالة', t_priority: 'الأولوية',
    t_expected: 'المبلغ المتوقع', t_start: 'تاريخ البدء', t_due: 'الموعد النهائي', t_done: 'اكتمل', t_details: 'التفاصيل',
    t_subtasks: 'قائمة الخطوات', t_addSubtask: 'أضف خطوة واضغط Enter…', t_log: 'السجل الزمني', t_addNote: 'أضف ملاحظة…',
    t_payments: 'الدفعات', t_recordPayment: 'تسجيل دفعة', t_paid: 'المدفوع', t_remaining: 'المتبقي',
    t_progress: 'التقدم', t_created: 'أُنشئ', noDetails: 'لا توجد تفاصيل بعد. عدّل المشروع لإضافة النطاق والملاحظات والروابط…',
    ph_details: 'النطاق، الهدف، المتطلبات، الروابط، الملاحظات…',
    st_pending: 'بالانتظار', st_active: 'قيد العمل', st_completed: 'مكتمل', st_cancelled: 'ملغى', st_open: 'المفتوحة',
    pr_low: 'منخفضة', pr_normal: 'عادية', pr_high: 'عالية', pr_critical: 'حرجة',
    log_created: 'تم إنشاء المشروع', log_status: 'الحالة: {a} ← {b}', log_sub_done: 'أُنجز: {x}', log_sub_undone: 'أُعيد فتح: {x}',
    log_sub_add: 'أضيفت خطوة: {x}', log_payment: 'سُجلت دفعة: {x}', log_edit: 'تم تعديل التفاصيل',
    c_name: 'الاسم', c_kind: 'يُستخدم لـ', c_color: 'اللون', c_share: 'النسبة', c_total: 'الإجمالي الكلي', c_count: 'القيود',
    c_inRange: 'في الفترة', both: 'كلاهما',
    rep_title: 'تقرير PDF', rep_period: 'الفترة', rep_week: 'أسبوع', rep_month: 'شهر', rep_months: 'عدة أشهر',
    rep_year: 'سنة', rep_custom: 'من تاريخ إلى تاريخ', rep_all: 'كل شيء', rep_day: 'أي يوم من الأسبوع',
    rep_sections: 'يتضمن', sec_summary: 'الملخص', sec_sources: 'المصادر والنسب', sec_monthly: 'تفصيل شهري',
    sec_tx: 'كل المعاملات', sec_upcoming: 'القادم والمعلّق', sec_projects: 'المشاريع (سجل كامل)',
    rep_preview: 'افتح التقرير ← احفظ PDF', rep_pdfFile: 'إنشاء ملف PDF مباشرة', rep_noEngine: 'ثبّت chromium لإنشاء ملفات PDF مباشرة.',
    rep_saved: 'تم حفظ PDF', rep_days: 'يوم', rep_working: 'جارٍ الإنشاء…',
    bk_title: 'النسخ الاحتياطي والبيانات', bk_export: 'تصدير نسخة كاملة (.json)', bk_import: 'استعادة من ملف .json', bk_snapshot: 'لقطة لقاعدة البيانات الآن',
    bk_csv: 'تصدير الفترة كـ CSV', bk_list: 'آخر اللقطات', bk_dataDir: 'مجلد البيانات', bk_open: 'فتح المجلد',
    bk_importConfirm: 'استبدال كل البيانات الحالية بهذه النسخة؟ ستُؤخذ لقطة أمان أولاً.', bk_done: 'تم',
    bk_auto: 'تُؤخذ لقطة تلقائية لقاعدة البيانات يومياً (يُحتفظ بآخر 30).', bk_reports: 'ملفات PDF المُنشأة',
    set_currency: 'العملة (USD، IQD، $…)', set_lang: 'اللغة', set_weekStart: 'بداية الأسبوع', set_owner: 'الاسم في التقارير',
    saved: 'تم الحفظ', d_sun: 'الأحد', d_mon: 'الاثنين', d_sat: 'السبت',
    report_title: 'التقرير المالي', report_generated: 'أُنشئ في', report_period: 'الفترة', report_owner: 'أُعد لـ',
    report_print: 'حفظ كـ PDF / طباعة', report_pendingRange: 'معلّق في الفترة', report_txCount: 'المعاملات',
    report_total: 'المجموع', report_none: 'لا يوجد في هذه الفترة.', report_month: 'الشهر', report_end: 'نهاية التقرير',
    next7: 'الأيام السبعة القادمة', later: 'لاحقاً', noUpcoming: 'لا يوجد شيء معلّق.', inDays: 'بعد {n} يوم', daysLate: 'متأخر {n} يوم', today: 'اليوم',
    pipeline: 'المتوقع من المشاريع المفتوحة', projectedNet: 'الصافي المتوقع', pendingIn: 'بانتظار الاستلام', pendingOut: 'مدفوعات قادمة',
    completeAsk: 'اكتمل المشروع. هل تسجل المتبقي {x} كوارد مستلم الآن؟',
    backToProjects: 'المشاريع', deleted: 'تم الحذف', recorded: 'تم التسجيل', noProjects: 'لا توجد مشاريع هنا بعد.',
    earned: 'المكتسب من المشاريع', openValue: 'قيمة المفتوح', status_done: 'مستلم', clearFilters: 'مسح',
    shortcut: 'اضغط N في أي مكان لإضافة قيد',
    side_collapse: 'طي القائمة', side_expand: 'توسيع القائمة', menu: 'القائمة',
    f_reason: 'السبب — لماذا صُرف المبلغ؟', ph_reason: 'مثال: إيجار الشهر، تصليح لابتوب، رسوم كورس…',
    ph_category_exp: 'مثال: التزامات، مصاريف شخصية', f_party_exp: 'دُفع إلى', f_party_inc: 'استُلم من',
    hint_expense: 'كل صرف يحتاج مصدراً (صنفاً) وسبباً. المصادر الجديدة تُحفظ للاستخدام لاحقاً.',
    f_repeat: 'التكرار', rp_none: 'مرة واحدة', rp_weekly: 'أسبوعياً', rp_monthly: 'شهرياً', rp_yearly: 'سنوياً', f_times: 'عدد المرات',
    hint_repeat: 'التكرارات القادمة تُضاف كمبالغ قادمة — مناسب للالتزامات مثل الإيجار والاشتراكات.',
    repeated: 'تم إنشاء {n} قيود', recurring: 'متكرر',
    set_theme: 'المظهر', th_dark: 'داكن', th_light: 'فاتح', th_system: 'حسب النظام', theme: 'المظهر', language: 'English',
    about: 'حول', about_txt: 'HunterVault مجاني ومفتوح المصدر. بياناتك تبقى على هذا الجهاز فقط.',
    gh: 'GitHub', tg: 'قناة تيليجرام', reason: 'السبب',
  },
};

/* Built-in source names, shown in the active language. User-created names are shown as typed. */
HV.CAT_AR = {
  'Bug Bounty': 'مكافآت الثغرات', 'Programming': 'البرمجة', 'Pentest / Consulting': 'اختبار اختراق / استشارات', 'Salary': 'الراتب',
  'Obligations': 'التزامات', 'Personal expenses': 'مصاريف شخصية', 'Tools & Subscriptions': 'أدوات واشتراكات',
  'Hardware': 'أجهزة ومعدات', 'Bills & Rent': 'فواتير وإيجار', 'Living': 'معيشة', 'Other': 'أخرى',
};
HV.cname = (c) => (!c ? '—' : HV.lang === 'ar' ? HV.CAT_AR[c.name] || c.name : c.name);
HV.sameCat = (c, name) => { const n = name.trim().toLowerCase(); return c.name.toLowerCase() === n || (HV.CAT_AR[c.name] || '').toLowerCase() === n; };

/* ---- theme ---- */
HV.theme = 'dark';
HV.applyTheme = (pref) => {
  pref = pref || 'dark';
  try { localStorage.setItem('hv.theme', pref); } catch (e) { /* ignore */ }
  const dark = pref === 'system' ? !window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches : pref !== 'light';
  HV.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = HV.theme;
};
/* Category colors are picked for a dark UI; on light backgrounds invert their lightness so they stay visible. */
HV.cc = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m || HV.theme !== 'light') return hex || '#777';
  let [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, s = d ? (l > 0.5 ? d / (2 - max - min) : d / (max + min)) : 0;
  if (d) h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 : max === g ? ((b - r) / d + 2) / 6 : ((r - g) / d + 4) / 6;
  const L = 0.2 + (1 - l) * 0.55, S = Math.min(1, s * 0.6);
  const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q;
  const hue = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return '#' + [hue(h + 1 / 3), hue(h), hue(h - 1 / 3)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
};
try { HV.applyTheme(localStorage.getItem('hv.theme') || 'dark'); } catch (e) { /* ignore */ }
/* sidebar: restore collapsed state before first paint */
try { if (localStorage.getItem('hv.side') === 'collapsed') document.documentElement.classList.add('side-collapsed'); } catch (e) { /* ignore */ }

HV.LINKS = { github: 'https://github.com/asilenthunter/HunterVault', telegram: 'https://t.me/xeecb' };
HV.lang = 'en';
HV.t = (k, vars) => {
  let s = (HV.I18N[HV.lang] || {})[k] ?? HV.I18N.en[k] ?? k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b);
  return s;
};
HV.setLang = (l) => {
  HV.lang = l === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = HV.lang;
  document.documentElement.dir = HV.lang === 'ar' ? 'rtl' : 'ltr';
};
HV.locale = () => (HV.lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB');

HV.api = async (method, path, body) => {
  const r = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Vault': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || r.statusText);
  return data;
};

HV.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---- dates (ISO yyyy-mm-dd, local time) ---- */
HV.pad = (n) => String(n).padStart(2, '0');
HV.iso = (d) => `${d.getFullYear()}-${HV.pad(d.getMonth() + 1)}-${HV.pad(d.getDate())}`;
HV.parse = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
HV.today = () => HV.iso(new Date());
HV.addDays = (s, n) => { const d = HV.parse(s); d.setDate(d.getDate() + n); return HV.iso(d); };
HV.monthStart = (s) => s.slice(0, 7) + '-01';
HV.monthEnd = (s) => { const d = HV.parse(s); return HV.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
HV.addMonths = (s, n) => { const d = HV.parse(HV.monthStart(s)); d.setMonth(d.getMonth() + n); return HV.iso(d); };
HV.addMonthsKeepDay = (s, n) => { const day = +s.slice(8, 10); const first = HV.addMonths(s, n); const last = +HV.monthEnd(first).slice(8, 10); return first.slice(0, 8) + HV.pad(Math.min(day, last)); };
HV.daysBetween =(a, b) => Math.round((HV.parse(b) - HV.parse(a)) / 86400000);
HV.fmtDate = (s, o) => (s ? new Intl.DateTimeFormat(HV.locale(), o || { day: 'numeric', month: 'short', year: 'numeric' }).format(HV.parse(s)) : '');
HV.fmtDT = (s) => (s ? new Intl.DateTimeFormat(HV.locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(s)) : '');
HV.nowISO = () => new Date().toISOString();

HV.range = (preset, anchor, weekStart = 1, custom = {}) => {
  anchor = anchor || HV.today();
  switch (preset) {
    case 'week': { const off = (HV.parse(anchor).getDay() - weekStart + 7) % 7; const from = HV.addDays(anchor, -off); return { from, to: HV.addDays(from, 6) }; }
    case 'month': return { from: HV.monthStart(anchor), to: HV.monthEnd(anchor) };
    case 'last3': return { from: HV.addMonths(anchor, -2), to: HV.monthEnd(anchor) };
    case 'year': return { from: anchor.slice(0, 4) + '-01-01', to: anchor.slice(0, 4) + '-12-31' };
    case 'custom': {
      let from = custom.from || HV.monthStart(anchor), to = custom.to || HV.monthEnd(anchor);
      if (from > to) [from, to] = [to, from];
      return { from, to };
    }
    default: return { from: '0000-01-01', to: '9999-12-31', all: true };
  }
};
HV.shiftAnchor = (preset, anchor, dir) =>
  ({ week: () => HV.addDays(anchor, 7 * dir), month: () => HV.addMonths(anchor, dir), last3: () => HV.addMonths(anchor, 3 * dir), year: () => HV.addMonths(anchor, 12 * dir) }[preset] || (() => anchor))();

HV.rangeLabel = (r, preset) => {
  if (r.all) return HV.t('r_all');
  if (preset === 'month') return HV.fmtDate(r.from, { month: 'long', year: 'numeric' });
  if (preset === 'year') return r.from.slice(0, 4);
  if (preset === 'last3') return `${HV.fmtDate(r.from, { month: 'short' })} – ${HV.fmtDate(r.to, { month: 'short', year: 'numeric' })}`;
  return `${HV.fmtDate(r.from)} – ${HV.fmtDate(r.to)}`;
};

/* ---- money ---- */
HV.SYM = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', TRY: '₺' };
HV.money = (n, cur = 'USD') => {
  n = +n || 0;
  const v = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sym = HV.SYM[String(cur).toUpperCase()] || (cur.length <= 2 ? cur : null);
  const out = (n < 0 ? '−' : '') + (sym ? sym + v : v + ' ' + cur);
  return HV.lang === 'ar' ? '\u2066' + out + '\u2069' : out; // isolate so the sign stays left of the number in Arabic text
};
HV.compact = (n) => { n = +n || 0; const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : a >= 1e3 ? (n / 1e3).toFixed(a >= 1e4 ? 0 : 1) + 'k' : String(Math.round(n)); };
HV.sum = (arr) => arr.reduce((a, x) => a + (+x.amount || 0), 0);

/* ---- analytics ---- */
HV.paidOf = (data, p) => HV.sum(data.transactions.filter((x) => x.project_id === p.id && x.kind === 'income' && x.status === 'done'));
HV.progress = (p) => { const s = p.subtasks || []; const done = s.filter((x) => x.done).length; return { done, total: s.length, pct: s.length ? (done / s.length) * 100 : p.status === 'completed' ? 100 : 0 }; };

HV.compute = (data, r) => {
  const cats = new Map(data.categories.map((c) => [c.id, c]));
  const txs = data.transactions;
  let { from, to } = r;
  if (r.all) {
    const ds = txs.map((x) => x.date).sort();
    from = ds[0] || HV.monthStart(HV.today());
    to = ds.length && ds[ds.length - 1] > HV.today() ? ds[ds.length - 1] : HV.today();
  }
  const inR = txs.filter((x) => x.date >= from && x.date <= to);
  const done = inR.filter((x) => x.status === 'done');
  const inc = done.filter((x) => x.kind === 'income'), exp = done.filter((x) => x.kind === 'expense');
  const income = HV.sum(inc), expense = HV.sum(exp);
  const group = (arr, total) => {
    const m = new Map();
    for (const x of arr) {
      const k = x.category_id || 0;
      const g = m.get(k) || { cat: cats.get(k) || null, total: 0, count: 0 };
      g.total += +x.amount || 0; g.count++; m.set(k, g);
    }
    return [...m.values()].map((g) => ({ ...g, pct: total ? (g.total / total) * 100 : 0 })).sort((a, b) => b.total - a.total);
  };
  // time buckets
  const span = HV.daysBetween(from, to) + 1;
  const unit = span <= 35 ? 'day' : span <= 210 ? 'week' : span <= 1100 ? 'month' : 'year';
  const keyOf = (d) => unit === 'day' ? d : unit === 'week' ? HV.addDays(from, Math.floor(HV.daysBetween(from, d) / 7) * 7) : unit === 'month' ? d.slice(0, 7) : d.slice(0, 4);
  const buckets = [], idx = new Map();
  for (let d = from; d <= to;) {
    const k = keyOf(d);
    if (!idx.has(k)) { idx.set(k, buckets.length); buckets.push({ key: k, inc: 0, exp: 0 }); }
    d = unit === 'day' ? HV.addDays(d, 1) : unit === 'week' ? HV.addDays(d, 7) : unit === 'month' ? HV.addMonths(d, 1) : (+d.slice(0, 4) + 1) + '-01-01';
  }
  for (const x of done) { const b = buckets[idx.get(keyOf(x.date))]; if (b) b[x.kind === 'income' ? 'inc' : 'exp'] += +x.amount || 0; }
  const months = new Map();
  for (const x of done) { const k = x.date.slice(0, 7); const m = months.get(k) || { key: k, inc: 0, exp: 0, n: 0 }; m[x.kind === 'income' ? 'inc' : 'exp'] += +x.amount || 0; m.n++; months.set(k, m); }
  const pend = inR.filter((x) => x.status === 'pending');
  return {
    from, to, span, unit, inR, buckets,
    months: [...months.values()].sort((a, b) => a.key.localeCompare(b.key)),
    income, expense, net: income - expense, incCount: inc.length, expCount: exp.length,
    bySource: group(inc, income), byExpense: group(exp, expense),
    pendIn: HV.sum(pend.filter((x) => x.kind === 'income')), pendOut: HV.sum(pend.filter((x) => x.kind === 'expense')),
  };
};
HV.bucketLabel = (b, unit) =>
  unit === 'day' ? String(+b.key.slice(8)) : unit === 'week' ? HV.fmtDate(b.key, { day: 'numeric', month: 'short' }) : unit === 'month' ? HV.fmtDate(b.key + '-01', { month: 'short' }) + (b.key.endsWith('-01') ? ' ' + b.key.slice(2, 4) : '') : b.key;
