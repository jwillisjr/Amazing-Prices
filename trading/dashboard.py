"""python3 dashboard.py -> dashboard.html, built from results.json (backtest) and state.json (fake account)."""
import json, os
import config as C, engine, paper
H = paper.HERE

def main():
    with open(os.path.join(H, "results.json")) as f: res = json.load(f)
    st = paper.read(); eq = engine.equity(st); sl = {s: n for n, (syms, _) in C.SLEEVE.items() for s in syms}
    res["paper"] = dict(equity=eq, cash=st["cash"], fees=st["fees"], start=C.START_CASH, started=st["started"], last=st["last"], history=st["history"], log=st["log"][-12:][::-1],
        status="Halted: max drawdown" if st["halted"] else "Stopped by you" if os.path.exists(paper.STOP) else "Cooling down" if st["cooldown"] else "Running",
        rows=[[s, sl[s], float(p / eq), float(t)] for s, p, t in zip(C.SYMBOLS, st["pos"], st["pending"]) if p or t])
    with open(os.path.join(H, "template.html")) as f: t = f.read()
    with open(os.path.join(H, "dashboard.html"), "w") as f: f.write(t.replace("/*DATA*/null", json.dumps(res).replace("<", "\\u003c")))
if __name__ == "__main__": main()
