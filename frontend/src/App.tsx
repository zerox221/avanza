/**
 * Proofly - Main App Router & Layout Shell
 * Fast-hydrating router with lazy-loaded secondary routes (Share, Compare, Capture, Create)
 */

import React, { Suspense, lazy, Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { clearAllLightCaches } from './lib/lightCache';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';
import { HomePage } from './pages/HomePage';
import { MyProgressPage } from './pages/MyProgressPage';
import { TrackerDetailPage } from './pages/TrackerDetailPage';
import { ActivityPage } from './pages/ActivityPage';
import { ProfilePage } from './pages/ProfilePage';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { FloatingNav } from './components/layout/FloatingNav';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';
import { ProoflyLoadingScreen } from './components/common/ProoflyLoading';
import { X_EASE } from './components/common/MotionPrimitives';

// Lazy-load heavy/secondary pages so initial bundle & tab switches are instant
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const ShareStreakPage = lazy(() => import('./pages/ShareStreakPage').then((m) => ({ default: m.ShareStreakPage })));
const CapturePage = lazy(() => import('./pages/CapturePage').then((m) => ({ default: m.CapturePage })));
const CreateTrackerPage = lazy(() => import('./pages/CreateTrackerPage').then((m) => ({ default: m.CreateTrackerPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));

const RouteFallback: React.FC = () => (
  <ProoflyLoadingScreen message="Loading your streaks..." />
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
        <RouteFallback />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return <>{children}</>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
        <RouteFallback />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  // Group tracker detail sub-tabs under base route key so tab params stay instant without remounting
  const routeKey = location.pathname;

  return (
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={routeKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: X_EASE }}
          className="min-h-screen"
        >
          <Routes location={location}>
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <HomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/dashboard" element={<Navigate to="/" replace />} />

                  <Route
                    path="/trackers"
                    element={
                      <ProtectedRoute>
                        <MyProgressPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/progress" element={<Navigate to="/trackers" replace />} />

                  <Route
                    path="/tracker/:id"
                    element={
                      <ProtectedRoute>
                        <TrackerDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/trackers/:id"
                    element={
                      <ProtectedRoute>
                        <TrackerDetailPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/tracker/:id/compare"
                    element={
                      <ProtectedRoute>
                        <ComparePage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/tracker/:id/share"
                    element={
                      <ProtectedRoute>
                        <ShareStreakPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/capture"
                    element={
                      <ProtectedRoute>
                        <CapturePage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/new"
                    element={
                      <ProtectedRoute>
                        <CreateTrackerPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/create" element={<Navigate to="/new" replace />} />
                  <Route
                    path="/edit/:id"
                    element={
                      <ProtectedRoute>
                        <CreateTrackerPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/activity"
                    element={
                      <ProtectedRoute>
                        <ActivityPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/settings" element={<Navigate to="/profile" replace />} />

                  <Route
                    path="/welcome"
                    element={
                      <PublicRoute>
                        <WelcomePage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path="/login"
                    element={
                      <PublicRoute>
                        <LoginPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path="/signup"
                    element={
                      <PublicRoute>
                        <RegisterPage />
                      </PublicRoute>
                    }
                  />
                  <Route path="/register" element={<Navigate to="/signup" replace />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
        </motion.div>
      </AnimatePresence>
    </Suspense>
  );
};

class ProoflyErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected render error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Proofly UI boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="proofly-shell min-h-screen flex items-center justify-center p-6">
          <div className="app-container rounded-[28px] bg-[var(--card)] p-6 text-center flex flex-col items-center gap-3 max-w-[380px]">
            <div className="d text-[24px]">Something went wrong</div>
            <p className="text-[14px] text-[var(--tx2)] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                clearAllLightCaches();
                window.location.reload();
              }}
            >
              Reset cache &amp; reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  return (
    <ProoflyErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <DashboardProvider>
              <BrowserRouter>
                <div className="proofly-shell min-h-screen">
                  <PwaInstallPrompt />
                  <AnimatedRoutes />
                  <FloatingNav />
                </div>
              </BrowserRouter>
            </DashboardProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </ProoflyErrorBoundary>
  );
};

export default App;
