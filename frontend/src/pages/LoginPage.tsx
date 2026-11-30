/**
 * Proofly Pro - Log In Screen
 * Follows Page 6, 8 of Proofly Pro Specification
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/', { state: { toastMessage: 'Welcome back!' } });
    } catch (err: any) {
      setError('Email or password is incorrect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('demo@proofly.app');
    setPassword('proofly123');
    setError(null);
  };

  const handleForgotPassword = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address first.');
      return;
    }
    setForgotMsg(`Reset link sent to ${email}`);
    setTimeout(() => setForgotMsg(null), 3000);
  };

  return (
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col justify-between px-6 py-6 bg-[var(--bg)] text-[var(--tx)]">
        {/* Header with Back Arrow and Wordmark */}
        <div className="flex items-center justify-between pt-2">
          <Link
            to="/welcome"
            aria-label="Back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--tx)] hover:bg-[var(--chip)] transition-colors -ml-2"
          >
            <ArrowLeft size={20} />
          </Link>
          <span className="font-bold text-xl tracking-tight text-[var(--tx)]">
            proofly<span className="text-[var(--pr)]">.</span>
          </span>
          <div className="w-10" />
        </div>

        {/* Content */}
        <div className="flex flex-col my-auto py-6">
          <div className="flex flex-col gap-1 mb-8">
            <h1 className="font-bold text-[32px] leading-[1.1] tracking-[-0.03em] text-[var(--tx)]">
              Welcome
              <br />
              back
            </h1>
            <p className="text-sm text-[var(--tx2)]">
              Log in to keep your streak going.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
                EMAIL
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@email.com"
                className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base placeholder:text-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] transition-colors"
              />
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
                PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Your password"
                  className="w-full h-12 px-4 pr-16 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base placeholder:text-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--tx2)] hover:text-[var(--tx)]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-xs font-medium text-[var(--er)] animate-error-shake">
                {error}
              </p>
            )}

            {/* Forgot Msg Toast */}
            {forgotMsg && (
              <p className="text-xs font-medium text-[var(--pr)]">
                {forgotMsg}
              </p>
            )}

            {/* Utility Row: Demo Account & Forgot Password */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={fillDemoAccount}
                className="px-3 py-1.5 rounded-full bg-[var(--chip)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bd)] transition-colors"
              >
                Use demo account
              </button>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-[var(--tx2)] hover:text-[var(--tx)] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 h-[50px] rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-[15px] flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-[var(--bg)] border-t-transparent rounded-full animate-spin" />
              ) : (
                'Log in'
              )}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center pb-2">
          <Link
            to="/signup"
            className="text-xs font-medium text-[var(--tx2)] hover:text-[var(--tx)]"
          >
            New to Proofly? <span className="font-semibold text-[var(--pr)] underline">Create an account</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
