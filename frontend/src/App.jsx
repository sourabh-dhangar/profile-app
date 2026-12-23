import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CoinsWalletModal from './components/CoinsWalletModal';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const PublicProfilePage = lazy(() => import('./pages/PublicProfilePage'));
const ReelsFeedPage = lazy(() => import('./pages/ReelsFeedPage'));
const DiscoveryPage = lazy(() => import('./pages/DiscoveryPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const AppDownloadRedirectPage = lazy(() => import('./pages/AppDownloadRedirectPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-full border-2 border-emerald-500/30 border-t-emerald-400 animate-spin" />
      <span className="text-xs font-semibold text-slate-400 tracking-wide">Loading ProfileGO...</span>
    </div>
  </div>
);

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
  'download',
  'invite',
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
        <Suspense fallback={<PageLoader />}>
          <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/ref/:referralCode" element={<LoginPage />} />
          <Route path="/invite" element={<AppDownloadRedirectPage />} />
          <Route path="/invite/:referralCode" element={<LoginPage />} />
          <Route path="/download" element={<AppDownloadRedirectPage />} />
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
        </Suspense>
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
