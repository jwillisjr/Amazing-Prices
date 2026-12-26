"""One trading day. The backtest and the paper account both use this, so they cannot disagree."""
import numpy as np
import config as C

COSTS = np.array([C.COST[s] for s in C.SYMBOLS])

def new_state(cash=C.START_CASH):
    n = len(C.SYMBOLS)
    return dict(cash=cash, pos=np.zeros(n), pending=np.zeros(n), peak=cash, cooldown=0, halted=False, fees=0.0)

def equity(st): return st["cash"] + st["pos"].sum()

def step(st, ret, target, costs=COSTS, stop=False, limits=True):
    """Apply today's returns, fill yesterday's orders at today's close, then queue `target` for tomorrow."""
    before = equity(st)
    st["pos"] = st["pos"] * (1 + np.nan_to_num(ret))
    eq = equity(st); st["peak"] = max(st["peak"], eq); event = None
    want = st["pending"] * eq
    diff = want - st["pos"]
    trade = np.where((abs(diff) > C.REBALANCE_BAND * eq) | ((want == 0) & (st["pos"] > 0)), diff, 0)
    fee = (abs(trade) * costs).sum()
    st["pos"] = st["pos"] + trade; st["cash"] -= trade.sum() + fee; st["fees"] += fee
    if st["cooldown"]: st["cooldown"] -= 1
    if limits:
        if not st["halted"] and eq < st["peak"] * (1 - C.MAX_DRAWDOWN): st["halted"], event = True, "max drawdown: halted"
        elif eq < before * (1 - C.DAILY_LOSS_LIMIT): st["cooldown"], event = C.COOLDOWN_DAYS, "daily loss limit: cooling down"
    st["pending"] = np.zeros_like(target) if stop or st["halted"] or st["cooldown"] else target.copy()
    return trade, event
