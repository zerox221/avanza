import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { getPlanetAvatarUrl } from '../utils/avatar';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import {
  ChangePasswordModal,
  EditProfileModal,
  NotificationsModal,
  PrivacyModal,
} from '../components/profile/ProfileModals';
import {
  User,
  Shield,
  Bell,
  Sun,
  Moon,
  Download,
  Trash2,
  LogOut,
  KeyRound,
  Check,
  ChevronRight,
  Flame,
  Camera,
  Compass,
  Smartphone,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, logout, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { dashboard, trackers } = useDashboard();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const stats = {
    trackers: trackers.length,
    photos: dashboard?.counts?.totalPhotos ?? 0,
    bestStreak: dashboard?.streaks?.longestStreak ?? 0,
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ user, stats, exportedAt: new Date().toISOString() }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'avanza-my-data.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Your data has been exported.');
  };

  const handleInstallPwa = () => {
    // If standalone already
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      showToast('Avanza is already installed as an app.');
      return;
    }
    showToast('To install, tap browser menu (or share on iOS) → "Add to Home Screen".');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/welcome');
  };

  const handleDeleteAccountConfirm = async () => {
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      navigate('/welcome');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete account.');
      setIsDeletingAccount(false);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="app-container flex flex-col pb-[110px] min-h-screen"
    >
      {/* Top Header */}
      <header className="px-5 pt-6 pb-3 sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--bd)]">
        <h1 className="font-sora font-bold text-2xl text-[var(--tx)]">Profile</h1>
      </header>

      {/* Main Content */}
      <main className="px-5 py-6 flex flex-col gap-6">
        {/* User Card */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-20 h-20 rounded-full border-2 border-[#2547E8]/40 shadow-xl shadow-[#2547E8]/20 overflow-hidden bg-[#16181D] flex items-center justify-center p-0.5">
            <img
              src={user?.avatar || getPlanetAvatarUrl(user?.name)}
              alt={user?.name || 'User Profile Avatar'}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <h2 className="font-sora font-bold text-xl text-[var(--tx)] mt-1">
            {user?.name || 'Avanza User'}
          </h2>
          <span className="text-xs text-[var(--tx2)] font-mono -mt-1">
            {user?.email || 'user@avanza.app'}
          </span>
        </div>

        {/* 3 Key Stats: Trackers, Photos, Streak */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col items-center text-center shadow-sm">
            <span className="font-sora font-bold text-2xl text-[var(--tx)]">
              {stats.trackers}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)] mt-0.5">
              TRACKERS
            </span>
          </div>

          <div className="p-3.5 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col items-center text-center shadow-sm">
            <span className="font-sora font-bold text-2xl text-[#C6F04A]">
              {stats.photos}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)] mt-0.5">
              PHOTOS
            </span>
          </div>

          <div className="p-3.5 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col items-center text-center shadow-sm">
            <span className="font-sora font-bold text-2xl text-[#5F31C4]">
              {stats.bestStreak}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)] mt-0.5">
              STREAK
            </span>
          </div>
        </div>

        {/* Settings List */}
        <div className="rounded-[22px] bg-[var(--card)] border border-[var(--bd)] overflow-hidden shadow-sm flex flex-col divide-y divide-[var(--bd)]">
          {/* Edit Profile */}
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Edit profile</span>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Change Password */}
          <button
            onClick={() => setIsChangePasswordOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Change password</span>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Notifications */}
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Notifications</span>
            <span className="text-xs text-[var(--pr)] font-semibold">Active</span>
          </button>

          {/* Privacy */}
          <button
            onClick={() => setIsPrivacyOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Privacy</span>
            <ChevronRight size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Install App (PWA) */}
          <button
            onClick={handleInstallPwa}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Smartphone size={16} className="text-[var(--pr)]" />
              <span className="text-sm font-medium text-[var(--tx)]">Install Avanza app</span>
            </div>
            <span className="text-[11px] text-[#C6F04A] font-bold">PWA</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Theme</span>
            <div className="flex items-center gap-1.5 text-xs text-[var(--tx2)] font-semibold">
              {theme === 'dark' ? (
                <>
                  <Moon size={14} className="text-[#C6F04A]" /> Dark
                </>
              ) : (
                <>
                  <Sun size={14} className="text-[#2547E8]" /> Light
                </>
              )}
            </div>
          </button>

          {/* Export Data */}
          <button
            onClick={handleExportData}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors"
          >
            <span className="text-sm font-medium text-[var(--tx)]">Export data</span>
            <Download size={16} className="text-[var(--tx2)]" />
          </button>

          {/* Delete Account */}
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-red-500/10 transition-colors text-red-400"
          >
            <span className="text-sm font-medium">Delete account</span>
            <Trash2 size={16} />
          </button>

          {/* Log Out */}
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[var(--chip)]/50 transition-colors text-[var(--tx2)] hover:text-[var(--tx)]"
          >
            <span className="text-sm font-semibold">Log out</span>
            <LogOut size={16} />
          </button>
        </div>
      </main>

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

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Notifications Modal */}
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Privacy Modal */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        onExport={handleExportData}
      />

      {/* Toast Notification Pill */}
      {toastMessage && (
        <div className="fixed bottom-[96px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <Check size={14} />
          <span>{toastMessage}</span>
        </div>
      )}
    </motion.div>
  );
};
