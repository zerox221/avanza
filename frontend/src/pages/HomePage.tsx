/**
 * Avanza Visual Progress Tracking SaaS - Landing & Onboarding Page
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Camera,
  Calendar,
  Flame,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Share2,
  TrendingUp,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleDemo = async () => {
    await loginDemo();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex flex-col">
      {/* Top Header */}
      <header className="border-b border-[#23262D] px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#16181D] border border-[#2547E8]/40 p-1 flex items-center justify-center">
            <img src="/avanza-logo.svg" alt="Avanza" className="w-full h-full object-contain" />
          </div>
          <span className="font-heading font-extrabold text-2xl tracking-tight text-white flex items-center gap-2">
            AVANZA
            <span className="w-2 h-2 rounded-full bg-[#C6F04A] animate-pulse"></span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-[#2547E8]/20"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <button
                onClick={handleDemo}
                className="hidden sm:inline-block bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
              >
                Instant Demo
              </button>
              <Link
                to="/login"
                className="text-xs font-medium text-[#8E99A8] hover:text-[#EEF0F2] px-3 py-2 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-[#2547E8]/20"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 flex flex-col items-center text-center">
        {/* Core Philosophy Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16181D] border border-[#23262D] mb-6 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-[#C6F04A]" />
          <span className="text-xs font-mono font-medium text-[#EEF0F2]">
            One Day. One Photo. Visible Proof of Progress.
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight max-w-4xl leading-[1.1] mb-6">
          Visual Evidence of Your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2547E8] via-[#5F31C4] to-[#C6F04A]">
            Transformation
          </span>
        </h1>

        <p className="text-sm sm:text-lg text-[#8E99A8] max-w-2xl mb-10 leading-relaxed">
          Traditional habit trackers rely on checkboxes. Avanza requires honest, undeniable visual proof.
          Capture one live photo each day, watch your calendar turn blue, and generate shareable proof cards.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 w-full sm:w-auto">
          <Link
            to="/register"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-8 py-3.5 rounded-xl text-sm font-bold tracking-wide shadow-lg shadow-[#2547E8]/25 transition-all active:scale-95"
          >
            <span>Start Your Tracking Journey</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            onClick={handleDemo}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] px-6 py-3.5 rounded-xl text-sm font-semibold transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#C6F04A]" />
            <span>Try Instant Demo Account</span>
          </button>
        </div>

        {/* Onboarding Flow: 4 Key Pillars */}
        <div className="w-full pt-12 border-t border-[#23262D]">
          <div className="text-center mb-10">
            <h2 className="font-heading font-bold text-2xl text-[#EEF0F2] mb-2">
              How Avanza Works
            </h2>
            <p className="text-xs text-[#8E99A8]">
              A disciplined, visual framework for long-term consistency
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {[
              {
                step: '01',
                title: 'Create Your Tracker',
                desc: 'Dedicate a journey to fitness, skincare, amla hair growth, plant care, reading, or creative art.',
                icon: Calendar,
                color: '#2547E8',
              },
              {
                step: '02',
                title: 'Capture One Live Photo',
                desc: 'Use the in-app live camera. No gallery uploads. Server verifies exact time and assigns day number.',
                icon: Camera,
                color: '#C6F04A',
              },
              {
                step: '03',
                title: 'Watch Progress Grow',
                desc: 'Watch your monthly heatmap fill with blue dates, track streaks, and compare before-and-after.',
                icon: TrendingUp,
                color: '#5F31C4',
              },
              {
                step: '04',
                title: 'Share Your Proof',
                desc: 'Export beautifully formatted graphics for Instagram Stories, Posts, Square, and X in one tap.',
                icon: Share2,
                color: '#2547E8',
              },
            ].map((col) => {
              const Icon = col.icon;
              return (
                <div
                  key={col.step}
                  className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 flex flex-col justify-between hover:border-[#2547E8]/40 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-bold text-[#55606D] group-hover:text-[#C6F04A] transition-colors">
                        STEP {col.step}
                      </span>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: `${col.color}20`, color: col.color }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-heading font-bold text-base text-[#EEF0F2] mb-2">
                      {col.title}
                    </h3>
                    <p className="text-xs text-[#8E99A8] leading-relaxed">
                      {col.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Camera Anti-Cheat Highlight */}
        <div className="mt-16 w-full bg-[#16181D] border border-[#23262D] rounded-3xl p-8 text-left flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#C6F04A] bg-[#C6F04A]/10 px-2 py-0.5 rounded border border-[#C6F04A]/30 mb-2 inline-block">
              STRICT ACCOUNTABILITY
            </span>
            <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#EEF0F2] mb-2">
              Why We Disallow Device Gallery Uploads
            </h3>
            <p className="text-xs text-[#8E99A8] leading-relaxed">
              Anyone can cherry-pick an old photo from their camera roll. Avanza is built on the standard
              of present-moment truth. Your photograph must be captured live, right now, locking in
              a verified server timestamp.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#101114] border border-[#23262D] flex items-center justify-center text-[#C6F04A]">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#EEF0F2] block">Verified Server Clock</span>
              <span className="text-[11px] text-[#55606D]">No client tampering permitted</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#23262D] py-8 text-center text-xs text-[#55606D]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/avanza-logo.svg" alt="Avanza" className="w-5 h-5 object-contain" />
            <span className="font-heading font-bold text-sm text-[#8E99A8]">AVANZA</span>
            <span>• One Day. One Photo. Visible Proof of Progress.</span>
          </div>
          <div>© {new Date().getFullYear()} Avanza Platform. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};
