"""Daily dividend-adjusted closes from Yahoo Finance, aligned to US stock market sessions."""
import csv, json, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import numpy as np
from config import SYMBOLS

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")

def _fetch(sym):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?period1=1356998400&period2={int(time.time())}&interval=1d&events=div,split"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            r = json.load(urllib.request.urlopen(req, timeout=30))["chart"]["result"][0]
            break
        except Exception:
            if attempt == 3: raise
            time.sleep(2 ** attempt)
    off, today = r["meta"]["gmtoffset"], datetime.now(timezone.utc).date().isoformat()
    out = {}
    for ts, p in zip(r["timestamp"], r["indicators"]["adjclose"][0]["adjclose"]):
        d = datetime.fromtimestamp(ts + off, timezone.utc).date().isoformat()
        if p and d < today: out[d] = p  # finished days only
    return out

def load(refresh=False):
    """-> dates, {symbol: column}, prices[day, symbol] (nan before an asset existed)."""
    os.makedirs(DIR, exist_ok=True)
    paths = {s: os.path.join(DIR, s + ".csv") for s in SYMBOLS}
    need = [s for s in SYMBOLS if refresh or not os.path.exists(paths[s])]
    with ThreadPoolExecutor(5) as ex:
        for s, d in zip(need, ex.map(_fetch, need)):
            with open(paths[s], "w") as f: f.writelines(f"{k},{v}\n" for k, v in sorted(d.items()))
    series = {}
    for s in SYMBOLS:
        with open(paths[s]) as f: series[s] = {k: float(v) for k, v in csv.reader(f)}
    dates = sorted(series["SPY"])
    px = np.full((len(dates), len(SYMBOLS)), np.nan)
    for j, s in enumerate(SYMBOLS):
        last, age = np.nan, 0
        for i, d in enumerate(dates):
            if d in series[s]: last, age = series[s][d], 0
            else: age += 1
            px[i, j] = last if age <= 5 else np.nan  # bridge short gaps, never long ones
    return dates, {s: j for j, s in enumerate(SYMBOLS)}, px
