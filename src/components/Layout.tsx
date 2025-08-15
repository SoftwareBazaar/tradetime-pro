import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  BookOpen, 
  Calculator, 
  Clock, 
  Bell, 
  Menu, 
  X, 
  User,
  Crown,
  Activity,
  Calendar
} from 'lucide-react';
import { User as UserType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: UserType;
}

const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Trade Journal', href: '/journal', icon: BookOpen },
    { name: 'Calculators', href: '/calculators', icon: Calculator },
    { name: 'Time Tracker', href: '/time-tracker', icon: Clock },
    { name: 'Alerts', href: '/alerts', icon: Bell },
    { name: 'Analysis', href: '/analysis', icon: BarChart3 },
    { name: 'Signals', href: '/signals', icon: Bell },
    { name: 'News', href: '/news', icon: Clock },
    { name: 'Correlations', href: '/correlations', icon: Activity },
    { name: 'PnL Calendar', href: '/pnl-calendar', icon: Calendar },
    { name: 'Technicals', href: '/technicals', icon: Activity },
    { name: 'Live Feed', href: '/live', icon: Activity },
    { name: 'Strategies', href: '/strategies', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-dark-900/80" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-dark-800 p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-xl font-bold text-white">TradeTime Pro</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>
          
          <nav className="space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-dark-700 hover:text-white'
                  }`}
                >
                  <item.icon size={20} className="mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-dark-800 pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-6 mb-8">
            <h1 className="text-xl font-bold text-white">TradeTime Pro</h1>
          </div>
          
          <nav className="flex-1 px-6 space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-dark-700 hover:text-white'
                  }`}
                >
                  <item.icon size={20} className="mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-dark-800 border-b border-dark-700">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            
                          <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <User size={20} className="text-gray-400" />
                  <span className="text-sm text-gray-300">{user.email}</span>
                </div>
                <div className="flex items-center space-x-1">
                  {user.subscription_tier === 'pro' ? (
                    <Crown size={16} className="text-yellow-500" />
                  ) : null}
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    user.subscription_tier === 'pro' 
                      ? 'bg-yellow-500/20 text-yellow-500' 
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {user.subscription_tier === 'pro' ? 'Pro' : 'Free'}
                  </span>
                </div>
              </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout; 