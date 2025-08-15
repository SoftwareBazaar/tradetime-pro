# Authentication & MT5 Account Setup Guide

## Problem Fixed
The MT5 Dashboard was showing hardcoded demo account credentials instead of allowing users to log in with their actual accounts.

## Changes Made

### 1. Database Schema Updates
Run the SQL file `update-schema-mt5.sql` in your Supabase SQL editor to add MT5 credential storage:
- Added MT5 login, server, and connection status fields to user profiles
- Created MT5 accounts table for caching account information
- Added proper Row Level Security (RLS) policies

### 2. Authentication Flow Fixed
- **Before**: App bypassed authentication with a hardcoded demo user
- **After**: Proper authentication flow using Supabase Auth
- Users must now log in to access the application
- Login/signup forms work properly

### 3. MT5 Dashboard Improvements
- **Before**: Hardcoded demo credentials (login: 94703980, password: '4pTlZzV@')
- **After**: Users can enter their own MT5 credentials
- Credentials are saved to user profile (except password for security)
- Previously saved credentials are automatically loaded
- Connection status is tracked per user

## Next Steps for Users

### For New Users:
1. **Sign Up/Login**: Create an account or sign in at `/login`
2. **Navigate to Trade Journal**: Go to the Trade Journal page
3. **Enter MT5 Credentials**: In the MT5 Dashboard section, enter:
   - Your MT5 login number
   - Your MT5 password
   - Your MT5 server name (e.g., "YourBroker-Live", "YourBroker-Demo")
4. **Connect**: Click "Connect to MT5" to establish connection
5. **View Your Account**: See your actual account balance, equity, margin, etc.

### For Existing Demo Users:
1. **Clear Browser Data**: Clear localStorage to remove demo data
2. **Create Real Account**: Sign up with your email
3. **Enter Real Credentials**: Input your actual MT5 broker credentials
4. **Connect**: Your real account data will now be displayed

## Security Notes
- Passwords are NOT stored in the database for security
- Only login numbers and server names are saved
- Users must re-enter passwords each session
- All data is protected by Row Level Security (RLS)

## Database Setup Required
1. Run the SQL in `update-schema-mt5.sql` in your Supabase project
2. Ensure your Supabase environment variables are properly set:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`

## Testing
1. Start the application: `npm start`
2. You should be redirected to `/login`
3. Create a new account or use existing credentials
4. Navigate to Trade Journal to test MT5 connection

The system now properly handles user authentication and personalized MT5 account connections!
