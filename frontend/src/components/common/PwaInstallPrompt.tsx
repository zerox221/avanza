import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);

  useEffect(() => {
    // Check if app is already running standalone
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show prompt banner after 3 seconds if not dismissed
      const dismissed = localStorage.getItem('avanza_pwa_dismissed');
      if (!dismissed) {
        setTimeout(() => setShowBanner(true), 2500);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowBanner(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    setShowBanner(false);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('avanza_pwa_dismissed', 'true');
  };

  if (isInstalled || !showBanner) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="fixed top-3 left-4 right-4 z-50 max-w-[440px] mx-auto p-3.5 rounded-2xl bg-[var(--card)]/95 backdrop-blur-xl border border-[var(--bd)] shadow-2xl flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Avanza"
            className="w-10 h-10 rounded-xl object-cover shadow-sm border border-[var(--bd)] shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-sora font-bold text-xs text-[var(--tx)] truncate">
              Install Avanza App
            </span>
            <span className="text-[11px] text-[var(--tx2)] truncate">
              Add to Home Screen for quick daily proof
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--pr)] text-white text-xs font-bold shadow-md shadow-[var(--pr)]/30 hover:scale-105 active:scale-95 transition-all"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            aria-label="Dismiss"
            className="w-7 h-7 rounded-full text-[var(--tx2)] hover:text-[var(--tx)] flex items-center justify-center transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
