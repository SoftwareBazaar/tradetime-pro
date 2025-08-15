import React, { useState, useEffect } from 'react';
import { Activity, TrendingUp, TrendingDown, DollarSign, Users, AlertCircle } from 'lucide-react';
import MT5Service, { MT5Account, MT5Connection } from '../../services/mt5Service';
import { supabase } from '../../services/supabase';
import { User } from '../../types';

interface MT5DashboardProps {
  user: User;
  onConnectionChange?: (connected: boolean) => void;
}

const MT5Dashboard: React.FC<MT5DashboardProps> = ({ user, onConnectionChange }) => {
  const [connection, setConnection] = useState<MT5Connection>({
    isConnected: false,
    account: null,
    lastUpdate: new Date().toISOString()
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [credentials, setCredentials] = useState({
    login: 0,
    password: '',
    server: ''
  });
  const [loadingCredentials, setLoadingCredentials] = useState(true);

  const mt5Service = MT5Service.getInstance();

  useEffect(() => {
    const loadUserCredentials = async () => {
      try {
        // Fetch user's MT5 credentials from profile
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('mt5_login, mt5_server, mt5_connected')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error loading MT5 credentials:', error);
        } else if (profile && profile.mt5_login) {
          setCredentials(prev => ({
            ...prev,
            login: profile.mt5_login,
            server: profile.mt5_server || '',
          }));

          // If user was previously connected and has credentials, attempt auto-connect
          if (profile.mt5_connected && profile.mt5_login && profile.mt5_server) {
            const currentConnection = mt5Service.getConnection();
            if (!currentConnection.isConnected) {
              // Don't auto-connect as we don't store passwords
              console.log('User has saved MT5 credentials but password required for connection');
            }
          }
        }
      } catch (error) {
        console.error('Error loading user MT5 credentials:', error);
      } finally {
        setLoadingCredentials(false);
      }
    };

    const currentConnection = mt5Service.getConnection();
    setConnection(currentConnection);
    onConnectionChange?.(currentConnection.isConnected);
    
    loadUserCredentials();
  }, [mt5Service, onConnectionChange, user.id]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // Validate credentials
      if (!credentials.login || !credentials.password || !credentials.server) {
        throw new Error('Please fill in all MT5 credentials');
      }

      const result = await mt5Service.connect(credentials);
      setConnection(result);
      onConnectionChange?.(result.isConnected);

      // If connection successful, save credentials to user profile (without password)
      if (result.isConnected) {
        try {
          const { error: updateError } = await supabase
            .from('profiles')
            .update({
              mt5_login: credentials.login,
              mt5_server: credentials.server,
              mt5_connected: true,
              mt5_last_connection: new Date().toISOString()
            })
            .eq('id', user.id);

          if (updateError) {
            console.error('Error saving MT5 credentials:', updateError);
          }
        } catch (error) {
          console.error('Error updating user profile:', error);
        }
      }
    } catch (error: any) {
      console.error('Connection failed:', error);
      setConnection(prev => ({
        ...prev,
        error: error.message
      }));
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await mt5Service.disconnect();
      const disconnectedState = {
        isConnected: false,
        account: null,
        lastUpdate: new Date().toISOString()
      };
      setConnection(disconnectedState);
      onConnectionChange?.(false);

      // Update connection status in profile
      try {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ mt5_connected: false })
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating disconnect status:', updateError);
        }
      } catch (error) {
        console.error('Error updating user profile:', error);
      }
    } catch (error) {
      console.error('Disconnect failed:', error);
    }
  };

  const formatCurrency = (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const getEquityColor = (account: MT5Account) => {
    if (account.equity > account.balance) return 'text-green-600';
    if (account.equity < account.balance) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="bg-dark-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Activity className="mr-3 h-6 w-6 text-primary-500" />
          MT5 Account Dashboard
        </h2>
        
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${connection.isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className={`text-sm font-medium ${connection.isConnected ? 'text-green-400' : 'text-red-400'}`}>
            {connection.isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {!connection.isConnected ? (
        <div className="space-y-4">
          {/* Connection Form */}
          <div className="bg-dark-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-white">Connect to MT5</h3>
            {loadingCredentials ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                <span className="ml-2 text-gray-300">Loading your saved credentials...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Login
                    </label>
                    <input
                      type="number"
                      value={credentials.login || ''}
                      onChange={(e) => setCredentials(prev => ({ ...prev, login: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter MT5 login"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={credentials.password}
                      onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Server
                    </label>
                    <input
                      type="text"
                      value={credentials.server}
                      onChange={(e) => setCredentials(prev => ({ ...prev, server: e.target.value }))}
                      className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="e.g., MetaQuotes-Demo"
                    />
                  </div>
                </div>
              </>
            )}
            
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="mt-4 w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConnecting ? 'Connecting...' : 'Connect to MT5'}
            </button>
            
            {connection.error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-3 flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-700">{connection.error}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Account Overview */}
          {connection.account && (
            <>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Account Overview</h3>
                  <button
                    onClick={handleDisconnect}
                    className="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Disconnect
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Account</p>
                    <p className="text-lg font-bold text-gray-900">{connection.account.login}</p>
                    <p className="text-xs text-gray-500">{connection.account.server}</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Leverage</p>
                    <p className="text-lg font-bold text-gray-900">1:{connection.account.leverage}</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Currency</p>
                    <p className="text-lg font-bold text-gray-900">{connection.account.currency}</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="text-lg font-bold text-gray-900">{connection.account.name}</p>
                  </div>
                </div>
              </div>

              {/* Financial Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <DollarSign className="h-8 w-8 text-blue-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Balance</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(connection.account.balance, connection.account.currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <TrendingUp className={`h-8 w-8 ${getEquityColor(connection.account)}`} />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Equity</p>
                      <p className={`text-lg font-bold ${getEquityColor(connection.account)}`}>
                        {formatCurrency(connection.account.equity, connection.account.currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-orange-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Margin</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(connection.account.margin, connection.account.currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <TrendingDown className="h-8 w-8 text-green-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Free Margin</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(connection.account.freeMargin, connection.account.currency)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Margin Level Indicator */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-lg font-semibold mb-2">Margin Level</h4>
                <div className="flex items-center">
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full ${
                        connection.account.margin > 0 
                          ? connection.account.equity / connection.account.margin > 2 
                            ? 'bg-green-500' 
                            : 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{
                        width: `${Math.min(100, (connection.account.equity / (connection.account.margin || 1)) * 10)}%`
                      }}
                    ></div>
                  </div>
                  <span className="ml-3 text-sm font-medium">
                    {connection.account.margin > 0 
                      ? `${Math.round((connection.account.equity / connection.account.margin) * 100)}%`
                      : 'N/A'
                    }
                  </span>
                </div>
              </div>

              {/* Last Update */}
              <div className="text-center text-sm text-gray-500">
                Last updated: {new Date(connection.lastUpdate).toLocaleString()}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MT5Dashboard;
