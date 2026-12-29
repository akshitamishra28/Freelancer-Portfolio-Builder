import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { apiRequest, getToken, removeToken, setToken } from './api';
import PortfolioPage from './pages/PortfolioPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  // Check if a saved JWT token is still valid when the app loads
  useEffect(() => {
    async function verifySession() {
      const token = getToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const data = await apiRequest('/api/auth/me');
        setUser(data.user);
      } catch {
        removeToken();
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    verifySession();
  }, []);

  const handleAuthSuccess = (token, userData) => {
    setToken(token);
    setUser(userData);
    navigate('/dashboard', { replace: true });
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<PortfolioPage user={user} onLogout={handleLogout} />}
      />
      <Route
        path="/portfolio/:userId"
        element={<PortfolioPage user={user} onLogout={handleLogout} />}
      />
      <Route
        path="/login"
        element={
          user && !authLoading ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onAuthSuccess={handleAuthSuccess} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          user && !authLoading ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <SignupPage onAuthSuccess={handleAuthSuccess} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute user={user} authLoading={authLoading}>
            <DashboardPage user={user} onLogout={handleLogout} onUserUpdated={setUser} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
