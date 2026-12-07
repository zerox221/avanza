/**
 * Proofly - Main App Router & Layout Shell
 * Fast-hydrating router with lazy-loaded secondary routes (Share, Compare, Capture, Create)
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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

// Lazy-load heavy/secondary pages so initial bundle & tab switches are instant
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const ShareStreakPage = lazy(() => import('./pages/ShareStreakPage').then((m) => ({ default: m.ShareStreakPage })));
const CapturePage = lazy(() => import('./pages/CapturePage').then((m) => ({ default: m.CapturePage })));
const CreateTrackerPage = lazy(() => import('./pages/CreateTrackerPage').then((m) => ({ default: m.CreateTrackerPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));

const RouteFallback: React.FC = () => (
  <div className="app-container min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--tx)]">
    <div className="w-7 h-7 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
  </div>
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

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DashboardProvider>
          <BrowserRouter>
            <div className="proofly-shell min-h-screen">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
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
              </Suspense>

              <FloatingNav />
            </div>
          </BrowserRouter>
        </DashboardProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
