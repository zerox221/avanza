import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { AuthBanner } from '../components/auth/AuthBanner';
import { Check } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Error states
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [credentialError, setCredentialError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const isValidEmail = (val: string) => /^\S+@\S+\.\S+$/.test(val);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialError(null);

    let hasError = false;

    // Validate email
    if (!email.trim() || !isValidEmail(email.trim())) {
      setEmailError('Enter a valid email address.');
      hasError = true;
    } else {
      setEmailError(null);
    }

    // Validate password
    if (!password) {
      setPasswordError('Enter your password.');
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

    setIsSubmitting(true);

    try {
      const loggedUser = await login(email.trim(), password);

      // Flash check on success
      setIsSuccess(true);
      setTimeout(() => {
        const namePart = (loggedUser as any)?.name ? `Welcome back, ${(loggedUser as any).name.split(' ')[0]}!` : 'Welcome back!';
        navigate('/', { state: { toastMessage: namePart } });
      }, 350);
    } catch (err: any) {
      setCredentialError('Email or password is incorrect.');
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

      {/* Main Content Area */}
      <main className="px-5 pt-6 flex flex-col">
        {/* Heading & Subtext */}
        <div className="flex flex-col gap-2 mb-6">
          <h1 className="font-sora font-bold text-[30px] leading-[1.1] tracking-[-0.03em] text-[var(--tx)]">
            Welcome
            <br />
            back
          </h1>
          <p className="text-[14px] leading-[1.5] text-[var(--tx2)] font-sans">
            Log in to keep your streak going.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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
                if (credentialError) setCredentialError(null);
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
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                aria-invalid={Boolean(passwordError || credentialError)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                  if (credentialError) setCredentialError(null);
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
            {credentialError && (
              <span className="text-[12.5px] text-[#FF8F7F] mt-0.5 animate-fade-in font-medium">
                {credentialError}
              </span>
            )}
          </div>

          {/* Helper Row: Forgot Password */}
          <div className="flex items-center justify-end pt-1">
            <Link
              to="/forgot-password"
              className="text-[13px] font-semibold text-[#8FA3FF] hover:underline py-2"
            >
              Forgot password?
            </Link>
          </div>

          {/* Primary Button "Log in" (height 52, Electric, 20px below helper row) */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[52px] rounded-[12px] bg-[#2547E8] hover:bg-[#1e3cd4] text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#2547E8]/25 transition-all mt-2 disabled:opacity-85"
          >
            {isSuccess ? (
              <div className="flex items-center gap-2 animate-fade-in">
                <Check size={18} className="text-[#C6F04A] stroke-[3]" />
                <span>Logged in!</span>
              </div>
            ) : isSubmitting ? (
              <div className="flex items-center gap-2.5">
                <div className="auth-spinner" />
                <span>Logging in...</span>
              </div>
            ) : (
              'Log in'
            )}
          </motion.button>

          {/* Footer (Centered, 14px, link --pt 600) */}
          <div className="text-center pt-4">
            <span className="text-sm text-[var(--tx2)]">
              New to Avanza?{' '}
              <Link to="/register" className="text-[#8FA3FF] font-semibold hover:underline">
                Create an account
              </Link>
            </span>
          </div>
        </form>
      </main>
    </motion.div>
  );
};
