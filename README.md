<div align="center">

<img src="huntervault/static/icon.svg" width="84" alt="HunterVault">

# HunterVault

**Local-first money, bounty & project tracker for Linux (built on Kali).**
Income · expenses · upcoming payments · sources & percentages · projects with full history · PDF reports for any period.

`Python stdlib only` · `SQLite` · `offline` · `127.0.0.1 only` · `English / العربية` · `dark / light`

[GitHub @asilenthunter](https://github.com/asilenthunter) · [Telegram t.me/xeecb](https://t.me/xeecb)

</div>

---

## Why

Bug hunters and freelancers get paid from many places — bounty platforms, clients, contracts, salaries — at unpredictable times.
HunterVault answers, for any week, month, set of months, or year:

- How much came in, from **which source**, and what **percentage** each source contributes
- How much went out, and on what
- What is still **pending / upcoming**, and what is **overdue**
- Which **projects / tasks** are waiting, in progress or done — with every step and payment logged by date
- And it exports all of that to a clean **PDF** for any date range you choose

Your financial data never leaves your machine.

## Features

| | |
|---|---|
| **Entries** | Income & expenses with amount, date, title, *from / to* (who), a short description, source, and optional linked project |
| **Expenses** | Every expense **must** have a source (e.g. `Obligations`, `Personal expenses`, `Tools & Subscriptions`) and a **reason**. Sources are saved and reused |
| **Recurring** | Repeat an entry weekly / monthly / yearly: future occurrences appear as upcoming. Good for rent, installments, subscriptions |
| **Sources** | Type a new source name (e.g. `Bug Bounty`, `Programming`) and it becomes a category: every later entry can belong to it. Shares are computed per period |
| **Upcoming** | Pending income and bills, grouped into overdue / next 7 days / later. One click marks them received |
| **Projects** | Status (waiting · in progress · completed · cancelled), priority, expected amount, dates, long details, checklist, payments, and an automatic timeline |
| **Dashboard** | KPIs, cash-flow chart (daily / weekly / monthly buckets), income-by-source and spending donuts |
| **Periods** | Week · month · 3 months · year · all time · custom, with ‹ › to step back and forward |
| **PDF reports** | Week, month, range of months, year, custom dates or everything. Summary, sources & %, monthly breakdown, all transactions, upcoming items, full project records |
| **Backups** | Automatic daily DB snapshot (30 kept), manual snapshots, full JSON export / restore, CSV export |
| **UI** | Monochrome, editorial, keyboard-friendly (`N` = new entry, `P` = new project) |
| **Themes** | Dark, light, or follow the system. One-click toggle in the sidebar |
| **Languages** | Full English and Arabic (RTL), including built-in source names, PDF reports and dates. One-click toggle |

## Install

```bash
git clone https://github.com/asilenthunter/HunterVault.git
cd HunterVault
./install.sh
```

Then open **HunterVault** from the applications menu, or run:

```bash
huntervault
```

You can also run it without installing:

```bash
./run.sh
```

**Requirements:** Python 3.9 or newer, which Kali / Debian / Ubuntu already ship, and `curl` or `wget` for the one-time font download.

**Fonts:** `install.sh` downloads [Inter](https://rsms.me/inter/) and [IBM Plex Sans Arabic](https://github.com/IBM/plex) (SIL Open Font License, about 1.6 MB) from the official Google Fonts repository. Links are pinned to one version and every file is checked against its SHA-256 before use. If you are offline, the app still works with system fonts: run `./fonts.sh` later to add them.
**Recommended:** `sudo apt install chromium`. With Chromium, HunterVault opens in its own window (no browser bar) and can write PDF files directly. Without Chromium it opens in your default browser, and you save PDFs with the report page's **Save as PDF** button.

## Usage

```
huntervault [--port 8765] [--no-browser] [--browser auto|app|default] [--backup] [--verbose]
```

| Option | Effect |
|---|---|
| `--no-browser` | Run the server only, then open `http://127.0.0.1:8765` yourself |
| `--browser default` | Use your default browser instead of a Chromium app window |
| `--backup` | Take a database snapshot and exit. Good for cron: `0 3 * * * huntervault --backup` |
| `HUNTERVAULT_HOME=/path` | Store data somewhere else, e.g. on an encrypted volume |

## Data & privacy

```
~/.local/share/huntervault/
├── vault.db          # SQLite database (chmod 600)
├── backups/          # daily auto + manual snapshots
└── reports/          # generated PDFs
```

- The server listens on **127.0.0.1 only**. It checks the `Host` header (to block DNS rebinding) and requires a custom header on API calls (to block cross-site requests).
- Nothing is sent anywhere: no telemetry, no CDN, no external fonts.
- For an extra layer, put `HUNTERVAULT_HOME` on an encrypted folder (LUKS, gocryptfs, VeraCrypt).

## Uninstall

```bash
./uninstall.sh          # keeps your data
./uninstall.sh --purge  # also deletes data (asks first)
```

## Project layout

```
huntervault/
├── server.py           # HTTP server + JSON API + SQLite + backups + PDF (stdlib only)
fonts.sh                # downloads + verifies fonts (run by install.sh / run.sh)
└── static/
    ├── index.html      # app shell
    ├── app.css         # UI theme (dark + light)
    ├── fonts.css       # @font-face for the downloaded fonts
    ├── fonts/          # filled by fonts.sh (not in git)
    ├── core.js         # i18n, dates, money, analytics (shared)
    ├── app.js          # views, forms, events
    ├── report.html/css/js  # printable A4 report
    └── icon.svg
```

---

<div dir="rtl">

## بالعربي

**HunterVault** أداة محلية لإدارة أموالك كبج هنتر أو مستقل: الوارد والصادر والقادم، مصادر الدخل ونسبة كل مصدر، والمشاريع والمهام بسجل كامل مؤرخ.

- **القيود:** المبلغ، التاريخ، العنوان، من/إلى (الجهة)، وصف قصير، المصدر، ومشروع مرتبط
- **الصرف:** كل مصروف يجب أن يحدد مصدره (مثل التزامات، مصاريف شخصية، أدوات واشتراكات) وسبب الصرف، والمصادر تُحفظ للاستخدام لاحقاً
- **التكرار:** كرر أي قيد أسبوعياً أو شهرياً أو سنوياً، فتظهر التكرارات القادمة في «القادم». مناسب للإيجار والأقساط والاشتراكات
- **المظهر واللغة:** وضع داكن وفاتح (أو حسب النظام)، وعربي وإنكليزي بالكامل، مع زر تبديل سريع لكل منهما
- **المصادر:** اكتب اسم مصدر جديد مثل «كشف ثغرات» أو «برمجة» فيُنشأ صنف تلقائياً، وكل مدخول بعده ينتمي له، مع نسبة كل مصدر في الفترة
- **القادم:** المبالغ المعلّقة مقسمة إلى متأخر / الأيام السبعة القادمة / لاحقاً، مع زر «تم الاستلام»
- **المشاريع:** الحالة والأولوية والمبلغ المتوقع والتواريخ والتفاصيل الطويلة وقائمة الخطوات والدفعات وسجل زمني تلقائي
- **تقارير PDF:** لأسبوع، أو شهر، أو عدة أشهر، أو سنة، أو من تاريخ إلى تاريخ، أو كل شيء
- **النسخ الاحتياطي:** لقطة يومية تلقائية، وتصدير واستعادة JSON، وتصدير CSV
- **الخصوصية:** كل البيانات على جهازك فقط، والخادم يستمع على `127.0.0.1` فقط

**التثبيت:**

</div>

```bash
git clone https://github.com/asilenthunter/HunterVault.git && cd HunterVault && ./install.sh
```

<div dir="rtl">

التنصيب يحمّل الخطوط (Inter و IBM Plex Sans Arabic) تلقائياً من مستودع Google Fonts الرسمي، ويتحقق من بصمة كل ملف قبل استخدامه.

بعدها افتح **HunterVault** من قائمة التطبيقات. للتبديل بين العربية والإنكليزية أو بين الداكن والفاتح استخدم الزرين أسفل القائمة الجانبية.

المطور: [@asilenthunter](https://github.com/asilenthunter) · قناة تيليجرام: [t.me/xeecb](https://t.me/xeecb)

</div>

## Author

Made by **[@asilenthunter](https://github.com/asilenthunter)** · Telegram: **[t.me/xeecb](https://t.me/xeecb)**

## License

MIT. Fonts (downloaded at install): Inter and IBM Plex Sans Arabic, SIL Open Font License 1.1.
