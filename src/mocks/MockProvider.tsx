import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';
import { hydrateMockDb } from './data/mock-db';
import { hydrateIdentityMockDb } from './data/users';
import { hydrateWorkforceMockDb } from './data/workforce-db';
import { hydrateProfilePhotoStore } from './persistence/profile-photo-store';
import { hydrateSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { hydrateCrossRoleMockDb } from '@/features/portals/data/cross-role-mock-db';
import { initBrowserMocks } from './index';

const MockReadyContext = createContext<boolean>(true);

export function useMocksReady(): boolean {
  return useContext(MockReadyContext);
}

/**
 * Initializes MSW and hydrates the persistent mock identity & workforce DBs in the browser
 * before dependent queries or auth restoration execute.
 */
export function MockProvider({ children }: { children: ReactNode }) {
  const mocksActive = API_CONFIG.enableMocks && environment.isMockMode;
  const [ready, setReady] = useState(!mocksActive);

  useEffect(() => {
    if (!mocksActive) return;

    let cancelled = false;
    void Promise.all([
      initBrowserMocks(),
      hydrateIdentityMockDb(),
      hydrateProfilePhotoStore(),
      hydrateWorkforceMockDb(),
      hydrateMockDb(),
      hydrateSarpanchMockDb(),
      hydrateCrossRoleMockDb(),
    ])
      .catch(() => {
        // Degrade safely without crashing the shell if service worker is unsupported
      })
      .finally(() => {
        if (!cancelled) {
          setReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mocksActive]);

  return <MockReadyContext.Provider value={ready}>{children}</MockReadyContext.Provider>;
}
