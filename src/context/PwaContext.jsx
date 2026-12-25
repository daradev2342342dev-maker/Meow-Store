import React, { createContext, useContext, useState, useEffect } from 'react';

const PwaContext = createContext();

export const PwaProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Platform detection
  const userAgent = typeof window !== 'undefined' ? (window.navigator.userAgent || '') : '';
  const isIOS = /iPad|iPhone|iPod/.test(userAgent) || 
    (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);
  const isWindows = /Windows/i.test(userAgent);
  const isMac = /Macintosh|Mac OS X/i.test(userAgent) && !isIOS;
  const isMobile = isIOS || isAndroid || /Mobi|Tablet/i.test(userAgent);

  useEffect(() => {
    // Check if already in standalone display mode
    const checkStandalone = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true ||
        document.referrer.includes('android-app://');
      setIsInstalled(isStandalone);
    };

    checkStandalone();

    // Listen for beforeinstallprompt (Chrome, Edge, Android, Windows, Mac)
    const handleBeforeInstallPrompt = (e) => {
      // Keep native installation available alongside the manual install button.
      setDeferredPrompt(e);
    };

    // Listen for appinstalled
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsModalOpen(false);
      console.log('🎉 Meow store successfully installed as PWA!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const openInstallModal = () => setIsModalOpen(true);
  const closeInstallModal = () => setIsModalOpen(false);

  const promptInstall = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the PWA install prompt');
          setIsInstalled(true);
        } else {
          console.log('User dismissed the PWA install prompt');
        }
        setDeferredPrompt(null);
      } catch (err) {
        setDeferredPrompt(null);
        openInstallModal();
      }
    } else {
      // If native deferred prompt is not directly available (e.g. iOS or already passed), open the rich guided modal
      openInstallModal();
    }
  };

  const platform = isIOS ? 'ios' : isAndroid ? 'android' : isWindows ? 'windows' : isMac ? 'mac' : 'desktop';

  return (
    <PwaContext.Provider
      value={{
        canInstall: !!deferredPrompt || isIOS,
        deferredPrompt,
        isInstalled,
        isIOS,
        isAndroid,
        isWindows,
        isMac,
        isMobile,
        platform,
        isModalOpen,
        openInstallModal,
        closeInstallModal,
        promptInstall
      }}
    >
      {children}
    </PwaContext.Provider>
  );
};

export const usePwa = () => useContext(PwaContext);
