"""python3 backtest.py  -> prints the results and writes results.json"""
import json, os
import numpy as np
import config as C, data, engine
from strategy import targets

def run(dates, col, px, i0, trend=None, cost_mult=1, limits=True):
    st, eq, n, events, expo = engine.new_state(), [], 0, [], []
    st["pending"] = targets(px, col, i0 - 1, trend)
    for i in range(i0, len(dates)):
        tr, ev = engine.step(st, px[i] / px[i - 1] - 1, targets(px, col, i, trend), engine.COSTS * cost_mult, limits=limits)
        n += int((tr != 0).sum()); eq.append(engine.equity(st)); expo.append(st["pos"].sum() / eq[-1])
        if ev: events.append([dates[i], ev])
    return np.array(eq), dict(trades=n, fees=st["fees"], events=events, invested=float(np.mean(expo)))

def hold(px, col, i0, mix):
    """Buy and hold a mix, reset to its weights every 21 sessions (an asset joins once it exists)."""
    eq, out, pos = C.START_CASH, [], None
    for i in range(i0, len(px)):
        if pos is not None: pos = pos * np.nan_to_num(px[i] / px[i - 1], nan=1); eq = cash + pos.sum()
        if pos is None or (i - i0) % 21 == 0:
            pos = np.zeros(px.shape[1])
            for syms, w in mix:
                live = [col[s] for s in syms if not np.isnan(px[i, col[s]])]
                for j in live: pos[j] = eq * w / len(live)
            cash = eq - pos.sum()
        out.append(eq)
    return np.array(out)

def stats(eq):
    r = eq[1:] / eq[:-1] - 1; dd = eq / np.maximum.accumulate(eq) - 1
    return dict(total=eq[-1] / eq[0] - 1, cagr=(eq[-1] / eq[0]) ** (252 / len(r)) - 1, vol=r.std() * 252 ** .5,
                sharpe=r.mean() / r.std() * 252 ** .5, maxdd=dd.min(), worst=r.min())

def main():
    dates, col, px = data.load()
    i0 = next(i for i, d in enumerate(dates) if d >= C.START); D = dates[i0:]
    h = next(i for i, d in enumerate(D) if d >= C.HOLDOUT)
    algo, info = run(dates, col, px, i0)
    curves = {"Algorithm": algo, "Same mix, just held": hold(px, col, i0, list(C.SLEEVE.values())), "S&P 500, just held": hold(px, col, i0, [(["SPY"], 1)])}
    table = {n: {"Whole period": stats(e), "2015-2020": stats(e[:h]), "Since 2021": stats(e[h - 1:])} for n, e in curves.items()}
    print(D[0], "to", D[-1])
    for per in ("Whole period", "2015-2020", "Since 2021"):
        print("\n" + per)
        for n in curves: print(f"  {n:20}", "  ".join(f"{k} {v:7.2f}" if k == "sharpe" else f"{k} {v:7.1%}" for k, v in table[n][per].items()))
    print("\n", info)
    no_crypto = px.copy(); no_crypto[:, [col[s] for s in C.CRYPTO]] = np.nan
    tests = {"Base rules": algo, "150-day trend": run(dates, col, px, i0, trend=150)[0], "250-day trend": run(dates, col, px, i0, trend=250)[0],
             "Double the fees": run(dates, col, px, i0, cost_mult=2)[0], "No crypto": run(dates, col, no_crypto, i0)[0], "No loss limits": run(dates, col, px, i0, limits=False)[0]}
    sens = {k: stats(e) for k, e in tests.items()}
    for k, s in sens.items(): print(f"  {k:18} cagr {s['cagr']:.1%} sharpe {s['sharpe']:.2f} maxdd {s['maxdd']:.1%}")
    years = {}
    for n, e in curves.items():
        for i, d in enumerate(D): years.setdefault(d[:4], {}).setdefault(n, [e[max(i - 1, 0)], 0])[1] = e[i]
    years = {y: {n: b / a - 1 for n, (a, b) in v.items()} for y, v in years.items()}
    k = list(range(0, len(D), 5)); k += [len(D) - 1] if k[-1] != len(D) - 1 else []
    json.dump(dict(dates=[D[i] for i in k], curves={n: [round(float(e[i]), 2) for i in k] for n, e in curves.items()}, table=table, info=info, sens=sens, years=years,
                   holdout=C.HOLDOUT), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "results.json"), "w"), default=float)

if __name__ == "__main__": main()
