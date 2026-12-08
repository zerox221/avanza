import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProoflyBuddy } from './ProoflyBuddy';
import { X_SPRING, X_SOFT_SPRING } from './MotionPrimitives';

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone
  );
}

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(() =>
    typeof window !== 'undefined' ? window.__prooflyInstallPrompt || null : null
  );
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkStandalone());

  useEffect(() => {
    if (isInstalled) return;
    const dismissed = localStorage.getItem('proofly_pwa_dismissed');
    if (dismissed) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    if (window.__prooflyInstallPrompt) {
      timer = setTimeout(() => {
        setDeferredPrompt(window.__prooflyInstallPrompt);
        setShowBanner(true);
      }, 2000);
    }

    const onReady = () => {
      if (!window.__prooflyInstallPrompt) return;
      setDeferredPrompt(window.__prooflyInstallPrompt);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setShowBanner(true), 2000);
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      window.__prooflyInstallPrompt = e;
      onReady();
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setShowBanner(false);
      setDeferredPrompt(null);
      window.__prooflyInstallPrompt = null;
    };

    window.addEventListener('proofly-install-ready', onReady);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('proofly-install-ready', onReady);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [isInstalled]);

  const handleInstallClick = async () => {
    const promptEvt = deferredPrompt || window.__prooflyInstallPrompt;
    if (!promptEvt) return;
    promptEvt.prompt();
    const { outcome } = await promptEvt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    window.__prooflyInstallPrompt = null;
    setShowBanner(false);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('proofly_pwa_dismissed', 'true');
  };

  return (
    <AnimatePresence>
      {!isInstalled && showBanner && deferredPrompt && (
        <motion.div
          initial={{ y: -48, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -48, opacity: 0, scale: 0.96 }}
          transition={X_SOFT_SPRING}
          className="fixed left-3 right-3 z-50 max-w-[440px] mx-auto p-3.5 rounded-[24px] bg-[var(--card)] border border-[var(--bd)] shadow-2xl flex items-center justify-between gap-3"
          style={{ top: 'calc(12px + env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[16px] bg-[var(--bg)] flex items-center justify-center border border-[var(--bd)] shrink-0">
              <ProoflyBuddy variant={0} size={30} withArms />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[14px] text-[var(--tx)] truncate">
                Install Proofly
              </span>
              <span className="text-[12px] text-[var(--tx2)] truncate">
                Add to your Home Screen for quick snaps
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={X_SPRING}
              onClick={handleInstallClick}
              className="px-4 py-2 rounded-full bg-[var(--pr)] text-[var(--on)] text-[13px] font-extrabold shadow-sm"
            >
              Install
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.86 }}
              transition={X_SPRING}
              onClick={handleDismiss}
              aria-label="Dismiss"
              className="w-8 h-8 rounded-full bg-[var(--bg)] text-[var(--tx2)] hover:text-[var(--tx)] flex items-center justify-center"
            >
              <X size={15} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
