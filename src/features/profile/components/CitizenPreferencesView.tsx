import { HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleHelp, LuKeyRound, LuLogOut, LuShieldCheck, LuUser } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { FontSizeControl, LanguageSwitcher } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppModal } from '@/components/feedback/modal';
import { notify } from '@/components/feedback/toast';
import { SwitchField } from '@/components/forms/switch-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { notificationService } from '@/features/notifications';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { useAuthStore, usePreferenceStore } from '@/store';
import type { AppLocale, NotificationPreferences } from '@/types';

const DEFAULT_PREFS: NotificationPreferences = {
  complaints: true,
  notices: true,
  gramSabha: true,
  projects: true,
  feedback: true,
  smsAlerts: true,
  emailAlerts: false,
};

export function CitizenPreferencesView() {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tAuth = useTranslations('auth');
  const tAcc = useTranslations('accessibility');
  const tProfile = useTranslations('profile');

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const mocksReady = useMocksReady();
  const highContrast = usePreferenceStore((state) => state.highContrast);
  const setHighContrast = usePreferenceStore((state) => state.setHighContrast);
  const reducedMotion = usePreferenceStore((state) => state.reducedMotion);
  const setReducedMotion = usePreferenceStore((state) => state.setReducedMotion);

  const prefsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.notificationPrefs(user?.id ?? 'anon'),
    queryFn: () => notificationService.getPreferences(user?.id),
    enabled: mocksReady && Boolean(user?.id),
  });

  const [prefsOverride, setPrefsOverride] = useState<NotificationPreferences | null>(null);
  const prefs = prefsOverride ?? prefsQuery.data?.data ?? DEFAULT_PREFS;
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [supportTopic, setSupportTopic] = useState<'PRIVACY' | 'TERMS' | 'ABOUT' | null>(null);

  const handleTogglePref = async (key: keyof NotificationPreferences, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefsOverride(next);
    setSavingPrefs(true);
    try {
      await notificationService.updatePreferences(next, user?.id);
      notify.success({
        title: locale === 'hi' ? 'अधिसूचना प्राथमिकता सहेजी गई' : 'Notification preferences saved',
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    await apiPost(API_ENDPOINTS.AUTH.LOGOUT_ALL, undefined, {
      headers: user?.id ? { 'x-mock-user-id': user.id } : undefined,
    }).catch(() => undefined);
    logout();
    navigate(ROUTES.AUTH.LOGIN);
  };

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={tProfile('preferencesTitle')}
          iconKey="settings"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProfile('title'), href: ROUTES.CITIZEN.PROFILE },
            { label: tNav('preferences') },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.PROFILE }}
        />

        <BaseCard>
          <Stack gap="4">
            <Text as="h2" textStyle="heading4">
              {tProfile('language')}
            </Text>
            <LanguageSwitcher size="md" />
          </Stack>
        </BaseCard>

        <BaseCard>
          <Stack gap="4">
            <Text as="h2" textStyle="heading4">
              {tAcc('toolbarLabel')}
            </Text>
            <FontSizeControl size="md" />
            <SwitchField
              name="highContrastToggle"
              label={tAcc('highContrast')}
              checked={highContrast}
              onCheckedChange={setHighContrast}
            />
            <SwitchField
              name="reducedMotionToggle"
              label={tAcc('reducedMotion')}
              checked={reducedMotion}
              onCheckedChange={setReducedMotion}
            />
          </Stack>
        </BaseCard>

        <BaseCard>
          <Stack gap="3">
            <Text as="h2" textStyle="heading4">
              {tProfile('notificationCategories')} {savingPrefs ? '…' : ''}
            </Text>
            <SwitchField
              name="complaintAlerts"
              label={tNav('complaints')}
              checked={prefs.complaints}
              onCheckedChange={(val) => void handleTogglePref('complaints', val)}
            />
            <SwitchField
              name="noticeAlerts"
              label={tNav('notices')}
              checked={prefs.notices}
              onCheckedChange={(val) => void handleTogglePref('notices', val)}
            />
            <SwitchField
              name="meetingAlerts"
              label={tNav('gramSabha')}
              checked={prefs.gramSabha}
              onCheckedChange={(val) => void handleTogglePref('gramSabha', val)}
            />
            <SwitchField
              name="projectAlerts"
              label={tNav('projects')}
              checked={prefs.projects}
              onCheckedChange={(val) => void handleTogglePref('projects', val)}
            />
            <SwitchField
              name="feedbackAlerts"
              label={locale === 'hi' ? 'फीडबैक उत्तर अलर्ट' : 'Feedback Replies'}
              checked={prefs.feedback}
              onCheckedChange={(val) => void handleTogglePref('feedback', val)}
            />
          </Stack>
        </BaseCard>

        {/* Account Management */}
        <BaseCard>
          <Stack gap="3.5">
            <Text as="h2" textStyle="heading4">
              {locale === 'hi' ? 'खाता एवं सुरक्षा' : 'Account & Security'}
            </Text>
            <HStack gap="2.5" flexWrap="wrap">
              <AppLinkButton
                href={ROUTES.CITIZEN.PROFILE}
                variant="outline"
                size="sm"
                startIcon={<LuUser size={14} />}
              >
                {tNav('profile')}
              </AppLinkButton>
              <AppLinkButton
                href={ROUTES.AUTH.FORGOT_PASSWORD}
                variant="outline"
                size="sm"
                startIcon={<LuKeyRound size={14} />}
              >
                {locale === 'hi' ? 'पासवर्ड रीसेट / सुरक्षा' : 'Password Settings'}
              </AppLinkButton>
              <AppButton
                variant="danger"
                size="sm"
                startIcon={<LuLogOut size={14} />}
                onClick={() => setLogoutOpen(true)}
              >
                {tNav('logout')}
              </AppButton>
              <AppButton
                variant="outline"
                size="sm"
                onClick={() => setLogoutAllOpen(true)}
              >
                {locale === 'hi' ? 'सभी उपकरणों से लॉगआउट' : 'Logout from All Devices'}
              </AppButton>
            </HStack>
          </Stack>
        </BaseCard>

        {/* Support & Policies */}
        <BaseCard>
          <Stack gap="3">
            <Text as="h2" textStyle="heading4">
              {locale === 'hi' ? 'सहायता एवं जानकारी' : 'Support & Information'}
            </Text>
            <HStack gap="2.5" flexWrap="wrap">
              <AppLinkButton
                href={ROUTES.CITIZEN.FACILITIES}
                variant="outline"
                size="sm"
                startIcon={<LuCircleHelp size={14} />}
              >
                {tCommon('help')}
              </AppLinkButton>
              <AppButton
                variant="ghost"
                size="sm"
                startIcon={<LuShieldCheck size={14} />}
                onClick={() => setSupportTopic('PRIVACY')}
              >
                {tCommon('privacy')}
              </AppButton>
              <AppButton
                variant="ghost"
                size="sm"
                onClick={() => setSupportTopic('TERMS')}
              >
                {locale === 'hi' ? 'उपयोग की शर्तें' : 'Terms of Use'}
              </AppButton>
              <AppButton
                variant="ghost"
                size="sm"
                onClick={() => setSupportTopic('ABOUT')}
              >
                {locale === 'hi' ? 'GPDP के बारे में' : 'About GPDP'}
              </AppButton>
            </HStack>
          </Stack>
        </BaseCard>

        <ConfirmDialog
          open={logoutOpen}
          onOpenChange={setLogoutOpen}
          title={tAuth('logoutConfirmTitle')}
          description={tAuth('logoutConfirmDesc')}
          confirmLabel={tNav('logout')}
          cancelLabel={tCommon('cancel')}
          danger
          onConfirm={() => {
            void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
            logout();
            navigate(ROUTES.AUTH.LOGIN, { replace: true });
          }}
        />

        <ConfirmDialog
          open={logoutAllOpen}
          onOpenChange={setLogoutAllOpen}
          title={locale === 'hi' ? 'सभी सत्र समाप्त करें?' : 'Logout from all devices?'}
          description={
            locale === 'hi'
              ? 'यह आपके सभी सक्रिय सत्रों को समाप्त कर देगा।'
              : 'This revokes all active authentication sessions across devices.'
          }
          confirmLabel={locale === 'hi' ? 'सभी से लॉगआउट करें' : 'Logout All'}
          cancelLabel={tCommon('cancel')}
          danger
          onConfirm={() => void handleLogoutAllDevices()}
        />

        <AppModal
          open={Boolean(supportTopic)}
          onOpenChange={(open) => {
            if (!open) setSupportTopic(null);
          }}
          title={
            supportTopic === 'PRIVACY'
              ? tCommon('privacy')
              : supportTopic === 'TERMS'
                ? locale === 'hi'
                  ? 'उपयोग की शर्तें'
                  : 'Terms of Use'
                : 'GPDP — Gram Panchayat Digital Platform'
          }
        >
          <Text textStyle="bodySmall" color="fg.muted">
            {supportTopic === 'PRIVACY'
              ? locale === 'hi'
                ? 'नागरिक डेटा केवल पंचायत सेवा वितरण हेतु सुरक्षित रखा जाता है और सार्वजनिक पृष्ठों पर व्यक्तिगत संपर्क साझा नहीं किए जाते।'
                : 'Citizen data is processed strictly for Panchayat service delivery; personal details are never exposed on public endpoints.'
              : supportTopic === 'TERMS'
                ? locale === 'hi'
                  ? 'यह मंच ग्राम पंचायत नागरिक सेवाओं, शिकायत निवारण और सार्वजनिक पारदर्शिता के लिए है।'
                  : 'This portal facilitates Gram Panchayat citizen services, grievance tracking, and public transparency records.'
                : locale === 'hi'
                  ? 'TAVQEN Technologies द्वारा विकसित ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म — संस्करण 1.0।'
                  : 'Gram Panchayat Digital Platform developed by TAVQEN Technologies — Citizens & Governance Interface.'}
          </Text>
        </AppModal>
      </Stack>
    </ResponsiveContainer>
  );
}
