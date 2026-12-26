"""All rules and limits in one place. Fixed before the first backtest was run; not tuned to the results."""
ETFS = ["SPY", "QQQ", "IWM", "EFA", "TLT", "GLD"]
# Dow 30 members as of January 2015, so the list does not use knowledge of later winners. UTX now trades as RTX.
STOCKS = ("AXP BA CAT CSCO CVX DD DIS GE GS HD IBM INTC JNJ JPM KO MCD MMM MRK MSFT NKE "
          "PFE PG T TRV UNH RTX V VZ WMT XOM").split()
CRYPTO = ["BTC-USD", "ETH-USD"]  # chosen with hindsight: treat their backtest as flattering
SYMBOLS = ETFS + STOCKS + CRYPTO
SLEEVE = {"ETFs": (ETFS, .50), "Stocks": (STOCKS, .30), "Crypto": (CRYPTO, .20)}  # maximum share of the account

TREND_DAYS = 200       # own an asset only while it is above its 200-day average
MOMENTUM_DAYS = 252    # rank stocks on the past year...
MOMENTUM_SKIP = 21     # ...ignoring the latest month
TOP_STOCKS = 5
VOL_DAYS = 60
CRYPTO_VOL_TARGET = .40  # shrink crypto when it swings more than this per year
REBALANCE_BAND = .02   # ignore differences under 2% of the account, to save fees

COST = {**{s: .0005 for s in ETFS + STOCKS}, **{s: .0040 for s in CRYPTO}}  # fee + slippage per trade

DAILY_LOSS_LIMIT = .04  # lose this much in a day: sell everything...
COOLDOWN_DAYS = 5       # ...and wait this many sessions
MAX_DRAWDOWN = .25      # this far below the peak: sell everything until a person resets it

START, HOLDOUT, START_CASH = "2015-01-02", "2021-01-01", 100_000.0
