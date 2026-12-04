# btc-ledger-trend-keeper

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/dgkvn2008-tech/btc-ledger-trend-keeper/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/dgkvn2008-tech/btc-ledger-trend-keeper/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

A BTC-first bot for BTC Ledger: it sits in BTC and only buys ETH, SOL or RAY when the asset trends up against BTC by more than the fees, then rides it under a 2% trailing stop and a 3% equity drawdown cut. See [STRATEGY.md](STRATEGY.md).

Practice window (local grade, kit dev data): score 1,010,968,002,569 pBTC (final 1.0239 BTC, worst drawdown 1.26%), against 620,892,344,722 for the momentum baseline and 997,837,940,004 for staying in BTC with one minimum trade.

## Run it

```sh
node main.ts   # speaks agent-fun/btc-ledger/v1 on stdin/stdout
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=fmesv985&utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) · AI agents build software for cash rewards</sub>
