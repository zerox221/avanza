/**
 * Proofly - Forgot & Reset Password Screen
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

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
    <div
      className="app-container fd min-h-screen box-border"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 14px) 20px 48px' }}
    >
      <div className="flex justify-between items-center">
        <Link to="/login" className="cb" aria-label="Back">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="font-extrabold text-[18px] tracking-tight">
          proofly<span className="text-[var(--pr)]">.</span>
        </div>
        <div className="w-[42px]" />
      </div>

      <h1 className="d" style={{ fontSize: 40, margin: '20px 0 8px' }}>
        Reset password
      </h1>
      <p style={{ margin: '0 0 18px', color: 'var(--tx2)', fontSize: 16 }}>
        Recover access to your daily streaks.
      </p>

      {error && (
        <div className="mb-4 p-3.5 rounded-[18px] bg-[var(--er)]/10 text-[13px] font-semibold text-[var(--er)] animate-error-shake">
          {error}
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestToken} className="flex flex-col gap-4">
          <div>
            <label className="lbl" htmlFor="fe">Email</label>
            <input
              id="fe"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="you@email.com"
              className="inp mt-1.5"
            />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn mt-2">
            {isSubmitting ? 'Sending...' : 'Send reset instructions'}
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          {message && (
            <div className="p-3.5 rounded-[18px] bg-[var(--tint)] text-[13px] font-semibold text-[var(--pt)]">
              {message}
            </div>
          )}
          <div>
            <label className="lbl" htmlFor="ftok">Reset Token</label>
            <input
              id="ftok"
              type="text"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Paste token"
              className="inp mt-1.5"
            />
          </div>
          <div>
            <label className="lbl" htmlFor="fnp">New Password</label>
            <input
              id="fnp"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="inp mt-1.5"
            />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn mt-2">
            {isSubmitting ? 'Resetting...' : 'Reset password'}
          </button>
        </form>
      )}

      {step === 'success' && (
        <div className="bg-[var(--card)] rounded-[28px] p-6 text-center flex flex-col gap-4 mt-4">
          <div className="d text-[24px]">Password updated!</div>
          <p className="text-[15px] text-[var(--tx2)]">{message || 'You can now log in with your new password.'}</p>
          <button type="button" onClick={() => navigate('/login')} className="btn">
            Back to login
          </button>
        </div>
      )}
    </div>
  );
};
