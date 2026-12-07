/**
 * Proofly - Sign Up Screen
 * Exact match to Proofly.dc.html Signup screen
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [terms, setTerms] = useState(false);

  const [errs, setErrs] = useState<{ name?: string; email?: string; pw?: string; terms?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrs: typeof errs = {};

    if (name.trim().length < 2) nextErrs.name = 'Please enter your name.';
    if (!emailRegex.test(email.trim())) nextErrs.email = 'Enter a valid email address.';
    if (password.length < 8) nextErrs.pw = 'Use at least 8 characters.';
    if (!terms) nextErrs.terms = 'Please accept the terms to continue.';

    if (Object.keys(nextErrs).length > 0) {
      setErrs(nextErrs);
      return;
    }

    setErrs({});
    setIsSubmitting(true);

    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
      navigate('/', { state: { toastMessage: `Welcome to Proofly, ${name.trim().split(' ')[0]}` } });
    } catch (err: any) {
      setIsSubmitting(false);
      if (err?.message?.toLowerCase().includes('already')) {
        setErrs({ email: 'An account with this email already exists. Try logging in.' });
      } else {
        setErrs({ email: err?.message || 'Registration failed. Please try again.' });
      }
    }
  };

  return (
    <div
      className="app-container fd min-h-screen box-border"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 14px) 20px 48px' }}
    >
      {/* Header with Back Arrow + Mini Mascot & Speech Bubble */}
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
            It's more fun together!
          </SpeechBubble>
          <ProoflyBuddy variant={0} size={64} withArms anim="bob" />
        </div>
      </div>

      <h1 className="d" style={{ fontSize: 40, margin: '14px 0 8px' }}>
        Join the fun!
      </h1>
      <p style={{ margin: '0 0 6px', color: 'var(--tx2)', fontSize: 16, lineHeight: 1.5 }}>
        Make an account and start your streak.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mt-4">
          <label className="lbl" htmlFor="sn">
            Full name
          </label>
          <div className="relative mt-1.5">
            <input
              id="sn"
              className="inp"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrs({});
              }}
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
          {errs.name && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {errs.name}
            </div>
          )}
        </div>

        <div className="mt-4">
          <label className="lbl" htmlFor="se">
            Email
          </label>
          <div className="relative mt-1.5">
            <input
              id="se"
              className="inp"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrs({});
              }}
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          {errs.email && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {errs.email}
            </div>
          )}
        </div>

        <div className="mt-4">
          <label className="lbl" htmlFor="sp">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="sp"
              className="inp"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrs({});
              }}
              placeholder="At least 8 characters"
              autoComplete="new-password"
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
          {errs.pw && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {errs.pw}
            </div>
          )}
        </div>

        <div className="mt-[18px]">
          <button
            type="button"
            role="checkbox"
            aria-checked={terms}
            onClick={() => {
              setTerms(!terms);
              setErrs({});
            }}
            className="flex gap-2.5 items-start border-0 bg-transparent text-left text-[14px] leading-[1.45] text-[var(--tx2)] p-0"
          >
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: 6,
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
                marginTop: 1,
                background: terms ? 'var(--pr)' : 'var(--card)',
                color: terms ? 'var(--on)' : 'transparent',
                border: `1.5px solid ${terms ? 'var(--pr)' : 'var(--bd)'}`,
              }}
            >
              {terms ? '✓' : ''}
            </span>
            <span>I agree to the Terms and Privacy Policy</span>
          </button>
          {errs.terms && (
            <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
              {errs.terms}
            </div>
          )}
        </div>

        <div className="mt-[26px]">
          <button type="submit" className="btn" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </div>
      </form>

      <div className="text-center mt-5 text-[15px] text-[var(--tx2)]">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--pt)] font-extrabold text-[15px] py-1.5 px-0.5">
          Log in
        </Link>
      </div>
    </div>
  );
};
