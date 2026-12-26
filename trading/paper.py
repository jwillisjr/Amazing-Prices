"""Fake-money account. Run once a day; running it twice or skipping days is safe.
  python3 paper.py          catch up to the last finished session
  python3 paper.py stop     sell everything next session and stay in cash
  python3 paper.py resume   clear the stop and any max-drawdown halt
There is no broker connection in this project: it cannot place a real order."""
import json, os, sys
import numpy as np
import config as C, data, engine
from strategy import targets

HERE = os.path.dirname(os.path.abspath(__file__)); STATE, STOP = os.path.join(HERE, "state.json"), os.path.join(HERE, "STOP")

def read():
    if not os.path.exists(STATE): return None
    with open(STATE) as f: st = json.load(f)
    for k in ("pos", "pending"): st[k] = np.array([st[k].get(s, 0.0) for s in C.SYMBOLS])
    return st

def write(st):
    o = dict(st, **{k: {s: float(v) for s, v in zip(C.SYMBOLS, st[k]) if v} for k in ("pos", "pending")})
    with open(STATE + ".tmp", "w") as f: json.dump(o, f, indent=1)
    os.replace(STATE + ".tmp", STATE)

def advance(st, dates, col, px, stop=False):
    if st is None:
        st = dict(engine.new_state(), last=dates[-1], started=dates[-1], history=[[dates[-1], C.START_CASH]], log=[])
        if not stop: st["pending"] = targets(px, col, len(dates) - 1)
        return st
    for i, d in enumerate(dates):
        if d <= st["last"]: continue
        tr, ev = engine.step(st, px[i] / px[i - 1] - 1, targets(px, col, i), stop=stop)
        st["log"] += [[d, "BUY" if v > 0 else "SELL", s, round(abs(float(v)), 2)] for s, v in zip(C.SYMBOLS, tr) if v]
        if ev: st["log"].append([d, "LIMIT", ev, 0])
        st["last"] = d; st["history"].append([d, round(float(engine.equity(st)), 2)])
    return st

def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "run"
    if cmd not in ("run", "stop", "resume"): sys.exit(__doc__)
    dates, col, px = data.load(refresh=True)
    if cmd == "stop": open(STOP, "w").close()
    st = advance(read(), dates, col, px, stop=os.path.exists(STOP) or cmd == "resume")
    if cmd == "resume":
        if os.path.exists(STOP): os.remove(STOP)
        st["halted"], st["peak"] = False, engine.equity(st)
    if cmd != "run": st["pending"] = np.zeros(len(C.SYMBOLS)) if cmd == "stop" or st["cooldown"] else targets(px, col, len(dates) - 1)
    write(st)
    print(f"{st['last']}  fake account ${engine.equity(st):,.2f}  cash ${st['cash']:,.2f}  halted={st['halted']} stopped={os.path.exists(STOP)}")
    print("Target for next session:", ", ".join(f"{s} {w:.1%}" for s, w in zip(C.SYMBOLS, st["pending"]) if w) or "all cash")

if __name__ == "__main__": main()
