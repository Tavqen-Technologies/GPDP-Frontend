// @vitest-environment node
import { describe, expect, it, beforeAll, beforeEach } from 'vitest';
import { apiClient } from '@/services/api/client';
import { portalService } from '@/features/portals/services/portal.service';
import type { PortalRoleSlug } from '@/features/portals/types';
import { membersService } from '@/features/members/services/members.service';
import { getMockDb, MOCK_ROLE_ACCOUNTS, resetMockDb } from '@/mocks/data/mock-db';
import {
  PROFILE_PHOTO_MAX_BYTES,
  getStoredRepresentativePhoto,
  hydrateProfilePhotoStore,
  resetProfilePhotoStoreMemory,
  validateProfilePhotoClient,
} from '@/mocks/persistence/profile-photo-store';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiUpload } from '@/services/api/request';
import { USER_ROLES, type Village, type Ward } from '@/types';

const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const WEBP_HEADER = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);

function makeValidImageFile(
  name: string,
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp',
  bytes: Uint8Array,
): File {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return new File([copy.buffer], name, { type: mimeType });
}

const FIVE_TARGET_ROLES: Array<{
  slug: PortalRoleSlug;
  role: (typeof USER_ROLES)[keyof typeof USER_ROLES];
  memberId?: string;
  wardNumber?: string;
}> = [
  { slug: 'up-sarpanch', role: USER_ROLES.UP_SARPANCH, memberId: 'mem-2' },
  { slug: 'panch', role: USER_ROLES.PANCH, memberId: 'mem-5', wardNumber: '04' },
  { slug: 'kotwar', role: USER_ROLES.KOTWAR, memberId: 'mem-7' },
  { slug: 'grs', role: USER_ROLES.GRS, memberId: 'mem-6' },
  { slug: 'mate', role: USER_ROLES.MATE },
];

describe('Representative Profile Photo Upload & Sync (5 Target Roles)', () => {
  beforeAll(() => {
    apiClient.defaults.adapter = 'fetch';
  });

  beforeEach(async () => {
    resetMockDb();
    resetProfilePhotoStoreMemory();
    await hydrateProfilePhotoStore();
  });

  it.each(FIVE_TARGET_ROLES)(
    'uploads, replaces, syncs, and removes profile photo for $slug',
    async ({ slug, role, memberId, wardNumber }) => {
      // Authenticate as the target representative role
      getMockDb().activeUserId = MOCK_ROLE_ACCOUNTS[role].id;

      // 1. Upload valid PNG photo
      const pngFile = makeValidImageFile(`${slug}-1.png`, 'image/png', PNG_HEADER);
      const uploaded = await portalService.uploadProfilePhoto(slug, pngFile);

      expect(uploaded.profile.profileImageUrl).toMatch(/^data:image\/png;base64,/);

      // Verify profile endpoint returns the uploaded photo
      const fetchedProfile = await portalService.getProfile(slug);
      expect(fetchedProfile.profile.profileImageUrl).toBe(uploaded.profile.profileImageUrl);

      // Verify store holds the photo under the active village + role
      expect(getStoredRepresentativePhoto('gp-demo-001', role)).toBe(
        uploaded.profile.profileImageUrl,
      );

      // 2. Replace with valid JPEG photo
      const jpgFile = makeValidImageFile(`${slug}-2.jpg`, 'image/jpeg', JPEG_HEADER);
      const replaced = await portalService.uploadProfilePhoto(slug, jpgFile);
      expect(replaced.profile.profileImageUrl).toMatch(/^data:image\/jpeg;base64,/);
      expect(replaced.profile.profileImageUrl).not.toBe(uploaded.profile.profileImageUrl);

      // 3. Verify synchronization with Members Directory & Member Detail (when listed in db.members)
      if (memberId) {
        const listRes = await membersService.list({ page: 1, limit: 20 });
        const listed = listRes.data.items.find((m) => m.id === memberId);
        expect(listed?.profileImageUrl).toBe(replaced.profile.profileImageUrl);

        const detailRes = await membersService.getDetail(memberId);
        expect(detailRes.data.profileImageUrl).toBe(replaced.profile.profileImageUrl);
      }

      // 4. Verify synchronization with Ward Panch Directory
      if (wardNumber) {
        const villageRes = await apiGet<{ village: Village; wards: Ward[] }>(
          API_ENDPOINTS.CITIZEN.VILLAGE,
        );
        const ward = villageRes.data.wards.find((w) => w.wardNumber === wardNumber);
        expect(ward?.panchPhotoUrl).toBe(replaced.profile.profileImageUrl);
      }

      // 5. Remove photo and confirm cleanup across profile & directory
      const removed = await portalService.removeProfilePhoto(slug);
      expect(removed.profile.profileImageUrl).toBeNull();
      expect(getStoredRepresentativePhoto('gp-demo-001', role)).toBeNull();

      if (memberId) {
        const detailAfterRemove = await membersService.getDetail(memberId);
        expect(detailAfterRemove.data.profileImageUrl).toBeNull();
      }
    },
  );

  it('accepts WebP images and validates client-side format and 2 MB size limit', async () => {
    getMockDb().activeUserId = MOCK_ROLE_ACCOUNTS[USER_ROLES.MATE].id;
    const webpFile = makeValidImageFile('mate-photo.webp', 'image/webp', WEBP_HEADER);
    const res = await portalService.uploadProfilePhoto('mate', webpFile);
    expect(res.profile.profileImageUrl).toMatch(/^data:image\/webp;base64,/);

    expect(
      validateProfilePhotoClient({ name: 'bad.gif', size: 1024, type: 'image/gif' }),
    ).toEqual({ valid: false, error: 'UNSUPPORTED_TYPE' });

    expect(
      validateProfilePhotoClient({
        name: 'huge.png',
        size: PROFILE_PHOTO_MAX_BYTES + 1,
        type: 'image/png',
      }),
    ).toEqual({ valid: false, error: 'FILE_TOO_LARGE' });
  });

  it('rejects spoofed/corrupt image content on the backend handler', async () => {
    getMockDb().activeUserId = MOCK_ROLE_ACCOUNTS[USER_ROLES.KOTWAR].id;
    const spoofed = new File([new TextEncoder().encode('not-a-real-png')], 'fake.png', {
      type: 'image/png',
    });
    const formData = new FormData();
    formData.append('photo', spoofed);

    await expect(
      apiUpload(API_ENDPOINTS.PORTALS.PROFILE_PHOTO('kotwar'), formData),
    ).rejects.toMatchObject({
      statusCode: 422,
    });
  });

  it('blocks unauthorized cross-role profile photo updates with 403 Forbidden', async () => {
    const validPng = makeValidImageFile('kotwar.png', 'image/png', PNG_HEADER);
    const formData = new FormData();
    formData.append('photo', validPng);

    await expect(
      apiUpload(API_ENDPOINTS.PORTALS.PROFILE_PHOTO('grs'), formData, {
        headers: { 'x-mock-user-id': 'usr-demo-mate-001' },
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
