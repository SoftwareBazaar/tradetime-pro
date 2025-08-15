// Basic indicator utilities (placeholder implementations)

export interface OhlcvBar {
  time: number | string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export const ema = (values: number[], length: number): number[] => {
  if (values.length === 0) return [];
  const k = 2 / (length + 1);
  const result: number[] = [];
  let prev = values[0];
  for (let i = 0; i < values.length; i++) {
    const val = i === 0 ? values[0] : values[i] * k + prev * (1 - k);
    result.push(val);
    prev = val;
  }
  return result;
};

export const rsi = (closes: number[], length: number = 14): number[] => {
  if (closes.length < length + 1) return Array(closes.length).fill(NaN);
  const gains: number[] = [];
  const losses: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(Math.max(0, diff));
    losses.push(Math.max(0, -diff));
  }
  const avg = (arr: number[], len: number) => {
    const out: number[] = [];
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i];
      if (i >= len) sum -= arr[i - len];
      out.push(i >= len - 1 ? sum / len : NaN);
    }
    return out;
  };
  const avgGain = avg(gains, length);
  const avgLoss = avg(losses, length);
  const rsiArr = avgGain.map((g, i) => {
    const l = avgLoss[i];
    if (!isFinite(g) || !isFinite(l) || i < length - 1) return NaN;
    const rs = l === 0 ? 100 : g / (l === 0 ? 1e-9 : l);
    return 100 - 100 / (1 + rs);
  });
  return [NaN, ...rsiArr];
};

export const atr = (bars: OhlcvBar[], length: number = 14): number[] => {
  if (bars.length === 0) return [];
  const trs: number[] = [];
  for (let i = 0; i < bars.length; i++) {
    const prevClose = i > 0 ? bars[i - 1].close : bars[i].close;
    const tr = Math.max(
      bars[i].high - bars[i].low,
      Math.abs(bars[i].high - prevClose),
      Math.abs(bars[i].low - prevClose)
    );
    trs.push(tr);
  }
  return ema(trs, length);
};


