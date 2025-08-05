import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { User } from './types';

// Components
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TradeJournal from './pages/TradeJournal';
import Calculators from './pages/Calculators';
import Alerts from './pages/Alerts';
import TimeTracker from './pages/TimeTracker';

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
    // Create a default user to bypass authentication
    const defaultUser: User = {
      id: 'default-user-id',
      email: 'demo@tradetimepro.com',
      timezone: 'UTC',
      subscription_tier: 'pro',
      created_at: new Date().toISOString()
    };
    
    setUser(defaultUser);
    setLoading(false);
  }, []);

  if (loading) {
    return <Loading />;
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
        </Routes>
      </div>
    </Router>
  );
}

export default App; 