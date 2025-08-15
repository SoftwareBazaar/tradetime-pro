import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { User } from '../types';
import { MARKET_SESSIONS } from '../utils/marketData';
import { fetchEconomicCalendar } from '../services/marketData';
import { fetchOhlcv } from '../services/marketData';

interface Props {
  user: User;
}

const SessionAnalysis: React.FC<Props> = ({ user }) => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const sessionName = params.get('session') || 'London (Forex)';
  const date = params.get('date') || new Date().toISOString().split('T')[0];

  const session = MARKET_SESSIONS.find(s => s.name === sessionName);
  const [events, setEvents] = useState<any[]>([]);
  const [symbol, setSymbol] = useState<string>('EURUSD');
  const [snapshot, setSnapshot] = useState<{ prevHigh?: number; prevLow?: number; bias?: string }>({});

  useEffect(() => {
    (async () => {
      const e = await fetchEconomicCalendar(date);
      setEvents(e || []);
    })();
  }, [date]);

  useEffect(() => {
    (async () => {
      const d = await fetchOhlcv(symbol, '1d', 30);
      if (d.length >= 2) {
        const prev = d[d.length - 2];
        const last = d[d.length - 1];
        const bias = last.c > last.o ? 'Bullish' : last.c < last.o ? 'Bearish' : 'Neutral';
        setSnapshot({ prevHigh: prev.h, prevLow: prev.l, bias });
      } else {
        setSnapshot({});
      }
    })();
  }, [symbol]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Session Analysis</h1>
          <p className="text-gray-400">{sessionName} • {date}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-dark-800 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <input
                className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              />
            </div>
          </div>
          <div className="bg-dark-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Overview</h2>
            {session ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                <div>Timezone: {session.timezone}</div>
                <div>Hours: {session.open_time} - {session.close_time}</div>
                <div>Asset: {session.asset_type}</div>
              </div>
            ) : (
              <div className="text-gray-400">Session not found</div>
            )}
          </div>

          <div className="bg-dark-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Technicals Snapshot</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 bg-dark-700 rounded">Bias: <span className="text-blue-300">{snapshot.bias || '—'}</span></div>
              <div className="p-3 bg-dark-700 rounded">Volatility: <span className="text-yellow-300">Normal</span></div>
              <div className="p-3 bg-dark-700 rounded">Prev High: <span className="text-gray-300">{snapshot.prevHigh?.toFixed(5) || '—'}</span></div>
              <div className="p-3 bg-dark-700 rounded">Prev Low: <span className="text-gray-300">{snapshot.prevLow?.toFixed(5) || '—'}</span></div>
            </div>
          </div>

          <div className="bg-dark-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Session Plan</h2>
            <ul className="list-disc ml-5 text-gray-300 text-sm space-y-2">
              <li>Identify key levels and pre-market bias</li>
              <li>Focus on top pairs for this session</li>
              <li>Avoid trading around high-impact news</li>
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-dark-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Related News</h2>
            {events.length === 0 ? (
              <div className="text-gray-400 text-sm">No events or missing API key.</div>
            ) : (
              <div className="space-y-3 text-sm">
                {events.slice(0, 6).map((ev: any, idx: number) => (
                  <div key={idx} className="p-3 bg-dark-700 rounded">
                    <div className="flex items-center justify-between">
                      <div className="text-white font-medium">{ev.Event || ev.EventName || 'Event'}</div>
                      <span className={`text-xs px-2 py-1 rounded ${impactClass(ev.Importance)}`}>{ev.Importance || ev.Impact || '—'}</span>
                    </div>
                    <div className="text-gray-400">{ev.Country || ev.Category || ''} • {ev.Date || ev.DateUtc || ''}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-dark-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Top Pairs</h2>
            <div className="text-gray-400 text-sm">EURUSD • GBPUSD • USDJPY</div>
          </div>
        </div>
      </div>
    </div>
  );
};

function impactClass(imp: string) {
  const v = (imp || '').toString().toLowerCase();
  if (v.includes('high')) return 'bg-red-500/20 text-red-400';
  if (v.includes('medium')) return 'bg-yellow-500/20 text-yellow-400';
  if (v.includes('low')) return 'bg-green-500/20 text-green-400';
  return 'bg-gray-500/20 text-gray-300';
}

export default SessionAnalysis;


