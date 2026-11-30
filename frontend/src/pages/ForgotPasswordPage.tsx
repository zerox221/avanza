/**
 * Proofly Pro - Forgot & Reset Password Screen
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, Mail, Lock, CheckCircle2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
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
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col justify-between px-6 py-6 bg-[var(--bg)] text-[var(--tx)]">
        {/* Header */}
        <div className="flex items-center justify-between pt-2">
          <Link
            to="/login"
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
              Reset
              <br />
              password
            </h1>
            <p className="text-sm text-[var(--tx2)]">
              Recover access to your daily streaks.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-[var(--er)]/10 border border-[var(--er)]/30 text-xs text-[var(--er)] animate-error-shake">
              {error}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestToken} className="flex flex-col gap-4">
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-3 h-[50px] rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-[15px] flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Sending instructions...' : 'Send reset instructions'}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
                  RESET TOKEN
                </label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste token received"
                  className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base focus:outline-none focus:border-[var(--pr)] font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
                  NEW PASSWORD (MIN 8 CHARS)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New secure password"
                  className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base focus:outline-none focus:border-[var(--pr)]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-3 h-[50px] rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-[15px] flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Updating...' : 'Set new password'}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="text-center flex flex-col items-center gap-4 py-4">
              <div className="w-14 h-14 rounded-full bg-[var(--tint)] flex items-center justify-center text-[var(--pr)]">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="font-bold text-xl text-[var(--tx)]">Password reset successfully</h2>
              <p className="text-xs text-[var(--tx2)] max-w-xs">
                Your password has been updated. You can now log in with your new credentials.
              </p>
              <Link
                to="/login"
                className="mt-2 h-11 px-8 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold flex items-center justify-center"
              >
                Log in now
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center pb-2">
          <Link to="/login" className="text-xs font-medium text-[var(--tx2)] hover:text-[var(--tx)]">
            Remember password? <span className="font-semibold text-[var(--pr)] underline">Back to Log in</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
