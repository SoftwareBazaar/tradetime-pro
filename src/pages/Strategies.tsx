import React, { useMemo, useState } from 'react';

type Strategy = {
  id: string;
  title: string;
  category: 'Session' | 'Trend' | 'Price Action' | 'Institutional';
  coreMethodology: string;
  highlights?: string[];
  entryRules?: string[];
  exitRules?: string[];
  stopRules?: string[];
  timeframes?: string[];
  risk?: string[];
  performance?: string[];
  bestConditions?: string[];
  checklist?: string[];
};

const strategies: Strategy[] = [
  {
    id: 'london-breakout',
    title: 'London Breakout Strategy',
    category: 'Session',
    coreMethodology: 'Trade the breakout of Asian session range at London open to capture volatility expansion.',
    entryRules: [
      'Mark Asian range (00:00–07:00 GMT).',
      'Enter when 5m candle closes outside the range.',
      'Long: close above range high; Short: close below range low.',
      'Avoid opposite pin bars (small body at extremes).',
    ],
    exitRules: [
      'Primary TP at 1.5R; trail after 1R and move to BE.',
      'Take 50% at 1R, trail remainder to 2R+.',
      'Close all by end of NY session.',
    ],
    stopRules: [
      '1–2 pips beyond recent swing; typically within Asian range.',
    ],
    timeframes: ['Bias: D1', 'Range/Exec: M5'],
    risk: ['Risk 1–2%/trade; consistent sizing.'],
    performance: [
      '70%+ win rate (sample), ~1.99:1 win/loss in pips.',
      'Avg win ~1.30%, avg loss ~0.56% over sample.',
    ],
    bestConditions: ['GBPUSD primary; also USDCHF, EURUSD', 'Clear Asian consolidation → London volatility', 'Avoid high-impact London releases'],
    checklist: [
      'Mark Asian range before London.',
      'Set alerts on range bounds.',
      'Enter clean M5 breakout (07:00–11:00 GMT) with small buffer.',
      'Set SL and 1.5R TP immediately.',
    ],
  },
  {
    id: 'ny-reversal',
    title: 'New York Reversal (ICT-Based)',
    category: 'Session',
    coreMethodology: 'Fade extended London moves at NY open using MSS/ChoCH, FVGs and Order Blocks for precision.',
    entryRules: [
      'Identify HTF key levels (D1/H4).',
      'If London fails to reach level, look for NY continuation toward it.',
      'Enter on Market Structure Shift (MSS/CISD) at FVG/Order Block.',
    ],
    exitRules: [
      'Target next HTF level; trail via OB/FVG; close by end of NY.',
    ],
    stopRules: [
      'Beyond PDH/PDL, FVG/OB invalidation, or structural invalidation.',
    ],
    timeframes: ['Bias: D1/H4', 'Context: H1', 'Entry: M5/M1 (M15 balance)'],
    risk: ['Risk 1–2% max; 2R+ targets typical (3–4R possible).'],
    performance: ['Expected 60–70% win rate with ICT concepts.'],
    bestConditions: ['EURUSD, GBPUSD, major USD pairs', 'London–NY overlap liquidity'],
    checklist: ['Map D1/H4 key levels, PDH/PDL', 'Confirm MSS/CISD at FVG/OB', 'Manage with partials and trailing'],
  },
  {
    id: 'trend-pullback',
    title: 'Multi-Timeframe Trend Pullback',
    category: 'Trend',
    coreMethodology: 'Trade pullback exhaustion in established trends using D1 EMA bias, H4 RSI extremes, M15 entries.',
    entryRules: [
      'D1: price vs 72 EMA for bias.',
      'H4: RSI extremes (>70/80 shorts, <20/30 longs).',
      'M15: reversal signal at key level; all TFs align.',
    ],
    exitRules: ['Target ADR or next S/R; BE after 1R; time exit 24–48h if stagnant.'],
    stopRules: ['20–30 pips beyond pullback extreme or 1.5–2x ATR.'],
    timeframes: ['Bias: D1', 'Trigger: H4', 'Entry: M15'],
    risk: ['Risk 1–2%; scale out 50% at 1.5R, 30% at 2R, trail 20% to 3R.'],
    performance: ['Win 55–65% trending; 45–55% ranging. PF ~1.4–1.8.'],
  },
  {
    id: 'ma-confluence',
    title: 'Moving Average Crossover/Confluence',
    category: 'Trend',
    coreMethodology: 'Combine 50/200 EMA Golden Cross with 8/34/50 EMA hierarchy and pullback entries.',
    entryRules: ['Golden Cross + pullback', '8>34>50 hierarchy + pullback to 8 EMA', 'Confirm volume > 20D avg'],
    exitRules: ['Targets 2R+; manage via MA retests or swing levels.'],
    timeframes: ['D1/W1 (50/200)', 'H4/H1 (8/34/50)', 'M15/M30 confirmation'],
    performance: ['Win ~42–65% depending on regime; PF ~1.2–1.8'],
    bestConditions: ['Strong trends; avoid choppy consolidation'],
  },
  {
    id: 'breakout-retest',
    title: 'Breakout and Retest',
    category: 'Trend',
    coreMethodology: 'Trade retests of broken S/R with volume confirmation and price action signals.',
    entryRules: ['Clean break with strong close; volume > 1.5x 20D avg', 'Conservative: wait for retest + rejection', 'Aggressive: first touch with tight stop'],
    exitRules: ['Targets 2R–3R; trail via 20 EMA/swing levels.'],
    stopRules: ['10–20 pips beyond retest level + buffer.'],
    performance: ['With retest: 50–70% win. Without: 35–45%.'],
    checklist: ['Identify multi-tested S/R', 'Confirm momentum + volume', 'Avoid within 2h of major news'],
  },
  {
    id: 'sr-bounce',
    title: 'Support/Resistance Bounce',
    category: 'Price Action',
    coreMethodology: 'Trade anticipated bounces at strong horizontal levels with multi-timeframe confluence.',
    entryRules: ['Enter on confirmation (preferred) or anticipation with tight SL', 'Add RSI divergence/candlestick confluence'],
    stopRules: ['10–20 pips beyond level'],
    risk: ['Require 1:3 minimum RR; scale: 2R then trail to 5R+'],
    performance: ['With confirmation: 50–65% win; strong levels up to ~82% success'],
  },
  {
    id: 'pin-engulf',
    title: 'Pin Bar and Engulfing Patterns',
    category: 'Price Action',
    coreMethodology: 'Daily candlestick reversals at key levels (pin bars, engulfing).',
    entryRules: ['Pin: tail ≥ 2/3 range; body at extreme; at swing/level', 'Engulfing: complete engulf after trend leg; at key level', 'Enter via 50% retrace (preferred) or nose break'],
    stopRules: ['Beyond pattern extremes'],
    performance: ['Pin bars: 60–70% win with filters', 'Inside+Pin: 75–80%', 'Engulfing: 65–75% at key levels'],
    risk: ['Target 2R–3R+'],
  },
  {
    id: 'supply-demand',
    title: 'Supply and Demand Zones (Sam Seiden)',
    category: 'Price Action',
    coreMethodology: 'Trade first retest of fresh S/D zones formed by explosive moves.',
    entryRules: ['Identify fresh zones from steep moves after 3+ opposite candles', 'Score zones (0–10) by departure, tests, trend, time, momentum', 'Use confirmation entries unless score 9–10'],
    stopRules: ['Beyond zone boundaries'],
    performance: ['Fresh zones: 75–80% success on first test', 'Overall: 60–70% win when properly applied'],
  },
  {
    id: 'order-block',
    title: 'Order Block & Breaker Block (ICT)',
    category: 'Institutional',
    coreMethodology: 'Follow institutional order placement zones and failed blocks (breakers) that shift liquidity.',
    entryRules: ['Identify bullish/bearish OB; look for return to zones', 'Confirm with engulfing/pin bars and FVG confluence'],
    stopRules: ['Beyond block boundaries; consider liquidity sweeps'],
    performance: ['60–70% for experienced practitioners; 1:2–1:3 RR typical'],
    bestConditions: ['EURUSD, GBPUSD, GBPJPY, XAUUSD'],
  },
  {
    id: 'bos-choch',
    title: 'Market Structure Break & Retest (BOS/ChoCH)',
    category: 'Institutional',
    coreMethodology: 'Trade trend continuation (BOS) and trend reversals (ChoCH) with pullback entries.',
    entryRules: ['BOS: break recent swing in trend direction → pullback entry', 'ChoCH: first break against trend → new structure then entry'],
    stopRules: ['BOS: beyond struct swing; ChoCH: beyond breakout extreme'],
    performance: ['BOS: 65–75% in trends; ChoCH: 55–65%', 'Expectancy ~+2.5R avg across combined set'],
  },
];

