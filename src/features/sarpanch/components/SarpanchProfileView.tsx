import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuLogOut, LuRotateCcw, LuSave } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { FontSizeControl, LanguageSwitcher } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { ProfilePhotoUploader } from '@/components/common/ProfilePhotoUploader';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SwitchField } from '@/components/forms/switch-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { authService } from '@/features/auth/services/auth.service';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import type { SarpanchProfileState } from '../types';
import { SarpanchAlertStrip, SarpanchStatusBadge } from './SarpanchPrimitives';

const DEFAULT_NOTIFICATION_PREFS: SarpanchProfileState['notifications'] = {
  pendingApprovals: true,
  complaintsSla: true,
  gramSabhaReminder: true,
  weeklySummary: false,
};

export function SarpanchProfileView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const profileQueryKey = QUERY_KEYS.userScoped.sarpanchProfile(user?.id ?? 'active');

  const query = useQuery({
    queryKey: profileQueryKey,
    queryFn: () => sarpanchService.getProfile(),
    enabled: mocksReady,
  });

  const [draftPrefs, setDraftPrefs] = useState<SarpanchProfileState['notifications'] | null>(null);
  const prefs = draftPrefs ?? query.data?.notifications ?? DEFAULT_NOTIFICATION_PREFS;
  const [draftProfile, setDraftProfile] = useState<{
    fullName?: string;
    officialEmail?: string;
    officeHours?: string;
  } | null>(null);
  const [newLoginEmail, setNewLoginEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');

  const fullName = draftProfile?.fullName ?? query.data?.fullName ?? '';
  const officialEmail = draftProfile?.officialEmail ?? query.data?.officialEmail ?? '';
  const officeHours = draftProfile?.officeHours ?? query.data?.officeHours ?? '';

  const saveProfileMutation = useMutation({
    mutationFn: () =>
      sarpanchService.updateProfilePreferences({
        fullName: fullName.trim() || undefined,
        officialEmail: officialEmail.trim(),
        officeHours: officeHours.trim() || undefined,
      }),
    onSuccess: (res) => {
      setDraftProfile(null);
      updateUser({
        fullName: res.fullName,
        officialEmail: res.officialEmail,
        officeHours: res.officeHours,
      });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.village });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      notify.success({
        title: locale === 'hi' ? 'प्रोफ़ाइल विवरण सहेजे गए' : 'Profile details saved',
      });
    },
    onError: () => {
      notify.error({
        title: locale === 'hi' ? 'प्रोफ़ाइल अपडेट विफल रहा' : 'Failed to update profile',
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
      notify.success({
        title: locale === 'hi' ? 'लॉगिन ईमेल सफलतापूर्वक बदल दिया गया' : 'Login email updated successfully',
      });
    },
    onError: (err: unknown) => {
      notify.error({
        title:
          err instanceof Error && err.message
            ? err.message
            : locale === 'hi'
              ? 'लॉगिन ईमेल बदला नहीं जा सका'
              : 'Unable to update login email',
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: () => sarpanchService.updateProfilePreferences(prefs),
    onSuccess: () => {
      setDraftPrefs(null);
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      notify.success({
        title: locale === 'hi' ? 'प्रोफ़ाइल प्राथमिकताएँ सहेजी गईं' : 'Preferences saved',
      });
    },
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: (file: File) => sarpanchService.uploadProfilePhoto(file),
    onSuccess: (res) => {
      updateUser({ avatarUrl: res.profileImageUrl ?? undefined });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      notify.success({
        title: locale === 'hi' ? 'प्रोफ़ाइल फ़ोटो अपडेट हो गई' : 'Profile photo updated',
      });
    },
  });

  const removePhotoMutation = useMutation({
    mutationFn: () => sarpanchService.removeProfilePhoto(),
    onSuccess: () => {
      updateUser({ avatarUrl: undefined });
      void queryClient.invalidateQueries({ queryKey: profileQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'citizen-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'members'] });
      notify.success({
        title: locale === 'hi' ? 'प्रोफ़ाइल फ़ोटो हटा दी गई' : 'Profile photo removed',
      });
    },
  });

  const profile = query.data;

  const handleLogout = () => {
    void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
    logout();
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  };

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'प्रोफ़ाइल और प्राथमिकताएँ' : 'Profile & Preferences'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'प्रोफ़ाइल और प्राथमिकताएँ' : 'Profile & Preferences'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'अधिकारी पहचान, भाषा, फ़ॉन्ट आकार और सूचना प्राथमिकताएँ प्रबंधित करें।'
              : 'Manage official profile details, portal language, text scale, and alerts.'}
          </Text>
        </Stack>
        <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
          {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'प्रोफ़ाइल लोड नहीं हो सकी' : 'Could not load profile'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && profile ? (
        <Grid templateColumns={{ base: '1fr', lg: '2fr 3fr' }} gap="5">
          {/* Left: Official Profile Card */}
          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Stack gap="4">
              <HStack gap="3.5" alignItems="center">
                <RepresentativeAvatar
                  src={profile.profileImageUrl}
                  name={profile.fullName}
                  size="64px"
                  bg="#12365B"
                  color="#FFFFFF"
                  borderColor="#E2E8F0"
                  fontSize="1.125rem"
                />
                <Stack gap="0.5">
                  <Text fontSize="1.125rem" fontWeight="700" color="#111827">
                    {profile.fullName}
                  </Text>
                  <SarpanchStatusBadge tone="approved" label={profile.designation[locale]} />
                </Stack>
              </HStack>

              <ProfilePhotoUploader
                locale={locale}
                name={profile.fullName}
                currentPhotoUrl={profile.profileImageUrl}
                isUploading={uploadPhotoMutation.isPending}
                isRemoving={removePhotoMutation.isPending}
                onUpload={async (file) => {
                  await uploadPhotoMutation.mutateAsync(file);
                }}
                onRemove={async () => {
                  await removePhotoMutation.mutateAsync();
                }}
              />

              <Stack
                gap="2.5"
                p="3.5"
                borderRadius="14px"
                bg="#EBF2F9"
                borderWidth="1px"
                borderColor="#E7EDF3"
              >
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'पंचायत' : 'Panchayat'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.villageName[locale]}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'जिला / राज्य' : 'District / State'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.districtState[locale]}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'मोबाइल' : 'Mobile'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.maskedMobile}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'लॉगिन आईडी' : 'Login ID'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.loginId ?? profile.userId ?? '—'}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'पंजीकृत लॉगिन ईमेल' : 'Login Email'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.email ?? '—'}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'अधिकारी कोड' : 'Officer Code'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                    {profile.officerCode}
                  </Text>
                </Flex>
                <Flex justifyContent="space-between" gap="2">
                  <Text fontSize="0.8125rem" color="#64748B">
                    {locale === 'hi' ? 'खाता स्थिति' : 'Status'}
                  </Text>
                  <Text fontSize="0.875rem" fontWeight="600" color="#0F3D6E">
                    {profile.status ?? 'ACTIVE'}
                  </Text>
                </Flex>
              </Stack>

              <AppButton
                type="button"
                variant="outline"
                startIcon={<LuLogOut size={16} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={handleLogout}
              >
                {locale === 'hi' ? 'लॉगआउट करें' : 'Logout'}
              </AppButton>
            </Stack>
          </BaseCard>

          {/* Right: Language, Font Size & Notification Toggles */}
          <Stack gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'आधिकारिक प्रोफ़ाइल संपादन' : 'Edit Official Profile'}
                </Text>
                <TextField
                  label={locale === 'hi' ? 'पूर्ण नाम' : 'Full Name'}
                  value={fullName}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                />
                <TextField
                  label={locale === 'hi' ? 'आधिकारिक संपर्क ईमेल' : 'Official Contact Email'}
                  value={officialEmail}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, officialEmail: e.target.value }))
                  }
                />
                <TextField
                  label={locale === 'hi' ? 'कार्यालय समय' : 'Office Hours'}
                  value={officeHours}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, officeHours: e.target.value }))
                  }
                />
                <AppButton
                  type="button"
                  variant="primary"
                  loading={saveProfileMutation.isPending}
                  startIcon={<LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() => saveProfileMutation.mutate()}
                >
                  {locale === 'hi' ? 'प्रोफ़ाइल सुरक्षित करें' : 'Save Profile'}
                </AppButton>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'लॉगिन ईमेल बदलें' : 'Change Login Email'}
                </Text>
                <Text fontSize="0.8125rem" color="#64748B">
                  {locale === 'hi'
                    ? 'लॉगिन और पासवर्ड रीसेट के लिए पंजीकृत ईमेल बदलने हेतु वर्तमान पासवर्ड दर्ज करें।'
                    : 'Enter your current password to update the email used for login and password recovery.'}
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
                  type="button"
                  variant="outline"
                  loading={changeLoginEmailMutation.isPending}
                  disabled={!newLoginEmail.trim() || !currentPassword}
                  startIcon={<LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() => changeLoginEmailMutation.mutate()}
                >
                  {locale === 'hi' ? 'लॉगिन ईमेल अपडेट करें' : 'Update Login Email'}
                </AppButton>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'भाषा और पाठ आकार' : 'Language & Display Size'}
                </Text>

                <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
                  <Stack gap="0.5">
                    <Text fontSize="0.9375rem" fontWeight="600" color="#111827">
                      {locale === 'hi' ? 'पोर्टल भाषा' : 'Portal Language'}
                    </Text>
                    <Text fontSize="0.8125rem" color="#64748B">
                      {locale === 'hi'
                        ? 'हिंदी और अंग्रेज़ी में बदलें।'
                        : 'Switch between Hindi and English.'}
                    </Text>
                  </Stack>
                  <LanguageSwitcher size="sm" shortLabels={false} />
                </Flex>

                <Box borderTopWidth="1px" borderColor="#E7EDF3" pt="3">
                  <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
                    <Stack gap="0.5">
                      <Text fontSize="0.9375rem" fontWeight="600" color="#111827">
                        {locale === 'hi' ? 'फ़ॉन्ट आकार' : 'Text Size'}
                      </Text>
                      <Text fontSize="0.8125rem" color="#64748B">
                        {locale === 'hi' ? 'अ− / अ / अ+ से आकार समायोजित करें।' : 'Adjust text scale.'}
                      </Text>
                    </Stack>
                    <FontSizeControl size="sm" />
                  </Flex>
                </Box>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'सूचना प्राथमिकताएँ' : 'Notification Preferences'}
                </Text>

                <SwitchField
                  label={
                    locale === 'hi'
                      ? 'लंबित अनुमोदन और प्रस्ताव अलर्ट'
                      : 'Pending approval & proposal alerts'
                  }
                  checked={prefs.pendingApprovals}
                  onCheckedChange={(checked) =>
                    setDraftPrefs({ ...prefs, pendingApprovals: checked })
                  }
                />
                <SwitchField
                  label={
                    locale === 'hi' ? 'समय सीमा पार शिकायत सूचनाएँ' : 'Overdue complaint SLA warnings'
                  }
                  checked={prefs.complaintsSla}
                  onCheckedChange={(checked) => setDraftPrefs({ ...prefs, complaintsSla: checked })}
                />
                <SwitchField
                  label={locale === 'hi' ? 'ग्राम सभा बैठक अनुस्मारक' : 'Gram Sabha meeting reminders'}
                  checked={prefs.gramSabhaReminder}
                  onCheckedChange={(checked) =>
                    setDraftPrefs({ ...prefs, gramSabhaReminder: checked })
                  }
                />
                <SwitchField
                  label={locale === 'hi' ? 'साप्ताहिक पंचायत सारांश' : 'Weekly Panchayat summary'}
                  checked={prefs.weeklySummary}
                  onCheckedChange={(checked) => setDraftPrefs({ ...prefs, weeklySummary: checked })}
                />

                <HStack gap="2.5" pt="2" flexWrap="wrap">
                  <AppButton
                    type="button"
                    variant="primary"
                    loading={saveMutation.isPending}
                    startIcon={<LuSave size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => saveMutation.mutate()}
                  >
                    {locale === 'hi' ? 'बदलाव सहेजें' : 'Save Changes'}
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="outline"
                    startIcon={<LuRotateCcw size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => setDraftPrefs(null)}
                  >
                    {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </AppButton>
                </HStack>
              </Stack>
            </BaseCard>

            <SarpanchAlertStrip tone="info">
              {locale === 'hi'
                ? 'सरपंच पद की नियुक्ति या मोबाइल परिवर्तन केवल जिला प्रशासन रिकॉर्ड के माध्यम से होता है।'
                : 'Official designation or registered mobile changes are updated by district administration.'}
            </SarpanchAlertStrip>
          </Stack>
        </Grid>
      ) : null}
    </Stack>
  );
}
