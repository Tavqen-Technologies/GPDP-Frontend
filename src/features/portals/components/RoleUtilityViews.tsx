import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuBell, LuCheckCheck, LuSave, LuSettings, LuShieldCheck } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { ProfilePhotoUploader } from '@/components/common/ProfilePhotoUploader';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import {
  FormSkeleton,
  NotificationsSkeleton,
  ProfileSkeleton,
} from '@/components/feedback/skeletons';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { appToaster } from '@/components/feedback/toast';
import { QUERY_KEYS } from '@/lib/query-keys';
import { authService } from '@/features/auth/services/auth.service';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalRoleSlug } from '../types';
import { PortalSectionCard, PortalStatusBadge } from './PortalPrimitives';

export function RoleNotificationsView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalNotifications(roleSlug),
    queryFn: () => portalService.getNotifications(roleSlug),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => portalService.markNotificationRead(roleSlug, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalNotifications(roleSlug) }),
  });

  const readAllMutation = useMutation({
    mutationFn: () => portalService.markAllNotificationsRead(roleSlug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalNotifications(roleSlug) });
      appToaster.create({ type: 'success', title: locale === 'hi' ? 'सभी अधिसूचनाएं पठित चिह्नित हुईं।' : 'All alerts marked read.' });
    },
  });

  if (!mocksReady || (query.isLoading && !query.data)) return <NotificationsSkeleton rows={5} />;

  if (query.isError && !query.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'अधिसूचनाएं लोड नहीं हो सकीं' : 'Unable to load notifications'}
        description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) return <NotificationsSkeleton rows={5} />;

  return (
    <PortalSectionCard
      title={locale === 'hi' ? `भूमिका अधिसूचनाएं (${query.data.unreadCount} अपठित)` : `Role Notifications (${query.data.unreadCount} Unread)`}
      action={
        <AppButton size="sm" variant="outline" onClick={() => readAllMutation.mutate()} loading={readAllMutation.isPending}>
          <LuCheckCheck size={15} strokeWidth={ICON_STROKE_WIDTH} />
          {locale === 'hi' ? 'सभी पठित करें' : 'Mark All Read'}
        </AppButton>
      }
    >
      {query.data.items.length === 0 ? (
        <EmptyState title={locale === 'hi' ? 'कोई अधिसूचना नहीं' : 'No notifications'} />
      ) : (
        <Stack gap="3">
          {query.data.items.map((item) => (
            <Flex
              key={item.id}
              p="4"
              borderWidth="1px"
              borderColor={item.isRead ? '#E7EDF3' : '#0F3D6E'}
              bg={item.isRead ? '#FFFFFF' : '#EBF2F9'}
              borderRadius="14px"
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', sm: 'center' }}
              gap="3"
              direction={{ base: 'column', sm: 'row' }}
            >
              <Stack gap="1">
                <HStack gap="2">
                  <LuBell size={16} color="#0F3D6E" />
                  <Text fontWeight="700" color="#111827">{item.title[locale]}</Text>
                  <PortalStatusBadge tone={item.isRead ? 'info' : 'pending'} label={item.isRead ? (locale === 'hi' ? 'पठित' : 'Read') : (locale === 'hi' ? 'नया' : 'New')} />
                </HStack>
                <Text fontSize="0.875rem" color="#111827">{item.message[locale]}</Text>
              </Stack>
              <HStack gap="2">
                {!item.isRead ? (
                <AppButton size="sm" variant="secondary" onClick={() => readMutation.mutate(item.id)}>
                    {locale === 'hi' ? 'पठित' : 'Mark Read'}
                  </AppButton>
                ) : null}
                <Link to={item.targetHref} style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F3D6E' }}>
                  {locale === 'hi' ? 'देखें →' : 'Open →'}
                </Link>
              </HStack>
            </Flex>
          ))}
        </Stack>
      )}
    </PortalSectionCard>
  );
}

