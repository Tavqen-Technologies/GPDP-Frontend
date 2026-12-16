'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';
import { initBrowserMocks } from './index';

const MockReadyContext = createContext<boolean>(true);

export function useMocksReady(): boolean {
  return useContext(MockReadyContext);
}

export function MockProvider({ children }: { children: ReactNode }) {
  const mocksActive = API_CONFIG.enableMocks && !environment.isProduction;
  const [ready, setReady] = useState(!mocksActive);

  useEffect(() => {
    if (!mocksActive) return;

    let cancelled = false;
    void initBrowserMocks()
      .catch(() => {})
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
