/**
 * Proofly Pro - Bottom Navigation & Floating Capture Button
 * Follows Section 1, 2 and 4 of Proofly Pro Specification
 */

import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, LayoutGrid, Search, User, Camera } from 'lucide-react';

export const FloatingNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide nav on Auth screens, Capture and Create / Edit screens
  const isHidden =
    location.pathname === '/welcome' ||
    location.pathname === '/login' ||
    location.pathname === '/signup' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/capture' ||
    location.pathname === '/new' ||
    location.pathname === '/create' ||
    location.pathname.startsWith('/edit/') ||
    location.pathname.includes('/share') ||
    location.pathname.includes('/compare');

  if (isHidden) return null;

  // Floating camera button is shown on Home, Trackers and Activity
  const isCaptureButtonShown =
    location.pathname === '/' ||
    location.pathname === '/dashboard' ||
    location.pathname === '/trackers' ||
    location.pathname === '/progress' ||
    location.pathname === '/activity';

  const navItems = [
    { label: 'Home', path: '/', icon: Home, exact: true },
    { label: 'Trackers', path: '/trackers', alias: '/progress', icon: LayoutGrid },
    { label: 'Activity', path: '/activity', icon: Search },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <>
      {/* Floating 58px Capture Button (right 18, bottom 74 + safe-area) */}
      <AnimatePresence>
        {isCaptureButtonShown && (
          <div
            className="fixed z-40 max-w-[480px] w-full mx-auto left-0 right-0 pointer-events-none"
            style={{ bottom: 'calc(74px + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="relative w-full h-0">
              <motion.button
                initial={{ scale: 0.6, opacity: 0, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.6, opacity: 0, y: 16 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/capture')}
                aria-label="Capture Daily Proof"
                className="pointer-events-auto absolute right-4 bottom-0 w-[58px] h-[58px] rounded-full bg-[var(--pr)] text-[var(--on)] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:opacity-95 transition-opacity focus:outline-none"
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.24, 1], opacity: [0.35, 0, 0.35] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-[var(--pr)] -z-10"
                />
                <Camera size={26} strokeWidth={2.2} />
              </motion.button>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Icon-only Bottom Bar (54px + safe-area, blurred --navbg, 1px top border) */}
      <nav
        aria-label="Bottom Bar"
        className="fixed bottom-0 left-0 right-0 z-30 max-w-[480px] mx-auto bg-[var(--navbg)] backdrop-blur-xl border-t border-[var(--bd)]"
        style={{
          height: 'calc(54px + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div className="h-[54px] px-4 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === '/' || location.pathname === '/dashboard'
              : location.pathname.startsWith(item.path) || (item.alias && location.pathname.startsWith(item.alias));

            return (
              <NavLink
                key={item.label}
                to={item.path}
                aria-label={item.label}
                className="relative flex items-center justify-center w-12 h-12 select-none"
              >
                <motion.div
                  whileTap={{ scale: 0.84 }}
                  animate={isActive ? { y: -1, scale: 1.06 } : { y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                  className="relative flex items-center justify-center"
                >
                  <Icon
                    size={24}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={`transition-colors duration-150 ${
                      isActive ? 'text-[var(--tx)]' : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                    }`}
                  />
                  {isActive && (
                    <motion.span
                      layoutId="bottomNavActiveDot"
                      transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                      className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-[var(--pr)]"
                    />
                  )}
                </motion.div>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
};
