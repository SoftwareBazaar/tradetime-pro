export interface User {
  id: string;
  email: string;
  timezone: string;
  subscription_tier: 'free' | 'pro';
  created_at: string;
}

export interface TradingSession {
  id: string;
  user_id: string;
  start_time: string;
  end_time?: string;
  breaks: Break[];
  total_time?: number;
  notes?: string;
  created_at: string;
}

export interface Break {
  id: string;
  session_id: string;
  start_time: string;
  end_time?: string;
  duration?: number;
}

export interface TradeEntry {
  id: string;
  user_id: string;
  symbol: string;
  asset_type: 'forex' | 'stocks' | 'crypto';
  entry_price: number;
  exit_price?: number;
  position_size: number;
  position_type: 'long' | 'short';
  entry_time: string;
  exit_time?: string;
  pnl?: number;
  notes?: string;
  tags: string[];
  strategy?: string;
  created_at: string;
}

export interface MarketSession {
  name: string;
  timezone: string;
  open_time: string;
  close_time: string;
  is_active: boolean;
  asset_type: 'forex' | 'stocks' | 'crypto';
}

export interface VolatilityAlert {
  id: string;
  user_id: string;
  type: 'market_open' | 'market_close' | 'volatility_spike' | 'custom';
  title: string;
  message: string;
  time: string;
  is_active: boolean;
  created_at: string;
}

export interface CalculatorResult {
  lot_size?: number;
  leverage?: number;
  risk_reward_ratio?: number;
  margin_required?: number;
  potential_profit?: number;
  potential_loss?: number;
} 