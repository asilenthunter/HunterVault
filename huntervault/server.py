#!/usr/bin/env python3
"""HunterVault — local-first money, bounty & project tracker.

Zero third-party dependencies: Python 3.8+ standard library only.
Data lives in ~/.local/share/huntervault (override with HUNTERVAULT_HOME).
The server binds to 127.0.0.1 only.
"""
import argparse
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import urllib.request
import webbrowser
from contextlib import closing, contextmanager
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode, urlparse

VERSION = "1.0.0"
APP_DIR = Path(__file__).resolve().parent
STATIC = APP_DIR / "static"
DATA_DIR = Path(os.environ.get("HUNTERVAULT_HOME") or Path.home() / ".local" / "share" / "huntervault")
DB_PATH = DATA_DIR / "vault.db"
BACKUP_DIR = DATA_DIR / "backups"
REPORT_DIR = DATA_DIR / "reports"
KEEP_AUTO_BACKUPS = 30
WRITE_LOCK = threading.Lock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS categories(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'income',
  color TEXT DEFAULT '#d4d4d4', created_at TEXT);
CREATE TABLE IF NOT EXISTS transactions(
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'done',
  amount REAL NOT NULL DEFAULT 0, date TEXT NOT NULL, title TEXT DEFAULT '', party TEXT DEFAULT '',
  description TEXT DEFAULT '', category_id INTEGER, project_id INTEGER, created_at TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS projects(
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, client TEXT DEFAULT '', category_id INTEGER,
  status TEXT DEFAULT 'pending', priority TEXT DEFAULT 'normal', expected REAL DEFAULT 0,
  start_date TEXT DEFAULT '', due_date TEXT DEFAULT '', done_date TEXT DEFAULT '', details TEXT DEFAULT '',
  subtasks TEXT DEFAULT '[]', log TEXT DEFAULT '[]', created_at TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE INDEX IF NOT EXISTS ix_tx_date ON transactions(date);
"""

FIELDS = {
    "transactions": ["kind", "status", "amount", "date", "title", "party", "description", "category_id", "project_id"],
    "categories": ["name", "kind", "color"],
    "projects": ["title", "client", "category_id", "status", "priority", "expected", "start_date",
                 "due_date", "done_date", "details", "subtasks", "log"],
}
REQUIRED = {"transactions": ["kind", "amount", "date"], "categories": ["name"], "projects": ["title"]}
ENUMS = {
    ("transactions", "kind"): {"income", "expense"},
    ("transactions", "status"): {"done", "pending"},
    ("categories", "kind"): {"income", "expense", "both"},
    ("projects", "status"): {"pending", "active", "completed", "cancelled"},
    ("projects", "priority"): {"low", "normal", "high", "critical"},
}
JSON_COLS = {"subtasks", "log"}
NUM_COLS = {"amount", "expected"}
ID_COLS = {"category_id", "project_id"}
DATE_COLS = {"date", "start_date", "due_date", "done_date"}
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

DEFAULT_SETTINGS = {"currency": "USD", "lang": "en", "theme": "dark", "week_start": "1", "owner": ""}
# Names are stored in English and shown translated in the UI (see HV.CAT_AR in static/core.js).
DEFAULT_CATEGORIES = [
    ("Bug Bounty", "income", "#f5f5f5"),
    ("Programming", "income", "#b5b5b5"),
    ("Pentest / Consulting", "income", "#8a8a8a"),
    ("Salary", "income", "#d8cfc0"),
    ("Obligations", "expense", "#c4b9cc"),
    ("Personal expenses", "expense", "#a7b2ba"),
    ("Tools & Subscriptions", "expense", "#9fb5a3"),
    ("Hardware", "expense", "#707070"),
    ("Bills & Rent", "expense", "#cbb3a0"),
]


def now():
    return datetime.now().isoformat(timespec="seconds")


@contextmanager
def db():
    con = sqlite3.connect(DB_PATH, timeout=15)
    con.row_factory = sqlite3.Row
    try:
        yield con
        con.commit()
    finally:
        con.close()


def init_db():
    for d in (DATA_DIR, BACKUP_DIR, REPORT_DIR):
        d.mkdir(parents=True, exist_ok=True)
    try:
        os.chmod(DATA_DIR, 0o700)
    except OSError:
        pass
    fresh = not DB_PATH.exists()
    with db() as con:
        con.executescript(SCHEMA)
        if fresh:
            con.executemany("INSERT INTO categories(name,kind,color,created_at) VALUES(?,?,?,?)",
                            [(n, k, c, now()) for n, k, c in DEFAULT_CATEGORIES])
        con.executemany("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)", DEFAULT_SETTINGS.items())
    try:
        os.chmod(DB_PATH, 0o600)
    except OSError:
        pass


def row_dict(row):
    d = dict(row)
    for c in JSON_COLS & d.keys():
        try:
            d[c] = json.loads(d[c] or "[]")
        except ValueError:
            d[c] = []
    return d


def clean(table, payload, partial):
    if not isinstance(payload, dict):
        raise ValueError("payload must be an object")
    out = {}
    for f in FIELDS[table]:
        if f not in payload:
            continue
        v = payload[f]
        if f in NUM_COLS:
            try:
                v = round(float(v or 0), 2)
            except (TypeError, ValueError):
                raise ValueError(f"{f} must be a number")
            if v < 0:
                raise ValueError(f"{f} cannot be negative")
        elif f in ID_COLS:
            v = int(v) if v not in (None, "", 0, "0") else None
        elif f in JSON_COLS:
            if not isinstance(v, list):
                raise ValueError(f"{f} must be a list")
            v = json.dumps(v, ensure_ascii=False)
        else:
            v = "" if v is None else str(v)[:200000]
            if f in DATE_COLS and v and not DATE_RE.match(v):
                raise ValueError(f"{f} must be YYYY-MM-DD")
            allowed = ENUMS.get((table, f))
            if allowed and v not in allowed:
                raise ValueError(f"invalid {f}: {v}")
        out[f] = v
    if not partial:
        for f in REQUIRED[table]:
            if out.get(f) in (None, ""):
                raise ValueError(f"{f} is required")
    return out


def fetch_all():
    with db() as con:
        return {
            "categories": [row_dict(r) for r in con.execute("SELECT * FROM categories ORDER BY kind, name")],
            "transactions": [row_dict(r) for r in con.execute("SELECT * FROM transactions ORDER BY date DESC, id DESC")],
            "projects": [row_dict(r) for r in con.execute("SELECT * FROM projects ORDER BY id DESC")],
            "settings": {r["key"]: r["value"] for r in con.execute("SELECT key,value FROM settings")},
        }


def insert(table, payload):
    data = clean(table, payload, partial=False)
    data["created_at"] = now()
    if table != "categories":
        data["updated_at"] = data["created_at"]
    cols = ",".join(data)
    with WRITE_LOCK, db() as con:
        cur = con.execute(f"INSERT INTO {table}({cols}) VALUES({','.join('?' * len(data))})", list(data.values()))
        return row_dict(con.execute(f"SELECT * FROM {table} WHERE id=?", (cur.lastrowid,)).fetchone())


def update(table, rid, payload):
    data = clean(table, payload, partial=True)
    if table != "categories":
        data["updated_at"] = now()
    if not data:
        raise ValueError("nothing to update")
    sets = ",".join(f"{k}=?" for k in data)
    with WRITE_LOCK, db() as con:
        cur = con.execute(f"UPDATE {table} SET {sets} WHERE id=?", [*data.values(), rid])
        if not cur.rowcount:
            raise LookupError("not found")
        return row_dict(con.execute(f"SELECT * FROM {table} WHERE id=?", (rid,)).fetchone())


def delete(table, rid):
    with WRITE_LOCK, db() as con:
        if table == "categories":
            con.execute("UPDATE transactions SET category_id=NULL WHERE category_id=?", (rid,))
            con.execute("UPDATE projects SET category_id=NULL WHERE category_id=?", (rid,))
        if table == "projects":
            con.execute("UPDATE transactions SET project_id=NULL WHERE project_id=?", (rid,))
        con.execute(f"DELETE FROM {table} WHERE id=?", (rid,))
    return {"ok": True}


def save_settings(payload):
    if not isinstance(payload, dict):
        raise ValueError("payload must be an object")
    with WRITE_LOCK, db() as con:
        for k, v in payload.items():
            if isinstance(k, str) and len(k) < 64:
                con.execute("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                            (k, str(v)[:500]))
    return fetch_all()["settings"]


# ---------- backups ----------

def snapshot(tag="manual"):
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    dst = BACKUP_DIR / f"vault-{datetime.now():%Y%m%d-%H%M%S}-{tag}.db"
    with closing(sqlite3.connect(DB_PATH)) as src, closing(sqlite3.connect(dst)) as out:
        src.backup(out)
    try:
        os.chmod(dst, 0o600)
    except OSError:
        pass
    return dst


def auto_backup():
    today = f"vault-{datetime.now():%Y%m%d}"
    autos = sorted(BACKUP_DIR.glob("vault-*-auto.db"))
    if not any(p.name.startswith(today) for p in autos):
        snapshot("auto")
        autos = sorted(BACKUP_DIR.glob("vault-*-auto.db"))
    for p in autos[:-KEEP_AUTO_BACKUPS]:
        p.unlink(missing_ok=True)


def list_backups():
    files = sorted(BACKUP_DIR.glob("vault-*.db"), reverse=True)[:50]
    reports = sorted(REPORT_DIR.glob("*.pdf"), reverse=True)[:20]
    fmt = lambda p: {"name": p.name, "path": str(p), "size": p.stat().st_size,
                     "at": datetime.fromtimestamp(p.stat().st_mtime).isoformat(timespec="seconds")}
    return {"backups": [fmt(p) for p in files], "reports": [fmt(p) for p in reports]}


def export_all():
    d = fetch_all()
    d.update({"app": "huntervault", "version": VERSION, "exported_at": now()})
    return d


def import_all(payload):
    if not isinstance(payload, dict) or payload.get("app") != "huntervault":
        raise ValueError("not a HunterVault backup file")
    rows = {}
    for t in FIELDS:
        items = payload.get(t, [])
        if not isinstance(items, list):
            raise ValueError(f"{t} must be a list")
        rows[t] = []
        for it in items:
            c = clean(t, it, partial=False)
            c["id"] = int(it["id"])
            c["created_at"] = str(it.get("created_at") or now())
            if t != "categories":
                c["updated_at"] = str(it.get("updated_at") or now())
            rows[t].append(c)
    pre = snapshot("pre-import")
    with WRITE_LOCK, db() as con:
        for t, items in rows.items():
            con.execute(f"DELETE FROM {t}")
            for c in items:
                con.execute(f"INSERT INTO {t}({','.join(c)}) VALUES({','.join('?' * len(c))})", list(c.values()))
        for k, v in (payload.get("settings") or {}).items():
            con.execute("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)", (str(k), str(v)))
    return {"ok": True, "safety_backup": str(pre), "counts": {t: len(v) for t, v in rows.items()}}


# ---------- PDF (headless Chromium, optional) ----------

def find_chromium():
    for b in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "brave-browser", "microsoft-edge"):
        p = shutil.which(b)
        if p:
            return p
    return None


def is_root():
    return hasattr(os, "geteuid") and os.geteuid() == 0


def make_pdf(port, params):
    chrome = find_chromium()
    if not chrome:
        raise RuntimeError("no Chromium-based browser found; use the in-app 'Save as PDF' instead")
    p = {k: str(params.get(k, "")) for k in ("from", "to", "s", "lang")}
    for k in ("from", "to"):
        if p[k] != "all" and not DATE_RE.match(p[k]):
            raise ValueError("invalid date range")
    name = f"HunterVault-report_{p['from']}_{p['to']}_{datetime.now():%Y%m%d-%H%M%S}.pdf"
    out = REPORT_DIR / name
    url = f"http://127.0.0.1:{port}/report.html?" + urlencode({**p, "pdf": "1"})
    with tempfile.TemporaryDirectory(prefix="hv-chrome-") as prof:
        cmd = [chrome, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
               f"--user-data-dir={prof}", "--no-pdf-header-footer", "--virtual-time-budget=10000",
               f"--print-to-pdf={out}", url]
        if is_root():
            cmd.insert(1, "--no-sandbox")
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    if not out.exists() or out.stat().st_size == 0:
        raise RuntimeError("PDF generation failed")
    return {"path": str(out), "name": name}


def open_path(target):
    path = {"reports": REPORT_DIR, "backups": BACKUP_DIR, "data": DATA_DIR}.get(target)
    if not path:
        raise ValueError("unknown target")
    opener = shutil.which("xdg-open") or shutil.which("open")
    if not opener:
        raise RuntimeError(f"open manually: {path}")
    subprocess.Popen([opener, str(path)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    return {"ok": True, "path": str(path)}


# ---------- HTTP ----------

MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json"}


class Handler(BaseHTTPRequestHandler):
    server_version = "HunterVault/" + VERSION

    def log_message(self, fmt, *args):
        if getattr(self.server, "verbose", False):
            super().log_message(fmt, *args)

    # Protects against DNS rebinding (Host check) and cross-site requests (custom header forces CORS preflight).
    def _guard(self, api):
        port = self.server.server_address[1]
        if self.headers.get("Host") not in (f"127.0.0.1:{port}", f"localhost:{port}"):
            self.send_error(403, "bad host")
            return False
        if api and self.headers.get("X-Vault") != "1":
            self.send_error(403, "missing X-Vault header")
            return False
        return True

    def _send(self, code, body, ctype="application/json; charset=utf-8", extra=None):
        if not isinstance(body, (bytes, bytearray)):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        if not (extra and "Cache-Control" in extra):
            self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 64 * 1024 * 1024:
            raise ValueError("payload too large")
        return json.loads(self.rfile.read(n) or b"null") if n else None

    def do_GET(self):
        self._dispatch("GET")

    def do_POST(self):
        self._dispatch("POST")

    def do_PUT(self):
        self._dispatch("PUT")

    def do_DELETE(self):
        self._dispatch("DELETE")

    def _dispatch(self, method):
        path = urlparse(self.path).path
        api = path.startswith("/api/")
        if not self._guard(api):
            return
        if not api:
            return self._static(path) if method == "GET" else self.send_error(405)
        try:
            self._send(200, self._api(method, path.split("/")[2:]))
        except LookupError as e:
            self._send(404, {"error": str(e)})
        except (ValueError, json.JSONDecodeError) as e:
            self._send(400, {"error": str(e)})
        except Exception as e:  # noqa: BLE001
            self._send(500, {"error": str(e)})

    def _api(self, m, parts):
        head = parts[0] if parts else ""
        rid = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None
        if m == "GET" and head == "ping":
            return {"app": "huntervault", "version": VERSION}
        if m == "GET" and head == "all":
            d = fetch_all()
            d["meta"] = {"version": VERSION, "data_dir": str(DATA_DIR), "backup_dir": str(BACKUP_DIR),
                         "report_dir": str(REPORT_DIR), "pdf_engine": bool(find_chromium())}
            return d
        if head in FIELDS:
            if m == "POST" and rid is None:
                return insert(head, self._body())
            if m == "PUT" and rid:
                return update(head, rid, self._body())
            if m == "DELETE" and rid:
                return delete(head, rid)
        if head == "settings" and m == "PUT":
            return save_settings(self._body())
        if head == "export" and m == "GET":
            return export_all()
        if head == "import" and m == "POST":
            return import_all(self._body())
        if head == "backup" and m == "POST":
            return {"path": str(snapshot("manual"))}
        if head == "backups" and m == "GET":
            return list_backups()
        if head == "pdf" and m == "POST":
            return make_pdf(self.server.server_address[1], self._body() or {})
        if head == "open" and m == "POST":
            return open_path((self._body() or {}).get("target"))
        raise LookupError("unknown endpoint")

    def _static(self, path):
        if path in ("", "/"):
            path = "/index.html"
        target = (STATIC / path.lstrip("/").removeprefix("static/")).resolve()
        if STATIC.resolve() not in target.parents or not target.is_file():
            return self.send_error(404)
        extra = {"Cache-Control": "public, max-age=604800"} if target.suffix in (".woff2", ".ttf") else None
        self._send(200, target.read_bytes(), MIME.get(target.suffix, "application/octet-stream"), extra)


def ping(url):
    try:
        req = urllib.request.Request(url + "api/ping", headers={"X-Vault": "1"})
        with urllib.request.urlopen(req, timeout=2) as r:
            return json.load(r).get("app") == "huntervault"
    except Exception:  # noqa: BLE001
        return False


def open_ui(url, mode):
    chrome = find_chromium() if mode in ("auto", "app") else None
    if chrome:
        cmd = [chrome, f"--app={url}", f"--user-data-dir={DATA_DIR / 'ui-profile'}", "--class=HunterVault",
               "--no-first-run", "--no-default-browser-check", "--window-size=1440,920"]
        if is_root():
            cmd.insert(1, "--no-sandbox")
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    else:
        webbrowser.open(url)


BANNER = r"""
  ╦ ╦╦ ╦╔╗╔╔╦╗╔═╗╦═╗  ╦  ╦╔═╗╦ ╦╦ ╔╦╗
  ╠═╣║ ║║║║ ║ ║╣ ╠╦╝  ╚╗╔╝╠═╣║ ║║  ║
  ╩ ╩╚═╝╝╚╝ ╩ ╚═╝╩╚═   ╚╝ ╩ ╩╚═╝╩═╝╩   v{v}
"""


def main():
    ap = argparse.ArgumentParser(prog="huntervault", description="Local-first money, bounty & project tracker.")
    ap.add_argument("--port", type=int, default=int(os.environ.get("HUNTERVAULT_PORT", 8765)))
    ap.add_argument("--no-browser", action="store_true", help="start the server without opening a window")
    ap.add_argument("--browser", choices=["auto", "app", "default"], default="auto",
                    help="auto/app: Chromium app window if available; default: system browser")
    ap.add_argument("--backup", action="store_true", help="snapshot the database and exit")
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--version", action="version", version=VERSION)
    args = ap.parse_args()

    init_db()
    if args.backup:
        print(snapshot("cli"))
        return
    auto_backup()
    url = f"http://127.0.0.1:{args.port}/"
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    except OSError:
        if ping(url):
            print(f"HunterVault already running at {url}")
            if not args.no_browser:
                open_ui(url, args.browser)
            return
        sys.exit(f"Port {args.port} is busy. Try: huntervault --port 8899")
    srv.daemon_threads = True
    srv.verbose = args.verbose
    print(BANNER.format(v=VERSION))
    print(f"  ▸ UI    {url}\n  ▸ Data  {DATA_DIR}\n  ▸ Ctrl+C to stop\n")
    if not args.no_browser:
        threading.Timer(0.5, open_ui, (url, args.browser)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  bye.")
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
