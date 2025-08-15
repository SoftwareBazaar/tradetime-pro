import React, { useEffect, useRef, useState } from 'react';
import { connectBinanceWs } from '../services/marketData';
import { useSocket } from '../hooks/useSocket';

const defaultSymbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT'];

const LiveFeed: React.FC = () => {
  const [symbols] = useState<string[]>(defaultSymbols);
  const [ticks, setTicks] = useState<Record<string, any>>({});
  const disconnectRef = useRef<() => void>();

  useEffect(() => {
    disconnectRef.current = connectBinanceWs(symbols, (payload) => {
      if (payload?.data?.s) {
        setTicks((prev) => ({ ...prev, [payload.data.s]: payload.data }));
      }
    });
    return () => {
      if (disconnectRef.current) disconnectRef.current();
    };
  }, [symbols]);

  // socket.io (server push)
  useSocket((window as any).__API_URL__ || 'http://localhost:4000', (type, msg) => {
    if (type === 'price_update' && msg?.symbol) {
      setTicks((prev) => ({ ...prev, [msg.symbol]: { s: msg.symbol, c: msg.last, h: msg.high, l: msg.low, o: msg.open } }));
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Live Feed</h1>
        <p className="text-gray-400">Real-time prices and activity</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {symbols.map((s) => {
          const t = ticks[s];
          const change = t ? ((parseFloat(t.c) - parseFloat(t.o)) / parseFloat(t.o)) * 100 : 0;
          return (
            <div key={s} className="p-4 bg-dark-800 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="text-white font-semibold">{s}</div>
                <div className={`text-sm ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>{change.toFixed(2)}%</div>
              </div>
              <div className="text-gray-300 mt-1 text-sm">Last: {t ? parseFloat(t.c).toFixed(2) : '—'}</div>
              <div className="text-gray-500 text-xs">High: {t ? parseFloat(t.h).toFixed(2) : '—'} • Low: {t ? parseFloat(t.l).toFixed(2) : '—'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LiveFeed;


