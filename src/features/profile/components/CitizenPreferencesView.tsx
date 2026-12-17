'use client';

import { Stack, Text } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { FontSizeControl, LanguageSwitcher } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { SwitchField } from '@/components/forms/switch-field';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';

export function CitizenPreferencesView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tAuth = useTranslations('auth');
  const tAcc = useTranslations('accessibility');
  const tProfile = useTranslations('profile');

  const highContrast = usePreferenceStore((state) => state.highContrast);
  const setHighContrast = usePreferenceStore((state) => state.setHighContrast);
  const reducedMotion = usePreferenceStore((state) => state.reducedMotion);
  const setReducedMotion = usePreferenceStore((state) => state.setReducedMotion);
  const logout = useAuthStore((state) => state.logout);

  const [noticeAlerts, setNoticeAlerts] = useState(true);
  const [complaintAlerts, setComplaintAlerts] = useState(true);
  const [meetingAlerts, setMeetingAlerts] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={tProfile('preferencesTitle')}
          iconKey="settings"
          gradient="linear-gradient(120deg, #E4F3FF, #E8ECFF, #F1E8FF)"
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
              {tProfile('notificationCategories')}
            </Text>
            <SwitchField
              name="complaintAlerts"
              label={tNav('complaints')}
              checked={complaintAlerts}
              onCheckedChange={setComplaintAlerts}
            />
            <SwitchField
              name="noticeAlerts"
              label={tNav('notices')}
              checked={noticeAlerts}
              onCheckedChange={setNoticeAlerts}
            />
            <SwitchField
              name="meetingAlerts"
              label={tNav('gramSabha')}
              checked={meetingAlerts}
              onCheckedChange={setMeetingAlerts}
            />
          </Stack>
        </BaseCard>

        <BaseCard>
          <Stack gap="3">
            <Text textStyle="bodySmall" color="fg.muted">
              {locale === 'hi'
                ? 'वर्तमान सत्र से सुरक्षित रूप से बाहर निकलें।'
                : 'Safely sign out of your current session.'}
            </Text>
            <AppButton variant="danger" onClick={() => setLogoutOpen(true)}>
              {tNav('logout')}
            </AppButton>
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
            logout();
            router.push(ROUTES.AUTH.LOGIN);
          }}
        />
      </Stack>
    </ResponsiveContainer>
  );
}
