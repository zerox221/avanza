import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { AuthBanner } from '../components/auth/AuthBanner';
import { getPlanetAvatarUrl } from '../utils/avatar';
import { Check, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Field validation error states
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Validate email format
  const isValidEmail = (val: string) => /^\S+@\S+\.\S+$/.test(val);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let hasError = false;

    // Validate Full Name (at least 2 characters)
    if (!name.trim() || name.trim().length < 2) {
      setNameError('Please enter your name.');
      hasError = true;
    } else {
      setNameError(null);
    }

    // Validate Email
    if (!email.trim() || !isValidEmail(email.trim())) {
      setEmailError('Enter a valid email address.');
      hasError = true;
    } else {
      setEmailError(null);
    }

    // Validate Password (at least 8 characters)
    if (!password || password.length < 8) {
      setPasswordError('Use at least 8 characters.');
      hasError = true;
    } else {
      setPasswordError(null);
    }

    // Validate Terms
    if (!agreedTerms) {
      setTermsError('Please accept the terms to continue.');
      hasError = true;
    } else {
      setTermsError(null);
    }

    if (hasError) return;

    setIsSubmitting(true);

    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      await register(name.trim(), email.trim(), password, timezone);

      // Flash check on success
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/', { state: { toastMessage: `Welcome to Avanza, ${name.trim().split(' ')[0]}!` } });
      }, 350);
    } catch (err: any) {
      const msg = err.message || 'Failed to create account.';
      if (msg.toLowerCase().includes('already exists') || msg.toLowerCase().includes('duplicate')) {
        setEmailError('An account with this email already exists. Try logging in.');
      } else {
        setFormError(msg);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="app-container flex flex-col min-h-screen pb-8 bg-[var(--bg)] text-[var(--tx)] select-none"
    >
      {/* 168px Illustrated Banner with Back Button & Wordmark */}
      <AuthBanner onBack={() => navigate('/welcome')} />

      {/* Main Content Form */}
      <main className="px-5 pt-6 flex flex-col">
        {/* Heading & Subtext */}
        <div className="flex flex-col gap-2 mb-6">
          <h1 className="font-sora font-bold text-[30px] leading-[1.1] tracking-[-0.03em] text-[var(--tx)]">
            Create your
            <br />
            account
          </h1>
          <p className="text-[14px] leading-[1.5] text-[var(--tx2)] font-sans">
            Start documenting your progress, one photo at a time.
          </p>
        </div>

        {/* Global Error Banner if any */}
        {formError && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Live Planet Avatar Preview seeded by Name */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--card)] border border-[var(--bd)] shadow-sm">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-[#16181D] border-2 border-[#2547E8]/40 shrink-0 flex items-center justify-center shadow-md">
              <img
                src={getPlanetAvatarUrl(name || 'Felix')}
                alt="Profile Planet Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-bold text-[var(--tx)] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#C6F04A]" /> Profile Avatar
              </span>
              <span className="text-xs text-[var(--tx2)] truncate mt-0.5">
                {name.trim() ? `Personalized for "${name.trim()}"` : 'Enter your name to customize your planet'}
              </span>
            </div>
          </div>

          {/* Full Name Field */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="fullName"
              className="text-[11px] font-semibold text-[var(--tx2)] uppercase tracking-wider block"
            >
              FULL NAME
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              aria-invalid={Boolean(nameError)}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(null);
              }}
              className="inp w-full h-[50px] px-3.5 bg-[var(--card)] border border-[var(--bd)] rounded-[12px] text-[15px] text-[var(--tx)] placeholder-[var(--tx2)]/60 transition-all"
            />
            {nameError && (
              <span className="text-[12.5px] text-[#FF8F7F] mt-0.5 animate-fade-in font-medium">
                {nameError}
              </span>
            )}
          </div>

          {/* Email Field */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-[11px] font-semibold text-[var(--tx2)] uppercase tracking-wider block"
            >
              EMAIL
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              aria-invalid={Boolean(emailError)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              className="inp w-full h-[50px] px-3.5 bg-[var(--card)] border border-[var(--bd)] rounded-[12px] text-[15px] text-[var(--tx)] placeholder-[var(--tx2)]/60 transition-all"
            />
            {emailError && (
              <span className="text-[12.5px] text-[#FF8F7F] mt-0.5 animate-fade-in font-medium">
                {emailError}
              </span>
            )}
          </div>

          {/* Password Field with Show/Hide toggle */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-[11px] font-semibold text-[var(--tx2)] uppercase tracking-wider block"
            >
              PASSWORD
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                aria-invalid={Boolean(passwordError)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                className="inp w-full h-[50px] pl-3.5 pr-16 bg-[var(--card)] border border-[var(--bd)] rounded-[12px] text-[15px] text-[var(--tx)] placeholder-[var(--tx2)]/60 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-9 px-2 text-xs font-semibold text-[#8FA3FF] hover:text-[#C6F04A] transition-colors"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {passwordError && (
              <span className="text-[12.5px] text-[#FF8F7F] mt-0.5 animate-fade-in font-medium">
                {passwordError}
              </span>
            )}
          </div>

          {/* Terms Checkbox */}
          <div className="flex flex-col gap-1 pt-1">
            <label className="flex items-center gap-3 cursor-pointer group">
              <button
                type="button"
                role="checkbox"
                aria-checked={agreedTerms}
                onClick={() => {
                  setAgreedTerms((prev) => !prev);
                  if (termsError) setTermsError(null);
                }}
                className={`w-5 h-5 rounded-[6px] border-[1.5px] flex items-center justify-center transition-all ${
                  agreedTerms
                    ? 'bg-[#2547E8] border-[#2547E8] text-white scale-105'
                    : 'bg-[var(--card)] border-[var(--bd)] text-transparent group-hover:border-[var(--tx2)]'
                }`}
              >
                <Check size={13} className="stroke-[3]" />
              </button>
              <span className="text-xs text-[var(--tx2)] select-none">
                I agree to the <span className="underline hover:text-[var(--tx)]">Terms and Privacy Policy</span>
              </span>
            </label>
            {termsError && (
              <span className="text-[12.5px] text-[#FF8F7F] animate-fade-in font-medium ml-8">
                {termsError}
              </span>
            )}
          </div>

          {/* Submit Button (Height 52, Electric, 24px below checkbox) */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[52px] rounded-[12px] bg-[#2547E8] hover:bg-[#1e3cd4] text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#2547E8]/25 transition-all mt-4 disabled:opacity-85"
          >
            {isSuccess ? (
              <div className="flex items-center gap-2 animate-fade-in">
                <Check size={18} className="text-[#C6F04A] stroke-[3]" />
                <span>Account Created!</span>
              </div>
            ) : isSubmitting ? (
              <div className="flex items-center gap-2.5">
                <div className="auth-spinner" />
                <span>Creating account...</span>
              </div>
            ) : (
              'Create account'
            )}
          </motion.button>

          {/* Footer (20px below button) */}
          <div className="text-center pt-2">
            <span className="text-sm text-[var(--tx2)]">
              Already have an account?{' '}
              <Link to="/login" className="text-[#8FA3FF] font-semibold hover:underline">
                Log in
              </Link>
            </span>
          </div>
        </form>
      </main>
    </motion.div>
  );
};
