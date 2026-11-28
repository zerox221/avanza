/**
 * Avanza Visual Progress Tracking SaaS - Navigation Bar
 * Responsive mobile-first design with desktop top-nav and mobile bottom-nav.
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BarChart3,
  Settings,
  PlusCircle,
  LogOut,
  Flame,
  User as UserIcon,
} from 'lucide-react';

interface NavbarProps {
  onOpenCreateTracker?: () => void;
  activeStreak?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreateTracker, activeStreak = 0 }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop & Tablet Top Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-[#23262D] bg-[#101114]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center p-0.5 transition-transform group-hover:scale-105">
              <img src="/avanza-logo.svg" alt="Avanza" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-xl tracking-tight text-[#EEF0F2] flex items-center gap-1.5">
                AVANZA
                <span className="w-1.5 h-1.5 rounded-full bg-[#C6F04A] animate-pulse"></span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#55606D] font-mono -mt-1 hidden sm:inline">
                Daily Proof
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#1D2027] text-[#EEF0F2] border border-[#23262D]'
                        : 'text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#16181D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Actions: Streak, New Tracker CTA & User Menu */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Active Streak Badge */}
                {activeStreak > 0 && (
                  <div className="flex items-center gap-1.5 bg-[#16181D] border border-[#23262D] px-2.5 py-1 rounded-full text-xs font-semibold text-[#C6F04A]">
                    <Flame className="w-3.5 h-3.5 fill-[#C6F04A] text-[#C6F04A]" />
                    <span>{activeStreak}d Streak</span>
                  </div>
                )}

                {/* Quick New Tracker Button */}
                {onOpenCreateTracker && (
                  <button
                    onClick={onOpenCreateTracker}
                    className="hidden sm:flex items-center gap-1.5 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide shadow-sm transition-all active:scale-95"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>New Tracker</span>
                  </button>
                )}

                {/* User Avatar & Logout */}
                <div className="flex items-center gap-2 pl-2 border-l border-[#23262D]">
                  <Link
                    to="/settings"
                    className="w-8 h-8 rounded-full bg-[#1D2027] border border-[#23262D] flex items-center justify-center text-xs font-bold text-[#EEF0F2] hover:border-[#2547E8] transition-colors"
                    title={user.name}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-[#55606D] hover:text-[#EEF0F2] hover:bg-[#16181D] rounded-lg transition-colors"
                    title="Log Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#8E99A8] hover:text-[#EEF0F2] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      {user && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#101114]/95 border-t border-[#23262D] backdrop-blur-lg px-4 py-2 flex items-center justify-around">
          <Link
            to="/dashboard"
            className={`flex flex-col items-center gap-1 text-[11px] ${
              location.pathname === '/dashboard' ? 'text-[#2547E8] font-bold' : 'text-[#8E99A8]'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>

          {onOpenCreateTracker && (
            <button
              onClick={onOpenCreateTracker}
              className="flex flex-col items-center justify-center -mt-5 w-12 h-12 rounded-full bg-[#2547E8] text-white shadow-lg shadow-[#2547E8]/30 active:scale-95 transition-transform"
            >
              <PlusCircle className="w-6 h-6" />
            </button>
          )}

          <Link
            to="/analytics"
            className={`flex flex-col items-center gap-1 text-[11px] ${
              location.pathname === '/analytics' ? 'text-[#2547E8] font-bold' : 'text-[#8E99A8]'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>Analytics</span>
          </Link>

          <Link
            to="/settings"
            className={`flex flex-col items-center gap-1 text-[11px] ${
              location.pathname === '/settings' ? 'text-[#2547E8] font-bold' : 'text-[#8E99A8]'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </Link>
        </nav>
      )}
    </>
  );
};
