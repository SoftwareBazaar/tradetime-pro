-- SQL script to add MT5 credentials storage to user profiles
-- Run this in your Supabase SQL editor

-- Add MT5 credentials columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_login INTEGER;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_password_encrypted TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_server TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_investor_password_encrypted TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_connected BOOLEAN DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mt5_last_connection TIMESTAMP WITH TIME ZONE;

-- Create a table for MT5 account information cache
CREATE TABLE IF NOT EXISTS mt5_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  login INTEGER NOT NULL,
  server TEXT NOT NULL,
  name TEXT,
  balance DECIMAL(15,2),
  equity DECIMAL(15,2),
  margin DECIMAL(15,2),
  free_margin DECIMAL(15,2),
  leverage INTEGER,
  currency TEXT DEFAULT 'USD',
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, login, server)
);

-- Enable Row Level Security on new table
ALTER TABLE mt5_accounts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can only access their own MT5 accounts" ON mt5_accounts
  FOR ALL USING (auth.uid() = user_id);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_mt5_accounts_user_id ON mt5_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_mt5_login ON profiles(mt5_login);
