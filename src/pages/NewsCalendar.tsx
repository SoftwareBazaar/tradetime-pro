import React, { useEffect, useState } from 'react';
import { User } from '../types';
import { fetchEconomicCalendar } from '../services/marketData';
import EnhancedNewsCalendar from '../components/News/EnhancedNewsCalendar';

interface Props {
  user: User;
}

const NewsCalendar: React.FC<Props> = () => {
  const [date] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const e = await fetchEconomicCalendar(date);
      setEvents(e || []);
    })();
  }, [date]);

  return (
    <div className="space-y-6">
      {/* Enhanced News Calendar */}
      <EnhancedNewsCalendar />

      {/* Original Calendar - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Legacy Economic Calendar</h2>

      <div className="bg-dark-800 rounded-lg p-6 flex flex-wrap gap-3">
        <input type="date" value={date} readOnly className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white" />
        <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white">
          <option value="all">All Impacts</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="bg-dark-800 rounded-lg p-6">
        {events.length === 0 ? (
          <div className="text-gray-400 text-sm">No events or API key not set.</div>
        ) : (
          <div className="space-y-3">
            {events
              .filter(ev => filter === 'all' || String(ev.Importance || ev.Impact || '').toLowerCase().includes(filter))
              .slice(0, 50)
              .map((ev, i) => (
                <div key={i} className="p-3 bg-dark-700 rounded">
                  <div className="flex items-center justify-between">
                    <div className="text-white font-medium">{ev.Event || ev.EventName}</div>
                    <span className={`text-xs px-2 py-1 rounded ${impactClass(String(ev.Importance || ev.Impact || ''))}`}>{ev.Importance || ev.Impact || '—'}</span>
                  </div>
                  <div className="text-sm text-gray-400">{ev.Country} • {ev.Date || ev.DateUtc}</div>
                  <div className="text-xs text-gray-500">Actual: {ev.Actual || '—'} • Forecast: {ev.Forecast || '—'} • Previous: {ev.Previous || '—'}</div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* MQL5 Embedded Calendar (Tradays) */}
      <div className="bg-dark-800 rounded-lg p-0 overflow-hidden">
        <div id="economicCalendarWidget" style={{ minHeight: 520 }} />
        <div className="ecw-copyright p-3 text-xs text-gray-500">
          <a href="https://www.mql5.com/?utm_source=calendar.widget&utm_medium=link&utm_term=economic.calendar&utm_content=visit.mql5.calendar&utm_campaign=202.calendar.widget" rel="noopener noreferrer nofollow" target="_blank">MQL5 Algo Trading Community</a>
        </div>
        <script async={true} data-type="calendar-widget" src="https://www.tradays.com/c/js/widgets/calendar/widget.js?v=14">
          {`{"width":"100%","height":"100%","mode":"2"}`}
        </script>
        </div>
      </div>
    </div>
  );
};

function impactClass(imp: string) {
  const v = imp.toLowerCase();
  if (v.includes('high')) return 'bg-red-500/20 text-red-400';
  if (v.includes('medium')) return 'bg-yellow-500/20 text-yellow-400';
  if (v.includes('low')) return 'bg-green-500/20 text-green-400';
  return 'bg-gray-500/20 text-gray-300';
}

export default NewsCalendar;


