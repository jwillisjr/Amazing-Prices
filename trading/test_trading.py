import copy, unittest
import numpy as np
import config as C, engine, paper
from strategy import targets
N = len(C.SYMBOLS); COL = {s: i for i, s in enumerate(C.SYMBOLS)}
def prices(days=700, seed=1, drift=.0004): return 100 * np.exp(np.cumsum(np.random.default_rng(seed).normal(drift, .01, (days, N)), axis=0))
DATES = [f"d{i:04}" for i in range(700)]

class T(unittest.TestCase):
    def test_no_lookahead(self):
        a = prices(); b = a.copy(); b[501:] *= np.random.default_rng(2).uniform(.2, 5, b[501:].shape)
        np.testing.assert_array_equal(targets(a, COL, 500), targets(b, COL, 500))
    def test_weights_long_only_and_capped(self):
        for s in range(5):
            w = targets(prices(seed=s), COL, 600); self.assertTrue((w >= 0).all())
            for syms, cap in C.SLEEVE.values(): self.assertLessEqual(sum(w[COL[x]] for x in syms), cap + 1e-9)
    def test_cash_when_falling(self): self.assertEqual(targets(prices(drift=-.01), COL, 600).sum(), 0)
    def test_missing_asset_ignored(self):
        p = prices(); p[:550, COL["ETH-USD"]] = np.nan; self.assertEqual(targets(p, COL, 600)[COL["ETH-USD"]], 0)
    def test_order_fills_next_day_and_books_balance(self):
        st = engine.new_state(); w = np.zeros(N); w[0] = .5; up = np.full(N, .1)
        engine.step(st, up, w); self.assertEqual(engine.equity(st), C.START_CASH)       # no gain on the signal day
        engine.step(st, up, w); self.assertAlmostEqual(st["pos"][0], 50000)              # bought at the close: still no gain
        self.assertAlmostEqual(engine.equity(st), C.START_CASH - 25)                     # only the 0.05% fee
        engine.step(st, up, w); self.assertAlmostEqual(engine.equity(st) + st["fees"], C.START_CASH + 5000, delta=.01)
    def test_daily_loss_limit(self):
        st = engine.new_state(); w = np.zeros(N); w[0] = 1; z = np.zeros(N)
        engine.step(st, z, w); engine.step(st, z, w); _, ev = engine.step(st, np.full(N, -.05), w)
        self.assertIn("daily", ev); engine.step(st, z, w); self.assertEqual(st["pos"].sum(), 0)
    def test_drawdown_halt_is_permanent(self):
        st = engine.new_state(); w = np.zeros(N); w[0] = 1; z = np.zeros(N)
        engine.step(st, z, w); engine.step(st, z, w); engine.step(st, np.full(N, -.3), w); self.assertTrue(st["halted"])
        for _ in range(30): engine.step(st, z, w)
        self.assertEqual(st["pos"].sum(), 0)
    def test_paper_same_daily_or_in_one_go_and_idempotent(self):
        p = prices(); a = paper.advance(None, DATES[:600], COL, p[:600]); b = copy.deepcopy(a)
        for n in range(601, 651): a = paper.advance(a, DATES[:n], COL, p[:n])
        b = paper.advance(b, DATES[:650], COL, p[:650]); b = paper.advance(b, DATES[:650], COL, p[:650])
        self.assertEqual(a["history"], b["history"]); self.assertEqual(len(a["history"]), 51); self.assertTrue(a["log"])
    def test_stop_sells_everything(self):
        p = prices(); a = paper.advance(None, DATES[:600], COL, p[:600]); a = paper.advance(a, DATES[:610], COL, p[:610]); self.assertGreater(a["pos"].sum(), 0)
        a = paper.advance(a, DATES[:612], COL, p[:612], stop=True); self.assertEqual(a["pos"].sum(), 0)
if __name__ == "__main__": unittest.main()
