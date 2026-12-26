# Trading algorithm (fake money)

Trend-following on US-listed index funds, stocks and crypto. It has no broker connection and cannot place real orders. Needs Python 3 and numpy.

    python3 paper.py && python3 dashboard.py   # daily, after 00:00 UTC
    python3 paper.py stop                       # off switch; `resume` turns it back on
    python3 backtest.py                         # rerun the history test
    python3 test_trading.py                     # tests

**Rules** (`config.py`): up to 50% in six index funds, 30% in the five strongest Dow stocks, 20% in Bitcoin and Ethereum. Each is held only while above its 200-day average, otherwise that share stays in cash. Signals use one day's close and fill at the next day's close.

**Limits:** a 4% daily loss sells everything for five sessions. A 25% fall from the peak sells everything until you run `resume`. Limits act at the next close, so a sudden fall can exceed them.

**Known weaknesses:** crypto was chosen with hindsight, cash earns nothing, tax is ignored, and crypto trades only on stock market days.
