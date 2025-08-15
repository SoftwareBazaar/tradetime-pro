import React, { useMemo, useState } from 'react';
import { User } from '../types';
import EnhancedPnLCalendar from '../components/PnL/EnhancedPnLCalendar';

interface Props {
  user: User;
}

type DailyPnl = { [isoDate: string]: number };

const ProfitCalendar: React.FC<Props> = () => {
  const [daily, setDaily] = useState<DailyPnl>({});
  const [month, setMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const days = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const last = new Date(y, m, 0);
    const arr: Date[] = [];
    for (let d = 1; d <= last.getDate(); d++) arr.push(new Date(y, m - 1, d));
    return arr;
  }, [month]);

  const total = Object.values(daily).reduce((s, v) => s + v, 0);

  const onCsv = async (file?: File) => {
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length === 0) return;
    // naive: try to detect headers
    const header = lines[0].toLowerCase();
    const hasHeader = header.includes('date') && (header.includes('pnl') || header.includes('profit'));
    const dataLines = hasHeader ? lines.slice(1) : lines;
    const map: DailyPnl = {};
    for (const line of dataLines) {
      const cells = line.split(',');
      const dateStr = cells[0]?.trim();
      const pnlStr = cells[1]?.trim();
      if (!dateStr || !pnlStr) continue;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) continue;
      const key = d.toISOString().split('T')[0];
      const pnl = parseFloat(pnlStr);
      map[key] = (map[key] || 0) + (isFinite(pnl) ? pnl : 0);
    }
    setDaily(map);
  };

  const colorFor = (v: number) => {
    if (!isFinite(v) || v === 0) return 'bg-dark-700 text-gray-300';
    if (v > 0) return 'bg-green-500/20 text-green-300';
    return 'bg-red-500/20 text-red-300';
  };

  return (
    <div className="space-y-6">
      {/* Enhanced PnL Calendar with MT5 Integration */}
      <EnhancedPnLCalendar />

      {/* Original PnL Calendar - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Legacy PnL Calendar</h2>

      <div className="bg-dark-800 rounded-lg p-6 flex flex-wrap gap-3 items-center">
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white" />
        <input type="file" accept=".csv" onChange={(e) => onCsv(e.target.files?.[0] || undefined)} className="text-sm text-gray-300" />
        <div className="text-sm text-gray-400">Total: <span className={`${total >= 0 ? 'text-green-400' : 'text-red-400'}`}>${total.toFixed(2)}</span></div>
      </div>

      <div className="bg-dark-800 rounded-lg p-6">
        <div className="grid grid-cols-7 gap-2">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="text-xs text-gray-400 text-center">{d}</div>
          ))}
          {/* padding for first day */}
          {(() => {
            const pads = new Array(days[0]?.getDay() || 0).fill(0);
            return pads.map((_, i) => <div key={`pad-${i}`} />);
          })()}
          {days.map((d) => {
            const key = d.toISOString().split('T')[0];
            const pnl = daily[key] || 0;
            return (
              <div key={key} className={`p-2 rounded ${colorFor(pnl)} text-center`}>
                <div className="text-xs">{d.getDate()}</div>
                <div className="text-[10px]">{pnl === 0 ? '—' : `$${pnl.toFixed(0)}`}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-2">MT5/Alpaca/Binance Connection</h2>
        <div className="text-sm text-gray-400 space-y-2">
          <div>Connect your broker to sync PnL automatically. For MT5, we recommend using a server-side connector (MetaApi/MetaTrader gateway) to stream account history securely.</div>
          <ul className="list-disc ml-5">
            <li>MT5: Set up a connector, store credentials securely, stream positions and daily PnL</li>
            <li>Alpaca/Binance: Use API keys to pull trades and aggregate PnL per day</li>
            <li>CSV fallback: Export statements and upload above</li>
          </ul>
        </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitCalendar;


