/**
 * Avanza Visual Progress Tracking SaaS - Register Page
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AvanzaBrand } from '../components/common/AvanzaBrand';
import { getPlanetAvatarUrl } from '../utils/avatar';
import { User, Lock, Mail, ArrowRight, ShieldCheck, Globe, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await register(name.trim(), email.trim(), password, timezone);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181D] border border-[#23262D] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-1">
          <Link to="/" className="mb-2 transition-transform hover:scale-105">
            <AvanzaBrand size="lg" showSymbol={true} />
          </Link>
          <h1 className="font-sora font-bold text-xl text-white">Create Your Account</h1>
          <p className="text-xs text-[#8E99A8]">
            One day. One photo. Visible proof of progress.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Dynamic Planet Avatar Live Preview */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#101114] border border-[#23262D]">
            <div className="w-14 h-14 rounded-full overflow-hidden bg-[#16181D] border-2 border-[#2547E8]/40 shrink-0 flex items-center justify-center shadow-lg shadow-[#2547E8]/20">
              <img
                src={getPlanetAvatarUrl(name || 'Felix')}
                alt="Profile Planet Avatar Preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#C6F04A]" /> Profile Avatar
              </span>
              <span className="text-xs text-[#8E99A8] truncate mt-0.5">
                {name.trim() ? `Personalized for "${name.trim()}"` : 'Type your name to preview your planet avatar'}
              </span>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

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
                placeholder="alex@example.com"
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Password (min. 6 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Timezone (for accurate daily reset)
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#55606D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-3 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Creating Account...' : 'Get Started with Avanza'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#8E99A8]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#2547E8] font-bold hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};
