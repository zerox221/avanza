/**
 * Proofly - Log In Screen
 * Exact match to Proofly.dc.html Login screen
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailErr, setEmailErr] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailErr('');
    setPwErr('');

    if (!emailRegex.test(email.trim())) {
      setEmailErr('Enter a valid email address.');
      return;
    }
    if (!password) {
      setPwErr('Enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
      navigate('/', { state: { toastMessage: 'Welcome back!' } });
    } catch {
      setPwErr('Email or password is incorrect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('demo@proofly.app');
    setPassword('proofly123');
    setEmailErr('');
    setPwErr('');
  };

  return (
    <div
      className="app-container fd min-h-screen box-border"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 14px) 20px 48px' }}
    >
      {/* Top Bar with Back Arrow + Mini Mascot & Speech Bubble */}
      <div className="flex justify-between items-start">
        <Link to="/welcome" className="cb" aria-label="Back">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>

        <div className="relative -mt-0.5">
          <SpeechBubble
            tail="right"
            style={{ position: 'absolute', right: 68, top: -4, whiteSpace: 'nowrap' }}
          >
            Welcome back!
          </SpeechBubble>
          <ProoflyBuddy variant={1} size={64} withArms anim="bob" />
        </div>
      </div>

      <h1 className="d" style={{ fontSize: 40, margin: '14px 0 8px' }}>
        Good to see you!
      </h1>
      <p style={{ margin: '0 0 6px', color: 'var(--tx2)', fontSize: 16, lineHeight: 1.5 }}>
        Log in to keep your streak going.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mt-4">
          <label className="lbl" htmlFor="le">
            Email
          </label>
          <div className="relative mt-1.5">
            <input
              id="le"
              className="inp"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailErr('');
              }}
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          {emailErr && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {emailErr}
            </div>
          )}
        </div>

        <div className="mt-4">
          <label className="lbl" htmlFor="lp">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="lp"
              className="inp"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPwErr('');
              }}
              placeholder="Your password"
              autoComplete="current-password"
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-2.5 h-9 border-0 bg-transparent text-[var(--pt)] font-bold text-[14px] px-2.5"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {pwErr && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {pwErr}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-2.5">
          <button
            type="button"
            className="chip"
            style={{ height: 32, fontSize: 13 }}
            onClick={fillDemoAccount}
          >
            Use demo account
          </button>
          <Link
            to="/forgot-password"
            className="text-[var(--pt)] font-bold text-[14px] py-2 px-0.5"
          >
            Forgot password?
          </Link>
        </div>

        <div className="mt-[22px]">
          <button type="submit" className="btn" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </div>
      </form>

      <div className="text-center mt-5 text-[15px] text-[var(--tx2)]">
        New to Proofly?{' '}
        <Link to="/signup" className="text-[var(--pt)] font-extrabold text-[15px] py-1.5 px-0.5">
          Create an account
        </Link>
      </div>
    </div>
  );
};
