import { useState, useEffect } from 'react';
import { db, onSnapshotsInSync } from './firebase';

export type SyncState = 'online' | 'offline' | 'syncing' | 'synced';

export function useSyncStatus() {
  const [status, setStatus] = useState<SyncState>('online');
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Track synchronization
    const unsubscribe = onSnapshotsInSync(db, () => {
      // Small delay to ensure state reflects sync
      setTimeout(() => {
        setStatus(prev => {
          if (!window.navigator.onLine) return 'offline';
          return 'synced';
        });
      }, 500);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isOnline) {
      setStatus('offline');
    } else {
      // If we are online, check if there are pending writes
      // This is a bit complex with standard SDK, but we can assume 'synced' 
      // after onSnapshotsInSync triggers.
      setStatus('online');
    }
  }, [isOnline]);

  return { status, isOnline };
}
