import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { User } from './types';
import { supabase } from './services/supabase';

// Components
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TradeJournal from './pages/TradeJournal';
import Calculators from './pages/Calculators';
import Alerts from './pages/Alerts';
import TimeTracker from './pages/TimeTracker';
import SessionAnalysis from './pages/SessionAnalysis';
import Signals from './pages/Signals';
import NewsCalendar from './pages/NewsCalendar';
import Correlations from './pages/Correlations';
import ProfitCalendar from './pages/ProfitCalendar';
import Technicals from './pages/Technicals';
import LiveFeed from './pages/LiveFeed';
import Strategies from './pages/Strategies';
import Login from './pages/Login';

// Loading component
const Loading = () => (
  <div className="min-h-screen bg-dark-900 flex items-center justify-center">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
  </div>
);

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Fetch user profile
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (error) {
            console.error('Error fetching profile:', error);
          } else if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
              timezone: profile.timezone || 'UTC',
              subscription_tier: profile.subscription_tier || 'free',
              created_at: profile.created_at
            });
          }
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          // Fetch user profile
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
              timezone: profile.timezone || 'UTC',
              subscription_tier: profile.subscription_tier || 'free',
              created_at: profile.created_at
            });
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <Loading />;
  }

  // Show login if no user
  if (!user) {
    return (
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#f8fafc',
                border: '1px solid #475569',
              },
            }}
          />
          
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    );
  }

  return (
    <Router>
      <div className="App">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #475569',
            },
          }}
        />
        
        <Routes>
          <Route 
            path="/" 
            element={<Navigate to="/dashboard" replace />} 
          />
          <Route 
            path="/login" 
            element={<Navigate to="/dashboard" replace />} 
          />
          <Route 
            path="/dashboard" 
            element={
              <Layout user={user!}>
                <Dashboard user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/journal" 
            element={
              <Layout user={user!}>
                <TradeJournal user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/calculators" 
            element={
              <Layout user={user!}>
                <Calculators />
              </Layout>
            } 
          />
          <Route 
            path="/alerts" 
            element={
              <Layout user={user!}>
                <Alerts user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/time-tracker" 
            element={
              <Layout user={user!}>
                <TimeTracker user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/analysis" 
            element={
              <Layout user={user!}>
                <SessionAnalysis user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/signals" 
            element={
              <Layout user={user!}>
                <Signals user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/news" 
            element={
              <Layout user={user!}>
                <NewsCalendar user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/correlations" 
            element={
              <Layout user={user!}>
                <Correlations user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/pnl-calendar" 
            element={
              <Layout user={user!}>
                <ProfitCalendar user={user!} />
              </Layout>
            } 
          />
          <Route 
            path="/technicals" 
            element={
              <Layout user={user!}>
                <Technicals />
              </Layout>
            } 
          />
          <Route 
            path="/live" 
            element={
              <Layout user={user!}>
                <LiveFeed />
              </Layout>
            } 
          />
          <Route 
            path="/strategies" 
            element={
              <Layout user={user!}>
                <Strategies />
              </Layout>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 