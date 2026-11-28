/**
 * Avanza Visual Progress Tracking SaaS - Login Page
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign into demo account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181D] border border-[#23262D] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
        {/* Brand Header */}
        <div className="text-center flex flex-col items-center">
          <Link to="/" className="w-12 h-12 rounded-2xl bg-[#101114] border border-[#2547E8]/40 p-2 mb-3 flex items-center justify-center transition-transform hover:scale-105">
            <img src="/avanza-logo.svg" alt="Avanza" className="w-full h-full object-contain" />
          </Link>
          <h1 className="font-heading font-extrabold text-2xl text-white">Welcome Back</h1>
          <p className="text-xs text-[#8E99A8] mt-1">
            Sign in to document today's visible proof of progress.
          </p>
        </div>

        {/* Demo Account Quick Pill */}
        <button
          onClick={handleDemo}
          disabled={isSubmitting}
          className="flex items-center justify-center gap-2 bg-[#101114] hover:bg-[#1D2027] border border-[#23262D] p-3 rounded-xl text-xs font-semibold text-[#EEF0F2] transition-colors"
        >
          <Sparkles className="w-4 h-4 text-[#C6F04A]" />
          <span>One-Click Instant Demo Login</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#55606D]">
          <div className="flex-1 h-[1px] bg-[#23262D]" />
          <span>or sign in with email</span>
          <div className="flex-1 h-[1px] bg-[#23262D]" />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] text-[#2547E8] hover:text-[#5F31C4] transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-3 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Signing In...' : 'Sign In to Avanza'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#8E99A8]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#2547E8] font-bold hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};
