/**
 * Avanza Visual Progress Tracking SaaS - User Settings & Profile Page
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/layout/Navbar';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { getPlanetAvatarUrl } from '../utils/avatar';
import {
  Settings,
  User,
  Globe,
  Bell,
  Moon,
  Sun,
  Shield,
  LogOut,
  Check,
  Save,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'UTC');
  const [theme, setTheme] = useState<'dark' | 'light'>(user?.theme || 'dark');
  const [reminderTime, setReminderTime] = useState(user?.notifications?.reminderTime || '20:00');
  const [emailReminders, setEmailReminders] = useState(
    user?.notifications?.emailReminders ?? true
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      await updateUser({
        name,
        bio,
        timezone,
        theme,
        notifications: {
          reminderTime,
          emailReminders,
          streakReminders: true,
        },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDetectTimezone = () => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setTimezone(detected);
    } catch (e) {
      // Ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDeleteAccountConfirm = async () => {
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      navigate('/welcome');
    } catch (err: any) {
      alert(err.message || 'Failed to delete account.');
      setIsDeletingAccount(false);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] pb-24 md:pb-12">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col gap-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-5 h-5 text-[#2547E8]" />
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
              Profile & Preferences
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#8E99A8]">
            Manage your personal profile, local timezone, and notifications.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
          {/* Profile Section */}
          <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#23262D]">
              <User className="w-4 h-4 text-[#2547E8]" />
              <h3 className="font-heading font-bold text-base text-white">Account Details</h3>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 mb-2">
              <div className="w-16 h-16 rounded-full bg-[#1D2027] border-2 border-[#2547E8]/40 overflow-hidden flex items-center justify-center shadow-lg shadow-[#2547E8]/20">
                <img
                  src={user?.avatar || getPlanetAvatarUrl(user?.name)}
                  alt={user?.name || 'Profile Avatar'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center sm:text-left">
                <span className="text-sm font-bold text-white block">{user?.name}</span>
                <span className="text-xs text-[#8E99A8]">{user?.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#2547E8]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-[#101114]/60 border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-[#55606D] cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                Bio / Personal Commitment
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                maxLength={200}
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          {/* Timezone Preference */}
          <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#23262D]">
              <Globe className="w-4 h-4 text-[#2547E8]" />
              <h3 className="font-heading font-bold text-base text-white">
                Timezone & Daily Reset
              </h3>
            </div>

            <p className="text-xs text-[#8E99A8]">
              Your daily capture allowance and calendar heatmaps calculate strictly in your selected timezone.
            </p>

            <div className="flex items-center gap-3">
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="e.g. Asia/Kolkata, America/New_York, Europe/London"
                className="flex-1 bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#2547E8]"
              />
              <button
                type="button"
                onClick={handleDetectTimezone}
                className="bg-[#101114] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
              >
                Auto Detect
              </button>
            </div>
          </div>

          {/* Notifications & Reminders */}
          <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#23262D]">
              <Bell className="w-4 h-4 text-[#2547E8]" />
              <h3 className="font-heading font-bold text-base text-white">Daily Reminder</h3>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">Capture Reminder Time</span>
                <span className="text-[11px] text-[#8E99A8]">
                  Receive a prompt to capture your daily progress photo
                </span>
              </div>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="bg-[#101114] border border-[#23262D] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          {/* Theme Preference */}
          <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#23262D]">
              <Moon className="w-4 h-4 text-[#C6F04A]" />
              <h3 className="font-heading font-bold text-base text-white">App Appearance</h3>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-sm">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#101114] border-[#2547E8] text-white ring-1 ring-[#2547E8]'
                    : 'bg-[#16181D] border-[#23262D] text-[#8E99A8]'
                }`}
              >
                <Moon className="w-4 h-4 text-[#C6F04A]" />
                <span>Dark Mode (Default)</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-[#101114] border-[#2547E8] text-white ring-1 ring-[#2547E8]'
                    : 'bg-[#16181D] border-[#23262D] text-[#8E99A8]'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          {/* Save Profile Button */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--tx2)] hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out of Avanza</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-6 py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-[#C6F04A]" />
                  <span>Changes Saved</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Danger Zone */}
        <div className="mt-4 p-6 rounded-2xl bg-red-500/5 border border-red-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-red-400 font-sora font-bold text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>Permanently Delete Account</span>
            </div>
            <p className="text-xs text-[#8E99A8]">
              Permanently erase your account, all visual progress trackers, and all photographs from Cloudinary and our servers. This action is irreversible.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 text-xs font-semibold transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Account Deletion Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        title="Delete Avanza Account"
        itemName={user?.name || 'Account'}
        itemType="account"
        warningText="Permanently erase your account, all visual progress trackers, and all photographs from Cloudinary and our servers. This action is irreversible."
        isDeleting={isDeletingAccount}
        onClose={() => !isDeletingAccount && setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAccountConfirm}
      />
    </div>
  );
};
