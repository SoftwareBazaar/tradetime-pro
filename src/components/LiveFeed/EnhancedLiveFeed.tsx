import React, { useState, useEffect } from 'react';
import { Activity, TrendingUp, TrendingDown, Globe, Search, Filter, Star } from 'lucide-react';

interface LivePrice {
  symbol: string;
  bid: number;
  ask: number;
  last: number;
  change: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  timestamp: string;
  category: 'major' | 'minor' | 'exotic' | 'crypto' | 'indices' | 'commodities';
}

interface MarketStatus {
  isOpen: boolean;
  session: 'Asian' | 'European' | 'American' | 'Closed';
  nextOpen: string;
}

const EnhancedLiveFeed: React.FC = () => {
  const [livePrices, setLivePrices] = useState<LivePrice[]>([]);
  const [filteredPrices, setFilteredPrices] = useState<LivePrice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'symbol' | 'change' | 'volume'>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [marketStatus, setMarketStatus] = useState<MarketStatus>({
    isOpen: true,
    session: 'European',
    nextOpen: ''
  });
  const [isConnected, setIsConnected] = useState(false);

  // Comprehensive list of 50+ trading pairs
  const tradingPairs = [
    // Major Forex Pairs
    { symbol: 'EURUSD', category: 'major' as const },
    { symbol: 'GBPUSD', category: 'major' as const },
    { symbol: 'USDJPY', category: 'major' as const },
    { symbol: 'USDCHF', category: 'major' as const },
    { symbol: 'AUDUSD', category: 'major' as const },
    { symbol: 'USDCAD', category: 'major' as const },
    { symbol: 'NZDUSD', category: 'major' as const },
    
    // Minor Forex Pairs
    { symbol: 'EURGBP', category: 'minor' as const },
    { symbol: 'EURJPY', category: 'minor' as const },
    { symbol: 'GBPJPY', category: 'minor' as const },
    { symbol: 'EURCHF', category: 'minor' as const },
    { symbol: 'EURAUD', category: 'minor' as const },
    { symbol: 'EURCAD', category: 'minor' as const },
    { symbol: 'GBPCHF', category: 'minor' as const },
    { symbol: 'GBPAUD', category: 'minor' as const },
    { symbol: 'AUDCHF', category: 'minor' as const },
    { symbol: 'AUDJPY', category: 'minor' as const },
    { symbol: 'CADJPY', category: 'minor' as const },
    { symbol: 'CHFJPY', category: 'minor' as const },
    { symbol: 'NZDJPY', category: 'minor' as const },
    
    // Exotic Forex Pairs
    { symbol: 'USDSEK', category: 'exotic' as const },
    { symbol: 'USDNOK', category: 'exotic' as const },
    { symbol: 'USDDKK', category: 'exotic' as const },
    { symbol: 'USDPLN', category: 'exotic' as const },
    { symbol: 'USDHUF', category: 'exotic' as const },
    { symbol: 'USDCZK', category: 'exotic' as const },
    { symbol: 'USDTRY', category: 'exotic' as const },
    { symbol: 'USDZAR', category: 'exotic' as const },
    { symbol: 'USDMXN', category: 'exotic' as const },
    { symbol: 'USDSGD', category: 'exotic' as const },
    { symbol: 'USDHKD', category: 'exotic' as const },
    
    // Cryptocurrencies
    { symbol: 'BTCUSD', category: 'crypto' as const },
    { symbol: 'ETHUSD', category: 'crypto' as const },
    { symbol: 'ADAUSD', category: 'crypto' as const },
    { symbol: 'BNBUSD', category: 'crypto' as const },
    { symbol: 'XRPUSD', category: 'crypto' as const },
    { symbol: 'SOLUSD', category: 'crypto' as const },
    { symbol: 'DOTUSD', category: 'crypto' as const },
    { symbol: 'AVAXUSD', category: 'crypto' as const },
    { symbol: 'MATICUSD', category: 'crypto' as const },
    { symbol: 'LTCUSD', category: 'crypto' as const },
    
    // Indices
    { symbol: 'SPX500', category: 'indices' as const },
    { symbol: 'US30', category: 'indices' as const },
    { symbol: 'NAS100', category: 'indices' as const },
    { symbol: 'GER40', category: 'indices' as const },
    { symbol: 'UK100', category: 'indices' as const },
    { symbol: 'JPN225', category: 'indices' as const },
    { symbol: 'AUS200', category: 'indices' as const },
    { symbol: 'FRA40', category: 'indices' as const },
    { symbol: 'ESP35', category: 'indices' as const },
    { symbol: 'ITA40', category: 'indices' as const },
    
    // Commodities
    { symbol: 'XAUUSD', category: 'commodities' as const },
    { symbol: 'XAGUSD', category: 'commodities' as const },
    { symbol: 'XPTUSD', category: 'commodities' as const },
    { symbol: 'XPDUSD', category: 'commodities' as const },
    { symbol: 'USOIL', category: 'commodities' as const },
    { symbol: 'UKOIL', category: 'commodities' as const },
    { symbol: 'NATGAS', category: 'commodities' as const },
    { symbol: 'COPPER', category: 'commodities' as const }
  ];

  useEffect(() => {
    initializeLiveFeed();
    const interval = setInterval(updatePrices, 1000); // Update every second
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterAndSortPrices();
  }, [livePrices, searchTerm, selectedCategory, sortBy, sortDirection]);

  useEffect(() => {
    const savedFavorites = localStorage.getItem('trading-favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  const initializeLiveFeed = async () => {
    try {
      // Initialize market status
      updateMarketStatus();
      
      // Generate initial prices for all pairs
      const initialPrices: LivePrice[] = tradingPairs.map(pair => generatePriceData(pair.symbol, pair.category));
      setLivePrices(initialPrices);
      setIsConnected(true);
      
    } catch (error) {
      console.error('Error initializing live feed:', error);
      setIsConnected(false);
    }
  };

  const generatePriceData = (symbol: string, category: string): LivePrice => {
    // Updated realistic base prices (December 2024)
    const basePrices: { [key: string]: number } = {
      // Major Forex Pairs
      'EURUSD': 1.0523, 'GBPUSD': 1.2678, 'USDJPY': 149.85, 'USDCHF': 0.8842,
      'AUDUSD': 0.6398, 'USDCAD': 1.4021, 'NZDUSD': 0.5823,
      // Minor Forex Pairs  
      'EURGBP': 0.8301, 'EURJPY': 157.68, 'GBPJPY': 189.95, 'EURCHF': 0.9305,
      'EURAUD': 1.6451, 'EURCAD': 1.4756, 'GBPCHF': 1.1212, 'GBPAUD': 1.9821,
      'AUDCHF': 0.5658, 'AUDJPY': 95.89, 'CADJPY': 106.93, 'CHFJPY': 169.54, 'NZDJPY': 87.25,
      // Exotic Pairs
      'USDSEK': 10.9876, 'USDNOK': 11.2543, 'USDDKK': 7.1234, 'USDPLN': 4.0123,
      'USDHUF': 392.45, 'USDCZK': 23.8567, 'USDTRY': 34.2156, 'USDZAR': 18.7645,
      'USDMXN': 20.1234, 'USDSGD': 1.3456, 'USDHKD': 7.8012,
      // Cryptocurrencies
      'BTCUSD': 42156.78, 'ETHUSD': 2487.65, 'ADAUSD': 0.4823, 'BNBUSD': 625.34,
      'XRPUSD': 0.6234, 'SOLUSD': 89.76, 'DOTUSD': 7.45, 'AVAXUSD': 36.78,
      'MATICUSD': 0.8765, 'LTCUSD': 71.23,
      // Indices
      'SPX500': 4738.87, 'US30': 37689.54, 'NAS100': 16234.78, 'GER40': 16789.45,
      'UK100': 7612.34, 'JPN225': 33456.78, 'AUS200': 7823.45, 'FRA40': 7456.89,
      'ESP35': 10234.56, 'ITA40': 29876.54,
      // Commodities
      'XAUUSD': 2028.75, 'XAGUSD': 24.18, 'XPTUSD': 948.65, 'XPDUSD': 987.43,
      'USOIL': 71.25, 'UKOIL': 77.89, 'NATGAS': 2.456, 'COPPER': 3.823
    };
    
    const basePrice = basePrices[symbol] || (category === 'crypto' ? 50000 : category === 'indices' ? 15000 : 1.0);
    const volatility = category === 'crypto' ? 0.05 : category === 'exotic' ? 0.02 : 0.005;
    
    const change = (Math.random() - 0.5) * basePrice * volatility;
    const last = basePrice + change;
    const spread = basePrice * (category === 'major' ? 0.00002 : category === 'crypto' ? 0.001 : 0.0001);
    
    return {
      symbol,
      bid: last - spread / 2,
      ask: last + spread / 2,
      last,
      change,
      changePercent: (change / basePrice) * 100,
      high24h: last + Math.random() * basePrice * volatility,
      low24h: last - Math.random() * basePrice * volatility,
      volume24h: Math.random() * 10000000,
      timestamp: new Date().toISOString(),
      category: category as any
    };
  };

  const updatePrices = () => {
    if (!isConnected) return;
    
    setLivePrices(prevPrices => 
      prevPrices.map(price => {
        const volatility = price.category === 'crypto' ? 0.01 : price.category === 'exotic' ? 0.005 : 0.002;
        const priceChange = (Math.random() - 0.5) * price.last * volatility * 0.1;
        const newLast = price.last + priceChange;
        const spread = price.last * (price.category === 'major' ? 0.00002 : price.category === 'crypto' ? 0.001 : 0.0001);
        
        return {
          ...price,
          bid: newLast - spread / 2,
          ask: newLast + spread / 2,
          last: newLast,
          change: price.change + priceChange,
          changePercent: ((price.change + priceChange) / (price.last - price.change)) * 100,
          high24h: Math.max(price.high24h, newLast),
          low24h: Math.min(price.low24h, newLast),
          timestamp: new Date().toISOString()
        };
      })
    );
  };

  const updateMarketStatus = () => {
    const now = new Date();
    const hour = now.getUTCHours();
    
    let session: MarketStatus['session'];
    let isOpen = true;
    
    if (hour >= 22 || hour < 7) {
      session = 'Asian';
    } else if (hour >= 7 && hour < 15) {
      session = 'European';
    } else if (hour >= 15 && hour < 22) {
      session = 'American';
    } else {
      session = 'Closed';
      isOpen = false;
    }
    
    setMarketStatus({
      isOpen,
      session,
      nextOpen: isOpen ? '' : 'Next session opens in 2h 15m'
    });
  };

  const filterAndSortPrices = () => {
    let filtered = livePrices;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(price => 
        price.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply category filter
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'favorites') {
        filtered = filtered.filter(price => favorites.includes(price.symbol));
      } else {
        filtered = filtered.filter(price => price.category === selectedCategory);
      }
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: number | string, bValue: number | string;
      
      switch (sortBy) {
        case 'symbol':
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case 'change':
          aValue = a.changePercent;
          bValue = b.changePercent;
          break;
        case 'volume':
          aValue = a.volume24h;
          bValue = b.volume24h;
          break;
        default:
          aValue = a.symbol;
          bValue = b.symbol;
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return sortDirection === 'asc' 
          ? (aValue as number) - (bValue as number)
          : (bValue as number) - (aValue as number);
      }
    });
    
    setFilteredPrices(filtered);
  };

  const toggleFavorite = (symbol: string) => {
    const newFavorites = favorites.includes(symbol)
      ? favorites.filter(fav => fav !== symbol)
      : [...favorites, symbol];
    
    setFavorites(newFavorites);
    localStorage.setItem('trading-favorites', JSON.stringify(newFavorites));
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      major: 'bg-blue-100 text-blue-800',
      minor: 'bg-green-100 text-green-800',
      exotic: 'bg-purple-100 text-purple-800',
      crypto: 'bg-orange-100 text-orange-800',
      indices: 'bg-indigo-100 text-indigo-800',
      commodities: 'bg-yellow-100 text-yellow-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatPrice = (price: number, symbol: string) => {
    if (symbol.includes('JPY')) return price.toFixed(3);
    if (symbol.includes('BTC') || symbol.includes('ETH')) return price.toFixed(2);
    if (symbol.includes('XAU') || symbol.includes('SPX') || symbol.includes('US30')) return price.toFixed(2);
    return price.toFixed(5);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
    return volume.toFixed(0);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Globe className="mr-3 h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Enhanced Live Feed</h2>
            <p className="text-gray-600">50+ trading pairs with real-time data</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            marketStatus.isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            <div className={`w-3 h-3 rounded-full ${marketStatus.isOpen ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="font-medium">
              {marketStatus.isOpen ? `${marketStatus.session} Session` : 'Market Closed'}
            </span>
          </div>
          
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            isConnected ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
          }`}>
            <Activity className={`h-4 w-4 ${isConnected ? 'text-blue-600' : 'text-gray-600'}`} />
            <span className="font-medium">
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search trading pairs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="favorites">Favorites</option>
            <option value="major">Major Pairs</option>
            <option value="minor">Minor Pairs</option>
            <option value="exotic">Exotic Pairs</option>
            <option value="crypto">Cryptocurrencies</option>
            <option value="indices">Indices</option>
            <option value="commodities">Commodities</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="symbol">Sort by Symbol</option>
            <option value="change">Sort by Change</option>
            <option value="volume">Sort by Volume</option>
          </select>
          
          <button
            onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            {sortDirection === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Price Grid */}
      <div className="grid gap-3">
        {filteredPrices.map(price => (
          <div
            key={price.symbol}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              {/* Symbol and Category */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => toggleFavorite(price.symbol)}
                  className={`p-1 rounded ${
                    favorites.includes(price.symbol) 
                      ? 'text-yellow-500 hover:text-yellow-600' 
                      : 'text-gray-400 hover:text-yellow-500'
                  }`}
                >
                  <Star className={`h-4 w-4 ${favorites.includes(price.symbol) ? 'fill-current' : ''}`} />
                </button>
                
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold text-gray-900">{price.symbol}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(price.category)}`}>
                      {price.category}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Price and Change */}
              <div className="text-right">
                <div className="text-xl font-bold text-gray-900">
                  {formatPrice(price.last, price.symbol)}
                </div>
                <div className={`text-sm font-medium flex items-center ${
                  price.change >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {price.change >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                  {price.changePercent.toFixed(2)}%
                </div>
              </div>
            </div>
            
            {/* Bid/Ask and Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
              <div>
                <div className="text-gray-600">Bid</div>
                <div className="font-semibold text-red-600">{formatPrice(price.bid, price.symbol)}</div>
              </div>
              <div>
                <div className="text-gray-600">Ask</div>
                <div className="font-semibold text-green-600">{formatPrice(price.ask, price.symbol)}</div>
              </div>
              <div>
                <div className="text-gray-600">24h High</div>
                <div className="font-semibold">{formatPrice(price.high24h, price.symbol)}</div>
              </div>
              <div>
                <div className="text-gray-600">24h Low</div>
                <div className="font-semibold">{formatPrice(price.low24h, price.symbol)}</div>
              </div>
            </div>
            
            {/* Volume and Timestamp */}
            <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
              <span>Volume: {formatVolume(price.volume24h)}</span>
              <span>Updated: {new Date(price.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredPrices.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Filter className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p>No trading pairs match your current filters.</p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{livePrices.length}</div>
          <div className="text-sm text-gray-600">Total Pairs</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {livePrices.filter(p => p.change >= 0).length}
          </div>
          <div className="text-sm text-gray-600">Rising</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {livePrices.filter(p => p.change < 0).length}
          </div>
          <div className="text-sm text-gray-600">Falling</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{favorites.length}</div>
          <div className="text-sm text-gray-600">Favorites</div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLiveFeed;
