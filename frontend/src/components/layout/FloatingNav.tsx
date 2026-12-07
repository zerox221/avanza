/**
 * Proofly - Floating Dark Pill Dock Navigation
 * Matches .dock design from Proofly.dc.html:
 * [Home] [Trackers] [Snap CTA] [Memories] [Profile]
 */

import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

export const FloatingNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const p = location.pathname;
  const isHidden =
    p === '/welcome' ||
    p === '/login' ||
    p === '/signup' ||
    p === '/register' ||
    p === '/forgot-password' ||
    p === '/capture' ||
    p === '/new' ||
    p === '/create' ||
    p.startsWith('/edit/');

  if (isHidden) return null;

  const isHome = p === '/' || p === '/dashboard';
  const isTrackers =
    p.startsWith('/trackers') ||
    p.startsWith('/progress') ||
    p.startsWith('/tracker/');
  const isActivity = p.startsWith('/activity');
  const isProfile = p.startsWith('/profile') || p.startsWith('/settings');

  return (
    <div
      className="fixed left-0 right-0 z-40 max-w-[480px] mx-auto px-[14px] pointer-events-none"
      style={{ bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))' }}
    >
      <nav aria-label="Primary" className="dock pointer-events-auto">
        <NavLink to="/" aria-label="Home" className={`nv ${isHome ? 'on' : ''}`}>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
          </svg>
        </NavLink>

        <NavLink to="/trackers" aria-label="Trackers" className={`nv ${isTrackers ? 'on' : ''}`}>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7.5" height="7.5" rx="2.2" />
            <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2" />
            <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2" />
            <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2" />
          </svg>
        </NavLink>

        <button
          type="button"
          className="snapd"
          aria-label="Snap a photo"
          onClick={() => navigate('/capture')}
        >
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          Snap
        </button>

        <NavLink to="/activity" aria-label="Memories" className={`nv ${isActivity ? 'on' : ''}`}>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="9" cy="9" r="1.6" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </NavLink>

        <NavLink to="/profile" aria-label="Profile" className={`nv ${isProfile ? 'on' : ''}`}>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
          </svg>
        </NavLink>
      </nav>
    </div>
  );
};
