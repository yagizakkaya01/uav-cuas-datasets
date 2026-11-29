"""Small helpers shared by the scripts: an HTTP session with retries and a status log."""
import json
import time
from datetime import datetime, timezone

import requests

from config import RESULTS, TIMEOUT, USER_AGENT

LOG_FILE = RESULTS / "status-log.json"
SESSION = requests.Session()
SESSION.headers["User-Agent"] = USER_AGENT


def request(method, url, retries=3, **kw):
    """HTTP request with a simple backoff on network errors and 429/5xx. Returns the final Response."""
    kw.setdefault("timeout", TIMEOUT)
    last = None
    for i in range(retries):
        try:
            r = SESSION.request(method, url, **kw)
            if r.status_code in (429, 500, 502, 503, 504) and i < retries - 1:
                time.sleep(2 ** (i + 1))
                last = r
                continue
            return r
        except requests.RequestException as e:
            last = e
            time.sleep(2 ** (i + 1))
    if isinstance(last, requests.Response):
        return last
    raise last


def get(url, **kw):
    return request("GET", url, **kw)


def post(url, **kw):
    return request("POST", url, **kw)


def log(source, ok, detail, **extra):
    """Write one line per source to results/status-log.json and print it."""
    rows = json.loads(LOG_FILE.read_text(encoding="utf-8")) if LOG_FILE.exists() else []
    rows = [r for r in rows if r["source"] != source]
    rows.append({
        "source": source,
        "ok": bool(ok),
        "detail": detail,
        "checked_utc": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"),
        **extra,
    })
    rows.sort(key=lambda r: r["source"])
    LOG_FILE.write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8")
    print(("[OK]   " if ok else "[FAIL] ") + f"{source}: {detail}")
