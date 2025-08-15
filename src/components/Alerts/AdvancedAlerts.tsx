import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Edit, Target, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

interface Alert {
  id: string;
  symbol: string;
  type: 'price' | 'buy_order' | 'sell_order' | 'zone' | 'indicator';
  condition: 'above' | 'below' | 'equals' | 'cross_above' | 'cross_below';
  value: number;
  secondaryValue?: number; // For zones (upper/lower bounds)
  isActive: boolean;
  triggered: boolean;
  createdAt: string;
  triggeredAt?: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

interface AlertFormData {
  symbol: string;
  type: Alert['type'];
  condition: Alert['condition'];
  value: number;
  secondaryValue?: number;
  description: string;
  priority: Alert['priority'];
}

const AdvancedAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAlert, setEditingAlert] = useState<Alert | null>(null);
  const [formData, setFormData] = useState<AlertFormData>({
    symbol: 'EURUSD',
    type: 'price',
    condition: 'above',
    value: 1.0000,
    description: '',
    priority: 'medium'
  });

  const symbols = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'XAUUSD', 'XAGUSD', 'BTCUSD', 'ETHUSD'
  ];

  // Load alerts from localStorage on component mount
  useEffect(() => {
    const savedAlerts = localStorage.getItem('trading-alerts');
    if (savedAlerts) {
      setAlerts(JSON.parse(savedAlerts));
    }
  }, []);

  // Save alerts to localStorage whenever alerts change
  useEffect(() => {
    localStorage.setItem('trading-alerts', JSON.stringify(alerts));
  }, [alerts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingAlert) {
      // Update existing alert
      setAlerts(prev => prev.map(alert => 
        alert.id === editingAlert.id 
          ? { ...alert, ...formData, triggered: false, triggeredAt: undefined }
          : alert
      ));
      setEditingAlert(null);
    } else {
      // Create new alert
      const newAlert: Alert = {
        id: Date.now().toString(),
        ...formData,
        isActive: true,
        triggered: false,
        createdAt: new Date().toISOString()
      };
      setAlerts(prev => [...prev, newAlert]);
    }

    setShowForm(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      symbol: 'EURUSD',
      type: 'price',
      condition: 'above',
      value: 1.0000,
      description: '',
      priority: 'medium'
    });
  };

  const handleEdit = (alert: Alert) => {
    setEditingAlert(alert);
    setFormData({
      symbol: alert.symbol,
      type: alert.type,
      condition: alert.condition,
      value: alert.value,
      secondaryValue: alert.secondaryValue,
      description: alert.description,
      priority: alert.priority
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const toggleAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, isActive: !alert.isActive } : alert
    ));
  };

  const getAlertTypeIcon = (type: Alert['type']) => {
    switch (type) {
      case 'price': return <Target className="h-4 w-4" />;
      case 'buy_order': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'sell_order': return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'zone': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'indicator': return <Bell className="h-4 w-4 text-blue-600" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: Alert['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-900/30 text-red-300 border-red-500';
      case 'medium': return 'bg-yellow-900/30 text-yellow-300 border-yellow-500';
      case 'low': return 'bg-green-900/30 text-green-300 border-green-500';
      default: return 'bg-gray-900/30 text-gray-300 border-gray-500';
    }
  };

  const formatCondition = (condition: Alert['condition']) => {
    switch (condition) {
      case 'above': return 'Above';
      case 'below': return 'Below';
      case 'equals': return 'Equals';
      case 'cross_above': return 'Crosses Above';
      case 'cross_below': return 'Crosses Below';
      default: return condition;
    }
  };

  const activeAlerts = alerts.filter(alert => alert.isActive && !alert.triggered);
  const triggeredAlerts = alerts.filter(alert => alert.triggered);

  return (
    <div className="bg-dark-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Bell className="mr-3 h-6 w-6 text-primary-500" />
          Advanced Alerts
        </h2>
        
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Alert
        </button>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <Bell className="h-8 w-8 text-primary-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-primary-400">Active Alerts</p>
              <p className="text-2xl font-bold text-white">{activeAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <Target className="h-8 w-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-green-400">Triggered Today</p>
              <p className="text-2xl font-bold text-white">{triggeredAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-orange-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-orange-400">High Priority</p>
              <p className="text-2xl font-bold text-white">
                {alerts.filter(a => a.priority === 'high' && a.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Alerts */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-4 text-white">Active Alerts</h3>
        {activeAlerts.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Bell className="mx-auto h-12 w-12 text-gray-500 mb-4" />
            <p>No active alerts. Create your first alert to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeAlerts.map(alert => (
              <div
                key={alert.id}
                className="border border-dark-600 bg-dark-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getAlertTypeIcon(alert.type)}
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-lg text-white">{alert.symbol}</span>
                        <span className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor(alert.priority)}`}>
                          {alert.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">
                        {formatCondition(alert.condition)} {alert.value}
                        {alert.secondaryValue && ` - ${alert.secondaryValue}`}
                      </p>
                      {alert.description && (
                        <p className="text-sm text-gray-500 mt-1">{alert.description}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(alert)}
                      className="text-primary-400 hover:text-primary-300"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleAlert(alert.id)}
                      className="text-yellow-400 hover:text-yellow-300"
                    >
                      <AlertTriangle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(alert.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-dark-800 border border-dark-600 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4 text-white">
              {editingAlert ? 'Edit Alert' : 'Create New Alert'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Symbol
                </label>
                <select
                  value={formData.symbol}
                  onChange={(e) => setFormData(prev => ({ ...prev, symbol: e.target.value }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {symbols.map(symbol => (
                    <option key={symbol} value={symbol} className="bg-dark-700 text-white">{symbol}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Alert Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Alert['type'] }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="price" className="bg-dark-700 text-white">Price Alert</option>
                  <option value="buy_order" className="bg-dark-700 text-white">Buy Order Zone</option>
                  <option value="sell_order" className="bg-dark-700 text-white">Sell Order Zone</option>
                  <option value="zone" className="bg-dark-700 text-white">Support/Resistance Zone</option>
                  <option value="indicator" className="bg-dark-700 text-white">Technical Indicator</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Condition
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value as Alert['condition'] }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="above" className="bg-dark-700 text-white">Above</option>
                  <option value="below" className="bg-dark-700 text-white">Below</option>
                  <option value="equals" className="bg-dark-700 text-white">Equals</option>
                  <option value="cross_above" className="bg-dark-700 text-white">Crosses Above</option>
                  <option value="cross_below" className="bg-dark-700 text-white">Crosses Below</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Target Value
                </label>
                <input
                  type="number"
                  step="0.00001"
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: parseFloat(e.target.value) }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              {formData.type === 'zone' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Secondary Value (Zone Upper/Lower)
                  </label>
                  <input
                    type="number"
                    step="0.00001"
                    value={formData.secondaryValue || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      secondaryValue: e.target.value ? parseFloat(e.target.value) : undefined 
                    }))}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as Alert['priority'] }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="low" className="bg-dark-700 text-white">Low</option>
                  <option value="medium" className="bg-dark-700 text-white">Medium</option>
                  <option value="high" className="bg-dark-700 text-white">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 text-white placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Add a description for this alert..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700"
                >
                  {editingAlert ? 'Update Alert' : 'Create Alert'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAlert(null);
                    resetForm();
                  }}
                  className="flex-1 bg-dark-600 text-gray-300 py-2 px-4 rounded-md hover:bg-dark-500 border border-dark-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedAlerts;
