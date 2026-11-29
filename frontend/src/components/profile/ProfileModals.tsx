import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getPlanetAvatarUrl } from '../../utils/avatar';
import {
  X,
  Check,
  KeyRound,
  Eye,
  EyeOff,
  User,
  Globe,
  Bell,
  Shield,
  Clock,
  Sparkles,
  Lock,
  Cloud,
  FileText,
} from 'lucide-react';

/* -------------------------------------------------------------
 * 1. Change Password Modal
 * ------------------------------------------------------------- */
interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill out all password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      onSuccess(res.message || 'Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 shadow-2xl z-10 flex flex-col gap-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#2547E8]/15 border border-[#2547E8]/30 flex items-center justify-center text-[#2547E8]">
                <KeyRound size={18} />
              </div>
              <h3 className="font-sora font-bold text-base text-white">Change Password</h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#1C1F26] flex items-center justify-center text-[#8E99A8] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {error && (
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 pr-10 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-3 text-[#55606D] hover:text-[#8E99A8]"
                >
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 px-3.5 pr-10 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-3 text-[#55606D] hover:text-[#8E99A8]"
                >
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full h-11 px-3.5 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl bg-[#23262D] text-white text-xs font-semibold hover:bg-[#2A2E37]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 rounded-xl bg-[#2547E8] hover:bg-[#1f3bc9] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#2547E8]/20 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------
 * 2. Edit Profile Modal (with dynamic Planet Avatar preview!)
 * ------------------------------------------------------------- */
interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [timezone, setTimezone] = useState(user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const previewAvatar = getPlanetAvatarUrl(name.trim() || user?.name || 'User');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await updateUser({
        name: name.trim(),
        bio: bio.trim(),
        timezone,
        avatar: previewAvatar,
      });
      onSuccess('Profile updated successfully!');
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 shadow-2xl z-10 flex flex-col gap-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#2547E8]/15 border border-[#2547E8]/30 flex items-center justify-center text-[#2547E8]">
                <User size={18} />
              </div>
              <h3 className="font-sora font-bold text-base text-white">Edit Profile</h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#1C1F26] flex items-center justify-center text-[#8E99A8] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {/* Live Planet Avatar Preview */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#101114] border border-[#23262D]">
              <div className="w-14 h-14 rounded-full border-2 border-[#2547E8]/50 overflow-hidden bg-[#16181D] flex items-center justify-center p-0.5 shrink-0">
                <img src={previewAvatar} alt="Planet Avatar" className="w-full h-full object-cover rounded-full" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Sparkles size={12} className="text-[#C6F04A]" /> Planet Avatar
                </span>
                <span className="text-[10px] text-[#8E99A8]">
                  Auto-generated unique celestial seed from your name
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full h-11 px-3.5 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Bio / Personal Focus
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                placeholder="What transformations are you tracking?"
                className="w-full p-2.5 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                  Timezone
                </label>
                <button
                  type="button"
                  onClick={() => setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')}
                  className="text-[10px] font-semibold text-[#2547E8] hover:underline"
                >
                  Auto-Detect
                </button>
              </div>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#101114] border border-[#23262D] text-xs text-white font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl bg-[#23262D] text-white text-xs font-semibold hover:bg-[#2A2E37]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 rounded-xl bg-[#2547E8] hover:bg-[#1f3bc9] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#2547E8]/20 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------
 * 3. Notifications Modal
 * ------------------------------------------------------------- */
interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user, updateUser } = useAuth();
  const [reminderTime, setReminderTime] = useState(user?.notifications?.reminderTime || '20:00');
  const [emailReminders, setEmailReminders] = useState(user?.notifications?.emailReminders ?? true);
  const [streakReminders, setStreakReminders] = useState(user?.notifications?.streakReminders ?? true);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUser({
        notifications: {
          reminderTime,
          emailReminders,
          streakReminders,
        },
      });
      onSuccess('Notification preferences updated!');
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to update notification settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 shadow-2xl z-10 flex flex-col gap-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#2547E8]/15 border border-[#2547E8]/30 flex items-center justify-center text-[#2547E8]">
                <Bell size={18} />
              </div>
              <h3 className="font-sora font-bold text-base text-white">Notifications</h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#1C1F26] flex items-center justify-center text-[#8E99A8] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {/* Daily Prompt Time */}
            <div className="flex flex-col gap-1 p-3 rounded-xl bg-[#101114] border border-[#23262D]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Clock size={14} className="text-[#2547E8]" /> Daily Capture Time
                </span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-[#16181D] border border-[#23262D] text-xs text-[#C6F04A] font-mono font-bold"
                />
              </div>
              <span className="text-[10px] text-[#8E99A8]">
                Optimal reminder hour to capture your daily progress photograph.
              </span>
            </div>

            {/* Email Reminders Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#101114] border border-[#23262D]">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-white">Email Digest & Alerts</span>
                <span className="text-[10px] text-[#8E99A8]">Receive daily email reminders</span>
              </div>
              <button
                type="button"
                onClick={() => setEmailReminders(!emailReminders)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                  emailReminders ? 'bg-[#2547E8]' : 'bg-[#23262D]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    emailReminders ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Streak Saver Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#101114] border border-[#23262D]">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-white">Streak Saver Alerts</span>
                <span className="text-[10px] text-[#8E99A8]">Alert 2 hours before midnight if uncaptured</span>
              </div>
              <button
                type="button"
                onClick={() => setStreakReminders(!streakReminders)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                  streakReminders ? 'bg-[#C6F04A]' : 'bg-[#23262D]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-black transition-transform ${
                    streakReminders ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl bg-[#23262D] text-white text-xs font-semibold hover:bg-[#2A2E37]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSave}
                className="h-10 rounded-xl bg-[#2547E8] hover:bg-[#1f3bc9] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#2547E8]/20 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------
 * 4. Privacy & Vault Modal
 * ------------------------------------------------------------- */
interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  isOpen,
  onClose,
  onExport,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 shadow-2xl z-10 flex flex-col gap-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#2547E8]/15 border border-[#2547E8]/30 flex items-center justify-center text-[#2547E8]">
                <Shield size={18} />
              </div>
              <h3 className="font-sora font-bold text-base text-white">Privacy & Security</h3>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#1C1F26] flex items-center justify-center text-[#8E99A8] hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="p-3 rounded-xl bg-[#101114] border border-[#23262D] flex items-start gap-2.5">
              <Lock size={16} className="text-[#C6F04A] mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">Encrypted Private Vault</span>
                <span className="text-[10px] text-[#8E99A8] leading-relaxed">
                  Your photographs are private by default. Only you can access your habit timeline.
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#101114] border border-[#23262D] flex items-start gap-2.5">
              <Cloud size={16} className="text-[#2547E8] mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">Cloudinary Storage Sync</span>
                <span className="text-[10px] text-[#8E99A8] leading-relaxed">
                  Assets are stored in a dedicated high-durability cloud bucket with automatic cascade deletion.
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#101114] border border-[#23262D] flex items-start gap-2.5">
              <FileText size={16} className="text-violet-400 mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">GDPR & Data Ownership</span>
                <span className="text-[10px] text-[#8E99A8] leading-relaxed">
                  You own 100% of your data. You can export or erase your entire history anytime.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={onExport}
                className="h-10 rounded-xl bg-[#23262D] hover:bg-[#2A2E37] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl bg-[#2547E8] text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