const PHOTO_UPLOAD_ENABLED_ROLES = new Set<PortalRoleSlug>([
  'sachiv',
  'sahayak-sachiv',
  'up-sarpanch',
  'panch',
  'kotwar',
  'grs',
  'mate',
]);

export function RoleProfileView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();
  const meta = getPortalMetaBySlug(roleSlug);
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const profileQueryKey = QUERY_KEYS.userScoped.portalProfile(roleSlug, user?.id ?? 'active');

  const profileQuery = useQuery({
    queryKey: profileQueryKey,
    queryFn: () => portalService.getProfile(roleSlug),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const [draftProfile, setDraftProfile] = useState<{
    fullName?: string;
    officialEmail?: string;
    officeHours?: string;
  } | null>(null);
  const [newLoginEmail, setNewLoginEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');

  const loadedProfile = profileQuery.data?.profile;
  const fullName = draftProfile?.fullName ?? loadedProfile?.fullName ?? '';
  const officialEmail = draftProfile?.officialEmail ?? loadedProfile?.officialEmail ?? '';
  const officeHours = draftProfile?.officeHours ?? loadedProfile?.officeHours ?? '';

  const updateMutation = useMutation({
    mutationFn: () =>
      portalService.updateProfile(roleSlug, {
        fullName: fullName.trim() || undefined,
        officialEmail: officialEmail.trim(),
        officeHours: officeHours.trim() || undefined,
      }),
    onSuccess: (res) => {
      setDraftProfile(null);
      updateUser({
        fullName: res.profile.fullName,
        officialEmail: res.profile.officialEmail,
        officeHours: res.profile.officeHours,
      });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.village });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      appToaster.create({ type: 'success', title: locale === 'hi' ? 'प्रोफ़ाइल अद्यतन हुई।' : 'Profile updated.' });
    },
    onError: () => {
      appToaster.create({
        type: 'error',
        title: locale === 'hi' ? 'प्रोफ़ाइल अपडेट विफल रहा।' : 'Failed to update profile.',
      });
    },
  });

  const changeLoginEmailMutation = useMutation({
    mutationFn: () =>
      authService.changeLoginEmail({
        newEmail: newLoginEmail.trim(),
        currentPassword,
      }),
    onSuccess: (res) => {
      updateUser({ email: res.data.email });
      setNewLoginEmail('');
      setCurrentPassword('');
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'लॉगिन ईमेल सफलतापूर्वक बदल दिया गया।' : 'Login email updated successfully.',
      });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error && err.message
          ? err.message
          : locale === 'hi'
            ? 'लॉगिन ईमेल बदला नहीं जा सका। कृपया पासवर्ड और ईमेल जांचें।'
            : 'Unable to update login email. Check your password and email.';
      appToaster.create({
        type: 'error',
        title: message,
      });
    },
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: (file: File) => portalService.uploadProfilePhoto(roleSlug, file),
    onSuccess: (res) => {
      updateUser({ avatarUrl: res.profile.profileImageUrl ?? undefined });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.village });
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'प्रोफ़ाइल फ़ोटो अपडेट हो गई।' : 'Profile photo updated.',
      });
    },
  });

  const removePhotoMutation = useMutation({
    mutationFn: () => portalService.removeProfilePhoto(roleSlug),
    onSuccess: () => {
      updateUser({ avatarUrl: undefined });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.village });
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'प्रोफ़ाइल फ़ोटो हटा दी गई।' : 'Profile photo removed.',
      });
    },
  });

  if (!mocksReady || (profileQuery.isLoading && !profileQuery.data)) return <ProfileSkeleton />;

  if (profileQuery.isError && !profileQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'प्रोफ़ाइल लोड नहीं हो सकी' : 'Unable to load profile'}
        description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void profileQuery.refetch()}
      />
    );
  }

  if (!profileQuery.data) return <ProfileSkeleton />;
  const p = profileQuery.data.profile;

  return (
    <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="5">
      <PortalSectionCard title={locale === 'hi' ? `${meta.title.hi} आधिकारिक परिचय` : `${meta.title.en} Profile`}>
        <Stack gap="3.5">
          <HStack gap="3" alignItems="center">
            <RepresentativeAvatar
              src={p.profileImageUrl}
              name={p.fullName}
              size="56px"
              borderColor="#E2E8F0"
            />
            <Stack gap="0.5" minW="0">
              <HStack gap="1.5">
                <LuShieldCheck size={16} color="#12365B" />
                <Text fontWeight="700" color="#111827">{p.fullName}</Text>
              </HStack>
              <Text fontSize="0.875rem" color="#667085">{p.designation[locale]} • {p.villageName[locale]}</Text>
            </Stack>
          </HStack>

          {PHOTO_UPLOAD_ENABLED_ROLES.has(roleSlug) ? (
            <ProfilePhotoUploader
              locale={locale}
              name={p.fullName}
              currentPhotoUrl={p.profileImageUrl}
              isUploading={uploadPhotoMutation.isPending}
              isRemoving={removePhotoMutation.isPending}
              onUpload={async (file) => {
                await uploadPhotoMutation.mutateAsync(file);
              }}
              onRemove={async () => {
                await removePhotoMutation.mutateAsync();
              }}
            />
          ) : null}

          <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'उपयोगकर्ता आईडी / संदर्भ कोड' : 'User ID & Reference Code'}</Text>
            <Text fontWeight="700" color="#0F3D6E">
              {p.loginId ?? p.userId ?? '—'} • {p.employeeOrRefCode}
            </Text>
          </Box>
          <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'पंजीकृत लॉगिन ईमेल' : 'Registered Login Email'}</Text>
            <Text fontWeight="600" color="#111827">{p.email || '—'}</Text>
          </Box>
          <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'पंजीकृत मोबाइल / कार्यालय समय' : 'Mobile & Office Hours'}</Text>
            <Text fontWeight="600" color="#111827">{p.mobileMasked} • {p.officeHours}</Text>
          </Box>
          <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'वार्ड / खाता स्थिति' : 'Ward Scope & Account Status'}</Text>
            <Text fontWeight="600" color="#111827">
              {p.wardScope} • {p.status ?? 'ACTIVE'}
              {p.createdAt ? ` • ${new Date(p.createdAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-IN')}` : ''}
            </Text>
          </Box>
        </Stack>
      </PortalSectionCard>

      <Stack gap="5">
        <PortalSectionCard title={locale === 'hi' ? 'प्रोफ़ाइल संपादन' : 'Edit Profile Details'}>
          <Stack gap="3.5">
            <TextField
              label={locale === 'hi' ? 'पूर्ण नाम' : 'Full Name'}
              value={fullName}
              onChange={(e) => setDraftProfile((prev) => ({ ...prev, fullName: e.target.value }))}
            />
            <TextField
              label={locale === 'hi' ? 'आधिकारिक संपर्क ईमेल' : 'Official Contact Email'}
              value={officialEmail}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, officialEmail: e.target.value }))
              }
            />
            <TextField
              label={locale === 'hi' ? 'उपलब्धता समय' : 'Office / Duty Hours'}
              value={officeHours}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, officeHours: e.target.value }))
              }
            />
            <AppButton
              variant="primary"
              loading={updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              <LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'प्रोफ़ाइल सुरक्षित करें' : 'Save Profile'}
            </AppButton>
          </Stack>
        </PortalSectionCard>

        <PortalSectionCard title={locale === 'hi' ? 'लॉगिन ईमेल बदलें' : 'Change Login Email'}>
          <Stack gap="3.5">
            <Text fontSize="0.8125rem" color="#64748B">
              {locale === 'hi'
                ? 'लॉगिन और पासवर्ड रीसेट के लिए उपयोग होने वाला पंजीकृत ईमेल बदलने के लिए वर्तमान पासवर्ड दर्ज करें।'
                : 'Enter your current password to update the registered email used for login and password recovery.'}
            </Text>
            <TextField
              type="email"
              label={locale === 'hi' ? 'नया लॉगिन ईमेल' : 'New Login Email'}
              value={newLoginEmail}
              onChange={(e) => setNewLoginEmail(e.target.value)}
            />
            <TextField
              type="password"
              label={locale === 'hi' ? 'वर्तमान पासवर्ड' : 'Current Password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <AppButton
              variant="outline"
              loading={changeLoginEmailMutation.isPending}
              disabled={!newLoginEmail.trim() || !currentPassword}
              onClick={() => changeLoginEmailMutation.mutate()}
            >
              <LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'लॉगिन ईमेल अपडेट करें' : 'Update Login Email'}
            </AppButton>
          </Stack>
        </PortalSectionCard>
      </Stack>
    </Grid>
  );
}

