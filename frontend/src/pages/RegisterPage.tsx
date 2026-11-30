/**
 * Proofly Pro - Sign Up Screen
 * Follows Page 6, 8 of Proofly Pro Specification
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password || password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    if (!agreedToTerms) {
      setError('Please accept the terms to continue.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await register(name.trim(), email.trim(), password);
      // Brief feedback before navigating
      setTimeout(() => {
        navigate('/', { state: { toastMessage: `Welcome to Proofly, ${name.trim()}!` } });
      }, 700);
    } catch (err: any) {
      setIsSubmitting(false);
      if (err.message && err.message.toLowerCase().includes('already')) {
        setError('An account with this email already exists. Try logging in.');
      } else {
        setError(err.message || 'Registration failed. Please try again.');
      }
    }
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
          <div className="flex flex-col gap-1 mb-7">
            <h1 className="font-bold text-[32px] leading-[1.1] tracking-[-0.03em] text-[var(--tx)]">
              Create your
              <br />
              account
            </h1>
            <p className="text-sm text-[var(--tx2)]">
              Start documenting your progress.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {/* Full Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
                FULL NAME
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Your name"
                className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base placeholder:text-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] transition-colors"
              />
            </div>

            {/* Email */}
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

            {/* Password */}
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
                  placeholder="At least 8 characters"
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

            {/* Terms Checkbox */}
            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  setError(null);
                }}
                className="mt-1 w-4 h-4 rounded border-[var(--bd)] text-[var(--pr)] focus:ring-[var(--pr)]"
              />
              <span className="text-xs text-[var(--tx2)] leading-normal">
                I agree to the <span className="underline text-[var(--tx)]">Terms</span> and <span className="underline text-[var(--tx)]">Privacy Policy</span>
              </span>
            </label>

            {/* Error Message */}
            {error && (
              <p className="text-xs font-medium text-[var(--er)] animate-error-shake">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-3 h-[50px] rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-[15px] flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center pb-2">
          <Link
            to="/login"
            className="text-xs font-medium text-[var(--tx2)] hover:text-[var(--tx)]"
          >
            Already have an account? <span className="font-semibold text-[var(--pr)] underline">Log in</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
