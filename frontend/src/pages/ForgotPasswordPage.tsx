/**
 * Avanza Visual Progress Tracking SaaS - Forgot & Reset Password Page
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Mail, Lock, Key, ArrowRight, CheckCircle2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'success'>('request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await api.forgotPassword(email);
      setMessage(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
      setStep('reset');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset instructions');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await api.resetPassword(resetToken, newPassword);
      setMessage(res.message);
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181D] border border-[#23262D] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
        <div className="text-center flex flex-col items-center">
          <Link to="/" className="w-12 h-12 rounded-2xl bg-[#101114] border border-[#2547E8]/40 p-2 mb-3 flex items-center justify-center">
            <img src="/avanza-logo.svg" alt="Avanza" className="w-full h-full object-contain" />
          </Link>
          <h1 className="font-heading font-extrabold text-2xl text-white">Reset Password</h1>
          <p className="text-xs text-[#8E99A8] mt-1">Recover your Avanza account access</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestToken} className="flex flex-col gap-4">
            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                Your Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#2547E8]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Generate Reset Token'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <p className="text-xs text-[#C6F04A] bg-[#C6F04A]/10 p-3 rounded-xl border border-[#C6F04A]/30">
              Reset token generated! Enter your token and new password below.
            </p>

            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                Reset Token
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#2547E8]"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                New Password (min 6 chars)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#2547E8]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Updating...' : 'Set New Password'}
            </button>
          </form>
        )}

        {step === 'success' && (
          <div className="text-center py-4 flex flex-col items-center gap-3">
            <CheckCircle2 className="w-12 h-12 text-[#C6F04A]" />
            <h3 className="font-heading font-bold text-lg text-white">Password Updated</h3>
            <p className="text-xs text-[#8E99A8]">{message}</p>
            <Link
              to="/login"
              className="mt-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-6 py-2.5 rounded-xl text-xs font-bold"
            >
              Log In Now
            </Link>
          </div>
        )}

        <div className="text-center">
          <Link to="/login" className="text-xs text-[#8E99A8] hover:text-[#EEF0F2]">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