const categories: Array<Strategy['category']> = ['Session', 'Trend', 'Price Action', 'Institutional'];

const Strategies: React.FC = () => {
  const [activeCat, setActiveCat] = useState<Strategy['category'] | 'All'>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = useMemo(() => (activeCat === 'All' ? strategies : strategies.filter(s => s.category === activeCat)), [activeCat]);
  const open = strategies.find(s => s.id === openId) || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Strategies</h1>
        <p className="text-gray-400">10 proven, professional-grade strategies with rules and checklists</p>
      </div>

      {/* Filters */}
      <div className="bg-dark-800 rounded-lg p-2 flex flex-wrap gap-2">
        {(['All', ...categories] as const).map(cat => (
          <button
            key={String(cat)}
            onClick={() => setActiveCat(cat as any)}
            className={`px-3 py-1.5 text-sm rounded ${activeCat === cat ? 'bg-primary-600 text-white' : 'bg-dark-700 text-gray-300 hover:bg-dark-600'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="p-5 bg-dark-800 rounded-lg hover:ring-1 hover:ring-primary-700 transition">
            <div className="text-white font-semibold">{s.title}</div>
            <div className="text-xs mt-1 inline-block px-2 py-0.5 rounded bg-dark-700 text-gray-300">{s.category}</div>
            <div className="text-sm text-gray-400 mt-2 line-clamp-3">{s.coreMethodology}</div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setOpenId(s.id)} className="text-sm px-3 py-2 bg-primary-600 hover:bg-primary-700 rounded text-white">View</button>
              <button className="text-sm px-3 py-2 bg-dark-700 hover:bg-dark-600 rounded text-white/90">Watch Explainer</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setOpenId(null)}>
          <div className="bg-dark-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs inline-block px-2 py-0.5 rounded bg-dark-700 text-gray-300">{open.category}</div>
                  <h2 className="text-xl font-bold text-white mt-2">{open.title}</h2>
                </div>
                <button onClick={() => setOpenId(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <p className="text-gray-300 mt-3">{open.coreMethodology}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 text-sm">
                {open.entryRules?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Entry Rules</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.entryRules.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.exitRules?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Exit Rules</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.exitRules.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.stopRules?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Stop Loss</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.stopRules.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.timeframes?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Optimal Timeframes</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.timeframes.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.risk?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Risk Management</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.risk.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.performance?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Performance</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.performance.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.bestConditions?.length ? (
                  <div>
                    <div className="text-white font-semibold mb-2">Best Conditions</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.bestConditions.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
                {open.checklist?.length ? (
                  <div className="md:col-span-2">
                    <div className="text-white font-semibold mb-2">Implementation Checklist</div>
                    <ul className="list-disc ml-5 space-y-1 text-gray-300">
                      {open.checklist.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="p-4 border-t border-dark-700 flex items-center justify-end gap-2">
              <button className="px-3 py-2 bg-dark-700 hover:bg-dark-600 rounded text-white/90 text-sm">Watch Explainer</button>
              <button onClick={() => setOpenId(null)} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 rounded text-white text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Strategies;