export function RoleSettingsView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalSettings(roleSlug),
    queryFn: () => portalService.getSettings(roleSlug),
    enabled: isProtectedReady,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { compactDensity?: boolean; emailAlerts?: boolean; smsAlerts?: boolean }) =>
      portalService.updateSettings(roleSlug, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalSettings(roleSlug) });
      appToaster.create({ type: 'success', title: locale === 'hi' ? 'सेटिंग्स सुरक्षित की गईं।' : 'Settings updated.' });
    },
  });

  if (!mocksReady || (settingsQuery.isLoading && !settingsQuery.data)) return <FormSkeleton fields={3} />;

  if (settingsQuery.isError && !settingsQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'सेटिंग्स लोड नहीं हो सकीं' : 'Unable to load settings'}
        description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void settingsQuery.refetch()}
      />
    );
  }

  if (!settingsQuery.data) return <FormSkeleton fields={3} />;
  const s = settingsQuery.data.settings;

  return (
    <PortalSectionCard title={locale === 'hi' ? 'पोर्टल प्राथमिकताएं एवं सूचना सेटिंग्स' : 'Portal Preferences & Alert Settings'}>
      <Stack gap="4" maxW="520px">
        <HStack justifyContent="space-between" p="3.5" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
          <HStack gap="2">
            <LuSettings size={17} color="#0F3D6E" />
            <Text fontWeight="600" color="#111827">{locale === 'hi' ? 'सघन तालिका दृश्य' : 'Compact Table Density'}</Text>
          </HStack>
          <AppButton size="sm" variant={s.compactDensity ? 'primary' : 'outline'} onClick={() => updateMutation.mutate({ compactDensity: !s.compactDensity })}>
            {s.compactDensity ? 'ON' : 'OFF'}
          </AppButton>
        </HStack>

        <HStack justifyContent="space-between" p="3.5" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
          <Text fontWeight="600" color="#111827">{locale === 'hi' ? 'कार्यप्रवाह ईमेल अलर्ट' : 'Workflow Email Alerts'}</Text>
          <AppButton size="sm" variant={s.emailAlerts ? 'primary' : 'outline'} onClick={() => updateMutation.mutate({ emailAlerts: !s.emailAlerts })}>
            {s.emailAlerts ? 'ON' : 'OFF'}
          </AppButton>
        </HStack>

        <HStack justifyContent="space-between" p="3.5" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
          <Text fontWeight="600" color="#111827">{locale === 'hi' ? 'SMS अनुस्मारक (सिम्युलेटेड)' : 'SMS Reminders (Simulated)'}</Text>
          <AppButton size="sm" variant={s.smsAlerts ? 'primary' : 'outline'} onClick={() => updateMutation.mutate({ smsAlerts: !s.smsAlerts })}>
            {s.smsAlerts ? 'ON' : 'OFF'}
          </AppButton>
        </HStack>
      </Stack>
    </PortalSectionCard>
  );
}
