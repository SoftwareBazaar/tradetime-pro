import { MarketSession } from '../types';

// Major market sessions data
export const MARKET_SESSIONS: MarketSession[] = [
  // Forex Sessions
  {
    name: 'Tokyo (Forex)',
    timezone: 'Asia/Tokyo',
    open_time: '00:00',
    close_time: '09:00',
    is_active: false,
    asset_type: 'forex'
  },
  {
    name: 'London (Forex)',
    timezone: 'Europe/London',
    open_time: '08:00',
    close_time: '17:00',
    is_active: false,
    asset_type: 'forex'
  },
  {
    name: 'New York (Forex)',
    timezone: 'America/New_York',
    open_time: '13:00',
    close_time: '22:00',
    is_active: false,
    asset_type: 'forex'
  },
  // Stock Sessions
  {
    name: 'NYSE',
    timezone: 'America/New_York',
    open_time: '09:30',
    close_time: '16:00',
    is_active: false,
    asset_type: 'stocks'
  },
  {
    name: 'NASDAQ',
    timezone: 'America/New_York',
    open_time: '09:30',
    close_time: '16:00',
    is_active: false,
    asset_type: 'stocks'
  },
  {
    name: 'LSE',
    timezone: 'Europe/London',
    open_time: '08:00',
    close_time: '16:30',
    is_active: false,
    asset_type: 'stocks'
  },
  {
    name: 'TSE',
    timezone: 'Asia/Tokyo',
    open_time: '09:00',
    close_time: '15:30',
    is_active: false,
    asset_type: 'stocks'
  },
  // Crypto (always open)
  {
    name: 'Crypto Markets',
    timezone: 'UTC',
    open_time: '00:00',
    close_time: '23:59',
    is_active: true,
    asset_type: 'crypto'
  }
];

export const getCurrentTimeInTimezone = (timezone: string): Date => {
  return new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
};

export const isSessionActive = (session: MarketSession): boolean => {
  const now = getCurrentTimeInTimezone(session.timezone);
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const [openHour, openMin] = session.open_time.split(':').map(Number);
  const [closeHour, closeMin] = session.close_time.split(':').map(Number);
  
  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;
  
  if (session.asset_type === 'crypto') return true;
  
  return currentTime >= openTime && currentTime <= closeTime;
};

export const getVolatilityPeriods = () => {
  return [
    { name: 'London Open', time: '08:00', timezone: 'Europe/London', volatility: 'high' },
    { name: 'New York Open', time: '09:30', timezone: 'America/New_York', volatility: 'high' },
    { name: 'London Close', time: '17:00', timezone: 'Europe/London', volatility: 'medium' },
    { name: 'New York Close', time: '16:00', timezone: 'America/New_York', volatility: 'medium' },
    { name: 'Tokyo Open', time: '00:00', timezone: 'Asia/Tokyo', volatility: 'medium' },
  ];
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}; 