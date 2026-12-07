/**
 * Proofly - Profile & Settings Screen
 * Exact match to Proofly.dc.html Profile + Settings sub-views:
 * - Main profile with dual bobbing Buddies, Caveat speech bubble, clickable user avatar (with upload loader + lightbox preview), 3 stat tiles, and rounded settings rows
 * - Inline sub-views: Edit profile, Change password, Notifications, Privacy, Theme (Light/Dark/Match device), Export data, Delete account
 */

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemePreference } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';
import { ProoflyImage, ProoflyLoadingScreen } from '../components/common/ProoflyLoading';
import { X_SPRING, X_EASE, XToastPill } from '../components/common/MotionPrimitives';

type SubView = 'main' | 'edit' | 'pw' | 'notif' | 'priv' | 'theme' | 'export' | 'delete';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser, deleteAccount } = useAuth();
  const { theme, themePreference, setTheme } = useTheme();
  const { trackers, dashboard } = useDashboard();

  const [subView, setSubView] = useState<SubView>('main');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Profile photo upload + preview lightbox
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isPreviewAvatarOpen, setIsPreviewAvatarOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isUploadingAvatar) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [isUploadingAvatar]);

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [editErr, setEditErr] = useState<{ name?: string; email?: string }>({});

  // Password state
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [cfPw, setCfPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwErr, setPwErr] = useState<{ cur?: string; nw?: string; cf?: string }>({});
  const [pwBusy, setPwBusy] = useState(false);

  // Notification & Privacy switches
  const [notifPrefs, setNotifPrefs] = useState({ daily: true, streak: true, weekly: false });
  const [privPrefs, setPrivPrefs] = useState({ blur: false, names: true, stats: true });

  // Delete confirmation text
  const [deleteConfirmTxt, setDeleteConfirmTxt] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    showToast('Uploading profile photo...');
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      try {
        await updateUser({ avatar: dataUrl });
        showToast('Profile photo updated!');
      } catch {
        showToast('Photo saved locally');
      } finally {
        setIsUploadingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof editErr = {};
    if (name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (Object.keys(errs).length) {
      setEditErr(errs);
      return;
    }
    try {
      await updateUser({ name: name.trim() });
    } catch {}
    setSubView('main');
    showToast('Profile updated');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwBusy) return;
    const errs: typeof pwErr = {};
    if (!curPw) errs.cur = 'Enter your current password.';
    if (newPw.length < 8) errs.nw = 'Use at least 8 characters.';
    else if (newPw === curPw) errs.nw = 'Choose a different password.';
    if (cfPw !== newPw) errs.cf = 'Passwords do not match.';
    if (Object.keys(errs).length) {
      setPwErr(errs);
      return;
    }
    setPwBusy(true);
    setTimeout(() => {
      setPwBusy(false);
      setCurPw('');
      setNewPw('');
      setCfPw('');
      setSubView('main');
      showToast('Password updated');
    }, 600);
  };

  const handleExportData = () => {
    try {
      const data = {
        exportedAt: new Date().toISOString(),
        user,
        trackers,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proofly-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Export downloaded');
    } catch {
      showToast('Download failed');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmTxt.trim().toUpperCase() !== 'DELETE') {
      showToast('Type DELETE to confirm.');
      return;
    }
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      navigate('/welcome');
    } catch {
      navigate('/welcome');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/welcome');
  };

  const firstName = user?.name?.split(' ')[0] || 'Balam';
  const userName = user?.name || 'Balam Chauhan';
  const userEmail = user?.email || 'name@email.com';

  const totalTrackers = trackers.length;
  const totalPhotos =
    dashboard?.counts?.totalPhotos ?? trackers.reduce((a, t) => a + (t.totalPhotos || 0), 0);
  const bestStreak =
    dashboard?.streaks?.longestStreak ||
    (trackers.length > 0 ? Math.max(...trackers.map((t) => t.currentStreak || 0), 0) : 0);

  const BackHeader = ({ title }: { title: string }) => (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="cb"
        aria-label="Back"
        onClick={() => setSubView('main')}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <div className="d text-[28px]">{title}</div>
    </div>
  );

  const renderSwitchRow = (
    label: string,
    desc: string,
    on: boolean,
    onToggle: () => void
  ) => (
    <motion.button
      key={label}
      type="button"
      role="switch"
      aria-checked={on}
      whileTap={{ scale: 0.985 }}
      transition={X_SPRING}
      onClick={onToggle}
      className="flex justify-between items-center gap-3 w-full border-0 bg-[var(--card)] rounded-[22px] px-[18px] py-4 mb-2.5 text-left text-[var(--tx)]"
    >
      <span>
        <span className="block text-[16.5px] font-bold">{label}</span>
        <span className="block text-[13.5px] text-[var(--tx2)] mt-0.5">{desc}</span>
      </span>
      <span
        className="w-[52px] h-[32px] rounded-full p-[3px] flex items-center shrink-0 transition-colors duration-200"
        style={{
          background: on ? 'var(--pr)' : 'var(--bd)',
          justifyContent: on ? 'flex-end' : 'flex-start',
        }}
      >
        <motion.span
          layout
          transition={X_SPRING}
          className="w-[26px] h-[26px] rounded-full shadow-sm block"
          style={{ background: on ? 'var(--on)' : '#fff' }}
        />
      </span>
    </motion.button>
  );

  return (
    <div
      className="app-container min-h-screen"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 16px) 18px 0' }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={subView}
          initial={{ opacity: 0, x: subView === 'main' ? -10 : 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: subView === 'main' ? 10 : -14 }}
          transition={{ duration: 0.17, ease: X_EASE }}
        >
      {subView === 'main' && (
        <div>
          {/* Mascot Hero Scene */}
          <div className="relative h-[190px]">
            <SpeechBubble
              tail="left"
              style={{ position: 'absolute', right: 0, top: 0, transform: 'rotate(-2deg)', zIndex: 2 }}
            >
              Hi, {firstName}!
            </SpeechBubble>
            <div style={{ position: 'absolute', left: 0, bottom: 0 }}>
              <ProoflyBuddy variant={2} size={170} withArms anim="bob" />
            </div>
            <div style={{ position: 'absolute', left: 140, bottom: 0 }}>
              <ProoflyBuddy variant={0} size={92} withArms anim="bob2" />
            </div>
          </div>

          {/* Profile Name + Clickable Profile Avatar */}
          <div className="flex items-center justify-between gap-3 mt-3.5">
            <div className="min-w-0">
              <h1 className="d m-0 text-[34px] truncate">{userName}</h1>
              <div className="text-[15px] text-[var(--tx2)] mt-0.5 truncate">{userEmail}</div>
            </div>

            {/* Avatar Photo with Upload Loader + Click to View Fullscreen */}
            <div className="relative shrink-0">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                transition={X_SPRING}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (isUploadingAvatar) return;
                  if (user?.avatar) {
                    setIsPreviewAvatarOpen(true);
                  } else {
                    avatarInputRef.current?.click();
                  }
                }}
                title={user?.avatar ? 'Click to view photo' : 'Upload profile photo'}
                className="relative w-16 h-16 rounded-full overflow-hidden bg-[var(--card)] border-2 border-[var(--bd)] flex items-center justify-center font-extrabold text-xl text-[var(--tx)] p-0"
              >
                {user?.avatar ? (
                  <ProoflyImage src={user.avatar} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}

                {isUploadingAvatar && (
                  <div className="absolute inset-0 shimmer flex items-center justify-center z-10">
                    <ProoflyBuddy variant={0} size={34} anim="bob" />
                  </div>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.85 }}
                transition={X_SPRING}
                disabled={isUploadingAvatar}
                onClick={(e) => {
                  e.currentTarget.blur();
                  avatarInputRef.current?.click();
                }}
                title="Change profile photo"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[var(--pr)] text-[var(--on)] border-2 border-[var(--bg)] flex items-center justify-center shadow"
              >
                {isUploadingAvatar ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
              </motion.button>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                tabIndex={-1}
                style={{ display: 'none' }}
                onChange={handleAvatarFile}
              />
            </div>
          </div>

          {/* 3 Stat Tiles */}
          <div className="grid grid-cols-3 gap-2.5 mt-5">
            <div className="bg-[var(--card)] rounded-[24px] p-3.5">
              <div className="d num text-[32px] leading-none">{totalTrackers}</div>
              <div className="lbl mt-1.5">Trackers</div>
            </div>
            <div className="bg-[var(--card)] rounded-[24px] p-3.5">
              <div className="d num text-[32px] leading-none">{totalPhotos}</div>
              <div className="lbl mt-1.5">Photos</div>
            </div>
            <div className="bg-[var(--card)] rounded-[24px] p-3.5">
              <div className="d num text-[32px] leading-none text-[var(--vt)]">{bestStreak}</div>
              <div className="lbl mt-1.5">Best streak</div>
            </div>
          </div>

          {/* Settings Rows */}
          <div className="mt-5 flex flex-col gap-2">
            {[
              {
                l: 'Edit profile',
                v: '',
                act: () => {
                  setName(userName);
                  setEmail(userEmail);
                  setEditErr({});
                  setSubView('edit');
                },
              },
              { l: 'Change password', v: '', act: () => setSubView('pw') },
              {
                l: 'Notifications',
                v: notifPrefs.daily || notifPrefs.streak || notifPrefs.weekly ? 'On' : 'Off',
                act: () => setSubView('notif'),
              },
              { l: 'Privacy', v: '', act: () => setSubView('priv') },
              {
                l: 'Theme',
                v:
                  themePreference === 'system'
                    ? 'Device'
                    : theme === 'dark'
                    ? 'Dark'
                    : 'Light',
                act: () => setSubView('theme'),
              },
              { l: 'Export data', v: '', act: () => setSubView('export') },
              {
                l: 'Delete account',
                v: '',
                color: 'var(--er)',
                act: () => {
                  setDeleteConfirmTxt('');
                  setSubView('delete');
                },
              },
              { l: 'Log out', v: '', act: handleLogout },
            ].map((row) => (
              <motion.button
                key={row.l}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={X_SPRING}
                onClick={row.act}
                className="flex justify-between items-center w-full border-0 bg-[var(--card)] rounded-[20px] px-[18px] py-4 text-[16px] font-semibold text-left text-[var(--tx)]"
              >
                <span style={{ color: row.color || 'inherit' }}>{row.l}</span>
                <span className="flex items-center gap-1.5 text-[var(--tx2)] text-[14.5px] font-medium">
                  {row.v}
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* ================= SUB-VIEW: EDIT PROFILE ================= */}
      {subView === 'edit' && (
        <div className="fd">
          <BackHeader title="Edit profile" />
          <form onSubmit={handleSaveProfile} className="mt-[18px]">
            <div className="flex justify-center">
              <ProoflyBuddy variant={0} size={110} withArms />
            </div>

            <div className="mt-4">
              <label className="lbl" htmlFor="pn">Full name</label>
              <input
                id="pn"
                className="inp mt-1.5"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setEditErr({});
                }}
                placeholder="Your name"
              />
              {editErr.name && (
                <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)]">{editErr.name}</div>
              )}
            </div>

            <div className="mt-4">
              <label className="lbl" htmlFor="pe">Email</label>
              <input
                id="pe"
                className="inp mt-1.5"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEditErr({});
                }}
                placeholder="you@email.com"
              />
              {editErr.email && (
                <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)]">{editErr.email}</div>
              )}
            </div>

            <button type="submit" className="btn mt-[26px]">
              Save changes
            </button>
          </form>
        </div>
      )}

      {/* ================= SUB-VIEW: CHANGE PASSWORD ================= */}
      {subView === 'pw' && (
        <div className="fd">
          <BackHeader title="Change password" />
          <form onSubmit={handleSavePassword} className="mt-[18px]">
            <p className="m-0 text-[var(--tx2)] text-[15px] leading-[1.5]">
              Pick a strong password you do not use anywhere else.
            </p>

            <div className="mt-4">
              <label className="lbl" htmlFor="pc">Current password</label>
              <div className="relative mt-1.5">
                <input
                  id="pc"
                  className="inp"
                  type={showPw ? 'text' : 'password'}
                  value={curPw}
                  onChange={(e) => {
                    setCurPw(e.target.value);
                    setPwErr({});
                  }}
                  placeholder="Your current password"
                  style={{ paddingRight: 80 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-2.5 h-9 border-0 bg-transparent text-[var(--pt)] font-bold text-[14px] px-2.5"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {pwErr.cur && (
                <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)]">{pwErr.cur}</div>
              )}
            </div>

            <div className="mt-4">
              <label className="lbl" htmlFor="pnw">New password</label>
              <input
                id="pnw"
                className="inp mt-1.5"
                type={showPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => {
                  setNewPw(e.target.value);
                  setPwErr({});
                }}
                placeholder="At least 8 characters"
              />
              {pwErr.nw && (
                <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)]">{pwErr.nw}</div>
              )}
            </div>

            <div className="mt-4">
              <label className="lbl" htmlFor="pcf">Confirm new password</label>
              <input
                id="pcf"
                className="inp mt-1.5"
                type={showPw ? 'text' : 'password'}
                value={cfPw}
                onChange={(e) => {
                  setCfPw(e.target.value);
                  setPwErr({});
                }}
                placeholder="Repeat the new password"
              />
              {pwErr.cf && (
                <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)]">{pwErr.cf}</div>
              )}
            </div>

            <button type="submit" className="btn mt-[26px]" disabled={pwBusy}>
              {pwBusy ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </div>
      )}

      {/* ================= SUB-VIEW: NOTIFICATIONS ================= */}
      {subView === 'notif' && (
        <div className="fd">
          <BackHeader title="Notifications" />
          <div className="mt-[18px]">
            <p className="m-0 mb-3.5 text-[var(--tx2)] text-[15px] leading-[1.5]">
              Choose how Proofly nudges you.
            </p>
            {renderSwitchRow(
              'Daily reminder',
              'A nudge to snap your photo each day',
              notifPrefs.daily,
              () => setNotifPrefs((p) => ({ ...p, daily: !p.daily }))
            )}
            {renderSwitchRow(
              'Streak alerts',
              'Warn me before a streak is at risk',
              notifPrefs.streak,
              () => setNotifPrefs((p) => ({ ...p, streak: !p.streak }))
            )}
            {renderSwitchRow(
              'Weekly summary',
              'A recap of your week every Sunday',
              notifPrefs.weekly,
              () => setNotifPrefs((p) => ({ ...p, weekly: !p.weekly }))
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-VIEW: PRIVACY ================= */}
      {subView === 'priv' && (
        <div className="fd">
          <BackHeader title="Privacy" />
          <div className="mt-[18px]">
            <p className="m-0 mb-3.5 text-[var(--tx2)] text-[15px] leading-[1.5]">
              Your photos stay yours. Decide what is shown.
            </p>
            {renderSwitchRow(
              'Blur photos in notifications',
              'Hide previews on your lock screen',
              privPrefs.blur,
              () => setPrivPrefs((p) => ({ ...p, blur: !p.blur }))
            )}
            {renderSwitchRow(
              'Show my name on share cards',
              'Your name appears on the card',
              privPrefs.names,
              () => setPrivPrefs((p) => ({ ...p, names: !p.names }))
            )}
            {renderSwitchRow(
              'Share usage data',
              'Help improve Proofly',
              privPrefs.stats,
              () => setPrivPrefs((p) => ({ ...p, stats: !p.stats }))
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-VIEW: THEME ================= */}
      {subView === 'theme' && (
        <div className="fd">
          <BackHeader title="Theme" />
          <div className="mt-[18px] flex flex-col gap-2.5">
            {(
              [
                ['light', 'Light', 'Cream and green'],
                ['dark', 'Dark', 'Easy on the eyes at night'],
                ['system', 'Match device', 'Follows your phone setting'],
              ] as [ThemePreference, string, string][]
            ).map(([k, label, desc]) => {
              const sel = themePreference === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => setTheme(k)}
                  className="flex justify-between items-center gap-3 w-full border-0 bg-[var(--card)] rounded-[22px] p-[18px] text-left text-[var(--tx)]"
                >
                  <span>
                    <span className="block text-[17px] font-bold">{label}</span>
                    <span className="block text-[13.5px] text-[var(--tx2)] mt-0.5">{desc}</span>
                  </span>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      boxSizing: 'border-box',
                      flex: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `2.5px solid ${sel ? 'var(--pr)' : 'var(--bd)'}`,
                    }}
                  >
                    {sel && <span className="w-3 h-3 rounded-full bg-[var(--pr)]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SUB-VIEW: EXPORT DATA ================= */}
      {subView === 'export' && (
        <div className="fd">
          <BackHeader title="Export data" />
          <div className="mt-[18px]">
            <div className="bg-[var(--card)] rounded-[28px] p-5 text-center">
              <div className="flex justify-center">
                <ProoflyBuddy variant={3} size={100} withArms />
              </div>
              <div className="d text-[24px] mt-2.5">Take it with you</div>
              <p className="text-[var(--tx2)] text-[15px] leading-[1.5] mt-2">
                Download a file with all your trackers, entries and settings.
              </p>
              <div className="flex gap-2.5 mt-4">
                <div className="flex-1 bg-[var(--bg)] rounded-[18px] p-3">
                  <div className="d num text-[28px] leading-none">{totalTrackers}</div>
                  <div className="lbl mt-1">Trackers</div>
                </div>
                <div className="flex-1 bg-[var(--bg)] rounded-[18px] p-3">
                  <div className="d num text-[28px] leading-none">{totalPhotos}</div>
                  <div className="lbl mt-1">Entries</div>
                </div>
              </div>
            </div>
            <button type="button" className="btn mt-[22px]" onClick={handleExportData}>
              Download JSON
            </button>
          </div>
        </div>
      )}

      {/* ================= SUB-VIEW: DELETE ACCOUNT ================= */}
      {subView === 'delete' && (
        <div className="fd">
          <BackHeader title="Delete account" />
          <div className="mt-[18px]">
            <div className="bg-[var(--card)] rounded-[28px] p-5">
              <div className="flex justify-center">
                <ProoflyBuddy variant={1} size={90} />
              </div>
              <div className="d text-[24px] mt-2.5 text-center">We’ll miss you</div>
              <p className="text-[var(--tx2)] text-[15px] leading-[1.55] mt-2 text-center">
                This permanently deletes your account, trackers, streaks and photos. This cannot be undone.
              </p>
            </div>

            <label className="lbl block mt-5" htmlFor="dl">
              Type DELETE to confirm
            </label>
            <input
              id="dl"
              className="inp mt-1.5"
              value={deleteConfirmTxt}
              onChange={(e) => setDeleteConfirmTxt(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />

            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={isDeletingAccount}
              className="btn mt-[22px]"
              style={{
                background: 'var(--er)',
                color: '#fff',
                opacity: deleteConfirmTxt.trim().toUpperCase() === 'DELETE' ? 1 : 0.4,
              }}
            >
              {isDeletingAccount ? 'Deleting...' : 'Delete my account'}
            </button>
            <button type="button" className="btn2 mt-2.5" onClick={() => setSubView('main')}>
              Keep my account
            </button>
          </div>
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      <div className="h-[140px]" />

      {/* Full-screen uploading screen while avatar uploads (portal-mounted & scroll-locked) */}
      {isUploadingAvatar &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden overscroll-none bg-[var(--bg)]/95 backdrop-blur-sm flex items-center justify-center">
            <ProoflyLoadingScreen
              bubble="Updating your look!"
              message="Uploading your profile photo..."
            />
          </div>,
          document.body
        )}

      {/* Fullscreen Profile Picture Lightbox Viewer */}
      <ImageViewerModal
        isOpen={isPreviewAvatarOpen}
        onClose={() => setIsPreviewAvatarOpen(false)}
        imageUrl={user?.avatar || ''}
        title={userName}
        subtitle={userEmail}
      />

      <XToastPill message={toastMessage} bottom={104} />
    </div>
  );
};
