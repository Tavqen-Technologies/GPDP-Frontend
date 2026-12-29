import type { PanchayatMember, UserRole } from '@/types';

export const PROFILE_PHOTO_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const PROFILE_PHOTO_ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export const PROFILE_PHOTO_ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export interface StoredProfilePhotoRecord {
  key: string;
  villageId: string;
  role: UserRole;
  profileImageUrl: string;
  mimeType: (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number];
  fileSizeBytes: number;
  updatedAt: string;
  updatedBy: string;
}

const DB_NAME = 'gpdp_mock_profile_photos_v1';
const STORE_NAME = 'photos';

const memoryCache = new Map<string, StoredProfilePhotoRecord>();
let hydrated = false;

export function buildProfilePhotoKey(villageId: string, role: UserRole): string {
  return `${villageId.trim()}:${role}`;
}

export function buildUserProfilePhotoKey(userId: string): string {
  return `user:${userId.trim()}`;
}

function openPhotoDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function hydrateProfilePhotoStore(): Promise<void> {
  if (hydrated) return;
  const db = await openPhotoDb();
  if (!db) {
    hydrated = true;
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredProfilePhotoRecord[] | undefined) ?? [];
        for (const row of rows) {
          if (row && typeof row.key === 'string' && typeof row.profileImageUrl === 'string') {
            memoryCache.set(row.key, row);
          }
        }
        hydrated = true;
        resolve();
      };
      req.onerror = () => {
        hydrated = true;
        resolve();
      };
    } catch {
      hydrated = true;
      resolve();
    }
  });
}

export function getStoredRepresentativePhoto(
  villageId: string,
  role: UserRole,
  userId?: string,
): string | null {
  if (userId) {
    const byUser = memoryCache.get(buildUserProfilePhotoKey(userId))?.profileImageUrl;
    if (byUser !== undefined) return byUser;
  }
  return memoryCache.get(buildProfilePhotoKey(villageId, role))?.profileImageUrl ?? null;
}

export function getStoredUserPhoto(userId: string): string | null {
  return memoryCache.get(buildUserProfilePhotoKey(userId))?.profileImageUrl ?? null;
}

export function enrichMemberWithStoredPhoto(
  villageId: string,
  member: PanchayatMember,
): PanchayatMember {
  const storedUrl = getStoredRepresentativePhoto(villageId, member.role);
  return {
    ...member,
    profileImageUrl: storedUrl ?? member.profileImageUrl ?? null,
  };
}

export async function saveStoredRepresentativePhoto(params: {
  villageId: string;
  role: UserRole;
  profileImageUrl: string;
  mimeType: (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number];
  fileSizeBytes: number;
  updatedBy: string;
  userId?: string;
  syncRoleDirectory?: boolean;
}): Promise<StoredProfilePhotoRecord> {
  const nowIso = new Date().toISOString();
  const primaryKey = params.userId
    ? buildUserProfilePhotoKey(params.userId)
    : buildProfilePhotoKey(params.villageId, params.role);

  const record: StoredProfilePhotoRecord = {
    key: primaryKey,
    villageId: params.villageId,
    role: params.role,
    profileImageUrl: params.profileImageUrl,
    mimeType: params.mimeType,
    fileSizeBytes: params.fileSizeBytes,
    updatedAt: nowIso,
    updatedBy: params.updatedBy,
  };
  memoryCache.set(record.key, record);

  const roleKey = buildProfilePhotoKey(params.villageId, params.role);
  const shouldSyncRole = params.syncRoleDirectory !== false && roleKey !== primaryKey;
  const roleRecord: StoredProfilePhotoRecord | null = shouldSyncRole
    ? { ...record, key: roleKey }
    : null;
  if (roleRecord) {
    memoryCache.set(roleKey, roleRecord);
  }

  const db = await openPhotoDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(record);
        if (roleRecord) store.put(roleRecord);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return record;
}

export async function deleteStoredRepresentativePhoto(
  villageId: string,
  role: UserRole,
  userId?: string,
  syncRoleDirectory = true,
): Promise<void> {
  const keysToDelete: string[] = [];
  if (userId) {
    keysToDelete.push(buildUserProfilePhotoKey(userId));
  }
  if (syncRoleDirectory || !userId) {
    keysToDelete.push(buildProfilePhotoKey(villageId, role));
  }

  for (const key of keysToDelete) {
    memoryCache.delete(key);
  }

  const db = await openPhotoDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const key of keysToDelete) {
          store.delete(key);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export function resetProfilePhotoStoreMemory(): void {
  memoryCache.clear();
  hydrated = false;
}

function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot).toLowerCase();
}

export type PhotoValidationError =
  | 'EMPTY_FILE'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_TYPE'
  | 'CORRUPT_IMAGE';

export interface PhotoValidationResult {
  valid: boolean;
  error?: PhotoValidationError;
  mimeType?: (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number];
}

export function validateProfilePhotoClient(file: {
  name: string;
  size: number;
  type: string;
}): PhotoValidationResult {
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, error: 'EMPTY_FILE' };
  }
  if (file.size > PROFILE_PHOTO_MAX_BYTES) {
    return { valid: false, error: 'FILE_TOO_LARGE' };
  }
  if (!(PROFILE_PHOTO_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
    return { valid: false, error: 'UNSUPPORTED_TYPE' };
  }
  const ext = getExtension(file.name);
  if (ext && !(PROFILE_PHOTO_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return { valid: false, error: 'UNSUPPORTED_TYPE' };
  }
  return {
    valid: true,
    mimeType: file.type as (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number],
  };
}

/**
 * Backend-grade binary signature check verifying JPEG, PNG, or WebP magic bytes.
 */
function hasValidImageSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    const riff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return riff && webp;
  }
  return false;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export async function validateAndEncodeUploadedPhoto(file: File): Promise<
  | {
      ok: true;
      dataUrl: string;
      mimeType: (typeof PROFILE_PHOTO_ALLOWED_MIME_TYPES)[number];
      fileSizeBytes: number;
    }
  | {
      ok: false;
      error: PhotoValidationError;
    }
> {
  const metaCheck = validateProfilePhotoClient(file);
  if (!metaCheck.valid || !metaCheck.mimeType) {
    return { ok: false, error: metaCheck.error ?? 'UNSUPPORTED_TYPE' };
  }

  const buffer =
    typeof file.arrayBuffer === 'function'
      ? await file.arrayBuffer()
      : await new Response(file).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!hasValidImageSignature(bytes, metaCheck.mimeType)) {
    return { ok: false, error: 'CORRUPT_IMAGE' };
  }

  const dataUrl = `data:${metaCheck.mimeType};base64,${uint8ToBase64(bytes)}`;
  return {
    ok: true,
    dataUrl,
    mimeType: metaCheck.mimeType,
    fileSizeBytes: bytes.byteLength,
  };
}
