import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass, Camera, Clock, User } from 'lucide-react';

export const FloatingNav: React.FC = () => {
  const location = useLocation();

  // Hide nav on Auth screens, Capture and Create / Edit screens
  const isHidden =
    location.pathname === '/welcome' ||
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/capture' ||
    location.pathname === '/create' ||
    location.pathname.startsWith('/edit/');

  if (isHidden) return null;

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Progress', path: '/progress', icon: Compass },
    { label: 'Capture', path: '/capture', icon: Camera, isRaised: true },
    { label: 'Activity', path: '/activity', icon: Clock },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-[14px] left-0 right-0 z-40 px-3 max-w-[480px] mx-auto pointer-events-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="pointer-events-auto h-[68px] rounded-[26px] bg-[var(--navbg)] backdrop-blur-xl border border-[var(--bd)] shadow-2xl px-2 flex items-center justify-around relative"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === '/'
              ? location.pathname === '/' || location.pathname === '/dashboard'
              : location.pathname.startsWith(item.path);

          if (item.isRaised) {
            return (
              <NavLink
                key={item.label}
                to={item.path}
                aria-label="Capture Daily Proof"
                className="group relative -top-7 flex flex-col items-center focus:outline-none"
              >
                <motion.div
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="w-14 h-14 rounded-full bg-[var(--pr)] text-white shadow-xl shadow-[var(--pr)]/30 flex items-center justify-center transition-colors border-4 border-[var(--bg)]"
                >
                  <Camera size={24} strokeWidth={2.2} />
                </motion.div>
                <span className="text-[11px] font-medium tracking-tight mt-1 text-[var(--tx2)] group-hover:text-[var(--tx)]">
                  Capture
                </span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
                isActive
                  ? 'text-[var(--pr)] font-semibold'
                  : 'text-[var(--tx2)] hover:text-[var(--tx)] font-normal'
              }`}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                className="flex flex-col items-center"
              >
                <Icon size={22} strokeWidth={isActive ? 2.2 : 1.7} />
                <span className="text-[11px] tracking-tight mt-1">
                  {item.label}
                </span>
              </motion.div>
            </NavLink>
          );
        })}
      </motion.div>
    </nav>
  );
};
