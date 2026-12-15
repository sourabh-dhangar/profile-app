import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CoinsWalletModal from './components/CoinsWalletModal';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PublicProfilePage from './pages/PublicProfilePage';
import ReelsFeedPage from './pages/ReelsFeedPage';
import DiscoveryPage from './pages/DiscoveryPage';
import AdminPage from './pages/AdminPage';
import MessagesPage from './pages/MessagesPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Admin Route Wrapper
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

import { ToastProvider } from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';

const PLATFORM_ROUTES = new Set([
  '',
  'login',
  'ref',
  'dashboard',
  'messages',
  'reels',
  'r',
  'discover',
  'privacy',
  'admin',
]);

function isStandaloneProfileRoute(pathname) {
  if (!pathname || pathname === '/') return false;
  if (pathname.startsWith('/p/')) return true;
  const firstSegment = pathname.split('/').filter(Boolean)[0] || '';
  return !PLATFORM_ROUTES.has(firstSegment.toLowerCase());
}

function AppShell() {
  const location = useLocation();
  const hideChrome = isStandaloneProfileRoute(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {!hideChrome && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/ref/:referralCode" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages/:targetUsername"
            element={
              <ProtectedRoute>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
          <Route path="/p/:username" element={<PublicProfilePage />} />
          <Route path="/reels" element={<ReelsFeedPage />} />
          <Route path="/r/:reelId" element={<ReelsFeedPage />} />
          <Route path="/discover" element={<DiscoveryPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          {/* Direct /:username routing for public profiles */}
          <Route path="/:username" element={<PublicProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
      <CoinsWalletModal />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
