import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database table names
export const TABLES = {
  PROFILES: 'profiles',
  TRADING_SESSIONS: 'trading_sessions',
  BREAKS: 'breaks',
  TRADE_ENTRIES: 'trade_entries',
  VOLATILITY_ALERTS: 'volatility_alerts',
} as const; 