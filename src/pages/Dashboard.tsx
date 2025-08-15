import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { MARKET_SESSIONS, isSessionActive, getVolatilityPeriods, formatTime } from '../utils/marketData';
import { TrendingUp, Clock, AlertTriangle, DollarSign, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import EnhancedLiveFeed from '../components/LiveFeed/EnhancedLiveFeed';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [volatilityPeriods] = useState(getVolatilityPeriods());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Mock performance data
  const performanceData = {
    totalTrades: 45,
    winRate: 68,
    totalPnL: 2450.75,
    avgTradeTime: 2.5,
    thisWeekPnL: 320.50,
    lastWeekPnL: -150.25,
  };

  const getSessionStatus = (session: typeof MARKET_SESSIONS[0]) => {
    const isActive = isSessionActive(session);
    return {
      isActive,
      status: isActive ? 'Open' : 'Closed',
      color: isActive ? 'text-green-400' : 'text-red-400',
      bgColor: isActive ? 'bg-green-500/20' : 'bg-red-500/20',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400">Welcome back, {user.email}</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <div className="text-right">
            <div className="text-sm text-gray-400">Current Time</div>
            <div className="text-xl font-mono text-white">{formatTime(currentTime)}</div>
          </div>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total P&L</p>
              <p className="text-2xl font-bold text-white">
                ${performanceData.totalPnL.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-green-400 mr-1" />
            <span className="text-green-400">+{performanceData.thisWeekPnL}</span>
            <span className="text-gray-400 ml-1">this week</span>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Activity className="h-6 w-6 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Win Rate</p>
              <p className="text-2xl font-bold text-white">{performanceData.winRate}%</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-dark-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full" 
                style={{ width: `${performanceData.winRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Clock className="h-6 w-6 text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Avg Trade Time</p>
              <p className="text-2xl font-bold text-white">{performanceData.avgTradeTime}h</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-400">Total Trades: {performanceData.totalTrades}</p>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Volatility Alerts</p>
              <p className="text-2xl font-bold text-white">{volatilityPeriods.length}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-400">Active periods</p>
          </div>
        </div>
      </div>

      {/* Market Sessions */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Market Sessions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MARKET_SESSIONS.map((session) => {
            const status = getSessionStatus(session);
            const sessionTime = new Date().toLocaleString('en-US', { 
              timeZone: session.timezone,
              hour12: false,
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <Link
                to={`/analysis?session=${encodeURIComponent(session.name)}&date=${new Date().toISOString().split('T')[0]}`}
                key={session.name}
                className={`block p-4 rounded-lg border transition-colors hover:border-primary-600 hover:bg-dark-700 ${
                  status.isActive 
                    ? 'border-green-500/30 bg-green-500/10' 
                    : 'border-dark-600 bg-dark-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-white">{session.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.color}`}>
                    {status.status}
                  </span>
                </div>
                <div className="text-sm text-gray-400">
                  <div>Local Time: {sessionTime}</div>
                  <div>Hours: {session.open_time} - {session.close_time}</div>
                  <div className="capitalize">{session.asset_type}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Volatility Alerts */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">High Volatility Periods</h2>
        <div className="space-y-3">
          {volatilityPeriods.map((period, index) => {
            const periodTime = new Date().toLocaleString('en-US', { 
              timeZone: period.timezone,
              hour12: false,
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div key={index} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    period.volatility === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                  <div>
                    <div className="font-medium text-white">{period.name}</div>
                    <div className="text-sm text-gray-400">{periodTime} ({period.timezone})</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-medium ${
                    period.volatility === 'high' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {period.volatility.toUpperCase()} Volatility
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Enhanced Live Feed */}
      <EnhancedLiveFeed />

      {/* Quick Actions */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="p-4 bg-primary-600 hover:bg-primary-700 rounded-lg text-white font-medium transition-colors">
            Start Trading Session
          </button>
          <button className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-white font-medium transition-colors">
            Log New Trade
          </button>
          <button className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-white font-medium transition-colors">
            Calculate Position Size
          </button>
          <button className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-white font-medium transition-colors">
            Set Alert
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 