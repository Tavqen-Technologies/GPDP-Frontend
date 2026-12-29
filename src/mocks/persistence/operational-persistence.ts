/**
 * IndexedDB persistence & backup store for GPDP operational mock databases
 * (`mockDb`, `sarpanchDb`, `crossRoleMockDb`) and versioned dummy-data cleanup metadata.
 * Strictly isolated to mock/development mode.
 */

const DB_NAME = 'gpdp_operational_v1';
const KV_STORE = 'kv';
const BACKUP_STORE = 'backups';
const DB_VERSION = 1;

export const OPERATIONAL_KEYS = {
  MOCK_DB: 'mock_db_state',
  SARPANCH_DB: 'sarpanch_db_state',
  CROSS_ROLE_DB: 'cross_role_db_state',
  WORKFORCE_CLEANUP_VERSION: 'workforce_cleanup_v1',
} as const;

function openOperationalDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(KV_STORE)) {
          db.createObjectStore(KV_STORE);
        }
        if (!db.objectStoreNames.contains(BACKUP_STORE)) {
          db.createObjectStore(BACKUP_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadOperationalState<T>(key: string): Promise<T | null> {
  const db = await openOperationalDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(KV_STORE, 'readonly');
      const store = tx.objectStore(KV_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveOperationalState<T>(key: string, data: T): Promise<void> {
  const db = await openOperationalDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(KV_STORE, 'readwrite');
      const store = tx.objectStore(KV_STORE);
      store.put(data, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveOperationalBackup(backupKey: string, snapshot: unknown): Promise<void> {
  const db = await openOperationalDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(BACKUP_STORE, 'readwrite');
      const store = tx.objectStore(BACKUP_STORE);
      store.put(
        {
          createdAt: new Date().toISOString(),
          snapshot,
        },
        backupKey,
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
