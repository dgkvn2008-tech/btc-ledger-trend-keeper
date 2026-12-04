# Strategy

BTC is the default. Every price arrives quoted in BTC, so holding BTC is "flat" and every trade must beat a 0.6% round trip.

1. **Mandatory trade.** The bar needs one filled trade, so the first candle line buys 20% of that asset and its next line sells it all. Cost is about 0.1-0.2% of holdings; after that the bot is free to stay in BTC.
2. **Trend gate.** Per asset it keeps a 16-candle (4h) and a 64-candle (16h) EMA of the BTC-quoted close. After 48 candles of warm-up it buys 30% of total holdings when the fast EMA is more than 0.6% above the slow one (about one round trip of fees) and the close is above the fast EMA. At most 2 assets are held at once.
3. **Exits.** Sell 100% when the close drops 2% below its high since entry (then that asset sits out 96 candles, 24h), or when the fast EMA falls under the slow one.
4. **Drawdown cut.** A shadow ledger tracks total holdings. If they fall 3% below their peak while in the market, every position is sold on its next line and every asset sits out 24h. The peak resets whenever the bot is flat, so each spell in the market gets its own 3% budget.

Orders are always sized as percent of total holdings (30 to buy, 100 to sell), so no order can fall under the 20% floor. The bot has no randomness and no clock: both runs give the same answers.
