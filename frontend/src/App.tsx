/**
 * Avanza Visual Progress Tracking SaaS - Router & Shell
 * Mobile-first architecture matching the design specification.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';
import { MyProgressPage } from './pages/MyProgressPage';
import { TrackerDetailPage } from './pages/TrackerDetailPage';
import { ComparePage } from './pages/ComparePage';
import { ShareStreakPage } from './pages/ShareStreakPage';
import { CapturePage } from './pages/CapturePage';
import { CreateTrackerPage } from './pages/CreateTrackerPage';
import { ActivityPage } from './pages/ActivityPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { FloatingNav } from './components/layout/FloatingNav';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--tx)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route Guard (Redirects to / if already logged in)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--tx)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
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
        <BrowserRouter>
          <div className="min-h-screen bg-[#07080A]">
            <Routes>
              {/* Home Screen */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/dashboard" element={<Navigate to="/" replace />} />

              {/* My Progress */}
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <MyProgressPage />
                  </ProtectedRoute>
                }
              />

              {/* Tracker Details (supports both /tracker/:id and /trackers/:id) */}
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

              {/* Before & After Compare */}
              <Route
                path="/tracker/:id/compare"
                element={
                  <ProtectedRoute>
                    <ComparePage />
                  </ProtectedRoute>
                }
              />

              {/* Share Streak */}
              <Route
                path="/tracker/:id/share"
                element={
                  <ProtectedRoute>
                    <ShareStreakPage />
                  </ProtectedRoute>
                }
              />

              {/* Capture Screen */}
              <Route
                path="/capture"
                element={
                  <ProtectedRoute>
                    <CapturePage />
                  </ProtectedRoute>
                }
              />

              {/* Create / Edit Tracker */}
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreateTrackerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/edit/:id"
                element={
                  <ProtectedRoute>
                    <CreateTrackerPage />
                  </ProtectedRoute>
                }
              />

              {/* Activity Journal */}
              <Route
                path="/activity"
                element={
                  <ProtectedRoute>
                    <ActivityPage />
                  </ProtectedRoute>
                }
              />

              {/* Profile & Settings */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/settings" element={<Navigate to="/profile" replace />} />

              {/* Authentication Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <RegisterPage />
                  </PublicRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* Global PWA Install Prompt Banner */}
            <PwaInstallPrompt />

            {/* Global Floating Navigation Bar */}
            <FloatingNav />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
