/**
 * Proofly Pro - Main App Router & Layout Shell
 * Follows Page 2, 4, 11 of Proofly Pro Specification
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';
import { HomePage } from './pages/HomePage';
import { MyProgressPage } from './pages/MyProgressPage';
import { TrackerDetailPage } from './pages/TrackerDetailPage';
import { ComparePage } from './pages/ComparePage';
import { ShareStreakPage } from './pages/ShareStreakPage';
import { CapturePage } from './pages/CapturePage';
import { CreateTrackerPage } from './pages/CreateTrackerPage';
import { ActivityPage } from './pages/ActivityPage';
import { ProfilePage } from './pages/ProfilePage';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { FloatingNav } from './components/layout/FloatingNav';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
        <div className="app-container min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--tx)]">
          <div className="w-8 h-8 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return <>{children}</>;
};

// Public Route Guard (Redirects to / if already logged in)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
        <div className="app-container min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--tx)]">
          <div className="w-8 h-8 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const RouteShell: React.FC = () => {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0.7 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      <Routes location={location}>
                {/* Home Screen (Stories row + Feed / Today tabs) */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <HomePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/dashboard" element={<Navigate to="/" replace />} />

                {/* Trackers List Screen */}
                <Route
                  path="/trackers"
                  element={
                    <ProtectedRoute>
                      <MyProgressPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/progress" element={<Navigate to="/trackers" replace />} />

                {/* Tracker Profile Style Screen */}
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

                {/* Share Streak Card */}
                <Route
                  path="/tracker/:id/share"
                  element={
                    <ProtectedRoute>
                      <ShareStreakPage />
                    </ProtectedRoute>
                  }
                />

                {/* Capture Screen (Always Black) */}
                <Route
                  path="/capture"
                  element={
                    <ProtectedRoute>
                      <CapturePage />
                    </ProtectedRoute>
                  }
                />

                {/* New / Edit Tracker */}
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

                {/* Activity Journal & Search */}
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

                {/* Welcome & Authentication */}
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

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <DashboardProvider>
            <BrowserRouter>
              <div className="proofly-shell min-h-screen">
                <RouteShell />

                {/* Floating Bottom Nav & Capture Button */}
                <FloatingNav />
              </div>
            </BrowserRouter>
          </DashboardProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
};

export default App;
