import React, { useState } from 'react';
import { User } from '../types';
import { fetchOhlcv } from '../services/marketData';
import CorrelationMatrix from '../components/Correlations/CorrelationMatrix';

interface Props {
  user: User;
}

const Correlations: React.FC<Props> = () => {
  const [symbols, setSymbols] = useState<string>('BTCUSDT, ETHUSDT, BNBUSDT');
  const [window, setWindow] = useState<number>(90);
  const [matrix, setMatrix] = useState<number[][]>([]);
  const [syms, setSyms] = useState<string[]>([]);

  const compute = async () => {
    const list = symbols.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
    const series: number[][] = [];
    for (const sym of list) {
      const candles = await fetchOhlcv(sym, '1h', 500);
      const closes = candles.map(c => c.c);
      const rets = [] as number[];
      for (let i = 1; i < closes.length; i++) {
        rets.push(Math.log(closes[i] / closes[i - 1]));
      }
      series.push(rets.slice(-window));
    }
    const corr = (a: number[], b: number[]) => {
      const n = Math.min(a.length, b.length);
      const xa = a.slice(-n); const xb = b.slice(-n);
      const mean = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / arr.length;
      const ma = mean(xa); const mb = mean(xb);
      let num = 0, da = 0, db = 0;
      for (let i = 0; i < n; i++) {
        const va = xa[i] - ma; const vb = xb[i] - mb;
        num += va * vb; da += va * va; db += vb * vb;
      }
      return num / Math.sqrt(da * db);
    };
    const m: number[][] = [];
    for (let i = 0; i < series.length; i++) {
      m[i] = [];
      for (let j = 0; j < series.length; j++) {
        m[i][j] = corr(series[i], series[j]);
      }
    }
    setSyms(list);
    setMatrix(m);
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Correlation Matrix */}
      <CorrelationMatrix />

      {/* Original Correlation Calculator - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Manual Correlation Calculator</h2>

      <div className="bg-dark-800 rounded-lg p-6 flex flex-wrap gap-3">
        <input
          className="flex-1 min-w-[280px] px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
          value={symbols}
          onChange={(e) => setSymbols(e.target.value)}
        />
        <select value={window} onChange={(e) => setWindow(parseInt(e.target.value))} className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white">
          <option value={30}>30</option>
          <option value={90}>90</option>
          <option value={180}>180</option>
        </select>
      </div>

      <div className="bg-dark-800 rounded-lg p-6 space-y-4">
        <button onClick={compute} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 rounded text-white text-sm">Compute</button>
        {matrix.length > 0 && (
          <div className="overflow-auto">
            <table className="min-w-[520px]">
              <thead>
                <tr>
                  <th className="p-2"></th>
                  {syms.map(s => (<th key={'h'+s} className="p-2 text-xs text-gray-300">{s}</th>))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={'r'+i}>
                    <td className="p-2 text-xs text-gray-300">{syms[i]}</td>
                    {row.map((v, j) => (
                      <td key={`c${i}-${j}`} className="p-1">
                        <div className="w-12 h-6 rounded flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: heat(v), color: '#0f172a' }}>{v.toFixed(2)}</div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

function heat(v: number) {
  // -1 (red) to +1 (green)
  const t = (v + 1) / 2; // 0..1
  const r = Math.round(255 * (1 - t));
  const g = Math.round(255 * t);
  return `rgba(${r}, ${g}, 120, 0.6)`;
}

export default Correlations;


