import React, { useState, useEffect } from 'react';
import { User, TradeEntry } from '../types';
import { Plus, Trash2, Filter, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import MT5Dashboard from '../components/TradeJournal/MT5Dashboard';

interface TradeJournalProps {
  user: User;
}

const TradeJournal: React.FC<TradeJournalProps> = ({ user }) => {
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    symbol: '',
    asset_type: 'forex' as 'forex' | 'stocks' | 'crypto',
    entry_price: '',
    exit_price: '',
    position_size: '',
    position_type: 'long' as 'long' | 'short',
    entry_time: '',
    exit_time: '',
    notes: '',
    tags: '',
    strategy: '',
  });

  useEffect(() => {
    fetchTrades();
  }, []);

  const fetchTrades = () => {
    try {
      const storedTrades = localStorage.getItem('tradetime-trades');
      if (storedTrades) {
        setTrades(JSON.parse(storedTrades));
      }
    } catch (error: any) {
      toast.error('Error fetching trades');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const tradeData: TradeEntry = {
        id: Date.now().toString(),
        user_id: user.id,
        symbol: formData.symbol.toUpperCase(),
        asset_type: formData.asset_type,
        entry_price: parseFloat(formData.entry_price),
        exit_price: formData.exit_price ? parseFloat(formData.exit_price) : undefined,
        position_size: parseFloat(formData.position_size),
        position_type: formData.position_type,
        entry_time: formData.entry_time,
        exit_time: formData.exit_time || undefined,
        notes: formData.notes,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        strategy: formData.strategy,
        pnl: formData.exit_price ? calculatePnL() : undefined,
        created_at: new Date().toISOString(),
      };

      const updatedTrades = [tradeData, ...trades];
      localStorage.setItem('tradetime-trades', JSON.stringify(updatedTrades));
      setTrades(updatedTrades);

      toast.success('Trade logged successfully!');
      setShowForm(false);
      resetForm();
    } catch (error: any) {
      toast.error('Error logging trade');
    }
  };

  const calculatePnL = () => {
    const entry = parseFloat(formData.entry_price);
    const exit = parseFloat(formData.exit_price);
    const size = parseFloat(formData.position_size);
    
    if (formData.position_type === 'long') {
      return (exit - entry) * size;
    } else {
      return (entry - exit) * size;
    }
  };

  const resetForm = () => {
    setFormData({
      symbol: '',
      asset_type: 'forex',
      entry_price: '',
      exit_price: '',
      position_size: '',
      position_type: 'long',
      entry_time: '',
      exit_time: '',
      notes: '',
      tags: '',
      strategy: '',
    });
  };

  const deleteTrade = (tradeId: string) => {
    if (!window.confirm('Are you sure you want to delete this trade?')) return;

    try {
      const updatedTrades = trades.filter(trade => trade.id !== tradeId);
      localStorage.setItem('tradetime-trades', JSON.stringify(updatedTrades));
      setTrades(updatedTrades);
      toast.success('Trade deleted successfully!');
    } catch (error: any) {
      toast.error('Error deleting trade');
    }
  };

  const exportTrades = () => {
    const csvContent = [
      ['Symbol', 'Asset Type', 'Position Type', 'Entry Price', 'Exit Price', 'Position Size', 'P&L', 'Entry Time', 'Exit Time', 'Strategy', 'Tags', 'Notes'],
      ...trades.map(trade => [
        trade.symbol,
        trade.asset_type,
        trade.position_type,
        trade.entry_price,
        trade.exit_price || '',
        trade.position_size,
        trade.pnl || '',
        trade.entry_time,
        trade.exit_time || '',
        trade.strategy || '',
        trade.tags.join(', '),
        trade.notes || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trades-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredTrades = trades.filter(trade => {
    const matchesFilter = filter === 'all' || trade.asset_type === filter;
    const matchesSearch = trade.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        trade.strategy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        trade.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const stats = {
    totalTrades: trades.length,
    winningTrades: trades.filter(t => t.pnl && t.pnl > 0).length,
    totalPnL: trades.reduce((sum, t) => sum + (t.pnl || 0), 0),
    winRate: trades.length > 0 ? (trades.filter(t => t.pnl && t.pnl > 0).length / trades.length) * 100 : 0,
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
      {/* MT5 Integration Dashboard */}
      <MT5Dashboard 
        user={user}
        onConnectionChange={(connected) => {
          if (connected) {
            toast.success('Connected to MT5 successfully!');
          }
        }} 
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Trade Journal</h1>
          <p className="text-gray-400">Track and analyze your trading performance</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={exportTrades}
            className="flex items-center px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-white transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Log Trade
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-white">{stats.totalTrades}</div>
          <div className="text-sm text-gray-400">Total Trades</div>
        </div>
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-green-400">{stats.winningTrades}</div>
          <div className="text-sm text-gray-400">Winning Trades</div>
        </div>
        <div className="bg-dark-800 rounded-lg p-6">
          <div className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${stats.totalPnL.toFixed(2)}
          </div>
          <div className="text-sm text-gray-400">Total P&L</div>
        </div>
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="text-2xl font-bold text-blue-400">{stats.winRate.toFixed(1)}%</div>
          <div className="text-sm text-gray-400">Win Rate</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-dark-800 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
            >
              <option value="all">All Assets</option>
              <option value="forex">Forex</option>
              <option value="stocks">Stocks</option>
              <option value="crypto">Crypto</option>
            </select>
            <div className="relative">
              <input
                type="text"
                placeholder="Search trades..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 pl-10 bg-dark-700 border border-dark-600 rounded-md text-white placeholder-gray-400"
              />
              <Filter className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Trade Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-dark-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-4">Log New Trade</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Symbol</label>
                  <input
                    type="text"
                    value={formData.symbol}
                    onChange={(e) => setFormData({...formData, symbol: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Asset Type</label>
                  <select
                    value={formData.asset_type}
                    onChange={(e) => setFormData({...formData, asset_type: e.target.value as any})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  >
                    <option value="forex">Forex</option>
                    <option value="stocks">Stocks</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Entry Price</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={formData.entry_price}
                    onChange={(e) => setFormData({...formData, entry_price: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Exit Price</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={formData.exit_price}
                    onChange={(e) => setFormData({...formData, exit_price: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position Size</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.position_size}
                    onChange={(e) => setFormData({...formData, position_size: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position Type</label>
                  <select
                    value={formData.position_type}
                    onChange={(e) => setFormData({...formData, position_type: e.target.value as any})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  >
                    <option value="long">Long</option>
                    <option value="short">Short</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Entry Time</label>
                  <input
                    type="datetime-local"
                    value={formData.entry_time}
                    onChange={(e) => setFormData({...formData, entry_time: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Exit Time</label>
                  <input
                    type="datetime-local"
                    value={formData.exit_time}
                    onChange={(e) => setFormData({...formData, exit_time: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Strategy</label>
                <input
                  type="text"
                  value={formData.strategy}
                  onChange={(e) => setFormData({...formData, strategy: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  placeholder="e.g., Breakout, Scalping, Swing"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({...formData, tags: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  placeholder="e.g., EURUSD, London session, news"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  placeholder="Trade analysis, lessons learned..."
                />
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
                  Log Trade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trades List */}
      <div className="bg-dark-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Symbol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Entry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Exit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Size</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">P&L</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Strategy</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {filteredTrades.map((trade) => (
                <tr key={trade.id} className="hover:bg-dark-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{trade.symbol}</div>
                    <div className="text-sm text-gray-400">{trade.asset_type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      trade.position_type === 'long' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {trade.position_type.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    ${trade.entry_price}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {trade.exit_price ? `$${trade.exit_price}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {trade.position_size}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {trade.pnl ? (
                      <span className={`text-sm font-medium ${
                        trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        ${trade.pnl.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {trade.strategy || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => deleteTrade(trade.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredTrades.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400">No trades found</div>
            <button
              onClick={() => setShowForm(true)}
              className="mt-2 text-primary-400 hover:text-primary-300"
            >
              Log your first trade
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeJournal; 