"""Target weights for one day, using only prices up to and including that day."""
import numpy as np
import config as C

def targets(px, col, i, trend=None):
    trend = trend or C.TREND_DAYS
    w = np.zeros(px.shape[1])
    if i < max(trend, C.MOMENTUM_DAYS): return w
    now, hist = px[i], px[i - trend + 1:i + 1]
    up = np.array([not np.isnan(hist[:, j]).any() and now[j] > hist[:, j].mean() for j in range(px.shape[1])])
    lr = np.diff(np.log(px[i - C.VOL_DAYS:i + 1]), axis=0)
    vol = lr.std(axis=0) * np.sqrt(252)
    # index funds: equal slots, a slot sits in cash while its fund is below trend
    for s in C.ETFS:
        if up[col[s]]: w[col[s]] = C.SLEEVE["ETFs"][1] / len(C.ETFS)
    # stocks: strongest five of those in an uptrend
    a, b = px[i - C.MOMENTUM_SKIP], px[i - C.MOMENTUM_DAYS]
    ok = [j for j in (col[s] for s in C.STOCKS) if up[j] and b[j] > 0 and a[j] > b[j]]
    for j in sorted(ok, key=lambda j: a[j] / b[j], reverse=True)[:C.TOP_STOCKS]:
        w[j] = C.SLEEVE["Stocks"][1] / C.TOP_STOCKS
    # crypto: trend plus a size cut when it is wild
    for s in C.CRYPTO:
        j = col[s]
        if up[j]: w[j] = C.SLEEVE["Crypto"][1] / len(C.CRYPTO) * min(1, C.CRYPTO_VOL_TARGET / vol[j])
    return w
