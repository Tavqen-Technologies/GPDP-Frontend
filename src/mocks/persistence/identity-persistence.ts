/**
 * Salted deterministic password hashing & IndexedDB persistence for the dev/mock identity store.
 * Strictly isolated to mock mode; never stores plaintext passwords.
 */

const DB_NAME = 'gpdp_mock_identity_v1';
const STORE_NAME = 'kv';
const STATE_KEY = 'identity_state';
const ACTIVE_SID_KEY = 'active_session_id';
const SESSION_COOKIE_NAME = 'gpdp_mock_sid';

/**
 * Synchronous salted 256-bit iterative hash suitable for browser + Node Vitest mock store.
 */
export function hashMockPassword(plain: string, salt = 'gpdp-mock-salt'): string {
  const input = `${salt}:${plain}:tavqen-gpdp`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;

  for (let round = 0; round < 32; round += 1) {
    for (let i = 0; i < input.length; i += 1) {
      const ch = input.charCodeAt(i) ^ ((round * 131 + i) & 0xff);
      h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + ch + round, 0x85ebca6b) >>> 0;
      h3 = Math.imul(h3 ^ (h1 >>> 3), 0xc2b2ae35) >>> 0;
      h4 = Math.imul(h4 + (h2 << 2), 0x27d4eb2f) >>> 0;
    }
  }

  const hex = [h1, h2, h3, h4].map((v) => v.toString(16).padStart(8, '0')).join('');
  return `v1$${salt}$${hex}`;
}

export function verifyMockPassword(plain: string, storedHash: string | undefined): boolean {
  if (!plain || !storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'v1') {
    return false;
  }
  const expected = hashMockPassword(plain, parts[1]);
  return expected === storedHash;
}

export function readMockSessionCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1));
  return value || null;
}

export function writeMockSessionCookie(sessionId: string | null): void {
  if (typeof document === 'undefined') return;
  if (!sessionId) {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    return;
  }
  document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}; path=/; max-age=28800; SameSite=Lax`;
}

function openIdentityDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadPersistedIdentityState<T>(): Promise<T | null> {
  const db = await openIdentityDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePersistedIdentityState<T>(state: T): Promise<void> {
  const db = await openIdentityDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadPersistedActiveSessionId(): Promise<string | null> {
  const fromCookie = readMockSessionCookie();
  if (fromCookie) return fromCookie;
  const db = await openIdentityDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(ACTIVE_SID_KEY);
      req.onsuccess = () => resolve((req.result as string | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePersistedActiveSessionId(sessionId: string | null): Promise<void> {
  writeMockSessionCookie(sessionId);
  const db = await openIdentityDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (sessionId) {
        store.put(sessionId, ACTIVE_SID_KEY);
      } else {
        store.delete(ACTIVE_SID_KEY);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearPersistedIdentityDb(): Promise<void> {
  writeMockSessionCookie(null);
  const db = await openIdentityDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(STATE_KEY);
      store.delete(ACTIVE_SID_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
