import React, { useState, useEffect } from 'react';
import { User, VolatilityAlert } from '../types';
import { Plus, Bell, Trash2, Clock, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import AdvancedAlerts from '../components/Alerts/AdvancedAlerts';

interface AlertsProps {
  user: User;
}

const Alerts: React.FC<AlertsProps> = ({ user }) => {
  const [alerts, setAlerts] = useState<VolatilityAlert[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    type: 'custom' as 'market_open' | 'market_close' | 'volatility_spike' | 'custom',
    title: '',
    message: '',
    time: '',
    is_active: true,
  });

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = () => {
    try {
      const storedAlerts = localStorage.getItem('tradetime-alerts');
      if (storedAlerts) {
        setAlerts(JSON.parse(storedAlerts));
      }
    } catch (error: any) {
      toast.error('Error fetching alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const alertData: VolatilityAlert = {
        id: Date.now().toString(),
        user_id: user.id,
        type: formData.type,
        title: formData.title,
        message: formData.message,
        time: formData.time,
        is_active: formData.is_active,
        created_at: new Date().toISOString(),
      };

      const updatedAlerts = [alertData, ...alerts];
      localStorage.setItem('tradetime-alerts', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);

      toast.success('Alert created successfully!');
      setShowForm(false);
      resetForm();
    } catch (error: any) {
      toast.error('Error creating alert');
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'custom',
      title: '',
      message: '',
      time: '',
      is_active: true,
    });
  };

  const deleteAlert = (alertId: string) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return;

    try {
      const updatedAlerts = alerts.filter(alert => alert.id !== alertId);
      localStorage.setItem('tradetime-alerts', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);
      toast.success('Alert deleted successfully!');
    } catch (error: any) {
      toast.error('Error deleting alert');
    }
  };

  const toggleAlert = async (alertId: string, isActive: boolean) => {
    try {
      const updatedAlerts = alerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, is_active: !isActive }
          : alert
      );
      
      localStorage.setItem('tradetime-alerts', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);
      toast.success(`Alert ${!isActive ? 'enabled' : 'disabled'} successfully!`);
    } catch (error: any) {
      toast.error('Error updating alert');
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'market_open':
        return <Clock className="h-5 w-5 text-green-400" />;
      case 'market_close':
        return <Clock className="h-5 w-5 text-red-400" />;
      case 'volatility_spike':
        return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
      default:
        return <Bell className="h-5 w-5 text-blue-400" />;
    }
  };

  const getAlertTypeLabel = (type: string) => {
    switch (type) {
      case 'market_open':
        return 'Market Open';
      case 'market_close':
        return 'Market Close';
      case 'volatility_spike':
        return 'Volatility Spike';
      default:
        return 'Custom';
    }
  };

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'market_open':
        return 'bg-green-500/20 text-green-400';
      case 'market_close':
        return 'bg-red-500/20 text-red-400';
      case 'volatility_spike':
        return 'bg-yellow-500/20 text-yellow-400';
      default:
        return 'bg-blue-500/20 text-blue-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Advanced Alerts System */}
      <AdvancedAlerts />

      {/* Original Simple Alerts - Now Secondary */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Simple Alerts (Legacy)</h2>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Trading Alerts</h1>
          <p className="text-gray-400">Manage your volatility alerts and custom notifications</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Alert
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-white">{alerts.length}</div>
          <div className="text-sm text-gray-400">Total Alerts</div>
        </div>
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-green-400">
            {alerts.filter(a => a.is_active).length}
          </div>
          <div className="text-sm text-gray-400">Active Alerts</div>
        </div>
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-blue-400">
            {alerts.filter(a => a.type === 'volatility_spike').length}
          </div>
          <div className="text-sm text-gray-400">Volatility Alerts</div>
        </div>
      </div>

      {/* Alert Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-dark-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Create New Alert</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Alert Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                >
                  <option value="custom">Custom Alert</option>
                  <option value="market_open">Market Open</option>
                  <option value="market_close">Market Close</option>
                  <option value="volatility_spike">Volatility Spike</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  placeholder="Alert title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Message</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  placeholder="Alert message"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Time (Optional)</label>
                <input
                  type="datetime-local"
                  value={formData.time}
                  onChange={(e) => setFormData({...formData, time: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-300">
                  Active
                </label>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors"
                >
                  Create Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alerts List */}
      <div className="bg-dark-800 rounded-lg overflow-hidden">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Your Alerts</h2>
          {alerts.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <div className="text-gray-400">No alerts created yet</div>
              <button
                onClick={() => setShowForm(true)}
                className="mt-2 text-primary-400 hover:text-primary-300"
              >
                Create your first alert
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getAlertIcon(alert.type)}
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium text-white">{alert.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAlertTypeColor(alert.type)}`}>
                          {getAlertTypeLabel(alert.type)}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alert.is_active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {alert.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{alert.message}</p>
                      {alert.time && (
                        <p className="text-xs text-gray-500 mt-1">
                          Scheduled for: {new Date(alert.time).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleAlert(alert.id, alert.is_active)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        alert.is_active
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                      }`}
                    >
                      {alert.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Alert Templates */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Alert Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => {
              setFormData({
                type: 'market_open',
                title: 'London Market Open',
                message: 'London forex session is now open. High volatility expected.',
                time: '',
                is_active: true,
              });
              setShowForm(true);
            }}
            className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-left transition-colors"
          >
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="h-5 w-5 text-green-400" />
              <span className="font-medium text-white">London Open</span>
            </div>
            <p className="text-sm text-gray-400">Alert for London forex session opening</p>
          </button>

          <button
            onClick={() => {
              setFormData({
                type: 'market_open',
                title: 'New York Market Open',
                message: 'New York forex session is now open. Major currency pairs active.',
                time: '',
                is_active: true,
              });
              setShowForm(true);
            }}
            className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-left transition-colors"
          >
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="h-5 w-5 text-green-400" />
              <span className="font-medium text-white">New York Open</span>
            </div>
            <p className="text-sm text-gray-400">Alert for New York forex session opening</p>
          </button>

          <button
            onClick={() => {
              setFormData({
                type: 'volatility_spike',
                title: 'High Volatility Alert',
                message: 'Market volatility has increased significantly. Exercise caution.',
                time: '',
                is_active: true,
              });
              setShowForm(true);
            }}
            className="p-4 bg-dark-700 hover:bg-dark-600 rounded-lg text-left transition-colors"
          >
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
              <span className="font-medium text-white">Volatility Spike</span>
            </div>
            <p className="text-sm text-gray-400">Alert for high market volatility</p>
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Alerts; 