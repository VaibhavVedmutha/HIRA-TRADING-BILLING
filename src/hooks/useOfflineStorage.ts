import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export function useOfflineStorage() {
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [isStoragePersisted, setIsStoragePersisted] = useState(false);

  useEffect(() => {
    // Request persistent storage so Android/iPad browsers do not evict saved slips
    if (typeof navigator !== 'undefined' && navigator.storage) {
      if (navigator.storage.persisted) {
        navigator.storage
          .persisted()
          .then((persisted) => {
            if (persisted) {
              setIsStoragePersisted(true);
            } else if (navigator.storage.persist) {
              navigator.storage
                .persist()
                .then((granted) => setIsStoragePersisted(granted))
                .catch(() => {});
            }
          })
          .catch(() => {});
      }
    }

    // Check if an active service worker already controls this page
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      if (navigator.serviceWorker.controller) {
        setIsOfflineReady(true);
      }
    }

    try {
      registerSW({
        immediate: true,
        onOfflineReady() {
          setIsOfflineReady(true);
        },
        onRegisteredSW(_url, registration) {
          if (registration?.active) {
            setIsOfflineReady(true);
          }
        },
      });
    } catch {
      // Service worker unsupported in restricted preview frames
    }
  }, []);

  return { isOfflineReady, isStoragePersisted };
}
