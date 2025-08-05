# TradeTime Pro

A comprehensive SaaS web application designed for traders to manage time-sensitive trading activities, monitor global sessions, track volatility, log trades, and access essential utilities.

## Features

### Core Features
- **Session & Time Management**: Real-time display of global market sessions with timezone adjustment
- **Trade Journal**: Comprehensive trade logging with performance analytics
- **Utility Calculators**: Lot size, leverage, risk/reward, and position size calculators
- **Volatility Alerts**: Custom alerts for market events and volatility spikes
- **Time Tracker**: Session and break tracking for optimal trading discipline

### Technical Stack
- **Frontend**: React with TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Routing**: React Router DOM

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tradetime-pro
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project
   - Get your project URL and anon key
   - Create a `.env` file in the root directory:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Set up the database schema:

Run the following SQL in your Supabase SQL editor:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  timezone TEXT DEFAULT 'UTC',
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trading_sessions table
CREATE TABLE trading_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  total_time INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create breaks table
CREATE TABLE breaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES trading_sessions(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  duration INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trade_entries table
CREATE TABLE trade_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  symbol TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('forex', 'stocks', 'crypto')),
  entry_price DECIMAL(10,6) NOT NULL,
  exit_price DECIMAL(10,6),
  position_size DECIMAL(10,2) NOT NULL,
  position_type TEXT NOT NULL CHECK (position_type IN ('long', 'short')),
  entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
  exit_time TIMESTAMP WITH TIME ZONE,
  pnl DECIMAL(10,2),
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  strategy TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create volatility_alerts table
CREATE TABLE volatility_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('market_open', 'market_close', 'volatility_spike', 'custom')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  time TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE volatility_alerts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own trading sessions" ON trading_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trading sessions" ON trading_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trading sessions" ON trading_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trading sessions" ON trading_sessions FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own breaks" ON breaks FOR SELECT USING (auth.uid() IN (SELECT user_id FROM trading_sessions WHERE id = session_id));
CREATE POLICY "Users can insert own breaks" ON breaks FOR INSERT WITH CHECK (auth.uid() IN (SELECT user_id FROM trading_sessions WHERE id = session_id));
CREATE POLICY "Users can update own breaks" ON breaks FOR UPDATE USING (auth.uid() IN (SELECT user_id FROM trading_sessions WHERE id = session_id));
CREATE POLICY "Users can delete own breaks" ON breaks FOR DELETE USING (auth.uid() IN (SELECT user_id FROM trading_sessions WHERE id = session_id));

CREATE POLICY "Users can view own trade entries" ON trade_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trade entries" ON trade_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trade entries" ON trade_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trade entries" ON trade_entries FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own alerts" ON volatility_alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own alerts" ON volatility_alerts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own alerts" ON volatility_alerts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own alerts" ON volatility_alerts FOR DELETE USING (auth.uid() = user_id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, timezone, subscription_tier)
  VALUES (NEW.id, NEW.email, 'UTC', 'free');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();
```

5. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page components
├── services/           # API and external service integrations
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and helpers
├── hooks/              # Custom React hooks
├── App.tsx             # Main application component
└── index.tsx           # Application entry point
```

## Features Overview

### Dashboard
- Real-time market session display
- Performance metrics overview
- Volatility period highlights
- Quick action buttons

### Trade Journal
- Comprehensive trade logging
- Performance analytics
- Trade filtering and search
- CSV export functionality

### Calculators
- Lot size calculator
- Leverage calculator
- Risk/reward calculator
- Position size calculator

### Alerts
- Custom volatility alerts
- Market session alerts
- Alert templates
- Alert management

### Time Tracker
- Session tracking
- Break management
- Time analytics
- Productivity insights

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Netlify
1. Push your code to GitHub
2. Connect your repository to Netlify
3. Add environment variables in Netlify dashboard
4. Deploy

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email support@tradetimepro.com or create an issue in the repository. 