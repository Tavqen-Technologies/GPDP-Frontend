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
  const updateUser = useAuthStore((s) => s.updateUser);

  const profileQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalProfile(roleSlug),
    queryFn: () => portalService.getProfile(roleSlug),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [officeHours, setOfficeHours] = useState('');

  const updateMutation = useMutation({
    mutationFn: () => portalService.updateProfile(roleSlug, { fullName: fullName || undefined, email: email || undefined, officeHours: officeHours || undefined }),
    onSuccess: (res) => {
      updateUser({ fullName: res.profile.fullName });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalProfile(roleSlug) });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      appToaster.create({ type: 'success', title: locale === 'hi' ? 'प्रोफ़ाइल अद्यतन हुई।' : 'Profile updated.' });
    },
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: (file: File) => portalService.uploadProfilePhoto(roleSlug, file),
    onSuccess: (res) => {
      updateUser({ avatarUrl: res.profile.profileImageUrl ?? undefined });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalProfile(roleSlug) });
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
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalProfile(roleSlug) });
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
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'संदर्भ / नियुक्ति कोड' : 'Reference Code'}</Text>
            <Text fontWeight="700" color="#0F3D6E">{p.employeeOrRefCode}</Text>
          </Box>
          <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
            <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'पंजीकृत मोबाइल / कार्यालय समय' : 'Mobile & Office Hours'}</Text>
            <Text fontWeight="600" color="#111827">{p.mobileMasked} • {p.officeHours}</Text>
          </Box>
        </Stack>
      </PortalSectionCard>

      <PortalSectionCard title={locale === 'hi' ? 'प्रोफ़ाइल संपादन' : 'Edit Profile Details'}>
        <Stack gap="3.5">
          <TextField label={locale === 'hi' ? 'पूर्ण नाम' : 'Full Name'} defaultValue={p.fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextField label={locale === 'hi' ? 'आधिकारिक ईमेल' : 'Official Email'} defaultValue={p.email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label={locale === 'hi' ? 'उपलब्धता समय' : 'Office / Duty Hours'} defaultValue={p.officeHours} onChange={(e) => setOfficeHours(e.target.value)} />
          <AppButton variant="primary" loading={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
            <LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />
            {locale === 'hi' ? 'प्रोफ़ाइल सुरक्षित करें' : 'Save Profile'}
          </AppButton>
        </Stack>
      </PortalSectionCard>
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
