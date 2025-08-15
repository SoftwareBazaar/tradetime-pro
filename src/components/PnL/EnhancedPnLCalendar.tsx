import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, TrendingDown, DollarSign, Target, BarChart3 } from 'lucide-react';
import MT5Service from '../../services/mt5Service';

interface DailyPnL {
  date: string;
  openingBalance: number;
  closingBalance: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  trades: number;
  winRate: number;
  biggestWin: number;
  biggestLoss: number;
}

interface MonthlyStats {
  month: string;
  totalPnL: number;
  winDays: number;
  lossDays: number;
  bestDay: { date: string; pnl: number };
  worstDay: { date: string; pnl: number };
  avgDaily: number;
  maxDrawdown: number;
}

const EnhancedPnLCalendar: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [dailyPnL, setDailyPnL] = useState<DailyPnL[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats | null>(null);
  const [selectedDay, setSelectedDay] = useState<DailyPnL | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'chart'>('calendar');

  const mt5Service = MT5Service.getInstance();

  useEffect(() => {
    const connection = mt5Service.getConnection();
    setIsConnected(connection.isConnected);
    
    if (connection.isConnected) {
      fetchPnLData();
    }
  }, [selectedMonth]);

  const fetchPnLData = async () => {
    setIsLoading(true);
    try {
      const [year, month] = selectedMonth.split('-').map(Number);
      
      // Fetch monthly PnL data
      const monthlyData = await mt5Service.getMonthlyPnL(year, month);
      
      // Generate daily PnL data
      const dailyData: DailyPnL[] = [];
      const daysInMonth = new Date(year, month, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = `${selectedMonth}-${day.toString().padStart(2, '0')}`;
        const dayPnL = monthlyData.dailyPnL.find(d => d.date === date);
        
        if (dayPnL || day <= new Date().getDate()) {
          // Get detailed daily data
          const dailyDetails = await mt5Service.getDailyPnL(date);
          
          dailyData.push({
            date,
            openingBalance: dailyDetails.openingBalance,
            closingBalance: dailyDetails.closingBalance,
            realizedPnL: dailyDetails.realizedPnL,
            unrealizedPnL: dailyDetails.unrealizedPnL,
            totalPnL: dailyDetails.totalPnL,
            trades: dailyDetails.trades.length,
            winRate: dailyDetails.trades.length > 0 
              ? (dailyDetails.trades.filter(t => t.profit > 0).length / dailyDetails.trades.length) * 100 
              : 0,
            biggestWin: Math.max(...dailyDetails.trades.map(t => t.profit), 0),
            biggestLoss: Math.min(...dailyDetails.trades.map(t => t.profit), 0)
          });
        }
      }
      
      setDailyPnL(dailyData);
      
      // Calculate monthly statistics
      const stats: MonthlyStats = {
        month: selectedMonth,
        totalPnL: monthlyData.totalPnL,
        winDays: monthlyData.winDays,
        lossDays: monthlyData.lossDays,
        bestDay: monthlyData.bestDay,
        worstDay: monthlyData.worstDay,
        avgDaily: dailyData.length > 0 ? dailyData.reduce((sum, d) => sum + d.totalPnL, 0) / dailyData.length : 0,
        maxDrawdown: calculateMaxDrawdown(dailyData)
      };
      
      setMonthlyStats(stats);
      
    } catch (error) {
      console.error('Error fetching PnL data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateMaxDrawdown = (data: DailyPnL[]): number => {
    let maxDrawdown = 0;
    let peak = 0;
    let runningBalance = 10000; // Starting balance
    
    data.forEach(day => {
      runningBalance += day.totalPnL;
      if (runningBalance > peak) peak = runningBalance;
      const drawdown = ((peak - runningBalance) / peak) * 100;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });
    
    return maxDrawdown;
  };

  const getDayColor = (pnl: number): string => {
    if (pnl > 0) return 'bg-green-100 text-green-800 border-green-200';
    if (pnl < 0) return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getPnLIntensity = (pnl: number): string => {
    const intensity = Math.abs(pnl);
    if (intensity > 500) return pnl > 0 ? 'bg-green-600' : 'bg-red-600';
    if (intensity > 200) return pnl > 0 ? 'bg-green-500' : 'bg-red-500';
    if (intensity > 50) return pnl > 0 ? 'bg-green-400' : 'bg-red-400';
    if (intensity > 0) return pnl > 0 ? 'bg-green-300' : 'bg-red-300';
    return 'bg-gray-300';
  };

  const renderCalendarView = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const weeks = [];
    let currentWeek = [];
    
    // Add empty cells for days before the first day
    for (let i = 0; i < firstDay; i++) {
      currentWeek.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${selectedMonth}-${day.toString().padStart(2, '0')}`;
      const dayData = dailyPnL.find(d => d.date === date);
      
      currentWeek.push({ day, date, data: dayData });
      
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    // Add remaining empty cells
    while (currentWeek.length > 0 && currentWeek.length < 7) {
      currentWeek.push(null);
    }
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    return (
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Calendar Header */}
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center font-medium text-gray-700 border-r border-gray-200 last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar Body */}
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 border-b border-gray-200 last:border-b-0">
            {week.map((cell, cellIndex) => (
              <div
                key={cellIndex}
                className="h-24 border-r border-gray-200 last:border-r-0 p-1 relative cursor-pointer hover:bg-gray-50"
                onClick={() => cell?.data && setSelectedDay(cell.data)}
              >
                {cell && (
                  <>
                    <div className="text-sm font-medium text-gray-900 mb-1">{cell.day}</div>
                    {cell.data && (
                      <>
                        <div className={`text-xs px-2 py-1 rounded-full border ${getDayColor(cell.data.totalPnL)}`}>
                          ${cell.data.totalPnL.toFixed(0)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {cell.data.trades} trades
                        </div>
                        <div className={`absolute bottom-1 right-1 w-3 h-3 rounded-full ${getPnLIntensity(cell.data.totalPnL)}`}></div>
                      </>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  const renderChartView = () => {
    let cumulativePnL = 0;
    const chartData = dailyPnL.map(day => {
      cumulativePnL += day.totalPnL;
      return { ...day, cumulative: cumulativePnL };
    });

    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Cumulative P&L Chart</h3>
        <div className="h-64 flex items-end space-x-1">
          {chartData.map((day, index) => {
            const height = Math.abs(day.cumulative) / Math.max(...chartData.map(d => Math.abs(d.cumulative))) * 100;
            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center justify-end group"
                title={`${day.date}: $${day.totalPnL.toFixed(2)}`}
              >
                <div
                  className={`w-full transition-all duration-200 group-hover:opacity-80 ${
                    day.cumulative >= 0 ? 'bg-green-500' : 'bg-red-500'
                  }`}
                  style={{ height: `${height}%` }}
                ></div>
                <div className="text-xs text-gray-500 mt-1 transform rotate-45 origin-bottom-left">
                  {new Date(day.date).getDate()}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 text-center text-sm text-gray-600">
          Final P&L: ${cumulativePnL.toFixed(2)}
        </div>
      </div>
    );
  };

  if (!isConnected) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">MT5 Connection Required</h3>
          <p className="text-gray-600 mb-4">Connect to your MT5 account to view P&L calendar data.</p>
          <p className="text-sm text-blue-600">Go to Trade Journal to connect your MT5 account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Calendar className="mr-3 h-6 w-6 text-blue-600" />
          Enhanced P&L Calendar
        </h2>
        
        <div className="flex items-center space-x-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'calendar' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setViewMode('chart')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'chart' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Chart
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Statistics */}
      {monthlyStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-600">Total P&L</p>
                <p className={`text-2xl font-bold ${monthlyStats.totalPnL >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                  ${monthlyStats.totalPnL.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-green-600">Win Days</p>
                <p className="text-2xl font-bold text-green-900">{monthlyStats.winDays}</p>
                <p className="text-xs text-green-600">vs {monthlyStats.lossDays} loss days</p>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-orange-600">Avg Daily</p>
                <p className={`text-2xl font-bold ${monthlyStats.avgDaily >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                  ${monthlyStats.avgDaily.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <TrendingDown className="h-8 w-8 text-red-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-red-600">Max Drawdown</p>
                <p className="text-2xl font-bold text-red-900">{monthlyStats.maxDrawdown.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Calendar/Chart View */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading P&L data...</span>
        </div>
      ) : (
        viewMode === 'calendar' ? renderCalendarView() : renderChartView()
      )}

      {/* Best/Worst Days */}
      {monthlyStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
              <Target className="mr-2 h-5 w-5" />
              Best Trading Day
            </h3>
            <div className="text-3xl font-bold text-green-900 mb-1">
              ${monthlyStats.bestDay.pnl.toFixed(2)}
            </div>
            <div className="text-green-700">{monthlyStats.bestDay.date}</div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center">
              <TrendingDown className="mr-2 h-5 w-5" />
              Worst Trading Day
            </h3>
            <div className="text-3xl font-bold text-red-900 mb-1">
              ${monthlyStats.worstDay.pnl.toFixed(2)}
            </div>
            <div className="text-red-700">{monthlyStats.worstDay.date}</div>
          </div>
        </div>
      )}

      {/* Day Details Modal */}
      {selectedDay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Trading Day Details</h3>
              <button
                onClick={() => setSelectedDay(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Date</div>
                <div className="font-semibold">{selectedDay.date}</div>
              </div>
              <div className={`p-4 rounded-lg ${getDayColor(selectedDay.totalPnL)}`}>
                <div className="text-sm">Total P&L</div>
                <div className="text-2xl font-bold">${selectedDay.totalPnL.toFixed(2)}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Trades</div>
                <div className="font-semibold">{selectedDay.trades}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Win Rate</div>
                <div className="font-semibold">{selectedDay.winRate.toFixed(1)}%</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-sm text-green-600">Biggest Win</div>
                <div className="font-semibold text-green-800">${selectedDay.biggestWin.toFixed(2)}</div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="text-sm text-red-600">Biggest Loss</div>
                <div className="font-semibold text-red-800">${selectedDay.biggestLoss.toFixed(2)}</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600">Realized P&L</div>
                <div className="font-semibold text-blue-800">${selectedDay.realizedPnL.toFixed(2)}</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm text-purple-600">Unrealized P&L</div>
                <div className="font-semibold text-purple-800">${selectedDay.unrealizedPnL.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedPnLCalendar;
