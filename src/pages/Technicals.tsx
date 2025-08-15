import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, LineStyle, SeriesDataItemTypeMap } from 'lightweight-charts';
import { fetchOhlcv } from '../services/marketData';
import TradingViewWidget from '../components/TradingViewWidget';
import { ema as emaCalc } from '../utils/indicators';
import EnhancedTechnicalAnalysis from '../components/Technical/EnhancedTechnicalAnalysis';

const Technicals: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ema20Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const [symbol, setSymbol] = useState<string>('EURUSD');
  const [timeframe, setTimeframe] = useState<string>('1h');

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 420,
      layout: { background: { color: '#0f172a' }, textColor: '#e5e7eb' },
      grid: { vertLines: { color: '#1e293b' }, horzLines: { color: '#1e293b' } },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: '#334155' },
      timeScale: { borderColor: '#334155' },
    });
    chartRef.current = chart;

    const series = chart.addCandlestickSeries();
    series.setData([]);
    candleRef.current = series;

    const ema20 = chart.addLineSeries({ color: '#60a5fa', lineWidth: 2, lineStyle: LineStyle.Solid });
    ema20.setData([]);
    ema20Ref.current = ema20;

    const handleResize = () => {
      if (!containerRef.current || !chartRef.current) return;
      chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    (async () => {
      const chart = chartRef.current;
      if (!chart) return;
      const series = candleRef.current;
      const res = await fetchOhlcv(symbol, timeframe, 300);
      if (series && res.length) {
        const candles = res.map(c => ({ time: c.t / 1000, open: c.o, high: c.h, low: c.l, close: c.c })) as SeriesDataItemTypeMap['Candlestick'][];
        series.setData(candles);
        // EMA20 overlay
        const closes = res.map(c => c.c);
        const ema20 = emaCalc(closes, 20);
        const emaData = ema20.map((v, i) => ({ time: res[i].t / 1000 as number, value: v }));
        if (ema20Ref.current) ema20Ref.current.setData(emaData.filter(d => Number.isFinite(d.value)) as any);
      }
    })();
  }, [symbol, timeframe]);

  return (
    <div className="space-y-6">
      {/* Enhanced Technical Analysis */}
      <EnhancedTechnicalAnalysis />

      {/* Original Technical Charts - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Advanced Charts</h2>
      <div className="flex items-center gap-3">
        <input
          className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-md text-white"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
        />
        <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)} className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-md text-white">
          <option value="1m">1m</option>
          <option value="5m">5m</option>
          <option value="15m">15m</option>
          <option value="1h">1h</option>
          <option value="4h">4h</option>
          <option value="1d">1d</option>
        </select>
      </div>
      {/* Optional: TradingView advanced chart embed */}
      <div className="bg-dark-800 rounded-lg p-2">
        <TradingViewWidget symbol={symbol.includes('USDT') ? `BINANCE:${symbol}` : `FX:${symbol}`} />
      </div>
      <div className="bg-dark-800 rounded-lg p-2">
        <div ref={containerRef} className="w-full" />
      </div>
      <div className="text-xs text-gray-500">Connect OHLCV data to render prices and indicators.</div>
      </div>
    </div>
  );
};

export default Technicals;


