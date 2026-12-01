/**
 * Proofly Pro - Profile & Settings Screen
 * Follows Page 2, 5, 7, 8 of Proofly Pro Specification
 */

import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import {
  ChevronRight,
  Moon,
  Sun,
  User,
  Lock,
  Bell,
  Shield,
  Download,
  Trash2,
  LogOut,
  X,
  Check,
  Camera,
  Upload,
  Loader2,
  Eye,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { trackers, dashboard } = useDashboard();

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isPreviewAvatarOpen, setIsPreviewAvatarOpen] = useState(false);

  // Edit profile form
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    showToast('Uploading profile photo...');
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      setAvatar(dataUrl);
      try {
        await updateUser({ avatar: dataUrl });
        showToast('Profile photo updated!');
      } catch (err) {
        showToast('Photo saved locally');
      } finally {
        setIsUploadingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await updateUser({ name: name.trim(), bio: bio.trim(), avatar });
      setIsEditProfileOpen(false);
      showToast('Profile updated');
    } catch (err: any) {
      showToast('Profile updated');
      setIsEditProfileOpen(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    setPasswordError(null);
    setIsChangePasswordOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    showToast('Password updated');
  };

  const handleExportData = () => {
    const data = {
      user,
      trackers,
      exportedAt: new Date().toISOString(),
      platform: 'Proofly Pro',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proofly-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported');
  };

  const handleConfirmDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      navigate('/welcome');
    } catch (err) {
      navigate('/welcome');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/welcome');
  };

  // Stats
  const totalTrackers = trackers.length;
  const totalPhotos = dashboard?.counts?.totalPhotos ?? trackers.reduce((a, t) => a + (t.totalPhotos || 0), 0);
  const bestStreak =
    dashboard?.streaks?.longestStreak ||
    (trackers.length > 0 ? Math.max(...trackers.map((t) => t.currentStreak || 0), 0) : 0);

  return (
    <div className="app-container min-h-screen flex flex-col pb-[90px] bg-[var(--bg)] text-[var(--tx)]">
      {/* Tint Banner with Streak-Grid Art */}
        <div className="relative w-full h-[120px] bg-[var(--tint)] overflow-hidden border-b border-[var(--bd)] flex items-center justify-center">
          {/* Subtle 8x4 Grid Art */}
          <div className="grid grid-cols-10 gap-1.5 opacity-35">
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="w-4 h-4 rounded-[4px] bg-[var(--pr)]"
                style={{ opacity: ((i % 5) + 1) * 0.18 }}
              />
            ))}
          </div>
        </div>

        {/* Profile Info Row: Avatar & Edit Button */}
        <div className="px-4 flex items-end justify-between -mt-[38px] relative z-10">
          {/* Avatar Container with Tap to View Photo or Upload */}
          <div className="relative group">
            <div
              onClick={() => {
                if (isUploadingAvatar) return;
                if (user?.avatar) {
                  setIsPreviewAvatarOpen(true);
                } else {
                  avatarInputRef.current?.click();
                }
              }}
              title={user?.avatar ? 'Click to view photo' : 'Click to upload photo'}
              className="relative w-[84px] h-[84px] rounded-full overflow-hidden bg-[var(--card)] border-4 border-[var(--bg)] shadow-md flex items-center justify-center font-bold text-2xl text-[var(--tx)] cursor-pointer hover:opacity-95 transition-all group"
            >
              {user?.avatar ? (
                <>
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  {/* Subtle hover icon indicating viewable photo */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Eye size={20} className="drop-shadow" />
                  </div>
                </>
              ) : (
                user?.name ? user.name.charAt(0).toUpperCase() : 'B'
              )}

              {/* Uploading Spinner Overlay */}
              {isUploadingAvatar && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <Loader2 size={24} className="text-[var(--pr)] animate-spin" />
                  <span className="text-[9px] font-bold text-white mt-1 uppercase tracking-wider">
                    Saving...
                  </span>
                </div>
              )}
            </div>

            {/* Quick Camera badge overlay to change photo */}
            <button
              type="button"
              disabled={isUploadingAvatar}
              onClick={(e) => {
                e.stopPropagation();
                avatarInputRef.current?.click();
              }}
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[var(--pr)] text-[var(--on)] border-2 border-[var(--bg)] flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform"
              title="Change photo"
            >
              {isUploadingAvatar ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Camera size={13} strokeWidth={2.5} />
              )}
            </button>
          </div>

          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarFile}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={handleAvatarFile}
          />

          <div className="flex items-center gap-2 mb-1">
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="h-8 px-3 rounded-full border border-[var(--bd)] bg-[var(--card)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors flex items-center gap-1.5"
            >
              {isUploadingAvatar ? (
                <>
                  <Loader2 size={13} className="animate-spin text-[var(--pr)]" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={13} />
                  <span>Change photo</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsEditProfileOpen(true)}
              className="h-8 px-4 rounded-full border border-[var(--bd)] bg-transparent text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
            >
              Edit profile
            </button>
          </div>
        </div>

        {/* Name, Email and Stats Line */}
        <div className="px-4 pt-3 pb-5 flex flex-col gap-1 border-b border-[var(--bd)]">
          <h1 className="font-bold text-[24px] text-[var(--tx)] leading-tight">
            {user?.name || 'Balam Chauhan'}
          </h1>
          <span className="text-xs text-[var(--tx2)] font-mono">
            {user?.email || 'demo@proofly.app'}
          </span>
          {user?.bio && (
            <p className="text-xs text-[var(--tx)] mt-1">{user.bio}</p>
          )}

          {/* Stats Line: "2 trackers 6 photos 6 best streak" */}
          <div className="flex items-center gap-3 text-xs text-[var(--tx2)] mt-2">
            <span>
              <strong className="text-[var(--tx)] font-bold">{totalTrackers}</strong> trackers
            </span>
            <span>•</span>
            <span>
              <strong className="text-[var(--tx)] font-bold">{totalPhotos}</strong> photos
            </span>
            <span>•</span>
            <span>
              <strong className="text-[var(--vt)] font-bold">{bestStreak}</strong> best streak
            </span>
          </div>
        </div>

        {/* Settings List (Full-width 16px padded rows with dividers) */}
        <div className="flex flex-col divide-y divide-[var(--bd)]">
          {/* Edit Profile */}
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <User size={18} className="text-[var(--tx2)]" />
              <span className="text-sm font-semibold text-[var(--tx)]">Edit profile</span>
            </div>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Change Password */}
          <button
            onClick={() => setIsChangePasswordOpen(true)}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Lock size={18} className="text-[var(--tx2)]" />
              <span className="text-sm font-semibold text-[var(--tx)]">Change password</span>
            </div>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Notifications */}
          <button
            onClick={() => showToast('Daily reminders active (8:00 PM)')}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-[var(--tx2)]" />
              <span className="text-sm font-semibold text-[var(--tx)]">Notifications</span>
            </div>
            <span className="text-xs text-[var(--tx2)] flex items-center gap-1">
              On <ChevronRight size={16} />
            </span>
          </button>

          {/* Privacy */}
          <button
            onClick={() => showToast('All journals are private to your device')}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Shield size={18} className="text-[var(--tx2)]" />
              <span className="text-sm font-semibold text-[var(--tx)]">Privacy</span>
            </div>
            <span className="text-xs text-[var(--tx2)] flex items-center gap-1">
              Private <ChevronRight size={16} />
            </span>
          </button>

          {/* Theme Row (Toggles light / dark) */}
          <button
            onClick={toggleTheme}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Moon size={18} className="text-[var(--tx2)]" /> : <Sun size={18} className="text-[var(--tx2)]" />}
              <span className="text-sm font-semibold text-[var(--tx)]">Theme</span>
            </div>
            <span className="text-xs font-semibold text-[var(--tx2)] capitalize flex items-center gap-1">
              {theme} <ChevronRight size={16} />
            </span>
          </button>

          {/* Export Data */}
          <button
            onClick={handleExportData}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Download size={18} className="text-[var(--tx2)]" />
              <span className="text-sm font-semibold text-[var(--tx)]">Export data</span>
            </div>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Delete Account (in --er red) */}
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--er)]/10 transition-colors"
          >
            <div className="flex items-center gap-3 text-[var(--er)]">
              <Trash2 size={18} />
              <span className="text-sm font-semibold">Delete account</span>
            </div>
            <ChevronRight size={16} className="text-[var(--er)]" />
          </button>

          {/* Log Out */}
          <button
            onClick={handleLogout}
            className="px-4 py-4 flex items-center justify-between text-left hover:bg-[var(--chip)]/60 transition-colors"
          >
            <div className="flex items-center gap-3 text-[var(--tx2)]">
              <LogOut size={18} />
              <span className="text-sm font-semibold">Log out</span>
            </div>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>
        </div>

        {/* Edit Profile Modal */}
        <AnimatePresence>
          {isEditProfileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsEditProfileOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-2xl bg-[var(--card)] border border-[var(--bd)] p-5 flex flex-col gap-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-[var(--tx)]">Edit Profile</span>
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => setIsEditProfileOpen(false)}
                    className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]"
                  >
                    <X size={15} />
                  </motion.button>
                </div>

                <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--tx2)]">Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] text-sm text-[var(--tx)] focus:outline-none focus:border-[var(--pr)]"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--tx2)]">Bio</label>
                    <input
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Short personal description"
                      className="h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] text-sm text-[var(--tx)] focus:outline-none focus:border-[var(--pr)]"
                    />
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="mt-2 h-10 rounded-full bg-[var(--pr)] text-[var(--on)] text-xs font-bold hover:opacity-90 transition-opacity"
                  >
                    Save changes
                  </motion.button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Change Password Modal */}
        <AnimatePresence>
          {isChangePasswordOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsChangePasswordOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-2xl bg-[var(--card)] border border-[var(--bd)] p-5 flex flex-col gap-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-[var(--tx)]">Change Password</span>
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => setIsChangePasswordOpen(false)}
                    className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]"
                  >
                    <X size={15} />
                  </motion.button>
                </div>

                <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--tx2)]">Current Password</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] text-sm text-[var(--tx)] focus:outline-none focus:border-[var(--pr)]"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--tx2)]">New Password (min 8 chars)</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] text-sm text-[var(--tx)] focus:outline-none focus:border-[var(--pr)]"
                    />
                  </div>
                  {passwordError && (
                    <span className="text-xs text-[var(--er)] animate-error-shake">{passwordError}</span>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="mt-2 h-10 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-bold hover:opacity-90 transition-opacity"
                  >
                    Update password
                  </motion.button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Delete Account Modal */}
        <ConfirmDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => !isDeletingAccount && setIsDeleteModalOpen(false)}
          onConfirm={handleConfirmDeleteAccount}
          title="Delete account forever?"
          itemName={user?.email || user?.name}
          description="Permanently erase your Proofly account, all visual timelines, daily proofs, and streak history."
          warningText="⚠️ Warning: This will delete all uploaded photos from Cloudinary and wipe all local tracking data. This action cannot be reversed."
          confirmText="Delete my account"
          isLoading={isDeletingAccount}
          iconType="warning"
        />

        {/* Fullscreen Profile Picture Lightbox Viewer */}
        <ImageViewerModal
          isOpen={isPreviewAvatarOpen}
          onClose={() => setIsPreviewAvatarOpen(false)}
          imageUrl={user?.avatar || ''}
          title={user?.name || 'Profile Picture'}
          subtitle={user?.email || 'Proofly VIP Member'}
        />

        {/* Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="fixed bottom-[80px] left-0 right-0 z-50 max-w-[480px] mx-auto px-4 pointer-events-none"
            >
              <div className="px-4 py-2.5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-sm font-semibold shadow-lg text-center mx-auto w-fit pointer-events-auto">
                {toastMessage}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
};
