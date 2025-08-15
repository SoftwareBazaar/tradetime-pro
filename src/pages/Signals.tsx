import React, { useState } from 'react';
import { User } from '../types';
import { fetchOhlcv } from '../services/marketData';
import EnhancedSignals from '../components/Signals/EnhancedSignals';

interface Props {
  user: User;
}

const defaultSymbols = ['EURUSD', 'GBPUSD', 'USDJPY', 'BTCUSDT', 'AAPL'];

const Signals: React.FC<Props> = () => {
  const [symbols, setSymbols] = useState<string[]>(defaultSymbols);
  const [timeframe, setTimeframe] = useState<'5m' | '15m' | '1h' | '1d'>('15m');

  const [rows, setRows] = useState<any[]>([]);

  const generateSignals = async () => {
    const out: any[] = [];
    for (const sym of symbols) {
      const data = await fetchOhlcv(sym, timeframe, 200);
      if (data.length < 50) continue;
      const last = data[data.length - 1];
      out.push({
        pair: sym,
        strategy: 'Baseline',
        direction: '—',
        entry: last.c,
        stopLoss: null,
        takeProfit: null,
        confidence: 0,
        timeframe,
        validity: '—',
        timestamp: new Date(last.t).toISOString(),
      });
    }
    setRows(out);
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Signals System */}
      <EnhancedSignals />

      {/* Original Signals Generator - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Legacy Signal Generator</h2>

      <div className="bg-dark-800 rounded-lg p-6">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
          >
            <option value="5m">5m</option>
            <option value="15m">15m</option>
            <option value="1h">1h</option>
            <option value="1d">1d</option>
          </select>
          <input
            className="flex-1 min-w-[220px] px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
            placeholder="Add symbols comma-separated"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const input = (e.target as HTMLInputElement).value;
                const list = input.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
                if (list.length) setSymbols(list);
              }
            }}
          />
          <button onClick={generateSignals} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 rounded text-white text-sm">Generate</button>
        </div>
      </div>
      <div className="bg-dark-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Pair</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Strategy</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Direction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Entry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">SL</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">TP</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Conf.</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">TF</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Valid</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {rows.map((r) => (
                <tr key={`${r.pair}-${r.timestamp}`} className="hover:bg-dark-700">
                  <td className="px-6 py-3 text-sm text-white">{r.pair}</td>
                  <td className="px-6 py-3 text-sm text-gray-300">{r.strategy}</td>
                  <td className="px-6 py-3 text-sm text-gray-300">{r.direction}</td>
                  <td className="px-6 py-3 text-sm text-white">{r.entry}</td>
                  <td className="px-6 py-3 text-sm text-white">{r.stopLoss ?? '—'}</td>
                  <td className="px-6 py-3 text-sm text-white">{r.takeProfit ?? '—'}</td>
                  <td className="px-6 py-3 text-sm text-white">{r.confidence}%</td>
                  <td className="px-6 py-3 text-sm text-white">{r.timeframe}</td>
                  <td className="px-6 py-3 text-sm text-white">{r.validity}</td>
                  <td className="px-6 py-3 text-sm text-white">{new Date(r.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* API docs */}
        <div className="p-4 text-xs text-gray-400 border-t border-dark-700">
          API:
          <div>GET /api/signals/live → serves from `public/api/signals/live.json` in this build.</div>
          <div>GET /api/signals/history → serves from `public/api/signals/history.json`.</div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Signals;


