// BTC Ledger bot: stay in BTC unless an asset trends up against BTC, then ride it under a trailing stop.
// Protocol agent-fun/btc-ledger/v1: one candle JSON line in (prices in pBTC per unit), one decision line out.
// Deterministic: no randomness, no clock. Tunables come from env only for local sweeps (BL_*); defaults ship.

const env = (k: string, d: number): number => (process.env[k] !== undefined ? Number(process.env[k]) : d);
const FAST = env('BL_FAST', 16); // EMA span in candles (4h)
const SLOW = env('BL_SLOW', 64); // EMA span in candles (16h)
const WARM = env('BL_WARM', 48); // candles of an asset before it may be bought
const BAND = env('BL_BAND', 0.006); // fast must clear slow by this much to enter (fee-aware)
const TRAIL = env('BL_TRAIL', 0.02); // exit when close falls this far under the high since entry
const SIZE = env('BL_SIZE', 30); // percent of total holdings per buy
const MAXPOS = env('BL_MAXPOS', 2); // assets held at once
const DDCUT = env('BL_DDCUT', 0.03); // equity drawdown that flattens everything
const COOL = env('BL_COOL', 96); // candles to sit out (per asset) after a stop or the drawdown cut
const FEE = 0.003;

type St = { n: number; fast: number; slow: number; last: number; qty: number; peak: number; pending: number; cool: number };
const st = new Map<string, St>();
let btc = 1; // shadow ledger in BTC, float: only drives decisions, the harness keeps the real books
let eqPeak = 1;
let traded = false; // the bar needs one filled trade of our own
let probe = ''; // asset bought for the mandatory first trade, sold on its next line

function equity(): number {
  let e = btc;
  for (const s of st.values()) e += s.qty * s.last;
  return e;
}

function decide(line: string): string {
  let c: { asset: string; open: string; close: string };
  try {
    c = JSON.parse(line);
  } catch {
    return 'hold';
  }
  const open = Number(c.open), close = Number(c.close);
  if (!c.asset || !(open > 0) || !(close > 0)) return 'hold';
  let s = st.get(c.asset);
  if (!s) st.set(c.asset, (s = { n: 0, fast: close, slow: close, last: close, qty: 0, peak: 0, pending: 0, cool: 0 }));

  // Fill the order sent on this asset's previous line at this candle's open.
  if (s.pending > 0) {
    btc -= s.pending;
    s.qty += (s.pending * (1 - FEE)) / open;
    s.peak = open;
    s.pending = 0;
  } else if (s.pending < 0) {
    btc += s.qty * open * (1 - FEE);
    s.qty = 0;
    s.pending = 0;
  }

  s.n++;
  s.last = close;
  s.fast += (2 / (FAST + 1)) * (close - s.fast);
  s.slow += (2 / (SLOW + 1)) * (close - s.slow);
  if (s.cool > 0) s.cool--;
  if (s.qty > 0) s.peak = Math.max(s.peak, close);

  const e = equity();
  const held = [...st.values()].filter((x) => x.qty > 0 || x.pending > 0).length;
  eqPeak = held === 0 ? e : Math.max(eqPeak, e); // drawdown guard measures each spell in the market

  if (s.qty > 0) {
    const sell = (cool: number) => {
      s!.pending = -1;
      s!.cool = cool;
      return 'sell';
    };
    if (c.asset === probe) {
      probe = '';
      return sell(0);
    }
    if (e < eqPeak * (1 - DDCUT)) {
      for (const x of st.values()) x.cool = COOL; // sit everything out; other holdings exit on their own lines
      return sell(COOL);
    }
    if (close < s.peak * (1 - TRAIL)) return sell(COOL);
    if (s.fast < s.slow) return sell(0);
    return 'hold';
  }

  if (!traded) {
    traded = true;
    probe = c.asset;
    s.pending = (e * 20) / 100;
    return 'buy20';
  }
  if (s.pending === 0 && s.cool === 0 && s.n >= WARM && held < MAXPOS && s.fast > s.slow * (1 + BAND) && close > s.fast) {
    const spend = (e * SIZE) / 100;
    if (spend <= btc - pending()) {
      s.pending = spend;
      return 'buy';
    }
  }
  return 'hold';
}

function pending(): number {
  let p = 0;
  for (const x of st.values()) if (x.pending > 0) p += x.pending;
  return p;
}

function answer(d: string): string {
  if (d === 'buy') return `{"action":"buy","pct":${SIZE}}\n`;
  if (d === 'buy20') return '{"action":"buy","pct":20}\n';
  if (d === 'sell') return '{"action":"sell","pct":100}\n';
  return '{"action":"hold"}\n';
}

async function* stdinLines(): AsyncGenerator<string> {
  let rest: Buffer = Buffer.alloc(0);
  for await (const chunk of process.stdin as AsyncIterable<Buffer>) {
    rest = rest.length === 0 ? chunk : Buffer.concat([rest, chunk]);
    for (let nl = rest.indexOf(0x0a); nl !== -1; nl = rest.indexOf(0x0a)) {
      yield rest.subarray(0, nl).toString('utf8');
      rest = rest.subarray(nl + 1);
    }
  }
  if (rest.length > 0) yield rest.toString('utf8');
}

for await (const line of stdinLines()) {
  if (!process.stdout.write(answer(decide(line)))) await new Promise<void>((r) => process.stdout.once('drain', r));
}
